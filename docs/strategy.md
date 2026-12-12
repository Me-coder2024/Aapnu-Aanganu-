# Aapnu Aanganu: Strategy

## 1. Personas and top questions

- **Family weekend**: Is it open-air and kid-friendly? What is the thali price and is parking easy? Can we come without booking?
- **Corporate / team outing**: Can you seat 20–60 people? Is there a private or group area and a set lunch/dinner menu? Who do we confirm with?
- **Birthday / event organizer**: Can we book a slot for a date? Can we bring a cake? What is the minimum headcount and how do we pay?

## 2. Sitemap

- `/` Home (hero, story, food, featured dishes, spaces, group-booking CTA)
- `/menu` Menu by category, veg flag, availability
- `/gallery` Filterable gallery (food, space, farm, events)
- `/group-booking` Booking form → saved → WhatsApp
- `/about` Our Story, Our Farm
- `/contact` Map, timings, phones, directions, enquiry form
- `/admin/*` Protected: dashboard, bookings, enquiries, gallery, menu, content, analytics, users

## 3. Conversion funnel (analytics events)

Landing (`page_view`) → section views (`section_view`) → booking CTA (`cta_click`) → form started (`booking_started`) → form submitted (`booking_submitted`) → WhatsApp opened (`whatsapp_redirect`).
Contact intent: `click_call`, `click_whatsapp`, `click_directions`, `enquiry_submitted`.

## 4. Content

All copy is bilingual (EN + GU). Copy lives in a `content_blocks` table and `site_settings` so the owner can edit it from the admin without a developer.

## 5. SEO

Local terms: "Gujarati thali Padra", "farm restaurant Vadodara", "group dining near Vadodara". Restaurant JSON-LD, OpenGraph, `sitemap.xml`, `robots.txt`, Google Maps embed, image optimisation for Core Web Vitals.

## 6. Success metrics

Booking conversion rate, call/WhatsApp click rate, top sections viewed, traffic sources by channel.

## Decisions taken

- Bookings are not paid online. They are saved first, then the user is sent to WhatsApp with a pre-filled message. The booking persists even if WhatsApp is never sent.
- Analytics is first-party and privacy-minded: IP is only stored as a salted SHA-256 hash.
- Gujarati text uses Noto Serif/Sans Gujarati.
