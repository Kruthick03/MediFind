import React, { useState, useRef, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styled, { keyframes, createGlobalStyle } from 'styled-components';
import {
  Search, MapPin, Heart, History, AlertCircle, BookOpen,
  Bell, User, ChevronDown, LogOut, Settings as SettingsIcon,
  Activity, X, Home, Package, HelpCircle, Menu, Stethoscope
} from 'lucide-react';

// ─── Customer Portal Global Styles ───────────────────────────────────────────
const CustomerGlobalStyle = createGlobalStyle`
  body {
    background: var(--bg-main) !important;
    font-family: var(--font-sans) !important;
    color: var(--text-primary) !important;
  }
`;

// ─── Animations ───────────────────────────────────────────────────────────────
const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

// ─── Layout Shell ─────────────────────────────────────────────────────────────
const Shell = styled.div`
  min-height: 100vh;
  background: var(--bg-main);
  display: flex;
  flex-direction: column;
  font-family: var(--font-sans);
  color: var(--text-primary);
`;

// ─── Top Navbar ───────────────────────────────────────────────────────────────
const TopNav = styled.header`
  height: 68px;
  background: var(--bg-navbar);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0 1.5rem;
  position: sticky;
  top: 0;
  z-index: 200;
  box-shadow: var(--shadow-sm);
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  flex-shrink: 0;
`;

const BrandLogo = styled.div`
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-primary);
`;

const BrandName = styled.span`
  font-size: 1.25rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  color: var(--text-primary);
`;

const GlobalSearchBar = styled.div`
  flex: 1;
  max-width: 520px;
  margin: 0 auto;
  position: relative;
`;

const GlobalSearchInput = styled.input`
  width: 100%;
  height: 42px;
  background: var(--bg-main);
  border: 1.5px solid var(--border);
  border-radius: 40px;
  padding: 0 1rem 0 2.75rem;
  font-size: 0.9rem;
  color: var(--text-primary);
  outline: none;
  transition: var(--transition);
  box-sizing: border-box;
  font-family: var(--font-sans);

  &::placeholder { color: var(--text-muted); }

  &:focus {
    background: var(--bg-surface);
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
  }
`;

const GlobalSearchIcon = styled.div`
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  pointer-events: none;
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
`;

const IconBtn = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
  position: relative;

  &:hover {
    background: var(--bg-hover);
    color: var(--primary);
  }
`;

const NotifBadge = styled.span`
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  background: var(--danger);
  border-radius: 50%;
  border: 2px solid var(--bg-surface);
`;

const UserBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  border: 1.5px solid var(--border);
  border-radius: 40px;
  padding: 0.35rem 0.75rem 0.35rem 0.35rem;
  cursor: pointer;
  transition: var(--transition);
  color: var(--text-primary);

  &:hover {
    background: var(--bg-hover);
    border-color: var(--primary);
  }
`;

const UserAvatar = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.75rem;
  flex-shrink: 0;
`;

const UserName = styled.span`
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary);
  max-width: 90px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 768px) { display: none; }
`;

const DropdownPanel = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 200px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  z-index: 1000;
  animation: ${slideDown} 0.18s ease;
`;

const DropdownItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition);

  &:hover {
    background: var(--bg-hover);
    color: var(--primary);
  }
`;

const DropdownDivider = styled.div`
  height: 1px;
  background: var(--border);
  margin: 0.25rem 0;
`;

const DropdownBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  color: var(--danger);
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: var(--transition);

  &:hover { background: var(--danger-light); }
`;

const NotificationPanelWrapper = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 300px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  z-index: 1000;
  animation: ${slideDown} 0.18s ease;
`;

const NotifHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--border);
`;

const NotifItem = styled.div`
  display: flex;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--divider);
  transition: var(--transition);
  &:hover { background: var(--bg-hover); }
  &:last-child { border-bottom: none; }
`;

// ─── Customer Sidebar (Left Layout) ──────────────────────────────────────────
const LayoutBody = styled.div`
  display: flex;
  flex: 1;
  width: 100%;
`;

