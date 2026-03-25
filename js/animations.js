/* ═══════════════════════════════════════════════
   RTI ANIMATIONS ENGINE
   Particle Network · Typed Text · Counters · Tilt
   ═══════════════════════════════════════════════ */

(function() {

  /* ─── 1. PARTICLE NETWORK ─── */
  function initParticles() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', () => { resize(); });

    const PARTICLE_COUNT = window.innerWidth < 768 ? 40 : 80;
    const MAX_DIST = 140;
    let mouse = { x: null, y: null };

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

    class Particle {
      constructor() { this.reset(true); }
      reset(init) {
        this.x  = Math.random() * canvas.width;
        this.y  = init ? Math.random() * canvas.height : -10;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.r  = Math.random() * 1.5 + 0.5;
        this.alpha = Math.random() * 0.4 + 0.1;
        this.color = Math.random() > 0.6 ? '0,212,255' : '79,122,255';
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (mouse.x !== null) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 120) {
            const force = (120 - dist) / 120 * 0.5;
            this.vx += (dx / dist) * force;
            this.vy += (dy / dist) * force;
          }
        }
        this.vx *= 0.99;
        this.vy *= 0.99;
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
        ctx.fill();
      }
    }

    const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x;
          const dy   = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < MAX_DIST) {
            const opacity = (1 - dist / MAX_DIST) * 0.12;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            const lightOpacity = isDark() ? opacity : opacity * 0.6;
            ctx.strokeStyle = `rgba(79,122,255,${lightOpacity})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      requestAnimationFrame(loop);
    }
    loop();
  }


  /* ─── 2. TYPED TEXT EFFECT ─── */
  function initTyped() {
    const el = document.getElementById('heroTyped');
    if (!el) return;

    const phrases = [
      'Premier Technology.',
      'Uncompromising Quality.',
      'CMMC Certified Expert.',
      'Full‑Stack Innovation.',
      'Secure. Scalable. Precise.'
    ];

    let phraseIdx = 0, charIdx = 0, deleting = false, paused = false;

    function type() {
      const phrase = phrases[phraseIdx];
      if (paused) { setTimeout(type, 1800); paused = false; return; }

      if (!deleting) {
        el.textContent = phrase.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === phrase.length) { paused = true; deleting = true; }
        setTimeout(type, 60);
      } else {
        el.textContent = phrase.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
        }
        setTimeout(type, 30);
      }
    }
    setTimeout(type, 800);
  }


  /* ─── 3. COUNTER ANIMATIONS ─── */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el  = entry.target;
        const end = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const dec  = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
        const dur  = 1800;
        const step = 16;
        const steps = dur / step;
        let current = 0;
        const increment = end / steps;
        el.style.animation = 'counter-up 0.4s ease forwards';

        const timer = setInterval(() => {
          current += increment;
          if (current >= end) { current = end; clearInterval(timer); }
          el.textContent = prefix + current.toFixed(dec) + suffix;
        }, step);

        obs.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(el => obs.observe(el));
  }


  /* ─── 4. SCROLL FADE ANIMATIONS ─── */
  function initScrollFade() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.fade-up, .fade-in').forEach(el => obs.observe(el));

    // Skill bars
    const barObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const fill = entry.target.querySelector('.skill-fill');
        if (fill) setTimeout(() => { fill.style.width = fill.dataset.width; }, 200);
        barObs.unobserve(entry.target);
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.skill-bar').forEach(el => barObs.observe(el));
  }


  /* ─── 5. TILT EFFECT ON CARDS ─── */
  function initTilt() {
    const cards = document.querySelectorAll('[data-tilt]');
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect   = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width  / 2;
        const y = e.clientY - rect.top  - rect.height / 2;
        const tiltX = -(y / rect.height) * 8;
        const tiltY =  (x / rect.width)  * 8;
        card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
        card.style.transition = 'transform 0.1s ease';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.4s ease';
      });
    });
  }


  /* ─── 6. MAGNETIC BUTTONS ─── */
  function initMagnetic() {
    const btns = document.querySelectorAll('.btn-xl, .btn-primary.btn-lg');
    btns.forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width  / 2) * 0.25;
        const y = (e.clientY - rect.top  - rect.height / 2) * 0.25;
        btn.style.transform = `translate(${x}px, ${y}px) translateY(-2px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }


  /* ─── 7. GLOW CARD FOLLOW ─── */
  function initGlowFollow() {
    document.querySelectorAll('.card, .service-card, .testimonial').forEach(card => {
      const glow = card.querySelector('.card-glow');
      if (!glow) return;
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        glow.style.left   = `${x - rect.width  * 0.4}px`;
        glow.style.top    = `${y - rect.height * 0.4}px`;
        glow.style.opacity = '1';
      });
      card.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
    });
  }


  /* ─── 8. SMOOTH NAVBAR BEHAVIOR ─── */
  function initNav() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const current = window.scrollY;
      navbar.classList.toggle('scrolled', current > 20);
      lastScroll = current;
    });

    // Active page
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
      if ((a.getAttribute('href') || '').startsWith(page)) a.classList.add('active');
    });

    // Hamburger
    const ham = document.getElementById('hamburger');
    const mob = document.getElementById('mobileMenu');
    if (ham && mob) {
      ham.addEventListener('click', () => {
        const open = mob.classList.toggle('open');
        ham.setAttribute('aria-expanded', open);
      });
      mob.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mob.classList.remove('open')));
      document.addEventListener('click', e => {
        if (!ham.contains(e.target) && !mob.contains(e.target)) mob.classList.remove('open');
      });
    }
  }


  /* ─── 9. TOAST ─── */
  window.RTI = window.RTI || {};
  window.RTI.toast = function(title, message, type = 'success') {
    let t = document.getElementById('globalToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'globalToast';
      t.className = 'toast';
      t.innerHTML = `
        <span class="toast-icon ${type}" id="toastIcon"><i class="fas fa-check-circle"></i></span>
        <div class="toast-text"><strong id="toastTitle"></strong><span id="toastMsg"></span></div>
        <button class="toast-close" onclick="this.closest('.toast').classList.remove('show')">&times;</button>`;
      document.body.appendChild(t);
    }
    const icon = t.querySelector('.toast-icon');
    icon.className = `toast-icon ${type}`;
    icon.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>`;
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastMsg').textContent = message;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 5000);
  };


  /* ─── INIT ─── */
  document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initTyped();
    initCounters();
    initScrollFade();
    initTilt();
    initMagnetic();
    initGlowFollow();
    initNav();
  });

})();
