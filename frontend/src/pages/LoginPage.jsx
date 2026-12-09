import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const registeredMessage = location.state?.registeredMessage || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(phoneNumber.trim())) {
      setError('Please enter your 10-digit registered phone number.');
      return;
    }

    try {
      setSubmitting(true);
      const loggedInUser = await login({
        phoneNumber: phoneNumber.trim(),
        password,
      });
      const destination =
        loggedInUser.role === 'employer' ? '/employer/dashboard' : '/labour/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card" style={{ maxWidth: '480px', marginTop: '1rem' }}>
      <div className="form-header-bar">
        <div className="feature-icon-box feature-icon-green" style={{ marginBottom: 0 }}>
          <Icon name="shield" size={22} />
        </div>
        <div>
          <h1 style={{ color: 'var(--emerald-900)', fontSize: '1.5rem', marginBottom: '0.2rem' }}>
            Welcome Back
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Sign in with your registered mobile number and password.
          </p>
        </div>
      </div>

      <AlertBanner type="success" message={registeredMessage} />
      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="phoneNumber">Phone Number</label>
          <input
            id="phoneNumber"
            className="form-control"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            maxLength={10}
            placeholder="10-digit mobile number"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ marginTop: '0.25rem' }}>
          <span>{submitting ? 'Signing In...' : 'Login to Account'}</span>
          {!submitting && <Icon name="arrowRight" size={16} />}
        </button>
      </form>

      <p style={{ marginTop: '1.25rem', fontSize: '0.92rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        New to Shramik Saathi?{' '}
        <Link to="/register" style={{ color: 'var(--orange-deep)', fontWeight: 700 }}>
          Create a free account
        </Link>
      </p>
    </div>
  );
}
