import React from 'react';
import { theme } from '../theme';
import { Reveal } from './Reveal';

const problemsData = [
  {
    id: '01',
    title: 'Custom Admin Panels',
    desc: 'Bespoke dashboards with role-based access, live data, and full control. No third-party CMS dependency.'
  },
  {
    id: '02',
    title: 'Backend That Holds Up',
    desc: 'REST APIs, auth flows, and server logic — engineered for real traffic, not just a demo.'
  },
  {
    id: '03',
    title: 'Automation Pipelines',
    desc: 'Forms that auto-route to CRMs. Webhooks, scheduled jobs, and event-driven workflows.'
  },
  {
    id: '04',
    title: 'Long-Term Security',
    desc: 'HTTPS, sanitized inputs, rate limiting, encrypted storage, and regular dependency audits.'
  },
  {
    id: '05',
    title: 'Performance at Every Layer',
    desc: 'Sub-second loads. Optimized queries. CDN-ready. We benchmark before and after every deploy.'
  },
  {
    id: '06',
    title: 'Clean Handoff. Lasting Partnership.',
    desc: "Documented codebase, staging envs, and deployment pipelines. We don't vanish after launch."
  }
];

export function ProblemsSection() {
  return (
    <section style={{ backgroundColor: theme.surface, padding: '120px 24px' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <Reveal style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <div style={{ width: 12, height: 12, backgroundColor: theme.green, borderRadius: 2 }} />
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '2px', color: theme.green, textTransform: 'uppercase' }}>
            What companies lack
          </span>
        </Reveal>
        <Reveal as="h2" delay={80} style={{ fontSize: 60, fontWeight: 700, color: theme.text, letterSpacing: '-2px', lineHeight: 1.1, maxWidth: 1000, marginBottom: 80 }}>
          The Problems We Solve
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          columnGap: 24,
          rowGap: 48
        }}>
          {problemsData.map((prob, idx) => (
            <Reveal key={prob.id} delay={100 + (idx * 50)} style={{
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              padding: '32px 24px',
              borderRadius: 16,
              backgroundColor: 'transparent',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.surface;
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(15, 23, 42, 0.06)';
              e.currentTarget.style.transform = 'translateY(-4px)';
              
              const indicator = e.currentTarget.querySelector('.indicator');
              if (indicator) {
                indicator.style.height = '60%';
                indicator.style.opacity = '1';
              }
              const content = e.currentTarget.querySelector('.content-wrapper');
              if (content) {
                content.style.transform = 'translateX(8px)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'translateY(0)';

              const indicator = e.currentTarget.querySelector('.indicator');
              if (indicator) {
                indicator.style.height = '0%';
                indicator.style.opacity = '0';
              }
              const content = e.currentTarget.querySelector('.content-wrapper');
              if (content) {
                content.style.transform = 'translateX(0)';
              }
            }}
            >
              {/* Creative animated border line */}
              <div style={{
                position: 'absolute',
                left: 24,
                top: '20%',
                width: 3,
                height: '60%',
                backgroundColor: theme.border,
                borderRadius: 4
              }} />
              <div className="indicator" style={{
                position: 'absolute',
                left: 24,
                top: '20%',
                width: 3,
                height: '0%',
                backgroundColor: theme.primary,
                borderRadius: 4,
                transition: 'height 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease',
                opacity: 0
              }} />

              <div className="content-wrapper" style={{ paddingLeft: 20, transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
                <h3 style={{ fontSize: 18, color: theme.text, fontWeight: 700, marginBottom: 12, letterSpacing: '-0.3px', transition: 'color 0.3s ease' }}>
                  {prob.title}
                </h3>
                <p style={{ fontSize: 15, color: theme.textMuted, lineHeight: 1.6, fontWeight: 400 }}>
                  {prob.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
