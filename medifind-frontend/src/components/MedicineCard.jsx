import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { MapPin, Package, Phone, CheckCircle2, Clock, Info } from 'lucide-react';

const pulseUpdate = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); border-color: var(--theme-primary); }
  100% { transform: scale(1); }
`;

const textFlash = keyframes`
  0% { color: var(--theme-text-light); }
  50% { color: var(--theme-primary); }
  100% { color: var(--theme-text-light); }
`;

const badgeFlash = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.1); filter: brightness(1.2); }
  100% { transform: scale(1); }
`;

const CardContainer = styled.div`
  background: var(--theme-glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--theme-glass-border);
  border-radius: var(--radius-lg, 16px);
  padding: 1.5rem;
  box-shadow: var(--theme-shadow);
  color: var(--theme-text-primary);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: ${props => props.animate ? pulseUpdate : 'none'} 1.5s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: var(--theme-primary);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
    transform: translateY(-4px);
  }
`;

const CardTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
`;

const MedName = styled.h3`
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--theme-text-light);
  margin: 0;
`;

const VerifiedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
`;

const PharmacyInfoBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  padding: 0.75rem;
  border: 1px solid var(--theme-glass-border);
`;

const PharmacyNameLink = styled.span`
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
  text-decoration: underline;
  color: var(--theme-primary);
  
  &:hover {
    filter: brightness(1.2);
  }
`;

const OpenBadge = styled.span`
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--theme-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  margin-left: auto;
  border: 1px solid var(--theme-glass-border);
  flex-shrink: 0;
`;

const ClosedBadge = styled.span`
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--theme-text-secondary);
  background: rgba(255, 255, 255, 0.03);
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  margin-left: auto;
  border: 1px solid var(--theme-glass-border);
  flex-shrink: 0;
`;

const ActionButtonsRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const CardButton = styled.button`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.6rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  
  background: ${props => props.primary ? 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-secondary) 100%)' : 'rgba(255, 255, 255, 0.05)'};
  color: ${props => props.primary ? 'black' : 'var(--theme-text-light)'};
  border: 1px solid ${props => props.primary ? 'transparent' : 'var(--theme-glass-border)'};
  
  &:hover {
    filter: brightness(1.15);
    background: ${props => props.primary ? 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-secondary) 100%)' : 'rgba(255, 255, 255, 0.08)'};
  }
`;

const AlternativesSection = styled.div`
  border-top: 1px dashed var(--theme-glass-border);
  padding-top: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const AlternativeItem = styled.div`
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--theme-glass-border);
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
`;

const PriceValue = styled.div`
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--theme-text-light);
  animation: ${props => props.animate ? textFlash : 'none'} 1.5s ease;
`;

const StockBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  animation: ${props => props.animate ? badgeFlash : 'none'} 1.5s ease;
  
  background: ${props => {
    if (props.status === 'out') return 'rgba(239, 68, 68, 0.15)';
    if (props.status === 'low') return 'rgba(245, 158, 11, 0.15)';
    return 'rgba(16, 185, 129, 0.15)';
  }};
  
  color: ${props => {
    if (props.status === 'out') return '#ef4444';
    if (props.status === 'low') return '#f59e0b';
    return '#10b981';
  }};
  
  border: 1px solid ${props => {
    if (props.status === 'out') return 'rgba(239, 68, 68, 0.3)';
    if (props.status === 'low') return 'rgba(245, 158, 11, 0.3)';
    return 'rgba(16, 185, 129, 0.3)';
  }};
