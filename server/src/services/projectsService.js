import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';

const PROJECT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 80;

function mapProjectRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    order: row.sort_order,
    title: row.title,
    shortDescription: row.short_description,
    previewImage: row.preview_image_url,
    technologies: row.technologies || [],
    githubUrl: row.github_url,
    liveUrl: row.live_url,
    status: row.status,
    published: true,
    caseStudy: row.case_study,
    updatedAt: row.updated_at || null,
  };
}

/**
 * Fetches published projects ordered by `sort_order`.
 */
export async function getPublishedProjects(client = supabase) {
  const { data, error } = await client
    .from('projects')
    .select(
      'id, slug, sort_order, title, short_description, preview_image_url, technologies, github_url, live_url, status, case_study, updated_at'
    )
    .eq('published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw createHttpError(502, 'Failed to fetch projects');
  }

  return (data || []).map(mapProjectRow);
}

/**
 * Validates a slug and fetches a single published project with its published gallery images.
 */
export async function getPublishedProjectBySlug(rawSlug, client = supabase) {
  if (
    typeof rawSlug !== 'string' ||
    rawSlug.length > MAX_SLUG_LENGTH ||
    !PROJECT_SLUG_PATTERN.test(rawSlug)
  ) {
    throw createHttpError(400, 'Invalid project slug');
  }

  const { data: projectRow, error: projectError } = await client
    .from('projects')
    .select(
      'id, slug, sort_order, title, short_description, preview_image_url, technologies, github_url, live_url, status, case_study, updated_at'
    )
    .eq('slug', rawSlug)
    .eq('published', true)
    .maybeSingle();

  if (projectError) {
    throw createHttpError(502, 'Failed to fetch project');
  }

  if (!projectRow) {
    throw createHttpError(404, 'Project not found');
  }

  const { data: imageRows, error: imagesError } = await client
    .from('project_images')
    .select('id, image_url, alt_text, sort_order')
    .eq('project_id', projectRow.id)
    .eq('published', true)
    .order('sort_order', { ascending: true });

  if (imagesError) {
    throw createHttpError(502, 'Failed to fetch project images');
  }

  return {
    ...mapProjectRow(projectRow),
    images: (imageRows || []).map((img) => ({
      id: img.id,
      imageUrl: img.image_url,
      altText: img.alt_text,
      order: img.sort_order,
    })),
  };
}
