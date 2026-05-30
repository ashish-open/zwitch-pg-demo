# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
npm run dev       # Start dev server at http://localhost:8080
npm run build     # Production build → dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

No test suite is configured. There is no backend — this is a pure static frontend deployed via Vercel (`vercel.json` present).

## Architecture

Single-page marketing/lead-generation site for Zwitch Payment Gateway.

**Stack:** React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · shadcn/ui + Radix UI · Framer Motion · React Router v6

**Path alias:** `@` maps to `src/`

### Routing

Only two routes exist (in `src/App.tsx`):
- `/` → `src/pages/Index.tsx`
- `*` → `src/pages/NotFound.tsx`

New routes must be added above the catch-all `*` route.

### Component layout

`Index.tsx` composes the full page. Above-fold sections (`Header`, `Hero`, `TrustBadges`) are eagerly imported. Below-fold sections (`PaymentMethods`, `PricingOffer`, `FAQ`) are **lazy-loaded** via `React.lazy`/`Suspense` to reduce initial JS on mobile.

UI primitives live in `src/components/ui/` (shadcn/ui). Page-level components are in `src/components/`. Add shadcn components with `npx shadcn@latest add <component>`.

### Analytics (`src/lib/analytics.ts`)

All event tracking routes through `trackEvent(eventName, params)` which pushes to `window.dataLayer` (GTM container `GTM-NG4KZHM`) and calls `window.gtag` if present. Key helpers:

- `initAnalytics()` — called once on mount; captures UTM params, generates session ID, fires `page_view`
- `trackCTAClick()` / `trackRegisterClick()` — enriches events with stored UTM data
- `prepareFormSubmission()` — assembles HubSpot-ready payload with first-touch + last-touch UTM attribution

UTM last-touch is stored in `sessionStorage` (`zwitch_utm_params`); first-touch is stored in `localStorage` (`zwitch_first_touch`). Scroll-depth events (25%/50%/75%) only fire on mobile viewports.

The register destination is hardcoded to `https://app.zwitch.io/register` with no query parameters appended (`buildRegisterURL` returns the plain URL).

### HubSpot form integration (`src/components/LeadForm.tsx`)

`HUBSPOT_PORTAL_ID` and `HUBSPOT_FORM_ID` constants are placeholders (`"YOUR_PORTAL_ID"` / `"YOUR_FORM_ID"`). While unconfigured, form submissions log to console and return success. Replace these constants to activate live HubSpot submission.

### Styling

Tailwind with CSS variables for theming (`src/index.css`). Custom font: **Zona Pro** (loaded via CSS; `font-sans` and `font-display` both map to it). Colors follow shadcn/ui CSS variable conventions (`hsl(var(--primary))`, etc.).

## Key Pending TODOs

- Replace `HUBSPOT_PORTAL_ID` / `HUBSPOT_FORM_ID` in `LeadForm.tsx` with real values
- GTM triggers and GA4 tags still need to be configured in GTM dashboard (see `GTM_SETUP_GUIDE.md`)
