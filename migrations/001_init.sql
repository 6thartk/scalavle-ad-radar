create table app_runtime (
  name text primary key,
  value text not null
);

create table clientes (
  id text primary key,
  nombre text not null,
  instagram text not null default '',
  facebook text not null default '',
  que_vende text not null default '',
  palabras jsonb not null default '[]'::jsonb,
  creado text not null
);

create table busquedas (
  id text primary key,
  cliente_id text not null references clientes(id) on delete cascade,
  nombre text not null,
  pais text not null,
  palabras jsonb not null,
  creado text not null
);

create table referencias (
  id text primary key,
  cliente_id text not null references clientes(id) on delete cascade,
  anunciante text not null,
  library_id text not null,
  pais text not null default 'PE',
  consulta text not null default '',
  fecha_inicio text not null default '',
  fecha_revision text not null default '',
  formato text not null default '',
  versiones integer not null default 1,
  hook text not null default '',
  oferta text not null default '',
  cta text not null default '',
  notas text not null default '',
  visto text not null default '',
  inferido text not null default '',
  nivel text not null,
  ganador boolean not null default true,
  por_que text not null,
  por_que_texto text not null default '',
  senales jsonb not null default '[]'::jsonb,
  url text not null,
  origen text not null default 'equipo',
  captura bytea,
  captura_mime text not null default '',
  creado text not null,
  constraint referencias_library unique (cliente_id, library_id),
  constraint referencias_nivel check (nivel in ('video', 'imagen', 'primer cuadro', 'metadatos')),
  constraint referencias_versiones check (versiones between 1 and 99),
  constraint referencias_porque check (length(btrim(por_que)) > 0)
);

create table series (
  id text primary key,
  cliente_id text not null references clientes(id) on delete cascade,
  nombre text not null,
  plataforma text not null,
  pais text not null,
  consulta text not null,
  status text not null,
  filters text not null,
  frecuencia text not null default 'semanal',
  min_dias integer not null default 14,
  origen text not null default 'equipo',
  creado text not null,
  constraint series_busqueda unique (cliente_id, plataforma, pais, consulta, filters),
  constraint series_plataforma check (plataforma in ('Meta', 'TikTok', 'Pinterest', 'YouTube')),
  constraint series_frecuencia check (frecuencia in ('diario', 'interdiario', 'semanal')),
  constraint series_min_dias check (min_dias >= 1)
);

create table cortes (
  id text primary key,
  serie_id text not null references series(id) on delete cascade,
  fecha text not null,
  total_estimado integer,
  coverage text not null,
  coverage_note text not null default '',
  constraint cortes_fecha unique (serie_id, fecha),
  constraint cortes_coverage check (coverage in ('consultado', 'pendiente', 'sin cobertura'))
);

create table anuncios_corte (
  id text primary key,
  corte_id text not null references cortes(id) on delete cascade,
  ad_id text not null,
  marca text not null,
  titulo text not null default '',
  inicio text not null default '',
  url text not null,
  constraint anuncios_corte_id unique (corte_id, ad_id)
);

create index busquedas_cliente on busquedas (cliente_id);
create index referencias_cliente on referencias (cliente_id);
create index series_cliente on series (cliente_id);
create index cortes_serie on cortes (serie_id);
create index anuncios_corte_idx on anuncios_corte (corte_id);

-- Clientes de ejemplo. Las fichas salen de la muestra pública del repositorio y no son una consulta nueva.
insert into clientes (id, nombre, instagram, facebook, que_vende, palabras, creado) values
('future-dreams', 'Future Dreams', '', '', 'Pantalones y pantalones de buzo (track pants).', '["pantalón baggy","jogger","pantalón de buzo","track pants"]'::jsonb, '2026-12-15'),
('intepa-peru', 'Intepa Perú', '', '', 'Telas de punto por kilo y por rollo en Gamarra.', '["tela de punto","tela por kilo","tela por rollo","french terry"]'::jsonb, '2026-12-15');

insert into busquedas (id, cliente_id, nombre, pais, palabras, creado) values
('busqueda-future', 'future-dreams', 'Pantalones', 'PE', '["pantalón baggy","jogger","pantalón de buzo"]'::jsonb, '2026-12-15'),
('busqueda-intepa', 'intepa-peru', 'Telas de punto', 'PE', '["tela de punto","tela por kilo"]'::jsonb, '2026-12-15');

