-- Ejecutar después de profiles.sql.
-- Todos los perfiles conservan el acceso normal al manual; role solo protege el panel.
alter table public.profiles add column if not exists role text not null default 'user';
alter table public.profiles add column if not exists blocked boolean not null default false;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin'));

drop function if exists public.list_admin_users();
drop function if exists public.set_user_role(uuid, text);
drop function if exists public.set_user_password(uuid, text);
drop function if exists public.create_admin_user(text, text, text);
drop function if exists public.delete_admin_user(uuid);

create or replace function public.list_admin_users()
returns table(id uuid, email text, username text, role text, blocked boolean)
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then raise exception 'No autorizado.'; end if;
  return query
    select p.id, u.email::text, p.username, p.role, p.blocked
    from public.profiles p
    join auth.users u on u.id = p.id
    order by lower(p.username);
end;
$$;

create or replace function public.create_admin_user(target_email text, target_username text, target_password text)
returns uuid
language plpgsql security definer set search_path = public, auth, extensions
as $$
declare
  created_user_id uuid := gen_random_uuid();
  normalized_email text := lower(trim(coalesce(target_email, '')));
  normalized_username text := trim(coalesce(target_username, ''));
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then
    raise exception 'No autorizado.';
  end if;
  if char_length(normalized_email) > 254
    or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Escribe un correo electrónico válido.';
  end if;
  if char_length(normalized_username) < 3 or char_length(normalized_username) > 50 then
    raise exception 'El usuario debe tener entre 3 y 50 caracteres.';
  end if;
  if target_password is null or char_length(target_password) < 8 then
    raise exception 'La contraseña debe tener al menos 8 caracteres.';
  end if;
  if exists (select 1 from public.profiles p where lower(p.username) = lower(normalized_username)) then
    raise exception 'Ese nombre de usuario ya está registrado.';
  end if;
  if exists (select 1 from auth.users u where lower(u.email) = normalized_email and u.deleted_at is null) then
    raise exception 'Ese correo electrónico ya está registrado.';
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, reauthentication_token, phone_change, phone_change_token,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_sso_user, is_anonymous
  ) values (
    '00000000-0000-0000-0000-000000000000', created_user_id, 'authenticated', 'authenticated',
    normalized_email, extensions.crypt(target_password, extensions.gen_salt('bf', 10)), now(),
    '', '', '', '', '', '', '', '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('username', normalized_username),
    now(), now(), false, false
  );

  insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  values (
    created_user_id::text,
    created_user_id,
    jsonb_build_object('sub', created_user_id::text, 'email', normalized_email, 'email_verified', true),
    'email',
    now(),
    now()
  )
  on conflict do nothing;

  insert into public.profiles (id, username, role, blocked)
  values (created_user_id, normalized_username, 'user', false)
  on conflict (id) do update
    set username = excluded.username, role = 'user', blocked = false;

  return created_user_id;
end;
$$;

update auth.users
set confirmation_token = coalesce(confirmation_token, ''),
    recovery_token = coalesce(recovery_token, ''),
    email_change_token_new = coalesce(email_change_token_new, ''),
    email_change = coalesce(email_change, ''),
    email_change_token_current = coalesce(email_change_token_current, ''),
    reauthentication_token = coalesce(reauthentication_token, ''),
    phone_change = coalesce(phone_change, ''),
    phone_change_token = coalesce(phone_change_token, '')
where (confirmation_token is null
  or recovery_token is null
  or email_change_token_new is null
  or email_change is null
  or email_change_token_current is null
  or reauthentication_token is null
  or phone_change is null
  or phone_change_token is null)
  and deleted_at is null;

insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
select u.id::text, u.id,
  jsonb_build_object(
    'sub', u.id::text,
    'email', lower(u.email),
    'email_verified', u.email_confirmed_at is not null
  ),
  'email', now(), now()
from auth.users u
where u.email is not null
  and u.deleted_at is null
  and u.raw_app_meta_data->>'provider' = 'email'
  and not exists (
    select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email'
  )
on conflict do nothing;

