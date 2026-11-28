/*
# BhoomiSethu 360 — core tables with demo data

## Overview
Creates the three tables requested by the BhoomiSethu 360 farmer app (team Triveni):
farm_profiles, market_listings, and finance_records. Seeds each with realistic
demo data so the app's Home, Market and Finance tabs have something to show.

## Tables

### 1. farm_profiles
Stores a single farmer's profile. The Home tab loads the first row.
- id (uuid, pk)
- farmer_name (text) — farmer's display name
- village (text)
- district (text)
- land_acres (numeric) — farm size in acres
- soil_type (text) — e.g. Black, Red, Loamy
- water_source (text) — e.g. Borewell, Canal, Rainfed
- current_crop (text) — crop currently grown
- created_at (timestamptz)

### 2. market_listings
Crop listings posted by farmers for sale.
- id (uuid, pk)
- crop (text)
- quantity_quintals (numeric) — quantity available in quintals
- price_per_quintal (numeric) — asking price per quintal (INR)
- village (text)
- contact_number (text)
- created_at (timestamptz)

### 3. finance_records
Income/expense records for the farmer.
- id (uuid, pk)
- type (text) — 'income' or 'expense'
- category (text) — e.g. Seeds, Fertilizer, Sale
- amount (numeric) — amount in INR
- note (text)
- record_date (date)
- created_at (timestamptz)

## Security
- This is a no-login, single-tenant demo app. RLS is enabled on every table.
- CRUD policies target `anon, authenticated` with USING/WITH CHECK (true) because
  the data is intentionally shared/public for the demo.
- Grants: SELECT, INSERT, UPDATE, DELETE on all three tables to anon + authenticated.

## Notes
1. Tables are created IF NOT EXISTS so re-running is safe.
2. Seed inserts use ON CONFLICT DO NOTHING keyed on a stable name/crop so reruns
   don't duplicate demo rows.
3. No user_id / auth.users reference — app has no sign-in.
*/

CREATE TABLE IF NOT EXISTS farm_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_name text NOT NULL,
  village text NOT NULL,
  district text NOT NULL,
  land_acres numeric NOT NULL,
  soil_type text NOT NULL,
  water_source text NOT NULL,
  current_crop text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS market_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  crop text NOT NULL,
  quantity_quintals numeric NOT NULL,
  price_per_quintal numeric NOT NULL,
  village text NOT NULL,
  contact_number text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS finance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('income','expense')),
  category text NOT NULL,
  amount numeric NOT NULL,
  note text,
  record_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE farm_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance_records ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON farm_profiles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON market_listings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON finance_records TO anon, authenticated;

-- farm_profiles policies
DROP POLICY IF EXISTS "anon_select_farm_profiles" ON farm_profiles;
CREATE POLICY "anon_select_farm_profiles" ON farm_profiles
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_farm_profiles" ON farm_profiles;
CREATE POLICY "anon_insert_farm_profiles" ON farm_profiles
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_farm_profiles" ON farm_profiles;
CREATE POLICY "anon_update_farm_profiles" ON farm_profiles
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_farm_profiles" ON farm_profiles;
CREATE POLICY "anon_delete_farm_profiles" ON farm_profiles
  FOR DELETE TO anon, authenticated USING (true);

-- market_listings policies
DROP POLICY IF EXISTS "anon_select_market_listings" ON market_listings;
CREATE POLICY "anon_select_market_listings" ON market_listings
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_market_listings" ON market_listings;
CREATE POLICY "anon_insert_market_listings" ON market_listings
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_market_listings" ON market_listings;
CREATE POLICY "anon_update_market_listings" ON market_listings
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_market_listings" ON market_listings;
CREATE POLICY "anon_delete_market_listings" ON market_listings
  FOR DELETE TO anon, authenticated USING (true);

-- finance_records policies
DROP POLICY IF EXISTS "anon_select_finance_records" ON finance_records;
CREATE POLICY "anon_select_finance_records" ON finance_records
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_finance_records" ON finance_records;
CREATE POLICY "anon_insert_finance_records" ON finance_records
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_finance_records" ON finance_records;
CREATE POLICY "anon_update_finance_records" ON finance_records
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_finance_records" ON finance_records;
CREATE POLICY "anon_delete_finance_records" ON finance_records
  FOR DELETE TO anon, authenticated USING (true);

-- Demo seed data
INSERT INTO farm_profiles (farmer_name, village, district, land_acres, soil_type, water_source, current_crop)
SELECT 'Ramesh', 'Hosur', 'Tumakuru', 3.5, 'Red Loamy', 'Borewell', 'Groundnut'
WHERE NOT EXISTS (SELECT 1 FROM farm_profiles WHERE farmer_name = 'Ramesh');

INSERT INTO market_listings (crop, quantity_quintals, price_per_quintal, village, contact_number)
SELECT 'Groundnut', 12, 6200, 'Hosur', '9876543210'
WHERE NOT EXISTS (SELECT 1 FROM market_listings WHERE crop='Groundnut' AND village='Hosur');

INSERT INTO market_listings (crop, quantity_quintals, price_per_quintal, village, contact_number)
SELECT 'Tomato', 8, 2800, 'Hosur', '9876512345'
WHERE NOT EXISTS (SELECT 1 FROM market_listings WHERE crop='Tomato' AND village='Hosur');

INSERT INTO market_listings (crop, quantity_quintals, price_per_quintal, village, contact_number)
SELECT 'Ragi', 20, 4100, 'Hosur', '9123456780'
WHERE NOT EXISTS (SELECT 1 FROM market_listings WHERE crop='Ragi' AND village='Hosur');

INSERT INTO finance_records (type, category, amount, note, record_date)
SELECT 'expense', 'Seeds', 2400, 'Groundnut seeds for 3.5 acres', CURRENT_DATE - 20
WHERE NOT EXISTS (SELECT 1 FROM finance_records WHERE category='Seeds' AND amount=2400);

INSERT INTO finance_records (type, category, amount, note, record_date)
SELECT 'expense', 'Fertilizer', 1800, 'DAP + Urea application', CURRENT_DATE - 15
WHERE NOT EXISTS (SELECT 1 FROM finance_records WHERE category='Fertilizer' AND amount=1800);

INSERT INTO finance_records (type, category, amount, note, record_date)
SELECT 'income', 'Sale', 74400, 'Groundnut harvest sold @ 6200/quintal x 12', CURRENT_DATE - 2
WHERE NOT EXISTS (SELECT 1 FROM finance_records WHERE category='Sale' AND amount=74400);
