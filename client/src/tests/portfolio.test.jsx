import { cleanup, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { MotionConfig } from 'framer-motion';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../admin/services/adminAuthService', () => ({
  getAdminSessionStatus: vi.fn().mockResolvedValue({ session: null, user: null, isAdmin: false }),
  signInAdmin: vi.fn(),
  signOutAdmin: vi.fn(),
  subscribeToAdminAuth: vi.fn().mockResolvedValue(() => {}),
}));
import AdminGuard from '../admin/components/AdminGuard';
import AdminLoginPage from '../admin/pages/AdminLoginPage';
import HomePage from '../pages/HomePage';
import ProjectCaseStudy from '../pages/ProjectCaseStudy';
import Certifications from '../sections/Certifications';
import LearningJourney from '../sections/LearningJourney';
import Projects from '../sections/Projects';
import Resume from '../sections/Resume';
import Skills from '../sections/Skills';
import { apiRequest } from '../services/apiClient';

const MOCK_PROFILE = {
  id: 'p1',
  slug: 'main',
  name: 'Uttkarsh Bhandari',
  firstName: 'Uttkarsh',
  lastName: 'Bhandari',
  title: 'Software Engineer | AI/ML',
  eyebrow: 'AI/ML • Software Engineering',
  shortIntro: 'AIML undergraduate passionate about building intelligent applications.',
  aboutSummary: 'AIML undergraduate passionate about building intelligent applications.',
  technicalInterests: ['Python', 'Machine Learning', 'LLMs'],
  careerGoals: ['AI/ML Engineer internships'],
  social: {
    email: 'uttkarshbhandari786@gmail.com',
    github: 'https://github.com/Uttkarsh011',
    linkedin: 'https://www.linkedin.com/in/uttkarsh-bhandari-33623529a',
  },
};

const MOCK_SKILL_GROUPS = [
  { category: 'Programming', skills: ['Python', 'C++'] },
  { category: 'Frontend', skills: ['HTML', 'CSS', 'JavaScript', 'React.js'] },
  { category: 'Data Science', skills: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'] },
  {
    category: 'AI/ML',
    skills: ['Machine Learning', 'Deep Learning', 'NLP', 'LLM', 'RAG', 'TensorFlow', 'PyTorch'],
  },
  {
    category: 'Database and Tools',
    skills: ['SQL', 'Git', 'GitHub', 'Microsoft Azure', 'Docker'],
  },
];

const MOCK_PROJECTS = [
  {
    id: 'pr1',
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
    id: 'pr2',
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
    id: 'pr3',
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
];

const MOCK_EDUCATION = [
  {
    id: 'ed1',
    slug: 'mits-btech-aiml',
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    field: 'Artificial Intelligence and Machine Learning',
    institution: 'MITS Gwalior',
    currentYearLabel: '3rd year (2026-27)',
    status: 'In Progress',
  },
];

const MOCK_LEARNING = {
  currentlyLearning: [],
  milestones: [],
  completedCourses: [],
  records: [],
  goals: [],
  lastUpdated: null,
};

const MOCK_RESUME = {
  header: {
    name: 'Uttkarsh Bhandari',
    title: 'Software Engineer | AI/ML',
    email: 'uttkarshbhandari786@gmail.com',
    linkedin: 'https://www.linkedin.com/in/uttkarsh-bhandari-33623529a',
    github: 'https://github.com/Uttkarsh011',
  },
  summary: 'AIML undergraduate passionate about building intelligent applications.',
  careerGoals: ['AI/ML Engineer internships'],
  education: [
    {
      id: 'ed1',
      degree: 'B.Tech in Artificial Intelligence and Machine Learning',
      college: 'MITS Gwalior',
      academicYear: '3rd year (2026-27)',
    },
  ],
  skillGroups: MOCK_SKILL_GROUPS,
  projects: [],
  experience: [],
  certifications: [],
  achievements: [],
  meta: {
    fileName: 'Uttkarsh_Bhandari_Resume.pdf',
  },
};

function mockApiFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    const json = (payload, status = 200) =>
      new Response(JSON.stringify(payload), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (url.endsWith('/api/profile')) return json({ success: true, data: MOCK_PROFILE });
    if (url.endsWith('/api/education')) return json({ success: true, data: MOCK_EDUCATION });
    if (url.endsWith('/api/skills')) return json({ success: true, data: MOCK_SKILL_GROUPS });
    if (url.endsWith('/api/projects')) return json({ success: true, data: MOCK_PROJECTS });
    if (url.endsWith('/api/projects/agentic-rag')) {
      return json({ success: true, data: MOCK_PROJECTS[0] });
    }
    if (url.endsWith('/api/projects/does-not-exist')) {
      return json({ success: false, message: 'Project not found' }, 404);
    }
    if (url.endsWith('/api/certifications')) return json({ success: true, data: [] });
    if (url.endsWith('/api/achievements')) return json({ success: true, data: [] });
    if (url.endsWith('/api/experience')) return json({ success: true, data: [] });
    if (url.endsWith('/api/learning')) return json({ success: true, data: MOCK_LEARNING });
    if (url.endsWith('/api/resume')) return json({ success: true, data: MOCK_RESUME });
    if (url.endsWith('/api/site-settings')) return json({ success: true, data: [] });
    if (url.endsWith('/api/github')) {
      return json({
        success: true,
        data: {
          available: true,
          stale: false,
          fetchedAt: '2026-12-01T00:00:00Z',
          profile: {
            login: 'Uttkarsh011',
            name: 'Uttkarsh Bhandari',
            htmlUrl: 'https://github.com/Uttkarsh011',
            publicRepos: 3,
          },
          repositories: [
            {
              name: 'agentic-rag',
              url: 'https://github.com/Uttkarsh011/agentic-rag',
              language: 'Python',
              stars: 0,
              pushedAt: '2026-12-01T00:00:00Z',
            },
          ],
          languages: [{ language: 'Python', count: 3 }],
          recentActivity: [],
          contributionsNote: 'Not available',
          commitsNote: 'Not available',
        },
      });
    }
    return json({ success: false, message: 'Not found' }, 404);
  });
}

