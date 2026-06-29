import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styled from 'styled-components';
import { 
  LayoutDashboard, Package, Landmark, ClipboardList, Users, FileText, BarChart3, 
  Settings as SettingsIcon, LogOut, Menu, Bell, Search, Sun, Moon, Globe, ChevronDown, AlertTriangle, Pill, GitFork, Stethoscope, ShieldAlert, Activity
} from 'lucide-react';

const LayoutWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: var(--bg-main);
  font-family: var(--font-sans);
  color: var(--text-primary);
  transition: all 0.3s ease;
`;

const Sidebar = styled.aside`
  width: ${props => props.$isOpen ? '270px' : '72px'};
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 100;
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  box-shadow: var(--shadow-lg);
`;

const SidebarBrand = styled.div`
  height: 68px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  padding: ${props => props.$isOpen ? '0 1.25rem' : '0'};
  justify-content: center;
  overflow: hidden;
`;

const SidebarNav = styled.nav`
  flex: 1;
  padding: 1rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
  }
`;

const SidebarFooter = styled.div`
  padding: 0.75rem 0.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const Workspace = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Header = styled.header`
  height: 68px;
  background: var(--bg-navbar);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  position: sticky;
  top: 0;
  z-index: 99;
  box-shadow: var(--shadow-sm);
`;

const NavLinkStyled = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: ${props => props.$sidebarOpen ? 'flex-start' : 'center'};
  gap: 0.75rem;
  padding: 0.65rem 0.75rem;
  border-radius: 10px;
  color: ${props => props.$isActive ? 'var(--primary)' : 'var(--text-secondary)'};
  background-color: ${props => props.$isActive ? 'var(--primary-glow)' : 'transparent'};
  text-decoration: none;
  font-weight: ${props => props.$isActive ? '700' : '600'};
  font-size: 0.85rem;
  transition: var(--transition);
  border: 1px solid ${props => props.$isActive ? 'rgba(16, 185, 129, 0.15)' : 'transparent'};

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }
`;

const SectionGroup = styled.div`
  margin-top: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  
  &:first-child {
    margin-top: 0;
  }
`;

const GroupHeader = styled.div`
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.4rem 0.75rem;
  display: ${props => props.$sidebarOpen ? 'block' : 'none'};
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  background: var(--bg-main);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.4rem 0.75rem;
  gap: 0.5rem;
  width: 220px;
  transition: var(--transition);

  &:focus-within {
    border-color: var(--primary);
    background: var(--bg-surface);
  }
`;

const SearchInput = styled.input`
  border: none;
  background: transparent;
  outline: none;
  color: var(--text-primary);
  font-size: 0.82rem;
  width: 100%;

  &::placeholder {
    color: var(--text-muted);
  }
`;

const ProfileDropdown = styled.div`
  position: absolute;
  right: 0;
  top: 35px;
  width: 180px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  z-index: 1000;
