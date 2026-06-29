import React, { useState, useEffect } from 'react';
import { 
  getMedicines, createMedicine, updateMedicine, deleteMedicine,
  getVariants, createVariant, updateVariant, deleteVariant,
  getPharmacies, createPharmacy, updatePharmacy, deletePharmacy,
  getInventories, createInventory, updateInventory, deleteInventory
} from '../services/api';
import { Plus, Trash2, Edit2, Check, X, RefreshCw, Layers, ShieldCheck, Database, Landmark, ClipboardList } from 'lucide-react';

const Admin = ({ embedded = false, initialTab = null }) => {
  const userStr = localStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isOwner = user && user.role === 'PHARMACY_OWNER';

  const [activeTab, setActiveTab] = useState(initialTab || (isOwner ? 'inventories' : 'medicines'));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Lists
  const [medicines, setMedicines] = useState([]);
  const [variants, setVariants] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [inventories, setInventories] = useState([]);

  // Form States (New / Edit)
  const [editingId, setEditingId] = useState(null);

  const [medicineForm, setMedicineForm] = useState({ genericName: '', category: '', description: '' });
  const [variantForm, setVariantForm] = useState({ brandName: '', manufacturer: '', strength: '', dosageForm: '', price: '', medicineMasterId: '' });
  const [pharmacyForm, setPharmacyForm] = useState({ pharmacyName: '', ownerName: '', phoneNumber: '', address: '', city: '', latitude: '', longitude: '', active: true });
  const [inventoryForm, setInventoryForm] = useState({ pharmacyId: isOwner ? user.pharmacyId : '', medicineVariantId: '', quantity: '', price: '', verified: true });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [m, v, p, i] = await Promise.all([
        getMedicines(),
        getVariants(),
        getPharmacies(),
        getInventories()
      ]);
      setMedicines(m);
      setVariants(v);
      setPharmacies(p);
      setInventories(i);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load database records. Ensure the backend is active.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEditClick = (tab, record) => {
    setEditingId(record.id);
    if (tab === 'medicines') {
      setMedicineForm({ genericName: record.genericName, category: record.category, description: record.description || '' });
    } else if (tab === 'variants') {
      setVariantForm({
        brandName: record.brandName,
        manufacturer: record.manufacturer,
        strength: record.strength || '',
        dosageForm: record.form || record.dosageForm || '',
        price: record.price || '',
        // backend exposes 'master' field, also aliased as 'medicineMaster'
        medicineMasterId: record.master?.id || record.medicineMaster?.id || ''
      });
    } else if (tab === 'pharmacies') {
      setPharmacyForm({
        // backend exposes both native (name/phone) and alias (pharmacyName/phoneNumber)
        pharmacyName: record.pharmacyName || record.name || '',
        ownerName: record.ownerName || record.owner?.name || '',
        phoneNumber: record.phoneNumber || record.phone || '',
        address: record.address || '',
        city: record.city || '',
        latitude: record.latitude || '',
        longitude: record.longitude || '',
        active: record.active !== false && record.verified !== false
      });
    } else if (tab === 'inventories') {
      setInventoryForm({
        pharmacyId: record.pharmacy?.id || '',
        medicineVariantId: record.medicineVariant?.id || '',
        quantity: record.quantity || '',
        price: record.price || '',
        verified: record.verified !== false
      });
    }
  };

  const resetForm = (tab) => {
    setEditingId(null);
    if (tab === 'medicines') setMedicineForm({ genericName: '', category: '', description: '' });
    if (tab === 'variants') setVariantForm({ brandName: '', manufacturer: '', strength: '', dosageForm: '', price: '', medicineMasterId: '' });
    if (tab === 'pharmacies') setPharmacyForm({ pharmacyName: '', ownerName: '', phoneNumber: '', address: '', city: '', latitude: '', longitude: '', active: true });
    if (tab === 'inventories') setInventoryForm({ pharmacyId: isOwner ? user.pharmacyId : '', medicineVariantId: '', quantity: '', price: '', verified: true });
  };

  // CRUD Operations
  const handleMedicineSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMedicine(editingId, medicineForm);
        showMessage('Medicine updated successfully!');
      } else {
        await createMedicine(medicineForm);
        showMessage('Medicine created successfully!');
      }
      resetForm('medicines');
      loadData();
    } catch (err) {
      showMessage('Error saving medicine record', 'danger');
    }
  };

  const handleVariantSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...variantForm,
        form: variantForm.dosageForm,
        price: variantForm.price ? parseFloat(variantForm.price) : null,
        // backend JPA field is 'master', not 'medicineMaster'
        master: { id: variantForm.medicineMasterId }
      };
      if (editingId) {
        await updateVariant(editingId, payload);
        showMessage('Variant updated successfully!');
      } else {
        await createVariant(payload);
        showMessage('Variant created successfully!');
      }
      resetForm('variants');
      loadData();
    } catch (err) {
      showMessage('Error saving variant record', 'danger');
    }
  };

  const handlePharmacySubmit = async (e) => {
    e.preventDefault();
    try {
      // Map frontend field names back to backend entity field names
      const payload = {
        name: pharmacyForm.pharmacyName,
        phone: pharmacyForm.phoneNumber,
        address: pharmacyForm.address,
        city: pharmacyForm.city,
        latitude: pharmacyForm.latitude ? parseFloat(pharmacyForm.latitude) : null,
        longitude: pharmacyForm.longitude ? parseFloat(pharmacyForm.longitude) : null,
        verified: pharmacyForm.active,
        is24Hour: false
      };
      if (editingId) {
        await updatePharmacy(editingId, payload);
        showMessage('Pharmacy updated successfully!');
      } else {
        await createPharmacy(payload);
        showMessage('Pharmacy created successfully!');
      }
      resetForm('pharmacies');
      loadData();
    } catch (err) {
      showMessage('Error saving pharmacy record', 'danger');
    }
  };

  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        // IDs are UUIDs (strings), NOT integers — do NOT parseInt
        pharmacy: { id: inventoryForm.pharmacyId },
        medicineVariant: { id: inventoryForm.medicineVariantId },
        quantity: parseInt(inventoryForm.quantity),
        price: parseFloat(inventoryForm.price),
        verified: inventoryForm.verified,
        lastUpdated: new Date().toISOString().slice(0, 19),
        verifiedAt: inventoryForm.verified ? new Date().toISOString().slice(0, 19) : null
      };
      if (editingId) {
        await updateInventory(editingId, payload);
        showMessage('Inventory updated successfully!');
      } else {
        await createInventory(payload);
        showMessage('Inventory created successfully!');
      }
      resetForm('inventories');
      loadData();
    } catch (err) {
      showMessage('Error saving inventory record', 'danger');
    }
  };

  const handleDelete = async (tab, id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      if (tab === 'medicines') await deleteMedicine(id);
      if (tab === 'variants') await deleteVariant(id);
      if (tab === 'pharmacies') await deletePharmacy(id);
      if (tab === 'inventories') await deleteInventory(id);
      showMessage('Record deleted successfully');
      loadData();
    } catch (err) {
      showMessage('Failed to delete record. Ensure no active dependencies exist.', 'danger');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '0.5rem 0' }}>
      
      {/* Header */}
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="dashboard-title">
              Database <span style={{ color: 'var(--primary)' }}>Catalog Control</span>
            </h1>
            <p className="dashboard-subtitle">Configure local medicines, variants, stores, and inventory stocks.</p>
          </div>
          <button 
            onClick={loadData} 
            className="btn btn-outline" 
            style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Reload Catalog</span>
          </button>
        </div>
      )}

      {/* Message Banner */}
      {message.text && (
        <div 
          className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`}
          style={{ margin: 0 }}
        >
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '2px', flexWrap: 'wrap' }}>
        {['medicines', 'variants', 'pharmacies', 'inventories']
          .filter(tab => !isOwner || tab === 'inventories')
          .map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); resetForm(tab); }}
              className="btn btn-sm"
              style={{
                background: 'none',
                border: 'none',
                borderBottom: activeTab === tab ? '2.5px solid var(--primary)' : '2.5px solid transparent',
                color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: '700',
                cursor: 'pointer',
                textTransform: 'capitalize',
                padding: '0.75rem 1.25rem',
                borderRadius: '0'
              }}
            >
              {tab}
            </button>
          ))}
      </div>

      {/* Dashboard Body Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }}>
        
        {/* Table List View */}
        <div className="med-card" style={{ padding: '0.5rem' }}>
          {loading ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ margin: '0 auto 1rem auto' }}></div>
              <span>Syncing database records...</span>
            </div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {activeTab === 'medicines' && (
                      <>
                        <th>Generic Name</th>
                        <th>Category</th>
                        <th>Composition / Info</th>
                      </>
                    )}
                    {activeTab === 'variants' && (
                      <>
                        <th>Brand Name</th>
                        <th>Manufacturer</th>
                        <th>Strength</th>
                        <th>Dosage</th>
                        <th>Generic Master</th>
                      </>
                    )}
                    {activeTab === 'pharmacies' && (
                      <>
                        <th>Pharmacy Name</th>
                        <th>Owner</th>
                        <th>Phone</th>
                        <th>City / Address</th>
                        <th>Status</th>
                      </>
                    )}
                    {activeTab === 'inventories' && (
                      <>
                        <th>Pharmacy</th>
                        <th>Variant</th>
                        <th>Stock</th>
                        <th>Price</th>
                        <th>Verified</th>
                      </>
                    )}
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTab === 'medicines' && medicines.map(rec => (
                    <tr key={rec.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.7rem', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(rec.id).slice(0, 8)}…</td>
                      <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{rec.genericName}</td>
                      <td>
                        <span style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600' }}>
                          {rec.category}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {rec.description}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                          <button onClick={() => handleEditClick('medicines', rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Edit2 size={13} /></button>
                          <button onClick={() => handleDelete('medicines', rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'variants' && variants.map(rec => (
                    <tr key={rec.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{String(rec.id).slice(0, 8)}…</td>
                      <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{rec.brandName}</td>
                      <td>{rec.manufacturer}</td>
                      <td>{rec.strength}</td>
                      <td>{rec.form || rec.dosageForm}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: '600' }}>{rec.master?.genericName || rec.medicineMaster?.genericName || 'N/A'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                          <button onClick={() => handleEditClick('variants', rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Edit2 size={13} /></button>
                          <button onClick={() => handleDelete('variants', rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'pharmacies' && pharmacies.map(rec => (
                    <tr key={rec.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{String(rec.id).slice(0, 8)}…</td>
                      <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{rec.pharmacyName || rec.name}</td>
                      <td>{rec.ownerName || rec.owner?.name || '—'}</td>
                      <td>{rec.phoneNumber || rec.phone}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{rec.address}{rec.city ? `, ${rec.city}` : ''}</td>
                      <td>
                        <span className={`stock-badge ${(rec.active || rec.verified) ? 'instock' : 'outstock'}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.72rem' }}>
                          {(rec.active || rec.verified) ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                          <button onClick={() => handleEditClick('pharmacies', rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Edit2 size={13} /></button>
                          <button onClick={() => handleDelete('pharmacies', rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {activeTab === 'inventories' && inventories
                    .filter(rec => !isOwner || rec.pharmacy?.id == user.pharmacyId)
                    .map(rec => (
                      <tr key={rec.id}>
                        <td style={{ color: 'var(--text-muted)' }}>{rec.id}</td>
                        <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{rec.pharmacy?.pharmacyName || 'N/A'}</td>
                        <td>{rec.medicineVariant?.brandName || 'N/A'} ({rec.medicineVariant?.strength})</td>
                        <td style={{ fontWeight: '700', color: rec.quantity <= 10 ? 'var(--warning)' : 'var(--text-primary)' }}>
                          {rec.quantity}
                        </td>
                        <td style={{ color: 'var(--primary-dark)', fontWeight: '600' }}>₹{rec.price?.toFixed(2)}</td>
                        <td>
                          <span className={`stock-badge ${rec.verified ? 'instock' : 'lowstock'}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.72rem' }}>
                            {rec.verified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                            <button onClick={() => handleEditClick('inventories', rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Edit2 size={13} /></button>
                            <button onClick={() => handleDelete('inventories', rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem', borderRadius: '6px' }}><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {!loading && ((activeTab === 'medicines' && medicines.length === 0) || (activeTab === 'variants' && variants.length === 0) || (activeTab === 'pharmacies' && pharmacies.length === 0) || (activeTab === 'inventories' && inventories.length === 0)) && (
                    <tr>
                      <td colSpan="10" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No catalog records found in this table. Use the panel on the right to add records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Input Form Panel */}
        <div className="med-card">
          <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {activeTab === 'medicines' && <Database size={20} style={{ color: 'var(--primary)' }} />}
            {activeTab === 'variants' && <Layers size={20} style={{ color: 'var(--primary)' }} />}
            {activeTab === 'pharmacies' && <Landmark size={20} style={{ color: 'var(--success)' }} />}
            {activeTab === 'inventories' && <ClipboardList size={20} style={{ color: 'var(--primary)' }} />}
            <span>{editingId ? 'Edit' : 'Add New'} {activeTab.slice(0, -1)}</span>
          </h3>

          {/* Form for MedicineMaster */}
          {activeTab === 'medicines' && (
            <form onSubmit={handleMedicineSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Generic Name</label>
                <input required type="text" className="form-input" value={medicineForm.genericName} onChange={e => setMedicineForm({ ...medicineForm, genericName: e.target.value })} placeholder="e.g. Paracetamol" />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input required type="text" className="form-input" value={medicineForm.category} onChange={e => setMedicineForm({ ...medicineForm, category: e.target.value })} placeholder="e.g. Analgesic" />
              </div>
              <div className="form-group">
                <label className="form-label">Description composition</label>
                <textarea rows="3" className="form-textarea" value={medicineForm.description} onChange={e => setMedicineForm({ ...medicineForm, description: e.target.value })} placeholder="Details on composition..." />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Record</button>
                {editingId && <button type="button" onClick={() => resetForm('medicines')} className="btn btn-outline">Cancel</button>}
              </div>
            </form>
          )}

          {/* Form for MedicineVariant */}
          {activeTab === 'variants' && (
            <form onSubmit={handleVariantSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Brand Name</label>
                <input required type="text" className="form-input" value={variantForm.brandName} onChange={e => setVariantForm({ ...variantForm, brandName: e.target.value })} placeholder="e.g. Dolo 650" />
              </div>
              <div className="form-group">
                <label className="form-label">Manufacturer</label>
                <input required type="text" className="form-input" value={variantForm.manufacturer} onChange={e => setVariantForm({ ...variantForm, manufacturer: e.target.value })} placeholder="e.g. Micro Labs" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Strength</label>
                  <input type="text" className="form-input" value={variantForm.strength} onChange={e => setVariantForm({ ...variantForm, strength: e.target.value })} placeholder="e.g. 650mg" />
                </div>
                <div className="form-group">
                  <label className="form-label">Dosage Form</label>
                  <input type="text" className="form-input" value={variantForm.dosageForm} onChange={e => setVariantForm({ ...variantForm, dosageForm: e.target.value })} placeholder="e.g. Tablet" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Price (MSRP)</label>
                <input type="number" step="0.01" className="form-input" value={variantForm.price} onChange={e => setVariantForm({ ...variantForm, price: e.target.value })} placeholder="e.g. 18.5" />
              </div>
              <div className="form-group">
                <label className="form-label">Medicine Master (Generic)</label>
                <select required className="form-select" value={variantForm.medicineMasterId} onChange={e => setVariantForm({ ...variantForm, medicineMasterId: e.target.value })}>
                  <option value="">Select Generic Medicine</option>
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>{m.genericName} (ID: {m.id})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Record</button>
                {editingId && <button type="button" onClick={() => resetForm('variants')} className="btn btn-outline">Cancel</button>}
              </div>
            </form>
          )}

          {/* Form for Pharmacy */}
          {activeTab === 'pharmacies' && (
            <form onSubmit={handlePharmacySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Pharmacy Name</label>
                <input required type="text" className="form-input" value={pharmacyForm.pharmacyName} onChange={e => setPharmacyForm({ ...pharmacyForm, pharmacyName: e.target.value })} placeholder="e.g. ABC Medicals" />
              </div>
              <div className="form-group">
                <label className="form-label">Owner Name</label>
                <input required type="text" className="form-input" value={pharmacyForm.ownerName} onChange={e => setPharmacyForm({ ...pharmacyForm, ownerName: e.target.value })} placeholder="e.g. Ramesh Kumar" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-input" value={pharmacyForm.phoneNumber} onChange={e => setPharmacyForm({ ...pharmacyForm, phoneNumber: e.target.value })} placeholder="e.g. 9876543210" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input type="text" className="form-input" value={pharmacyForm.address} onChange={e => setPharmacyForm({ ...pharmacyForm, address: e.target.value })} placeholder="e.g. Main Street" />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input type="text" className="form-input" value={pharmacyForm.city} onChange={e => setPharmacyForm({ ...pharmacyForm, city: e.target.value })} placeholder="e.g. Erode" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Latitude</label>
                  <input type="number" step="0.000001" className="form-input" value={pharmacyForm.latitude} onChange={e => setPharmacyForm({ ...pharmacyForm, latitude: e.target.value })} placeholder="e.g. 11.34" />
                </div>
                <div className="form-group">
                  <label className="form-label">Longitude</label>
                  <input type="number" step="0.000001" className="form-input" value={pharmacyForm.longitude} onChange={e => setPharmacyForm({ ...pharmacyForm, longitude: e.target.value })} placeholder="e.g. 77.71" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
                <input type="checkbox" id="active" checked={pharmacyForm.active} onChange={e => setPharmacyForm({ ...pharmacyForm, active: e.target.checked })} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)' }} />
                <label htmlFor="active" style={{ fontSize: '0.9rem', cursor: 'pointer', fontWeight: '500', color: 'var(--text-primary)' }}>Active Outlet</label>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Record</button>
                {editingId && <button type="button" onClick={() => resetForm('pharmacies')} className="btn btn-outline">Cancel</button>}
              </div>
            </form>
          )}

          {/* Form for Inventory */}
          {activeTab === 'inventories' && (
            <form onSubmit={handleInventorySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Pharmacy Outlet</label>
                {isOwner ? (
                  <input 
                    disabled 
                    type="text" 
                    className="form-input" 
                    style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }} 
                    value={pharmacies.find(p => p.id == user.pharmacyId)?.pharmacyName || 'Your Assigned Pharmacy'} 
                  />
                ) : (
                  <select required className="form-select" value={inventoryForm.pharmacyId} onChange={e => setInventoryForm({ ...inventoryForm, pharmacyId: e.target.value })}>
                    <option value="">Select Pharmacy</option>
                    {pharmacies.map(p => (
                      <option key={p.id} value={p.id}>{p.pharmacyName}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Medicine Variant</label>
                <select required className="form-select" value={inventoryForm.medicineVariantId} onChange={e => setInventoryForm({ ...inventoryForm, medicineVariantId: e.target.value })}>
                  <option value="">Select Variant (Brand)</option>
                  {variants.map(v => (
                    <option key={v.id} value={v.id}>{v.brandName} ({v.strength})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input required type="number" className="form-input" value={inventoryForm.quantity} onChange={e => setInventoryForm({ ...inventoryForm, quantity: e.target.value })} placeholder="e.g. 50" />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit Price</label>
                  <input required type="number" step="0.01" className="form-input" value={inventoryForm.price} onChange={e => setInventoryForm({ ...inventoryForm, price: e.target.value })} placeholder="e.g. 18.5" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
                <input type="checkbox" id="verified" checked={inventoryForm.verified} onChange={e => setInventoryForm({ ...inventoryForm, verified: e.target.checked })} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)' }} />
                <label htmlFor="verified" style={{ fontSize: '0.9rem', cursor: 'pointer', fontWeight: '500', color: 'var(--text-primary)' }}>Inventory Verified</label>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Record</button>
                {editingId && <button type="button" onClick={() => resetForm('inventories')} className="btn btn-outline">Cancel</button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
