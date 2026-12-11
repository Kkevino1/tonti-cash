
create type public.app_role as enum ('admin','member');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create table public.tontine_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  contribution_amount integer not null check (contribution_amount > 0),
  frequency text not null check (frequency in ('hebdomadaire','mensuelle')),
  max_members integer not null check (max_members between 2 and 50),
  start_date date not null,
  status text not null default 'ouvert' check (status in ('ouvert','en_cours','termine','suspendu')),
  rules text not null default '',
  late_policy text not null default '',
  is_demo boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.tontine_groups to authenticated;
grant all on public.tontine_groups to service_role;
alter table public.tontine_groups enable row level security;

create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.tontine_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  payout_position integer not null check (payout_position > 0),
  joined_at timestamptz not null default now(),
  unique (group_id, user_id),
  unique (group_id, payout_position)
);
grant select, insert, update, delete on public.group_members to authenticated;
grant all on public.group_members to service_role;
alter table public.group_members enable row level security;

create or replace function public.is_group_member(_group_id uuid, _user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = _group_id and user_id = _user_id)
$$;

create or replace function public.shares_group(_a uuid, _b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members m1 join public.group_members m2 on m1.group_id = m2.group_id
                 where m1.user_id = _a and m2.user_id = _b)
$$;

create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.tontine_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null default '',
  rules_accepted boolean not null default false,
  status text not null default 'en_attente' check (status in ('en_attente','acceptee','refusee')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index join_requests_one_pending on public.join_requests(group_id, user_id) where status = 'en_attente';
grant select, insert, update, delete on public.join_requests to authenticated;
grant all on public.join_requests to service_role;
alter table public.join_requests enable row level security;

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.tontine_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  cycle_number integer not null check (cycle_number > 0),
  amount integer not null check (amount > 0),
  payment_date date not null,
  reference text not null,
  status text not null default 'simule' check (status in ('en_attente','confirme','rejete','simule')),
  method text not null default 'demo',
  proof_note text not null default '',
  is_demo boolean not null default true,
  recorded_by uuid,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;

create table public.distributions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.tontine_groups(id) on delete cascade,
  beneficiary_id uuid not null references public.profiles(id) on delete cascade,
  cycle_number integer not null check (cycle_number > 0),
  amount integer not null check (amount >= 0),
  distribution_date date not null,
  reference text not null default '',
  status text not null default 'prevue' check (status in ('prevue','effectuee','annulee')),
  is_demo boolean not null default true,
  recorded_by uuid,
  created_at timestamptz not null default now(),
  unique (group_id, cycle_number)
);
grant select, insert, update, delete on public.distributions to authenticated;
grant all on public.distributions to service_role;
alter table public.distributions enable row level security;

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.tontine_groups(id) on delete cascade,
  actor_id uuid,
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.activity_log to authenticated;
grant all on public.activity_log to service_role;
alter table public.activity_log enable row level security;

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;

-- Policies
create policy "profil: lire le sien, co-membres, admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(),'admin') or public.shares_group(auth.uid(), id));
create policy "profil: modifier le sien" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profil: créer le sien" on public.profiles for insert to authenticated with check (id = auth.uid());

create policy "roles: lire les siens ou admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "roles: admin ajoute" on public.user_roles for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "roles: admin retire" on public.user_roles for delete to authenticated using (public.has_role(auth.uid(),'admin') and user_id <> auth.uid());

create policy "groupes: lecture connectée" on public.tontine_groups for select to authenticated using (true);
create policy "groupes: admin crée" on public.tontine_groups for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "groupes: admin modifie" on public.tontine_groups for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "groupes: admin supprime" on public.tontine_groups for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create policy "membres: lecture membres du groupe ou admin" on public.group_members for select to authenticated
  using (public.is_group_member(group_id, auth.uid()) or public.has_role(auth.uid(),'admin'));
