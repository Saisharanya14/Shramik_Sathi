import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { deleteJob, fetchMyJobs, updateJob } from '../services/jobService';
import { fetchReceivedApplications, updateApplicationStatus } from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function ManageJobsPage() {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [editingJobId, setEditingJobId] = useState('');
  const [editForm, setEditForm] = useState({
    title: '',
    dailyWage: '',
    numberOfWorkers: '',
    workDuration: '',
    location: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.successMessage || '');

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobsData, appsData] = await Promise.all([
        fetchMyJobs({ page: 1, limit: 50 }),
        fetchReceivedApplications({ page: 1, limit: 50 }),
      ]);
      setJobs(jobsData.jobs || []);
      setApplications(appsData.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your jobs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const startEdit = (job) => {
    setEditingJobId(job._id);
    setEditForm({
      title: job.title,
      dailyWage: job.dailyWage,
      numberOfWorkers: job.numberOfWorkers,
      workDuration: job.workDuration,
      location: job.location,
      description: job.description,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const data = await updateJob(editingJobId, {
        title: editForm.title.trim(),
        dailyWage: Number(editForm.dailyWage),
        numberOfWorkers: Number(editForm.numberOfWorkers),
        workDuration: editForm.workDuration.trim(),
        location: editForm.location.trim(),
        description: editForm.description.trim(),
      });
      setJobs((prev) => prev.map((j) => (j._id === editingJobId ? data.job : j)));
      setEditingJobId('');
      setSuccessMsg('Job updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update job.'));
    }
  };

  const handleToggleStatus = async (job) => {
    setError('');
    setSuccessMsg('');
    const nextStatus = job.jobStatus === 'open' ? 'closed' : 'open';
    try {
      const data = await updateJob(job._id, { jobStatus: nextStatus });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? data.job : j)));
      setSuccessMsg(`Job marked as ${nextStatus}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not change job status.'));
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting and its applications?')) return;
    setError('');
    setSuccessMsg('');
    try {
      await deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setApplications((prev) => prev.filter((a) => a.job?._id !== jobId));
      setSuccessMsg('Job deleted successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete job.'));
    }
  };

  const handleApplicationDecision = async (applicationId, decision) => {
    setError('');
    setSuccessMsg('');
    try {
      const data = await updateApplicationStatus(applicationId, decision);
      setApplications((prev) =>
        prev.map((a) => (a._id === applicationId ? data.application : a))
      );
      setSuccessMsg(`Application ${decision}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update application status.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading your posted jobs..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Manage Posted Jobs</h1>
          <p style={{ color: 'var(--text-muted)' }}>Edit, close, delete jobs and manage received applicants.</p>
        </div>
        <Link to="/employer/post-job" className="btn btn-accent">
          <Icon name="plus" size={16} />
          <span>Post a New Job</span>
        </Link>
      </div>

      <AlertBanner type="success" message={successMsg} />
      <AlertBanner type="error" message={error} />

      {jobs.length === 0 ? (
        <div className="card">
          <p style={{ color: 'var(--text-muted)' }}>
            You haven&apos;t posted any jobs yet. Click &ldquo;+ Post a New Job&rdquo; to create your first listing.
          </p>
        </div>
      ) : (
        <div className="form-grid" style={{ gap: '1.35rem' }}>
          {jobs.map((job) => {
            const jobApps = applications.filter((a) => a.job?._id === job._id);
            const isEditing = editingJobId === job._id;

            return (
              <article key={job._id} className="card">
                {isEditing ? (
                  <form onSubmit={handleSaveEdit} className="form-grid">
                    <h3 style={{ color: 'var(--emerald-900)' }}>Edit Job</h3>
                    <div className="form-grid two-col">
                      <div className="form-group">
                        <label>Job Title</label>
                        <input
                          className="form-control"
                          value={editForm.title}
                          onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Daily Wage (₹)</label>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          value={editForm.dailyWage}
                          onChange={(e) => setEditForm((p) => ({ ...p, dailyWage: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-grid two-col">
                      <div className="form-group">
                        <label>Workers Required</label>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          value={editForm.numberOfWorkers}
                          onChange={(e) => setEditForm((p) => ({ ...p, numberOfWorkers: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Work Duration</label>
                        <input
                          className="form-control"
                          value={editForm.workDuration}
                          onChange={(e) => setEditForm((p) => ({ ...p, workDuration: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Location</label>
                      <input
                        className="form-control"
                        value={editForm.location}
                        onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        rows={3}
                        className="form-control"
                        value={editForm.description}
                        onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                        required
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingJobId('')}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ color: 'var(--emerald-900)', fontSize: '1.18rem' }}>{job.title}</h3>
                        <div className="job-meta" style={{ marginTop: '0.35rem' }}>
                          <span className="job-meta-item">
                            <Icon name="tag" size={14} />
                            <span>{job.category}</span>
                          </span>
                          <span className="job-meta-item">
                            <strong>₹{job.dailyWage}/day</strong>
                          </span>
                          <span className="job-meta-item">
                            <Icon name="users" size={14} />
                            <span>{job.numberOfWorkers}</span>
                          </span>
                          <span className="job-meta-item">
                            <Icon name="mapPin" size={14} />
                            <span>{job.location}</span>
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={job.jobStatus} />
                    </div>

                    <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(job)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleStatus(job)}>
                        {job.jobStatus === 'open' ? 'Close Job' : 'Reopen Job'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job._id)}>
                        Delete
                      </button>
                    </div>

                    <div style={{ marginTop: '1.1rem', paddingTop: '0.95rem', borderTop: '1px solid var(--border-color)' }}>
                      <strong style={{ fontSize: '0.94rem', color: 'var(--emerald-900)' }}>
                        Applicants ({jobApps.length})
                      </strong>
                      {jobApps.length === 0 ? (
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                          No applications for this job yet.
                        </p>
                      ) : (
                        <div className="form-grid" style={{ marginTop: '0.6rem', gap: '0.65rem' }}>
                          {jobApps.map((appItem) => (
                            <div key={appItem._id} className="applicant-row-card">
                              <div>
                                <strong style={{ color: 'var(--emerald-900)' }}>
                                  {appItem.labourer?.fullName || 'Deleted Account'}
                                </strong>
                                {appItem.labourer?.phoneNumber && (
                                  <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    ({appItem.labourer.phoneNumber})
                                  </span>
                                )}
                                {appItem.labourer?.skills?.length > 0 && (
                                  <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                    Skills: {appItem.labourer.skills.join(', ')}
                                  </div>
                                )}
                                {appItem.note && (
                                  <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                    Note: &ldquo;{appItem.note}&rdquo;
                                  </div>
                                )}
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <StatusBadge status={appItem.applicationStatus} />
                                {appItem.applicationStatus === 'pending' && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleApplicationDecision(appItem._id, 'accepted')}
                                    >
                                      Accept
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-danger btn-sm"
                                      onClick={() => handleApplicationDecision(appItem._id, 'rejected')}
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
