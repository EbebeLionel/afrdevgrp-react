import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../common/Feedback';
import './Header.css';

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/events', label: 'Events' },
  { path: '/reels', label: 'Reels' },
];

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, profile, logout } = useAuth();
  const { show } = useFeedback();
  const [showDropdown, setShowDropdown] = useState(false);
  // Which nav item was just clicked, so its ripple animation can play once.
  const [pressed, setPressed] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);

  // Close the account menu on outside click or Escape.
  useEffect(() => {
    if (!showDropdown) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        avatarRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !avatarRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        avatarRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [showDropdown]);

  // The header is see-through over the page glow and turns solid once the
  // page scrolls, so the links stay readable over photos.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Clear the "just clicked" marker once the ripple has finished.
  useEffect(() => {
    if (!pressed) return;
    const timer = window.setTimeout(() => setPressed(null), 600);
    return () => window.clearTimeout(timer);
  }, [pressed]);

  const handleLogout = async () => {
    try {
      await logout();
      setShowDropdown(false);
      show('You have signed out.', 'success');
      navigate('/');
    } catch (error) {
      console.error('Failed to log out:', error);
      show('Sign-out did not finish. Please try again.', 'error');
    }
  };

  const displayName = profile?.fullName || currentUser?.email || 'Signed-in user';
  const initial = displayName.charAt(0).toUpperCase();
  const onAuthPage = location.pathname === '/auth';

  return (
    <header className={`Header ${scrolled ? 'is-scrolled' : ''}`}>
      <NavLink to="/" className="brand" aria-label="African Development Group Columbia, home">
        <img src="/images/Adg-image2.png" alt="" className="brand-logo" />
        <span className="brand-name">ADG Columbia</span>
      </NavLink>

      <nav className="nav" aria-label="Main">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''} ${pressed === item.path ? 'is-pressed' : ''}`
                }
                onClick={() => setPressed(item.path)}
              >
                <span className="nav-link__ripple" aria-hidden="true" />
                <span className="nav-link__label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-actions">
        {currentUser ? (
          <div className="user-avatar-container">
            <button
              ref={avatarRef}
              type="button"
              className="user-avatar"
              aria-label={`Account menu for ${displayName}`}
              aria-expanded={showDropdown}
              aria-haspopup="menu"
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown((open) => !open);
              }}
            >
              {initial}
            </button>
            {showDropdown && (
              <div ref={dropdownRef} className="user-dropdown" role="menu">
                <div className="user-info">
                  <p className="user-name">{displayName}</p>
                  <p className="user-email">{currentUser.email}</p>
                </div>
                <button type="button" role="menuitem" className="logout-btn" onClick={handleLogout}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <NavLink
            to="/auth"
            state={{ from: onAuthPage ? '/' : location.pathname }}
            className={`signin-pill ${onAuthPage ? 'active' : ''} ${pressed === '/auth' ? 'is-pressed' : ''}`}
            onClick={() => setPressed('/auth')}
          >
            <span className="nav-link__ripple" aria-hidden="true" />
            <span className="nav-link__label">Sign in</span>
          </NavLink>
        )}
      </div>
    </header>
  );
}

export default Header;
