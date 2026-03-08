import React, { useState, useRef, useEffect } from 'react';
import { FileText, Briefcase, BarChart2, CheckCircle, XCircle, Upload, File } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import SectionFeedback from './SectionFeedback';
import { parseResumeSections } from '../utils/resumeParser';
import { analyzeResumeContent, suggestIndustryKeywords } from '../utils/analysisEngine';
import { calculateDetailedStats } from '../utils/statsEngine';
import StatCard from './StatCard';
import { BookOpen, Puzzle } from 'lucide-react';
import dictionaries from '../data/dictionaries.json';

const allDictionarySkills = new Set([
  ...dictionaries.softSkills.map(s => s.toLowerCase()),
  ...Object.values(dictionaries.industryKeywords).flat().map(s => s.toLowerCase())
]);
// pdf.js setup
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'will', 'with', 'within', 'without', 'looking', 'needed', 'required', 'skills', 'experience', 'years'
]);

function extractKeywords(text) {
  if (!text) return [];

  // Clean text and extract valid words
  const words = text.toLowerCase().match(/[a-z0-9+#-]+/g) || [];
  const keywordCounts = {};

  // 1. Generate 1-grams (single words)
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word.length > 2 && !/^\d+$/.test(word) && !STOP_WORDS.has(word)) {
      keywordCounts[word] = (keywordCounts[word] || 0) + 1;
    }
  }

  // 2. Generate 2-grams (bigrams) to capture phrases like "machine learning", "node js"
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i];
    const w2 = words[i + 1];
    if (!STOP_WORDS.has(w1) && !STOP_WORDS.has(w2) && w1.length > 2 && w2.length > 2) {
      const bigram = `${w1} ${w2}`;
      keywordCounts[bigram] = (keywordCounts[bigram] || 0) + 1;
    }
  }

  // 3. Boost skills that exist in our dictionaries to ensure they aren't chopped off by the Top 30 slice
  Object.keys(keywordCounts).forEach(keyword => {
    if (allDictionarySkills.has(keyword)) {
      keywordCounts[keyword] += 100; // Artificial massive boost
    }
  });

  const sortedKeywords = Object.entries(keywordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30) // Top 30 keywords
    .map(entry => entry[0]);

  return sortedKeywords;
}

function extractYearsOfExperience(text) {
  if (!text) return 0;

  let maxYears = 0;
  const currentYear = new Date().getFullYear();

  // Strategy 1: Explicit statements like "5+ years of experience" or "five years experience"
  const numberWords = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
    'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20
  };

  const numberPattern = `(?:\\d+|${Object.keys(numberWords).join('|')})`;

  // "5 years of experience", "5+ years experience", "five years in..."
  const regex1 = new RegExp(`\\b(${numberPattern})\\+?\\s*(?:years?|yrs?)\\b(?:[^.]{0,40})\\bexperience\\b`, 'gi');
  // "experience of 5 years", "experience: 5 years"
  const regex2 = new RegExp(`\\bexperience\\b(?:[^.]{0,40})\\b(${numberPattern})\\+?\\s*(?:years?|yrs?)\\b`, 'gi');

  const processMatch = (val) => {
    let years = parseInt(val, 10);
    if (isNaN(years)) years = numberWords[val.toLowerCase()];
    if (years !== undefined && !isNaN(years) && years > maxYears && years < 60) {
      maxYears = years;
    }
  };

  let match;
  while ((match = regex1.exec(text)) !== null) processMatch(match[1]);
  while ((match = regex2.exec(text)) !== null) processMatch(match[1]);

  // Strategy 2: Detect year ranges from work history (e.g., "2018 - 2023" or "2019 – Present")
  // Calculate total span from earliest start year to latest end year
  const yearRangeRegex = /\b(20\d{2}|19\d{2})\s*[-–—to]+\s*(20\d{2}|19\d{2}|present|current|now)\b/gi;
  let earliestStart = Infinity;
  let latestEnd = 0;
  let foundDateRange = false;

  while ((match = yearRangeRegex.exec(text)) !== null) {
    const startYear = parseInt(match[1], 10);
    const endStr = match[2].toLowerCase();
    const endYear = (endStr === 'present' || endStr === 'current' || endStr === 'now')
      ? currentYear
      : parseInt(match[2], 10);

    if (!isNaN(startYear) && !isNaN(endYear) && startYear >= 1970 && startYear <= currentYear) {
      if (startYear < earliestStart) earliestStart = startYear;
      if (endYear > latestEnd) latestEnd = endYear;
      foundDateRange = true;
    }
  }

  if (foundDateRange && latestEnd > earliestStart) {
    const totalSpan = latestEnd - earliestStart;
    if (totalSpan > maxYears && totalSpan < 60) {
      maxYears = totalSpan;
    }
  }

  return maxYears;
}

