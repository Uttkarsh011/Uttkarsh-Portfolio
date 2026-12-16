import { createHttpError } from '../utils/httpError.js';
import {
  achievementSchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  learningRecordSchema,
  milestoneSchema,
  profileUpdateSchema,
  projectImageSchema,
  projectSchema,
  publishToggleSchema,
  resumeUpdateSchema,
  siteSettingUpdateSchema,
  skillSchema,
  uuidSchema,
  validateWithSchema,
} from '../validators/adminSchemas.js';

function handleDbError(error, fallbackMessage) {
  if (!error) return;
  if (error.code === '23505') {
    throw createHttpError(409, 'A record with this unique identifier already exists');
  }
  if (error.code === '23503') {
    throw createHttpError(400, 'Referenced record does not exist');
  }
  if (error.code === '42501') {
    throw createHttpError(403, 'Admin permission required');
  }
  if (error.code === 'PGRST116') {
    throw createHttpError(404, 'Record not found');
  }
  throw createHttpError(502, fallbackMessage);
}

const RESOURCE_CONFIGS = {
  education: {
    table: 'education',
    schema: educationSchema,
    select: 'id, slug, degree, field, institution, current_year_label, status, sort_order, published, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      slug: v.slug,
      degree: v.degree,
      field: v.field,
      institution: v.institution,
      current_year_label: v.currentYearLabel,
      status: v.status ?? null,
      sort_order: v.sortOrder,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      degree: r.degree,
      field: r.field,
      institution: r.institution,
      currentYearLabel: r.current_year_label,
      status: r.status,
      sortOrder: r.sort_order,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  skills: {
    table: 'skills',
    schema: skillSchema,
    // Explicitly exclude `level` from admin responses too
    select: 'id, name, category, sort_order, published, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      name: v.name,
      category: v.category,
      sort_order: v.sortOrder,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      sortOrder: r.sort_order,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  projects: {
    table: 'projects',
    schema: projectSchema,
    select:
      'id, slug, sort_order, title, short_description, preview_image_url, technologies, github_url, live_url, status, published, case_study, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      slug: v.slug,
      sort_order: v.sortOrder,
      title: v.title,
      short_description: v.shortDescription ?? null,
      preview_image_url: v.previewImageUrl ?? null,
      technologies: v.technologies || [],
      github_url: v.githubUrl ?? null,
      live_url: v.liveUrl ?? null,
      status: v.status,
      published: v.published,
      case_study: v.caseStudy ?? null,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      sortOrder: r.sort_order,
      title: r.title,
      shortDescription: r.short_description,
      previewImageUrl: r.preview_image_url,
      technologies: r.technologies || [],
      githubUrl: r.github_url,
      liveUrl: r.live_url,
      status: r.status,
      published: r.published,
      caseStudy: r.case_study,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  certifications: {
    table: 'certifications',
    schema: certificationSchema,
    select:
      'id, slug, title, type, issuer, issued_date, description, credential_url, storage_path, published, created_at, updated_at',
    orderBy: [{ column: 'created_at', ascending: false }],
    toDb: (v) => ({
      slug: v.slug,
      title: v.title,
      type: v.type,
      issuer: v.issuer ?? null,
      issued_date: v.date ?? null,
      description: v.description ?? null,
      credential_url: v.credentialUrl ?? null,
      storage_path: v.storagePath ?? null,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      type: r.type,
      issuer: r.issuer,
      date: r.issued_date,
      description: r.description,
      credentialUrl: r.credential_url,
      storagePath: r.storage_path,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  achievements: {
    table: 'achievements',
    schema: achievementSchema,
    select:
      'id, slug, title, type, issuer, achieved_date, description, credential_url, storage_path, published, created_at, updated_at',
    orderBy: [{ column: 'created_at', ascending: false }],
    toDb: (v) => ({
      slug: v.slug,
      title: v.title,
      type: v.type,
      issuer: v.issuer ?? null,
      achieved_date: v.date ?? null,
      description: v.description ?? null,
      credential_url: v.credentialUrl ?? null,
      storage_path: v.storagePath ?? null,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      type: r.type,
      issuer: r.issuer,
      date: r.achieved_date,
      description: r.description,
      credentialUrl: r.credential_url,
      storagePath: r.storage_path,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  experience: {
    table: 'experience',
    schema: experienceSchema,
    select: 'id, role, organization, duration, location, highlights, sort_order, published, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      role: v.role,
      organization: v.organization,
      duration: v.duration ?? null,
      location: v.location ?? null,
      highlights: v.highlights || [],
      sort_order: v.sortOrder,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      role: r.role,
      organization: r.organization,
      duration: r.duration,
      location: r.location,
      highlights: r.highlights || [],
      sortOrder: r.sort_order,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  milestones: {
    table: 'milestones',
    schema: milestoneSchema,
    select: 'id, slug, title, milestone_date, category, description, sort_order, published, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      slug: v.slug,
      title: v.title,
      milestone_date: v.date ?? null,
      category: v.category ?? null,
      description: v.description ?? null,
      sort_order: v.sortOrder,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      date: r.milestone_date,
      category: r.category,
      description: r.description,
      sortOrder: r.sort_order,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  learningRecords: {
    table: 'learning_records',
    schema: learningRecordSchema,
    select:
      'id, slug, kind, title, category, provider, topic, area, focus, summary, description, started_at, record_date, credential_url, reference_url, sort_order, published, created_at, updated_at',
    orderBy: [{ column: 'sort_order', ascending: true }],
    toDb: (v) => ({
      slug: v.slug,
      kind: v.kind,
      title: v.title,
      category: v.category ?? null,
      provider: v.provider ?? null,
      topic: v.topic ?? null,
      area: v.area ?? null,
      focus: v.focus ?? null,
      summary: v.summary ?? null,
      description: v.description ?? null,
      started_at: v.startedAt ?? null,
      record_date: v.date ?? null,
      credential_url: v.credentialUrl ?? null,
      reference_url: v.referenceUrl ?? null,
      sort_order: v.sortOrder,
      published: v.published,
    }),
    fromDb: (r) => ({
      id: r.id,
      slug: r.slug,
      kind: r.kind,
      title: r.title,
      category: r.category,
      provider: r.provider,
      topic: r.topic,
      area: r.area,
      focus: r.focus,
      summary: r.summary,
      description: r.description,
      startedAt: r.started_at,
      date: r.record_date,
      credentialUrl: r.credential_url,
      referenceUrl: r.reference_url,
      sortOrder: r.sort_order,
      published: r.published,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
};

function getConfig(resourceKey) {
  const config = RESOURCE_CONFIGS[resourceKey];
  if (!config) {
    throw createHttpError(404, 'Unknown admin resource');
  }
  return config;
}

export async function getOverviewCounts(supabase) {
  const entries = Object.entries(RESOURCE_CONFIGS);
  const results = await Promise.all(
    entries.map(async ([key, cfg]) => {
      const { data, error } = await supabase.from(cfg.table).select('id, published');
      handleDbError(error, `Failed to load ${key} counts`);
      const rows = data || [];
      const published = rows.filter((row) => row.published === true).length;
      return [
        key,
        {
          total: rows.length,
          published,
          draft: rows.length - published,
        },
      ];
    })
  );

  const { data: resumeRows, error: resumeError } = await supabase
    .from('resume')
    .select('id, published');
  handleDbError(resumeError, 'Failed to load resume count');
  const resumePublished = (resumeRows || []).filter((r) => r.published === true).length;

  return {
    ...Object.fromEntries(results),
    resume: {
      total: (resumeRows || []).length,
      published: resumePublished,
      draft: (resumeRows || []).length - resumePublished,
    },
  };
}

export async function listResource(supabase, resourceKey) {
  const cfg = getConfig(resourceKey);
  let query = supabase.from(cfg.table).select(cfg.select);
  for (const ord of cfg.orderBy || []) {
    query = query.order(ord.column, { ascending: ord.ascending });
  }
  const { data, error } = await query;
  handleDbError(error, `Failed to list ${resourceKey}`);
  return (data || []).map(cfg.fromDb);
}

export async function createResource(supabase, resourceKey, payload) {
  const cfg = getConfig(resourceKey);
  const validated = validateWithSchema(cfg.schema, payload);
  const { data, error } = await supabase
    .from(cfg.table)
    .insert(cfg.toDb(validated))
    .select(cfg.select)
    .single();
  handleDbError(error, `Failed to create ${resourceKey} record`);
  return cfg.fromDb(data);
}

export async function updateResource(supabase, resourceKey, rawId, payload) {
  const id = validateWithSchema(uuidSchema, rawId);
  const cfg = getConfig(resourceKey);
  const validated = validateWithSchema(cfg.schema, payload);

  const { data, error } = await supabase
    .from(cfg.table)
    .update(cfg.toDb(validated))
    .eq('id', id)
    .select(cfg.select)
    .maybeSingle();

  handleDbError(error, `Failed to update ${resourceKey} record`);
  if (!data) {
    throw createHttpError(404, 'Record not found');
  }
  return cfg.fromDb(data);
}

export async function setResourcePublished(supabase, resourceKey, rawId, payload) {
  const id = validateWithSchema(uuidSchema, rawId);
  const { published } = validateWithSchema(publishToggleSchema, payload);
  const cfg = getConfig(resourceKey);

  const { data, error } = await supabase
    .from(cfg.table)
    .update({ published })
    .eq('id', id)
    .select(cfg.select)
    .maybeSingle();

  handleDbError(error, `Failed to update publish status for ${resourceKey}`);
  if (!data) {
    throw createHttpError(404, 'Record not found');
  }
  return cfg.fromDb(data);
}

export async function deleteResource(supabase, resourceKey, rawId) {
  const id = validateWithSchema(uuidSchema, rawId);
  const cfg = getConfig(resourceKey);

  if (resourceKey === 'projects') {
    const { error: imgErr } = await supabase
      .from('project_images')
      .delete()
      .eq('project_id', id);
    handleDbError(imgErr, 'Failed to clean up project images');
  }

  const { data, error } = await supabase
    .from(cfg.table)
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  handleDbError(error, `Failed to delete ${resourceKey} record`);
  if (!data) {
    throw createHttpError(404, 'Record not found');
  }
  return { id: data.id, deleted: true };
}

export async function getAdminProfile(supabase) {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, slug, name, first_name, last_name, title, eyebrow, short_intro, about_summary, technical_interests, career_goals, email, github_url, linkedin_url, updated_at'
    )
    .eq('slug', 'main')
    .maybeSingle();

  handleDbError(error, 'Failed to load profile');
  if (!data) return null;

  return {
    id: data.id,
    slug: data.slug,
    name: data.name,
    firstName: data.first_name,
    lastName: data.last_name,
    title: data.title,
    eyebrow: data.eyebrow,
    shortIntro: data.short_intro,
    aboutSummary: data.about_summary,
    technicalInterests: data.technical_interests || [],
    careerGoals: data.career_goals || [],
    email: data.email,
    githubUrl: data.github_url,
    linkedinUrl: data.linkedin_url,
    updatedAt: data.updated_at,
  };
}

export async function updateAdminProfile(supabase, payload) {
  const v = validateWithSchema(profileUpdateSchema, payload);
  const { data, error } = await supabase
    .from('profiles')
    .update({
      name: v.name,
      first_name: v.firstName,
      last_name: v.lastName,
      title: v.title,
      eyebrow: v.eyebrow ?? null,
      short_intro: v.shortIntro,
      about_summary: v.aboutSummary,
      technical_interests: v.technicalInterests,
      career_goals: v.careerGoals,
      email: v.email,
      github_url: v.githubUrl,
      linkedin_url: v.linkedinUrl,
    })
    .eq('slug', 'main')
    .select(
      'id, slug, name, first_name, last_name, title, eyebrow, short_intro, about_summary, technical_interests, career_goals, email, github_url, linkedin_url, updated_at'
    )
    .maybeSingle();

  handleDbError(error, 'Failed to update profile');
  if (!data) {
    throw createHttpError(404, 'Profile not found');
  }

  return {
    id: data.id,
    slug: data.slug,
    name: data.name,
    firstName: data.first_name,
    lastName: data.last_name,
    title: data.title,
    eyebrow: data.eyebrow,
    shortIntro: data.short_intro,
    aboutSummary: data.about_summary,
    technicalInterests: data.technical_interests || [],
    careerGoals: data.career_goals || [],
    email: data.email,
    githubUrl: data.github_url,
    linkedinUrl: data.linkedin_url,
    updatedAt: data.updated_at,
  };
}

export async function getAdminResume(supabase) {
  const { data, error } = await supabase
    .from('resume')
    .select('id, slug, headline, summary_override, file_name, last_updated_label, published, updated_at')
    .eq('slug', 'main')
    .maybeSingle();
  handleDbError(error, 'Failed to load resume settings');
  if (!data) return null;

  return {
    id: data.id,
    slug: data.slug,
    headline: data.headline,
    summaryOverride: data.summary_override,
    fileName: data.file_name,
    lastUpdatedLabel: data.last_updated_label,
    published: data.published,
    updatedAt: data.updated_at,
  };
}

export async function updateAdminResume(supabase, payload) {
  const v = validateWithSchema(resumeUpdateSchema, payload);
  const { data, error } = await supabase
    .from('resume')
    .update({
      headline: v.headline ?? null,
      summary_override: v.summaryOverride ?? null,
      file_name: v.fileName,
      last_updated_label: v.lastUpdatedLabel ?? null,
      published: v.published,
    })
    .eq('slug', 'main')
    .select('id, slug, headline, summary_override, file_name, last_updated_label, published, updated_at')
    .maybeSingle();

  handleDbError(error, 'Failed to update resume settings');
  if (!data) {
    throw createHttpError(404, 'Resume metadata not found');
  }

  return {
    id: data.id,
    slug: data.slug,
    headline: data.headline,
    summaryOverride: data.summary_override,
    fileName: data.file_name,
    lastUpdatedLabel: data.last_updated_label,
    published: data.published,
    updatedAt: data.updated_at,
  };
}

export async function listAdminSiteSettings(supabase) {
  const { data, error } = await supabase
    .from('site_settings')
    .select('id, key, value, description, updated_at')
    .order('key', { ascending: true });
  handleDbError(error, 'Failed to load site settings');
  return (data || []).map((row) => ({
    id: row.id,
    key: row.key,
    value: row.value,
    description: row.description,
    updatedAt: row.updated_at,
  }));
}

export async function updateAdminSiteSetting(supabase, rawKey, payload) {
  const key = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!/^[a-z0-9_]{1,60}$/.test(key)) {
    throw createHttpError(400, 'Invalid site setting key');
  }
  const v = validateWithSchema(siteSettingUpdateSchema, payload);

  const { data, error } = await supabase
    .from('site_settings')
    .update({
      value: v.value,
      ...(v.description !== undefined ? { description: v.description } : {}),
    })
    .eq('key', key)
    .select('id, key, value, description, updated_at')
    .maybeSingle();

  handleDbError(error, 'Failed to update site setting');
  if (!data) {
    throw createHttpError(404, 'Site setting not found');
  }

  return {
    id: data.id,
    key: data.key,
    value: data.value,
    description: data.description,
    updatedAt: data.updated_at,
  };
}

export async function listProjectImages(supabase, rawProjectId) {
  const projectId = validateWithSchema(uuidSchema, rawProjectId);
  const { data, error } = await supabase
    .from('project_images')
    .select('id, project_id, storage_path, image_url, alt_text, sort_order, published, updated_at')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true });
  handleDbError(error, 'Failed to load project images');
  return (data || []).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    storagePath: row.storage_path,
    imageUrl: row.image_url,
    altText: row.alt_text,
    sortOrder: row.sort_order,
    published: row.published,
    updatedAt: row.updated_at,
  }));
}

export async function createProjectImage(supabase, rawProjectId, payload) {
  const projectId = validateWithSchema(uuidSchema, rawProjectId);
  const v = validateWithSchema(projectImageSchema, payload);

  const { data: projectRow, error: projError } = await supabase
    .from('projects')
    .select('id')
    .eq('id', projectId)
    .maybeSingle();
  handleDbError(projError, 'Failed to verify parent project');
  if (!projectRow) {
    throw createHttpError(404, 'Project not found');
  }

  const { data, error } = await supabase
    .from('project_images')
    .insert({
      project_id: projectId,
      storage_path: v.storagePath,
      image_url: v.imageUrl,
      alt_text: v.altText,
      sort_order: v.sortOrder,
      published: v.published,
    })
    .select('id, project_id, storage_path, image_url, alt_text, sort_order, published, updated_at')
    .single();

  handleDbError(error, 'Failed to save project image');
  return {
    id: data.id,
    projectId: data.project_id,
    storagePath: data.storage_path,
    imageUrl: data.image_url,
    altText: data.alt_text,
    sortOrder: data.sort_order,
    published: data.published,
    updatedAt: data.updated_at,
  };
}

export async function deleteProjectImage(supabase, rawProjectId, rawImageId) {
  const projectId = validateWithSchema(uuidSchema, rawProjectId);
  const imageId = validateWithSchema(uuidSchema, rawImageId);

  const { data, error } = await supabase
    .from('project_images')
    .delete()
    .eq('id', imageId)
    .eq('project_id', projectId)
    .select('id, storage_path')
    .maybeSingle();

  handleDbError(error, 'Failed to delete project image');
  if (!data) {
    throw createHttpError(404, 'Project image not found');
  }
  return { id: data.id, storagePath: data.storage_path, deleted: true };
}
