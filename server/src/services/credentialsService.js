import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';

function sortNewestFirst(items) {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const timeA = a.item.date ? Date.parse(a.item.date) : NaN;
      const timeB = b.item.date ? Date.parse(b.item.date) : NaN;
      const validA = !Number.isNaN(timeA);
      const validB = !Number.isNaN(timeB);

      if (validA && validB && timeA !== timeB) {
        return timeB - timeA;
      }
      if (validA !== validB) {
        return validA ? -1 : 1;
      }
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

/**
 * Fetches published certifications and courses, newest first when dates exist.
 */
export async function getCertifications() {
  const { data, error } = await supabase
    .from('certifications')
    .select('id, slug, title, type, issuer, issued_date, description, credential_url')
    .eq('published', true);

  if (error) {
    throw createHttpError(502, 'Failed to fetch certifications');
  }

  const mapped = (data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: row.type,
    issuer: row.issuer,
    date: row.issued_date,
    description: row.description,
    credentialUrl: row.credential_url,
  }));

  return sortNewestFirst(mapped);
}

/**
 * Fetches published achievements, competitions, and hackathons, newest first when dates exist.
 */
export async function getAchievements() {
  const { data, error } = await supabase
    .from('achievements')
    .select('id, slug, title, type, issuer, achieved_date, description, credential_url')
    .eq('published', true);

  if (error) {
    throw createHttpError(502, 'Failed to fetch achievements');
  }

  const mapped = (data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: row.type,
    issuer: row.issuer,
    date: row.achieved_date,
    description: row.description,
    credentialUrl: row.credential_url,
  }));

  return sortNewestFirst(mapped);
}

/**
 * Fetches published experience entries ordered by `sort_order`.
 */
export async function getExperience() {
  const { data, error } = await supabase
    .from('experience')
    .select('id, role, organization, duration, location, highlights, sort_order')
    .eq('published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw createHttpError(502, 'Failed to fetch experience');
  }

  return (data || []).map((row) => ({
    id: row.id,
    role: row.role,
    organization: row.organization,
    duration: row.duration,
    location: row.location,
    highlights: row.highlights || [],
  }));
}
