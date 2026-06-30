import React, { useState, useEffect, useRef } from "react";
import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { Navigation, ShieldCheck, MapPin, Compass, AlertCircle } from "lucide-react";

// ─── DARK MAP STYLES ─────────────────────────────────────────────────────────
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1e293b" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1e293b" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#cbd5e1" }]
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#38bdf8" }]
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#0f172a" }]
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#475569" }]
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#334155" }]
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1e293b" }]
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64748b" }]
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#475569" }]
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1e293b" }]
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#e2e8f0" }]
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }]
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#38bdf8" }]
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0f172a" }]
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#475569" }]
  },
  {
    featureType: "water",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#0f172a" }]
  }
];

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "1rem"
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/** Generates a Google Maps Directions URL */
export const getDirectionsUrl = (userLat, userLng, destLat, destLng, address = '') => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const isGoogleMapsIntegrated = apiKey && apiKey !== "YOUR_KEY_HERE" && apiKey.trim() !== "";

  if (isGoogleMapsIntegrated && userLat && userLng) {
    return `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${destLat},${destLng}&travelmode=driving`;
  }
  if (address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${destLat},${destLng}`;
};

const getStockStatus = (qty) => {
  if (!qty || qty === 0) return { label: "Out of Stock", color: "#ef4444" };
  if (qty <= 10)          return { label: "Low Stock",   color: "#f59e0b" };
  return                         { label: "In Stock",    color: "#10b981" };
};

/**
 * Creates a custom DOM node for use as AdvancedMarkerElement content.
 * Uses an SVG pin that matches the map's premium dark theme.
 */
function createPinContent(color, scale = 1) {
  const size = Math.round(32 * scale);
  const wrapper = document.createElement("div");
  wrapper.style.cssText = `width:${size}px;height:${size}px;cursor:pointer;`;
  wrapper.innerHTML = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"
      style="width:100%;height:100%;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.6))">
      <path fill="${color}" stroke="#ffffff" stroke-width="1"
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75
           7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5
           s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>`;
  return wrapper;
}

// ─── ADVANCED MARKER COMPONENT ────────────────────────────────────────────────
/**
 * Wraps google.maps.marker.AdvancedMarkerElement in a React component.
 * Requires the `marker` library to be loaded and a `mapId` on the GoogleMap.
 */
function AdvancedMarker({ map, position, title, color = "#3b82f6", scale = 1, onClick }) {
  const markerRef = useRef(null);

  useEffect(() => {
    if (!map || !position) return;

    const AME = window.google?.maps?.marker?.AdvancedMarkerElement;
    if (!AME) {
      console.warn("[MediFind] AdvancedMarkerElement not available — ensure `marker` library is loaded.");
      return;
    }

    const content = createPinContent(color, scale);

    const marker = new AME({ map, position, title, content });

    // AdvancedMarkerElement uses 'gmp-click' (not 'click') per the Maps JS API spec
    if (onClick) marker.addListener("gmp-click", onClick);
    markerRef.current = marker;

    return () => {
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  // Update position live
  useEffect(() => {
    if (markerRef.current && position) markerRef.current.position = position;
  }, [position?.lat, position?.lng]);

  // Update visual style live
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.content = createPinContent(color, scale);
    }
  }, [color, scale]);

  return null;
}

// ─── ENTRY POINT ─────────────────────────────────────────────────────────────
export default function MediMapContainer(props) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const cleanKey =
    apiKey && apiKey !== "YOUR_KEY_HERE" && apiKey.trim() !== ""
      ? apiKey
      : null;

  if (!cleanKey) {
    return <FallbackRadarMap {...props} />;
  }

  return <GoogleMapWrapper {...props} apiKey={cleanKey} />;
}

