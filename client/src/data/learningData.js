/**
 * Live portfolio data now comes from the database through the Express API.
 * This file is kept as the seed source and schema reference.
 *
 * How to add real entries later:
 * - currentlyLearning: [{ id, title, category, focus, startedAt, published }]
 * - milestones: [{ id, title, date, category, description, published }]
 * - completedCourses: [{ id, title, provider, date, description, credentialUrl, published }]
 * - learningRecords: [{ id, title, topic, date, summary, referenceUrl, published }]
 * - technicalGoals: [{ id, title, area, description, published }]
 * - lastUpdated: string (verified date when any list above is updated) or null
 *
 * Leave all arrays empty and `lastUpdated` as `null` until verified entries exist.
 */
export const currentlyLearning = Object.freeze([]);
export const milestones = Object.freeze([]);
export const completedCourses = Object.freeze([]);
export const learningRecords = Object.freeze([]);
export const technicalGoals = Object.freeze([]);
export const lastUpdated = null;

function filterPublished(items) {
  return Array.isArray(items)
    ? items.filter((item) => item && item.published === true)
    : [];
}

/**
 * Returns published "Currently Learning" entries.
 */
export function getPublishedCurrentlyLearning(items = currentlyLearning) {
  return filterPublished(items);
}

/**
 * Returns published learning milestones.
 */
export function getPublishedMilestones(items = milestones) {
  return filterPublished(items);
}

/**
 * Returns published completed courses.
 */
export function getPublishedCompletedCourses(items = completedCourses) {
  return filterPublished(items);
}

/**
 * Returns published learning records.
 */
export function getPublishedLearningRecords(items = learningRecords) {
  return filterPublished(items);
}

/**
 * Returns published technical goals.
 */
export function getPublishedTechnicalGoals(items = technicalGoals) {
  return filterPublished(items);
}

/**
 * Returns true if any Learning Journey category contains at least one published entry.
 */
export function hasAnyLearningEntries(lists = {}) {
  const current = filterPublished(lists.currentlyLearning ?? currentlyLearning);
  const milestoneList = filterPublished(lists.milestones ?? milestones);
  const courses = filterPublished(lists.completedCourses ?? completedCourses);
  const records = filterPublished(lists.learningRecords ?? learningRecords);
  const goals = filterPublished(lists.technicalGoals ?? technicalGoals);

  return (
    current.length > 0 ||
    milestoneList.length > 0 ||
    courses.length > 0 ||
    records.length > 0 ||
    goals.length > 0
  );
}
