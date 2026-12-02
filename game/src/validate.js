// The rules of Golden Letter, in one place: what makes a played word legal,
// and why an illegal one is refused (the reason is shown to the player).

import { isRealWord } from './words.js';

export const MIN_WORD_LENGTH = 3;

/**
 * Check `raw` against the current chain. Returns { ok: true } or
 * { ok: false, reason } where reason is a short human sentence for the
 * feedback line. `requiredLetter` is null before the first word.
 */
export function validateWord(raw, requiredLetter, used) {
  const word = raw.trim().toLowerCase();
  if (word.length === 0) return { ok: false, reason: 'Type a word first.' };
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: `"${word}" is too short — words need at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (!/^[a-z]+$/.test(word)) {
    return { ok: false, reason: 'Letters only — no numbers or punctuation.' };
  }
  if (requiredLetter !== null && word[0] !== requiredLetter) {
    return { ok: false, reason: `"${word}" must start with "${requiredLetter.toUpperCase()}" — the last letter of the previous word.` };
  }
  if (used.has(word)) {
    return { ok: false, reason: `"${word}" was already played in this chain.` };
  }
  if (!isRealWord(word)) {
    return { ok: false, reason: `"${word}" is not in the word list — try a common English word.` };
  }
  return { ok: true, word };
}

/** Points for an accepted word: length pays, the golden letter pays extra. */
export function scoreWord(word, goldenLetter, streak) {
  const base = word.length * 10;
  const golden = word.includes(goldenLetter) ? 25 : 0;
  const streakBonus = streak > 1 ? (streak - 1) * 5 : 0;
  return { base, golden, streakBonus, total: base + golden + streakBonus };
}
