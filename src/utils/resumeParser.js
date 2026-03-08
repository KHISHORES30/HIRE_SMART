/**
 * Parses raw resume text into structured sections based on common headers.
 * 
 * @param {string} text - The raw text extracted from the resume file.
 * @returns {object} An object containing the extracted sections as text blocks.
 */
export const parseResumeSections = (text) => {
  if (!text) return {};

  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  const sections = {
    summary: '',
    experience: '',
    education: '',
    skills: '',
    projects: '',
    certifications: '',
    other: '' // Default section for unclassified text
  };

  let currentSection = 'other';

  // Basic heuristic: Headers are usually short lines, sometimes all caps, often matching specific keywords.
  for (const line of lines) {
    const normalizedLine = line.toLowerCase();

    // Determine if the line might be a header
    // Heuristic: Headers are short (<40 chars), usually don't end in sentence punctuation, 
    // and match specific section keywords.
    if (line.length < 40 && !/[.,;!?]$/.test(line)) {
      if (normalizedLine === 'summary' || normalizedLine === 'profile' || normalizedLine === 'professional summary' || normalizedLine === 'objective') {
        currentSection = 'summary';
        continue;
      } else if (normalizedLine === 'experience' || normalizedLine === 'professional experience' || normalizedLine === 'work experience' || normalizedLine === 'employment history' || normalizedLine === 'work history') {
        currentSection = 'experience';
        continue;
      } else if (normalizedLine === 'education' || normalizedLine === 'academic background' || normalizedLine === 'education & credentials') {
        currentSection = 'education';
        continue;
      } else if (normalizedLine === 'skills' || normalizedLine === 'technical skills' || normalizedLine === 'core competencies' || normalizedLine === 'expertise') {
        currentSection = 'skills';
        continue;
      } else if (normalizedLine === 'projects' || normalizedLine === 'personal projects' || normalizedLine === 'academic projects') {
        currentSection = 'projects';
        continue;
      } else if (normalizedLine === 'certifications' || normalizedLine === 'licenses' || normalizedLine === 'certifications & licenses') {
        currentSection = 'certifications';
        continue;
      }
    }

    // Append the line to the current active section
    sections[currentSection] += line + '\n';
  }

  // Trim all sections
  for (const key in sections) {
    sections[key] = sections[key].trim();
  }

  return sections;
};
