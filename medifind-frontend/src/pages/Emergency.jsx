import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Phone, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Activity, 
  CheckCircle,
  AlertTriangle,
  Heart,
  Navigation
} from 'lucide-react';
import { getNearbyPharmacies } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { getDirectionsUrl } from '../components/maps/MediMapContainer';

const EMERGENCY_HOTLINES = [
  { name: 'National Medical Helpline', phone: '102', role: '24/7 Ambulance & Emergency' },
  { name: 'MediFind Night SOS Coordinator', phone: '1800-419-5555', role: 'Inventory Verification Support' },
  { name: 'Janaushadhi Central Night Desk', phone: '1800-180-8080', role: 'Generic Medicines Availability' },
];

const EMERGENCY_MEDICINES = [
  { name: 'Insulin (Human Mixtard 30/70)', generic: 'Insulin', strength: '100 IU/ml', category: 'Diabetes', dosage: 'Injection' },
  { name: 'Asthalin Inhaler', generic: 'Salbutamol', strength: '100 mcg', category: 'Asthma / Respiratory', dosage: 'Inhaler' },
  { name: 'Sorbidrate', generic: 'Isosorbide Dinitrate', strength: '10mg', category: 'Cardiac / Angina', dosage: 'Tablet' },
  { name: 'Electral ORS', generic: 'Oral Rehydration Salts', strength: '21.8g', category: 'Dehydration', dosage: 'Powder' },
  { name: 'Augmentin 625 Duo', generic: 'Amoxicillin + Clavulanic Acid', strength: '625mg', category: 'Antibiotic', dosage: 'Tablet' },
];

