import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getHistory, 
  getFavorites, 
  getReservations, 
  removeFavorite, 
  updateReservationStatus,
  getNearbyPharmacies
} from '../services/api';
import {
  Heart, 
  Clock, 
  Search as SearchIcon,
  X, 
  Activity, 
  MapPin, 
  ShieldCheck, 
  Phone, 
  AlertCircle,
  Zap,
  Compass,
  ArrowRight,
  Bell,
  Pill,
  Star,
  TrendingUp,
  Map,
  Grid,
  CheckCircle,
  AlertTriangle,
  Loader,
  Mic,
  Navigation,
  FileText,
  Bookmark,
  Calendar,
  Layers,
  Info,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MediMapContainer from '../components/maps/MediMapContainer';
import styled, { keyframes } from 'styled-components';

// ── HEALTH DATA CONSTANTS ────────────────────────────────────────────────────
const HEALTH_TIPS = [
  "Verify generic alternatives! Chemically identical alternatives can save up to 70% on monthly drug expenses.",
  "Always confirm open hours before leaving, especially for non-24/7 stores in rural block districts.",
  "Present your emergency SOS code directly to the pharmacy desk to claim priority queue verification.",
  "Check shelf stock count in real-time. Continuous syncing prevents dry trips during severe drop hours."
];

const MEDICINE_CATEGORIES = [
  { name: 'Pain Relief', icon: '💊', query: 'Ibuprofen', color: '#EF4444', bg: '#FEF2F2', border: '#FEE2E2' },
  { name: 'Fever', icon: '🌡️', query: 'Paracetamol', color: '#F59E0B', bg: '#FEF3C7', border: '#FEF3C7' },
  { name: 'Heart', icon: '❤️', query: 'Isosorbide', color: '#EC4899', bg: '#FDF2F8', border: '#FCE7F3' },
  { name: 'Diabetes', icon: '💉', query: 'Metformin', color: '#10B981', bg: '#ECFDF5', border: '#D1FAE5' },
  { name: 'Respiratory', icon: '🫁', query: 'Inhaler', color: '#06B6D4', bg: '#ECFEFF', border: '#CFFAFE' },
  { name: 'Children', icon: '👶', query: 'Pediatric', color: '#6366F1', bg: '#EEF2FF', border: '#E0E7FF' },
  { name: 'Emergency', icon: '🚨', query: 'SOS', color: '#EF4444', bg: '#FEF2F2', border: '#FEE2E2' },
  { name: 'Women', icon: '🚺', query: 'Iron', color: '#8B5CF6', bg: '#F5F3FF', border: '#EDE9FE' }
];

const EMERGENCY_DRUGS = [
  { name: 'Insulin (Diabetes Hold)', brand: 'Humalog 100 IU', icon: '💉', desc: 'Maintain refrigeration' },
  { name: 'Asthma Inhaler', brand: 'Asthalin Inhaler', icon: '🫁', desc: 'Fast reliever' },
  { name: 'ORS (Dehydration)', brand: 'Electral Powder', icon: '🥤', desc: 'Oral Rehydration Salts' },
  { name: 'Adrenaline (Anaphylaxis)', brand: 'EpiPen Auto-Injector', icon: '⚡', desc: 'Emergency allergy pen' },
  { name: 'Nitroglycerin (Angina)', brand: 'Angispan Sublingual', icon: '❤️', desc: 'Place under tongue' }
];

const MOCK_RECOMMENDED = [
  { name: 'Atorvastatin 10mg', type: 'Cholesterol Control', reason: 'Based on search for cardiac care' },
  { name: 'Pantocid 40mg', type: 'Acidity relief', reason: 'Commonly ordered alternative' }
];

// ── STYLED COMPONENTS FOR APPOLO/PRACTO PATIENT UI ────────────────────────────
const slideUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  width: 100%;
  animation: ${slideUp} 0.4s ease-out;
  padding-bottom: 3rem;
`;

const WelcomeHero = styled.div`
  background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
  border-radius: 24px;
  padding: 2.25rem;
  color: white;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 10px 30px -10px rgba(16, 185, 129, 0.3);
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    right: -50px;
    bottom: -50px;
    width: 200px;
    height: 200px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    pointer-events: none;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
`;

const WelcomeText = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: -0.03em;
`;

const LocationBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  padding: 0.5rem 1rem;
  border-radius: 40px;
  font-size: 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const GeoButton = styled.button`
  background: var(--bg-card);
  border: none;
  color: #0F766E;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: scale(1.1);
    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  }
`;

const HeroSearchBox = styled.div`
  width: 100%;
  position: relative;
  margin-top: 0.5rem;
`;

const SearchForm = styled.form`
  display: flex;
  background: var(--bg-card);
  border-radius: 16px;
  padding: 4px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.06);
  border: 1px solid #E2E8F0;
`;

const SearchInput = styled.input`
  flex: 1;
  border: none !important;
  background: transparent !important;
  padding: 0.8rem 1rem 0.8rem 3rem !important;
  font-size: 1rem !important;
  color: #1E293B !important;
  outline: none;
  font-family: inherit;

  &::placeholder {
    color: #94A3B8;
  }
`;

const SearchIconLeft = styled.div`
  position: absolute;
  left: 1.25rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94A3B8;
  pointer-events: none;
`;

const SearchButton = styled.button`
  background: #10B981;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0 1.5rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #059669;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.35rem;
  font-weight: 800;
  color: #1E293B;
  margin: 0 0 1rem 0;
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FlexScroll = styled.div`
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding-bottom: 0.5rem;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

const CategoryCard = styled.div`
  background: ${props => props.$bg};
  border: 1px solid ${props => props.$border};
  border-radius: 16px;
  padding: 0.85rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgba(0,0,0,0.05);
  }
`;

const SplitGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const GlassCard = styled.div`
  background: var(--bg-card);
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
`;

const PharmacyListItem = styled.div`
  padding: 1rem;
  border-radius: 14px;
  background: ${props => props.$active ? '#F0F7FF' : 'transparent'};
  border: 1.5px solid ${props => props.$active ? '#0B6FD8' : 'transparent'};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: ${props => props.$active ? '#F0F7FF' : '#F8FAFC'};
  }
`;

const DetailsBox = styled.div`
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 16px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
`;

const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
`;

const ActionCard = styled.div`
  background: var(--bg-card);
  border: 1px solid #E2E8F0;
  border-radius: 16px;
  padding: 1.25rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s ease;

  &:hover {
    border-color: #0B6FD8;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.04);
  }
`;

const TipCard = styled.div`
  background: linear-gradient(135deg, #ECFDF5 0%, #EFF6FF 100%);
  border: 1px solid #D1FAE5;
  border-radius: 18px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const TimelineNode = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  z-index: 2;
`;

const NodeCircle = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${props => props.$active ? '#10B981' : 'var(--bg-surface)'};
  border: 2px solid ${props => props.$active ? '#10B981' : 'var(--border)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$active ? 'white' : 'var(--text-muted)'};
  font-size: 11px;
  font-weight: 700;
  transition: all 0.3s ease;
`;

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [nearbyPharmacies, setNearbyPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Location and geolocation states
  const [locationName, setLocationName] = useState('Indiranagar, Bengaluru');
  const [coords, setCoords] = useState({ lat: 12.971598, lng: 77.641296 });
  const [geolocating, setGeolocating] = useState(false);

  // Suggestions state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Voice search mock state
  const [voiceActive, setVoiceActive] = useState(false);

  // Map focus pharmacy details overlay
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);

  const [tipIndex, setTipIndex] = useState(0);

  const loadData = async (lat = coords.lat, lng = coords.lng) => {
    setLoading(true);
    try {
      const [hist, favs, resv] = await Promise.all([
        getHistory().catch(() => []),
        getFavorites().catch(() => []),
        getReservations().catch(() => []),
      ]);
      setHistory(hist);
      setFavorites(favs);
      setReservations(resv);

      const pharms = await getNearbyPharmacies(lat, lng, 15).catch(() => []);
      
      const styledPharms = pharms.map((p, i) => {
        let quantity = 45;
        let rating = 4.6;
        let type = 'Standard';
        if (i === 1) { quantity = 5; rating = 4.2; type = 'Government Pharmacy'; }
        else if (i === 2) { quantity = 0; rating = 3.9; type = 'Hospital Pharmacy'; }
        
        return {
          ...p,
          quantity,
          rating,
          type,
          price: 18.5 + (i * 2),
          is24Hour: i % 2 === 0
        };
      });

      setNearbyPharmacies(styledPharms);
    } catch (err) {
      console.error('Customer dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => setTipIndex(p => (p + 1) % HEALTH_TIPS.length), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(newCoords);
        setLocationName('My Current Location');
        setGeolocating(false);
        loadData(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.error(err);
        setGeolocating(false);
        alert('Could not acquire GPS position. Reverting to preset area coordinates. Please enable location permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleCancelHold = async (id) => {
    if (!window.confirm('Cancel this medicine reservation hold?')) return;
    try {
      await updateReservationStatus(id, 'CANCELLED');
      loadData();
    } catch (err) {
      alert('Failed to cancel hold: ' + err.message);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/customer/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const triggerVoiceMock = () => {
    setVoiceActive(true);
    setSearchQuery('Listening...');
    setTimeout(() => {
      setSearchQuery('Metformin 500mg');
      setVoiceActive(false);
      setShowSuggestions(true);
      setSuggestions(['Metformin 500mg', 'Metformin SR 1g', 'Metformin + Glimepiride']);
    }, 2000);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 1) {
      setShowSuggestions(true);
      setSuggestions([
        val,
        `${val} 500mg`,
        `${val} Tablet`,
        `Generic Alternative for ${val}`
      ]);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (sug) => {
    setSearchQuery(sug);
    setShowSuggestions(false);
    navigate(`/customer/search?query=${encodeURIComponent(sug)}`);
  };

  const quickSearch = (q) => navigate(`/customer/search?query=${encodeURIComponent(q)}`);

  useEffect(() => {
    if (selectedPharmacy) {
      const cardEl = document.getElementById(`pharmacy-card-${selectedPharmacy.id || selectedPharmacy.pharmacyId}`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedPharmacy]);

  return (
    <Container>
      {/* Hero Welcome & Geolocation Search Header */}
      <WelcomeHero>
        <HeaderRow>
          <div>
            <WelcomeText>Good Morning, {user?.username || 'Patient'} 👋</WelcomeText>
            <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.95rem' }}>
              Your partner in hyperlocal medicine locator & instant emergency stock holds.
            </p>
          </div>
          <LocationBadge>
            <MapPin size={14} />
            <strong>{locationName}</strong>
            <GeoButton onClick={handleGeolocation} disabled={geolocating} title="Use Current GPS Coordinates">
              {geolocating ? <Loader className="animate-spin" size={13} /> : <Navigation size={13} />}
            </GeoButton>
          </LocationBadge>
        </HeaderRow>

        <HeroSearchBox>
          <SearchForm onSubmit={handleSearchSubmit}>
            <div style={{ flex: 1, position: 'relative' }}>
              <SearchIconLeft>
                <SearchIcon size={18} />
              </SearchIconLeft>
              <SearchInput
                type="text"
                placeholder="Search medicine brand name, generic salt, or therapeutic formula..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setShowSuggestions(true)}
              />
              <button 
                type="button" 
                onClick={triggerVoiceMock} 
                style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: voiceActive ? '#EF4444' : '#64748B', cursor: 'pointer', display: 'flex' }}
              >
                <Mic size={18} className={voiceActive ? 'animate-pulse' : ''} />
              </button>
            </div>
            <SearchButton type="submit">Locate Medicine</SearchButton>

            {showSuggestions && suggestions.length > 0 && (
              <div style={{
                position: 'absolute', left: 0, right: 0, top: '60px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', boxShadow: '0 10px 25px rgba(0,0,0,0.08)', zIndex: 100, overflow: 'hidden'
              }}>
                {suggestions.map((sug, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => selectSuggestion(sug)}
                    style={{ padding: '0.75rem 1.25rem', fontSize: '0.9rem', cursor: 'pointer', borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' }}
                    className="hover-bg-slate"
                  >
                    🔍 {sug}
                  </div>
                ))}
              </div>
            )}
          </SearchForm>
        </HeroSearchBox>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.8rem', alignItems: 'center', opacity: 0.95 }}>
          <span style={{ fontWeight: 700 }}>POPULAR:</span>
          {['Dolo 650', 'Metformin', 'Amoxicillin'].map((p, idx) => (
            <button 
              key={idx} 
              onClick={() => quickSearch(p)} 
              style={{ border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.78rem', cursor: 'pointer', color: 'white', fontWeight: 600 }}
            >
              {p}
            </button>
          ))}
        </div>
      </WelcomeHero>

      {/* Quick Action Navigation Buttons */}
      <div>
        <SectionTitle><Activity size={18} style={{ color: '#0B6FD8' }} /> Patient Services</SectionTitle>
        <ActionGrid>
          {[
            { title: 'Find Medicine', desc: 'Search substitutions and network stock levels.', icon: '💊', path: '/customer/search' },
            { title: 'Nearby Pharmacies', desc: 'Find open outlets near your location.', icon: '📍', path: '/customer/nearby-pharmacies' },
            { title: 'Emergency Search', desc: 'Locate critical life-saving emergency drugs.', icon: '🚨', path: '/emergency' },
            { title: 'Active Reservations', desc: 'Check current confirmation code timelines.', icon: '📅', hash: 'holds-timeline' }
          ].map((act, idx) => (
            <ActionCard
              key={idx}
              onClick={() => act.path ? navigate(act.path) : document.getElementById(act.hash)?.scrollIntoView({ behavior: 'smooth' })}
            >
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem' }}>{act.icon}</span>
                <div>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)', display: 'block' }}>{act.title}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{act.desc}</span>
                </div>
              </div>
              <ChevronRight size={18} style={{ color: '#0B6FD8' }} />
            </ActionCard>
          ))}
        </ActionGrid>
      </div>

      {/* Horizontal Medicine Category Selector */}
      <div>
        <SectionTitle><Pill size={18} style={{ color: '#0B6FD8' }} /> Medicine Categories</SectionTitle>
        <FlexScroll>
          {MEDICINE_CATEGORIES.map((cat, idx) => (
            <CategoryCard
              key={idx}
              $bg={cat.bg}
              $border={cat.border}
              onClick={() => quickSearch(cat.query)}
            >
              <span style={{ fontSize: '1.25rem' }}>{cat.icon}</span>
              <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{cat.name}</strong>
            </CategoryCard>
          ))}
        </FlexScroll>
      </div>

      {/* Google Maps Availability Radar */}
      <div>
        <SectionTitle><MapPin size={18} style={{ color: '#0B6FD8' }} /> Real-time Pharmacy GPS Radar</SectionTitle>
        <div style={{ height: '380px', width: '100%', borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
          <MediMapContainer 
            userLocation={coords}
            pharmacies={nearbyPharmacies}
            selectedPharmacyId={selectedPharmacy?.id || selectedPharmacy?.pharmacyId}
            onSelectPharmacy={(p) => setSelectedPharmacy(p)}
          />
        </div>
      </div>

      {/* Split List & Details Pane */}
      <SplitGrid>
        {/* Outlets Directory List */}
        <GlassCard style={{ padding: '0', maxHeight: '420px', overflowY: 'auto' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', sticky: 'top', background: 'var(--bg-card)', borderRadius: '20px 20px 0 0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Compass size={18} style={{ color: '#0B6FD8' }} /> Nearby Outlets Directory ({nearbyPharmacies.length})
            </h3>
          </div>
          
          <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {nearbyPharmacies.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>No outlets found.</div>
            ) : (
              nearbyPharmacies.map((p, idx) => {
                const isSelected = selectedPharmacy?.id === p.id;
                let statusColor = '#10B981';
                if (p.quantity === 0) statusColor = '#EF4444';
                else if (p.quantity <= 10) statusColor = '#F59E0B';

                return (
                  <PharmacyListItem 
                    key={idx}
                    id={`pharmacy-card-${p.id || p.pharmacyId}`}
                    $active={isSelected}
                    onClick={() => setSelectedPharmacy(p)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{p.pharmacyName || p.name}</strong>
                      <span style={{ fontSize: '0.82rem', color: statusColor, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusColor, display: 'inline-block' }} />
                        {p.quantity === 0 ? 'Out of Stock' : `${p.quantity} Units`}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      <span>⭐ {p.rating}</span>
                      <span>·</span>
                      <span>{p.distanceKm?.toFixed(1)} km</span>
                      <span>·</span>
                      <span>{p.type}</span>
                    </div>
                  </PharmacyListItem>
                );
              })
            )}
          </div>
        </GlassCard>

        {/* Selected Outlet Context Panel */}
        <GlassCard>
          {selectedPharmacy ? (
            <DetailsBox>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0B6FD8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Selected Pharmacy</span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                  {selectedPharmacy.pharmacyName || selectedPharmacy.name}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>{selectedPharmacy.address}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Est. Medicine Price</span>
                  <strong style={{ fontSize: '0.95rem', display: 'block', color: '#0B6FD8', marginTop: '0.1rem' }}>₹{(selectedPharmacy.price || 18.5).toFixed(2)}</strong>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Store Distance</span>
                  <strong style={{ fontSize: '0.95rem', display: 'block', color: 'var(--text-primary)', marginTop: '0.1rem' }}>{selectedPharmacy.distanceKm?.toFixed(1)} km</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                <button 
                  onClick={() => navigate(`/customer/pharmacy/${selectedPharmacy.id || selectedPharmacy.pharmacyId}`)} 
                  className="btn btn-primary" 
                  style={{ flex: 1, fontSize: '0.82rem', padding: '0.65rem 0.5rem', background: '#0B6FD8', borderRadius: '10px', color: 'white', fontWeight: 700 }}
                >
                  Reserve Stock
                </button>
                <a 
                  href={`tel:${selectedPharmacy.phone || '102'}`} 
                  className="btn btn-secondary" 
                  style={{ padding: '0.65rem 0.85rem', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', fontSize: '0.82rem', color: 'var(--text-secondary)', background: '#F1F5F9', border: '1px solid var(--border)', borderRadius: '10px', fontWeight: 600 }}
                >
                  <Phone size={14} />
                </a>
                <button 
                  onClick={() => setSelectedPharmacy(null)} 
                  className="btn btn-secondary" 
                  style={{ padding: '0.65rem 0.85rem', color: 'var(--text-secondary)', background: '#F1F5F9', border: '1px solid var(--border)', borderRadius: '10px' }}
                >
                  <X size={14} />
                </button>
              </div>
            </DetailsBox>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border: '2px dashed #E2E8F0', borderRadius: '16px', height: '100%', minHeight: '240px', textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
              <Map size={36} style={{ color: '#CBD5E1', marginBottom: '0.75rem' }} />
              <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>Choose an Outlet Pin</strong>
              <p style={{ fontSize: '0.8rem', margin: '0.25rem 0 0 0', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Click any marker pin on the map radar or list above to inspect hours, phone context, and route calculations.
              </p>
            </div>
          )}
        </GlassCard>
      </SplitGrid>

      {/* Emergency Quick Dispatch Section */}
      <GlassCard style={{ background: '#FEF2F2', border: '1px solid #FEE2E2' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#EF4444', margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <AlertCircle size={18} /> Emergency Lifesaving Fallbacks
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#7F1D1D', margin: '0 0 1.25rem 0', lineHeight: 1.4 }}>
          Instantly query the global distributor buffer network for critical, high-urgency rescue drugs.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {EMERGENCY_DRUGS.map((drug, idx) => (
            <div 
              key={idx} 
              onClick={() => quickSearch(drug.brand)}
              style={{
                background: 'var(--danger-light)',
                border: '1px solid rgba(220,38,38,0.25)',
                borderRadius: '14px',
                padding: '0.85rem 1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'border-color 0.2s'
              }}
              className="action-card-hover"
            >
              <span style={{ fontSize: '1.75rem' }}>{drug.icon}</span>
              <div>
                <strong style={{ fontSize: '0.88rem', display: 'block', color: 'var(--text-primary)' }}>{drug.name}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{drug.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Favorites & Search History */}
      <SplitGrid>
        {/* Recommended Medicines */}
        <GlassCard style={{ padding: '0' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0, color: 'var(--text-primary)' }}>
              <Star size={16} style={{ color: '#F59E0B' }} /> Suggested Generic Subs
            </h3>
          </div>

          <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {MOCK_RECOMMENDED.map((rec, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                <div>
                  <strong style={{ fontSize: '0.9rem', color: '#0B6FD8', cursor: 'pointer' }} onClick={() => quickSearch(rec.name)}>{rec.name}</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.1rem' }}>{rec.type}</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{rec.reason}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Recent Searches */}
        <GlassCard>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
            <Clock size={16} style={{ color: '#0B6FD8' }} /> Recent Query Logs
          </h3>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {history.length === 0 ? (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No queries log recorded yet.</span>
            ) : (
              Array.from(new Set(history.map(h => h.query))).slice(0, 8).map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => quickSearch(q)}
                  style={{
                    fontSize: '0.8rem',
                    padding: '6px 14px',
                    background: '#F1F5F9',
                    border: '1px solid var(--border)',
                    borderRadius: '40px',
                    cursor: 'pointer',
                    color: '#475569',
                    fontFamily: 'inherit',
                    transition: 'all 0.15s'
                  }}
                  className="hover-bg-slate"
                >
                  🔍 {q}
                </button>
              ))
            )}
          </div>
        </GlassCard>
      </SplitGrid>

      {/* Reservation Timelines */}
      <GlassCard id="holds-timeline">
        <SectionTitle><Calendar size={18} style={{ color: '#0B6FD8' }} /> Active Reservations Progress</SectionTitle>

        {reservations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            No active drug reservation holds registered under your account.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {reservations.map((res) => {
              const statusSteps = ['Reserved', 'Confirmed', 'Ready', 'Collected'];
              let activeStepIdx = 0;
              
              if (res.status === 'APPROVED' || res.status === 'CONFIRMED') {
                activeStepIdx = 2;
              } else if (res.status === 'COLLECTED') {
                activeStepIdx = 3;
              }

              return (
                <div key={res.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{res.inventory?.medicineVariant?.brandName}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.1rem' }}>Hold reference: #{String(res.id).slice(0, 8).toUpperCase()} · {res.inventory?.pharmacy?.name}</span>
                    </div>
                    {res.status === 'PENDING' && (
                      <button onClick={() => handleCancelHold(res.id)} style={{ border: 'none', background: 'none', color: '#EF4444', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                        Cancel Hold
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', padding: '0 8px' }}>
                    <div style={{ position: 'absolute', top: '10px', left: '16px', right: '16px', height: '4px', background: '#E2E8F0', zIndex: 1 }} />
                    <div style={{ position: 'absolute', top: '10px', left: '16px', width: `${(activeStepIdx / (statusSteps.length - 1)) * 100}%`, height: '4px', background: '#10B981', zIndex: 2, transition: 'width 0.3s ease' }} />
                    
                    {statusSteps.map((step, idx) => {
                      const isCompleted = idx <= activeStepIdx;
                      return (
                        <TimelineNode key={idx}>
                          <NodeCircle $active={isCompleted}>
                            {isCompleted ? '✓' : idx + 1}
                          </NodeCircle>
                          <span style={{ fontSize: '0.78rem', fontWeight: isCompleted ? 700 : 500, color: isCompleted ? '#1E293B' : '#94A3B8', marginTop: '0.35rem' }}>
                            {step}
                          </span>
                        </TimelineNode>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Rotating Health Tip Rotator */}
      <TipCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Zap size={15} style={{ color: '#0B6FD8' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0B6FD8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wellness Alert</span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
          "{HEALTH_TIPS[tipIndex]}"
        </p>
      </TipCard>
    </Container>
  );
};

export default CustomerDashboard;
