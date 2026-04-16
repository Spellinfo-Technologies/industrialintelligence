import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';

const AdminLayout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/internal/control-tower', label: 'Control Tower', icon: '🎯' },
    { path: '/internal/leads', label: 'Lead Intelligence', icon: '📋' },
    { path: '/internal/demos', label: 'Demo Management', icon: '🎥' },
    { path: '/internal/proposals', label: 'Proposals', icon: '📝' },
    { path: '/internal/crm', label: 'CRM & Pipeline', icon: '🏢' },
    { path: '/internal/ai-sales', label: 'AI Sales', icon: '🤖' },
    { path: '/internal/expansion', label: 'Expansion', icon: '📈' },
    { path: '/internal/retention', label: 'Retention', icon: '❤️' },
    { path: '/internal/support', label: 'Support', icon: '🎫' },
    { path: '/internal/billing', label: 'Billing', icon: '💳' },
    { path: '/internal/finance', label: 'Finance', icon: '💰' },
    { path: '/internal/abm', label: 'ABM Playbooks', icon: '🎯' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <span className="logo">🏭</span>
          <div className="title">
            <span className="main">Industrial Intelligence</span>
            <span className="sub">Revenue OS</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="avatar">👤</span>
            <div className="user-details">
              <span className="name">Founder</span>
              <span className="role">Full Access</span>
            </div>
          </div>
          <Link to="/internal/login" className="logout-btn">Logout</Link>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>

      <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: hsl(0 0% 2%);
        }

        .admin-sidebar {
          width: 260px;
          background: hsl(0 0% 4%);
          border-right: 1px solid hsl(47 98% 50% / 0.1);
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          left: 0;
          top: 0;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.5rem;
          border-bottom: 1px solid hsl(47 98% 50% / 0.1);
        }

        .sidebar-header .logo {
          font-size: 1.5rem;
        }

        .sidebar-header .title {
          display: flex;
          flex-direction: column;
        }

        .sidebar-header .main {
          font-weight: 600;
          color: hsl(45 10% 96%);
          font-size: 0.875rem;
        }

        .sidebar-header .sub {
          font-size: 0.75rem;
          color: hsl(47 98% 50%);
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0.75rem;
          overflow-y: auto;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          color: hsl(45 5% 55%);
          text-decoration: none;
          margin-bottom: 0.25rem;
          transition: all 0.2s ease;
        }

        .nav-item:hover {
          background: hsl(47 98% 50% / 0.05);
          color: hsl(45 10% 96%);
        }

        .nav-item.active {
          background: hsl(47 98% 50% / 0.1);
          color: hsl(47 98% 50%);
        }

        .nav-icon {
          font-size: 1.125rem;
        }

        .nav-label {
          font-size: 0.875rem;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid hsl(47 98% 50% / 0.1);
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .user-info .avatar {
          font-size: 1.5rem;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-details .name {
          font-size: 0.875rem;
          font-weight: 600;
          color: hsl(45 10% 96%);
        }

        .user-details .role {
          font-size: 0.75rem;
          color: hsl(47 98% 50%);
        }

        .logout-btn {
          display: block;
          width: 100%;
          padding: 0.5rem;
          text-align: center;
          background: hsl(1 82% 30% / 0.15);
          border: 1px solid hsl(1 82% 35% / 0.3);
          border-radius: 6px;
          color: hsl(1 82% 65%);
          text-decoration: none;
          font-size: 0.75rem;
        }

        .logout-btn:hover {
          background: hsl(1 82% 30% / 0.25);
        }

        .admin-main {
          flex: 1;
          margin-left: 260px;
          min-height: 100vh;
          background: hsl(0 0% 2%);
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
