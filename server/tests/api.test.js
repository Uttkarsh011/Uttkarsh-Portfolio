import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';
import { rateLimit } from 'express-rate-limit';
import request from 'supertest';

// Provide safe dummy env defaults before importing config/supabase so tests never need real keys.
process.env.SUPABASE_URL = 'https://test-portfolio-mock.supabase.co';
process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test_dummy_key_only';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.GITHUB_USERNAME = 'Uttkarsh011';

const { createApp } = await import('../src/app.js');
const { supabase } = await import('../src/config/supabase.js');
const { getGithubProgress, resetGithubCache } = await import('../src/services/githubService.js');

const MOCK_PROFILE_ROW = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: 'main',
  name: 'Uttkarsh Bhandari',
  first_name: 'Uttkarsh',
  last_name: 'Bhandari',
  title: 'Software Engineer | AI/ML',
  eyebrow: 'AI/ML • Software Engineering',
  short_intro: 'AIML undergraduate passionate about building intelligent applications.',
  about_summary: 'AIML undergraduate focused on building intelligent software.',
  technical_interests: ['Python', 'Machine Learning', 'LLMs'],
  career_goals: ['AI/ML Engineer internships'],
  email: 'uttkarshbhandari786@gmail.com',
  github_url: 'https://github.com/Uttkarsh011',
  linkedin_url: 'https://www.linkedin.com/in/uttkarsh-bhandari-33623529a',
};

const MOCK_EDUCATION_ROWS = [
  {
    id: '22222222-2222-4222-8222-222222222222',
    slug: 'mits-btech-aiml',
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    field: 'Artificial Intelligence and Machine Learning',
    institution: 'MITS Gwalior',
    current_year_label: '3rd year (2026-27)',
    status: 'In Progress',
  },
];

const MOCK_SKILL_ROWS = [
  { name: 'Python', category: 'Programming' },
  { name: 'C++', category: 'Programming' },
  { name: 'HTML', category: 'Frontend' },
  { name: 'CSS', category: 'Frontend' },
  { name: 'JavaScript', category: 'Frontend' },
  { name: 'React.js', category: 'Frontend' },
  { name: 'NumPy', category: 'Data Science' },
  { name: 'Pandas', category: 'Data Science' },
  { name: 'Matplotlib', category: 'Data Science' },
  { name: 'Scikit-learn', category: 'Data Science' },
  { name: 'Machine Learning', category: 'AI/ML' },
  { name: 'Deep Learning', category: 'AI/ML' },
  { name: 'NLP', category: 'AI/ML' },
  { name: 'LLM', category: 'AI/ML' },
  { name: 'RAG', category: 'AI/ML' },
  { name: 'TensorFlow', category: 'AI/ML' },
  { name: 'PyTorch', category: 'AI/ML' },
  { name: 'SQL', category: 'Database and Tools' },
  { name: 'Git', category: 'Database and Tools' },
  { name: 'GitHub', category: 'Database and Tools' },
  { name: 'Microsoft Azure', category: 'Database and Tools' },
  { name: 'Docker', category: 'Database and Tools' },
];

const MOCK_PROJECT_ROWS = [
  {
    id: '33333333-3333-4333-8333-333333333331',
    slug: 'agentic-rag',
    sort_order: 1,
    title: 'Agentic RAG',
    short_description: null,
    preview_image_url: null,
    technologies: [],
    github_url: 'https://github.com/Uttkarsh011/agentic-rag',
    live_url: null,
    status: 'On GitHub',
    published: true,
    case_study: null,
    updated_at: '2026-12-01T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333332',
    slug: 'plant-disease-detection',
    sort_order: 2,
    title: 'Plant Disease Detection',
    short_description: null,
    preview_image_url: null,
    technologies: [],
    github_url: 'https://github.com/Uttkarsh011/plant-disease-detection',
    live_url: null,
    status: 'On GitHub',
    published: true,
    case_study: null,
    updated_at: '2026-12-01T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    slug: 'brain-tumor-detection',
    sort_order: 3,
    title: 'Brain Tumor Detection',
    short_description: null,
    preview_image_url: null,
    technologies: [],
    github_url: 'https://github.com/Uttkarsh011/brain-tumor-detection',
    live_url: null,
    status: 'On GitHub',
    published: true,
    case_study: null,
    updated_at: '2026-12-01T00:00:00Z',
  },
];

