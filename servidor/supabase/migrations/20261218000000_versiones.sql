-- Historial de versiones en la nube (Héroe y Leyenda): copia del personaje antes de sobrescribirlo.
create table if not exists public.personaje_versiones (
  id          uuid primary key default gen_random_uuid(),
  personaje_id uuid not null references public.personajes(id) on delete cascade,
  usuario_id  uuid not null references public.usuarios(id) on delete cascade,
  nombre      text not null,
  datos       jsonb not null,
  motivo      text not null default 'Antes de guardar',
  creada      timestamptz not null default now()
);
create index if not exists personaje_versiones_pj on public.personaje_versiones(personaje_id, creada desc);
alter table public.personaje_versiones enable row level security;
revoke all on public.personaje_versiones from anon, authenticated;
grant select, insert, delete on public.personaje_versiones to service_role;
