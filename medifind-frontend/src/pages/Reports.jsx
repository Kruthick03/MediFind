import React, { useState, useEffect } from 'react';
import { getAuditLogs, getReservations, getInventories } from '../services/api';
import { FileText, Clipboard, History, RefreshCw } from 'lucide-react';

const Reports = ({ embedded = false, defaultReport = 'audit', showTabs = true }) => {
  const userStr = sessionStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isOwner = user && user.role === 'PHARMACY_OWNER';
  const isAdmin = user && user.role === 'ADMIN';

  const [auditLogs, setAuditLogs] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState(defaultReport);

  useEffect(() => {
    setActiveReport(defaultReport);
  }, [defaultReport]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [audit, resv, inv] = await Promise.all([
        (isAdmin || isOwner) ? getAuditLogs() : Promise.resolve([]),
        getReservations(),
        getInventories()
      ]);
      
      // If owner, filter reservations & inventories to their store
      if (isOwner && user.pharmacyId) {
        setReservations(resv.filter(r => r.inventory?.pharmacy?.id === user.pharmacyId));
        setInventories(inv.filter(i => i.pharmacy?.id === user.pharmacyId));
        setAuditLogs(audit.filter(l => l.inventory?.pharmacy?.id === user.pharmacyId));
      } else {
        setAuditLogs(audit);
        setReservations(resv);
        setInventories(inv);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
      
      {/* Page Header */}
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="dashboard-title">
              System <span style={{ color: 'var(--primary)' }}>Reports</span>
            </h2>
            <p className="dashboard-subtitle">Review stock audit trails, active reservations, and static database inventories.</p>
          </div>
          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Sync Reports</span>
          </button>
        </div>
      )}

      {/* Tabs */}
      {showTabs && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '2px', flexWrap: 'wrap' }}>
          {(isAdmin || isOwner) && (
            <button 
              onClick={() => setActiveReport('audit')} 
              className="btn btn-sm"
              style={{ 
                background: 'none', 
                color: activeReport === 'audit' ? 'var(--primary)' : 'var(--text-secondary)', 
                fontWeight: '700', 
                padding: '0.75rem 1.25rem',
                borderRadius: '0',
                borderBottom: activeReport === 'audit' ? '2.5px solid var(--primary)' : '2.5px solid transparent'
              }}
            >
              Stock Audit Logs
            </button>
          )}
          <button 
            onClick={() => setActiveReport('reservations')} 
            className="btn btn-sm"
            style={{ 
              background: 'none', 
              color: activeReport === 'reservations' ? 'var(--primary)' : 'var(--text-secondary)', 
              fontWeight: '700', 
              padding: '0.75rem 1.25rem',
              borderRadius: '0',
              borderBottom: activeReport === 'reservations' ? '2.5px solid var(--primary)' : '2.5px solid transparent'
            }}
          >
            Active Reservations
          </button>
          <button 
            onClick={() => setActiveReport('inventory')} 
            className="btn btn-sm"
            style={{ 
              background: 'none', 
              color: activeReport === 'inventory' ? 'var(--primary)' : 'var(--text-secondary)', 
              fontWeight: '700', 
              padding: '0.75rem 1.25rem',
              borderRadius: '0',
              borderBottom: activeReport === 'inventory' ? '2.5px solid var(--primary)' : '2.5px solid transparent'
            }}
          >
            Full Stock Summary
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : (
        <div className="med-card">
          
          {activeReport === 'audit' && (
            <div>
              <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History style={{ color: 'var(--primary)' }} size={20} />
                <span>Audit Logs History</span>
              </h3>
              {auditLogs.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No audit trails recorded for your catalog.
                </div>
              ) : (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Medicine Brand</th>
                        <th>Pharmacy Outlet</th>
                        <th>Action</th>
                        <th>Old Qty</th>
                        <th>New Qty</th>
                        <th>Changed By</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map(log => (
                        <tr key={log.id}>
                          <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                            {log.inventory?.medicineVariant?.brandName} {log.inventory?.medicineVariant?.strength}
                          </td>
                          <td>{log.inventory?.pharmacy?.pharmacyName}</td>
                          <td>
                            <span 
                              style={{ 
                                color: log.action === 'CREATE' ? 'var(--success)' : log.action === 'DELETE' ? 'var(--danger)' : 'var(--warning)', 
                                fontWeight: '800',
                                fontSize: '0.8rem' 
                              }}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td>{log.oldQuantity}</td>
                          <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{log.newQuantity}</td>
                          <td>{log.changedBy?.username}</td>
                          <td style={{ fontSize: '0.8rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeReport === 'reservations' && (
            <div>
              <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clipboard style={{ color: 'var(--primary)' }} size={20} />
                <span>Client Medicine Holds</span>
              </h3>
              {reservations.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No active hold reservations registered.
                </div>
              ) : (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Medicine</th>
                        <th>Pharmacy</th>
                        <th>Qty Reserved</th>
                        <th>Status</th>
                        <th>Expires At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(res => (
                        <tr key={res.id}>
                          <td>#{res.id}</td>
                          <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{res.user?.username}</td>
                          <td>{res.inventory?.medicineVariant?.brandName} {res.inventory?.medicineVariant?.strength}</td>
                          <td>{res.inventory?.pharmacy?.pharmacyName}</td>
                          <td>{res.quantity}</td>
                          <td>
                            <span 
                              className={`stock-badge ${res.status === 'PENDING' ? 'lowstock' : res.status === 'CONFIRMED' ? 'instock' : 'outstock'}`}
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}
                            >
                              {res.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>{new Date(res.expiresAt).toLocaleTimeString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeReport === 'inventory' && (
            <div>
              <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText style={{ color: 'var(--success)' }} size={20} />
                <span>Store Inventories Snapshot</span>
              </h3>
              {inventories.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No inventory records present in database.
                </div>
              ) : (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Brand Name</th>
                        <th>Manufacturer</th>
                        <th>Category</th>
                        <th>Pharmacy</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Verified Feed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventories.map(inv => (
                        <tr key={inv.id}>
                          <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                            {inv.medicineVariant?.brandName} {inv.medicineVariant?.strength}
                          </td>
                          <td>{inv.medicineVariant?.manufacturer}</td>
                          <td>
                            <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600' }}>
                              {inv.medicineVariant?.medicineMaster?.category}
                            </span>
                          </td>
                          <td>{inv.pharmacy?.pharmacyName}</td>
                          <td style={{ fontWeight: '700', color: inv.quantity <= 10 ? 'var(--warning)' : 'var(--text-primary)' }}>
                            {inv.quantity} {inv.quantity <= 10 && '(Low)'}
                          </td>
                          <td style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>₹{inv.price?.toFixed(2)}</td>
                          <td>
                            <span 
                              style={{ 
                                color: inv.verified ? 'var(--success)' : 'var(--warning)', 
                                fontWeight: '700',
                                fontSize: '0.8rem' 
                              }}
                            >
                              {inv.verified ? 'Yes' : 'No'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Reports;