function createQueryChain(resolvedValue) {
  const chain = {
    select: () => chain,
    eq: (col, val) => {
      chain._eq = chain._eq || {};
      chain._eq[col] = val;
      return chain;
    },
    in: () => chain,
    order: () => chain,
    maybeSingle: async () => {
      if (typeof resolvedValue === 'function') {
        return resolvedValue(chain._eq || {}, true);
      }
      return resolvedValue;
    },
    single: async () => resolvedValue,
    then: (onFulfilled, onRejected) => {
      const result = typeof resolvedValue === 'function' ? resolvedValue(chain._eq || {}, false) : resolvedValue;
      return Promise.resolve(result).then(onFulfilled, onRejected);
    },
  };
  return chain;
}

function mockPublicSupabaseTables() {
  return mock.method(supabase, 'from', (table) => {
    switch (table) {
      case 'profiles':
        return createQueryChain({ data: MOCK_PROFILE_ROW, error: null });
      case 'education':
        return createQueryChain({ data: MOCK_EDUCATION_ROWS, error: null });
      case 'skills':
        return createQueryChain({ data: MOCK_SKILL_ROWS, error: null });
      case 'projects':
        return createQueryChain((eq, single) => {
          if (single && eq.slug) {
            const match = MOCK_PROJECT_ROWS.find((p) => p.slug === eq.slug) || null;
            return { data: match, error: null };
          }
          return { data: MOCK_PROJECT_ROWS, error: null };
        });
      case 'project_images':
        return createQueryChain({ data: [], error: null });
      case 'certifications':
      case 'achievements':
      case 'experience':
      case 'milestones':
      case 'learning_records':
      case 'site_settings':
        return createQueryChain({ data: [], error: null });
      case 'resume':
        return createQueryChain({
          data: {
            id: '44444444-4444-4444-8444-444444444444',
            slug: 'main',
            headline: null,
            summary_override: null,
            file_name: 'Uttkarsh_Bhandari_Resume.pdf',
            last_updated_label: null,
            published: true,
          },
          error: null,
        });
      default:
        return createQueryChain({ data: [], error: null });
    }
  });
}

afterEach(() => {
  mock.restoreAll();
  resetGithubCache();
});

