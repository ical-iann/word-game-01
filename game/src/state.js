// The game state: one chain of words against the clock. Screens are
// 'title', 'play' and 'over'. Everything the renderer shows comes from here,
// and every change goes through the small functions below so the screenshot
// scenes in shots.js can drive a real game forward step by step.

import { GOLDEN_LETTERS, legalFollowers } from './words.js';
import { scoreWord, validateWord } from './validate.js';

export const START_SECONDS = 60;
export const LEVEL_UP_EVERY = 5;
export const LEVEL_BONUS_SECONDS = 10;
export const MAX_HEARTS = 3;
export const HINT_COST = 15;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function pickGoldenLetter(random) {
  return GOLDEN_LETTERS[Math.floor(random() * GOLDEN_LETTERS.length)];
}

/** A fresh game. `random` is Math.random in play, a seeded function in shots. */
export function createGame(random = Math.random) {
  return {
    screen: SCREEN_TITLE,
    score: 0,
    level: 1,
    hearts: MAX_HEARTS,
    secondsLeft: START_SECONDS,
    chain: [],
    used: new Set(),
    streak: 0,
    bestStreak: 0,
    goldenLetter: pickGoldenLetter(random),
    requiredLetter: null,
    feedback: 'Type any word to open the chain.',
    feedbackKind: 'info',
    lastGain: null,
    bestWord: '',
    hintsUsed: 0,
    wordsPlayed: 0,
    random,
  };
}

export function startGame(game) {
  const fresh = createGame(game.random);
  Object.assign(game, fresh, { screen: SCREEN_PLAY });
}

function levelUp(game) {
  game.level += 1;
  game.secondsLeft += LEVEL_BONUS_SECONDS;
  // Pick from the letters other than the current one, so the new golden
  // letter always differs — even when the random source is fixed (shots).
  const pool = GOLDEN_LETTERS.filter((letter) => letter !== game.goldenLetter);
  game.goldenLetter = pool[Math.floor(game.random() * pool.length)];
}

/** Play `raw` as the next word. Returns true when it was accepted. */
export function playWord(game, raw) {
  if (game.screen !== SCREEN_PLAY) return false;
  const check = validateWord(raw, game.requiredLetter, game.used);
  if (!check.ok) {
    game.hearts -= 1;
    game.streak = 0;
    game.feedback = check.reason;
    game.feedbackKind = 'bad';
    game.lastGain = null;
    if (game.hearts <= 0) endGame(game, 'Out of hearts!');
    return false;
  }
  const word = check.word;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const gain = scoreWord(word, game.goldenLetter, game.streak);
  game.score += gain.total;
  game.chain.push(word);
  game.used.add(word);
  game.wordsPlayed += 1;
  if (word.length > game.bestWord.length) game.bestWord = word;
  game.requiredLetter = word[word.length - 1];
  game.lastGain = gain;
  const bits = [`+${gain.total} points`];
  if (gain.golden > 0) bits.push(`golden letter +${gain.golden}`);
  if (gain.streakBonus > 0) bits.push(`streak +${gain.streakBonus}`);
  game.feedback = `"${word}" — ${bits.join(', ')}. Next word starts with "${game.requiredLetter.toUpperCase()}".`;
  game.feedbackKind = 'good';
  if (game.wordsPlayed % LEVEL_UP_EVERY === 0) {
    levelUp(game);
    game.feedback += ` Level ${game.level}! +${LEVEL_BONUS_SECONDS}s, new golden letter "${game.goldenLetter.toUpperCase()}".`;
  }
  return true;
}

/** Spend points to reveal one legal next word. Returns it, or null. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY) return null;
  if (game.score < HINT_COST) {
    game.feedback = `A hint costs ${HINT_COST} points — you have ${game.score}.`;
    game.feedbackKind = 'bad';
    return null;
  }
  const candidates = game.requiredLetter === null
    ? []
    : legalFollowers(game.requiredLetter, game.used);
  if (game.requiredLetter === null) {
    game.feedback = 'No hint needed yet — open the chain with any word.';
    game.feedbackKind = 'info';
    return null;
  }
  if (candidates.length === 0) {
    game.feedback = `No word in the list follows "${game.requiredLetter.toUpperCase()}" — the chain is stuck.`;
    game.feedbackKind = 'bad';
    return null;
  }
  const hint = candidates[Math.floor(game.random() * candidates.length)];
  game.score -= HINT_COST;
  game.hintsUsed += 1;
  game.feedback = `Hint (−${HINT_COST} pts): try "${hint}".`;
  game.feedbackKind = 'info';
  return hint;
}

/** One second of clock. Returns true when time just ran out. */
export function tick(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    endGame(game, "Time's up!");
    return true;
  }
  return false;
}

export function endGame(game, why) {
  game.screen = SCREEN_OVER;
  game.feedback = why;
  game.feedbackKind = 'info';
}

/** How many dictionary words could legally follow right now (0 = chain stuck). */
export function followersLeft(game) {
  if (game.requiredLetter === null) return null;
  return legalFollowers(game.requiredLetter, game.used).length;
}

export function chainText(game) {
  return game.chain.join(' → ');
}
