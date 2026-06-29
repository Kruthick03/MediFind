import React, { useState, useEffect } from 'react';
import { getDoctors } from '../../services/api';
import { Search, MapPin, Phone, ShieldCheck, Stethoscope, Heart, Calendar, Building, Sparkles } from 'lucide-react';
import MediMapContainer from '../../components/maps/MediMapContainer';

const DoctorDirectory = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  
  // Default coords for Bengaluru Center
  const [userLocation] = useState({ lat: 12.971598, lng: 77.641296 });

  const loadDoctorsList = async (query = '') => {
    setLoading(true);
    try {
      const data = await getDoctors(query);
      setDoctors(data);
      if (data.length > 0 && !selectedDoctor) {
        setSelectedDoctor(data[0]);
      }
    } catch (err) {
      console.error('Error loading doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorsList();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadDoctorsList(searchQuery);
  };

  // Map doctors list for MediMapContainer component support
  const mapItems = doctors.map(d => ({
    id: d.id,
    latitude: d.latitude,
    longitude: d.longitude,
    name: `${d.name} (${d.specialty})`,
    address: d.address,
    phone: d.phone,
    verified: true,
    rating: 4.8
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in space-y-6">
      
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-500 text-white p-8 md:p-12 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            <Stethoscope className="w-4 h-4" /> Medical Professionals Directory
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none">
            Find Certified Doctors Near You.
          </h1>
          <p className="text-emerald-50 text-sm md:text-base leading-relaxed">
            Locate trusted general practitioners, pediatricians, cardiologists, and other medical specialists to consult and get valid prescriptions.
          </p>
        </div>
      </div>

      {/* Main Content Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Doctor Cards & Search */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', background: 'var(--bg-card)', border: '2px solid var(--border)', padding: '0.625rem', borderRadius: 'var(--radius-lg)', gap: '0.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex-1 relative flex items-center">
              <Search className="absolute left-3 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search doctors by name, specialty, or clinic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent pl-10 pr-4 py-2 text-sm focus:outline-none" style={{ color: 'var(--text-primary)' }}
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-5 rounded-xl transition duration-200"
            >
              Search
            </button>
          </form>

          {/* Doctors List */}
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5rem 0', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-600"></div>
            </div>
          ) : doctors.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', color: 'var(--text-muted)' }} className="space-y-3">
              <Building className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-sm font-semibold">No doctors found matching your query.</p>
              <button onClick={() => { setSearchQuery(''); loadDoctorsList(); }} className="text-xs text-emerald-600 font-bold hover:underline">
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map((doc) => {
                const isSelected = selectedDoctor?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoctor(doc)}
                    className="p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between"
                    style={{
                      background: isSelected ? 'var(--primary-light)' : 'var(--bg-card)',
                      borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                      boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h3 style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                            {doc.name}
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          </h3>
                          <span style={{ display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)', background: 'var(--primary-light)', padding: '0.125rem 0.5rem', borderRadius: '4px' }}>
                            {doc.specialty}
                          </span>
                        </div>
                        <Heart className="w-5 h-5 text-slate-300 hover:text-red-500 transition-colors" />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-slate-400" />
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.clinicName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          <span>{doc.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-slate-400" />
                          <span>{doc.phone}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Available for consultation</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                        View Details →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Right Column: Active Doctor details & Map */}
        <div className="lg:col-span-1 space-y-6">
          {selectedDoctor && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '1.5rem', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)' }}>{selectedDoctor.name}</h2>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{selectedDoctor.specialty}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-slate-400" />
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Clinic</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selectedDoctor.clinicName}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Contact</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selectedDoctor.phone}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Clinic Address</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{selectedDoctor.address}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3" style={{ borderColor: 'var(--border)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700 }}>Clinic Location Map</span>
                <div style={{ height: '220px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
                  <MediMapContainer
                    userLocation={userLocation}
                    pharmacies={mapItems}
                    selectedPharmacyId={selectedDoctor.id}
                    center={{ lat: selectedDoctor.latitude, lng: selectedDoctor.longitude }}
                  />
                </div>
              </div>

              <div style={{ background: 'var(--primary-light)', border: '1px solid rgba(16,185,129,0.2)', padding: '1rem', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <strong className="block font-bold">Prescription Support</strong>
                  <p>Consult this doctor to get verified digital prescriptions. You can upload prescription slips during pharmacy holds to clear restricted medicine regulations.</p>
                </div>
              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default DoctorDirectory;
