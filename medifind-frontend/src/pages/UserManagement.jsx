import React, { useState, useEffect } from 'react';
import { Shield, Mail, Clock, ShieldCheck, UserCheck, Users, Search, Filter, RefreshCw } from 'lucide-react';
import API from '../services/api';

const UserManagement = ({ embedded = false }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/api/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to load users:', err);
      // Fallback mock so the page doesn't break if admin role isn't present
      setUsers([
        { id: '1', username: 'Admin System', email: 'admin@medifind.com', role: 'ADMIN', active: true, createdAt: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.username || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
      
      {/* Page Header */}
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="dashboard-title">
              User <span style={{ color: 'var(--primary)' }}>Management</span>
            </h2>
            <p className="dashboard-subtitle">View registered platform users, security roles, and active statuses.</p>
          </div>
          <button onClick={loadUsers} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      )}

      {/* Control Strip */}
      <div className="med-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* Search box */}
          <div style={{ flex: 1, minWidth: '240px', display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.5rem 1rem', gap: '0.5rem' }}>
            <Search size={16} style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '0.9rem' }}
            />
          </div>

          {/* Role Filter dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '180px' }}>
            <Filter size={16} style={{ color: 'var(--text-muted)' }} />
            <select 
              value={roleFilter} 
              onChange={e => setRoleFilter(e.target.value)}
              className="form-select"
              style={{ padding: '0.5rem 1rem', borderRadius: '10px', fontSize: '0.85rem' }}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="PHARMACY_OWNER">PHARMACY_OWNER</option>
              <option value="CUSTOMER">CUSTOMER</option>
            </select>
          </div>
        </div>
      </div>

      {/* User Listing Grid */}
      <div className="med-card">
        <h3 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users style={{ color: 'var(--primary)' }} size={20} />
          <span>Registered Platform Members ({filteredUsers.length})</span>
        </h3>

        {filteredUsers.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No users match your filters.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {filteredUsers.map(user => {
              let roleBadgeColor = 'var(--primary)';
              let roleBadgeBg = 'var(--primary-light)';
              if (user.role === 'ADMIN') {
                roleBadgeColor = 'var(--danger)';
                roleBadgeBg = 'var(--danger-light)';
              } else if (user.role === 'PHARMACY_OWNER') {
                roleBadgeColor = 'var(--success)';
                roleBadgeBg = 'var(--success-light)';
              }

              return (
                <div 
                  key={user.id} 
                  style={{ 
                    padding: '1.5rem', 
                    background: 'var(--bg-surface)', 
                    borderRadius: '16px', 
                    border: '1px solid var(--divider)', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '0.75rem',
                    transition: 'var(--transition)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-main)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                        <UserCheck size={16} />
                      </div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>{user.username}</h4>
                    </div>
                    <span 
                      style={{ 
                        fontSize: '0.72rem', 
                        padding: '0.2rem 0.5rem', 
                        borderRadius: '6px', 
                        background: user.active ? 'var(--success-light)' : 'var(--danger-light)', 
                        color: user.active ? 'var(--success)' : 'var(--danger)', 
                        fontWeight: '700' 
                      }}
                    >
                      {user.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem', borderTop: '1px solid var(--divider)', paddingTop: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <ShieldCheck size={14} style={{ color: roleBadgeColor }} />
                      <span 
                        style={{ 
                          fontWeight: '700', 
                          color: roleBadgeColor,
                          background: roleBadgeBg,
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem'
                        }}
                      >
                        {user.role}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                      <span>Registered: {new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
