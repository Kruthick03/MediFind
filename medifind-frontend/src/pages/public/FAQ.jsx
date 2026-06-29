import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Activity, ShieldCheck } from 'lucide-react';

const FAQ_DATA = [
  {
    q: "What is MediFind?",
    a: "MediFind is a real-time, hyperlocal information directory designed to show medicine inventory levels across local retail pharmacies. It bridges the digital divide for small pharmacies, helping patients locate critical drugs instantly."
  },
  {
    q: "Can I buy or order medicines online through MediFind?",
    a: "No. MediFind is not an e-commerce pharmacy and does not offer home delivery. It is an information aggregation service. Once you verify stock availability on the platform, you should visit the pharmacy in person to purchase the drug."
  },
  {
    q: "How accurate is the inventory stock data?",
    a: "Our partner pharmacies sync their active stock counts. We display verified stock badges and stock indicators (In Stock, Low Stock, Out of Stock) based on recent shelf logs to minimize wasted travel."
  },
  {
    q: "What are generic substitutions?",
    a: "Many brand-name medicines have chemically identical generic versions with the same active ingredients. MediFind automatically groups alternatives under a single generic master catalog, allowing you to find cheaper variants if a specific brand is out of stock."
  },
  {
    q: "What is the Emergency SOS panel?",
    a: "During critical shortages (e.g. insulin, cardiac angina tablets, anti-snake venom), our Emergency SOS dashboard prioritizes pharmacies with active night counters and verified stocks within a 30km radius."
  },
  {
    q: "How can pharmacy owners join the network?",
    a: "Pharmacy operators can sign up for an account, select the 'Pharmacy Owner' role, and provide their retail location details. Administrators verify licensing credentials before activating store inventory CRUD controls."
  }
];

const FAQ = () => {
  const [openIdx, setOpenIdx] = useState(null);

  const toggleFAQ = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <div className="animate-fade-in max-w-3xl mx-auto px-4 py-8" style={{ color: 'var(--text-primary)' }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
          <HelpCircle size={22} />
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)' }}>
          Frequently Asked Questions
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Got questions about finding medicines or managing your inventory? We've got answers.
        </p>
      </div>

      {/* Accordion List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {FAQ_DATA.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div 
              key={idx} 
              style={{
              background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                overflow: 'hidden',
                transition: 'all 0.2s ease'
              }}
            >
              <button
                onClick={() => toggleFAQ(idx)}
                style={{
                  width: '100%',
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              >
                <span>{faq.q}</span>
                {isOpen ? <ChevronUp size={18} style={{ color: 'var(--primary)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
              </button>
              
              {isOpen && (
                <div style={{ padding: '0 1.5rem 1.5rem 1.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid var(--divider)', paddingTop: '1rem' }}>
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Verification footer */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '4rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        <ShieldCheck size={16} color="var(--success)" />
        <span>Verified information desk. Helping rural block clinics since 2026.</span>
      </div>
    </div>
  );
};

export default FAQ;
