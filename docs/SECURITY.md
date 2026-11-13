# Security Architecture & Policies (SECURITY)
## Bothra Buildtech Corporate Website & CMS Platform

**Document Version:** 1.0.0  
**Status:** Approved for Production  

---

## 1. Threat Model & Mitigation Strategy

| Threat Vector | Severity | Architectural Mitigation |
| :--- | :--- | :--- |
| **Cross-Site Scripting (Stored XSS)** | Critical | 1. CMS section values are stored as JSON data types rather than raw executable code.<br>2. React JSX auto-escapes string values during DOM interpolation.<br>3. Rich-text fields pass through HTML purifier sanitizers on the backend stripping `<script>`, `<iframe>`, `javascript:`, and unsafe event handlers. |
| **SQL Injection (SQLi)** | Critical | All database transactions use Laravel Eloquent ORM and PDO prepared statements with strict parameter binding. Raw concatenations in user queries are strictly prohibited. |
| **Cross-Site Request Forgery (CSRF)** | High | Sanctum token-based authentication with `Bearer` authorization headers prevents ambient credential leakage in cross-origin requests. Public forms are protected by throttle rate limiters and origin checks. |
| **Privilege Escalation** | Critical | Granular Role-Based Access Control (`CheckPermission` middleware) validates permissions on every admin endpoint. Client-side hiding of buttons is purely cosmetic; backend strictly blocks unauthorized requests with `403 Forbidden`. |
| **Brute Force & Credential Stuffing** | High | Rate-limiting applied to `/api/v1/admin/auth/login` (max 6 requests / minute per IP). Consecutive failures trigger exponential delay. |
| **Route Hijacking & Route Collision** | High | Dynamic page slugs are checked against a blacklist of reserved routes (`RESERVED_ROUTES`) preventing malicious or accidental takeover of system paths like `/admin`, `/login`, `/projects`, `/about-us`. |
| **Denial of Service (DoS)** | High | Contact inquiry submission rate-limited to 10 submissions / min per IP. Media uploads limited to 10MB per file with mime-type validation. |

---

## 2. Authentication & Session Management
- **Sanctum Tokens:** First-party SPA token authentication generates cryptographically secure hash tokens.
- **Session Expiration:** Idle tokens expire after inactivity. Tokens can be revoked instantly from the database or via the `POST /admin/auth/logout` endpoint.
- **Password Policies:** Enforced minimum length of 8 characters, hashed using `bcrypt` (cost factor: 12) or Argon2id.

---

## 3. Data Sanitization & Input Validation
- All Laravel requests use FormRequest or `$request->validate()` rules enforcing:
  - Strings, lengths, email formats, and enum validations (`status:in:published,draft,archived`).
  - Slugs sanitized to lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`).
- File uploads:
  - Validated extensions: `jpg,jpeg,png,webp,svg,pdf`.
  - Mime-type verification prevents execution of disguised `.php` or `.exe` files.
  - Files are stored in non-executable storage directories outside the web root, served via symlinked public storage or CDN.

---

## 4. Audit Logging & Compliance
- The `ActivityLog` model automatically records:
  - `user_id`: Staff account performing the action.
  - `action`: `created`, `updated`, `published`, `unpublished`, `deleted`, `restored`.
  - `entity_type` & `entity_id`: Target resource.
  - `ip_address` & `user_agent`: Origin metadata.
  - `description`: Plaintext summary of the modification.
- Activity logs are append-only; even administrators cannot edit or purge the audit trail through the CMS interface.
