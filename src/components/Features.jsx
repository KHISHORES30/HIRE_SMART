import React from 'react';
import { Target, FileSearch, Zap, ShieldCheck, FileCheck, CheckCircle } from 'lucide-react';

export default function Features() {
    const featurize = [
        {
            title: 'Analyze Keyword Match',
            desc: 'Compare your resume directly with Job Descriptions instantly.',
            icon: <Target size={28} color="var(--primary)" />
        },
        {
            title: 'Instant Scoring',
            desc: 'Get an accurate match score in percentages within seconds.',
            icon: <Zap size={28} color="#F59E0B" />
        },
        {
            title: 'Actionable Insights',
            desc: 'Discover missing keywords that are holding you back.',
            icon: <FileSearch size={28} color="#10B981" />
        },
        {
            title: 'ATS Friendly',
            desc: 'Optimized algorithm mimicking popular HR Applicant Tracking Systems.',
            icon: <ShieldCheck size={28} color="#3B82F6" />
        }
    ];

    return (
        <section id="features" style={{
            padding: '4rem 2rem',
            backgroundColor: 'white',
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)'
        }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                        Outsmart the <span style={{ color: 'var(--primary)' }}>System</span>
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                        Over 75% of resumes are rejected by ATS before a human even sees them.
                        Ensure yours isn't one of them with our smart analysis engine.
                    </p>
                </div>

                <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                    {featurize.map((feature, i) => (
                        <div key={i} className="card" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '1rem',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            cursor: 'pointer'
                        }}
                            onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)'; }}
                            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)'; }}
                        >
                            <div style={{
                                backgroundColor: 'var(--bg-color)',
                                padding: '1rem',
                                borderRadius: '12px',
                                display: 'inline-flex'
                            }}>
                                {feature.icon}
                            </div>
                            <h3 style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>{feature.title}</h3>
                            <p style={{ color: 'var(--text-muted)' }}>{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
