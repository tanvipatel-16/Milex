const express = require('express');
const { checkDatabaseHealth } = require('../config/db');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const dbOk = await checkDatabaseHealth();
    return res.status(200).json({
      status: 'ok',
      service: 'milex-construction-api',
      database: dbOk ? 'connected' : 'unavailable',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status: 'error',
      service: 'milex-construction-api',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
