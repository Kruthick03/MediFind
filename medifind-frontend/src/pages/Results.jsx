import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search as SearchIcon,
  AlertTriangle,
  ChevronRight,
  Activity,
  Filter,
  SortAsc,
} from 'lucide-react';
import { searchMedicine } from '../services/api';
import MedicineCard from '../components/MedicineCard';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const Results = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query') || '';
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [newSearchQuery, setNewSearchQuery] = useState(query);

  // ── REST fetch ──────────────────────────────────────────────
  useEffect(() => {
    const fetchResults = async () => {
      if (!query) return;
      setLoading(true);
      setError(null);
      try {
        const data = await searchMedicine(query);
        setResults(data);
      } catch (err) {
        setError('Could not fetch results. Please check that the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
    setNewSearchQuery(query);
  }, [query]);

  // ── WebSocket live inventory updates ────────────────────────
  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws-inventory');
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        setLiveConnected(true);
        client.subscribe('/topic/inventory', (message) => {
          try {
            const updatedItem = JSON.parse(message.body);
            setResults((prev) =>
              prev.map((item) => {
                if (
                  item.pharmacyName === updatedItem.pharmacyName &&
                  item.medicineName === updatedItem.medicineName
                ) {
                  return { ...item, quantity: updatedItem.quantity, price: updatedItem.price };
                }
                return item;
              })
            );
          } catch (e) {
            console.error('WS parse error:', e);
          }
        });
      },
      onDisconnect: () => setLiveConnected(false),
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
        setLiveConnected(false);
      },
    });
    client.activate();
    return () => { client.deactivate(); };
  }, []);

  const handleNewSearch = (e) => {
    e.preventDefault();
    if (newSearchQuery.trim()) {
      navigate(`/results?query=${encodeURIComponent(newSearchQuery.trim())}`);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* ── Top Nav ──────────────────────────────────────── */}
      <button
        onClick={() => navigate(-1)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '0.88rem',
          marginBottom: '1.25rem',
          padding: '0.35rem 0',
          transition: 'var(--transition)',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
      >
        <ArrowLeft size={15} />
        Back to Home
      </button>

      {/* ── Inline Search Bar on Results ─────────────────── */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '1.25rem 1.5rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <form onSubmit={handleNewSearch}>
          <div className="search-input-wrapper" style={{ maxWidth: '600px' }}>
            <SearchIcon className="search-icon-inside" size={18} />
            <input
              id="results-search-input"
              type="text"
              className="search-input"
              value={newSearchQuery}
              onChange={(e) => setNewSearchQuery(e.target.value)}
              placeholder="Search again…"
            />
            <button type="submit" className="search-button" style={{ padding: '0.65rem 1.25rem' }}>
              Search
            </button>
          </div>
        </form>
      </div>

      {/* ── Results Header ───────────────────────────────── */}
      {!loading && !error && (
        <div className="results-page-header">
          <div className="results-meta">
            <div>
              <h2 className="results-heading">
                Results for "{query}"
              </h2>
              <p className="results-query-line">
                Showing <strong>{results.length}</strong> pharmacy listing{results.length !== 1 ? 's' : ''} with live inventory data
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div className="live-indicator">
                <span className="live-dot" />
                {liveConnected ? 'Live Updates On' : 'Connecting…'}
              </div>
              <span className="results-count-badge">
                {results.length} found
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Loading ──────────────────────────────────────── */}
      {loading && (
        <div className="loading-spinner">
          <div className="spinner" />
        </div>
      )}

      {/* ── Error ────────────────────────────────────────── */}
      {error && (
        <div className="empty-state">
          <AlertTriangle size={48} style={{ color: 'var(--danger)' }} />
          <h3>Could Not Fetch Results</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      )}

      {/* ── No Results ───────────────────────────────────── */}
      {!loading && !error && results.length === 0 && (
        <div className="empty-state">
          <div
            style={{
              width: 70,
              height: 70,
              background: 'var(--primary-light)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <SearchIcon size={32} />
          </div>
          <h3>No Stock Found</h3>
          <p>
            We couldn't find any pharmacy with active stock for <strong>"{query}"</strong>.
            <br />
            Try searching by the generic name (e.g., "Paracetamol" instead of "Dolo").
          </p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/')}
            id="try-another-search-btn"
          >
            Try Another Search
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* ── Results Grid ─────────────────────────────────── */}
      {!loading && !error && results.length > 0 && (
        <div className="results-grid">
          {results.map((result, idx) => (
            <MedicineCard key={`${result.pharmacyName}-${result.medicineName}-${idx}`} result={result} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Results;
