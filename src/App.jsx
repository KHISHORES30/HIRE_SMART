import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import ResumeAnalyzer from './components/ResumeAnalyzer';
import Footer from './components/Footer';
import './index.css';

function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: '1', width: '100%' }}>
        <Hero />
        <Features />

        <section id="analyzer" style={{ padding: '6rem 0', backgroundColor: 'var(--bg-color)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Resume Matching <span style={{ color: 'var(--primary)' }}>Engine</span></h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                Paste the job description and your resume below to analyze your chances of getting hired.
              </p>
            </div>
            <ResumeAnalyzer />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default App;
