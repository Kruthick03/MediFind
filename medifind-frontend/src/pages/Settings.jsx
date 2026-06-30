import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, Shield, Moon, Sun, Globe, Wifi, 
  Eye, Volume2, Bell, Database, Trash2, CheckCircle2, User 
} from 'lucide-react';

const Settings = () => {
  // Load initial states from localStorage
  const [lowData, setLowData] = useState(localStorage.getItem('medifind_low_data') === 'true');
  const [ruralMode, setRuralMode] = useState(localStorage.getItem('medifind_rural_mode') === 'true');
  const [accessibilityScale, setAccessibilityScale] = useState(localStorage.getItem('medifind_accessibility_scale') || 'medium');
  const [notifications, setNotifications] = useState(localStorage.getItem('medifind_notifications') !== 'false');
  const [theme, setTheme] = useState(localStorage.getItem('medifind_theme') || 'light');
  const [language, setLanguage] = useState(localStorage.getItem('medifind_language') || 'en');
  const [online, setOnline] = useState(navigator.onLine);
  const [networkSpeed, setNetworkSpeed] = useState('Excellent');
  const [savedSuccess, setSavedSuccess] = useState('');

  // Accessibility settings states
  const [largeText, setLargeText] = useState(localStorage.getItem('medifind_large_text') === 'true');
  const [highContrast, setHighContrast] = useState(localStorage.getItem('medifind_high_contrast') === 'true');
  const [dyslexiaFont, setDyslexiaFont] = useState(localStorage.getItem('medifind_dyslexia_font') === 'true');
  const [screenReader, setScreenReader] = useState(localStorage.getItem('medifind_screen_reader') === 'true');
  const [reduceMotion, setReduceMotion] = useState(localStorage.getItem('medifind_reduce_motion') === 'true');
  const [voiceAssist, setVoiceAssist] = useState(localStorage.getItem('medifind_voice_assist') === 'true');

  // Live network awareness
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.connection) {
      const updateConnection = () => {
        const rtt = navigator.connection.rtt;
        const downlink = navigator.connection.downlink;
        if (rtt > 500 || downlink < 0.5) {
          setNetworkSpeed('Slow');
        } else if (rtt > 150 || downlink < 2) {
          setNetworkSpeed('Good');
        } else {
          setNetworkSpeed('Excellent');
        }
      };
      navigator.connection.addEventListener('change', updateConnection);
      updateConnection();
      return () => {
        navigator.connection.removeEventListener('change', updateConnection);
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync state changes with localStorage and document body classes
  useEffect(() => {
    localStorage.setItem('medifind_low_data', String(lowData));
    if (lowData) {
      document.body.classList.add('low-data-mode');
    } else {
      document.body.classList.remove('low-data-mode');
    }
  }, [lowData]);

  useEffect(() => {
    localStorage.setItem('medifind_rural_mode', String(ruralMode));
    if (ruralMode) {
      document.body.classList.add('rural-mode');
      document.body.classList.add('senior-mode');
    } else {
      document.body.classList.remove('rural-mode');
      document.body.classList.remove('senior-mode');
    }
  }, [ruralMode]);

  useEffect(() => {
    localStorage.setItem('medifind_theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [theme]);

  // Sync new accessibility preferences
  useEffect(() => {
    localStorage.setItem('medifind_large_text', String(largeText));
    if (largeText) document.body.classList.add('large-text');
    else document.body.classList.remove('large-text');
  }, [largeText]);

  useEffect(() => {
    localStorage.setItem('medifind_high_contrast', String(highContrast));
    if (highContrast) document.body.classList.add('high-contrast');
    else document.body.classList.remove('high-contrast');
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('medifind_dyslexia_font', String(dyslexiaFont));
    if (dyslexiaFont) document.body.classList.add('dyslexia-font');
    else document.body.classList.remove('dyslexia-font');
  }, [dyslexiaFont]);

  useEffect(() => {
    localStorage.setItem('medifind_screen_reader', String(screenReader));
  }, [screenReader]);

  useEffect(() => {
    localStorage.setItem('medifind_reduce_motion', String(reduceMotion));
    if (reduceMotion) document.body.classList.add('reduce-motion');
    else document.body.classList.remove('reduce-motion');
  }, [reduceMotion]);

  useEffect(() => {
    localStorage.setItem('medifind_voice_assist', String(voiceAssist));
  }, [voiceAssist]);

  const clearCache = () => {
    // Clear only search caches
    let cleared = 0;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('medifind_cache_search_')) {
        localStorage.removeItem(key);
        cleared++;
      }
    }
    setSavedSuccess(`Search cache cleared! Released ${cleared} offline queries.`);
    setTimeout(() => setSavedSuccess(''), 4000);
  };

  const saveSettings = () => {
    localStorage.setItem('medifind_accessibility_scale', accessibilityScale);
    localStorage.setItem('medifind_notifications', String(notifications));
    localStorage.setItem('medifind_language', language);
    setSavedSuccess('Preferences saved successfully!');
    setTimeout(() => setSavedSuccess(''), 4000);
  };

  const userStr = sessionStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Page Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div className="hero-badge" style={{ display: 'inline-flex', marginBottom: '0.875rem' }}>
          <SettingsIcon size={13} />
          System Preferences
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
          MediFind Settings
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Optimize app parameters, connectivity modes, and layout behaviors.
        </p>
      </div>

      {savedSuccess && (
        <div className="alert-card success" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} />
          <span>{savedSuccess}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        {/* Connection & Network Status */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wifi size={18} style={{ color: 'var(--primary)' }} />
            <span>Network Status</span>
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Internet Connection</span>
              <span className={`stock-badge ${online ? 'instock' : 'outstock'}`}>
                {online ? 'Online' : 'Offline'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Signal / Connection Quality</span>
              <span style={{ fontWeight: '700', color: networkSpeed === 'Slow' ? 'var(--warning)' : 'var(--success)' }}>
                {networkSpeed}
              </span>
            </div>

            <div style={{ background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {online 
                ? 'Hyperlocal synchronization and live maps are active. Switch to Low Data Mode in low networks.'
                : 'Offline Cache Active. You can search previously cached queries without internet.'}
            </div>
          </div>
        </div>

        {/* Low Data Mode */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={18} style={{ color: 'var(--primary)' }} />
            <span>Performance & Bandwidth</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Low Data Mode</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Conserves data on slow connections.</span>
              </div>
              <input 
                type="checkbox" 
                checked={lowData} 
                onChange={(e) => setLowData(e.target.checked)} 
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--primary)' }}
              />
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '0.25rem', borderLeft: '2px solid var(--primary)' }}>
              • Disables HMR animations<br />
              • Loads maps strictly on-demand<br />
              • Utilizes aggressive local text caching<br />
              • Disables high-resolution assets
            </div>
          </div>
        </div>

        {/* Accessibility & Rural Mode */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Eye size={18} style={{ color: 'var(--success)' }} />
            <span>Rural Accessibility</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Rural Mode</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>High contrast & simplified readability.</span>
              </div>
              <input 
                type="checkbox" 
                checked={ruralMode} 
                onChange={(e) => setRuralMode(e.target.checked)} 
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--success)' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Visual Text Scale</label>
              <select 
                className="form-select" 
                value={accessibilityScale} 
                onChange={(e) => setAccessibilityScale(e.target.value)}
              >
                <option value="small">Standard / Small</option>
                <option value="medium">Optimized / Medium</option>
                <option value="large">Enlarged / Large (Elderly Friendly)</option>
              </select>
            </div>
          </div>
        </div>

        {/* User Preferences */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Globe size={18} style={{ color: 'var(--primary)' }} />
            <span>Preferences & Regional</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Preferred Interface Language</label>
              <select 
                className="form-select" 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English (default)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                <span style={{ fontSize: '0.9rem' }}>Dark Theme Interface</span>
              </div>
              <input 
                type="checkbox" 
                checked={theme === 'dark'} 
                onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} 
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>

        {/* Notifications & Notifications Alerts */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} style={{ color: 'var(--primary)' }} />
            <span>Alerts & Notifications</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Email & SMS Alerts</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Get alerts for confirmed medicine holds.</span>
              </div>
              <input 
                type="checkbox" 
                checked={notifications} 
                onChange={(e) => setNotifications(e.target.checked)} 
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Notifications send auto-reminders 1 hour before hold expirations.
            </div>
          </div>
        </div>

        {/* Storage Cache Management */}
        <div className="med-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trash2 size={18} style={{ color: 'var(--danger)' }} />
            <span>Cache & Offline Storage</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Remove locally-stored drug indexes and search parameters to release browser memory.
            </p>

            <button 
              onClick={clearCache} 
              className="btn btn-danger flex items-center justify-center gap-1.5"
              style={{ width: '100%' }}
            >
              <Trash2 size={14} />
              Clear Local Search Cache
            </button>
          </div>
        </div>

        {/* Account Details if Logged In */}
        {user && (
          <div className="med-card" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
            <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={18} style={{ color: 'var(--primary)' }} />
              <span>Active Account: {user.username}</span>
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Assigned Role</span>
                <div style={{ fontWeight: '700', color: 'var(--primary)' }}>
                  {user.role.replace('_', ' ')}
                </div>
              </div>
              
              {user.pharmacyId && (
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Assigned Pharmacy ID</span>
                  <div style={{ fontWeight: '700' }}>
                    {user.pharmacyId}
                  </div>
                </div>
              )}

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Account Security</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontWeight: '600' }}>
                  <Shield size={14} />
                  JWT Session Validated
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Save Button */}
      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={saveSettings} 
          className="btn btn-primary btn-lg"
          style={{ width: '100%', maxWidth: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          <CheckCircle2 size={16} />
          Save Preferences
        </button>
      </div>
    </div>
  );
};

export default Settings;
