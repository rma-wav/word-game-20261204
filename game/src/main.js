// LETTERLINK — bootstrap. Reads ?seed= and ?shot= from the URL, stages a
// screenshot scene when asked, otherwise starts the title screen and runs
// the clock. The clock is the only wall-clock reader: it calls tick(0.1)
// ten times a second, and the world stays deterministic underneath it.
import { createWorld, reset, startGame, submitGuess, tick, useHint } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot') || '';

const world = createWorld(seed);

const hooks = {
  start() {
    reset(world);
    startGame(world);
    render(world);
  },
  submit(value) {
    const result = submitGuess(world, value);
    render(world);
    return result;
  },
  hint() {
    useHint(world);
    render(world);
  },
  togglePause() {
    world.paused = !world.paused;
    world.message = world.paused ? 'Paused — press P or Resume to continue.' : world.message;
    render(world);
  },
};

bindInput(world, hooks);

if (shot) {
  // Screenshot mode: stage the scene, render once, and stop the clock so
  // the frame is exactly the staged state.
  stageShot(shot, world);
  render(world);
  document.title = `LETTERLINK — ${shot}`;
} else {
  render(world);
  // 10 ticks a second; the world only ever sees tick(0.1).
  setInterval(() => {
    tick(world, 0.1);
    render(world);
  }, 100);
}
