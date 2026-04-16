import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { demoApi } from '../../lib/internal-api';

interface Demo {
  id: string;
  companyName: string;
  scheduledAt: string;
  demoType: string;
  conductedBy: string;
  status: string;
  outcome?: string;
  ndaSigned: boolean;
}

const DemoManagement: React.FC = () => {
  const [demos, setDemos] = useState<Demo[]>([]);
  const [filter, setFilter] = useState<'upcoming' | 'completed' | 'all'>('upcoming');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Demo form
  const [demoForm, setDemoForm] = useState({
    companyName: '',
    scheduledAt: '',
    demoType: 'DISCOVERY',
    conductedBy: '',
  });

  useEffect(() => {
    fetchDemos();
  }, [filter]);

  const fetchDemos = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter === 'upcoming' ? 'SCHEDULED' : 'COMPLETED' } : {};
      const response = await demoApi.getAll(params);

      // Transform API response
      const rawDemos = response.data;
      const demosArray = Array.isArray(rawDemos) ? rawDemos : (rawDemos?.demos || rawDemos?.data || []);
      const transformed = demosArray.map((d: any) => ({
        id: d.id,
        companyName: d.company?.name || d.companyName || 'Unknown',
        scheduledAt: d.scheduledAt || d.scheduledDate,
        demoType: d.demoType || d.type || 'DISCOVERY',
        conductedBy: d.conductedBy || d.host || 'TBD',
        status: d.status || 'SCHEDULED',
        outcome: d.outcome,
        ndaSigned: d.ndaSigned || d.nda?.signed || false,
      }));

      setDemos(transformed);
    } catch (error) {
      console.error('Failed to fetch demos:', error);
      setDemos([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return '#3b82f6';
      case 'COMPLETED': return '#22c55e';
      case 'NO_SHOW': return '#ef4444';
      case 'RESCHEDULED': return '#eab308';
      default: return '#64748b';
    }
  };

  const getOutcomeLabel = (outcome?: string) => {
    switch (outcome) {
      case 'PROPOSAL_REQUESTED': return '📝 Proposal Requested';
      case 'INTERESTED': return '✅ Interested';
      case 'FOLLOW_UP': return '📅 Follow Up';
      case 'NOT_FIT': return '❌ Not a Fit';
      default: return '-';
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleScheduleDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await demoApi.schedule(demoForm);
      showToast('Demo scheduled successfully', 'success');
      setShowDemoModal(false);
      setDemoForm({ companyName: '', scheduledAt: '', demoType: 'DISCOVERY', conductedBy: '' });
      fetchDemos();
    } catch {
      showToast('Failed to schedule demo', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendNDA = async (demoId: string) => {
    try {
      await demoApi.sendNDA(demoId);
      showToast('NDA sent', 'success');
      fetchDemos();
    } catch {
      showToast('Failed to send NDA', 'error');
    }
  };

  const handleReschedule = async (demoId: string) => {
    const newDate = prompt('Enter new date/time (YYYY-MM-DDTHH:MM):');
    if (!newDate) return;
    try {
      await demoApi.update(demoId, { scheduledAt: newDate });
      showToast('Demo rescheduled', 'success');
      fetchDemos();
    } catch {
      showToast('Failed to reschedule', 'error');
    }
  };

  return (
    <div className="demo-management">
      <header className="page-header">
        <div>
          <h1>Demo Management</h1>
          <p>Invite-only demos with NDA-gated access</p>
        </div>
        <div className="header-actions">
          <div className="filter-tabs">
            <button className={`tab ${filter === 'upcoming' ? 'active' : ''}`} onClick={() => setFilter('upcoming')}>
              📅 Upcoming
            </button>
            <button className={`tab ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>
              ✅ Completed
            </button>
            <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All
            </button>
          </div>
          <button className="btn-primary" onClick={() => setShowDemoModal(true)}>+ Schedule Demo</button>
        </div>
      </header>

      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
      )}

      <div className="demo-cards">
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          demos.map((demo) => (
            <motion.div
              key={demo.id}
              className="demo-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="demo-header">
                <h3>{demo.companyName}</h3>
                <span className="status-badge" style={{ backgroundColor: getStatusColor(demo.status) }}>
                  {demo.status}
                </span>
              </div>

              <div className="demo-details">
                <div className="detail">
                  <span className="label">📅 Date</span>
                  <span className="value">{new Date(demo.scheduledAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</span>
                </div>
                <div className="detail">
                  <span className="label">🎯 Type</span>
                  <span className="value">{demo.demoType}</span>
                </div>
                <div className="detail">
                  <span className="label">👤 Conductor</span>
                  <span className="value">{demo.conductedBy}</span>
                </div>
                <div className="detail">
                  <span className="label">📋 NDA</span>
                  <span className={`value ${demo.ndaSigned ? 'signed' : 'pending'}`}>
                    {demo.ndaSigned ? '✅ Signed' : '⏳ Pending'}
                  </span>
                </div>
              </div>

              {demo.outcome && (
                <div className="demo-outcome">
                  <span className="label">Outcome:</span>
                  <span className="value">{getOutcomeLabel(demo.outcome)}</span>
                </div>
              )}

              <div className="demo-actions">
                {demo.status === 'SCHEDULED' && (
                  <>
                    <button className="btn-small">Join Meeting</button>
                    <button className="btn-small" onClick={() => handleReschedule(demo.id)}>Reschedule</button>
                    {!demo.ndaSigned && <button className="btn-small primary" onClick={() => handleSendNDA(demo.id)}>Send NDA</button>}
                  </>
                )}
                {demo.status === 'COMPLETED' && demo.outcome === 'PROPOSAL_REQUESTED' && (
                  <button className="btn-small primary">Create Proposal</button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Schedule Demo Modal */}
      {showDemoModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Schedule Demo</h2>
              <button onClick={() => setShowDemoModal(false)}>×</button>
            </div>
            <form onSubmit={handleScheduleDemo}>
              <div className="form-group">
                <label>Company Name</label>
                <input value={demoForm.companyName} onChange={e => setDemoForm(p => ({ ...p, companyName: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input type="datetime-local" value={demoForm.scheduledAt} onChange={e => setDemoForm(p => ({ ...p, scheduledAt: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Demo Type</label>
                <select value={demoForm.demoType} onChange={e => setDemoForm(p => ({ ...p, demoType: e.target.value }))}>
                  <option value="DISCOVERY">Discovery</option>
                  <option value="TECHNICAL">Technical</option>
                  <option value="EXECUTIVE">Executive</option>
                  <option value="POC">Proof of Concept</option>
                </select>
              </div>
              <div className="form-group">
                <label>Conducted By</label>
                <input value={demoForm.conductedBy} onChange={e => setDemoForm(p => ({ ...p, conductedBy: e.target.value }))} placeholder="Founder/Sales Rep name" required />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowDemoModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? 'Scheduling...' : 'Schedule Demo'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .demo-management {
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
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .page-header p {
          color: hsl(45 5% 45%);
          margin: 0;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .filter-tabs {
          display: flex;
          gap: 0.25rem;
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
        }

        .tab.active {
          background: hsl(47 98% 50%);
          color: hsl(0 0% 2%);
        }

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

        .demo-cards {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .demo-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .demo-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .demo-header h3 {
          margin: 0;
          font-size: 1.125rem;
          color: hsl(45 10% 96%);
        }

        .status-badge {
          font-size: 0.75rem;
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          font-weight: 600;
        }

        .demo-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .detail {
          display: flex;
          flex-direction: column;
        }

        .detail .label {
          font-size: 0.75rem;
          color: hsl(45 5% 45%);
        }

        .detail .value {
          font-weight: 500;
          color: hsl(45 10% 96%);
        }

        .detail .value.signed {
          color: hsl(142 76% 45%);
        }

        .detail .value.pending {
          color: hsl(47 98% 50%);
        }

        .demo-outcome {
          background: hsl(142 76% 36% / 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          margin-bottom: 1rem;
        }

        .demo-outcome .label {
          color: hsl(45 5% 45%);
          font-size: 0.75rem;
        }

        .demo-outcome .value {
          font-weight: 600;
          color: hsl(142 76% 45%);
        }

        .demo-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .btn-small {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.15);
          padding: 0.5rem 1rem;
          border-radius: 6px;
          color: hsl(45 10% 96%);
          cursor: pointer;
          font-size: 0.875rem;
        }

        .btn-small:hover { background: hsl(47 98% 50% / 0.1); }

        .btn-small.primary {
          background: hsl(47 98% 50%);
          color: hsl(0 0% 2%);
          border-color: hsl(47 98% 50%);
        }

        .loading {
          display: flex;
          justify-content: center;
          padding: 4rem;
          grid-column: 1 / -1;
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

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
        .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 450px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
        .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
        .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
        .modal form { padding: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
        .form-group input, .form-group select { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
        .form-group input:focus, .form-group select:focus { outline: none; border-color: hsl(47 98% 50% / 0.5); }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
        .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
        .btn-submit { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; color: hsl(0 0% 2%); }
      `}</style>
    </div>
  );
};

export default DemoManagement;
