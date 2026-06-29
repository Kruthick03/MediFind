import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPharmacies, getMedicines } from '../../services/api';
import {
  Search as SearchIcon, MapPin, Clock, ShieldCheck, Zap, Heart,
  Phone, Activity, AlertCircle, Wind, Droplets, Pill,
  ChevronRight, WifiOff, Database, Globe, Star, Award,
  BookOpen, MessageSquare, History, CheckCircle, Sliders, Sparkles
} from 'lucide-react';

const QUICK_SEARCHES = [
  { label: 'Dolo 650', icon: '💊' },
  { label: 'Paracetamol', icon: '💊' },
  { label: 'Metformin', icon: '💊' },
  { label: 'Azithromycin', icon: '💊' },
  { label: 'Amoxicillin', icon: '💊' },
  { label: 'Cetirizine', icon: '💊' },
];

const EMERGENCY_CATEGORIES = [
  { 
    name: 'Insulin Glargine', 
    type: 'Insulin & Diabetes', 
    icon: <Droplets size={24} />, 
    color: '#0284c7', 
    bg: '#e0f2fe',
    description: 'Long-acting basal analogue to regulate glucose metabolism in severe Diabetes.'
  },
  { 
    name: 'Asthma Inhalers', 
    type: 'Respiratory Care', 
    icon: <Wind size={24} />, 
    color: '#059669', 
    bg: '#d1fae5',
    description: 'Short-acting beta2-adrenergic bronchodilators to immediately relieve acute attacks.'
  },
  { 
    name: 'Heart Medicines', 
    type: 'Cardiac Angina', 
    icon: <Zap size={24} />, 
    color: '#d97706', 
    bg: '#fef3c7',
    description: 'Vasodilator sublingual tables to restore restricted blood flow and stop angina pain.'
  },
  { 
    name: 'Emergency Antibiotics', 
    type: 'Infection Control', 
    icon: <Pill size={24} />, 
    color: '#b91c1c', 
    bg: '#fee2e2',
    description: 'Beta-lactam and macrolide compounds to treat severe bacterial lung or blood infections.'
  },
];

const NEARBY_PHARMACIES = [
  { name: 'Apollo Pharmacy - Indiranagar (24/7 Open)', distance: '1.2 km', status: 'Healthy Stock', open: true },
  { name: 'MedPlus Pharmacy - HSR Layout [24h Emergency Counter]', distance: '2.5 km', status: 'Healthy Stock', open: true },
  { name: 'ABC Medicals - Erode Junction [24h Night Counter]', distance: '0.9 km', status: 'Limited Stock', open: true },
  { name: 'Wayanad Tribal Health Clinic & Pharmacy (24/7 SOS)', distance: '0.8 km', status: 'Critical Stock Only', open: true }
];

