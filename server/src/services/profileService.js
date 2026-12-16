import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';

function assertSupabaseOk(error, contextMessage) {
  if (error) {
    throw createHttpError(502, contextMessage);
  }
}

/**
 * Fetches the public portfolio profile row (`slug = 'main'`).
 */
export async function getProfile() {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, slug, name, first_name, last_name, title, eyebrow, short_intro, about_summary, technical_interests, career_goals, email, github_url, linkedin_url'
    )
    .eq('slug', 'main')
    .maybeSingle();

  assertSupabaseOk(error, 'Failed to fetch profile');

  if (!data) {
    return null;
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
    social: {
      email: data.email,
      github: data.github_url,
      linkedin: data.linkedin_url,
    },
  };
}

/**
 * Fetches published education entries ordered by `sort_order`.
 */
export async function getEducation() {
  const { data, error } = await supabase
    .from('education')
    .select('id, slug, degree, field, institution, current_year_label, status, sort_order')
    .eq('published', true)
    .order('sort_order', { ascending: true });

  assertSupabaseOk(error, 'Failed to fetch education');

  return (data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    degree: row.degree,
    field: row.field,
    institution: row.institution,
    currentYearLabel: row.current_year_label,
    status: row.status,
  }));
}

/**
 * Fetches published skills grouped by category with skill NAMES ONLY.
 * Explicitly excludes any `level` column.
 */
export async function getSkills() {
  const { data, error } = await supabase
    .from('skills')
    .select('id, name, category, sort_order')
    .eq('published', true)
    .order('sort_order', { ascending: true });

  assertSupabaseOk(error, 'Failed to fetch skills');

  const categoryMap = new Map();
  for (const row of data || []) {
    if (!categoryMap.has(row.category)) {
      categoryMap.set(row.category, []);
    }
    categoryMap.get(row.category).push(row.name);
  }

  return Array.from(categoryMap.entries()).map(([category, skills]) => ({
    category,
    skills,
  }));
}

/**
 * Fetches public site settings.
 */
export async function getSiteSettings() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('id, key, value, description')
    .order('key', { ascending: true });

  assertSupabaseOk(error, 'Failed to fetch site settings');

  return (data || []).map((row) => ({
    id: row.id,
    key: row.key,
    value: row.value,
    description: row.description,
  }));
}
