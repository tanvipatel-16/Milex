const { query } = require('../config/db');
const {
  createInquirySchema,
  updateInquiryStatusSchema,
  idParamSchema,
} = require('../validators/inquiry.validator');
const { inquiriesToCsv } = require('../utils/csv');

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

async function createInquiry(req, res, next) {
  try {
    const parsed = createInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: formatZodErrors(parsed.error),
      });
    }

    const { name, mobile, work_type, location, message } = parsed.data;
    const ipAddress = (req.ip || '').slice(0, 64);

    const { rows } = await query(
      `INSERT INTO inquiries (name, mobile, work_type, location, message, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, mobile, work_type, location, message, is_read, created_at`,
      [name, mobile, work_type, location, message, ipAddress]
    );

    return res.status(201).json({
      message: 'Thank you! Your inquiry has been received. We will contact you shortly.',
      inquiry: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function listInquiries(req, res, next) {
  try {
    const statusFilter = req.query.status;
    let sql = `
      SELECT id, name, mobile, work_type, location, message, is_read, read_at, created_at
      FROM inquiries
    `;
    const params = [];

    if (statusFilter === 'read') {
      sql += ' WHERE is_read = TRUE';
    } else if (statusFilter === 'unread') {
      sql += ' WHERE is_read = FALSE';
    }

    sql += ' ORDER BY created_at DESC';

    const { rows } = await query(sql, params);
    const unreadCount = rows.filter((row) => !row.is_read).length;

    return res.status(200).json({
      inquiries: rows,
      total: rows.length,
      unreadCount,
    });
  } catch (err) {
    return next(err);
  }
}

async function exportInquiriesCsv(_req, res, next) {
  try {
    const { rows } = await query(
      `SELECT id, name, mobile, work_type, location, message, is_read, read_at, created_at
       FROM inquiries
       ORDER BY created_at DESC`
    );

    const csv = inquiriesToCsv(rows);
    const dateStamp = new Date().toISOString().slice(0, 10);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="milex-inquiries-${dateStamp}.csv"`);
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
}

async function updateInquiryStatus(req, res, next) {
  try {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }

    const bodyParsed = updateInquiryStatusSchema.safeParse(req.body);
    if (!bodyParsed.success) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: formatZodErrors(bodyParsed.error),
      });
    }

    const { id } = idParsed.data;
    const { is_read } = bodyParsed.data;

    const { rows } = await query(
      `UPDATE inquiries
       SET is_read = $1,
           read_at = CASE WHEN $1 THEN NOW() ELSE NULL END
       WHERE id = $2
       RETURNING id, name, mobile, work_type, location, message, is_read, read_at, created_at`,
      [is_read, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    return res.status(200).json({
      message: is_read ? 'Inquiry marked as read.' : 'Inquiry marked as unread.',
      inquiry: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteInquiry(req, res, next) {
  try {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }

    const { rows } = await query(
      'DELETE FROM inquiries WHERE id = $1 RETURNING id',
      [idParsed.data.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    return res.status(200).json({ message: 'Inquiry deleted successfully.', id: rows[0].id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createInquiry,
  listInquiries,
  exportInquiriesCsv,
  updateInquiryStatus,
  deleteInquiry,
};
