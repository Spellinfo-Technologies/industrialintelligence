import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { proposalsApi, crmApi } from '../../lib/internal-api';

interface Proposal {
    id: string;
    proposalNo: string;
    companyName: string;
    title: string;
    total: number;
    status: string;
    validUntil: string;
    createdAt: string;
}

const ProposalsDashboard: React.FC = () => {
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
    const [filter, setFilter] = useState<'all' | 'draft' | 'sent' | 'accepted'>('all');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [showProposalModal, setShowProposalModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Proposal form
    const [proposalForm, setProposalForm] = useState({
        companyId: '',
        title: '',
        validDays: 30,
        items: [{ description: '', quantity: 1, rate: 0 }],
        notes: '',
    });

    useEffect(() => {
        fetchProposals();
        fetchCompanies();
    }, [filter]);

    const fetchCompanies = async () => {
        try {
            const res = await crmApi.getCompanies();
            setCompanies((res.data || []).map((c: any) => ({ id: c.id, name: c.name })));
        } catch { setCompanies([]); }
    };

    const fetchProposals = async () => {
        setLoading(true);
        try {
            const params = filter !== 'all' ? { status: filter.toUpperCase() } : {};
            const response = await proposalsApi.getAll(params);

            // Transform API response
            const transformed = (response.data || []).map((p: any) => ({
                id: p.id,
                proposalNo: p.proposalNo || p.proposalNumber || 'N/A',
                companyName: p.company?.name || p.companyName || 'Unknown',
                title: p.title || 'Untitled Proposal',
                total: p.total || p.grandTotal || 0,
                status: (p.status || 'DRAFT').toUpperCase(),
                validUntil: p.validUntil,
                createdAt: p.createdAt,
            }));

            setProposals(transformed);
        } catch (error) {
            console.error('Failed to fetch proposals:', error);
            setProposals([]);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value: number) => `₹${(value / 100000).toFixed(2)} L`;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'DRAFT': return 'rgba(100, 116, 139, 0.2)';
            case 'SENT': return 'rgba(59, 130, 246, 0.2)';
            case 'VIEWED': return 'rgba(168, 85, 247, 0.2)';
            case 'ACCEPTED': return 'rgba(34, 197, 94, 0.2)';
            case 'REJECTED': return 'rgba(239, 68, 68, 0.2)';
            default: return 'rgba(100, 116, 139, 0.2)';
        }
    };

    const getStatusTextColor = (status: string) => {
        switch (status) {
            case 'DRAFT': return '#94a3b8';
            case 'SENT': return '#60a5fa';
            case 'VIEWED': return '#a855f7';
            case 'ACCEPTED': return '#22c55e';
            case 'REJECTED': return '#ef4444';
            default: return '#94a3b8';
        }
    };

    const getTotalValue = () => proposals.reduce((sum, p) => sum + p.total, 0);
    const getAcceptedValue = () => proposals.filter(p => p.status === 'ACCEPTED').reduce((sum, p) => sum + p.total, 0);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleSend = async (proposalId: string) => {
        try {
            await proposalsApi.send(proposalId);
            showToast('Proposal sent successfully', 'success');
            fetchProposals();
        } catch {
            showToast('Failed to send proposal', 'error');
        }
    };

    const handleCreateContract = async (proposalId: string) => {
        try {
            await proposalsApi.createContract({ proposalId });
            showToast('Contract created', 'success');
            fetchProposals();
        } catch {
            showToast('Failed to create contract', 'error');
        }
    };

    const proposalTotal = proposalForm.items.reduce((sum, i) => sum + (i.quantity * i.rate), 0);

    const handleCreateProposal = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const validUntil = new Date();
            validUntil.setDate(validUntil.getDate() + proposalForm.validDays);
            await proposalsApi.create({
                companyId: proposalForm.companyId,
                title: proposalForm.title,
                items: proposalForm.items.map(i => ({ ...i, amount: i.quantity * i.rate })),
                validUntil: validUntil.toISOString(),
                notes: proposalForm.notes,
            });
            showToast('Proposal created', 'success');
            setShowProposalModal(false);
            setProposalForm({ companyId: '', title: '', validDays: 30, items: [{ description: '', quantity: 1, rate: 0 }], notes: '' });
            fetchProposals();
        } catch {
            showToast('Failed to create proposal', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="proposals-dashboard">
            <header className="page-header">
                <div>
                    <h1>Proposals & Contracts</h1>
                    <p>Quote-to-contract workflow</p>
                </div>
                <button className="btn-primary" onClick={() => setShowProposalModal(true)}>+ Create Proposal</button>
            </header>

            {toast && (
                <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
            )}

            {/* Summary Cards */}
            <div className="summary-cards">
                <div className="summary-card">
                    <span className="label">Total Pipeline</span>
                    <span className="value">{formatCurrency(getTotalValue())}</span>
                </div>
                <div className="summary-card success">
                    <span className="label">Accepted</span>
                    <span className="value">{formatCurrency(getAcceptedValue())}</span>
                </div>
                <div className="summary-card">
                    <span className="label">Proposals</span>
                    <span className="value">{proposals.length}</span>
                </div>
                <div className="summary-card">
                    <span className="label">Conversion</span>
                    <span className="value">
                        {proposals.length > 0
                            ? Math.round((proposals.filter(p => p.status === 'ACCEPTED').length / proposals.length) * 100)
                            : 0}%
                    </span>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs">
                {(['all', 'draft', 'sent', 'accepted'] as const).map((f) => (
                    <button
                        key={f}
                        className={`tab ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {/* Proposals Table */}
            <div className="proposals-table">
                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Proposal #</th>
                                <th>Company</th>
                                <th>Title</th>
                                <th>Value</th>
                                <th>Status</th>
                                <th>Valid Until</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {proposals.map((proposal) => (
                                <motion.tr
                                    key={proposal.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <td className="mono">{proposal.proposalNo}</td>
                                    <td>{proposal.companyName}</td>
                                    <td>{proposal.title}</td>
                                    <td className="value">{formatCurrency(proposal.total)}</td>
                                    <td>
                                        <span
                                            className="status-badge"
                                            style={{
                                                backgroundColor: getStatusColor(proposal.status),
                                                color: getStatusTextColor(proposal.status),
                                            }}
                                        >
                                            {proposal.status}
                                        </span>
                                    </td>
                                    <td>{new Date(proposal.validUntil).toLocaleDateString('en-IN')}</td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-small">View</button>
                                            {proposal.status === 'DRAFT' && (
                                                <button className="btn-small primary" onClick={() => handleSend(proposal.id)}>Send</button>
                                            )}
                                            {proposal.status === 'ACCEPTED' && (
                                                <button className="btn-small success" onClick={() => handleCreateContract(proposal.id)}>Contract</button>
                                            )}
                                            {proposal.status === 'ACCEPTED' && (
                                                <button className="btn-small success">Contract</button>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Create Proposal Modal */}
            {showProposalModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Create Proposal</h2>
                            <button onClick={() => setShowProposalModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateProposal}>
                            <div className="form-group">
                                <label>Company</label>
                                <select value={proposalForm.companyId} onChange={e => setProposalForm(p => ({ ...p, companyId: e.target.value }))} required>
                                    <option value="">Select Company...</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Proposal Title</label>
                                <input value={proposalForm.title} onChange={e => setProposalForm(p => ({ ...p, title: e.target.value }))} required placeholder="e.g., Annual License + Support" />
                            </div>
                            <div className="form-group">
                                <label>Valid for (days)</label>
                                <input type="number" value={proposalForm.validDays} onChange={e => setProposalForm(p => ({ ...p, validDays: Number(e.target.value) }))} min={7} max={90} />
                            </div>
                            <div className="form-group">
                                <label>Line Items</label>
                                <div className="items-table">
                                    {proposalForm.items.map((item, i) => (
                                        <div key={i} className="item-row">
                                            <input placeholder="Description" value={item.description} onChange={e => {
                                                const items = [...proposalForm.items];
                                                items[i] = { ...items[i], description: e.target.value };
                                                setProposalForm(p => ({ ...p, items }));
                                            }} />
                                            <input type="number" placeholder="Qty" value={item.quantity || ''} min={1} onChange={e => {
                                                const items = [...proposalForm.items];
                                                items[i] = { ...items[i], quantity: Number(e.target.value) };
                                                setProposalForm(p => ({ ...p, items }));
                                            }} />
                                            <input type="number" placeholder="Rate" value={item.rate || ''} min={0} onChange={e => {
                                                const items = [...proposalForm.items];
                                                items[i] = { ...items[i], rate: Number(e.target.value) };
                                                setProposalForm(p => ({ ...p, items }));
                                            }} />
                                            <span className="item-amount">₹{(item.quantity * item.rate).toLocaleString()}</span>
                                        </div>
                                    ))}
                                    <button type="button" className="btn-add-item" onClick={() => setProposalForm(p => ({ ...p, items: [...p.items, { description: '', quantity: 1, rate: 0 }] }))}>+ Add Item</button>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea value={proposalForm.notes} onChange={e => setProposalForm(p => ({ ...p, notes: e.target.value }))} placeholder="Terms and conditions..." />
                            </div>
                            <div className="proposal-total">
                                <span>Total: ₹{proposalTotal.toLocaleString()}</span>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowProposalModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Proposal'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .proposals-dashboard {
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
        }

        .page-header h1 {
          font-size: 1.75rem;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .page-header p { color: hsl(45 5% 45%); margin: 0; }

        .btn-primary {
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          color: hsl(0 0% 2%);
          font-weight: 600;
          cursor: pointer;
        }

        .btn-primary:hover { box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3); }

        .summary-cards {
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

        .summary-card.success {
          border-color: hsl(142 76% 36% / 0.3);
          background: hsl(142 76% 36% / 0.05);
        }

        .summary-card .label {
          font-size: 0.75rem;
          color: hsl(45 5% 45%);
          text-transform: uppercase;
        }

        .summary-card .value {
          font-size: 1.5rem;
          font-weight: 700;
          color: hsl(45 10% 96%);
        }

        .filter-tabs {
          display: inline-flex;
          gap: 0.25rem;
          background: hsl(0 0% 6%);
          padding: 0.25rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        .tab {
          background: transparent;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          color: hsl(45 5% 55%);
          cursor: pointer;
        }

        .tab.active {
          background: hsl(47 98% 50%);
          color: hsl(0 0% 2%);
        }

        .proposals-table {
          background: hsl(0 0% 4%);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        table { width: 100%; border-collapse: collapse; }

        th {
          text-align: left;
          padding: 1rem;
          font-size: 0.75rem;
          text-transform: uppercase;
          color: hsl(45 5% 45%);
          border-bottom: 1px solid hsl(47 98% 50% / 0.1);
          background: hsl(0 0% 3%);
        }

        td {
          padding: 1rem;
          border-bottom: 1px solid hsl(47 98% 50% / 0.05);
        }

        td.mono { font-family: monospace; }
        td.value { font-weight: 600; color: hsl(47 98% 50%); }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .actions { display: flex; gap: 0.5rem; }

        .btn-small {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.15);
          padding: 0.375rem 0.75rem;
          border-radius: 4px;
          color: hsl(45 10% 96%);
          cursor: pointer;
          font-size: 0.75rem;
        }

        .btn-small:hover { background: hsl(47 98% 50% / 0.1); }
        .btn-small.primary { background: hsl(47 98% 50%); color: hsl(0 0% 2%); border-color: hsl(47 98% 50%); }
        .btn-small.success { background: hsl(142 76% 36%); border-color: hsl(142 76% 36%); }

        .loading {
          display: flex;
          justify-content: center;
          padding: 4rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid hsl(47 98% 50% / 0.2);
          border-top-color: hsl(47 98% 50%);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
        .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 550px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
        .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
        .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
        .modal form { padding: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
        .form-group textarea { min-height: 80px; resize: vertical; }
        .form-group input:focus, .form-group select:focus { outline: none; border-color: hsl(47 98% 50% / 0.5); }
        .items-table { display: flex; flex-direction: column; gap: 0.5rem; }
        .item-row { display: grid; grid-template-columns: 2fr 60px 80px 80px; gap: 0.5rem; align-items: center; }
        .item-row input { padding: 0.6rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 6px; color: hsl(45 10% 96%); }
        .item-amount { text-align: right; font-weight: 600; color: hsl(47 98% 50%); font-size: 0.85rem; }
        .btn-add-item { background: hsl(47 98% 50% / 0.1); border: 1px dashed hsl(47 98% 50% / 0.3); color: hsl(47 98% 50%); padding: 0.5rem; border-radius: 6px; cursor: pointer; margin-top: 0.5rem; }
        .proposal-total { background: hsl(0 0% 4%); padding: 1rem; border-radius: 8px; font-weight: 700; color: hsl(47 98% 50%); font-size: 1.1rem; margin-bottom: 1rem; }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
        .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
      `}</style>
        </div>
    );
};

export default ProposalsDashboard;
