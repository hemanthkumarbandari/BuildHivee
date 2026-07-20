import React, { useEffect, useRef } from 'react';

export function CanvasBubbles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, DPR;
    let animationFrameId;
    let last = performance.now();

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999, down: false };
    
    const handleMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    
    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    
    const handleClick = (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      for (const b of bubbles) {
        if (!b.popping && Math.hypot(b.x - mx, b.y - my) < b.r) {
          pop(b);
          break;
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleClick);

    function rand(a, b) { return a + Math.random() * (b - a); }

    let idCounter = 0;
    function makeBubble(opts = {}) {
      return {
        id: idCounter++,
        x: opts.x ?? rand(0, W),
        y: opts.y ?? (H + rand(20, 200)),
        targetR: opts.r ?? rand(7, 23), // Reduced size
        r: opts.burst ? 0 : (opts.r ?? rand(7, 23)),
        scale: opts.burst ? 0 : 1,
        spawnT: 0,
        spawnDelay: opts.delay ?? 0,
        vy: rand(0.18, 0.4) * (opts.big ? 0.7 : 1), // Slower vertical drift
        vx: rand(-0.1, 0.1), // Base horizontal drift
        wobbleAmp: rand(4, 15),
        wobbleFreq: rand(0.3, 0.7),
        phase: rand(0, Math.PI * 2),
        hue: rand(200, 220), // Light blue hue range
        hueDrift: rand(-5, 5),
        glow: 0,
        popping: false,
        popT: 0
      };
    }

    const bubbles = [];

    // initial big zoom-in burst near center
    const BURST_COUNT = 9;
    for (let i = 0; i < BURST_COUNT; i++) {
      bubbles.push(makeBubble({
        x: W * 0.5 + rand(-260, 260),
        y: H * 0.48 + rand(-140, 140),
        r: rand(23, 46), // Reduced burst size
        burst: true,
        delay: i * 70,
        big: true
      }));
    }

    // ambient rising population
    const AMBIENT_TARGET = 40;
    function spawnAmbient() {
      if (bubbles.filter(b => !b.popping).length < AMBIENT_TARGET) {
        bubbles.push(makeBubble({ delay: 0 }));
      }
    }
    const spawnInterval = setInterval(spawnAmbient, 260);

    function pop(b) {
      b.popping = true;
      b.popT = 0;
    }

    function frame(now) {
      const dt = Math.min(now - last, 40);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, W, H);

      // Global flocking forces based on time
      const flockForceX = Math.sin(t * 0.3) * 0.3;
      const flockForceY = Math.cos(t * 0.25) * 0.1;

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];

        if (b.popping) {
          b.popT += dt;
          const p = Math.min(b.popT / 260, 1);
          drawPop(b, p);
          if (p >= 1) {
            bubbles.splice(i, 1);
            bubbles.push(makeBubble({}));
          }
          continue;
        }

        b.spawnT += dt;
        if (b.spawnT < b.spawnDelay) continue;

        const growT = Math.min((b.spawnT - b.spawnDelay) / 380, 1);
        const eased = 1 - Math.pow(1 - growT, 3);
        b.r = b.targetR * eased;

        // Apply flocking velocities
        b.y -= (b.vy - flockForceY) * (dt / 16);
        b.x += (b.vx + flockForceX) * (dt / 16);
        
        // Wobble
        b.x += Math.sin(t * b.wobbleFreq + b.phase) * (b.wobbleAmp / 240);

        // Wrap around boundaries
        if (b.y < -b.targetR - 20) {
          b.y = H + rand(10, 120);
          b.x = rand(0, W);
          b.spawnT = 0; b.spawnDelay = 0;
        } else if (b.y > H + b.targetR + 150) {
          b.y = -b.targetR - 10;
        }
        
        if (b.x < -b.targetR - 20) {
          b.x = W + b.targetR;
        } else if (b.x > W + b.targetR + 20) {
          b.x = -b.targetR;
        }

        const dist = Math.hypot(mouse.x - b.x, mouse.y - b.y);
        const influence = Math.max(0, 1 - dist / (b.r + 90));
        b.glow += (influence - b.glow) * 0.15;

        // Mouse wake interaction & pop on hover
        if (dist < b.r && !b.popping) {
          pop(b);
        } else if (dist < b.r + 70 && dist > 0.01) {
          const push = (1 - dist / (b.r + 70)) * 0.6;
          b.x += (b.x - mouse.x) / dist * push;
          b.y += (b.y - mouse.y) / dist * push;
        }

        drawBubble(b);
      }

      animationFrameId = requestAnimationFrame(frame);
    }

    function drawBubble(b) {
      if (b.r <= 0.3) return;

      const glowBoost = 1 + b.glow * 0.35;
      const r = b.r * glowBoost;

      ctx.save();
      ctx.shadowColor = 'rgba(15,23,42,0.10)';
      ctx.shadowBlur = r * 0.5;
      ctx.shadowOffsetY = r * 0.12;

      const grad = ctx.createRadialGradient(
        b.x - r * 0.35, b.y - r * 0.4, r * 0.05,
        b.x, b.y, r
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.22, `rgba(0, 0, 255, ${0.32 + b.glow * 0.25})`);
      grad.addColorStop(0.65, `rgba(0, 0, 255, ${0.14 + b.glow * 0.15})`);
      grad.addColorStop(1, 'rgba(255,255,255,0.04)');

      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 0, 255, ${0.3 + b.glow * 0.4})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(b.x - r * 0.32, b.y - r * 0.38, r * 0.2, r * 0.12, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.75 + b.glow * 0.2})`;
      ctx.fill();
    }

    function drawPop(b, p) {
      const ringR = b.r * (1 + p * 1.4);
      ctx.beginPath();
      ctx.arc(b.x, b.y, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 0, 255, ${(1 - p) * 0.6})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const shrinkR = b.r * (1 - p);
      if (shrinkR > 0.5) {
        drawBubble({ ...b, r: shrinkR }, performance.now() / 1000);
      }
    }

    animationFrameId = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('click', handleClick);
      clearInterval(spawnInterval);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        pointerEvents: 'auto',
        display: 'block',
        zIndex: 0
      }} 
    />
  );
}
