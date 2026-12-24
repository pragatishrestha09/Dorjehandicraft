import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/admin/me', { credentials: 'include' })
      .then((res) => {
        if (res.ok) navigate('/admin', { replace: true });
      })
      .catch(() => {});
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(
          data.errors?.[0]?.msg ||
            data.message ||
            'Invalid credentials. Please try again.'
        );
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setError('Unable to reach server. Ensure the backend and MySQL are running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-card">
        <div className="eyebrow">Himalayan Sacred Arts</div>
        <h1>Admin Sign In</h1>
        <p className="admin-auth-sub">
          Manage sculptures, workshop listings, and customer enquiries.
        </p>

        <form onSubmit={handleSubmit} className="enquiry-form">
          <div className="form-field">
            <label htmlFor="admin-user">Username</label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>

          <div className="form-field">
            <label htmlFor="admin-pass">Password</label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && <p className="form-status error">{error}</p>}

          <button type="submit" className="btn-solid" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <Link to="/" className="back-link" style={{ marginTop: '20px' }}>
          &larr; Return to Storefront
        </Link>
      </div>
    </main>
  );
}
