import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search as SearchIcon, AlertTriangle, Activity, ChevronRight, Map as MapIcon, List as ListIcon, Compass, MapPin
} from 'lucide-react';
import { searchMedicine } from '../services/api';
import MedicineCard from '../components/MedicineCard';
import MediMapContainer from '../components/maps/MediMapContainer';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const QUICK = ['Dolo 650', 'Paracetamol', 'Metformin', 'Azithromycin', 'Cetirizine', 'Insulin'];

const Search = () => {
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
          const resolved = await geocodeAddress(customLocQuery.trim());
          if (resolved) {
            lat = resolved.lat;
            lng = resolved.lng;
            setUserLocation(resolved);
            setSortBy('distance');
          }
        } catch (err) {
          console.warn("Geocoding failed:", err);
          alert("Could not find location: " + customLocQuery + ". Searching without location boundary.");
        } finally {
          setGeocoding(false);
        }
      }

      setSearchParams({ query: query.trim() });
      fetchResults(query.trim(), lat, lng);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(loc);
        setDetectingLoc(false);
        setSortBy('distance'); // Automatically switch sorting to distance
        
        // Re-run search if query exists
        if (query.trim()) {
          fetchResults(query.trim(), loc.lat, loc.lng);
        }
      },
      (err) => {
        console.error(err);
        alert("Permission denied or location retrieval failed. Please enable location services or type manually in the location field.");
        setDetectingLoc(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Filters state
  const [filters, setFilters] = useState({
    type: 'all', // 'all', 'brand', 'generic'
    category: 'all', // 'all', 'diabetes', 'antibiotic', 'cardiac', 'pain'
    maxDistance: 30, // in km
    availability: 'all', // 'all', 'inStock', 'lowStock'
    maxPrice: 1000,
    openNow: false,
    govStore: false,
  });

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371; // Radius of earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getFilteredResults = () => {
    return results.filter(item => {
      // 1. Type
      if (filters.type === 'brand' && item.genericName === item.medicineName) return false;
      if (filters.type === 'generic' && item.genericName && item.genericName !== item.medicineName) {
        // generic formulation checks
      }

      // 2. Category
      if (filters.category !== 'all') {
        const catLower = filters.category.toLowerCase();
        const medLower = item.medicineName.toLowerCase();
        const genLower = (item.genericName || '').toLowerCase();
        if (!medLower.includes(catLower) && !genLower.includes(catLower)) {
          if (catLower === 'diabetes' && !medLower.includes('metformin')) return false;
          if (catLower === 'antibiotic' && !medLower.includes('amoxicillin') && !medLower.includes('azithromycin') && !medLower.includes('clavulanic')) return false;
          if (catLower === 'cardiac' && !medLower.includes('isosorbide') && !medLower.includes('sorbidrate') && !medLower.includes('atorvastatin')) return false;
          if (catLower === 'pain' && !medLower.includes('paracetamol') && !medLower.includes('dolo') && !medLower.includes('cetirizine')) return false;
        }
      }

      // 3. Distance
      const itemDist = item.distanceKm !== undefined ? item.distanceKm : (userLocation ? calculateDistance(userLocation.lat, userLocation.lng, item.latitude, item.longitude) : null);
      if (itemDist !== null && itemDist > filters.maxDistance) return false;

      // 4. Availability
      if (filters.availability === 'inStock' && item.quantity <= 0) return false;
      if (filters.availability === 'lowStock' && (item.quantity <= 0 || item.quantity > 10)) return false;

      // 5. Price
      if (item.price > filters.maxPrice) return false;

      // 6. Open Now
      if (filters.openNow && !item.isOpenNow && !item.openNow) return false;

      // 7. Gov Store
      if (filters.govStore) {
        const isGov = item.pharmacyName.toLowerCase().includes('janaushadhi') || 
                      item.pharmacyName.toLowerCase().includes('government') || 
                      item.pharmacyName.toLowerCase().includes('phc') || 
                      item.pharmacyName.toLowerCase().includes('sevalaya') ||
                      item.pharmacyName.toLowerCase().includes('tribal');
        if (!isGov) return false;
      }

      return true;
    });
  };

  // Client side sorting logic
  const getSortedResults = (items) => {
    const sorted = [...items];
    switch (sortBy) {
      case 'distance':
        return sorted.sort((a, b) => {
          if (a.distanceKm === null || a.distanceKm === undefined) return 1;
          if (b.distanceKm === null || b.distanceKm === undefined) return -1;
          return a.distanceKm - b.distanceKm;
        });
      case 'stock':
        return sorted.sort((a, b) => b.quantity - a.quantity);
      case 'price':
        return sorted.sort((a, b) => a.price - b.price);
      case 'open':
        return sorted.sort((a, b) => (b.isOpenNow ? 1 : 0) - (a.isOpenNow ? 1 : 0));
      default:
        return sorted;
    }
  };

  const filteredResults = getFilteredResults();
  const sortedResults = getSortedResults(filteredResults);

  return (
    <div className="animate-fade-in max-w-7xl mx-auto px-4 py-6" style={{ color: 'var(--text-primary)' }}>
      {/* ── Page Header ─────────────────────────── */}
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <div className="hero-badge" style={{ display: 'inline-flex', marginBottom: '0.875rem' }}>
          <Activity size={13} className="heartbeat" />
          Proximity Stock Availability Engine
        </div>
        <h2 style={{ fontSize: '2.25rem', fontWeight: 900, marginBottom: '0.4rem', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
          Search Live Catalog
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
          Query brand variants or generic chemical equivalents with real-time sync data.
        </p>
      </div>

      {/* ── Search Bar ──────────────────────────── */}
      <div className="search-container search-bar" style={{ marginBottom: '2rem' }}>
        <form onSubmit={handleSearchSubmit}>
          <div 
            className="search-input-wrapper glass-card flex items-center" 
            style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: '8px', 
              padding: '8px', 
              border: isFocused ? '1px solid var(--primary)' : '1px solid var(--border)', 
              borderRadius: 'var(--radius-lg)',
              boxShadow: isFocused ? '0 0 16px var(--primary-glow)' : 'none',
              transition: 'var(--transition)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: '240px' }}>
              <SearchIcon className="text-slate-400" size={20} style={{ margin: '0 8px 0 12px', alignSelf: 'center' }} />
              <input
                id="search-page-input"
                type="text"
                className="search-input"
                placeholder="Search brand (Dolo) or generic name (Paracetamol)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                autoComplete="off"
                style={{ flex: 1, border: 'none', background: 'transparent', color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem', padding: '8px 4px' }}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', width: '220px', borderLeft: '1px solid var(--border)', paddingLeft: '12px' }}>
              <MapPin size={16} className="text-slate-400" style={{ marginRight: '6px' }} />
              <input
                type="text"
                placeholder={userLocation?.lat && userLocation?.lng ? `${userLocation.lat.toFixed(3)}, ${userLocation.lng.toFixed(3)}` : "City, village, block..."}
                value={customLocQuery}
                onChange={(e) => setCustomLocQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="bg-transparent text-xs focus:outline-none w-full"
                style={{ border: 'none', color: 'var(--text-primary)', fontSize: '0.85rem' }}
              />
            </div>

            <button 
              type="button" 
              onClick={handleDetectLocation} 
              className={`px-3 py-2 flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 transition ${detectingLoc ? 'animate-pulse' : ''}`}
              title="Use GPS Coordinates"
              style={{ background: 'none', border: 'none', cursor: 'pointer', borderLeft: '1px solid var(--border)' }}
            >
              <Compass className={`w-4 h-4 ${detectingLoc ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline" style={{ fontWeight: 600 }}>GPS</span>
            </button>

            <button id="search-page-btn" type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <SearchIcon size={14} />
              {geocoding ? 'Locating...' : 'Search'}
            </button>
          </div>
        </form>

        {/* Quick pills */}
        <div className="quick-pills mt-3">
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, alignSelf: 'center', marginRight: '6px' }}>Try searching:</span>
          {QUICK.map(q => (
            <button
              key={q}
              className="quick-pill"
              onClick={() => { setQuery(q); setSearchParams({ query: q }); fetchResults(q, userLocation?.lat, userLocation?.lng); }}
            >
              💊 {q}
            </button>
          ))}
        </div>
      </div>

      {offlineResults && (
        <div className="bg-amber-500/15 border border-amber-500/20 text-amber-400 p-3 rounded-xl text-xs mb-5 flex items-center gap-2" style={{ background: 'var(--warning-light)', color: 'var(--warning)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
          <AlertTriangle size={16} />
          <span>Viewing cached offline results. Last synced at: {lastSyncTime}</span>
        </div>
      )}

      {/* ── Main Two-Column Content Grid ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Filters Sidebar (Column Span 3) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>Filters</span>
              <button 
                onClick={() => setFilters({
                  type: 'all',
                  category: 'all',
                  maxDistance: 30,
                  availability: 'all',
                  maxPrice: 1000,
                  openNow: false,
                  govStore: false
                })}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Reset All
              </button>
            </div>

            {/* Type selector */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Formulation Type</label>
              <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-surface)', padding: '3px', borderRadius: 'var(--radius-sm)' }}>
                {['all', 'brand', 'generic'].map(t => (
                  <button
                    key={t}
                    onClick={() => setFilters(prev => ({ ...prev, type: t }))}
                    style={{
                      flex: 1,
                      padding: '0.35rem 0.5rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      background: filters.type === t ? 'var(--primary)' : 'transparent',
                      color: filters.type === t ? 'white' : 'var(--text-secondary)',
                      textTransform: 'capitalize'
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Therapeutic Categories */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Therapeutic Category</label>
              <select
                value={filters.category}
                onChange={e => setFilters(prev => ({ ...prev, category: e.target.value }))}
                style={{ width: '100%', padding: '0.5rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-primary)', outline: 'none' }}
              >
                <option value="all">All Categories</option>
                <option value="diabetes">Diabetes Care</option>
                <option value="antibiotic">Antibiotics</option>
                <option value="cardiac">Cardiac Care</option>
                <option value="pain">Pain & Fever</option>
              </select>
            </div>

            {/* Max Distance Slider */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                <span>Max Distance</span>
                <span style={{ color: 'var(--primary)' }}>{filters.maxDistance} km</span>
              </div>
              <input 
                type="range" 
                min="2" 
                max="50" 
                value={filters.maxDistance}
                onChange={e => setFilters(prev => ({ ...prev, maxDistance: parseInt(e.target.value) }))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            {/* Max Price Slider */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                <span>Max Price</span>
                <span style={{ color: 'var(--primary)' }}>₹{filters.maxPrice}</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="1000" 
                step="10"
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
              <label style={{ display: 'flex', alignItems: 'center', justifySelf: 'start', gap: '8px', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="checkbox" 
                  checked={filters.openNow}
                  onChange={e => setFilters(prev => ({ ...prev, openNow: e.target.checked }))}
                  style={{ accentColor: 'var(--primary)' }}
                />
                Open Now Status
              </label>

              <label style={{ display: 'flex', alignItems: 'center', justifySelf: 'start', gap: '8px', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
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

        {/* Right Column: Search Results (Column Span 9) */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Controls Bar */}
          {results.length > 0 && !loading && (
            <div className="glass-card" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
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
                {/* Live Connected indicator */}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--success)' }}>
                  <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--success)', borderRadius: '50%', display: 'inline-block' }} className="animate-pulse" />
                  {liveConnected ? 'Live Updates Active' : 'Connecting WebSocket...'}
                </div>

                {/* View Mode controls */}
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
                        background: viewMode === mode ? 'var(--primary)' : 'transparent',
                        boxShadow: viewMode === mode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        color: viewMode === mode ? '#ffffff' : 'var(--text-muted)',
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

          {/* Loading spinner */}
          {loading && (
            <div style={{ padding: '4rem 0', textAlign: 'center' }}>
              <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid var(--primary-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin-slow 1.1s linear infinite', margin: '0 auto' }} />
              <p style={{ marginTop: '1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Scanning proximity inventories...</p>
            </div>
          )}

          {/* Error View */}
          {error && (
            <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
              <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1rem auto' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Error Loading Proximity Data</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '360px', margin: '0.25rem auto 1.5rem auto' }}>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchResults(query, userLocation?.lat, userLocation?.lng)}>
                Retry Connection
              </button>
            </div>
          )}

          {/* Empty Search View */}
          {!loading && !error && query && sortedResults.length === 0 && (
            <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
              <SearchIcon size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem auto' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>No Matching Stocks Found</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '400px', margin: '0.25rem auto 1.5rem auto' }}>
                No verified pharmacies inside {filters.maxDistance}km have active shelf counts for "{query}". Try checking generic drug variants.
              </p>
              <button className="btn btn-outline" onClick={() => { setFilters({ type: 'all', category: 'all', maxDistance: 50, availability: 'all', maxPrice: 1000, openNow: false, govStore: false }); }}>
                Expand Distance Range
              </button>
            </div>
          )}

          {/* Results Grid Views */}
          {!loading && !error && sortedResults.length > 0 && (
            <>
              {viewMode === 'list' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                  {sortedResults.map((result, idx) => (
                    <MedicineCard key={`${result.pharmacyName}-${result.medicineName}-${idx}`} result={result} userLocation={userLocation} />
                  ))}
                </div>
              )}

              {viewMode === 'map' && (
                <div className="glass-card" style={{ height: '550px', width: '100%', padding: '12px', borderRadius: 'var(--radius-lg)' }}>
                  {isLowData && !forceLoadMap ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '1.5rem' }}>
                      <MapIcon className="w-12 h-12 text-slate-500 mb-3" style={{ color: 'var(--text-muted)', width: '36px', height: '36px' }} />
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '800' }}>Low Data Mode Active</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '280px', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
                        Map auto-loading is disabled to conserve data. Click below to load the interactive map.
                      </p>
                      <button 
                        onClick={() => setForceLoadMap(true)} 
                        className="btn btn-outline btn-sm"
                      >
                        Load Interactive Map
                      </button>
                    </div>
                  ) : (
                    <MediMapContainer
                      userLocation={userLocation}
                      pharmacies={sortedResults}
                      onSelectPharmacy={(p) => navigate(`/pharmacy/${p.pharmacyId || p.id}`)}
                    />
                  )}
                </div>
              )}

              {viewMode === 'split' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start search-page">
                  <div className="md:col-span-7 space-y-4 max-h-[580px] overflow-y-auto pr-2 custom-scrollbar results">
                    {sortedResults.map((result, idx) => (
                      <MedicineCard key={`${result.pharmacyName}-${result.medicineName}-${idx}`} result={result} userLocation={userLocation} />
                    ))}
                  </div>
                  <div className="md:col-span-5 h-[580px] glass-card map" style={{ padding: '12px', borderRadius: 'var(--radius-lg)', position: 'sticky', top: '24px' }}>
                    {isLowData && !forceLoadMap ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '1.5rem' }}>
                        <MapIcon className="w-12 h-12 text-slate-500 mb-3" style={{ color: 'var(--text-muted)', width: '36px', height: '36px' }} />
                        <h4 style={{ fontSize: '0.95rem', fontWeight: '800' }}>Low Data Mode Active</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '280px', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
                          Map auto-loading is disabled to conserve data. Click below to load the interactive map.
                        </p>
                        <button 
                          onClick={() => setForceLoadMap(true)} 
                          className="btn btn-outline btn-sm"
                        >
                          Load Interactive Map
                        </button>
                      </div>
                    ) : (
                      <MediMapContainer
                        userLocation={userLocation}
                        pharmacies={sortedResults}
                        onSelectPharmacy={(p) => navigate(`/pharmacy/${p.pharmacyId || p.id}`)}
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

export default Search;
