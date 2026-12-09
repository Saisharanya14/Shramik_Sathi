import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { createJob } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

const CATEGORIES = [
  'Construction',
  'Agriculture',
  'Rice Mill',
  'Water Plant',
  'Factory / Industry',
  'Shop / Retail',
  'Loading / Transport',
  'Plumbing / Electrical',
  'Painting',
  'Other',
];

export function PostJobPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'Construction',
    description: '',
    skillsInput: '',
    location: user?.location || '',
    village: user?.village || '',
    district: user?.district || '',
    pincode: user?.pincode || '',
    dailyWage: '',
    numberOfWorkers: 1,
    workDuration: '',
    contactNumber: user?.phoneNumber || '',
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

    if (!/^\d{10}$/.test(form.contactNumber.trim())) {
      setError('Contact number must be a valid 10-digit number.');
      return;
    }
    if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
      setError('Pincode must be a valid 6-digit number.');
      return;
    }

    const requiredSkills = form.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      setSubmitting(true);
      await createJob({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        requiredSkills,
        location: form.location.trim(),
        village: form.village.trim() || undefined,
        district: form.district.trim() || undefined,
        pincode: form.pincode.trim() || undefined,
        dailyWage: Number(form.dailyWage),
        numberOfWorkers: Number(form.numberOfWorkers),
        workDuration: form.workDuration.trim(),
        contactNumber: form.contactNumber.trim(),
      });
      navigate('/employer/manage-jobs', {
        state: { successMessage: 'Job posted successfully!' },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not post job. Please check all fields.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <div className="form-header-bar">
        <div className="feature-icon-box feature-icon-orange" style={{ marginBottom: 0 }}>
          <Icon name="briefcase" size={22} />
        </div>
        <div>
          <h1 style={{ color: 'var(--emerald-900)', fontSize: '1.55rem', marginBottom: '0.2rem' }}>
            Post a New Job
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Publish daily-wage requirements so local workers can find and apply quickly.
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="title">Job Title *</label>
            <input
              id="title"
              name="title"
              className="form-control"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Rice Mill Loading Helper"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select id="category" name="category" className="form-control" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Work Description *</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            className="form-control"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the work timing, tasks, and requirements (at least 10 characters)..."
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="skillsInput">Required Skills (comma-separated)</label>
          <input
            id="skillsInput"
            name="skillsInput"
            className="form-control"
            value={form.skillsInput}
            onChange={handleChange}
            placeholder="e.g., Loading, Masonry, Harvesting"
          />
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="dailyWage">Daily Wage (₹) *</label>
            <input
              id="dailyWage"
              name="dailyWage"
              type="number"
              min="1"
              className="form-control"
              value={form.dailyWage}
              onChange={handleChange}
              placeholder="e.g., 650"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="numberOfWorkers">Workers Needed *</label>
            <input
              id="numberOfWorkers"
              name="numberOfWorkers"
              type="number"
              min="1"
              className="form-control"
              value={form.numberOfWorkers}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="workDuration">Work Duration *</label>
            <input
              id="workDuration"
              name="workDuration"
              className="form-control"
              value={form.workDuration}
              onChange={handleChange}
              placeholder="e.g., 10 days / 1 month"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contactNumber">Contact Number (10 digits) *</label>
            <input
              id="contactNumber"
              name="contactNumber"
              className="form-control"
              value={form.contactNumber}
              onChange={handleChange}
              maxLength={10}
              required
            />
          </div>
        </div>

        <div className="form-grid two-col">
          <div className="form-group">
            <label htmlFor="location">Work Location / Address *</label>
            <input
              id="location"
              name="location"
              className="form-control"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Industrial Area, Danapur"
              required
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
        </div>

        <button type="submit" className="btn btn-accent btn-lg" disabled={submitting}>
          <Icon name="plus" size={17} />
          <span>{submitting ? 'Publishing Job...' : 'Publish Job'}</span>
        </button>
      </form>
    </div>
  );
}
