import React from 'react';
import { Target, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
    return (
        <footer style={{ backgroundColor: 'var(--text-main)', color: 'white', padding: '4rem 2rem 2rem' }}>
            <div className="container">
                <div className="grid-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '2rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between' }}>

                    <div style={{ flex: '1 1 300px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                            <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #EC4899 100%)', padding: '0.5rem', borderRadius: '12px', color: 'white', display: 'inline-flex' }}>
                                <Target size={24} />
                            </div>
                            <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>Hire<span style={{ color: 'var(--primary)' }}>Smart</span></span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '300px', marginBottom: '1.5rem' }}>
                            The #1 AI-powered Applicant Tracking System parser and resume matcher designed for modern job seekers.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <a href="#" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}><Twitter size={20} /></a>
                            <a href="#" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}><Github size={20} /></a>
                            <a href="#" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}><Linkedin size={20} /></a>
                        </div>
                    </div>

                    <div style={{ flex: '1 1 200px', display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
                        <div>
                            <h4 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>Product</h4>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>
                                <li><a href="#analyzer" style={{ color: 'inherit', textDecoration: 'none' }}>ATS Analyzer</a></li>
                                <li><a href="#features" style={{ color: 'inherit', textDecoration: 'none' }}>Features</a></li>
                                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Pricing</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>Company</h4>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>
                                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>About</a></li>
                                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Blog</a></li>
                                <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy Policy</a></li>
                            </ul>
                        </div>
                    </div>

                </div>

                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem' }}>
                    By <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>HireSmart</span> © {new Date().getFullYear()} All rights reserved.
                </div>
            </div>
        </footer>
    );
}
