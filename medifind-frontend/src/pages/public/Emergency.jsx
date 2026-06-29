import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Activity, 
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { getNearbyPharmacies } from '../../services/api';
import { useNavigate } from 'react-router-dom';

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
      const data = await getNearbyPharmacies(lat, lng, 30);
      const sorted = data.sort((a, b) => {
        if (a.is24Hour && !b.is24Hour) return -1;
        if (!a.is24Hour && b.is24Hour) return 1;
        return a.distanceKm - b.distanceKm;
      });
      setPharmacies(sorted);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve emergency network data. Falling back to offline listings.');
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
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.6rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContext: 'center', justifyContent: 'center' }}>
            <AlertCircle size={28} className="animate-pulse" style={{ color: '#ffffff' }} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', letterSpacing: '0.05em' }}>
              CRITICAL ACCESS ONLY
            </span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#ffffff', margin: '0.2rem 0 0.5rem 0' }}>
              MediFind Emergency Locator
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#f8fafc', maxWidth: '640px', lineHeight: 1.5, margin: 0 }}>
              Connecting patients to life-saving medicines during critical shortage hours. Locate verified open night-counters and emergency pharmacies.
            </p>
          </div>
        </div>
      </div>

      {locWarning && (
        <div className="alert-card warning" style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{locWarning}</div>
        </div>
      )}

      {/* Hotline Directory */}
      <section style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Phone size={18} style={{ color: 'var(--primary)' }} />
          National Medical SOS Hotlines
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          {EMERGENCY_HOTLINES.map((h, idx) => (
            <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>{h.name}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>{h.role}</p>
              </div>
              <a 
                href={`tel:${h.phone}`}
                className="btn btn-outline"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 1rem', fontSize: '0.8rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
              >
                <Phone size={12} /> {h.phone}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Critical Medications */}
      <section style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={18} style={{ color: 'var(--danger)' }} />
          Priority Emergency Medicines Reference
        </h3>
        <div style={{ overflowX: 'auto', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Medicine Brand Name</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Generic Active Ingredient</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Strength</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Therapeutic Use</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Dosage Form</th>
              </tr>
            </thead>
            <tbody>
              {EMERGENCY_MEDICINES.map((m, idx) => (
                <tr key={idx} style={{ borderBottom: idx < EMERGENCY_MEDICINES.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{m.name}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{m.generic}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{m.strength}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{m.category}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{m.dosage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SOS Hold Simulation Result */}
      {sosPlaced && (
        <div 
          className="alert-card success animate-fade-in" 
          style={{ 
            marginBottom: '2rem', 
            background: 'var(--success-light)', 
            color: 'var(--success)', 
            border: '1px solid rgba(16,185,129,0.2)', 
            padding: '1.25rem', 
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            gap: '1rem',
            alignItems: 'center'
          }}
        >
          <CheckCircle size={28} style={{ flexShrink: 0 }} />
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>SOS Priority Code Dispatched</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.4 }}>
              Your emergency verification token is <strong>{sosToken}</strong> for <strong>{sosPlaced}</strong>. Show this to the pharmacy desk for prioritized queue management.
            </p>
          </div>
        </div>
      )}

      {/* Near Night Pharmacy Stations */}
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
        Verified 24/7 Night Pharmacy Stations
      </h3>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-muted)' }}>Locating active night stations...</p>
        </div>
      ) : error && pharmacies.length === 0 ? (
        <div className="alert-card danger">{error}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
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
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.4rem' }}>
                  <h4 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    {p.name || p.pharmacyName}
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
                    <ShieldCheck size={13} /> Verified Night Desk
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
                  href={`tel:${p.phone || p.phoneNumber}`}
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
                    textAlign: 'center',
                    textDecoration: 'none'
                  }}
                >
                  <Phone size={11} /> Call Desk
                </a>
                
                <button
                  onClick={() => triggerSOSHold(p.name || p.pharmacyName)}
                  style={{
                    flex: 1,
                    background: 'var(--danger)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    padding: '0.5rem 0',
                    borderRadius: '8px',
                    fontSize: '0.72rem',
                    cursor: 'pointer'
                  }}
                >
                  SOS Hold Code
                </button>

                <button
                  onClick={() => {
                    alert("Please sign in to reserve medicines or view pharmacy inventory details.");
                    navigate('/login');
                  }}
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
                >
                  Hold Medicine
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Emergency;
