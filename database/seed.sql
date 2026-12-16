-- ============================================================================
-- Seed Script: Verified Portfolio Content Only
-- Run FOURTH in Supabase SQL Editor (after 001, 002, and 003).
-- Safe to re-run (uses ON CONFLICT DO UPDATE / DO NOTHING).
--
-- Leaves project_images, certifications, achievements, experience, milestones,
-- and learning_records EMPTY (0 rows).
-- ============================================================================

-- 1. Profile (from client/src/data/profileData.js)
INSERT INTO public.profiles (
  slug,
  name,
  first_name,
  last_name,
  title,
  eyebrow,
  short_intro,
  about_summary,
  technical_interests,
  career_goals,
  email,
  github_url,
  linkedin_url
)
VALUES (
  'main',
  'Uttkarsh Bhandari',
  'Uttkarsh',
  'Bhandari',
  'Software Engineer | AI/ML',
  'AI/ML • Software Engineering',
  'AIML undergraduate passionate about building intelligent applications.',
  'I am a 3rd-year B.Tech student in Artificial Intelligence and Machine Learning at MITS Gwalior, focused on building intelligent software across Python, deep learning, NLP, LLMs, and React web development.',
  ARRAY[
    'Python',
    'Machine Learning',
    'Deep Learning',
    'NLP',
    'LLMs',
    'RAG',
    'Web development with React'
  ],
  ARRAY[
    'AI/ML Engineer internships',
    'Machine Learning internships',
    'Software Engineering internships',
    'Deep Learning and LLM-related opportunities',
    'Freelancing and professional development'
  ],
  'uttkarshbhandari786@gmail.com',
  'https://github.com/Uttkarsh011',
  'https://www.linkedin.com/in/uttkarsh-bhandari-33623529a'
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  title = EXCLUDED.title,
  eyebrow = EXCLUDED.eyebrow,
  short_intro = EXCLUDED.short_intro,
  about_summary = EXCLUDED.about_summary,
  technical_interests = EXCLUDED.technical_interests,
  career_goals = EXCLUDED.career_goals,
  email = EXCLUDED.email,
  github_url = EXCLUDED.github_url,
  linkedin_url = EXCLUDED.linkedin_url;

-- 2. Education (from client/src/data/educationData.js)
INSERT INTO public.education (
  slug,
  degree,
  field,
  institution,
  current_year_label,
  status,
  sort_order,
  published
)
VALUES (
  'btech-aiml-mits-gwalior',
  'B.Tech',
  'Artificial Intelligence and Machine Learning',
  'MITS Gwalior',
  '3rd year (2026–27)',
  'Current',
  1,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  degree = EXCLUDED.degree,
  field = EXCLUDED.field,
  institution = EXCLUDED.institution,
  current_year_label = EXCLUDED.current_year_label,
  status = EXCLUDED.status,
  sort_order = EXCLUDED.sort_order,
  published = EXCLUDED.published;

-- 3. Skills — 22 items (from client/src/data/skillsData.js)
-- Note: `level` is stored internally only; the public API never returns `level`.
INSERT INTO public.skills (name, category, level, sort_order, published)
VALUES
  ('Python', 'Programming', 'Intermediate', 1, true),
  ('C++', 'Programming', 'Intermediate', 2, true),
  ('HTML', 'Frontend', 'Intermediate', 3, true),
  ('CSS', 'Frontend', 'Intermediate', 4, true),
  ('JavaScript', 'Frontend', 'Intermediate', 5, true),
  ('React.js', 'Frontend', 'Intermediate', 6, true),
  ('NumPy', 'Data Science', 'Intermediate', 7, true),
  ('Pandas', 'Data Science', 'Intermediate', 8, true),
  ('Matplotlib', 'Data Science', 'Intermediate', 9, true),
  ('Scikit-learn', 'Data Science', 'Basic', 10, true),
  ('Machine Learning', 'AI/ML', 'Intermediate', 11, true),
  ('Deep Learning', 'AI/ML', 'Basic', 12, true),
  ('NLP', 'AI/ML', 'Basic', 13, true),
  ('LLM', 'AI/ML', 'Basic', 14, true),
  ('RAG', 'AI/ML', 'Basic', 15, true),
  ('TensorFlow', 'AI/ML', 'Basic', 16, true),
  ('PyTorch', 'AI/ML', 'Basic', 17, true),
  ('SQL', 'Database and Tools', 'Basic', 18, true),
  ('Git', 'Database and Tools', 'Basic', 19, true),
  ('GitHub', 'Database and Tools', 'Basic', 20, true),
  ('Microsoft Azure', 'Database and Tools', NULL, 21, true),
  ('Docker', 'Database and Tools', NULL, 22, true)
ON CONFLICT (name, category) DO UPDATE SET
  level = EXCLUDED.level,
  sort_order = EXCLUDED.sort_order,
  published = EXCLUDED.published;

-- 4. Projects — 3 real GitHub repositories (from client/src/data/projectsData.js)
INSERT INTO public.projects (
  slug,
  sort_order,
  title,
  short_description,
  preview_image_url,
  technologies,
  github_url,
  live_url,
  status,
  published,
  case_study
)
VALUES
  (
    'agentic-rag',
    1,
    'Agentic RAG',
    NULL,
    NULL,
    '{}',
    'https://github.com/Uttkarsh011/agentic-rag',
    NULL,
    'On GitHub',
    true,
    NULL
  ),
  (
    'plant-disease-detection',
    2,
    'Plant Disease Detection',
    NULL,
    NULL,
    '{}',
    'https://github.com/Uttkarsh011/plant-disease-detection',
    NULL,
    'On GitHub',
    true,
    NULL
  ),
  (
    'brain-tumor-detection',
    3,
    'Brain Tumor Detection',
    NULL,
    NULL,
    '{}',
    'https://github.com/Uttkarsh011/brain-tumor-detection',
    NULL,
    'On GitHub',
    true,
    NULL
  )
ON CONFLICT (slug) DO UPDATE SET
  sort_order = EXCLUDED.sort_order,
  title = EXCLUDED.title,
  short_description = EXCLUDED.short_description,
  preview_image_url = EXCLUDED.preview_image_url,
  technologies = EXCLUDED.technologies,
  github_url = EXCLUDED.github_url,
  live_url = EXCLUDED.live_url,
  status = EXCLUDED.status,
  published = EXCLUDED.published,
  case_study = EXCLUDED.case_study;

-- 5. Resume metadata (from client/src/data/resumeData.js)
INSERT INTO public.resume (slug, headline, summary_override, file_name, last_updated_label, published)
VALUES (
  'main',
  NULL,
  NULL,
  'Uttkarsh_Bhandari_Resume.pdf',
  NULL,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  file_name = EXCLUDED.file_name,
  published = EXCLUDED.published;

-- 6. Site settings (from client/src/data/siteMeta.js and learningData.js)
INSERT INTO public.site_settings (key, value, description)
VALUES
  (
    'site_meta',
    '{"brand":"UTTKARSH BHANDARI","projectName":"Uttkarsh Portfolio","developerName":"Uttkarsh Bhandari","title":"Software Engineer | AI/ML"}'::jsonb,
    'Public site identity metadata'
  ),
  (
    'learning_last_updated',
    '{"lastUpdated":null}'::jsonb,
    'Optional manually updated date shown when Learning Journey has published entries'
  )
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  description = EXCLUDED.description;
