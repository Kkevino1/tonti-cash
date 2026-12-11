
create table public.member_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  country text not null default 'Côte d''Ivoire',
  phone text,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.member_contacts to authenticated;
grant all on public.member_contacts to service_role;
alter table public.member_contacts enable row level security;
create policy "contacts: les siens ou admin" on public.member_contacts for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "contacts: créer les siens" on public.member_contacts for insert to authenticated with check (user_id = auth.uid());
create policy "contacts: modifier les siens" on public.member_contacts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table public.payments alter column method set default 'demo_manuel';
comment on column public.payments.method is 'demo_manuel | especes_demo | mobile_money_futur (aucun paiement réel en démo)';
