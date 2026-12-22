/* ==========================================================================
   Animations, Particles, Scroll Progress & 3D Tilt Effects
   ========================================================================== */

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initHeroParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || prefersReducedMotion()) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;
  let isVisible = true;

  const resize = () => {
    const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
    width = canvas.width = Math.max(1, Math.floor(rect.width));
    height = canvas.height = Math.max(1, Math.floor(rect.height));

    const count = Math.min(48, Math.max(18, Math.floor((width * height) / 28000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 1.6 + 0.8,
    }));
  };

  const render = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const dotColor = isLight ? 'rgba(124, 58, 237, 0.35)' : 'rgba(34, 211, 238, 0.42)';
    const lineColor = isLight ? 'rgba(37, 99, 235, 0.12)' : 'rgba(139, 92, 246, 0.14)';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 15000) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    rafId = window.requestAnimationFrame(render);
  };

  resize();
  render();

  window.addEventListener('resize', resize, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && !rafId && !prefersReducedMotion()) {
        render();
      }
    });
    observer.observe(canvas);
  }
}

export function initHeroOrb() {
  const hero = document.getElementById('home');
  const orb = document.getElementById('hero-orb');
  if (!hero || !orb || prefersReducedMotion()) return;

  hero.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left - 230;
      const y = e.clientY - rect.top - 230;
      orb.style.setProperty('--orb-x', `${x}px`);
      orb.style.setProperty('--orb-y', `${y}px`);
    },
    { passive: true }
  );
}

export function initScrollProgressAndReveals() {
  const progressEl = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const sections = Array.from(document.querySelectorAll('main > section[id]'));

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressEl) {
      progressEl.style.transform = `scaleX(${ratio})`;
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollTop > 420);
    }

    // Active section highlight
    let currentId = sections[0]?.id || 'home';
    const offset = 130;
    for (const sec of sections) {
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = sec.id;
      }
    }

    for (const link of navLinks) {
      const href = link.getAttribute('href');
      const isMatch = href === `#${currentId}`;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollUI();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  // Reveal observer
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

export function initTiltCards() {
  if (prefersReducedMotion()) return;
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer) return;

  const cards = document.querySelectorAll('[data-tilt-card]');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 7;
      const ry = (px - 0.5) * 7;

      card.style.setProperty('--tilt-mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--tilt-my', `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

export function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const dot = document.getElementById('custom-cursor-dot');
  if (!cursor || !dot) return () => false;

  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let enabled = finePointer && !prefersReducedMotion();

  const applyState = () => {
    document.body.classList.toggle('has-custom-cursor', enabled);
  };

  applyState();

  if (finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!enabled) return;
        const x = e.clientX;
        const y = e.clientY;
        cursor.style.setProperty('--cx', `${x}px`);
        cursor.style.setProperty('--cy', `${y}px`);
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        const interactive = e.target && e.target.closest && e.target.closest('a, button, [role="button"], input, textarea');
        document.body.classList.toggle('is-cursor-hover', Boolean(interactive));
      },
      { passive: true }
    );
  }

  return () => {
    if (!finePointer) return false;
    enabled = !enabled;
    applyState();
    return enabled;
  };
}

export function burstSuccessParticles(anchorEl) {
  if (prefersReducedMotion()) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  canvas.width = vw * dpr;
  canvas.height = vh * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '170',
  });
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function'
    ? anchorEl.getBoundingClientRect()
    : { left: vw / 2, top: vh / 2, width: 0, height: 0 };

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const palette = ['#8B5CF6', '#3B82F6', '#22D3EE', '#10B981', '#F8FAFC'];

  const pieces = Array.from({ length: 20 }, (_, idx) => {
    const angle = (-Math.PI / 2) + ((Math.random() - 0.5) * Math.PI * 1.45);
    const speed = 2.4 + Math.random() * 3.8;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.1,
      size: 3 + Math.random() * 3.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      color: palette[idx % palette.length],
      rect: idx % 2 === 0,
      life: 1,
    };
  });

  const start = performance.now();
  const duration = 700;

  const tick = (now) => {
    const elapsed = now - start;
    const progress = Math.min(1, elapsed / duration);
    ctx.clearRect(0, 0, vw, vh);

    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.rot += p.vRot;
      p.life = Math.max(0, 1 - progress);

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.rect) {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };

  window.requestAnimationFrame(tick);
}

