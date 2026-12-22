-- Guiones y campañas del máster en su cuenta (Leyenda): una fila por usuario.
-- «version» sube en cada guardado para que dos dispositivos no se pisen.
create table if not exists public.preparacion (
  usuario_id  uuid primary key references public.usuarios(id) on delete cascade,
  datos       jsonb not null,
  version     integer not null default 1,
  actualizado timestamptz not null default now()
);
alter table public.preparacion enable row level security; -- sin políticas: solo la función «api»
revoke all on public.preparacion from anon, authenticated;
grant select, insert, update, delete on public.preparacion to service_role;
