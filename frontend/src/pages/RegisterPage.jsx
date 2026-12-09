import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    dateOfBirth: '',
    gender: '',
    role: 'labour',
    skillsInput: '',
    experience: '',
    location: '',
    village: '',
    district: '',
    state: '',
    pincode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(form.phoneNumber.trim())) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
      setError('Pincode must be a valid 6-digit number.');
      return;
    }

    const skills = form.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      fullName: form.fullName.trim(),
      phoneNumber: form.phoneNumber.trim(),
      email: form.email.trim() || undefined,
      password: form.password,
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      role: form.role,
      skills,
      experience: form.experience.trim() || undefined,
      location: form.location.trim() || undefined,
      village: form.village.trim() || undefined,
      district: form.district.trim() || undefined,
      state: form.state.trim() || undefined,
      pincode: form.pincode.trim() || undefined,
    };

    try {
      setSubmitting(true);
      await register(payload);
      navigate('/login', {
        state: { registeredMessage: 'Account created successfully! Please log in to continue.' },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <div className="form-header-bar">
        <div className="feature-icon-box feature-icon-orange" style={{ marginBottom: 0 }}>
          <Icon name="user" size={22} />
        </div>
        <div>
          <h1 style={{ color: 'var(--emerald-900)', fontSize: '1.55rem', marginBottom: '0.2rem' }}>
            Create Your Account
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Join Shramik Saathi as a Labourer looking for work or an Employer hiring local workers.
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label>Select Your Role *</label>
          <div className="role-selector">
            <button
              type="button"
              className={`role-option ${form.role === 'labour' ? 'selected' : ''}`}
              onClick={() => setForm((p) => ({ ...p, role: 'labour' }))}
            >
              <span className="role-option-icon">
                <Icon name="wrench" size={19} />
              </span>
              <strong>Labourer / Worker</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Find daily-wage jobs</div>
            </button>
            <button
              type="button"
              className={`role-option ${form.role === 'employer' ? 'selected' : ''}`}
              onClick={() => setForm((p) => ({ ...p, role: 'employer' }))}
            >
              <span className="role-option-icon">
                <Icon name="building" size={19} />
              </span>
              <strong>Employer / Job Provider</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Post jobs &amp; hire workers</div>
            </button>
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              id="fullName"
              name="fullName"
              className="form-control"
              value={form.fullName}
              onChange={handleChange}
              placeholder="e.g., Ramesh Kumar"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number (10 digits) *</label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              className="form-control"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="e.g., 9876543210"
              maxLength={10}
              required
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="password">Password (min 6 chars) *</label>
            <input
              id="password"
              name="password"
              type="password"
              className="form-control"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email (optional)</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="dateOfBirth">Date of Birth</label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              className="form-control"
              value={form.dateOfBirth}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="gender">Gender (optional)</label>
            <select id="gender" name="gender" className="form-control" value={form.gender} onChange={handleChange}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {form.role === 'labour' && (
          <div className="form-grid two-col">
            <div className="form-group">
              <label htmlFor="skillsInput">Skills (comma-separated)</label>
              <input
                id="skillsInput"
                name="skillsInput"
                className="form-control"
                value={form.skillsInput}
                onChange={handleChange}
                placeholder="e.g., Masonry, Farming, Loading"
              />
            </div>
            <div className="form-group">
              <label htmlFor="experience">Experience (optional)</label>
              <input
                id="experience"
                name="experience"
                className="form-control"
                value={form.experience}
                onChange={handleChange}
                placeholder="e.g., 3 years"
              />
            </div>
          </div>
        )}

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="location">Area / Locality</label>
            <input
              id="location"
              name="location"
              className="form-control"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Danapur Road"
            />
          </div>
          <div className="form-group">
            <label htmlFor="village">Village / Town</label>
            <input
              id="village"
              name="village"
              className="form-control"
              value={form.village}
              onChange={handleChange}
              placeholder="e.g., Rampur"
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="district">District</label>
            <input
              id="district"
              name="district"
              className="form-control"
              value={form.district}
              onChange={handleChange}
              placeholder="e.g., Patna"
            />
          </div>
          <div className="form-group">
            <label htmlFor="state">State</label>
            <input
              id="state"
              name="state"
              className="form-control"
              value={form.state}
              onChange={handleChange}
              placeholder="e.g., Bihar"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="pincode">Pincode (6 digits)</label>
          <input
            id="pincode"
            name="pincode"
            className="form-control"
            value={form.pincode}
            onChange={handleChange}
            maxLength={6}
            placeholder="e.g., 800001"
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          <span>{submitting ? 'Creating Account...' : 'Register Account'}</span>
          {!submitting && <Icon name="arrowRight" size={16} />}
        </button>
      </form>

      <p style={{ marginTop: '1.25rem', fontSize: '0.92rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--green-main)', fontWeight: 700 }}>
          Login here
        </Link>
      </p>
    </div>
  );
}
