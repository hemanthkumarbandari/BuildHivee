import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { theme } from '../theme';
import { Reveal } from './Reveal';

gsap.registerPlugin(ScrollTrigger);

const servicesData = [
  {
    id: "01",
    title: "Websites",
    desc: "marketing sites, brand experiences, built for speed and conversion.",
    features: [
      "Custom responsive design & animations",
      "Headless CMS integration (Sanity, Contentful)",
      "Technical SEO & Performance optimization"
    ],
    tags: ["Landing Pages", "CMS", "SEO", "Performance"]
  },
  {
    id: "02",
    title: "Products",
    desc: "end-to-end SaaS & app builds: strategy, design, engineering, shipped on schedule.",
    features: [
      "End-to-end MVP development",
      "Scalable cloud architecture",
      "Intuitive UI/UX and user flows"
    ],
    tags: ["SaaS MVPs", "Web Apps", "Mobile Apps", "AI Agents", "UI/UX Design", "API Integration"]
  },
  {
    id: "03",
    title: "Portfolios",
    desc: "personal and studio portfolios crafted to feel intentional, not templated.",
    features: [
      "Bespoke motion design & interactions",
      "Dynamic case study layouts",
      "Optimized media delivery"
    ],
    tags: ["Case Studies", "Motion Design", "Personal Branding"]
  },
  {
    id: "04",
    title: "Data Analytics",
    desc: "dashboards and reporting tools that turn raw data into decisions.",
    features: [
      "Real-time data synchronization",
      "Interactive charts and visualization",
      "Custom export and reporting"
    ],
    tags: ["Dashboards", "Visualization", "Realtime Data"]
  },
  {
    id: "05",
    title: "Admin Panels",
    desc: "internal tools and control panels built for operators, not just end users.",
    features: [
      "Complex role-based access control",
      "Custom CRM and inventory modules",
      "Secure API and webhook integrations"
    ],
    tags: ["CRUD Systems", "Roles & Permissions", "Internal Tooling"]
  }
];

