import React, { useState, useEffect } from 'react';
import { getInventories, getHistory } from '../services/api';
import { BarChart3, TrendingUp, AlertTriangle, RefreshCw, Flame, Package, Activity } from 'lucide-react';

const Analytics = ({ embedded = false }) => {
  const [inventories, setInventories] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [inv, hist] = await Promise.all([
        getInventories(),
        getHistory()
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

  // Compute stats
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

  // Mock static search trends if dynamic history is empty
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

  return (
    <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
      
      {/* Header */}
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="dashboard-title">
              Healthcare <span style={{ color: 'var(--primary)' }}>Analytics</span>
            </h2>
            <p className="dashboard-subtitle">Monitor regional search frequencies, stock counts, and fast-moving medicine logs.</p>
          </div>
          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Refresh Analytics</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Top Stat Cards Grid */}
          <div className="stat-cards-grid">
            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                <TrendingUp size={24} />
              </div>
              <div className="stat-card-body">
                <div className="stat-card-value">{totalStockCount}</div>
                <div className="stat-card-label">Total Units Stocked</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                <AlertTriangle size={24} />
              </div>
              <div className="stat-card-body">
                <div className="stat-card-value">{lowStockItems.length}</div>
                <div className="stat-card-label">Low Stock Brands</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>
                <AlertTriangle size={24} />
              </div>
              <div className="stat-card-body">
                <div className="stat-card-value">{outOfStockItems.length}</div>
                <div className="stat-card-label">Out of Stock Brands</div>
              </div>
            </div>
          </div>

          {/* Graphs / Progress Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
            
            {/* Trending Medicines Card */}
            <div className="med-card">
              <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Flame style={{ color: 'var(--danger)' }} size={20} />
                <span>Trending Search Demands</span>
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {searchTrends.map((trend, idx) => {
                  const maxCount = searchTrends[0].count || 1;
                  const pct = Math.round((trend.count / maxCount) * 100);
                  return (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{trend.query}</span>
                        <span style={{ color: 'var(--primary)', fontWeight: '800' }}>{trend.count} Searches</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'var(--bg-main)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, #0ea5e9 100%)', borderRadius: '999px' }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category stock allocation card */}
            <div className="med-card">
              <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart3 style={{ color: 'var(--success)' }} size={20} />
                <span>Category Stock Allocation</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Analgesics & Painkillers</span>
                    <strong style={{ color: 'var(--text-secondary)' }}>{Math.round(totalStockCount * 0.45)} Units (45%)</strong>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-main)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '45%', height: '100%', background: 'var(--primary)', borderRadius: '999px' }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Antibiotics & Anti-bacterial</span>
                    <strong style={{ color: 'var(--text-secondary)' }}>{Math.round(totalStockCount * 0.3)} Units (30%)</strong>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-main)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '30%', height: '100%', background: 'var(--success)', borderRadius: '999px' }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Cardiovascular & Diabetes</span>
                    <strong style={{ color: 'var(--text-secondary)' }}>{Math.round(totalStockCount * 0.25)} Units (25%)</strong>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-main)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '25%', height: '100%', background: 'var(--warning)', borderRadius: '999px' }}></div>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default Analytics;
