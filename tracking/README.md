# D'AN TRACKING — Supabase edition

Separate first-party analytics dashboard and event API. This version replaces the earlier Cloudflare draft.

## Files
- `dashboard/index.html`: standalone dashboard UI.
- `supabase/functions/dan-tracking/index.ts`: event receiver and protected summary API.
- `supabase/schema.sql`: database table and indexes.

## Setup (Supabase Free)
1. Create a Supabase project.
2. Open SQL Editor and run `schema.sql`.
3. Deploy the Edge Function named `dan-tracking`.
4. Set Edge Function secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a long random `DASHBOARD_TOKEN`.
5. In the dashboard, set API URL to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/dan-tracking` and enter the same dashboard token.

## API
- POST `/event` accepts the allow-listed event names in the function.
- GET `/summary?days=7` returns totals and daily counts; requires `Authorization: Bearer DASHBOARD_TOKEN`.

## Important status
This is source code prepared in an isolated GitHub branch. It is not deployed to Supabase yet and does not collect live visitor events. The website's event sender has deliberately NOT been installed or changed. That requires a separate explicit approval after the Supabase project is ready.

Do not expose the Supabase service-role key in the browser. The dashboard token is only for read access to the summary endpoint. Free-tier quotas and inactivity policies apply; check current Supabase plan limits before relying on it for production.
