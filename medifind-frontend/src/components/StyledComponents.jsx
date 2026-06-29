import styled from 'styled-components';

export const AppContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: var(--theme-bg-gradient);
  font-family: var(--font-sans);
  color: var(--theme-text-primary);
  transition: background 0.35s ease;
`;

export const MainContent = styled.main`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  min-width: 0;
`;

export const GlassCard = styled.div`
  background: var(--theme-glass-bg);
  border: 1px solid var(--theme-glass-border);
  border-radius: var(--radius-lg, 16px);
  padding: 1.5rem;
  box-shadow: var(--theme-shadow);
  color: var(--theme-text-primary);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    border-color: var(--primary);
    box-shadow: var(--shadow-lg);
    transform: translateY(-3px);
  }
`;

export const PrimaryButton = styled.button`
  background: linear-gradient(135deg, var(--theme-primary) 0%, var(--primary-dark, var(--theme-primary)) 100%);
  color: #FFFFFF;
  border: none;
  border-radius: var(--radius-pill, 9999px);
  padding: 0.75rem 1.5rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--shadow-primary);

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px var(--primary-glow);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
  }
`;

export const SecondaryButton = styled.button`
  background: var(--bg-card);
  color: var(--theme-text-primary);
  border: 1.5px solid var(--theme-glass-border);
  border-radius: var(--radius-pill, 9999px);
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-hover);
    border-color: var(--theme-primary);
    color: var(--theme-primary);
  }
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
`;

export const FormInput = styled.input`
  background: var(--bg-card);
  border: 1.5px solid var(--theme-glass-border);
  border-radius: var(--radius-md, 12px);
  padding: 0.75rem 1rem;
  color: var(--theme-text-primary);
  font-size: 0.95rem;
  outline: none;
  transition: all 0.2s ease;

  &:focus {
    border-color: var(--theme-primary);
    box-shadow: 0 0 0 3px var(--primary-glow);
  }

  &::placeholder {
    color: var(--theme-text-secondary);
  }
`;

export const FormSelect = styled.select`
  background: var(--bg-card);
  border: 1.5px solid var(--theme-glass-border);
  border-radius: var(--radius-md, 12px);
  padding: 0.75rem 1rem;
  color: var(--theme-text-primary);
  font-size: 0.95rem;
  outline: none;
  transition: all 0.2s ease;
  cursor: pointer;

  &:focus {
    border-color: var(--theme-primary);
    box-shadow: 0 0 0 3px var(--primary-glow);
  }

  option {
    background: var(--bg-card);
    color: var(--theme-text-primary);
  }
`;

export const PageTitle = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  color: var(--theme-text-primary);
  margin-bottom: 0.5rem;
  letter-spacing: -0.025em;
  font-family: var(--font-display);
`;

export const SectionHeading = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin-bottom: 1rem;
  letter-spacing: -0.02em;
  font-family: var(--font-display);
`;

export const MutedText = styled.p`
  color: var(--theme-text-secondary);
  font-size: 0.95rem;
  line-height: 1.6;
`;

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  background: ${props => {
    switch (props.type) {
      case 'success': return 'var(--success-light)';
      case 'warning': return 'var(--warning-light)';
      case 'danger': return 'var(--danger-light)';
      case 'info':
      default: return 'var(--info-light)';
    }
  }};

  color: ${props => {
    switch (props.type) {
      case 'success': return 'var(--success)';
      case 'warning': return 'var(--warning)';
      case 'danger': return 'var(--danger)';
      case 'info':
      default: return 'var(--info)';
    }
  }};

  border: 1px solid ${props => {
    switch (props.type) {
      case 'success': return 'rgba(5, 150, 105, 0.25)';
      case 'warning': return 'rgba(217, 119, 6, 0.25)';
      case 'danger': return 'rgba(220, 38, 38, 0.25)';
      case 'info':
      default: return 'rgba(37, 99, 235, 0.25)';
    }
  }};
`;
