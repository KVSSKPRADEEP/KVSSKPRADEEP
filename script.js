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
      .navin { height:auto !important; min-height:66px; flex-wrap:wrap; gap:0 12px; }
      .navlinks { display:flex !important; order:3; width:100%; gap:18px; overflow-x:auto; padding:8px 0 12px; white-space:nowrap; scrollbar-width:none; }
      .navlinks::-webkit-scrollbar { display:none; }
      .availability { margin-left:auto; font-size:.68rem; }
    }
    html { scroll-behavior:smooth; }
    .reveal { opacity:0; transform:translate3d(0,20px,0); transition:opacity .65s ease,transform .65s cubic-bezier(.2,.7,.25,1); }
    .reveal.visible { opacity:1; transform:translate3d(0,0,0); }
    .reveal.visible > .stats > *,.reveal.visible > .two-col > *,.reveal.visible > .timeline > *,.reveal.visible > .project-grid > *,.reveal.visible > .skills-grid > *,.reveal.visible > .internship-grid > *,.reveal.visible > .publication-grid > *,.reveal.visible > .achievement-grid > *,.reveal.visible > .credential-grid > * { animation:card-arrive .55s both; animation-delay:calc(var(--stagger,0) * 55ms) }
    @keyframes card-arrive { from { opacity:.4; transform:translate3d(0,10px,0) } to { opacity:1; transform:translate3d(0,0,0) } }
    .hero-content > * { animation:hero-enter .7s both cubic-bezier(.2,.75,.25,1); }
    .hero-content > :nth-child(2){animation-delay:.08s}.hero-content > :nth-child(3){animation-delay:.15s}.hero-content > :nth-child(4){animation-delay:.22s}.hero-content > :nth-child(5){animation-delay:.29s}
    @keyframes hero-enter { from { opacity:0; transform:translate3d(0,14px,0) } to { opacity:1; transform:translate3d(0,0,0) } }
    .hero h1 em.initials-reveal { display:inline-block; animation:initials-reveal 1.05s cubic-bezier(.2,.75,.25,1) both }
    @keyframes initials-reveal { from { clip-path:inset(0 100% 0 0) } to { clip-path:inset(0 0 0 0) } }
    .motion-card { position:relative; isolation:isolate; overflow:hidden; transition:transform .24s ease,border-color .24s ease,box-shadow .24s ease }
    .motion-card::after { content:''; position:absolute; z-index:-1; inset:0; pointer-events:none; opacity:0; background:radial-gradient(320px circle at var(--pointer-x,50%) var(--pointer-y,50%),rgba(98,225,210,.08),transparent 70%); transition:opacity .24s ease }
    .motion-card:hover { transform:translateY(-3px); border-color:rgba(98,225,210,.4); box-shadow:0 14px 34px rgba(0,0,0,.18) }
    .motion-card:hover::after { opacity:1 }
    .navlinks a { position:relative }
    .navlinks a::after { content:''; position:absolute; left:0; right:100%; bottom:-5px; height:1px; background:var(--cyan); transition:right .22s ease }
    .navlinks a:hover::after,.navlinks a[aria-current='location']::after { right:0 }
    .navlinks a[aria-current='location'] { color:var(--cyan) }
    .stats .stat strong { font-size:clamp(2.25rem,4vw,3rem); line-height:1.05 }
    .stats .stat strong .counter,.stats .stat strong .metric-suffix { font-size:inherit }
    .project-overview-trigger { margin-top:15px; cursor:pointer; font:inherit }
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
    .rating-note { grid-column:1 / -1; margin:0; }

    /* Education and credentials: calm, grouped, scan-friendly layout. */
    #education .section-head { margin-bottom:30px }
    #education .section-head p { max-width:440px }
    #education .credential-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; align-items:stretch }
    #education .education-group { min-width:0; padding:20px; border:1px solid var(--line); border-radius:16px; background:linear-gradient(150deg,rgba(16,34,57,.8),rgba(10,22,37,.9)) }
    #education .education-group-head { display:flex; align-items:center; gap:11px; min-height:45px; padding-bottom:14px; border-bottom:1px solid var(--line); margin-bottom:5px }
    #education .education-icon { width:36px; height:36px; flex:0 0 36px; display:grid; place-items:center; border:1px solid rgba(98,225,210,.22); border-radius:11px; color:var(--cyan); background:rgba(98,225,210,.06) }
    #education .education-icon svg { width:19px; height:19px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round }
    #education .education-group-title { margin:0; color:var(--text); font-size:.92rem; line-height:1.25 }
    #education .education-count { margin-left:auto; color:var(--muted); font: .68rem ui-monospace,monospace; white-space:nowrap }
    #education .education-items { display:grid; gap:0 }
    #education .credential { padding:13px 2px; border:0; border-bottom:1px solid rgba(166,190,224,.1); border-radius:0; background:transparent }
    #education .credential:last-child { border-bottom:0; padding-bottom:3px }
    #education .credential:first-child { padding-top:11px }
    #education .credential strong { font-size:.85rem; line-height:1.4 }
    #education .credential span { margin-top:3px; font-size:.76rem; line-height:1.5 }
    #education .credential::before { content:''; display:inline-block; width:5px; height:5px; float:right; margin:7px 2px 0 8px; border-radius:50%; background:var(--cyan); opacity:.75 }
    #education .education-note { margin:16px 0 0; color:var(--muted); font-size:.78rem }
    @media(max-width:850px) { #education .credential-grid { grid-template-columns:repeat(2,minmax(0,1fr)) } }
    @media(max-width:560px) { #education .credential-grid { grid-template-columns:1fr } #education .education-group { padding:17px } }
    @media(prefers-reduced-motion:reduce) {
      html { scroll-behavior:auto }
      .reveal { opacity:1; transform:none; transition:none }
      .reveal.visible > *, .hero-content > *, .hero h1 em.initials-reveal { animation:none !important }
      .motion-card,.motion-card::after,.navlinks a::after { transition:none }
    }
  `);

  const initials = document.querySelector('.hero h1 em');
  if (initials) initials.classList.add('initials-reveal');

  const educationGrid = document.querySelector('#education .credential-grid');
  if (educationGrid && !educationGrid.dataset.organized) {
    const cards = [...educationGrid.querySelectorAll(':scope > .credential')];
    const groups = [
      { title:'Education & officer training', icon:'<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11.2V16c2.8 2.2 7.2 2.2 10 0v-4.8M21 9v6"/>', match:/B\.Tech|Officer Training/i },
      { title:'Security & governance', icon:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.8 7.5 9.5 4.3-1.7 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>', match:/CISM|NSE Level 2/i },
      { title:'Applied & specialist learning', icon:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', match:/GIS|Deep Learning/i },
    ];
    const sortedGroups = groups.map((group, index) => {
      const container = document.createElement('section');
      container.className = 'education-group';
      container.setAttribute('aria-label', group.title);
      const heading = document.createElement('header');
      heading.className = 'education-group-head';
      const icon = document.createElement('span');
      icon.className = 'education-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = `<svg viewBox="0 0 24 24">${group.icon}</svg>`;
      const title = document.createElement('h3');
      title.className = 'education-group-title';
      title.textContent = group.title;
      const count = document.createElement('span');
      count.className = 'education-count';
      const items = document.createElement('div');
      items.className = 'education-items';
      const matched = cards.filter((card) => group.match.test(card.textContent));
      if (/Education & officer training/.test(group.title)) {
        matched.sort((a, b) => {
          const latestYear = (card) => Math.max(...(card.textContent.match(/20\d{2}/g) || ['0']).map(Number));
          return latestYear(b) - latestYear(a);
        });
      }
      count.textContent = `${String(index + 1).padStart(2, '0')} · ${matched.length}`;
      heading.append(icon, title, count);
      container.append(heading, items);
      matched.forEach((card) => items.append(card));
      return container;
    });
    educationGrid.replaceChildren(...sortedGroups);
    educationGrid.dataset.organized = 'true';
    const extras = cards.filter((card) => !card.parentElement || !educationGrid.contains(card));
    if (extras.length) {
      const group = document.createElement('section');
      group.className = 'education-group';
      group.setAttribute('aria-label', 'Additional credentials');
      const title = document.createElement('h3');
      title.className = 'education-group-title';
      title.textContent = 'Additional credentials';
      const items = document.createElement('div');
      items.className = 'education-items';
      group.append(title, items);
      extras.forEach((card) => items.append(card));
      educationGrid.append(group);
    }
    educationGrid.querySelectorAll('.education-group').forEach((group, index) => group.style.setProperty('--stagger', index));
    const educationWrap = document.querySelector('#education .wrap');
    if (educationWrap && !educationWrap.querySelector('.education-note')) {
      const note = document.createElement('p');
      note.className = 'education-note';
      note.textContent = 'Credentials are grouped by academic foundation, security practice, and continuing technical learning.';
      educationGrid.after(note);
    }
  }

  // Keep the rating scale immediately after the self-rated skills and order each rating table from highest to lowest.
  const skillsGrid = document.querySelector('#capabilities .skills-grid');
  const ratingNote = document.querySelector('#capabilities .rating-note');
  if (skillsGrid) {
    skillsGrid.querySelectorAll('.skill-card').forEach((card) => {
      const rows = [...card.querySelectorAll('.skill-row')];
      rows.sort((a, b) => {
        const score = (row) => Number(row.querySelector('strong')?.textContent.match(/\d+(?=\s*\/\s*5)/)?.[0] || 0);
        return score(b) - score(a);
      });
      rows.forEach((row) => card.append(row));
    });
    if (ratingNote) {
      const lastRatedCard = [...skillsGrid.querySelectorAll('.skill-card')].filter((card) => card.querySelector('.skill-row')).at(-1);
      if (lastRatedCard) lastRatedCard.after(ratingNote);
    }
  }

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
    if (/Based in Hyderabad/i.test(paragraph.textContent)) paragraph.textContent = paragraph.textContent.replace(/Based in Hyderabad; open to Bengaluru and hybrid opportunities\.?/i, 'Based in Hyderabad; open to Bengaluru and hybrid opportunities.');
  });

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]') && document.querySelector('#contact')) {
    const link = document.createElement('a'); link.href = '#contact'; link.textContent = 'Contact'; nav.append(link);
  }

  const internshipGrid = document.querySelector('.internship-grid');
  document.querySelectorAll('.timeline-item').forEach((item) => {
    const role = item.querySelector('strong')?.textContent.trim() || '';
    if (!/intern/i.test(role)) return;
    if (/Center of Excellence Intern/i.test(role) && internshipGrid) {
      const card = document.createElement('article');
      card.className = 'internship';
      card.innerHTML = '<div class="meta">ANTWALK · BENGALURU · DEC 2021–SEP 2022</div><h3>Center of Excellence Intern</h3><p>Supported role-readiness and training programs for corporate professionals through program coordination, learning operations and participant support.</p>';
      internshipGrid.append(card);
    }
    item.remove();
  });
  if (internshipGrid) {
    internshipGrid.querySelectorAll('[aria-hidden="true"]').forEach((item) => item.remove());
    internshipGrid.querySelectorAll(':scope > *').forEach((item, index) => item.style.setProperty('--stagger', Math.min(index, 7)));
  }
  const internshipSection = document.querySelector('#internships');
  const careerTimeline = document.querySelector('#experience .timeline');
  if (internshipSection && careerTimeline && !careerTimeline.querySelector('.internship-reference')) {
    const note = document.createElement('p');
    note.className = 'impact-note internship-reference';
    note.append('Internship and volunteer-program details are consolidated in ');
    const link = document.createElement('a'); link.href = '#internships'; link.textContent = 'Internships & applied foundations'; link.style.color = 'var(--cyan)';
    note.append(link, '.'); careerTimeline.after(note);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) revealItems.forEach((element) => element.classList.add('visible'));
  else {
    revealItems.forEach((element) => element.querySelectorAll(':scope > .stats > *,:scope > .two-col > *,:scope > .timeline > *,:scope > .project-grid > *,:scope > .skills-grid > *,:scope > .internship-grid > *,:scope > .publication-grid > *,:scope > .achievement-grid > *,:scope > .credential-grid > *').forEach((child, index) => child.style.setProperty('--stagger', index)));
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible'); instance.unobserve(entry.target);
    }), { threshold:.1, rootMargin:'0px 0px -35px 0px' });
    revealItems.forEach((element) => observer.observe(element));
  }

  document.querySelectorAll('.stat,.card,.project,.timeline-item,.credential,.skill-card,.internship,.publication,.achievement,.contact-panel').forEach((card) => {
    card.classList.add('motion-card');
    if (!finePointer || reduceMotion) return;
    let queued = false; let x = 0; let y = 0;
    card.addEventListener('pointermove', (event) => {
      x = event.clientX; y = event.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${x - bounds.left}px`);
        card.style.setProperty('--pointer-y', `${y - bounds.top}px`);
        queued = false;
      });
    }, { passive:true });
  });

  const projectCards = [...document.querySelectorAll('#projectGrid .project')];
  if (projectCards.length && 'HTMLDialogElement' in window) {
    const dialog = document.createElement('dialog');
    dialog.className = 'project-dialog'; dialog.setAttribute('aria-labelledby', 'projectDialogTitle'); document.body.append(dialog);
    const closeDialog = () => { if (dialog.open) dialog.close(); };
    projectCards.forEach((card) => {
      const title = card.querySelector('h3')?.textContent.trim() || 'Project overview';
      const client = card.querySelector('.client')?.textContent.trim() || '';
      const date = card.querySelector('.project-date')?.textContent.trim() || '';
      const description = card.querySelector(':scope > p')?.textContent.trim() || '';
      const score = card.querySelector('.csat')?.textContent.trim() || '';
      const tags = [...card.querySelectorAll('.tags .tag')].map((tag) => tag.textContent.trim()).filter(Boolean);
      const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'btn project-overview-trigger'; trigger.textContent = 'View project overview ↗'; trigger.setAttribute('aria-haspopup', 'dialog'); card.append(trigger);
      trigger.addEventListener('click', () => {
        const inner = document.createElement('div'); inner.className = 'dialog-inner';
        const top = document.createElement('div'); top.className = 'dialog-top';
        const heading = document.createElement('div'); const meta = document.createElement('div'); meta.className = 'dialog-meta'; meta.textContent = [client, date].filter(Boolean).join(' · ');
        const h2 = document.createElement('h2'); h2.id = 'projectDialogTitle'; h2.textContent = title; heading.append(meta, h2);
        const close = document.createElement('button'); close.type = 'button'; close.className = 'dialog-close'; close.setAttribute('aria-label', 'Close project overview'); close.textContent = '×'; close.addEventListener('click', closeDialog); top.append(heading, close);
        const summary = document.createElement('p'); summary.textContent = description; inner.append(top, summary);
        if (score) { const result = document.createElement('div'); result.className = 'dialog-result'; const label = document.createElement('strong'); label.textContent = 'Outcome / cohort feedback'; result.append(label, score); inner.append(result); }
        if (tags.length) { const list = document.createElement('div'); list.className = 'dialog-tags'; tags.forEach((text) => { const tag = document.createElement('span'); tag.textContent = text; list.append(tag); }); inner.append(list); }
        dialog.replaceChildren(inner); dialog.showModal(); close.focus();
      });
    });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
  }

  const filterButtons = [...document.querySelectorAll('[data-sector-filter]')];
  const projectStatus = document.getElementById('projectFilterStatus');
  filterButtons.forEach((button) => button.addEventListener('click', () => {
    filterButtons.forEach((item) => { const selected = item === button; item.setAttribute('aria-pressed', String(selected)); item.classList.toggle('active', selected); });
    let visible = 0;
    projectCards.forEach((card) => { const show = button.dataset.sectorFilter === 'all' || card.dataset.sector === button.dataset.sectorFilter; card.hidden = !show; if (show) visible += 1; });
    if (projectStatus) projectStatus.textContent = button.dataset.sectorFilter === 'all' ? `Showing all ${visible} sector projects.` : `Showing ${visible} ${button.textContent.trim()} project${visible === 1 ? '' : 's'}.`;
  }));

  if ('IntersectionObserver' in window && nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.getAttribute('href') === `#${entry.target.id}` ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    }), { rootMargin:'-28% 0px -62% 0px' });
    links.forEach((link) => { const section = document.querySelector(link.getAttribute('href')); if (section) observer.observe(section); });
  }

  const progress = document.getElementById('progress'); let progressQueued = false;
  const updateProgress = () => {
    if (!progress || progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => { const max = document.documentElement.scrollHeight - window.innerHeight; progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`; progressQueued = false; });
  };
  window.addEventListener('scroll', updateProgress, { passive:true }); window.addEventListener('resize', updateProgress, { passive:true }); updateProgress();
  document.getElementById('year')?.replaceChildren(String(new Date().getFullYear()));

  const counters = document.querySelectorAll('.counter');
  const animateCounter = (counter) => {
    if (counter.dataset.animated === 'true') return;
    counter.dataset.animated = 'true'; const target = Number(counter.dataset.target); if (!Number.isFinite(target)) return;
    const suffix = counter.dataset.suffix || '';
    if (reduceMotion) { counter.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const tick = (now) => { const fraction = Math.min((now - start) / 1050, 1); counter.textContent = `${Math.round(target * (1 - (1 - fraction) ** 3))}${suffix}`; if (fraction < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => { if (entry.isIntersecting) { animateCounter(entry.target); instance.unobserve(entry.target); } }), { threshold:.35 });
    counters.forEach((counter) => observer.observe(counter));
  } else counters.forEach(animateCounter);

  const typed = document.getElementById('typed');
  if (typed) {
    const words = ['resilient operations','security-first programs','high-trust teams','measurable outcomes','applied technology'];
    if (reduceMotion) typed.textContent = words[0];
    else {
      let wordIndex = 0; let charIndex = 0; let deleting = false;
      const typeNext = () => {
        const word = words[wordIndex]; charIndex += deleting ? -1 : 1; typed.textContent = word.slice(0, charIndex);
        let delay = deleting ? 38 : 68;
        if (!deleting && charIndex === word.length) { deleting = true; delay = 1450; }
        else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 300; }
        window.setTimeout(typeNext, delay);
      };
      typeNext();
    }
  }

  const canvas = document.getElementById('constellation'); const context = canvas?.getContext('2d', { alpha:true });
  if (canvas && context && !reduceMotion) {
    let points = []; let width = 0; let height = 0; let frame = 0; let lastFrame = 0; let running = false; let heroVisible = true;
    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect(); const ratio = Math.min(window.devicePixelRatio || 1, 1.5); width = bounds.width; height = bounds.height;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(window.innerWidth < 600 ? 24 : 42, Math.max(12, Math.floor(width / 28)));
      points = Array.from({ length:count }, () => ({ x:Math.random()*width, y:Math.random()*height, vx:(Math.random()-.5)*.18, vy:(Math.random()-.5)*.18 }));
    };
    const draw = (timestamp) => {
      if (!running || document.hidden || !heroVisible) { running = false; return; }
      if (timestamp-lastFrame < 1000/50) { frame = requestAnimationFrame(draw); return; }
      const delta = lastFrame ? Math.min((timestamp-lastFrame)/16.67,2) : 1; lastFrame = timestamp; context.clearRect(0,0,width,height);
      points.forEach((point,index) => {
        point.x += point.vx*delta; point.y += point.vy*delta; if (point.x<0||point.x>width) point.vx *= -1; if (point.y<0||point.y>height) point.vy *= -1;
        context.fillStyle='rgba(133,179,255,.62)'; context.beginPath(); context.arc(point.x,point.y,1.35,0,Math.PI*2); context.fill();
        for (let j=index+1;j<points.length;j+=1) { const other=points[j]; const dx=point.x-other.x; const dy=point.y-other.y; const dist2=dx*dx+dy*dy; if(dist2<105*105){const distance=Math.sqrt(dist2);context.strokeStyle=`rgba(98,225,210,${(1-distance/105)*.12})`;context.lineWidth=.7;context.beginPath();context.moveTo(point.x,point.y);context.lineTo(other.x,other.y);context.stroke();} }
      });
      frame=requestAnimationFrame(draw);
    };
    const start=()=>{if(running||document.hidden||!heroVisible)return;running=true;lastFrame=0;frame=requestAnimationFrame(draw);};
    const stop=()=>{running=false;cancelAnimationFrame(frame);};
    resizeCanvas(); start();
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;heroVisible?start():stop();}).observe(canvas);
    window.addEventListener('resize',resizeCanvas,{passive:true}); document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  }
})();
