-- SMS consent ledger (Twilio A2P 10DLC compliance).
--
-- Append-only: every opt-in, opt-out (STOP), re-subscribe (START) and HELP
-- event is a new row. Rows are never updated or deleted, so the full audit
-- trail survives. A phone number with NO rows is "not opted in" - consent is
-- never assumed from a form submission.
--
--   * Browsers (anon key) may only INSERT web-form opt-ins. They cannot read,
--     update or delete anything here (unlike the other tables in this project,
--     which use a permissive policy), because the ledger holds phone numbers.
--   * The twilio-sms-webhook edge function (service role) records STOP / START /
--     HELP events, and is the only reader of the status view.

create table if not exists public.sms_consent_events (
  id uuid primary key default gen_random_uuid(),
  -- Deliberately no FK: the ledger is append-only, and a cascade/set-null
  -- from deleting a contact would be an UPDATE/DELETE on an immutable row.
  contact_id uuid,
  customer_name text not null default '',
  phone_e164 text not null,
  phone_raw text not null default '',
  -- Double opt-in flow:
  --   opt_in: web checkbox ticked (PENDING - not yet allowed to send marketing/
  --           non-exempt texts), confirmation_sent: our "Reply YES" text went out,
  --   confirm: the person replied YES from that phone (now opted in).
  -- opt_out: STOP keyword. resubscribe: START keyword.
  -- help: HELP keyword (logged for support audit, does not change status).
  event_type text not null
    check (event_type in (
      'opt_in', 'confirmation_sent', 'confirm', 'opt_out', 'resubscribe', 'help'
    )),
  consent_status text not null
    check (consent_status in ('opted_in', 'opted_out', 'unchanged')),
  consent_method text not null
    check (consent_method in (
      'web_form_checkbox', 'sms_confirmation_request', 'sms_keyword_yes',
      'sms_keyword_stop', 'sms_keyword_start', 'sms_keyword_help'
    )),
  -- Exact disclosure text shown next to the checkbox, and its version.
  consent_text text not null default '',
  consent_text_version text not null default '',
  consented_at timestamptz not null default now(),
  source_url text not null default '',
  form_id text not null default '',
  ip_address text,
  user_agent text,
  -- Twilio MessageSid of an inbound keyword message; unique => webhook retries
  -- and duplicate deliveries cannot create duplicate events.
  twilio_message_sid text unique,
  created_at timestamptz not null default now()
);

create index if not exists sms_consent_events_phone_idx
  on public.sms_consent_events (phone_e164, created_at desc);
create index if not exists sms_consent_events_contact_idx
  on public.sms_consent_events (contact_id);

-- ——— phone normalisation (E.164, US default) ———
create or replace function public.sms_normalize_phone(raw text)
returns text
language sql
immutable
as $$
  select case
    when raw is null or regexp_replace(raw, '\D', '', 'g') = '' then ''
    when left(btrim(raw), 1) = '+' then '+' || regexp_replace(raw, '\D', '', 'g')
    when length(regexp_replace(raw, '\D', '', 'g')) = 10
      then '+1' || regexp_replace(raw, '\D', '', 'g')
    when length(regexp_replace(raw, '\D', '', 'g')) = 11
         and left(regexp_replace(raw, '\D', '', 'g'), 1) = '1'
      then '+' || regexp_replace(raw, '\D', '', 'g')
    else '+' || regexp_replace(raw, '\D', '', 'g')
  end;
$$;

-- ——— server-side stamping + append-only guard ———
create or replace function public.sms_consent_events_before_insert()
returns trigger
language plpgsql
as $$
declare
  hdrs json;
