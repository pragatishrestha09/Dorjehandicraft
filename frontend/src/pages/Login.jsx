import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.message || data.errors?.[0]?.msg || 'Invalid email or password.');
        return;
      }

      setUser(data.user);
      navigate('/', { replace: true });
    } catch {
      setError('Unable to reach server. Please ensure the backend and MySQL are running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-card">
        <div className="eyebrow">Himalayan Sacred Arts</div>
        <h1>Welcome Back</h1>
        <p className="admin-auth-sub">
          Sign in to your account to manage enquiries and saved pieces.
        </p>

        <form onSubmit={handleSubmit} className="enquiry-form">
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <p className="form-status error">{error}</p>}

          <button type="submit" className="btn-solid" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer-links">
          <span>
            New here? <Link to="/signup">Create an account</Link>
          </span>
          <Link to="/admin/login">Workshop Admin Sign In</Link>
        </div>
      </div>
    </main>
  );
}
