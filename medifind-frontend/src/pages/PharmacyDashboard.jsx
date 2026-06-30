import React, { useState, useEffect } from 'react';
import {
  getReservations,
  updateReservationStatus,
  getInventories,
  getPharmacies,
  updateInventory,
  createInventory,
  deleteInventory,
  getVariants
} from '../services/api';
import {
  Package, Clock, AlertTriangle, Check, X, RefreshCw,
  Building2, MapPin, ChevronRight, Plus, Edit2, Trash2,
  Layers, Activity, Sliders, ShieldCheck, DollarSign, Loader
} from 'lucide-react';
import styled, { keyframes } from 'styled-components';

// ── Styled Components ────────────────────────────────────────────────────────
const GridContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #21262D;
`;

const StoreTitle = styled.h1`
  font-size: 1.25rem;
  font-weight: 700;
  color: #F0F6FC;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const HeaderMeta = styled.p`
  font-size: 0.8rem;
  color: #8B949E;
  margin: 0.25rem 0 0 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const StatCard = styled.div`
  background: #0D1117;
  border: 1px solid #21262D;
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const IconWrapper = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.$bg};
  color: ${props => props.$color};
  flex-shrink: 0;
`;

const StatLabel = styled.div`
  font-size: 0.72rem;
  font-weight: 700;
  color: #8B949E;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const StatValue = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: #F0F6FC;
  margin-top: 0.15rem;
`;

const StatChange = styled.div`
  font-size: 0.72rem;
  color: #8B949E;
  margin-top: 0.15rem;
`;

const TabRow = styled.div`
  display: flex;
  gap: 0.25rem;
  background: #0D1117;
  border: 1px solid #21262D;
  padding: 2px;
  border-radius: 6px;
  align-self: flex-start;
`;

const TabButton = styled.button`
  background: ${props => props.$active ? '#21262D' : 'transparent'};
  color: ${props => props.$active ? '#F0F6FC' : '#8B949E'};
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  transition: all 0.15s;

  &:hover {
    color: #F0F6FC;
  }
`;

const ContentPanel = styled.div`
  display: grid;
  grid-template-columns: ${props => props.split ? '1.5fr 1fr' : '1fr'};
  gap: 1.5rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const PanelCard = styled.div`
  background: #0D1117;
  border: 1px solid #21262D;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #21262D;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PanelTitle = styled.h3`
  font-size: 0.88rem;
  font-weight: 700;
  color: #F0F6FC;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

const PanelBody = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const DarkListItem = styled.div`
  background: #161B22;
  border: 1px solid #21262D;
  border-radius: 6px;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
`;

const DarkBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: ${props => props.$bg};
  color: ${props => props.$color};
  border: 1px solid ${props => props.$border};
`;

const QuickForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const FormLabel = styled.label`
  font-size: 0.75rem;
  font-weight: 700;
  color: #8B949E;
  text-transform: uppercase;
  letter-spacing: 0.03em;
`;

const DarkInput = styled.input`
  background: #0D1117 !important;
  border: 1px solid #30363D !important;
  color: #C9D1D9 !important;
  border-radius: 6px !important;
  padding: 0.5rem 0.75rem !important;
  font-size: 0.85rem !important;
  outline: none;

  &:focus {
    border-color: #58A6FF !important;
    box-shadow: 0 0 0 3px rgba(88, 166, 255, 0.15) !important;
  }
`;

const DarkSelect = styled.select`
  background: #0D1117 !important;
  border: 1px solid #30363D !important;
  color: #C9D1D9 !important;
  border-radius: 6px !important;
  padding: 0.5rem 0.75rem !important;
  font-size: 0.85rem !important;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: #58A6FF !important;
  }
`;

const WorkspaceButton = styled.button`
  background: ${props => props.danger ? 'rgba(248, 81, 73, 0.15)' : props.secondary ? '#21262D' : '#238636'};
  color: ${props => props.danger ? '#F85149' : props.secondary ? '#C9D1D9' : '#ffffff'};
  border: 1px solid ${props => props.danger ? 'rgba(248, 81, 73, 0.2)' : props.secondary ? '#30363D' : '#2ea44f'};
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  transition: all 0.12s;

  &:hover {
    background: ${props => props.danger ? 'rgba(248, 81, 73, 0.25)' : props.secondary ? '#30363D' : '#2ea44f'};
  }
