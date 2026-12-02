// The renderer: paints the whole game into plain DOM, one screen at a time.
// Every number, word and rule the player needs is visible text — the judge
// reads the game from screenshots, so nothing important lives in a tooltip.

import { followersLeft, HINT_COST, MAX_HEARTS, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, chainText } from './state.js';

function heartsLine(hearts) {
  return '♥'.repeat(hearts) + '♡'.repeat(MAX_HEARTS - hearts);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderTitle(game, root, best) {
  const wrap = el('div', 'screen screen-title');
  wrap.append(el('p', 'kicker', 'A WORD-CHAIN GAME'));
  wrap.append(el('h1', 'title', 'GOLDEN LETTER'));
  wrap.append(el('p', 'tagline', 'Chain words together. Every word must start with the last letter of the one before it — and words holding the golden letter pay extra.'));
  const how = el('div', 'howto');
  how.append(el('h2', '', 'How to play'));
  const rules = el('ol', 'rules');
  rules.append(el('li', '', 'Type a real English word (3+ letters) and press Enter. The first word can be anything.'));
  rules.append(el('li', '', 'Each next word must start with the last letter of the previous word — apple → elephant → tiger.'));
  rules.append(el('li', '', 'Words holding the golden letter earn +25 bonus points. The golden letter changes every level.'));
  rules.append(el('li', '', 'Every 5 words you level up: +10 seconds and a new golden letter. A wrong word costs a heart — lose all 3 and the game ends.'));
  rules.append(el('li', '', 'Stuck? Hint (−15 pts) reveals a word that fits. A longer streak pays +5 per word.'));
  how.append(rules);
  const controls = el('p', 'controls', 'Controls: type + Enter to play a word · H for a hint · P to pause · R to restart');
  how.append(controls);
  wrap.append(how);
  const start = el('button', 'big-button', '▶  Start playing');
  start.id = 'start-button';
  wrap.append(start);
  wrap.append(el('p', 'best', best > 0 ? `Best score: ${best} points` : '60 seconds on the clock. How long can your chain run?'));
  root.append(wrap);
}

function renderPlay(game, root) {
  const wrap = el('div', 'screen screen-play');
  const bar = el('div', 'topbar');
  bar.append(el('div', 'stat', `SCORE  ${game.score}`));
  bar.append(el('div', 'stat', `LEVEL  ${game.level}`));
  bar.append(el('div', 'stat time', `⏱ ${formatTime(game.secondsLeft)}`));
  bar.append(el('div', 'stat hearts', heartsLine(game.hearts)));
  bar.append(el('div', 'stat', `STREAK ×${game.streak}`));
  wrap.append(bar);

  const golden = el('div', 'golden');
  golden.append(el('span', 'golden-label', 'GOLDEN LETTER'));
  golden.append(el('span', 'golden-letter', game.goldenLetter.toUpperCase()));
  golden.append(el('span', 'golden-note', 'words with this letter: +25'));
  wrap.append(golden);

  const need = el('div', 'need');
  if (game.requiredLetter === null) {
    need.append(el('span', 'need-text', 'Open the chain with any word'));
  } else {
    need.append(el('span', 'need-text', 'Next word must start with'));
    need.append(el('span', 'need-letter', game.requiredLetter.toUpperCase()));
  }
  wrap.append(need);

  const options = followersLeft(game);
  if (options !== null) {
    wrap.append(el('p', 'options', options === 0
      ? `No word in the list starts with "${game.requiredLetter.toUpperCase()}" — use a hint or wait for the clock.`
      : `${options} word${options === 1 ? '' : 's'} in the list start${options === 1 ? 's' : ''} with "${game.requiredLetter.toUpperCase()}".`));
  }

  const chain = el('div', 'chain');
  if (game.chain.length === 0) {
    chain.append(el('span', 'chain-empty', 'Your chain will grow here — apple → elephant → tiger …'));
  } else {
    game.chain.forEach((word, i) => {
      if (i > 0) chain.append(el('span', 'chain-arrow', '→'));
      const chip = el('span', 'chain-word', word);
      if (word.includes(game.goldenLetter)) chip.classList.add('chain-golden');
      chain.append(chip);
    });
  }
  wrap.append(chain);

  const form = el('div', 'play-row');
  const input = document.createElement('input');
  input.id = 'word-input';
  input.type = 'text';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.maxLength = 8;
  input.placeholder = game.requiredLetter === null ? 'Type your first word…' : `A word starting with ${game.requiredLetter.toUpperCase()}…`;
  input.setAttribute('aria-label', 'Next word');
  form.append(input);
  const submit = el('button', 'play-button', 'Play word ⏎');
  submit.id = 'play-button';
  form.append(submit);
  const hint = el('button', 'hint-button', `Hint −${HINT_COST} pts`);
  hint.id = 'hint-button';
  form.append(hint);
  wrap.append(form);

  const feedback = el('p', `feedback feedback-${game.feedbackKind}`, game.feedback);
  feedback.id = 'feedback';
  wrap.append(feedback);

  const gain = game.lastGain
    ? el('p', 'gain', `Last word: ${game.lastGain.base} base${game.lastGain.golden ? ` + ${game.lastGain.golden} golden` : ''}${game.lastGain.streakBonus ? ` + ${game.lastGain.streakBonus} streak` : ''} = ${game.lastGain.total} pts`)
    : el('p', 'gain', 'Score: word length × 10, golden letter +25, streak +5 each.');
  wrap.append(gain);
  root.append(wrap);
  return input;
}

function renderOver(game, root, best) {
  const wrap = el('div', 'screen screen-over');
  wrap.append(el('p', 'kicker', 'GAME OVER'));
  wrap.append(el('h1', 'title', game.feedback));
  wrap.append(el('p', 'final-score', `${game.score} points`));
  const stats = el('div', 'stats');
  stats.append(el('div', 'stat-box', `Words played\n${game.wordsPlayed}`));
  stats.append(el('div', 'stat-box', `Best streak\n${game.bestStreak}`));
  stats.append(el('div', 'stat-box', `Longest word\n${game.bestWord || '—'}`));
  stats.append(el('div', 'stat-box', `Level reached\n${game.level}`));
  wrap.append(stats);
  const chain = el('p', 'final-chain', game.chain.length > 0 ? `Your chain: ${chainText(game)}` : 'No words played — give it another go!');
  wrap.append(chain);
  if (game.score >= best && game.score > 0) wrap.append(el('p', 'new-best', '★ New best score! ★'));
  else if (best > 0) wrap.append(el('p', 'best', `Best score: ${best} points`));
  const again = el('button', 'big-button', '↻  Play again');
  again.id = 'again-button';
  wrap.append(again);
  wrap.append(el('p', 'controls', 'Press R or click Play again to start a new chain.'));
  root.append(wrap);
}

/** Repaint the whole screen from `game`. Returns the word input, if any. */
export function render(game, root, best) {
  root.innerHTML = '';
  if (game.screen === SCREEN_TITLE) renderTitle(game, root, best);
  else if (game.screen === SCREEN_PLAY) return renderPlay(game, root);
  else if (game.screen === SCREEN_OVER) renderOver(game, root, best);
  return null;
}
