// NOON MARKET — one bright morning of fishing against the market bell.
// States: title → ready → power → cast → wait → bite → reel → caught → ready,
// with the day timer running throughout and a win/lose bell at the end.
import { makeRng, range } from "./random.js";
import { BAITS, SPECIES } from "./species.js";
import { DAY_SECONDS, GOAL_COINS, START_COINS, reelStep, rollFish, salePrice, upgradeCost, zoneForPower } from "./logic.js";
import { render, ROD_TIP, WATER_Y } from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") ?? 20261213) || 20261213;

let rng = makeRng(seed);

const state = {
  mode: "title",
  t: 0,
  timeLeft: DAY_SECONDS,
  coins: START_COINS,
  earned: 0,
  caughtCount: 0,
  snapped: 0,
  log: [],
  bait: 0,
  upgrades: [0, 0, 0],
  power: 0,
  powerDir: 1,
  castT: 0,
  castFrom: { x: 0, y: 0 },
  bobber: { x: 620, y: WATER_Y },
  zone: 1,
  waitT: 0,
  biteT: 0,
  fish: null,
  fight: { progress: 0, tension: 0, strength: 0.5, surging: false, surgeWarn: false, outcome: null },
  surgeT: 0,
  fishX: 620, fishY: WATER_Y + 30, fishAngle: 0, fishLen: 150,
  rodBend: 0,
  banner: null,
  bannerNext: null,
  help: false,
  muted: false,
  particles: [],
  shadows: [],
  reelTickT: 0,
  instruction() {
    switch (this.mode) {
      case "title": return "Press SPACE or click START FISHING — earn 800 coins before the bell!";
      case "ready": return "NEXT: hold SPACE to charge your cast — deep water hides the giants.";
      case "power": return "NEXT: release to cast! Gold zone = channel, red end = deep water.";
      case "cast": return "The lure flies…";
      case "wait": return "NEXT: watch the bobber — press SPACE the instant it bites!";
      case "bite": return "BITE! PRESS SPACE NOW!";
      case "reel": return this.fight.surging
        ? "NEXT: IT RUNS — release SPACE, let it tire!"
        : "NEXT: hold SPACE to reel — ease off before tension hits red!";
      case "caught": return "Weighed and sold! The log keeps what the day was worth.";
      case "end": return this.endWin ? "You beat the bell. Press R to fish another morning." : "The bell wins today. Press R and cast deeper.";
      default: return "";
    }
  },
  lineTarget() {
    if (this.mode === "cast" || this.mode === "wait" || this.mode === "bite") return this.bobber;
    if ((this.mode === "reel" || this.mode === "caught") && this.fish) {
      return { x: this.fishX - this.fishLen * 0.46, y: this.fishY };
    }
    return null;
  },
};

function resetShadows() {
  state.shadows = Array.from({ length: 5 }, (_, i) => ({
    x: 380 + i * 105 + rng() * 40,
    y: 462 + (i % 3) * 46 + rng() * 18,
    len: 74 + rng() * 70,
    dir: i % 2 ? 1 : -1,
    speed: 14 + rng() * 22,
  }));
}
resetShadows();

function newDay() {
  rng = makeRng(seed + Math.floor(state.t));
  Object.assign(state, {
    mode: "ready", timeLeft: DAY_SECONDS, coins: START_COINS, earned: 0,
    caughtCount: 0, snapped: 0, log: [], bait: 0, upgrades: [0, 0, 0],
    power: 0, fish: null, banner: null, rodBend: 0,
  });
  resetShadows();
}

function banner(text, sub, color, next) {
  state.banner = { text, sub, color, t: 1.7 };
  state.bannerNext = next;
}

function splash(x, n = 16) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x: x + range(rng, -26, 26), y: WATER_Y,
      vx: range(rng, -70, 70), vy: range(rng, -190, -60),
      r: range(rng, 2, 4.5), life: range(rng, 0.4, 0.8),
    });
  }
}

function startCast() {
  const bait = BAITS[state.bait];
  if (state.coins < bait.cost) {
    banner("NOT ENOUGH COINS FOR BAIT", "switched back to free worms", "#b3541e", "ready");
    state.bait = 0;
    state.mode = "caught";
    return;
  }
  state.coins -= bait.cost;
  state.zone = zoneForPower(state.power);
  state.castFrom = { x: ROD_TIP.x, y: ROD_TIP.y };
  state.bobber = { x: 360 + (state.power / 100) * 470, y: WATER_Y };
  state.castT = 0;
  state.mode = "cast";
  sfx.cast();
}

