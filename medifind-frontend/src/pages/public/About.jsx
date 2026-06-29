import React from 'react';
import { 
  Heart, ShieldCheck, Cpu, Globe, HelpCircle, Activity, Award, Mail, Phone, Users, AlertTriangle, MapPin 
} from 'lucide-react';

const About = () => {
  const roadmapItems = [
    { phase: "Phase 1", title: "Hyperlocal Network Seeding (Active)", desc: "Seeding 12+ pilot pharmacies and Jan Aushadhi generic stores in key cities." },
    { phase: "Phase 2", title: "Live Sync Over Websockets (Active)", desc: "WebSocket sync of drawer counts so patients never face dry runs." },
    { phase: "Phase 3", title: "Smart Generic Alternatives (Active)", desc: "AI-ready recommendation engine showing cheaper equivalents." },
    { phase: "Phase 4", title: "Prescription OCR Scan (Planning)", desc: "Extracting complex handwritten formulations via OCR mobile uploads." },
    { phase: "Phase 5", title: "SMS Offline Queries (Planning)", desc: "Text-based medicine search queries for remote rural zones lacking data." }
  ];

  const teamMembers = [
    { name: "Dr. Ananya Iyer", role: "Chief Medical Officer & Founder", desc: "Ex-AIIMS Resident with 12+ years in rural health dispatch." },
    { name: "Vikram Sethi", role: "Principal Tech Architect", desc: "Full stack lead specializing in low-latency GIS indexing and STOMP channels." },
    { name: "Karthik Raja", role: "Rural Outreach Director", desc: "Coordinates primary care integrations and district cooperative rollouts." }
  ];

  return (
    <div className="animate-fade-in max-w-4xl mx-auto px-4" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', color: 'var(--text-primary)' }}>
      
      {/* Brand Mission Section */}
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div style={{
          background: 'var(--danger-light)',
          color: 'var(--danger)',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Heart size={28} className="heartbeat" />
        </div>
        <h2 style={{ fontSize: '2.25rem', fontWeight: 900, marginBottom: '0.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
          About MediFind
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Evolving Hyperlocal Emergency Medicine Availability Networks across India.
        </p>

        <blockquote style={{
          fontSize: '1.25rem',
          fontStyle: 'italic',
          color: 'var(--text-primary)',
          fontWeight: 700,
          borderLeft: '4px solid var(--danger)',
          paddingLeft: '1rem',
          margin: '2rem auto',
          textAlign: 'left',
          background: 'var(--bg-surface)',
          padding: '1.25rem',
          maxWidth: '700px',
          borderRadius: 'var(--radius-md)'
        }}>
          "No person should lose time, health, or life because they could not find where a medicine was available."
        </blockquote>
      </div>

      {/* Grid: Mission, Vision, Why MediFind */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        
        <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <Award size={18} style={{ color: 'var(--primary)' }} />
            <span>Our Mission</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            To build a robust, real-time medicine locator grid linking local retail pharmacies, government dispensaries, and village primary healthcare cooperative centers directly to patients who need them in critical seconds.
          </p>
        </div>

        <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <Globe size={18} style={{ color: 'var(--primary)' }} />
            <span>Our Vision</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            To resolve digital exclusion in medical logistics, making lifesavers like insulin, inhalers, and cardiac medications discoverable in every corner of India, regardless of network connectivity or infrastructure limitations.
          </p>
        </div>

        <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <HelpCircle size={18} style={{ color: 'var(--primary)' }} />
            <span>Why MediFind?</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Unlike standard delivery apps that take hours or days to ship, MediFind focuses on immediate hyperlocal availability—telling you exactly which shop currently has the drug on their shelf right now.
          </p>
        </div>

      </div>

      {/* Healthcare Challenges & How We Help */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
               <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', borderColor: 'rgba(220, 38, 38, 0.15)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <AlertTriangle size={18} style={{ color: 'var(--danger)' }} />
            <span>Healthcare Challenges</span>
          </h3>
          
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li><strong>Stock Blindspots:</strong> Patients often go store-to-store during emergency midnight hours seeking specific rare compounds.</li>
            <li><strong>Affordability Deficits:</strong> Unawareness of identical generic replacements available at Jan Aushadhi Kendras.</li>
            <li><strong>Rural Disconnect:</strong> Poor mobile connectivity limits access to online map search applications in remote villages.</li>
          </ul>
        </div>

        <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', borderColor: 'rgba(5, 150, 105, 0.15)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
            <span>How We Help</span>
          </h3>
          
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li><strong>Live Stock Verification:</strong> Continuous WebSocket updates keep store shelf-counts strictly accurate.</li>
            <li><strong>Generic Alternatives:</strong> Matches complex brand formulations instantly with low-cost generic equivalents.</li>
            <li><strong>Low Network Support:</strong> Lightweight asset weight and settings optimize access for 2G/3G speeds.</li>
          </ul>
        </div>

      </div>

      {/* Technology Stack Section */}
      <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
        <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
          <Cpu size={18} style={{ color: 'var(--primary)' }} />
          <span>Platform Technology Stack</span>
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          <div>
            <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>Frontend Layer</strong>
            <ul style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li>React 18 SPA Architecture</li>
              <li>Vite Bundle Optimizer</li>
              <li>Lucide Premium Vector Pack</li>
              <li>Responsive CSS Variables</li>
            </ul>
          </div>
          <div>
            <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>Backend Architecture</strong>
            <ul style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li>Spring Boot REST Framework</li>
              <li>JPA & Hibernate ORM</li>
              <li>SockJS / STOMP Protocol Broker</li>
              <li>Spring Security Role Controls</li>
            </ul>
          </div>
          <div>
            <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>Database & Geospatial</strong>
            <ul style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li>PostgreSQL DB Store</li>
              <li>Haversine GIS Coordinate Logic</li>
              <li>Real-time Location Sort Query</li>
              <li>Audit Trail Log Seeding</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Future Roadmap */}
      <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
        <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
          <Activity size={18} style={{ color: 'var(--primary)' }} />
          <span>Product Evolution Roadmap</span>
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {roadmapItems.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '1rem', background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 800, fontSize: '0.72rem', padding: '0.25rem 0.5rem', borderRadius: '4px', alignSelf: 'flex-start', whiteSpace: 'nowrap' }}>
                {item.phase}
              </div>
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{item.title}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.15rem 0 0 0', lineHeight: 1.35 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team Roster */}
      <div className="med-card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
        <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
          <Users size={18} style={{ color: 'var(--primary)' }} />
          <span>MediFind Team</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {teamMembers.map((member, idx) => (
            <div key={idx} style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{member.name}</h4>
              <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, display: 'block', margin: '0.15rem 0 0.4rem 0' }}>{member.role}</span>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>{member.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="med-card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, var(--primary-light) 0%, var(--bg-surface) 100%)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
        <h3 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
          <Mail size={18} style={{ color: 'var(--primary)' }} />
          <span>Connect with Us</span>
        </h3>
        
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Have a pharmacy or clinic to register? Reach out to our operational team.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.88rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={16} style={{ color: 'var(--primary)' }} />
            <span>info@medifind.org.in</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Phone size={16} style={{ color: 'var(--success)' }} />
            <span>1800-SOS-MEDS (Toll Free)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} style={{ color: 'var(--danger)' }} />
            <span>Indiranagar Office, Bengaluru, IN</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default About;
