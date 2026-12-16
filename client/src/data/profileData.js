// Live portfolio data now comes from the database through the Express API.
// This file is kept as the seed source and schema reference.
export const profileData = Object.freeze({
  name: 'Uttkarsh Bhandari',
  firstName: 'Uttkarsh',
  lastName: 'Bhandari',
  title: 'Software Engineer | AI/ML',
  eyebrow: 'AI/ML • Software Engineering',
  shortIntro: 'AIML undergraduate passionate about building intelligent applications.',
  aboutSummary:
    'I am a 3rd-year B.Tech student in Artificial Intelligence and Machine Learning at MITS Gwalior, focused on building intelligent software across Python, deep learning, NLP, LLMs, and React web development.',
  education: Object.freeze({
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    college: 'MITS Gwalior',
    academicYear: '3rd year (2026–27)',
  }),
  technicalInterests: Object.freeze([
    'Python',
    'Machine Learning',
    'Deep Learning',
    'NLP',
    'LLMs',
    'RAG',
    'Web development with React',
  ]),
  careerGoals: Object.freeze([
    'AI/ML Engineer internships',
    'Machine Learning internships',
    'Software Engineering internships',
    'Deep Learning and LLM-related opportunities',
    'Freelancing and professional development',
  ]),
  social: Object.freeze({
    email: 'uttkarshbhandari786@gmail.com',
    github: 'https://github.com/Uttkarsh011',
    linkedin: 'https://www.linkedin.com/in/uttkarsh-bhandari-33623529a',
  }),
});