`;

const PharmacyDashboard = () => {
  const userStr = sessionStorage.getItem('medifind_user');
  const user = userStr ? JSON.parse(userStr) : null;
  const pharmacyId = user?.pharmacyId;

  const [activeTab, setActiveTab] = useState('overview');
  const [pharmacy, setPharmacy] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Form States (CRUD)
  const [editingId, setEditingId] = useState(null);
  const [inventoryForm, setInventoryForm] = useState({ medicineVariantId: '', quantity: '', price: '', verified: true });

  const loadData = async () => {
    if (!pharmacyId) return;
    setLoading(true);
    try {
      const [resData, invData, phData, varData] = await Promise.all([
        getReservations(),
        getInventories(),
        getPharmacies(),
        getVariants()
      ]);
      setReservations(resData.filter(r => r.inventory?.pharmacy?.id === pharmacyId));
      setLowStock(invData.filter(i => i.pharmacy?.id === pharmacyId && i.quantity <= 10));
      setInventories(invData.filter(i => i.pharmacy?.id === pharmacyId));
      setPharmacy(phData.find(p => p.id === pharmacyId));
      setVariants(varData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [pharmacyId]);

  const handleStatusChange = async (resId, newStatus) => {
    setActionLoading(true);
    try {
      await updateReservationStatus(resId, newStatus);
      loadData();
    } catch (err) {
      alert('Error updating reservation: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleInventoryEditClick = (record) => {
    setEditingId(record.id);
    setInventoryForm({
      medicineVariantId: record.medicineVariant?.id || '',
      quantity: record.quantity || '',
      price: record.price || '',
      verified: record.verified !== false
    });
  };

  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        pharmacy: { id: pharmacyId },
        medicineVariant: { id: inventoryForm.medicineVariantId },
        quantity: parseInt(inventoryForm.quantity),
        price: parseFloat(inventoryForm.price),
        verified: inventoryForm.verified,
        lastUpdated: new Date().toISOString().slice(0, 19),
        verifiedAt: inventoryForm.verified ? new Date().toISOString().slice(0, 19) : null
      };

      if (editingId) {
        await updateInventory(editingId, payload);
      } else {
        await createInventory(payload);
      }
      setEditingId(null);
      setInventoryForm({ medicineVariantId: '', quantity: '', price: '', verified: true });
      loadData();
    } catch (err) {
      alert('Error saving inventory: ' + err.message);
    }
  };

  const handleInventoryDelete = async (id) => {
    if (!window.confirm('Delete this stock record?')) return;
    try {
      await deleteInventory(id);
      loadData();
    } catch (err) {
      alert('Error deleting stock: ' + err.message);
    }
  };

  const pendingCount = reservations.filter(r => r.status === 'PENDING').length;
  const totalValue = inventories.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0);
  const totalItems = inventories.length;

  const statCards = [
    {
      label: 'Unique Medicines',
      value: totalItems,
      icon: <Layers size={18} />,
      color: '#58A6FF',
      bg: 'rgba(56, 139, 253, 0.1)',
      change: 'Catalog items on shelf'
    },
    {
      label: 'Inventory Value',
      value: `₹${totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
      icon: <DollarSign size={18} />,
      color: '#3FB950',
      bg: 'rgba(46, 160, 67, 0.1)',
      change: 'Calculated store value'
    },
    {
      label: 'Active Holds',
      value: reservations.length,
      icon: <Clock size={18} />,
      color: '#A371F7',
      bg: 'rgba(137, 87, 229, 0.1)',
      change: `${pendingCount} approvals pending`
    },
    {
      label: 'Low Stock Alerts',
      value: lowStock.length,
      icon: <AlertTriangle size={18} />,
      color: '#D29922',
      bg: 'rgba(210, 153, 34, 0.1)',
      change: 'Needs reorder replenishment'
    }
  ];

  return (
    <GridContainer>
      <PageHeader>
        <div>
          <StoreTitle>
            <Building2 size={20} style={{ color: '#58A6FF' }} />
            {pharmacy ? pharmacy.pharmacyName : 'Workspace Console'}
          </StoreTitle>
          {pharmacy && (
            <HeaderMeta>
              <MapPin size={12} />
              <span>{pharmacy.address || pharmacy.city || 'Indiranagar'}</span>
              <span>·</span>
              <span style={{ color: '#3FB950', fontWeight: 600 }}>Active Terminal</span>
            </HeaderMeta>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <WorkspaceButton secondary onClick={loadData}>
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Sync Workspace
          </WorkspaceButton>
        </div>
      </PageHeader>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: '#8B949E' }}>
          <Loader className="animate-spin" size={24} />
        </div>
      ) : (
        <>
          {/* Workspace stats cards */}
          <StatGrid>
            {statCards.map((c, idx) => (
              <StatCard key={idx}>
                <IconWrapper $bg={c.bg} $color={c.color}>
                  {c.icon}
                </IconWrapper>
                <div>
                  <StatLabel>{c.label}</StatLabel>
                  <StatValue>{c.value}</StatValue>
                  <StatChange>{c.change}</StatChange>
                </div>
              </StatCard>
            ))}
          </StatGrid>

          {/* Inner Tab switching */}
          <TabRow>
            <TabButton $active={activeTab === 'overview'} onClick={() => { setActiveTab('overview'); setEditingId(null); }}>
              <Activity size={13} /> Overview & Holds
            </TabButton>
            <TabButton $active={activeTab === 'inventory'} onClick={() => { setActiveTab('inventory'); setEditingId(null); }}>
              <Sliders size={13} /> Stock Registry
            </TabButton>
          </TabRow>

          {/* Active Tab contents */}
          {activeTab === 'overview' && (
            <ContentPanel split>
              {/* Reservations queue list */}
              <PanelCard>
                <PanelHeader>
                  <PanelTitle><Clock size={14} style={{ color: '#A371F7' }} /> Reservations Holds Queue</PanelTitle>
                  {pendingCount > 0 && (
                    <DarkBadge $bg="rgba(240, 136, 62, 0.15)" $color="#F0883E" $border="rgba(240, 136, 62, 0.2)">
                      {pendingCount} Pending
                    </DarkBadge>
                  )}
                </PanelHeader>
                <PanelBody>
                  {reservations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#8B949E', fontSize: '0.82rem' }}>
                      No stock reservation holds found.
                    </div>
                  ) : (
                    reservations.map(res => (
                      <DarkListItem key={res.id}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#F0F6FC', margin: 0 }}>
                            {res.inventory?.medicineVariant?.brandName} {res.inventory?.medicineVariant?.strength}
                          </h4>
                          <p style={{ fontSize: '0.78rem', color: '#8B949E', margin: '0.2rem 0 0 0' }}>
                            Quantity Requested: {res.quantity} · Customer: {res.user?.username || 'Patient'}
                          </p>
                          <div style={{ marginTop: '0.5rem' }}>
                            <DarkBadge 
                              $bg={res.status === 'PENDING' ? 'rgba(210, 153, 34, 0.1)' : 'rgba(46, 160, 67, 0.1)'}
                              $color={res.status === 'PENDING' ? '#D29922' : '#3FB950'}
                              $border={res.status === 'PENDING' ? 'rgba(210, 153, 34, 0.2)' : 'rgba(46, 160, 67, 0.2)'}
                            >
                              {res.status}
                            </DarkBadge>
                          </div>
                        </div>
                        {res.status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <WorkspaceButton disabled={actionLoading} onClick={() => handleStatusChange(res.id, 'CONFIRMED')} title="Approve Reservation">
                              <Check size={13} /> Confirm
                            </WorkspaceButton>
                            <WorkspaceButton danger disabled={actionLoading} onClick={() => handleStatusChange(res.id, 'CANCELLED')} title="Reject Reservation">
                              <X size={13} /> Reject
                            </WorkspaceButton>
                          </div>
                        )}
                      </DarkListItem>
                    ))
                  )}
                </PanelBody>
              </PanelCard>

              {/* Low Stock Alerts */}
              <PanelCard>
                <PanelHeader>
                  <PanelTitle><AlertTriangle size={14} style={{ color: '#D29922' }} /> Low Stock Warnings</PanelTitle>
                </PanelHeader>
                <PanelBody>
                  {lowStock.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '2rem 0', color: '#3FB950' }}>
                      <ShieldCheck size={28} />
                      <strong style={{ fontSize: '0.88rem' }}>Stock levels healthy</strong>
                    </div>
                  ) : (
                    lowStock.map(item => (
                      <div key={item.id} style={{ background: 'rgba(210, 153, 34, 0.05)', border: '1px solid rgba(210, 153, 34, 0.15)', borderRadius: '6px', padding: '0.85rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                        <AlertTriangle size={14} style={{ color: '#D29922', marginTop: '2px', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong style={{ fontSize: '0.85rem', color: '#F0F6FC', display: 'block' }}>{item.medicineVariant?.brandName} ({item.medicineVariant?.strength})</strong>
                          <span style={{ fontSize: '0.78rem', color: '#8B949E' }}>Only {item.quantity} units left</span>
                        </div>
                      </div>
                    ))
                  )}
                </PanelBody>
              </PanelCard>
            </ContentPanel>
          )}

          {activeTab === 'inventory' && (
            <ContentPanel split>
              {/* Registry Stock Table */}
              <PanelCard>
                <PanelHeader>
                  <PanelTitle><Package size={14} style={{ color: '#58A6FF' }} /> Verified Active Stock Registry</PanelTitle>
                </PanelHeader>
                <PanelBody>
                  {inventories.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#8B949E', fontSize: '0.82rem' }}>
                      No active registry items. Select brand variants on the right panel to check in stock.
                    </div>
                  ) : (
                    inventories.map(inv => (
                      <DarkListItem key={inv.id}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#F0F6FC', margin: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {inv.medicineVariant?.brandName} ({inv.medicineVariant?.strength})
                          </h4>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', alignItems: 'center' }}>
                            <DarkBadge 
                              $bg={inv.quantity === 0 ? 'rgba(248, 81, 73, 0.1)' : inv.quantity <= 10 ? 'rgba(210, 153, 34, 0.1)' : 'rgba(46, 160, 67, 0.1)'}
                              $color={inv.quantity === 0 ? '#F85149' : inv.quantity <= 10 ? '#D29922' : '#3FB950'}
                              $border={inv.quantity === 0 ? 'rgba(248, 81, 73, 0.2)' : inv.quantity <= 10 ? 'rgba(210, 153, 34, 0.2)' : 'rgba(46, 160, 67, 0.2)'}
                            >
                              {inv.quantity === 0 ? 'Out of stock' : `${inv.quantity} Units`}
                            </DarkBadge>
                            <span style={{ color: '#8B949E', fontSize: '0.8rem' }}>
                              ₹{inv.price?.toFixed(2)}/unit
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                          <WorkspaceButton secondary style={{ padding: '0.4rem', borderRadius: '6px' }} onClick={() => handleInventoryEditClick(inv)} title="Modify Item">
                            <Edit2 size={11} />
                          </WorkspaceButton>
                          <WorkspaceButton danger style={{ padding: '0.4rem', borderRadius: '6px' }} onClick={() => handleInventoryDelete(inv.id)} title="Delete Registry Record">
                            <Trash2 size={11} />
                          </WorkspaceButton>
                        </div>
                      </DarkListItem>
                    ))
                  )}
                </PanelBody>
              </PanelCard>

              {/* CRUD Form */}
              <PanelCard>
                <PanelHeader>
                  <PanelTitle><Sliders size={14} style={{ color: '#58A6FF' }} /> {editingId ? 'Modify Stock Registry' : 'Register New Stock'}</PanelTitle>
                </PanelHeader>
                <PanelBody>
                  <QuickForm onSubmit={handleInventorySubmit}>
                    <FormGroup>
                      <FormLabel>Medicine Brand Variant</FormLabel>
                      <DarkSelect
                        required
                        value={inventoryForm.medicineVariantId}
                        onChange={e => setInventoryForm({ ...inventoryForm, medicineVariantId: e.target.value })}
                      >
                        <option value="">Select Variant...</option>
                        {variants.map(v => (
                          <option key={v.id} value={v.id}>{v.brandName} ({v.strength})</option>
                        ))}
                      </DarkSelect>
                    </FormGroup>

                    <FormGroup>
                      <FormLabel>Stock Quantity</FormLabel>
                      <DarkInput
                        required
                        type="number"
                        min="0"
                        placeholder="e.g., 250"
                        value={inventoryForm.quantity}
                        onChange={e => setInventoryForm({ ...inventoryForm, quantity: e.target.value })}
                      />
                    </FormGroup>

                    <FormGroup>
                      <FormLabel>Unit Sale Price (₹)</FormLabel>
                      <DarkInput
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g., 34.50"
                        value={inventoryForm.price}
                        onChange={e => setInventoryForm({ ...inventoryForm, price: e.target.value })}
                      />
                    </FormGroup>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                      <input 
                        type="checkbox"
                        id="form-verified"
                        checked={inventoryForm.verified}
                        onChange={e => setInventoryForm({ ...inventoryForm, verified: e.target.checked })}
                        style={{ cursor: 'pointer', accentColor: '#3FB950' }}
                      />
                      <label htmlFor="form-verified" style={{ fontSize: '0.78rem', color: '#C9D1D9', cursor: 'pointer' }}>Mark as Verified Shelf Stock</label>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <WorkspaceButton type="submit" style={{ flex: 1 }}>
                        <Plus size={13} /> {editingId ? 'Apply Changes' : 'Check-In Stock'}
                      </WorkspaceButton>
                      {editingId && (
                        <WorkspaceButton secondary type="button" onClick={() => { setEditingId(null); setInventoryForm({ medicineVariantId: '', quantity: '', price: '', verified: true }); }}>
                          Cancel
                        </WorkspaceButton>
                      )}
                    </div>
                  </QuickForm>
                </PanelBody>
              </PanelCard>
            </ContentPanel>
          )}
        </>
      )}
    </GridContainer>
  );
};

export default PharmacyDashboard;
