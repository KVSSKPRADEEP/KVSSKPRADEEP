(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    .reveal { opacity: 0; transform: translate3d(0,20px,0); transition: opacity .65s ease, transform .65s cubic-bezier(.2,.7,.25,1); }
    .reveal.visible { opacity: 1; transform: translate3d(0,0,0); }
    .reveal.visible > .stats > *, .reveal.visible > .two-col > *, .reveal.visible > .timeline > *, .reveal.visible > .project-grid > *, .reveal.visible > .skills-grid > *, .reveal.visible > .internship-grid > *, .reveal.visible > .research-grid > *, .reveal.visible > .achievement-grid > *, .reveal.visible > .credential-grid > * { animation: card-arrive .5s both cubic-bezier(.2,.7,.25,1); animation-delay: calc(var(--stagger,0) * 45ms); }
    @keyframes card-arrive { from { opacity:.4; transform:translate3d(0,10px,0) } to { opacity:1; transform:translate3d(0,0,0) } }
    .hero-content > * { animation: hero-enter .7s both cubic-bezier(.2,.75,.25,1); }
    .hero-content > :nth-child(2) { animation-delay:.08s } .hero-content > :nth-child(3) { animation-delay:.15s } .hero-content > :nth-child(4) { animation-delay:.22s } .hero-content > :nth-child(5) { animation-delay:.29s }
    @keyframes hero-enter { from { opacity:0; transform:translate3d(0,14px,0) } to { opacity:1; transform:translate3d(0,0,0) } }
    .hero h1 em.initials-reveal { display:inline-block; animation: initials-reveal 1.05s cubic-bezier(.2,.75,.25,1) both }
    @keyframes initials-reveal { from { clip-path:inset(0 100% 0 0) } to { clip-path:inset(0 0 0 0) } }
    .motion-card { position:relative; isolation:isolate; overflow:hidden; transition:transform .24s ease,border-color .24s ease,box-shadow .24s ease }
    .motion-card::after { content:''; position:absolute; z-index:-1; inset:0; pointer-events:none; opacity:0; background:radial-gradient(320px circle at var(--pointer-x,50%) var(--pointer-y,50%),rgba(98,225,210,.10),transparent 70%); transition:opacity .25s ease }
    .motion-card:hover { transform:translateY(-3px); border-color:rgba(98,225,210,.4); box-shadow:0 14px 34px rgba(0,0,0,.18) }
    .motion-card:hover::after { opacity:1 }
    .navlinks a { position:relative }
    .navlinks a::after { content:''; position:absolute; left:0; right:100%; bottom:-5px; height:1px; background:var(--cyan); transition:right .22s ease }
    .navlinks a:hover::after,.navlinks a[aria-current='location']::after { right:0 }
    .navlinks a[aria-current='location'] { color:var(--cyan) }
    .stats .stat strong { font-size:clamp(2.25rem,4vw,3rem); line-height:1.05 }
    .stats .stat strong .counter,.stats .stat strong .metric-suffix { font-size:inherit }
    .project-overview-trigger { margin-top:15px; cursor:pointer; font:inherit }
    .project-dialog { width:min(660px,calc(100% - 28px)); max-height:min(82vh,760px); overflow:auto; padding:0; color:var(--text); background:var(--surface,#0c1a2b); border:1px solid rgba(133,179,255,.32); border-radius:18px; box-shadow:0 28px 90px rgba(0,0,0,.6) }
    .project-dialog::backdrop { background:rgba(2,8,16,.78); backdrop-filter:blur(5px) }
    .dialog-inner { padding:clamp(22px,5vw,36px) }
    .dialog-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px }
    .dialog-close { width:38px; height:38px; flex:0 0 38px; display:grid; place-items:center; border:1px solid var(--line); border-radius:10px; background:transparent; color:var(--text); cursor:pointer; font-size:1.2rem }
    .dialog-close:hover { border-color:var(--cyan); color:var(--cyan) }
    .dialog-meta { color:var(--blue); font: .76rem ui-monospace,monospace; text-transform:uppercase; letter-spacing:.04em }
    .dialog-inner h2 { margin:8px 0 14px; font-size:clamp(1.45rem,4vw,2rem); line-height:1.15 }
    .dialog-inner p { color:var(--muted) }
    .dialog-result { margin:20px 0 0; padding:16px; border-left:2px solid var(--cyan); border-radius:0 10px 10px 0; background:rgba(98,225,210,.06) }
    .dialog-result strong { display:block; margin-bottom:4px; color:var(--cyan); font: .73rem ui-monospace,monospace; text-transform:uppercase; letter-spacing:.08em }
    .dialog-tags { display:flex; flex-wrap:wrap; gap:7px; margin-top:17px }
    .dialog-tags span { border:1px solid var(--line); border-radius:7px; padding:4px 9px; color:var(--muted); font-size:.75rem }
    .project[hidden] { display:none !important }
    .filter-btn[aria-pressed='true'] { color:var(--text); border-color:var(--cyan); background:rgba(98,225,210,.1) }
    @media (prefers-reduced-motion:reduce) {
      html { scroll-behavior:auto }
      .reveal { opacity:1; transform:none; transition:none }
      .reveal.visible > *, .hero-content > *, .hero h1 em.initials-reveal { animation:none !important }
      .motion-card,.motion-card::after,.navlinks a::after { transition:none }
    }
  `);

  const initials = document.querySelector('.hero h1 em');
  if (initials) initials.classList.add('initials-reveal');

  const heroMeta = document.querySelector('.hero-meta');
  if (heroMeta) {
    const locationPill = [...heroMeta.querySelectorAll('.pill')].find((item) => /Hyderabad/i.test(item.textContent));
    if (locationPill) locationPill.textContent = 'Hyderabad · Bengaluru · Mode: Hybrid';
    else {
      const location = document.createElement('span');
      location.className = 'pill';
      location.textContent = 'Hyderabad · Bengaluru · Mode: Hybrid';
      heroMeta.append(location);
    }
  }
  document.querySelectorAll('#contact p').forEach((paragraph) => {
    if (/Based in Hyderabad/i.test(paragraph.textContent)) {
      paragraph.textContent = paragraph.textContent.replace(/Based in Hyderabad; open to Bengaluru and hybrid opportunities\.?/i, 'Based in Hyderabad; open to Bengaluru · Mode: Hybrid.');
    }
  });

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]') && document.querySelector('#contact')) {
    const link = document.createElement('a');
    link.href = '#contact';
    link.textContent = 'Contact';
    nav.append(link);
  }

  // Keep the career timeline focused on employment; internship details live once in their dedicated section.
  const internshipGrid = document.querySelector('.internship-grid');
  document.querySelectorAll('.timeline-item').forEach((item) => {
    const role = item.querySelector('strong')?.textContent.trim() || '';
    if (!/intern/i.test(role)) return;
    if (/Center of Excellence Intern/i.test(role) && internshipGrid) {
      const card = document.createElement('article');
      card.className = 'internship';
      card.innerHTML = '<div class="meta">ANTWALK · BENGALURU · DEC 2021–SEP 2022</div><h3>Center of Excellence Intern</h3><p>Supported role-readiness and training programs for corporate professionals, assisting with scheduling, participant and stakeholder coordination, and progress reporting.</p><div class="internship-tags"><span>Program operations</span><span>Training readiness</span><span>Stakeholder coordination</span></div>';
      internshipGrid.append(card);
    }
    item.remove();
  });
  const internshipSection = document.querySelector('#internships');
  if (internshipGrid) {
    internshipGrid.querySelectorAll('[aria-hidden="true"]').forEach((item) => item.remove());
    internshipGrid.querySelectorAll(':scope > *').forEach((item, index) => item.style.setProperty('--stagger', Math.min(index, 7)));
  }
  if (internshipSection) {
    const timeline = document.querySelector('#experience .timeline');
    if (timeline && !timeline.querySelector('.internship-reference')) {
      const note = document.createElement('p');
      note.className = 'impact-note internship-reference';
      note.append('Internship and volunteer-program details are consolidated in ');
      const link = document.createElement('a');
      link.href = '#internships';
      link.textContent = 'Internships & applied foundations';
      link.style.color = 'var(--cyan)';
      note.append(link, '.');
      timeline.after(note);
    }
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) revealItems.forEach((element) => element.classList.add('visible'));
  else {
    revealItems.forEach((element) => {
      element.querySelectorAll(':scope > .stats > *, :scope > .two-col > *, :scope > .timeline > *, :scope > .project-grid > *, :scope > .skills-grid > *, :scope > .internship-grid > *, :scope > .research-grid > *, :scope > .achievement-grid > *, :scope > .credential-grid > *').forEach((child, index) => child.style.setProperty('--stagger', Math.min(index, 7)));
    });
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      instance.unobserve(entry.target);
    }), { threshold: .1, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((element) => observer.observe(element));
  }

  const motionCards = document.querySelectorAll('.stat,.card,.project,.timeline-item,.credential,.skill-card,.internship,.publication,.achievement,.contact-panel');
  motionCards.forEach((card) => {
    card.classList.add('motion-card');
    if (!finePointer || reduceMotion) return;
    let queued = false;
    let x = 0;
    let y = 0;
    card.addEventListener('pointermove', (event) => {
      x = event.clientX;
      y = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${x - bounds.left}px`);
        card.style.setProperty('--pointer-y', `${y - bounds.top}px`);
        queued = false;
      });
    }, { passive: true });
  });

  // Open a concise, accessible case-study overview from each project card.
  const projectCards = [...document.querySelectorAll('#projectGrid .project')];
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
    trigger.setAttribute('aria-label', `View overview for ${title}`);
    card.append(trigger);
    trigger.addEventListener('click', () => {
      const inner = document.createElement('div');
      inner.className = 'dialog-inner';
      const top = document.createElement('div');
      top.className = 'dialog-top';
      const heading = document.createElement('div');
      const meta = document.createElement('div');
      meta.className = 'dialog-meta';
      meta.textContent = [client, date].filter(Boolean).join(' · ');
      const h2 = document.createElement('h2');
      h2.id = 'projectDialogTitle';
      h2.textContent = title;
      heading.append(meta, h2);
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'dialog-close';
      close.setAttribute('aria-label', 'Close project overview');
      close.textContent = '×';
      close.addEventListener('click', closeDialog);
      top.append(heading, close);
      const summary = document.createElement('p');
      summary.textContent = description;
      inner.append(top, summary);
      if (score) {
        const result = document.createElement('div');
        result.className = 'dialog-result';
        const label = document.createElement('strong');
        label.textContent = 'Outcome / cohort feedback';
        const value = document.createElement('span');
        value.textContent = `${score}. Cohort-based feedback; typical cohort size: 40–55 participants.`;
        result.append(label, value);
        inner.append(result);
      }
      if (tags.length) {
        const tagList = document.createElement('div');
        tagList.className = 'dialog-tags';
        tags.forEach((text) => { const tag = document.createElement('span'); tag.textContent = text; tagList.append(tag); });
        inner.append(tagList);
      }
      dialog.replaceChildren(inner);
      dialog.showModal();
      close.focus();
    });
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });

  // Sector filters support keyboard and screen-reader state, and announce the result count.
  const filterButtons = [...document.querySelectorAll('[data-sector-filter]')];
  const projectStatus = document.getElementById('projectFilterStatus');
  const applySectorFilter = (sector, selectedButton) => {
    filterButtons.forEach((button) => {
      const selected = button === selectedButton;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('active', selected);
    });
    let visible = 0;
    projectCards.forEach((card) => {
      const show = sector === 'all' || card.dataset.sector === sector;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (projectStatus) projectStatus.textContent = sector === 'all' ? `Showing all ${visible} sector projects.` : `Showing ${visible} ${selectedButton?.textContent.trim() || 'sector'} project${visible === 1 ? '' : 's'}.`;
  };
  filterButtons.forEach((button) => button.addEventListener('click', () => applySectorFilter(button.dataset.sectorFilter, button)));

  if ('IntersectionObserver' in window && nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.getAttribute('href') === `#${entry.target.id}` ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    }), { rootMargin: '-28% 0px -62% 0px' });
    links.forEach((link) => { const section = document.querySelector(link.getAttribute('href')); if (section) observer.observe(section); });
  }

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
  const animateCounter = (counter) => {
    if (counter.dataset.animated === 'true') return;
    counter.dataset.animated = 'true';
    const target = Number(counter.dataset.target);
    if (!Number.isFinite(target)) return;
    const suffix = counter.dataset.suffix || '';
    if (reduceMotion) { counter.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const tick = (now) => {
      const fraction = Math.min((now - start) / 1050, 1);
      counter.textContent = `${Math.round(target * (1 - (1 - fraction) ** 3))}${suffix}`;
      if (fraction < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      instance.unobserve(entry.target);
    }), { threshold: .55 });
    counters.forEach((counter) => observer.observe(counter));
  } else counters.forEach(animateCounter);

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
      width = bounds.width; height = bounds.height;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(window.innerWidth < 600 ? 24 : 42, Math.max(12, Math.floor(width / 28)));
      points = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18 }));
    };
    const draw = (timestamp) => {
      if (!running || document.hidden || !heroVisible) { running = false; return; }
      if (timestamp - lastFrame < 1000 / 50) { frame = requestAnimationFrame(draw); return; }
      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 16.67, 2) : 1;
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx * delta; point.y += point.vy * delta;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.fillStyle = 'rgba(133,179,255,.62)'; context.beginPath(); context.arc(point.x, point.y, 1.35, 0, Math.PI * 2); context.fill();
        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex]; const dx = point.x - other.x; const dy = point.y - other.y; const dist2 = dx * dx + dy * dy;
          if (dist2 < 105 * 105) { const distance = Math.sqrt(dist2); context.strokeStyle = `rgba(98,225,210,${(1 - distance / 105) * .15})`; context.lineWidth = 1; context.beginPath(); context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke(); }
        }
      });
      frame = requestAnimationFrame(draw);
    };
    const start = () => { if (running || document.hidden || !heroVisible) return; running = true; lastFrame = 0; frame = requestAnimationFrame(draw); };
    const stop = () => { running = false; cancelAnimationFrame(frame); };
    resizeCanvas(); start();
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; heroVisible ? start() : stop(); }).observe(canvas);
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  }
})();
