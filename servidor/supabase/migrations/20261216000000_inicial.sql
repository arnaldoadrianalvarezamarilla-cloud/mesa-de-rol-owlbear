-- Mesa de rol: base de datos inicial (cuentas, sesiones y personajes en la nube).
-- Solo la función «api» (con la clave secreta del servidor) lee y escribe estas tablas:
-- RLS activado y sin políticas = nadie más puede tocarlas, ni con la clave pública.

create table if not exists public.usuarios (
  id             uuid primary key default gen_random_uuid(),
  patreon_id     text unique not null,
  nombre         text not null default '',
  nivel          text not null default 'aventurero' check (nivel in ('aventurero', 'heroe', 'leyenda')),
  patreon_estado text,               -- active_patron, declined_patron, former_patron o null
  centavos       integer not null default 0,  -- lo que paga al mes en Patreon (centavos de USD)
  creado         timestamptz not null default now(),
  actualizado    timestamptz not null default now()
);

-- Sesiones de la extensión. Se guarda el hash SHA-256 del token, nunca el token.
create table if not exists public.sesiones (
  token_hash  text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  usuario_id  uuid not null references public.usuarios(id) on delete cascade,
  creada      timestamptz not null default now(),
  expira      timestamptz not null default now() + interval '90 days'
);
create index if not exists sesiones_usuario on public.sesiones(usuario_id);

create table if not exists public.personajes (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.usuarios(id) on delete cascade,
  nombre      text not null default 'Sin nombre',
  sistema     text not null default 'd20',
  datos       jsonb not null,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index if not exists personajes_usuario on public.personajes(usuario_id);

-- Registro de avisos de Patreon (para revisar altas y bajas si algo falla).
create table if not exists public.eventos_patreon (
  id         bigint generated always as identity primary key,
  evento     text not null,
  patreon_id text,
  nivel      text,
  recibido   timestamptz not null default now()
);

alter table public.usuarios        enable row level security;
alter table public.sesiones        enable row level security;
alter table public.personajes      enable row level security;
alter table public.eventos_patreon enable row level security;

-- Quitar acceso a las claves públicas (anon/authenticated): solo el servidor entra.
revoke all on public.usuarios, public.sesiones, public.personajes, public.eventos_patreon from anon, authenticated;

-- El servidor (service_role) sí necesita permisos. En proyectos nuevos Supabase puede no
-- darlos solo (opción «Grant API access to new tables automatically» desmarcada).
grant usage on schema public to service_role;
grant select, insert, update, delete on public.usuarios, public.sesiones, public.personajes, public.eventos_patreon to service_role;
grant usage, select on all sequences in schema public to service_role;