export default function ResumeAnalyzer() {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef(null);

  const extractTextFromPDF = async (arrayBuffer) => {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  };

  const extractTextFromDocx = async (arrayBuffer) => {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setIsUploading(true);
    setResumeText(''); // Clear previous text
    setAnalysis(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      let extractedText = '';

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        extractedText = await extractTextFromPDF(arrayBuffer);
      } else if (
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.name.toLowerCase().endsWith('.docx')
      ) {
        extractedText = await extractTextFromDocx(arrayBuffer);
      } else if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
        extractedText = await file.text();
      } else {
        alert('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
        setFileName('');
        setIsUploading(false);
        return;
      }

      setResumeText(extractedText);
    } catch (error) {
      console.error("Error reading file:", error);
      alert('Error reading the file. Please try pasting the text instead.');
      setFileName('');
    } finally {
      setIsUploading(false);
      // Reset the file input so you can select the same file again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };


  useEffect(() => {
    if (!jobDescription.trim() || !resumeText.trim()) {
      setAnalysis(null);
      return;
    }

    setIsAnalyzing(true);

    const delayDebounceFn = setTimeout(() => {
      const requiredSkills = extractKeywords(jobDescription);
      const resumeWords = extractKeywords(resumeText).reduce((acc, word) => {
        acc.add(word);
        return acc;
      }, new Set());

      let matches = [];
      let missing = [];
      const resumeTextLower = resumeText.toLowerCase();

      requiredSkills.forEach(skill => {
        // Use word boundary regex to prevent "Java" matching "JavaScript"
        // Escape special characters in skill (like C++ or Node.js)
        const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');

        if (resumeWords.has(skill) || regex.test(resumeTextLower)) {
          matches.push(skill);
        } else {
          missing.push(skill);
        }
      });

      const rawResumeExperience = extractYearsOfExperience(resumeText);
      const jdExperience = extractYearsOfExperience(jobDescription);

      const sections = parseResumeSections(resumeText);
      const detailedFeedback = analyzeResumeContent(sections);

      let suggestedIndustryKeywords = [];
      if (requiredSkills.length < 10) {
        suggestedIndustryKeywords = suggestIndustryKeywords(resumeText);
      }

      let baseKeywordScore = requiredSkills.length > 0
        ? (matches.length / requiredSkills.length) * 100
        : 0;

      // If the JD mentions required years of experience, weight the keywords 70/30 with experience
      let atsScore = baseKeywordScore;
      if (jdExperience > 0) {
        const experienceRatio = Math.min(rawResumeExperience / jdExperience, 1.0);
        atsScore = (baseKeywordScore * 0.7) + (experienceRatio * 100 * 0.3);
      }

      // Calculate new advanced stats
      const advancedStats = calculateDetailedStats(resumeText, jobDescription, matches, missing, sections);

      setAnalysis({
        score: Math.round(atsScore),
        matches,
        missing,
        totalRequired: requiredSkills.length,
        experience: rawResumeExperience,
        detailedFeedback,
        suggestedIndustryKeywords,
        advancedStats
      });

      setIsAnalyzing(false);
    }, 500); // Debounce to prevent lag while typing

    return () => clearTimeout(delayDebounceFn);
  }, [jobDescription, resumeText]);

  return (
    <div style={{ width: '100%' }}>
      <div className="grid-2 animate-slide-up">
        <div className="card">
          <label htmlFor="jd" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase size={18} color="var(--primary)" />
            Job Description
          </label>
          <textarea
            id="jd"
            placeholder="Paste the job requirements, skills, and qualifications here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          ></textarea>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
            <FileText size={18} color="var(--primary)" />
            Your Resume
          </label>

          <div
            className="upload-area"
            style={{
              border: '2px dashed var(--border)',
              borderRadius: '8px',
              padding: '2rem',
              textAlign: 'center',
              marginBottom: '1rem',
              backgroundColor: '#F9FAFB',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                // Create a synthetic event to pass to handleFileUpload
                const event = { target: { files: e.dataTransfer.files } };
                handleFileUpload(event);
              }
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.docx,.txt"
              style={{ display: 'none' }}
            />

            {isUploading ? (
              <p>Processing document...</p>
            ) : fileName ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <File size={32} color="var(--primary)" />
                <p style={{ fontWeight: '500', color: 'var(--text-main)', wordBreak: 'break-all' }}>{fileName}</p>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Click or drag to replace</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <Upload size={32} color="var(--text-muted)" />
                <p style={{ fontWeight: '500', color: 'var(--text-main)' }}>Click to upload or drag & drop</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>PDF, DOCX, or TXT</p>
              </div>
            )}
          </div>

          <p style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', textAlign: 'center' }}>OR PASTE TEXT</p>

          <textarea
            id="resume"
            placeholder="Paste your full resume text here..."
            value={resumeText}
            onChange={(e) => {
              setResumeText(e.target.value);
              if (fileName && !e.target.value) {
                setFileName('');
              }
            }}
            style={{ flex: 1, minHeight: '120px' }}
          ></textarea>
        </div>
      </div>

      {!analysis && (!jobDescription.trim() || !resumeText.trim()) && (
        <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '2rem', padding: '2rem', backgroundColor: '#F9FAFB', borderRadius: '12px', border: '1px dashed var(--border)' }}>
          <BarChart2 size={32} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>Awaiting Input</h3>
          <p style={{ color: 'var(--text-muted)' }}>Provide both a Job Description and a Resume to see the real-time ATS analysis.</p>
        </div>
      )}

      {isAnalyzing && (
        <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '2rem', color: 'var(--primary)' }}>
          <p style={{ fontWeight: '500' }}>Analyzing instantly in ATS Mode...</p>
        </div>
      )}

      {analysis && (
        <div className="card animate-slide-up" style={{ marginTop: '2rem', maxWidth: '1000px', margin: '0 auto', padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>Your Analysis Report</h2>
            <p style={{ color: 'var(--text-muted)' }}>Here is a detailed breakdown of how your resume ranks against the job description.</p>
          </div>

          {/* Top Row: Hero Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 2fr', gap: '2rem', alignItems: 'stretch', marginBottom: '2.5rem' }}>
            {/* ATS Score Circle */}
            <div style={{
              textAlign: 'center',
              padding: '2rem',
              backgroundColor: '#F9FAFB',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <svg viewBox="0 0 36 36" className="circular-chart" style={{ maxWidth: '160px', margin: '0 auto' }}>
                <path className="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path className="circle"
                  strokeDasharray={`${analysis.score}, 100`}
                  stroke={analysis.score >= 70 ? 'var(--success)' : analysis.score >= 40 ? 'var(--warning)' : 'var(--error)'}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.35" className="percentage">{analysis.score}%</text>
              </svg>
              <h3 style={{ marginTop: '1.5rem', color: 'var(--text-main)', fontSize: '1.25rem' }}>Match Score</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0 0 0', maxWidth: '200px' }}>
                Based on {analysis.totalRequired} top keywords extracted from the job description.
              </p>
            </div>

            {/* Stat Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignContent: 'center' }}>
              <StatCard
                title="Est. Experience"
                value={analysis.experience}
                subtitle={extractYearsOfExperience(jobDescription) > 0 ? `Required: ${extractYearsOfExperience(jobDescription)} yrs` : 'Detected from text'}
                icon={Briefcase}
                color="#8B5CF6"
              />
              <StatCard
                title="Word Count"
                value={analysis.advancedStats.wordCount}
                subtitle={analysis.advancedStats.wordCount < 300 ? 'A bit short' : analysis.advancedStats.wordCount > 1000 ? 'A bit long' : 'Optimal length'}
                icon={FileText}
                color="#3B82F6"
              />
              <StatCard
                title="Vocabulary Richness"
                value={analysis.advancedStats.vocabularyRichness}
                subtitle="Unique words measured"
                icon={BookOpen}
                color="#10B981"
                isGauge={true}
              />
              <StatCard
                title="Format Health"
                value={analysis.advancedStats.formatHealth}
                subtitle="Based on standard sections"
                icon={Puzzle}
                color="#F59E0B"
                isGauge={true}
              />
            </div>
          </div>

          {/* Middle Row: Keyword & Skill Breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>

            {/* Left Column: Match Breakdown Bars */}
            <div style={{ padding: '2rem', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem' }}>
                <BarChart2 size={22} color="var(--primary)" /> Skill Breakdown Requirement
              </h3>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>Hard Skills Match</span>
                  <span style={{ fontWeight: '600', color: '#3B82F6' }}>{analysis.advancedStats.hardSkillsMatchRate}%</span>
                </div>
                <div style={{ width: '100%', backgroundColor: '#E5E7EB', borderRadius: '99px', height: '10px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', backgroundColor: '#3B82F6', width: `${analysis.advancedStats.hardSkillsMatchRate}%`, transition: 'width 1s ease-in-out' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>Soft Skills Match</span>
                  <span style={{ fontWeight: '600', color: '#10B981' }}>{analysis.advancedStats.softSkillsMatchRate}%</span>
                </div>
                <div style={{ width: '100%', backgroundColor: '#E5E7EB', borderRadius: '99px', height: '10px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', backgroundColor: '#10B981', width: `${analysis.advancedStats.softSkillsMatchRate}%`, transition: 'width 1s ease-in-out' }}></div>
                </div>
              </div>
            </div>

            {/* Right Column: Keyword Pills */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
                  <CheckCircle size={20} color="var(--success)" />
                  Matched Keywords ({analysis.matches.length})
                </h4>
                {analysis.matches.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {analysis.matches.map(word => (
                      <span key={word} className="tag match">{word}</span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>No direct matches found.</p>
                )}
              </div>

              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
                  <XCircle size={20} color="var(--error)" />
                  Missing Keywords ({analysis.missing.length})
                </h4>
                {analysis.missing.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {analysis.missing.map(word => (
                      <span key={word} className="tag missing">{word}</span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Great job! You matched all top keywords.</p>
                )}
              </div>
            </div>
          </div>

          <SectionFeedback feedback={analysis.detailedFeedback} industryKeywords={analysis.suggestedIndustryKeywords} />
        </div>
      )}
    </div>
  );
}
