import React, { useState, useEffect } from 'react';
import { getInventories, getHistory } from '../../services/api';
import { BarChart3, TrendingUp, AlertTriangle, RefreshCw, Flame, Package, Activity, Compass, Users } from 'lucide-react';

const Analytics = () => {
  const [inventories, setInventories] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timePeriod, setTimePeriod] = useState('weekly'); // weekly, monthly, yearly

  const loadData = async () => {
    setLoading(true);
    try {
      const [inv, hist] = await Promise.all([
        getInventories().catch(() => []),
        getHistory().catch(() => [])
      ]);
      setInventories(inv);
      setHistory(hist);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalStockCount = inventories.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const outOfStockItems = inventories.filter(i => (i.quantity || 0) === 0);
  const lowStockItems = inventories.filter(i => (i.quantity || 0) > 0 && (i.quantity || 0) <= 10);

  // Group queries to find most searched
  const queryCount = {};
  history.forEach(item => {
    if (item.query) {
      const q = item.query.trim().toUpperCase();
      queryCount[q] = (queryCount[q] || 0) + 1;
    }
  });

  const mockSearches = [
    { query: 'DOLO 650', count: 42 },
    { query: 'PARACETAMOL', count: 35 },
    { query: 'INSULIN', count: 28 },
    { query: 'AMOXICILLIN', count: 19 },
    { query: 'INHALER', count: 15 }
  ];

  const searchTrends = Object.keys(queryCount).length > 0 
    ? Object.keys(queryCount).map(k => ({ query: k, count: queryCount[k] })).sort((a,b) => b.count - a.count).slice(0, 5)
    : mockSearches;

  // City breakdown data
  const cityAllocation = [
    { city: 'Bengaluru', searches: 480, pharmacies: 12, fillRate: 98 },
    { city: 'Erode', searches: 240, pharmacies: 6, fillRate: 85 },
    { city: 'Chennai', searches: 310, pharmacies: 8, fillRate: 92 },
    { city: 'Hubli', searches: 120, pharmacies: 4, fillRate: 78 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            System Analytics & Projections
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Inspect hotspot search concentrations, stock allocations, and prescription OCR extraction trends.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          
          {/* Time range selector */}
          <select value={timePeriod} onChange={e => setTimePeriod(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem' }}>
            <option value="weekly">Weekly Trends</option>
            <option value="monthly">Monthly Trends</option>
            <option value="yearly">Yearly Forecasts</option>
          </select>

          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Sync Projections
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Stats strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Package size={18} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{totalStockCount}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Units Configured</div>
              </div>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--warning-light)', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <AlertTriangle size={18} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{lowStockItems.length}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Low Stock Feed Warnings</div>
              </div>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--danger-light)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <AlertTriangle size={18} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{outOfStockItems.length}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Out of Stock Warnings</div>
              </div>
            </div>
          </div>

          {/* Core Graphs Split */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
            
            {/* Search Demand Curves */}
            <div className="med-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Flame size={16} style={{ color: 'var(--danger)' }} /> Regional Query Hotspots
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {searchTrends.map((trend, idx) => {
                  const maxCount = searchTrends[0].count || 1;
                  const pct = Math.round((trend.count / maxCount) * 100);
                  return (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{trend.query}</span>
                        <span style={{ color: 'var(--primary)', fontWeight: '800' }}>{trend.count} Queries</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'var(--bg-surface)', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--primary-dark) 100%)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* City analysis allocations */}
            <div className="med-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={16} style={{ color: 'var(--success)' }} /> Regional Fill Rate Efficiency
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cityAllocation.map((item, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ fontSize: '0.88rem', display: 'block', color: 'var(--text-primary)' }}>{item.city}</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.pharmacies} Outlets · {item.searches} Queries</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: item.fillRate >= 90 ? '#059669' : 'var(--warning)', display: 'block' }}>{item.fillRate}%</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Fill Rate</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Forecast curves area */}
          <div className="med-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={16} style={{ color: 'var(--primary)' }} /> Demand Projections & Stock Replenishment Forecast (12m)
            </h3>
            
            <div style={{ height: '200px', width: '100%', marginTop: '1rem' }}>
              <svg style={{ width: '100%', height: '100%' }} viewBox="0 0 600 150">
                <line x1="40" y1="20" x2="580" y2="20" stroke="var(--border)" strokeDasharray="2 2" />
                <line x1="40" y1="70" x2="580" y2="70" stroke="var(--border)" strokeDasharray="2 2" />
                <line x1="40" y1="120" x2="580" y2="120" stroke="var(--border)" />
                
                {/* Simulated forecast wave path */}
                <path d="M40 120 C 100 80, 150 140, 220 50 C 300 -10, 380 90, 460 30 C 520 -10, 550 40, 580 10" fill="none" stroke="var(--primary)" strokeWidth="3" />
                <path d="M40 120 C 100 80, 150 140, 220 50 C 300 -10, 380 90, 460 30 C 520 -10, 550 40, 580 10 L 580 120 L 40 120 Z" fill="rgba(14,165,233,0.08)" />

                <text x="40" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Jan</text>
                <text x="120" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Mar</text>
                <text x="220" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Jun</text>
                <text x="380" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Sep</text>
                <text x="460" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Nov</text>
                <text x="580" y="140" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Dec</text>
              </svg>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default Analytics;
