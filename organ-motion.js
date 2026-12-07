const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-organ-motion]').forEach((panel) => {
  const button = panel.querySelector('[data-organ-control]');
  const label = button.querySelector('span');
  const status = panel.querySelector('[data-organ-state]');

  function updatePlayback(playing) {
    panel.dataset.organMotion = playing ? 'playing' : 'paused';
    label.textContent = playing ? button.dataset.pause : button.dataset.play;
    status.textContent = playing ? status.dataset.playing : 'На паузе';
  }

  updatePlayback(!motionPreference.matches);
  button.addEventListener('click', () => updatePlayback(panel.dataset.organMotion !== 'playing'));
  motionPreference.addEventListener('change', (event) => updatePlayback(!event.matches));
});
