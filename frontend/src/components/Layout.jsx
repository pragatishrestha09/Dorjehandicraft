import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import '../index.css';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return (
    <>
      <header className="site-nav">
        <div className="wrap nav-row">
          <Link to="/" className="brand">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <path d="M15 3C15 3 9 9 9 15C9 19.5 11.5 23 15 23C18.5 23 21 19.5 21 15C21 9 15 3 15 3Z" stroke="#B8892B" strokeWidth="1.1"/>
              <path d="M4 15C4 15 9 12 15 15C21 18 26 15 26 15" stroke="#B8892B" strokeWidth="1.1"/>
              <circle cx="15" cy="15" r="1.6" fill="#B8892B"/>
            </svg>
            <div className="brand-text">
              <div className="name">Himalayan Sacred Arts</div>
              <div className="tagline">Metal Sculptures of the Kathmandu Valley</div>
            </div>
          </Link>
          <nav className={`links${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)}>
            <Link to="/">Home</Link>
            <Link to="/#story">Our Craft</Link>
            <Link to="/sculptures">Sculptures</Link>
            <Link to="/#story">The Story</Link>
            <Link to="/#contact">Contact</Link>
            <div className="nav-auth">
              {user ? (
                <>
                  <span className="nav-user">Hello, {user.name}</span>
                  <button type="button" className="nav-btn" onClick={logout}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="nav-btn">
                    Login
                  </Link>
                  <Link to="/signup" className="nav-btn nav-btn-solid">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
          <button
            type="button"
            className="nav-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            &#9776;
          </button>
        </div>
      </header>
      <Outlet />
      <footer>
        <div className="wrap">
          <div className="footer-row">
            <div className="brand-text">
              <div className="name">Himalayan Sacred Arts</div>
            </div>
            <div className="footer-links">
              <Link to="/#top">Authenticity</Link>
              <Link to="/#story">Tradition</Link>
              <Link to="/#contact">Nepal</Link>
              <Link to="/admin/login">Admin</Link>
              <a href="#instagram" aria-label="Instagram">Instagram</a>
              <a href="#facebook" aria-label="Facebook">Facebook</a>
            </div>
          </div>
          <div className="copyright">© 2026 Himalayan Sacred Arts, Patan, Nepal. Every piece hand-cast and hand-finished to order.</div>
        </div>
      </footer>
    </>
  );
}
