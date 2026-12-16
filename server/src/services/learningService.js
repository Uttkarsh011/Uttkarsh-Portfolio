import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';

/**
 * Fetches published Learning Journey sections grouped by category,
 * keeping `lastUpdated` as `null` when no entries exist.
 */
export async function getLearningJourney() {
  const [milestonesRes, recordsRes, settingRes] = await Promise.all([
    supabase
      .from('milestones')
      .select('id, slug, title, milestone_date, category, description, sort_order')
      .eq('published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('learning_records')
      .select(
        'id, slug, kind, title, category, provider, topic, area, focus, summary, description, started_at, record_date, credential_url, reference_url, sort_order'
      )
      .eq('published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'learning_last_updated')
      .maybeSingle(),
  ]);

  if (milestonesRes.error || recordsRes.error || settingRes.error) {
    throw createHttpError(502, 'Failed to fetch learning journey');
  }

  const milestones = (milestonesRes.data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    date: row.milestone_date,
    category: row.category,
    description: row.description,
  }));

  const currentlyLearning = [];
  const completedCourses = [];
  const records = [];
  const goals = [];

  for (const row of recordsRes.data || []) {
    if (row.kind === 'currently_learning') {
      currentlyLearning.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        category: row.category,
        focus: row.focus,
        startedAt: row.started_at,
      });
    } else if (row.kind === 'completed_course') {
      completedCourses.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        provider: row.provider,
        date: row.record_date,
        description: row.description,
        credentialUrl: row.credential_url,
      });
    } else if (row.kind === 'record') {
      records.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        topic: row.topic,
        date: row.record_date,
        summary: row.summary,
        referenceUrl: row.reference_url,
      });
    } else if (row.kind === 'goal') {
      goals.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        area: row.area,
        description: row.description,
      });
    }
  }

  const hasEntries =
    currentlyLearning.length > 0 ||
    milestones.length > 0 ||
    completedCourses.length > 0 ||
    records.length > 0 ||
    goals.length > 0;

  const rawLastUpdated = settingRes.data?.value?.lastUpdated ?? null;

  return {
    currentlyLearning,
    milestones,
    completedCourses,
    records,
    goals,
    lastUpdated: hasEntries ? rawLastUpdated : null,
  };
}
