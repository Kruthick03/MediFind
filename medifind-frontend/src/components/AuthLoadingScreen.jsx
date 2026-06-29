import React from 'react';
import { Activity } from 'lucide-react';
import styled, { keyframes } from 'styled-components';

// ── Animations ────────────────────────────────────────────────────────────────
const heartbeat = keyframes`
  0%, 100% { transform: scale(1); }
  25%       { transform: scale(1.12); }
  50%       { transform: scale(1.05); }
  75%       { transform: scale(1.15); }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const glow = keyframes`
  0%   { opacity: 0.4; transform: scale(0.95); }
  100% { opacity: 0.8; transform: scale(1.1); }
`;

// ── Styled Components ─────────────────────────────────────────────────────────
const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background: radial-gradient(circle at center, #0f172a 0%, #020617 100%);
  color: #f8fafc;
  font-family: 'Inter', sans-serif;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  overflow: hidden;
`;

const GlowOrb = styled.div`
  position: absolute;
  width: 320px;
  height: 320px;
  background: rgba(2, 132, 199, 0.18);
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
  animation: ${glow} 2.5s ease-in-out infinite alternate;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 10;
  text-align: center;
  animation: ${fadeIn} 0.4s ease-out forwards;
`;

const LogoIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 22px;
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 30px -5px rgba(2, 132, 199, 0.55);
  margin-bottom: 1.5rem;
  animation: ${heartbeat} 1.6s ease-in-out infinite;
`;

const BrandName = styled.h1`
  font-size: 2.5rem;
  font-weight: 900;
  letter-spacing: -0.03em;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(to right, #ffffff, #93c5fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const StatusText = styled.p`
  font-size: 0.82rem;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 0.05em;
  margin: 0 0 2rem 0;
`;

const SpinnerRing = styled.div`
  width: 36px;
  height: 36px;
  border: 3px solid rgba(255, 255, 255, 0.08);
  border-top-color: #0284c7;
  border-radius: 50%;
  animation: ${spin} 0.75s linear infinite;
  margin-bottom: 1.25rem;
`;

const Label = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #64748b;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  background: rgba(15, 23, 42, 0.7);
  padding: 5px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.06);
`;

const Dot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0284c7;
  display: inline-block;
  animation: ${glow} 1s ease-in-out infinite alternate;
`;

// ── Component ─────────────────────────────────────────────────────────────────
const AuthLoadingScreen = () => (
  <Wrapper>
    <GlowOrb />
    <Content>
      <LogoIcon>
        <Activity size={42} color="white" strokeWidth={2.5} />
      </LogoIcon>

      <BrandName>MediFind</BrandName>
      <StatusText>Checking secure session...</StatusText>

      <SpinnerRing />

      <Label>
        <Dot />
        Validating authentication token
      </Label>
    </Content>
  </Wrapper>
);

export default AuthLoadingScreen;
