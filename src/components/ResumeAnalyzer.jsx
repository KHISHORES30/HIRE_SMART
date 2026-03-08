import React, { useState, useRef, useEffect } from 'react';
import { FileText, Briefcase, BarChart2, CheckCircle, XCircle, Upload, File } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import SectionFeedback from './SectionFeedback';
import { parseResumeSections } from '../utils/resumeParser';
import { analyzeResumeContent, suggestIndustryKeywords } from '../utils/analysisEngine';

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
  const words = text.toLowerCase().match(/[a-z0-9+#-]+/g) || [];

  const keywordCounts = {};

  words.forEach(word => {
    if (word.length > 2 && !/^\d+$/.test(word) && !STOP_WORDS.has(word)) {
      keywordCounts[word] = (keywordCounts[word] || 0) + 1;
    }
  });

  const sortedKeywords = Object.entries(keywordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(entry => entry[0]);

  return sortedKeywords;
}

function extractYearsOfExperience(text) {
  if (!text) return 0;

  let maxYears = 0;

  // Look for common patterns indicating experience
  const regex1 = /(\d+)(?:\s*\+|(?:\s*(?:to|-)\s*\d+))?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:professional\s+)?experience/gi;
  const regex2 = /experience(?:\s*:|\s*-|\s+of)?\s*(\d+)/gi;
  const regex3 = /(\d+)(?:\s*\+)?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:work\s+)?experience/gi;

  const processMatch = (val) => {
    const years = parseInt(val, 10);
    if (!isNaN(years) && years > maxYears && years < 60) {
      maxYears = years; // 60 is arbitrary valid work lifespan limit
    }
  };

  const runRegex = (regex) => {
    let match;
    while ((match = regex.exec(text)) !== null) {
      processMatch(match[1]);
    }
  };

  runRegex(regex1);
  runRegex(regex2);
  runRegex(regex3);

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

      requiredSkills.forEach(skill => {
        if (resumeWords.has(skill) || resumeText.toLowerCase().includes(skill)) {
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

      setAnalysis({
        score: Math.round(atsScore),
        matches,
        missing,
        totalRequired: requiredSkills.length,
        experience: rawResumeExperience,
        detailedFeedback,
        suggestedIndustryKeywords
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
        <div className="card animate-slide-up" style={{ marginTop: '2rem', maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Analysis Results</h2>

          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path className="circle-bg"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path className="circle"
                  strokeDasharray={`${analysis.score}, 100`}
                  stroke={analysis.score >= 70 ? 'var(--success)' : analysis.score >= 40 ? 'var(--warning)' : 'var(--error)'}
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.35" className="percentage">{analysis.score}%</text>
              </svg>
              <h3 style={{ marginTop: '1rem', color: 'var(--text-main)' }}>Match Score</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Based on {analysis.totalRequired} top keywords extracted from the job description.
              </p>

              <div style={{ marginTop: '2rem', padding: '1.5rem 1rem', backgroundColor: '#F9FAFB', borderRadius: '12px', border: '1px solid var(--border)', display: 'inline-block', minWidth: '80%' }}>
                <h4 style={{ color: 'var(--text-main)', marginBottom: '0.5rem', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Estimated Experience</h4>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                  <Briefcase color="var(--primary)" size={28} />
                  <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)', lineHeight: '1' }}>
                    {analysis.experience}
                  </span>
                  <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: '500', alignSelf: 'flex-end', paddingBottom: '4px' }}>
                    {analysis.experience === 1 ? 'year' : 'years'}
                  </span>
                </div>
                {extractYearsOfExperience(jobDescription) > 0 && (
                  <div style={{ marginTop: '0.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    (Required: {extractYearsOfExperience(jobDescription)}{extractYearsOfExperience(jobDescription) === 1 ? ' year' : ' years'})
                  </div>
                )}
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <CheckCircle size={18} color="var(--success)" />
                  Matched Keywords ({analysis.matches.length})
                </h4>
                {analysis.matches.length > 0 ? (
                  <div>
                    {analysis.matches.map(word => (
                      <span key={word} className="tag match">{word}</span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No direct matches found.</p>
                )}
              </div>

              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <XCircle size={18} color="var(--error)" />
                  Missing Keywords ({analysis.missing.length})
                </h4>
                {analysis.missing.length > 0 ? (
                  <div>
                    {analysis.missing.map(word => (
                      <span key={word} className="tag missing">{word}</span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Great job! You matched all top keywords.</p>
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