export function ServicesSection() {
  const sectionRef = useRef(null);
  const rightColRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isReduced, setIsReduced] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    const checkReduced = () => setIsReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    
    checkMobile();
    checkReduced();
    
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useLayoutEffect(() => {
    if (isReduced || isMobile) return;

    let ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.services-card');
      if (cards.length === 0) return;

      // Ensure cards are positioned absolutely for the stack
      gsap.set(cards, { 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%',
        transformOrigin: 'top center'
      });
      
      // Start all cards except the first below the view and invisible
      gsap.set(cards.slice(1), { y: '100%', opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rightColRef.current,
          start: 'top 20%', // starts pinning when top of cards hits 20% from top of viewport
          end: `+=${cards.length * 800}`, // amount of scroll distance for the effect
          scrub: 1, // smooth scrubbing
          pin: true,
          snap: {
            snapTo: 1 / (cards.length - 1), // snaps to exact progress points for each card
            duration: { min: 0.2, max: 0.5 },
            delay: 0.05, // triggers snap almost immediately after scroll stops
            ease: "power2.inOut"
          },
          onUpdate: (self) => {
            const transitions = cards.length - 1;
            // Add a small threshold offset so it highlights a bit earlier
            const idx = Math.round(self.progress * transitions);
            setActiveIndex(prev => prev !== idx ? idx : prev);
          }
        }
      });

      cards.forEach((card, i) => {
        if (i === 0) return; // First card is already in place
        
        const previousCards = cards.slice(0, i);
        
        // Incoming card slides up
        tl.to(card, {
          y: i * 20, // leave a small sliver (20px per card)
          opacity: 1,
          duration: 1,
          ease: 'power2.out'
        }, i - 1);
        
        // Previous cards in the stack scale down and dim
        tl.to(previousCards, {
          scale: (index) => 1 - ((i - index) * 0.04), // shrink 4% per level
          opacity: (index) => 1 - ((i - index) * 0.15), // dim 15% per level
          duration: 1,
          ease: 'power2.out'
        }, i - 1);
      });
      
    }, sectionRef);

    return () => ctx.revert(); // proper cleanup on unmount
  }, [isMobile, isReduced]);

  const handleNavClick = (index) => {
    if (isMobile || isReduced) {
      const el = document.getElementById(`services-card-${index}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // Find the scroll trigger for this section
      const st = ScrollTrigger.getAll().find(st => st.trigger === rightColRef.current);
      if (st) {
        const start = st.start;
        const total = st.end - st.start;
        const progress = index / (servicesData.length - 1);
        window.scrollTo({
          top: start + (total * progress),
          behavior: 'smooth'
        });
      }
    }
  };

  return (
    <section ref={sectionRef} style={{ backgroundColor: theme.surface, position: 'relative', padding: '120px 24px 160px' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1.6fr', gap: isMobile ? 64 : 100, alignItems: 'start' }}>
        
        {/* LEFT COLUMN: Sticky Sidebar */}
        <div style={{ position: isMobile ? 'static' : 'sticky', top: '120px', width: '100%' }}>
          <Reveal style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <div style={{ width: 12, height: 12, backgroundColor: theme.primary, borderRadius: 2 }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '2px', color: theme.primary, textTransform: 'uppercase' }}>
              services
            </span>
          </Reveal>
          <Reveal as="h2" delay={80} style={{ fontSize: 60, fontWeight: 700, color: theme.text, letterSpacing: '-2px', lineHeight: 1.1, marginBottom: 48, maxWidth: 1000 }}>
            What We Do
          </Reveal>

          {/* Navigation List (Desktop Only) */}
          {!isMobile && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {servicesData.map((srv, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div 
                    key={srv.id} 
                    onClick={() => handleNavClick(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      cursor: 'pointer',
                      padding: '12px 16px',
                      marginLeft: '-16px',
                      borderRadius: 12,
                      backgroundColor: isActive ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                      borderLeft: isActive ? `3px solid ${theme.primary}` : '3px solid transparent',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <span style={{ fontSize: 14, color: isActive ? theme.primary : theme.textMuted, fontWeight: 700 }}>{srv.id}</span>
                    <span style={{ fontSize: 18, color: isActive ? theme.text : theme.textMuted, fontWeight: isActive ? 600 : 400 }}>{srv.title}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Stacking Cards */}
        <div style={{ width: '100%' }}>
          {/* We pin this specific container */}
          <div 
            ref={rightColRef}
            style={{ 
              position: 'relative', 
              width: '100%', 
              minHeight: isMobile || isReduced ? 'auto' : '480px',
              display: 'flex',
              flexDirection: 'column',
              gap: isMobile || isReduced ? 24 : 0
            }}
          >
            {servicesData.map((srv, idx) => (
              <div 
                key={srv.id}
                id={`services-card-${idx}`}
                className="services-card"
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 24,
                  padding: isMobile ? '32px 24px' : '48px',
                  border: `1px solid ${theme.border}`,
                  boxShadow: '0 10px 40px rgba(15,23,42,0.05)',
                  position: isMobile || isReduced ? 'relative' : 'static', // becomes absolute dynamically
                  willChange: 'transform, opacity'
                }}
              >
                <div style={{ fontSize: 15, color: theme.textMuted, fontWeight: 600, marginBottom: 12 }}>{srv.id}</div>
                <h3 style={{ fontSize: 32, fontWeight: 700, color: theme.text, marginBottom: 24, letterSpacing: '-1px' }}>{srv.title}</h3>
                
                <div style={{ height: 1, backgroundColor: theme.border, width: '100%', marginBottom: 24 }} />
                
                <p style={{ fontSize: 18, color: theme.textMuted, lineHeight: 1.7, fontWeight: 400, marginBottom: 24 }}>
                  {srv.desc}
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                  {srv.features.map((feature, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <Check size={18} color={theme.primary} style={{ marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: 15, color: theme.text, fontWeight: 500 }}>{feature}</span>
                    </div>
                  ))}
                </div>
                
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {srv.tags.map(tag => (
                    <span 
                      key={tag}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: theme.bgAlt,
                        color: theme.textMuted,
                        borderRadius: 100,
                        fontSize: 13,
                        fontWeight: 600,
                        letterSpacing: '0.3px'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </section>
  );
}
