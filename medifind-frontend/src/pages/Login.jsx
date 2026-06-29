import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, registerUser, getPharmacies } from '../services/api';
import { 
  LogIn, 
  UserPlus, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  Activity, 
  Lock, 
  User, 
  Eye, 
  EyeOff,
  Copy,
  Check,
  Search,
  MapPin,
  Clock,
  Compass,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styled, { keyframes } from 'styled-components';
import medicalIllustration from '../assets/healthcare_map_vector.png';

const PageWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  width: 100vw;
  background: var(--theme-bg-gradient);
  font-family: 'Inter', sans-serif;
  color: var(--text-primary);
  box-sizing: border-box;
  overflow-x: hidden;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

const LeftSection = styled.div`
  width: 40%;
  background: linear-gradient(135deg, rgba(27, 41, 66, 0.75) 0%, rgba(17, 24, 39, 0.7) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 3.5rem;
  justify-content: space-between;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    display: none; /* Hide the illustration panel on mobile */
  }
`;

const RightSection = styled.div`
  width: 60%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3.5rem;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    width: 100%;
    padding: 2.5rem 1.5rem;
  }
`;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const LogoText = styled.span`
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: -0.03em;
  background: linear-gradient(to right, #0284c7, #10b981);
  WebkitBackgroundClip: text;
  WebkitTextFillColor: transparent;
`;

const LeftHeadline = styled.h2`
  font-family: 'Outfit', sans-serif;
  font-size: 2.3rem;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.2;
  margin: 1.5rem 0 1rem 0;
  letter-spacing: -0.04em;
`;

const LeftDesc = styled.p`
  font-size: 0.95rem;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 2.5rem 0;
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const FeatureCard = styled.div`
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-hover);
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }
`;

const FeatureTitle = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 6px;
`;

const FeatureDesc = styled.span`
  font-size: 0.72rem;
  color: var(--text-muted);
  line-height: 1.4;
`;

const IllustrationImg = styled.img`
  max-width: 85%;
  margin: 1rem auto 0 auto;
  object-fit: contain;
  border-radius: 16px;
  opacity: 0.95;
  mix-blend-mode: multiply;
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const LoginCard = styled.div`
  width: 100%;
  max-width: 500px;
  background: var(--bg-surface);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 3rem 2.5rem;
  box-shadow: var(--shadow-lg);
  animation: ${slideUp} 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  box-sizing: border-box;
`;

const WelcomeHeader = styled.h1`
  font-family: 'Outfit', sans-serif;
  font-size: 2rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 0.35rem 0;
  letter-spacing: -0.03em;
`;

const WelcomeSubtitle = styled.p`
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin: 0 0 2rem 0;
`;

const SubmitButton = styled.button`
  width: 100%;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #0284c7 0%, #10b981 100%);
  color: white;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 10px 20px -5px rgba(2, 132, 199, 0.3);
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 15px 30px -5px rgba(2, 132, 199, 0.45);
    filter: brightness(1.08);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: #CBD5E1;
    box-shadow: none;
    cursor: not-allowed;
  }
`;

const DemoSection = styled.div`
  margin-top: 1.5rem;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 1.5rem;
  width: 100%;
  max-width: 500px;
  box-shadow: var(--shadow-sm);
  box-sizing: border-box;
  animation: ${slideUp} 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
`;

const TabButton = styled.button`
  flex: 1;
  padding: 0.65rem;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.85rem;
  background: ${props => props.$active ? 'linear-gradient(135deg, #0284c7 0%, #10b981 100%)' : 'transparent'};
  color: ${props => props.$active ? '#FFFFFF' : 'var(--text-muted)'};
  transition: all 0.25s;

  &:hover {
    color: ${props => props.$active ? '#FFFFFF' : 'var(--text-primary)'};
  }
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const FormLabel = styled.label`
  display: block;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  text-align: left;
`;

const StyledInput = styled.input`
  width: 100%;
  height: 56px;
  padding: ${props => props.$hasLeftIcon ? '0 1rem 0 3.25rem' : '0 1rem'};
  padding-right: ${props => props.$hasRightIcon ? '3.25rem' : '1rem'};
  background-color: var(--bg-surface) !important;
  color: var(--text-primary) !important;
  border: 1.5px solid ${props => props.$hasError ? '#EF4444' : props.$hasWarning ? '#F59E0B' : props.$isValid ? '#10B981' : 'var(--border)'};
  border-radius: 14px;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  outline: none;
  box-sizing: border-box;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  &::placeholder {
    color: #6B7280;
    opacity: 1;
    transition: opacity 0.25s ease, transform 0.25s ease;
  }

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
    background-color: var(--bg-hover) !important;
  }

  &:focus::placeholder {
    opacity: 0;
    transform: translateX(10px);
  }
`;

