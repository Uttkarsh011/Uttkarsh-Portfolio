/**
 * Live portfolio data now comes from the database through the Express API.
 * This file is kept as the seed source and schema reference.
 *
 * How to add real entries later:
 * Push verified objects into `certifications` or `achievements` using this shape:
 * {
 *   id: 'unique-id',
 *   title: 'Entry Title',
 *   type: 'certification' | 'course' | 'competition' | 'hackathon' | 'achievement',
 *   issuer: 'Issuing Organization',
 *   date: 'YYYY-MM-DD', // or verified display date
 *   description: 'Verified short description',
 *   credentialUrl: 'https://...', // optional, or null
 *   published: true,
 * }
 * Leave arrays empty until verified entries are available.
 */
export const certifications = Object.freeze([]);

export const achievements = Object.freeze([]);

function sortPublishedNewestFirst(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && item.published === true)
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
 * Returns published certifications and courses, newest first when dates exist.
 */
export function getPublishedCertifications(items = certifications) {
  return sortPublishedNewestFirst(items);
}

/**
 * Returns published achievements, competitions, and hackathons, newest first when dates exist.
 */
export function getPublishedAchievements(items = achievements) {
  return sortPublishedNewestFirst(items);
}
