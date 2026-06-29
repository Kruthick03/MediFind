import React, { useState, useEffect } from 'react';
import { getMedicines, createMedicine, updateMedicine, deleteMedicine } from '../../services/api';
import { Plus, Trash2, Edit2, Search, Filter, Download, Check, X, RefreshCw, Database } from 'lucide-react';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  
  // Sorting state
  const [sortField, setSortField] = useState('genericName');
  const [sortOrder, setSortOrder] = useState('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ genericName: '', category: '', description: '' });

  // Selection state
  const [selectedIds, setSelectedIds] = useState(new Set());

  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getMedicines();
      setMedicines(data);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load medicine records.', 'danger');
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

  // Bulk Actions
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(new Set(medicines.map(m => m.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.size} selected records?`)) return;
    setLoading(true);
    try {
      await Promise.all(Array.from(selectedIds).map(id => deleteMedicine(id)));
      showMessage('Bulk delete successful');
      setSelectedIds(new Set());
      loadData();
    } catch (err) {
      showMessage('Error on bulk deletion. Some items may have variant dependencies.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.genericName || !form.category) return;
    try {
      if (editingId) {
        await updateMedicine(editingId, form);
        showMessage('Medicine record updated successfully');
      } else {
        await createMedicine(form);
        showMessage('Medicine record created successfully');
      }
      setForm({ genericName: '', category: '', description: '' });
      setEditingId(null);
      setShowForm(false);
      loadData();
    } catch (err) {
      showMessage('Failed to save record.', 'danger');
    }
  };

  const handleEditClick = (rec) => {
    setEditingId(rec.id);
    setForm({ genericName: rec.genericName, category: rec.category, description: rec.description || '' });
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this medicine record?')) return;
    try {
      await deleteMedicine(id);
      showMessage('Medicine record deleted');
      loadData();
    } catch (err) {
      showMessage('Failed to delete. Variant records may reference this master.', 'danger');
    }
  };

  // CSV Export utility
  const handleExportCSV = () => {
    let headers = "ID,Generic Name,Category,Description\n";
    let rows = medicines.map(m => `"${m.id}","${m.genericName}","${m.category}","${m.description || ''}"`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `medifind_medicines_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Process data filtering, sorting and paginating
  const categories = Array.from(new Set(medicines.map(m => m.category)));

  const filtered = medicines
    .filter(m => {
      const matchSearch = (m.genericName || '').toLowerCase().includes(search.toLowerCase()) || 
                          (m.category || '').toLowerCase().includes(search.toLowerCase()) ||
                          (m.description || '').toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'ALL' || m.category === categoryFilter;
      return matchSearch && matchCategory;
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
            Medicines Master Catalog
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Configure and audit core chemical formulations and therapeutic classes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ genericName: '', category: '', description: '' }); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Plus size={14} /> Add Medicine
          </button>
          <button onClick={handleExportCSV} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Message alert */}
      {message.text && (
        <div className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0 }}>
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Slide-out/Form Panel */}
      {showForm && (
        <div className="med-card animate-fade-in" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>
            {editingId ? 'Edit Medicine Master' : 'Create Generic Medicine Entry'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Generic / Scientific Name</label>
              <input required type="text" className="form-input" value={form.genericName} onChange={e => setForm({...form, genericName: e.target.value})} placeholder="e.g. Ibuprofen" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Therapeutic Category</label>
              <input required type="text" className="form-input" value={form.category} onChange={e => setForm({...form, category: e.target.value})} placeholder="e.g. NSAID / Analgesic" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
              <label className="form-label">Composition Notes & Medical Guidance</label>
              <textarea rows={3} className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Specify salt concentrations, interactions, etc." />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>Save Master</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters & Bulk Controls bar */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '260px' }}>
              <Search size={14} style={{ color: 'var(--text-muted)' }} />
              <input type="text" placeholder="Search generic masters..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
            </div>

            {/* Category Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={14} style={{ color: 'var(--text-muted)' }} />
              <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(1); }} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '160px' }}>
                <option value="ALL">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Bulk Actions Button */}
          {selectedIds.size > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--danger-light)', padding: '0.4rem 1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.15)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 700 }}>{selectedIds.size} selected</span>
              <button onClick={handleBulkDelete} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0.25rem 0.5rem' }}>
                <Trash2 size={12} /> Bulk Delete
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Main Table view */}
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
                    <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.size === medicines.length && medicines.length > 0} style={{ cursor: 'pointer' }} />
                  </th>
                  <th>Image</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('genericName')}>
                    Generic Name {sortField === 'genericName' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('category')}>
                    Category {sortField === 'category' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th>Composition & Medical Information</th>
                  <th>Status</th>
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
                        <Database size={16} />
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-primary)', display: 'block' }}>{rec.genericName}</strong>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ID: {rec.id.slice(0, 8)}</span>
                    </td>
                    <td>
                      <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem' }}>
                        {rec.category}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {rec.description || 'No guidance detailed.'}
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.72rem', background: '#d1fae5', color: '#059669', fontWeight: 800, padding: '0.15rem 0.4rem', borderRadius: '6px' }}>
                        <Check size={10} /> Active
                      </span>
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
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No matching generic chemical records discovered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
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

export default Medicines;
