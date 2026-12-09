import { useCallback, useEffect, useState } from 'react';
import { fetchOpenJobs } from '../services/jobService';
import { getApiErrorMessage } from '../services/api';
import { JobCard } from '../components/JobCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertBanner } from '../components/AlertBanner';
import { Icon } from '../components/Icon';

export function FindJobsPage() {
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    pincode: '',
    minWage: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: 6 };
      if (appliedFilters.search) params.search = appliedFilters.search;
      if (appliedFilters.category) params.category = appliedFilters.category;
      if (appliedFilters.location) params.location = appliedFilters.location;
      if (appliedFilters.pincode) params.pincode = appliedFilters.pincode;
      if (appliedFilters.minWage) params.minWage = appliedFilters.minWage;

      const data = await fetchOpenJobs(params);
      setJobs(data.jobs || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load open jobs.'));
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    const empty = { search: '', category: '', location: '', pincode: '', minWage: '' };
    setFilters(empty);
    setAppliedFilters({});
    setPage(1);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Find Daily-Wage Jobs</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Showing {jobs.length} of {total} open job{total === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="card" style={{ marginBottom: '1.65rem' }}>
        <div className="form-grid two-col" style={{ marginBottom: '0.9rem' }}>
          <div className="form-group">
            <label htmlFor="search">Search by Job Title or Skill</label>
            <input
              id="search"
              name="search"
              className="form-control"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="e.g., Mason, Loading, Harvester"
            />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              className="form-control"
              value={filters.category}
              onChange={handleFilterChange}
              placeholder="e.g., Construction, Rice Mill, Agriculture"
            />
          </div>
        </div>

        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))' }}>
          <div className="form-group">
            <label htmlFor="location">Location / District</label>
            <input
              id="location"
              name="location"
              className="form-control"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="e.g., Patna"
            />
          </div>
          <div className="form-group">
            <label htmlFor="pincode">Pincode</label>
            <input
              id="pincode"
              name="pincode"
              className="form-control"
              value={filters.pincode}
              onChange={handleFilterChange}
              maxLength={6}
              placeholder="e.g., 800001"
            />
          </div>
          <div className="form-group">
            <label htmlFor="minWage">Minimum Daily Wage (₹)</label>
            <input
              id="minWage"
              name="minWage"
              type="number"
              min="1"
              className="form-control"
              value={filters.minWage}
              onChange={handleFilterChange}
              placeholder="e.g., 500"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.7rem', marginTop: '1.1rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">
            <Icon name="search" size={16} />
            <span>Apply Filters</span>
          </button>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Clear Filters
          </button>
        </div>
      </form>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingSpinner label="Searching open jobs..." />
      ) : jobs.length === 0 ? (
        <div className="card">
          <p style={{ color: 'var(--text-muted)' }}>
            No open jobs matched your filters. Try broadening your search criteria.
          </p>
        </div>
      ) : (
        <>
          <div className="grid-2">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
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
              <span className="pagination-pill">
                Page {page} of {totalPages}
              </span>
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
