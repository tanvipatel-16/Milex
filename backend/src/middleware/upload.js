const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { config } = require('../config/env');
const { verifyFileSignature } = require('../utils/fileSignature');

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function ensureUploadDir() {
  if (!fs.existsSync(config.uploadDir)) {
    fs.mkdirSync(config.uploadDir, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      ensureUploadDir();
      cb(null, config.uploadDir);
    } catch (err) {
      cb(err);
    }
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype) || '.jpg';
    const randomName = `${crypto.randomUUID()}${ext}`;
    cb(null, randomName);
  },
});

function fileFilter(_req, file, cb) {
  const originalExt = path.extname(file.originalname || '').toLowerCase();
  const isMimeAllowed = ALLOWED_MIME_TYPES.has(file.mimetype);
  const isExtAllowed = ALLOWED_EXTENSIONS.has(originalExt);

  if (!isMimeAllowed || !isExtAllowed) {
    const err = new Error('Only JPG, PNG, and WEBP image files are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }

  return cb(null, true);
}

const uploadProjectImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxUploadBytes,
    files: 1,
  },
});

/**
 * Post-upload magic-byte verification to block spoofed MIME/extension uploads.
 */
function verifyUploadedImage(req, res, next) {
  if (!req.file) {
    return next();
  }

  try {
    const detectedType = verifyFileSignature(req.file.path);
    if (!detectedType) {
      safeDeleteFile(req.file.path);
      return res.status(400).json({
        error: 'Uploaded file failed image signature verification. Only real JPG, PNG, or WEBP images are accepted.',
      });
    }
    return next();
  } catch (err) {
    safeDeleteFile(req.file.path);
    return next(err);
  }
}

function safeDeleteFile(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (_err) {
    // Ignore cleanup errors
  }
}

function deleteUploadByFilename(filename) {
  if (!filename || typeof filename !== 'string') return;
  // Prevent path traversal
  const baseName = path.basename(filename);
  const fullPath = path.join(config.uploadDir, baseName);
  safeDeleteFile(fullPath);
}

module.exports = {
  uploadProjectImage,
  verifyUploadedImage,
  safeDeleteFile,
  deleteUploadByFilename,
  ensureUploadDir,
};
