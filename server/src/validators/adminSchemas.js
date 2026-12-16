import { z } from 'zod';
import { createHttpError } from '../utils/httpError.js';

const HTML_TAG_PATTERN = /<[a-z!/]/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STORAGE_PATH_PATTERN = /^[a-zA-Z0-9/_-]+\.(png|jpe?g|webp|gif|svg|pdf)$/i;

export const SKILL_CATEGORIES = [
  'Programming',
  'Frontend',
  'Data Science',
  'AI/ML',
  'Database and Tools',
];

function noRawHtml(value) {
  return !HTML_TAG_PATTERN.test(value);
}

function plainText(maxLen, minLen = 1) {
  return z
    .string()
    .trim()
    .min(minLen)
    .max(maxLen)
    .refine(noRawHtml, { message: 'HTML tags are not allowed' });
}

function optionalPlainText(maxLen) {
  return z
    .union([
      z.literal(null),
      z.literal(''),
      z
        .string()
        .trim()
        .max(maxLen)
        .refine(noRawHtml, { message: 'HTML tags are not allowed' }),
    ])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === '') return null;
      return val;
    });
}

function httpUrlSchema(maxLen = 500) {
  return z
    .string()
    .trim()
    .min(1)
    .max(maxLen)
    .refine(noRawHtml, { message: 'HTML tags are not allowed' })
    .refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      { message: 'URL must start with http:// or https://' }
    );
}

function optionalHttpUrl(maxLen = 500) {
  return z
    .union([z.literal(null), z.literal(''), httpUrlSchema(maxLen)])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === '') return null;
      return val;
    });
}

function optionalStoragePath(allowedPrefixes) {
  return z
    .union([
      z.literal(null),
      z.literal(''),
      z
        .string()
        .trim()
        .max(300)
        .refine((val) => !val.includes('..') && !val.startsWith('/'), {
          message: 'Invalid storage path',
        })
        .refine((val) => STORAGE_PATH_PATTERN.test(val), {
          message: 'Unsupported storage file path',
        })
        .refine(
          (val) =>
            !allowedPrefixes?.length ||
            allowedPrefixes.some((prefix) => val.startsWith(`${prefix}/`) || !val.includes('/')),
          { message: 'Storage path does not match allowed bucket prefix' }
        ),
    ])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === '') return null;
      return val;
    });
}

function optionalRealDate() {
  return z
    .union([
      z.literal(null),
      z.literal(''),
      z
        .string()
        .trim()
        .max(40)
        .refine(noRawHtml, { message: 'HTML tags are not allowed' })
        .refine((val) => !Number.isNaN(Date.parse(val)), {
          message: 'Date must be a valid calendar date',
        }),
    ])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === '') return null;
      return val;
    });
}

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(SLUG_PATTERN, 'Slug must use lowercase letters, digits, and single hyphens only');

const caseStudyObjectSchema = z
  .object({
    overview: optionalPlainText(4000),
    problem: optionalPlainText(4000),
    approach: optionalPlainText(4000),
    features: z.array(plainText(250)).max(25).optional(),
    technologies: z.array(plainText(80)).max(30).optional(),
    challenges: optionalPlainText(4000),
    outcome: optionalPlainText(4000),
    links: z
      .array(
        z
          .object({
            label: plainText(80),
            url: httpUrlSchema(500),
          })
          .strict()
      )
      .max(10)
      .optional(),
  })
  .strict();

export const uuidSchema = z.string().uuid('Invalid resource ID');

export const publishToggleSchema = z
  .object({
    published: z.boolean(),
  })
  .strict();

export const profileUpdateSchema = z
  .object({
    name: plainText(120),
    firstName: plainText(60),
    lastName: plainText(60),
    title: plainText(140),
    eyebrow: optionalPlainText(120),
    shortIntro: plainText(500),
    aboutSummary: plainText(2000),
    technicalInterests: z.array(plainText(80)).max(30),
    careerGoals: z.array(plainText(200)).max(20),
    email: z.string().trim().email().max(200).refine(noRawHtml),
    githubUrl: httpUrlSchema(300),
    linkedinUrl: httpUrlSchema(300),
  })
  .strict();

export const resumeUpdateSchema = z
  .object({
    headline: optionalPlainText(160),
    summaryOverride: optionalPlainText(1000),
    fileName: plainText(120).refine((v) => v.toLowerCase().endsWith('.pdf'), {
      message: 'Resume fileName must end with .pdf',
    }),
    lastUpdatedLabel: optionalPlainText(80),
    published: z.boolean(),
  })
  .strict();

