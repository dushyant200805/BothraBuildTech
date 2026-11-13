# Structure & Architecture (S&A)
## Bothra Buildtech Codebase Layout & Directory Reference

**Document Version:** 1.0.0  
**Target:** Development, Engineering, and DevOps Teams  

---

## 1. Monorepo Directory Layout

```
bothra-buildtech/
│
├── apps/
│   │
│   ├── web/                               # Public Website (React 18 + Vite)
│   │   ├── src/
│   │   │   ├── assets/                    # Static image/vector assets
│   │   │   ├── components/
│   │   │   │   ├── ui/                    # Base UI buttons, inputs, modals
│   │   │   │   ├── layout/                # Header, Footer, FullscreenMenu
│   │   │   │   ├── sections/              # Homepage & About specific legacy sections
│   │   │   │   ├── projects/              # Project cards, carousels, filter tabs
│   │   │   │   └── cms/                   # 20 Dynamic Section Block Components
│   │   │   │       ├── HeroSection.jsx
│   │   │   │       ├── TextImageSection.jsx
│   │   │   │       ├── FullWidthImageSection.jsx
│   │   │   │       ├── RichTextSection.jsx
│   │   │   │       ├── StatisticsSection.jsx
│   │   │   │       ├── FeaturedProjectsSection.jsx
│   │   │   │       ├── ProjectGridSection.jsx
│   │   │   │       ├── ProjectCarouselSection.jsx
│   │   │   │       ├── GroupCompaniesSection.jsx
│   │   │   │       ├── FoundersSection.jsx
│   │   │   │       ├── BusinessShowcaseSection.jsx
│   │   │   │       ├── TestimonialsSection.jsx
│   │   │   │       ├── FaqSection.jsx
│   │   │   │       ├── CallToActionSection.jsx
│   │   │   │       ├── ImageGallerySection.jsx
│   │   │   │       ├── VideoSection.jsx
│   │   │   │       ├── TimelineSection.jsx
│   │   │   │       ├── ContactInfoSection.jsx
│   │   │   │       ├── ContactFormSection.jsx
│   │   │   │       ├── SpacerSection.jsx
│   │   │   │       └── SectionRenderer.jsx # Dynamic section dispatcher
│   │   │   ├── pages/
│   │   │   │   ├── HomePage.jsx
│   │   │   │   ├── AboutPage.jsx
│   │   │   │   ├── FoundersPage.jsx
│   │   │   │   ├── ProjectsPage.jsx
│   │   │   │   ├── ProjectDetailPage.jsx
│   │   │   │   ├── BusinessesPage.jsx
│   │   │   │   ├── ContactPage.jsx
│   │   │   │   ├── LegalPage.jsx
│   │   │   │   ├── system/
│   │   │   │   │   ├── DynamicCmsPage.jsx  # Catch-all dynamic route handler
│   │   │   │   │   └── DraftPreviewPage.jsx# Secure token preview handler
│   │   │   │   └── not-found/
│   │   │   │       └── NotFoundPage.jsx
│   │   │   ├── services/                  # API client & domain service wrappers
│   │   │   ├── styles/                    # Global, variables, custom, animations CSS
│   │   │   ├── App.jsx                    # Route mapping & preloader
│   │   │   └── main.jsx                   # Entry point
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   ├── admin/                             # Admin Dashboard (React 18 + Vite)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── DashboardLayout.jsx# App shell with Sidebar & TopNav
│   │   │   │   │   ├── Sidebar.jsx        # 16-module permission-aware sidebar
│   │   │   │   │   └── TopNav.jsx         # Profile badge, shortcuts, logout
│   │   │   │   ├── ui/                    # Modals, confirmation dialogs, pickers
│   │   │   │   └── cms/                   # Page builder modals & card widgets
│   │   │   │       ├── SectionSelectorModal.jsx
│   │   │   │       ├── SectionConfigModal.jsx
│   │   │   │       └── SectionItemCard.jsx
│   │   │   ├── pages/
│   │   │   │   ├── auth/LoginPage.jsx
│   │   │   │   ├── dashboard/DashboardPage.jsx
│   │   │   │   ├── page-management/       # Pages list, create/edit visual builder
│   │   │   │   ├── navigation-management/ # Tree menu builder
│   │   │   │   ├── projects/              # Portfolio CRUD
│   │   │   │   ├── companies/             # Group companies CRUD
│   │   │   │   ├── founders/              # Leadership profiles CRUD
│   │   │   │   ├── businesses/            # Diverse business units CRUD
│   │   │   │   ├── testimonials/          # Testimonial quotes CRUD
│   │   │   │   ├── content/               # FAQs & Website content configurations
│   │   │   │   ├── inquiries/             # Contact inquiries triage
│   │   │   │   ├── media/                 # Asset manager
│   │   │   │   ├── users/                 # RBAC staff accounts
│   │   │   │   └── settings/              # SEO & System settings
│   │   │   ├── services/                  # Axios/fetch apiClient & endpoints
│   │   │   ├── routes/AppRoutes.jsx       # Protected route tree & guards
│   │   │   ├── App.jsx
│   │   │   └── main.jsx
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   └── api/                               # Laravel 11 Backend API (PHP 8.2)
│       ├── app/
│       │   ├── Http/
│       │   │   ├── Controllers/Api/
│       │   │   │   ├── Public/            # Unauthenticated public endpoints
│       │   │   │   └── Admin/             # Sanctum & RBAC protected controllers
│       │   │   └── Middleware/
│       │   │       └── CheckPermission.php# Granular RBAC authorization
│       │   ├── Models/                    # Eloquent entities
│       │   └── Services/                  # Business logic (CmsPageService, etc.)
│       ├── database/
│       │   ├── migrations/                # Database DDL schema migrations
│       │   └── seeders/                   # Roles, users, pages, and content seeds
│       ├── routes/
│       │   └── api.php                    # REST API endpoints (v1)
│       ├── composer.json
│       └── artisan
│
├── packages/
│   └── shared/
│       └── api-contracts/                 # Section schemas, templates, constants
│
├── tests/
│   └── e2e/                               # Playwright browser integration suite
│
├── docs/                                  # Project documentation suite
├── playwright.config.js                   # Cross-browser E2E configuration
└── package.json                           # Root monorepo orchestrator
```

---

## 2. Shared Contracts Package (`packages/shared/api-contracts`)

The shared contracts package exports immutable constants consumed by both `apps/web` and `apps/admin`:
- **`SECTION_TYPES`:** 20 enumerated section definitions with icons, titles, categories, and field schemas.
- **`PAGE_TEMPLATES`:** Validated page container layouts (`standard`, `landing`, `wide`, `contained`, `sidebar-left`, `sidebar-right`, `minimal`).
- **`RESERVED_ROUTES`:** System route blacklists to prevent CMS slug collisions (`about-us`, `projects`, `contact`, `api`, `admin`, `preview`, `login`, `sitemap`).
- **`ROLES` & `PERMISSIONS`:** Canonical RBAC capability keys (`pages.view`, `pages.create`, `pages.edit`, `pages.publish`, `pages.delete`, etc.).
