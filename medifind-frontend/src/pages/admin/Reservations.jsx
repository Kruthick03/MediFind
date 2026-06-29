import React, { useState, useEffect } from 'react';
import { getReservations, updateReservationStatus, getPharmacies } from '../../services/api';
import { Search, Filter, Download, Check, X, RefreshCw, ClipboardList, CheckCircle2, AlertCircle } from 'lucide-react';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pharmacyFilter, setPharmacyFilter] = useState('ALL');

  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [res, ph] = await Promise.all([
        getReservations(),
        getPharmacies()
      ]);
      setReservations(res);
      setPharmacies(ph);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load medicine reservations.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    if (!window.confirm(`Change reservation status to ${newStatus}?`)) return;
    try {
      await updateReservationStatus(id, newStatus);
      showMessage(`Reservation status updated to ${newStatus}`);
      loadData();
    } catch (err) {
      showMessage('Failed to update reservation status: ' + err.message, 'danger');
    }
  };

  // CSV export
  const handleExportCSV = () => {
    let headers = "Reservation ID,Patient,Pharmacy,Medicine,Quantity,Price,Status,Created At\n";
    let rows = reservations.map(r => `"${r.id}","${r.user?.username || 'N/A'}","${r.inventory?.pharmacy?.pharmacyName || 'N/A'}","${r.inventory?.medicineVariant?.brandName || 'N/A'}",${r.quantity || 0},${r.inventory?.price || 0},"${r.status}","${r.createdAt || ''}"`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `medifind_reservations_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = reservations.filter(r => {
    const holdCode = String(r.id).toLowerCase();
    const patientName = (r.user?.username || '').toLowerCase();
    const brandName = (r.inventory?.medicineVariant?.brandName || '').toLowerCase();
    const genericName = (r.inventory?.medicineVariant?.master?.genericName || r.inventory?.medicineVariant?.medicineMaster?.genericName || '').toLowerCase();

    const matchSearch = holdCode.includes(search.toLowerCase()) ||
                        patientName.includes(search.toLowerCase()) ||
                        brandName.includes(search.toLowerCase()) ||
                        genericName.includes(search.toLowerCase());

    const matchPharmacy = pharmacyFilter === 'ALL' || r.inventory?.pharmacy?.id === pharmacyFilter;
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;

    return matchSearch && matchPharmacy && matchStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            Patient Stock Hold Logs
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Audit active reservations, release expired hold limits, and verify patient collection logs.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Sync Logs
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

      {/* Control Strip */}
      <div className="med-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', gap: '0.5rem', width: '260px' }}>
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <input type="text" placeholder="Search code, patient, brand..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', fontSize: '0.85rem', width: '100%' }} />
          </div>

          <select value={pharmacyFilter} onChange={e => setPharmacyFilter(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '200px' }}>
            <option value="ALL">All Pharmacy Outlets</option>
            {pharmacies.map(p => <option key={p.id} value={p.id}>{p.pharmacyName}</option>)}
          </select>

          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="form-select" style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', width: '160px' }}>
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="COLLECTED">COLLECTED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>

        </div>
      </div>

      {/* Main logs Table */}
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
                  <th>Hold Code</th>
                  <th>Patient Account</th>
                  <th>Pharmacy Outlet</th>
                  <th>Medicine Variant</th>
                  <th>Quantity</th>
                  <th>Hold Status</th>
                  <th>Actions Log</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(rec => {
                  let statusBg = '#fee2e2';
                  let statusColor = 'var(--danger)';
                  if (rec.status === 'PENDING') {
                    statusBg = '#fef3c7';
                    statusColor = 'var(--warning)';
                  } else if (rec.status === 'APPROVED') {
                    statusBg = 'var(--primary-light)';
                    statusColor = 'var(--primary)';
                  } else if (rec.status === 'COLLECTED') {
                    statusBg = '#d1fae5';
                    statusColor = '#059669';
                  }

                  return (
                    <tr key={rec.id}>
                      <td>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.85rem' }}>#{String(rec.id).slice(0, 8).toUpperCase()}</strong>
                        <span style={{ fontSize: '0.68rem', display: 'block', color: 'var(--text-muted)' }}>Created: {new Date(rec.createdAt || new Date()).toLocaleDateString()}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{rec.user?.username || 'Patient Account'}</span>
                        <span style={{ fontSize: '0.68rem', display: 'block', color: 'var(--text-muted)' }}>{rec.user?.email}</span>
                      </td>
                      <td>{rec.inventory?.pharmacy?.pharmacyName || 'N/A'}</td>
                      <td>{rec.inventory?.medicineVariant?.brandName || 'N/A'} ({rec.inventory?.medicineVariant?.strength})</td>
                      <td style={{ fontWeight: 700 }}>{rec.quantity} units</td>
                      <td>
                        <span style={{ display: 'inline-flex', padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 800, color: statusColor, background: statusBg }}>
                          {rec.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          {rec.status === 'PENDING' && (
                            <>
                              <button onClick={() => handleUpdateStatus(rec.id, 'APPROVED')} className="btn btn-outline btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', color: 'var(--primary)' }}>Approve</button>
                              <button onClick={() => handleUpdateStatus(rec.id, 'CANCELLED')} className="btn btn-danger btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}>Cancel</button>
                            </>
                          )}
                          {rec.status === 'APPROVED' && (
                            <>
                              <button onClick={() => handleUpdateStatus(rec.id, 'COLLECTED')} className="btn btn-outline btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', color: '#059669' }}>Verify Collect</button>
                              <button onClick={() => handleUpdateStatus(rec.id, 'CANCELLED')} className="btn btn-danger btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}>Release Hold</button>
                            </>
                          )}
                          {(rec.status === 'COLLECTED' || rec.status === 'CANCELLED') && (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>No actions required.</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No medicine reservation holds logged matching selections.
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

export default Reservations;
