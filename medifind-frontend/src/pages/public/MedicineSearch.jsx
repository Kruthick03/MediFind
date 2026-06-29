import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search as SearchIcon, AlertTriangle, Map as MapIcon, Compass
} from 'lucide-react';
import { searchMedicine } from '../../services/api';
import MedicineCard from '../../components/MedicineCard';
import MediMapContainer from '../../components/maps/MediMapContainer';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const QUICK = ['Dolo 650', 'Paracetamol', 'Metformin', 'Azithromycin', 'Cetirizine', 'Insulin'];

const MedicineSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('query') || '';

  const [query,   setQuery]   = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [offlineResults, setOfflineResults] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('');
  
  // Location and Map state
  const [userLocation, setUserLocation] = useState(null);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [customLocQuery, setCustomLocQuery] = useState("");
  const [geocoding, setGeocoding] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map' or 'split'
  const [sortBy, setSortBy] = useState('default'); // 'default', 'distance', 'stock', 'price', 'open'
  const [forceLoadMap, setForceLoadMap] = useState(false);
  const isLowData = localStorage.getItem('medifind_low_data') === 'true';
  const [isFocused, setIsFocused] = useState(false);

  // Filters State
  const [filters, setFilters] = useState({
    type: 'all',          // 'all', 'branded', 'generic'
    category: 'all',      // 'all', 'Diabetes', 'Cardiac', 'Antibiotic', etc.
    maxDistance: 50,      // in km
    availability: 'all',  // 'all', 'inStock', 'lowStock'
    maxPrice: 1000,
    openNow: false,
    govStore: false
  });

  const fetchResults = async (searchQuery, lat = null, lng = null) => {
    if (!searchQuery.trim()) { setResults([]); return; }
    setLoading(true);
    setError(null);
    setOfflineResults(false);

    if (!navigator.onLine) {
      const cached = localStorage.getItem(`medifind_cache_search_${searchQuery.toLowerCase()}`);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        setResults(data);
        setOfflineResults(true);
        setLastSyncTime(new Date(timestamp).toLocaleTimeString());
        setLoading(false);
        return;
      } else {
        setError('You are currently offline, and no cached results were found for this query.');
        setLoading(false);
        return;
      }
    }

    try {
      const data = await searchMedicine(searchQuery, lat, lng);
      setResults(data);
      localStorage.setItem(`medifind_cache_search_${searchQuery.toLowerCase()}`, JSON.stringify({
        data,
        timestamp: new Date().getTime()
      }));
    } catch (err) {
      const cached = localStorage.getItem(`medifind_cache_search_${searchQuery.toLowerCase()}`);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        setResults(data);
        setOfflineResults(true);
        setLastSyncTime(new Date(timestamp).toLocaleTimeString());
      } else {
        setError('Could not fetch results. Make sure backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) { 
      setQuery(initialQuery); 
      fetchResults(initialQuery, userLocation?.lat, userLocation?.lng); 
    }
  }, [initialQuery]);

  // WebSocket live inventory updates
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
            setResults(prev => prev.map(item =>
              item.pharmacyName === updatedItem.pharmacyName && item.medicineName === updatedItem.medicineName
                ? { ...item, quantity: updatedItem.quantity, price: updatedItem.price }
                : item
            ));
          } catch (e) { console.error('WS parse error:', e); }
        });
      },
      onDisconnect: () => setLiveConnected(false),
      onStompError: (frame) => { console.error('STOMP error:', frame); setLiveConnected(false); },
    });
    client.activate();
    return () => { client.deactivate(); };
  }, []);

  const geocodeAddress = (queryStr) => {
    return new Promise((resolve, reject) => {
      if (window.google && window.google.maps && window.google.maps.Geocoder) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: queryStr }, (results, status) => {
          if (status === 'OK' && results[0]) {
            resolve({
              lat: results[0].geometry.location.lat(),
              lng: results[0].geometry.location.lng()
            });
          } else {
            geocodeOsmFallback(queryStr).then(resolve).catch(reject);
          }
        });
      } else {
        geocodeOsmFallback(queryStr).then(resolve).catch(reject);
      }
    });
  };

  const geocodeOsmFallback = async (queryStr) => {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryStr)}&limit=1`);
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      };
    }
    throw new Error("Location not found");
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (query.trim()) {
      let lat = userLocation?.lat;
      let lng = userLocation?.lng;

      if (customLocQuery.trim()) {
        setGeocoding(true);
        try {
          const coords = await geocodeAddress(customLocQuery);
          lat = coords.lat;
          lng = coords.lng;
          setUserLocation(coords);
        } catch (err) {
          alert('Could not geocode location query. Using current coordinates.');
        } finally {
          setGeocoding(false);
        }
      }
      
      setSearchParams({ query: query.trim() });
      fetchResults(query.trim(), lat, lng);
    }
  };

  const handleDetectLocation = () => {
    setDetectingLoc(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(loc);
          setDetectingLoc(false);
          if (query.trim()) fetchResults(query.trim(), loc.lat, loc.lng);
        },
        () => {
          alert('Location access denied. Please enable permissions or search manually. Reverting to default Bengaluru coordinates.');
          setUserLocation({ lat: 12.971598, lng: 77.641296 });
          setDetectingLoc(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setDetectingLoc(false);
    }
  };

  // Filter & Sort Logic
  const filteredResults = results.filter(item => {
    // Type Filter
    const isBranded = item.genericName && item.medicineName !== item.genericName;
    if (filters.type === 'branded' && !isBranded) return false;
    if (filters.type === 'generic' && isBranded) return false;

    // Category Filter
    if (filters.category !== 'all') {
      const catLower = filters.category.toLowerCase();
      const matchCat = (item.category && item.category.toLowerCase().includes(catLower)) ||
                       (item.genericName && item.genericName.toLowerCase().includes(catLower));
      if (!matchCat) return false;
    }

    // Distance Filter
    const calcDist = item.distanceKm || item.distance;
    if (calcDist !== undefined && calcDist !== null) {
      if (calcDist > filters.maxDistance) return false;
    }

    // Availability Filter
    if (filters.availability === 'inStock' && item.quantity <= 0) return false;
    if (filters.availability === 'lowStock' && (item.quantity <= 0 || item.quantity > 10)) return false;

    // Price Filter
    if (item.price > filters.maxPrice) return false;

    // Open Now Filter
    if (filters.openNow && item.openNow === false) return false;

    // Government Store Filter
    if (filters.govStore) {
      const name = item.pharmacyName.toLowerCase();
      if (!name.includes('jan aushadhi') && !name.includes('government') && !name.includes('cooperative')) {
        return false;
      }
    }

    return true;
  });

  const sortedResults = [...filteredResults].sort((a, b) => {
    if (sortBy === 'distance') {
      const distA = a.distanceKm !== undefined ? a.distanceKm : (a.distance || 0);
      const distB = b.distanceKm !== undefined ? b.distanceKm : (b.distance || 0);
      return distA - distB;
    }
    if (sortBy === 'stock') {
      return b.quantity - a.quantity;
    }
    if (sortBy === 'price') {
      return a.price - b.price;
    }
    if (sortBy === 'open') {
      if (a.openNow && !b.openNow) return -1;
      if (!a.openNow && b.openNow) return 1;
    }
    return 0; // Default relevance
  });

  return (
    <div className="animate-fade-in" style={{ color: 'var(--text-primary)' }}>
      {/* Search Hero */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)' }}>
          Public Medicine Catalog Search
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Real-Time local availability directory. Sign in to place inventory reservation holds.
        </p>
      </div>

      {/* Main Search Panel */}
      <div className="glass-card" style={{ padding: '2rem', borderRadius: 'var(--radius-xl)', marginBottom: '2.5rem', border: '1px solid var(--border)' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {/* Medicine Query Input */}
            <div style={{ position: 'relative' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Medicine Brand or Generic
              </label>
              <div style={{ position: 'relative' }}>
                <SearchIcon size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text"
                  placeholder="e.g. Paracetamol or Dolo..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 1rem 0.65rem 2.25rem', background: 'var(--bg-surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', outline: 'none' }}
                />
              </div>
            </div>

            {/* Custom Location Input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                Target Location / Coordinates
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text"
                  placeholder="e.g. Indiranagar, Bengaluru"
                  value={customLocQuery}
                  onChange={e => setCustomLocQuery(e.target.value)}
                  style={{ flex: 1, padding: '0.65rem 1rem', background: 'var(--bg-surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', outline: 'none' }}
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detectingLoc}
                  className="btn btn-outline"
                  style={{ padding: '0 1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <Compass size={14} className={detectingLoc ? 'animate-spin' : ''} />
                  <span>GPS</span>
                </button>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || geocoding}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', fontWeight: 800, fontSize: '0.95rem' }}
          >
            {loading || geocoding ? 'Scanning inventories…' : 'Locate stock options'}
          </button>
        </form>
      </div>

      {/* Grid Layout: Left Column Filters, Right Column Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem', alignItems: 'start' }}>
        
        {/* Filters Panel (Column Span 3) */}
        <div style={{ gridColumn: 'span 3' }} className="glass-card">
          <div style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Filter Stock</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setFilters({ type: 'all', category: 'all', maxDistance: 50, availability: 'all', maxPrice: 1000, openNow: false, govStore: false })}>Reset</span>
            </h3>

            {/* Type */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Medicine Type</label>
              <select 
                value={filters.type} 
                onChange={e => setFilters(prev => ({ ...prev, type: e.target.value }))}
                style={{ width: '100%', padding: '0.5rem', background: 'var(--bg-surface)', border: '1.5px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)', outline: 'none' }}
              >
                <option value="all">All Medicines</option>
                <option value="branded">Branded Variants</option>
                <option value="generic">Generic Molecules</option>
              </select>
            </div>

            {/* Distance */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                <span>Max Distance</span>
                <span>{filters.maxDistance} km</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="100" 
                step="5"
                value={filters.maxDistance}
                onChange={e => setFilters(prev => ({ ...prev, maxDistance: parseInt(e.target.value) }))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            {/* Price */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                <span>Max Price</span>
                <span>₹{filters.maxPrice}</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="2000" 
                step="50"
                value={filters.maxPrice}
                onChange={e => setFilters(prev => ({ ...prev, maxPrice: parseInt(e.target.value) }))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            {/* Availability */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Availability Status</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { value: 'all', label: 'All Stock Levels' },
                  { value: 'inStock', label: 'In Stock Only' },
                  { value: 'lowStock', label: 'Low Stock Only' }
                ].map(opt => (
                  <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                    <input 
                      type="radio" 
                      name="availRadio"
                      checked={filters.availability === opt.value}
                      onChange={() => setFilters(prev => ({ ...prev, availability: opt.value }))}
                      style={{ accentColor: 'var(--primary)' }}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="checkbox" 
                  checked={filters.openNow}
                  onChange={e => setFilters(prev => ({ ...prev, openNow: e.target.checked }))}
                  style={{ accentColor: 'var(--primary)' }}
                />
                Open Now Status
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="checkbox" 
                  checked={filters.govStore}
                  onChange={e => setFilters(prev => ({ ...prev, govStore: e.target.checked }))}
                  style={{ accentColor: 'var(--primary)' }}
                />
                Government Stores Only
              </label>
            </div>
          </div>
        </div>

        {/* Search Results (Column Span 9) */}
        <div style={{ gridColumn: 'span 9', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Controls Bar */}
          {results.length > 0 && !loading && (
            <div className="glass-card" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: '6px' }}>Sort by:</span>
                {[
                  { value: 'default', label: 'Relevance' },
                  { value: 'distance', label: 'Distance' },
                  { value: 'stock', label: 'Highest Stock' },
                  { value: 'price', label: 'Lowest Price' },
                  { value: 'open', label: 'Open Now' }
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      if (opt.value === 'distance' && !userLocation) {
                        handleDetectLocation();
                      } else {
                        setSortBy(opt.value);
                      }
                    }}
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      borderRadius: 'var(--radius-pill)',
                      border: '1px solid ' + (sortBy === opt.value ? 'var(--primary)' : 'var(--border)'),
                      background: sortBy === opt.value ? 'var(--primary-light)' : 'transparent',
                      color: sortBy === opt.value ? 'var(--primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--success)' }}>
                  <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--success)', borderRadius: '50%', display: 'inline-block' }} className="animate-pulse" />
                  {liveConnected ? 'Live Updates Active' : 'Connecting WebSocket...'}
                </div>

                <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                  {['list', 'map', 'split'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      style={{
                        padding: '4px 8px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        background: viewMode === mode ? 'var(--bg-surface)' : 'transparent',
                        boxShadow: viewMode === mode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        color: viewMode === mode ? 'var(--primary)' : 'var(--text-muted)',
                        textTransform: 'uppercase'
                      }}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ padding: '4rem 0', textAlign: 'center' }}>
              <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin-slow 1.1s linear infinite', margin: '0 auto' }} />
              <p style={{ marginTop: '1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Scanning proximity inventories...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1rem auto' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Error Loading Proximity Data</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '360px', margin: '0.25rem auto 1.5rem auto' }}>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchResults(query, userLocation?.lat, userLocation?.lng)}>
                Retry Connection
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && query && sortedResults.length === 0 && (
            <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <SearchIcon size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem auto' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>No Matching Stocks Found</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '400px', margin: '0.25rem auto 1.5rem auto' }}>
                No verified pharmacies inside {filters.maxDistance}km have active shelf counts for "{query}". Try checking generic drug variants.
              </p>
            </div>
          )}

          {/* Grid Views */}
          {!loading && !error && sortedResults.length > 0 && (
            <>
              {viewMode === 'list' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {sortedResults.map((result, idx) => (
                    <MedicineCard key={`${result.pharmacyName}-${result.medicineName}-${idx}`} result={result} userLocation={userLocation} isPublic={true} />
                  ))}
                </div>
              )}

              {viewMode === 'map' && (
                <div className="glass-card" style={{ height: '550px', width: '100%', padding: '12px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                  {isLowData && !forceLoadMap ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '1.5rem' }}>
                      <MapIcon style={{ color: 'var(--text-muted)', width: '36px', height: '36px', marginBottom: '1rem' }} />
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '800' }}>Low Data Mode Active</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '280px', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
                        Map auto-loading is disabled. Click below to load interactive map.
                      </p>
                      <button onClick={() => setForceLoadMap(true)} className="btn btn-outline btn-sm">
                        Load Map
                      </button>
                    </div>
                  ) : (
                    <MediMapContainer
                      userLocation={userLocation}
                      pharmacies={sortedResults}
                      onSelectPharmacy={(p) => {
                        alert('Please sign in to view pharmacy inventory details.');
                        navigate('/login');
                      }}
                    />
                  )}
                </div>
              )}

              {viewMode === 'split' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
                  <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '580px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {sortedResults.map((result, idx) => (
                      <MedicineCard key={`${result.pharmacyName}-${result.medicineName}-${idx}`} result={result} userLocation={userLocation} isPublic={true} />
                    ))}
                  </div>
                  <div style={{ gridColumn: 'span 5', height: '580px', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-card)', padding: '12px' }}>
                    {isLowData && !forceLoadMap ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
                        <MapIcon style={{ color: 'var(--text-muted)', width: '36px', height: '36px', marginBottom: '1rem' }} />
                        <h4 style={{ fontSize: '0.95rem', fontWeight: '800' }}>Low Data Mode Active</h4>
                        <button onClick={() => setForceLoadMap(true)} className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }}>
                          Load Map
                        </button>
                      </div>
                    ) : (
                      <MediMapContainer
                        userLocation={userLocation}
                        pharmacies={sortedResults}
                        onSelectPharmacy={(p) => {
                          alert('Please sign in to view pharmacy details.');
                          navigate('/login');
                        }}
                      />
                    )}
                  </div>
                </div>
              )}
            </>
          )}

        </div>

      </div>

    </div>
  );
};

export default MedicineSearch;
