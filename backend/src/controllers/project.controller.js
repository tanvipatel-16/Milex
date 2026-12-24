const { query } = require('../config/db');
const {
  createProjectSchema,
  updateProjectSchema,
  categoryQuerySchema,
} = require('../validators/project.validator');
const { idParamSchema } = require('../validators/inquiry.validator');
const { safeDeleteFile, deleteUploadByFilename } = require('../middleware/upload');

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

async function listProjects(req, res, next) {
  try {
    const parsedQuery = categoryQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      return res.status(400).json({
        error: 'Invalid filter query.',
        details: formatZodErrors(parsedQuery.error),
      });
    }

    const { category } = parsedQuery.data;
    let sql = `
      SELECT id, title, category, location, description, completion_year,
             area_sqft, image_url, is_placeholder, created_at, updated_at
      FROM projects
    `;
    const params = [];

    if (category && category !== 'All') {
      sql += ' WHERE category = $1';
      params.push(category);
    }

    sql += ' ORDER BY created_at DESC, id DESC';

    const { rows } = await query(sql, params);
    return res.status(200).json({ projects: rows, total: rows.length });
  } catch (err) {
    return next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      if (req.file) safeDeleteFile(req.file.path);
      return res.status(400).json({
        error: 'Validation failed.',
        details: formatZodErrors(parsed.error),
      });
    }

    const { title, category, location, description, completion_year, area_sqft, image_url } =
      parsed.data;

    let finalImageUrl = image_url || null;
    let imageFilename = null;
    let isPlaceholder = false;

    if (req.file) {
      imageFilename = req.file.filename;
      finalImageUrl = `/uploads/${req.file.filename}`;
      isPlaceholder = false;
    } else if (!finalImageUrl) {
      return res.status(400).json({
        error: 'Please upload a project image (JPG, PNG, or WEBP, max 5 MB) or provide a valid image URL.',
      });
    } else if (finalImageUrl.startsWith('/images/')) {
      isPlaceholder = true;
    }

    const { rows } = await query(
      `INSERT INTO projects (title, category, location, description, completion_year, area_sqft, image_url, image_filename, is_placeholder)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, title, category, location, description, completion_year, area_sqft, image_url, is_placeholder, created_at, updated_at`,
      [
        title,
        category,
        location,
        description,
        completion_year,
        area_sqft || null,
        finalImageUrl,
        imageFilename,
        isPlaceholder,
      ]
    );

    return res.status(201).json({
      message: 'Project added successfully.',
      project: rows[0],
    });
  } catch (err) {
    if (req.file) safeDeleteFile(req.file.path);
    return next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      if (req.file) safeDeleteFile(req.file.path);
      return res.status(400).json({ error: 'Invalid project ID.' });
    }

    const projectId = idParsed.data.id;

    // Allow image-only updates via multipart upload
    const hasBodyFields = req.body && Object.keys(req.body).length > 0;
    let data = {};
    if (hasBodyFields) {
      const parsed = updateProjectSchema.safeParse(req.body);
      if (!parsed.success) {
        if (req.file) safeDeleteFile(req.file.path);
        return res.status(400).json({
          error: 'Validation failed.',
          details: formatZodErrors(parsed.error),
        });
      }
      data = parsed.data;
    } else if (!req.file) {
      return res.status(400).json({ error: 'Provide at least one field or an image to update.' });
    }

    const existingResult = await query(
      'SELECT * FROM projects WHERE id = $1',
      [projectId]
    );

    if (existingResult.rows.length === 0) {
      if (req.file) safeDeleteFile(req.file.path);
      return res.status(404).json({ error: 'Project not found.' });
    }

    const existing = existingResult.rows[0];
    const nextTitle = data.title !== undefined ? data.title : existing.title;
    const nextCategory = data.category !== undefined ? data.category : existing.category;
    const nextLocation = data.location !== undefined ? data.location : existing.location;
    const nextDescription = data.description !== undefined ? data.description : existing.description;
    const nextYear =
      data.completion_year !== undefined ? data.completion_year : existing.completion_year;
    const nextArea =
      data.area_sqft !== undefined ? data.area_sqft || null : existing.area_sqft;

    let nextImageUrl = existing.image_url;
    let nextImageFilename = existing.image_filename;
    let nextIsPlaceholder = existing.is_placeholder;
    let oldFileToDelete = null;

    if (req.file) {
      nextImageUrl = `/uploads/${req.file.filename}`;
      nextImageFilename = req.file.filename;
      nextIsPlaceholder = false;
      if (existing.image_filename) {
        oldFileToDelete = existing.image_filename;
      }
    } else if (data.image_url !== undefined) {
      nextImageUrl = data.image_url;
      nextImageFilename = null;
      nextIsPlaceholder = data.image_url.startsWith('/images/');
      if (existing.image_filename) {
        oldFileToDelete = existing.image_filename;
      }
    }

    const { rows } = await query(
      `UPDATE projects
       SET title = $1,
           category = $2,
           location = $3,
           description = $4,
           completion_year = $5,
           area_sqft = $6,
           image_url = $7,
           image_filename = $8,
           is_placeholder = $9,
           updated_at = NOW()
       WHERE id = $10
       RETURNING id, title, category, location, description, completion_year, area_sqft, image_url, is_placeholder, created_at, updated_at`,
      [
        nextTitle,
        nextCategory,
        nextLocation,
        nextDescription,
        nextYear,
        nextArea,
        nextImageUrl,
        nextImageFilename,
        nextIsPlaceholder,
        projectId,
      ]
    );

    if (oldFileToDelete) {
      deleteUploadByFilename(oldFileToDelete);
    }

    return res.status(200).json({
      message: 'Project updated successfully.',
      project: rows[0],
    });
  } catch (err) {
    if (req.file) safeDeleteFile(req.file.path);
    return next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }

    const { rows } = await query(
      'DELETE FROM projects WHERE id = $1 RETURNING id, image_filename',
      [idParsed.data.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    if (rows[0].image_filename) {
      deleteUploadByFilename(rows[0].image_filename);
    }

    return res.status(200).json({ message: 'Project deleted successfully.', id: rows[0].id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
};
