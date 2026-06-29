import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, FileText, BarChart3, Database,
  Activity, ShieldCheck, Landmark, Package,
  ChevronRight, AlertCircle, CheckCircle2, TrendingUp, Clock, RefreshCw, Map
} from 'lucide-react';
import { getPharmacies, getMedicines, getVariants, getInventories } from '../services/api';
import { useAuth } from '../context/AuthContext';

import Admin from './Admin';
import UserManagement from './UserManagement';
import Reports from './Reports';
import Analytics from './Analytics';
import MediMapContainer from '../components/maps/MediMapContainer';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [reportsSubtab, setReportsSubtab] = useState('audit');
  const [stats, setStats] = useState({ users: 3, medicines: 0, pharmacies: 0, stockItems: 0 });
  const [loading, setLoading] = useState(true);
  const [pharmaciesList, setPharmaciesList] = useState([]);
  const [mapFilterCity, setMapFilterCity] = useState('all');

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [p, m, v, i] = await Promise.all([
        getPharmacies(), getMedicines(), getVariants(), getInventories(),
      ]);
      setPharmaciesList(p);
      let userCount = '—';
      try {
        const usersRes = await import('../services/api').then(mod => mod.getUsers());
        userCount = usersRes.length;
      } catch { /* non-admin users can't access /api/users */ }
      setStats({ users: userCount, medicines: m.length, pharmacies: p.length, stockItems: i.length });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mapFilteredPharmacies = pharmaciesList.filter(p => {
    if (mapFilterCity === 'all') return true;
    return p.city && p.city.toLowerCase() === mapFilterCity.toLowerCase();
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    {
      label: 'Active Pharmacies',
      value: stats.pharmacies,
      icon: <Landmark size={22} />,
      color: '#0284c7', bg: '#e0f2fe',
      change: '+2 this week',
    },
    {
      label: 'Medicine Records',
      value: stats.medicines,
      icon: <Database size={22} />,
      color: '#7c3aed', bg: '#ede9fe',
      change: 'Catalog entries',
    },
    {
      label: 'Inventory Lines',
      value: stats.stockItems,
      icon: <Package size={22} />,
      color: '#059669', bg: '#d1fae5',
      change: 'Active stock rows',
    },
    {
      label: 'System Users',
      value: stats.users,
      icon: <Users size={22} />,
      color: '#d97706', bg: '#fef3c7',
      change: 'Registered accounts',
    },
  ];

  const modules = [
    {
      icon: <Database size={26} />, color: '#0284c7', bg: '#e0f2fe',
      title: 'Medicine Catalog',
      desc: 'Manage generic masters and brand variants database.',
      tab: 'medicines',
    },
    {
      icon: <BarChart3 size={26} />, color: '#7c3aed', bg: '#ede9fe',
      title: 'Demand Analytics',
      desc: 'Track trending searches and medicine demand metrics.',
      tab: 'analytics',
    },
    {
      icon: <FileText size={26} />, color: '#059669', bg: '#d1fae5',
      title: 'Audit & Reservations',
      desc: 'Review stock logs and patient hold requests.',
      tab: 'reports',
    },
    {
      icon: <Users size={26} />, color: '#d97706', bg: '#fef3c7',
      title: 'User Management',
      desc: 'Manage administrative roles and user privileges.',
      tab: 'users',
    },
  ];

  return (
    <div className="dashboard-page animate-fade-in">
      {/* ── Header ─────────────────────────────────────── */}
      <div className="dashboard-header">
        <div>
          <h2 className="dashboard-title">Welcome, {user?.username || 'Admin'}</h2>
          <p className="dashboard-subtitle">MediFind — Healthcare Network Control Center</p>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center' }}>
          <div className="status-pill healthy">
            <CheckCircle2 size={13} />
            System Healthy
          </div>
          <div className="live-indicator">
            <span className="live-dot" />
            Live
          </div>
          <button
            className="btn btn-outline"
            onClick={fetchStats}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* ── Alert Banner ───────────────────────────────── */}
      <div className="alert-card info" style={{ marginBottom: '1.5rem' }}>
        <AlertCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Admin Access Active</strong>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            You have full access to catalog management, analytics, and user administration.
          </p>
        </div>
      </div>

      {/* ── Tab Controls ────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '2px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { id: 'overview', label: 'Overview', icon: <Activity size={14} /> },
          { id: 'medicines', label: 'Medicines', icon: <Database size={14} /> },
          { id: 'variants', label: 'Variants', icon: <Database size={14} /> },
          { id: 'pharmacies', label: 'Pharmacies', icon: <Landmark size={14} /> },
          { id: 'inventories', label: 'Inventory', icon: <Package size={14} /> },
          { id: 'users', label: 'Users', icon: <Users size={14} /> },
          { id: 'reports', label: 'Reports', icon: <FileText size={14} /> },
          { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={14} /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="btn btn-sm"
            style={{
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2.5px solid var(--primary)' : '2.5px solid transparent',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.75rem 1.25rem',
              borderRadius: '0'
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {loading && activeTab === 'overview' ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : (
        <>
          {/* ── Tab Content ────────────────────────────────── */}
          {activeTab === 'overview' && (
            <>
              {/* ── Stat Cards ─────────────────────────────── */}
              <div className="stat-cards-grid" style={{ marginBottom: '2rem' }}>
                {statCards.map((s) => (
                  <div className="stat-card" key={s.label}>
                    <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>
                      {s.icon}
                    </div>
                    <div className="stat-card-body">
                      <div className="stat-card-value">{s.value}</div>
                      <div className="stat-card-label">{s.label}</div>
                      <div className="stat-card-change">{s.change}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ── Module Cards ───────────────────────────── */}
              <h3 className="section-title">
                <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
                Quick Access Modules
              </h3>

              <div className="modules-grid">
                {modules.map((m) => (
                  <div
                    key={m.title}
                    className="module-card glass-card"
                    id={`module-${m.title.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => {
                      setActiveTab(m.tab);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setActiveTab(m.tab);
                      }
                    }}
                  >
                    <div className="module-card-icon" style={{ background: m.bg, color: m.color }}>
                      {m.icon}
                    </div>
                    <div>
                      <h4>{m.title}</h4>
                      <p style={{ marginTop: '0.35rem' }}>{m.desc}</p>
                    </div>
                    <div className="module-card-arrow">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'medicines' && (
            <Admin key="medicines" initialTab="medicines" embedded={true} />
          )}

          {activeTab === 'variants' && (
            <Admin key="variants" initialTab="variants" embedded={true} />
          )}

          {activeTab === 'pharmacies' && (
            <Admin key="pharmacies" initialTab="pharmacies" embedded={true} />
          )}

          {activeTab === 'inventories' && (
            <Admin key="inventories" initialTab="inventories" embedded={true} />
          )}

          {activeTab === 'users' && (
            <UserManagement embedded={true} />
          )}

          {activeTab === 'reports' && (
            <Reports embedded={true} defaultReport="audit" showTabs={true} />
          )}

          {activeTab === 'analytics' && (
            <Analytics embedded={true} />
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