create policy "membres: admin gère insert" on public.group_members for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "membres: admin gère update" on public.group_members for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "membres: admin gère delete" on public.group_members for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create policy "demandes: lire les siennes ou admin" on public.join_requests for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "demandes: créer la sienne" on public.join_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'en_attente' and rules_accepted = true and reviewed_by is null);
create policy "demandes: admin traite" on public.join_requests for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "demandes: annuler la sienne en attente" on public.join_requests for delete to authenticated
  using ((user_id = auth.uid() and status = 'en_attente') or public.has_role(auth.uid(),'admin'));

create policy "paiements: membres du groupe ou admin" on public.payments for select to authenticated
  using (public.is_group_member(group_id, auth.uid()) or public.has_role(auth.uid(),'admin'));
create policy "paiements: admin insert" on public.payments for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "paiements: admin update" on public.payments for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "paiements: admin delete" on public.payments for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create policy "distributions: membres du groupe ou admin" on public.distributions for select to authenticated
  using (public.is_group_member(group_id, auth.uid()) or public.has_role(auth.uid(),'admin'));
create policy "distributions: admin insert" on public.distributions for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "distributions: admin update" on public.distributions for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "distributions: admin delete" on public.distributions for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create policy "activité: membres du groupe ou admin" on public.activity_log for select to authenticated
  using (public.is_group_member(group_id, auth.uid()) or public.has_role(auth.uid(),'admin'));

create policy "audit: admin uniquement" on public.audit_log for select to authenticated using (public.has_role(auth.uid(),'admin'));

create policy "notifs: les siennes" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifs: marquer lues" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifs: supprimer les siennes" on public.notifications for delete to authenticated using (user_id = auth.uid());

-- New user: profile + member role; very first user becomes admin
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Audit trail (server-side, cannot be bypassed by the client)
create or replace function public.audit_changes()
returns trigger language plpgsql security definer set search_path = public as $$
declare rec jsonb; rid uuid;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  rid := (rec->>'id')::uuid;
  insert into public.audit_log(actor_id, action, entity, entity_id, details)
  values (auth.uid(), tg_op, tg_table_name, rid,
    case when tg_op = 'UPDATE' then jsonb_build_object('avant', to_jsonb(old), 'apres', to_jsonb(new)) else rec end);
  return null;
end $$;
create trigger audit_groups after insert or update or delete on public.tontine_groups for each row execute function public.audit_changes();
create trigger audit_members after insert or update or delete on public.group_members for each row execute function public.audit_changes();
create trigger audit_requests after update or delete on public.join_requests for each row execute function public.audit_changes();
create trigger audit_payments after insert or update or delete on public.payments for each row execute function public.audit_changes();
create trigger audit_distributions after insert or update or delete on public.distributions for each row execute function public.audit_changes();
create trigger audit_roles after insert or delete on public.user_roles for each row execute function public.audit_changes();