function hookFish() {
  const perfect = state.biteT < 0.35;
  state.fish = rollFish(rng, state.zone, state.bait);
  state.fight = {
    progress: perfect ? 14 : 4,
    tension: perfect ? 8 : 30,
    strength: state.fish.species.strength,
    surging: false, surgeWarn: false, outcome: null,
  };
  state.surgeT = range(rng, 1.1, 2.0);
  state.fishLen = 96 + Math.min(150, state.fish.kg * 17);
  state.mode = "reel";
  splash(state.bobber.x, 22);
  sfx.hook();
  if (perfect) banner("PERFECT HOOK!", "slack line — reel it in!", "#0a8a4d", null);
}

function landFish() {
  const price = salePrice(state.fish, state.upgrades[2]);
  const entry = { species: state.fish.species, kg: state.fish.kg, price, zone: state.zone };
  state.log.push(entry);
  state.caughtCount += 1;
  state.earned += price;
  state.coins += price;
  state.mode = "caught";
  splash(330, 26);
  sfx.caught();
  setTimeout(() => sfx.coin(), 260);
  const won = state.earned >= GOAL_COINS;
  banner(
    `${state.fish.species.name.toUpperCase()} · ${state.fish.kg.toFixed(1)} KG`,
    `sold at the stall for +${price} coins${won ? " — GOAL REACHED!" : ""}`,
    "#0a8a4d",
    won ? "end" : "ready",
  );
  if (won) state.endWin = true;
}

function loseFish(kind) {
  state.mode = "caught";
  state.fish = null;
  state.rodBend = 0;
  if (kind === "snapped") {
    state.snapped += 1;
    sfx.snap();
    banner("LINE SNAPPED!", "release while it runs — red tension breaks line", "#e8483f", "ready");
  } else {
    banner("IT SHOOK THE HOOK…", "press SPACE faster on the bite", "#b3541e", "ready");
  }
}

function endDay() {
  state.mode = "end";
  state.endWin = state.earned >= GOAL_COINS;
  state.fish = null;
  state.rodBend = 0;
  sfx.bell();
}

let holding = false;

function press() {
  if (state.help) { state.help = false; return; }
  if (state.mode === "title") { newDay(); return; }
  if (state.mode === "end") { newDay(); return; }
  if (state.mode === "ready") {
    state.mode = "power";
    state.power = 0;
    state.powerDir = 1;
  } else if (state.mode === "bite") {
    hookFish();
  }
  holding = true;
}

function release() {
  holding = false;
  if (state.mode === "power") startCast();
}

function buyUpgrade(i) {
  const cost = upgradeCost(i, state.upgrades[i]);
  if (state.coins < cost || state.mode === "title" || state.mode === "end") return;
  state.coins -= cost;
  state.upgrades[i] += 1;
  sfx.buy();
}

addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === " " || k === "arrowdown") { e.preventDefault(); press(); }
  else if (k === "1" || k === "2" || k === "3") state.bait = Number(k) - 1;
  else if (k === "q") buyUpgrade(0);
  else if (k === "w") buyUpgrade(1);
  else if (k === "e") buyUpgrade(2);
  else if (k === "h") state.help = !state.help;
  else if (k === "m") { state.muted = !isMuted(); setMuted(state.muted); }
  else if (k === "r" && state.mode !== "title") newDay();
  else if (k === "enter" && (state.mode === "title" || state.mode === "end")) newDay();
});
addEventListener("keyup", (e) => {
  if (e.key === " " || e.key === "ArrowDown") release();
});
canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
addEventListener("pointerup", () => release());