const jsonSafeValueSchema = z.lazy(() =>
  z.union([
    z.string().trim().max(1000).refine(noRawHtml, { message: 'HTML tags are not allowed' }),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonSafeValueSchema).max(30),
    z.record(z.string().trim().max(80), jsonSafeValueSchema),
  ])
);

export const siteSettingUpdateSchema = z
  .object({
    value: jsonSafeValueSchema,
    description: optionalPlainText(300),
  })
  .strict();

export const educationSchema = z
  .object({
    slug: slugSchema,
    degree: plainText(120),
    field: optionalPlainText(160).transform((v) => v ?? ''),
    institution: plainText(180),
    currentYearLabel: plainText(100),
    status: optionalPlainText(60),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const skillSchema = z
  .object({
    name: plainText(80),
    category: z.enum(SKILL_CATEGORIES),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const projectSchema = z
  .object({
    slug: slugSchema,
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    title: plainText(140),
    shortDescription: optionalPlainText(600),
    previewImageUrl: z
      .union([z.literal(null), z.literal(''), httpUrlSchema(600)])
      .optional()
      .transform((val) => {
        if (val === undefined) return undefined;
        if (val === null || val === '') return null;
        return val;
      }),
    technologies: z.array(plainText(60)).max(30).optional().default([]),
    githubUrl: optionalHttpUrl(500),
    liveUrl: optionalHttpUrl(500),
    status: plainText(60),
    published: z.boolean().optional().default(false),
    caseStudy: z
      .union([z.literal(null), plainText(5000), caseStudyObjectSchema])
      .optional()
      .default(null),
  })
  .strict();

export const projectImageSchema = z
  .object({
    storagePath: z
      .string()
      .trim()
      .min(1)
      .max(300)
      .refine((v) => !v.includes('..') && !v.startsWith('/') && STORAGE_PATH_PATTERN.test(v), {
        message: 'Invalid image storage path',
      }),
    imageUrl: httpUrlSchema(600),
    altText: plainText(200),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const certificationSchema = z
  .object({
    slug: slugSchema,
    title: plainText(160),
    type: z.enum(['certification', 'course']),
    issuer: optionalPlainText(160),
    date: optionalRealDate(),
    description: optionalPlainText(1000),
    credentialUrl: optionalHttpUrl(500),
    storagePath: optionalStoragePath(['certificates']),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const achievementSchema = z
  .object({
    slug: slugSchema,
    title: plainText(160),
    type: z.enum(['achievement', 'competition', 'hackathon']),
    issuer: optionalPlainText(160),
    date: optionalRealDate(),
    description: optionalPlainText(1000),
    credentialUrl: optionalHttpUrl(500),
    storagePath: optionalStoragePath(['certificates']),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const experienceSchema = z
  .object({
    role: plainText(140),
    organization: plainText(160),
    duration: optionalPlainText(100),
    location: optionalPlainText(120),
    highlights: z.array(plainText(400)).max(20).optional().default([]),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const milestoneSchema = z
  .object({
    slug: slugSchema,
    title: plainText(160),
    date: optionalRealDate(),
    category: optionalPlainText(80),
    description: optionalPlainText(1000),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export const learningRecordSchema = z
  .object({
    slug: slugSchema,
    kind: z.enum(['currently_learning', 'completed_course', 'record', 'goal']),
    title: plainText(160),
    category: optionalPlainText(80),
    provider: optionalPlainText(140),
    topic: optionalPlainText(100),
    area: optionalPlainText(100),
    focus: optionalPlainText(400),
    summary: optionalPlainText(1000),
    description: optionalPlainText(1000),
    startedAt: optionalRealDate(),
    date: optionalRealDate(),
    credentialUrl: optionalHttpUrl(500),
    referenceUrl: optionalHttpUrl(500),
    sortOrder: z.number().int().min(0).max(10000).optional().default(0),
    published: z.boolean().optional().default(false),
  })
  .strict();

export function validateWithSchema(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const path = firstIssue?.path?.length ? `${firstIssue.path.join('.')}: ` : '';
    throw createHttpError(400, `${path}${firstIssue?.message || 'Invalid request payload'}`);
  }
  return result.data;
}
