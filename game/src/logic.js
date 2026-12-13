// Pure fishing rules, shared by the browser game and the balance autopilot.
import { SPECIES, BAITS } from "./species.js";
import { range, pickWeighted } from "./random.js";

export const DAY_SECONDS = 150;
export const GOAL_COINS = 800;
export const START_COINS = 20;

const RARITY_WEIGHT = { Common: 34, Uncommon: 20, Rare: 9, Epic: 3.2, Legendary: 0.8 };

export function zoneForPower(power) {
  if (power < 42) return 0;
  if (power < 74) return 1;
  return 2;
}

// Roll the fish that takes the bait in a zone, with a bait-tier rare boost.
export function rollFish(rng, zone, baitTier) {
  const boost = BAITS[baitTier].rareBoost;
  const pool = SPECIES.filter((s) => Math.abs(s.zone - zone) <= 1);
  const species = pickWeighted(rng, pool, (s) => {
    let w = RARITY_WEIGHT[s.rarity];
    if (s.zone === zone) w *= 2.4;
    if (s.rarity !== "Common") w *= boost;
    return w;
  });
  const kg = Math.round(range(rng, species.kg[0], species.kg[1]) * 10) / 10;
  return { species, kg };
}

export function salePrice(fish, stallLevel) {
  return Math.max(1, Math.round(fish.kg * fish.species.priceKg * (1 + 0.2 * stallLevel)));
}

// One reel tick. holding = player reels; surging = fish runs (reeling then
// spikes tension). Returns the mutated fight {progress, tension, outcome}.
export function reelStep(fight, holding, surging, dt, rodLevel, lineLevel) {
  const s = fight.strength;
  if (holding) {
    fight.progress += dt * (13 + 4.5 * rodLevel) * (surging ? 0.35 : 1);
    fight.tension += dt * (surging ? 46 : 17) * (0.55 + s) / (1 + 0.35 * lineLevel);
  } else {
    fight.tension -= dt * 34;
    fight.progress -= dt * (surging ? 5.5 : 1.6) * s;
  }
  fight.progress = Math.max(0, Math.min(100, fight.progress));
  fight.tension = Math.max(0, Math.min(100, fight.tension));
  if (fight.tension >= 100) fight.outcome = "snapped";
  else if (fight.progress >= 100) fight.outcome = "caught";
  return fight;
}

export function upgradeCost(index, level) {
  return [60, 50, 80][index] + level * 45;
}
