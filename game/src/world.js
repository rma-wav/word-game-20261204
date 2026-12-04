// LETTERLINK — the game as pure data. The world holds no DOM and no clock:
// time moves only when tick(seconds) is called, guesses arrive as plain
// strings, and every rule lives here so a script can play a whole game
// headless and a browser just renders this state.
import {
  FREE_LETTER_BONUS,
  HINT_COST,
  LIVES,
  MAX_WORD_LEN,
  MIN_WORD_LEN,
  POINTS_PER_LETTER,
  ROUNDS_TO_WIN,
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  SECONDS_PER_LINK,
  STREAK_STEP,
  TIME_BONUS_PER_SECOND,
} from './config.js';
import { candidatesFor, findChain, isKnownWord, STARTERS } from './words.js';
import { makeRng } from './random.js';

export { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN };

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    screen: SCREEN_TITLE,
    paused: false,
    startWord: '',
    chain: [], // played words, in order (start word first)
    used: new Set(),
    link: 0, // links played so far (0..ROUNDS_TO_WIN)
    lives: LIVES,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: SECONDS_PER_LINK,
    freeLetter: false,
    hint: '',
    hintUsed: 0,
    message: '',
    messageKind: '',
    lastGain: 0,
    missed: 0,
  };
}

export function requiredLetter(world) {
  const last = world.chain[world.chain.length - 1];
  return last[last.length - 1];
}

/** Recompute whether this link is a free-letter link (no unused word fits). */
function refreshFreeLetter(world) {
  world.freeLetter =
    world.screen === SCREEN_PLAY &&
    candidatesFor(requiredLetter(world), world.used).length === 0;
}

export function startGame(world) {
  world.startWord = world.rng.pick(STARTERS);
  world.chain = [world.startWord];
  world.used = new Set([world.startWord]);
  world.link = 0;
  world.lives = LIVES;
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.timeLeft = SECONDS_PER_LINK;
  world.hint = '';
  world.hintUsed = 0;
  world.message = `Link 1: a word starting with “${requiredLetter(world).toUpperCase()}”`;
  world.messageKind = 'info';
  world.lastGain = 0;
  world.missed = 0;
  world.screen = SCREEN_PLAY;
  world.paused = false;
  refreshFreeLetter(world);
}

export function reset(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  world.rng = makeRng(world.seed);
}

function scoreFor(world, word) {
  const base = word.length * POINTS_PER_LETTER;
  const mult = 1 + STREAK_STEP * world.streak;
  const timeBonus = Math.ceil(world.timeLeft) * TIME_BONUS_PER_SECOND;
  const free = world.freeLetter ? FREE_LETTER_BONUS : 0;
  return Math.round(base * mult) + timeBonus + free;
}

function advanceLink(world) {
  world.link += 1;
  world.hint = '';
  if (world.link >= ROUNDS_TO_WIN) {
    world.screen = world.lives > 0 ? SCREEN_WIN : SCREEN_OVER;
    world.message =
      world.screen === SCREEN_WIN
        ? `Chain complete — ${world.chain.length - 1} links, best streak ${world.bestStreak}!`
        : 'Out of lives.';
    world.messageKind = world.screen === SCREEN_WIN ? 'good' : 'bad';
    return;
  }
  world.timeLeft = SECONDS_PER_LINK;
  refreshFreeLetter(world);
  world.message = world.freeLetter
    ? `No word starts with “${requiredLetter(world).toUpperCase()}” — FREE LETTER! Any word, +${FREE_LETTER_BONUS} bonus.`
    : `Link ${world.link + 1}: a word starting with “${requiredLetter(world).toUpperCase()}”`;
  world.messageKind = world.freeLetter ? 'good' : 'info';
}

/**
 * Play `raw` as the next link. Returns { ok, reason } — a rejected guess
 * costs no life, it just tells the player why, so they can try again while
 * the clock runs. An accepted guess scores, extends the chain, and advances.
 */
export function submitGuess(world, raw) {
  if (world.screen !== SCREEN_PLAY || world.paused) {
    return { ok: false, reason: 'not-playing' };
  }
  const word = String(raw || '').trim().toLowerCase();
  if (word.length < MIN_WORD_LEN) {
    world.message = `Too short — words need at least ${MIN_WORD_LEN} letters.`;
    world.messageKind = 'bad';
    return { ok: false, reason: 'too-short' };
  }
  if (word.length > MAX_WORD_LEN) {
    world.message = `Too long — at most ${MAX_WORD_LEN} letters.`;
    world.messageKind = 'bad';
    return { ok: false, reason: 'too-long' };
  }
  if (!/^[a-z]+$/.test(word)) {
    world.message = 'Letters a–z only.';
    world.messageKind = 'bad';
    return { ok: false, reason: 'not-letters' };
  }
  if (!isKnownWord(word)) {
    world.message = `“${word.toUpperCase()}” is not in the word list — try another.`;
    world.messageKind = 'bad';
    return { ok: false, reason: 'unknown-word' };
  }
  if (world.used.has(word)) {
    world.message = `“${word.toUpperCase()}” is already in the chain.`;
    world.messageKind = 'bad';
    return { ok: false, reason: 'already-used' };
  }
  if (!world.freeLetter && word[0] !== requiredLetter(world)) {
    world.message = `Must start with “${requiredLetter(world).toUpperCase()}”.`;
    world.messageKind = 'bad';
    return { ok: false, reason: 'wrong-letter' };
  }
  const gain = scoreFor(world, word);
  world.score += gain;
  world.lastGain = gain;
  world.streak += 1;
  world.bestStreak = Math.max(world.bestStreak, world.streak);
  world.chain.push(word);
  world.used.add(word);
  world.message = `+${gain} — “${word.toUpperCase()}” links the chain!`;
  world.messageKind = 'good';
  advanceLink(world);
  return { ok: true, reason: 'accepted', gain };
}

/** Reveal one word that keeps the chain alive. Costs HINT_COST points. */
export function useHint(world) {
  if (world.screen !== SCREEN_PLAY || world.paused) return null;
  if (world.hint) return world.hint;
  const remaining = ROUNDS_TO_WIN - world.link;
  const chain = findChain(requiredLetter(world), world.used, remaining);
  const pick = chain ? chain[0] : world.rng.pick(candidatesFor(requiredLetter(world), world.used));
  if (!pick) return null;
  world.hint = pick;
  world.hintUsed += 1;
  world.score = Math.max(0, world.score - HINT_COST);
  world.message = `Hint (−${HINT_COST}): try “${pick.toUpperCase()}”.`;
  world.messageKind = 'info';
  return pick;
}

/** Move the clock. A timeout costs one life and the link is missed. */
export function tick(world, seconds) {
  if (world.screen !== SCREEN_PLAY || world.paused) return;
  world.timeLeft -= seconds;
  if (world.timeLeft > 0) return;
  world.lives -= 1;
  world.streak = 0;
  world.missed += 1;
  if (world.lives <= 0) {
    world.screen = SCREEN_OVER;
    world.message = 'Out of lives — the clock beat the chain.';
    world.messageKind = 'bad';
    return;
  }
  world.message = `Time! −1 life. The link stays open — same letter, fresh clock.`;
  world.messageKind = 'bad';
  world.timeLeft = SECONDS_PER_LINK;
}

/** One-line snapshot for tests: deterministic, no functions, no RNG state. */
export function snapshot(world) {
  return JSON.stringify({
    screen: world.screen,
    chain: world.chain,
    link: world.link,
    lives: world.lives,
    score: world.score,
    streak: world.streak,
    missed: world.missed,
  });
}
