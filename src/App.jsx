import React, { useEffect, useRef, useState } from 'react';
import { theme } from './theme';

import { GlobalAnimationStyles } from './components/GlobalAnimationStyles';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { MissionSection } from './components/MissionSection';
import ProjectsSection from './components/ProjectsSection';
import { LogoMarquee } from './components/LogoMarquee';
import { ServicesSection } from './components/ServicesSection';
import { ProblemsSection } from './components/ProblemsSection';
import { InvestorsSection } from './components/InvestorsSection';
import { FooterCTA } from './components/FooterCTA';
import { Footer } from './components/Footer';
import { Reveal } from './components/Reveal';

function SectionPlaceholder({ title, heading }) {
  return (
    <section style={{ backgroundColor: theme.surface, padding: '100px 24px', borderBottom: `1px solid ${theme.border}` }}>
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <Reveal style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <div style={{ width: 12, height: 12, backgroundColor: theme.green, borderRadius: 2 }} />
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '2px', color: theme.green, textTransform: 'uppercase' }}>
            {title}
          </span>
        </Reveal>
        {heading && (
          <Reveal as="h2" delay={80} style={{ fontSize: 60, fontWeight: 700, color: theme.text, letterSpacing: '-2px', lineHeight: 1.1, maxWidth: 1000 }}>
            {heading}
          </Reveal>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [footerHeight, setFooterHeight] = useState(0);
  const footerRef = useRef(null);

  useEffect(() => {
    if (!footerRef.current) return;
    const observer = new ResizeObserver(() => {
      if (footerRef.current) {
        setFooterHeight(footerRef.current.offsetHeight);
      }
    });
    observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <GlobalAnimationStyles />
      {/* Navbar is fixed — lives outside the content flow */}
      <Navbar />
      <div style={{ position: 'relative', zIndex: 10, backgroundColor: theme.surface, marginBottom: footerHeight, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
        <HeroSection />
        <LogoMarquee />
        <ProjectsSection />        
        <ServicesSection />
        <ProblemsSection />
        <AboutSection />
        <InvestorsSection />
        <FooterCTA />
      </div>
      <div ref={footerRef} style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1 }}>
        <Footer />
      </div>
    </div>
  );
}
