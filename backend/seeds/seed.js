const bcrypt = require('bcrypt');
const { pool } = require('../src/config/db');

const SAMPLE_PROJECTS = [
  {
    title: 'Modern 3BHK Turnkey Residence',
    category: 'House',
    location: 'Gota, Ahmedabad',
    description:
      'Placeholder project entry: Complete turnkey residential bungalow with RCC frame structure, plumbing, electrical, flooring, and exterior finishing.',
    completion_year: 2025,
    area_sqft: '2,400 sq. ft.',
    image_url: '/images/project-house-1.svg',
    is_placeholder: true,
  },
  {
    title: 'Duplex Family Villa Construction',
    category: 'House',
    location: 'Sargasan, Gandhinagar',
    description:
      'Placeholder project entry: Material-included duplex house construction with earthquake-resistant RCC slab work and clean elevation.',
    completion_year: 2024,
    area_sqft: '3,100 sq. ft.',
    image_url: '/images/project-house-2.svg',
    is_placeholder: true,
  },
  {
    title: 'Industrial Storage Godown',
    category: 'Godown',
    location: 'Changodar, Ahmedabad',
    description:
      'Placeholder project entry: High-clearance steel-truss warehouse with heavy-duty trimix flooring, loading bay, and natural ventilation.',
    completion_year: 2025,
    area_sqft: '12,000 sq. ft.',
    image_url: '/images/project-godown-1.svg',
    is_placeholder: true,
  },
  {
    title: 'Agro Logistics Warehouse Shed',
    category: 'Godown',
    location: 'Himatnagar, Sabarkantha',
    description:
      'Placeholder project entry: Turnkey PEB steel structure godown designed for durable storage, storm drainage, and rapid truck access.',
    completion_year: 2024,
    area_sqft: '8,500 sq. ft.',
    image_url: '/images/project-godown-2.svg',
    is_placeholder: true,
  },
  {
    title: 'Multi-Storey Commercial Complex',
    category: 'Commercial',
    location: 'Science City Road, Ahmedabad',
    description:
      'Placeholder project entry: Ground + 3 commercial showroom and office building featuring full RCC civil work and modern glass facade.',
    completion_year: 2025,
    area_sqft: '9,800 sq. ft.',
    image_url: '/images/project-commercial-1.svg',
    is_placeholder: true,
  },
  {
    title: 'Retail Showroom & Office Renovation',
    category: 'Commercial',
    location: 'Kudasan, Gandhinagar',
    description:
      'Placeholder project entry: Structural renovation, interior partitioning, facade refresh, and electrical upgrade for a busy commercial space.',
    completion_year: 2024,
    area_sqft: '4,200 sq. ft.',
    image_url: '/images/project-commercial-2.svg',
    is_placeholder: true,
  },
];

async function seed(options = {}) {
  const isBoot = Boolean(options.boot);
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const adminName = (process.env.ADMIN_NAME || 'Riddhesh Patel').trim();

  if (!adminEmail || !adminPassword) {
    if (isBoot) {
      console.log('[seed:boot] ADMIN_EMAIL/ADMIN_PASSWORD not set; skipping admin bootstrap.');
    } else {
      throw new Error(
        'Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables. Set them in backend/.env before running npm run seed.'
      );
    }
  } else if (adminPassword.length < 10) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters long for security.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Create or update admin user (on boot, NEVER overwrite an existing admin's password or lockout state)
    if (adminEmail && adminPassword) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      if (isBoot) {
        const res = await client.query(
          `INSERT INTO admins (email, name, password_hash, role, failed_login_attempts, locked_until)
           VALUES ($1, $2, $3, 'admin', 0, NULL)
           ON CONFLICT (email) DO NOTHING`,
          [adminEmail, adminName, passwordHash]
        );
        console.log(
          res.rowCount > 0
            ? `[seed:boot] Admin user created: ${adminEmail}`
            : `[seed:boot] Admin user already exists; skipping: ${adminEmail}`
        );
      } else {
        await client.query(
          `INSERT INTO admins (email, name, password_hash, role, failed_login_attempts, locked_until)
           VALUES ($1, $2, $3, 'admin', 0, NULL)
           ON CONFLICT (email)
           DO UPDATE SET
             name = EXCLUDED.name,
             password_hash = EXCLUDED.password_hash,
             failed_login_attempts = 0,
             locked_until = NULL,
             updated_at = NOW()`,
          [adminEmail, adminName, passwordHash]
        );
        console.log(`[seed] Admin user ready: ${adminEmail}`);
      }
    }

    // 2. Insert sample gallery projects idempotently
    // On boot, only seed when the projects table is completely empty so deleted items never reappear on restart.
    let insertedCount = 0;
    const countRes = await client.query('SELECT COUNT(*)::int AS cnt FROM projects');
    const existingCount = countRes.rows[0]?.cnt || 0;

    if (isBoot && existingCount > 0) {
      console.log(`[seed:boot] Projects table already has ${existingCount} row(s); skipping sample seed.`);
    } else {
      for (const project of SAMPLE_PROJECTS) {
        const existing = await client.query(
          'SELECT id FROM projects WHERE title = $1 AND category = $2 LIMIT 1',
          [project.title, project.category]
        );
        if (existing.rows.length > 0) {
          continue;
        }

        await client.query(
          `INSERT INTO projects
             (title, category, location, description, completion_year, area_sqft, image_url, is_placeholder)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            project.title,
            project.category,
            project.location,
            project.description,
            project.completion_year,
            project.area_sqft,
            project.image_url,
            project.is_placeholder,
          ]
        );
        insertedCount += 1;
      }
      console.log(`[seed] Inserted ${insertedCount} sample placeholder project(s).`);
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  const isBoot = process.argv.includes('--boot');
  seed({ boot: isBoot })
    .then(() => pool.end())
    .catch((err) => {
      console.error('[seed] Failed:', err.message);
      pool.end().finally(() => process.exit(1));
    });
}

module.exports = { seed, SAMPLE_PROJECTS };
