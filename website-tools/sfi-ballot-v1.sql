create schema if not exists sfi_ballot;
revoke all on schema sfi_ballot from public, anon, authenticated;
create table sfi_ballot.accounts (
 id uuid primary key default gen_random_uuid(),
 handle text not null unique check(handle ~ '^[a-z0-9_]{4,28}$'),
 secret text not null,
 joined date not null default current_date
);
create table sfi_ballot.sessions (
 digest text primary key, account uuid not null references sfi_ballot.accounts on delete cascade,
 expires timestamptz not null default now()+interval '12 hours'
);
create table sfi_ballot.votes (
 proposal text not null check(proposal in ('kroppsvisitasjon','barn','tvang','musikkrom','svar')),
 account uuid not null references sfi_ballot.accounts on delete cascade,
 choice smallint not null check(choice in (0,1,2)),
 consent_version text not null default '1',
 primary key(proposal,account)
);
create table sfi_ballot.limits (bucket text primary key, counter integer not null, expires timestamptz not null);
alter table sfi_ballot.accounts enable row level security;
alter table sfi_ballot.sessions enable row level security;
alter table sfi_ballot.votes enable row level security;
alter table sfi_ballot.limits enable row level security;
revoke all on all tables in schema sfi_ballot from public,anon,authenticated;
create function public.sfi_ballot_v1(cmd text, args jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
 uid uuid; pid text := args->>'proposal'; n int; totals jsonb; mypick int;
begin
 if encode(sha256(convert_to(coalesce(current_setting('request.headers', true)::jsonb->>'x-vote-access',''),'UTF8')),'hex') is distinct from 'KEYHASH' then
  raise insufficient_privilege;
 end if;
 if cmd='limit' then
   delete from sfi_ballot.limits where expires<now();
   delete from sfi_ballot.sessions where expires<now();
   insert into sfi_ballot.limits as l values(args->>'bucket',1,now()+interval '15 minutes')
     on conflict(bucket) do update set counter=l.counter+1 returning counter into n;
   return to_jsonb(n);
 elsif cmd='lookup' then
   return coalesce((select jsonb_build_object('id',id,'secret',secret) from sfi_ballot.accounts where handle=args->>'handle'),'{}'::jsonb);
 elsif cmd in ('signup','login') then
   if cmd='signup' then
     insert into sfi_ballot.accounts(handle,secret) values(args->>'handle',args->>'secret')
       on conflict(handle) do nothing returning id into uid;
   else
     select id into uid from sfi_ballot.accounts where id=(args->>'id')::uuid;
   end if;
   if uid is null then return '{"error":"account"}'::jsonb; end if;
   insert into sfi_ballot.sessions(digest,account) values(args->>'digest',uid);
 elsif cmd='logout' then
   delete from sfi_ballot.sessions where digest=args->>'digest';
   return '{}'::jsonb;
 elsif cmd in ('state','vote','withdraw','erase') then
   select account into uid from sfi_ballot.sessions where digest=args->>'digest' and expires>now();
   if uid is null and cmd<>'state' then return '{"error":"login"}'::jsonb; end if;
   if cmd='erase' then
     delete from sfi_ballot.accounts where id=uid;
     return '{}'::jsonb;
   elsif cmd='withdraw' then
     delete from sfi_ballot.votes where proposal=pid and account=uid;
   elsif cmd='vote' then
     if args->>'consent' is distinct from '1' then return '{"error":"consent"}'::jsonb; end if;
     insert into sfi_ballot.votes(proposal,account,choice) values(pid,uid,(args->>'choice')::int)
      on conflict(proposal,account) do update set choice=excluded.choice,consent_version='1';
   end if;
 else raise exception 'unknown action'; end if;
 select count(*),jsonb_build_array(count(*) filter(where choice=0),count(*) filter(where choice=1),count(*) filter(where choice=2)),max(choice) filter(where account=uid)
 into n,totals,mypick from sfi_ballot.votes where proposal=pid;
 return jsonb_build_object('signedIn',uid is not null,'count',n,'totals',case when n>=5 then totals end,'choice',mypick);
end $$;
revoke all on function public.sfi_ballot_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.sfi_ballot_v1(text,jsonb) to anon;