`;

const DropdownLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  font-size: 0.82rem;
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition);

  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }
`;

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('medifind_admin_sidebar');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [language, setLanguage] = useState('en');

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const path = `/${pathSegments.slice(0, index + 1).join('/')}`;
    const label = segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ');
    return { path, label };
  });

  const isActive = (path) => location.pathname === path;

  const handleToggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    localStorage.setItem('medifind_admin_sidebar', JSON.stringify(newState));
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const userInitial = user?.username ? user.username[0].toUpperCase() : 'A';

  // Grouped Navigation Items (ERP Microsoft Admin style)
  const navGroups = [
    {
      group: 'Core Platform',
      items: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={16} /> },
        { label: 'Medicines Catalog', path: '/admin/medicines', icon: <Pill size={16} /> },
        { label: 'Medicine Variants', path: '/admin/variants', icon: <GitFork size={16} /> },
        { label: 'Inventory Monitor', path: '/admin/inventory', icon: <Package size={16} /> },
        { label: 'Pharmacy Registry', path: '/admin/pharmacies', icon: <Landmark size={16} /> },
        { label: 'Doctor Clinics', path: '/admin/doctors', icon: <Stethoscope size={16} /> },
      ]
    },
    {
      group: 'Operations',
      items: [
        { label: 'Reservations Queue', path: '/admin/reservations', icon: <ClipboardList size={16} /> },
        { label: 'Platform Users', path: '/admin/users', icon: <Users size={16} /> },
      ]
    },
    {
      group: 'Intelligence',
      items: [
        { label: 'System Reports', path: '/admin/reports', icon: <FileText size={16} /> },
        { label: 'Performance Charts', path: '/admin/analytics', icon: <BarChart3 size={16} /> },
      ]
    }
  ];

  return (
    <LayoutWrapper className="admin-portal-theme">
      <Sidebar $isOpen={sidebarOpen}>
        <SidebarBrand $isOpen={sidebarOpen}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', 
              width: '34px', 
              height: '34px', 
              borderRadius: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              flexShrink: 0
            }}>
              <Activity size={16} color="white" strokeWidth={2.5} />
            </div>
            {sidebarOpen && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 900, fontSize: '1rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', letterSpacing: '-0.02em', lineHeight: 1.1 }}>MediFind</span>
                <span style={{ fontSize: '0.62rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Command Center</span>
              </div>
            )}
          </div>
        </SidebarBrand>

        <SidebarNav>
          {navGroups.map((grp, idx) => (
            <SectionGroup key={idx}>
              <GroupHeader $sidebarOpen={sidebarOpen}>{grp.group}</GroupHeader>
              {grp.items.map((item) => (
                <NavLinkStyled
                  key={item.path}
                  to={item.path}
                  $sidebarOpen={sidebarOpen}
                  $isActive={isActive(item.path)}
                  title={!sidebarOpen ? item.label : undefined}
                >
                  <span>{item.icon}</span>
                  {sidebarOpen && <span>{item.label}</span>}
                </NavLinkStyled>
              ))}
            </SectionGroup>
          ))}
        </SidebarNav>

        <SidebarFooter>
          <NavLinkStyled
            to="/admin/settings"
            $sidebarOpen={sidebarOpen}
            $isActive={isActive('/admin/settings')}
            title={!sidebarOpen ? 'System Settings' : undefined}
            style={{ marginBottom: '0.25rem' }}
          >
            <span><SettingsIcon size={16} /></span>
            {sidebarOpen && <span>ERP Settings</span>}
          </NavLinkStyled>

          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: sidebarOpen ? 'flex-start' : 'center', 
            gap: '0.75rem', 
            padding: '0.5rem', 
            borderRadius: '12px', 
            background: 'var(--bg-main)', 
            border: '1px solid var(--border)',
            marginBottom: '0.25rem',
            overflow: 'hidden'
          }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0 }}>
              {userInitial}
            </div>
            {sidebarOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.username || 'Admin'}
                </span>
                <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Enterprise Admin</span>
              </div>
            )}
          </div>

          <button
            onClick={handleSignOut}
            title={!sidebarOpen ? 'Logout' : undefined}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: sidebarOpen ? 'flex-start' : 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              color: 'var(--danger)',
              background: 'rgba(239, 68, 68, 0.05)',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.82rem',
              transition: 'var(--transition)'
            }}
            className="signout-btn"
          >
            <LogOut size={16} />
            {sidebarOpen && <span>Sign Out ERP</span>}
          </button>
        </SidebarFooter>
      </Sidebar>

      <Workspace>
        <Header>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <button 
              onClick={handleToggleSidebar}
              style={{ 
                background: 'var(--bg-card)', 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                color: 'var(--text-primary)', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '0.5rem 0.85rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                transition: 'all 0.2s'
              }}
            >
              <Menu size={16} />
              <span className="hidden-mobile">{sidebarOpen ? 'Collapse Menu' : 'Expand'}</span>
            </button>

            <div className="hidden-tablet" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              <span style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/dashboard')}>Admin Console</span>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={idx}>
                  <span>&gt;</span>
                  <span 
                    style={{ 
                      color: idx === breadcrumbs.length - 1 ? 'var(--primary)' : 'var(--text-secondary)',
                      cursor: idx === breadcrumbs.length - 1 ? 'default' : 'pointer'
                    }}
                    onClick={() => idx !== breadcrumbs.length - 1 && navigate(bc.path)}
                  >
                    {bc.label}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <SearchContainer className="hidden-tablet">
              <Search size={14} style={{ color: 'var(--text-muted)' }} />
              <SearchInput 
                type="text" 
                placeholder="Search database..." 
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    navigate(`/admin/medicines?search=${encodeURIComponent(e.target.value.trim())}`);
                  }
                }}
              />
            </SearchContainer>

            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', padding: '4px' }}
              >
                <Bell size={18} />
                <span style={{ position: 'absolute', top: 0, right: 0, width: '6px', height: '6px', background: 'var(--danger)', borderRadius: '50%' }} />
              </button>

              {showNotifications && (
                <div style={{
                  position: 'absolute', right: 0, top: '35px', width: '280px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', padding: '1rem', zIndex: 1000
                }}>
                  <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>System Alerts</strong>
                    <Link to="/admin/notifications" onClick={() => setShowNotifications(false)} style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>View All</Link>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <AlertTriangle size={14} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                      <span>2 Pharmacy approvals pending review</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <AlertTriangle size={14} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                      <span>Metformin drawer stock low in Indiranagar</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              <Globe size={15} />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer' }}
              >
                <option value="en" style={{ background: 'var(--bg-surface)' }}>EN</option>
                <option value="hi" style={{ background: 'var(--bg-surface)' }}>HI</option>
                <option value="kn" style={{ background: 'var(--bg-surface)' }}>KN</option>
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', color: 'var(--text-primary)' }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem', border: '1px solid var(--border)' }}>
                  {userInitial}
                </div>
                <ChevronDown size={14} />
              </button>

              {showProfileMenu && (
                <ProfileDropdown>
                  <DropdownLink to="/admin/settings" onClick={() => setShowProfileMenu(false)}>
                    <SettingsIcon size={14} /> <span>System Config</span>
                  </DropdownLink>
                  <button onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', border: 'none', background: 'none', textAlign: 'left', padding: '0.75rem 1rem', fontSize: '0.82rem', color: 'var(--danger)', cursor: 'pointer', borderTop: '1px solid var(--border)' }}>
                    <LogOut size={14} /> Sign Out ERP
                  </button>
                </ProfileDropdown>
              )}
            </div>
          </div>
        </Header>

        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </Workspace>
    </LayoutWrapper>
  );
};

export default AdminLayout;
