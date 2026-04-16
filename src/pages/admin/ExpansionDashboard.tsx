import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { expansionApi } from '../../lib/internal-api';

interface ExpansionSignal {
    type: string;
    description: string;
    score: number;
    evidence: string[];
}

interface ExpansionOpportunity {
    companyId: string;
    companyName: string;
    industry: string;
    currentTier: string;
    signals: ExpansionSignal[];
    totalScore: number;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    recommendation: string;
    suggestedActions: string[];
    estimatedExpansionValue: number;
    analysisDate: string;
}

interface ExpansionMetrics {
    totalOpportunities: number;
    criticalCount: number;
    highCount: number;
    totalPotentialValue: number;
    successfulUpsells: number;
    pendingUpsells: number;
}

const ExpansionDashboard: React.FC = () => {
    const [opportunities, setOpportunities] = useState<ExpansionOpportunity[]>([]);
    const [metrics, setMetrics] = useState<ExpansionMetrics | null>(null);
    const [filter, setFilter] = useState<'all' | 'critical' | 'high'>('all');
    const [loading, setLoading] = useState(true);
    const [selectedOpp, setSelectedOpp] = useState<ExpansionOpportunity | null>(null);

    // Modal states
    const [showUpsellModal, setShowUpsellModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Upsell form
    const [upsellForm, setUpsellForm] = useState({
        type: 'UPSELL',
        product: '',
        value: 0,
        notes: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [oppsRes, metricsRes] = await Promise.all([
                expansionApi.getOpportunities(),
                expansionApi.getMetrics(),
            ]);

            const rawOpps = oppsRes.data;
            const oppsArray = Array.isArray(rawOpps) ? rawOpps : (rawOpps?.opportunities || rawOpps?.data || []);
            setOpportunities(oppsArray);
            setMetrics(metricsRes.data);
        } catch (error) {
            console.error('Failed to fetch expansion data:', error);
            setOpportunities([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredOpps = filter === 'all'
        ? opportunities
        : opportunities.filter(o => o.priority === filter.toUpperCase());

    const formatCurrency = (value: number) => {
        if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
        return `₹${value.toLocaleString('en-IN')}`;
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'CRITICAL': return '#ef4444';
            case 'HIGH': return '#f97316';
            case 'MEDIUM': return '#eab308';
            default: return '#22c55e';
        }
    };

    const handleFollowUp = async (companyId: string) => {
        try {
            await expansionApi.createFollowUp(companyId);
            showToast('Follow-up task created!', 'success');
        } catch {
            showToast('Failed to create follow-up', 'error');
        }
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const openUpsellModal = (opp: ExpansionOpportunity) => {
        setSelectedOpp(opp);
        setUpsellForm({ type: 'UPSELL', product: '', value: opp.estimatedExpansionValue, notes: '' });
        setShowUpsellModal(true);
    };

    const handleCreateUpsell = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOpp) return;
        setSubmitting(true);
        try {
            await expansionApi.createUpsell(selectedOpp.companyId, upsellForm);
            showToast(`Upsell created for ${selectedOpp.companyName}`, 'success');
            setShowUpsellModal(false);
            fetchData();
        } catch {
            showToast('Failed to create upsell', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="expansion-dashboard loading">
                <div className="spinner" />
                <p>Analyzing expansion signals...</p>
            </div>
        );
    }

    return (
        <div className="expansion-dashboard">
            <header className="page-header">
                <div>
                    <h1>📈 Expansion Revenue Engine</h1>
                    <p>Detect upsell opportunities and expansion signals</p>
                </div>
            </header>

            {toast && (
                <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
            )}

            {/* Metrics Overview */}
            {metrics && (
                <div className="metrics-grid">
                    <motion.div className="metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <span className="label">Total Opportunities</span>
                        <span className="value">{metrics.totalOpportunities}</span>
                    </motion.div>
                    <motion.div className="metric-card critical" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <span className="label">Critical</span>
                        <span className="value">{metrics.criticalCount}</span>
                    </motion.div>
                    <motion.div className="metric-card high" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <span className="label">High Priority</span>
                        <span className="value">{metrics.highCount}</span>
                    </motion.div>
                    <motion.div className="metric-card primary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <span className="label">Potential Value</span>
                        <span className="value">{formatCurrency(metrics.totalPotentialValue)}</span>
                    </motion.div>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="filter-tabs">
                <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                <button className={filter === 'critical' ? 'active' : ''} onClick={() => setFilter('critical')}>🔴 Critical</button>
                <button className={filter === 'high' ? 'active' : ''} onClick={() => setFilter('high')}>🟠 High</button>
            </div>

            {/* Opportunities List + Detail */}
            <div className="content-grid">
                <div className="opportunities-list">
                    {filteredOpps.length === 0 ? (
                        <div className="empty-state">
                            <p>No expansion opportunities detected</p>
                        </div>
                    ) : (
                        filteredOpps.map(opp => (
                            <motion.div
                                key={opp.companyId}
                                className={`opportunity-card ${selectedOpp?.companyId === opp.companyId ? 'selected' : ''}`}
                                onClick={() => setSelectedOpp(opp)}
                                whileHover={{ scale: 1.01 }}
                            >
                                <div className="opp-header">
                                    <span className="company-name">{opp.companyName}</span>
                                    <span className="priority-badge" style={{ background: getPriorityColor(opp.priority) }}>{opp.priority}</span>
                                </div>
                                <div className="opp-meta">
                                    <span className="industry">{opp.industry}</span>
                                    <span className="tier">{opp.currentTier}</span>
                                </div>
                                <div className="opp-value">
                                    <span className="label">Est. Value:</span>
                                    <span className="value">{formatCurrency(opp.estimatedExpansionValue)}</span>
                                </div>
                                <div className="signal-count">
                                    {opp.signals.length} signal{opp.signals.length !== 1 ? 's' : ''} detected
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Detail Panel */}
                <div className="detail-panel">
                    {selectedOpp ? (
                        <>
                            <h3>{selectedOpp.companyName}</h3>
                            <p className="recommendation">{selectedOpp.recommendation}</p>

                            <div className="section">
                                <h4>📊 Expansion Signals</h4>
                                <div className="signals-list">
                                    {selectedOpp.signals.map((signal, i) => (
                                        <div key={i} className="signal-item">
                                            <div className="signal-header">
                                                <span className="signal-type">{signal.type.replace(/_/g, ' ')}</span>
                                                <span className="signal-score">+{signal.score}</span>
                                            </div>
                                            <p className="signal-desc">{signal.description}</p>
                                            {signal.evidence.length > 0 && (
                                                <ul className="evidence">
                                                    {signal.evidence.map((e, j) => <li key={j}>{e}</li>)}
                                                </ul>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="section">
                                <h4>📝 Suggested Actions</h4>
                                <ul className="actions-list">
                                    {selectedOpp.suggestedActions.map((action, i) => (
                                        <li key={i}>{action}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="detail-actions">
                                <button className="btn-secondary" onClick={() => handleFollowUp(selectedOpp.companyId)}>
                                    📞 Create Follow-up
                                </button>
                                <button className="btn-primary" onClick={() => openUpsellModal(selectedOpp)}>
                                    💰 Create Upsell Deal
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">
                            <p>Select an opportunity to view details</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Upsell Modal */}
            {showUpsellModal && selectedOpp && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Create Upsell Deal</h2>
                            <button onClick={() => setShowUpsellModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateUpsell}>
                            <div className="customer-info">
                                <strong>{selectedOpp.companyName}</strong>
                                <span>Current Tier: {selectedOpp.currentTier}</span>
                            </div>
                            <div className="form-group">
                                <label>Type</label>
                                <select value={upsellForm.type} onChange={e => setUpsellForm(p => ({ ...p, type: e.target.value }))}>
                                    <option value="UPSELL">Upsell (Same Product)</option>
                                    <option value="CROSS_SELL">Cross-Sell (New Product)</option>
                                    <option value="EXPANSION">Expansion (More Seats/Usage)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Product/Module</label>
                                <input value={upsellForm.product} onChange={e => setUpsellForm(p => ({ ...p, product: e.target.value }))} required placeholder="e.g., Premium Analytics Module" />
                            </div>
                            <div className="form-group">
                                <label>Estimated Value (₹)</label>
                                <input type="number" value={upsellForm.value || ''} onChange={e => setUpsellForm(p => ({ ...p, value: Number(e.target.value) }))} required min={0} />
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea value={upsellForm.notes} onChange={e => setUpsellForm(p => ({ ...p, notes: e.target.value }))} placeholder="Additional context..." />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowUpsellModal(false)}>Cancel</button>
                                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create Upsell'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .expansion-dashboard {
                    padding: 2rem;
                    background: hsl(0 0% 2%);
                    min-height: 100vh;
                    color: #fff;
                }
                .expansion-dashboard.loading {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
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
                .metrics-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                }
                .metric-card {
                    background: hsl(0 0% 6%);
                    border: 1px solid hsl(0 0% 15%);
                    border-radius: 12px;
                    padding: 1.25rem;
                    display: flex;
                    flex-direction: column;
                }
                .metric-card .label {
                    font-size: 0.85rem;
                    color: #888;
                }
                .metric-card .value {
                    font-size: 1.75rem;
                    font-weight: 700;
                    margin-top: 0.5rem;
                }
                .metric-card.primary {
                    border-color: hsl(47 98% 50% / 0.3);
                }
                .metric-card.primary .value {
                    color: hsl(47 98% 50%);
                }
                .metric-card.critical .value {
                    color: #ef4444;
                }
                .metric-card.high .value {
                    color: #f97316;
                }
                .filter-tabs {
                    display: flex;
                    gap: 0.5rem;
                    margin-bottom: 1.5rem;
                }
                .filter-tabs button {
                    padding: 0.5rem 1rem;
                    background: hsl(0 0% 10%);
                    border: 1px solid hsl(0 0% 20%);
                    border-radius: 8px;
                    color: #888;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .filter-tabs button.active {
                    background: hsl(47 98% 50%);
                    color: #000;
                    border-color: hsl(47 98% 50%);
                }
                .content-grid {
                    display: grid;
                    grid-template-columns: 400px 1fr;
                    gap: 1.5rem;
                }
                .opportunities-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    max-height: 600px;
                    overflow-y: auto;
                }
                .opportunity-card {
                    background: hsl(0 0% 6%);
                    border: 1px solid hsl(0 0% 15%);
                    border-radius: 12px;
                    padding: 1rem;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .opportunity-card:hover {
                    border-color: hsl(47 98% 50% / 0.5);
                }
                .opportunity-card.selected {
                    border-color: hsl(47 98% 50%);
                    background: hsl(47 98% 50% / 0.05);
                }
                .opp-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.5rem;
                }
                .company-name {
                    font-weight: 600;
                    font-size: 1rem;
                }
                .priority-badge {
                    padding: 0.2rem 0.6rem;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: #fff;
                }
                .opp-meta {
                    display: flex;
                    gap: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .industry, .tier {
                    font-size: 0.8rem;
                    padding: 0.2rem 0.5rem;
                    background: hsl(0 0% 12%);
                    border-radius: 4px;
                    color: #888;
                }
                .opp-value {
                    font-size: 0.9rem;
                    margin-bottom: 0.5rem;
                }
                .opp-value .label {
                    color: #888;
                }
                .opp-value .value {
                    color: hsl(47 98% 50%);
                    font-weight: 600;
                }
                .signal-count {
                    font-size: 0.8rem;
                    color: #666;
                }
                .detail-panel {
                    background: hsl(0 0% 6%);
                    border: 1px solid hsl(0 0% 15%);
                    border-radius: 12px;
                    padding: 1.5rem;
                }
                .detail-panel h3 {
                    margin: 0 0 0.5rem;
                    color: hsl(47 98% 50%);
                }
                .recommendation {
                    color: #aaa;
                    margin-bottom: 1.5rem;
                    padding-bottom: 1rem;
                    border-bottom: 1px solid hsl(0 0% 12%);
                }
                .section {
                    margin-bottom: 1.5rem;
                }
                .section h4 {
                    margin: 0 0 0.75rem;
                    font-size: 0.95rem;
                }
                .signals-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .signal-item {
                    padding: 0.75rem;
                    background: hsl(0 0% 8%);
                    border-radius: 8px;
                }
                .signal-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 0.25rem;
                }
                .signal-type {
                    font-weight: 600;
                    font-size: 0.9rem;
                    text-transform: capitalize;
                }
                .signal-score {
                    color: hsl(142 76% 46%);
                    font-weight: 600;
                }
                .signal-desc {
                    font-size: 0.85rem;
                    color: #888;
                    margin: 0;
                }
                .evidence {
                    margin: 0.5rem 0 0;
                    padding-left: 1.5rem;
                    font-size: 0.8rem;
                    color: #666;
                }
                .actions-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }
                .actions-list li {
                    padding: 0.5rem 0;
                    border-bottom: 1px solid hsl(0 0% 10%);
                    font-size: 0.9rem;
                }
                .actions-list li::before {
                    content: "→ ";
                    color: hsl(47 98% 50%);
                }
                .detail-actions {
                    margin-top: 1.5rem;
                    padding-top: 1rem;
                    border-top: 1px solid hsl(0 0% 12%);
                }
                .btn-primary {
                    padding: 0.75rem 1.5rem;
                    background: hsl(47 98% 50%);
                    color: #000;
                    font-weight: 600;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 20px hsl(47 98% 50% / 0.3);
                }
                .empty-state {
                    color: #666;
                    text-align: center;
                    padding: 3rem;
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid hsl(0 0% 20%);
                    border-top-color: hsl(47 98% 50%);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .btn-secondary { padding: 0.75rem 1.5rem; background: hsl(0 0% 10%); border: 1px solid hsl(0 0% 30%); color: #888; font-weight: 600; border-radius: 8px; cursor: pointer; }
                .btn-secondary:hover { background: hsl(0 0% 15%); }

                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
                .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 450px; max-height: 90vh; overflow-y: auto; }
                .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
                .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
                .modal-header button { background: none; border: none; color: #888; font-size: 1.5rem; cursor: pointer; }
                .modal form { padding: 1.5rem; }
                .customer-info { background: hsl(47 98% 50% / 0.05); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
                .customer-info strong { display: block; font-size: 1.125rem; color: #fff; }
                .customer-info span { font-size: 0.875rem; color: #888; }
                .form-group { margin-bottom: 1.25rem; }
                .form-group label { display: block; font-size: 0.8rem; color: #888; margin-bottom: 0.5rem; text-transform: uppercase; }
                .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: #fff; font-size: 0.9rem; }
                .form-group textarea { min-height: 70px; resize: vertical; }
                .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
                .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
                .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: #888; }
                .btn-submit { background: hsl(47 98% 50%); border: none; color: #000; }
            `}</style>
        </div>
    );
};

export default ExpansionDashboard;
