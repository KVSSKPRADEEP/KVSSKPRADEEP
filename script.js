(() => {
  'use strict';

  // Keep percentage symbols visually aligned with the animated metric value.
  document.querySelectorAll('.stat strong').forEach(metric => {
    [...metric.childNodes].forEach(node => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.includes('%')) return;

      const fragment = document.createDocumentFragment();
      node.textContent.split(/(%)/).forEach(part => {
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