-- Group activity + notifications
create or replace function public.group_activity()
returns trigger language plpgsql security definer set search_path = public as $$
declare nm text;
begin
  if tg_table_name = 'group_members' and tg_op = 'INSERT' then
    select full_name into nm from public.profiles where id = new.user_id;
    insert into public.activity_log(group_id, actor_id, action, details)
      values (new.group_id, auth.uid(), 'Nouveau membre', coalesce(nullif(nm,''),'Un membre') || ' rejoint le groupe (position ' || new.payout_position || ')');
    insert into public.notifications(user_id, title, body, link)
      values (new.user_id, 'Bienvenue dans le groupe', 'Vous êtes bénéficiaire en position ' || new.payout_position || '.', '/groupes/' || new.group_id);
  elsif tg_table_name = 'payments' and tg_op = 'INSERT' then
    insert into public.activity_log(group_id, actor_id, action, details)
      values (new.group_id, auth.uid(), 'Cotisation enregistrée', 'Cycle ' || new.cycle_number || ' — ' || new.amount || ' FCFA — statut : ' || new.status);
    insert into public.notifications(user_id, title, body, link)
      values (new.user_id, 'Cotisation enregistrée', 'Cycle ' || new.cycle_number || ' : ' || new.amount || ' FCFA (' || new.status || ', démo).', '/groupes/' || new.group_id);
  elsif tg_table_name = 'payments' and tg_op = 'UPDATE' and new.status <> old.status then
    insert into public.activity_log(group_id, actor_id, action, details)
      values (new.group_id, auth.uid(), 'Statut de cotisation modifié', 'Cycle ' || new.cycle_number || ' : ' || old.status || ' → ' || new.status);
    insert into public.notifications(user_id, title, body, link)
      values (new.user_id, 'Statut de cotisation mis à jour', 'Cycle ' || new.cycle_number || ' : ' || new.status, '/groupes/' || new.group_id);
  elsif tg_table_name = 'distributions' and tg_op = 'INSERT' then
    insert into public.activity_log(group_id, actor_id, action, details)
      values (new.group_id, auth.uid(), 'Distribution enregistrée', 'Cycle ' || new.cycle_number || ' — ' || new.amount || ' FCFA — ' || new.status);
    insert into public.notifications(user_id, title, body, link)
      values (new.beneficiary_id, 'Distribution enregistrée', 'Cycle ' || new.cycle_number || ' : ' || new.amount || ' FCFA (' || new.status || ', démo).', '/groupes/' || new.group_id);
  elsif tg_table_name = 'join_requests' and tg_op = 'UPDATE' and new.status <> old.status then
    insert into public.notifications(user_id, title, body, link)
      values (new.user_id,
        case when new.status = 'acceptee' then 'Demande acceptée' else 'Demande refusée' end,
        'Votre demande d''adhésion a été ' || case when new.status = 'acceptee' then 'acceptée.' else 'refusée.' end,
        '/groupes/' || new.group_id);
  elsif tg_table_name = 'tontine_groups' and tg_op = 'UPDATE' then
    insert into public.activity_log(group_id, actor_id, action, details)
      values (new.id, auth.uid(), 'Règles ou calendrier modifiés', 'Le groupe a été mis à jour par un administrateur');
  end if;
  return null;
end $$;
create trigger act_members after insert on public.group_members for each row execute function public.group_activity();
create trigger act_payments after insert or update on public.payments for each row execute function public.group_activity();
create trigger act_distributions after insert on public.distributions for each row execute function public.group_activity();
create trigger act_requests after update on public.join_requests for each row execute function public.group_activity();
create trigger act_groups after update on public.tontine_groups for each row execute function public.group_activity();

-- Demo data (clearly labelled)
insert into public.tontine_groups (name, description, contribution_amount, frequency, max_members, start_date, status, rules, late_policy, is_demo) values
('[DÉMO] Tontine Solidarité Mensuelle', 'Groupe d''exemple : 10 membres cotisent chaque mois, un membre reçoit la cagnotte du cycle selon l''ordre défini.', 25000, 'mensuelle', 10, current_date + 30, 'ouvert',
 'Chaque membre verse 25 000 FCFA par mois. À chaque cycle, le bénéficiaire désigné reçoit la somme des cotisations effectivement reçues pour ce cycle. L''ordre des bénéficiaires est fixé à l''adhésion et consultable par tous les membres. Aucun rendement n''est promis.',
 'Un retard est signalé au groupe. La distribution du cycle ne porte que sur les cotisations reçues.', true),
('[DÉMO] Épargne Hebdo Commerçants', 'Groupe d''exemple : cotisation hebdomadaire modeste pour 6 membres.', 5000, 'hebdomadaire', 6, current_date + 7, 'ouvert',
 'Chaque membre verse 5 000 FCFA par semaine pendant 6 semaines. Chaque semaine, un bénéficiaire reçoit les cotisations reçues pour la semaine. Pas de frais cachés, pas de rendement promis.',
 'Les retards sont visibles dans le journal du groupe.', true),
('[DÉMO] Projet Familial 12 mois', 'Groupe d''exemple : 12 membres, cotisation mensuelle de 50 000 FCFA.', 50000, 'mensuelle', 12, current_date + 45, 'ouvert',
 'Cotisation mensuelle de 50 000 FCFA. Le bénéficiaire de chaque mois reçoit le total des cotisations effectivement reçues. L''ordre est publié avant le démarrage.',
 'En cas de défaut prolongé, l''administrateur peut suspendre le groupe après information des membres.', true);
