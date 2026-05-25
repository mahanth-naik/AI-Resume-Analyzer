// Utility functions for skill extraction and ATS scoring

const CANONICAL_SKILLS = [
  'Java',
  'Python',
  'JavaScript',
  'HTML',
  'CSS',
  'SQL',
  'Git',
  'GitHub',
  'NestJS',
  'Node.js',
  'React',
  'REST API',
  'DBMS',
  'OOP',
  'DSA',
];

// Map common variants/aliases (all lowercase) to canonical skill names
const VARIANT_TO_CANON: Record<string, string> = {
  'java': 'Java',
  'python': 'Python',
  'javascript': 'JavaScript',
  'js': 'JavaScript',
  'html': 'HTML',
  'html5': 'HTML',
  'css': 'CSS',
  'css3': 'CSS',
  'sql': 'SQL',
  'mysql': 'SQL',
  'git': 'Git',
  'github': 'GitHub',
  'nestjs': 'NestJS',
  'node': 'Node.js',
  'nodejs': 'Node.js',
  'node.js': 'Node.js',
  'react': 'React',
  'rest': 'REST API',
  'rest api': 'REST API',
  'dbms': 'DBMS',
  'oop': 'OOP',
  'dsa': 'DSA',
};

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeTextForMatching(text: string) {
  if (!text) return '';
  // Replace punctuation and special characters with spaces, normalize whitespace
  return text.replace(/[\W_]+/g, ' ').toLowerCase();
}

export function extractSkillsFromText(text: string): string[] {
  const normalized = normalizeTextForMatching(text);
  const found = new Set<string>();

  // Check for multi-word variants first
  const variants = Object.keys(VARIANT_TO_CANON).sort((a, b) => b.length - a.length);
  for (const variant of variants) {
    const pattern = new RegExp('\\b' + escapeRegExp(variant) + '\\b', 'i');
    if (pattern.test(normalized)) {
      found.add(VARIANT_TO_CANON[variant]);
    }
  }

  // Also check canonical skill names directly (in case variant mapping misses one)
  for (const skill of CANONICAL_SKILLS) {
    const key = skill.toLowerCase().replace(/[^a-z0-9 ]/g, '');
    const pattern = new RegExp('\\b' + escapeRegExp(key) + '\\b', 'i');
    if (pattern.test(normalized)) {
      found.add(skill);
    }
  }

  return Array.from(found);
}

export function calculateAtsScore(resumeSkills: string[], jobSkills: string[]): number {
  // Derive ATS score directly and consistently from match accuracy.
  // Ensure both skill lists are de-duplicated before calculation.
  const resumeSet = Array.from(new Set((resumeSkills || []).map((s) => s)));
  const jobSet = Array.from(new Set((jobSkills || []).map((s) => s)));

  const matched = resumeSet.filter((s) => jobSet.includes(s));
  const totalKeywords = jobSet.length || 1;
  const matchAccuracy = Math.round((matched.length / totalKeywords) * 100);

  // ATS score is now the same as match accuracy for transparency and consistency.
  return Math.max(0, Math.min(100, matchAccuracy));
}

export const SKILLS_DB = CANONICAL_SKILLS;

export default {
  extractSkillsFromText,
  calculateAtsScore,
  normalizeTextForMatching,
  SKILLS_DB,
};
