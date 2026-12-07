(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typewriter = document.getElementById('typewriter');

  if (typewriter && !reduceMotion) {
    const message = typewriter.textContent.trim();
    typewriter.textContent = '';
    typewriter.setAttribute('aria-label', message);
    typewriter.classList.add('typing');
    let position = 0;
    const typeNext = () => {
      position += 1;
      typewriter.textContent = message.slice(0, position);
      if (position < message.length) {
        window.setTimeout(typeNext, message[position - 1] === ' ' ? 24 : 34);
      } else {
        typewriter.classList.remove('typing');
        typewriter.classList.add('typed');
      }
    };
    window.setTimeout(typeNext, 350);
  }

  const metrics = [...document.querySelectorAll('.metric strong')];
  const animateMetric = (element) => {
    if (element.dataset.animated) return;
    element.dataset.animated = 'true';
    const finalText = element.textContent.trim();
    const match = finalText.match(/^(\d+)(.*)$/);
    if (!match) return;
    const target = Number(match[1]);
    const suffix = match[2];
    if (reduceMotion) return;

    const start = performance.now();
    const duration = 950;
    const update = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(update);
      else element.textContent = finalText;
    };
    requestAnimationFrame(update);
  };

  if (reduceMotion || !('IntersectionObserver' in window)) {
    metrics.forEach(animateMetric);
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        animateMetric(entry.target.querySelector('strong'));
        instance.unobserve(entry.target);
      });
    }, { threshold:0.35 });
    document.querySelectorAll('.metric').forEach((metric) => observer.observe(metric));
  }
})();
