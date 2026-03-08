import React from 'react';
import { ArrowRight, Star, ArrowDown } from 'lucide-react';

export default function Hero() {
    return (
        <section id="hero" style={{
            padding: '8rem 2rem 4rem',
            textAlign: 'center',
            minHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'radial-gradient(circle at top, var(--primary-light) 0%, transparent 60%)',
        }}>
            <div style={{
                backgroundColor: 'var(--success-light)',
                color: '#065F46',
                padding: '0.5rem 1rem',
                borderRadius: '999px',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '2rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                animation: 'slideUp 0.8s ease'
            }}>
                <Star size={16} fill="#F59E0B" color="#F59E0B" />
                #1 AI Resume & ATS Analyzer
            </div>

            <h1 style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
                lineHeight: '1.1',
                fontWeight: '800',
                color: 'var(--text-main)',
                marginBottom: '1.5rem',
                maxWidth: '900px',
                animation: 'slideUp 1s ease'
            }}>
                Beat the Applicant Tracking System <span style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #EC4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>every single time.</span>
            </h1>

            <p style={{
                fontSize: '1.125rem',
                color: 'var(--text-muted)',
                maxWidth: '650px',
                margin: '0 auto 3rem',
                lineHeight: '1.6',
                animation: 'slideUp 1.2s ease'
            }}>
                Upload your resume and the job description. Our highly-advanced ATS
                algorithm instantly computes your match score and highlights missing keywords.
                Don't leave your next job to chance.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', animation: 'slideUp 1.4s ease' }}>
                <a href="#analyzer" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                    Try the Analyzer
                    <ArrowRight size={20} />
                </a>
                <a href="#features" className="btn" style={{ padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: '12px', backgroundColor: 'white', border: '1px solid var(--border)', color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    See Features
                    <ArrowDown size={20} />
                </a>
            </div>

            <div style={{ marginTop: '4rem', display: 'flex', gap: '2rem', justifyContent: 'center', opacity: '0.6', filter: 'grayscale(1)', flexWrap: 'wrap', animation: 'slideUp 1.6s ease' }}>
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/2000px-Google_2015_logo.svg.png" alt="Google" height="30" style={{ objectFit: 'contain' }} />
                <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" height="30" style={{ objectFit: 'contain' }} />
                <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" height="30" style={{ objectFit: 'contain' }} />
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>and 10,000+ others</span>
            </div>
        </section>
    );
}
