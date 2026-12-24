# TESTING.md — Milex Construction QA Guide & Test Cases

This document covers how to run automated backend API tests and provides a structured manual/end-to-end QA test suite for **Milex Construction**.

---

## 1. How to Run Automated Tests

The backend includes a **Jest + Supertest** test suite covering health checks, security headers, CORS, inquiry validation, HTML sanitization, rate limiting, CSV injection protection, admin login, account lockout, JWT auth protection, CSRF checks, and image upload validation.

```bash
cd backend
npm install
npm test
```

Additional commands:
```bash
# Watch mode during development
npm run test:watch

# Coverage report
npm run test:coverage
```

> **Note:** Unit/API tests mock the PostgreSQL `db` module and load isolated test environment values from `backend/tests/setupEnv.js`, so you do **not** need a live PostgreSQL instance to run `npm test`.

### Frontend Build Verification
```bash
cd frontend
npm install
npm run build
npm run preview
```

---

## 2. Automated Test Suite Summary

| Test File | What It Verifies |
| --- | --- |
| `backend/tests/health.test.js` | `GET /api/health` 200/503 responses, Helmet headers (`X-Content-Type-Options`, CSP, no `X-Powered-By`), CORS blocking unknown origin, JSON 404 |
| `backend/tests/inquiries.test.js` | Valid inquiry creation + HTML/script sanitization, invalid 10-digit mobile rejection, invalid leading digit (`1...`), invalid `work_type`, 5/hour/IP rate limit (`429`), JWT required on `GET`, CSRF required on `PATCH`/`DELETE`, CSV formula-injection neutralization |
| `backend/tests/auth.test.js` | `GET /api/auth/csrf` token cookie, valid login sets HttpOnly cookie, wrong password decrements remaining attempts, 5th failed attempt locks account (`423`), locked account rejects even correct password (`423`), `GET /api/auth/me` requires auth |
| `backend/tests/projects.test.js` | Public `GET /api/projects` + category filter, invalid category `400`, auth required on `POST`, spoofed file magic-byte rejection, disallowed `.svg` rejection, valid PNG saved with random UUID filename, `DELETE` with CSRF |

---

## 3. Manual / Functional QA Test Cases

### A. Inquiry Form Validation (Home & Contact Pages)

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-INQ-01 | Valid inquiry submission | Enter Name `"Suresh Patel"`, Mobile `"9876543210"`, Work Type `"House construction"`, Location `"Gota, Ahmedabad"`, Message `"Need 3BHK quote"` → Submit | Success banner displayed; form clears; record appears in Admin Inquiries as **Unread** |
| TC-INQ-02 | Empty required fields | Click Submit with all fields blank | Inline error messages under Name, Mobile, and Location; no API request sent |
| TC-INQ-03 | Short mobile (< 10 digits) | Enter Mobile `"98765"` → Submit | Error: `"Enter a valid 10-digit Indian mobile number starting with 6–9."` |
| TC-INQ-04 | Invalid starting digit | Enter Mobile `"1234567890"` → Submit | Validation error rejected both client-side and server-side (`400`) |
| TC-INQ-05 | Mobile with non-digits / `+91` | Type `"+91 98765 43210"` | Input normalizes cleanly to 10 digits `"9876543210"` |
| TC-INQ-06 | XSS input payload | Enter Name `"<script>alert(1)</script>Amit"` → Submit | Backend strips `<script>` tags; saved as `"Amit"`; no script executes on Admin page |
| TC-INQ-07 | API rate limiting (5/hr/IP) | Submit 5 valid inquiries within 1 hour, then submit a 6th | Requests 1–5 return `201`; 6th returns `429` with message `"Too many inquiries submitted from this IP..."` |
| TC-INQ-08 | Duplicate dropdown options | Open "Type of Work" dropdown | Lists all 7 exact services (House, Godown/warehouse, Commercial, RCC & civil, Steel structures, Renovation, Turnkey with material) |

### B. Call, WhatsApp, Email, Maps & Social Links

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-LNK-01 | Phone call link (Header, Hero, Contact, Footer, Mobile FAB) | Inspect / tap `Call` button | `href="tel:+919328200266"` opens phone dialer on mobile |
| TC-LNK-02 | WhatsApp link (Hero, Home, Contact, Footer, Mobile FAB) | Click `WhatsApp` button | Opens `https://wa.me/919328200266?text=...` in new tab (`rel="noopener noreferrer"`) |
| TC-LNK-03 | Email link | Click `infomilexconstruction@gmail.com` | Opens default mail client with `mailto:infomilexconstruction@gmail.com` |
| TC-LNK-04 | Google Maps embed & external link | Visit `/contact` | Interactive map loads for G.M. Business Hub, Gota, Ahmedabad; external link opens Google Maps |
| TC-LNK-05 | Instagram link | Click `@milex.construction` in Footer or Contact | Opens `https://www.instagram.com/milex.construction/` in new tab |

