-- Clave para firmar el permiso de sala premium (la crea la función «api» sola la primera vez).
-- La privada nunca sale del servidor; la pública la leen las extensiones en GET /clave.
create table if not exists public.claves_firma (
  id        integer primary key check (id = 1),
  privada   jsonb not null,
  publica   jsonb not null,
  creada    timestamptz not null default now()
);
alter table public.claves_firma enable row level security;
revoke all on public.claves_firma from anon, authenticated;
grant select, insert on public.claves_firma to service_role;
