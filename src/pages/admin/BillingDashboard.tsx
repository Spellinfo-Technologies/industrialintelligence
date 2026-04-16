import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { billingApi } from '../../lib/internal-api';

interface Subscription {
    id: string;
    companyName: string;
    plan: string;
    status: 'ACTIVE' | 'PAUSED' | 'CANCELLED';
    mrr: number;
    nextRenewal: string;
}

interface Invoice {
    id: string;
    companyName: string;
    amount: number;
    status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
    dueDate: string;
}

const BillingDashboard: React.FC = () => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [view, setView] = useState<'subscriptions' | 'invoices'>('subscriptions');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Payment form
    const [paymentForm, setPaymentForm] = useState({
        paymentRef: '',
        paymentMethod: 'BANK_TRANSFER',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [subsRes, invRes] = await Promise.all([
                billingApi.getSubscriptions(),
                billingApi.getInvoices(),
            ]);

            const rawSubs = subsRes.data;
            const subsArray = Array.isArray(rawSubs) ? rawSubs : (rawSubs?.subscriptions || rawSubs?.data || []);
            setSubscriptions(subsArray.map((s: any) => ({
                id: s.id,
                companyName: s.company?.name || s.companyName || 'Unknown',
                plan: s.plan || s.planName || 'Standard',
                status: s.status || 'ACTIVE',
                mrr: s.mrr || s.amount || 0,
                nextRenewal: s.nextRenewalDate || s.nextRenewal,
            })));

            const rawInv = invRes.data;
            const invArray = Array.isArray(rawInv) ? rawInv : (rawInv?.invoices || rawInv?.data || []);
            setInvoices(invArray.map((i: any) => ({
                id: i.id,
                companyName: i.company?.name || i.companyName || 'Unknown',
                amount: i.amount || i.total || 0,
                status: i.status || 'SENT',
                dueDate: i.dueDate,
            })));
        } catch (error) {
            console.error('Failed to fetch billing data:', error);
            setSubscriptions([]);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const openPaymentModal = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setPaymentForm({ paymentRef: '', paymentMethod: 'BANK_TRANSFER' });
        setShowPaymentModal(true);
    };

    const handleMarkPaid = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedInvoice) return;
        setSubmitting(true);
        try {
            await billingApi.markPaid(selectedInvoice.id, paymentForm.paymentRef, paymentForm.paymentMethod);
            showToast('Invoice marked as paid', 'success');
            setShowPaymentModal(false);
            fetchData();
        } catch {
            showToast('Failed to mark invoice as paid', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (value: number) => {
        if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
        return `₹${value.toLocaleString('en-IN')}`;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE':
            case 'PAID': return '#22c55e';
            case 'PAUSED':
            case 'SENT': return '#eab308';
            case 'OVERDUE':
            case 'CANCELLED': return '#ef4444';
            default: return '#64748b';
        }
    };

    const totalMRR = subscriptions.filter(s => s.status === 'ACTIVE').reduce((sum, s) => sum + s.mrr, 0);
    const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;

    return (
        <div className="billing-dashboard">
            <header className="page-header">
                <div>
                    <h1>💳 Billing & Subscriptions</h1>
                    <p>Subscription management and invoice tracking</p>
                </div>
                <div className="header-actions">
                    <div className="view-toggle">
                        <button className={view === 'subscriptions' ? 'active' : ''} onClick={() => setView('subscriptions')}>Subscriptions</button>
                        <button className={view === 'invoices' ? 'active' : ''} onClick={() => setView('invoices')}>Invoices</button>
                    </div>
                </div>
            </header>

            {toast && (
                <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
            )}

            {/* Summary Cards */}
            <div className="summary-grid">
                <motion.div className="summary-card primary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <span className="label">Active MRR</span>
                    <span className="value">{formatCurrency(totalMRR)}</span>
                </motion.div>
                <motion.div className="summary-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <span className="label">Active Subscriptions</span>
                    <span className="value">{subscriptions.filter(s => s.status === 'ACTIVE').length}</span>
                </motion.div>
                <motion.div className="summary-card warning" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <span className="label">Overdue Invoices</span>
                    <span className="value">{overdueCount}</span>
                </motion.div>
            </div>

            {loading ? (
                <div className="loading"><div className="spinner"></div></div>
            ) : view === 'subscriptions' ? (
                <div className="data-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Plan</th>
                                <th>MRR</th>
                                <th>Status</th>
                                <th>Next Renewal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subscriptions.map(sub => (
                                <tr key={sub.id}>
                                    <td>{sub.companyName}</td>
                                    <td>{sub.plan}</td>
                                    <td>{formatCurrency(sub.mrr)}</td>
                                    <td><span className="status-badge" style={{ background: getStatusColor(sub.status) }}>{sub.status}</span></td>
                                    <td>{sub.nextRenewal ? new Date(sub.nextRenewal).toLocaleDateString('en-IN') : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="data-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map(inv => (
                                <tr key={inv.id}>
                                    <td>{inv.companyName}</td>
                                    <td>{formatCurrency(inv.amount)}</td>
                                    <td><span className="status-badge" style={{ background: getStatusColor(inv.status) }}>{inv.status}</span></td>
                                    <td>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN') : '-'}</td>
                                    <td>
                                        {inv.status !== 'PAID' && (
                                            <button className="btn-action" onClick={() => openPaymentModal(inv)}>Mark Paid</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mark Paid Modal */}
            {showPaymentModal && selectedInvoice && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Record Payment</h2>
                            <button onClick={() => setShowPaymentModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleMarkPaid}>
                            <div className="invoice-info">
                                <strong>{selectedInvoice.companyName}</strong>
                                <span>Amount: {formatCurrency(selectedInvoice.amount)}</span>
                            </div>
                            <div className="form-group">
                                <label>Payment Reference</label>
                                <input value={paymentForm.paymentRef} onChange={e => setPaymentForm(p => ({ ...p, paymentRef: e.target.value }))} required placeholder="Transaction ID / UTR" />
                            </div>
                            <div className="form-group">
                                <label>Payment Method</label>
                                <select value={paymentForm.paymentMethod} onChange={e => setPaymentForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                                    <option value="BANK_TRANSFER">Bank Transfer</option>
                                    <option value="UPI">UPI</option>
                                    <option value="CHEQUE">Cheque</option>
                                    <option value="CASH">Cash</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? 'Processing...' : 'Confirm Payment'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .billing-dashboard { min-height: 100vh; background: hsl(0 0% 2%); background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%); color: #fff; padding: 2rem; }
                .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
                .page-header h1 { font-size: 1.75rem; font-weight: 700; margin: 0; background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .page-header p { color: hsl(45 5% 45%); margin: 0; }
                .view-toggle { display: flex; gap: 0.25rem; background: hsl(0 0% 6%); padding: 0.25rem; border-radius: 8px; border: 1px solid hsl(47 98% 50% / 0.1); }
                .view-toggle button { background: transparent; border: none; padding: 0.5rem 1rem; border-radius: 6px; color: hsl(45 5% 55%); cursor: pointer; }
                .view-toggle button.active { background: hsl(47 98% 50%); color: hsl(0 0% 2%); }
                .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
                .summary-card { background: hsl(0 0% 4%); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 12px; padding: 1.5rem; display: flex; flex-direction: column; }
                .summary-card .label { font-size: 0.8rem; color: hsl(45 5% 55%); text-transform: uppercase; }
                .summary-card .value { font-size: 1.75rem; font-weight: 700; margin-top: 0.25rem; }
                .summary-card.primary { border-color: hsl(47 98% 50% / 0.3); background: hsl(47 98% 50% / 0.05); }
                .summary-card.primary .value { color: hsl(47 98% 50%); }
                .summary-card.warning .value { color: #eab308; }
                .data-table { background: hsl(0 0% 4%); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 12px; overflow: hidden; }
                .data-table table { width: 100%; border-collapse: collapse; }
                .data-table th { background: hsl(0 0% 6%); padding: 1rem; text-align: left; font-size: 0.75rem; color: hsl(45 5% 55%); text-transform: uppercase; border-bottom: 1px solid hsl(47 98% 50% / 0.05); }
                .data-table td { padding: 1rem; border-bottom: 1px solid hsl(0 0% 8%); }
                .status-badge { font-size: 0.7rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
                .btn-action { background: hsl(47 98% 50%); border: none; padding: 0.4rem 0.8rem; border-radius: 4px; color: hsl(0 0% 2%); font-weight: 600; cursor: pointer; font-size: 0.8rem; }
                .loading { display: flex; justify-content: center; padding: 4rem; }
                .spinner { width: 40px; height: 40px; border: 3px solid hsl(47 98% 50% / 0.2); border-top-color: hsl(47 98% 50%); border-radius: 50%; animation: spin 1s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
                .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 450px; }
                .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
                .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
                .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
                .modal form { padding: 1.5rem; }
                .invoice-info { background: hsl(47 98% 50% / 0.05); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
                .invoice-info strong { display: block; font-size: 1.125rem; color: #fff; }
                .invoice-info span { font-size: 0.875rem; color: hsl(47 98% 50%); }
                .form-group { margin-bottom: 1.25rem; }
                .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
                .form-group input, .form-group select { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
                .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
                .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
                .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
                .btn-submit { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; color: hsl(0 0% 2%); }
            `}</style>
        </div>
    );
};

export default BillingDashboard;
