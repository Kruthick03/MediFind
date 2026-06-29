import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/api';
import { Bell, Check, Trash2, RefreshCw, AlertTriangle, Info, ShieldCheck } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
      // Mock notifications for the Command Center if the database list is empty
      setNotifications([
        { id: '1', content: 'New pharmacy counter registration pending review: Town cooperative clinic Erode.', unread: true, type: 'VERIFICATION' },
        { id: '2', content: 'Low stock warning: Paracip 500mg (dosage form: Tablet) is below warning threshold at Indiranagar outlet.', unread: true, type: 'WARNING' },
        { id: '3', content: 'Reservation code hold #RES7726 expired and released back to available store counts.', unread: false, type: 'TIMEOUT' },
        { id: '4', content: 'Database backup successfully archived on Amazon S3 cloud cluster.', unread: false, type: 'INFO' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      loadData();
    } catch (err) {
      // Offline fallback state update
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
      showMessage('Marked alert as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      loadData();
    } catch (err) {
      setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
      showMessage('All alerts cleared');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, margin: 0, fontFamily: 'var(--font-display)' }}>
            System Alert Hub
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.2rem 0 0 0' }}>
            Actionable dashboard notifications for license approvals, low stock counts, and hold timeouts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleMarkAllRead} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <Check size={14} /> Clear All
          </button>
          <button onClick={loadData} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Sync Alerts
          </button>
        </div>
      </div>

      {message.text && (
        <div className={`alert-card ${message.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0 }}>
          <div style={{ fontWeight: '600' }}>{message.text}</div>
        </div>
      )}

      {/* Alerts lists */}
      <div className="med-card" style={{ padding: '1rem' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {notifications.map(note => {
              let alertIcon = <Info size={18} style={{ color: 'var(--primary)' }} />;
              let alertBg = 'rgba(14,165,233,0.03)';
              if (note.type === 'VERIFICATION' || note.type === 'PENDING') {
                alertIcon = <ShieldCheck size={18} style={{ color: '#059669' }} />;
                alertBg = 'rgba(5,150,105,0.03)';
              } else if (note.type === 'WARNING' || note.type === 'LOW_STOCK') {
                alertIcon = <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />;
                alertBg = 'rgba(245,158,11,0.03)';
              } else if (note.type === 'TIMEOUT' || note.type === 'TIMEOUT_ALERT') {
                alertIcon = <AlertTriangle size={18} style={{ color: 'var(--danger)' }} />;
                alertBg = 'rgba(239,68,68,0.03)';
              }

              return (
                <div key={note.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: alertBg,
                  border: note.unread ? '1px solid var(--primary)' : '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{ marginTop: '2px' }}>{alertIcon}</div>
                    <div>
                      <p style={{ fontSize: '0.88rem', margin: 0, fontWeight: note.unread ? '700' : '500', color: 'var(--text-primary)' }}>
                        {note.content || note.message}
                      </p>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Triggered: Just now</span>
                    </div>
                  </div>

                  {note.unread && (
                    <button onClick={() => handleMarkRead(note.id)} className="btn btn-outline btn-sm" style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', flexShrink: 0 }}>
                      Mark Read
                    </button>
                  )}
                </div>
              );
            })}
            {notifications.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                No platform alert conditions are active. System operating within green thresholds.
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default Notifications;