function update(dt) {
  state.t += dt;
  for (const sh of state.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x > 900) sh.dir = -1;
    if (sh.x < 340) sh.dir = 1;
  }
  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    return p.life > 0 && p.y < WATER_Y + 30;
  });
  if (state.banner && state.banner.t > 0 && state.mode !== "caught") {
    state.banner.t -= dt;
    if (state.banner.t <= 0) state.banner = null;
  }
  if (state.help || state.mode === "title" || state.mode === "end") return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) { state.timeLeft = 0; endDay(); return; }

  switch (state.mode) {
    case "power": {
      state.power += state.powerDir * dt * 95;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      break;
    }
    case "cast": {
      state.castT += dt / 0.65;
      const f = Math.min(1, state.castT);
      state.bobber.x = state.castFrom.x + (360 + (state.power / 100) * 470 - state.castFrom.x) * f;
      state.bobber.y = state.castFrom.y + (WATER_Y - state.castFrom.y) * f - Math.sin(f * Math.PI) * 130;
      if (f >= 1) {
        state.bobber.y = WATER_Y;
        state.mode = "wait";
        state.waitT = range(rng, 1.1, 2.9) / (1 + state.bait * 0.25);
        splash(state.bobber.x, 12);
        sfx.splash();
      }
      break;
    }
    case "wait": {
      state.waitT -= dt;
      if (state.waitT <= 0) {
        state.mode = "bite";
        state.biteT = 0;
        splash(state.bobber.x, 10);
        sfx.bite();
      }
      break;
    }
    case "bite": {
      state.biteT += dt;
      state.bobber.y = WATER_Y + 8;
      if (state.biteT > 0.95) loseFish("escaped");
      break;
    }
    case "reel": {
      state.surgeT -= dt;
      if (state.surgeT <= 0) {
        if (state.fight.surging) {
          state.fight.surging = false;
          state.surgeT = range(rng, 1.4, 2.6) / (0.7 + state.fight.strength * 0.5);
        } else if (state.fight.surgeWarn) {
          state.fight.surgeWarn = false;
          state.fight.surging = true;
          state.surgeT = range(rng, 0.8, 1.3);
          splash(state.fishX, 18);
          sfx.surge();
        } else {
          state.fight.surgeWarn = true;
          state.surgeT = 0.55;
        }
      }
      reelStep(state.fight, holding, state.fight.surging, dt, state.upgrades[0], state.upgrades[1]);
      state.rodBend = Math.min(1, state.fight.tension / 85);
      const f = state.fight.progress / 100;
      state.fishX = state.bobber.x + (322 - state.bobber.x) * f;
      const leap = Math.max(0, Math.sin(state.t * 2.6)) ** 3;
      state.fishY = WATER_Y + 34 - leap * 118;
      state.fishAngle = -0.5 * leap + Math.sin(state.t * 7) * 0.08;
      if (leap > 0.75 && rng() < 0.5) splash(state.fishX, 3);
      if (holding) {
        state.reelTickT -= dt;
        if (state.reelTickT <= 0) { state.reelTickT = 0.09; sfx.reelTick(); }
      }
      if (state.fight.outcome === "caught") landFish();
      else if (state.fight.outcome === "snapped") loseFish("snapped");
      break;
    }
    case "caught": {
      state.rodBend *= 0.9;
      if (state.fish) {
        state.fishX += (322 - state.fishX) * dt * 3;
        state.fishY += (WATER_Y + 40 - state.fishY) * dt * 3;
        state.fishAngle *= 0.92;
      }
      if (state.banner) {
        state.banner.t -= dt;
        if (state.banner.t <= 0) {
          const next = state.bannerNext;
          state.banner = null;
          state.fish = null;
          state.power = 0;
          if (next === "end") endDay();
          else state.mode = "ready";
        }
      }
      break;
    }
    default: break;
  }
}

// Deterministic scenes for screenshots (?shot=cover|title|cast|end): real
// game states with a believable mid-day log, rendered by the same code.
function presetLog(entries) {
  state.log = entries.map(([name, kg, zone]) => {
    const species = SPECIES.find((s) => s.name === name);
    return { species, kg, zone, price: salePrice({ species, kg }, 0) };
  });
  state.caughtCount = state.log.length;
  state.earned = state.log.reduce((a, e) => a + e.price, 0);
  state.coins = START_COINS + state.earned;
}

function setupShot(name) {
  state.t = 12.4;
  if (name === "title") {
    state.mode = "title";
    presetLog([]);
    state.coins = START_COINS;
  } else if (name === "cast") {
    presetLog([["Red Snapper", 2.4, 1], ["Coral Trout", 1.8, 0]]);
    state.mode = "power";
    state.power = 82;
    state.timeLeft = 104;
    state.bait = 1;
  } else if (name === "end") {
    presetLog([
      ["Striped Mackerel", 1.2, 1], ["Red Snapper", 2.0, 1], ["Emperor Fish", 2.2, 1],
      ["Mahi-Mahi", 5.2, 2], ["Golden Pomfret", 3.4, 2], ["Yellowfin Tuna", 5.4, 2],
    ]);
    state.mode = "end";
    state.endWin = true;
    state.timeLeft = 0;
    state.snapped = 1;
    state.upgrades = [1, 1, 1];
  } else {
    // cover: mid-fight, a Golden Pomfret leaping on the line, log + shop live
    presetLog([
      ["Parrotfish", 1.6, 0], ["Red Snapper", 3.0, 1],
      ["Giant Trevally", 5.0, 1], ["Mahi-Mahi", 6.0, 2],
    ]);
    state.mode = "reel";
    state.timeLeft = 72;
    state.bait = 2;
    state.upgrades = [1, 0, 0];
    state.coins -= 60;
    state.fish = { species: SPECIES.find((s) => s.name === "Golden Pomfret"), kg: 3.4 };
    state.fight = { progress: 68, tension: 62, strength: 0.7, surging: false, surgeWarn: false, outcome: null };
    state.bobber = { x: 746, y: WATER_Y };
    state.fishX = 618;
    state.fishY = WATER_Y - 66;
    state.fishAngle = -0.42;
    state.fishLen = 196;
    state.rodBend = 0.73;
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: 618 + range(rng, -70, 70), y: WATER_Y - range(rng, 0, 60),
        vx: 0, vy: 0, r: range(rng, 2, 4.5), life: 9,
      });
    }
  }
}

const shot = params.get("shot");
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else state.t += dt * 0.15; // gentle water shimmer, scene stays composed
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
