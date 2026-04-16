import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { leadsApi } from '../../lib/internal-api';

interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  industry: string;
  score: number;
  status: string;
  urgency: string;
  createdAt: string;
}

interface FunnelStats {
  new: number;
  contacted: number;
  qualified: number;
  demo: number;
  proposal: number;
  won: number;
  lost: number;
}

const LeadsDashboard: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [funnel, setFunnel] = useState<FunnelStats | null>(null);
  const [filter, setFilter] = useState<'all' | 'hot' | 'new'>('hot');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Lead form
  const [leadForm, setLeadForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    industry: 'Corrugation',
    source: 'Website',
  });

  useEffect(() => {
    fetchLeads();
    fetchFunnel();
  }, [filter]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      let response;
      if (filter === 'hot') {
        response = await leadsApi.getHot();
      } else {
        const params = filter === 'new' ? { status: 'NEW' } : {};
        response = await leadsApi.getAll(params);
      }

      // Transform API response to match Lead interface
      const rawLeads = response.data;
      const leadsArray = Array.isArray(rawLeads) ? rawLeads : (rawLeads?.leads || rawLeads?.data || []);
      const transformedLeads = leadsArray.map((lead: any) => ({
        id: lead.id,
        name: lead.name || lead.contactName || 'Unknown',
        company: lead.company || lead.companyName || 'Unknown',
        email: lead.email || '',
        industry: lead.industry || 'Other',
        score: lead.score || 0,
        status: lead.status || 'NEW',
        urgency: lead.urgency || 'Unknown',
        createdAt: lead.createdAt,
      }));

      setLeads(transformedLeads);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
      // Fallback to empty array on error
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFunnel = async () => {
    try {
      const response = await leadsApi.getFunnel();
      setFunnel(response.data);
    } catch (error) {
      console.error('Failed to fetch funnel stats:', error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#22c55e';
    if (score >= 40) return '#eab308';
    return '#ef4444';
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await leadsApi.create(leadForm);
      showToast('Lead created successfully', 'success');
      setShowLeadModal(false);
      setLeadForm({ name: '', company: '', email: '', phone: '', industry: 'Corrugation', source: 'Website' });
      fetchLeads();
    } catch {
      showToast('Failed to create lead', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQualify = async (leadId: string) => {
    try {
      await leadsApi.qualify(leadId);
      showToast('Lead qualified', 'success');
      fetchLeads();
    } catch {
      showToast('Failed to qualify lead', 'error');
    }
  };

  const handleSendNDA = async (leadId: string) => {
    try {
      await leadsApi.sendNDA(leadId);
      showToast('NDA sent', 'success');
    } catch {
      showToast('Failed to send NDA', 'error');
    }
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setShowEditModal(true);
  };

  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;
    setSubmitting(true);
    try {
      await leadsApi.update(editingLead.id, {
        name: editingLead.name,
        company: editingLead.company,
        email: editingLead.email,
        industry: editingLead.industry,
        status: editingLead.status,
      });
      showToast('Lead updated successfully', 'success');
      setShowEditModal(false);
      setEditingLead(null);
      fetchLeads();
    } catch {
      showToast('Failed to update lead', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await leadsApi.delete(leadId);
      showToast('Lead deleted', 'success');
      fetchLeads();
    } catch {
      showToast('Failed to delete lead', 'error');
    }
  };

  return (
    <div className="leads-dashboard">
      <header className="page-header">
        <div>
          <h1>Lead Intelligence</h1>
          <p>Hot leads ready for demo qualification</p>
        </div>
        <div className="header-actions">
          <div className="filter-tabs">
            <button
              className={`tab ${filter === 'hot' ? 'active' : ''}`}
              onClick={() => setFilter('hot')}
            >
              🔥 Hot (≥70)
            </button>
            <button
              className={`tab ${filter === 'new' ? 'active' : ''}`}
              onClick={() => setFilter('new')}
            >
              ✨ New
            </button>
            <button
              className={`tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
          </div>
          <button className="btn-primary" onClick={() => setShowLeadModal(true)}>+ Add Lead</button>
        </div>
      </header>

      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
      )}

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="leads-table">
          <table>
            <thead>
              <tr>
                <th>Score</th>
                <th>Lead</th>
                <th>Company</th>
                <th>Industry</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <motion.tr
                  key={lead.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <td>
                    <div
                      className="score-badge"
                      style={{ backgroundColor: getScoreColor(lead.score) }}
                    >
                      {lead.score}
                    </div>
                  </td>
                  <td>
                    <div className="lead-info">
                      <span className="lead-name">{lead.name}</span>
                      <span className="lead-email">{lead.email}</span>
                    </div>
                  </td>
                  <td>{lead.company}</td>
                  <td>
                    <span className="industry-badge">{lead.industry}</span>
                  </td>
                  <td>{lead.urgency}</td>
                  <td>
                    <span className={`status-badge ${lead.status.toLowerCase()}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-small primary" onClick={() => handleQualify(lead.id)}>Qualify</button>
                      <button className="btn-small" onClick={() => handleSendNDA(lead.id)}>NDA</button>
                      <button className="btn-small" onClick={() => openEditModal(lead)}>Edit</button>
                      <button className="btn-small danger" onClick={() => handleDeleteLead(lead.id)}>Delete</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Lead Modal */}
      {showLeadModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add Lead</h2>
              <button onClick={() => setShowLeadModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateLead}>
              <div className="form-group">
                <label>Contact Name</label>
                <input value={leadForm.name} onChange={e => setLeadForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Company</label>
                <input value={leadForm.company} onChange={e => setLeadForm(p => ({ ...p, company: e.target.value }))} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={leadForm.email} onChange={e => setLeadForm(p => ({ ...p, email: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={leadForm.phone} onChange={e => setLeadForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Industry</label>
                  <select value={leadForm.industry} onChange={e => setLeadForm(p => ({ ...p, industry: e.target.value }))}>
                    <option value="Corrugation">Corrugation</option>
                    <option value="Printing">Printing</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Source</label>
                  <select value={leadForm.source} onChange={e => setLeadForm(p => ({ ...p, source: e.target.value }))}>
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Event">Event</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowLeadModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Lead'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Lead Modal */}
      {showEditModal && editingLead && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Edit Lead</h2>
              <button onClick={() => { setShowEditModal(false); setEditingLead(null); }}>×</button>
            </div>
            <form onSubmit={handleUpdateLead}>
              <div className="form-group">
                <label>Contact Name</label>
                <input value={editingLead.name} onChange={e => setEditingLead(p => p ? { ...p, name: e.target.value } : null)} required />
              </div>
              <div className="form-group">
                <label>Company</label>
                <input value={editingLead.company} onChange={e => setEditingLead(p => p ? { ...p, company: e.target.value } : null)} required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={editingLead.email} onChange={e => setEditingLead(p => p ? { ...p, email: e.target.value } : null)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Industry</label>
                  <select value={editingLead.industry} onChange={e => setEditingLead(p => p ? { ...p, industry: e.target.value } : null)}>
                    <option value="Corrugation">Corrugation</option>
                    <option value="Printing">Printing</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={editingLead.status} onChange={e => setEditingLead(p => p ? { ...p, status: e.target.value as Lead['status'] } : null)}>
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="DEMO_SCHEDULED">Demo Scheduled</option>
                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                    <option value="WON">Won</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowEditModal(false); setEditingLead(null); }}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .leads-dashboard {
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
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .page-header p {
          color: hsl(45 5% 45%);
          font-size: 0.875rem;
          margin: 0;
        }

        .filter-tabs {
          display: flex;
          gap: 0.5rem;
          background: hsl(0 0% 6%);
          padding: 0.25rem;
          border-radius: 8px;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        .tab {
          background: transparent;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          color: hsl(45 5% 55%);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab.active {
          background: hsl(47 98% 50%);
          color: hsl(0 0% 2%);
        }

        .leads-table {
          background: hsl(0 0% 4%);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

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

        tr:hover {
          background: hsl(47 98% 50% / 0.02);
        }

        .score-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.875rem;
          color: white;
        }

        .lead-info {
          display: flex;
          flex-direction: column;
        }

        .lead-name {
          font-weight: 600;
          color: hsl(45 10% 96%);
        }

        .lead-email {
          font-size: 0.75rem;
          color: hsl(45 5% 45%);
        }

        .industry-badge {
          background: hsl(47 98% 50% / 0.15);
          color: hsl(47 98% 50%);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
        }

        .status-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .status-badge.new {
          background: hsl(142 76% 36% / 0.15);
          color: hsl(142 76% 45%);
        }

        .status-badge.contacted {
          background: hsl(47 98% 50% / 0.15);
          color: hsl(47 98% 50%);
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .btn-small {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.15);
          padding: 0.375rem 0.75rem;
          border-radius: 4px;
          color: hsl(45 10% 96%);
          font-size: 0.75rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-small:hover {
          background: hsl(47 98% 50% / 0.1);
          border-color: hsl(47 98% 50% / 0.3);
        }

        .btn-small.primary {
          background: hsl(47 98% 50%);
          color: hsl(0 0% 2%);
          border-color: hsl(47 98% 50%);
        }

        .btn-small.primary:hover {
          box-shadow: 0 5px 20px hsl(47 98% 50% / 0.3);
        }

        .btn-small.danger {
          background: hsl(1 82% 30% / 0.2);
          color: hsl(1 82% 65%);
          border-color: hsl(1 82% 45% / 0.3);
        }

        .btn-small.danger:hover {
          background: hsl(1 82% 40%);
          color: white;
          border-color: hsl(1 82% 45%);
        }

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

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .btn-primary { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; padding: 0.75rem 1.5rem; border-radius: 8px; color: hsl(0 0% 2%); font-weight: 600; cursor: pointer; }
        .btn-primary:hover { box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3); }

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
        .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
        .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
        .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
        .modal form { padding: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
        .form-group input, .form-group select { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
        .form-group input:focus, .form-group select:focus { outline: none; border-color: hsl(47 98% 50% / 0.5); }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
        .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
      `}</style>
    </div>
  );
};

export default LeadsDashboard;
