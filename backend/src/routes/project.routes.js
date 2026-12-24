const express = require('express');
const {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/project.controller');
const { requireAdmin } = require('../middleware/auth');
const { requireCsrf } = require('../middleware/csrf');
const { uploadProjectImage, verifyUploadedImage } = require('../middleware/upload');

function createProjectRouter() {
  const router = express.Router();

  // Public gallery list (optional ?category=House|Godown|Commercial)
  router.get('/', listProjects);

  // Admin-only CRUD with CSRF protection + strict file upload validation
  router.post(
    '/',
    requireAdmin,
    requireCsrf,
    uploadProjectImage.single('image'),
    verifyUploadedImage,
    createProject
  );

  router.put(
    '/:id',
    requireAdmin,
    requireCsrf,
    uploadProjectImage.single('image'),
    verifyUploadedImage,
    updateProject
  );

  router.delete('/:id', requireAdmin, requireCsrf, deleteProject);

  return router;
}

module.exports = { createProjectRouter };
