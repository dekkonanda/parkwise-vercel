-- Jalankan seluruh SQL ini di Supabase > SQL Editor > New query
create table if not exists public.slots (
  slot_id text primary key,
  status text not null default 'free' check (status in ('free','occupied','reserved','fault')),
  updated_at timestamptz not null default now()
);
create table if not exists public.tickets (
  id bigint generated always as identity primary key,
  token text not null unique,
  code text not null unique,
  slot_id text not null references public.slots(slot_id),
  door text not null check (door in ('A','B','C')),
  category text not null check (category in ('ev','priority','standard')),
  status text not null default 'active' check (status in ('active','cancelled','used','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes')
);
insert into public.slots(slot_id) select z||n from (values('A'),('B'),('C')) as zones(z) cross join generate_series(1,10) n on conflict(slot_id) do nothing;
create or replace function public.create_parkwise_ticket(p_slot text,p_door text,p_category text,p_token text,p_code text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare current_status text;
begin
  select status into current_status from slots where slot_id=p_slot for update;
  if not found then return jsonb_build_object('ok',false,'message','Slot tidak ditemukan.'); end if;
  if current_status <> 'free' then return jsonb_build_object('ok',false,'message','Slot sudah tidak tersedia. Silakan pilih slot lain.'); end if;
  insert into tickets(token,code,slot_id,door,category) values(p_token,p_code,p_slot,p_door,p_category);
  update slots set status='reserved',updated_at=now() where slot_id=p_slot;
  return jsonb_build_object('ok',true,'message','Tiket berhasil dibuat.');
end; $$;
revoke all on function public.create_parkwise_ticket(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.create_parkwise_ticket(text,text,text,text,text) to service_role;
