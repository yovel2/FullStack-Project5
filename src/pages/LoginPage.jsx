/* ============================================================
   src/pages/LoginPage.jsx
   Login: validates username + website field as password.
   ============================================================ */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsersByUsername } from '../api/api';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const users = await getUsersByUsername(form.username.trim());
      if (users.length === 0) { setError('Username not found.'); return; }
      const user = users[0];
      // Password = the user's website field
      if (user.website !== form.password.trim()) { setError('Incorrect password.'); return; }
      login(user);
    } catch (err) {
      setError('Connection error. Is the JSON-Server running on port 3001?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <div className="auth-logo">⚡</div>
        <h1>Welcome back</h1>
        <p className="subtitle">Sign in to your account</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" type="text" placeholder="e.g. Bret" value={form.username} onChange={handleChange} autoComplete="username" />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password <span style={{color:'var(--text-muted)',fontWeight:400}}>(website field)</span></label>
            <input id="password" name="password" type="password" placeholder="e.g. hildegard.org" value={form.password} onChange={handleChange} autoComplete="current-password" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}
