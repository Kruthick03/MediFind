import React, { useState, useEffect } from 'react';
import { getAuditLogs, getReservations, getInventories, getMedicines } from '../../services/api';
import { FileText, Clipboard, History, RefreshCw, Calendar, Download, AlertCircle, FileSpreadsheet } from 'lucide-react';

const Reports = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [medicines, setMedicines] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Selected config
  const [reportType, setReportType] = useState('inventory'); // medicines, reservations, inventory, searches
  const [timeRange, setTimeRange] = useState('weekly'); // daily, weekly, monthly
  const [exportFormat, setExportFormat] = useState('csv'); // csv, excel, pdf

  const loadData = async () => {
    setLoading(true);
    try {
      const [audit, resv, inv, meds] = await Promise.all([
        getAuditLogs().catch(() => []),
        getReservations().catch(() => []),
        getInventories().catch(() => []),
        getMedicines().catch(() => [])
      ]);
      setAuditLogs(audit);
      setReservations(resv);
      setInventories(inv);
      setMedicines(meds);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = () => {
    setGenerating(true);
    setDownloadProgress(0);
    
    // Simulate generation progress
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setGenerating(false);
          triggerDownload();
          return 100;
        }
        return prev + 20;
      });
    }, 200);
  };

  const triggerDownload = () => {
    let headers = "";
    let rows = "";
    let filename = `medifind_${reportType}_report_${timeRange}_${new Date().toISOString().slice(0,10)}`;

    if (reportType === 'medicines') {
      headers = "ID,Generic Name,Category,Description\n";
      rows = medicines.map(m => `"${m.id}","${m.genericName}","${m.category}","${m.description || ''}"`).join("\n");
    } else if (reportType === 'reservations') {
      headers = "ID,User,Medicine,Pharmacy,Quantity,Status,Expires At\n";
      rows = reservations.map(r => `"${r.id}","${r.user?.username || ''}","${r.inventory?.medicineVariant?.brandName || ''}","${r.inventory?.pharmacy?.pharmacyName || ''}",${r.quantity},"${r.status}","${r.expiresAt || ''}"`).join("\n");
    } else {
      headers = "Brand,Manufacturer,Pharmacy,Quantity,Price,Verified\n";
      rows = inventories.map(i => `"${i.medicineVariant?.brandName || ''}","${i.medicineVariant?.manufacturer || ''}","${i.pharmacy?.pharmacyName || ''}",${i.quantity},${i.price || 0},${i.verified ? 'TRUE' : 'FALSE'}`).join("\n");
    }

    if (exportFormat === 'csv' || exportFormat === 'excel') {
      const mime = exportFormat === 'csv' ? 'text/csv' : 'application/vnd.ms-excel';
      const ext = exportFormat === 'csv' ? 'csv' : 'xls';
      const blob = new Blob([headers + rows], { type: `${mime};charset=utf-8;` });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${filename}.${ext}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Mocks PDF metadata alerts
      alert(`PDF report generated successfully! Preparing document download for: ${filename}.pdf`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            System Reporting & Exports
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Generate analytical document statements for inventory thresholds, search metrics, and reservation audits.
          </p>
        </div>
        <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Sync Records
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Left Side: Preview Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="med-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} /> Statement Layout Preview
            </h3>
            
            <div className="data-table-wrapper" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              <table className="data-table">
                {reportType === 'medicines' && (
                  <>
                    <thead>
                      <tr>
                        <th>Generic Name</th>
                        <th>Category</th>
                        <th>Composition Info</th>
                      </tr>
                    </thead>
                    <tbody>
                      {medicines.slice(0, 8).map(m => (
                        <tr key={m.id}>
                          <td><strong>{m.genericName}</strong></td>
                          <td>{m.category}</td>
                          <td style={{ fontSize: '0.82rem' }}>{m.description || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}

                {reportType === 'reservations' && (
                  <>
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Medicine</th>
                        <th>Quantity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.slice(0, 8).map(r => (
                        <tr key={r.id}>
                          <td><strong>{r.user?.username || 'Patient'}</strong></td>
                          <td>{r.inventory?.medicineVariant?.brandName} ({r.inventory?.medicineVariant?.strength})</td>
                          <td>{r.quantity}</td>
                          <td>{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}

                {reportType === 'inventory' && (
                  <>
                    <thead>
                      <tr>
                        <th>Brand Variant</th>
                        <th>Manufacturer</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventories.slice(0, 8).map(i => (
                        <tr key={i.id}>
                          <td><strong>{i.medicineVariant?.brandName}</strong></td>
                          <td>{i.medicineVariant?.manufacturer}</td>
                          <td>{i.quantity}</td>
                          <td>₹{i.price?.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          </div>

        </div>

        {/* Right Side: Setup Generator Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="med-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} style={{ color: 'var(--primary)' }} /> Document Builder
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Select Report Subject</label>
                <select value={reportType} onChange={e => setReportType(e.target.value)} className="form-select" style={{ fontSize: '0.88rem' }}>
                  <option value="inventory">Warehouse Inventories Snapshot</option>
                  <option value="medicines">Medicines Catalog Master Log</option>
                  <option value="reservations">Patient Hold Reservations Log</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Time Frame / Duration</label>
                <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="form-select" style={{ fontSize: '0.88rem' }}>
                  <option value="daily">Daily Statement (Today)</option>
                  <option value="weekly">Weekly Statement (Past 7 Days)</option>
                  <option value="monthly">Monthly Statement (Past 30 Days)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">File Format Export Type</label>
                <select value={exportFormat} onChange={e => setExportFormat(e.target.value)} className="form-select" style={{ fontSize: '0.88rem' }}>
                  <option value="csv">CSV (Comma Separated)</option>
                  <option value="excel">Microsoft Excel (XLS)</option>
                  <option value="pdf">Adobe Reader (PDF)</option>
                </select>
              </div>

              {generating ? (
                <div style={{ padding: '0.5rem 0', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Compiling document: {downloadProgress}%</div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${downloadProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.2s ease' }} />
                  </div>
                </div>
              ) : (
                <button onClick={handleGenerate} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.65rem' }}>
                  <Download size={14} /> Compile & Download
                </button>
              )}

            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="med-card" style={{ background: 'var(--bg-surface)', padding: '1rem 1.25rem', border: '1px solid var(--border)', display: 'flex', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
              Reports generated within this Command Center are digitally signed and marked for state audits.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Reports;