const CustomerSidebar = styled.aside`
  width: ${props => props.$isExpanded ? '240px' : '64px'};
  background: var(--bg-surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 150;
  position: sticky;
  top: 68px;
  height: calc(100vh - 68px);
  flex-shrink: 0;
  overflow: hidden;

  &:hover {
    width: 240px;
  }
`;

const SidebarNav = styled.nav`
  flex: 1;
  padding: 1.25rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const SidebarLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 12px;
  color: ${props => props.$isActive ? 'var(--primary)' : 'var(--text-secondary)'};
  background-color: ${props => props.$isActive ? 'var(--primary-glow)' : 'transparent'};
  text-decoration: none;
  font-weight: ${props => props.$isActive ? '700' : '500'};
  font-size: 0.88rem;
  transition: var(--transition);
  border: 1px solid ${props => props.$isActive ? 'var(--primary-light)' : 'transparent'};
  white-space: nowrap;

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }
`;

const SidebarLabel = styled.span`
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
  font-weight: 600;

  ${CustomerSidebar}:hover & {
    opacity: 1;
    pointer-events: auto;
  }

  ${props => props.$isExpanded && `
    opacity: 1;
    pointer-events: auto;
  `}
`;

const SidebarFooter = styled.div`
  padding: 1rem 0.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const ContentArea = styled.main`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  min-width: 0;
  animation: ${fadeIn} 0.3s ease;

  @media (max-width: 768px) { padding: 1.25rem 1rem; }
