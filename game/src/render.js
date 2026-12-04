// LETTERLINK — the view. It only reads the world and writes the DOM; every
// rule lives in world.js. The chain is the star: the start word, then every
// linked word with its linking letter highlighted, so the wordplay is visible
// in a single screenshot.
import { ROUNDS_TO_WIN, SECONDS_PER_LINK } from './config.js';
import { requiredLetter } from './world.js';

function el(id) {
  return document.getElementById(id);
}

function chainHtml(world) {
  return world.chain
    .map((word, i) => {
      if (i === 0) return `<span class="word start">${word.toUpperCase()}</span>`;
      const linkLetter = word[0].toUpperCase();
      const rest = word.slice(1).toUpperCase();
      return (
        `<span class="arrow">→</span>` +
        `<span class="word"><b>${linkLetter}</b>${rest}</span>`
      );
    })
    .join('');
}

function barWidth(world) {
  return Math.max(0, Math.min(100, (world.timeLeft / SECONDS_PER_LINK) * 100));
}

export function render(world) {
  const screen = world.screen;
  el('screen-title').hidden = screen !== 'title';
  el('screen-play').hidden = screen !== 'play';
  el('screen-end').hidden = screen !== 'win' && screen !== 'over';

  if (screen === 'play') {
    el('hud-score').textContent = String(world.score);
    el('hud-link').textContent = `${world.link} / ${ROUNDS_TO_WIN}`;
    el('hud-lives').textContent = '♥'.repeat(world.lives) + '♡'.repeat(3 - world.lives);
    el('hud-streak').textContent = world.streak > 1 ? `🔥 x${world.streak}` : '';
    el('chain').innerHTML = chainHtml(world);
    const letter = requiredLetter(world);
    el('need-letter').textContent = world.freeLetter ? '?' : letter.toUpperCase();
    el('need-letter').classList.toggle('free', world.freeLetter);
    el('need-text').textContent = world.freeLetter
      ? 'FREE LETTER — any word in the list!'
      : `Your word must start with`;
    el('timer-fill').style.width = `${barWidth(world)}%`;
    el('timer-fill').classList.toggle('low', world.timeLeft <= 5);
    el('timer-text').textContent = `${Math.ceil(Math.max(0, world.timeLeft))}s`;
    const msg = el('message');
    msg.textContent = world.message;
    msg.className = `message ${world.messageKind}`;
    el('hint-text').textContent = world.hint ? `Hint: ${world.hint.toUpperCase()}` : '';
    el('hint-btn').disabled = Boolean(world.hint) || world.paused;
    el('pause-btn').textContent = world.paused ? 'Resume' : 'Pause';
    el('play-overlay').hidden = !world.paused;
  }

  if (screen === 'win' || screen === 'over') {
    el('end-title').textContent = screen === 'win' ? 'CHAIN COMPLETE!' : 'GAME OVER';
    el('end-title').className = screen === 'win' ? 'end-title win' : 'end-title over';
    el('end-score').textContent = String(world.score);
    el('end-links').textContent = `${world.chain.length - 1} links played`;
    el('end-streak').textContent = `Best streak ${world.bestStreak} · ${world.missed} missed`;
    el('end-chain').innerHTML = chainHtml(world);
    el('end-message').textContent = world.message;
  }
}
