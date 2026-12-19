(() => {
  'use strict';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'totop';
  button.setAttribute('aria-label', 'Вернуться вверх страницы');
  button.title = 'Наверх';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  button.hidden = true;
  document.body.append(button);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const askBox = document.getElementById('ask');
  let frame = 0;

  function updateVisibility() {
    frame = 0;
    const threshold = Math.min(320, window.innerHeight * 0.5);
    const chatOpen = askBox && !askBox.hidden;
    const visible = window.scrollY > threshold && !chatOpen;
    button.hidden = !visible;
    document.documentElement.classList.toggle('has-visible-totop', visible);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateVisibility);
  }

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if (askBox) {
    new MutationObserver(scheduleUpdate).observe(askBox, {
      attributes: true,
      attributeFilter: ['hidden']
    });
  }
  scheduleUpdate();
})();
