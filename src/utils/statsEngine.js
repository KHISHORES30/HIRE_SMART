import dictionaries from '../data/dictionaries.json';

/**
 * Calculates advanced statistics about the resume text relative to the job description.
 * 
 * @param {string} resumeText - Full text of the resume
 * @param {string} jdText - Full text of the job description
 * @param {Array<string>} matches - Array of matched keywords
 * @param {Array<string>} missing - Array of missing keywords
 * @param {object} parsedSections - Extracted sections (for format health)
 * @returns {object} Statistics object
 */
export const calculateDetailedStats = (resumeText, jdText, matches, missing, parsedSections) => {
    const stats = {};
    const resumeLower = resumeText.toLowerCase();
    const jdLower = jdText.toLowerCase();

    // 1. Word Count & Readability
    const words = resumeText.trim().split(/\s+/).filter(w => w.length > 0);
    stats.wordCount = words.length;

    const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[^\w]/g, '')));
    stats.vocabularyRichness = stats.wordCount > 0
        ? Math.round((uniqueWords.size / stats.wordCount) * 100)
        : 0;

    // 2. Hard vs Soft Skills Breakdown
    // Strategy: Directly check which soft skills appear in the JD.
    // Then check if those same skills appear in the resume.
    // This is deterministic and does not depend on keyword extraction ranking.
    const softSkillsList = dictionaries.softSkills.map(s => s.toLowerCase());

    let softSkillsInJD = 0;
    let softSkillsInResume = 0;

    for (const skill of softSkillsList) {
        // Use word boundary to check if this soft skill appears in the JD
        const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
        if (regex.test(jdLower)) {
            softSkillsInJD++;
            // If JD needs it, check if resume also has it
            if (regex.test(resumeLower)) {
                softSkillsInResume++;
            }
        }
    }

    stats.softSkillsMatchRate = softSkillsInJD > 0
        ? Math.round((softSkillsInResume / softSkillsInJD) * 100)
        : 0; // 0% if JD doesn't ask for any soft skills explicitly — show that, not 100%

    // 3. Hard Skills (from matched/missing arrays, excluding soft skills)
    const softSkillsSet = new Set(softSkillsList);
    let hardSkillsMatched = 0;
    let hardSkillsTotal = 0;

    const isHardSkill = (skill) => {
        const lowerSkill = skill.toLowerCase();
        // Only counts as soft if it's an EXACT match with a soft skill
        return !softSkillsSet.has(lowerSkill);
    };

    matches.forEach(skill => {
        if (isHardSkill(skill)) {
            hardSkillsTotal++;
            hardSkillsMatched++;
        }
    });
    missing.forEach(skill => {
        if (isHardSkill(skill)) {
            hardSkillsTotal++;
        }
    });

    stats.hardSkillsMatchRate = hardSkillsTotal > 0
        ? Math.round((hardSkillsMatched / hardSkillsTotal) * 100)
        : 100;

    // 4. Format Health
    let formatScore = 100;
    if (!parsedSections.summary) formatScore -= 20;
    if (!parsedSections.experience && !parsedSections.projects) formatScore -= 40;
    if (!parsedSections.education) formatScore -= 20;
    if (!parsedSections.skills) formatScore -= 20;

    stats.formatHealth = Math.max(0, formatScore);

    return stats;
};
