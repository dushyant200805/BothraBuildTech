# Product Requirements Document (PRD)
## Bothra Buildtech Corporate Website & CMS Platform

**Document Version:** 1.0.0  
**Status:** Approved for Production  
**Target Organization:** Bothra Buildtech Private Limited  
**System Classification:** Multi-Application Corporate Web Experience & Headless CMS  

---

## 1. Executive Summary
Bothra Buildtech is an apex industrial and commercial engineering infrastructure firm with decades of heritage across heavy industrial development, multi-modal warehousing, and corporate commercial real estate.

This project delivers a three-tier headless content management system (CMS), modern public web experience, and role-based administrative operations suite that empowers non-technical marketing and executive staff to dynamically manage content pages, navigation menus, project portfolios, and corporate disclosures without developer intervention or codebase redeployment.

---

## 2. Core Business Objectives & Goals
1. **Zero-Code Dynamic Page Management:** Non-technical administrators can create, configure, publish, reorder, unpublish, and archive content pages (e.g., "Our Infrastructure", "Sustainable Construction") using structured, predefined React section components.
2. **Dynamic Navigation Architecture:** Navigation hierarchies across the public header, split-panel full-screen drawer, footer columns, and mobile off-canvas drawer are managed dynamically from the admin panel with drag-and-drop ordering and status toggles.
3. **Structured Portfolio & Entity Management:** Standardized schemas for Group Companies, Founders & Leadership Profiles, Diverse Business Units, Project Showcases (Completed, Ongoing, Upcoming), Testimonials, and Frequently Asked Questions (FAQs).
4. **Institutional Security & RBAC:** Enforce strict Role-Based Access Control (`super_admin`, `editor`, `viewer`) with granular permissions, rate-limited Sanctum token authentication, sanitization of rich content, route collision guards, and audit trail logging.
5. **Brand Distinction & Performance:** Retain Bothra Buildtech’s signature navy blue, crisp typography, GSAP ScrollTrigger micro-interactions, Lenis smooth scrolling, and sub-second page loads.

---

## 3. User Personas & Permissions

| Role | Profile & Key Permissions | Intended Activities |
| :--- | :--- | :--- |
| **Super Admin** | Full access (`*`) across all modules | Manage administrative staff, assign roles, configure SEO, purge caches, delete/archive pages, inspect full audit logs. |
| **Editor** | Read/write access on CMS pages, navigation, projects, and media (`pages.*`, `navigation.*`, `projects.*`, `content.*`, `media.*`) | Create and edit pages, configure section blocks, upload media assets, update project milestones, triage incoming contact inquiries. |
| **Viewer** | Read-only access (`*.view`) | Review draft pages, preview content layout, inspect inquiries and activity logs without editing or deletion privileges. |
| **Public Visitor** | Unauthenticated guest | Explore published corporate pages, browse portfolio projects, view founders and subsidiaries, submit validated contact inquiries. |

---

## 4. Functional Requirements

### 4.1 Dynamic Page Builder Module
- **Page Metadata:** Title, slug, meta title, meta description, OG image, canonical URL, template (`standard`, `landing`, `wide`, `contained`, `sidebar-left`, `sidebar-right`, `minimal`), and status (`published`, `draft`, `archived`).
- **Slug Validation:** Real-time kebab-case slug generator with backend uniqueness verification and reserved system route protection (`/about-us`, `/projects`, `/contact`, `/admin`, `/api`).
- **Section Block Engine:** 20 predefined structured section blocks configured with strict schema enforcement (JSON storage, zero arbitrary script execution):
  1. Hero Section
  2. Text & Image Split Section
  3. Full Width Image / Banner Section
  4. Rich Text Content Section
  5. Statistics & Metrics Section
  6. Featured Projects Section
  7. Project Grid Section
  8. Project Carousel Section
  9. Group Companies Section
  10. Founders & Leadership Section
  11. Business Showcase Section
  12. Testimonials Carousel Section
  13. FAQ Accordion Section
  14. Call To Action (CTA) Section
  15. Image Gallery Section
  16. Video Embed Section
  17. Timeline & Milestones Section
  18. Contact Information Cards
  19. Contact Form Section
  20. Spacer & Divider Section
- **Revision Control & Previews:** Snapshot page states on every edit. Allow one-click rollback to prior revisions. Generate secure time-limited preview tokens (`/preview/:token`) allowing internal reviewers to preview drafts without publishing.

### 4.2 Dynamic Navigation Management
- Multi-menu support: `main`, `footer`, `sidebar`, `mobile`.
- Tree-based item hierarchy supporting nested sub-items (depth: 2 levels).
- Custom URL or internal page link binding.
- Live active/inactive toggles and visual reordering.

### 4.3 Media Library
- Multi-format file uploads (JPEG, PNG, WebP, SVG, PDF up to 10MB).
- Automatic file hashing, disk storage organization, and public URL generation.
- Media picker modal integration into page builder sections.

### 4.4 Contact Inquiry Management
- Rate-limited submission endpoint with honeypot spam protection.
- State pipeline: `new` -> `contacted` -> `in_progress` -> `resolved` -> `archived`.
- Internal staff notes and audit tracking.

---

## 5. Non-Functional Requirements
- **Performance:** First Contentful Paint (FCP) < 1.0s; Time to Interactive (TTI) < 2.0s; Lighthouse score > 90 across all dimensions.
- **Security:** OWASP Top 10 compliance, CSRF/XSS protection, rate-limiting on sensitive endpoints (login, inquiry submission), parameterized queries via Eloquent ORM.
- **Reliability:** Graceful offline fallbacks in public React frontend if backend API is temporarily unreachable.
- **Accessibility:** WCAG 2.1 Level AA conformance, keyboard navigability, semantic ARIA attributes, and reduced-motion query compliance.
