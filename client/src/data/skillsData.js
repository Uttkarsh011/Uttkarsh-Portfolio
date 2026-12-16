// Live portfolio data now comes from the database through the Express API.
// This file is kept as the seed source and schema reference.
export const SKILL_CATEGORIES = Object.freeze([
  'Programming',
  'Frontend',
  'Data Science',
  'AI/ML',
  'Database and Tools',
]);

// Proficiency levels are retained in data for future reference, but intentionally not shown in the UI.
export const SKILLS_DATA = Object.freeze([
  // Programming
  { name: 'Python', category: 'Programming', level: 'Intermediate' },
  { name: 'C++', category: 'Programming', level: 'Intermediate' },

  // Frontend
  { name: 'HTML', category: 'Frontend', level: 'Intermediate' },
  { name: 'CSS', category: 'Frontend', level: 'Intermediate' },
  { name: 'JavaScript', category: 'Frontend', level: 'Intermediate' },
  { name: 'React.js', category: 'Frontend', level: 'Intermediate' },

  // Data Science
  { name: 'NumPy', category: 'Data Science', level: 'Intermediate' },
  { name: 'Pandas', category: 'Data Science', level: 'Intermediate' },
  { name: 'Matplotlib', category: 'Data Science', level: 'Intermediate' },
  { name: 'Scikit-learn', category: 'Data Science', level: 'Basic' },

  // AI/ML
  { name: 'Machine Learning', category: 'AI/ML', level: 'Intermediate' },
  { name: 'Deep Learning', category: 'AI/ML', level: 'Basic' },
  { name: 'NLP', category: 'AI/ML', level: 'Basic' },
  { name: 'LLM', category: 'AI/ML', level: 'Basic' },
  { name: 'RAG', category: 'AI/ML', level: 'Basic' },
  { name: 'TensorFlow', category: 'AI/ML', level: 'Basic' },
  { name: 'PyTorch', category: 'AI/ML', level: 'Basic' },

  // Database and Tools
  { name: 'SQL', category: 'Database and Tools', level: 'Basic' },
  { name: 'Git', category: 'Database and Tools', level: 'Basic' },
  { name: 'GitHub', category: 'Database and Tools', level: 'Basic' },
  { name: 'Microsoft Azure', category: 'Database and Tools', level: null },
  { name: 'Docker', category: 'Database and Tools', level: null },
]);