`;

// ─── Component ─────────────────────────────────────────────────────────────────
const CustomerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  // Persist Sidebar lock state
  const [isSidebarLocked, setIsSidebarLocked] = useState(() => {
    return localStorage.getItem('medifind_cust_sidebar_lock') === 'true';
  });

  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleSidebarLock = () => {
    const nextState = !isSidebarLocked;
    setIsSidebarLocked(nextState);
    localStorage.setItem('medifind_cust_sidebar_lock', String(nextState));
  };

  const handleGlobalSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/customer/search?query=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path.includes('#')) {
      return location.pathname === path.split('#')[0] && location.hash === path.substring(path.indexOf('#'));
    }
    return location.pathname.startsWith(path);
  };

  const userInitial = user?.username ? user.username[0].toUpperCase() : 'C';

  const navLinks = [
    { label: 'Home',             path: '/customer/dashboard',         icon: <Home size={18} /> },
    { label: 'Find Medicine',    path: '/customer/search',            icon: <Search size={18} /> },
    { label: 'Nearby Pharmacies',path: '/customer/nearby-pharmacies', icon: <MapPin size={18} /> },
    { label: 'Saved Medicines',  path: '/customer/dashboard#saved',   icon: <Heart size={18} /> },
    { label: 'History Logs',     path: '/customer/dashboard#history', icon: <History size={18} /> },
    { label: 'Doctor Clinics',   path: '/doctors',                    icon: <Stethoscope size={18} /> },
    { label: 'My Profile',       path: '/customer/profile',           icon: <User size={18} /> },
    { label: 'Settings Panel',   path: '/customer/settings',          icon: <SettingsIcon size={18} /> },
  ];

  return (
    <>
      <CustomerGlobalStyle />
      <Shell className="customer-portal-theme">
        {/* ── TOP NAVBAR ───────────────────────────────────── */}
        <TopNav>
          <Brand to="/customer/dashboard">
            <BrandLogo>
              <Activity size={18} color="white" strokeWidth={2.5} />
            </BrandLogo>
            <BrandName>MediFind</BrandName>
          </Brand>

          {/* Global Medicine Search */}
          <GlobalSearchBar>
            <GlobalSearchIcon>
              <Search size={16} />
            </GlobalSearchIcon>
            <GlobalSearchInput
              type="text"
              placeholder="Search medicine, brand or generic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleGlobalSearch}
            />
          </GlobalSearchBar>

          {/* Actions */}
          <NavActions>
            {/* Notifications */}
            <div style={{ position: 'relative' }} ref={notifRef}>
              <IconBtn onClick={() => setShowNotifs(!showNotifs)} title="Notifications">
                <Bell size={18} />
                <NotifBadge />
              </IconBtn>
              {showNotifs && (
                <NotificationPanelWrapper>
                  <NotifHeader>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
                    <button
                      onClick={() => setShowNotifs(false)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      <X size={14} />
                    </button>
                  </NotifHeader>
                  <NotifItem>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Package size={15} style={{ color: 'var(--primary)' }} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Reservation Ready</p>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Paracetamol 500mg is ready for pickup at Apollo.</p>
                    </div>
                  </NotifItem>
                  <NotifItem>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(20, 184, 166, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Bell size={15} style={{ color: 'var(--accent)' }} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>Stock Update</p>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Metformin 1000mg now available at 3 pharmacies near you.</p>
                    </div>
                  </NotifItem>
                </NotificationPanelWrapper>
              )}
            </div>

            {/* Help */}
            <IconBtn onClick={() => navigate('/faq')} title="Help & FAQ">
              <HelpCircle size={18} />
            </IconBtn>

            {/* User Menu */}
            <div style={{ position: 'relative' }} ref={userMenuRef}>
              <UserBtn onClick={() => setShowUserMenu(!showUserMenu)}>
                <UserAvatar>{userInitial}</UserAvatar>
                <UserName>{user?.username || 'My Account'}</UserName>
                <ChevronDown size={13} style={{ color: 'var(--text-muted)' }} />
              </UserBtn>
              {showUserMenu && (
                <DropdownPanel>
                  <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)' }}>
                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{user?.username || 'My Account'}</p>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Patient Account</p>
                  </div>
                  <DropdownItem to="/customer/profile" onClick={() => setShowUserMenu(false)}>
                    <User size={15} /> My Profile
                  </DropdownItem>
                  <DropdownItem to="/customer/dashboard#saved" onClick={() => setShowUserMenu(false)}>
                    <Heart size={15} /> Saved Medicines
                  </DropdownItem>
                  <DropdownItem to="/customer/settings" onClick={() => setShowUserMenu(false)}>
                    <SettingsIcon size={15} /> Settings
                  </DropdownItem>
                  <DropdownDivider />
                  <DropdownBtn onClick={handleSignOut}>
                    <LogOut size={15} /> Sign Out
                  </DropdownBtn>
                </DropdownPanel>
              )}
            </div>
          </NavActions>
        </TopNav>

        {/* ── CORE BODY: SIDEBAR + CONTENT AREA ───────────────── */}
        <LayoutBody>
          <CustomerSidebar $isExpanded={isSidebarLocked}>
            <SidebarNav>
              {navLinks.map((link) => (
                <SidebarLink
                  key={link.path}
                  to={link.path}
                  $isActive={isActive(link.path)}
                >
                  {link.icon}
                  <SidebarLabel $isExpanded={isSidebarLocked}>{link.label}</SidebarLabel>
                </SidebarLink>
              ))}
            </SidebarNav>

            <SidebarFooter>
              <SidebarLink to="/emergency" $isActive={isActive('/emergency')} style={{ color: 'var(--danger)', backgroundColor: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.1)' }}>
                <AlertCircle size={18} />
                <SidebarLabel $isExpanded={isSidebarLocked}>Emergency SOS</SidebarLabel>
              </SidebarLink>
              <SidebarLink as="button" onClick={toggleSidebarLock} style={{ background: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                <Menu size={18} />
                <SidebarLabel $isExpanded={isSidebarLocked}>
                  {isSidebarLocked ? 'Collapse Sidebar' : 'Lock Expanded'}
                </SidebarLabel>
              </SidebarLink>
            </SidebarFooter>
          </CustomerSidebar>

          <ContentArea>
            <Outlet />
          </ContentArea>
        </LayoutBody>
      </Shell>
    </>
  );
};

export default CustomerLayout;
