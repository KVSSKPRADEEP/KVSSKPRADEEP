(() => {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = motionQuery.matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const addStyle = (css) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
  };

  addStyle(`
    html { scroll-behavior:smooth; scroll-padding-top:88px }
    .reveal { opacity:0; transform:translate3d(0,22px,0); transition:opacity .72s cubic-bezier(.2,.7,.2,1),transform .72s cubic-bezier(.2,.7,.2,1); transition-delay:var(--reveal-delay,0ms) }
    .reveal.visible { opacity:1; transform:translate3d(0,0,0) }
    .reveal-item { opacity:0; transform:translate3d(0,14px,0) scale(.99); transition:opacity .58s cubic-bezier(.2,.7,.2,1),transform .58s cubic-bezier(.2,.7,.2,1); transition-delay:var(--item-delay,0ms) }
    .reveal.visible .reveal-item { opacity:1; transform:none }
    .hero-content > * { animation:hero-enter .8s cubic-bezier(.2,.75,.2,1) both }
    .hero-content > :nth-child(2) { animation-delay:100ms }
    .hero-content > :nth-child(3) { animation-delay:190ms }
    @keyframes hero-enter { from { opacity:0; transform:translate3d(0,18px,0) } to { opacity:1; transform:translate3d(0,0,0) } }
    .motion-card { position:relative; isolation:isolate; overflow:hidden; transform:translateZ(0); transition:transform .28s cubic-bezier(.2,.7,.2,1),border-color .28s ease,box-shadow .28s ease }
    .motion-card::after { content:''; position:absolute; z-index:-1; inset:0; opacity:0; pointer-events:none; background:radial-gradient(340px circle at var(--pointer-x,50%) var(--pointer-y,50%),rgba(104,223,208,.095),transparent 72%); transition:opacity .28s ease }
    .motion-card:hover { transform:translate3d(0,-5px,0); border-color:rgba(104,223,208,.34); box-shadow:0 20px 46px rgba(0,0,0,.2) }
    .motion-card:hover::after { opacity:1 }
    .navlinks a { position:relative }
    .navlinks a::after { content:''; position:absolute; left:0; right:100%; bottom:-6px; height:1px; background:var(--cyan); transition:right .22s ease }
    .navlinks a:hover::after,.navlinks a[aria-current='location']::after { right:0 }
    .navlinks a[aria-current='location'] { color:var(--cyan) }
    .skill-row { grid-template-columns:1fr !important }
    .skill-row strong,.skill-meter,#capabilities .rating-note { display:none !important }
    .skill-row { padding-block:8px !important }
    .project-overview-trigger { margin-top:14px; cursor:pointer; font:inherit }
    .project-dialog { width:min(660px,calc(100% - 28px)); max-height:min(82vh,760px); overflow:auto; padding:0; color:var(--text); background:var(--surface,#0c1a2b); border:1px solid rgba(133,179,255,.25); border-radius:18px; box-shadow:0 24px 80px rgba(0,0,0,.5) }
    .project-dialog::backdrop { background:rgba(2,8,16,.78); backdrop-filter:blur(5px) }
    .dialog-inner { padding:clamp(22px,5vw,36px) }
    .dialog-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px }
    .dialog-close { width:38px; height:38px; flex:0 0 38px; display:grid; place-items:center; border:1px solid var(--line); border-radius:10px; background:transparent; color:var(--text); cursor:pointer }
    .dialog-close:hover { border-color:var(--cyan); color:var(--cyan) }
    .dialog-meta { color:var(--blue); font:.76rem ui-monospace,monospace; text-transform:uppercase; letter-spacing:.04em }
    .dialog-inner h2 { margin:8px 0 14px; font-size:clamp(1.45rem,4vw,2rem); line-height:1.15 }
    .dialog-inner p { color:var(--muted) }
    .dialog-result { margin:20px 0 0; padding:16px; border-left:2px solid var(--cyan); border-radius:0 10px 10px 0; background:rgba(98,225,210,.06) }
    .dialog-result strong { display:block; margin-bottom:4px; color:var(--cyan); font:.73rem ui-monospace,monospace; text-transform:uppercase; letter-spacing:.08em }
    .dialog-tags { display:flex; flex-wrap:wrap; gap:7px; margin-top:17px }
    .dialog-tags span { border:1px solid var(--line); border-radius:7px; padding:4px 9px; color:var(--muted); font-size:.75rem }
    .project[hidden] { display:none !important }
    .filter-btn[aria-pressed='true'] { color:var(--text); border-color:var(--cyan); background:rgba(98,225,210,.1) }
    @media(prefers-reduced-motion:reduce) {
      html { scroll-behavior:auto }
      .reveal,.reveal-item { opacity:1; transform:none; transition:none }
      .hero-content > *, .motion-card,.motion-card::after,.navlinks a::after { animation:none !important; transition:none }
      .motion-card:hover { transform:none }
    }
  `);

  // Remove numeric self-ratings and their scale, keeping the skill names and experience.
  document.querySelectorAll('#capabilities .skill-row').forEach((row) => {
    row.querySelector('strong')?.remove();
    row.querySelector('.skill-meter')?.remove();
  });
  document.querySelector('#capabilities .rating-note')?.remove();

  // Remove only the NSE credential entry; preserve the remaining education and credentials.
  document.querySelectorAll('#education .credential, #education article').forEach((entry) => {
    if (/\bNSE\b|Network Security Expert/i.test(entry.textContent)) entry.remove();
  });

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]') && document.querySelector('#contact')) {
    const contactLink = document.createElement('a');
    contactLink.href = '#contact';
    contactLink.textContent = 'Contact';
    nav.append(contactLink);
  }

  // Reveal sections and their cards with a restrained stagger as they enter the viewport.
  const staggerTargets = '.stats > *, .timeline > *, .project-grid > *, .skills-grid > *, .internship-grid > *, .publication-grid > *, .achievement-grid > *, .credential-grid > *, .language-list > *';
  document.querySelectorAll('.reveal').forEach((section) => {
    section.querySelectorAll(staggerTargets).forEach((item, index) => {
      item.classList.add('reveal-item');
      item.style.setProperty('--item-delay', `${Math.min(index, 8) * 55}ms`);
    });
  });
  const revealSections = [...document.querySelectorAll('.reveal')];
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealSections.forEach((section) => section.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold:0.12, rootMargin:'0px 0px -36px 0px' });
    revealSections.forEach((section) => revealObserver.observe(section));
  }

  document.querySelectorAll('.stat,.project,.timeline-item,.credential,.skill-card,.internship,.publication,.achievement,.contact-panel,.architecture').forEach((card) => {
    card.classList.add('motion-card');
    if (!finePointer || prefersReducedMotion) return;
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
    }, { passive:true });
  });

  // Project filtering remains usable with keyboard and assistive technology.
  const projectCards = [...document.querySelectorAll('#projectGrid .project')];
  const filterButtons = [...document.querySelectorAll('[data-sector-filter]')];
  const projectStatus = document.getElementById('projectFilterStatus');
  filterButtons.forEach((button) => button.addEventListener('click', () => {
    filterButtons.forEach((candidate) => {
      const selected = candidate === button;
      candidate.setAttribute('aria-pressed', String(selected));
      candidate.classList.toggle('active', selected);
    });
    let visible = 0;
    projectCards.forEach((card) => {
      const show = button.dataset.sectorFilter === 'all' || card.dataset.sector === button.dataset.sectorFilter;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (projectStatus) {
      const category = button.dataset.sectorFilter === 'all' ? 'projects' : `${button.textContent.trim()} projects`;
      projectStatus.textContent = `Showing ${visible} ${category}.`;
    }
  }));

  // Native dialog gives every project an accessible, keyboard-dismissable detail view.
  if (projectCards.length && 'HTMLDialogElement' in window) {
    const dialog = document.createElement('dialog');
    dialog.className = 'project-dialog';
    dialog.setAttribute('aria-labelledby', 'projectDialogTitle');
    document.body.append(dialog);
    const closeDialog = () => { if (dialog.open) dialog.close(); };
    projectCards.forEach((card) => {
      const title = card.querySelector('h3')?.textContent.trim() || 'Project overview';
      const client = card.querySelector('.client')?.textContent.trim() || '';
      const date = card.querySelector('.project-date')?.textContent.trim() || '';
      const description = card.querySelector(':scope > p')?.textContent.trim() || '';
      const score = card.querySelector('.csat')?.textContent.trim() || '';
      const tags = [...card.querySelectorAll('.tags .tag')].map((tag) => tag.textContent.trim()).filter(Boolean);
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'btn project-overview-trigger';
      trigger.textContent = 'View project overview ↗';
      trigger.setAttribute('aria-haspopup', 'dialog');
      card.append(trigger);
      trigger.addEventListener('click', () => {
        const inner = document.createElement('div'); inner.className = 'dialog-inner';
        const top = document.createElement('div'); top.className = 'dialog-top';
        const heading = document.createElement('div');
        const meta = document.createElement('div'); meta.className = 'dialog-meta'; meta.textContent = [client, date].filter(Boolean).join(' · ');
        const h2 = document.createElement('h2'); h2.id = 'projectDialogTitle'; h2.textContent = title;
        heading.append(meta, h2);
        const close = document.createElement('button'); close.type = 'button'; close.className = 'dialog-close'; close.setAttribute('aria-label', 'Close project overview'); close.textContent = '×'; close.addEventListener('click', closeDialog);
        top.append(heading, close);
        const summary = document.createElement('p'); summary.textContent = description;
        inner.append(top, summary);
        if (score) {
          const result = document.createElement('div'); result.className = 'dialog-result';
          const label = document.createElement('strong'); label.textContent = 'Outcome / cohort feedback';
          result.append(label, score); inner.append(result);
        }
        if (tags.length) {
          const list = document.createElement('div'); list.className = 'dialog-tags';
          tags.forEach((text) => { const tag = document.createElement('span'); tag.textContent = text; list.append(tag); });
          inner.append(list);
        }
        dialog.replaceChildren(inner);
        dialog.showModal();
        close.focus();
      });
    });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
    dialog.addEventListener('close', () => {
      const opener = projectCards.find((card) => card.querySelector('.project-overview-trigger') === document.activeElement);
      opener?.querySelector('.project-overview-trigger')?.focus();
    });
  }

  // Keep the active section reflected in the navigation.
  if ('IntersectionObserver' in window && nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sectionObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.getAttribute('href') === `#${entry.target.id}` ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    }), { rootMargin:'-28% 0px -62% 0px' });
    links.forEach((link) => { const target = document.querySelector(link.getAttribute('href')); if (target) sectionObserver.observe(target); });
  }

  // Scroll progress is updated at most once per animation frame.
  const progress = document.getElementById('progress');
  let progressQueued = false;
  const updateProgress = () => {
    if (!progress || progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
      progressQueued = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive:true });
  window.addEventListener('resize', updateProgress, { passive:true });
  updateProgress();
  document.getElementById('year')?.replaceChildren(String(new Date().getFullYear()));

  // Animate impact figures only when they enter view; retain readable values when motion is reduced.
  const counters = [...document.querySelectorAll('[data-count]')];
  const animateCounter = (element) => {
    if (element.dataset.animated === 'true') return;
    element.dataset.animated = 'true';
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    const suffix = element.dataset.suffix || '';
    if (prefersReducedMotion) { element.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const tick = (now) => {
      const progressValue = Math.min((now - start) / 1100, 1);
      const eased = 1 - (1 - progressValue) ** 4;
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progressValue < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const counterObserver = new IntersectionObserver((entries, observer) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }), { threshold:.4 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else counters.forEach(animateCounter);

  // Subtle, visibility-aware constellation; no canvas work for reduced-motion users.
  const canvas = document.getElementById('constellation');
  const context = canvas?.getContext('2d', { alpha:true });
  if (canvas && context && !prefersReducedMotion) {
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
      width = bounds.width; height = bounds.height;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(window.innerWidth < 600 ? 22 : 38, Math.max(12, Math.floor(width / 30)));
      points = Array.from({ length:count }, () => ({ x:Math.random()*width, y:Math.random()*height, vx:(Math.random()-.5)*.16, vy:(Math.random()-.5)*.16 }));
    };
    const draw = (timestamp) => {
      if (!running || document.hidden || !heroVisible) { running = false; return; }
      if (timestamp - lastFrame < 1000 / 45) { frame = requestAnimationFrame(draw); return; }
      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 16.67, 2) : 1;
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx * delta; point.y += point.vy * delta;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(133,179,255,.56)';
        context.beginPath(); context.arc(point.x, point.y, 1.25, 0, Math.PI * 2); context.fill();
        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex];
          const dx = point.x - other.x; const dy = point.y - other.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < 100 * 100) {
            const distance = Math.sqrt(distanceSquared);
            context.strokeStyle = `rgba(98,225,210,${(1 - distance / 100) * .11})`;
            context.lineWidth = .7; context.beginPath(); context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke();
          }
        }
      });
      frame = requestAnimationFrame(draw);
    };
    const start = () => { if (running || document.hidden || !heroVisible) return; running = true; lastFrame = 0; frame = requestAnimationFrame(draw); };
    const stop = () => { running = false; cancelAnimationFrame(frame); };
    resizeCanvas(); start();
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; heroVisible ? start() : stop(); }).observe(canvas);
    window.addEventListener('resize', resizeCanvas, { passive:true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  }
})();
