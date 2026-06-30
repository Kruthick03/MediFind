import React, { useState, useEffect } from "react";
import { MapPin, Phone, Clock, ShieldCheck, Search, Map as MapIcon, Activity, Star, Navigation, MapPinIcon } from "lucide-react";
import { getNearbyPharmacies } from "../services/api";
import MediMapContainer, { getDirectionsUrl } from "../components/maps/MediMapContainer";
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
      // Fallback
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
    
    // 1. Try Google Maps Geocoder if loaded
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
      // 2. Fallback to OpenStreetMap Nominatim directly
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
    switch (cityName.toLowerCase()) {
      case "bengaluru":
        return { lat: 12.971598, lng: 77.641296 };
      case "chennai":
        return { lat: 13.061234, lng: 80.241234 };
      case "coimbatore":
        return { lat: 11.0168, lng: 76.9689 };
      case "erode":
        return { lat: 11.341026, lng: 77.717150 };
      case "salem":
        return { lat: 11.664325, lng: 78.146011 };
      default:
        return null;
    }
  };

  const handleCityChange = (e) => {
    const city = e.target.value;
    setFilterCity(city);
    
    if (city !== "all") {
      const coords = getCityCoords(city);
      if (coords) {
        setUserLocation(coords);
        loadPharmacies(coords.lat, coords.lng, radiusKm);
      }
    } else {
      handleLocateMe();
    }
  };

  const handleRadiusChange = (e) => {
    const radius = parseFloat(e.target.value) || 15;
    setRadiusKm(radius);
    if (userLocation) {
      loadPharmacies(userLocation.lat, userLocation.lng, radius);
    }
  };

  // Perform client-side filter for cities, search query, and types
  const filteredPharmacies = pharmacies.filter((p) => {
    const matchesCity = filterCity === "all" || (p.city && p.city.toLowerCase() === filterCity.toLowerCase());
    
    let matchesType = true;
    if (filterType === "247") matchesType = p.is24Hour;
    else if (filterType === "verified") matchesType = p.verified;
    else if (filterType === "open") matchesType = p.isOpenNow;

    const matchesSearch = 
      (p.name && p.name.toLowerCase().includes(searchQuery.toLowerCase())) || 
      (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.city && p.city.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCity && matchesType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in" style={{ color: 'var(--text-primary)' }}>
      
      {/* Header Banner */}
      <div 
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', margin: 0 }}>
            Hyperlocal Pharmacy Network
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
            Real-time proximity routing for critical care units, verified pharmacies, and 24/7 desks.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button 
            onClick={handleLocateMe}
            className="btn btn-primary"
            style={{
              padding: '0.6rem 1.2rem',
              fontSize: '0.82rem',
              fontWeight: '700',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: 'var(--shadow-primary)'
            }}
          >
            <MapPin size={16} /> Detect My Location
          </button>
          
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'var(--success-light)',
              color: 'var(--success)',
              border: '1px solid rgba(5, 150, 105, 0.2)',
              padding: '0.5rem 0.9rem',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.75rem',
              fontWeight: '700'
            }}
          >
            <Activity size={14} className="animate-pulse" />
            <span>GPS Tracking Active</span>
          </div>
        </div>
      </div>

      {/* Filter and Config Bar */}
      <div 
        className="glass-card"
        style={{
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search 
            size={16} 
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} 
          />
          <input
            type="text"
            placeholder="Search nearby pharmacies by name, city or road..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-surface)',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.6rem 1rem 0.6rem 2.25rem',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'var(--transition)'
            }}
          />
        </div>

        {/* Radius selector */}
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'var(--bg-surface)',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.4rem 0.8rem',
            minWidth: '130px'
          }}
        >
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>Radius:</span>
          <select
            value={radiusKm}
            onChange={handleRadiusChange}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              fontWeight: '700',
              outline: 'none',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            <option value="5">5 km</option>
            <option value="10">10 km</option>
            <option value="15">15 km</option>
            <option value="25">25 km</option>
            <option value="50">50 km</option>
          </select>
        </div>

        {/* Custom Location Search */}
        <form 
          onSubmit={handleCustomLocationSearch} 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'var(--bg-surface)',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.35rem 0.6rem',
            flex: '0 0 260px',
            minWidth: '220px'
          }}
        >
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Pinpoint:</span>
          <input
            type="text"
            placeholder="Type town or landmark..."
            value={customLocQuery}
            onChange={(e) => setCustomLocQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '0.82rem',
              color: 'var(--text-primary)',
              fontWeight: '600',
              outline: 'none',
              width: '100%',
              padding: '0.25rem 0'
            }}
          />
          <button 
            type="submit" 
            disabled={geocoding}
            className="btn btn-primary"
            style={{
              padding: '0.3rem 0.6rem',
              fontSize: '0.72rem',
              fontWeight: '800',
              borderRadius: '6px'
            }}
          >
            {geocoding ? '...' : 'Go'}
          </button>
        </form>

        {/* City Filter */}
        <div style={{ minWidth: '135px' }}>
          <select
            value={filterCity}
            onChange={handleCityChange}
            style={{
              width: '100%',
              background: 'var(--bg-surface)',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.6rem 0.8rem',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              fontWeight: '700',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Cities</option>
            <option value="bengaluru">Bengaluru</option>
            <option value="chennai">Chennai</option>
            <option value="coimbatore">Coimbatore</option>
            <option value="erode">Erode</option>
            <option value="salem">Salem</option>
          </select>
        </div>

        {/* Store Type Filter */}
        <div style={{ minWidth: '165px' }}>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-surface)',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.6rem 0.8rem',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              fontWeight: '700',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Store Types</option>
            <option value="247">24/7 Emergency Desks</option>
            <option value="verified">Verified Networks Only</option>
            <option value="open">Open Now</option>
          </select>
        </div>
      </div>

      {/* Main Split Layout: Map & Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Cards list */}
        <div className="lg:col-span-7 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {locWarning && (
            <div 
              style={{
                background: 'var(--warning-light)',
                color: 'var(--warning)',
                border: '1px solid rgba(217, 119, 6, 0.2)',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.78rem',
                lineHeight: 1.4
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
                fontSize: '0.78rem'
              }}
            >
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ margin: '0 auto 1rem auto' }} />
              <span style={{ fontSize: '0.82rem' }}>Searching nearby GPS grid...</span>
            </div>
          ) : filteredPharmacies.length === 0 ? (
            <div 
              style={{
                background: 'var(--bg-card)',
                border: '1.5px dashed var(--border)',
                color: 'var(--text-secondary)',
                textAlign: 'center',
                padding: '4rem 2rem',
                borderRadius: 'var(--radius-xl)'
              }}
            >
              <MapPin size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }} />
              <p style={{ fontSize: '0.88rem', fontWeight: 600 }}>No geocoded pharmacies match your criteria in this radius.</p>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Try expanding your search radius or changing filters.</p>
            </div>
          ) : (
            filteredPharmacies.map((p) => {
              const isSelected = selectedPharmacyId === p.id;
              return (
                <div 
                  key={p.id}
                  onClick={() => setSelectedPharmacyId(p.id)}
                  style={{
                    background: isSelected ? 'rgba(2, 132, 199, 0.04)' : 'var(--bg-card)',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem',
                    transition: 'var(--transition)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                  }}
                  className="pharmacy-card-hover"
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {p.name}
                      </h4>
                      {p.verified && (
                        <ShieldCheck size={16} style={{ color: 'var(--success)' }} title="Verified Pharmacy" />
                      )}
                      {p.is24Hour && (
                        <span 
                          style={{
                            background: 'var(--danger-light)',
                            color: 'var(--danger)',
                            fontSize: '0.62rem',
                            fontWeight: 900,
                            padding: '0.1rem 0.4rem',
                            borderRadius: '4px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                          }}
                        >
                          24/7
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={12} style={{ color: 'var(--text-muted)' }} /> {p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}{p.pincode ? ` - ${p.pincode}` : ""}
                    </p>

                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '0.15rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Phone size={11} /> {p.phone}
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

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.6rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', fontWeight: 800, textTransform: 'uppercase' }}>Proximity</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                        {p.distanceKm !== undefined ? `${p.distanceKm.toFixed(1)} km` : "N/A"}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/pharmacy/${p.id}`);
                        }}
                        style={{
                          padding: '0.4rem 0.8rem',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          borderRadius: '8px',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          transition: 'var(--transition)'
                        }}
                      >
                        View Stock
                      </button>
                      
                      <a
                        href={getDirectionsUrl(
                          userLocation?.lat,
                          userLocation?.lng,
                          p.latitude,
                          p.longitude,
                          p.name + ", " + p.address + (p.city ? ", " + p.city : "") + (p.state ? ", " + p.state : "") + (p.pincode ? " - " + p.pincode : "")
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
                          transition: 'var(--transition)'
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

        {/* Right Side: Map wrapper */}
        <div className="lg:col-span-5 h-[500px]">
          <div 
            className="glass-card"
            style={{
              borderRadius: 'var(--radius-xl)',
              padding: '1rem',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <span 
              style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                letterSpacing: '0.05em',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                paddingLeft: '0.25rem'
              }}
            >
              <Activity size={14} style={{ color: 'var(--primary)' }} className="animate-pulse" /> Live Tracking Grid
            </span>
            <div style={{ flex: 1, borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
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
