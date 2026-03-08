# Smart Resume Analyzer - Project Documentation

## Table of Contents
1. [INTRODUCTION](#1-introduction)
   1.1 [Problem Description](#11-problem-description)
   1.2 [Aim and Objectives of the Project](#12-aim-and-objectives-of-the-project)
   1.3 [System Specifications](#13-system-specifications)
2. [SYSTEM STUDY](#2-system-study)
   2.1 [Existing System](#21-existing-system)
   2.2 [Proposed System](#22-proposed-system)
3. [SYSTEM DESIGN](#3-system-design)
   3.1 [Input Design](#31-input-design)
   3.2 [Module Description](#32-module-description)
   3.3 [Database Design](#33-database-design)
   3.4 [Implementation](#34-implementation)
   3.5 [Output Design](#35-output-design)
   3.6 [Entity-Relationship Diagram](#36-entity-relationship-diagram)
4. [TESTING](#4-testing)
   4.1 [Testing](#41-testing)
5. [CONCLUSION AND FUTURE ENHANCEMENT](#5-conclusion-and-future-enhancement)
   5.1 [Conclusion](#51-conclusion)
   5.2 [Future Scope](#52-future-scope)
6. [APPENDICES](#6-appendices)
   6.1 [Appendices](#61-appendices)
7. [SAMPLE CODING](#7-sample-coding)

---

## 1. INTRODUCTION

### 1.1 Problem Description
In today's competitive job market, candidates often struggle to tailor their resumes to match specific job descriptions. Applicant Tracking Systems (ATS) automatically filter out resumes that do not contain necessary keywords. Job seekers need a fast, simple, and effective way to analyze how well their current resume matches a desired job description before submitting their application.

### 1.2 Aim and Objectives of the Project
The primary aim of this project is to develop an intuitive "Smart Resume Analyzer" web application.
**Objectives:**
- To extract key skills and requirements from a given Job Description.
- To parse resumes uploaded by the user in various formats (PDF, DOCX, TXT) or provided via raw text.
- To compare the extracted job requirements against the user's resume.
- To provide a visual match score and outline both matched and missing keywords, enabling the candidate to optimize their resume.

### 1.3 System Specifications
**Hardware Requirements:**
- Processor: Intel Core i3 or equivalent (minimum)
- RAM: 4GB (minimum)
- Storage: 1GB free space

**Software Requirements:**
- Operating System: Windows, macOS, or Linux
- Frontend Platform: React.js
- Development Environment: Node.js, Vite
- Key Libraries: `pdfjs-dist` (for PDF parsing), `mammoth` (for DOCX parsing), `lucide-react` (for icons)
- Web Browser: Any modern web browser (Google Chrome, Mozilla Firefox, Safari)

---

## 2. SYSTEM STUDY

### 2.1 Existing System
Currently, job seekers either manually read through a job description and compare it line-by-line with their resume, or they use expensive, overly complex premium services that require account creation and subscriptions. Manual comparison is error-prone and time-consuming, while premium software can be inaccessible for typical students or entry-level developers. 

### 2.2 Proposed System
The proposed "Smart Resume Analyzer" is a lightweight, client-side web application. It runs entirely in the browser, meaning user data remains completely private. It offers drag-and-drop file upload capabilities and instant analytical processing using a localized keyword extraction algorithm, making it fast, simple, and free of subscriptions or server delays.

---

## 3. SYSTEM DESIGN

### 3.1 Input Design
The input design involves two primary data channels:
1. **Job Description Input:** A text area where users paste the requirements and details of the job post.
2. **Resume Input:** A drag-and-drop file upload zone configured to accept `.pdf`, `.docx`, and `.txt` files. A secondary text area acts as a fallback or preview for the extracted resume text.

### 3.2 Module Description
- **File Parsing Module:** Uses `pdfjs-dist` to extract plain text from PDFs and `mammoth` to extract text from Word Documents.
- **Keyword Extraction Module:** Takes raw text and filters out non-essential English "stop words" (e.g., 'and', 'the', 'is') using a custom predefined dictionary. It counts the frequency of meaningful words.
- **Matching Engine Module:** Compares the top keywords extracted from the Job Description against the collective vocabulary found in the Resume text.
- **Dashboard Module:** Renders the Results using animated CSS charts and categorized keyword tags.

### 3.3 Database Design
The current implementation of the Smart Resume Analyzer is a stateless, client-side application. All processing occurs in the browser's memory during the session. Therefore, a backend Database Management System (like MySQL or MongoDB) is not required or implemented.

### 3.4 Implementation
The application is built using React components configured with Vite. State management is handled using React Hooks (`useState`, `useRef`). The UI is strictly governed by Vanilla CSS, leveraging CSS variables for a modern theme, flexbox/grid for responsive layouts, and SVG paths accompanied by stroke-dasharray animations for the circular progress gauge.

### 3.5 Output Design
The output design is focused on actionable insights:
- **Match Score Gauge:** A circular progress indicator that animates to the calculated match percentage. Its color is conditionally rendered (Green for high, Yellow for medium, Red for low).
- **Keyword Breakdown:** Two sections displaying dynamic tags. One for "Matched Keywords" (green tags) and one for "Missing Keywords" (red tags), allowing the user to immediately identify what changes need to be made to their resume.

### 3.6 Entity-Relationship Diagram
*As the system does not utilize a centralized database, a standard ER Diagram representing database tables is omitted. The conceptual flow of data is as follows:*

`Job Description (Text)` & `Resume (File/Text)` -> `Keyword Extractor` -> `Matching Engine` -> `Result State (Score, Matches, Misses)` -> `UI Component`

---

## 4. TESTING

### 4.1 Testing
Various testing methodologies were applied to ensure stability:
- **Component Testing:** Verified that React components render successfully without crashing.
- **Functional Testing:** Tested the core extraction algorithm by passing strings with known keyword frequencies and validating the output arrays.
- **Integration Testing:** Uploaded actual PDF and DOCX files to ensure the file handlers correctly read the ArrayBuffers, convert them to text, and update the React State.
- **Usability Testing:** Implemented automatic scrolling (`window.scrollTo`) upon completing an analysis to ensure users are guided to the results pane seamlessly.

---

## 5. CONCLUSION AND FUTURE ENHANCEMENT

### 5.1 Conclusion
The Smart Resume Analyzer successfully fulfills the objective of providing a fast and simple mechanism for candidates to evaluate their resumes. By integrating robust client-side parsing libraries and a modern React interface, the application delivers immediate, private, and actionable feedback directly to the user's browser.

### 5.2 Future Scope
Future enhancements could include:
- Implementing Natural Language Processing (NLP) or integrating LLM APIs (like Gemini or OpenAI) for semantic understanding rather than strict keyword-matching.
- Generating tailored cover letters based on the matched keywords.
- Providing export features (e.g., downloading a PDF report of the analysis).

---

## 6. APPENDICES

### 6.1 Appendices
**Appendix A:** Stop Words Dictionary
The application utilizes a set of over 100 common English stop words to ensure that verbs, pronouns, and conjunctions do not skew the keyword extraction algorithm.

**Appendix B:** Required Node Modules
- `react`, `react-dom`
- `vite`
- `pdfjs-dist` (PDF extraction)
- `mammoth` (DOCX extraction)
- `lucide-react` (UI icons)

---

## 7. SAMPLE CODING

### Keyword Extraction Logic (`ResumeAnalyzer.jsx`)
```javascript
const STOP_WORDS = new Set(['about', 'above', 'after', 'again', 'against', /* ... */]);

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
    .slice(0, 25) // Take top 25 keywords
    .map(entry => entry[0]);
    
  return sortedKeywords;
}
```

### PDF Parsing Logic
```javascript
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
```