`;

const MedicineCard = ({ result, userLocation, isPublic = false }) => {
  const navigate = useNavigate();
  const {
    pharmacyName,
    medicineName,
    quantity,
    price,
    genericName,
    address,
    phone,
    distance,
    isVerified,
    openNow,
    latitude,
    longitude,
    pharmacyId,
    medicineVariantId,
    distanceKm,
    estimatedMinutes,
  } = result;

  const [animate, setAnimate] = useState(false);
  const firstRender = useRef(true);
  const userCoords = userLocation || { lat: 12.971598, lng: 77.641296 };
  const [alternatives, setAlternatives] = useState([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setAnimate(true);
    const timer = setTimeout(() => setAnimate(false), 1500);
    return () => clearTimeout(timer);
  }, [quantity, price]);

  useEffect(() => {
    const fetchAlternatives = async () => {
      setLoadingAlternatives(true);
      try {
        const [variantsRes, invRes] = await Promise.all([
          fetch('http://localhost:8080/api/variants'),
          fetch('http://localhost:8080/api/inventory')
        ]);
        if (variantsRes.ok && invRes.ok) {
          const variants = await variantsRes.json();
          const inventories = await invRes.json();

          let currentVar = null;
          const cardName = medicineName.trim().toLowerCase();

          for (const v of variants) {
            const fullName = `${v.brandName} ${v.strength}`.trim().toLowerCase();
            const brandLower = v.brandName.trim().toLowerCase();
            if (cardName === fullName || cardName.includes(fullName) || cardName.includes(brandLower)) {
              currentVar = v;
              break;
            }
          }

          if (currentVar && currentVar.master) {
            if (currentVar.master.category) {
              setCategory(currentVar.master.category);
            }
            const otherVariants = variants.filter(v => v.master && v.master.id === currentVar.master.id && v.id !== currentVar.id);
            
            const mappedAlts = otherVariants.map(alt => {
              const localInv = inventories.find(inv => 
                inv.pharmacy && (inv.pharmacy.name === pharmacyName || inv.pharmacy.pharmacyName === pharmacyName) && 
                inv.medicineVariant && inv.medicineVariant.id === alt.id
              );
              
              const globalInvs = inventories.filter(inv => 
                inv.medicineVariant && inv.medicineVariant.id === alt.id && 
                inv.quantity > 0
              );

              let availabilityState = 'Out of Stock';
              let availabilityClass = 'out';
              
              if (localInv && localInv.quantity > 0) {
                availabilityState = `In Stock Here (${localInv.quantity} left)`;
                availabilityClass = 'here';
              } else if (globalInvs.length > 0) {
                const totalQty = globalInvs.reduce((acc, inv) => acc + inv.quantity, 0);
                availabilityState = `In Stock at ${globalInvs.length} other pharmacy (${totalQty} units)`;
                availabilityClass = 'other';
              }

              return {
                ...alt,
                availabilityState,
                availabilityClass
              };
            });
            setAlternatives(mappedAlts);
          }
        }
      } catch (err) {
        console.error('Error loading alternatives:', err);
      } finally {
        setLoadingAlternatives(false);
      }
    };
    fetchAlternatives();
  }, [medicineName, pharmacyName]);

  const handleViewDetails = async () => {
    if (isPublic) {
      alert("Please sign in to view detailed catalog information.");
      navigate('/login');
      return;
    }
    if (medicineVariantId) {
      navigate(`/medicine/${medicineVariantId}`);
      return;
    }
    try {
      const response = await fetch('http://localhost:8080/api/variants');
      const actualResponse = response;
      if (actualResponse.ok) {
        const variants = await actualResponse.json();
        const match = variants.find(v => {
          const fullName = `${v.brandName} ${v.strength}`.trim().toLowerCase();
          return fullName === medicineName.trim().toLowerCase() || 
                 medicineName.toLowerCase().includes(v.brandName.toLowerCase());
        });
        if (match) {
          navigate(`/medicine/${match.id}`);
        } else {
          alert('Detailed catalog information is not currently available for this variant.');
        }
      }
    } catch (err) {
      console.error('Error fetching variants in MedicineCard:', err);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return d;
  };

  let stockClass = 'instock';
  let stockText  = 'In Stock';
  if (quantity <= 0) {
    stockClass = 'out';
    stockText  = 'Out of Stock';
  } else if (quantity <= 10) {
    stockClass = 'low';
    stockText  = `Low — ${quantity} left`;
  } else {
    stockClass = 'in';
    stockText = `${quantity} Available`;
  }

  const verified  = isVerified !== false;
  const isOpen    = openNow !== false;

  const calcDist = (distanceKm !== null && distanceKm !== undefined) 
    ? distanceKm 
    : calculateDistance(userCoords.lat, userCoords.lng, latitude, longitude);
  const distText = calcDist 
    ? `${calcDist.toFixed(1)} km away` + (estimatedMinutes ? ` (~${estimatedMinutes} mins drive)` : '') 
    : (distance ? `${distance} km away` : '1.5 km away');

  const addressVal = address || 'Address not specified';
  const phoneVal   = phone || 'Phone not available';
  const genericVal = genericName || 'Generic formula not specified';
  const hasHyphen = genericVal.includes('-');
  const displayGenericName = hasHyphen ? genericVal.split('-')[0].trim() : genericVal;
  const displayCategory = hasHyphen ? genericVal.split('-')[1].trim() : (category || result.category || '');

  return (
    <CardContainer animate={animate}>
      <CardTop>
        <div style={{ flex: 1, minWidth: 0 }}>
          <MedName>{medicineName}</MedName>
          <div style={{ color: 'var(--theme-primary)', fontWeight: 600, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <span>Formula: {displayGenericName}</span>
            {displayCategory && (
              <span style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--theme-primary)',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '0.15rem 0.5rem',
                borderRadius: '9999px',
                border: '1px solid var(--theme-glass-border)'
              }}>
                {displayCategory}
              </span>
            )}
          </div>
        </div>
        {verified && (
          <VerifiedBadge>
            <CheckCircle2 size={11} />
            Verified Stock
          </VerifiedBadge>
        )}
      </CardTop>

      <PharmacyInfoBox>
        <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '0.5rem' }}>
          <MapPin size={14} style={{ color: 'var(--theme-primary)', flexShrink: 0 }} />
          {pharmacyId ? (
            <PharmacyNameLink 
              onClick={() => {
                if (isPublic) {
                  alert("Please sign in to view pharmacy details.");
                  navigate('/login');
                } else {
                  navigate(`/pharmacy/${pharmacyId}`);
                }
              }}
              title="View Pharmacy & Reviews"
            >
              {pharmacyName}
            </PharmacyNameLink>
          ) : (
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--theme-text-light)' }}>{pharmacyName}</span>
          )}
          {isOpen ? (
            <OpenBadge>Open Now</OpenBadge>
          ) : (
            <ClosedBadge>Closed</ClosedBadge>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', marginTop: '0.2rem' }}>
          <MapPin size={12} style={{ color: 'var(--theme-text-secondary)', flexShrink: 0, marginTop: '3px' }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--theme-text-secondary)', wordBreak: 'break-word', whiteSpace: 'normal' }}>
            Address: {addressVal}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <MapPin size={12} style={{ color: 'var(--theme-text-secondary)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--theme-text-secondary)' }}>
            Distance: <strong>{distText}</strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Phone size={12} style={{ color: 'var(--theme-text-secondary)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--theme-text-secondary)' }}>
            Phone:{' '}
            {phoneVal !== 'Phone not available' ? (
              <a
                href={`tel:${phoneVal.split(',')[0].trim()}`}
                style={{ color: 'var(--theme-primary)', fontWeight: 700, textDecoration: 'underline' }}
              >
                {phoneVal}
              </a>
            ) : (
              'Not available'
            )}
          </span>
        </div>
      </PharmacyInfoBox>

      <ActionButtonsRow>
        <CardButton onClick={handleViewDetails}>
          <Info size={14} />
          <span>Medicine Info</span>
        </CardButton>
        {pharmacyId && (
          <CardButton 
            primary
            onClick={() => {
              if (isPublic) {
                alert("Please sign in to reserve medicines.");
                navigate('/login');
              } else {
                navigate(`/pharmacy/${pharmacyId}`);
              }
            }} 
          >
            <Clock size={14} />
            <span>Reserve Hold</span>
          </CardButton>
        )}
      </ActionButtonsRow>

      <AlternativesSection>
        <div style={{
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--theme-text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <Info size={12} style={{ color: 'var(--theme-primary)' }} />
          <span>Generic Substitutions & Alternatives:</span>
        </div>
        
        {loadingAlternatives ? (
          <span style={{ fontSize: '0.75rem', color: 'var(--theme-text-secondary)', fontStyle: 'italic' }}>Searching substitutions…</span>
        ) : alternatives.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {alternatives.map((alt) => (
              <AlternativeItem key={alt.id}>
                <div>
                  <span style={{ fontWeight: 700, color: 'var(--theme-text-light)' }}>{alt.brandName} {alt.strength}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--theme-text-secondary)', marginLeft: '4px' }}>({alt.dosageForm})</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                  <span style={{ fontWeight: 800, color: 'var(--theme-secondary)' }}>₹{alt.price ? alt.price.toFixed(2) : '0.00'}</span>
                  <span style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '0.1rem 0.35rem',
                    borderRadius: '9999px',
                    backgroundColor: alt.availabilityClass === 'here' ? 'rgba(16, 185, 129, 0.15)' : (alt.availabilityClass === 'other' ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)'),
                    color: alt.availabilityClass === 'here' ? '#10b981' : (alt.availabilityClass === 'other' ? 'var(--theme-primary)' : 'var(--theme-text-secondary)')
                  }}>
                    {alt.availabilityState}
                  </span>
                </div>
              </AlternativeItem>
            ))}
          </div>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--theme-text-secondary)', fontStyle: 'italic' }}>No alternative brands available.</span>
        )}
      </AlternativesSection>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--theme-glass-border)' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-secondary)' }}>Price per unit</div>
          <PriceValue animate={animate}>
            ₹{price ? price.toFixed(2) : '0.00'}
          </PriceValue>
        </div>

        <div>
          <StockBadge status={stockClass} animate={animate}>
            <Package size={13} />
            {stockText}
          </StockBadge>
        </div>
      </div>
    </CardContainer>
  );
};

export default MedicineCard;
