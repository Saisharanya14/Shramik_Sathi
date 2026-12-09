import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchOpenJobs } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { JobCard } from '../components/JobCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { Hero3DStage } from '../components/Hero3DStage';
import { TiltCard3D } from '../components/TiltCard3D';
import { Icon } from '../components/Icon';

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [recentJobs, setRecentJobs] = useState([]);
  const [totalOpen, setTotalOpen] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await fetchOpenJobs({ page: 1, limit: 3 });
        if (active) {
          setRecentJobs(data.jobs || []);
          setTotalOpen(data.total || 0);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Could not load open jobs right now.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const dashboardPath = user?.role === 'employer' ? '/employer/dashboard' : '/labour/dashboard';

  return (
    <div>
      <Hero3DStage
        totalOpen={totalOpen}
        isAuthenticated={isAuthenticated}
        dashboardPath={dashboardPath}
        featuredJob={recentJobs[0]}
      />

      <section className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <TiltCard3D className="card feature-card">
          <div>
            <div className="feature-icon-box feature-icon-green">
              <Icon name="wrench" size={22} />
            </div>
            <h3 style={{ color: 'var(--emerald-900)', marginBottom: '0.45rem', fontSize: '1.15rem' }}>
              For Labourers
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Search verified daily-wage opportunities by skill, village, pincode, or wage rate and
              track application decisions in real time.
            </p>
          </div>
        </TiltCard3D>

        <TiltCard3D className="card feature-card">
          <div>
            <div className="feature-icon-box feature-icon-orange">
              <Icon name="building" size={22} />
            </div>
            <h3 style={{ color: 'var(--orange-deep)', marginBottom: '0.45rem', fontSize: '1.15rem' }}>
              For Employers
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Publish job requirements for farms, rice mills, water plants, or construction sites and
              review local skilled applicants instantly.
            </p>
          </div>
        </TiltCard3D>

        <TiltCard3D className="card feature-card">
          <div>
            <div className="feature-icon-box feature-icon-slate">
              <Icon name="shield" size={22} />
            </div>
            <h3 style={{ color: 'var(--emerald-900)', marginBottom: '0.45rem', fontSize: '1.15rem' }}>
              Secure &amp; Direct
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Role-based access control, transparent wages, and direct worker-employer contact with
              zero middleman commissions.
            </p>
          </div>
        </TiltCard3D>
      </section>

      <section>
        <div className="page-header">
          <div>
            <h2>Latest Open Opportunities</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Live postings fetched directly from local employers
            </p>
          </div>
          <Link to="/jobs" className="btn btn-outline btn-sm">
            <span>View All Jobs</span>
            <Icon name="arrowRight" size={14} />
          </Link>
        </div>

        <AlertBanner type="error" message={error} />
        {loading ? (
          <LoadingSpinner label="Loading live jobs from database..." />
        ) : recentJobs.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--text-muted)' }}>
              No open jobs posted yet. Employers can register and post the first job.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {recentJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
