import { extractSkillsFromText, calculateAtsScore, SKILLS_DB } from './skills.util';

describe('skills.util', () => {
  test('extractSkillsFromText should normalize and map aliases', () => {
    const text = `Experienced in HTML5, CSS3, MySQL, JS, Node.js, and GitHub.`;
    const skills = extractSkillsFromText(text);
    // Expect canonical forms
    expect(skills).toEqual(
      expect.arrayContaining(['HTML', 'CSS', 'SQL', 'JavaScript', 'Node.js', 'GitHub']),
    );
    // No duplicates
    const unique = Array.from(new Set(skills));
    expect(unique.length).toBe(skills.length);
  });

  test('calculateAtsScore should use normalized skills and produce consistent score', () => {
    const resumeSkills = ['JavaScript', 'Python', 'SQL'];
    const jobSkills = ['JavaScript', 'Node.js', 'SQL'];
    const score = calculateAtsScore(resumeSkills, jobSkills);
    // Expected: match accuracy derived from matched required skills
    const matched = 2; // JavaScript, SQL
    const totalKeywords = 3;
    const expectedAccuracy = Math.round((matched / totalKeywords) * 100);
    expect(score).toBe(expectedAccuracy);
  });
});
