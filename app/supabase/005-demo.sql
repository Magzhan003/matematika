-- Миграция 005: демо-аккаунт (выполнить один раз в Supabase → SQL Editor после 004-students.sql).
--
-- Демо-аккаунт — обычный аккаунт учителя с пометкой «demo» в app_metadata. На сайте он видит всё,
-- но 5 минут, без печати, скачивания и копирования (это делает сайт, src/lib/demo.ts).
-- Здесь, на сервере, ему запрещено то, что могло бы навредить, ведь логин знают многие:
--   • создавать классы (а без класса нельзя создать учеников и работы),
--   • менять имя профиля.
--
-- Как создать демо-аккаунт (пароль придумайте сами, не короче 8 символов):
--   select public.admin_create_teacher('u-demo', 'ПАРОЛЬ', 'Демо');
--   select public.admin_make_demo('u-demo');
-- Сменить пароль демо, если его разнесли слишком широко:
--   select public.admin_reset_teacher('u-demo', 'НОВЫЙ-ПАРОЛЬ');

create or replace function public.is_demo() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (raw_app_meta_data ->> 'demo')::boolean from auth.users where id = auth.uid()), false)
$$;
grant execute on function public.is_demo() to authenticated;

-- Пометить учителя как демо (только из SQL Editor)
create or replace function public.admin_make_demo(p_login text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"demo": true}'::jsonb, updated_at = now()
  where email = lower(p_login) || '@teachers.invalid';
  if not found then raise exception 'no teacher %', p_login; end if;
end $$;
revoke all on function public.admin_make_demo(text) from public, anon, authenticated;

drop policy if exists classes_teacher on public.classes;
create policy classes_teacher on public.classes for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.my_role() = 'teacher' and not public.is_demo());

drop policy if exists profiles_name on public.profiles;
create policy profiles_name on public.profiles for update to authenticated
  using ((id = auth.uid() and not public.is_demo()) or public.is_my_student(id))
  with check ((id = auth.uid() and not public.is_demo()) or public.is_my_student(id));