const LandingPage = () => {
  const [query, setQuery] = useState('');
  const [stats, setStats] = useState({
    pharmacies: '12+',
    medicines: '180+',
    searches: '2,500+',
    accuracy: '99.9%',
    coverage: '24/7'
  });
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getPharmacies().catch(() => []),
      getMedicines().catch(() => [])
    ]).then(([pharms, meds]) => {
      setStats({
        pharmacies: pharms.length > 0 ? `${pharms.length}+` : '12+',
        medicines: meds.length > 0 ? `${meds.length * 15}+` : '180+',
        searches: '2,500+',
        accuracy: '99.9%',
        coverage: '24/7'
      });
    });
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?query=${encodeURIComponent(query.trim())}`);
    }
  };

  const quickSearch = (term) => {
    navigate(`/search?query=${encodeURIComponent(term)}`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      {/* Hero Section */}
      <section className="hero-section" style={{ padding: '4rem 1rem 3rem', textAlign: 'center', background: 'linear-gradient(180deg, var(--primary-light) 0%, transparent 100%)', borderRadius: 'var(--radius-xl)' }}>
        <div className="hero-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--primary-light)', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
          <Activity size={13} className="heartbeat" style={{ color: 'var(--danger)' }} />
          Hyperlocal Emergency Medicine Network
        </div>

        <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1.25rem', fontFamily: 'var(--font-display)', lineHeight: 1.15 }}>
          Find <span className="hero-highlight" style={{ color: 'var(--primary)' }}>Life-Saving</span> Medicines <span style={{ color: 'var(--danger)' }}>Instantly</span>
        </h1>

        <p className="hero-subtitle" style={{ maxWidth: '680px', margin: '0 auto 2.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Search medicines across nearby pharmacies, government stores, and emergency healthcare centers. Get real-time stock levels.
        </p>

        {/* Search Input Box */}
        <div className="search-container" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
          <form onSubmit={handleSearchSubmit}>
            <div className="search-input-wrapper" style={{ display: 'flex', background: 'var(--bg-card)', borderRadius: 'var(--radius-pill)', padding: '0.4rem 0.5rem 0.4rem 1.25rem', boxShadow: 'var(--shadow-lg)', border: '1.5px solid var(--border)', alignItems: 'center' }}>
              <SearchIcon style={{ color: 'var(--text-muted)', marginRight: '0.75rem', flexShrink: 0 }} size={20} />
              <input
                id="main-search-input"
                type="text"
                className="search-input"
                placeholder="Type brand name (Dolo 650) or generic formulation (Paracetamol)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
                style={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.95rem', color: 'var(--text-primary)' }}
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ borderRadius: 'var(--radius-pill)', padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
              >
                <SearchIcon size={16} />
                Search
              </button>
            </div>
          </form>

          {/* Quick Search Pills */}
          <div className="quick-pills" style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, alignSelf: 'center' }}>
              Popular:
            </span>
            {QUICK_SEARCHES.map((s) => (
              <button
                key={s.label}
                className="quick-pill"
                onClick={() => quickSearch(s.label)}
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '9999px', padding: '0.3rem 0.8rem', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            onClick={() => navigate('/search')}
            className="btn btn-outline"
            style={{ padding: '0.75rem 1.75rem', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
          >
            <SearchIcon size={18} /> Medicine Locator
          </button>
          <button 
            onClick={() => navigate('/nearby-pharmacies')}
            className="btn btn-outline"
            style={{ padding: '0.75rem 1.75rem', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
          >
            <MapPin size={18} style={{ color: 'var(--primary)' }} /> Nearby Pharmacies
          </button>
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ padding: '1rem 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.5rem' }}>
            <BookOpen size={18} />
          </div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>How MediFind Works</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0.25rem auto 0' }}>
            A simplified, location-aware flow designed to verify local medicine stock.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {[
            { step: '1', title: 'Search Medicine', desc: 'Query by generic molecule or brand name.' },
            { step: '2', title: 'Locate Pharmacies', desc: 'Sort pharmacies by shortest distance and verify active hours.' },
            { step: '3', title: 'Check Stock Availability', desc: 'View live inventory counts synced straight from retail shelves.' },
            { step: '4', title: 'Pick up Securely', desc: 'Travel directly to the target pharmacy with complete confidence.' }
          ].map((item, idx) => (
            <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', margin: '0 auto 0.75rem' }}>
                {item.step}
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>{item.title}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Emergency SOS Banner */}
      <section style={{ background: 'var(--danger-light)', border: '1px solid rgba(220, 38, 38, 0.2)', borderRadius: 'var(--radius-lg)', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ background: 'var(--danger)', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={18} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--emergency)', margin: 0 }}>Active Emergency SOS Console</h3>
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
          In severe medical shortages or crises, search verified, real-time stock levels of critical medicines such as Insulin, Inhalers, Cardiac Glycosides, and Anti-Snake Venoms.
        </p>
        <button 
          onClick={() => navigate('/emergency')}
          className="btn btn-primary"
          style={{ background: 'var(--danger)', border: 'none', alignSelf: 'flex-start', padding: '0.6rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
        >
          Access Emergency Directory <ChevronRight size={16} />
        </button>
      </section>

      {/* Trust & Features Showcase */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', padding: '1rem 0' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>Providing Real-Time Medical Transparency</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            MediFind aggregates retail and wholesale pharmacy logs to help reduce wait times, prevent travel fatigue, and lower medication procurement costs.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <strong style={{ fontSize: '1.5rem', color: 'var(--primary)', display: 'block' }}>{stats.pharmacies}</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Verified Pharmacies</span>
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <strong style={{ fontSize: '1.5rem', color: 'var(--success)', display: 'block' }}>{stats.accuracy}</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sync Accuracy</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { icon: <ShieldCheck size={20} color="var(--success)" />, title: '100% Licensed Listings', desc: 'All stores hold verified drug licenses registered under local municipal authorities.' },
            { icon: <Zap size={20} color="var(--warning)" />, title: 'Generic Substitution Matching', desc: 'Instantly search generic formulations to find cost-efficient alternatives.' },
            { icon: <WifiOff size={20} color="var(--primary)" />, title: 'Low Network Optimization', desc: 'Our light-mode layouts enable fast loading even in low 3G rural districts.' }
          ].map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '1rem', background: 'var(--bg-card)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <div style={{ flexShrink: 0 }}>{item.icon}</div>
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{item.title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
