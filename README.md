# Milex Construction — Full-Stack Website

**Tagline:** *We Make a Quality*
**Director:** Riddhesh Patel
**Service Areas:** Ahmedabad, Gandhinagar, Himatnagar (Gujarat, India)
**Phone / WhatsApp:** +91 93282 00266
**Email:** infomilexconstruction@gmail.com
**Address:** G.M. Business Hub, Opp. Dwarkesh Apts, Gota, Ahmedabad, Gujarat - 382481
**Instagram:** [@milex.construction](https://www.instagram.com/milex.construction/)

A clean, secure, mobile-first, QA-friendly full-stack web application built with:
- **Frontend:** React (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express REST API + Zod validation + Multer + Helmet + CORS + CSRF + Rate Limiting
- **Database:** PostgreSQL with SQL migrations & seed script
- **Auth:** JWT in HttpOnly cookie + bcrypt password hashing + 5-attempt account lockout
- **Testing:** Jest + Supertest API test suite + comprehensive QA test plan (`TESTING.md`)
- **Deployment:** Ready for GitHub + one-click Render Blueprint (`render.yaml`)

---

## Project Structure

```
milex-construction/
├── .gitignore
├── render.yaml                  # Render Blueprint (PostgreSQL + API + Static Site)
├── README.md                    # Setup & deployment guide
├── TESTING.md                   # QA test runner guide & manual/automated test cases
├── backend/
│   ├── .env.example             # Copy to .env (never commit .env!)
│   ├── package.json
│   ├── jest.config.js
│   ├── migrations/
│   │   ├── 001_init.sql         # PostgreSQL schema
│   │   └── runMigrations.js     # Migration runner
│   ├── seeds/
│   │   └── seed.js              # Seeds admin user (from env) + 6 placeholder projects
│   ├── uploads/                 # Runtime project uploads (ignored by Git)
│   ├── src/
│   │   ├── server.js
│   │   ├── app.js
│   │   ├── config/              # env.js, db.js
│   │   ├── middleware/          # auth, csrf, errorHandler, httpsRedirect, rateLimiters, upload
│   │   ├── routes/              # health, auth, inquiry, project
│   │   ├── controllers/         # auth, inquiry, project
│   │   ├── validators/          # Zod schemas
│   │   └── utils/               # sanitize, csv, fileSignature
│   └── tests/                   # Jest + Supertest tests
└── frontend/
    ├── .env.example             # Copy to .env
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   ├── favicon.svg
    │   ├── robots.txt           # Disallows /admin and /api/
    │   ├── sitemap.xml
    │   └── images/              # Clearly marked placeholder SVGs + README_REPLACE_PHOTOS.md
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── config/company.js    # Centralized company & services data
        ├── services/api.js      # Fetch client with cookie auth & CSRF token handling
        ├── components/          # Layout, Navbar, Footer, SEO, InquiryForm, Lightbox, etc.
        └── pages/               # Home, About, Services, Gallery, Contact, Terms, Privacy, 404, Admin
```

---

## Database Schema (PostgreSQL)

Defined in `backend/migrations/001_init.sql`:
- `schema_migrations`: tracks applied SQL migration files
- `admins`: `id`, `email` (unique), `name`, `password_hash`, `role`, `failed_login_attempts`, `locked_until`, `last_login_at`, `created_at`, `updated_at`
- `inquiries`: `id`, `name`, `mobile` (`CHECK ~ '^[6-9][0-9]{9}$'`), `work_type`, `location`, `message`, `is_read`, `read_at`, `ip_address`, `created_at`
- `projects`: `id`, `title`, `category` (`CHECK IN ('House','Godown','Commercial')`), `location`, `description`, `completion_year`, `area_sqft`, `image_url`, `image_filename`, `is_placeholder`, `created_at`, `updated_at`

---

## Local Development Setup

### Prerequisites
- **Node.js 18+ (20 LTS recommended)** and `npm`
- **PostgreSQL 14+** running locally (or a free cloud PostgreSQL URL)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set:
- `DATABASE_URL` (your PostgreSQL connection string)
- `JWT_SECRET` (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `CSRF_SECRET` (generate a **different** random string)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (min 10 characters, used only by seed script)

Run migrations and seed data:
```bash
npm run migrate
npm run seed
npm run dev
```
The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.
- Hidden admin login route: `http://localhost:5173/admin/login` (not linked in navbar/footer and disallowed in `robots.txt`).

### 3. Run Backend Automated Tests
```bash
cd backend
npm test
```
See [TESTING.md](./TESTING.md) for the complete QA test checklist.

---

## Replacing Placeholder Photos

All starter visuals in `frontend/public/images/` are lightweight SVG placeholders clearly marked **PLACEHOLDER PHOTO**. See `frontend/public/images/README_REPLACE_PHOTOS.md` for dimensions and replacement instructions. Gallery project photos can also be uploaded directly through `/admin` (JPG, PNG, or WEBP, max 5 MB).

---

## Security Checklist Implemented
- Helmet headers + strict Content-Security-Policy (`frame-ancestors 'none'`, `object-src 'none'`)
- Strict CORS restricted to `FRONTEND_URL`
- Zod input validation + HTML tag stripping/sanitization on every endpoint
- Parameterized SQL queries (`$1, $2, ...`) — no string interpolation
- Double-submit HMAC-signed CSRF protection (`X-CSRF-Token` header + HttpOnly cookie) for all state-changing admin routes
- Rate limiting: inquiries max **5/hour per IP**; login rate-limited + **5-attempt account lockout** (15 minutes)
- Passwords hashed with `bcrypt` (cost 12); all secrets read from environment variables only
- Production HTTPS enforcement (`x-forwarded-proto` redirect/reject) + HSTS + `Secure` HttpOnly cookies
- Image uploads restricted to JPG/PNG/WEBP, max 5 MB, **magic-byte signature verification**, and random UUID filenames
- CSV formula-injection neutralization on inquiry export (`=`, `+`, `-`, `@` prefixed with `'`)
- `/admin` hidden from public navigation, footer, sitemap, and disallowed in `robots.txt`

---

## Deploying to Render (Free Tier Blueprint)

> **Important note on paid services:** `render.yaml` is configured for Render's **free** plan.
> Note two free-tier limitations before paying for anything:
> 1. Render Free PostgreSQL databases expire after 30 days (upgrade only if you approve a paid plan, or switch to a free-tier DB host).
> 2. Uploaded image files in `backend/uploads/` on Render's free web service filesystem are **ephemeral** (cleared on restart/redeploy). Before upgrading to a paid Render Persistent Disk, consider a free-tier object storage provider (e.g., Cloudinary or Cloudflare R2).

### Step-by-step Deploy
1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Milex Construction full-stack website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/milex-construction.git
   git push -u origin main
   ```
   Confirm `.env` is **not** committed (`git status` should never show `.env`).

2. **Deploy via Render Blueprint**
   - Log in to [Render](https://render.com) → **New +** → **Blueprint**.
   - Connect your `milex-construction` GitHub repository.
   - Render detects `render.yaml` and creates:
     - `milex-construction-db` (PostgreSQL, free plan — **expires 30 days after creation, then 14-day grace period**)
     - `milex-construction-api` (Node Web Service, runs `npm run migrate && npm start` on free plan because `preDeployCommand` is paid-only)
     - `milex-construction-web` (Static Site)
   - Fill in `ADMIN_EMAIL` and `ADMIN_PASSWORD` when prompted.

3. **Update URLs & Seed Admin**
   - Confirm `FRONTEND_URL` on the API service matches your exact Static Site URL (e.g., `https://milex-construction-web.onrender.com`).
   - Confirm `VITE_API_URL` and `VITE_SITE_URL` on the Static Site match your deployed API and Static Site URLs (redeploy static site after editing env vars).
   - Update `frontend/public/robots.txt` and `frontend/public/sitemap.xml` with your final domain.
   - Run the seed script once from the API service **Shell** tab:
     ```bash
     npm run seed
     ```
   - Verify `https://<your-api>.onrender.com/api/health` returns `{"status":"ok","database":"connected"}`.
   - Open `https://<your-web>.onrender.com/admin/login` and log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

4. **Safari / Strict Browser First-Party Cookies Tip**
   If cross-subdomain cookies (`*.onrender.com`) are blocked by a visitor's strict privacy browser settings, uncomment the `/api/*` and `/uploads/*` rewrite rules in `render.yaml`, set `VITE_API_URL=""` (empty), and set `COOKIE_SAMESITE=lax`. That makes cookies 100% first-party.
