import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchMyApplications } from '../services/applicationService';
import { fetchOpenJobs } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { JobCard } from '../components/JobCard';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { TiltCard3D } from '../components/TiltCard3D';
import { Icon } from '../components/Icon';

export function LabourDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [appData, jobData] = await Promise.all([
          fetchMyApplications({ page: 1, limit: 20 }),
          fetchOpenJobs({
            page: 1,
            limit: 4,
            pincode: user?.pincode || undefined,
          }),
        ]);
        if (active) {
          setApplications(appData.applications || []);
          setRecommendedJobs(jobData.jobs || []);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load labourer dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [user?.pincode]);

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.applicationStatus === 'pending').length,
    accepted: applications.filter((a) => a.applicationStatus === 'accepted').length,
    rejected: applications.filter((a) => a.applicationStatus === 'rejected').length,
  };

  if (loading) return <LoadingSpinner label="Loading your labourer dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.fullName}</h1>
          <p style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Icon name="mapPin" size={15} />
            <span>
              {user?.district || user?.location || 'Location not set'}
              {user?.pincode ? ` • Pincode ${user.pincode}` : ''}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/jobs" className="btn btn-primary">
            <Icon name="search" size={16} />
            <span>Find Jobs</span>
          </Link>
          <Link to="/profile" className="btn btn-outline">
            Update Skills &amp; Profile
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Total Applications</span>
            <span className="stat-icon"><Icon name="layers" size={17} /></span>
          </div>
          <div className="stat-value">{counts.total}</div>
        </div>
        <div className="stat-card accent">
          <div className="stat-card-top">
            <span className="stat-label">Pending Review</span>
            <span className="stat-icon"><Icon name="clock" size={17} /></span>
          </div>
          <div className="stat-value">{counts.pending}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Accepted</span>
            <span className="stat-icon"><Icon name="checkCircle" size={17} /></span>
          </div>
          <div className="stat-value">{counts.accepted}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Rejected</span>
            <span className="stat-icon"><Icon name="alertCircle" size={17} /></span>
          </div>
          <div className="stat-value">{counts.rejected}</div>
        </div>
      </div>

      <section style={{ marginBottom: '2.25rem' }}>
        <div className="page-header">
          <h2>Recent Applications</h2>
          <Link to="/labour/applications" className="btn btn-outline btn-sm">
            View All Applications
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--text-muted)' }}>
              You have not applied to any jobs yet. Browse open jobs to get started.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {applications.slice(0, 4).map((appItem) => (
              <TiltCard3D key={appItem._id} className="card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem' }}>
                    <strong style={{ color: 'var(--emerald-900)', fontSize: '1.04rem' }}>
                      {appItem.job?.title || 'Job Unavailable'}
                    </strong>
                    <StatusBadge status={appItem.applicationStatus} />
                  </div>
                  <div className="job-meta">
                    <span className="job-meta-item">
                      <strong>₹{appItem.job?.dailyWage || '--'}/day</strong>
                    </span>
                    <span className="job-meta-item">
                      <Icon name="mapPin" size={14} />
                      <span>{appItem.job?.location || '--'}</span>
                    </span>
                  </div>
                </div>
              </TiltCard3D>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="page-header">
          <h2>{user?.pincode ? `Open Jobs Near Pincode ${user.pincode}` : 'Latest Open Jobs'}</h2>
          <Link to="/jobs" className="btn btn-outline btn-sm">
            Search All Jobs
          </Link>
        </div>

        {recommendedJobs.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--text-muted)' }}>
              No open jobs matched your pincode right now. Try searching all open jobs.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {recommendedJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
