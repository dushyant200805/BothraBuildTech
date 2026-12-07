# Bothra Buildtech

Frontend-only React website built with Vite, React Router, Tailwind CSS, AOS, Lenis, GSAP, and Lucide React.

## Run locally

```sh
npm install
npm run dev
```

## Checks

```sh
npm run lint
npm run test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

The Playwright suite covers route rendering across Chromium, Firefox, WebKit, and mobile Chromium. The responsive viewport-resize check runs in desktop Chromium; Firefox's Playwright build hangs when changing viewport size in this environment.

## Structure

- `src/pages/` — lazy-loaded route pages
- `src/components/layout/` — shared header, mega menu, fullscreen navigation, and footer
- `src/components/ui/` — reusable buttons and page hero
- `src/data/` — local project, business, founder, and FAQ data
- `src/data/imageGallery.js` — categorized local image references for the visual library
- `src/context/` — persisted light/dark theme
- `src/styles/` — design tokens, base styles, shared layout, and animations
- `tests/e2e/` — Playwright browser coverage

## Configuration

- `src/data/site.js` — company email, phone, office addresses, social profile URLs and the optional newsletter endpoint. Social icons only appear once a URL is set. With no `newsletterEndpoint`, the newsletter form prepares an email instead of pretending to subscribe.
- `vercel.json` and `public/_redirects` — single-page-app fallback so deep links such as `/projects/ongoing` work on Vercel and Netlify.

## Content readiness

Most content is still placeholder and must be replaced or confirmed before launch:

- `src/data/projects.js` — six sample projects with stock imagery and illustrative specifications.
- `src/data/founders.js` — four template founder names and stock portraits.
- `src/pages/FoundersPage.jsx` — skill percentages and headline metrics (years, projects, clients, awards) are unverified.
- `src/data/site.js` — contact email, phone and office addresses are unconfirmed.
- `src/data/testimonials.js` — testimonials are clearly labelled fictional samples; `approvedTestimonials` is empty.
- About page story, vision, mission and values, and both legal pages, are placeholders.
- Business affiliation with Bothra Buildtech is pending confirmation.
- The images in `public/` are editorial references, not company photos.
- `public/sitemap.xml` and `public/robots.txt` use `https://example.com` until the production domain is confirmed.
