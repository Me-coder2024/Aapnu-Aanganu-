# Aapnu Aanganu

A Gujarati farm-restaurant website with group booking, WhatsApp handoff, a protected owner/staff admin panel, signed Cloudinary uploads and consent-based first-party analytics.

## Run locally

Use Node.js 20.9+ (Node 22/24 recommended).

```sh
npm ci
cp .env.example .env.local
# Fill the values below. Never commit .env.local.
npm run dev
```

Open http://localhost:3000. Admin sign-in is `/admin/login`.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

`npm test` covers booking and Firebase token checks. With the production server on port 3012, run node tests/production-check.cjs to check responsive arrow alignment, navigation and Google sign-in entry. Set CHECK_URL to verify a deployed URL.

## Environment

See `.env.example`.

- `NEXT_PUBLIC_SUPABASE_URL`: project API URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: preferred public key; legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only Supabase secret/service role key. Never use a `NEXT_PUBLIC_` prefix.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: server upload signing and deletion.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: public image delivery name.
- `NEXT_PUBLIC_SITE_URL`: canonical HTTPS production URL. Used by metadata, sitemap and canonical URLs.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: initial WhatsApp default. The admin `whatsapp` setting takes precedence for booking handoffs.
- `ANALYTICS_SALT`: random server-only secret. Generate with `openssl rand -hex 32`. Required for hashing, atomic rate limits and signed booking handoff acknowledgements.

The repository includes no credentials. Do not print environment files in logs.

## Supabase setup

For a new project, run the SQL files in `supabase/migrations` in order, then `supabase/seed/seed.sql`. For the existing project, the initial schema was already present and the completion/security migrations were applied during this work. Do not rerun `0001_init.sql` on that database.

All public-schema tables use RLS. Public content is readable only when published/available. Public bookings, enquiries and analytics writes go through validated server endpoints. Admin authorization is checked again for every mutation, with owner-only staff management. Privileged membership helpers live in the private schema. `request_limits` intentionally has no public policies: only the server service role can use it.

`analytics_report` performs aggregation in SQL. Public clients cannot read raw visitor, booking or analytics records. CSV exports neutralize spreadsheet formula prefixes. The realtime publication includes bookings and is protected by booking RLS.

### Google admin access

Configure Firebase web variables from .env.example, enable Google sign-in and add the deployment hostname under Authentication → Settings → Authorized domains. Use localhost for development.

The migration seeds me.coder.in@gmail.com as owner. Sign in at /admin/login and open Users to grant or revoke access for Google emails. Grants take effect without sending an invitation. Each protected request checks verified Firebase identity and the live admin_access list. Only the owner can change access.

## Cloudinary

No unsigned upload preset is required. The admin obtains a short-lived signed `public_id` from `/api/cloudinary/sign` and uploads directly to Cloudinary. Assets use the `aapnu/` prefix. The API secret remains server-only. Uploads default to draft, accept JPEG/PNG/WebP/AVIF under 10 MB, and support English/Gujarati alt text, categories, ordering, featuring and publish controls. Deleting a gallery image also deletes its Cloudinary asset.

Upload real restaurant photos before launch. The current homepage uses representative Unsplash photos as visual placeholders when the database gallery is empty. They are not photographs of this restaurant. The gallery remains empty until real photos are published. Add matching menu photos using each gallery image’s Cloudinary public ID; do not treat representative photos as exact dish photography.

## Content and settings

The public site caches content for five minutes and immediately invalidates the `content` tag after admin edits. Seed data is idempotent and does not invent prices, opening hours or customer reviews.

Content keys: `hero`, `farm`, `about`, `food`, `low-slow`, `spaces`, `booking-cta`. Store both English and Gujarati text. The booking form has an English/Gujarati toggle; other public pages are bilingual-ready and show Gujarati menu names.

Settings examples:

```json
{
  "phones": ["8238070191", "9979850989"],
  "address": {"text": "Veniyapura, Near Padra, Vadodara, Gujarat, India"},
  "timings": {"text": "Your confirmed opening hours"},
  "whatsapp": {"number": "918238070191"},
  "booking": {"min_guests": 10, "max_guests": 150, "blocked_dates": ["2027-01-26"]},
  "social": {"instagram": "https://www.instagram.com/YOUR_ACCOUNT"},
  "map_embed": {"url": "https://www.google.com/maps/embed?..."},
  "seo": {"title": "Your title", "description": "Your description"}
}
```

Each object above is stored separately under its setting key. Verify the exact map pin, actual spaces, timings, prices, Instagram account and restaurant photographs before going live.

## Booking and analytics

A booking is saved before the success screen opens WhatsApp. A signed token marks the best-effort handoff; this means the link opened, not that the customer sent a message or the booking was confirmed. Only staff can confirm a request. The anti-abuse limiter is atomic Postgres state, so it works across serverless instances. If it is unavailable, submissions fail closed with a useful call fallback.

Analytics starts only after consent. Declining creates no visitor/session identifier. The privacy page lets visitors change their choice. Admin visits and common bots are excluded. Names, phone numbers, emails and booking notes are excluded from analytics metadata. IPs are salted hashes; location is approximate Vercel header data. A visitor cookie lasts one year; a session cookie expires after 30 minutes without activity. An active page emits a lightweight heartbeat, and section/click/scroll/page events are batched using `sendBeacon`.

Dashboard reports use IST, date filters, previous-period counts, charts, page/section/source/device reports, funnel metrics, a time heatmap, CSV exports and contact-session journeys. Live activity refreshes every 30 seconds; booking inserts also trigger a realtime notification in the booking module. Journey detail is capped at 200 events, table exports cover the displayed page, and aggregate tables have explicit result limits.

Define an operational retention period before launch. For example, an owner may choose to delete analytics events and visitors older than 12 months and expired request-limit rows older than a day. Keep booking records according to the restaurant’s operational requirements; no automatic destructive retention job is enabled.

## Deployment

Import this repository into Vercel as a Next.js project, configure all environment variables for Preview/Production, set the canonical site URL, and deploy with `npm run build`. The Next.js 16 `proxy.ts` protects admin entry points; server authorization and RLS remain the authoritative checks. Update Firebase authorized domains after assigning a domain. Confirm that `ANALYTICS_SALT` stays stable across deployments.

The Vercel configuration uses the Mumbai region. Optional Resend notifications are disabled.
