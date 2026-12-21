-- Cartelera «Buscar grupo» (0.38): los másters publican partidas y los jugadores se apuntan.
-- Publicar pide sesión (cuenta de Patreon, también gratis); ver y apuntarse no.
-- Solo la función «api» lee y escribe (RLS activado y sin políticas).
create table if not exists public.partidas (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.usuarios(id) on delete cascade,
  creado      timestamptz not null default now(),
  expira      timestamptz not null default now() + interval '30 days',
  titulo      text not null check (char_length(titulo) between 3 and 80),
  sistema     text not null default 'D&D 5e' check (char_length(sistema) <= 40),
  cuando      text not null default '' check (char_length(cuando) <= 80),   -- «Sábados 21 h (ARG)», texto libre
  nivel       text not null default '' check (char_length(nivel) <= 40),    -- «Nivel 3, novatos bienvenidos»
  plazas      integer not null default 4 check (plazas between 1 and 10),
  idioma      text not null default 'Español' check (char_length(idioma) <= 30),
  contacto    text not null default '' check (char_length(contacto) <= 120), -- Discord, enlace de invitación…
  descripcion text not null default '' check (char_length(descripcion) <= 1200),
  activa      boolean not null default true
);
create index if not exists partidas_activas on public.partidas (activa, expira desc);

create table if not exists public.apuntados (
  id          bigint generated always as identity primary key,
  partida_id  uuid not null references public.partidas(id) on delete cascade,
  creado      timestamptz not null default now(),
  nombre      text not null check (char_length(nombre) between 2 and 40),
  contacto    text not null check (char_length(contacto) between 2 and 120),
  mensaje     text not null default '' check (char_length(mensaje) <= 400)
);
create index if not exists apuntados_partida on public.apuntados (partida_id);

alter table public.partidas  enable row level security;
alter table public.apuntados enable row level security;
revoke all on public.partidas, public.apuntados from anon, authenticated;
grant select, insert, update, delete on public.partidas, public.apuntados to service_role;
grant usage, select on all sequences in schema public to service_role;
