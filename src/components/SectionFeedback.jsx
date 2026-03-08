import React from 'react';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export default function SectionFeedback({ feedback, industryKeywords }) {
    if ((!feedback || feedback.length === 0) && (!industryKeywords || industryKeywords.length === 0)) return null;

    return (
        <div style={{ marginTop: '2rem', borderTop: '2px solid var(--border)', paddingTop: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                Detailed Feedback
            </h3>

            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr' }}>
                {feedback && feedback.map((item, index) => (
                    <div key={index} style={{
                        padding: '1.25rem',
                        borderRadius: '8px',
                        backgroundColor: item.type === 'error' ? '#FEF2F2' : item.type === 'warning' ? '#FFFBEB' : '#F0FDF4',
                        borderLeft: `4px solid ${item.type === 'error' ? '#EF4444' : item.type === 'warning' ? '#F59E0B' : '#10B981'}`,
                        display: 'flex',
                        gap: '1rem',
                        alignItems: 'flex-start'
                    }}>
                        <div style={{ marginTop: '2px' }}>
                            {item.type === 'error' ? <AlertCircle color="#EF4444" size={20} /> :
                                item.type === 'warning' ? <Info color="#F59E0B" size={20} /> :
                                    <CheckCircle color="#10B981" size={20} />}
                        </div>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.05rem' }}>{item.title}</h4>
                                <span style={{ fontSize: '0.75rem', backgroundColor: '#E5E7EB', padding: '2px 8px', borderRadius: '12px', color: '#4B5563', fontWeight: '500' }}>
                                    {item.category} • {item.section}
                                </span>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>{item.message}</p>
                        </div>
                    </div>
                ))}

                {industryKeywords && industryKeywords.length > 0 && (
                    <div style={{
                        padding: '1.25rem',
                        borderRadius: '8px',
                        backgroundColor: '#EFF6FF',
                        borderLeft: '4px solid #3B82F6',
                        marginTop: '0.5rem'
                    }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
                            <Info color="#3B82F6" size={20} />
                            Industry Keywords Suggested
                        </h4>
                        <p style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                            Based on the content of your resume, we suggest considering these common industry keywords if they apply to your experience:
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {industryKeywords.map((kw, i) => (
                                <span key={i} style={{ backgroundColor: '#DBEAFE', color: '#1D4ED8', padding: '4px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: '500' }}>
                                    {kw}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
