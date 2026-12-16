-- Errores y sugerencias que mandan los grupos desde la extensión (0.29).
-- Solo la función «api» escribe; Arnaldo las lee en el panel de Supabase (Table Editor → sugerencias).
create table if not exists public.sugerencias (
  id        bigint generated always as identity primary key,
  creado    timestamptz not null default now(),
  tipo      text not null check (tipo in ('error', 'sugerencia', 'otro')),
  texto     text not null check (char_length(texto) between 5 and 3000),
  contacto  text check (char_length(contacto) <= 120),
  version   text check (char_length(version) <= 20),
  detalles  text check (char_length(detalles) <= 500)
);
alter table public.sugerencias enable row level security;
grant select, insert on public.sugerencias to service_role;
grant usage, select on all sequences in schema public to service_role;
