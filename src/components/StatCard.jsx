import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'var(--primary)', isGauge = false }) {
    return (
        <div style={{
            padding: '1.5rem',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem'
        }}>
            <div style={{
                backgroundColor: `${color}15`, // append 15 for low opacity hex
                padding: '1rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: color
            }}>
                {Icon && <Icon size={28} />}
            </div>

            <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {title}
                </h4>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-main)', lineHeight: 1 }}>
                        {value}
                    </span>
                    {isGauge && <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '500' }}>%</span>}
                </div>

                {subtitle && (
                    <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}
