import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Briefcase, Mail, ExternalLink } from 'lucide-react';
import { projects } from '../data/projects';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';
import { theme } from '../theme';
import { Reveal } from './Reveal';

gsap.registerPlugin(ScrollTrigger, Observer);

const safeImage = (e) => {
  e.target.src = 'https://placehold.co/640x400/f8fafc/0f172a?text=Preview+Unavailable';
};

function previewScreenshotUrl(url) {
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=640`;
}

export default function ProjectsSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const titleRef = useRef(null);

  // Mutable refs for the Observer callback (avoids stale closures)
  const indexRef = useRef(0);
  const animatingRef = useRef(false);

  const TOTAL = projects.length;

  // Animate track to a specific card index + crossfade title
  const goToCard = useCallback((newIndex) => {
    const track = trackRef.current;
    const titleEl = titleRef.current;
    if (!track || animatingRef.current) return;
    if (newIndex < 0 || newIndex >= TOTAL) return;
    if (newIndex === indexRef.current) return;

    animatingRef.current = true;

    // Animate the track
    gsap.to(track, {
      xPercent: -100 * newIndex,
      duration: 0.7,
      ease: 'power2.inOut',
      onComplete: () => {
        animatingRef.current = false;
      },
    });

    // Animate title crossfade
    if (titleEl) {
      gsap.timeline()
        .to(titleEl, {
          y: -15,
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
        })
        .call(() => {
          titleEl.textContent = projects[newIndex].title;
        })
        .fromTo(titleEl,
          { y: 15, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
        );
    }

    indexRef.current = newIndex;
    setActiveIndex(newIndex);
  }, [TOTAL]);

  const next = useCallback(() => goToCard(indexRef.current + 1), [goToCard]);
  const prev = useCallback(() => goToCard(indexRef.current - 1), [goToCard]);

  // Navigate to a specific index (for dot indicators)
  const handleProfileClick = useCallback((index) => {
    if (index !== indexRef.current) goToCard(index);
  }, [goToCard]);

  // GSAP Observer-based scroll-jacking (desktop only)
  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;

    if (!section || !sticky) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      // Pin the sticky container for the full viewport height
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=1',          // minimal — Observer controls progression
        pin: sticky,
        pinSpacing: true,
      });

      // Observer intercepts wheel/touch and fires discrete callbacks
      const observer = Observer.create({
        target: section,
        type: 'wheel,touch',
        preventDefault: true,
        tolerance: 50,
        onUp: () => {
          if (animatingRef.current) return;
          if (indexRef.current <= 0) {
            // At first card — release pin and scroll to previous section
            observer.disable();
            trigger.disable();
            window.scrollTo({ top: section.offsetTop - 1, behavior: 'smooth' });
            setTimeout(() => {
              trigger.enable();
              observer.enable();
            }, 800);
            return;
          }
          prev();
        },
        onDown: () => {
          if (animatingRef.current) return;
          if (indexRef.current >= TOTAL - 1) {
            // At last card — release pin and scroll to next section
            observer.disable();
            trigger.disable();
            window.scrollTo({
              top: section.offsetTop + section.offsetHeight,
              behavior: 'smooth',
            });
            setTimeout(() => {
              trigger.enable();
              observer.enable();
            }, 800);
            return;
          }
          next();
        },
      });

      return () => {
        observer.kill();
        trigger.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [TOTAL, next, prev]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 w-full"
      style={{
        backgroundColor: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
      }}
    >
      <div
        ref={stickyRef}
        className="relative w-full overflow-clip"
        style={{ padding: '80px 24px 40px', height: '100vh', display: 'flex', flexDirection: 'column' }}
      >
        <div style={{ maxWidth: 1440, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>

          {/* ── Header ── */}
          <Reveal style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 12, height: 12, backgroundColor: theme.green, borderRadius: 2 }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '2px', color: theme.green, textTransform: 'uppercase' }}>
              PROJECTS
            </span>
          </Reveal>

          {/* Title that animates on card change */}
          <h2
            ref={titleRef}
            className="mission-h2"
            style={{ fontSize: 60, fontWeight: 700, color: theme.text, letterSpacing: '-2px', lineHeight: 1.1, marginBottom: 24, maxWidth: 1000 }}
          >
            Selected Work
          </h2>

          {/* ── DESKTOP SLIDING CARDS (≥1024px) ── */}
          <div className="hidden lg:flex" style={{ flex: 1, minHeight: 0, borderRadius: 32, overflow: 'hidden', position: 'relative' }}>
            <div
              ref={trackRef}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', willChange: 'transform' }}
            >
              {projects.map((p, i) => (
                <div
                  key={p.id}
                  style={{ width: '100%', height: '100%', flexShrink: 0, display: 'flex', gap: 40, alignItems: 'stretch' }}
                >
                  {/* Left: Screenshot preview */}
                  <div
                    onClick={() => handleProfileClick(i)}
                    style={{
                      flex: '1.4 1 0%',
                      borderRadius: 24,
                      overflow: 'hidden',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
                      transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
                      opacity: i === activeIndex ? 1 : 0.4,
                      transform: i === activeIndex ? 'scale(1)' : 'scale(0.96)',
                      cursor: i === activeIndex ? 'default' : 'pointer',
                    }}
                  >
                    <img
                      src={previewScreenshotUrl(p.url)}
                      alt={p.title}
                      onError={safeImage}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                      draggable={false}
                    />
                  </div>

                  {/* Right: Plain text info */}
                  <div
                    style={{
                      flex: '0.8 1 0%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
                      opacity: i === activeIndex ? 1 : 0.4,
                      transform: i === activeIndex ? 'scale(1)' : 'scale(0.96)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <Briefcase size={16} style={{ color: theme.primary }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: theme.primary, letterSpacing: '0.5px' }}>{p.category}</span>
                    </div>

                    <h3 style={{ fontSize: 36, fontWeight: 700, color: theme.text, letterSpacing: '-1px', lineHeight: 1.15, marginBottom: 16 }}>
                      {p.title}
                    </h3>

                    <p style={{ fontSize: 16, color: theme.textMuted, lineHeight: 1.8, marginBottom: 16, maxWidth: 480 }}>
                      {p.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
                      <Mail size={16} style={{ color: '#94A3B8' }} />
                      <span style={{ fontSize: 14, color: '#94A3B8', fontWeight: 500 }}>{p.domain}</span>
                    </div>

                    {/* Nav + CTA */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        opacity: i === activeIndex ? 1 : 0,
                        pointerEvents: i === activeIndex ? 'auto' : 'none',
                        transition: 'opacity 0.3s',
                      }}
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                        disabled={i === 0}
                        style={{
                          width: 44, height: 44, borderRadius: '50%', border: 'none',
                          backgroundColor: '#F1F5F9', cursor: i === 0 ? 'default' : 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: theme.text, transition: 'all 0.2s',
                          opacity: i === 0 ? 0.3 : 1,
                        }}
                        aria-label="Previous project"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          flex: 1, padding: '14px 24px', borderRadius: 12, border: 'none',
                          backgroundColor: theme.primary, color: '#fff',
                          fontSize: 13, fontWeight: 700, letterSpacing: '0.8px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                          textDecoration: 'none', transition: 'all 0.2s', minHeight: 44,
                        }}
                      >
                        View Live <ExternalLink size={16} />
                      </a>
                      <button
                        onClick={(e) => { e.stopPropagation(); next(); }}
                        disabled={i === TOTAL - 1}
                        style={{
                          width: 44, height: 44, borderRadius: '50%', border: 'none',
                          backgroundColor: '#F1F5F9', cursor: i === TOTAL - 1 ? 'default' : 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: theme.text, transition: 'all 0.2s',
                          opacity: i === TOTAL - 1 ? 0.3 : 1,
                        }}
                        aria-label="Next project"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── MOBILE / TABLET CAROUSEL (<1024px) ── */}
          <div
            className="flex lg:hidden"
            style={{
              width: '100%',
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              gap: 16,
              paddingBottom: 32,
              paddingTop: 8,
              scrollbarWidth: 'none',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {projects.map((p) => (
              <div
                key={p.id}
                style={{
                  scrollSnapAlign: 'center',
                  flexShrink: 0,
                  width: '85vw',
                  maxWidth: 340,
                  backgroundColor: '#fff',
                  border: '1px solid #E2E8F0',
                  borderRadius: 24,
                  padding: 24,
                  boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ width: '100%', aspectRatio: '16/10', borderRadius: 16, overflow: 'hidden', marginBottom: 20, border: '1px solid #F1F5F9', backgroundColor: '#F8FAFC' }}>
                  <img
                    src={previewScreenshotUrl(p.url)}
                    alt={p.title}
                    onError={safeImage}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                  />
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 700, color: theme.text, letterSpacing: '-0.5px', marginBottom: 8 }}>
                  {p.title}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
                  <Briefcase size={14} style={{ color: theme.primary }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: theme.primary }}>{p.category}</span>
                </div>
                <p style={{ fontSize: 14, color: theme.textMuted, lineHeight: 1.7, marginBottom: 24, flex: 1 }}>
                  {p.description}
                </p>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%', padding: '14px 0', borderRadius: 12, border: 'none',
                    backgroundColor: theme.primary, color: '#fff',
                    fontSize: 13, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    textDecoration: 'none', minHeight: 44,
                  }}
                >
                  View Live <ExternalLink size={16} />
                </a>
              </div>
            ))}
          </div>

          {/* ── Dot indicators (desktop only) ── */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 32 }} className="hidden lg:flex">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => handleProfileClick(idx)}
                style={{
                  height: 10,
                  width: idx === activeIndex ? 40 : 10,
                  borderRadius: 999,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: idx === activeIndex ? theme.primary : '#CBD5E1',
                  transition: 'all 0.3s',
                }}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
