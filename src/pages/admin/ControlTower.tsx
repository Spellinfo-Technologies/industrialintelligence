import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { analyticsApi, leadsApi, crmApi, retentionApi, expansionApi } from '../../lib/internal-api';

interface DashboardMetrics {
  mrr: number;
  arr: number;
  activeCustomers: number;
  hotLeads: number;
  openDeals: number;
  pipelineValue: number;
  ticketsOpen: number;
  atRiskCustomers: number;
}

interface RecentActivity {
  id: string;
  type: string;
  description: string;
  time: string;
  user: string;
}

interface ExpansionOpportunity {
  companyName: string;
  priority: string;
  recommendation: string;
  estimatedValue: number;
}

const AdminControlTower: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [expansionOpps, setExpansionOpps] = useState<ExpansionOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard data
    fetchDashboardData();

    // Poll for updates every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [revenueRes, pipelineRes, activityRes, hotLeadsRes, healthRes, expansionRes] = await Promise.all([
        analyticsApi.getRevenue(),
        analyticsApi.getPipelineValue(),
        analyticsApi.getRecentActivity(10),
        leadsApi.getHot(),
        retentionApi.getHealthDashboard(),
        expansionApi.getOpportunities(),
      ]);

      const revenue = revenueRes.data || {};
      const pipeline = pipelineRes.data || {};
      const health = healthRes.data || {};

      setMetrics({
        mrr: revenue.mrr || 0,
        arr: revenue.arr || (revenue.mrr || 0) * 12,
        activeCustomers: health.totalCustomers || 0,
        hotLeads: (hotLeadsRes.data || []).length,
        openDeals: pipeline.openDeals || 0,
        pipelineValue: pipeline.totalValue || 0,
        ticketsOpen: health.openTickets || 0,
        atRiskCustomers: health.atRisk || 0,
      });

      // Transform activities
      const rawActivities = activityRes.data || [];
      setActivities(rawActivities.map((a: any, i: number) => ({
        id: a.id || String(i),
        type: a.type || a.action || 'ACTIVITY',
        description: a.description || a.message || 'Activity',
        time: a.time || formatTimeAgo(a.createdAt),
        user: a.user || a.performedBy || 'System',
      })));

      // Expansion opportunities
      setExpansionOpps((expansionRes.data || []).slice(0, 3).map((e: any) => ({
        companyName: e.companyName || 'Unknown',
        priority: e.priority || 'MEDIUM',
        recommendation: e.recommendation || 'Review opportunity',
        estimatedValue: e.estimatedExpansionValue || 0,
      })));

      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set default values on error
      setMetrics({
        mrr: 0, arr: 0, activeCustomers: 0, hotLeads: 0,
        openDeals: 0, pipelineValue: 0, ticketsOpen: 0, atRiskCustomers: 0,
      });
      setActivities([]);
      setExpansionOpps([]);
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return 'Unknown';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    }
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(2)} L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="admin-control-tower loading">
        <div className="spinner"></div>
        <p>Loading Control Tower...</p>
      </div>
    );
  }

  return (
    <div className="admin-control-tower">
      {/* Header */}
      <header className="control-tower-header">
        <div className="header-content">
          <h1>Control Tower</h1>
          <span className="subtitle">Industrial Intelligence Revenue Operations</span>
        </div>
        <div className="header-status">
          <span className="status-indicator online"></span>
          <span>All Systems Operational</span>
        </div>
      </header>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        <motion.div
          className="metric-card primary"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="metric-icon">₹</div>
          <div className="metric-content">
            <span className="metric-value">{formatCurrency(metrics?.mrr || 0)}</span>
            <span className="metric-label">MRR</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card primary"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="metric-icon">📈</div>
          <div className="metric-content">
            <span className="metric-value">{formatCurrency(metrics?.arr || 0)}</span>
            <span className="metric-label">ARR</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="metric-icon">🏢</div>
          <div className="metric-content">
            <span className="metric-value">{metrics?.activeCustomers}</span>
            <span className="metric-label">Active Customers</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card hot"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <div className="metric-icon">🔥</div>
          <div className="metric-content">
            <span className="metric-value">{metrics?.hotLeads}</span>
            <span className="metric-label">Hot Leads (≥70)</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="metric-icon">💼</div>
          <div className="metric-content">
            <span className="metric-value">{metrics?.openDeals}</span>
            <span className="metric-label">Open Deals</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <div className="metric-icon">📊</div>
          <div className="metric-content">
            <span className="metric-value">{formatCurrency(metrics?.pipelineValue || 0)}</span>
            <span className="metric-label">Pipeline Value</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card warning"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="metric-icon">🎫</div>
          <div className="metric-content">
            <span className="metric-value">{metrics?.ticketsOpen}</span>
            <span className="metric-label">Open Tickets</span>
          </div>
        </motion.div>

        <motion.div
          className="metric-card danger"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <div className="metric-icon">⚠️</div>
          <div className="metric-content">
            <span className="metric-value">{metrics?.atRiskCustomers}</span>
            <span className="metric-label">At Risk</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-btn">
            <span className="action-icon">📥</span>
            <span>View Hot Leads</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">📅</span>
            <span>Schedule Demo</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">📄</span>
            <span>Create Proposal</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">📊</span>
            <span>Revenue Report</span>
          </button>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="activity-feed">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {activities.map((activity) => (
            <motion.div
              key={activity.id}
              className={`activity-item ${activity.type.toLowerCase()}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="activity-badge">{activity.type}</div>
              <div className="activity-content">
                <p>{activity.description}</p>
                <span className="activity-meta">{activity.time} • {activity.user}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modules Navigation */}
      <div className="modules-nav">
        <h2>Revenue OS Modules</h2>
        <div className="modules-grid">
          <a href="/admin/leads" className="module-card">
            <span className="module-icon">📋</span>
            <span className="module-name">Lead Intelligence</span>
          </a>
          <a href="/admin/crm" className="module-card">
            <span className="module-icon">🏢</span>
            <span className="module-name">CRM</span>
          </a>
          <a href="/admin/demos" className="module-card">
            <span className="module-icon">🎯</span>
            <span className="module-name">Demo Management</span>
          </a>
          <a href="/admin/proposals" className="module-card">
            <span className="module-icon">📝</span>
            <span className="module-name">Proposals</span>
          </a>
          <a href="/admin/billing" className="module-card">
            <span className="module-icon">💳</span>
            <span className="module-name">Billing</span>
          </a>
          <a href="/admin/support" className="module-card">
            <span className="module-icon">🎫</span>
            <span className="module-name">Support</span>
          </a>
          <a href="/admin/retention" className="module-card">
            <span className="module-icon">❤️</span>
            <span className="module-name">Retention</span>
          </a>
          <a href="/admin/finance" className="module-card">
            <span className="module-icon">📊</span>
            <span className="module-name">Finance</span>
          </a>
        </div>
      </div>

      <style>{`
        .admin-control-tower {
          min-height: 100vh;
          background: hsl(0 0% 2%);
          background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%);
          color: hsl(45 10% 96%);
          padding: 2rem;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .control-tower-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid hsl(47 98% 50% / 0.1);
        }

        .header-content h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .header-content .subtitle {
          color: hsl(45 5% 45%);
          font-size: 0.875rem;
        }

        .header-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: hsl(45 5% 55%);
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-indicator.online {
          background: hsl(142 76% 36%);
          box-shadow: 0 0 10px hsl(142 76% 36% / 0.5);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          background: hsl(0 0% 4%);
          border-radius: 12px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border: 1px solid hsl(47 98% 50% / 0.1);
          transition: all 0.3s ease;
        }

        .metric-card:hover {
          background: hsl(0 0% 6%);
          transform: translateY(-2px);
          border-color: hsl(47 98% 50% / 0.2);
          box-shadow: 0 10px 40px hsl(0 0% 0% / 0.3);
        }

        .metric-card.primary {
          border-color: hsl(47 98% 50% / 0.3);
          background: hsl(47 98% 50% / 0.05);
        }

        .metric-card.primary:hover {
          background: hsl(47 98% 50% / 0.1);
          box-shadow: 0 10px 40px hsl(47 98% 50% / 0.1);
        }

        .metric-card.hot {
          border-color: hsl(25 95% 53% / 0.3);
          background: hsl(25 95% 53% / 0.1);
        }

        .metric-card.warning {
          border-color: hsl(47 98% 50% / 0.3);
          background: hsl(47 98% 50% / 0.1);
        }

        .metric-card.danger {
          border-color: hsl(1 82% 35% / 0.3);
          background: hsl(1 82% 35% / 0.15);
        }

        .metric-icon {
          font-size: 1.5rem;
        }

        .metric-content {
          display: flex;
          flex-direction: column;
        }

        .metric-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: hsl(45 10% 96%);
        }

        .metric-label {
          font-size: 0.75rem;
          color: hsl(45 5% 45%);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .quick-actions, .activity-feed, .modules-nav {
          background: hsl(0 0% 4%);
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          border: 1px solid hsl(47 98% 50% / 0.1);
        }

        .quick-actions h2, .activity-feed h2, .modules-nav h2 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: hsl(45 5% 55%);
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 0.75rem;
        }

        .action-btn {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.15);
          border-radius: 8px;
          padding: 1rem;
          color: hsl(45 10% 96%);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
        }

        .action-btn:hover {
          background: hsl(47 98% 50% / 0.1);
          border-color: hsl(47 98% 50% / 0.3);
          transform: translateY(-2px);
          box-shadow: 0 10px 30px hsl(47 98% 50% / 0.1);
        }

        .action-icon {
          font-size: 1.25rem;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 0.75rem;
          background: hsl(0 0% 6%);
          border-radius: 8px;
          border: 1px solid hsl(47 98% 50% / 0.05);
        }

        .activity-badge {
          font-size: 0.625rem;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          background: hsl(47 98% 50% / 0.2);
          color: hsl(47 98% 50%);
          font-weight: 600;
        }

        .activity-item.lead .activity-badge {
          background: hsl(142 76% 36% / 0.2);
          color: hsl(142 76% 45%);
        }

        .activity-item.deal .activity-badge {
          background: hsl(280 65% 55% / 0.2);
          color: hsl(280 65% 65%);
        }

        .activity-item.ticket .activity-badge {
          background: hsl(47 98% 50% / 0.2);
          color: hsl(47 98% 50%);
        }

        .activity-item.invoice .activity-badge {
          background: hsl(47 98% 50% / 0.2);
          color: hsl(47 98% 50%);
        }

        .activity-content p {
          margin: 0;
          font-size: 0.875rem;
          color: hsl(45 10% 96%);
        }

        .activity-meta {
          font-size: 0.75rem;
          color: hsl(45 5% 35%);
        }

        .modules-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 0.75rem;
        }

        .module-card {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 8px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: hsl(45 10% 96%);
          transition: all 0.3s ease;
        }

        .module-card:hover {
          background: hsl(47 98% 50% / 0.1);
          border-color: hsl(47 98% 50% / 0.3);
          transform: translateY(-2px);
          box-shadow: 0 10px 30px hsl(47 98% 50% / 0.1);
        }

        .module-icon {
          font-size: 1.5rem;
        }

        .module-name {
          font-size: 0.75rem;
          text-align: center;
        }

        .loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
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

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AdminControlTower;