const InputIconLeft = styled.div`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  pointer-events: none;
  transition: color 0.25s;

  input:focus + & {
    color: var(--primary);
  }
`;

const EyeButton = styled.button`
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  transition: color 0.25s;

  &:hover {
    color: var(--text-primary);
  }
`;

const StyledSelect = styled.select`
  width: 100%;
  height: 56px;
  padding: 0 1rem;
  background-color: var(--bg-surface) !important;
  color: var(--text-primary) !important;
  border: 1.5px solid var(--border);
  border-radius: 14px;
  font-family: var(--font-sans);
  font-size: 16px;
  outline: none;
  box-sizing: border-box;
  cursor: pointer;
  transition: all 0.25s;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
    background-color: var(--bg-hover) !important;
  }
`;

const Login = () => {
  const isRegisterPath = window.location.pathname === '/register';
  const [isLogin, setIsLogin] = useState(!isRegisterPath);
  const navigate = useNavigate();
  const { user, login } = useAuth();

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [pharmacyId, setPharmacyId] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // UX states
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [copiedText, setCopiedText] = useState('');
  
  // UI data
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      // Redirect based on role immediately
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'PHARMACY_OWNER') {
        navigate('/pharmacy/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  useEffect(() => {
    const loadPharmaciesList = async () => {
      try {
        const data = await getPharmacies();
        setPharmacies(data);
      } catch (err) {
        console.error('Error fetching pharmacies list:', err);
      }
    };
    loadPharmaciesList();
  }, []);

  // Detect caps lock
  const handleKeyUp = (e) => {
    if (e.getModifierState && e.getModifierState('CapsLock')) {
      setCapsLockActive(true);
    } else {
      setCapsLockActive(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.getModifierState && e.getModifierState('CapsLock')) {
      setCapsLockActive(true);
    } else {
      setCapsLockActive(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Cycle sequential loading text states
    setLoadingText('Authenticating...');
    const t1 = setTimeout(() => setLoadingText('Verifying Credentials...'), 600);
    const t2 = setTimeout(() => setLoadingText('Loading Dashboard...'), 1200);

    // Map demo emails to real backend seed credentials
    let targetUsername = username.trim();
    if (targetUsername === 'customer@medifind.com') {
      targetUsername = 'patient@medifind.com';
    } else if (targetUsername === 'owner@medifind.com') {
      targetUsername = 'owner1@medifind.com';
    }

    try {
      const data = await loginUser({ username: targetUsername, password });
      clearTimeout(t1);
      clearTimeout(t2);
      setSuccess('Authenticated successfully! Redirecting...');
      
      // Ensure role is always present (backend may return it in different format)
      const userData = {
        ...data,
        role: (data.role || data.userRole || 'CUSTOMER').toUpperCase(),
        token: data.token
      };
      login(userData, data.token);
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      console.error(err);
      setError(err.response?.data?.error || 'Invalid credentials. Check email/password.');
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    setLoadingText('Creating Secure Account...');

    try {
      const payload = {
        username, password, email, role,
        pharmacyId: role === 'PHARMACY_OWNER' && pharmacyId ? pharmacyId : null,
      };
      const data = await registerUser(payload);
      
      const mappedRole = role.toUpperCase() === 'USER' || role.toUpperCase() === 'CUSTOMER' ? 'CUSTOMER' : role.toUpperCase();
      const userData = {
        token: data.token,
        role: mappedRole,
        userId: data.userId,
        username: username,
        pharmacyId: role === 'PHARMACY_OWNER' && pharmacyId ? pharmacyId : null
      };
      
      setSuccess('Account created! Redirecting to secure workspace...');
      login(userData, data.token);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to create account. Try again.');
      setLoading(false);
    }
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
    setSuccess('');
  };

  const handleCopy = (txt, label) => {
    navigator.clipboard.writeText(txt);
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const handleUseDemo = (uname, pass) => {
    setUsername(uname);
    setPassword(pass);
    setError('');
    setSuccess('');
  };

  return (
    <PageWrapper>
      {/* ── LEFT PANEL: Healthcare Vision & Illustration (40%) ── */}
      <LeftSection>
        <div>
          <LogoContainer>
            <Activity size={24} style={{ color: '#0284c7' }} />
            <LogoText>MediFind</LogoText>
          </LogoContainer>
          
          <LeftHeadline>Medicine, When You Need It Most.</LeftHeadline>
          <LeftDesc>
            MediFind helps patients locate nearby pharmacies with real-time medicine availability, emergency support, and reservation services.
          </LeftDesc>

          <FeatureGrid>
            <FeatureCard>
              <FeatureTitle>💊 Real-Time Search</FeatureTitle>
              <FeatureDesc>Live inventory queries for brand variants & chemical generics.</FeatureDesc>
            </FeatureCard>
            <FeatureCard>
              <FeatureTitle>📍 Verified Pharmacies</FeatureTitle>
              <FeatureDesc>Find nearby licensed counters with verified stock levels.</FeatureDesc>
            </FeatureCard>
            <FeatureCard>
              <FeatureTitle>🚨 Emergency Support</FeatureTitle>
              <FeatureDesc>Instant fallback channels for life-saving drug supplies.</FeatureDesc>
            </FeatureCard>
            <FeatureCard>
              <FeatureTitle>🗺 Maps Navigation</FeatureTitle>
              <FeatureDesc>Integrated routing maps to nearby open storefronts.</FeatureDesc>
            </FeatureCard>
          </FeatureGrid>
        </div>

        <IllustrationImg 
          src={medicalIllustration} 
          alt="Healthcare Proximity Map" 
        />
      </LeftSection>

      {/* ── RIGHT PANEL: Large Premium Login Card (60%) ── */}
      <RightSection>
        <LoginCard>
          {/* Header Info */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <WelcomeHeader>Welcome Back</WelcomeHeader>
            <WelcomeSubtitle>Sign in to continue to MediFind</WelcomeSubtitle>
          </div>

          {/* Form Toggle Tab */}
          <div 
            style={{
              display: 'flex',
              background: '#F1F5F9',
              borderRadius: '12px',
              padding: '4px',
              marginBottom: '1.5rem',
              border: '1px solid #E2E8F0'
            }}
          >
            <TabButton
              $active={isLogin}
              onClick={() => switchTab(true)}
            >
              Sign In
            </TabButton>
            <TabButton
              $active={!isLogin}
              onClick={() => switchTab(false)}
            >
              Register
            </TabButton>
          </div>

          {/* Message Banners */}
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <AlertTriangle size={15} style={{ color: '#EF4444', flexShrink: 0 }} />
              <span style={{ fontSize: '0.85rem', color: '#EF4444', fontWeight: 600 }}>{error}</span>
            </div>
          )}
          {success && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <CheckCircle2 size={15} style={{ color: '#10B981', flexShrink: 0 }} />
              <span style={{ fontSize: '0.85rem', color: '#10B981', fontWeight: 600 }}>{success}</span>
            </div>
          )}

          {/* Forms */}
          {isLogin ? (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="login-username">Email / Username</FormLabel>
                <InputWrapper>
                  <InputIconLeft>
                    <User size={18} />
                  </InputIconLeft>
                  <StyledInput
                    id="login-username"
                    required
                    type="text"
                    placeholder="Enter your email or username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    $hasLeftIcon
                    $hasError={!!error}
                    $isValid={username.length > 3 && !error}
                  />
                </InputWrapper>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="login-password">Password</FormLabel>
                <InputWrapper>
                  <InputIconLeft>
                    <Lock size={18} />
                  </InputIconLeft>
                  <StyledInput
                    id="login-password"
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={handleKeyUp}
                    onKeyDown={handleKeyDown}
                    $hasLeftIcon
                    $hasRightIcon
                    $hasWarning={capsLockActive}
                    $hasError={!!error}
                    $isValid={password.length >= 6 && !error}
                  />
                  <EyeButton
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </EyeButton>
                </InputWrapper>

                {capsLockActive && (
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', marginTop: '0.4rem', color: '#F59E0B', fontSize: '0.75rem', fontWeight: 600 }}>
                    <AlertTriangle size={12} />
                    <span>Caps Lock is ON</span>
                  </div>
                )}
              </div>

              {/* Remember Me / Forgot */}
              <div style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={(e) => setRememberMe(e.target.checked)} 
                    style={{ cursor: 'pointer', accentColor: '#0284c7' }}
                  />
                  Remember Me
                </label>
                <Link to="/forgot-password" style={{ color: '#0284c7', fontWeight: 700, textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>

              <SubmitButton
                id="login-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
                    <span>{loadingText}</span>
                  </>
                ) : (
                  <><LogIn size={18} /> Secure Sign In</>
                )}
              </SubmitButton>
            </form>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="reg-username">Username</FormLabel>
                <InputWrapper>
                  <StyledInput
                    id="reg-username"
                    required
                    type="text"
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    $isValid={username.length >= 3}
                  />
                </InputWrapper>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="reg-email">Email Address</FormLabel>
                <InputWrapper>
                  <StyledInput
                    id="reg-email"
                    required
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    $isValid={email.includes('@') && email.includes('.')}
                  />
                </InputWrapper>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="reg-password">Password</FormLabel>
                <InputWrapper>
                  <StyledInput
                    id="reg-password"
                    required
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    $isValid={password.length >= 6}
                  />
                </InputWrapper>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="reg-role">Account Role</FormLabel>
                <StyledSelect
                  id="reg-role"
                  value={role}
                  onChange={(e) => { setRole(e.target.value); setPharmacyId(''); }}
                >
                  <option value="CUSTOMER">Customer (Search Only)</option>
                  <option value="PHARMACY_OWNER">Pharmacy Owner (Manage Store)</option>
                  <option value="ADMIN">Administrator (Full Access)</option>
                </StyledSelect>
              </div>

              {role === 'PHARMACY_OWNER' && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <FormLabel htmlFor="reg-pharmacy">Assign Pharmacy</FormLabel>
                  <StyledSelect
                    id="reg-pharmacy"
                    required
                    value={pharmacyId}
                    onChange={(e) => setPharmacyId(e.target.value)}
                  >
                    <option value="">Select your pharmacy store</option>
                    {pharmacies.map(p => (
                      <option key={p.id} value={p.id}>{p.pharmacyName || p.name}</option>
                    ))}
                  </StyledSelect>
                </div>
              )}

              <SubmitButton
                id="register-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
                    <span>{loadingText}</span>
                  </>
                ) : (
                  <><UserPlus size={18} /> Create Account</>
                )}
              </SubmitButton>
            </form>
          )}

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid #E2E8F0',
              textAlign: 'center',
              fontSize: '0.75rem',
              color: '#64748B'
            }}
          >
            <ShieldCheck size={13} style={{ verticalAlign: 'middle', marginRight: 4, color: '#10B981' }} />
            Secure Access Portal. Serving rural sectors.
          </div>
        </LoginCard>

        {/* ── DEMO ACCOUNTS INFO CARDS ── */}
        <DemoSection>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={14} style={{ color: '#10B981' }} />
              Secure Demo Accounts
            </h4>
            {copiedText && (
              <span className="animate-fade-in" style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: 600 }}>
                {copiedText} Copied!
              </span>
            )}
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            
            {/* Customer demo card */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)' }}>
              <div>
                <strong style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-primary)' }}>Customer Role</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>customer@medifind.com / patient123</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  onClick={() => handleCopy('customer@medifind.com', 'Customer Email')}
                  style={{ padding: '6px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  title="Copy Email"
                >
                  <Copy size={11} />
                </button>
                <button 
                  onClick={() => handleUseDemo('customer@medifind.com', 'patient123')}
                  style={{ padding: '6px 12px', fontSize: '0.72rem', fontWeight: 700, background: 'var(--primary)', color: 'var(--bg-main)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Use Account
                </button>
              </div>
            </div>

            {/* Owner demo card */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)' }}>
              <div>
                <strong style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-primary)' }}>Pharmacy Owner</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>owner@medifind.com / owner123</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  onClick={() => handleCopy('owner@medifind.com', 'Owner Email')}
                  style={{ padding: '6px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  title="Copy Email"
                >
                  <Copy size={11} />
                </button>
                <button 
                  onClick={() => handleUseDemo('owner@medifind.com', 'owner123')}
                  style={{ padding: '6px 12px', fontSize: '0.72rem', fontWeight: 700, background: 'var(--primary)', color: 'var(--bg-main)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Use Account
                </button>
              </div>
            </div>

            {/* Admin demo card */}
            <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)' }}>
              <div>
                <strong style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-primary)' }}>System Admin</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>admin@medifind.com / admin123</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  onClick={() => handleCopy('admin@medifind.com', 'Admin Email')}
                  style={{ padding: '6px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  title="Copy Email"
                >
                  <Copy size={11} />
                </button>
                <button 
                  onClick={() => handleUseDemo('admin@medifind.com', 'admin123')}
                  style={{ padding: '6px 12px', fontSize: '0.72rem', fontWeight: 700, background: 'var(--primary)', color: 'var(--bg-main)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Use Account
                </button>
              </div>
            </div>

          </div>
        </DemoSection>
      </RightSection>
    </PageWrapper>
  );
};

export default Login;
