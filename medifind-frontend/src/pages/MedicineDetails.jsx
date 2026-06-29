import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getVariants, getInventories } from '../services/api';
import { ArrowLeft, MapPin, Package, Phone, CheckCircle2, ShieldCheck, HelpCircle, Layers, Activity } from 'lucide-react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const MedicineDetails = () => {
  const { variantId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [variant, setVariant] = useState(null);
  const [stockingPharmacies, setStockingPharmacies] = useState([]);
  const [alternatives, setAlternatives] = useState([]);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [allVariants, allInventories] = await Promise.all([
          getVariants(),
          getInventories()
        ]);

        const currentVariant = allVariants.find(v => String(v.id) === String(variantId));
        
        if (!currentVariant) {
          setVariant(null);
          setLoading(false);
          return;
        }

        setVariant(currentVariant);

        // Find available pharmacies stocking this variant
        const pharmaciesStocking = allInventories.filter(inv => String(inv.medicineVariant?.id) === String(variantId));
        setStockingPharmacies(pharmaciesStocking);

        // Find alternative brand variants under the same medicine master (generic)
        if (currentVariant.medicineMaster?.id) {
          const masterId = currentVariant.medicineMaster.id;
          const altVariants = allVariants.filter(v => v.medicineMaster?.id === masterId && String(v.id) !== String(variantId));
          setAlternatives(altVariants);
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [variantId]);

  // WebSocket live inventory updates
  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws-inventory');
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe('/topic/inventory', (message) => {
          try {
            const updatedItem = JSON.parse(message.body);
            setStockingPharmacies(prev => prev.map(inv => {
              const invBrand = inv.medicineVariant?.brandName || '';
              const invStrength = inv.medicineVariant?.strength || '';
              const invMedName = (invBrand + (invStrength ? ' ' + invStrength : '')).trim();
              
              if (inv.pharmacy?.pharmacyName === updatedItem.pharmacyName && 
                  invMedName === updatedItem.medicineName) {
                return { ...inv, quantity: updatedItem.quantity, price: updatedItem.price };
              }
              return inv;
            }));
          } catch (e) { console.error('WS parse error:', e); }
        });
      },
    });
    client.activate();
    return () => { client.deactivate(); };
  }, [variant]);

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  if (!variant) {
    return (
      <div className="empty-state">
        <HelpCircle size={48} style={{ color: 'var(--text-muted)' }} />
        <h3>Medicine Record Not Found</h3>
        <p>The requested medicine details could not be retrieved from the catalog network.</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} />
          <span>Go Back</span>
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
      
      {/* Back navigation */}
      <button 
        onClick={() => navigate(-1)} 
        className="btn btn-outline" 
        style={{ marginBottom: '1.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
      >
        <ArrowLeft size={16} />
        <span>Back to Search</span>
      </button>

      {/* Main Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Medicine Profile & Availability */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card 1: Main Header & Specs */}
          <div className="med-card glass-card" style={{ padding: '2.5rem' }}>
            <div style={{ borderBottom: '1px solid var(--divider)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: '900', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
                    {variant.brandName}
                  </h1>
                  <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span>Generic Composition:</span>
                    <span style={{ color: 'var(--primary)', fontWeight: '700' }}>
                      {variant.medicineMaster?.genericName?.includes('-')
                        ? variant.medicineMaster.genericName.split('-')[0].trim()
                        : variant.medicineMaster?.genericName}
                    </span>
                    {variant.medicineMaster?.genericName?.includes('-') && (
                      <span className="category-badge" style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: 'var(--primary)',
                        background: 'var(--primary-light)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: 'var(--radius-pill)',
                      }}>
                        {variant.medicineMaster.genericName.split('-')[1].trim()}
                      </span>
                    )}
                  </p>
                </div>
                <span 
                  className="stock-badge instock"
                  style={{ 
                    padding: '0.4rem 1rem', 
                    fontSize: '0.85rem', 
                    background: 'var(--primary-light)', 
                    color: 'var(--primary)', 
                    borderColor: 'rgba(2, 132, 199, 0.25)',
                    fontWeight: '700'
                  }}
                >
                  {variant.dosageForm || 'Tablet'}
                </span>
              </div>
            </div>

            {/* Technical Specs grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Manufacturer</span>
                <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.15rem', display: 'block' }}>{variant.manufacturer || 'N/A'}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Strength / Composition</span>
                <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.15rem', display: 'block' }}>{variant.strength || 'N/A'}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Therapeutic Classification</span>
                <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-dark)', marginTop: '0.15rem', display: 'block' }}>
                  {variant.medicineMaster?.category || 
                   (variant.medicineMaster?.genericName?.includes('-') 
                     ? variant.medicineMaster.genericName.split('-')[1].trim() 
                     : 'General medicine')}
                </span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>MSRP Price</span>
                <span style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '0.15rem', display: 'block' }}>₹{variant.price ? variant.price.toFixed(2) : 'N/A'}</span>
              </div>
            </div>

            {/* Description / Information */}
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--divider)', paddingTop: '1.5rem' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Clinical Profile & Indicators</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {variant.medicineMaster?.description && (
                  <div>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Product Summary</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{variant.medicineMaster.description}</p>
                  </div>
                )}

                <div>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Therapeutic Uses</strong>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {(() => {
                      const generic = variant.medicineMaster?.genericName || '';
                      if (generic.toLowerCase().includes('paracetamol')) return "Relief of mild to moderate pain (such as headache, toothache, backache, periods pain) and reduction of fever.";
                      if (generic.toLowerCase().includes('metformin')) return "Management of type 2 diabetes mellitus, improving glycemic control in adults and children.";
                      if (generic.toLowerCase().includes('salbutamol')) return "Quick relief of bronchospasm in asthma, chronic bronchitis, and other respiratory disorders.";
                      if (generic.toLowerCase().includes('isosorbide')) return "Prevention of angina pectoris (chest pain) due to coronary artery disease.";
                      if (generic.toLowerCase().includes('amoxicillin')) return "Treatment of bacterial infections of the ears, nose, throat, urinary tract, and lungs.";
                      return "Used for therapeutic treatment as indicated by clinical practitioners for " + generic + ".";
                    })()}
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Side Effects</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      {(() => {
                        const generic = variant.medicineMaster?.genericName || '';
                        if (generic.toLowerCase().includes('paracetamol')) return "Rare: skin rash, swelling. Liver damage possible with high overdoses.";
                        if (generic.toLowerCase().includes('metformin')) return "Nausea, vomiting, diarrhea, abdominal pain, metallic taste.";
                        if (generic.toLowerCase().includes('salbutamol')) return "Tremor, headache, tachycardia (rapid heart rate), palpitations.";
                        if (generic.toLowerCase().includes('isosorbide')) return "Headache, dizziness, lightheadedness, flushing.";
                        if (generic.toLowerCase().includes('amoxicillin')) return "Diarrhea, nausea, vomiting, skin rash, yeast infections.";
                        return "Gastrointestinal discomfort, nausea, mild headaches, or dizziness.";
                      })()}
                    </p>
                  </div>

                  <div>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--danger)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Safety Warnings</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      {(() => {
                        const generic = variant.medicineMaster?.genericName || '';
                        if (generic.toLowerCase().includes('paracetamol')) return "Do not exceed recommended dose. Avoid other paracetamol products.";
                        if (generic.toLowerCase().includes('metformin')) return "Lactic acidosis risk. Monitor renal function closely. Avoid excessive alcohol.";
                        if (generic.toLowerCase().includes('salbutamol')) return "Use caution in patients with cardiovascular disorders or hyperthyroidism.";
                        if (generic.toLowerCase().includes('isosorbide')) return "Do not use with sildenafil or other PDE5 inhibitors. Severe low blood pressure risk.";
                        if (generic.toLowerCase().includes('amoxicillin')) return "Finish entire prescribed course. Do not take if penicillin allergic.";
                        return "Keep out of reach of children. Follow prescribed dosage guidance strictly.";
                      })()}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', borderTop: '1px dashed var(--border)', paddingTop: '1rem' }}>
                  <div>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Pregnancy Safety</strong>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {(() => {
                        const generic = variant.medicineMaster?.genericName || '';
                        if (generic.toLowerCase().includes('paracetamol') || generic.toLowerCase().includes('amoxicillin')) return "Generally safe. Consult physician before use.";
                        return "Safety not fully established. Consult obstetrician first.";
                      })()}
                    </span>
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Pediatric Safety</strong>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {(() => {
                        const generic = variant.medicineMaster?.genericName || '';
                        if (generic.toLowerCase().includes('isosorbide')) return "Not recommended for children.";
                        if (generic.toLowerCase().includes('metformin')) return "Approved for age 10+. Adjust dosage.";
                        return "Safe under correct weight-based dosage guidance.";
                      })()}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Card 2: Stock Availability in Nearby Pharmacies */}
          <div className="med-card glass-card" style={{ padding: '2.5rem' }}>
            <h3 className="section-title" style={{ fontSize: '1.3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Activity size={22} style={{ color: 'var(--success)' }} />
              <span>Available Pharmacies & Inventory Feeds</span>
            </h3>

            {stockingPharmacies.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--bg-surface)', border: '1px dotted var(--border)', borderRadius: '16px' }}>
                <Package size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: '700' }}>Out of Stock Locally</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '360px', margin: '0.25rem auto 0' }}>
                  This medicine is not currently available in any partner pharmacies. Try checking alternative brands in the list.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {stockingPharmacies.map(inv => {
                  let badgeClass = 'instock';
                  let badgeText = `${inv.quantity} Available`;
                  if (inv.quantity === 0) {
                    badgeClass = 'outstock';
                    badgeText = 'Out of Stock';
                  } else if (inv.quantity <= 10) {
                    badgeClass = 'lowstock';
                    badgeText = `Low Stock (${inv.quantity})`;
                  }

                  return (
                    <div 
                      key={inv.id} 
                      style={{ 
                        border: '1px solid var(--divider)', 
                        borderRadius: '16px', 
                        padding: '1.25rem 1.5rem', 
                        background: 'var(--bg-surface)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.875rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {inv.pharmacy?.pharmacyName}
                            {inv.verified && (
                              <span className="verified-badge" style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem' }}>
                                <CheckCircle2 size={10} />
                                Verified Stock
                              </span>
                            )}
                          </h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                            <MapPin size={12} style={{ color: 'var(--text-muted)' }} />
                            <span>{inv.pharmacy?.address}, {inv.pharmacy?.city}</span>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span className={`stock-badge ${badgeClass}`} style={{ fontSize: '0.75rem', fontWeight: '700' }}>
                            {badgeText}
                          </span>
                          <div style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--primary)', fontFamily: 'var(--font-display)', marginTop: '0.25rem' }}>
                            ₹{inv.price?.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div 
                        style={{ 
                          borderTop: '1px solid var(--divider)', 
                          paddingTop: '0.75rem', 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.5rem'
                        }}
                      >
                        {inv.pharmacy?.phoneNumber ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Phone size={13} style={{ color: 'var(--text-muted)' }} />
                            <a href={`tel:${inv.pharmacy.phoneNumber}`} style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem' }}>
                              Call Pharmacy: {inv.pharmacy.phoneNumber}
                            </a>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No phone listed</span>
                        )}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Last update: {inv.lastUpdated ? new Date(inv.lastUpdated).toLocaleDateString() : 'Real-time'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Generic Alternatives */}
        <div>
          <div className="med-card glass-card" style={{ padding: '1.5rem' }}>
            <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={18} style={{ color: 'var(--primary)' }} />
              <span>Generic Alternatives</span>
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: '1.4' }}>
              Same generic composition (<strong>{variant.medicineMaster?.genericName}</strong>) but manufactured by other partners.
            </p>

            {alternatives.length === 0 ? (
              <div style={{ padding: '1.5rem 0.5rem', textAlign: 'center', background: 'var(--bg-surface)', border: '1px dashed var(--border)', borderRadius: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                No alternative brand variants currently cataloged.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {alternatives.map(alt => (
                  <Link 
                    key={alt.id} 
                    to={`/medicine/${alt.id}`}
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      padding: '0.875rem 1rem', 
                      background: 'var(--bg-surface)', 
                      border: '1px solid var(--divider)', 
                      borderRadius: '12px',
                      transition: 'var(--transition)',
                      cursor: 'pointer'
                    }}
                    className="quick-pill-alternative"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--primary)' }}>{alt.brandName}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>{alt.strength}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      <span>{alt.manufacturer}</span>
                      {alt.price && <strong style={{ color: 'var(--text-primary)' }}>₹{alt.price.toFixed(2)}</strong>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MedicineDetails;
