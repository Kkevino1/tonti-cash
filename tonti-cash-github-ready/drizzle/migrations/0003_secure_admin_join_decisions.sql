create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  return new;
end;
$$;

-- Retire uniquement les rôles admin attribués à l'inscription, identifiés
-- par le même horodatage que le rôle member et un audit sans acteur.
delete from public.user_roles r
where r.role = 'admin'
  and exists (select 1 from public.user_roles m where m.user_id = r.user_id and m.role = 'member' and m.created_at = r.created_at)
  and exists (select 1 from public.audit_log a where a.entity = 'user_roles' and a.entity_id = r.id and a.action = 'INSERT' and a.actor_id is null);

alter policy "roles: admin ajoute" on public.user_roles
with check (public.has_role(auth.uid(), 'admin') and user_id <> auth.uid());

create or replace function public.decide_join_request(_request_id uuid, _accept boolean)
returns public.join_requests
language plpgsql security invoker set search_path = public as $$
declare
  req public.join_requests;
  grp public.tontine_groups;
  gid uuid;
  pos integer;
  existing_pos integer;
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'Accès réservé aux administrateurs.' using errcode = '42501';
  end if;
  if _accept is null then raise exception 'Décision invalide.'; end if;
  select group_id into gid from public.join_requests where id = _request_id;
  if not found then raise exception 'Demande introuvable.'; end if;
  -- Le verrou du groupe sérialise les décisions concurrentes de ce groupe.
  select * into grp from public.tontine_groups where id = gid for update;
  if not found then raise exception 'Groupe introuvable.'; end if;
  select * into req from public.join_requests where id = _request_id for update;
  if not found then raise exception 'Demande introuvable.'; end if;
  if req.status <> 'en_attente' then raise exception 'Cette demande a déjà été traitée.'; end if;
  if _accept then
    if not req.rules_accepted then raise exception 'Le demandeur doit accepter les règles du groupe.'; end if;
    if grp.status <> 'ouvert' then raise exception 'Ce groupe n’accepte pas de nouvelles adhésions.'; end if;
    select payout_position into existing_pos from public.group_members where group_id = gid and user_id = req.user_id;
    if existing_pos is null then
      if (select count(*) from public.group_members where group_id = gid) >= grp.max_members then
        raise exception 'Le groupe est complet.';
      end if;
      select s into pos from generate_series(1, grp.max_members) s
      where not exists (select 1 from public.group_members m where m.group_id = gid and m.payout_position = s)
      order by s limit 1;
      if pos is null then raise exception 'Le groupe est complet.'; end if;
      insert into public.group_members (group_id, user_id, payout_position) values (gid, req.user_id, pos);
    end if;
  end if;
  update public.join_requests set status = case when _accept then 'acceptee' else 'refusee' end,
    reviewed_by = auth.uid(), reviewed_at = now() where id = _request_id returning * into req;
  return req;
end;
$$;
revoke all on function public.decide_join_request(uuid, boolean) from public, anon;
grant execute on function public.decide_join_request(uuid, boolean) to authenticated;
comment on function public.decide_join_request(uuid, boolean) is 'Admin-only transactional decision; SECURITY INVOKER preserves RLS and existing audit/notification triggers.';