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
    async listProjects() { return projects.slice(); },
    async addProject(data) {
      const row = Object.assign({ id: nextProjectId++, created_at: new Date().toISOString() }, data);
      projects.unshift(row);
      return row;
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

function createPostgresStore(connectionString) {
  const { Pool } = require('pg');
  const needsSsl = process.env.DATABASE_SSL === 'true' || /sslmode=require/.test(connectionString) || /neon\.tech/.test(connectionString);
  const pool = new Pool({
    connectionString: connectionString,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: 5
  });
  return {
    kind: 'postgres',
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
        ' created_at TIMESTAMPTZ NOT NULL DEFAULT now())'
      );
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
      const r = await pool.query('SELECT * FROM projects ORDER BY created_at DESC, id DESC LIMIT 100');
      return r.rows;
    },
    async addProject(data) {
      const r = await pool.query(
        'INSERT INTO projects (title, place, status, image_url) VALUES ($1,$2,$3,$4) RETURNING *',
        [data.title, data.place, data.status, data.image_url]
      );
      return r.rows[0];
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
