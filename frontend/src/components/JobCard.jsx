import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { TiltCard3D } from './TiltCard3D';
import { Icon } from './Icon';

export function JobCard({ job }) {
  return (
    <TiltCard3D as="article" className="card job-card">
      <div>
        <div className="job-card-header">
          <h3 className="job-card-title">{job.title}</h3>
          <StatusBadge status={job.jobStatus} />
        </div>

        <div className="job-wage-pill" style={{ marginBottom: '0.85rem' }}>
          <span className="job-wage">₹{job.dailyWage}</span>
          <span className="job-wage-unit">/ day</span>
        </div>

        <div className="job-meta">
          <span className="job-meta-item">
            <Icon name="tag" size={14} />
            <strong>{job.category}</strong>
          </span>
          <span className="job-meta-item">
            <Icon name="mapPin" size={14} />
            <span>
              {job.location}
              {job.district ? `, ${job.district}` : ''}
              {job.pincode ? ` (${job.pincode})` : ''}
            </span>
          </span>
          <span className="job-meta-item">
            <Icon name="users" size={14} />
            <span>{job.numberOfWorkers} worker{job.numberOfWorkers === 1 ? '' : 's'}</span>
          </span>
          <span className="job-meta-item">
            <Icon name="clock" size={14} />
            <span>{job.workDuration}</span>
          </span>
        </div>

        {job.requiredSkills?.length > 0 && (
          <div className="skills-row" style={{ marginTop: '0.85rem' }}>
            {job.requiredSkills.map((skill, idx) => (
              <span key={`${skill}-${idx}`} className="badge badge-skill">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="job-card-footer">
        <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Icon name="building" size={14} />
          <span>{job.employer?.fullName || 'Employer'}</span>
        </span>
        <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
          <span>View Details</span>
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </TiltCard3D>
  );
}