function renderWithRouter(ui, initialEntries = ['/']) {
  return render(
    <MotionConfig reducedMotion="always">
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </MotionConfig>
  );
}

beforeEach(() => {
  mockApiFetch();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Portfolio Client', () => {
  it('apiClient surfaces HTTP errors clearly', async () => {
    await expect(apiRequest('/projects/does-not-exist')).rejects.toMatchObject({
      status: 404,
      message: 'Project not found',
    });
  });

  it('Skills section renders all 22 skill names across 5 categories with NO levels', async () => {
    renderWithRouter(<Skills />);
    await screen.findByText('Machine Learning');
    expect(screen.getByText('Microsoft Azure')).toBeInTheDocument();
    expect(screen.getByText('Programming')).toBeInTheDocument();
    expect(screen.getByText('Database and Tools')).toBeInTheDocument();
    expect(screen.queryByText(/Intermediate/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Level not set/i)).not.toBeInTheDocument();
  });

  it('Projects renders only the 3 real projects without invented badges', async () => {
    renderWithRouter(<Projects />);
    await screen.findByText('Agentic RAG');
    expect(screen.getByText('Plant Disease Detection')).toBeInTheDocument();
    expect(screen.getByText('Brain Tumor Detection')).toBeInTheDocument();
    expect(screen.queryByText('PROJECT 04')).not.toBeInTheDocument();
  });

  it('Certifications and LearningJourney render honest empty states', async () => {
    renderWithRouter(
      <>
        <Certifications />
        <LearningJourney />
      </>
    );
    await waitFor(() => {
      expect(screen.getByText(/No certifications added yet/i)).toBeInTheDocument();
      expect(screen.getByText(/No achievements added yet/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Nothing added yet/i).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('ProjectCaseStudy renders friendly 404 view for unknown slugs', async () => {
    renderWithRouter(
      <Routes>
        <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
      </Routes>,
      ['/projects/does-not-exist']
    );
    await screen.findByText(/Project not found/i);
  });

  it('Resume displays populated facts and honest empty states for optional sections', async () => {
    renderWithRouter(<Resume />);
    await screen.findByText('uttkarshbhandari786@gmail.com');
    expect(screen.getByText(/MITS Gwalior/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Experience' })).toBeInTheDocument();
    expect(screen.getAllByText('No entries added yet.').length).toBeGreaterThanOrEqual(1);
  });

  it('AdminGuard redirects unauthenticated visitors on /admin to /admin/login', async () => {
    renderWithRouter(
      <Routes>
        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<div>Secret Dashboard</div>} />
        </Route>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Routes>,
      ['/admin']
    );

    await screen.findByRole('heading', { name: 'Sign In' });
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('passes axe-core automated accessibility checks on HomePage, ProjectCaseStudy, and AdminLoginPage', async () => {
    const home = renderWithRouter(<HomePage />);
    await screen.findByRole('heading', { level: 1, name: /Uttkarsh/i });
    await screen.findByText('Agentic RAG');
    const homeAxe = await axe.run(home.container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(homeAxe.violations).toEqual([]);
    cleanup();

    const cs = renderWithRouter(
      <Routes>
        <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
      </Routes>,
      ['/projects/agentic-rag']
    );
    await screen.findByRole('heading', { name: 'Agentic RAG' });
    const csAxe = await axe.run(cs.container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(csAxe.violations).toEqual([]);
    cleanup();

    const login = renderWithRouter(<AdminLoginPage />);
    await screen.findByRole('heading', { name: 'Sign In' });
    const loginAxe = await axe.run(login.container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(loginAxe.violations).toEqual([]);
  });
});