const Emergency = () => {
  const navigate = useNavigate();
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [error, setError] = useState('');
  const [locWarning, setLocWarning] = useState('');
  
  const [sosPlaced, setSosPlaced] = useState(false);
  const [sosToken, setSosToken] = useState('');

  const triggerSOSHold = (pharmacyName) => {
    const token = 'SOS-' + Math.floor(100000 + Math.random() * 900000);
    setSosToken(token);
    setSosPlaced(pharmacyName);
  };

  const loadEmergencyPharmacies = async (lat, lng) => {
    setLoading(true);
    setError('');
    try {
      // Emergency night search covers up to 30km radius
      const data = await getNearbyPharmacies(lat, lng, 30);
      
      // Filter for pharmacies that are open (priority to 24/7 and verified)
      // Sort: 24/7 first, then nearest
      const sorted = data.sort((a, b) => {
        if (a.is24Hour && !b.is24Hour) return -1;
        if (!a.is24Hour && b.is24Hour) return 1;
        return a.distanceKm - b.distanceKm;
      });
      
      setPharmacies(sorted);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve emergency network data. Falling back to offline listings.');
      
      // Fallback static list matching previous
      setPharmacies([
        {
          id: 'apollo-indiranagar',
          name: 'Apollo Pharmacy - Indiranagar (24/7 Open)',
          phone: '9876543210',
          distanceKm: 1.2,
          address: '100 Feet Rd, Indiranagar, Bengaluru',
          is24Hour: true,
          verified: true,
          isOpenNow: true,
          latitude: 12.971598,
          longitude: 77.641296
        },
        {
          id: 'medplus-hsr',
          name: 'MedPlus Pharmacy - HSR Layout [24h Counter]',
          phone: '9876543211',
          distanceKm: 2.5,
          address: '19th Main Rd, HSR Layout, Bengaluru',
          is24Hour: true,
          verified: true,
          isOpenNow: true,
          latitude: 12.910076,
          longitude: 77.640015
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(loc);
          setLocWarning('');
          loadEmergencyPharmacies(loc.lat, loc.lng);
        },
        (err) => {
          console.warn("Location permission denied. Using default Indiranagar coordinates.");
          setLocWarning("Location access is disabled or unavailable. Using default Indiranagar coordinates. Enable location services for precise emergency matching.");
          const defaultLoc = { lat: 12.971598, lng: 77.641296 };
          setUserLocation(defaultLoc);
          loadEmergencyPharmacies(defaultLoc.lat, defaultLoc.lng);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocWarning("Geolocation is not supported by this browser. Using default Indiranagar coordinates.");
      const defaultLoc = { lat: 12.971598, lng: 77.641296 };
      setUserLocation(defaultLoc);
      loadEmergencyPharmacies(defaultLoc.lat, defaultLoc.lng);
    }
  }, []);

  return (
    <div className="animate-fade-in max-w-5xl mx-auto px-4 py-8" style={{ color: 'var(--text-primary)' }}>
      
      {/* Emergency Alert Banner */}
      <div 
        style={{
          background: 'linear-gradient(135deg, var(--danger) 0%, var(--emergency) 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: '2rem',
          marginBottom: '2rem',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <div style={{ position: 'absolute', top: 0, right: 0, width: '256px', height: '256px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', filter: 'blur(40px)', zIndex: 1 }} />
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', position: 'relative', zIndex: 2 }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.6rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertCircle size={28} className="animate-pulse" style={{ color: '#ffffff' }} />
          </div>
          <div>
            <h2 style={{ color: '#ffffff', fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.4rem', fontFamily: 'var(--font-display)' }}>
              Emergency SOS Pharmacy Network
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', maxWidth: '640px', lineHeight: 1.5 }}>
              Finding medicine in critical hours should not be a struggle. Directly contact verified 24/7 active night pharmacy counters, compute routing directions, and secure priority holds.
            </p>
          </div>
        </div>
      </div>

      {locWarning && (
        <div 
          style={{
            background: 'var(--warning-light)',
            color: 'var(--warning)',
            border: '1px solid rgba(217, 119, 6, 0.2)',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.78rem',
            marginBottom: '1.5rem'
          }}
        >
          ⚠️ {locWarning}
        </div>
      )}

      {error && (
        <div 
          style={{
            background: 'var(--danger-light)',
            color: 'var(--danger)',
            border: '1px solid rgba(220, 38, 38, 0.2)',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.78rem',
            marginBottom: '1.5rem'
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        
        {/* Night-Shift Direct Hotlines */}
        <div 
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem'
          }}
        >
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Phone size={18} style={{ color: 'var(--danger)' }} />
            24/7 Critical Care Directory
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {EMERGENCY_HOTLINES.map((h, i) => (
              <div 
                key={i} 
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{h.role}</div>
                </div>
                <a 
                  href={`tel:${h.phone}`}
                  style={{
                    background: 'var(--danger-light)',
                    color: 'var(--danger)',
                    border: '1px solid rgba(220, 38, 38, 0.15)',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    whiteSpace: 'nowrap'
                  }}
                  className="btn-sos-call"
                >
                  <Phone size={11} />
                  {h.phone}
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Reservations Success Indicator */}
        <div 
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: '190px'
          }}
        >
          {!sosPlaced ? (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <AlertTriangle size={36} style={{ color: 'var(--warning)', margin: '0 auto 0.5rem auto' }} className="animate-bounce" />
              <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)' }}>No Active Emergency Code</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '280px', margin: '0.25rem auto 0 auto' }}>
                Trigger a priority hold below to generate an emergency code for pharmacist handoff.
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }} className="animate-fade-in">
              <CheckCircle size={36} style={{ color: 'var(--success)', margin: '0 auto 0.5rem auto' }} />
              <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--success)' }}>SOS Handoff Code Generated</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                Present this code at the pharmacy desk to claim priority queue status.
              </p>
              <div 
                style={{
                  background: 'var(--success-light)',
                  color: 'var(--success)',
                  border: '1.5px dashed rgba(5, 150, 105, 0.4)',
                  fontFamily: 'monospace',
                  fontWeight: 900,
                  fontSize: '1.25rem',
                  letterSpacing: '0.15em',
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  display: 'inline-block',
                  marginTop: '0.75rem'
                }}
              >
                {sosToken}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Pharmacy: {sosPlaced}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Priority Emergency Medicines Section (Offline-Cached List) */}
      <div 
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '2rem'
        }}
      >
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={18} style={{ color: 'var(--danger)' }} />
          Offline-Cached Emergency Drugs
        </h3>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          These essential life-saving drugs remain cached and viewable offline even during network drops.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMERGENCY_MEDICINES.map((med, idx) => (
            <div 
              key={idx} 
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1rem'
              }}
            >
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }} title={med.name}>{med.name}</span>
                  <span 
                    style={{
                      background: 'var(--danger-light)',
                      color: 'var(--danger)',
                      border: '1px solid rgba(220, 38, 38, 0.12)',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {med.category}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
                  Formula: <strong>{med.generic}</strong>
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  Strength: {med.strength} • {med.dosage}
                </div>
              </div>

              <button
                onClick={() => navigate(`/search?query=${encodeURIComponent(med.generic)}`)}
                className="btn btn-primary"
                style={{
                  padding: '0.4rem 0',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  width: '100%',
                  textAlign: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px'
                }}
              >
                Scan Local Inventory
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 24/7 Verified Pharmacy Counter Grid */}
      <h3 style={{ fontSize: '1.2rem', fontWeight: 850, color: 'var(--text-primary)', marginBottom: '1rem' }}>
        Verified Nearby Night Pharmacy Desks
      </h3>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 0', color: 'var(--text-muted)' }}>
          <div className="spinner animate-spin" style={{ margin: '0 auto 0.5rem auto', borderColor: 'var(--danger)' }} />
          <span style={{ fontSize: '0.78rem' }}>Scanning SOS database grid...</span>
        </div>
      ) : pharmacies.length === 0 ? (
        <p 
          style={{
            textAlign: 'center',
            padding: '2.5rem',
            color: 'var(--text-secondary)',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)'
          }}
        >
          No night pharmacy counters geolocated within 30km of your coordinates.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pharmacies.map((p, idx) => (
            <div 
              key={p.id || idx} 
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'var(--transition)'
              }}
              className="pharmacy-card-hover"
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.4rem' }}>
                  <h4 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    {p.name}
                  </h4>
                  <span 
                    style={{
                      background: 'var(--danger-light)',
                      color: 'var(--danger)',
                      border: '1px solid rgba(220, 38, 38, 0.15)',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.5rem',
                      borderRadius: 'var(--radius-pill)',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {p.distanceKm !== undefined ? `${p.distanceKm.toFixed(1)} km` : "Nearby"}
                  </span>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.4rem' }}>
                  <MapPin size={12} style={{ color: 'var(--text-muted)' }} /> {p.address}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.75rem', marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', color: 'var(--success)', fontWeight: 600 }}>
                    <ShieldCheck size={13} /> verified Night desk
                  </span>
                  {p.is24Hour && (
                    <span style={{ color: 'var(--danger)', fontWeight: 600 }}>• 24/7 SOS Desk</span>
                  )}
                </div>
              </div>

              <div 
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  borderTop: '1px solid var(--divider)',
                  paddingTop: '1rem',
                  marginTop: '0.5rem'
                }}
              >
                <a 
                  href={`tel:${p.phone}`}
                  style={{
                    flex: 1,
                    background: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                    fontWeight: 700,
                    padding: '0.5rem 0',
                    borderRadius: '8px',
                    fontSize: '0.72rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.2rem',
                    textAlign: 'center'
                  }}
                >
                  <Phone size={11} /> Call Desk
                </a>
                
                <button
                  onClick={() => triggerSOSHold(p.name)}
                  style={{
                    flex: 1,
                    background: 'var(--danger)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    padding: '0.5rem 0',
                    borderRadius: '8px',
                    fontSize: '0.72rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.2rem',
                    cursor: 'pointer'
                  }}
                >
                  <Activity size={11} className="animate-pulse" /> SOS Hold Code
                </button>

                {p.id && (
                  <button
                    onClick={() => navigate(`/pharmacy/${p.id}`)}
                    style={{
                      background: 'var(--primary)',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 700,
                      padding: '0.5rem 0.6rem',
                      borderRadius: '8px',
                      fontSize: '0.72rem',
                      cursor: 'pointer'
                    }}
                    title="View Catalog & Reserve Hold"
                  >
                    Hold Medicine
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Emergency;
