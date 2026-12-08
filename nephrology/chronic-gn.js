const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-gn-motion]').forEach((figure) => {
  const button = figure.querySelector('[data-gn-toggle]');

  function setPlaying(playing) {
    figure.dataset.gnMotion = playing ? 'playing' : 'paused';
    button.textContent = playing ? 'Пауза' : 'Продолжить';
  }

  setPlaying(!motionPreference.matches);
  button.hidden = false;
  button.addEventListener('click', () => setPlaying(figure.dataset.gnMotion !== 'playing'));
  motionPreference.addEventListener('change', (event) => setPlaying(!event.matches));
});
