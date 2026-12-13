-- Local IndexedDB schema is defined in lib/db.ts using Dexie.
-- This SQL is the planned server-side schema for a future optional
-- multi-device synchronization service. Do not run until hosted sync is implemented.
create extension if not exists pgcrypto;
create table products (
 id uuid primary key default gen_random_uuid(),
 sku text not null unique,
 name text not null,
 category text not null check(category in ('Ladies','Gents','Kids')),
 variant text,
 unit text not null check(unit in ('Piece','Meter','Thaan','Suit')),
 barcode text unique,
 purchase_price numeric(14,2) not null default 0,
 dealer_price numeric(14,2) not null default 0,
 wholesale_price numeric(14,2) not null default 0,
 retail_price numeric(14,2) not null default 0,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table customers (
 id uuid primary key default gen_random_uuid(),
 name text not null, phone text, city text,
 opening_balance numeric(14,2) not null default 0,
 created_at timestamptz not null default now()
);
create table stock_movements (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references products(id),
 movement_type text not null,
 quantity numeric(14,3) not null,
 unit text not null,
 reference_type text,
 reference_id uuid,
 created_at timestamptz not null default now()
);
-- Planned next-phase tables: suppliers, warehouses, purchases, purchase_items,
-- sales, sale_items, party_stock, payments, expenses, journal_entries,
-- branches, users/roles, audit_logs, sync_outbox.
