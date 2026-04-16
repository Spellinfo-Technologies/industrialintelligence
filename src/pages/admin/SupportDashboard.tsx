import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supportApi } from '../../lib/internal-api';

interface Ticket {
    id: string;
    title: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    companyName: string;
    assignedTo: string;
    createdAt: string;
}

const SupportDashboard: React.FC = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [filter, setFilter] = useState<'all' | 'open' | 'critical'>('open');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Ticket form
    const [ticketForm, setTicketForm] = useState({
        title: '',
        description: '',
        severity: 'MEDIUM',
        crmCompanyId: '',
    });

    useEffect(() => {
        fetchTickets();
    }, [filter]);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const params = filter === 'open' ? { status: 'OPEN' } : filter === 'critical' ? { severity: 'CRITICAL' } : {};
            const response = await supportApi.getTickets(params);
            const rawTickets = response.data;
            const ticketsArray = Array.isArray(rawTickets) ? rawTickets : (rawTickets?.tickets || rawTickets?.data || []);
            setTickets(ticketsArray.map((t: any) => ({
                id: t.id,
                title: t.title || 'Untitled',
                description: t.description || '',
                severity: t.severity || 'MEDIUM',
                status: t.status || 'OPEN',
                companyName: t.company?.name || t.companyName || 'Unknown',
                assignedTo: t.assignedTo?.name || t.assignedToName || 'Unassigned',
                createdAt: t.createdAt,
            })));
        } catch (error) {
            console.error('Failed to fetch tickets:', error);
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await supportApi.createTicket(ticketForm as any);
            showToast('Ticket created successfully', 'success');
            setShowTicketModal(false);
            setTicketForm({ title: '', description: '', severity: 'MEDIUM', crmCompanyId: '' });
            fetchTickets();
        } catch {
            showToast('Failed to create ticket', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleResolve = async (ticketId: string) => {
        try {
            await supportApi.updateTicket(ticketId, { status: 'RESOLVED' });
            showToast('Ticket resolved', 'success');
            fetchTickets();
        } catch {
            showToast('Failed to resolve ticket', 'error');
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return '#ef4444';
            case 'HIGH': return '#f97316';
            case 'MEDIUM': return '#eab308';
            default: return '#22c55e';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'OPEN': return '#3b82f6';
            case 'IN_PROGRESS': return '#eab308';
            case 'RESOLVED': return '#22c55e';
            default: return '#64748b';
        }
    };

    return (
        <div className="support-dashboard">
            <header className="page-header">
                <div>
                    <h1>🎫 Support Tickets</h1>
                    <p>Customer support and issue tracking</p>
                </div>
                <div className="header-actions">
                    <div className="filter-tabs">
                        <button className={filter === 'open' ? 'active' : ''} onClick={() => setFilter('open')}>Open</button>
                        <button className={filter === 'critical' ? 'active' : ''} onClick={() => setFilter('critical')}>🔴 Critical</button>
                        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                    </div>
                    <button className="btn-primary" onClick={() => setShowTicketModal(true)}>+ Create Ticket</button>
                </div>
            </header>

            {toast && (
                <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
            )}

            <div className="tickets-grid">
                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : tickets.length === 0 ? (
                    <div className="empty-state">No tickets found</div>
                ) : (
                    tickets.map(ticket => (
                        <motion.div
                            key={ticket.id}
                            className="ticket-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="ticket-header">
                                <span className="severity-badge" style={{ background: getSeverityColor(ticket.severity) }}>{ticket.severity}</span>
                                <span className="status-badge" style={{ background: getStatusColor(ticket.status) }}>{ticket.status}</span>
                            </div>
                            <h3>{ticket.title}</h3>
                            <p className="description">{ticket.description.substring(0, 100)}...</p>
                            <div className="ticket-meta">
                                <span>🏢 {ticket.companyName}</span>
                                <span>👤 {ticket.assignedTo}</span>
                            </div>
                            <div className="ticket-actions">
                                {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
                                    <button className="btn-resolve" onClick={() => handleResolve(ticket.id)}>✓ Resolve</button>
                                )}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Create Ticket Modal */}
            {showTicketModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Create Support Ticket</h2>
                            <button onClick={() => setShowTicketModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateTicket}>
                            <div className="form-group">
                                <label>Title</label>
                                <input value={ticketForm.title} onChange={e => setTicketForm(p => ({ ...p, title: e.target.value }))} required placeholder="Brief issue description" />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea value={ticketForm.description} onChange={e => setTicketForm(p => ({ ...p, description: e.target.value }))} required placeholder="Detailed issue description..." />
                            </div>
                            <div className="form-group">
                                <label>Severity</label>
                                <select value={ticketForm.severity} onChange={e => setTicketForm(p => ({ ...p, severity: e.target.value }))}>
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowTicketModal(false)}>Cancel</button>
                                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create Ticket'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .support-dashboard { min-height: 100vh; background: hsl(0 0% 2%); background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%); color: #fff; padding: 2rem; }
                .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
                .page-header h1 { font-size: 1.75rem; font-weight: 700; margin: 0; background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .page-header p { color: hsl(45 5% 45%); margin: 0; }
                .header-actions { display: flex; gap: 1rem; align-items: center; }
                .filter-tabs { display: flex; gap: 0.25rem; background: hsl(0 0% 6%); padding: 0.25rem; border-radius: 8px; border: 1px solid hsl(47 98% 50% / 0.1); }
                .filter-tabs button { background: transparent; border: none; padding: 0.5rem 1rem; border-radius: 6px; color: hsl(45 5% 55%); cursor: pointer; }
                .filter-tabs button.active { background: hsl(47 98% 50%); color: hsl(0 0% 2%); }
                .btn-primary { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; padding: 0.75rem 1.5rem; border-radius: 8px; color: hsl(0 0% 2%); font-weight: 600; cursor: pointer; }
                .btn-primary:hover { box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3); }
                .tickets-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem; }
                .ticket-card { background: hsl(0 0% 4%); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 12px; padding: 1.5rem; }
                .ticket-header { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; }
                .severity-badge, .status-badge { font-size: 0.7rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
                .ticket-card h3 { margin: 0 0 0.5rem; font-size: 1.125rem; color: hsl(45 10% 96%); }
                .description { color: hsl(45 5% 55%); font-size: 0.875rem; margin: 0 0 1rem; }
                .ticket-meta { display: flex; gap: 1rem; font-size: 0.8rem; color: hsl(45 5% 45%); margin-bottom: 1rem; }
                .ticket-actions { display: flex; gap: 0.5rem; }
                .btn-resolve { background: hsl(142 76% 36%); border: none; padding: 0.5rem 1rem; border-radius: 6px; color: #fff; cursor: pointer; font-weight: 600; font-size: 0.8rem; }
                .loading, .empty-state { grid-column: 1 / -1; display: flex; justify-content: center; align-items: center; padding: 4rem; color: hsl(45 5% 45%); }
                .spinner { width: 40px; height: 40px; border: 3px solid hsl(47 98% 50% / 0.2); border-top-color: hsl(47 98% 50%); border-radius: 50%; animation: spin 1s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
                .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto; }
                .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
                .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
                .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
                .modal form { padding: 1.5rem; }
                .form-group { margin-bottom: 1.25rem; }
                .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
                .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
                .form-group textarea { min-height: 100px; resize: vertical; }
                .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
                .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
                .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
                .btn-submit { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; color: hsl(0 0% 2%); }
            `}</style>
        </div>
    );
};

export default SupportDashboard;
