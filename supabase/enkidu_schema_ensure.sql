-- Idempotentni doplneni sloupcu, ktere Enkidu pouziva. Bezpecne spustit opakovane.
alter table public.enkidu_projects add column if not exists parent text;
alter table public.enkidu_projects add column if not exists position double precision not null default 0;
alter table public.enkidu_sections add column if not exists position double precision not null default 0;
alter table public.enkidu_tasks add column if not exists section text not null default '';
alter table public.enkidu_tasks add column if not exists recurrence text not null default '';
alter table public.enkidu_tasks add column if not exists position double precision not null default 0;
alter table public.enkidu_tasks add column if not exists tags text[] not null default '{}';
alter table public.enkidu_tasks add column if not exists priority integer not null default 4;
alter table public.enkidu_tasks add column if not exists parent_id uuid;
