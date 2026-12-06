(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // The stylesheet starts the progress bar at width: 0. Give it a full-width
  // layout box, then animate only its compositor-friendly transform.
  const progress = $('#progress');
  let progressFrame = 0;
  if (progress) {
    progress.style.width = '100%';
    progress.style.transformOrigin = 'left center';
    const updateProgress = () => {
      if (progressFrame) return;
      progressFrame = window.requestAnimationFrame(() => {
        progressFrame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progress.style.transform = `scaleX(${ratio})`;
      });
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  // Reveal animation is progressive enhancement. Keep every section visible if
  // motion is reduced or observers are not supported.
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

  // Keep the factual end value in the document from first paint (and for
  // assistive technology), then animate the visual count when it enters view.
  const counters = $$('.counter');
  const counterValue = element => {
    const target = Number(element.dataset.target);
    return Number.isFinite(target) ? `${target}${element.dataset.suffix || ''}` : null;
  };
  counters.forEach(element => {
    const value = counterValue(element);
    if (value !== null) element.textContent = value;
  });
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
  }

  // Expose existing skill-bar levels to assistive technology, sourced from the
  // same --level values that control the visual bars (never a second hardcoded value).
  $$('.skill .track i').forEach(bar => {
    const rawLevel = bar.style.getPropertyValue('--level').trim();
    const value = Number.parseFloat(rawLevel);
    if (!Number.isFinite(value)) return;
    const track = bar.closest('.track');
    if (!track) return;
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', `${bar.closest('.skill')?.querySelector('b')?.textContent.trim() || 'Skill'} level`);
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', String(value));
  });

  // Filter transitions are cancellable so rapid filter changes cannot leave a
  // card hidden by an obsolete transition callback.
  const setupFilter = (buttonSelector, itemSelector, dataKey, allValue) => {
    const buttons = $$(buttonSelector);
    const items = $$(itemSelector);
    if (!buttons.length || !items.length) return;
    const timers = new WeakMap();

    buttons.forEach(button => button.addEventListener('click', () => {
      const filter = button.dataset[dataKey];
      buttons.forEach(candidate => {
        const active = candidate === button;
        candidate.classList.toggle('active', active);
        candidate.setAttribute('aria-pressed', String(active));
      });

      items.forEach(item => {
        const pending = timers.get(item);
        if (pending) {
          window.clearTimeout(pending);
          timers.delete(item);
        }
        item.removeEventListener('transitionend', item._filterTransitionEnd);
        const shouldShow = filter === allValue || item.dataset.category === filter;

        if (shouldShow) {
          const wasHidden = item.hidden;
          item.hidden = false;
          item.classList.remove('is-leaving');
          if (wasHidden && !reduceMotion) {
            item.classList.add('filter-item', 'is-entering');
            window.requestAnimationFrame(() => window.requestAnimationFrame(() => item.classList.remove('is-entering')));
          }
          return;
        }

        if (item.hidden) return;
        if (reduceMotion) {
          item.hidden = true;
          return;
        }
        item.classList.add('filter-item', 'is-leaving');
        const finish = () => {
          item.hidden = true;
          item.classList.remove('is-leaving');
          timers.delete(item);
        };
        item._filterTransitionEnd = event => {
          if (event.target === item && event.propertyName === 'opacity') finish();
        };
        item.addEventListener('transitionend', item._filterTransitionEnd);
        timers.set(item, window.setTimeout(finish, 300));
      });
    }));
  };
  setupFilter('[data-skill-filter]', '.skill', 'skillFilter', 'all');
  setupFilter('[data-project-filter]', '.project', 'projectFilter', 'all');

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

  // Typewriter copy is decorative; static HTML remains useful without motion.
  const typed = $('#typed');
  let typingTimer = 0;
  const words = ['resilient operations', 'security-first programs', 'high-trust teams', 'measurable outcomes', 'applied technology'];
  if (typed && !reduceMotion) {
    let wordIndex = 0;
    let characterIndex = words[0].length;
    let deleting = true;
    const type = () => {
      if (document.hidden || reduceMotion) return;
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
      typingTimer = window.setTimeout(type, delay);
    };
    typingTimer = window.setTimeout(type, 1500);
    document.addEventListener('visibilitychange', () => {
      window.clearTimeout(typingTimer);
      if (!document.hidden && !reduceMotion) typingTimer = window.setTimeout(type, 250);
    });
  }

  // Low-cost decorative canvas: capped point count, throttled to ~30fps, and
  // paused while hidden or outside the viewport.
  const canvas = $('#constellation');
  const context = canvas?.getContext?.('2d');
  if (canvas && context && !reduceMotion) {
    let width = 0;
    let height = 0;
    let points = [];
    let frameId = 0;
    let lastFrame = 0;
    let inViewport = true;
    const maxDistance = 105;
    const maxDistanceSquared = maxDistance ** 2;
    const canRun = () => !document.hidden && inViewport && !reduceMotion;
    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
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
      if (canRun() && !frameId) frameId = window.requestAnimationFrame(draw);
    };
    const draw = now => {
      frameId = 0;
      if (!canRun() || !width || !height) return;
      if (now - lastFrame < 32) {
        frameId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = now;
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
      frameId = window.requestAnimationFrame(draw);
    };
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!canRun()) stop();
      else if (!frameId) frameId = window.requestAnimationFrame(draw);
    });
    if ('IntersectionObserver' in window) {
      const canvasObserver = new IntersectionObserver(([entry]) => {
        inViewport = entry.isIntersecting;
        if (inViewport && canRun() && !frameId) frameId = window.requestAnimationFrame(draw);
        else if (!inViewport) stop();
      });
      canvasObserver.observe(canvas);
    }
    resize();
  }

  const onMotionPreferenceChange = event => {
    reduceMotion = event.matches;
    if (reduceMotion) {
      revealItems.forEach(item => item.classList.add('visible'));
      window.clearTimeout(typingTimer);
      if (canvas) {
        // A reduced-motion preference change also stops any running canvas work.
        canvas.dispatchEvent(new Event('motion-reduction-request'));
      }
    }
  };
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionPreferenceChange);
  else if (motionQuery.addListener) motionQuery.addListener(onMotionPreferenceChange);
})();
