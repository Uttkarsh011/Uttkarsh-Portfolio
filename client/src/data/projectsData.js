/**
 * Live portfolio data now comes from the database through the Express API.
 * This file is kept as the seed source and schema reference (Phase 8).
 *
 * How to add or update a real project in seed/reference format:
 * 1. Keep `id`, `slug` (URL-safe, e.g. "agentic-rag"), and `order` unique.
 * 2. Fill in `title`, `status` (e.g. "On GitHub"), and `githubUrl` / `liveUrl` when available,
 *    or leave empty fields as `null` / `[]` until verified details are ready.
 * 3. Add verified `shortDescription`, `technologies` (array of strings), and `previewImage`
 *    (local asset path or image URL) when ready.
 * 4. Populate `caseStudy` fields (`overview`, `problem`, `approach`, `features`, `technologies`,
 *    `challenges`, `outcome`, `links`) only with verified project details.
 * 5. Set `published: true` to show the project, or `false` to keep a placeholder hidden.
 */
export const projectsData = Object.freeze([
  {
    id: 'agentic-rag',
    slug: 'agentic-rag',
    order: 1,
    title: 'Agentic RAG',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: 'https://github.com/Uttkarsh011/agentic-rag',
    liveUrl: null,
    status: 'On GitHub',
    published: true,
    caseStudy: null,
  },
  {
    id: 'plant-disease-detection',
    slug: 'plant-disease-detection',
    order: 2,
    title: 'Plant Disease Detection',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: 'https://github.com/Uttkarsh011/plant-disease-detection',
    liveUrl: null,
    status: 'On GitHub',
    published: true,
    caseStudy: null,
  },
  {
    id: 'brain-tumor-detection',
    slug: 'brain-tumor-detection',
    order: 3,
    title: 'Brain Tumor Detection',
    shortDescription: null,
    previewImage: null,
    technologies: [],
    githubUrl: 'https://github.com/Uttkarsh011/brain-tumor-detection',
    liveUrl: null,
    status: 'On GitHub',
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
    published: false,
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
    published: false,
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
    published: false,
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
