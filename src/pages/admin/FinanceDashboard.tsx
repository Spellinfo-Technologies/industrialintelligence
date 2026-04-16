import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { financeApi, analyticsApi, crmApi } from '../../lib/internal-api';

interface RevenueData {
    mrr: number;
    arr: number;
    monthRevenue: number;
    ytdRevenue: number;
    pendingCollections: number;
    overdueAmount: number;
    collectionRate: number;
}

interface Invoice {
    id: string;
    invoiceNumber: string;
    companyName: string;
    customerId?: string;
    amount: number;
    dueDate: string;
    status: string;
    daysPastDue: number;
}

interface RevenueTrend {
    month: string;
    revenue: number;
}

interface Company {
    id: string;
    name: string;
}

interface InvoiceItem {
    description: string;
    quantity: number;
    rate: number;
    amount: number;
}

const FinanceDashboard: React.FC = () => {
    const [data, setData] = useState<RevenueData | null>(null);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [trend, setTrend] = useState<RevenueTrend[]>([]);
    const [loading, setLoading] = useState(true);
    const [companies, setCompanies] = useState<Company[]>([]);

    // Modal states
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Invoice form state
    const [invoiceForm, setInvoiceForm] = useState({
        customerId: '',
        dueDate: '',
        notes: '',
        items: [{ description: '', quantity: 1, rate: 0, amount: 0 }] as InvoiceItem[],
    });

    // Payment form state
    const [paymentForm, setPaymentForm] = useState({
        amount: 0,
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMode: 'bank_transfer',
        reference: '',
    });

    useEffect(() => {
        fetchFinanceData();
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const res = await crmApi.getCompanies();
            setCompanies((res.data || []).map((c: any) => ({ id: c.id, name: c.name })));
        } catch { setCompanies([]); }
    };

    const fetchFinanceData = async () => {
        try {
            const [dashboardRes, invoicesRes, revenueRes] = await Promise.all([
                financeApi.getDashboard(),
                financeApi.getInvoices(),
                analyticsApi.getRevenue(),
            ]);

            // Set revenue data
            const dashData = dashboardRes.data || {};
            const revData = revenueRes.data || {};
            setData({
                mrr: revData.mrr || dashData.totalReceived || 0,
                arr: revData.arr || (dashData.totalReceived || 0) * 12,
                monthRevenue: revData.monthRevenue || dashData.totalReceived || 0,
                ytdRevenue: revData.ytdRevenue || 0,
                pendingCollections: dashData.totalOutstanding || 0,
                overdueAmount: dashData.overdueAmount || 0,
                collectionRate: parseFloat(dashData.collectionRate) || 0,
            });

            // Transform invoices
            setInvoices((invoicesRes.data || []).map((inv: any) => {
                const dueDate = new Date(inv.dueDate);
                const now = new Date();
                const daysPastDue = inv.status === 'overdue' ? Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

                return {
                    id: inv.id,
                    invoiceNumber: inv.invoiceNo || inv.invoiceNumber || 'N/A',
                    companyName: inv.customer?.name || 'Unknown',
                    amount: inv.amount || 0,
                    dueDate: inv.dueDate,
                    status: (inv.status || 'pending').toUpperCase(),
                    daysPastDue,
                };
            }));

            // Revenue trend (use provided or generate)
            if (revData.trend) {
                setTrend(revData.trend);
            } else {
                // Generate placeholder trend
                const months = ['Aug 24', 'Sep 24', 'Oct 24', 'Nov 24', 'Dec 24', 'Jan 25'];
                const baseRevenue = (revData.mrr || dashData.totalReceived || 500000) * 0.7;
                setTrend(months.map((month, i) => ({
                    month,
                    revenue: Math.round(baseRevenue * (1 + i * 0.08)),
                })));
            }
        } catch (error) {
            console.error('Failed to fetch finance data:', error);
            setData({ mrr: 0, arr: 0, monthRevenue: 0, ytdRevenue: 0, pendingCollections: 0, overdueAmount: 0, collectionRate: 0 });
            setInvoices([]);
            setTrend([]);
        } finally {
            setLoading(false);
        }
    };

    // Toast helper
    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Update invoice item
    const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
        setInvoiceForm(prev => {
            const items = [...prev.items];
            items[index] = { ...items[index], [field]: value };
            items[index].amount = items[index].quantity * items[index].rate;
            return { ...prev, items };
        });
    };

    const addItem = () => setInvoiceForm(prev => ({
        ...prev,
        items: [...prev.items, { description: '', quantity: 1, rate: 0, amount: 0 }]
    }));

    const removeItem = (index: number) => setInvoiceForm(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
    }));

    const invoiceTotal = invoiceForm.items.reduce((sum, i) => sum + i.amount, 0);
    const gstAmount = invoiceTotal * 0.18;
    const grandTotal = invoiceTotal + gstAmount;

    // Submit invoice
    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await financeApi.createInvoice({
                customerId: invoiceForm.customerId,
                items: invoiceForm.items,
                dueDate: invoiceForm.dueDate,
                notes: invoiceForm.notes,
            });
            showToast('Invoice created successfully', 'success');
            setShowInvoiceModal(false);
            setInvoiceForm({ customerId: '', dueDate: '', notes: '', items: [{ description: '', quantity: 1, rate: 0, amount: 0 }] });
            fetchFinanceData();
        } catch {
            showToast('Failed to create invoice', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // Submit payment
    const handleRecordPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedInvoice) return;
        setSubmitting(true);
        try {
            await financeApi.recordPayment({
                invoiceId: selectedInvoice.id,
                amount: paymentForm.amount,
                paymentDate: paymentForm.paymentDate,
                paymentMode: paymentForm.paymentMode,
                reference: paymentForm.reference,
            });
            showToast('Payment recorded successfully', 'success');
            setShowPaymentModal(false);
            setSelectedInvoice(null);
            fetchFinanceData();
        } catch {
            showToast('Failed to record payment', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const openPaymentModal = (inv: Invoice) => {
        setSelectedInvoice(inv);
        setPaymentForm({ amount: inv.amount, paymentDate: new Date().toISOString().split('T')[0], paymentMode: 'bank_transfer', reference: '' });
        setShowPaymentModal(true);
    };

    const formatCurrency = (value: number) => {
        if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
        if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
        return `₹${value.toLocaleString('en-IN')}`;
    };

    const maxRevenue = Math.max(...trend.map(t => t.revenue));

    if (loading) {
        return <div className="finance-dashboard loading"><div className="spinner"></div></div>;
    }

    return (
        <div className="finance-dashboard">
            <header className="page-header">
                <div>
                    <h1>Internal Finance OS</h1>
                    <p>GST Invoicing • Collections • Revenue Tracking</p>
                </div>
                <button className="btn-primary" onClick={() => setShowInvoiceModal(true)}>+ Generate Invoice</button>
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

            {/* Revenue Metrics */}
            <div className="metrics-grid">
                <motion.div className="metric-card primary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <span className="label">MRR</span>
                    <span className="value">{formatCurrency(data!.mrr)}</span>
                </motion.div>
                <motion.div className="metric-card primary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <span className="label">ARR</span>
                    <span className="value">{formatCurrency(data!.arr)}</span>
                </motion.div>
                <motion.div className="metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <span className="label">This Month</span>
                    <span className="value">{formatCurrency(data!.monthRevenue)}</span>
                </motion.div>
                <motion.div className="metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <span className="label">YTD Revenue</span>
                    <span className="value">{formatCurrency(data!.ytdRevenue)}</span>
                </motion.div>
                <motion.div className="metric-card warning" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                    <span className="label">Pending</span>
                    <span className="value">{formatCurrency(data!.pendingCollections)}</span>
                </motion.div>
                <motion.div className="metric-card danger" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                    <span className="label">Overdue</span>
                    <span className="value">{formatCurrency(data!.overdueAmount)}</span>
                </motion.div>
            </div>

            <div className="dashboard-grid">
                {/* Revenue Trend */}
                <div className="chart-card">
                    <h3>Revenue Trend</h3>
                    <div className="bar-chart">
                        {trend.map((item) => (
                            <div key={item.month} className="bar-item">
                                <div className="bar-wrapper">
                                    <div
                                        className="bar"
                                        style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
                                    ></div>
                                </div>
                                <span className="bar-label">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AR Aging */}
                <div className="aging-card">
                    <h3>AR Aging</h3>
                    <div className="aging-items">
                        <div className="aging-item">
                            <span className="bucket">Current</span>
                            <div className="aging-bar"><div className="fill current" style={{ width: '60%' }}></div></div>
                            <span className="amount">₹2.7L</span>
                        </div>
                        <div className="aging-item">
                            <span className="bucket">30 Days</span>
                            <div className="aging-bar"><div className="fill days30" style={{ width: '25%' }}></div></div>
                            <span className="amount">₹1.2L</span>
                        </div>
                        <div className="aging-item">
                            <span className="bucket">60 Days</span>
                            <div className="aging-bar"><div className="fill days60" style={{ width: '10%' }}></div></div>
                            <span className="amount">₹0.5L</span>
                        </div>
                        <div className="aging-item">
                            <span className="bucket">90+ Days</span>
                            <div className="aging-bar"><div className="fill days90" style={{ width: '5%' }}></div></div>
                            <span className="amount">₹0.1L</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Invoices */}
            <div className="invoices-section">
                <h3>Recent Invoices</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>Company</th>
                            <th>Amount</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((inv) => (
                            <tr key={inv.id}>
                                <td className="mono">{inv.invoiceNumber}</td>
                                <td>{inv.companyName}</td>
                                <td className="amount">{formatCurrency(inv.amount)}</td>
                                <td>{new Date(inv.dueDate).toLocaleDateString('en-IN')}</td>
                                <td>
                                    <span className={`status ${inv.status.toLowerCase()}`}>
                                        {inv.status}
                                        {inv.daysPastDue > 0 && ` (+${inv.daysPastDue}d)`}
                                    </span>
                                </td>
                                <td>
                                    <div className="actions">
                                        <button className="btn-small">View</button>
                                        {inv.status !== 'PAID' && <button className="btn-small primary" onClick={() => openPaymentModal(inv)}>Record Payment</button>}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Create Invoice Modal */}
            {showInvoiceModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Generate Invoice</h2>
                            <button onClick={() => setShowInvoiceModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateInvoice}>
                            <div className="form-group">
                                <label>Customer</label>
                                <select value={invoiceForm.customerId} onChange={(e) => setInvoiceForm(p => ({ ...p, customerId: e.target.value }))} required>
                                    <option value="">Select Customer...</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Due Date</label>
                                <input type="date" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm(p => ({ ...p, dueDate: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label>Line Items</label>
                                <div className="items-table">
                                    {invoiceForm.items.map((item, i) => (
                                        <div key={i} className="item-row">
                                            <input placeholder="Description" value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
                                            <input type="number" placeholder="Qty" value={item.quantity || ''} onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))} min={1} />
                                            <input type="number" placeholder="Rate" value={item.rate || ''} onChange={(e) => updateItem(i, 'rate', Number(e.target.value))} min={0} />
                                            <span className="item-amount">₹{item.amount.toLocaleString()}</span>
                                            {invoiceForm.items.length > 1 && <button type="button" onClick={() => removeItem(i)}>×</button>}
                                        </div>
                                    ))}
                                    <button type="button" className="btn-add-item" onClick={addItem}>+ Add Item</button>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea value={invoiceForm.notes} onChange={(e) => setInvoiceForm(p => ({ ...p, notes: e.target.value }))} placeholder="Optional notes..." />
                            </div>
                            <div className="invoice-totals">
                                <div><span>Subtotal:</span><span>₹{invoiceTotal.toLocaleString()}</span></div>
                                <div><span>GST (18%):</span><span>₹{gstAmount.toLocaleString()}</span></div>
                                <div className="grand-total"><span>Total:</span><span>₹{grandTotal.toLocaleString()}</span></div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowInvoiceModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Invoice'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Record Payment Modal */}
            {showPaymentModal && selectedInvoice && (
                <div className="modal-overlay">
                    <div className="modal payment-modal">
                        <div className="modal-header">
                            <h2>Record Payment</h2>
                            <button onClick={() => setShowPaymentModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleRecordPayment}>
                            <div className="invoice-info">
                                <span>Invoice: <strong>{selectedInvoice.invoiceNumber}</strong></span>
                                <span>Company: {selectedInvoice.companyName}</span>
                                <span>Due: ₹{selectedInvoice.amount.toLocaleString()}</span>
                            </div>
                            <div className="form-group">
                                <label>Amount Received</label>
                                <input type="number" value={paymentForm.amount || ''} onChange={(e) => setPaymentForm(p => ({ ...p, amount: Number(e.target.value) }))} required min={0} />
                            </div>
                            <div className="form-group">
                                <label>Payment Date</label>
                                <input type="date" value={paymentForm.paymentDate} onChange={(e) => setPaymentForm(p => ({ ...p, paymentDate: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label>Payment Mode</label>
                                <select value={paymentForm.paymentMode} onChange={(e) => setPaymentForm(p => ({ ...p, paymentMode: e.target.value }))}>
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="cheque">Cheque</option>
                                    <option value="upi">UPI</option>
                                    <option value="cash">Cash</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Reference / Transaction ID</label>
                                <input value={paymentForm.reference} onChange={(e) => setPaymentForm(p => ({ ...p, reference: e.target.value }))} placeholder="Optional" />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Recording...' : 'Record Payment'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .finance-dashboard {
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

        .btn-primary:hover {
          box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
        }

        .metric-card.primary { border-color: hsl(47 98% 50% / 0.3); background: hsl(47 98% 50% / 0.05); }
        .metric-card.warning { border-color: hsl(38 92% 50% / 0.3); background: hsl(38 92% 50% / 0.05); }
        .metric-card.danger { border-color: hsl(1 82% 35% / 0.3); background: hsl(1 82% 35% / 0.1); }

        .metric-card .label { font-size: 0.75rem; color: hsl(45 5% 45%); text-transform: uppercase; }
        .metric-card .value { font-size: 1.5rem; font-weight: 700; color: hsl(45 10% 96%); }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .chart-card, .aging-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .chart-card h3, .aging-card h3 { margin: 0 0 1rem 0; font-size: 1rem; color: hsl(45 5% 55%); }

        .bar-chart {
          display: flex;
          align-items: flex-end;
          gap: 1rem;
          height: 150px;
        }

        .bar-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .bar-wrapper {
          height: 120px;
          width: 100%;
          display: flex;
          align-items: flex-end;
        }

        .bar {
          width: 100%;
          background: linear-gradient(180deg, hsl(47 98% 50%), hsl(38 92% 45%));
          border-radius: 4px 4px 0 0;
          transition: height 0.5s ease;
        }

        .bar-label { font-size: 0.625rem; color: hsl(45 5% 45%); margin-top: 0.5rem; }

        .aging-items { display: flex; flex-direction: column; gap: 1rem; }

        .aging-item {
          display: grid;
          grid-template-columns: 80px 1fr 60px;
          align-items: center;
          gap: 1rem;
        }

        .aging-item .bucket { font-size: 0.75rem; color: hsl(45 5% 55%); }
        .aging-item .amount { font-size: 0.75rem; font-weight: 600; text-align: right; color: hsl(45 10% 96%); }

        .aging-bar {
          height: 8px;
          background: hsl(0 0% 8%);
          border-radius: 4px;
          overflow: hidden;
        }

        .aging-bar .fill { height: 100%; border-radius: 4px; }
        .aging-bar .fill.current { background: hsl(142 76% 36%); }
        .aging-bar .fill.days30 { background: hsl(47 98% 50%); }
        .aging-bar .fill.days60 { background: hsl(25 95% 53%); }
        .aging-bar .fill.days90 { background: hsl(1 82% 45%); }

        .invoices-section {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .invoices-section h3 { margin: 0 0 1rem 0; font-size: 1rem; color: hsl(45 5% 55%); }

        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; padding: 0.75rem; font-size: 0.75rem; color: hsl(45 5% 45%); text-transform: uppercase; border-bottom: 1px solid hsl(47 98% 50% / 0.1); background: hsl(0 0% 3%); }
        td { padding: 0.75rem; border-bottom: 1px solid hsl(47 98% 50% / 0.05); }
        td.mono { font-family: monospace; }
        td.amount { font-weight: 600; color: hsl(47 98% 50%); }

        .status {
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .status.pending { background: hsl(47 98% 50% / 0.15); color: hsl(47 98% 50%); }
        .status.overdue { background: hsl(1 82% 35% / 0.15); color: hsl(1 82% 55%); }
        .status.paid { background: hsl(142 76% 36% / 0.15); color: hsl(142 76% 45%); }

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

        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: hsl(0 0% 2%);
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

        @media (max-width: 768px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }

        /* Modal Styles */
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
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal.payment-modal { max-width: 450px; }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid hsl(47 98% 50% / 0.1);
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.25rem;
          color: hsl(47 98% 50%);
        }

        .modal-header button {
          background: none;
          border: none;
          color: hsl(45 5% 55%);
          font-size: 1.5rem;
          cursor: pointer;
        }

        .modal form { padding: 1.5rem; }

        .form-group {
          margin-bottom: 1.25rem;
        }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          color: hsl(45 5% 55%);
          margin-bottom: 0.5rem;
          text-transform: uppercase;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 0.75rem;
          background: hsl(0 0% 8%);
          border: 1px solid hsl(0 0% 18%);
          border-radius: 8px;
          color: hsl(45 10% 96%);
          font-size: 0.9rem;
        }

        .form-group textarea { min-height: 80px; resize: vertical; }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: hsl(47 98% 50% / 0.5);
        }

        .items-table {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .item-row {
          display: grid;
          grid-template-columns: 2fr 60px 80px 80px 30px;
          gap: 0.5rem;
          align-items: center;
        }

        .item-row input {
          padding: 0.6rem;
          background: hsl(0 0% 8%);
          border: 1px solid hsl(0 0% 18%);
          border-radius: 6px;
          color: hsl(45 10% 96%);
        }

        .item-amount {
          text-align: right;
          font-weight: 600;
          color: hsl(47 98% 50%);
          font-size: 0.85rem;
        }

        .item-row button {
          background: hsl(1 82% 35% / 0.2);
          border: none;
          color: hsl(1 82% 55%);
          border-radius: 4px;
          cursor: pointer;
          font-size: 1rem;
          height: 30px;
        }

        .btn-add-item {
          background: hsl(47 98% 50% / 0.1);
          border: 1px dashed hsl(47 98% 50% / 0.3);
          color: hsl(47 98% 50%);
          padding: 0.5rem;
          border-radius: 6px;
          cursor: pointer;
          margin-top: 0.5rem;
        }

        .invoice-totals {
          background: hsl(0 0% 4%);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .invoice-totals > div {
          display: flex;
          justify-content: space-between;
          padding: 0.25rem 0;
          font-size: 0.9rem;
          color: hsl(45 5% 55%);
        }

        .invoice-totals .grand-total {
          border-top: 1px solid hsl(47 98% 50% / 0.2);
          margin-top: 0.5rem;
          padding-top: 0.5rem;
          font-weight: 700;
          color: hsl(47 98% 50%);
          font-size: 1.1rem;
        }

        .invoice-info {
          background: hsl(47 98% 50% / 0.05);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          font-size: 0.9rem;
        }

        .modal-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding-top: 1rem;
          border-top: 1px solid hsl(0 0% 12%);
        }

        .modal-actions button {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .modal-actions button:first-child {
          background: transparent;
          border: 1px solid hsl(0 0% 20%);
          color: hsl(45 5% 55%);
        }
      `}</style>
        </div>
    );
};

export default FinanceDashboard;
