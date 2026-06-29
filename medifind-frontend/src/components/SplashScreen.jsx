import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Database, Server } from 'lucide-react';

const SplashScreen = () => {
  const [statusIdx, setStatusIdx] = useState(0);

  const statusMessages = [
    { text: 'Connecting to Healthcare Network...', icon: <Server size={14} className="text-blue-400" /> },
    { text: 'Loading Medicine Database...', icon: <Database size={14} className="text-blue-400" /> },
    { text: 'Verifying System Integrity...', icon: <ShieldCheck size={14} className="text-emerald-400" /> }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev < statusMessages.length - 1 ? prev + 1 : prev));
    }, 700);

    return () => clearInterval(interval);
  }, [statusMessages.length]);

  return (
    <div 
      className="splash-screen"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        background: 'radial-gradient(circle at center, #0f172a 0%, #020617 100%)',
        color: '#f8fafc',
        fontFamily: 'var(--font-sans)',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999,
        overflow: 'hidden'
      }}
    >
      {/* Glow effect */}
      <div 
        style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          background: 'rgba(59, 130, 246, 0.15)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          pointerEvents: 'none',
          animation: 'pulse 3s infinite alternate'
        }}
      />

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 0.5; }
          100% { transform: scale(1.1); opacity: 0.9; }
        }
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.12); }
          40% { transform: scale(1.05); }
          60% { transform: scale(1.15); }
        }
        @keyframes fill-bar {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-status {
          animation: status-fade 0.5s ease-in-out;
        }
        @keyframes status-fade {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10, textAlign: 'center' }}>
        {/* Pulsing Medical Cross / Heartbeat icon */}
        <div 
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.5)',
            marginBottom: '1.5rem',
            animation: 'heartbeat 1.6s infinite ease-in-out'
          }}
        >
          <Activity size={44} className="text-white" style={{ strokeWidth: 2.5 }} />
        </div>

        {/* Brand Name */}
        <h1 
          style={{
            fontSize: '2.75rem',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            marginBottom: '0.5rem',
            background: 'linear-gradient(to right, #ffffff, #93c5fd)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'var(--font-display)'
          }}
        >
          MediFind
        </h1>

        {/* Tagline */}
        <p 
          style={{
            fontSize: '0.85rem',
            color: '#94a3b8',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            marginBottom: '2.5rem',
            maxWidth: '360px',
            lineHeight: 1.5
          }}
        >
          Find Medicines Faster. Save Time. Save Lives.
        </p>

        {/* High-tech Loader */}
        <div 
          style={{
            width: '180px',
            height: '4px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '9999px',
            overflow: 'hidden',
            position: 'relative',
            marginBottom: '1rem'
          }}
        >
          <div 
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #0284c7, #60a5fa)',
              borderRadius: '9999px',
              animation: 'fill-bar 2.5s cubic-bezier(0.4, 0, 0.2, 1) forwards'
            }}
          />
        </div>

        {/* Dynamically Cycle Status Messages */}
        <div 
          key={statusIdx}
          className="animate-status"
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px',
            fontSize: '11px', 
            color: '#cbd5e1', 
            fontFamily: 'monospace',
            background: 'rgba(15, 23, 42, 0.6)',
            padding: '4px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.05)'
          }}
        >
          {statusMessages[statusIdx].icon}
          <span>{statusMessages[statusIdx].text}</span>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