// ─── GOOGLE MAP WRAPPER ───────────────────────────────────────────────────────
function GoogleMapWrapper(props) {
  const {
    userLocation,
    pharmacies = [],
    selectedPharmacyId,
    onSelectPharmacy,
    center = null,
    apiKey
  } = props;

  const [isLoaded, setIsLoaded]     = useState(!!(window.google?.maps?.Map));
  const [loadError, setLoadError]   = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [activeMarkerId, setActiveMarkerId] = useState(null);

  // ── Load the Maps JS API using the recommended loading=async pattern ──────
  useEffect(() => {
    if (window.google?.maps?.Map) {
      setIsLoaded(true);
      return;
    }

    let script = document.getElementById("google-map-script");
    if (!script) {
      script = document.createElement("script");
      script.id = "google-map-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry,marker&loading=async`;
      script.async = true;
      script.defer = true;
      script.onerror = (err) => {
        console.error("Google Maps API script load error:", err);
        setLoadError(err);
      };
      document.head.appendChild(script);
    }

    const handleScriptLoad = () => {
      if (window.google?.maps?.Map) setIsLoaded(true);
    };

    script.addEventListener("load", handleScriptLoad);

    const interval = setInterval(() => {
      if (window.google?.maps?.Map) {
        setIsLoaded(true);
        clearInterval(interval);
      }
    }, 100);

    return () => {
      script?.removeEventListener("load", handleScriptLoad);
      clearInterval(interval);
    };
  }, [apiKey]);

  // ── Sync selected pharmacy from parent ───────────────────────────────────
  useEffect(() => {
    if (selectedPharmacyId) setActiveMarkerId(selectedPharmacyId);
  }, [selectedPharmacyId]);

  const getMapCenter = () => {
    if (center?.lat && center?.lng) return center;
    if (userLocation?.lat && userLocation?.lng) return userLocation;
    if (pharmacies.length > 0 && pharmacies[0].latitude && pharmacies[0].longitude) {
      return { lat: pharmacies[0].latitude, lng: pharmacies[0].longitude };
    }
    return { lat: 12.971598, lng: 77.641296 }; // Default: Bengaluru
  };

  if (loadError) {
    return (
      <div className="w-full h-full min-h-[350px] relative">
        <FallbackRadarMap {...props} />
        <div className="absolute top-16 left-4 right-4 z-20 bg-amber-500/90 text-slate-950 border border-amber-500/20 p-2.5 rounded-lg text-xs font-semibold backdrop-blur-md shadow-lg">
          ⚠️ Google Maps could not load. Falling back to the local navigation grid.
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="text-slate-500 text-center py-12 flex flex-col items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-3" />
        <span className="text-xs">Loading Google Maps…</span>
      </div>
    );
  }

  const mapCenter     = getMapCenter();
  const mapId         = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={userLocation ? 13 : 11}
        onLoad={(map) => setMapInstance(map)}
        options={{
          /**
           * mapId is REQUIRED for AdvancedMarkerElement.
           * Set VITE_GOOGLE_MAPS_MAP_ID in .env for production.
           * "DEMO_MAP_ID" allows AdvancedMarkerElement in dev without cloud-based styling.
           * NOTE: When mapId is present, the `styles` array is NOT supported by the
           * Google Maps API (it logs a warning and ignores the styles).
           * To apply dark styling with mapId, configure Map Styles in Google Cloud Console.
           */
          mapId,
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          backgroundColor: '#1e293b',
        }}
      >
        {/* ── User Location Marker ───────────────────────────────────────── */}
        {userLocation?.lat && userLocation?.lng && (
          <AdvancedMarker
            map={mapInstance}
            position={userLocation}
            title="Your Location"
            color="#3b82f6"
            scale={1}
          />
        )}

        {/* ── Pharmacy Markers ───────────────────────────────────────────── */}
        {pharmacies.map((pharmacy) => {
          if (!pharmacy.latitude || !pharmacy.longitude) return null;
          const stock      = getStockStatus(pharmacy.quantity);
          const isSelected = activeMarkerId === pharmacy.id || activeMarkerId === pharmacy.pharmacyId;

          return (
            <AdvancedMarker
              key={pharmacy.id || pharmacy.pharmacyId}
              map={mapInstance}
              position={{ lat: pharmacy.latitude, lng: pharmacy.longitude }}
              title={pharmacy.pharmacyName || pharmacy.name}
              color={isSelected ? "#3b82f6" : stock.color}
              scale={isSelected ? 1.25 : 1}
              onClick={() => {
                const id = pharmacy.id || pharmacy.pharmacyId;
                setActiveMarkerId(id);
                if (onSelectPharmacy) onSelectPharmacy(pharmacy);
              }}
            />
          );
        })}

        {/* ── InfoWindow ─────────────────────────────────────────────────── */}
        {activeMarkerId && (() => {
          const active = pharmacies.find(
            (p) => p.id === activeMarkerId || p.pharmacyId === activeMarkerId
          );
          if (!active) return null;
          const stock = getStockStatus(active.quantity);

          return (
            <InfoWindow
              position={{ lat: active.latitude, lng: active.longitude }}
              onCloseClick={() => setActiveMarkerId(null)}
            >
              <div
                className="p-2 max-w-[260px] rounded-lg"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)"
                }}
              >
                <div
                  className="flex items-center gap-1.5 font-bold text-sm mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {active.pharmacyName || active.name}
                  {active.verified && (
                    <ShieldCheck className="w-4 h-4 text-emerald-500 fill-emerald-100 flex-shrink-0" />
                  )}
                </div>

                <p
                  className="text-xs flex items-start gap-1 mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <MapPin className="w-3 h-3 mt-0.5 text-slate-400 flex-shrink-0" />
                  {active.address}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[10px] mb-3">
                  {active.distanceKm !== undefined && (
                    <div
                      className="p-1.5 rounded border"
                      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
                    >
                      <span style={{ color: "var(--text-muted)", display: "block", fontWeight: 500 }}>
                        Distance
                      </span>
                      <span style={{ color: "var(--text-primary)", fontWeight: "bold" }}>
                        {active.distanceKm.toFixed(1)} km
                      </span>
                    </div>
                  )}
                  {active.quantity !== undefined && (
                    <div
                      className="p-1.5 rounded border"
                      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
                    >
                      <span style={{ color: "var(--text-muted)", display: "block", fontWeight: 500 }}>
                        Medicine Stock
                      </span>
                      <span className="font-bold" style={{ color: stock.color }}>
                        {active.quantity} left
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={getDirectionsUrl(
                      userLocation?.lat,
                      userLocation?.lng,
                      active.latitude,
                      active.longitude,
                      active.name + ", " + active.address + (active.city ? ", " + active.city : "") + (active.state ? ", " + active.state : "") + (active.pincode ? " - " + active.pincode : "")
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 px-2 rounded text-xs transition duration-200"
                  >
                    <Navigation className="w-3 h-3" />
                    Navigate
                  </a>
                </div>
              </div>
            </InfoWindow>
          );
        })()}
      </GoogleMap>
    </div>
  );
}

