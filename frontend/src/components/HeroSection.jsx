import React, { useEffect,  useState } from 'react';
import { theme } from '../theme';
import { CanvasBubbles } from './CanvasBubbles';

export function HeroSection() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const fadeStep = (delay) => ({
    opacity: mounted ? 1 : 0,
    animation: mounted ? `heroFadeUp 0.8s cubic-bezier(0.22,0.68,0.32,1) ${delay}ms both` : 'none',
  });
  return (
    <div style={{ backgroundColor: theme.surface, paddingBottom: 180, paddingTop: 240, minHeight: 'calc(100vh - 90px)', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', width: '100%' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, opacity: 0.6, overflow: 'hidden' }}>
        <CanvasBubbles />
      </div>
      <section
        style={{ 
          width: '100%',
          maxWidth: 1440, 
          margin: '0 auto', 
          boxSizing: 'border-box',
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'center',
          padding: '0 20px'
        }}
      >
        <div
          style={{
            maxWidth: 900,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <h1 className="hero-h1" style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 24, letterSpacing: '-2px', ...fadeStep(0) }}>
            We Don't Ship Sites.<br />We Ship Systems.
          </h1>
          <p style={{ fontSize: 17, color: theme.textMuted, lineHeight: 1.7, marginBottom: 32, maxWidth: 540, fontWeight: 400, ...fadeStep(120) }}>
            High-end apps and websites engineered to scale past launch.
          </p>
          <div style={fadeStep(240)}>
            <button
              style={{ padding: '14px 28px', backgroundColor: theme.primary, color: '#fff', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, letterSpacing: '1px', transition: 'all 0.2s', boxShadow: '0 4px 20px rgba(37,99,235,0.25)', minHeight: 44 }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = theme.primaryDark; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = theme.primary; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              START A PROJECT 
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}