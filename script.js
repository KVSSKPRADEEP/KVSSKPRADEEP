(() => {
  'use strict';

  const addStyle = (css) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
  };

  // Keep the in-page navigation available on small screens instead of hiding it.
  addStyle(`
    @media (max-width: 800px) {
      .navin { height: auto !important; min-height: 66px; flex-wrap: wrap; gap: 0 12px; }
      .navlinks { display: flex !important; order: 3; width: 100%; gap: 18px; overflow-x: auto; padding: 8px 0 12px; white-space: nowrap; scrollbar-width: none; }
      .navlinks::-webkit-scrollbar { display: none; }
      .availability { margin-left: auto; font-size: .68rem; }
    }
  `);

  const nav = document.querySelector('.navlinks');
  if (nav && !nav.querySelector('a[href="#contact"]')) {
    const contactLink = document.createElement('a');
    contactLink.href = '#contact';
    contactLink.textContent = 'Contact';
    nav.append(contactLink);
  }

  // The page's inline script may be blocked by a strict Content Security Policy.
  // Reveal content here as a safe fallback so sections never remain transparent.
  document.querySelectorAll('.reveal').forEach((section) => section.classList.add('visible'));

  const progress = document.getElementById('progress');
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  document.querySelectorAll('.counter').forEach((counter) => {
    const target = Number(counter.dataset.target);
    if (Number.isFinite(target)) counter.textContent = `${target}${counter.dataset.suffix || ''}`;
  });

  document.querySelectorAll('[data-skill-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-skill-filter]').forEach((item) => item.classList.toggle('active', item === button));
      const filter = button.dataset.skillFilter;
      document.querySelectorAll('#skillGrid .skill').forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    });
  });

  document.querySelectorAll('[data-project-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-project-filter]').forEach((item) => item.classList.toggle('active', item === button));
      const filter = button.dataset.projectFilter;
      document.querySelectorAll('#projectGrid .project').forEach((card) => {
        card.classList.toggle('hide', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  // Keep the percentage symbol aligned with its animated metric value.
  document.querySelectorAll('.stat strong').forEach((metric) => {
    [...metric.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.includes('%')) return;
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(%)/).forEach((part) => {
        if (part === '%') {
          const suffix = document.createElement('span');
          suffix.className = 'metric-suffix';
          suffix.style.fontSize = 'inherit';
          suffix.textContent = part;
          fragment.append(suffix);
        } else if (part) {
          fragment.append(document.createTextNode(part));
        }
      });
      node.replaceWith(fragment);
    });
  });
})();
