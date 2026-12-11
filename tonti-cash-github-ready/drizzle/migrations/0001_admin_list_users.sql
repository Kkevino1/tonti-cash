
create or replace function public.admin_list_users()
returns table (id uuid, email text, full_name text, city text, created_at timestamptz, roles text[])
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Accès refusé';
  end if;
  return query
    select p.id, u.email::text, p.full_name, p.city, p.created_at,
      coalesce(array_agg(r.role::text) filter (where r.role is not null), '{}')
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.user_roles r on r.user_id = p.id
    group by p.id, u.email;
end $$;
revoke execute on function public.admin_list_users() from anon, public;
grant execute on function public.admin_list_users() to authenticated;
