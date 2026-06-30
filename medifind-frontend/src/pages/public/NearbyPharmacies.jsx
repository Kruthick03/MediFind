import React, { useState, useEffect } from "react";
import { MapPin, Phone, Clock, ShieldCheck, Search, Map as MapIcon, Activity, Navigation } from "lucide-react";
import { getNearbyPharmacies } from "../../services/api";
import MediMapContainer, { getDirectionsUrl } from "../../components/maps/MediMapContainer";
import { useNavigate } from "react-router-dom";

export default function NearbyPharmacies() {
  const navigate = useNavigate();
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCity, setFilterCity] = useState("all");
  const [filterType, setFilterType] = useState("all");
  
  // Geolocation & Coords
  const [userLocation, setUserLocation] = useState(null);
  const [radiusKm, setRadiusKm] = useState(15);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState(null);
  const [locWarning, setLocWarning] = useState("");
  const [customLocQuery, setCustomLocQuery] = useState("");
  const [geocoding, setGeocoding] = useState(false);

  // Load nearby pharmacies using location
  const loadPharmacies = async (lat, lng, radius) => {
    setLoading(true);
    setError("");
    try {
      const data = await getNearbyPharmacies(lat, lng, radius);
      setPharmacies(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch nearby pharmacies. Ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(loc);
          setLocWarning("");
          loadPharmacies(loc.lat, loc.lng, radiusKm);
        },
        (err) => {
          console.warn("Geolocation permission denied. Falling back to default Bengaluru coords.", err);
          setLocWarning("Location access is disabled or unavailable. Using default Bengaluru coordinates. Enable location services for precise local pharmacy matching.");
          const defaultLoc = { lat: 12.971598, lng: 77.641296 }; // Bengaluru
          setUserLocation(defaultLoc);
          loadPharmacies(defaultLoc.lat, defaultLoc.lng, radiusKm);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocWarning("Geolocation is not supported by this browser. Using default Bengaluru coordinates.");
      const defaultLoc = { lat: 12.971598, lng: 77.641296 }; // Bengaluru
      setUserLocation(defaultLoc);
      loadPharmacies(defaultLoc.lat, defaultLoc.lng, radiusKm);
    }
  }, []);

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(loc);
          setLocWarning("");
          loadPharmacies(loc.lat, loc.lng, radiusKm);
        },
        (err) => {
          alert("Error: Location access denied. Check browser permission.");
          setLocWarning("Location access is disabled or unavailable. Using default Bengaluru coordinates. Enable location services for precise local pharmacy matching.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

  const handleCustomLocationSearch = async (e) => {
    e.preventDefault();
    if (!customLocQuery.trim()) return;

    setGeocoding(true);
    if (window.google && window.google.maps && window.google.maps.Geocoder) {
      try {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: customLocQuery.trim() }, (results, status) => {
          if (status === 'OK' && results[0]) {
            const resolvedLoc = {
              lat: results[0].geometry.location.lat(),
              lng: results[0].geometry.location.lng()
            };
            setUserLocation(resolvedLoc);
            setLocWarning("");
            setFilterCity("all"); // Reset city dropdown
            loadPharmacies(resolvedLoc.lat, resolvedLoc.lng, radiusKm);
            setGeocoding(false);
          } else {
            geocodeOsmFallback(customLocQuery.trim());
          }
        });
      } catch (err) {
        console.warn("Google geocoding error, trying fallback:", err);
        geocodeOsmFallback(customLocQuery.trim());
      }
    } else {
      await geocodeOsmFallback(customLocQuery.trim());
    }
  };

  const geocodeOsmFallback = async (queryStr) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryStr)}&limit=1`);
      const data = await response.json();
      if (data && data.length > 0) {
        const loc = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
        setUserLocation(loc);
        setLocWarning("");
        setFilterCity("all"); // Reset city dropdown
        loadPharmacies(loc.lat, loc.lng, radiusKm);
      } else {
        alert("Could not locate: " + queryStr + ". Please try a larger town or district name.");
      }
    } catch (err) {
      console.error(err);
      alert("Error resolving location. Please check your network connection.");
    } finally {
      setGeocoding(false);
    }
  };

  const getCityCoords = (cityName) => {
    const coords = {
      bengaluru: { lat: 12.971598, lng: 77.641296 },
      erode: { lat: 11.341036, lng: 77.717164 },
      wayanad: { lat: 11.685358, lng: 76.131995 }
    };
    return coords[cityName.toLowerCase()] || null;
  };

  const handleCityChange = (cityName) => {
    setFilterCity(cityName);
    if (cityName === "all") {
      handleLocateMe();
      return;
    }
    const coords = getCityCoords(cityName);
    if (coords) {
      setUserLocation(coords);
      loadPharmacies(coords.lat, coords.lng, radiusKm);
    }
  };

  const filteredPharmacies = pharmacies.filter((p) => {
    const pName = (p.name || p.pharmacyName || '').toLowerCase();
    const matchesSearch = pName.includes(searchQuery.toLowerCase());
    
    // Type filtering
    let matchesType = true;
    if (filterType === '24h') matchesType = p.is24Hour === true;
    if (filterType === 'gov') matchesType = pName.includes('jan aushadhi') || pName.includes('government') || pName.includes('cooperative');
    if (filterType === 'verified') matchesType = p.verified !== false;

    return matchesSearch && matchesType;
  });

  return (
    <div className="animate-fade-in max-w-7xl mx-auto px-4 py-8" style={{ color: "var(--text-primary)" }}>
      {/* Page Title */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: 900, fontFamily: "var(--font-display)" }}>
          Pharmacy Locator Network
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
          Scan nearby outlets, night counters, and cooperative health services. Sign in to view individual inventory listings.
        </p>
      </div>

      {locWarning && (
        <div className="alert-card warning" style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{locWarning}</div>
        </div>
      )}

      {/* Control Panel Grid */}
      <div className="glass-card" style={{ padding: "1.5rem", borderRadius: "var(--radius-xl)", border: "1px solid var(--border)", marginBottom: "2.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", alignItems: "end" }}>
          {/* Keyword Search */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Search Outlet</label>
            <div style={{ position: "relative" }}>
              <Search size={16} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input
                type="text"
                placeholder="e.g. Apollo, MedPlus..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: "100%", padding: "0.6rem 1rem 0.6rem 2.25rem", background: "var(--bg-surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-primary)", outline: "none", fontSize: "0.9rem" }}
              />
            </div>
          </div>

          {/* Custom Geo Search */}
          <div>
            <form onSubmit={handleCustomLocationSearch}>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Enter Location</label>
              <input
                type="text"
                placeholder="e.g. Indiranagar, Wayanad"
                value={customLocQuery}
                onChange={(e) => setCustomLocQuery(e.target.value)}
                style={{ width: "100%", padding: "0.6rem 1rem", background: "var(--bg-surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-primary)", outline: "none", fontSize: "0.9rem" }}
              />
            </form>
          </div>

          {/* Pre-seeded Districts */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Block / District</label>
            <select
              value={filterCity}
              onChange={(e) => handleCityChange(e.target.value)}
              style={{ width: "100%", padding: "0.6rem", background: "var(--bg-surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-primary)", outline: "none", fontSize: "0.9rem" }}
            >
              <option value="all">My GPS Location</option>
              <option value="bengaluru">Bengaluru (Urban)</option>
              <option value="erode">Erode (Tamil Nadu)</option>
              <option value="wayanad">Wayanad (Tribal Coop)</option>
            </select>
          </div>

          {/* Outlet Type Filter */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Outlet Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{ width: "100%", padding: "0.6rem", background: "var(--bg-surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-primary)", outline: "none", fontSize: "0.9rem" }}
            >
              <option value="all">All Outlets</option>
              <option value="24h">24/7 Night Counters</option>
              <option value="gov">Jan Aushadhi / Gov Store</option>
              <option value="verified">Verified Outlets Only</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.25rem", borderTop: "1px solid var(--border)", paddingTop: "1rem", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)" }}>Search Radius:</span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={radiusKm}
              onChange={(e) => {
                const r = parseInt(e.target.value);
                setRadiusKm(r);
                if (userLocation) loadPharmacies(userLocation.lat, userLocation.lng, r);
              }}
              style={{ accentColor: "var(--primary)" }}
            />
            <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--primary)" }}>{radiusKm} km</span>
          </div>

          <button
            onClick={handleLocateMe}
            className="btn btn-outline"
            style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 1.25rem", fontSize: "0.85rem" }}
          >
            <MapIcon size={14} />
            <span>Recenter GPS</span>
          </button>
        </div>
      </div>

      {/* Map + List Split Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "2rem" }}>
        
        {/* Left Side: Pharmacy List (Column Span 7) */}
        <div style={{ gridColumn: "span 7", display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "650px", overflowY: "auto", paddingRight: "0.5rem" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem" }}>
              <div className="spinner" style={{ margin: "0 auto 1rem" }} />
              <p style={{ color: "var(--text-muted)" }}>Scanning local registry...</p>
            </div>
          ) : error ? (
            <div className="alert-card danger">{error}</div>
          ) : filteredPharmacies.length === 0 ? (
            <div className="glass-card" style={{ padding: "4rem 2rem", textAlign: "center", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
              <MapIcon size={36} style={{ color: "var(--text-muted)", margin: "0 auto 1rem" }} />
              <h4 style={{ fontWeight: 800 }}>No Outlets Match Filters</h4>
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                Try extending your search radius or clearing type filters.
              </p>
            </div>
          ) : (
            filteredPharmacies.map((p, idx) => {
              const isSelected = selectedPharmacyId === p.id;
              return (
                <div
                  key={p.id || idx}
                  onClick={() => setSelectedPharmacyId(p.id)}
                  style={{
                    background: "var(--bg-card)",
                    border: "1.5px solid " + (isSelected ? "var(--primary)" : "var(--border)"),
                    borderRadius: "var(--radius-lg)",
                    padding: "1.25rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    boxShadow: isSelected ? "var(--shadow-md)" : "var(--shadow-sm)",
                    transition: "all 0.25s ease"
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", flex: 1, minWidth: 0, paddingRight: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "0.95rem", color: "var(--text-primary)" }}>{p.name || p.pharmacyName}</strong>
                      <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.15rem 0.4rem", borderRadius: "4px", background: "var(--success-light)", color: "var(--success)" }}>
                        Verified
                      </span>
                      {p.is24Hour && (
                        <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.15rem 0.4rem", borderRadius: "4px", background: "var(--danger-light)", color: "var(--danger)" }}>
                          24/7
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem', margin: 0 }}>
                      <MapPin size={12} style={{ color: 'var(--text-muted)' }} /> {p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}{p.pincode ? ` - ${p.pincode}` : ""}
                    </p>

                    <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.75rem", color: "var(--text-muted)", paddingTop: "0.15rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                        <Phone size={11} /> {p.phone || p.phoneNumber}
                      </span>
                      {p.is24Hour ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--success)', fontWeight: 'bold' }}>
                          <Clock size={11} /> Open 24/7
                        </span>
                      ) : p.openTime ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Clock size={11} /> {p.openTime.slice(0, 5)} - {p.closeTime.slice(0, 5)}
                          <span style={{ 
                            background: p.isOpenNow ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                            color: p.isOpenNow ? '#10b981' : '#ef4444',
                            padding: '0.05rem 0.3rem', 
                            borderRadius: '4px',
                            fontSize: '0.62rem',
                            fontWeight: 'bold',
                            marginLeft: '0.2rem'
                          }}>
                            {p.isOpenNow ? 'Open Now' : 'Closed'}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.6rem" }}>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "0.62rem", color: "var(--text-muted)", display: "block", fontWeight: 800, textTransform: "uppercase" }}>Proximity</span>
                      <span style={{ fontSize: "1.1rem", fontWeight: 900, color: "var(--text-primary)" }}>
                        {p.distanceKm !== undefined ? `${p.distanceKm.toFixed(1)} km` : "N/A"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          alert("Please sign in to view pharmacy inventory details.");
                          navigate('/login');
                        }}
                        className="btn btn-outline btn-sm"
                        style={{ padding: "0.4rem 0.8rem", fontSize: "0.72rem", fontWeight: 700 }}
                      >
                        View Stock
                      </button>
                      
                      <a
                        href={getDirectionsUrl(
                          userLocation?.lat,
                          userLocation?.lng,
                          p.latitude,
                          p.longitude,
                          (p.name || p.pharmacyName) + ", " + p.address + (p.city ? ", " + p.city : "") + (p.state ? ", " + p.state : "") + (p.pincode ? " - " + p.pincode : "")
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          padding: '0.4rem 0.8rem',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          borderRadius: '8px',
                          background: 'var(--success)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.2rem',
                          transition: 'var(--transition)',
                          textDecoration: 'none'
                        }}
                      >
                        <Navigation size={10} /> Navigate
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Map Container (Column Span 5) */}
        <div style={{ gridColumn: "span 5", height: "500px" }}>
          <div 
            className="glass-card"
            style={{
              borderRadius: "var(--radius-xl)",
              padding: "1rem",
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              background: "var(--bg-card)",
              border: "1px solid var(--border)"
            }}
          >
            <span 
              style={{
                fontSize: "0.75rem",
                fontWeight: 800,
                textTransform: "uppercase",
                color: "var(--text-secondary)",
                letterSpacing: "0.05em",
                marginBottom: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                paddingLeft: "0.25rem"
              }}
            >
              <Activity size={14} style={{ color: "var(--primary)" }} className="animate-pulse" /> Live Tracking Grid
            </span>
            <div style={{ flex: 1, borderRadius: "var(--radius-lg)", overflow: "hidden", position: "relative" }}>
              <MediMapContainer
                userLocation={userLocation}
                pharmacies={filteredPharmacies}
                selectedPharmacyId={selectedPharmacyId}
                onSelectPharmacy={(p) => setSelectedPharmacyId(p.id)}
                radiusKm={radiusKm}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
