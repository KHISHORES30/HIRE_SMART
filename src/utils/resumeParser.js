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
    if (line.length < 40) { // Headers are typically short
      if (normalizedLine.includes('summary') || normalizedLine.includes('profile') || normalizedLine.includes('objective')) {
        currentSection = 'summary';
        continue;
      } else if (normalizedLine.includes('experience') || normalizedLine.includes('employment') || normalizedLine.includes('work history')) {
        currentSection = 'experience';
        continue;
      } else if (normalizedLine.includes('education') || normalizedLine.includes('academic')) {
        currentSection = 'education';
        continue;
      } else if (normalizedLine.includes('skills') || normalizedLine.includes('technologies') || normalizedLine.includes('expertise')) {
        currentSection = 'skills';
        continue;
      } else if (normalizedLine.includes('project')) {
        currentSection = 'projects';
        continue;
      } else if (normalizedLine.includes('certification') || normalizedLine.includes('licenses')) {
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
