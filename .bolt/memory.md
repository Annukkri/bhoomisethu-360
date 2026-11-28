# Project memory

## Product intent & audience

- BhoomiSethu 360: AI-powered platform for Indian farmers, built by team Triveni.
- Mobile-first React web app; no authentication/login.
- Goal: surface farm data and module shortcuts in a simple, low-friction UI.

## Brand personality & voice

- Warm, respectful, rural-friendly tone (e.g. "Namaste, Ramesh").
- Simple, plain language; bilingual English / Kannada with instant label switching.
- Earthy and practical — farmer-first, not tech-heavy.

## Visual design & UX direction

- Mobile-first layout; Tailwind styling.
- Green and earthy color theme.
- Large, touch-friendly buttons; clear Lucide icons throughout.
- Top bar: app name "BhoomiSethu 360" + English/Kannada toggle.
- Bottom navigation: 6 tabs — Home, Crop Planner, Disease Check, Weather, Market, Finance — each with icon and active highlight state.
- Home tab: welcome card with farmer_name, village, district, land_acres, soil_type, water_source, current_crop; plus shortcut cards to each of the other 5 modules.
- Includes loading spinner, error-with-retry, and empty states on Home.
- Other 5 tabs: clean "Coming Soon" placeholders with matching icon.

## Decisions, constraints & rationale

- Stack: React + Vite + Tailwind + Supabase JS client.
- Supabase connection uses anon public key; RLS policies allow public read/write on demo tables (acceptable because app is no-login demo).
- DB discrepancy: user stated `farm_profiles`, `market_listings`, `finance_records` already existed with demo data, but the Supabase public schema was empty. Assistant created the three tables with the specified columns and seeded demo data (Ramesh in Hosur; 3 market listings; 3 finance records). Flag if user has tables elsewhere.
- Table schemas:
  - farm_profiles(id, farmer_name, village, district, land_acres, soil_type, water_source, current_crop)
  - market_listings(id, crop, quantity_quintals, price_per_quintal, village, contact_number)
  - finance_records(id, type, category, amount, note, record_date)
- Home loads only the first `farm_profiles` row.
- Placeholder credentials placeholder in original request: `[YAHAN_COPIED_KEY_PASTE_KAREIN]` — actual key/URL provided out-of-band.

## Open questions & assumptions

- Should existing user-owned Supabase tables replace the demo-created ones?
- Kannada translations currently cover UI labels only; module content translation scope TBD.
- Crop Planner, Disease Check, Weather, Market, Finance tabs are placeholders — functionality and data sources not yet specified.
- Finance and Market tabs will likely surface `finance_records` and `market_listings` data; design pending.