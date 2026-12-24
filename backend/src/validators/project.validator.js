const { z } = require('zod');
const { sanitizeSingleLine, sanitizeText } = require('../utils/sanitize');

const PROJECT_CATEGORIES = ['House', 'Godown', 'Commercial'];

function isSafeImageUrl(val) {
  if (!val) return false;
  if (val.startsWith('/images/') || val.startsWith('/uploads/')) {
    return !val.includes('..');
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const optionalYearSchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null || String(val).trim() === '') return null;
    const parsed = Number.parseInt(String(val), 10);
    return Number.isFinite(parsed) ? parsed : NaN;
  })
  .refine(
    (val) => val === null || (val >= 1990 && val <= 2100),
    'Completion year must be between 1990 and 2100.'
  );

const createProjectSchema = z.object({
  title: z
    .string({ required_error: 'Project title is required.' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 3, 'Title must be at least 3 characters.')
    .refine((val) => val.length <= 150, 'Title must be at most 150 characters.'),
  category: z.enum(PROJECT_CATEGORIES, {
    errorMap: () => ({ message: 'Category must be House, Godown, or Commercial.' }),
  }),
  location: z
    .string({ required_error: 'Location is required.' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 2, 'Location must be at least 2 characters.')
    .refine((val) => val.length <= 160, 'Location must be at most 160 characters.'),
  description: z
    .string()
    .optional()
    .default('')
    .transform(sanitizeText)
    .refine((val) => val.length <= 2000, 'Description must be at most 2000 characters.'),
  completion_year: optionalYearSchema,
  area_sqft: z
    .string()
    .optional()
    .default('')
    .transform(sanitizeSingleLine)
    .refine((val) => val.length <= 60, 'Area must be at most 60 characters.'),
  image_url: z
    .string()
    .optional()
    .transform((val) => (val ? val.trim() : undefined))
    .refine(
      (val) => val === undefined || isSafeImageUrl(val),
      'Image URL must be a relative /images/ or /uploads/ path or an http(s) URL.'
    ),
});

const updateProjectSchema = createProjectSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'Provide at least one field to update.'
);

const categoryQuerySchema = z.object({
  category: z
    .string()
    .optional()
    .refine(
      (val) => !val || val === 'All' || PROJECT_CATEGORIES.includes(val),
      'Invalid category filter. Use All, House, Godown, or Commercial.'
    ),
});

module.exports = {
  PROJECT_CATEGORIES,
  createProjectSchema,
  updateProjectSchema,
  categoryQuerySchema,
  isSafeImageUrl,
};
