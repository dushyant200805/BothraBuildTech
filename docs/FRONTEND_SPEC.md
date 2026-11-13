# Frontend Specification (FRONTEND_SPEC)
## Bothra Buildtech Public Website & Admin Dashboard

**Document Version:** 1.0.0  
**Status:** Approved for Production  

---

## 1. Public Website (`apps/web`)

### 1.1 Brand Identity & Design System
- **Color Palette:**
  - Primary Brand: Navy Blue (`#0a192f`, `#0f172a`, `slate-900`)
  - Accent / Gold: Warm Amber (`#d97706`, `#b45309`, `amber-600`)
  - Backgrounds: Off-white canvas (`#fafaf9`, `#ffffff`) with neutral slate surfaces
  - Typography: Clean sans-serif hierarchy with high contrast and legible tracking
- **Motion & Smooth Scrolling:**
  - GSAP 3.15 + ScrollTrigger handles parallax reveals, heading line breaks, and horizontal project pinned timelines.
  - Lenis smooth scrolling provides inertia-eased momentum navigation across all non-mobile viewports.
  - `prefers-reduced-motion` compliance cleanly disables intensive transforms for accessibility.

### 1.2 Dynamic CMS Route Architecture
- High-priority static routes declared first in React Router:
  - `/` (Home)
  - `/about-us` (About Corporate)
  - `/about-us/founders` (Leadership)
  - `/projects`, `/projects/:category`, `/projects/:category/:slug`
  - `/other-businesses`
  - `/contact`
  - `/privacy-policy`, `/terms-of-use`
- Dynamic catch-all route:
  - `/:slug` and `/:parentSlug/:slug` map to `DynamicCmsPage.jsx`.
  - Queries `GET /api/v1/public/pages/resolve?path=:path`.
  - On match, sets page `<title>`, `<meta description>`, and `<meta property="og:*">`.
  - Renders `SectionRenderer` which maps section records to their corresponding React component.
  - If backend reports `301` or `302` redirect, navigates smoothly to destination URL.
  - If response is `404` or unmapped, falls back to `NotFoundPage.jsx`.

---

## 2. Admin Dashboard (`apps/admin`)

### 2.1 Layout & Navigation Design
- **Persistent Sidebar:**
  - 16 management modules categorized logically.
  - RBAC aware: only renders menu entries the authenticated user has permissions for.
  - Responsive: collapses cleanly on mobile with smooth backdrop blur.
- **TopNav Header:**
  - Live breadcrumb trail.
  - Quick link to open public website (`/`).
  - Active user identity pill showing name, email, and assigned role.
  - One-click logout destroying Sanctum token.

### 2.2 Visual Section-Based Page Builder
The CMS Page Builder (`PageEditorPage.jsx`) provides five structured tabs:
1. **General Information:**
   - Page Title: auto-generates kebab-case slug.
   - Slug Editor: editable input with uniqueness verification against backend.
   - Template Selector: visual cards for 7 layout templates.
   - Featured Hero Image: integrated media picker.
2. **Page Builder (Visual Sections):**
   - Drag/reorder section cards with Move Up / Move Down buttons.
   - Add Section modal showcasing all 20 predefined blocks grouped by category.
   - Section Config Modal providing tailored form controls for each section type.
   - Toggle section visibility (`is_active`) without deleting.
3. **SEO & Metadata:**
   - Meta title with character counter.
   - Meta description.
   - Canonical URL and Open Graph image.
   - Live Google search result snippet simulator.
4. **Navigation Integration:**
   - Toggle "Include in Navigation Menu".
   - Select target menu (`Main Menu`, `Footer Navigation`).
   - Custom navigation label and display sort order.
5. **Publishing & Revision History:**
   - Status switcher: `Draft`, `Published`, `Archived`.
   - Responsive Preview Modal (Desktop 1440px, Tablet 768px, Mobile 375px viewports).
   - Generate secure draft preview token link for external reviewers.
   - Revision table listing past edits with timestamps, user who saved, and one-click rollback.
