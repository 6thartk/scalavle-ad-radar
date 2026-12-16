create table analisis (
  id text primary key,
  cliente_id text not null references clientes(id) on delete cascade,
  enlace_marca text not null,
  pais text not null,
  notas text not null default '',
  estado text not null,
  error text not null default '',
  resumen text not null default '',
  palabras jsonb not null default '[]'::jsonb,
  conteos jsonb not null default '{}'::jsonb,
  patrones jsonb not null default '[]'::jsonb,
  pruebas jsonb not null default '[]'::jsonb,
  creado text not null,
  actualizado text not null,
  constraint analisis_estado check (estado in ('pendiente', 'en_proceso', 'listo', 'fallido'))
);

create index analisis_cliente on analisis (cliente_id, creado desc);
