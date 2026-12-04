// LETTERLINK — input as named actions, not raw keys. The game reads Enter
// (submit), H (hint), P or Escape (pause), R (restart on an end screen), and
// the on-screen buttons; letters go to the text field the browser owns.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_WIN } from './config.js';

export function bindInput(world, hooks) {
  const input = document.getElementById('guess');
  const form = document.getElementById('guess-form');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (world.screen !== SCREEN_PLAY || world.paused) return;
    const result = hooks.submit(input.value);
    input.value = '';
    if (!result.ok) {
      input.classList.remove('shake');
      void input.offsetWidth; // restart the shake animation
      input.classList.add('shake');
    }
    input.focus();
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    hooks.hint();
    input.focus();
  });

  document.getElementById('pause-btn').addEventListener('click', () => {
    hooks.togglePause();
    input.focus();
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    hooks.start();
    input.focus();
  });

  document.getElementById('again-btn').addEventListener('click', () => {
    hooks.start();
    input.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'h' || event.key === 'H') {
      if (world.screen === SCREEN_PLAY && !world.paused) hooks.hint();
    } else if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      if (world.screen === SCREEN_PLAY) hooks.togglePause();
    } else if (event.key === 'r' || event.key === 'R') {
      if (world.screen === SCREEN_WIN || world.screen === SCREEN_OVER) hooks.start();
    } else if (event.key === 'Enter' && world.screen !== SCREEN_PLAY) {
      if (document.activeElement !== input) hooks.start();
    }
  });

  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^a-zA-Z]/g, '').toLowerCase();
  });
}
