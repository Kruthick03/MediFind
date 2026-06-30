import React, { useState, useEffect } from 'react';
import { User, Mail, ShieldCheck, Landmark } from 'lucide-react';
import { getPharmacies } from '../services/api';

const Profile = () => {
  const userStr = sessionStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;

  const [pharmacies, setPharmacies] = useState([]);
  const [storeName, setStoreName] = useState('');
  const [storeDetails, setStoreDetails] = useState(null);

  useEffect(() => {
    const fetchPharmacy = async () => {
      if (user?.role === 'PHARMACY_OWNER' && user?.pharmacyId) {
        try {
          const list = await getPharmacies();
          const match = list.find(p => p.id === user.pharmacyId);
          if (match) {
            setStoreName(match.pharmacyName);
            setStoreDetails(match);
          }
        } catch (err) {
          console.error(err);
        }
      }
    };
    fetchPharmacy();
  }, []);

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '65vh' }}>
      
      <div className="med-card" style={{ width: '100%', maxWidth: '520px', padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>
        
        {/* Profile Avatar & Title */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '2.25rem', textAlign: 'center' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #0ea5e9 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: 'var(--shadow-primary)' }}>
            <User size={36} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>{user?.username}</h2>
            <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '700', display: 'inline-block', marginTop: '0.35rem', border: '1px solid rgba(2, 132, 199, 0.2)' }}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* User details fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Email Block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', background: 'var(--bg-surface)', borderRadius: '12px', border: '1px solid var(--divider)' }}>
            <Mail size={20} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Email Address</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.15rem' }}>{user?.email || `${user?.username}@medifind.com`}</div>
            </div>
          </div>

          {/* Privilege Block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', background: 'var(--bg-surface)', borderRadius: '12px', border: '1px solid var(--divider)' }}>
            <ShieldCheck size={20} style={{ color: 'var(--success)' }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Role Privileges</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.15rem' }}>
                {user?.role === 'ADMIN' ? 'Full Access Administrator' : user?.role === 'PHARMACY_OWNER' ? 'Store Manager Access' : 'General Patient Search'}
              </div>
            </div>
          </div>

          {/* Pharmacy Assignment (If Pharmacy Owner) */}
          {user?.role === 'PHARMACY_OWNER' && storeName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.2rem 1.25rem', background: 'var(--primary-light)', borderRadius: '12px', border: '1px solid rgba(2, 132, 199, 0.2)' }}>
              <Landmark size={20} style={{ color: 'var(--primary)' }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Assigned Retail Store</div>
                <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--primary-dark)', marginTop: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {storeName}
                </div>
                {storeDetails && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {storeDetails.address}, {storeDetails.city}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Profile;
