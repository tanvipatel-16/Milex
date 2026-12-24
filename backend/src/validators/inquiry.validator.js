const { z } = require('zod');
const { sanitizeSingleLine, sanitizeText, normalizeMobile } = require('../utils/sanitize');

const ALLOWED_WORK_TYPES = [
  'House construction',
  'Godown / warehouse construction',
  'Commercial building construction',
  'RCC and civil work',
  'Steel structures',
  'Renovation',
  'Turnkey projects with material included',
];

const createInquirySchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 2, 'Name must be at least 2 characters.')
    .refine((val) => val.length <= 120, 'Name must be at most 120 characters.'),
  mobile: z
    .string({ required_error: 'Mobile number is required.' })
    .transform(normalizeMobile)
    .refine(
      (val) => /^[6-9][0-9]{9}$/.test(val),
      'Please enter a valid 10-digit Indian mobile number.'
    ),
  work_type: z
    .string({ required_error: 'Type of work is required.' })
    .transform(sanitizeSingleLine)
    .refine(
      (val) => ALLOWED_WORK_TYPES.includes(val),
      'Please select a valid type of work.'
    ),
  location: z
    .string({ required_error: 'Location is required.' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 2, 'Location must be at least 2 characters.')
    .refine((val) => val.length <= 160, 'Location must be at most 160 characters.'),
  message: z
    .string()
    .optional()
    .default('')
    .transform(sanitizeText)
    .refine((val) => val.length <= 2000, 'Message must be at most 2000 characters.'),
});

const updateInquiryStatusSchema = z.object({
  is_read: z.boolean({
    required_error: 'is_read boolean field is required.',
    invalid_type_error: 'is_read must be a boolean.',
  }),
});

const idParamSchema = z.object({
  id: z.string().regex(/^[1-9][0-9]*$/, 'Invalid ID parameter.').transform(Number),
});

module.exports = {
  ALLOWED_WORK_TYPES,
  createInquirySchema,
  updateInquiryStatusSchema,
  idParamSchema,
};
