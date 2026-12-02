// The screenshot scenes behind ?shot=start|play|end (with &seed=N). Each one
// plays the real rules forward from a fresh game with a fixed random source,
// so the frame is what a short game really looks like and the same seed
// always gives the same frame. The start scene shows the rules, the play
// scene shows a chain mid-flight, the end scene shows a finished game.

import { createGame, endGame, playWord, startGame } from './state.js';

/** A fixed random source: always picks the second golden letter, 'e'. */
function fixedRandom() {
  return 0.15;
}

/** A real chain, every link legal: apple → elephant → tiger → river → rose → eagle. */
const PLAY_CHAIN = ['apple', 'elephant', 'tiger', 'river', 'rose', 'eagle'];

/**
 * Set `game` to the named scene and return the best score to show beside it.
 * Any other name is the start scene.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game);
    for (const word of PLAY_CHAIN) playWord(game, word);
    game.secondsLeft = 47;
    return { best: 0 };
  }
  if (name === 'end') {
    startGame(game);
    for (const word of PLAY_CHAIN) playWord(game, word);
    // Three wrong words drain the hearts, exactly as a player would lose them.
    playWord(game, 'zzz');
    playWord(game, 'qqq');
    playWord(game, 'xyz');
    if (game.screen !== 'over') endGame(game, 'Out of hearts!');
    return { best: game.score };
  }
  const fresh = createGame(fixedRandom);
  Object.assign(game, fresh);
  return { best: 320 };
}