// ─── HIGH-TECH INTERACTIVE RADAR FALLBACK MAP ─────────────────────────────────
function FallbackRadarMap({
  userLocation,
  pharmacies = [],
  selectedPharmacyId,
  onSelectPharmacy,
  radiusKm = 15
}) {
  const [activeMarkerId, setActiveMarkerId] = useState(null);

  useEffect(() => {
    if (selectedPharmacyId) setActiveMarkerId(selectedPharmacyId);
  }, [selectedPharmacyId]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0f172a] shadow-2xl flex flex-col items-center justify-center p-6 text-center select-none min-h-[350px]">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      {/* Stylized Roads & Waterways */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg className="w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <path d="M-10,120 Q80,250 180,180 T400,280 T600,100 T800,200" fill="none" stroke="#38bdf8" strokeWidth="32" />
          <line x1="-50" y1="100" x2="900" y2="350" stroke="#475569" strokeWidth="8" />
          <line x1="200" y1="-50" x2="300" y2="600" stroke="#475569" strokeWidth="8" />
          <path d="M-50,300 C200,200 400,400 900,150" fill="none" stroke="#475569" strokeWidth="6" />
        </svg>
      </div>

      <div className="relative z-10 w-full h-full flex flex-col justify-between">

        {/* Status Bar */}
        <div className="w-full flex justify-between items-center gap-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 p-2.5 px-4 rounded-xl text-left text-xs mb-4">
          <div className="flex items-center gap-2 text-slate-300">
            <Compass className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>Interactive Navigation Enabled (No API Key Required)</span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
            Active
          </span>
        </div>

        {/* Simulation Board */}
        <div className="flex-1 w-full bg-slate-950/60 backdrop-blur-sm border border-slate-800/80 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-center relative overflow-hidden">

          {/* Radar Display */}
          <div className="w-full md:w-2/3 h-[240px] bg-slate-950 rounded-lg relative overflow-hidden border border-slate-900 flex items-center justify-center">
            <style dangerouslySetInnerHTML={{__html: `
              @keyframes radar-sweep {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              @keyframes radar-ping {
                0% { transform: scale(0.5); opacity: 0.8; }
                100% { transform: scale(2.5); opacity: 0; }
              }
            `}} />

            <div className="absolute inset-0 bg-[linear-gradient(to_right,#111827_1px,transparent_1px),linear-gradient(to_bottom,#111827_1px,transparent_1px)] bg-[size:25px_25px] opacity-40" />

            {/* Concentric Radar Rings */}
            <div className="absolute w-[240px] h-[240px] rounded-full border border-blue-500/10 pointer-events-none flex items-center justify-center">
              <div className="w-[180px] h-[180px] rounded-full border border-blue-500/10 flex items-center justify-center">
                <div className="w-[120px] h-[120px] rounded-full border border-blue-500/5 flex items-center justify-center">
                  <div className="w-[60px] h-[60px] rounded-full border border-blue-500/5" />
                </div>
              </div>
            </div>

            {/* Crosshairs */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full h-[1px]" style={{ borderTop: "1px dashed rgba(59,130,246,0.1)" }} />
              <div className="absolute w-[1px] h-full" style={{ borderLeft: "1px dashed rgba(59,130,246,0.1)" }} />
            </div>

            {/* Sweep Arm */}
            <div
              className="absolute w-[120px] h-[120px] origin-bottom-left left-[50%] top-[50%] pointer-events-none overflow-hidden"
              style={{
                animation: "radar-sweep 4s linear infinite",
                background: "conic-gradient(from 0deg at 0% 100%, rgba(59,130,246,0.25) 0deg, rgba(59,130,246,0) 90deg)"
              }}
            />

            {/* HUD Labels */}
            <div className="absolute top-2 left-3 font-mono text-[9px] text-blue-400/60 select-none tracking-wider pointer-events-none">
              SYS.LOC.NAV // ACTIVE
            </div>
            <div className="absolute top-2 right-3 font-mono text-[9px] text-slate-500 select-none pointer-events-none">
              LAT: {userLocation?.lat?.toFixed(4) || "12.9716"}° N
            </div>
            <div className="absolute bottom-2 left-3 font-mono text-[9px] text-slate-500 select-none pointer-events-none">
              LNG: {userLocation?.lng?.toFixed(4) || "77.6413"}° E
            </div>
            <div className="absolute bottom-2 right-3 font-mono text-[9px] text-blue-400/60 select-none tracking-wider pointer-events-none">
              GRID R: {radiusKm} KM
            </div>

            {/* User pulse */}
            {userLocation && (
              <div
                className="absolute w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center shadow-lg shadow-blue-500/50 cursor-pointer transition-transform duration-300 hover:scale-125 z-30"
                style={{ left: "calc(50% - 12px)", top: "calc(50% - 12px)" }}
                title="Your Location"
              >
                <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-60" />
                <div className="w-2.5 h-2.5 rounded-full bg-white" />
              </div>
            )}

            {/* Pharmacy Pins */}
            {pharmacies.map((p, idx) => {
              const stock = getStockStatus(p.quantity);
              const leftPercent = 20 + ((idx * 27) % 65);
              const topPercent  = 15 + ((idx * 31) % 70);
              const isSelected  = activeMarkerId === p.id || activeMarkerId === p.pharmacyId;

              return (
                <div
                  key={p.id || p.pharmacyId}
                  onClick={() => {
                    const id = p.id || p.pharmacyId;
                    setActiveMarkerId(isSelected ? null : id);
                    if (onSelectPharmacy) onSelectPharmacy(p);
                  }}
                  className={`absolute flex flex-col items-center cursor-pointer z-20 group transition-all duration-300 ${
                    isSelected ? "scale-110" : "hover:scale-105"
                  }`}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                >
                  <MapPin
                    className={`w-7 h-7 drop-shadow-lg transition-colors ${isSelected ? "animate-pulse" : ""}`}
                    style={{ color: isSelected ? "#3b82f6" : stock.color, fill: isSelected ? "#3b82f6" : stock.color }}
                  />
                  <div className="absolute -top-6 bg-slate-900/90 text-white text-[9px] px-1.5 py-0.5 rounded border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {p.pharmacyName || p.name} ({p.distanceKm ? `${p.distanceKm.toFixed(1)}km` : ""})
                  </div>
                </div>
              );
            })}

            {/* Selected Pharmacy Info Overlay */}
            {activeMarkerId && (() => {
              const active = pharmacies.find(
                (p) => p.id === activeMarkerId || p.pharmacyId === activeMarkerId
              );
              if (!active) return null;
              const stock = getStockStatus(active.quantity);

              return (
                <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 backdrop-blur-md border border-slate-800 p-3 rounded-lg text-left shadow-2xl flex justify-between items-center z-40 animate-fade-in-up">
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-1 font-bold text-xs text-white mb-0.5 truncate">
                      {active.pharmacyName || active.name}
                      {active.verified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 fill-emerald-500/10 flex-shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      <span className="truncate">{active.address}</span>
                    </div>
                    <div className="flex gap-2.5 mt-1.5 text-[9px] font-semibold">
                      {active.distanceKm !== undefined && (
                        <span className="text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">
                          🚗 {active.distanceKm.toFixed(1)} km ({active.estimatedMinutes || Math.round(active.distanceKm * 2)} mins)
                        </span>
                      )}
                      {active.quantity !== undefined && (
                        <span
                          className="px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: `${stock.color}15`, color: stock.color }}
                        >
                          📦 Stock: {active.quantity} left
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={getDirectionsUrl(
                      userLocation?.lat,
                      userLocation?.lng,
                      active.latitude,
                      active.longitude,
                      active.name + ", " + active.address + (active.city ? ", " + active.city : "") + (active.state ? ", " + active.state : "") + (active.pincode ? " - " + active.pincode : "")
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-2.5 rounded text-[10px] transition duration-200 whitespace-nowrap self-end"
                  >
                    <Navigation className="w-3 h-3" />
                    Navigate
                  </a>
                </div>
              );
            })()}

            {pharmacies.length === 0 && (
              <div className="text-slate-500 text-xs flex flex-col items-center gap-1">
                <AlertCircle className="w-5 h-5 text-slate-600" />
                <span>No pharmacies in range</span>
              </div>
            )}
          </div>

          {/* Pharmacy List */}
          <div className="w-full md:w-1/3 flex flex-col h-[220px]">
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5 text-left">
              Select Pharmacy to Locate
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[195px] custom-scrollbar">
              {pharmacies.map((p) => {
                const isSelected = activeMarkerId === p.id || activeMarkerId === p.pharmacyId;
                const stock      = getStockStatus(p.quantity);
                return (
                  <button
                    key={p.id || p.pharmacyId}
                    onClick={() => {
                      const id = p.id || p.pharmacyId;
                      setActiveMarkerId(isSelected ? null : id);
                      if (onSelectPharmacy) onSelectPharmacy(p);
                    }}
                    className={`w-full text-left p-2 rounded-lg border text-xs flex justify-between items-center transition-all ${
                      isSelected
                        ? "bg-blue-600/10 border-blue-500 text-white"
                        : "bg-slate-900/40 hover:bg-slate-900/80 border-slate-800 text-slate-300"
                    }`}
                  >
                    <div className="min-w-0 pr-1.5">
                      <div className="font-semibold truncate">{p.pharmacyName || p.name}</div>
                      <div className="text-[9px] text-slate-400 truncate flex items-center gap-1">
                        {p.city || "Nearby"} • {p.distanceKm ? `${p.distanceKm.toFixed(1)} km away` : "Unknown dist"}
                      </div>
                    </div>
                    <span
                      className="text-[9px] px-1.5 py-0.5 rounded-full border whitespace-nowrap"
                      style={{ borderColor: `${stock.color}20`, color: stock.color, backgroundColor: `${stock.color}05` }}
                    >
                      {p.quantity !== undefined ? `${p.quantity} Left` : "Info"}
                    </span>
                  </button>
                );
              })}
              {pharmacies.length === 0 && (
                <div className="text-slate-500 text-xs py-4 text-center">
                  Search a medicine to view local pharmacies on the map.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
