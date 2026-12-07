(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    .reveal { opacity: 0; transform: translateY(22px); transition: opacity .7s ease, transform .7s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
    .hero-content > * { animation: hero-enter .75s cubic-bezier(.2,.75,.25,1) both; }
    .hero-content > :nth-child(2) { animation-delay: .08s; }
    .hero-content > :nth-child(3) { animation-delay: .16s; }
    .hero-content > :nth-child(4) { animation-delay: .24s; }
    .hero-content > :nth-child(5) { animation-delay: .32s; }
    @keyframes hero-enter { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
    .hero h1 em.initials-reveal { display: inline-block; animation: initials-reveal 1.15s cubic-bezier(.2,.75,.25,1) both; }
    @keyframes initials-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
    .motion-card { position: relative; overflow: hidden; transition: transform .28s ease, border-color .28s ease, box-shadow .28s ease; }
    .motion-card::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(380px circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(98,225,210,.10), transparent 68%); transition: opacity .25s ease; }
    .motion-card:hover { transform: translateY(-4px); border-color: rgba(98,225,210,.42); box-shadow: 0 16px 38px rgba(0,0,0,.2); }
    .motion-card:hover::after { opacity: 1; }
    .navlinks a[aria-current='location'] { color: var(--cyan); }
    .stats .stat strong { font-size: clamp(2.25rem, 4vw, 3rem); line-height: 1.05; }
    .stats .stat strong .counter, .stats .stat strong .metric-suffix { font-size: inherit; }
    @media (prefers-reduced-motion: reduce) {
      .reveal { opacity: 1; transform: none; transition: none; }
      .hero-content > *, .hero h1 em.initials-reveal { animation: none; }
      .motion-card, .motion-card::after { transition: none; }
    }
  `);

  const initials = document.querySelector('.hero h1 em');
  if (initials) initials.classList.add('initials-reveal');

  // Add a restrained pointer-following highlight to content cards on fine pointers.
  const motionCards = document.querySelectorAll('.stat, .card, .project, .timeline-item, .credential, .skill-group, .contact-panel');
  motionCards.forEach((card) => {
    card.classList.add('motion-card');
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
    }, { passive: true });
  });

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]')) {
    const contactLink = document.createElement('a');
    contactLink.href = '#contact';
    contactLink.textContent = 'Contact';
    nav.append(contactLink);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((section) => section.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((section) => revealObserver.observe(section));
  }

  // Highlight the current section in the sticky navigation.
  if ('IntersectionObserver' in window && nav) {
    const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) sectionObserver.observe(section);
    });
  }

  const progress = document.getElementById('progress');
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const counters = document.querySelectorAll('.counter');
  const setCounter = (counter, value) => {
    counter.textContent = `${value}${counter.dataset.suffix || ''}`;
  };
  const animateCounter = (counter) => {
    if (counter.dataset.animated === 'true') return;
    counter.dataset.animated = 'true';
    const target = Number(counter.dataset.target);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) {
      setCounter(counter, target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progressValue = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progressValue) ** 3;
      setCounter(counter, Math.round(target * eased));
      if (progressValue < 1) requestAnimationFrame(tick);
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
    }, { threshold: 0.5 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  const setFilterGroup = (buttons, cards, dataKey) => {
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset[dataKey];
        buttons.forEach((item) => {
          const selected = item === button;
          item.classList.toggle('active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        cards.forEach((card) => {
          card.hidden = filter !== 'all' && card.dataset.category !== filter;
        });
      });
    });
  };
  setFilterGroup(document.querySelectorAll('[data-skill-filter]'), document.querySelectorAll('#skillGrid .skill, .skills .skill'), 'skillFilter');
  setFilterGroup(document.querySelectorAll('[data-project-filter]'), document.querySelectorAll('#projectGrid .project, .project-grid .project'), 'projectFilter');

  document.querySelectorAll('.stat strong').forEach((metric) => {
    [...metric.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.includes('%')) return;
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(%)/).forEach((part) => {
        if (part === '%') {
          const suffix = document.createElement('span');
          suffix.className = 'metric-suffix';
          suffix.textContent = part;
          fragment.append(suffix);
        } else if (part) fragment.append(document.createTextNode(part));
      });
      node.replaceWith(fragment);
    });
  });

  const typed = document.getElementById('typed');
  if (typed) {
    const words = ['resilient operations', 'security-first programs', 'high-trust teams', 'measurable outcomes', 'applied technology'];
    let wordIndex = 0;
    if (reduceMotion) {
      window.setInterval(() => {
        wordIndex = (wordIndex + 1) % words.length;
        typed.textContent = words[wordIndex];
      }, 3500);
    } else {
      let charIndex = 0;
      let deleting = false;
      const typeNext = () => {
        const word = words[wordIndex];
        charIndex += deleting ? -1 : 1;
        typed.textContent = word.slice(0, charIndex);
        let delay = deleting ? 45 : 85;
        if (!deleting && charIndex === word.length) { deleting = true; delay = 1400; }
        else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 350; }
        window.setTimeout(typeNext, delay);
      };
      typeNext();
    }
  }

  const canvas = document.getElementById('constellation');
  const context = canvas && canvas.getContext('2d');
  if (canvas && context && !reduceMotion) {
    let points = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let paused = document.hidden;
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = Array.from({ length: Math.min(54, Math.floor(width / 20)) }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      }));
    };
    const draw = () => {
      if (paused) return;
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx; point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(133,179,255,.62)';
        context.beginPath(); context.arc(point.x, point.y, 1.5, 0, Math.PI * 2); context.fill();
        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance < 105) {
            context.strokeStyle = `rgba(98,225,210,${(1 - distance / 105) * 0.16})`;
            context.lineWidth = 1; context.beginPath(); context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke();
          }
        }
      });
      frame = window.requestAnimationFrame(draw);
    };
    const syncAnimation = () => {
      paused = document.hidden;
      if (paused) window.cancelAnimationFrame(frame);
      else draw();
    };
    resizeCanvas();
    draw();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', syncAnimation);
  }
})();
