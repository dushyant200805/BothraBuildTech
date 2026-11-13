# Quality Assurance & Test Plan (QA_TEST_PLAN)
## Bothra Buildtech Corporate Website & CMS

**Document Version:** 1.0.0  
**Testing Frameworks:** PHPUnit / Pest (API), Playwright (E2E), Vitest (Unit)  

---

## 1. Test Matrix & Device Viewports

| Platform | Device Profile | Viewport Dimensions | Target Engine |
| :--- | :--- | :--- | :--- |
| **Desktop Ultra-wide** | 4K Monitor | 2560 x 1440 | Chromium / Safari |
| **Desktop Standard** | Laptop / PC | 1440 x 900 | Chromium / Firefox |
| **Tablet Landscape** | iPad Pro | 1024 x 768 | WebKit / Chromium |
| **Tablet Portrait** | iPad Air / Mini | 768 x 1024 | WebKit / Chromium |
| **Mobile Standard** | iPhone 13 / 14 | 390 x 844 | Mobile WebKit |
| **Mobile Large** | Pixel 7 / Galaxy | 412 x 915 | Mobile Chromium |

---

## 2. Test Scenarios & Test Cases

### Suite 1: Public Dynamic CMS Resolution
- **TC-PUB-01 (Seeded Page Resolution):** Request `GET /api/v1/public/pages/resolve?path=/our-infrastructure`. Verify response status `200 OK`, page title matches, sections array contains 2 active items.
- **TC-PUB-02 (Draft Protection):** Create page in status `draft`. Request page as public guest. Verify response is `404 Not Found` and data payload is absent.
- **TC-PUB-03 (Draft Preview Token):** As admin, generate preview token via `POST /api/v1/admin/pages/:id/preview`. Request `GET /api/v1/public/preview/:token`. Verify page data is returned regardless of draft status.
- **TC-PUB-04 (Fallback & 404):** Request invalid path `GET /api/v1/public/pages/resolve?path=/unknown-xyz`. Verify system returns `404 Not Found` and React renders custom `NotFoundPage`.

### Suite 2: Admin Dynamic Page Builder
- **TC-ADM-01 (Authentication Guard):** Attempt to access `/admin/pages` without token. Verify redirect to `/login`.
- **TC-ADM-02 (Role Permissions - Viewer):** Log in as `viewer@bothrabuildtech.com`. Verify `Create Page` button is hidden or disabled. POST to `/api/v1/admin/pages` returns `403 Forbidden`.
- **TC-ADM-03 (Full Lifecycle):** Log in as `admin@bothrabuildtech.com`. Create page -> add 3 sections -> publish -> verify on public site -> update title -> inspect revision snapshot -> rollback revision -> unpublish -> verify unreachability on public site.

### Suite 3: Navigation Menu Dynamics
- **TC-NAV-01 (Menu Rendering):** Request `GET /api/v1/public/navigation/main`. Verify JSON array of items sorted by `sort_order`.
- **TC-NAV-02 (Menu Reordering):** Reorder items in Admin Navigation module. Verify changes immediately reflect in the public full-screen menu drawer.

### Suite 4: Security & Validation
- **TC-SEC-01 (XSS Sanitization):** Submit a section payload containing `<script>alert('xss')</script>`. Verify backend sanitizes or strips executable script tags.
- **TC-SEC-02 (Reserved Slug Collision):** Attempt to create a page with slug `about-us` or `projects` or `admin`. Verify backend rejects with validation error `422 Unprocessable Entity`.
- **TC-SEC-03 (SQL Injection):** Submit search parameters with malicious SQL tokens (`' OR 1=1 --`). Verify Eloquent parameterized queries treat tokens as string literals without syntax execution.

---

## 3. Automated Test Execution Commands
- **Backend API Tests:** `npm run test:api` (or `cd apps/api && php artisan test`)
- **Frontend Unit Tests:** `npm run test:web`
- **Playwright E2E Tests:** `npm run test:e2e`
- **Full Production Build:** `npm run build:all`