insert into referencias (
  id, cliente_id, anunciante, library_id, pais, consulta, fecha_inicio, fecha_revision,
  versiones, oferta, visto, inferido, nivel, ganador, por_que, por_que_texto, senales, url, origen, creado
) values
(
  'ref-silent-control', 'future-dreams', 'Silent Control', '1184044634376546', 'PE', 'jogger',
  '2026-12-15', '2026-12-15', 1, '2 polos + 2 joggers x S/100',
  'El título de la ficha dice: 2 polos + 2 joggers x S/100.',
  'Si Future Dreams tiene un pack de pantalones, el precio total es una variable a probar. Falta ver el video.',
  'metadatos', true,
  'Lleva 0 días desde la fecha de inicio en la ficha. El título agrupa 2 polos + 2 joggers por S/100. Señal pública: no estima ventas, gasto ni permanencia de la pauta.',
  'El título agrupa 2 polos + 2 joggers por S/100.',
  '["dias_activo"]'::jsonb,
  'https://www.facebook.com/ads/library/?id=1184044634376546',
  'ejemplo', '2026-12-15'
),
(
  'ref-meur-style', 'future-dreams', 'Tienda online - Meur Style', '1712072730632104', 'PE', 'pantalón baggy',
  '2026-12-15', '2026-12-15', 1, '3 looks por S/170',
  'El título menciona 3 looks por S/170.',
  'Puede inspirar una apertura de pantalón con tres usos, si el producto coincide. Falta ver la pieza.',
  'metadatos', true,
  'Lleva 0 días desde la fecha de inicio en la ficha. El título propone 3 looks por S/170. Señal pública: no estima ventas, gasto ni permanencia de la pauta.',
  'El título propone 3 looks por S/170.',
  '["dias_activo"]'::jsonb,
  'https://www.facebook.com/ads/library/?id=1712072730632104',
  'ejemplo', '2026-12-15'
);

insert into series (id, cliente_id, nombre, plataforma, pais, consulta, status, filters, frecuencia, min_dias, origen, creado) values
(
  'serie-baggy-future', 'future-dreams', 'Ejemplo · pantalón baggy', 'Meta', 'PE', 'pantalón baggy',
  'ACTIVE', 'límite 6 · activos · ejemplo de la muestra pública', 'semanal', 14, 'ejemplo', '2026-12-15'
);

insert into cortes (id, serie_id, fecha, total_estimado, coverage, coverage_note) values
('corte-baggy-1201', 'serie-baggy-future', '2026-12-01', 48, 'consultado', 'Ejemplo armado con la muestra pública del repositorio. No es una consulta nueva.'),
('corte-baggy-1208', 'serie-baggy-future', '2026-12-08', 57, 'consultado', 'Ejemplo armado con la muestra pública del repositorio. No es una consulta nueva.'),
('corte-baggy-1215', 'serie-baggy-future', '2026-12-15', 66, 'consultado', 'Ejemplo armado con la muestra pública del repositorio. No es una consulta nueva.');

insert into anuncios_corte (id, corte_id, ad_id, marca, titulo, inicio, url) values
('ac-1201-cosmos', 'corte-baggy-1201', '3453230838309712', 'Cosmos Fit', 'ENVIO GRATIS✅+ REGALO SORPRESA🎁', '2026-12-15', 'https://www.facebook.com/ads/library/?id=3453230838309712'),
('ac-1201-meur', 'corte-baggy-1201', '1712072730632104', 'Tienda online - Meur Style', '3 looks por solo S/170', '2026-12-15', 'https://www.facebook.com/ads/library/?id=1712072730632104'),
('ac-1201-fearless', 'corte-baggy-1201', '4303904326410549', 'Fearless.peru.', 'CARGO PANTS 3.0', '2026-12-14', 'https://www.facebook.com/ads/library/?id=4303904326410549'),
('ac-1208-cosmos', 'corte-baggy-1208', '3453230838309712', 'Cosmos Fit', 'ENVIO GRATIS✅+ REGALO SORPRESA🎁', '2026-12-15', 'https://www.facebook.com/ads/library/?id=3453230838309712'),
('ac-1208-meur', 'corte-baggy-1208', '1712072730632104', 'Tienda online - Meur Style', '3 looks por solo S/170', '2026-12-15', 'https://www.facebook.com/ads/library/?id=1712072730632104'),
('ac-1208-fearless', 'corte-baggy-1208', '4303904326410549', 'Fearless.peru.', 'CARGO PANTS 3.0', '2026-12-14', 'https://www.facebook.com/ads/library/?id=4303904326410549'),
('ac-1208-fashion', 'corte-baggy-1208', '2327853251191391', 'Fashion Center WOMAN', '', '2026-12-14', 'https://www.facebook.com/ads/library/?id=2327853251191391'),
('ac-1215-cosmos', 'corte-baggy-1215', '3453230838309712', 'Cosmos Fit', 'ENVIO GRATIS✅+ REGALO SORPRESA🎁', '2026-12-15', 'https://www.facebook.com/ads/library/?id=3453230838309712'),
('ac-1215-fearless', 'corte-baggy-1215', '4303904326410549', 'Fearless.peru.', 'CARGO PANTS 3.0', '2026-12-14', 'https://www.facebook.com/ads/library/?id=4303904326410549'),
('ac-1215-fk', 'corte-baggy-1215', '1121605147592305', 'FK importaciones', '', '2026-12-13', 'https://www.facebook.com/ads/library/?id=1121605147592305');
