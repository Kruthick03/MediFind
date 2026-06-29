import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  KeyRound, 
  Mail, 
  ArrowLeft, 
  ShieldCheck, 
  CheckCircle2, 
  Activity,
  Lock,
  User,
  ShieldAlert,
  RefreshCw,
  X,
  Compass,
  MapPin,
  Clock,
  ArrowRight
} from 'lucide-react';
import styled, { keyframes } from 'styled-components';
import medicalIllustration from '../assets/healthcare_map_vector.png';

// ── Animations ───────────────────────────────────────────────
const slideUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const pulseShield = keyframes`
  0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.2); }
  50% { transform: scale(1.05); box-shadow: 0 0 16px 4px rgba(16, 185, 129, 0.4); }
  100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.2); }
`;

// ── Styled Components (matching Login.jsx shell) ──────────────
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
    display: none;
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

const SecurityCard = styled.div`
  width: 100%;
  max-width: 480px;
  background: var(--bg-card);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 3rem 2.5rem;
  box-shadow: var(--shadow-lg);
  animation: ${slideUp} 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  box-sizing: border-box;
  text-align: center;
`;

const HeaderIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem auto;
  border: 1px solid rgba(16, 185, 129, 0.15);
  transition: all 0.3s ease;

  &:hover {
    transform: rotate(5deg) scale(1.05);
  }
`;

const SuccessIconWrapper = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.12);
  color: #10B981;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem auto;
  border: 2px solid rgba(16, 185, 129, 0.3);
  animation: ${pulseShield} 2s infinite ease-in-out;
`;

const FormLabel = styled.label`
  display: block;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const StyledInput = styled.input`
  width: 100%;
  height: 54px;
  padding: 0 1rem 0 3.25rem;
  background-color: var(--bg-surface) !important;
  color: var(--text-primary) !important;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  outline: none;
  box-sizing: border-box;
  transition: all 0.25s ease;

  &::placeholder {
    color: #6B7280;
  }

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-glow);
    background-color: var(--bg-hover) !important;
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
`;

const SubmitButton = styled.button`
  width: 100%;
  height: 52px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0284c7 0%, #10b981 100%);
  color: white;
  font-size: 0.95rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 8px 16px -4px rgba(2, 132, 199, 0.35);
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 24px -4px rgba(2, 132, 199, 0.45);
    filter: brightness(1.08);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: #475569;
    box-shadow: none;
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

const CooldownButton = styled.button`
  width: 100%;
  height: 52px;
  border-radius: 12px;
  background: var(--bg-surface);
  border: 1.5px solid var(--border);
  color: var(--text-primary);
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.25s ease;

  &:hover:not(:disabled) {
    border-color: var(--primary);
    background: var(--bg-hover);
    color: var(--primary);
  }

  &:disabled {
    cursor: not-allowed;
    color: var(--text-muted);
    opacity: 0.6;
  }
`;

const ToastContainer = styled.div`
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
  pointer-events: none;
  
  @media (max-width: 640px) {
    right: 16px;
    left: 16px;
    top: 16px;
  }
`;

