import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchJobById } from '../services/jobService';
import { applyForJob } from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function JobDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    let active = true;
    const loadJob = async () => {
      try {
        setLoading(true);
        const data = await fetchJobById(id);
        if (active) setJob(data.job);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Could not load job details.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadJob();
    return () => {
      active = false;
    };
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplySuccess('');

    try {
      setApplying(true);
      const data = await applyForJob(id, note);
      setApplySuccess(data.message || 'Application submitted successfully!');
      setNote('');
    } catch (err) {
      setApplyError(getApiErrorMessage(err, 'Failed to submit application.'));
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading job details..." />;

  if (error || !job) {
    return (
      <div className="card">
        <AlertBanner type="error" message={error || 'Job not found.'} />
        <Link to="/jobs" className="btn btn-outline">
          <Icon name="arrowLeft" size={16} />
          <span>Back to Find Jobs</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="card detail-hero-card">
      <div className="job-card-header" style={{ marginBottom: '0.9rem' }}>
        <div>
          <h1 style={{ color: 'var(--emerald-900)', fontSize: 'clamp(1.45rem, 2.5vw, 1.85rem)', marginBottom: '0.35rem' }}>
            {job.title}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Category: <strong>{job.category}</strong> &bull; Posted by{' '}
            <strong>{job.employer?.fullName || 'Employer'}</strong>
          </p>
        </div>
        <StatusBadge status={job.jobStatus} />
      </div>

      <div className="job-wage-pill" style={{ marginBottom: '1.35rem', padding: '0.5rem 1rem' }}>
        <span className="job-wage" style={{ fontSize: '1.5rem' }}>₹{job.dailyWage}</span>
        <span className="job-wage-unit" style={{ fontSize: '0.92rem' }}>/ day</span>
      </div>

      <div className="detail-spec-grid">
        <div className="detail-spec-tile">
          <div className="detail-spec-label">
            <Icon name="mapPin" size={13} />
            <span>Location</span>
          </div>
          <div className="detail-spec-value">{job.location}</div>
        </div>

        {job.village && (
          <div className="detail-spec-tile">
            <div className="detail-spec-label">Village / Town</div>
            <div className="detail-spec-value">{job.village}</div>
          </div>
        )}

        {job.district && (
          <div className="detail-spec-tile">
            <div className="detail-spec-label">District</div>
            <div className="detail-spec-value">{job.district}</div>
          </div>
        )}

        {job.pincode && (
          <div className="detail-spec-tile">
            <div className="detail-spec-label">Pincode</div>
            <div className="detail-spec-value">{job.pincode}</div>
          </div>
        )}

        <div className="detail-spec-tile">
          <div className="detail-spec-label">
            <Icon name="users" size={13} />
            <span>Workers Required</span>
          </div>
          <div className="detail-spec-value">{job.numberOfWorkers}</div>
        </div>

        <div className="detail-spec-tile">
          <div className="detail-spec-label">
            <Icon name="clock" size={13} />
            <span>Work Duration</span>
          </div>
          <div className="detail-spec-value">{job.workDuration}</div>
        </div>

        <div className="detail-spec-tile">
          <div className="detail-spec-label">
            <Icon name="phone" size={13} />
            <span>Contact Number</span>
          </div>
          <div className="detail-spec-value">{job.contactNumber}</div>
        </div>
      </div>

      <div style={{ marginBottom: '1.35rem' }}>
        <h3 style={{ marginBottom: '0.45rem', color: 'var(--emerald-900)' }}>Work Description</h3>
        <p style={{ whiteSpace: 'pre-line', color: 'var(--text-dark)' }}>{job.description}</p>
      </div>

      {job.requiredSkills?.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '0.55rem', color: 'var(--emerald-900)' }}>Required Skills</h3>
          <div className="skills-row">
            {job.requiredSkills.map((skill, idx) => (
              <span key={`${skill}-${idx}`} className="badge badge-skill">{skill}</span>
            ))}
          </div>
        </div>
      )}

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.4rem 0' }} />

      {!isAuthenticated && (
        <div className="alert alert-info">
          <Icon name="info" size={18} />
          <span>
            Want to apply for this job?{' '}
            <Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>
              Login as a Labourer
            </Link>{' '}
            or{' '}
            <Link to="/register" style={{ fontWeight: 700, textDecoration: 'underline' }}>
              Register
            </Link>
            .
          </span>
        </div>
      )}

      {isAuthenticated && user?.role === 'employer' && (
        <AlertBanner
          type="info"
          message="You are logged in as an Employer. Only Labourer accounts can apply for jobs."
        />
      )}

      {isAuthenticated && user?.role === 'labour' && (
        <div>
          <h3 style={{ marginBottom: '0.7rem', color: 'var(--emerald-900)' }}>Apply for This Job</h3>
          <AlertBanner type="success" message={applySuccess} />
          <AlertBanner type="error" message={applyError} />

          {job.jobStatus !== 'open' ? (
            <AlertBanner type="info" message="This job is currently closed and not accepting applications." />
          ) : (
            <form onSubmit={handleApply} className="form-grid">
              <div className="form-group">
                <label htmlFor="note">Short Note to Employer (optional)</label>
                <textarea
                  id="note"
                  rows={3}
                  className="form-control"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share your availability or relevant experience..."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-accent" disabled={applying}>
                  <span>{applying ? 'Submitting Application...' : 'Apply Now'}</span>
                  {!applying && <Icon name="arrowRight" size={16} />}
                </button>
                <Link to="/labour/applications" className="btn btn-outline">
                  View My Applications
                </Link>
              </div>
            </form>
          )}
        </div>
      )}

      <div style={{ marginTop: '1.35rem' }}>
        <Link to="/jobs" className="btn btn-outline btn-sm">
          <Icon name="arrowLeft" size={14} />
          <span>Back to All Jobs</span>
        </Link>
      </div>
    </div>
  );
}
