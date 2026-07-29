import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <span className="navbar__logo">KA</span>
          <span className="navbar__title">
            Kinetic<strong>Age</strong>
          </span>
        </Link>

        <button
          className="navbar__toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__links ${menuOpen ? 'is-open' : ''}`}>
          <a href="/#services" onClick={() => setMenuOpen(false)}>
            Services
          </a>
          <a href="/#how-it-works" onClick={() => setMenuOpen(false)}>
            How It Works
          </a>
          <a href="/#testimonials" onClick={() => setMenuOpen(false)}>
            Testimonials
          </a>
          <a href="/#faq" onClick={() => setMenuOpen(false)}>
            FAQ
          </a>
          <a href="/#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>

          {isAuthenticated ? (
            <div className="navbar__user">
              <NavLink to="/dashboard" className="btn btn--ghost" onClick={() => setMenuOpen(false)}>
                Hi, {user?.name?.split(' ')[0]}
              </NavLink>
              <button className="btn btn--outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar__user">
              <NavLink to="/login" className="btn btn--outline" onClick={() => setMenuOpen(false)}>
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn--primary" onClick={() => setMenuOpen(false)}>
                Sign Up
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
