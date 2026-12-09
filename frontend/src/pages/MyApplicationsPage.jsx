import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyApplications } from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { TiltCard3D } from '../components/TiltCard3D';
import { Icon } from '../components/Icon';

export function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const data = await fetchMyApplications(params);
      setApplications(data.applications || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your applications.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Job Applications</h1>
          <p style={{ color: 'var(--text-muted)' }}>Track your submitted applications and employer responses.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter applications by status"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
          <Link to="/jobs" className="btn btn-primary btn-sm">
            <Icon name="search" size={14} />
            <span>Find More Jobs</span>
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingSpinner label="Loading your applications..." />
      ) : applications.length === 0 ? (
        <div className="card">
          <p style={{ color: 'var(--text-muted)' }}>No applications found for this filter.</p>
        </div>
      ) : (
        <>
          <div className="grid-2">
            {applications.map((item) => (
              <TiltCard3D key={item._id} className="card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem' }}>
                    <h3 style={{ color: 'var(--emerald-900)', fontSize: '1.12rem' }}>
                      {item.job?.title || 'Job Removed'}
                    </h3>
                    <StatusBadge status={item.applicationStatus} />
                  </div>

                  <div className="job-meta" style={{ marginBottom: '0.7rem' }}>
                    <span className="job-meta-item">
                      <Icon name="building" size={14} />
                      <span>{item.employer?.fullName || 'Unavailable'}</span>
                    </span>
                    {item.job?.dailyWage && (
                      <span className="job-meta-item">
                        <strong>₹{item.job.dailyWage}/day</strong>
                      </span>
                    )}
                    {item.job?.location && (
                      <span className="job-meta-item">
                        <Icon name="mapPin" size={14} />
                        <span>{item.job.location}</span>
                      </span>
                    )}
                    {item.job?.contactNumber && (
                      <span className="job-meta-item">
                        <Icon name="phone" size={14} />
                        <span>{item.job.contactNumber}</span>
                      </span>
                    )}
                  </div>

                  {item.note && (
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      Your Note: &ldquo;{item.note}&rdquo;
                    </p>
                  )}
                </div>

                <div className="job-card-footer">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Applied on {new Date(item.appliedAt).toLocaleDateString()}
                  </span>
                  {item.job?._id && (
                    <Link to={`/jobs/${item.job._id}`} className="btn btn-outline btn-sm">
                      <span>View Job</span>
                      <Icon name="arrowRight" size={14} />
                    </Link>
                  )}
                </div>
              </TiltCard3D>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <Icon name="arrowLeft" size={14} />
                <span>Previous</span>
              </button>
              <span className="pagination-pill">Page {page} of {totalPages}</span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <span>Next</span>
                <Icon name="arrowRight" size={14} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
