import { profileData } from './profileData';

/**
 * Single editable source of truth for education entries (later replaced by database data in Phase 8).
 *
 * How to add or update an education entry later:
 * 1. Keep `id` unique.
 * 2. Populate `degree`, `field`, `institution`, `currentYearLabel`, and optional `status`.
 * 3. Only add verified details — never invent graduation dates, GPAs, or boards.
 */
const degreeParts = profileData.education.degree.split(' in ');

export const educationData = Object.freeze([
  Object.freeze({
    id: 'btech-aiml-mits-gwalior',
    degree: degreeParts[0] || profileData.education.degree,
    field: degreeParts[1] || '',
    institution: profileData.education.college,
    currentYearLabel: profileData.education.academicYear,
    status: 'Current',
  }),
]);

/**
 * Returns all education entries.
 */
export function getEducationEntries(items = educationData) {
  return Array.isArray(items) ? items : [];
}
