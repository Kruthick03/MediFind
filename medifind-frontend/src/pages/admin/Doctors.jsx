import React, { useState, useEffect } from 'react';
import { getDoctors, createDoctor, updateDoctor, deleteDoctor } from '../../services/api';
import { Stethoscope, Search, Plus, Edit2, Trash2, CheckCircle, Ban, RefreshCw, X, ShieldCheck } from 'lucide-react';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  
  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    clinicName: '',
    address: '',
    latitude: 12.971598,
    longitude: 77.641296,
    phone: '',
    active: true
  });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getDoctors();
      setDoctors(data);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load doctors from backend.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      specialty: 'General Physician',
      clinicName: '',
      address: '',
      latitude: 12.971598,
      longitude: 77.641296,
      phone: '',
      active: true
    });
    setEditingId(null);
    setShowModal(true);
  };

  const handleOpenEdit = (doc) => {
    setFormData({
      name: doc.name,
      specialty: doc.specialty,
      clinicName: doc.clinicName,
      address: doc.address,
      latitude: doc.latitude,
      longitude: doc.longitude,
      phone: doc.phone,
      active: doc.active
    });
    setEditingId(doc.id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoctor(editingId, formData);
        showMessage('Doctor record updated successfully.');
      } else {
        await createDoctor(formData);
        showMessage('New Doctor added to directory successfully.');
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      console.error(err);
      showMessage('Failed to save doctor details. Check inputs.', 'danger');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to deactivate ${name}?`)) {
      try {
        await deleteDoctor(id);
        showMessage(`${name} has been deactivated.`);
        loadData();
      } catch (err) {
        console.error(err);
        showMessage('Failed to deactivate doctor.', 'danger');
      }
    }
  };

  const filtered = doctors.filter(d => {
    const term = search.toLowerCase();
    return (d.name || '').toLowerCase().includes(term) ||
           (d.specialty || '').toLowerCase().includes(term) ||
           (d.clinicName || '').toLowerCase().includes(term);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Stethoscope className="text-emerald-500" /> Doctors Directory Management
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Register certified medical professionals, update specialties, and configure clinic geolocation markers.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleOpenAdd} className="btn bg-emerald-600 hover:bg-emerald-500 text-white font-bold" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Plus size={14} /> Add Doctor
          </button>
          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Sync
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0 }}>
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Control Strip */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '320px' }}>
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search by name, specialty, clinic..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
          </div>
        </div>
      </div>

      {/* Grid of Doctor Cards */}
      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(doc => (
            <div key={doc.id} className="med-card animate-fade-in" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Stethoscope size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1rem', display: 'block', color: 'var(--text-primary)' }}>{doc.name}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{doc.specialty}</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.4rem', borderRadius: '4px', background: doc.active ? '#d1fae5' : 'var(--danger-light)', color: doc.active ? '#059669' : 'var(--danger)', fontWeight: 800 }}>
                  {doc.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                <div><strong>Clinic:</strong> {doc.clinicName}</div>
                <div><strong>Phone:</strong> {doc.phone}</div>
                <div><strong>Address:</strong> {doc.address}</div>
                <div><strong>Location:</strong> {doc.latitude?.toFixed(5)}, {doc.longitude?.toFixed(5)}</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', borderTop: '1px solid var(--divider)', paddingTop: '0.75rem' }}>
                <button
                  onClick={() => handleOpenEdit(doc)}
                  className="btn btn-outline"
                  style={{ flex: 1, justifyContent: 'center', fontSize: '0.78rem', padding: '0.4rem' }}
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(doc.id, doc.name)}
                  className="btn btn-outline"
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    padding: '0.4rem',
                    borderColor: 'var(--danger)',
                    color: 'var(--danger)',
                    background: 'none'
                  }}
                  disabled={!doc.active}
                >
                  <Ban size={12} /> Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', p: '1rem' }}>
          <div className="med-card" style={{ maxWidth: '500px', width: '100%', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <X size={18} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              {editingId ? 'Edit Doctor Record' : 'Register New Doctor'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Dr. Jane Doe" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Specialty</label>
                <input type="text" value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})} placeholder="e.g. Cardiologist" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Clinic Name</label>
                <input type="text" value={formData.clinicName} onChange={e => setFormData({...formData, clinicName: e.target.value})} placeholder="e.g. Care Point Clinic" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Phone Number</label>
                <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="e.g. 9886012345" required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Clinic Address</label>
                <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Full street address..." required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%', minHeight: '60px' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Latitude</label>
                  <input type="number" step="any" value={formData.latitude} onChange={e => setFormData({...formData, latitude: parseFloat(e.target.value) || 0})} required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Longitude</label>
                  <input type="number" step="any" value={formData.longitude} onChange={e => setFormData({...formData, longitude: parseFloat(e.target.value) || 0})} required className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '6px', width: '100%' }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input type="checkbox" id="activeCheck" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} />
                <label htmlFor="activeCheck" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Doctor Active / Available</label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" className="btn bg-emerald-600 hover:bg-emerald-500 text-white font-bold" style={{ flex: 1, justifyContent: 'center' }}>
                  {editingId ? 'Save Changes' : 'Register Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctors;
