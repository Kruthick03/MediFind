import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LogOut, Shield, ChevronDown, User, Settings as SettingsIcon, 
  Heart, History, Bell 
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Accessibility modes
  const [lowData, setLowData] = useState(localStorage.getItem('medifind_low_data') === 'true');
  const [seniorMode, setSeniorMode] = useState(localStorage.getItem('medifind_rural_mode') === 'true');
  const [toastMessage, setToastMessage] = useState('');

  // Auto-detect slow network
  useEffect(() => {
    if (navigator.connection) {
      const checkNetworkSpeed = () => {
        const effectiveType = navigator.connection.effectiveType;
        const rtt = navigator.connection.rtt;
        const downlink = navigator.connection.downlink;
        
        if (effectiveType === '2g' || effectiveType === '3g' || rtt > 500 || downlink < 0.5) {
          if (!lowData) {
            setLowData(true);
            localStorage.setItem('medifind_low_data', 'true');
            document.body.classList.add('low-data-mode');
            setToastMessage('Slow network detected. MediFind Lite Mode enabled.');
            setTimeout(() => setToastMessage(''), 4000);
          }
        }
      };
      
      checkNetworkSpeed();
      navigator.connection.addEventListener('change', checkNetworkSpeed);
      return () => navigator.connection.removeEventListener('change', checkNetworkSpeed);
    }
  }, [lowData]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Sync document body classes
    if (lowData) document.body.classList.add('low-data-mode');
    else document.body.classList.remove('low-data-mode');

    if (seniorMode) {
      document.body.classList.add('senior-mode');
      document.body.classList.add('rural-mode');
    } else {
      document.body.classList.remove('senior-mode');
      document.body.classList.remove('rural-mode');
    }
  }, [lowData, seniorMode]);

  const handleSignOut = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  const initial = user?.username ? user.username[0].toUpperCase() : '?';

  return (
    <header className="navbar glass-card" style={{ borderBottom: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
      <div className="navbar-container">
        {/* Brand */}
        <Link to="/" className="brand">
          <div className="brand-logo" style={{ background: 'var(--primary)' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'white', fontFamily: 'var(--font-display)' }}>M</span>
          </div>
          <div className="brand-text">
            <span className="brand-name">MediFind</span>
            <span className="brand-tagline">Healthcare Accessibility</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="nav-links">
          {/* Universal Links (Guest & Customer) */}
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/search" className={`nav-link ${isActive('/search') ? 'active' : ''}`}>Find Medicine</Link>
          <Link to="/nearby-pharmacies" className={`nav-link ${isActive('/nearby-pharmacies') ? 'active' : ''}`}>Nearby Pharmacies</Link>
          <Link 
            to="/emergency" 
            className={`nav-link ${isActive('/emergency') ? 'active' : ''}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: isActive('/emergency') ? 'var(--danger)' : 'var(--text-secondary)',
              fontWeight: '600'
            }}
          >
            <span style={{ 
              width: '8px', 
              height: '8px', 
              backgroundColor: 'var(--danger)', 
              borderRadius: '50%', 
              display: 'inline-block',
              boxShadow: '0 0 8px var(--danger)'
            }} className="animate-pulse" />
            Emergency
          </Link>
          <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>About</Link>

          {/* Role-Specific Extra Links for Pharmacy Owners / Admins */}
          {user && user.role === 'PHARMACY_OWNER' && (
            <Link to="/pharmacy-dashboard" className={`nav-link ${isActive('/pharmacy-dashboard') ? 'active' : ''}`}>Owner Console</Link>
          )}
          {user && user.role === 'ADMIN' && (
            <Link to="/admin-dashboard" className={`nav-link ${isActive('/admin-dashboard') ? 'active' : ''}`}>Admin Console</Link>
          )}

          <div className="nav-divider" />

          {/* Right Action Icons / Avatar */}
          {!user ? (
            <Link to="/login" className="signin-btn">Sign In</Link>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Notification Icon */}
              <button 
                title="Notifications" 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '4px' 
                }}
              >
                <Bell size={18} />
              </button>

              {/* Profile Dropdown trigger */}
              <div className="user-info-block" ref={dropdownRef} style={{ position: 'relative', cursor: 'pointer', borderLeft: 'none', paddingLeft: 0 }}>
                <div 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <div className="user-avatar">{initial}</div>
                  <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.2s', transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                </div>

                {dropdownOpen && (
                  <div 
                    className="profile-dropdown-menu"
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '0.75rem',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '190px',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '0.5rem 0',
                      zIndex: 200
                    }}
                  >
                    <Link 
                      to="/profile" 
                      onClick={() => setDropdownOpen(false)}
                      style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}
                      className="dropdown-item"
                    >
                      <User size={14} style={{ color: 'var(--primary)' }} />
                      <span>My Profile</span>
                    </Link>

                    {user.role === 'CUSTOMER' && (
                      <>
                        <Link 
                          to="/customer-dashboard" 
                          onClick={() => setDropdownOpen(false)}
                          style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}
                          className="dropdown-item"
                        >
                          <History size={14} style={{ color: 'var(--text-secondary)' }} />
                          <span>Search History</span>
                        </Link>

                        <Link 
                          to="/customer-dashboard" 
                          onClick={() => setDropdownOpen(false)}
                          style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}
                          className="dropdown-item"
                        >
                          <Heart size={14} style={{ color: 'var(--danger)' }} />
                          <span>Favorites</span>
                        </Link>
                      </>
                    )}

                    <Link 
                      to="/settings" 
                      onClick={() => setDropdownOpen(false)}
                      style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}
                      className="dropdown-item"
                    >
                      <SettingsIcon size={14} style={{ color: 'var(--text-secondary)' }} />
                      <span>Settings</span>
                    </Link>

                    <div style={{ height: '1px', background: 'var(--border)', margin: '0.4rem 0' }} />

                    <button 
                      onClick={handleSignOut}
                      style={{ 
                        padding: '0.6rem 1rem', 
                        fontSize: '0.85rem', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        color: 'var(--danger)', 
                        background: 'none', 
                        border: 'none', 
                        textAlign: 'left', 
                        width: '100%', 
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                      className="dropdown-item"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Network / Low Data Slow Detection Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          fontSize: '0.9rem',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          border: '1px solid rgba(255,255,255,0.08)'
        }}>
          <span>⚡</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </header>
  );
};

export default Navbar;
