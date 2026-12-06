(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  // Small, self-contained motion layer. The site already permits inline styles in
  // its CSP; keeping these rules here avoids another render-blocking asset.
  const motionStyles = document.createElement('style');
  motionStyles.textContent = `
    #progress { transform: scaleX(0); transform-origin: left center; will-change: transform; }
    .filter-item { transition: opacity 220ms ease, transform 220ms ease; }
    .filter-item.is-entering { opacity: 0; transform: translateY(8px); }
    .filter-item.is-leaving { opacity: 0; transform: translateY(-6px); pointer-events: none; }
    @media (prefers-reduced-motion: reduce) {
      .filter-item { transition: none !important; }
    }
  `;
  document.head.append(motionStyles);

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Scroll progress is updated at most once per paint, even if several scroll
  // events arrive in the same frame.
  const progress = $('#progress');
  let progressFrame = 0;
  const updateProgress = () => {
    if (!progress || progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
      progressFrame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${fraction})`;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // Reveal sections progressively, but never leave content hidden if motion is
  // disabled or IntersectionObserver is unavailable.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Count-up metrics; values are still available immediately to assistive
  // technology and browsers without IntersectionObserver.
  const counters = $$('.counter');
  const setCounter = element => {
    const target = Number(element.dataset.target);
    if (Number.isFinite(target)) {
      element.textContent = `${target}${element.dataset.suffix || ''}`;
    }
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.target);
        if (!Number.isFinite(target)) {
          observer.unobserve(element);
          return;
        }
        const suffix = element.dataset.suffix || '';
        const start = performance.now();
        const duration = 850;
        const tick = now => {
          const fraction = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - fraction) ** 3;
          element.textContent = `${Math.round(target * eased)}${suffix}`;
          if (fraction < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
        observer.unobserve(element);
      });
    }, { threshold: 0.45 });
    counters.forEach(counter => countObserver.observe(counter));
  } else {
    counters.forEach(setCounter);
  }

  // Generic, data-driven filtering. Using the item classes rather than fixed
  // grid IDs keeps this working as the page structure evolves.
  const setupFilter = (buttonSelector, itemSelector, dataKey, allValue) => {
    const buttons = $$(buttonSelector);
    const items = $$(itemSelector);
    if (!buttons.length || !items.length) return;

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.dataset[dataKey];
        buttons.forEach(candidate => {
          const active = candidate === button;
          candidate.classList.toggle('active', active);
          candidate.setAttribute('aria-pressed', String(active));
        });

        items.forEach(item => {
          const shouldShow = filter === allValue || item.dataset.category === filter;
          item.classList.add('filter-item');
          if (!shouldShow) {
            if (item.hidden) return;
            if (reduceMotion) {
              item.hidden = true;
              return;
            }
            item.classList.add('is-leaving');
            const finish = () => {
              item.hidden = true;
              item.classList.remove('is-leaving');
            };
            item.addEventListener('transitionend', finish, { once: true });
            window.setTimeout(finish, 280);
            return;
          }

          if (item.hidden) {
            item.hidden = false;
            if (!reduceMotion) {
              item.classList.add('is-entering');
              window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => item.classList.remove('is-entering'));
              });
            }
          }
        });
      });
    });
  };
  setupFilter('[data-skill-filter]', '.skill', 'skillFilter', 'all');
  setupFilter('[data-project-filter]', '.project', 'projectFilter', 'all');

  // Keep the active navigation item aligned with the section currently in view.
  const navLinks = $$('.navlinks a');
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => navObserver.observe(section));
  }

  // Typewriter detail is decorative: the complete, meaningful sentence remains
  // readable if JavaScript or animation is unavailable.
  const typed = $('#typed');
  if (typed && !reduceMotion) {
    const words = [
      'resilient operations',
      'security-first programs',
      'high-trust teams',
      'measurable outcomes',
      'applied technology'
    ];
    let wordIndex = 0;
    let characterIndex = words[0].length;
    let deleting = true;
    let typeTimer = 0;
    const type = () => {
      if (document.hidden) return;
      const word = words[wordIndex];
      characterIndex += deleting ? -1 : 1;
      typed.textContent = word.slice(0, Math.max(0, characterIndex));
      let delay = deleting ? 34 : 58;
      if (characterIndex <= 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 260;
      } else if (characterIndex >= word.length) {
        deleting = true;
        delay = 1450;
      }
      typeTimer = window.setTimeout(type, delay);
    };
    typeTimer = window.setTimeout(type, 1500);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearTimeout(typeTimer);
      else typeTimer = window.setTimeout(type, 250);
    });
  }

  // Lightweight canvas decoration. Work is paused off-screen/in background,
  // and squared distances avoid a square root for every point pair.
  const canvas = $('#constellation');
  const context = canvas?.getContext?.('2d');
  if (canvas && context && !reduceMotion) {
    let width = 0;
    let height = 0;
    let points = [];
    let animationId = 0;
    let frame = 0;
    let inViewport = true;
    let disposed = false;
    const maxDistance = 105;
    const maxDistanceSquared = maxDistance * maxDistance;

    const canRun = () => !disposed && inViewport && !document.hidden;
    const stop = () => {
      if (!animationId) return;
      window.cancelAnimationFrame(animationId);
      animationId = 0;
    };
    const schedule = () => {
      if (canRun() && !animationId) animationId = window.requestAnimationFrame(draw);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(48, Math.max(18, Math.floor(width / 24)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22
      }));
      schedule();
    };
    function draw() {
      animationId = 0;
      if (!canRun() || !width || !height) return;
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(121,179,255,.48)';
        context.fillRect(point.x, point.y, 2, 2);
        for (let j = i + 1; j < points.length; j++) {
          const other = points[j];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < maxDistanceSquared) {
            const distance = Math.sqrt(distanceSquared);
            context.strokeStyle = `rgba(98,225,210,${(1 - distance / maxDistance) * 0.12})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        }
      }
      // 30fps is sufficient for a background effect and cuts rendering work.
      if (++frame % 2 === 0) schedule();
      else animationId = window.requestAnimationFrame(() => {
        animationId = 0;
        schedule();
      });
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else schedule();
    });
    if ('IntersectionObserver' in window) {
      const canvasObserver = new IntersectionObserver(([entry]) => {
        inViewport = entry.isIntersecting;
        if (inViewport) schedule();
        else stop();
      });
      canvasObserver.observe(canvas);
    }
    resize();
  }

  // If the visitor changes their system motion preference while the page is
  // open, immediately remove any in-progress reveal concealment.
  const onMotionPreferenceChange = event => {
    reduceMotion = event.matches;
    if (reduceMotion) revealItems.forEach(item => item.classList.add('visible'));
  };
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionPreferenceChange);
  else if (motionQuery.addListener) motionQuery.addListener(onMotionPreferenceChange);
})();