describe('Portfolio API Server', () => {
  it('GET /api/health returns exact health JSON and no-store header', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { success: true, message: 'Server is running' });
    assert.equal(res.headers['cache-control'], 'no-store');
  });

  it('GET /api/skills returns all 5 categories (22 names) with NO level property', async () => {
    mockPublicSupabaseTables();
    const app = createApp();
    const res = await request(app).get('/api/skills');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 5);
    const totalSkills = res.body.data.reduce((sum, g) => sum + g.skills.length, 0);
    assert.equal(totalSkills, 22);
    assert.equal(JSON.stringify(res.body).includes('"level"'), false);
  });

  it('serves all public GET endpoints from mocked Supabase without exposing secrets', async () => {
    mockPublicSupabaseTables();
    const app = createApp();

    const [profile, edu, projects, certs, ach, exp, learning, resume, settings] =
      await Promise.all([
        request(app).get('/api/profile'),
        request(app).get('/api/education'),
        request(app).get('/api/projects'),
        request(app).get('/api/certifications'),
        request(app).get('/api/achievements'),
        request(app).get('/api/experience'),
        request(app).get('/api/learning'),
        request(app).get('/api/resume'),
        request(app).get('/api/site-settings'),
      ]);

    assert.equal(profile.status, 200);
    assert.equal(profile.body.data.name, 'Uttkarsh Bhandari');
    assert.equal(edu.body.data.length, 1);
    assert.equal(projects.body.data.length, 3);
    assert.deepEqual(certs.body.data, []);
    assert.deepEqual(ach.body.data, []);
    assert.deepEqual(exp.body.data, []);
    assert.equal(learning.body.data.lastUpdated, null);
    assert.equal(resume.body.data.meta.fileName, 'Uttkarsh_Bhandari_Resume.pdf');
    assert.deepEqual(settings.body.data, []);
  });

  it('handles valid project slug, 404 unknown slug, and 400 malformed slug', async () => {
    mockPublicSupabaseTables();
    const app = createApp();

    const okRes = await request(app).get('/api/projects/agentic-rag');
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.title, 'Agentic RAG');

    const missingRes = await request(app).get('/api/projects/does-not-exist');
    assert.equal(missingRes.status, 404);
    assert.equal(missingRes.body.success, false);

    const badSlugRes = await request(app).get('/api/projects/BAD_SLUG!');
    assert.equal(badSlugRes.status, 400);
    assert.equal(badSlugRes.body.success, false);
  });

  it('rejects write methods on public portfolio routes', async () => {
    mockPublicSupabaseTables();
    const app = createApp();

    const postProjects = await request(app).post('/api/projects').send({ title: 'Inject' });
    assert.equal(postProjects.status, 404);

    const deleteSkill = await request(app).delete('/api/skills');
    assert.equal(deleteSkill.status, 404);
  });

  it('blocks /api/admin/* requests without a valid Bearer token (401)', async () => {
    const app = createApp();
    const res = await request(app).get('/api/admin/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('validates /api/admin payloads with strict Zod rules (no HTML, no skill level, safe URLs)', async () => {
    const mockAdminVerify = (req, _res, next) => {
      req.user = { id: 'admin-id', email: 'admin@example.com' };
      req.supabase = supabase;
      next();
    };
    const app = createApp({ adminVerifyMiddleware: mockAdminVerify });

    const htmlRes = await request(app).post('/api/admin/skills').send({
      name: '<script>alert(1)</script>',
      category: 'Programming',
    });
    assert.equal(htmlRes.status, 400);

    const levelFieldRes = await request(app).post('/api/admin/skills').send({
      name: 'Rust',
      category: 'Programming',
      level: 'Advanced',
    });
    assert.equal(levelFieldRes.status, 400);

    const badUrlRes = await request(app).post('/api/admin/projects').send({
      slug: 'bad-url-project',
      title: 'Bad URL',
      status: 'On GitHub',
      githubUrl: 'javascript:alert(1)',
    });
    assert.equal(badUrlRes.status, 400);
  });

  it('enforces CORS allow-list and exposes required headers cleanly', async () => {
    mockPublicSupabaseTables();
    const app = createApp();

    const allowed = await request(app)
      .options('/api/projects')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'GET');
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5173');
    assert.match(allowed.headers['access-control-allow-headers'] || '', /Authorization/i);

    const blocked = await request(app)
      .get('/api/projects')
      .set('Origin', 'https://evil-site.example');
    assert.equal(blocked.headers['access-control-allow-origin'], undefined);
  });

  it('enforces 429 rate limiting and hides stack traces in error responses', async () => {
    const strictLimiter = rateLimit({
      windowMs: 60_000,
      limit: 1,
      message: { success: false, message: 'Too many admin requests, please try again later.' },
    });
    const app = createApp({
      adminRateLimiter: strictLimiter,
      adminVerifyMiddleware: (_req, _res, next) => next(),
    });

    const first = await request(app).get('/api/admin/me');
    const second = await request(app).get('/api/admin/me');
    assert.equal(first.status, 200);
    assert.equal(second.status, 429);
    assert.equal(second.body.success, false);
    assert.equal('stack' in second.body, false);
  });

  it('getGithubProgress parses public API data and handles unreachable fallback honestly', async () => {
    const fakeFetch = async (url) => {
      if (url.endsWith('/users/Uttkarsh011')) {
        return {
          ok: true,
          json: async () => ({
            login: 'Uttkarsh011',
            name: 'Uttkarsh Bhandari',
            html_url: 'https://github.com/Uttkarsh011',
            public_repos: 1,
            followers: 0,
            following: 0,
          }),
        };
      }
      if (url.includes('/repos?')) {
        return {
          ok: true,
          json: async () => [
            {
              name: 'agentic-rag',
              html_url: 'https://github.com/Uttkarsh011/agentic-rag',
              language: 'Python',
              stargazers_count: 2,
              forks_count: 0,
              pushed_at: '2026-12-01T00:00:00Z',
            },
          ],
        };
      }
      return { ok: true, json: async () => [] };
    };

    const okData = await getGithubProgress({ usernameOverride: 'Uttkarsh011', fetchImpl: fakeFetch });
    assert.equal(okData.available, true);
    assert.equal(okData.contributionsNote, 'Not available');
    assert.equal(okData.commitsNote, 'Not available');
    assert.deepEqual(okData.languages, [{ language: 'Python', count: 1 }]);

    const downData = await getGithubProgress({
      usernameOverride: 'Uttkarsh011',
      fetchImpl: async () => {
        throw new Error('Network unreachable');
      },
    });
    assert.equal(downData.available, false);
    assert.equal(downData.contributionsNote, 'Not available');
    assert.equal(downData.commitsNote, 'Not available');
  });
});
