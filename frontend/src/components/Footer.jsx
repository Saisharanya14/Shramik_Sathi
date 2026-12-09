import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-badge" style={{ width: '30px', height: '30px', fontSize: '0.75rem' }}>
            SS
          </span>
          <span>Shramik Saathi</span>
        </div>

        <p style={{ color: 'rgba(209, 250, 229, 0.72)', fontSize: '0.86rem' }}>
          &copy; {new Date().getFullYear()} Shramik Saathi &mdash; Smart Daily-Wage Labour Matching Platform
        </p>

        <div className="footer-links">
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/register">Register</Link>
          <Link to="/login">Login</Link>
        </div>
      </div>
    </footer>
  );
}
