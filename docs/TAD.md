# Technical Architecture Document (TAD)
## Bothra Buildtech Headless CMS & Multi-Application Architecture

**Document Version:** 1.0.0  
**Status:** Approved for Production  
**Architecture Model:** Headless Decoupled SPA + RESTful API Backend  

---

## 1. System Overview & Component Topology

The system comprises three independent deployable applications sharing a unified contracts package:

```
+-------------------------------------------------------------------------+
|                               MONOREPO                                  |
+-------------------------------------------------------------------------+
|                                                                         |
|  +--------------------+   +---------------------+   +----------------+  |
|  |     apps/web       |   |     apps/admin      |   |    api/ serverless  |  |
|  |  React 19 + Vite   |   |  React 19 + Vite    |   |   Express.js 5.x    |  |
|  |  (Port: 5173/4173) |   |    (Port: 5174)     |   |  (Port: 8000)       |  |
|  +---------+----------+   +----------+----------+   +-------+-------------+  |
|            |                         |                      |                |
|            +------------+------------+                      |                |
|                         |                                   |                |
|                         v                                   v                |
|             +-------------------------+            +----------------------+  |
|             | packages/shared/        |            |   MongoDB (Atlas)    |  |
|             | api-contracts           |            |   Database Engine    |  |
|             +-------------------------+            +----------------------+  |
+------------------------------------------------------------------------------+
```

### 1.1 Application Roles
1. **`apps/web` (Public Website):**
   - Headless client built with React 19, Vite, React Router 7, Tailwind CSS.
   - Micro-interaction stack: Framer Motion, GSAP 3.15, ScrollTrigger, Lenis smooth scrolling.
   - Dynamic router: static core routes declared with highest precedence (`/`, `/about-us`, `/projects`, `/contact`), dynamic catch-all route `/:slug` resolving published CMS pages from backend API with local cache and offline fallbacks.
2. **`apps/admin` (Administrative Dashboard):**
   - Single Page Application with persistent navy sidebar, TopNav, responsive layout.
   - Role-aware client navigation filtering modules based on user permissions.
   - Interactive Section-Based Page Builder: live ordering, section selector, field configurators, viewport preview switcher (Desktop, Tablet, Mobile), revision restore.
3. **`api/` (Backend REST API & Serverless Engine):**
   - Modern Node.js application with Express.js 5.x and Vercel serverless integration.
   - JWT token authentication with cryptographically signed bearer tokens.
   - Role-Based Access Control (RBAC) middleware verifying user capabilities.
   - MongoDB integration via Mongoose ODM schemas, indexes, and resilient file-store fallback.
4. **`packages/shared/api-contracts`:**
   - Single source of truth defining section schemas, templates, reserved slugs, and system constants across Web and Admin.

---

## 2. Dynamic CMS Data Flow

### 2.1 Dynamic Route Resolution
```
User navigates to: https://bothrabuildtech.com/our-infrastructure
                           │
                           ▼
          apps/web: React Router resolves /:slug
                           │
                           ▼
          GET /api/v1/public/pages/resolve?path=/our-infrastructure
                           │
                           ▼
          apps/api: CmsPageService finds published page
          + verifies status = 'published'
          + eager loads active sections ordered by sort_order
                           │
                           ▼
          apps/web: DynamicCmsPage.jsx receives JSON payload
          + Sets SEO meta tags & document title
          + Passes sections array to SectionRenderer
          + Iterates through sections and renders mapped React component
```

### 2.2 Section Block Pipeline & Security Architecture
- Section data is stored in the database as structured JSON in the `page_sections.data` column.
- The backend `SectionValidationService` enforces schema types (strings, numbers, booleans, arrays of objects) and sanitizes rich text via HTML purifier to prevent Stored XSS.
- The frontend renders predefined, typed React components using JSX, avoiding `dangerouslySetInnerHTML` whenever possible or safely purifying HTML.
- **Zero code execution:** At no point is executable JavaScript or arbitrary code stored, evaluated, or injected.

---

## 3. Database Schema Architecture

```mermaid
erDiagram
    USERS ||--o{ ROLES : belongs_to
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : belongs
    USERS ||--o{ ACTIVITY_LOGS : performs
    USERS ||--o{ PAGES : creates
    PAGES ||--o{ PAGE_SECTIONS : contains
    PAGES ||--o{ PAGE_REVISIONS : snapshots
    PAGES ||--o{ PAGE_PREVIEWS : generates
    NAVIGATION_MENUS ||--o{ NAVIGATION_ITEMS : structures
    NAVIGATION_ITEMS ||--o{ NAVIGATION_ITEMS : parent_child
```

### Key Entities:
- **`pages`:** `id`, `title`, `slug`, `full_path`, `template`, `status`, `meta_title`, `meta_description`, `og_image`, `canonical_url`, `created_by`, `updated_by`, `published_at`, `timestamps`, `softDeletes`.
- **`page_sections`:** `id`, `page_id`, `section_type`, `name`, `data` (JSON), `sort_order`, `is_active`, `timestamps`.
- **`page_revisions`:** `id`, `page_id`, `user_id`, `version_number`, `snapshot` (JSON), `notes`, `created_at`.
- **`page_previews`:** `id`, `page_id`, `token` (UUID), `expires_at`, `created_at`.
- **`navigation_menus`:** `id`, `name`, `key` (unique), `description`, `timestamps`.
- **`navigation_items`:** `id`, `menu_id`, `parent_id`, `title`, `url`, `type`, `page_id`, `sort_order`, `is_active`, `timestamps`.

---

## 4. Caching & Performance Strategy
1. **API Response Caching:** Published pages and navigation hierarchies are cached in memory/Redis with instantaneous cache invalidation triggered whenever a page, section, or menu is saved or published.
2. **Frontend Asset Optimization:** Vite code-splitting and asset hashing output compressed production chunks with lazy-loaded routes and components.
3. **Smooth Scroll & Animation Safety:** Lenis and GSAP ScrollTrigger instances are initialized per view and cleanly destroyed on unmount to prevent memory leaks or animation thrashing.
