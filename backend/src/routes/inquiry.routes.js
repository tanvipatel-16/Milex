const express = require('express');
const {
  createInquiry,
  listInquiries,
  exportInquiriesCsv,
  updateInquiryStatus,
  deleteInquiry,
} = require('../controllers/inquiry.controller');
const { requireAdmin } = require('../middleware/auth');
const { requireCsrf } = require('../middleware/csrf');
const { createInquiryLimiter } = require('../middleware/rateLimiters');

function createInquiryRouter() {
  const router = express.Router();
  const inquiryLimiter = createInquiryLimiter();

  // Public inquiry submission (rate limited: max 5/hour per IP by default)
  router.post('/', inquiryLimiter, createInquiry);

  // Admin-only routes
  router.get('/', requireAdmin, listInquiries);
  router.get('/export', requireAdmin, exportInquiriesCsv);
  router.patch('/:id', requireAdmin, requireCsrf, updateInquiryStatus);
  router.delete('/:id', requireAdmin, requireCsrf, deleteInquiry);

  return router;
}

module.exports = { createInquiryRouter };
