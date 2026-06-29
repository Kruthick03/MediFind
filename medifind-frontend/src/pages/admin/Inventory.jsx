import React, { useState, useEffect } from 'react';
import { getInventories, updateInventory, createInventory, deleteInventory, getPharmacies, getVariants } from '../../services/api';
import { Plus, Trash2, Edit2, Search, Filter, Download, Check, X, RefreshCw, Package, ClipboardList, CheckCircle } from 'lucide-react';

const Inventory = () => {
  const [inventories, setInventories] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('ALL'); // ALL, LOW, OUT
  const [pharmacyFilter, setPharmacyFilter] = useState('ALL');

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ pharmacyId: '', medicineVariantId: '', quantity: '', price: '', verified: true });

  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [inv, ph, vr] = await Promise.all([
        getInventories(),
        getPharmacies(),
        getVariants()
      ]);
      setInventories(inv);
      setPharmacies(ph);
      setVariants(vr);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load inventory logs.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pharmacyId || !form.medicineVariantId || form.quantity === '' || !form.price) return;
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
        showMessage('Stock record updated successfully');
      } else {
        await createInventory(payload);
        showMessage('Stock record created successfully');
      }
      setForm({ pharmacyId: '', medicineVariantId: '', quantity: '', price: '', verified: true });
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (err) {
      showMessage('Error saving inventory details: ' + err.message, 'danger');
    }
  };

  const handleEditClick = (rec) => {
    setEditingId(rec.id);
    setForm({
      pharmacyId: rec.pharmacy?.id || '',
      medicineVariantId: rec.medicineVariant?.id || '',
      quantity: rec.quantity || '',
      price: rec.price || '',
      verified: rec.verified !== false
    });
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Delete this stock record?')) return;
    try {
      await deleteInventory(id);
      showMessage('Stock record deleted');
      loadData();
    } catch (err) {
      showMessage('Failed to delete stock record: ' + err.message, 'danger');
    }
  };

  const handleVerifyToggle = async (rec) => {
    try {
      const payload = {
        pharmacy: { id: rec.pharmacy?.id },
        medicineVariant: { id: rec.medicineVariant?.id },
        quantity: rec.quantity,
        price: rec.price,
        verified: !rec.verified,
        lastUpdated: new Date().toISOString().slice(0, 19),
        verifiedAt: !rec.verified ? new Date().toISOString().slice(0, 19) : null
      };
      await updateInventory(rec.id, payload);
      showMessage(`Stock entry ${!rec.verified ? 'verified' : 'unverified'} successfully`);
      loadData();
    } catch (err) {
      showMessage('Failed to verify stock: ' + err.message, 'danger');
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    let headers = "ID,Pharmacy,Variant,Brand,Quantity,Price,Verified\n";
    let rows = inventories.map(i => `"${i.id}","${i.pharmacy?.pharmacyName || 'N/A'}","${i.medicineVariant?.id || ''}","${i.medicineVariant?.brandName || 'N/A'}",${i.quantity || 0},${i.price || 0},${i.verified ? 'TRUE' : 'FALSE'}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `medifind_inventory_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = inventories.filter(i => {
    const brandName = (i.medicineVariant?.brandName || '').toLowerCase();
    const pharmName = (i.pharmacy?.pharmacyName || '').toLowerCase();
    const genericName = (i.medicineVariant?.master?.genericName || i.medicineVariant?.medicineMaster?.genericName || '').toLowerCase();
    
    const matchSearch = brandName.includes(search.toLowerCase()) || 
                        pharmName.includes(search.toLowerCase()) ||
                        genericName.includes(search.toLowerCase());

    const matchPharmacy = pharmacyFilter === 'ALL' || i.pharmacy?.id === pharmacyFilter;

    let matchStock = true;
    if (stockFilter === 'LOW') matchStock = i.quantity <= 10 && i.quantity > 0;
    else if (stockFilter === 'OUT') matchStock = i.quantity === 0;

    return matchSearch && matchPharmacy && matchStock;
  });

  // Calculate metrics
  const totalStockVal = filtered.reduce((acc, curr) => acc + (curr.quantity * (curr.price || 0)), 0);
  const totalItemsCount = filtered.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            Warehouse Inventory Control
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            System-wide stock levels, retail pricing tables, and live pharmacy sync feeds.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ pharmacyId: '', medicineVariantId: '', quantity: '', price: '', verified: true }); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Plus size={14} /> Add Stock Feed
          </button>
          <button onClick={handleExportCSV} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0 }}>
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{filtered.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Stock Lines</div>
          </div>
          <Package size={22} style={{ color: 'var(--primary)' }} />
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{totalItemsCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cumulative Units</div>
          </div>
          <ClipboardList size={22} style={{ color: 'var(--success)' }} />
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹{totalStockVal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Asset Valuation</div>
          </div>
          <strong style={{ fontSize: '1.25rem', color: 'var(--primary-dark)' }}>₹</strong>
        </div>
      </div>

      {/* Form Panel */}
      {showForm && (
        <div className="med-card animate-fade-in" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>
            {editingId ? 'Modify Inventory Listing' : 'Add Stock Line Entry'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pharmacy Outlet</label>
              <select required className="form-select" value={form.pharmacyId} onChange={e => setForm({...form, pharmacyId: e.target.value})}>
                <option value="">Choose Store Outlet</option>
                {pharmacies.map(p => (
                  <option key={p.id} value={p.id}>{p.pharmacyName}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Medicine Variant</label>
              <select required className="form-select" value={form.medicineVariantId} onChange={e => setForm({...form, medicineVariantId: e.target.value})}>
                <option value="">Choose Branded Variant</option>
                {variants.map(v => (
                  <option key={v.id} value={v.id}>{v.brandName} ({v.strength})</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Available Drawer Count</label>
              <input required type="number" min="0" className="form-input" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="e.g. 250" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Retail Price per Unit (₹)</label>
              <input required type="number" step="0.01" min="0.01" className="form-input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="e.g. 12.00" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', gridColumn: '1 / -1' }}>
              <input type="checkbox" id="vCheck" checked={form.verified} onChange={e => setForm({...form, verified: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)' }} />
              <label htmlFor="vCheck" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Verify immediately on save</label>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">Save Stock Feed</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Control Filters */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* Search bar */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '260px' }}>
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search brand or pharmacy..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
          </div>

          {/* Pharmacy filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={14} style={{ color: 'var(--text-muted)' }} />
            <select value={pharmacyFilter} onChange={e => setPharmacyFilter(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '200px' }}>
              <option value="ALL">All Pharmacies</option>
              {pharmacies.map(p => (
                <option key={p.id} value={p.id}>{p.pharmacyName}</option>
              ))}
            </select>
          </div>

          {/* Stock state filter */}
          <div style={{ display: 'flex', gap: '0.25rem', border: '1px solid var(--border)', borderRadius: '8px', padding: '2px', background: 'var(--bg-surface)' }}>
            {[
              { id: 'ALL', label: 'All Feeds' },
              { id: 'LOW', label: 'Low Stock' },
              { id: 'OUT', label: 'Out of Stock' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setStockFilter(f.id)}
                style={{
                  background: stockFilter === f.id ? 'var(--bg-card)' : 'transparent',
                  border: 'none',
                  color: stockFilter === f.id ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Main Stock Table */}
      <div className="med-card" style={{ padding: '0.5rem' }}>
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Brand Variant</th>
                  <th>Pharmacy Store</th>
                  <th>Stock Levels</th>
                  <th>Unit Rate</th>
                  <th>Asset Value</th>
                  <th>Status Sync</th>
                  <th style={{ textAlign: 'center' }}>ERP Controls</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => {
                  let stockColor = '#059669';
                  let stockBg = '#d1fae5';
                  let stockText = `${rec.quantity} units`;
                  if (rec.quantity === 0) {
                    stockColor = 'var(--danger)';
                    stockBg = 'var(--danger-light)';
                    stockText = 'Out of Stock';
                  } else if (rec.quantity <= 10) {
                    stockColor = 'var(--warning)';
                    stockBg = 'var(--warning-light)';
                    stockText = `Low (${rec.quantity})`;
                  }

                  return (
                    <tr key={rec.id}>
                      <td>
                        <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{rec.medicineVariant?.brandName || 'N/A'}</strong>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{rec.medicineVariant?.strength} · {rec.medicineVariant?.form || 'Tablet'}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{rec.pharmacy?.pharmacyName || 'N/A'}</span>
                        <span style={{ fontSize: '0.68rem', display: 'block', color: 'var(--text-muted)' }}>{rec.pharmacy?.city || 'Bengaluru'}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ background: stockBg, color: stockColor, fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem' }}>
                            {stockText}
                          </span>
                          {/* Warehouse styled mini progress bar */}
                          <div style={{ width: '60px', height: '6px', background: 'var(--border)', borderRadius: '9999px', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.min((rec.quantity / 500) * 100, 100)}%`, height: '100%', background: stockColor }} />
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>₹{(rec.price || 0).toFixed(2)}</td>
                      <td style={{ color: 'var(--primary-dark)', fontWeight: 800 }}>₹{(rec.quantity * (rec.price || 0)).toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => handleVerifyToggle(rec)}
                          style={{
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            color: rec.verified ? '#059669' : 'var(--warning)',
                            background: rec.verified ? '#d1fae5' : '#fef3c7',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '9999px'
                          }}
                        >
                          {rec.verified ? <CheckCircle size={10} /> : <X size={10} />}
                          {rec.verified ? 'Verified' : 'Pending'}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                          <button onClick={() => handleEditClick(rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem' }}><Edit2 size={13} /></button>
                          <button onClick={() => handleDeleteClick(rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem' }}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No matching warehouse stock feeds located.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Inventory;
