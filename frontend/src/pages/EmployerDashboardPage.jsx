import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchMyJobs } from '../services/jobService';
import { fetchReceivedApplications, updateApplicationStatus } from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { TiltCard3D } from '../components/TiltCard3D';
import { Icon } from '../components/Icon';

export function EmployerDashboardPage() {
  const { user } = useAuth();
  const [myJobs, setMyJobs] = useState([]);
  const [receivedApps, setReceivedApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const loadEmployerData = async () => {
    try {
      const [jobsData, appsData] = await Promise.all([
        fetchMyJobs({ page: 1, limit: 20 }),
        fetchReceivedApplications({ page: 1, limit: 20 }),
      ]);
      setMyJobs(jobsData.jobs || []);
      setReceivedApps(appsData.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load employer dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployerData();
  }, []);

  const handleDecision = async (applicationId, decision) => {
    setError('');
    setActionMsg('');
    try {
      setUpdatingId(applicationId);
      const data = await updateApplicationStatus(applicationId, decision);
      setReceivedApps((prev) =>
        prev.map((a) => (a._id === applicationId ? data.application : a))
      );
      setActionMsg(`Application ${decision} successfully.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update application status.'));
    } finally {
      setUpdatingId('');
    }
  };

  const openCount = myJobs.filter((j) => j.jobStatus === 'open').length;
  const pendingApps = receivedApps.filter((a) => a.applicationStatus === 'pending').length;
  const acceptedApps = receivedApps.filter((a) => a.applicationStatus === 'accepted').length;

  if (loading) return <LoadingSpinner label="Loading employer dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Employer Dashboard &mdash; {user?.fullName}</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Manage your job postings and review incoming labourer applications.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/employer/post-job" className="btn btn-accent">
            <Icon name="plus" size={16} />
            <span>Post a New Job</span>
          </Link>
          <Link to="/employer/manage-jobs" className="btn btn-outline">
            Manage Posted Jobs
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={actionMsg} />

      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Total Jobs Posted</span>
            <span className="stat-icon"><Icon name="briefcase" size={17} /></span>
          </div>
          <div className="stat-value">{myJobs.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Open Jobs</span>
            <span className="stat-icon"><Icon name="sparkles" size={17} /></span>
          </div>
          <div className="stat-value">{openCount}</div>
        </div>
        <div className="stat-card accent">
          <div className="stat-card-top">
            <span className="stat-label">Pending Applicants</span>
            <span className="stat-icon"><Icon name="clock" size={17} /></span>
          </div>
          <div className="stat-value">{pendingApps}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Accepted Workers</span>
            <span className="stat-icon"><Icon name="checkCircle" size={17} /></span>
          </div>
          <div className="stat-value">{acceptedApps}</div>
        </div>
      </div>

      <section>
        <div className="page-header">
          <h2>Recent Applications Received</h2>
          <Link to="/employer/manage-jobs" className="btn btn-outline btn-sm">
            Manage All Jobs &amp; Applicants
          </Link>
        </div>

        {receivedApps.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--text-muted)' }}>
              No applications received yet. Post a job so nearby workers can apply.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {receivedApps.slice(0, 6).map((appItem) => (
              <TiltCard3D key={appItem._id} className="card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem' }}>
                    <strong style={{ color: 'var(--emerald-900)', fontSize: '1.05rem' }}>
                      {appItem.labourer?.fullName || 'Deleted Account'}
                    </strong>
                    <StatusBadge status={appItem.applicationStatus} />
                  </div>
                  <div className="job-meta" style={{ marginBottom: '0.6rem' }}>
                    <span className="job-meta-item">
                      <Icon name="briefcase" size={14} />
                      <span><strong>{appItem.job?.title || 'Job'}</strong></span>
                    </span>
                    {appItem.labourer?.phoneNumber && (
                      <span className="job-meta-item">
                        <Icon name="phone" size={14} />
                        <span>{appItem.labourer.phoneNumber}</span>
                      </span>
                    )}
                    {appItem.labourer?.district && (
                      <span className="job-meta-item">
                        <Icon name="mapPin" size={14} />
                        <span>{appItem.labourer.district}</span>
                      </span>
                    )}
                  </div>
                  {appItem.labourer?.skills?.length > 0 && (
                    <div className="skills-row" style={{ marginBottom: '0.7rem' }}>
                      {appItem.labourer.skills.map((s, idx) => (
                        <span key={`${s}-${idx}`} className="badge badge-skill">{s}</span>
                      ))}
                    </div>
                  )}
                  {appItem.note && (
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      Note: &ldquo;{appItem.note}&rdquo;
                    </p>
                  )}
                </div>

                {appItem.applicationStatus === 'pending' && (
                  <div style={{ display: 'flex', gap: '0.55rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-color)' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={updatingId === appItem._id}
                      onClick={() => handleDecision(appItem._id, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={updatingId === appItem._id}
                      onClick={() => handleDecision(appItem._id, 'rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </TiltCard3D>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
