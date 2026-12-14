/**
 * Single editable source of truth for portfolio projects (later replaced by database data in Phase 8).
 *
 * How to add a real project later:
 * 1. Keep `id`, `slug` (URL-safe, e.g. "smart-rag-assistant"), and `order` unique.
 * 2. Fill in `title`, `shortDescription`, `technologies` (array of strings), and `status`.
 * 3. Add `previewImage` (local asset path or image URL), `githubUrl`, and `liveUrl` when available,
 *    or leave them `null` if not ready yet.
 * 4. Populate `caseStudy` fields (`overview`, `problem`, `approach`, `features`, `technologies`,
 *    `challenges`, `outcome`, `links`) only with verified project details.
 * 5. Set `published: true` to show the project, or `false` to hide it.
 */
export const projectsData = Object.freeze([
  {
    id: 'project-01',
    slug: 'project-01',
    order: 1,
    title: 'PROJECT 01',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
  {
    id: 'project-02',
    slug: 'project-02',
    order: 2,
    title: 'PROJECT 02',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
  {
    id: 'project-03',
    slug: 'project-03',
    order: 3,
    title: 'PROJECT 03',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
  {
    id: 'project-04',
    slug: 'project-04',
    order: 4,
    title: 'PROJECT 04',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
  {
    id: 'project-05',
    slug: 'project-05',
    order: 5,
    title: 'PROJECT 05',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
  {
    id: 'project-06',
    slug: 'project-06',
    order: 6,
    title: 'PROJECT 06',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: null,
    liveUrl: null,
    status: 'Coming soon',
    published: true,
    caseStudy: null,
  },
]);

/**
 * Returns published projects sorted by their numeric `order`.
 */
export function getPublishedProjects(items = projectsData) {
  return items
    .filter((project) => project && project.published === true)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
