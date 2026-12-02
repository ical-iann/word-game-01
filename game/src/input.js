// Keyboard and mouse input: Enter plays the word, H asks for a hint,
// P pauses, R restarts, Space/click starts. Buttons are wired by id after
// each render, since the renderer rebuilds the DOM every frame of change.

export function wireButtons(game, hooks) {
  const start = document.getElementById('start-button');
  if (start) start.addEventListener('click', hooks.onStart);
  const again = document.getElementById('again-button');
  if (again) again.addEventListener('click', hooks.onStart);
  const play = document.getElementById('play-button');
  if (play) play.addEventListener('click', hooks.onPlay);
  const hint = document.getElementById('hint-button');
  if (hint) hint.addEventListener('click', hooks.onHint);
}

/**
 * One global key handler. `readInput` returns the word input's current
 * value; `hooks` are the same actions the buttons call.
 */
export function createKeyHandler(game, hooks, readInput) {
  return function onKey(event) {
    if (event.key === 'Enter') {
      if (game.screen === 'title' || game.screen === 'over') hooks.onStart();
      else if (game.screen === 'play') hooks.onPlay();
      return;
    }
    if (event.key === ' ' && (game.screen === 'title' || game.screen === 'over')) {
      event.preventDefault();
      hooks.onStart();
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'h' && game.screen === 'play' && document.activeElement?.tagName !== 'INPUT') hooks.onHint();
    if (key === 'p' && game.screen === 'play') hooks.onPause();
    if (key === 'r' && (game.screen === 'over' || game.screen === 'play')) hooks.onStart();
    if (key === 'escape' && game.screen === 'play') hooks.onPause();
  };
}
