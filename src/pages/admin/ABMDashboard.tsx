import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { abmApi } from '../../lib/internal-api';

interface Industry {
    id: string;
    name: string;
    leadCount: number;
}

interface Template {
    industry: string;
    emailTemplate: string;
    linkedInTemplate: string;
    coldCallScript: string;
}

const ABMDashboard: React.FC = () => {
    const [industries, setIndustries] = useState<Industry[]>([]);
    const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
    const [template, setTemplate] = useState<Template | null>(null);
    const [demoScript, setDemoScript] = useState<string | null>(null);
    const [objections, setObjections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [contentLoading, setContentLoading] = useState(false);

    // Toast
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchIndustries();
    }, []);

    const fetchIndustries = async () => {
        setLoading(true);
        try {
            const response = await abmApi.getIndustries();
            const raw = response.data;
            const arr = Array.isArray(raw) ? raw : (raw?.industries || raw?.data || []);
            setIndustries(arr.map((i: any) => ({
                id: i.id || i.name,
                name: i.name || i.industry || 'Unknown',
                leadCount: i.leadCount || i._count?.leads || 0,
            })));
        } catch (error) {
            console.error('Failed to fetch industries:', error);
            setIndustries([]);
        } finally {
            setLoading(false);
        }
    };

    const loadIndustryContent = async (industry: string) => {
        setSelectedIndustry(industry);
        setContentLoading(true);
        try {
            const [templateRes, scriptRes, objectionsRes] = await Promise.all([
                abmApi.getTemplate(industry),
                abmApi.getDemoScript(industry),
                abmApi.getObjections(industry),
            ]);
            setTemplate(templateRes.data);
            setDemoScript(typeof scriptRes.data === 'string' ? scriptRes.data : scriptRes.data?.script || '');
            const rawObj = objectionsRes.data;
            setObjections(Array.isArray(rawObj) ? rawObj : (rawObj?.objections || []));
        } catch (error) {
            console.error('Failed to load ABM content:', error);
            showToast('Failed to load content', 'error');
        } finally {
            setContentLoading(false);
        }
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!', 'success');
    };

    return (
        <div className="abm-dashboard">
            <header className="page-header">
                <div>
                    <h1>🎯 ABM Playbooks</h1>
                    <p>Industry-specific templates and sales playbooks</p>
                </div>
            </header>

            {toast && (
                <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
            )}

            <div className="abm-layout">
                {/* Industries List */}
                <div className="industries-panel">
                    <h2>Industries</h2>
                    {loading ? (
                        <div className="loading-small"><div className="spinner-small"></div></div>
                    ) : (
                        <div className="industry-list">
                            {industries.map(ind => (
                                <motion.button
                                    key={ind.id}
                                    className={`industry-item ${selectedIndustry === ind.name ? 'active' : ''}`}
                                    onClick={() => loadIndustryContent(ind.name)}
                                    whileHover={{ x: 4 }}
                                >
                                    <span className="name">{ind.name}</span>
                                    <span className="count">{ind.leadCount} leads</span>
                                </motion.button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Content Panel */}
                <div className="content-panel">
                    {!selectedIndustry ? (
                        <div className="empty-state">
                            <span className="icon">👈</span>
                            <p>Select an industry to view playbooks</p>
                        </div>
                    ) : contentLoading ? (
                        <div className="loading"><div className="spinner"></div></div>
                    ) : (
                        <div className="content-sections">
                            {/* Email Template */}
                            {template?.emailTemplate && (
                                <div className="content-card">
                                    <div className="card-header">
                                        <h3>📧 Email Template</h3>
                                        <button className="copy-btn" onClick={() => copyToClipboard(template.emailTemplate)}>Copy</button>
                                    </div>
                                    <pre className="content-text">{template.emailTemplate}</pre>
                                </div>
                            )}

                            {/* LinkedIn Template */}
                            {template?.linkedInTemplate && (
                                <div className="content-card">
                                    <div className="card-header">
                                        <h3>💼 LinkedIn Template</h3>
                                        <button className="copy-btn" onClick={() => copyToClipboard(template.linkedInTemplate)}>Copy</button>
                                    </div>
                                    <pre className="content-text">{template.linkedInTemplate}</pre>
                                </div>
                            )}

                            {/* Demo Script */}
                            {demoScript && (
                                <div className="content-card">
                                    <div className="card-header">
                                        <h3>🎥 Demo Script</h3>
                                        <button className="copy-btn" onClick={() => copyToClipboard(demoScript)}>Copy</button>
                                    </div>
                                    <pre className="content-text">{demoScript}</pre>
                                </div>
                            )}

                            {/* Objection Handling */}
                            {objections.length > 0 && (
                                <div className="content-card">
                                    <div className="card-header">
                                        <h3>🛡️ Objection Handling</h3>
                                    </div>
                                    <div className="objections-list">
                                        {objections.map((obj, i) => (
                                            <div key={i} className="objection-item">
                                                <div className="objection">💬 "{obj.objection}"</div>
                                                <div className="response">✅ {obj.response}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .abm-dashboard { min-height: 100vh; background: hsl(0 0% 2%); background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%); color: #fff; padding: 2rem; }
                .page-header { margin-bottom: 2rem; }
                .page-header h1 { font-size: 1.75rem; font-weight: 700; margin: 0; background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .page-header p { color: hsl(45 5% 45%); margin: 0; }
                .abm-layout { display: grid; grid-template-columns: 280px 1fr; gap: 2rem; }
                .industries-panel { background: hsl(0 0% 4%); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 12px; padding: 1.5rem; height: fit-content; }
                .industries-panel h2 { font-size: 1rem; color: hsl(45 5% 55%); margin: 0 0 1rem; }
                .industry-list { display: flex; flex-direction: column; gap: 0.5rem; }
                .industry-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.05); border-radius: 8px; cursor: pointer; text-align: left; color: hsl(45 10% 96%); width: 100%; }
                .industry-item:hover { border-color: hsl(47 98% 50% / 0.2); }
                .industry-item.active { background: hsl(47 98% 50% / 0.1); border-color: hsl(47 98% 50% / 0.3); }
                .industry-item .name { font-weight: 500; }
                .industry-item .count { font-size: 0.75rem; color: hsl(45 5% 45%); }
                .content-panel { min-height: 400px; }
                .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; color: hsl(45 5% 45%); }
                .empty-state .icon { font-size: 3rem; margin-bottom: 1rem; }
                .content-sections { display: flex; flex-direction: column; gap: 1.5rem; }
                .content-card { background: hsl(0 0% 4%); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 12px; overflow: hidden; }
                .card-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; background: hsl(0 0% 6%); border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
                .card-header h3 { margin: 0; font-size: 1rem; color: hsl(47 98% 50%); }
                .copy-btn { background: hsl(47 98% 50%); border: none; padding: 0.4rem 0.8rem; border-radius: 4px; color: hsl(0 0% 2%); font-weight: 600; cursor: pointer; font-size: 0.75rem; }
                .content-text { padding: 1.25rem; margin: 0; font-family: inherit; font-size: 0.875rem; color: hsl(45 10% 90%); white-space: pre-wrap; line-height: 1.6; }
                .objections-list { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
                .objection-item { background: hsl(0 0% 6%); padding: 1rem; border-radius: 8px; }
                .objection { font-style: italic; color: hsl(1 82% 65%); margin-bottom: 0.5rem; }
                .response { color: hsl(142 76% 45%); }
                .loading, .loading-small { display: flex; justify-content: center; padding: 2rem; }
                .spinner, .spinner-small { border: 3px solid hsl(47 98% 50% / 0.2); border-top-color: hsl(47 98% 50%); border-radius: 50%; animation: spin 1s linear infinite; }
                .spinner { width: 40px; height: 40px; }
                .spinner-small { width: 24px; height: 24px; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default ABMDashboard;
