[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ical-iann/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ical-iann/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Golden Letter — a word-chain game

Golden Letter is a fast word-chain game: every word must start with the last letter of the previous word, and words holding the round's golden letter earn bonus points — entered in the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on make.fun.

## How to play

- Type a real English word (3+ letters) and press Enter. The first word can be anything.
- Each next word must start with the last letter of the previous word: apple → elephant → tiger.
- Words holding the golden letter earn +25 bonus points; the golden letter changes every level.
- Every 5 words you level up: +10 seconds and a new golden letter. A wrong word costs a heart — lose all 3 and the game ends.
- Stuck? Hint (−15 pts) reveals a word that fits. A longer streak pays +5 per word.
- 60 seconds on the clock. How long can your chain run?

## Run it

Serve `game/` with any static server (for example `node serve.ts`, then open http://localhost:8080) — no install, no network.