create or replace function public.delete_admin_user(target_user_id uuid)
returns void
language plpgsql security definer set search_path = public, auth
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then
    raise exception 'No autorizado.';
  end if;
  if target_user_id = auth.uid() then
    raise exception 'No puedes eliminar tu propio usuario.';
  end if;
  if exists (select 1 from public.profiles p where p.id = target_user_id and p.role = 'admin') then
    raise exception 'No puedes eliminar a otro administrador.';
  end if;
  if not exists (select 1 from public.profiles p where p.id = target_user_id) then
    raise exception 'No encontramos ese usuario.';
  end if;

  delete from public.profiles where id = target_user_id;
  delete from auth.users where id = target_user_id;
  if not found then
    raise exception 'No encontramos ese usuario.';
  end if;
end;
$$;

create or replace function public.set_user_blocked(target_user_id uuid, target_blocked boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then raise exception 'No autorizado.'; end if;
  if target_user_id = auth.uid() then raise exception 'No puedes bloquear tu propio usuario.'; end if;
  if exists (select 1 from public.profiles p where p.id = target_user_id and p.role = 'admin') then raise exception 'No puedes bloquear a otro administrador.'; end if;
  update public.profiles set blocked = target_blocked where id = target_user_id;
end;
$$;

create or replace function public.set_user_password(target_user_id uuid, target_password text)
returns void
language plpgsql security definer set search_path = public, auth, extensions
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then
    raise exception 'No autorizado.';
  end if;
  if target_password is null or char_length(target_password) < 8 then
    raise exception 'La contraseña debe tener al menos 8 caracteres.';
  end if;
  if not exists (select 1 from auth.users where id = target_user_id) then
    raise exception 'No encontramos ese usuario.';
  end if;
  update auth.users
  set encrypted_password = extensions.crypt(target_password, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = target_user_id;

  insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  select u.id::text, u.id,
    jsonb_build_object('sub', u.id::text, 'email', lower(u.email), 'email_verified', u.email_confirmed_at is not null),
    'email', now(), now()
  from auth.users u
  where u.id = target_user_id and u.email is not null
  on conflict do nothing;
end;
$$;

create table if not exists public.card_settings (
  card_id text primary key,
  cat text not null default '',
  rate text not null default '',
  validity text not null default '',
  admin text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.card_settings enable row level security;
drop policy if exists "Authenticated users can read card settings" on public.card_settings;
create policy "Authenticated users can read card settings"
on public.card_settings for select to authenticated using (true);

drop function if exists public.get_card_settings();
create or replace function public.get_card_settings()
returns table(card_id text, cat text, rate text, validity text, admin text, updated_at timestamptz)
language sql security definer set search_path = public
as $$ select c.card_id, c.cat, c.rate, c.validity, c.admin, c.updated_at from public.card_settings c order by c.card_id; $$;

create or replace function public.set_card_settings(target_card_id text, target_cat text, target_rate text, target_validity text, target_admin text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and not p.blocked) then raise exception 'No autorizado.'; end if;
  insert into public.card_settings(card_id, cat, rate, validity, admin, updated_at)
  values (target_card_id, coalesce(target_cat, ''), coalesce(target_rate, ''), coalesce(target_validity, ''), coalesce(target_admin, ''), now())
  on conflict (card_id) do update set cat = excluded.cat, rate = excluded.rate, validity = excluded.validity, admin = excluded.admin, updated_at = now();
end;
$$;

revoke all on function public.list_admin_users() from public;
revoke all on function public.create_admin_user(text, text, text) from public;
revoke all on function public.delete_admin_user(uuid) from public;
revoke all on function public.set_user_blocked(uuid, boolean) from public;
revoke all on function public.set_user_password(uuid, text) from public;
revoke all on function public.get_card_settings() from public;
revoke all on function public.set_card_settings(text, text, text, text, text) from public;
grant execute on function public.list_admin_users() to authenticated;
grant execute on function public.create_admin_user(text, text, text) to authenticated;
grant execute on function public.delete_admin_user(uuid) to authenticated;
grant execute on function public.set_user_blocked(uuid, boolean) to authenticated;
grant execute on function public.set_user_password(uuid, text) to authenticated;
grant execute on function public.get_card_settings() to authenticated;
grant execute on function public.set_card_settings(text, text, text, text, text) to authenticated;
notify pgrst, 'reload schema';
