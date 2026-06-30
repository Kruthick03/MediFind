import React, { useState, useEffect } from 'react';
import { getInventories, updateInventory, createInventory, deleteInventory, getPharmacies, getVariants } from '../services/api';
import { Edit2, Trash2, Plus, RefreshCw, Package, Check, ClipboardList } from 'lucide-react';

const InventoryManagement = () => {
  const userStr = sessionStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isOwner = user && user.role === 'PHARMACY_OWNER';

  const [inventories, setInventories] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Form States
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ pharmacyId: isOwner ? user.pharmacyId : '', medicineVariantId: '', quantity: '', price: '', verified: true });

  const loadData = async () => {
    setLoading(true);
    try {
      const [inv, ph, vr] = await Promise.all([
        getInventories(),
        getPharmacies(),
        getVariants()
      ]);
      setInventories(isOwner ? inv.filter(i => i.pharmacy?.id === user.pharmacyId) : inv);
      setPharmacies(ph);
      setVariants(vr);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEditClick = (record) => {
    setEditingId(record.id);
    setForm({
      pharmacyId: record.pharmacy?.id || '',
      medicineVariantId: record.medicineVariant?.id || '',
      quantity: record.quantity || '',
      price: record.price || '',
      verified: record.verified !== false
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    // Client-side validation
    if (!form.pharmacyId) {
      setSaveError('Please select a pharmacy.');
      return;
    }
    if (!form.medicineVariantId) {
      setSaveError('Please select a medicine variant.');
      return;
    }
    if (!form.quantity || isNaN(parseInt(form.quantity)) || parseInt(form.quantity) < 0) {
      setSaveError('Please enter a valid quantity (0 or more).');
      return;
    }
    if (!form.price || isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) {
      setSaveError('Please enter a valid price.');
      return;
    }

    try {
      const payload = {
        pharmacy: { id: form.pharmacyId },
        medicineVariant: { id: form.medicineVariantId },
        quantity: parseInt(form.quantity),
        price: parseFloat(form.price),
        verified: form.verified,
        lastUpdated: new Date().toISOString().slice(0, 19),
        verifiedAt: form.verified ? new Date().toISOString().slice(0, 19) : null
      };

      if (editingId) {
        await updateInventory(editingId, payload);
      } else {
        await createInventory(payload);
      }
      setEditingId(null);
      setForm({ pharmacyId: isOwner ? user.pharmacyId : '', medicineVariantId: '', quantity: '', price: '', verified: true });
      setSaveSuccess(editingId ? 'Inventory record updated successfully.' : 'Inventory record created successfully.');
      setTimeout(() => setSaveSuccess(''), 4000);
      loadData();
    } catch (err) {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      if (status === 401) {
        setSaveError('Your session has expired. Please log in again.');
      } else if (status === 403) {
        setSaveError('Access denied. You do not have permission to modify this inventory record.');
      } else if (status === 404) {
        setSaveError(serverMsg || 'Inventory record or related entity not found.');
      } else if (status === 409) {
        setSaveError(serverMsg || 'A stock entry for this medicine in this pharmacy already exists. Use the edit button to update the existing record.');
      } else if (status === 422) {
        setSaveError(serverMsg || 'Please select a valid Pharmacy and Medicine before saving.');
      } else if (status === 500) {
        setSaveError('A server error occurred. Please try again or contact support.');
      } else {
        setSaveError('Failed to save: ' + (serverMsg || err.message || 'Unknown error'));
      }
    }
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Delete this stock record?')) return;
    setSaveError('');
    setSaveSuccess('');
    try {
      await deleteInventory(id);
      setSaveSuccess('Inventory record deleted successfully.');
      setTimeout(() => setSaveSuccess(''), 4000);
      loadData();
    } catch (err) {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      if (status === 403) {
        setSaveError('Access denied. You do not have permission to delete this inventory record.');
      } else if (status === 404) {
        setSaveError(serverMsg || 'Record not found - it may have already been deleted.');
      } else {
        setSaveError('Error deleting record: ' + (serverMsg || err.message));
      }
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>

      {/* Feedback banners */}
      {saveError && (
        <div style={{
          background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: '12px', padding: '0.85rem 1.2rem', marginBottom: '1.25rem',
          color: '#FCA5A5', fontSize: '0.88rem', display: 'flex', alignItems: 'flex-start',
          gap: '0.6rem', lineHeight: 1.5
        }}>
          <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>⚠️</span>
          <span style={{ flex: 1 }}>{saveError}</span>
          <button onClick={() => setSaveError('')} style={{ background: 'none', border: 'none', color: '#FCA5A5', cursor: 'pointer', fontSize: '1rem', flexShrink: 0 }}>✕</button>
        </div>
      )}
      {saveSuccess && (
        <div style={{
          background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)',
          borderRadius: '12px', padding: '0.85rem 1.2rem', marginBottom: '1.25rem',
          color: '#6EE7B7', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.6rem'
        }}>
          <span>✅</span> {saveSuccess}
        </div>
      )}

      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="dashboard-title">
            Manage <span style={{ color: 'var(--primary)' }}>Inventory</span>
          </h2>
          <p className="dashboard-subtitle">Update store quantities, adjust rates, and confirm verified stock feeds.</p>
        </div>
        <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Sync Stock Data</span>
        </button>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          
          {/* Inventory Form Card */}
          <div className="med-card">
            <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={20} style={{ color: 'var(--primary)' }} />
              <span>{editingId ? 'Edit Stock Record' : 'Record New Stock'}</span>
            </h3>
            
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              
              {!isOwner && (
                <div className="form-group">
                  <label className="form-label">Pharmacy Partner</label>
                  <select 
                    required 
                    className="form-select" 
                    value={form.pharmacyId} 
                    onChange={e => setForm({ ...form, pharmacyId: e.target.value })}
                  >
                    <option value="">Select Pharmacy</option>
                    {pharmacies.map(p => <option key={p.id} value={p.id}>{p.pharmacyName}</option>)}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Medicine Variant (Brand)</label>
                <select 
                  required 
                  className="form-select" 
                  value={form.medicineVariantId} 
                  onChange={e => setForm({ ...form, medicineVariantId: e.target.value })}
                >
                  <option value="">Select Branded Variant</option>
                  {variants.map(v => <option key={v.id} value={v.id}>{v.brandName} {v.strength} ({v.manufacturer})</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Stock Quantity Available</label>
                <input 
                  required 
                  type="number" 
                  min="0" 
                  placeholder="e.g. 100" 
                  className="form-input" 
                  value={form.quantity} 
                  onChange={e => setForm({ ...form, quantity: e.target.value })} 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Unit Price (₹)</label>
                <input 
                  required 
                  type="number" 
                  step="0.01" 
                  min="0" 
                  placeholder="e.g. 29.50" 
                  className="form-input" 
                  value={form.price} 
                  onChange={e => setForm({ ...form, price: e.target.value })} 
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
                <input 
                  type="checkbox" 
                  id="verified-stock" 
                  checked={form.verified} 
                  onChange={e => setForm({ ...form, verified: e.target.checked })} 
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)' }} 
                />
                <label htmlFor="verified-stock" style={{ fontSize: '0.9rem', cursor: 'pointer', fontWeight: '500', color: 'var(--text-primary)' }}>
                  Mark Inventory as Verified
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  <Plus size={16} />
                  <span>{editingId ? 'Save Adjustment' : 'Register Stock'}</span>
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    onClick={() => {
                      setEditingId(null);
                      setForm({ pharmacyId: isOwner ? user.pharmacyId : '', medicineVariantId: '', quantity: '', price: '', verified: true });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List Card */}
          <div className="med-card">
            <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardList size={20} style={{ color: 'var(--success)' }} />
              <span>Active Stock Feeds</span>
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', maxHeight: '480px', overflowY: 'auto', paddingRight: '4px' }}>
              {inventories.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No stock feeds recorded. Add some items using the form.
                </div>
              ) : (
                inventories.map(inv => {
                  let stockClass = 'instock';
                  let stockText = `${inv.quantity} units`;
                  if (inv.quantity === 0) {
                    stockClass = 'outstock';
                    stockText = 'Out of Stock';
                  } else if (inv.quantity <= 10) {
                    stockClass = 'lowstock';
                    stockText = `Low (${inv.quantity})`;
                  }

                  return (
                    <div 
                      key={inv.id} 
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        background: 'var(--bg-surface)', 
                        border: '1px solid var(--divider)', 
                        padding: '1rem', 
                        borderRadius: '12px',
                        transition: 'var(--transition)'
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1, paddingRight: '0.5rem' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {inv.medicineVariant?.brandName} {inv.medicineVariant?.strength}
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                          <span className={`stock-badge ${stockClass}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.72rem' }}>
                            {stockText}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>
                            ₹{inv.price?.toFixed(2)}/unit
                          </span>
                        </div>
                        {!isOwner && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            {inv.pharmacy?.pharmacyName}
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                        <button 
                          onClick={() => handleEditClick(inv)} 
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.4rem', borderRadius: '6px' }}
                          title="Edit stock details"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(inv.id)} 
                          className="btn btn-danger btn-sm"
                          style={{ padding: '0.4rem', borderRadius: '6px' }}
                          title="Delete stock record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
