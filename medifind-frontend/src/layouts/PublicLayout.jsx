import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styled from 'styled-components';
import { LogIn, LogOut, ArrowRight, ShieldCheck } from 'lucide-react';

const PublicLayoutWrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--theme-bg-gradient);
  font-family: var(--font-sans);
  color: var(--theme-text-primary);
  transition: all 0.3s ease;
`;

const Header = styled.header`
  height: 72px;
  background: var(--bg-navbar);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--theme-glass-border);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-sm);
`;

const NavbarContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 100%;
  gap: 1rem;
`;

const BrandLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  flex-shrink: 0;
`;

const LogoBox = styled.div`
  background: linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-secondary) 100%);
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-primary);
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: flex-end;

  @media (max-width: 960px) {
    gap: 0.2rem;
  }
`;

const NavLinkItem = styled(Link)`
  color: ${props => props.$isActive ? 'var(--theme-primary)' : 'var(--theme-text-secondary)'};
  font-weight: ${props => props.$isActive ? '700' : '500'};
  text-decoration: none;
  font-size: 0.875rem;
  padding: 0.45rem 0.75rem;
  border-radius: var(--radius-pill);
  background: ${props => props.$isActive ? 'var(--primary-light)' : 'transparent'};
  border: 1px solid ${props => props.$isActive ? 'var(--border-hover)' : 'transparent'};
  transition: all 0.2s ease;

  &:hover {
    color: var(--theme-primary);
    background: var(--primary-light);
  }
`;

const PrimaryNavBtn = styled(Link)`
  background: linear-gradient(135deg, var(--theme-primary) 0%, var(--primary-dark, var(--theme-primary)) 100%);
  color: #FFFFFF;
  padding: 0.5rem 1.15rem;
  border-radius: var(--radius-pill);
  font-weight: 700;
  font-size: 0.875rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  box-shadow: var(--shadow-primary);
  transition: var(--transition);

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }
`;

const GhostNavBtn = styled.button`
  background: var(--bg-card);
  color: var(--theme-text-primary);
  border: 1.5px solid var(--theme-glass-border);
  border-radius: var(--radius-pill);
  padding: 0.45rem 0.9rem;
  font-size: 0.85rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  font-weight: 600;
  transition: var(--transition);

  &:hover {
    border-color: var(--theme-primary);
    color: var(--theme-primary);
    background: var(--primary-light);
  }
`;

const MainContent = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  background: transparent;
`;

const Footer = styled.footer`
  background: var(--theme-glass-bg);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-top: 1px solid var(--theme-glass-border);
  padding: 3rem 1.5rem;
  margin-top: auto;
  box-shadow: var(--theme-shadow);
`;

const FooterGrid = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 2rem;
`;

const FooterCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PublicLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleDashboardRedirect = () => {
    if (!user) return;
    if (user.role === 'ADMIN') navigate('/admin/dashboard');
    else if (user.role === 'PHARMACY_OWNER') navigate('/pharmacy/dashboard');
    else navigate('/customer/dashboard');
  };

  return (
    <PublicLayoutWrapper className="customer-portal-theme">
      <Header>
        <NavbarContainer>
          <BrandLink to="/">
            <LogoBox>
              <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>M</span>
            </LogoBox>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--theme-text-primary)', lineHeight: 1.1, fontFamily: 'var(--font-display)' }}>MediFind</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--theme-text-secondary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Healthcare Network</span>
            </div>
          </BrandLink>

          <NavLinks>
            <NavLinkItem to="/" $isActive={isActive('/')}>Home</NavLinkItem>
            <NavLinkItem to="/search" $isActive={isActive('/search')}>Find Medicine</NavLinkItem>
            <NavLinkItem to="/nearby-pharmacies" $isActive={isActive('/nearby-pharmacies')}>Pharmacies</NavLinkItem>
            <NavLinkItem to="/doctors" $isActive={isActive('/doctors')}>Doctors</NavLinkItem>
            <NavLinkItem
              to="/emergency"
              $isActive={isActive('/emergency')}
              style={isActive('/emergency') ? { color: 'var(--danger)', background: 'var(--danger-light)', borderColor: 'rgba(220,38,38,0.2)' } : {}}
            >
              <span className="emergency-pulse" style={{ marginRight: '4px' }} />
              Emergency
            </NavLinkItem>
            <NavLinkItem to="/about" $isActive={isActive('/about')}>About</NavLinkItem>
            <NavLinkItem to="/contact" $isActive={isActive('/contact')}>Contact</NavLinkItem>
            <NavLinkItem to="/faq" $isActive={isActive('/faq')}>FAQ</NavLinkItem>

            <div style={{ width: '1px', height: '24px', background: 'var(--theme-glass-border)', margin: '0 0.25rem' }} />

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PrimaryNavBtn as="button" type="button" onClick={handleDashboardRedirect}>
                  Dashboard <ArrowRight size={14} />
                </PrimaryNavBtn>
                <GhostNavBtn onClick={logout}>
                  <LogOut size={14} /> Sign Out
                </GhostNavBtn>
              </div>
            ) : (
              <PrimaryNavBtn to="/login">
                <LogIn size={15} /> Sign In
              </PrimaryNavBtn>
            )}
          </NavLinks>
        </NavbarContainer>
      </Header>

      <MainContent>
        <Outlet />
      </MainContent>

      <Footer>
        <FooterGrid>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <LogoBox>
                <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#FFFFFF' }}>M</span>
              </LogoBox>
              <strong style={{ fontSize: '1.1rem', color: 'var(--theme-text-primary)', fontFamily: 'var(--font-display)' }}>MediFind</strong>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-secondary)', lineHeight: 1.5 }}>
              Hyper-local, real-time medicine search directory connecting rural clinics, urban neighborhoods, and pharmacies.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--theme-text-primary)', marginBottom: '1rem' }}>Quick Links</h4>
            <FooterCol>
              <Link to="/search" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Find Medicine</Link>
              <Link to="/nearby-pharmacies" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Nearby Pharmacies</Link>
              <Link to="/emergency" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Emergency SOS</Link>
              <Link to="/faq" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Frequently Asked Questions</Link>
            </FooterCol>
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--theme-text-primary)', marginBottom: '1rem' }}>Company</h4>
            <FooterCol>
              <Link to="/about" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>About Us</Link>
              <Link to="/contact" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Contact Support</Link>
              <a href="#" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Privacy Policy</a>
              <a href="#" style={{ color: 'var(--theme-text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>Terms of Service</a>
            </FooterCol>
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--theme-text-primary)', marginBottom: '1rem' }}>Security & Verification</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--theme-text-secondary)', lineHeight: 1.4, display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
              <ShieldCheck size={16} style={{ color: 'var(--theme-primary)', flexShrink: 0, marginTop: '2px' }} />
              All partner pharmacies and listings are verified by state license inspectors.
            </p>
          </div>
        </FooterGrid>
        <div style={{ borderTop: '1px solid var(--theme-glass-border)', marginTop: '2.5rem', paddingTop: '1.5rem', textAlign: 'center', fontSize: '0.78rem', color: 'var(--theme-text-secondary)' }}>
          © {new Date().getFullYear()} MediFind Healthcare Network. No person should lose health or life because a medicine could not be found.
        </div>
      </Footer>
    </PublicLayoutWrapper>
  );
};

export default PublicLayout;
