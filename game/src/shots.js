// LETTERLINK — the screenshot scenes behind ?shot=start|play|chain|end.
// Each scene plays the real rules forward from a fresh world, steered by the
// chain search in words.js, so every frame is what a real game looks like
// and the same seed always gives the same frame.
import { findChain } from './words.js';
import { reset, SCREEN_PLAY, startGame, submitGuess } from './world.js';

/** Play one link with the first word of a chain that finishes the game. */
function playLink(world, remaining) {
  const last = world.chain[world.chain.length - 1];
  const letter = last[last.length - 1];
  const chain = findChain(letter, world.used, remaining);
  if (!chain) throw new Error(`no chain from ${letter} with ${remaining} left`);
  const result = submitGuess(world, chain[0]);
  if (!result.ok) throw new Error(`scripted guess rejected: ${result.reason}`);
  world.timeLeft = 14.3;
}

function playLinks(world, count) {
  for (let i = 0; i < count; i += 1) {
    playLink(world, 10 - world.link);
  }
}

/**
 * Set `world` to the named scene (start, play, chain or end) and return the
 * screen to draw over it.
 */
export function stageShot(name, world) {
  reset(world);
  if (name !== 'play' && name !== 'chain' && name !== 'end') {
    return { screen: world.screen };
  }
  startGame(world);
  if (name === 'play') {
    playLink(world, 10);
    const last = world.chain[world.chain.length - 1];
    world.message = `Nice! “${last.toUpperCase()}” links the chain — +${world.lastGain}. Next letter: ${last[last.length - 1].toUpperCase()}.`;
    world.timeLeft = 14.3;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'chain') {
    playLinks(world, 5);
    world.timeLeft = 17.8;
    return { screen: SCREEN_PLAY };
  }
  playLinks(world, 10);
  return { screen: world.screen };
}
