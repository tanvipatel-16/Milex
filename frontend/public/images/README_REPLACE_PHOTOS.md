# Replacing Placeholder Construction Photos

All `.svg` images in this folder are **clearly marked placeholder visuals** so the website runs cleanly and loads quickly out of the box.

To replace them with real Milex Construction photos:
1. Compress your real photos (recommended `.webp` or `.jpg`, max 200–350 KB each for fast mobile loading).
2. Recommended aspect ratios:
   - `hero-construction.svg`: 1600×900 (16:9)
   - `about-site.svg`: 1200×900 (4:3)
   - `service-*.svg`: 1200×800 (3:2)
   - `project-*.svg`: 1200×900 (4:3)
3. Either:
   - Save your new images here and update the image paths in `frontend/src/config/company.js` (for Hero, About, Services) and upload real project photos via the **Admin Panel** (`/admin`) for Gallery / Projects; **OR**
   - Delete the placeholder `.svg` files after updating references.
4. Keep `alt` text descriptive for SEO and accessibility.
