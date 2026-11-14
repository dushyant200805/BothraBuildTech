# REST API Documentation (API_DOCUMENTATION)
## Bothra Buildtech Corporate CMS REST API (v1)

**Base URL:** `/api` (or `http://localhost:8000/api`)  
**Authentication:** Bearer Token via JWT (`Authorization: Bearer <jwt_token>`)  
**Database Engine:** MongoDB (via Mongoose ODM)  
**Format:** `application/json`  

---

## 1. Authentication Endpoints

### 1.1 Admin Login
- **Endpoint:** `POST /api/v1/auth/login` (or `/api/auth/login`)
- **Rate Limit:** 6 attempts / minute per IP
- **Request Body:**
```json
{
  "email": "admin@bothrabuildtech.com",
  "password": "Admin@12345"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Super Administrator",
    "email": "admin@bothrabuildtech.com",
    "role": "super_admin",
    "permissions": ["*"]
  }
}
```

### 1.2 Get Authenticated Profile
- **Endpoint:** `GET /admin/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "Super Administrator",
    "email": "admin@bothrabuildtech.com",
    "role": "super_admin"
  }
}
```

### 1.3 Logout
- **Endpoint:** `POST /admin/auth/logout`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** `{"success": true, "message": "Successfully logged out"}`

---

## 2. Public Endpoints (Read-Only)

### 2.1 Dynamic Page Resolution
- **Endpoint:** `GET /public/pages/resolve?path=/our-infrastructure`
- **Query Parameters:** `path` (string, required)
- **Response (200 OK):**
```json
{
  "success": true,
  "page": {
    "id": 1,
    "title": "Our Infrastructure",
    "slug": "our-infrastructure",
    "full_path": "/our-infrastructure",
    "template": "standard",
    "status": "published",
    "meta_title": "Our Infrastructure | Bothra Buildtech",
    "meta_description": "Explore our apex industrial manufacturing and warehousing infrastructure.",
    "sections": [
      {
        "id": 1,
        "section_type": "hero",
        "name": "Main Infrastructure Hero",
        "sort_order": 0,
        "is_active": true,
        "data": {
          "title": "World-Class Infrastructure",
          "tagline": "ENGINEERING EXCELLENCE",
          "description": "Constructing high-throughput industrial and logistics parks across India.",
          "alignment": "center"
        }
      }
    ]
  }
}
```

### 2.2 Navigation Menu
- **Endpoint:** `GET /public/navigation/{menuKey}`
- **Parameters:** `menuKey` (`main`, `footer`, `sidebar`, `mobile`)
- **Response (200 OK):**
```json
{
  "success": true,
  "menu": {
    "key": "main",
    "name": "Main Navigation Menu",
    "items": [
      {
        "id": 1,
        "title": "About Us",
        "url": "/about-us",
        "sort_order": 0,
        "children": []
      }
    ]
  }
}
```

### 2.3 Submit Contact Inquiry
- **Endpoint:** `POST /public/inquiries`
- **Rate Limit:** 10 submissions / minute per IP
- **Request Body:**
```json
{
  "name": "Vikram Sethi",
  "email": "vikram@example.com",
  "phone": "+91 98765 43210",
  "subject": "Industrial Park Lease Inquiry",
  "message": "We require 120,000 sq ft grade-A warehousing facility."
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Inquiry submitted successfully. Our team will contact you shortly."
}
```

---

## 3. Admin Protected Endpoints

### 3.1 List CMS Pages
- **Endpoint:** `GET /admin/pages?status=published&search=infrastructure`
- **Permission:** `pages.view`
- **Response (200 OK):** Returns paginated list of pages with revision count and active section counts.

### 3.2 Create CMS Page
- **Endpoint:** `POST /admin/pages`
- **Permission:** `pages.create`
- **Request Body:**
```json
{
  "title": "Sustainable Construction",
  "slug": "sustainability",
  "template": "standard",
  "status": "published",
  "meta_title": "Sustainable Building Practices",
  "sections": [
    {
      "section_type": "hero",
      "name": "Hero Section",
      "sort_order": 0,
      "is_active": true,
      "data": { "title": "Net Zero Built Environments" }
    }
  ]
}
```
- **Response (201 Created):** Returns created page with hydrated sections.

### 3.3 Revisions & Rollback
- **Endpoint:** `GET /admin/pages/{id}/revisions`
- **Endpoint:** `POST /admin/pages/{id}/restore-revision`
- **Request Body:** `{"revision_id": 4}`
- **Response (200 OK):** Restores page state to selected historical snapshot.

### 3.4 Media Asset Upload
- **Endpoint:** `POST /admin/media`
- **Permission:** `media.manage`
- **Body:** `multipart/form-data` with `file`
- **Response (201 Created):** Returns uploaded asset metadata and public asset URL.
