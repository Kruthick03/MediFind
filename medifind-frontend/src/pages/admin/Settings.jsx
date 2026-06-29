import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Shield, Moon, Sun, Globe, Wifi, Eye, Volume2, Bell, Database, Trash2, CheckCircle2 } from 'lucide-react';

const Settings = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('medifind_theme') || 'light');
  const [lowStockLimit, setLowStockLimit] = useState(10);
  const [holdTimeout, setHoldTimeout] = useState(24);
  const [auditLevel, setAuditLevel] = useState('detailed');
  const [savedSuccess, setSavedSuccess] = useState('');

  const handleSave = () => {
    localStorage.setItem('medifind_theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    setSavedSuccess('Admin configuration presets saved!');
    setTimeout(() => setSavedSuccess(''), 4000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
      
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
          System Configuration & Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
          Configure regional stock thresholds, reservation expiration variables, and audit parameters.
        </p>
      </div>

      {savedSuccess && (
        <div className="alert-card success" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} />
          <span>{savedSuccess}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        {/* Medicine command limits */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Database size={16} style={{ color: 'var(--primary)' }} /> Inventory Variables
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Low Stock Threshold Warn Limit (Units)</label>
              <input type="number" className="form-input" value={lowStockLimit} onChange={e => setLowStockLimit(parseInt(e.target.value))} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Warn pharmacy owners when shelf items fall below this count.</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Patient Hold Reservation Expiry (Hours)</label>
              <input type="number" className="form-input" value={holdTimeout} onChange={e => setHoldTimeout(parseInt(e.target.value))} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Release reserved items back to pharmacy shelf counts after this duration.</span>
            </div>
          </div>
        </div>

        {/* Audit controls */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={16} style={{ color: 'var(--primary)' }} /> System Audit Metrics
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Operational Log Depth</label>
              <select value={auditLevel} onChange={e => setAuditLevel(e.target.value)} className="form-select">
                <option value="minimal">Minimal (Access changes only)</option>
                <option value="detailed">Detailed (Standard Catalog CRUD logs)</option>
                <option value="verbose">Verbose (All database hits and synchronization events)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Interface Theme Mode</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => setTheme('light')} className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1, justifyContent: 'center' }}>
                  <Sun size={14} /> Light
                </button>
                <button type="button" onClick={() => setTheme('dark')} className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1, justifyContent: 'center' }}>
                  <Moon size={14} /> Dark
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
        <button onClick={handleSave} className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '300px', justifyContent: 'center' }}>
          <CheckCircle2 size={16} /> Save Admin Settings
        </button>
      </div>

    </div>
  );
};

export default Settings;
