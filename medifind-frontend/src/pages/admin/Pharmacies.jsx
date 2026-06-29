import React, { useState, useEffect } from 'react';
import { getPharmacies, createPharmacy, updatePharmacy, deletePharmacy } from '../../services/api';
import { Plus, Trash2, Edit2, Search, Filter, Download, Check, X, RefreshCw, Landmark, Star, Grid, List, MapPin } from 'lucide-react';
import MediMapContainer from '../../components/maps/MediMapContainer';

const Pharmacies = () => {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, ACTIVE, INACTIVE

  // UI layout view state: list, grid, map
  const [viewMode, setViewMode] = useState('grid'); 

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ pharmacyName: '', ownerName: '', phoneNumber: '', address: '', city: '', latitude: '', longitude: '', active: true });

  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getPharmacies();
      setPharmacies(data);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load pharmacy registrations.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pharmacyName || !form.ownerName) return;
    try {
      const payload = {
        name: form.pharmacyName,
        phone: form.phoneNumber,
        address: form.address,
        city: form.city,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
        verified: form.active,
        is24Hour: false
      };

      if (editingId) {
        await updatePharmacy(editingId, payload);
        showMessage('Pharmacy details updated successfully');
      } else {
        await createPharmacy(payload);
        showMessage('Pharmacy registered successfully');
      }
      setForm({ pharmacyName: '', ownerName: '', phoneNumber: '', address: '', city: '', latitude: '', longitude: '', active: true });
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (err) {
      showMessage('Failed to save pharmacy record.', 'danger');
    }
  };

  const handleEditClick = (rec) => {
    setEditingId(rec.id);
    setForm({
      pharmacyName: rec.pharmacyName || rec.name || '',
      ownerName: rec.ownerName || rec.owner?.name || '',
      phoneNumber: rec.phoneNumber || rec.phone || '',
      address: rec.address || '',
      city: rec.city || '',
      latitude: rec.latitude || '',
      longitude: rec.longitude || '',
      active: rec.active !== false && rec.verified !== false
    });
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to remove this pharmacy outlet registration?')) return;
    try {
      await deletePharmacy(id);
      showMessage('Pharmacy registration removed');
      loadData();
    } catch (err) {
      showMessage('Failed to remove pharmacy counter. Dependents may exist.', 'danger');
    }
  };

  const handleStatusToggle = async (rec) => {
    try {
      const isCurrentlyVerified = rec.verified !== false && rec.active !== false;
      const payload = {
        name: rec.name || rec.pharmacyName,
        phone: rec.phone || rec.phoneNumber,
        address: rec.address,
        city: rec.city,
        latitude: rec.latitude,
        longitude: rec.longitude,
        verified: !isCurrentlyVerified,
        is24Hour: rec.is24Hour
      };
      await updatePharmacy(rec.id, payload);
      showMessage(`Pharmacy status changed to ${!isCurrentlyVerified ? 'Verified' : 'Suspended'}`);
      loadData();
    } catch (err) {
      showMessage('Failed to toggle verification status.', 'danger');
    }
  };

  const cities = Array.from(new Set(pharmacies.map(p => p.city).filter(Boolean)));

  const filtered = pharmacies.filter(p => {
    const name = (p.name || p.pharmacyName || '').toLowerCase();
    const city = (p.city || '').toLowerCase();
    const owner = (p.ownerName || p.owner?.name || '').toLowerCase();

    const matchSearch = name.includes(search.toLowerCase()) || 
                        city.includes(search.toLowerCase()) ||
                        owner.includes(search.toLowerCase());

    const matchCity = cityFilter === 'ALL' || p.city === cityFilter;

    const isVerified = p.verified !== false && p.active !== false;
    let matchStatus = true;
    if (statusFilter === 'ACTIVE') matchStatus = isVerified;
    else if (statusFilter === 'INACTIVE') matchStatus = !isVerified;

    return matchSearch && matchCity && matchStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            Pharmacy Registrations
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Verify medical licenses, approve local neighborhood counters, and maintain coordinates index.
          </p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ pharmacyName: '', ownerName: '', phoneNumber: '', address: '', city: '', latitude: '', longitude: '', active: true }); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
          <Plus size={14} /> Add Pharmacy Counter
        </button>
      </div>

      {message.text && (
        <div className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0 }}>
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Form Panel */}
      {showForm && (
        <div className="med-card animate-fade-in" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>
            {editingId ? 'Modify Pharmacy Outlet Registration' : 'Register New Pharmacy Counter'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pharmacy Trade Name</label>
              <input required type="text" className="form-input" value={form.pharmacyName} onChange={e => setForm({...form, pharmacyName: e.target.value})} placeholder="e.g. LifeCare Pharmacy" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Lead Pharmacist / Owner</label>
              <input required type="text" className="form-input" value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})} placeholder="e.g. Dr. B. Sharma" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Contact Telephone</label>
              <input type="text" className="form-input" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} placeholder="e.g. +91 94100 22312" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Shop Address</label>
              <input type="text" className="form-input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="e.g. 2nd Block Cross Road" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Region / City</label>
              <input type="text" className="form-input" value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="e.g. Bengaluru" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: 0 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">GPS Lat</label>
                <input type="number" step="0.000001" className="form-input" value={form.latitude} onChange={e => setForm({...form, latitude: e.target.value})} placeholder="12.97" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">GPS Lng</label>
                <input type="number" step="0.000001" className="form-input" value={form.longitude} onChange={e => setForm({...form, longitude: e.target.value})} placeholder="77.64" />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', gridColumn: '1 / -1' }}>
              <input type="checkbox" id="pVerified" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)' }} />
              <label htmlFor="pVerified" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Approve license parameters on save</label>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">Save Counter</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Control Strip */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '260px' }}>
              <Search size={14} style={{ color: 'var(--text-muted)' }} />
              <input type="text" placeholder="Search by name, owner, city..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
            </div>

            {/* City filter */}
            <select value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '150px' }}>
              <option value="ALL">All Cities</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            {/* Verification filter */}
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '160px' }}>
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Verified</option>
              <option value="INACTIVE">Suspended</option>
            </select>
          </div>

          {/* Layout mode triggers */}
          <div style={{ display: 'flex', gap: '2px', border: '1px solid var(--border)', borderRadius: '8px', padding: '2px', background: 'var(--bg-surface)' }}>
            {[
              { id: 'grid', icon: <Grid size={15} /> },
              { id: 'list', icon: <List size={15} /> },
              { id: 'map', icon: <MapPin size={15} /> }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id)}
                style={{
                  background: viewMode === m.id ? 'var(--bg-card)' : 'transparent',
                  border: 'none',
                  color: viewMode === m.id ? 'var(--primary)' : 'var(--text-secondary)',
                  padding: '0.35rem 0.5rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {m.icon}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Main Layout views */}
      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      ) : (
        <>
          {/* Map view */}
          {viewMode === 'map' && (
            <div className="med-card" style={{ padding: '0.5rem', height: '480px' }}>
              <MediMapContainer 
                userLocation={{ lat: 12.971598, lng: 77.641296 }}
                pharmacies={filtered}
              />
            </div>
          )}

          {/* Grid View */}
          {viewMode === 'grid' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {filtered.map(p => {
                const isVerified = p.verified !== false && p.active !== false;
                return (
                  <div key={p.id} className="med-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Landmark size={18} />
                        </div>
                        <div>
                          <strong style={{ fontSize: '0.95rem', display: 'block', color: 'var(--text-primary)' }}>{p.name || p.pharmacyName}</strong>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.city}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ color: 'var(--text-secondary)' }}><strong>Owner:</strong> {p.ownerName || p.owner?.name || '—'}</div>
                      <div style={{ color: 'var(--text-secondary)' }}><strong>Phone:</strong> {p.phone || p.phoneNumber || '—'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.address}</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid var(--divider)', paddingTop: '0.75rem' }}>
                      <button
                        onClick={() => handleStatusToggle(p)}
                        style={{
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          color: isVerified ? '#059669' : 'var(--danger)',
                          background: isVerified ? '#d1fae5' : 'var(--danger-light)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '9999px'
                        }}
                      >
                        {isVerified ? 'Verified' : 'Suspended'}
                      </button>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button onClick={() => handleEditClick(p)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem' }}><Edit2 size={12} /></button>
                        <button onClick={() => handleDeleteClick(p.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem' }}><Trash2 size={12} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <div className="med-card" style={{ padding: '0.5rem' }}>
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Pharmacy Name</th>
                      <th>Lead Owner</th>
                      <th>Contact Info</th>
                      <th>City/Address</th>
                      <th>License Status</th>
                      <th style={{ textAlign: 'center' }}>ERP Toggles</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const isVerified = p.verified !== false && p.active !== false;
                      return (
                        <tr key={p.id}>
                          <td>
                            <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{p.name || p.pharmacyName}</strong>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ID: {p.id.slice(0, 8)}</span>
                          </td>
                          <td>{p.ownerName || p.owner?.name || '—'}</td>
                          <td>{p.phone || p.phoneNumber || '—'}</td>
                          <td>
                            <span style={{ fontWeight: 600 }}>{p.city}</span>
                            <span style={{ fontSize: '0.72rem', display: 'block', color: 'var(--text-muted)' }}>{p.address}</span>
                          </td>
                          <td>
                            <span style={{ display: 'inline-flex', padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 800, color: isVerified ? '#059669' : 'var(--danger)', background: isVerified ? '#d1fae5' : 'var(--danger-light)' }}>
                              {isVerified ? 'Verified Active' : 'Suspended Inactive'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                              <button onClick={() => handleStatusToggle(p)} className="btn btn-outline btn-sm" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                                {isVerified ? 'Suspend' : 'Approve'}
                              </button>
                              <button onClick={() => handleEditClick(p)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem' }}><Edit2 size={12} /></button>
                              <button onClick={() => handleDeleteClick(p.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem' }}><Trash2 size={12} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              No registered medicine counters align with specified parameter settings.
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default Pharmacies;