### C. Navigation, Content Accuracy, Legal & 404

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-NAV-01 | Brand & Director accuracy check | Review Home, About, Contact, Terms, Privacy, Footer | Name `"Milex Construction"`, Tagline `"We Make a Quality"`, Director `"Riddhesh Patel"` — **never** called an engineer anywhere |
| TC-NAV-02 | Admin route hidden | Inspect Navbar, Footer, and `sitemap.xml` | Zero links to `/admin` or `/admin/login` |
| TC-NAV-03 | Robots.txt check | Open `/robots.txt` | Contains `Disallow: /admin` and `Disallow: /api/` |
| TC-NAV-04 | Services page completeness | Visit `/services` | All 7 services shown with placeholder photo (labeled), description, highlights, and quote CTA |
| TC-NAV-05 | Terms & Privacy pages | Click footer links `/terms` and `/privacy` | Real construction-company content covering inquiry use, liability, and **Gujarat / Ahmedabad jurisdiction** |
| TC-NAV-06 | 404 page | Navigate to `/random-unknown-page` | Renders styled 404 page with Back to Home & Call buttons |
| TC-NAV-07 | Per-page SEO titles | Switch between `/`, `/about`, `/services`, `/gallery`, `/contact` | Browser `<title>` and `<meta name="description">` update per route |

### D. Gallery Filter & Lightbox

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-GAL-01 | Default gallery load | Visit `/gallery` | Shows all seeded projects with `PLACEHOLDER PHOTO` badge where applicable |
| TC-GAL-02 | Category filters | Click `House`, `Godown`, `Commercial`, then `All` | Filters displayed projects accurately via `/api/projects?category=...` |
| TC-GAL-03 | Lightbox open & navigation | Click a project image; press `→`, `←`, `Esc` | Opens modal; arrows navigate next/prev project; `Esc` or backdrop click closes modal |

### E. Admin Authentication, Lockout, CSRF & Management

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-ADM-01 | Unauthorized dashboard redirect | Open `/admin` in incognito without logging in | Redirects to `/admin/login` |
| TC-ADM-02 | Unauthorized API call | `curl http://localhost:5000/api/inquiries` | Returns HTTP `401 Authentication required.` |
| TC-ADM-03 | Wrong password attempts 1–4 | Submit wrong password 4 times on `/admin/login` | Returns `401` showing decrementing attempts remaining (`4`, `3`, `2`, `1`) |
| TC-ADM-04 | Account lockout on attempt 5 | Submit wrong password a 5th time | Returns `423 Account locked for 15 minutes...`; valid password also blocked until expiry |
| TC-ADM-05 | Valid admin login | Sign in with seeded `ADMIN_EMAIL` & `ADMIN_PASSWORD` | Sets HttpOnly cookie, fetches CSRF token, navigates to `/admin` |
| TC-ADM-06 | Mark inquiry Read / Unread | Click `Read` then `Unread` button | Status badge updates immediately and persists after page refresh |
| TC-ADM-07 | Delete inquiry | Click trash icon → confirm dialog | Inquiry removed from DB and table |
| TC-ADM-08 | Export CSV | Click `Export CSV` | Downloads `milex-inquiries-YYYY-MM-DD.csv`; any cell starting with `=`, `+`, `-`, `@` is safely prefixed with `'` |
| TC-ADM-09 | Missing CSRF rejection | Send `DELETE /api/inquiries/1` with valid auth cookie but no `X-CSRF-Token` | Returns HTTP `403 Missing CSRF token.` |
| TC-ADM-10 | Add project (valid JPG/PNG/WEBP ≤ 5 MB) | Projects tab → Add Project → upload valid image | Saves with random UUID filename; appears in Admin & public `/gallery` |
| TC-ADM-11 | Reject invalid file type / oversized file | Try uploading `.svg`, `.pdf`, `.exe`, or > 5 MB image | Rejected with clear error message; file not saved |
| TC-ADM-12 | Edit & delete project | Edit title/image, then delete project | Updated record shown publicly; delete removes DB record and uploaded file |
| TC-ADM-13 | Logout | Click `Logout` | Clears HttpOnly cookie & CSRF cache; revisiting `/admin` redirects to `/admin/login` |

### F. Mobile Responsiveness, Accessibility & Performance

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-MOB-01 | Mobile viewport (375×812) | Open DevTools mobile view across all pages | No horizontal overflow; hamburger menu toggles cleanly; floating Call & WhatsApp buttons visible |
| TC-MOB-02 | Tablet viewport (768×1024) | Resize across breakpoints | Grid adapts smoothly (1 → 2 → 3 columns) |
| TC-MOB-03 | Accessibility labels & contrast | Tab through Inquiry Form & Lightbox | All inputs have visible `<label>` and focus rings; `Skip to main content` works |
| TC-MOB-04 | Lazy loading & load speed | Inspect Network tab on `/services` & `/gallery` | Images below fold include `loading="lazy"`; SVG placeholders keep initial payload lightweight (< 3s on mobile) |

### G. Security Smoke Checks

| ID | Test Case | Steps | Expected Result |
| --- | --- | --- | --- |
| TC-SEC-01 | Security headers | `curl -I http://localhost:5000/api/health` | Includes `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and no `X-Powered-By` |
| TC-SEC-02 | No secrets in Git | Inspect `git status` and `git log -p` | `.env` never tracked; only `.env.example` committed with placeholders |
| TC-SEC-03 | HTTPS enforcement (prod) | Hit deployed HTTP API endpoint (non-health) | Redirects GET (`308`) or rejects non-GET (`403`) |
| TC-SEC-04 | CORS restriction | Request API from unauthorized origin | Returns HTTP `403 Origin not allowed by CORS policy.` |
