-- «Invitá a un amigo» (0.39): cada cuenta tiene un código; si un amigo entra con ese código y
-- después apoya en Patreon (Héroe o Leyenda), quien lo invitó gana 30 días de Héroe gratis.
-- Solo la función «api» lee y escribe (RLS activado y sin políticas).
alter table public.usuarios add column if not exists codigo_amigo text unique check (codigo_amigo ~ '^[A-Z2-9]{6}$');
alter table public.usuarios add column if not exists heroe_hasta timestamptz;

create table if not exists public.referidos (
  referido_id  uuid primary key references public.usuarios(id) on delete cascade,  -- cada cuenta, un solo padrino
  referente_id uuid not null references public.usuarios(id) on delete cascade,
  creado       timestamptz not null default now(),
  premiado     timestamptz,                                                       -- cuándo se dio el premio (una sola vez)
  check (referido_id <> referente_id)
);
create index if not exists referidos_referente on public.referidos (referente_id);

alter table public.referidos enable row level security;
revoke all on public.referidos from anon, authenticated;
grant select, insert, update, delete on public.referidos to service_role;