const ToastMessage = styled.div`
  background: ${props => props.$type === 'success' ? '#10B981' : '#EF4444'};
  color: white;
  padding: 12px 20px;
  border-radius: 10px;
  box-shadow: var(--shadow-lg);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  animation: ${slideUp} 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  pointer-events: auto;
  min-width: 280px;
`;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [toast, setToast] = useState(null);

  // Email masking logic helper
  const maskEmail = (emailStr) => {
    if (!emailStr) return '';
    const parts = emailStr.split('@');
    if (parts.length !== 2) return emailStr;
    const [localPart, domain] = parts;
    if (localPart.length <= 3) {
      return `${localPart.substring(0, 1)}***@${domain}`;
    }
    return `${localPart.substring(0, 3)}*****@${domain}`;
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => {
        setCooldown(cooldown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
      setCooldown(60);
      showToast('Security verification packet dispatched successfully.', 'success');
    }, 1500);
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCooldown(60);
      showToast('A new security link has been successfully dispatched.', 'success');
    }, 1200);
  };

  return (
    <PageWrapper>
      {/* Toast Alert overlay */}
      {toast && (
        <ToastContainer>
          <ToastMessage $type={toast.type}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
            <span>{toast.message}</span>
            <button 
              onClick={() => setToast(null)}
              style={{ 
                background: 'none', border: 'none', color: 'white', cursor: 'pointer', 
                display: 'flex', alignItems: 'center', marginLeft: 'auto', padding: 0 
              }}
            >
              <X size={14} />
            </button>
          </ToastMessage>
        </ToastContainer>
      )}

      {/* Left panel - matching Register & Login views */}
      <LeftSection>
        <LogoContainer>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <Activity size={18} />
          </div>
          <LogoText>MediFind</LogoText>
        </LogoContainer>

        <div>
          <LeftHeadline>Account Protection Registry</LeftHeadline>
          <LeftDesc>
            Verify credentials to initiate a security reset chain. All account recoveries are logged and audited to comply with healthcare privacy safeguards.
          </LeftDesc>

          <FeatureGrid>
            <FeatureCard>
              <FeatureTitle>
                <ShieldCheck size={14} style={{ color: 'var(--primary)' }} />
                <span>Zero-Trust Verification</span>
              </FeatureTitle>
              <FeatureDesc>Encryption logs audit reset pathways.</FeatureDesc>
            </FeatureCard>
            <FeatureCard>
              <FeatureTitle>
                <Clock size={14} style={{ color: 'var(--primary)' }} />
                <span>Temporary Auth hold</span>
              </FeatureTitle>
              <FeatureDesc>Verification limits active sessions temporarily.</FeatureDesc>
            </FeatureCard>
          </FeatureGrid>
        </div>

        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          © 2026 MediFind Platform. Healthcare Security Division.
        </div>
      </LeftSection>

      {/* Right panel - Forgot Password Card container */}
      <RightSection>
        <SecurityCard>
          {submitted ? (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <SuccessIconWrapper>
                <CheckCircle2 size={32} />
              </SuccessIconWrapper>
              
              <div>
                <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.65rem' }}>
                  Verification Email Sent
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, textAlign: 'center' }}>
                  If an account exists with this email address, we've sent a password reset link and verification instructions to <strong style={{ color: 'var(--primary)' }}>{maskEmail(email)}</strong>. Please check your inbox and spam folder.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
                <SubmitButton onClick={() => navigate('/login')}>
                  Back to Sign In
                </SubmitButton>

                <CooldownButton 
                  onClick={handleResend} 
                  disabled={cooldown > 0 || loading}
                >
                  <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                  {loading ? 'Sending...' : cooldown > 0 ? `Resend Email (${cooldown}s)` : 'Resend Email'}
                </CooldownButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <HeaderIcon>
                  <KeyRound size={28} />
                </HeaderIcon>
                <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                  Account Security Hold
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  Enter your registered email address to verify identity and dispatch a password recovery link.
                </p>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <FormLabel htmlFor="forgot-email">Registered Email</FormLabel>
                <InputWrapper>
                  <InputIconLeft>
                    <Mail size={18} />
                  </InputIconLeft>
                  <StyledInput
                    id="forgot-email"
                    required
                    type="email"
                    placeholder="Enter your registered email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </InputWrapper>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
                <SubmitButton type="submit" disabled={loading}>
                  {loading ? (
                    <div className="spinner" style={{ width: '18px', height: '18px', borderTopColor: 'white' }} />
                  ) : (
                    <>
                      <span>Verify & Send Reset Packet</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </SubmitButton>

                <button 
                  type="button"
                  onClick={() => navigate('/login')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    fontWeight: 700,
                    transition: 'color 0.2s',
                    padding: '8px 0',
                    outline: 'none'
                  }}
                  onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                  onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
                >
                  <ArrowLeft size={15} /> 
                  <span>Back to Sign In</span>
                </button>
              </div>
            </form>
          )}

          <div
            style={{
              marginTop: '2.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
              lineHeight: 1.4
            }}
          >
            <ShieldCheck size={14} style={{ color: '#10B981' }} />
            <span>MediFind Cybersecurity Division. Secured session lock active.</span>
          </div>
        </SecurityCard>
      </RightSection>
    </PageWrapper>
  );
};

export default ForgotPassword;
