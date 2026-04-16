import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { crmApi } from '../../lib/internal-api';

interface Company {
    id: string;
    name: string;
    industry: string;
    status: string;
    owner: string;
    dealsCount: number;
    totalValue: number;
    lastActivity: string;
}

interface Deal {
    id: string;
    title: string;
    companyName: string;
    value: number;
    stage: string;
    probability: number;
    expectedClose: string;
}

interface PipelineStats {
    stages: Record<string, { count: number; value: number }>;
    totalValue: number;
    weightedValue: number;
}

const CRMDashboard: React.FC = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [deals, setDeals] = useState<Deal[]>([]);
    const [pipelineStats, setPipelineStats] = useState<PipelineStats | null>(null);
    const [view, setView] = useState<'companies' | 'pipeline'>('pipeline');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [showDealModal, setShowDealModal] = useState(false);
    const [showEditCompanyModal, setShowEditCompanyModal] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Company form state
    const [companyForm, setCompanyForm] = useState({
        name: '',
        industry: '',
        status: 'PROSPECT',
        email: '',
        phone: '',
        website: '',
    });

    // Deal form state
    const [dealForm, setDealForm] = useState({
        title: '',
        companyId: '',
        value: 0,
        stage: 'LEAD',
        probability: 20,
        expectedClose: '',
    });

    useEffect(() => {
        fetchCRMData();
    }, []);

    const fetchCRMData = async () => {
        try {
            const [companiesRes, dealsRes, pipelineRes] = await Promise.all([
                crmApi.getCompanies(),
                crmApi.getDeals(),
                crmApi.getPipeline(),
            ]);

            // Transform companies
            const rawCompanies = companiesRes.data;
            const companiesArray = Array.isArray(rawCompanies) ? rawCompanies : (rawCompanies?.companies || rawCompanies?.data || []);
            setCompanies(companiesArray.map((c: any) => ({
                id: c.id,
                name: c.name || c.companyName || 'Unknown',
                industry: c.industry || 'Other',
                status: c.status || 'PROSPECT',
                owner: c.assignedTo || 'Unassigned',
                dealsCount: c.dealsCount || c._count?.deals || 0,
                totalValue: c.totalValue || 0,
                lastActivity: c.lastActivity || c.updatedAt,
            })));

            // Transform deals
            const rawDeals = dealsRes.data;
            const dealsArray = Array.isArray(rawDeals) ? rawDeals : (rawDeals?.deals || rawDeals?.data || []);
            setDeals(dealsArray.map((d: any) => ({
                id: d.id,
                title: d.title || d.name || 'Untitled Deal',
                companyName: d.company?.name || d.companyName || 'Unknown',
                value: d.value || d.amount || 0,
                stage: d.stage || 'LEAD',
                probability: d.probability || 20,
                expectedClose: d.expectedClose || d.closeDate,
            })));

            setPipelineStats(pipelineRes.data);
        } catch (error) {
            console.error('Failed to fetch CRM data:', error);
            setCompanies([]);
            setDeals([]);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleCreateCompany = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await crmApi.createCompany(companyForm);
            showToast('Company created successfully', 'success');
            setShowCompanyModal(false);
            setCompanyForm({ name: '', industry: '', status: 'PROSPECT', email: '', phone: '', website: '' });
            fetchCRMData();
        } catch {
            showToast('Failed to create company', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCreateDeal = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await crmApi.createDeal(dealForm);
            showToast('Deal created successfully', 'success');
            setShowDealModal(false);
            setDealForm({ title: '', companyId: '', value: 0, stage: 'LEAD', probability: 20, expectedClose: '' });
            fetchCRMData();
        } catch {
            showToast('Failed to create deal', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const openEditCompanyModal = (company: Company) => {
        setEditingCompany(company);
        setShowEditCompanyModal(true);
    };

    const handleUpdateCompany = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCompany) return;
        setSubmitting(true);
        try {
            await crmApi.updateCompany(editingCompany.id, {
                name: editingCompany.name,
                industry: editingCompany.industry,
                status: editingCompany.status,
            });
            showToast('Company updated successfully', 'success');
            setShowEditCompanyModal(false);
            setEditingCompany(null);
            fetchCRMData();
        } catch {
            showToast('Failed to update company', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCompany = async (companyId: string) => {
        if (!confirm('Are you sure you want to delete this company?')) return;
        try {
            await crmApi.deleteCompany(companyId);
            showToast('Company deleted', 'success');
            fetchCRMData();
        } catch {
            showToast('Failed to delete company', 'error');
        }
    };

    const formatCurrency = (value: number) => {
        if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
        return `₹${value.toLocaleString('en-IN')}`;
    };

    const stages = ['LEAD', 'QUALIFIED', 'DEMO', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];
    const stageColors: Record<string, string> = {
        LEAD: '#64748b',
        QUALIFIED: '#3b82f6',
        DEMO: '#8b5cf6',
        PROPOSAL: '#f59e0b',
        NEGOTIATION: '#f97316',
        WON: '#22c55e',
        LOST: '#ef4444',
    };

    const pipelineValue = deals.filter(d => d.stage !== 'WON' && d.stage !== 'LOST').reduce((sum, d) => sum + d.value, 0);
    const weightedValue = deals.filter(d => d.stage !== 'WON' && d.stage !== 'LOST').reduce((sum, d) => sum + (d.value * d.probability / 100), 0);

    if (loading) {
        return <div className="crm-dashboard loading"><div className="spinner"></div></div>;
    }

    return (
        <div className="crm-dashboard">
            <header className="page-header">
                <div>
                    <h1>CRM & Pipeline</h1>
                    <p>Companies, contacts, and deal management</p>
                </div>
                <div className="header-actions">
                    <div className="view-toggle">
                        <button className={view === 'pipeline' ? 'active' : ''} onClick={() => setView('pipeline')}>Pipeline</button>
                        <button className={view === 'companies' ? 'active' : ''} onClick={() => setView('companies')}>Companies</button>
                    </div>
                    <button className="btn-secondary" onClick={() => setShowDealModal(true)}>+ Add Deal</button>
                    <button className="btn-primary" onClick={() => setShowCompanyModal(true)}>+ Add Company</button>
                </div>
            </header>

            {/* Toast */}
            {toast && (
                <div style={{
                    position: 'fixed', top: 20, right: 20, zIndex: 1000,
                    padding: '12px 20px', borderRadius: 8,
                    background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)',
                    color: '#fff', fontWeight: 600
                }}>{toast.message}</div>
            )}

            {/* Pipeline Summary */}
            <div className="pipeline-summary">
                <div className="summary-card">
                    <span className="label">Pipeline Value</span>
                    <span className="value">{formatCurrency(pipelineValue)}</span>
                </div>
                <div className="summary-card">
                    <span className="label">Weighted Value</span>
                    <span className="value">{formatCurrency(weightedValue)}</span>
                </div>
                <div className="summary-card">
                    <span className="label">Open Deals</span>
                    <span className="value">{deals.filter(d => d.stage !== 'WON' && d.stage !== 'LOST').length}</span>
                </div>
                <div className="summary-card success">
                    <span className="label">Won (This Month)</span>
                    <span className="value">{formatCurrency(deals.filter(d => d.stage === 'WON').reduce((s, d) => s + d.value, 0))}</span>
                </div>
            </div>

            {view === 'pipeline' ? (
                /* Kanban Pipeline */
                <div className="kanban-board">
                    {stages.filter(s => s !== 'LOST').map((stage) => {
                        const stageDeals = deals.filter(d => d.stage === stage);
                        const stageValue = stageDeals.reduce((s, d) => s + d.value, 0);
                        return (
                            <div key={stage} className="kanban-column">
                                <div className="column-header" style={{ borderColor: stageColors[stage] }}>
                                    <span className="stage-name">{stage}</span>
                                    <span className="stage-count">{stageDeals.length}</span>
                                    <span className="stage-value">{formatCurrency(stageValue)}</span>
                                </div>
                                <div className="column-cards">
                                    {stageDeals.map((deal) => (
                                        <motion.div
                                            key={deal.id}
                                            className="deal-card"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                        >
                                            <h4>{deal.title}</h4>
                                            <span className="company">{deal.companyName}</span>
                                            <div className="deal-meta">
                                                <span className="value">{formatCurrency(deal.value)}</span>
                                                <span className="prob">{deal.probability}%</span>
                                            </div>
                                            <span className="close-date">Close: {new Date(deal.expectedClose).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Companies Table */
                <div className="companies-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Industry</th>
                                <th>Status</th>
                                <th>Owner</th>
                                <th>Deals</th>
                                <th>Value</th>
                                <th>Last Activity</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {companies.map((company) => (
                                <tr key={company.id}>
                                    <td className="company-name">{company.name}</td>
                                    <td><span className="industry-badge">{company.industry}</span></td>
                                    <td><span className={`status ${company.status.toLowerCase()}`}>{company.status}</span></td>
                                    <td>{company.owner}</td>
                                    <td>{company.dealsCount}</td>
                                    <td className="value">{formatCurrency(company.totalValue)}</td>
                                    <td>{new Date(company.lastActivity).toLocaleDateString('en-IN')}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn-small" onClick={() => openEditCompanyModal(company)}>Edit</button>
                                            <button className="btn-small danger" onClick={() => handleDeleteCompany(company.id)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Company Modal */}
            {showCompanyModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Add Company</h2>
                            <button onClick={() => setShowCompanyModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateCompany}>
                            <div className="form-group">
                                <label>Company Name</label>
                                <input value={companyForm.name} onChange={(e) => setCompanyForm(p => ({ ...p, name: e.target.value }))} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Industry</label>
                                    <select value={companyForm.industry} onChange={(e) => setCompanyForm(p => ({ ...p, industry: e.target.value }))} required>
                                        <option value="">Select...</option>
                                        <option value="Corrugation">Corrugation</option>
                                        <option value="Printing">Printing</option>
                                        <option value="Packaging">Packaging</option>
                                        <option value="Manufacturing">Manufacturing</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select value={companyForm.status} onChange={(e) => setCompanyForm(p => ({ ...p, status: e.target.value }))}>
                                        <option value="PROSPECT">Prospect</option>
                                        <option value="CUSTOMER">Customer</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={companyForm.email} onChange={(e) => setCompanyForm(p => ({ ...p, email: e.target.value }))} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input value={companyForm.phone} onChange={(e) => setCompanyForm(p => ({ ...p, phone: e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Website</label>
                                    <input value={companyForm.website} onChange={(e) => setCompanyForm(p => ({ ...p, website: e.target.value }))} />
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCompanyModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Company'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Company Modal */}
            {showEditCompanyModal && editingCompany && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Edit Company</h2>
                            <button onClick={() => { setShowEditCompanyModal(false); setEditingCompany(null); }}>×</button>
                        </div>
                        <form onSubmit={handleUpdateCompany}>
                            <div className="form-group">
                                <label>Company Name</label>
                                <input value={editingCompany.name} onChange={(e) => setEditingCompany(p => p ? { ...p, name: e.target.value } : null)} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Industry</label>
                                    <select value={editingCompany.industry} onChange={(e) => setEditingCompany(p => p ? { ...p, industry: e.target.value } : null)}>
                                        <option value="Corrugation">Corrugation</option>
                                        <option value="Printing">Printing</option>
                                        <option value="Packaging">Packaging</option>
                                        <option value="Manufacturing">Manufacturing</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select value={editingCompany.status} onChange={(e) => setEditingCompany(p => p ? { ...p, status: e.target.value as Company['status'] } : null)}>
                                        <option value="PROSPECT">Prospect</option>
                                        <option value="ACTIVE">Active</option>
                                        <option value="CHURNED">Churned</option>
                                    </select>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => { setShowEditCompanyModal(false); setEditingCompany(null); }}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving...' : 'Save Changes'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Deal Modal */}
            {showDealModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Add Deal</h2>
                            <button onClick={() => setShowDealModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateDeal}>
                            <div className="form-group">
                                <label>Deal Title</label>
                                <input value={dealForm.title} onChange={(e) => setDealForm(p => ({ ...p, title: e.target.value }))} required placeholder="e.g., Annual License Renewal" />
                            </div>
                            <div className="form-group">
                                <label>Company</label>
                                <select value={dealForm.companyId} onChange={(e) => setDealForm(p => ({ ...p, companyId: e.target.value }))} required>
                                    <option value="">Select Company...</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Value (₹)</label>
                                    <input type="number" value={dealForm.value || ''} onChange={(e) => setDealForm(p => ({ ...p, value: Number(e.target.value) }))} required min={0} />
                                </div>
                                <div className="form-group">
                                    <label>Stage</label>
                                    <select value={dealForm.stage} onChange={(e) => setDealForm(p => ({ ...p, stage: e.target.value }))}>
                                        <option value="LEAD">Lead</option>
                                        <option value="QUALIFIED">Qualified</option>
                                        <option value="DEMO">Demo</option>
                                        <option value="PROPOSAL">Proposal</option>
                                        <option value="NEGOTIATION">Negotiation</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Probability (%)</label>
                                    <input type="number" value={dealForm.probability} onChange={(e) => setDealForm(p => ({ ...p, probability: Number(e.target.value) }))} min={0} max={100} />
                                </div>
                                <div className="form-group">
                                    <label>Expected Close</label>
                                    <input type="date" value={dealForm.expectedClose} onChange={(e) => setDealForm(p => ({ ...p, expectedClose: e.target.value }))} required />
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowDealModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Deal'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .crm-dashboard {
          min-height: 100vh;
          background: hsl(0 0% 2%);
          background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%);
          color: hsl(45 10% 96%);
          padding: 2rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .page-header h1 {
          font-size: 1.75rem;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .page-header p { color: hsl(45 5% 45%); margin: 0; }

        .header-actions { display: flex; gap: 1rem; align-items: center; }

        .view-toggle {
          display: flex;
          background: hsl(0 0% 6%);
          border-radius: 8px;
          padding: 0.25rem;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        .view-toggle button {
          background: transparent;
          border: none;
          padding: 0.5rem 1rem;
          color: hsl(45 5% 55%);
          cursor: pointer;
          border-radius: 6px;
        }

        .view-toggle button.active { background: hsl(47 98% 50%); color: hsl(0 0% 2%); }

        .btn-primary {
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          color: hsl(0 0% 2%);
          font-weight: 600;
          cursor: pointer;
        }

        .btn-primary:hover {
          box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3);
        }

        .pipeline-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .summary-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
        }

        .summary-card.success { border-color: hsl(142 76% 36% / 0.3); background: hsl(142 76% 36% / 0.05); }
        .summary-card .label { font-size: 0.75rem; color: hsl(45 5% 45%); text-transform: uppercase; }
        .summary-card .value { font-size: 1.5rem; font-weight: 700; color: hsl(45 10% 96%); }

        .kanban-board {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          padding-bottom: 1rem;
        }

        .kanban-column {
          min-width: 260px;
          background: hsl(0 0% 4%);
          border-radius: 12px;
          padding: 1rem;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        .column-header {
          border-left: 3px solid hsl(47 98% 50%);
          padding-left: 0.75rem;
          margin-bottom: 1rem;
        }

        .stage-name { font-weight: 600; font-size: 0.875rem; }
        .stage-count { margin-left: 0.5rem; color: hsl(45 5% 45%); font-size: 0.75rem; }
        .stage-value { display: block; font-size: 0.75rem; color: hsl(47 98% 50%); font-weight: 600; }

        .column-cards { display: flex; flex-direction: column; gap: 0.75rem; }

        .deal-card {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.08);
          border-radius: 8px;
          padding: 1rem;
        }

        .deal-card:hover {
          border-color: hsl(47 98% 50% / 0.2);
          box-shadow: 0 5px 20px hsl(0 0% 0% / 0.3);
        }

        .deal-card h4 { margin: 0 0 0.25rem 0; font-size: 0.875rem; color: hsl(45 10% 96%); }
        .deal-card .company { font-size: 0.75rem; color: hsl(45 5% 45%); display: block; margin-bottom: 0.5rem; }
        .deal-card .deal-meta { display: flex; justify-content: space-between; margin-bottom: 0.25rem; }
        .deal-card .value { font-weight: 600; color: hsl(47 98% 50%); font-size: 0.875rem; }
        .deal-card .prob { font-size: 0.75rem; color: hsl(47 98% 50% / 0.7); }
        .deal-card .close-date { font-size: 0.625rem; color: hsl(45 5% 35%); }

        .companies-table {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          overflow: hidden;
        }

        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; padding: 1rem; font-size: 0.75rem; color: hsl(45 5% 45%); text-transform: uppercase; border-bottom: 1px solid hsl(47 98% 50% / 0.1); background: hsl(0 0% 3%); }
        td { padding: 1rem; border-bottom: 1px solid hsl(47 98% 50% / 0.05); }
        td.company-name { font-weight: 600; }
        td.value { color: hsl(47 98% 50%); font-weight: 600; }

        .industry-badge { background: hsl(47 98% 50% / 0.15); color: hsl(47 98% 50%); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; }

        .status { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 500; }
        .status.customer { background: hsl(142 76% 36% / 0.15); color: hsl(142 76% 45%); }
        .status.prospect { background: hsl(47 98% 50% / 0.15); color: hsl(47 98% 50%); }

        .btn-small { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.15); padding: 0.375rem 0.75rem; border-radius: 4px; color: hsl(45 10% 96%); cursor: pointer; font-size: 0.75rem; }
        .btn-small:hover { background: hsl(47 98% 50% / 0.1); }

        .loading { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: hsl(0 0% 2%); }
        .spinner { width: 40px; height: 40px; border: 3px solid hsl(47 98% 50% / 0.2); border-top-color: hsl(47 98% 50%); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .btn-secondary {
          background: transparent;
          border: 1px solid hsl(47 98% 50% / 0.3);
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          color: hsl(47 98% 50%);
          font-weight: 600;
          cursor: pointer;
        }
        .btn-secondary:hover { background: hsl(47 98% 50% / 0.1); }

        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 2rem;
        }

        .modal {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.2);
          border-radius: 16px;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid hsl(47 98% 50% / 0.1);
        }
        .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
        .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }

        .modal form { padding: 1.5rem; }

        .form-group { margin-bottom: 1.25rem; }
        .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
        .form-group input,
        .form-group select { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
        .form-group input:focus,
        .form-group select:focus { outline: none; border-color: hsl(47 98% 50% / 0.5); }

        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

        .modal-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding-top: 1rem;
          border-top: 1px solid hsl(0 0% 12%);
        }
        .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
      `}</style>
        </div>
    );
};

export default CRMDashboard;
