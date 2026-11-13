# Bothra Buildtech Corporate Website & Headless CMS

Production-grade, scalable, decoupled content management system and modern corporate website for **Bothra Buildtech Private Limited**.

---

## 1. Architecture Overview

The system consists of three independent applications:

1. **`apps/web` (Public Website):**
   - React 18, Vite, React Router, Tailwind CSS, GSAP, ScrollTrigger, Lenis smooth scrolling.
   - Dynamic page rendering engine with 20 predefined structured section blocks.
   - Resolves dynamic pages from backend API with offline fallbacks.
   - Default Port: `http://localhost:5173` (or `http://localhost:4173`)

2. **`apps/admin` (Administrative Dashboard):**
   - React 18, Vite, React Router, Tailwind CSS, Lucide icons.
   - 16-module permission-aware sidebar.
   - Interactive visual section page builder, navigation tree manager, media library, user RBAC.
   - Default Port: `http://localhost:5174`

3. **`apps/api` (Backend REST API):**
   - PHP 8.2, Laravel 11, SQLite / MySQL, Laravel Sanctum, Eloquent ORM.
   - 83 REST API endpoints (v1).
   - Granular RBAC, revisions snapshot engine, audit logging, rate limiting, and XSS sanitization.
   - Default Port: `http://localhost:8000`

4. **`packages/shared/api-contracts`:**
   - Single source of truth for section schemas, templates, reserved slugs, and RBAC constants.

---

## 2. Default Seeded Credentials

| Account | Email | Password | Role | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@bothrabuildtech.com` | `Admin@12345` | `super_admin` | Full system access (`*`) |
| **Editor** | `editor@bothrabuildtech.com` | `Editor@12345` | `editor` | Pages, navigation, content, media |
| **Viewer** | `viewer@bothrabuildtech.com` | `Viewer@12345` | `viewer` | Read-only inspection (`*.view`) |

---

## 3. Quick Start & Local Development

### Prerequisites
- Node.js >= 18.0.0
- PHP >= 8.2 with `pdo_sqlite` or `pdo_mysql`, `mbstring`, `fileinfo`, `zip` enabled
- Composer >= 2.2

### Step-by-Step Launch

#### 1. Start the Backend API:
```bash
# In terminal 1:
cd apps/api
php artisan migrate --seed
php artisan serve --port=8000
```
API will be live at: `http://localhost:8000/api/v1`

#### 2. Start the Admin Dashboard:
```bash
# In terminal 2:
npm run dev:admin
```
Admin dashboard will be live at: `http://localhost:5174`

#### 3. Start the Public Website:
```bash
# In terminal 3:
npm run dev:web
```
Public website will be live at: `http://localhost:5173`

---

## 4. Building for Production

To build all frontend applications:
```bash
npm run build:all
```
This executes:
- `apps/web`: Outputs optimized production bundle in `apps/web/dist`
- `apps/admin`: Outputs optimized production bundle in `apps/admin/dist`

---

## 5. Running Automated Tests

### Backend API & Security Tests:
```bash
npm run test:api
# Or directly inside apps/api:
cd apps/api && php artisan test
```
Runs 12 feature and security tests (31 assertions):
- Public dynamic page resolution
- Draft access protection
- Admin page creation with section blocks
- Role permission boundary enforcement
- Script tag and XSS sanitization
- Reserved route collision protection
- SQL injection immunity

### Playwright E2E Integration Tests:
```bash
npm run test:e2e
```
Verifies dynamic CMS page rendering at `/our-infrastructure`, `/sustainability`, 404 handling, and fullscreen menu overlays across desktop and mobile browsers.

---

## 6. Project Documentation Suite
Comprehensive technical documentation is maintained in the `docs/` directory:
- [docs/PRD.md](file:///docs/PRD.md) - Product Requirements Document
- [docs/TAD.md](file:///docs/TAD.md) - Technical Architecture Document
- [docs/S&A.md](file:///docs/S&A.md) - Structure & Architecture Reference
- [docs/FRONTEND_SPEC.md](file:///docs/FRONTEND_SPEC.md) - Frontend Specification (Web & Admin)
- [docs/FEATURE_TICKETS.md](file:///docs/FEATURE_TICKETS.md) - Feature Tickets & Verification Checklist
- [docs/QA_TEST_PLAN.md](file:///docs/QA_TEST_PLAN.md) - QA Test Plan & Viewports
- [docs/API_DOCUMENTATION.md](file:///docs/API_DOCUMENTATION.md) - REST API Documentation (v1)
- [docs/SECURITY.md](file:///docs/SECURITY.md) - Security Architecture & Threat Mitigations
- [docs/README.md](file:///docs/README.md) - Project Setup & Operations Guide
