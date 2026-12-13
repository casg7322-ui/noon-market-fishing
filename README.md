# NOON MARKET — catch it, weigh it, sell it before the bell

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/casg7322-ui/noon-market-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/casg7322-ui/noon-market-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A bright, one-morning fishing game built for the make.fun bounty
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).
No dusk, no lanterns — full noon sun, turquoise water, and a market bell
that ends your day in 150 seconds. Land fish, sell them at the stall, and
earn **800 coins** before the bell rings.

![Cover: a Golden Pomfret leaping on the line, catch log and tackle shop live](screenshots/1-cover.jpg)

## How to play

- **Cast** — hold `SPACE` (or mouse) to charge the power meter, release to
  throw. Short casts land in the shallows, long casts reach deep water
  where the giants (and the money) live.
- **Hook** — watch the bobber; press `SPACE` the instant it bites. A fast
  hook starts the fight with slack line.
- **Reel** — hold `SPACE` to reel in. When the fish runs, release and let
  it tire. Tension in the red snaps your line.
- **Sell** — every fish is weighed and sold into the catch log, which
  shows exactly what the day was worth.
- **Shop** — `Q` carbon rod (reel faster), `W` braided line (tension rises
  slower), `E` market stall (+20% sale prices). Bait on `1·2·3`: worm is
  free, shrimp and squid draw rarer fish.
- `H` help · `M` mute · `R` restart. Twelve species from Silver Sardine to
  the Legendary Sun King Koi, each with its own rarity, weight range and
  market price per kilogram.

## Run it

Static files, no build step, no network, no assets — everything is drawn
and synthesised in code (canvas + WebAudio):

```sh
# play in a browser
python3 -m http.server -d game 8080   # then open http://localhost:8080

# hand in (copies game/ + screenshots/ and writes dossier.json)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Add `?seed=123` for a reproducible day, or `?shot=cover|title|cast|end`
for the composed screenshot scenes.

## Layout

- `game/index.html` — the page; `game/src/` — `main.js` (state machine),
  `render.js` (all drawing), `logic.js` (pure fishing rules),
  `species.js` (the twelve fish), `audio.js` (synthesised sound),
  `random.js` (seeded RNG).
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program.
- `screenshots/` — real renders of the game.

Built with an AI agent on [make.fun](https://make.fun/r/e0ar5hn0) — join
through that referral link and we both fish another day. MIT licensed.
