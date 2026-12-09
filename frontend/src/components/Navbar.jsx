import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Icon } from './Icon';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-badge">SS</span>
          <span>
            Shramik Saathi
            <span className="brand-subtitle">Local Work Network</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={17} />
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/jobs" className="nav-link" onClick={closeMenu}>
            Find Jobs
          </NavLink>

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-accent btn-sm" onClick={closeMenu}>
                Register
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'labour' && (
            <>
              <NavLink to="/labour/dashboard" className="nav-link" onClick={closeMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/labour/applications" className="nav-link" onClick={closeMenu}>
                My Applications
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'employer' && (
            <>
              <NavLink to="/employer/dashboard" className="nav-link" onClick={closeMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/employer/post-job" className="nav-link" onClick={closeMenu}>
                Post a Job
              </NavLink>
              <NavLink to="/employer/manage-jobs" className="nav-link" onClick={closeMenu}>
                Manage Jobs
              </NavLink>
            </>
          )}

          {isAuthenticated && (
            <>
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                Profile
              </NavLink>
              <span className="nav-user-pill">
                <Icon name={user?.role === 'employer' ? 'building' : 'user'} size={14} />
                <span>
                  {user?.fullName?.split(' ')[0]} ({user?.role})
                </span>
              </span>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={handleLogout}
              >
                <Icon name="logout" size={14} />
                <span>Logout</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
