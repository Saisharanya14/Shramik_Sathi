import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { deleteMyProfile, getMyProfile, updateMyProfile } from '../services/userService';
import { getApiErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function ProfilePage() {
  const { setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    phoneNumber: '',
    role: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    skillsInput: '',
    experience: '',
    location: '',
    village: '',
    district: '',
    state: '',
    pincode: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await getMyProfile();
        const u = data.user;
        if (active && u) {
          setUser(u);
          setForm({
            fullName: u.fullName || '',
            phoneNumber: u.phoneNumber || '',
            role: u.role || '',
            email: u.email || '',
            dateOfBirth: u.dateOfBirth ? u.dateOfBirth.slice(0, 10) : '',
            gender: u.gender || '',
            skillsInput: Array.isArray(u.skills) ? u.skills.join(', ') : '',
            experience: u.experience || '',
            location: u.location || '',
            village: u.village || '',
            district: u.district || '',
            state: u.state || '',
            pincode: u.pincode || '',
          });
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [setUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
      setError('Pincode must be a valid 6-digit number.');
      return;
    }

    const skills = form.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      setSaving(true);
      const data = await updateMyProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        skills,
        experience: form.experience.trim(),
        location: form.location.trim(),
        village: form.village.trim(),
        district: form.district.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      });
      setUser(data.user);
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your Shramik Saathi account?')) {
      return;
    }
    try {
      setDeleting(true);
      await deleteMyProfile();
      logout();
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete account.'));
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your profile..." />;

  return (
    <div className="card form-card">
      <div className="form-header-bar">
        <div className="feature-icon-box feature-icon-green" style={{ marginBottom: 0 }}>
          <Icon name={form.role === 'employer' ? 'building' : 'user'} size={22} />
        </div>
        <div>
          <h1 style={{ color: 'var(--emerald-900)', fontSize: '1.55rem', marginBottom: '0.2rem' }}>
            My Profile
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Account Type: <strong style={{ textTransform: 'capitalize' }}>{form.role}</strong> &bull; Phone:{' '}
            <strong>{form.phoneNumber}</strong>
          </p>
        </div>
      </div>

      <AlertBanner type="success" message={successMsg} />
      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSave} className="form-grid">
        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              id="fullName"
              name="fullName"
              className="form-control"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              value={form.email}
              onChange={handleChange}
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
            <label htmlFor="gender">Gender</label>
            <select id="gender" name="gender" className="form-control" value={form.gender} onChange={handleChange}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="skillsInput">Skills (comma-separated)</label>
            <input
              id="skillsInput"
              name="skillsInput"
              className="form-control"
              value={form.skillsInput}
              onChange={handleChange}
              placeholder="e.g., Masonry, Painting"
            />
          </div>
          <div className="form-group">
            <label htmlFor="experience">Experience</label>
            <input
              id="experience"
              name="experience"
              className="form-control"
              value={form.experience}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="location">Area / Locality</label>
            <input
              id="location"
              name="location"
              className="form-control"
              value={form.location}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="village">Village</label>
            <input
              id="village"
              name="village"
              className="form-control"
              value={form.village}
              onChange={handleChange}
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
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.6rem' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Profile...' : 'Save Changes'}
          </button>
          <button type="button" className="btn btn-danger" disabled={deleting} onClick={handleDeleteAccount}>
            {deleting ? 'Deleting Account...' : 'Delete Account'}
          </button>
        </div>
      </form>
    </div>
  );
}
