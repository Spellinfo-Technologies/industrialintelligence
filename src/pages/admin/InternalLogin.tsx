import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useInternalAuth } from '@/contexts/InternalAuthContext';

interface LoginForm {
  email: string;
  password: string;
}

const InternalLogin: React.FC = () => {
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, isAuthenticated } = useInternalAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: Location })?.from?.pathname || '/internal/control-tower';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(form.email, form.password);
      navigate('/internal/control-tower', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="internal-login">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">🏭</span>
            <span className="logo-text">Industrial Intelligence</span>
          </div>
          <h1>Internal Operations</h1>
          <p>Revenue OS Access</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <motion.div
              className="error-message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="your@industrialintelligence.io"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? (
              <span className="spinner-small"></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Authorized personnel only</p>
          <p className="security-note">
            <span className="lock-icon">🔒</span>
            Bank-grade encryption • Audit logged
          </p>
        </div>
      </motion.div>

      <style>{`
        .internal-login {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsl(0 0% 2%);
          background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%);
          padding: 2rem;
        }

        .login-card {
          background: hsl(0 0% 4%);
          border: 1px solid hsl(47 98% 50% / 0.15);
          border-radius: 16px;
          padding: 2.5rem;
          width: 100%;
          max-width: 400px;
          backdrop-filter: blur(10px);
          box-shadow: 0 0 60px hsl(47 98% 50% / 0.05);
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .logo-icon { font-size: 2rem; }

        .logo-text {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .login-header h1 {
          font-size: 1.5rem;
          font-weight: 600;
          color: hsl(45 10% 96%);
          margin: 0;
        }

        .login-header p {
          color: hsl(45 5% 45%);
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.875rem;
          font-weight: 500;
          color: hsl(45 5% 55%);
        }

        .form-group input {
          background: hsl(0 0% 6%);
          border: 1px solid hsl(47 98% 50% / 0.1);
          border-radius: 8px;
          padding: 0.875rem 1rem;
          color: hsl(45 10% 96%);
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: hsl(47 98% 50%);
          box-shadow: 0 0 0 3px hsl(47 98% 50% / 0.1);
        }

        .form-group input::placeholder { color: hsl(45 5% 35%); }

        .login-btn {
          background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%);
          border: none;
          border-radius: 8px;
          padding: 1rem;
          color: hsl(0 0% 2%);
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3);
        }

        .login-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .error-message {
          background: hsl(1 82% 30% / 0.2);
          border: 1px solid hsl(1 82% 35% / 0.4);
          border-radius: 8px;
          padding: 0.75rem 1rem;
          color: hsl(1 82% 70%);
          font-size: 0.875rem;
        }

        .login-footer {
          margin-top: 2rem;
          text-align: center;
        }

        .login-footer p {
          color: hsl(45 5% 35%);
          font-size: 0.75rem;
          margin: 0;
        }

        .security-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 0.5rem !important;
          color: hsl(47 98% 50% / 0.6) !important;
        }

        .lock-icon { font-size: 0.875rem; }

        .spinner-small {
          width: 20px;
          height: 20px;
          border: 2px solid hsl(0 0% 2% / 0.3);
          border-top-color: hsl(0 0% 2%);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default InternalLogin;
