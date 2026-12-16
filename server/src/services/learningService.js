import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';

function getLatestTimestamp(timestamps) {
  let latestMs = NaN;
  let latestIso = null;

  for (const ts of timestamps) {
    if (typeof ts !== 'string' || !ts) continue;
    const ms = Date.parse(ts);
    if (!Number.isNaN(ms) && (Number.isNaN(latestMs) || ms > latestMs)) {
      latestMs = ms;
      latestIso = ts;
    }
  }

  return latestIso;
}

/**
 * Fetches published Learning Journey sections grouped by category,
 * deriving `lastUpdated` automatically from row `updated_at` timestamps
 * and keeping it `null` when no entries exist.
 */
export async function getLearningJourney(client = supabase) {
  const [milestonesRes, recordsRes, settingRes] = await Promise.all([
    client
      .from('milestones')
      .select('id, slug, title, milestone_date, category, description, sort_order, updated_at')
      .eq('published', true)
      .order('sort_order', { ascending: true }),
    client
      .from('learning_records')
      .select(
        'id, slug, kind, title, category, provider, topic, area, focus, summary, description, started_at, record_date, credential_url, reference_url, sort_order, updated_at'
      )
      .eq('published', true)
      .order('sort_order', { ascending: true }),
    client
      .from('site_settings')
      .select('value')
      .eq('key', 'learning_last_updated')
      .maybeSingle(),
  ]);

  if (milestonesRes.error || recordsRes.error || settingRes.error) {
    throw createHttpError(502, 'Failed to fetch learning journey');
  }

  const timestamps = [];
  const milestones = (milestonesRes.data || []).map((row) => {
    if (row.updated_at) timestamps.push(row.updated_at);
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      date: row.milestone_date,
      category: row.category,
      description: row.description,
    };
  });

  const currentlyLearning = [];
  const completedCourses = [];
  const records = [];
  const goals = [];

  for (const row of recordsRes.data || []) {
    if (row.updated_at) timestamps.push(row.updated_at);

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

  const latestFromRows = getLatestTimestamp(timestamps);
  const rawSettingDate = settingRes.data?.value?.lastUpdated ?? null;

  return {
    currentlyLearning,
    milestones,
    completedCourses,
    records,
    goals,
    lastUpdated: hasEntries ? latestFromRows || rawSettingDate : null,
  };
}
