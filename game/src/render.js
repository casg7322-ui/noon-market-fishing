// All drawing: a bright noon poster — turquoise water, a red market awning,
// giant wordmark, annotated HUD. Canvas only, no image assets.
import { BAITS, SPECIES, UPGRADES, ZONES } from "./species.js";
import { GOAL_COINS, upgradeCost } from "./logic.js";

export const SCENE = { x: 16, y: 88, w: 856, h: 540 };
export const WATER_Y = 398;
export const ROD_TIP = { x: 318, y: 238 };

const INK = "#073b4c";
const CREAM = "#fff8e7";
const RED = "#e8483f";
const GOLD = "#ffb703";
const TEAL = "#0a7d8c";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, size, color = INK, align = "left", weight = 700) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function display(c, s, x, y, size, color = INK, align = "left") {
  c.fillStyle = color;
  c.font = `900 ${size}px Arial, Helvetica, sans-serif`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.strokeStyle = color;
  c.lineWidth = Math.max(1, size / 16);
  c.strokeText(s, x, y);
  c.fillText(s, x, y);
}

// A fish facing left (toward the pier), length L, centred on x,y.
export function drawFish(c, x, y, L, sp, angle = 0, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.globalAlpha = alpha;
  const H = L * 0.42;
  // tail
  c.fillStyle = sp.accent;
  c.beginPath();
  c.moveTo(L * 0.32, 0);
  c.lineTo(L * 0.58, -H * 0.62);
  c.quadraticCurveTo(L * 0.48, 0, L * 0.58, H * 0.62);
  c.closePath(); c.fill();
  // sail fin for the sailfish
  if (sp.pattern === "sail") {
    c.beginPath();
    c.moveTo(-L * 0.28, -H * 0.3);
    c.quadraticCurveTo(L * 0.05, -H * 1.25, L * 0.34, -H * 0.28);
    c.closePath(); c.fill();
  }
  // body
  const grad = c.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(1, sp.accent);
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-L * 0.5, 0);
  c.quadraticCurveTo(-L * 0.18, -H * 0.62, L * 0.2, -H * 0.34);
  c.quadraticCurveTo(L * 0.42, -H * 0.12, L * 0.42, 0);
  c.quadraticCurveTo(L * 0.42, H * 0.12, L * 0.2, H * 0.34);
  c.quadraticCurveTo(-L * 0.18, H * 0.62, -L * 0.5, 0);
  c.fill();
  c.strokeStyle = "rgba(7,59,76,0.55)";
  c.lineWidth = Math.max(1.5, L * 0.014);
  c.stroke();
  // belly
  c.fillStyle = "rgba(255,255,255,0.32)";
  c.beginPath();
  c.ellipse(-L * 0.08, H * 0.2, L * 0.3, H * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  // pattern
  c.save();
  c.clip();
  if (sp.pattern === "stripe") {
    c.fillStyle = sp.accent;
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(-L * 0.22 + i * L * 0.16, 0);
      c.rotate(0.35);
      c.fillRect(-L * 0.03, -H * 0.6, L * 0.055, H * 1.2);
      c.restore();
    }
  } else if (sp.pattern === "spots") {
    c.fillStyle = sp.accent;
    const spots = [[-0.25, -0.15], [-0.05, 0.08], [0.12, -0.18], [0.24, 0.1], [-0.14, 0.22], [0.02, -0.28]];
    for (const [sx, sy] of spots) {
      c.beginPath(); c.arc(sx * L, sy * H, L * 0.045, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
  // pectoral fin
  c.fillStyle = sp.accent;
  c.beginPath();
  c.moveTo(-L * 0.12, H * 0.12);
  c.quadraticCurveTo(L * 0.02, H * 0.55, L * 0.14, H * 0.42);
  c.quadraticCurveTo(L * 0.02, H * 0.18, -L * 0.12, H * 0.12);
  c.fill();
  // gill + eye + mouth
  c.strokeStyle = "rgba(7,59,76,0.6)";
  c.lineWidth = Math.max(1.5, L * 0.016);
  c.beginPath(); c.arc(-L * 0.24, 0, H * 0.34, -1.1, 1.1); c.stroke();
  c.fillStyle = "#ffffff";
  c.beginPath(); c.arc(-L * 0.36, -H * 0.14, L * 0.055, 0, Math.PI * 2); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(-L * 0.375, -H * 0.14, L * 0.028, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK;
  c.beginPath(); c.arc(-L * 0.47, H * 0.06, L * 0.045, 0.4, 2.2); c.stroke();
  c.restore();
}

function drawFisher(c, t, rodBend) {
  const deckY = 452;
  // pier
  c.fillStyle = "#8a5a33";
  c.fillRect(SCENE.x, deckY, 300, 16);
  c.fillStyle = "#a06a3b";
  for (let i = 0; i < 6; i++) c.fillRect(SCENE.x + 4 + i * 50, deckY + 2, 42, 4);
  c.fillStyle = "#6e4525";
  for (const px of [40, 130, 220, 292]) c.fillRect(SCENE.x + px, deckY + 16, 14, 120);
  // market awning + crates on the pier
  c.fillStyle = "#7a4a21";
  c.fillRect(SCENE.x + 18, 300, 8, 152);
  c.fillRect(SCENE.x + 128, 300, 8, 152);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? CREAM : RED;
    c.beginPath();
    c.moveTo(SCENE.x + 6 + i * 24, 306);
    c.lineTo(SCENE.x + 30 + i * 24, 306);
    c.lineTo(SCENE.x + 24 + i * 24, 282);
    c.lineTo(SCENE.x + 12 + i * 24, 282);
    c.closePath(); c.fill();
  }
  c.fillStyle = "#c98a4b";
  c.fillRect(SCENE.x + 26, deckY - 34, 46, 34);
  c.fillRect(SCENE.x + 34, deckY - 62, 38, 28);
  c.strokeStyle = "#8a5a33"; c.lineWidth = 3;
  c.strokeRect(SCENE.x + 26, deckY - 34, 46, 34);
  c.strokeRect(SCENE.x + 34, deckY - 62, 38, 28);
  // bucket of fish
  c.fillStyle = TEAL;
  c.beginPath();
  c.moveTo(252, deckY - 36); c.lineTo(292, deckY - 36); c.lineTo(286, deckY); c.lineTo(258, deckY);
  c.closePath(); c.fill();
  c.fillStyle = "#b9d6e2";
  c.beginPath(); c.ellipse(272, deckY - 38, 20, 6, 0, 0, Math.PI * 2); c.fill();

  // fisher: straw hat, coral shirt, teal shorts
  const bob = Math.sin(t * 2) * 2;
  const hx = 196, hy = deckY - 148 + bob;
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 13; c.lineCap = "round";
  c.beginPath(); c.moveTo(196, deckY - 62); c.lineTo(186, deckY - 4); c.stroke();
  c.beginPath(); c.moveTo(202, deckY - 62); c.lineTo(216, deckY - 4); c.stroke();
  c.fillStyle = TEAL;
  rr(c, 176, deckY - 92, 46, 38, 8); c.fill();
  c.fillStyle = "#ff6b4a";
  rr(c, 174, hy + 22, 48, 58, 12); c.fill();
  c.fillStyle = "#ffd166";
  c.fillRect(174, hy + 52, 48, 9);
  // arms to the rod handle
  c.strokeStyle = "#a06a42"; c.lineWidth = 11;
  c.beginPath(); c.moveTo(214, hy + 36); c.lineTo(252, hy + 58); c.stroke();
  c.beginPath(); c.moveTo(212, hy + 48); c.lineTo(238, hy + 74); c.stroke();
  // head + hat
  c.fillStyle = "#b97a4e";
  c.beginPath(); c.arc(hx + 6, hy + 8, 19, 0, Math.PI * 2); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(hx + 16, hy + 6, 2.6, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.4;
  c.beginPath(); c.arc(hx + 13, hy + 14, 6, 0.2, 1.6); c.stroke();
  c.fillStyle = "#f4c95d";
  c.beginPath(); c.ellipse(hx + 4, hy - 8, 34, 9, -0.08, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(hx + 4, hy - 9, 17, Math.PI, 0); c.fill();
  c.fillStyle = RED;
  c.fillRect(hx - 13, hy - 14, 34, 6);
  // rod, bent by tension
  const tipX = ROD_TIP.x - rodBend * 26;
  const tipY = ROD_TIP.y + rodBend * 34;
  c.strokeStyle = "#5b3a1e"; c.lineWidth = 6;
  c.beginPath();
  c.moveTo(238, hy + 76);
  c.quadraticCurveTo(286, hy + 30, tipX, tipY);
  c.stroke();
  c.strokeStyle = "#d9d9d9"; c.lineWidth = 2.5;
  for (const [gx, gy] of [[272, hy + 42], [298, hy + 16]]) {
    c.beginPath(); c.arc(gx, gy, 5, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(246, hy + 82, 9, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2;
  c.beginPath(); c.arc(246, hy + 82, 9, 0, Math.PI * 2); c.stroke();
  return { x: tipX, y: tipY };
}

function drawScene(c, s) {
  const { x, y, w, h } = SCENE;
  c.save();
  rr(c, x, y, w, h, 18); c.clip();
  // sky
  const sky = c.createLinearGradient(0, y, 0, WATER_Y);
  sky.addColorStop(0, "#5fd4f0");
  sky.addColorStop(1, "#d8f7ee");
  c.fillStyle = sky;
  c.fillRect(x, y, w, WATER_Y - y);
  // sun with rays
  const sunX = 752, sunY = 168;
  c.strokeStyle = "rgba(255,183,3,0.65)"; c.lineWidth = 7; c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + s.t * 0.05;
    c.beginPath();
    c.moveTo(sunX + Math.cos(a) * 58, sunY + Math.sin(a) * 58);
    c.lineTo(sunX + Math.cos(a) * 76, sunY + Math.sin(a) * 76);
    c.stroke();
  }
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(sunX, sunY, 50, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffd94d";
  c.beginPath(); c.arc(sunX, sunY, 40, 0, Math.PI * 2); c.fill();
  // clouds
  c.fillStyle = "rgba(255,255,255,0.95)";
  for (const [cx, cy, cs] of [[210, 150, 1], [470, 122, 0.75], [620, 196, 0.6]]) {
    const drift = ((s.t * 6 + cx) % 980) - 60;
    for (const [ox, oy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22], [8, -14, 24]]) {
      c.beginPath(); c.arc(x + drift + ox * cs, cy + oy * cs, r * cs, 0, Math.PI * 2); c.fill();
    }
  }
  // distant island + lighthouse
  c.fillStyle = "#2a9d8f";
  c.beginPath();
  c.moveTo(520, WATER_Y);
  c.quadraticCurveTo(610, 300, 700, WATER_Y);
  c.closePath(); c.fill();
  c.fillStyle = "#1d7a6e";
  c.beginPath();
  c.moveTo(640, WATER_Y);
  c.quadraticCurveTo(730, 326, 830, WATER_Y);
  c.closePath(); c.fill();
  c.fillStyle = CREAM;
  c.fillRect(604, 300, 16, 44);
  c.fillStyle = RED;
  c.fillRect(604, 312, 16, 9); c.fillRect(604, 330, 16, 9);
  c.beginPath(); c.moveTo(600, 300); c.lineTo(624, 300); c.lineTo(612, 284); c.closePath(); c.fill();
  // sailboat
  const boatX = 452 + Math.sin(s.t * 0.4) * 8, boatY = WATER_Y - 6 + Math.sin(s.t * 1.7) * 3;
  c.fillStyle = "#ffffff";
  c.beginPath(); c.moveTo(boatX, boatY - 58); c.lineTo(boatX, boatY - 8); c.lineTo(boatX + 40, boatY - 8); c.closePath(); c.fill();
  c.fillStyle = RED;
  c.beginPath(); c.moveTo(boatX - 4, boatY - 50); c.lineTo(boatX - 4, boatY - 8); c.lineTo(boatX - 32, boatY - 8); c.closePath(); c.fill();
  c.fillStyle = "#8a5a33";
  c.beginPath(); c.moveTo(boatX - 38, boatY); c.lineTo(boatX + 46, boatY); c.lineTo(boatX + 34, boatY + 14); c.lineTo(boatX - 26, boatY + 14); c.closePath(); c.fill();
  // water
  const sea = c.createLinearGradient(0, WATER_Y, 0, y + h);
  sea.addColorStop(0, "#19b8c9");
  sea.addColorStop(0.45, "#0a8fa8");
  sea.addColorStop(1, "#066b87");
  c.fillStyle = sea;
  c.fillRect(x, WATER_Y, w, y + h - WATER_Y);
  // zone bands + labels
  const zones = [[330, 500, "SHALLOWS"], [500, 680, "CHANNEL"], [680, 872, "DEEP WATER"]];
  for (let i = 0; i < 3; i++) {
    const [zx0, zx1, label] = zones[i];
    if (s.mode === "power" || s.mode === "ready") {
      c.fillStyle = i === 2 ? "rgba(255,183,3,0.20)" : "rgba(255,255,255,0.10)";
      c.fillRect(zx0, WATER_Y, zx1 - zx0, y + h - WATER_Y);
    }
    text(c, label, (zx0 + zx1) / 2, y + h - 20, 15, "rgba(255,255,255,0.85)", "center", 800);
  }
  // sparkle waves
  c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const wx = x + 30 + ((i * 137 + Math.sin(s.t * 1.4 + i) * 14) % (w - 60));
    const wy = WATER_Y + 18 + ((i * 53) % 190);
    c.beginPath();
    c.moveTo(wx, wy);
    c.quadraticCurveTo(wx + 12, wy - 5, wx + 24, wy);
    c.stroke();
  }
  // underwater fish shadows cruising
  for (const sh of s.shadows) {
    drawFish(c, sh.x, sh.y, sh.len, { body: "#075e75", accent: "#054a5e", pattern: "plain" }, sh.dir > 0 ? Math.PI : 0, 0.5);
  }
  // seaweed + coral
  for (let i = 0; i < 9; i++) {
    const wx = 360 + i * 58;
    c.strokeStyle = "#12a37a"; c.lineWidth = 6;
    c.beginPath();
    c.moveTo(wx, y + h);
    c.quadraticCurveTo(wx + Math.sin(s.t * 2 + i) * 12, y + h - 44, wx + Math.sin(s.t * 2 + i + 1) * 16, y + h - 78);
    c.stroke();
  }
  c.fillStyle = "#ff8a5c";
  for (const cx of [420, 700, 810]) {
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.arc(cx + i * 16, y + h - 12 - Math.abs(i) * -6, 11, 0, Math.PI * 2); c.fill();
    }
  }

  const tip = drawFisher(c, s.t, s.rodBend);

  // cast trajectory dots while charging
  if (s.mode === "power") {
    const targetX = 360 + (s.power / 100) * 470;
    c.fillStyle = RED;
    for (let i = 1; i <= 9; i++) {
      const f = i / 10;
      const px = tip.x + (targetX - tip.x) * f;
      const py = tip.y + (WATER_Y - tip.y) * f - Math.sin(f * Math.PI) * 120;
      c.beginPath(); c.arc(px, py, 4.5, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = RED; c.lineWidth = 4;
    c.beginPath(); c.ellipse(targetX, WATER_Y + 4, 30, 9, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#ffffff";
    rr(c, targetX - 62, WATER_Y - 46, 124, 30, 15); c.fill();
    text(c, ZONES[s.power < 42 ? 0 : s.power < 74 ? 1 : 2].toUpperCase(), targetX, WATER_Y - 30, 16, RED, "center", 900);
  }

  // line + bobber / hooked fish
  const lineTo = s.lineTarget();
  if (lineTo) {
    c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 2.6;
    const sag = s.mode === "reel" ? 8 : 46;
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + lineTo.x) / 2, Math.max(tip.y, lineTo.y) + sag, lineTo.x, lineTo.y);
    c.stroke();
    c.strokeStyle = "rgba(7,59,76,0.35)"; c.lineWidth = 1;
    c.stroke();
  }
  if (s.mode === "cast" || s.mode === "wait" || s.mode === "bite") {
    const bx = s.bobber.x, by = s.bobber.y + Math.sin(s.t * 3.2) * 3;
    if (s.mode !== "cast") {
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2.5;
      for (let i = 0; i < 2; i++) {
        const r = 16 + ((s.t * 22 + i * 18) % 36);
        c.globalAlpha = 1 - r / 60;
        c.beginPath(); c.ellipse(bx, WATER_Y + 5, r, r * 0.3, 0, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = RED;
    c.beginPath(); c.arc(bx, by, 10, Math.PI, 0); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(bx, by, 10, 0, Math.PI); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.arc(bx, by, 10, 0, Math.PI * 2); c.stroke();
    if (s.mode === "bite") {
      display(c, "!", bx, by - 52 + Math.sin(s.t * 14) * 5, 54, RED, "center");
      c.fillStyle = RED;
      rr(c, bx - 86, by - 118, 172, 34, 17); c.fill();
      text(c, "BITE! PRESS SPACE!", bx, by - 100, 16, "#ffffff", "center", 900);
    }
  }
  if ((s.mode === "reel" || s.mode === "caught") && s.fish) {
    drawFish(c, s.fishX, s.fishY, s.fishLen, s.fish.species, s.fishAngle);
    // droplets
    c.fillStyle = "rgba(255,255,255,0.9)";
    for (const p of s.particles) {
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    }
    if (s.fight.surging) {
      c.fillStyle = RED;
      rr(c, s.fishX - 150, s.fishY - 108, 300, 40, 20); c.fill();
      text(c, "IT RUNS! RELEASE — LET IT TIRE!", s.fishX, s.fishY - 87, 18, "#ffffff", "center", 900);
    } else if (s.fight.surgeWarn) {
      c.fillStyle = GOLD;
      rr(c, s.fishX - 118, s.fishY - 104, 236, 36, 18); c.fill();
      text(c, "IT'S ABOUT TO RUN…", s.fishX, s.fishY - 85, 17, INK, "center", 900);
    }
  }

  // power meter
  if (s.mode === "power" || s.mode === "ready") {
    const mx = 330, my = 118, mw = 420;
    c.fillStyle = "rgba(255,248,231,0.92)";
    rr(c, mx - 14, my - 30, mw + 28, 76, 14); c.fill();
    text(c, s.mode === "power" ? "CAST POWER — RELEASE TO THROW!" : "HOLD SPACE / MOUSE TO CHARGE YOUR CAST", mx + mw / 2, my - 12, 16, INK, "center", 900);
    c.fillStyle = "#d8e6e2"; rr(c, mx, my + 4, mw, 20, 10); c.fill();
    const grad = c.createLinearGradient(mx, 0, mx + mw, 0);
    grad.addColorStop(0, "#37c8a3"); grad.addColorStop(0.55, GOLD); grad.addColorStop(1, RED);
    c.fillStyle = grad;
    if (s.power > 1) { rr(c, mx, my + 4, (mw * s.power) / 100, 20, 10); c.fill(); }
    c.fillStyle = INK;
    c.fillRect(mx + mw * 0.42 - 2, my + 2, 4, 24);
    c.fillRect(mx + mw * 0.74 - 2, my + 2, 4, 24);
  }

  // tension + progress meters while reeling
  if (s.mode === "reel") {
    const mx = 250, my = 524, mw = 520;
    c.fillStyle = "rgba(7,59,76,0.88)";
    rr(c, mx - 16, my - 18, mw + 32, 84, 16); c.fill();
    text(c, "LINE TENSION", mx, my + 2, 16, "#ffffff", "left", 900);
    text(c, s.fight.tension > 78 ? "RED = LINE SNAPS!" : "hold SPACE to reel · release on a run", mx + mw, my + 2, 15, s.fight.tension > 78 ? "#ff8a7a" : "#bfe8ef", "right", 800);
    c.fillStyle = "#123f4f"; rr(c, mx, my + 14, mw, 18, 9); c.fill();
    const tg = c.createLinearGradient(mx, 0, mx + mw, 0);
    tg.addColorStop(0, "#37c84d"); tg.addColorStop(0.65, GOLD); tg.addColorStop(1, RED);
    c.fillStyle = tg;
    if (s.fight.tension > 1) { rr(c, mx, my + 14, (mw * s.fight.tension) / 100, 18, 9); c.fill(); }
    text(c, "FISH LANDED", mx, my + 48, 14, "#bfe8ef", "left", 800);
    c.fillStyle = "#123f4f"; rr(c, mx + 108, my + 40, mw - 108, 14, 7); c.fill();
    c.fillStyle = "#4dd8ff";
    if (s.fight.progress > 1) { rr(c, mx + 108, my + 40, ((mw - 108) * s.fight.progress) / 100, 14, 7); c.fill(); }
    text(c, `${Math.round(s.fight.progress)}%`, mx + mw - 4, my + 48, 14, "#ffffff", "right", 900);
  }

  // banner (caught / snapped / escaped)
  if (s.banner && s.banner.t > 0) {
    const bw = 560;
    c.fillStyle = s.banner.color;
    rr(c, x + w / 2 - bw / 2, 128, bw, 92, 18); c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 4;
    rr(c, x + w / 2 - bw / 2, 128, bw, 92, 18); c.stroke();
    display(c, s.banner.text, x + w / 2, 160, 34, "#ffffff", "center");
    text(c, s.banner.sub, x + w / 2, 196, 19, "#ffffff", "center", 800);
  }
  c.restore();
  c.strokeStyle = "rgba(7,59,76,0.25)"; c.lineWidth = 2;
  rr(c, x, y, w, h, 18); c.stroke();
}

function drawPanel(c, s) {
  const x = 888, y = 88, w = 376, h = 540;
  c.fillStyle = "#ffffff";
  rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = "rgba(7,59,76,0.25)"; c.lineWidth = 2;
  rr(c, x, y, w, h, 18); c.stroke();
  // log header
  c.fillStyle = INK;
  rr(c, x, y, w, 44, 18); c.fill();
  c.fillRect(x, y + 26, w, 18);
  display(c, "CATCH LOG", x + 18, y + 23, 21, "#ffffff");
  text(c, "what the day is worth", x + w - 16, y + 23, 15, GOLD, "right", 800);
  // rows (latest five)
  const rows = s.log.slice(-5).reverse();
  rows.forEach((entry, i) => {
    const ry = y + 52 + i * 42;
    c.fillStyle = i % 2 ? "#fff8e7" : "#eefaf6";
    rr(c, x + 10, ry, w - 20, 38, 10); c.fill();
    drawFish(c, x + 46, ry + 19, 56, entry.species, 0);
    text(c, entry.species.name, x + 84, ry + 12, 17, INK, "left", 900);
    text(c, `${entry.kg.toFixed(1)} kg · ${entry.species.rarity} · ${ZONES[entry.zone]}`, x + 84, ry + 29, 13.5, "#5b7a85", "left", 700);
    display(c, `+${entry.price}`, x + w - 18, ry + 19, 21, "#0a8a4d", "right");
  });
  // unfilled slots preview species still out there — no dead panel space
  const caughtNames = new Set(s.log.map((e) => e.species.name));
  const stillOut = SPECIES.filter((sp) => !caughtNames.has(sp.name));
  for (let i = rows.length; i < 5; i++) {
    const sp = stillOut[(i - rows.length) % stillOut.length];
    const ry = y + 52 + i * 42;
    c.fillStyle = "#f4f6f2";
    rr(c, x + 10, ry, w - 20, 38, 10); c.fill();
    drawFish(c, x + 46, ry + 19, 56, { body: "#c3d2d6", accent: "#93a9b0", pattern: sp.pattern }, 0, 0.75);
    text(c, sp.name, x + 84, ry + 12, 16, "#7a8a90", "left", 800);
    text(c, `${sp.rarity} · ${ZONES[sp.zone]} · still out there`, x + 84, ry + 29, 13.5, "#9aa5a1", "left", 700);
    display(c, "?", x + w - 22, ry + 19, 20, "#b9c4c0", "right");
  }
  const afterRows = y + 52 + 5 * 42 + 6;
  // day total + goal bar
  text(c, `DAY TOTAL · ${s.caughtCount} FISH`, x + 18, afterRows + 8, 15, "#5b7a85", "left", 900);
  display(c, `${s.earned} / ${GOAL_COINS}`, x + w - 18, afterRows + 8, 22, INK, "right");
  c.fillStyle = "#e3ecea"; rr(c, x + 18, afterRows + 24, w - 36, 16, 8); c.fill();
  c.fillStyle = s.earned >= GOAL_COINS ? "#37c84d" : GOLD;
  const frac = Math.min(1, s.earned / GOAL_COINS);
  if (frac > 0.01) { rr(c, x + 18, afterRows + 24, (w - 36) * frac, 16, 8); c.fill(); }
  text(c, s.earned >= GOAL_COINS ? "GOAL REACHED — MARKET CHAMPION!" : `earn ${GOAL_COINS - s.earned} more before the bell`, x + w / 2, afterRows + 54, 14.5, "#5b7a85", "center", 800);
  // shop
  const sy = afterRows + 70;
  c.fillStyle = RED;
  rr(c, x, sy, w, 38, 14); c.fill();
  c.fillRect(x, sy + 20, w, 18);
  display(c, "TACKLE SHOP", x + 18, sy + 20, 19, "#ffffff");
  text(c, `you have ${s.coins} coins`, x + w - 16, sy + 20, 15, "#ffe3b3", "right", 800);
  UPGRADES.forEach((up, i) => {
    const ry = sy + 42 + i * 42;
    const cost = upgradeCost(i, s.upgrades[i]);
    const afford = s.coins >= cost;
    c.fillStyle = afford ? "#fff3d6" : "#f2f2ee";
    rr(c, x + 10, ry, w - 20, 38, 10); c.fill();
    c.fillStyle = afford ? GOLD : "#c9cfcc";
    rr(c, x + 18, ry + 5, 30, 28, 7); c.fill();
    display(c, up.key, x + 33, ry + 20, 17, INK, "center");
    text(c, `${up.name}  Lv ${s.upgrades[i]}`, x + 58, ry + 12, 16.5, INK, "left", 900);
    text(c, up.desc, x + 58, ry + 29, 13, "#5b7a85", "left", 700);
    display(c, `${cost}c`, x + w - 18, ry + 19, 18, afford ? "#b3541e" : "#9aa5a1", "right");
  });
  // bait selector
  const by = sy + 42 + 3 * 42 + 4;
  text(c, "BAIT 1·2·3:", x + 18, by + 12, 14, "#5b7a85", "left", 900);
  BAITS.forEach((bait, i) => {
    const bx = x + 112 + i * 84;
    c.fillStyle = s.bait === i ? TEAL : "#e3ecea";
    rr(c, bx, by - 2, 78, 28, 14); c.fill();
    text(c, bait.cost ? `${bait.name} ${bait.cost}c` : bait.name, bx + 39, by + 12, 13.5, s.bait === i ? "#ffffff" : INK, "center", 800);
  });
}

function drawTopBar(c, s) {
  display(c, "NOON MARKET", 18, 38, 42, INK);
  text(c, "catch it · weigh it · sell it before the bell", 20, 66, 15.5, "#b3541e", "left", 800);
  const mm = Math.floor(Math.max(0, s.timeLeft) / 60);
  const ss = Math.floor(Math.max(0, s.timeLeft) % 60).toString().padStart(2, "0");
  const chips = [
    ["BELL IN", `${mm}:${ss}`, s.timeLeft < 20 && s.mode !== "title" && s.mode !== "end" ? RED : INK],
    ["CAUGHT", `${s.caughtCount} FISH`, INK],
    ["EARNED", `${s.earned} / ${GOAL_COINS}`, "#0a8a4d"],
    ["COINS", `${s.coins}`, "#b3541e"],
  ];
  chips.forEach(([label, value, color], i) => {
    const cx = 520 + i * 186;
    c.fillStyle = "#ffffff";
    rr(c, cx, 12, 172, 58, 14); c.fill();
    c.strokeStyle = "rgba(7,59,76,0.25)"; c.lineWidth = 2;
    rr(c, cx, 12, 172, 58, 14); c.stroke();
    text(c, label, cx + 86, 27, 13, "#5b7a85", "center", 900);
    display(c, value, cx + 86, 52, 24, color, "center");
  });
}

function drawBottom(c, s) {
  c.fillStyle = INK;
  rr(c, 16, 640, 1248, 64, 16); c.fill();
  display(c, "▶", 44, 673, 24, GOLD, "center");
  text(c, s.instruction(), 72, 662, 20, "#ffffff", "left", 900);
  text(c, "SPACE / mouse: charge · cast · hook · reel    1·2·3 bait    Q·W·E shop    H help    M mute    R restart", 72, 690, 14.5, "#bfe8ef", "left", 700);
  if (s.muted) text(c, "MUTED", 1228, 662, 15, "#ff8a7a", "right", 900);
}

function drawTitle(c, s) {
  const { x, y, w } = SCENE;
  c.fillStyle = "rgba(255,248,231,0.94)";
  rr(c, x + 88, y + 52, w - 176, 356, 24); c.fill();
  c.strokeStyle = RED; c.lineWidth = 5;
  rr(c, x + 88, y + 52, w - 176, 356, 24); c.stroke();
  text(c, "ONE BRIGHT MORNING · ONE MARKET BELL", x + w / 2, y + 92, 16, "#b3541e", "center", 900);
  display(c, "NOON", x + w / 2, y + 142, 72, INK, "center");
  display(c, "MARKET", x + w / 2, y + 208, 72, RED, "center");
  text(c, `Land fish, sell them at the stall, and earn ${GOAL_COINS} coins`, x + w / 2, y + 262, 20, INK, "center", 800);
  text(c, "before the bell — 12 species, 3 waters, 1 very hungry market.", x + w / 2, y + 290, 18, "#3d5a66", "center", 700);
  c.fillStyle = "#0a8a4d";
  rr(c, x + w / 2 - 150, y + 316, 300, 56, 28); c.fill();
  display(c, "START FISHING", x + w / 2, y + 345, 24, "#ffffff", "center");
  text(c, "hold SPACE to charge · release to cast · SPACE on the bite · hold to reel", x + w / 2, y + 392, 15, "#5b7a85", "center", 800);
}

function drawEnd(c, s) {
  const { x, y, w } = SCENE;
  c.fillStyle = "rgba(255,248,231,0.95)";
  rr(c, x + 78, y + 44, w - 156, 400, 24); c.fill();
  c.strokeStyle = s.endWin ? "#0a8a4d" : RED; c.lineWidth = 5;
  rr(c, x + 78, y + 44, w - 156, 400, 24); c.stroke();
  text(c, "THE MARKET BELL RINGS", x + w / 2, y + 84, 16, "#b3541e", "center", 900);
  display(c, s.endWin ? "MARKET CHAMPION!" : "THE BELL BEAT YOU", x + w / 2, y + 132, 46, s.endWin ? "#0a8a4d" : RED, "center");
  const best = s.log.reduce((a, e) => (e.price > (a?.price ?? 0) ? e : a), null);
  const lines = [
    `Fish landed: ${s.caughtCount}      Earned: ${s.earned} / ${GOAL_COINS} coins`,
    best ? `Best sale: ${best.species.name} · ${best.kg.toFixed(1)} kg · +${best.price} coins` : "Best sale: — (the fish send their regards)",
    `Species found: ${new Set(s.log.map((e) => e.species.name)).size} of 12      Snapped lines: ${s.snapped}`,
  ];
  lines.forEach((line, i) => text(c, line, x + w / 2, y + 186 + i * 34, 20, INK, "center", 800));
  if (best) drawFish(c, x + w / 2, y + 322, 220, best.species, -0.06);
  c.fillStyle = INK;
  rr(c, x + w / 2 - 170, y + 372, 340, 52, 26); c.fill();
  display(c, "FISH AGAIN  (R)", x + w / 2, y + 399, 22, "#ffffff", "center");
}

function drawHelp(c) {
  c.fillStyle = "rgba(7,59,76,0.72)";
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = CREAM;
  rr(c, 290, 90, 700, 540, 22); c.fill();
  display(c, "HOW TO FISH", 640, 138, 38, INK, "center");
  const lines = [
    ["1 · CAST", "Hold SPACE (or mouse) to charge, release to throw."],
    ["", "Short cast = shallows, long cast = deep water & giants."],
    ["2 · HOOK", "Watch the bobber. On BITE! press SPACE fast —"],
    ["", "a perfect hook starts the fight with slack line."],
    ["3 · REEL", "Hold SPACE to reel in. When it RUNS, release!"],
    ["", "Tension in the red snaps your line."],
    ["4 · SELL", "Every fish is weighed and sold into the catch log."],
    ["", `Reach ${GOAL_COINS} coins before the bell to win the day.`],
    ["SHOP", "Q rod · W line · E stall (+20% prices). Bait 1·2·3"],
    ["", "draws rarer fish but costs coins per cast."],
  ];
  lines.forEach(([head, body], i) => {
    text(c, head, 350, 196 + i * 38, 19, RED, "left", 900);
    text(c, body, 470, 196 + i * 38, 19, INK, "left", 700);
  });
  text(c, "press H or click to close", 640, 596, 16, "#5b7a85", "center", 800);
}

export function render(c, s) {
  c.fillStyle = "#fff3d6";
  c.fillRect(0, 0, 1280, 720);
  drawTopBar(c, s);
  drawScene(c, s);
  drawPanel(c, s);
  drawBottom(c, s);
  if (s.mode === "title") drawTitle(c, s);
  if (s.mode === "end") drawEnd(c, s);
  if (s.help) drawHelp(c);
}
