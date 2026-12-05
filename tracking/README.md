# D'AN TRACKING

A separate first-party analytics dashboard and event receiver. It does not depend on Google Analytics.

## Components
- `dashboard/index.html`: separate dashboard UI (currently displays no live data until deployed and connected).
- `worker/src/index.js`: Cloudflare Worker API.
- `worker/schema.sql`: D1 schema.
- `worker/wrangler.toml`: deployment template.

## Events
`page_view`, `service_interest`, `whatsapp_click`, `line_click`, `phone_click`, `directions_click`, `instagram_click`, `generate_lead`.

## Deployment required
1. Create a Cloudflare D1 database named `dan-tracking` and apply `schema.sql`.
2. Replace the placeholder database_id in wrangler.toml.
3. Deploy the Worker and set a strong `DASHBOARD_TOKEN` secret.
4. Configure the dashboard with the deployed Worker URL and token.
5. Only after explicit owner approval, add the event sender to the website and verify events.

## Important
No website files are changed by this setup. No events are collected until the Worker is deployed and the website event sender is separately approved and installed. Protect the dashboard token; do not share it publicly. Free-tier usage limits apply.