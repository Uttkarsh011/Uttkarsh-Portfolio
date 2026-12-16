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

async function resolveCertificateUrl(client, storagePath, fallbackUrl) {
  if (typeof storagePath === 'string' && storagePath.trim()) {
    try {
      const { data, error } = await client.storage
        .from('certificates')
        .createSignedUrl(storagePath.trim(), 3600);
      if (!error && data?.signedUrl) {
        return data.signedUrl;
      }
    } catch {
      // Fall back to explicit external credentialUrl if provided
    }
  }
  return fallbackUrl || null;
}

/**
 * Fetches published certifications and courses, newest first when dates exist.
 */
export async function getCertifications(client = supabase) {
  const { data, error } = await client
    .from('certifications')
    .select('id, slug, title, type, issuer, issued_date, description, credential_url, storage_path, updated_at')
    .eq('published', true);

  if (error) {
    throw createHttpError(502, 'Failed to fetch certifications');
  }

  const mapped = await Promise.all(
    (data || []).map(async (row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      type: row.type,
      issuer: row.issuer,
      date: row.issued_date,
      description: row.description,
      credentialUrl: await resolveCertificateUrl(client, row.storage_path, row.credential_url),
      updatedAt: row.updated_at,
    }))
  );

  return sortNewestFirst(mapped);
}

/**
 * Fetches published achievements, competitions, and hackathons, newest first when dates exist.
 */
export async function getAchievements(client = supabase) {
  const { data, error } = await client
    .from('achievements')
    .select('id, slug, title, type, issuer, achieved_date, description, credential_url, storage_path, updated_at')
    .eq('published', true);

  if (error) {
    throw createHttpError(502, 'Failed to fetch achievements');
  }

  const mapped = await Promise.all(
    (data || []).map(async (row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      type: row.type,
      issuer: row.issuer,
      date: row.achieved_date,
      description: row.description,
      credentialUrl: await resolveCertificateUrl(client, row.storage_path, row.credential_url),
      updatedAt: row.updated_at,
    }))
  );

  return sortNewestFirst(mapped);
}

/**
 * Fetches published experience entries ordered by `sort_order`.
 */
export async function getExperience(client = supabase) {
  const { data, error } = await client
    .from('experience')
    .select('id, role, organization, duration, location, highlights, sort_order, updated_at')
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
    updatedAt: row.updated_at,
  }));
}
