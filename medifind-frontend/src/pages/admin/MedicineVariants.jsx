import React, { useState, useEffect } from 'react';
import { getVariants, createVariant, updateVariant, deleteVariant, getMedicines } from '../../services/api';
import { Plus, Trash2, Edit2, Search, Filter, Download, Check, X, RefreshCw, Layers } from 'lucide-react';

const MedicineVariants = () => {
  const [variants, setVariants] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [search, setSearch] = useState('');
  const [masterFilter, setMasterFilter] = useState('ALL');
  
  // Sort State
  const [sortField, setSortField] = useState('brandName');
  const [sortOrder, setSortOrder] = useState('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ brandName: '', manufacturer: '', strength: '', dosageForm: '', price: '', medicineMasterId: '' });

  // Selection
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [vData, mData] = await Promise.all([getVariants(), getMedicines()]);
      setVariants(vData);
      setMedicines(mData);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load database records.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSort = (field) => {
    const isAsc = sortField === field && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(new Set(variants.map(v => v.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.size} selected branded variants?`)) return;
    setLoading(true);
    try {
      await Promise.all(Array.from(selectedIds).map(id => deleteVariant(id)));
      showMessage('Bulk delete successful');
      setSelectedIds(new Set());
      loadData();
    } catch (err) {
      showMessage('Error on bulk deletion. Ensure no pharmacy inventory references these variants.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.brandName || !form.manufacturer || !form.medicineMasterId) return;
    try {
      const payload = {
        ...form,
        form: form.dosageForm,
        price: form.price ? parseFloat(form.price) : null,
        master: { id: form.medicineMasterId }
      };

      if (editingId) {
        await updateVariant(editingId, payload);
        showMessage('Branded variant updated successfully');
      } else {
        await createVariant(payload);
        showMessage('Branded variant created successfully');
      }
      setForm({ brandName: '', manufacturer: '', strength: '', dosageForm: '', price: '', medicineMasterId: '' });
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (err) {
      showMessage('Failed to save branded variant.', 'danger');
    }
  };

  const handleEditClick = (rec) => {
    setEditingId(rec.id);
    setForm({
      brandName: rec.brandName,
      manufacturer: rec.manufacturer,
      strength: rec.strength || '',
      dosageForm: rec.form || rec.dosageForm || '',
      price: rec.price || '',
      medicineMasterId: rec.master?.id || rec.medicineMaster?.id || ''
    });
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Delete this branded variant?')) return;
    try {
      await deleteVariant(id);
      showMessage('Variant deleted successfully');
      loadData();
    } catch (err) {
      showMessage('Error deleting variant. Check active inventory associations.', 'danger');
    }
  };

  const handleExportCSV = () => {
    let headers = "ID,Brand Name,Manufacturer,Strength,Form,Price,Generic Master ID\n";
    let rows = variants.map(v => `"${v.id}","${v.brandName}","${v.manufacturer}","${v.strength || ''}","${v.form || v.dosageForm || ''}",${v.price || 0},"${v.master?.id || v.medicineMaster?.id || ''}"`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `medifind_variants_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter & Sort computation
  const filtered = variants.filter(v => {
    const matchSearch = (v.brandName || '').toLowerCase().includes(search.toLowerCase()) ||
                        (v.manufacturer || '').toLowerCase().includes(search.toLowerCase()) ||
                        (v.strength || '').toLowerCase().includes(search.toLowerCase());
    const mId = v.master?.id || v.medicineMaster?.id;
    const matchMaster = masterFilter === 'ALL' || mId === masterFilter;
    return matchSearch && matchMaster;
  });

  const sorted = [...filtered].sort((a, b) => {
    const valA = (a[sortField] || '').toString().toLowerCase();
    const valB = (b[sortField] || '').toString().toLowerCase();
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginated = sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            Medicine Variants & Brands
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Manage commercial brand names, manufacturer details, strengths, and MSRP settings.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ brandName: '', manufacturer: '', strength: '', dosageForm: '', price: '', medicineMasterId: '' }); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Plus size={14} /> Add Variant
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

      {/* Form Panel */}
      {showForm && (
        <div className="med-card animate-fade-in" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>
            {editingId ? 'Edit Branded Variant' : 'Create Branded Variant Entry'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Brand Name (Commercial)</label>
              <input required type="text" className="form-input" value={form.brandName} onChange={e => setForm({...form, brandName: e.target.value})} placeholder="e.g. Paracip 500" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Manufacturer / Pharma Lab</label>
              <input required type="text" className="form-input" value={form.manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value})} placeholder="e.g. Cipla Ltd." />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Strength Concentration</label>
              <input type="text" className="form-input" value={form.strength} onChange={e => setForm({...form, strength: e.target.value})} placeholder="e.g. 500mg / 5ml" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Dosage Form</label>
              <input type="text" className="form-input" value={form.dosageForm} onChange={e => setForm({...form, dosageForm: e.target.value})} placeholder="e.g. Syrup / Tablet" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">MSRP Price (INR)</label>
              <input type="number" step="0.01" className="form-input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="e.g. 42.50" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Associated Generic Chemical Master</label>
              <select required className="form-select" value={form.medicineMasterId} onChange={e => setForm({...form, medicineMasterId: e.target.value})}>
                <option value="">Choose Generic Salt</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.genericName}</option>
                ))}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">Save Variant</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Control Filters */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '260px' }}>
              <Search size={14} style={{ color: 'var(--text-muted)' }} />
              <input type="text" placeholder="Search brands or makers..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={14} style={{ color: 'var(--text-muted)' }} />
              <select value={masterFilter} onChange={e => { setMasterFilter(e.target.value); setCurrentPage(1); }} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '200px' }}>
                <option value="ALL">All Generic Salts</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.genericName}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedIds.size > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--danger-light)', padding: '0.4rem 1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.15)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 700 }}>{selectedIds.size} selected</span>
              <button onClick={handleBulkDelete} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Trash2 size={12} /> Bulk Delete
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Main Catalog Table */}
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
                  <th style={{ width: '40px' }}>
                    <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.size === variants.length && variants.length > 0} style={{ cursor: 'pointer' }} />
                  </th>
                  <th>Image</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('brandName')}>
                    Brand Name {sortField === 'brandName' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('manufacturer')}>
                    Manufacturer {sortField === 'manufacturer' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th>Strength</th>
                  <th>Form</th>
                  <th>Generic Master</th>
                  <th>MSRP (INR)</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((rec) => (
                  <tr key={rec.id} style={{ background: selectedIds.has(rec.id) ? 'rgba(14,165,233,0.03)' : '' }}>
                    <td>
                      <input type="checkbox" checked={selectedIds.has(rec.id)} onChange={() => handleSelectRow(rec.id)} style={{ cursor: 'pointer' }} />
                    </td>
                    <td>
                      <div style={{ width: '40px', height: '40px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <Layers size={16} />
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{rec.brandName}</strong>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ID: {rec.id.slice(0, 8)}</span>
                    </td>
                    <td>{rec.manufacturer}</td>
                    <td>{rec.strength || '—'}</td>
                    <td>{rec.form || rec.dosageForm || '—'}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: '700' }}>
                      {rec.master?.genericName || rec.medicineMaster?.genericName || 'N/A'}
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      ₹{rec.price ? rec.price.toFixed(2) : '0.00'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                        <button onClick={() => handleEditClick(rec)} className="btn btn-outline btn-sm" style={{ padding: '0.35rem' }}><Edit2 size={13} /></button>
                        <button onClick={() => handleDeleteClick(rec.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No branded variants matching query parameters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Showing page {currentPage} of {totalPages} ({filtered.length} total entries)
          </span>
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="btn btn-outline btn-sm">Prev</button>
            {Array.from({ length: totalPages }, (_, idx) => (
              <button key={idx} onClick={() => setCurrentPage(idx + 1)} className={`btn btn-sm ${currentPage === idx + 1 ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '0.4rem 0.7rem' }}>
                {idx + 1}
              </button>
            ))}
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="btn btn-outline btn-sm">Next</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default MedicineVariants;
