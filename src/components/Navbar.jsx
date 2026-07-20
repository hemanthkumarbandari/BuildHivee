import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { theme } from '../theme';

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const location = useLocation();

  useEffect(() => {
    const HERO_THRESHOLD = 80;
    const onScroll = () => {
      const currentY = window.scrollY;
      const scrollingDown = currentY > lastY.current;
      if (currentY <= HERO_THRESHOLD) {
        setHidden(false);
      } else if (scrollingDown) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastY.current = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // Handle anchor scrolling on load or route change
    if (location.hash === '#our-studio') {
      const el = document.getElementById('our-studio');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location]);

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/#our-studio' },
    { name: 'Services', path: '/services' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(12px)',
        padding: '0',
        borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        transform: hidden ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        willChange: 'transform',
      }}
    >
      <div
        className="nav-inner"
        style={{
          maxWidth: 1440,
          margin: '0 auto',
          backgroundColor: 'transparent',
          padding: '0 64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <span style={{ fontSize: 24, fontWeight: 800, color: '#000000', letterSpacing: '-0.5px', textDecoration: 'underline', textDecorationColor: theme.primary, textDecorationThickness: '3px', textUnderlineOffset: '4px' }}>
              BuilddHivee
            </span>
          </Link>
        </div>
        <div style={{ flex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 32 }} className="nav-links">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              style={{ display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer', fontSize: 14, fontWeight: 600, color: '#0F172A', transition: 'color 0.2s', userSelect: 'none', textDecoration: 'none' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = theme.primary)}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#0F172A')}
            >
              {item.name}
            </Link>
          ))}
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }} className="nav-auth">
          <Link to="/contact" style={{ textDecoration: 'none' }}>
            <button
              style={{
                padding: '10px 24px', backgroundColor: '#000000', color: '#FFFFFF',
                borderRadius: 8, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 700, letterSpacing: '0.6px', transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Get Started
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}