import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { retentionApi } from '../../lib/internal-api';

interface CustomerHealth {
  id: string;
  companyName: string;
  healthScore: number;
  riskLevel: string;
  trend: string;
  adoptionScore: number;
  engagementScore: number;
  supportScore: number;
  contractScore: number;
  lastReview: string;
  nextReview: string;
  riskFactors: string[];
}

const RetentionDashboard: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerHealth[]>([]);
  const [filter, setFilter] = useState<'all' | 'at-risk' | 'healthy'>('all');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showQBRModal, setShowQBRModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerHealth | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // QBR form
  const [qbrForm, setQbrForm] = useState({
    scheduledDate: '',
    notes: '',
    agenda: '',
  });

  useEffect(() => {
    fetchHealthData();
  }, [filter]);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      const response = await retentionApi.getHealthDashboard();
      const healthData = response.data?.customers || response.data || [];

      // Transform and filter data
      const transformed = healthData.map((c: any) => ({
        id: c.id || c.companyId,
        companyName: c.companyName || c.name || 'Unknown',
        healthScore: c.healthScore || 0,
        riskLevel: c.riskLevel || 'MEDIUM',
        trend: c.trend || 'STABLE',
        adoptionScore: c.components?.adoption || c.adoptionScore || 0,
        engagementScore: c.components?.engagement || c.engagementScore || 0,
        supportScore: c.components?.support || c.supportScore || 0,
        contractScore: c.components?.contract || c.contractScore || 0,
        lastReview: c.lastReview || c.lastQBR,
        nextReview: c.nextReview || c.nextQBR,
        riskFactors: c.riskFactors || [],
      }));

      // Apply filter
      const filtered = filter === 'all'
        ? transformed
        : filter === 'at-risk'
          ? transformed.filter((c: CustomerHealth) => c.riskLevel === 'HIGH' || c.riskLevel === 'MEDIUM')
          : transformed.filter((c: CustomerHealth) => c.riskLevel === 'LOW');

      setCustomers(filtered);
    } catch (error) {
      console.error('Failed to fetch health data:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#22c55e';
    if (score >= 40) return '#eab308';
    return '#ef4444';
  };

  const getRiskBadgeStyle = (risk: string) => {
    switch (risk) {
      case 'LOW': return { bg: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' };
      case 'MEDIUM': return { bg: 'rgba(234, 179, 8, 0.1)', color: '#eab308' };
      case 'HIGH': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' };
      default: return { bg: 'rgba(100, 116, 139, 0.1)', color: '#94a3b8' };
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'IMPROVING': return '📈';
      case 'DECLINING': return '📉';
      default: return '➡️';
    }
  };

  const avgHealth = customers.length > 0
    ? Math.round(customers.reduce((sum, c) => sum + c.healthScore, 0) / customers.length)
    : 0;

  const atRiskCount = customers.filter(c => c.riskLevel === 'HIGH').length;
  const qbrDue = customers.filter(c => new Date(c.nextReview) <= new Date()).length;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openQBRModal = (customer: CustomerHealth) => {
    setSelectedCustomer(customer);
    setQbrForm({ scheduledDate: '', notes: '', agenda: '' });
    setShowQBRModal(true);
  };

  const handleScheduleQBR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setSubmitting(true);
    try {
      await retentionApi.scheduleQBR(selectedCustomer.id, {
        scheduledDate: qbrForm.scheduledDate,
        notes: qbrForm.notes,
        agenda: qbrForm.agenda,
      });
      showToast(`QBR scheduled for ${selectedCustomer.companyName}`, 'success');
      setShowQBRModal(false);
      fetchHealthData();
    } catch {
      showToast('Failed to schedule QBR', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="retention-dashboard">
      <header className="page-header">
        <div>
          <h1>Retention Intelligence</h1>
          <p>Customer health and renewal readiness</p>
        </div>
      </header>

      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000, padding: '12px 20px', borderRadius: 8, background: toast.type === 'success' ? 'hsl(142 76% 36%)' : 'hsl(1 82% 45%)', color: '#fff', fontWeight: 600 }}>{toast.message}</div>
      )}

      {/* Health Summary */}
      <div className="health-summary">
        <div className="summary-card">
          <div className="score-ring" style={{ '--score': avgHealth, '--color': getScoreColor(avgHealth) } as React.CSSProperties}>
            <span className="score">{avgHealth}</span>
          </div>
          <div className="summary-text">
            <span className="label">Avg Health Score</span>
            <span className="count">{customers.length} customers</span>
          </div>
        </div>

        <div className="summary-card alert">
          <span className="icon">⚠️</span>
          <div className="summary-text">
            <span className="value">{atRiskCount}</span>
            <span className="label">At Risk</span>
          </div>
        </div>

        <div className="summary-card warning">
          <span className="icon">📅</span>
          <div className="summary-text">
            <span className="value">{qbrDue}</span>
            <span className="label">QBR Due</span>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="filter-tabs">
        <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
        <button className={`tab ${filter === 'at-risk' ? 'active' : ''}`} onClick={() => setFilter('at-risk')}>⚠️ At Risk</button>
        <button className={`tab ${filter === 'healthy' ? 'active' : ''}`} onClick={() => setFilter('healthy')}>✅ Healthy</button>
      </div>

      {/* Customer Cards */}
      <div className="customer-cards">
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          customers.map((customer) => (
            <motion.div
              key={customer.id}
              className="customer-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="card-header">
                <h3>{customer.companyName}</h3>
                <span
                  className="risk-badge"
                  style={{
                    backgroundColor: getRiskBadgeStyle(customer.riskLevel).bg,
                    color: getRiskBadgeStyle(customer.riskLevel).color,
                  }}
                >
                  {customer.riskLevel} RISK
                </span>
              </div>

              <div className="health-bar-container">
                <div className="health-bar">
                  <div
                    className="health-fill"
                    style={{
                      width: `${customer.healthScore}%`,
                      backgroundColor: getScoreColor(customer.healthScore),
                    }}
                  ></div>
                </div>
                <span className="health-label">
                  {customer.healthScore} {getTrendIcon(customer.trend)}
                </span>
              </div>

              <div className="score-breakdown">
                <div className="score-item">
                  <span className="name">Adoption</span>
                  <span className="bar" style={{ width: `${customer.adoptionScore}%`, backgroundColor: getScoreColor(customer.adoptionScore) }}></span>
                </div>
                <div className="score-item">
                  <span className="name">Engagement</span>
                  <span className="bar" style={{ width: `${customer.engagementScore}%`, backgroundColor: getScoreColor(customer.engagementScore) }}></span>
                </div>
                <div className="score-item">
                  <span className="name">Support</span>
                  <span className="bar" style={{ width: `${customer.supportScore}%`, backgroundColor: getScoreColor(customer.supportScore) }}></span>
                </div>
                <div className="score-item">
                  <span className="name">Contract</span>
                  <span className="bar" style={{ width: `${customer.contractScore}%`, backgroundColor: getScoreColor(customer.contractScore) }}></span>
                </div>
              </div>

              {customer.riskFactors.length > 0 && (
                <div className="risk-factors">
                  <span className="title">⚠️ Risk Factors:</span>
                  <ul>
                    {customer.riskFactors.map((factor, idx) => (
                      <li key={idx}>{factor}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card-actions">
                <button className="btn-small">View Details</button>
                <button className="btn-small primary" onClick={() => openQBRModal(customer)}>Schedule QBR</button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Schedule QBR Modal */}
      {showQBRModal && selectedCustomer && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Schedule QBR</h2>
              <button onClick={() => setShowQBRModal(false)}>×</button>
            </div>
            <form onSubmit={handleScheduleQBR}>
              <div className="customer-info">
                <strong>{selectedCustomer.companyName}</strong>
                <span>Health Score: {selectedCustomer.healthScore}</span>
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input type="datetime-local" value={qbrForm.scheduledDate} onChange={e => setQbrForm(p => ({ ...p, scheduledDate: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Agenda</label>
                <textarea value={qbrForm.agenda} onChange={e => setQbrForm(p => ({ ...p, agenda: e.target.value }))} placeholder="Topics to cover..." />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea value={qbrForm.notes} onChange={e => setQbrForm(p => ({ ...p, notes: e.target.value }))} placeholder="Internal notes..." />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowQBRModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={submitting}>{submitting ? 'Scheduling...' : 'Schedule QBR'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .retention-dashboard {
          min-height: 100vh;
          background: hsl(0 0% 2%);
          background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%);
          color: hsl(45 10% 96%);
          padding: 2rem;
        }

        .page-header h1 {
          font-size: 1.75rem;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .page-header p { color: hsl(45 5% 45%); margin: 0; }
        .page-header { margin-bottom: 2rem; }

        .health-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .summary-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .summary-card.alert { border-color: hsl(1 82% 35% / 0.3); }
        .summary-card.warning { border-color: hsl(47 98% 50% / 0.3); }

        .score-ring {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: conic-gradient(var(--color) calc(var(--score) * 1%), hsl(0 0% 10%) 0);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .score-ring::before {
          content: '';
          width: 48px;
          height: 48px;
          background: hsl(0 0% 4%);
          border-radius: 50%;
          position: absolute;
        }

        .score-ring .score {
          position: relative;
          font-weight: 700;
          font-size: 1.125rem;
          color: hsl(45 10% 96%);
        }

        .summary-card .icon { font-size: 2rem; }
        .summary-text { display: flex; flex-direction: column; }
        .summary-text .value { font-size: 1.5rem; font-weight: 700; color: hsl(45 10% 96%); }
        .summary-text .label { font-size: 0.75rem; color: hsl(45 5% 45%); }
        .summary-text .count { font-size: 0.75rem; color: hsl(45 5% 45%); }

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

        .tab.active { background: hsl(47 98% 50%); color: hsl(0 0% 2%); }

        .customer-cards {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .customer-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .card-header h3 { margin: 0; font-size: 1.125rem; color: hsl(45 10% 96%); }

        .risk-badge {
          font-size: 0.625rem;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-weight: 700;
        }

        .health-bar-container {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .health-bar {
          flex: 1;
          height: 8px;
          background: hsl(0 0% 10%);
          border-radius: 4px;
          overflow: hidden;
        }

        .health-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.5s ease;
        }

        .health-label { font-weight: 600; min-width: 50px; color: hsl(45 10% 96%); }

        .score-breakdown {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .score-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .score-item .name {
          width: 80px;
          font-size: 0.75rem;
          color: hsl(45 5% 45%);
        }

        .score-item .bar {
          height: 4px;
          border-radius: 2px;
          transition: width 0.5s ease;
        }

        .risk-factors {
          background: hsl(1 82% 35% / 0.1);
          border: 1px solid hsl(1 82% 35% / 0.2);
          border-radius: 8px;
          padding: 0.75rem;
          margin-bottom: 1rem;
        }

        .risk-factors .title {
          font-size: 0.75rem;
          font-weight: 600;
          color: hsl(1 82% 55%);
        }

        .risk-factors ul {
          margin: 0.5rem 0 0 1rem;
          padding: 0;
          font-size: 0.75rem;
          color: hsl(1 82% 65%);
        }

        .card-actions {
          display: flex;
          gap: 0.5rem;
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
        .btn-small.primary { background: hsl(47 98% 50%); color: hsl(0 0% 2%); border-color: hsl(47 98% 50%); }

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

        @keyframes spin { to { transform: rotate(360deg); } }

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 2rem; }
        .modal { background: hsl(0 0% 6%); border: 1px solid hsl(47 98% 50% / 0.2); border-radius: 16px; width: 100%; max-width: 450px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid hsl(47 98% 50% / 0.1); }
        .modal-header h2 { margin: 0; font-size: 1.25rem; color: hsl(47 98% 50%); }
        .modal-header button { background: none; border: none; color: hsl(45 5% 55%); font-size: 1.5rem; cursor: pointer; }
        .modal form { padding: 1.5rem; }
        .customer-info { background: hsl(47 98% 50% / 0.05); border: 1px solid hsl(47 98% 50% / 0.1); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.25rem; }
        .customer-info strong { font-size: 1.125rem; color: hsl(45 10% 96%); }
        .customer-info span { font-size: 0.875rem; color: hsl(45 5% 55%); }
        .form-group { margin-bottom: 1.25rem; }
        .form-group label { display: block; font-size: 0.8rem; color: hsl(45 5% 55%); margin-bottom: 0.5rem; text-transform: uppercase; }
        .form-group input, .form-group textarea { width: 100%; padding: 0.75rem; background: hsl(0 0% 8%); border: 1px solid hsl(0 0% 18%); border-radius: 8px; color: hsl(45 10% 96%); font-size: 0.9rem; }
        .form-group textarea { min-height: 70px; resize: vertical; }
        .form-group input:focus, .form-group textarea:focus { outline: none; border-color: hsl(47 98% 50% / 0.5); }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid hsl(0 0% 12%); }
        .modal-actions button { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; }
        .modal-actions button:first-child { background: transparent; border: 1px solid hsl(0 0% 20%); color: hsl(45 5% 55%); }
        .btn-submit { background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%); border: none; color: hsl(0 0% 2%); }
      `}</style>
    </div>
  );
};

export default RetentionDashboard;
