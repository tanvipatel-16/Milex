'use strict';
// Storage layer.
// - Production: PostgreSQL via DATABASE_URL (Neon free PostgreSQL).
// - Local preview / tests without DATABASE_URL: in-memory store.
//   Data is lost on restart, so production refuses to start without a database.
const STATUSES = ['New', 'Contacted', 'Quotation sent', 'Work received', 'Closed'];

function createMemoryStore() {
  let nextInquiryId = 1;
  let nextProjectId = 1;
  const inquiries = [];
  const projects = [];
  return {
    kind: 'memory',
    async init() {},
    async ping() { return true; },
    async addInquiry(data) {
      const row = Object.assign({ id: nextInquiryId++, status: 'New', created_at: new Date().toISOString() }, data);
      inquiries.unshift(row);
      return row;
    },
    async listInquiries() { return inquiries.slice(); },
    async updateInquiryStatus(id, status) {
      const row = inquiries.find(function (r) { return r.id === id; });
      if (!row) return null;
      row.status = status;
      return row;
    },
    async listProjects() { return projects.map(publicProject); },
    async getProjectPhoto(id) {
      const row = projects.find(function (r) { return r.id === id; });
      if (!row || !row.photo_data) return null;
      return { data: row.photo_data, type: row.photo_type };
    },
    async addProject(data) {
      const row = Object.assign({ id: nextProjectId++, created_at: new Date().toISOString() }, data);
      projects.unshift(row);
      return publicProject(row);
    },
    async deleteProject(id) {
      const i = projects.findIndex(function (r) { return r.id === id; });
      if (i === -1) return false;
      projects.splice(i, 1);
      return true;
    },
    async close() {}
  };
}

// Public shape: never leak stored photo bytes in list responses; point to
// the photo endpoint instead (uploaded photo wins over an external link).
function publicProject(row) {
  const out = Object.assign({}, row);
  const hasPhoto = !!(row.photo_data || row.has_photo);
  delete out.photo_data;
  delete out.photo_type;
  delete out.has_photo;
  if (hasPhoto) out.image_url = '/api/projects/' + row.id + '/photo';
  return out;
}

function createPostgresStore(connectionString) {
  const { Pool } = require('pg');
  const needsSsl = process.env.DATABASE_SSL === 'true' || /sslmode=require/.test(connectionString) || /neon\.tech/.test(connectionString);
  const pool = new Pool({
    connectionString: connectionString,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
    query_timeout: 15000,
    statement_timeout: 15000
  });
  // An idle-client error must never crash the website.
  pool.on('error', function (err) {
    console.error('[milex] database pool error:', err.message);
  });
  return {
    kind: 'postgres',
    async ping() { await pool.query('SELECT 1'); return true; },
    async init() {
      await pool.query(
        'CREATE TABLE IF NOT EXISTS inquiries (' +
        ' id SERIAL PRIMARY KEY,' +
        ' name TEXT NOT NULL,' +
        ' phone TEXT NOT NULL,' +
        ' build TEXT NOT NULL,' +
        " place TEXT NOT NULL DEFAULT ''," +
        " status TEXT NOT NULL DEFAULT 'New'," +
        ' created_at TIMESTAMPTZ NOT NULL DEFAULT now())'
      );
      await pool.query(
        'CREATE TABLE IF NOT EXISTS projects (' +
        ' id SERIAL PRIMARY KEY,' +
        ' title TEXT NOT NULL,' +
        " place TEXT NOT NULL DEFAULT ''," +
        " status TEXT NOT NULL DEFAULT 'Completed'," +
        " image_url TEXT NOT NULL DEFAULT ''," +
        ' photo_data BYTEA,' +
        " photo_type TEXT NOT NULL DEFAULT ''," +
        ' created_at TIMESTAMPTZ NOT NULL DEFAULT now())'
      );
      // Uploaded photos live in PostgreSQL (Render disk is ephemeral).
      await pool.query('ALTER TABLE projects ADD COLUMN IF NOT EXISTS photo_data BYTEA');
      await pool.query("ALTER TABLE projects ADD COLUMN IF NOT EXISTS photo_type TEXT NOT NULL DEFAULT ''");
    },
    async addInquiry(data) {
      const r = await pool.query(
        'INSERT INTO inquiries (name, phone, build, place) VALUES ($1,$2,$3,$4) RETURNING *',
        [data.name, data.phone, data.build, data.place]
      );
      return r.rows[0];
    },
    async listInquiries() {
      const r = await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC, id DESC LIMIT 500');
      return r.rows;
    },
    async updateInquiryStatus(id, status) {
      const r = await pool.query('UPDATE inquiries SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
      return r.rows[0] || null;
    },
    async listProjects() {
      const r = await pool.query(
        'SELECT id, title, place, status, image_url, created_at, (photo_data IS NOT NULL) AS has_photo' +
        ' FROM projects ORDER BY created_at DESC, id DESC LIMIT 100');
      return r.rows.map(publicProject);
    },
    async getProjectPhoto(id) {
      const r = await pool.query('SELECT photo_data, photo_type FROM projects WHERE id=$1', [id]);
      const row = r.rows[0];
      if (!row || !row.photo_data) return null;
      return { data: row.photo_data, type: row.photo_type };
    },
    async addProject(data) {
      const r = await pool.query(
        'INSERT INTO projects (title, place, status, image_url, photo_data, photo_type) VALUES ($1,$2,$3,$4,$5,$6)' +
        ' RETURNING id, title, place, status, image_url, created_at, (photo_data IS NOT NULL) AS has_photo',
        [data.title, data.place, data.status, data.image_url, data.photo_data || null, data.photo_type || '']
      );
      return publicProject(r.rows[0]);
    },
    async deleteProject(id) {
      const r = await pool.query('DELETE FROM projects WHERE id=$1', [id]);
      return r.rowCount > 0;
    },
    async close() { await pool.end(); }
  };
}

function createStore() {
  if (process.env.DATABASE_URL) return createPostgresStore(process.env.DATABASE_URL);
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is required in production. Create a free Neon PostgreSQL project and set DATABASE_URL to its connection string.');
  }
  console.warn('[milex] DATABASE_URL not set — using in-memory store (data lost on restart).');
  return createMemoryStore();
}

module.exports = { createStore, createMemoryStore, STATUSES };
