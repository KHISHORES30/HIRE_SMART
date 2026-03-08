import dictionaries from '../data/dictionaries.json';

/**
 * Analyzes resume sections for action verbs, measurable metrics, and impact.
 * 
 * @param {object} parsedSections - The structured sections from parseResumeSections.
 * @returns {Array} An array of feedback objects categorizing the suggestions.
 */
export const analyzeResumeContent = (parsedSections) => {
    const feedback = [];

    // 1. Analyze Work Experience & Projects for Action Verbs and Measurable Metrics
    const experienceText = parsedSections.experience || '';
    const projectsText = parsedSections.projects || '';
    const combinedHistory = (experienceText + '\n' + projectsText).trim();

    if (combinedHistory) {
        const lines = combinedHistory.split('\n').filter(l => l.length > 5);
        let missingMetricsCount = 0;
        let weakVerbsFound = new Set();
        let actionVerbsFound = new Set();

        // RegEx to find numbers, percentages, or dollar amounts
        const metricsRegex = /\d+%|\$\d+|\d+\s*(users|clients|dollars|months|years|hours|days|percent|k|m|b)/i;

        lines.forEach(line => {
            const words = line.toLowerCase().replace(/[^\w\s]/g, '').split(' ');
            const firstWord = words[0];
            const firstTwoWords = words.slice(0, 2).join(' ');
            const firstThreeWords = words.slice(0, 3).join(' ');

            // Check for weak verbs (try checking up to 3 word phrases starting the line)
            if (dictionaries.weakVerbs.includes(firstThreeWords)) { weakVerbsFound.add(firstThreeWords); }
            else if (dictionaries.weakVerbs.includes(firstTwoWords)) { weakVerbsFound.add(firstTwoWords); }
            else if (dictionaries.weakVerbs.includes(firstWord)) { weakVerbsFound.add(firstWord); }

            // Check for action verbs
            if (dictionaries.actionVerbs.includes(firstWord)) {
                actionVerbsFound.add(firstWord);
            }

            // Check for metrics in bullet points (lines starting with typical bullet characters or just long sentences)
            if (line.trim().match(/^[-•*]/) || words.length > 8) {
                if (!metricsRegex.test(line)) {
                    missingMetricsCount++;
                }
            }
        });

        if (weakVerbsFound.size > 0) {
            feedback.push({
                category: 'Grammar & Impact',
                type: 'warning',
                title: 'Replace Weak Verbs',
                message: `We found weak phrases like: "${Array.from(weakVerbsFound).join(', ')}". Replace these with strong action verbs (e.g., Spearheaded, Optimized, Developed) to make your resume more impactful.`,
                section: 'Experience/Projects'
            });
        } else if (actionVerbsFound.size > 0) {
            feedback.push({
                category: 'Grammar & Impact',
                type: 'success',
                title: 'Strong Action Verbs Used',
                message: `Great job! You started your bullet points with strong action verbs like "${Array.from(actionVerbsFound).slice(0, 3).join(', ')}".`,
                section: 'Experience/Projects'
            });
        }

        if (missingMetricsCount > 3) {
            feedback.push({
                category: 'Measurable Achievements',
                type: 'warning',
                title: 'Quantify Your Impact',
                message: `Many of your experience bullet points lack measurable metrics. Try to include numbers, percentages, or financial impact (e.g., "Increased sales by 15%", "Managed a team of 10").`,
                section: 'Experience/Projects'
            });
        } else {
            feedback.push({
                category: 'Measurable Achievements',
                type: 'success',
                title: 'Metrics Present',
                message: `You have quantified your achievements well with numbers and data.`,
                section: 'Experience/Projects'
            });
        }
    } else {
        feedback.push({
            category: 'Structure',
            type: 'error',
            title: 'Missing Work Experience',
            message: `We couldn't clearly identify a "Work Experience" or "Projects" section. Ensure you use standard headers.`,
            section: 'General'
        });
    }

    // 2. Analyze Summary for Conciseness (length check)
    if (parsedSections.summary) {
        const summaryWordCount = parsedSections.summary.split(' ').length;
        if (summaryWordCount > 100) {
            feedback.push({
                category: 'Clarity & Conciseness',
                type: 'warning',
                title: 'Summary Too Long',
                message: `Your summary is ${summaryWordCount} words. Consider condensing it to 3-5 punchy sentences (under 100 words) that highlight your most relevant value proposition.`,
                section: 'Summary'
            });
        } else if (summaryWordCount < 20) {
            feedback.push({
                category: 'Clarity & Conciseness',
                type: 'warning',
                title: 'Summary Too Short',
                message: `Your summary is very brief. Expand it slightly to quickly pitch your top skills and career goals.`,
                section: 'Summary'
            });
        } else {
            feedback.push({
                category: 'Clarity & Conciseness',
                type: 'success',
                title: 'Good Summary Length',
                message: `Your summary is a good length (${summaryWordCount} words), making it easy for recruiters to scan quickly.`,
                section: 'Summary'
            });
        }
    }

    return feedback;
};

/**
 * Suggests industry keywords based on the resume text if job description is lacking.
 * 
 * @param {Array} resumeKeywords - Array of keywords from the resume.
 * @returns {Array} List of suggested keywords.
 */
export const suggestIndustryKeywords = (resumeText) => {
    if (!resumeText) return [];

    // Very basic heuristic: See which industry's keywords appear most in the resume, 
    // and then suggest other keywords from that industry that are missing.
    const textLower = resumeText.toLowerCase();

    let industryScores = {};
    for (const [industry, keywords] of Object.entries(dictionaries.industryKeywords)) {
        industryScores[industry] = 0;
        keywords.forEach(kw => {
            if (textLower.includes(kw.toLowerCase())) {
                industryScores[industry]++;
            }
        });
    }

    // Find the primary industry
    let topIndustry = null;
    let maxScore = 0;
    for (const [ind, score] of Object.entries(industryScores)) {
        if (score > maxScore) {
            maxScore = score;
            topIndustry = ind;
        }
    }

    if (topIndustry && maxScore >= 2) { // Require at least 2 hits to guess an industry
        const industryKWs = dictionaries.industryKeywords[topIndustry];
        const missing = industryKWs.filter(kw => !textLower.includes(kw.toLowerCase()));
        return missing.slice(0, 10); // Return up to 10 suggestions
    }

    return [];
};
