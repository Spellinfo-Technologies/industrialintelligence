import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { aiSalesApi, leadsApi } from '../../lib/internal-api';

interface Lead {
    id: string;
    name: string;
    company: string;
    industry: string;
    email: string;
}

interface MessageHistory {
    id: string;
    type: 'EMAIL' | 'WHATSAPP';
    templateKey: string;
    language: string;
    sentAt: string;
}

interface GeneratedMessage {
    subject?: string;
    body: string;
}

const AISalesWorkforce: React.FC = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [messageType, setMessageType] = useState<'email' | 'whatsapp'>('email');
    const [template, setTemplate] = useState<string>('initial_outreach');
    const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
    const [generatedMessage, setGeneratedMessage] = useState<GeneratedMessage | null>(null);
    const [history, setHistory] = useState<MessageHistory[]>([]);
    const [roiPoints, setRoiPoints] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        fetchLeads();
    }, []);

    useEffect(() => {
        if (selectedLead) {
            fetchHistory(selectedLead.id);
            fetchROI(selectedLead.industry);
        }
    }, [selectedLead]);

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const response = await leadsApi.getHot();
            setLeads((response.data || []).map((l: any) => ({
                id: l.id,
                name: l.name || l.contactName || 'Unknown',
                company: l.company || l.companyName || 'Unknown',
                industry: l.industry || 'Other',
                email: l.email || '',
            })));
        } catch (error) {
            console.error('Failed to fetch leads:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async (leadId: string) => {
        try {
            const response = await aiSalesApi.getMessageHistory(leadId);
            setHistory(response.data || []);
        } catch (error) {
            console.error('Failed to fetch history:', error);
            setHistory([]);
        }
    };

    const fetchROI = async (industry: string) => {
        try {
            const response = await aiSalesApi.getROITalkingPoints(industry);
            setRoiPoints(response.data || []);
        } catch (error) {
            console.error('Failed to fetch ROI points:', error);
            setRoiPoints([]);
        }
    };

    const generateMessage = async () => {
        if (!selectedLead) return;
        setGenerating(true);
        try {
            let response;
            if (messageType === 'email') {
                response = await aiSalesApi.generateEmail(selectedLead.id, template, language);
            } else {
                response = await aiSalesApi.generateWhatsApp(selectedLead.id, template, language);
            }
            setGeneratedMessage(response.data);
        } catch (error) {
            console.error('Failed to generate message:', error);
            setGeneratedMessage(null);
        } finally {
            setGenerating(false);
        }
    };

    const emailTemplates = [
        { key: 'initial_outreach', label: 'Initial Outreach' },
        { key: 'demo_followup', label: 'Demo Follow-up' },
        { key: 'proposal_sent', label: 'Proposal Sent' },
        { key: 'nurture', label: 'Nurture Sequence' },
    ];

    const whatsappTemplates = [
        { key: 'initial_contact', label: 'Initial Contact' },
        { key: 'demo_confirmation', label: 'Demo Confirmation' },
        { key: 'quick_checkin', label: 'Quick Check-in' },
    ];

    const templates = messageType === 'email' ? emailTemplates : whatsappTemplates;

    return (
        <div className="ai-sales-dashboard">
            <header className="page-header">
                <div>
                    <h1>🤖 AI Sales Workforce</h1>
                    <p>Generate executive-tone messages for B2B outreach</p>
                </div>
            </header>

            <div className="content-grid">
                {/* Lead Selection */}
                <section className="leads-panel">
                    <h3>🔥 Hot Leads</h3>
                    {loading ? (
                        <div className="loading"><div className="spinner" /></div>
                    ) : (
                        <div className="lead-list">
                            {leads.map(lead => (
                                <motion.div
                                    key={lead.id}
                                    className={`lead-card ${selectedLead?.id === lead.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedLead(lead)}
                                    whileHover={{ scale: 1.02 }}
                                >
                                    <span className="lead-name">{lead.name}</span>
                                    <span className="lead-company">{lead.company}</span>
                                    <span className="lead-industry">{lead.industry}</span>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Message Generator */}
                <section className="generator-panel">
                    <h3>✉️ Message Generator</h3>

                    {selectedLead ? (
                        <>
                            <div className="selected-lead-info">
                                <span>Selected: <strong>{selectedLead.name}</strong> - {selectedLead.company}</span>
                            </div>

                            <div className="controls">
                                <div className="control-group">
                                    <label>Type</label>
                                    <div className="toggle-buttons">
                                        <button className={messageType === 'email' ? 'active' : ''} onClick={() => setMessageType('email')}>📧 Email</button>
                                        <button className={messageType === 'whatsapp' ? 'active' : ''} onClick={() => setMessageType('whatsapp')}>💬 WhatsApp</button>
                                    </div>
                                </div>

                                <div className="control-group">
                                    <label>Template</label>
                                    <select value={template} onChange={(e) => setTemplate(e.target.value)}>
                                        {templates.map(t => (
                                            <option key={t.key} value={t.key}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="control-group">
                                    <label>Language</label>
                                    <select value={language} onChange={(e) => setLanguage(e.target.value as any)}>
                                        <option value="en">English</option>
                                        <option value="hi">Hindi</option>
                                        <option value="mr">Marathi</option>
                                    </select>
                                </div>

                                <button className="btn-generate" onClick={generateMessage} disabled={generating}>
                                    {generating ? 'Generating...' : '⚡ Generate Message'}
                                </button>
                            </div>

                            {generatedMessage && (
                                <div className="generated-message">
                                    {generatedMessage.subject && (
                                        <div className="message-subject">
                                            <strong>Subject:</strong> {generatedMessage.subject}
                                        </div>
                                    )}
                                    <div className="message-body">
                                        {generatedMessage.body}
                                    </div>
                                    <div className="message-actions">
                                        <button className="btn-copy" onClick={() => navigator.clipboard.writeText(generatedMessage.body)}>📋 Copy</button>
                                        <button className="btn-send">📤 Send</button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="empty-state">
                            <p>Select a lead to generate messages</p>
                        </div>
                    )}
                </section>

                {/* ROI Talking Points */}
                <section className="roi-panel">
                    <h3>💰 ROI Talking Points</h3>
                    {selectedLead && roiPoints.length > 0 ? (
                        <ul className="roi-list">
                            {roiPoints.map((point, i) => (
                                <li key={i}>{point}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="empty-state">Select a lead to see industry-specific ROI points</p>
                    )}

                    <h3>📜 Message History</h3>
                    {history.length > 0 ? (
                        <div className="history-list">
                            {history.map(h => (
                                <div key={h.id} className="history-item">
                                    <span className={`type-badge ${h.type.toLowerCase()}`}>{h.type}</span>
                                    <span className="template">{h.templateKey}</span>
                                    <span className="sent-at">{new Date(h.sentAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-state">No messages sent yet</p>
                    )}
                </section>
            </div>

            <style>{`
                .ai-sales-dashboard {
                    padding: 2rem;
                    background: hsl(0 0% 2%);
                    min-height: 100vh;
                    color: #fff;
                }
                .page-header {
                    margin-bottom: 2rem;
                }
                .page-header h1 {
                    font-size: 1.75rem;
                    color: hsl(47 98% 50%);
                    margin: 0;
                }
                .page-header p {
                    color: #888;
                    margin: 0.25rem 0 0;
                }
                .content-grid {
                    display: grid;
                    grid-template-columns: 280px 1fr 320px;
                    gap: 1.5rem;
                }
                section {
                    background: hsl(0 0% 6%);
                    border: 1px solid hsl(0 0% 15%);
                    border-radius: 12px;
                    padding: 1.25rem;
                }
                section h3 {
                    margin: 0 0 1rem;
                    font-size: 1rem;
                    color: hsl(47 98% 50%);
                }
                .lead-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    max-height: 500px;
                    overflow-y: auto;
                }
                .lead-card {
                    padding: 0.75rem;
                    background: hsl(0 0% 8%);
                    border: 1px solid hsl(0 0% 15%);
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .lead-card:hover {
                    border-color: hsl(47 98% 50% / 0.5);
                }
                .lead-card.selected {
                    border-color: hsl(47 98% 50%);
                    background: hsl(47 98% 50% / 0.1);
                }
                .lead-name {
                    display: block;
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }
                .lead-company {
                    display: block;
                    font-size: 0.85rem;
                    color: #888;
                }
                .lead-industry {
                    display: inline-block;
                    font-size: 0.75rem;
                    padding: 0.2rem 0.5rem;
                    background: hsl(47 98% 50% / 0.2);
                    color: hsl(47 98% 50%);
                    border-radius: 4px;
                    margin-top: 0.5rem;
                }
                .selected-lead-info {
                    padding: 0.75rem;
                    background: hsl(47 98% 50% / 0.1);
                    border-radius: 8px;
                    margin-bottom: 1rem;
                }
                .controls {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .control-group label {
                    display: block;
                    font-size: 0.85rem;
                    color: #888;
                    margin-bottom: 0.5rem;
                }
                .toggle-buttons {
                    display: flex;
                    gap: 0.5rem;
                }
                .toggle-buttons button {
                    flex: 1;
                    padding: 0.6rem;
                    background: hsl(0 0% 10%);
                    border: 1px solid hsl(0 0% 20%);
                    border-radius: 8px;
                    color: #fff;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .toggle-buttons button.active {
                    background: hsl(47 98% 50%);
                    color: #000;
                    border-color: hsl(47 98% 50%);
                }
                select {
                    width: 100%;
                    padding: 0.6rem;
                    background: hsl(0 0% 10%);
                    border: 1px solid hsl(0 0% 20%);
                    border-radius: 8px;
                    color: #fff;
                }
                .btn-generate {
                    padding: 0.75rem;
                    background: hsl(47 98% 50%);
                    color: #000;
                    font-weight: 600;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-generate:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 20px hsl(47 98% 50% / 0.3);
                }
                .btn-generate:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                .generated-message {
                    margin-top: 1.5rem;
                    padding: 1rem;
                    background: hsl(0 0% 8%);
                    border: 1px solid hsl(0 0% 20%);
                    border-radius: 8px;
                }
                .message-subject {
                    padding-bottom: 0.75rem;
                    margin-bottom: 0.75rem;
                    border-bottom: 1px solid hsl(0 0% 15%);
                }
                .message-body {
                    white-space: pre-wrap;
                    line-height: 1.6;
                    font-size: 0.9rem;
                }
                .message-actions {
                    display: flex;
                    gap: 0.5rem;
                    margin-top: 1rem;
                }
                .message-actions button {
                    padding: 0.5rem 1rem;
                    border-radius: 6px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-copy {
                    background: hsl(0 0% 15%);
                    border: 1px solid hsl(0 0% 25%);
                    color: #fff;
                }
                .btn-send {
                    background: hsl(142 76% 36%);
                    border: none;
                    color: #fff;
                }
                .roi-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }
                .roi-list li {
                    padding: 0.5rem 0;
                    border-bottom: 1px solid hsl(0 0% 12%);
                    font-size: 0.9rem;
                }
                .roi-list li::before {
                    content: "✓ ";
                    color: hsl(142 76% 36%);
                }
                .history-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .history-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem;
                    background: hsl(0 0% 8%);
                    border-radius: 6px;
                    font-size: 0.85rem;
                }
                .type-badge {
                    padding: 0.2rem 0.5rem;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
                .type-badge.email {
                    background: hsl(200 80% 50% / 0.2);
                    color: hsl(200 80% 60%);
                }
                .type-badge.whatsapp {
                    background: hsl(142 76% 36% / 0.2);
                    color: hsl(142 76% 46%);
                }
                .empty-state {
                    color: #666;
                    text-align: center;
                    padding: 2rem;
                }
                .loading {
                    display: flex;
                    justify-content: center;
                    padding: 2rem;
                }
                .spinner {
                    width: 32px;
                    height: 32px;
                    border: 3px solid hsl(0 0% 20%);
                    border-top-color: hsl(47 98% 50%);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default AISalesWorkforce;
