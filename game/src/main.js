// Boot and the one loop: the clock ticks once a second while playing, and
// every action repaints the screen from the state. Leaving the tab pauses
// the clock rather than letting seconds run unseen.
//
// ?seed=N fixes the golden letter. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the game, paints it twice and sets
// window.__shotReady for a screenshot.

import { createGame, endGame, playWord, startGame, tick, useHint } from './state.js';
import { render } from './render.js';
import { createKeyHandler, wireButtons } from './input.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'golden-letter-best';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

const app = document.getElementById('app');
const status = document.getElementById('status');

/** A small seeded random source, so ?seed=N replays the same golden letter. */
function seededRandom(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const random = Number.isInteger(seedParam) ? seededRandom(seedParam) : Math.random;
const game = createGame(random);
let best = readBest();
let paused = false;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

function repaint() {
  const input = render(game, app, best);
  wireButtons(game, hooks);
  if (input && game.screen === 'play' && !shot) input.focus();
  if (paused && game.screen === 'play') {
    const banner = document.createElement('p');
    banner.className = 'paused-banner';
    banner.textContent = '⏸ Paused — press P or click Resume to continue.';
    banner.id = 'resume-banner';
    banner.addEventListener('click', () => { paused = false; repaint(); });
    app.append(banner);
  }
}

const hooks = {
  onStart() {
    paused = false;
    startGame(game);
    announce(`Playing. ${game.secondsLeft} seconds. Golden letter ${game.goldenLetter.toUpperCase()}.`);
    repaint();
  },
  onPlay() {
    const input = document.getElementById('word-input');
    const value = input ? input.value : '';
    const accepted = playWord(game, value);
    if (game.screen === 'over') {
      if (game.score > best) {
        best = game.score;
        saveBest(best);
      }
      announce(`Game over. Score ${game.score}. Best ${best}.`);
    } else if (accepted) {
      announce(game.feedback);
    } else {
      announce(game.feedback);
    }
    repaint();
  },
  onHint() {
    const hint = useHint(game);
    if (hint) {
      const input = document.getElementById('word-input');
      if (input) input.value = hint;
    }
    repaint();
  },
  onPause() {
    if (game.screen !== 'play') return;
    paused = !paused;
    announce(paused ? 'Paused.' : 'Playing.');
    repaint();
  },
};

document.addEventListener('keydown', createKeyHandler(game, hooks));

function runShot(name) {
  const scene = stageShot(name, game);
  best = scene.best;
  let painted = 0;
  function paint() {
    repaint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  setInterval(() => {
    if (paused || game.screen !== 'play') return;
    if (tick(game)) {
      if (game.score > best) {
        best = game.score;
        saveBest(best);
      }
      announce(`Game over. Score ${game.score}. Best ${best}.`);
    }
    repaint();
  }, 1000);
  announce('Golden Letter. Press Space or click Start to play.');
  repaint();
}

if (shot) runShot(shot);
else runGame();
