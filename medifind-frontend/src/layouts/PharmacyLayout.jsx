import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInventories } from '../services/api';
import styled, { keyframes, createGlobalStyle } from 'styled-components';
import { 
  Building2, Layers, PackageCheck, ClipboardList, 
  BarChart3, User, Settings as SettingsIcon, LogOut, Menu, X, AlertTriangle, ShieldCheck, Activity
} from 'lucide-react';

// ─── Pharmacy Portal Global Style Overrides ──────────────────────────────────
const PharmacyGlobalStyle = createGlobalStyle`
  body {
    background: var(--bg-main) !important;
    font-family: var(--font-sans) !important;
    color: var(--text-primary) !important;
  }
`;

// ─── Styled Components ────────────────────────────────────────────────────────
const LayoutWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: var(--bg-main);
  font-family: var(--font-sans);
  color: var(--text-primary);
`;

const Sidebar = styled.aside`
  width: ${props => props.$isOpen ? '240px' : '0px'};
  background: var(--bg-sidebar);
  border-right: ${props => props.$isOpen ? '1px solid var(--border)' : 'none'};
  display: flex;
  flex-direction: column;
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1), border-right-width 0.25s;
  z-index: 100;
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: var(--theme-shadow);
`;

const SidebarBrand = styled.div`
  height: 68px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.25rem;
  overflow: hidden;
`;

const SidebarNav = styled.nav`
  flex: 1;
  padding: 1.25rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  overflow-y: auto;
`;

const NavLinkStyled = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  color: ${props => props.$isActive ? 'var(--primary)' : 'var(--text-secondary)'};
  background-color: ${props => props.$isActive ? 'var(--primary-glow)' : 'transparent'};
  text-decoration: none;
  font-weight: ${props => props.$isActive ? '700' : '600'};
  font-size: 0.88rem;
  transition: var(--transition);
  border: 1px solid ${props => props.$isActive ? 'rgba(16, 185, 129, 0.15)' : 'transparent'};
  white-space: nowrap;

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }
`;

const SidebarFooter = styled.div`
  padding: 1rem 0.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

const TerminalStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(34, 197, 94, 0.1);
  color: var(--primary);
  border: 1px solid rgba(34, 197, 94, 0.15);
  padding: 0.3rem 0.75rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
`;

const LowStockBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(245, 158, 11, 0.1);
  color: var(--warning);
  border: 1px solid rgba(245, 158, 11, 0.15);
  padding: 0.3rem 0.75rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: var(--transition);

  &:hover {
    background: rgba(245, 158, 11, 0.18);
  }
`;

const MainContent = styled.main`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
`;

const UserChip = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.75rem;
  border-radius: 40px;
  background: var(--bg-card);
  border: 1px solid var(--border);
`;

const Avatar = styled.div`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.75rem;
`;

const SignOutBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.65rem;
  font-size: 0.82rem;
  font-weight: 700;
  background: rgba(239, 68, 68, 0.08);
  color: var(--danger);
  border: 1px solid rgba(239, 68, 68, 0.15);
  border-radius: 12px;
  cursor: pointer;
  transition: var(--transition);

  &:hover {
    background: rgba(239, 68, 68, 0.14);
  }
`;

const PharmacyLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  // Sidebar state (toggles open/close completely)
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return localStorage.getItem('medifind_pharm_sidebar_open') !== 'false';
  });
  const [lowStockCount, setLowStockCount] = useState(0);

  const isActive = (path) => location.pathname === path;

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    const nextState = !sidebarOpen;
    setSidebarOpen(nextState);
    localStorage.setItem('medifind_pharm_sidebar_open', String(nextState));
  };

  useEffect(() => {
    if (user?.pharmacyId) {
      getInventories()
        .then(data => {
          const pharmacyStock = data.filter(i => i.pharmacy?.id === user.pharmacyId);
          const lowStock = pharmacyStock.filter(i => i.quantity <= 10);
          setLowStockCount(lowStock.length);
        })
        .catch(err => console.error('Error fetching inventory count:', err));
    }
  }, [user]);

  const navItems = [
    { label: 'Workspace Overview', path: '/pharmacy/dashboard', icon: <Building2 size={16} /> },
    { label: 'Inventory Management', path: '/pharmacy/inventory', icon: <Layers size={16} /> },
    { label: 'Reservations Queue', path: '/pharmacy/reservations', icon: <ClipboardList size={16} /> },
    { label: 'Stock Analytics', path: '/pharmacy/analytics', icon: <BarChart3 size={16} /> },
    { label: 'Operator Profile', path: '/pharmacy/profile', icon: <User size={16} /> },
    { label: 'Settings Panel', path: '/pharmacy/settings', icon: <SettingsIcon size={16} /> },
  ];

  const userInitial = user?.username ? user.username[0].toUpperCase() : 'P';

  return (
    <>
      <PharmacyGlobalStyle />
      <LayoutWrapper className="pharmacy-portal-theme">
        <Sidebar $isOpen={sidebarOpen}>
          <SidebarBrand>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Activity size={16} color="white" strokeWidth={2.5} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 900, fontSize: '0.95rem', color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>MediFind</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pharmacy POS</span>
              </div>
            </div>
            <button 
              onClick={toggleSidebar}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
            >
              <X size={16} />
            </button>
          </SidebarBrand>

          <SidebarNav>
            {navItems.map((item, idx) => (
              <NavLinkStyled key={idx} to={item.path} $isActive={isActive(item.path)}>
                {item.icon}
                <span>{item.label}</span>
              </NavLinkStyled>
            ))}
          </SidebarNav>

          <SidebarFooter>
            <UserChip>
              <Avatar>{userInitial}</Avatar>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>{user?.username || 'Operator'}</span>
            </UserChip>
            <SignOutBtn onClick={handleSignOut}>
              <LogOut size={14} /> Sign Out Workspace
            </SignOutBtn>
          </SidebarFooter>
        </Sidebar>

        <Workspace>
          <Header>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {!sidebarOpen && (
                <button 
                  onClick={toggleSidebar}
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer', width: '34px', height: '34px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Menu size={16} />
                </button>
              )}
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Workspace Command Center</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {lowStockCount > 0 && (
                <LowStockBadge onClick={() => navigate('/pharmacy/inventory')}>
                  <AlertTriangle size={12} />
                  <span>{lowStockCount} items low stock</span>
                </LowStockBadge>
              )}
              <TerminalStatus>
                <ShieldCheck size={12} />
                <span>REST API Active</span>
              </TerminalStatus>
            </div>
          </Header>

          <MainContent>
            <Outlet />
          </MainContent>
        </Workspace>
      </LayoutWrapper>
    </>
  );
};

export default PharmacyLayout;
