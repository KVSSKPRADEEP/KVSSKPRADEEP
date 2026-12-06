(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  const progress = $('#progress');
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  if ('IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.target);
        if (!Number.isFinite(target)) return;
        const suffix = element.dataset.suffix || '';
        const start = performance.now();
        const duration = reduceMotion ? 0 : 900;
        const tick = now => {
          const fraction = duration ? Math.min((now - start) / duration, 1) : 1;
          const eased = 1 - (1 - fraction) ** 3;
          element.textContent = `${Math.round(target * eased)}${suffix}`;
          if (fraction < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.unobserve(element);
      });
    }, { threshold: 0.45 });
    $$('.counter').forEach(counter => countObserver.observe(counter));
  } else {
    $$('.counter').forEach(counter => { counter.textContent = `${counter.dataset.target || 0}${counter.dataset.suffix || ''}`; });
  }

  const setupFilter = (buttonSelector, itemSelector, dataKey, allValue) => {
    const buttons = $$(buttonSelector);
    const items = $$(itemSelector);
    buttons.forEach(button => button.addEventListener('click', () => {
      const filter = button.dataset[dataKey];
      buttons.forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      items.forEach(item => {
        const show = filter === allValue || item.dataset.category === filter;
        item.hidden = !show;
      });
    }));
  };
  setupFilter('[data-skill-filter]', '.skill', 'skillFilter', 'all');
  setupFilter('[data-project-filter]', '.project', 'projectFilter', 'all');

  const navLinks = $$('.navlinks a');
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => navObserver.observe(section));
  }

  const typed = $('#typed');
  if (typed && !reduceMotion) {
    const words = ['resilient operations', 'security-first programs', 'high-trust teams', 'measurable outcomes', 'applied technology'];
    let wordIndex = 0;
    let characterIndex = words[0].length;
    let deleting = true;
    const type = () => {
      const word = words[wordIndex];
      characterIndex += deleting ? -1 : 1;
      typed.textContent = word.slice(0, Math.max(0, characterIndex));
      let delay = deleting ? 38 : 65;
      if (characterIndex <= 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 250;
      } else if (characterIndex >= words[wordIndex].length) {
        deleting = true;
        delay = 1500;
      }
      window.setTimeout(type, delay);
    };
    window.setTimeout(type, 1600);
  }

  const canvas = $('#constellation');
  const context = canvas?.getContext?.('2d');
  if (canvas && context && !reduceMotion) {
    let width = 0;
    let height = 0;
    let points = [];
    let frame = 0;
    let animationId = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(64, Math.max(20, Math.floor(width / 18)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22
      }));
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(126,185,235,.58)';
        context.fillRect(point.x, point.y, 2, 2);
        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex++) {
          const other = points[otherIndex];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 105) {
            context.strokeStyle = `rgba(98,225,210,${(1 - distance / 105) * 0.13})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        }
      });
      if (++frame % 2 === 0) animationId = window.requestAnimationFrame(draw);
    };
    resize();
    animationId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.cancelAnimationFrame(animationId);
      else animationId = window.requestAnimationFrame(draw);
    });
  }
})();