begin
  new.phone_e164 := public.sms_normalize_phone(coalesce(nullif(new.phone_e164, ''), new.phone_raw));
  if new.phone_e164 = '' then
    raise exception 'phone number required';
  end if;

  -- Timestamp is always the server's, never the client's.
  new.consented_at := now();
  new.created_at := now();

  -- Capture IP / user agent from the PostgREST request when available
  -- (browser inserts). Webhook inserts keep whatever the function supplied.
  begin
    hdrs := current_setting('request.headers', true)::json;
  exception when others then
    hdrs := null;
  end;
  if hdrs is not null then
    if new.ip_address is null then
      new.ip_address := nullif(btrim(split_part(
        coalesce(hdrs->>'cf-connecting-ip', hdrs->>'x-forwarded-for', ''), ',', 1)), '');
    end if;
    if new.user_agent is null then
      new.user_agent := left(hdrs->>'user-agent', 512);
    end if;
  end if;

  new.consent_text := left(new.consent_text, 4000);
  new.source_url := left(new.source_url, 2048);
  return new;
end;
$$;

drop trigger if exists sms_consent_events_before_insert on public.sms_consent_events;
create trigger sms_consent_events_before_insert
  before insert on public.sms_consent_events
  for each row execute function public.sms_consent_events_before_insert();

create or replace function public.sms_consent_events_immutable()
returns trigger
language plpgsql
as $$
begin
  raise exception 'sms_consent_events is append-only';
end;
$$;

drop trigger if exists sms_consent_events_no_update on public.sms_consent_events;
create trigger sms_consent_events_no_update
  before update or delete on public.sms_consent_events
  for each row execute function public.sms_consent_events_immutable();

-- ——— RLS: anon may only insert genuine web-form opt-ins ———
alter table public.sms_consent_events enable row level security;

drop policy if exists "Anon can record web opt-in" on public.sms_consent_events;
create policy "Anon can record web opt-in"
  on public.sms_consent_events
  for insert
  to anon, authenticated
  with check (
    event_type = 'opt_in'
    and consent_status = 'opted_in'
    and consent_method = 'web_form_checkbox'
    and consent_text <> ''
    and twilio_message_sid is null
  );

revoke all on public.sms_consent_events from anon, authenticated;
grant insert on public.sms_consent_events to anon, authenticated;
grant all on public.sms_consent_events to service_role;

-- ——— current status per phone number ———
-- Double opt-in: a web checkbox alone is only PENDING. A number may be sent
-- non-exempt texts only after the person replied YES (confirm) - or START after
-- a STOP - and with no later STOP. A new web-form opt-in never overrides a STOP:
-- only the person replying START can lift an opt-out.
create or replace view public.sms_phone_status
with (security_invoker = true) as
select
  phone_e164,
  bool_or(event_type = 'opt_in') as has_opt_in,
  max(created_at) filter (where event_type = 'opt_in') as last_opt_in_at,
  max(created_at) filter (where event_type = 'confirmation_sent') as last_confirmation_sent_at,
  count(*) filter (where event_type = 'confirmation_sent'
                   and created_at > now() - interval '24 hours') as confirmations_last_24h,
  max(created_at) filter (where event_type in ('confirm', 'resubscribe')) as last_confirmed_at,
  max(created_at) filter (where event_type = 'opt_out') as last_opt_out_at,
  max(created_at) filter (where event_type = 'resubscribe') as last_resubscribe_at,
  -- waiting for the person to reply YES
  (
    bool_or(event_type = 'opt_in')
    and coalesce(max(created_at) filter (where event_type = 'opt_in'), '-infinity'::timestamptz)
        > coalesce(max(created_at) filter (where event_type in ('confirm', 'resubscribe')), '-infinity'::timestamptz)
    and (
      max(created_at) filter (where event_type = 'opt_out') is null
      or coalesce(max(created_at) filter (where event_type = 'resubscribe'), '-infinity'::timestamptz)
         > max(created_at) filter (where event_type = 'opt_out')
    )
  ) as pending_confirmation,
  (
    max(created_at) filter (where event_type in ('confirm', 'resubscribe')) is not null
    and (
      max(created_at) filter (where event_type = 'opt_out') is null
      or coalesce(max(created_at) filter (where event_type = 'resubscribe'), '-infinity'::timestamptz)
         > max(created_at) filter (where event_type = 'opt_out')
    )
  ) as can_send_non_exempt
from public.sms_consent_events
group by phone_e164;

revoke all on public.sms_phone_status from anon, authenticated;
grant select on public.sms_phone_status to service_role;
