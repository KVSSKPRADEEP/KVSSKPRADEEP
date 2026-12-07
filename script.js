(() => {
  'use strict';

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const addStyle = (css) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
  };

  addStyle(`
    @media (max-width: 800px) {
      .navin { height: auto !important; min-height: 66px; flex-wrap: wrap; gap: 0 12px; }
      .navlinks { display: flex !important; order: 3; width: 100%; gap: 18px; overflow-x: auto; padding: 8px 0 12px; white-space: nowrap; scrollbar-width: none; }
      .navlinks::-webkit-scrollbar { display: none; }
      .availability { margin-left: auto; font-size: .68rem; }
    }
    html { scroll-behavior: smooth; }
    .reveal { opacity: 0; transform: translate3d(0, 20px, 0); transition: opacity .65s ease, transform .65s cubic-bezier(.2,.7,.25,1); }
    .reveal.visible { opacity: 1; transform: translate3d(0,0,0); }
    .reveal.visible > .stats > *, .reveal.visible > .two-col > *, .reveal.visible > .timeline > *, .reveal.visible > .project-grid > *, .reveal.visible > .skills-grid > *, .reveal.visible > .minor-grid > *, .reveal.visible > .credential-grid > * {
      animation: card-arrive .55s both cubic-bezier(.2,.7,.25,1);
      animation-delay: calc(var(--stagger, 0) * 55ms);
    }
    @keyframes card-arrive { from { opacity: .35; transform: translate3d(0,12px,0); } to { opacity: 1; transform: translate3d(0,0,0); } }
    .hero-content > * { animation: hero-enter .7s both cubic-bezier(.2,.75,.25,1); }
    .hero-content > :nth-child(2) { animation-delay: .08s; }
    .hero-content > :nth-child(3) { animation-delay: .15s; }
    .hero-content > :nth-child(4) { animation-delay: .22s; }
    .hero-content > :nth-child(5) { animation-delay: .29s; }
    @keyframes hero-enter { from { opacity: 0; transform: translate3d(0,14px,0); } to { opacity: 1; transform: translate3d(0,0,0); } }
    .hero h1 em.initials-reveal { display: inline-block; animation: initials-reveal 1.05s cubic-bezier(.2,.75,.25,1) both; }
    @keyframes initials-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
    .motion-card { position: relative; isolation: isolate; overflow: hidden; transition: transform .24s ease, border-color .24s ease, box-shadow .24s ease; }
    .motion-card::after { content: ''; position: absolute; z-index: -1; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(320px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(98,225,210,.10), transparent 70%); transition: opacity .25s ease; }
    .motion-card:hover { transform: translateY(-3px); border-color: rgba(98,225,210,.4); box-shadow: 0 14px 34px rgba(0,0,0,.18); }
    .motion-card:hover::after { opacity: 1; }
    .navlinks a { position: relative; }
    .navlinks a::after { content: ''; position: absolute; left: 0; right: 100%; bottom: -5px; height: 1px; background: var(--cyan); transition: right .22s ease; }
    .navlinks a:hover::after, .navlinks a[aria-current='location']::after { right: 0; }
    .navlinks a[aria-current='location'] { color: var(--cyan); }
    .stats .stat strong { font-size: clamp(2.25rem, 4vw, 3rem); line-height: 1.05; }
    .stats .stat strong .counter, .stats .stat strong .metric-suffix { font-size: inherit; }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .reveal { opacity: 1; transform: none; transition: none; }
      .reveal.visible > *, .hero-content > *, .hero h1 em.initials-reveal { animation: none !important; }
      .motion-card, .motion-card::after, .navlinks a::after { transition: none; }
    }
  `);

  const reduceMotion = motionPreference.matches;
  const initials = document.querySelector('.hero h1 em');
  if (initials) initials.classList.add('initials-reveal');

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]') && document.querySelector('#contact')) {
    const contactLink = document.createElement('a');
    contactLink.href = '#contact';
    contactLink.textContent = 'Contact';
    nav.append(contactLink);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((element) => element.classList.add('visible'));
  } else {
    revealItems.forEach((element) => {
      element.querySelectorAll(':scope > .stats > *, :scope > .two-col > *, :scope > .timeline > *, :scope > .project-grid > *, :scope > .skills-grid > *, :scope > .minor-grid > *, :scope > .credential-grid > *').forEach((child, index) => {
        child.style.setProperty('--stagger', Math.min(index, 7));
      });
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((element) => revealObserver.observe(element));
  }

  const motionCards = document.querySelectorAll('.stat, .card, .project, .timeline-item, .credential, .skill-card, .internship, .publication, .contact-panel');
  motionCards.forEach((card) => {
    card.classList.add('motion-card');
    if (!finePointer || reduceMotion) return;
    let queued = false;
    let pointerX = 0;
    let pointerY = 0;
    card.addEventListener('pointermove', (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${pointerX - bounds.left}px`);
        card.style.setProperty('--pointer-y', `${pointerY - bounds.top}px`);
        queued = false;
      });
    }, { passive: true });
  });

  // Keep the sticky navigation in sync with the section currently in view.
  if ('IntersectionObserver' in window && nav) {
    const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-28% 0px -62% 0px' });
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) sectionObserver.observe(section);
    });
  }

  // Coalesce scroll updates into one animation-frame callback.
  const progress = document.getElementById('progress');
  let progressQueued = false;
  const updateProgress = () => {
    if (!progress || progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
      progressQueued = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
  document.getElementById('year')?.replaceChildren(String(new Date().getFullYear()));

  const counters = document.querySelectorAll('.counter');
  const setCounter = (counter, value) => { counter.textContent = `${value}${counter.dataset.suffix || ''}`; };
  const animateCounter = (counter) => {
    if (counter.dataset.animated === 'true') return;
    counter.dataset.animated = 'true';
    const target = Number(counter.dataset.target);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) { setCounter(counter, target); return; }
    const duration = 1050;
    const start = performance.now();
    const tick = (now) => {
      const fraction = Math.min((now - start) / duration, 1);
      setCounter(counter, Math.round(target * (1 - (1 - fraction) ** 3)));
      if (fraction < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.55 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else counters.forEach(animateCounter);

  // Keep the type treatment expressive while honoring the user's motion setting.
  const typed = document.getElementById('typed');
  if (typed) {
    const words = ['resilient operations', 'security-first programs', 'high-trust teams', 'measurable outcomes', 'applied technology'];
    if (reduceMotion) typed.textContent = words[0];
    else {
      let wordIndex = 0;
      let charIndex = 0;
      let deleting = false;
      const typeNext = () => {
        const word = words[wordIndex];
        charIndex += deleting ? -1 : 1;
        typed.textContent = word.slice(0, charIndex);
        let delay = deleting ? 38 : 68;
        if (!deleting && charIndex === word.length) { deleting = true; delay = 1450; }
        else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 300; }
        window.setTimeout(typeNext, delay);
      };
      typeNext();
    }
  }

  const canvas = document.getElementById('constellation');
  const context = canvas?.getContext('2d', { alpha: true });
  if (canvas && context && !reduceMotion) {
    let points = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let running = false;
    let heroVisible = true;
    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(window.innerWidth < 600 ? 24 : 42, Math.max(12, Math.floor(width / 28)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
      }));
    };
    const draw = (timestamp) => {
      if (!running || document.hidden || !heroVisible) { running = false; return; }
      if (timestamp - lastFrame < 1000 / 50) { frame = requestAnimationFrame(draw); return; }
      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 16.67, 2) : 1;
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx * delta;
        point.y += point.vy * delta;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(133,179,255,.62)';
        context.beginPath();
        context.arc(point.x, point.y, 1.35, 0, Math.PI * 2);
        context.fill();
        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < 105 * 105) {
            const distance = Math.sqrt(distanceSquared);
            context.strokeStyle = `rgba(98,225,210,${(1 - distance / 105) * 0.15})`;
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        }
      });
      frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (running || document.hidden || !heroVisible) return;
      running = true;
      lastFrame = 0;
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };
    resizeCanvas();
    start();
    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        if (heroVisible) start(); else stop();
      }, { threshold: 0 });
      heroObserver.observe(canvas);
    }
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  }
})();
