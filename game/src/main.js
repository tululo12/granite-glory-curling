'use strict';
/* GRANITE GLORY — championship curling.
   Aim with the mouse, set power, release the granite, then sweep
   furiously to carry it onto the button. Eight stones an end,
   four ends, a rival skip who guards the house and punishes greed. */
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
let seed = parseInt(params.get('seed') || '7', 10) || 7;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function rr(a, b) { return a + rnd() * (b - a); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* The sheet: a long ice lane seen in cinematic side-perspective.
   The house (target) sits right, the hack (launch) sits left. */
const HOUSE = { x: 1015, y: 470 };
const HACK = { x: 150, y: 545 };
const RING = [150, 108, 66, 26];           // house ring radii, outer to button
const STONE_R = 34;

function grad(x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}
function ellipse(x, y, rx, ry, fill, stroke, lw) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
}
function rrect(x, y, w, h, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || 900) + ' ' + size + 'px "Arial Black", Arial, sans-serif';
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(4,18,48,0.92)';
  ctx.strokeText(str, x, y); ctx.fillStyle = color; ctx.fillText(str, x, y);
}

/* ---- arena: floodlit stands, crowd, banners, gleaming ice ---- */
function drawArena(t) {
  ctx.fillStyle = grad(0, 0, 0, 300, [[0, '#7fdcff'], [0.6, '#bdf0ff'], [1, '#eafcff']]);
  ctx.fillRect(0, 0, W, 300);
  // crowd tiers on saturated daylight stands, dense jewel-bright fans
  for (let row = 0; row < 7; row++) {
    const y = 66 + row * 27;
    ctx.fillStyle = row % 2 ? 'rgba(160,225,255,0.95)' : 'rgba(205,245,255,0.95)';
    ctx.fillRect(0, y - 13, W, 26);
    seed = 4000 + row * 131;
    for (let i = 0; i < 150; i++) {
      const x = rnd() * W, bob = Math.sin(t * 3 + i * 1.7 + row) * 2.2;
      const cols = ['#ffd23e', '#ff2e63', '#00c2ff', '#ffb703', '#ff6b00', '#00e676', '#9d4dff'];
      ctx.fillStyle = cols[(i + row * 3) % cols.length];
      ctx.beginPath(); ctx.arc(x, y + bob, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 5, y + 4 + bob, 10, 8);
    }
  }
  // floodlight towers with glow cones
  for (const fx of [90, 430, 850, 1190]) {
    const glow = ctx.createRadialGradient(fx, 34, 4, fx, 34, 190);
    glow.addColorStop(0, 'rgba(255,250,200,0.95)');
    glow.addColorStop(0.25, 'rgba(180,225,255,0.45)');
    glow.addColorStop(1, 'rgba(180,225,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(fx - 200, -60, 400, 320);
    ctx.fillStyle = '#eaf6ff';
    for (let r2 = 0; r2 < 2; r2++) for (let c2 = 0; c2 < 4; c2++) {
      ctx.beginPath(); ctx.arc(fx - 27 + c2 * 18, 24 + r2 * 18, 7, 0, Math.PI * 2); ctx.fill();
    }
    rrect(fx - 42, 12, 84, 44, 8, null, '#9fd4ff', 3);
  }
  // championship banners
  const banners = [['GRANITE', '#e8002d'], ['GLORY', '#ffb703'], ['CURLING', '#0077ff'], ['FINAL', '#00c853']];
  banners.forEach(([word, col], i) => {
    const x = 215 + i * 285;
    ctx.fillStyle = col; ctx.fillRect(x - 118, 252, 236, 46);
    ctx.strokeStyle = '#0a1c38'; ctx.lineWidth = 5; ctx.strokeRect(x - 118, 252, 236, 46);
    text(word, x, 279, 27, '#ffffff');
  });
  // the ice sheet, bright and saturated so stones pop
  ctx.fillStyle = grad(0, 298, 0, H, [[0, '#dff7ff'], [0.35, '#ffffff'], [0.75, '#ffffff'], [1, '#dff3ff']]);
  ctx.fillRect(0, 298, W, H - 298);
  // pebbled ice sparkle
  seed = 991;
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W, y = 305 + rnd() * 405;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(120,200,255,0.55)';
    ctx.fillRect(x, y, 3.4, 2.2);
  }
  // lane lines: centre line, hog line, tee line, back line
  ctx.strokeStyle = '#0b3d91'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(30, 540); ctx.lineTo(1250, 500); ctx.stroke();
  ctx.strokeStyle = '#e8002d'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(395, 330); ctx.lineTo(415, 700); ctx.stroke();
  ctx.strokeStyle = '#0b3d91'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(HOUSE.x, 320); ctx.lineTo(HOUSE.x, 690); ctx.stroke();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1185, 330); ctx.lineTo(1195, 690); ctx.stroke();
  // saturated side boards framing the sheet, sponsor ticker below
  const boardCols = ['#e8002d', '#ffd23e', '#0077ff', '#00c853', '#ff6b00', '#00c2ff'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = boardCols[i];
    ctx.fillRect(0, 298 + i * 66, 26, 66);
    ctx.fillRect(W - 26, 298 + i * 66, 26, 66);
  }
  ctx.strokeStyle = '#0a1c38'; ctx.lineWidth = 4;
  ctx.strokeRect(0, 298, 26, 392); ctx.strokeRect(W - 26, 298, 26, 392);
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(0, 690, W, 30);
  const ads = ['ICE!', 'SWEEP!', 'BUTTON!', 'GRANITE!', 'GLORY!', 'HURRY HARD!'];
  ads.forEach((a, i) => text(a, 110 + i * 215, 706, 21, ['#ffffff', '#ffffff', '#ffffff'][i % 3]));
}

/* ---- the house: giant concentric target, readable at a glance ---- */
function drawHouse(pulse) {
  const cols = ['#0077ff', '#ffffff', '#e8002d', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    const r = RING[i] * (1 + (pulse || 0) * 0.012 * Math.sin(performance.now() / 280 - i));
    ellipse(HOUSE.x, HOUSE.y, r, r * 0.62, cols[i], '#06275e', 6);
  }
  ellipse(HOUSE.x, HOUSE.y, 13, 8, '#e8002d', '#06275e', 3);
  text('THE HOUSE', HOUSE.x, HOUSE.y + 112, 27, '#0b3d91');
}

/* ---- a granite stone: polished body, bold handle, hard outline ---- */
function drawStone(x, y, r, team, spin, lift) {
  const yy = y - (lift || 0);
  ellipse(x, y + r * 0.42, r * 1.02, r * 0.30, 'rgba(10,60,130,0.35)');
  const body = ctx.createRadialGradient(x - r * 0.35, yy - r * 0.45, r * 0.15, x, yy, r * 1.15);
  body.addColorStop(0, '#f4f7fa'); body.addColorStop(0.45, '#aeb9c6');
  body.addColorStop(0.8, '#5d6b7d'); body.addColorStop(1, '#33404f');
  ellipse(x, yy, r, r * 0.78, body, '#0a1c38', Math.max(4, r / 8));
  // speckled granite
  seed = Math.floor(x * 3 + y);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.82;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(20,35,60,0.6)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, yy + Math.sin(a) * d * 0.72, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // coloured band + handle, the team identity
  const col = team === 'red' ? '#e8002d' : '#ffb703';
  const dark = team === 'red' ? '#8f001b' : '#b57a00';
  ellipse(x, yy - r * 0.18, r * 0.72, r * 0.40, col, '#0a1c38', Math.max(3, r / 11));
  ctx.save();
  ctx.translate(x, yy - r * 0.30); ctx.rotate(spin || 0);
  rrect(-r * 0.52, -r * 0.16, r * 1.04, r * 0.32, r * 0.16, col, '#0a1c38', Math.max(3, r / 11));
  rrect(-r * 0.52, -r * 0.16, r * 0.30, r * 0.32, r * 0.14, dark);
  ctx.restore();
  ellipse(x - r * 0.38, yy - r * 0.52, r * 0.30, r * 0.13, 'rgba(255,255,255,0.85)');
}

/* ---- a curler: big, bold, readable silhouette ---- */
function drawCurler(x, y, s, kit, pose, t) {
  const bob = Math.sin(t * 6 + x) * 3 * s;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.lineCap = 'round';
  const skin = '#f2b183', dark = '#0a1c38';
  if (pose === 'sweep') {
    // leaning hard over the broom, legs driving
    ctx.strokeStyle = dark; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-34, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(26, -4); ctx.stroke();
    ctx.strokeStyle = kit; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(30, -108); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(24, -102); ctx.lineTo(66, -66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -96); ctx.lineTo(52, -44); ctx.stroke();
    // broom shaft + head on the ice
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(44, -92); ctx.lineTo(96, 6); ctx.stroke();
    rrect(66, -4, 62, 17, 6, '#ffd23e', dark, 4);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(42, -122, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = kit; ctx.beginPath(); ctx.arc(42, -130, 20, Math.PI, Math.PI * 2); ctx.fill();
    rrect(38, -136, 34, 9, 4, kit, dark, 3);
  } else if (pose === 'throw') {
    // deep lunge delivery, arm extended with the stone
    ctx.strokeStyle = dark; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(52, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(-72, -6); ctx.stroke();
    ctx.strokeStyle = kit; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(18, -104); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(14, -98); ctx.lineTo(78, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -92); ctx.lineTo(-38, -58); ctx.stroke();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(30, -120, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = kit; ctx.beginPath(); ctx.arc(30, -128, 20, Math.PI, Math.PI * 2); ctx.fill();
    rrect(26, -134, 34, 9, 4, kit, dark, 3);
  } else {
    // skip standing in the house, broom raised, calling the shot
    ctx.strokeStyle = dark; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(-20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(22, 0); ctx.stroke();
    ctx.strokeStyle = kit; ctx.lineWidth = 31;
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(2, -118); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(2, -110); ctx.lineTo(48, -150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -106); ctx.lineTo(-40, -76); ctx.stroke();
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(48, -196); ctx.lineTo(48, -96); ctx.stroke();
    rrect(20, -216, 56, 20, 6, '#ffd23e', dark, 4);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(4, -140, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = kit; ctx.beginPath(); ctx.arc(4, -148, 20, Math.PI, Math.PI * 2); ctx.fill();
    rrect(0, -154, 34, 9, 4, kit, dark, 3);
  }
  ctx.restore();
}

function iceSpray(x, y, n, t) {
  seed = Math.floor(t * 24) * 77 + Math.floor(x);
  for (let i = 0; i < n; i++) {
    const a = rr(-2.6, -0.4), d = rr(6, 74);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, rr(2, 5.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---- match state ---- */
const G = {
  phase: 'aim',           // aim | slide | ai | end | over
  stones: [],             // {x,y,vx,vy,team,spin}
  thrown: 0, end: 1, score: { red: 0, gold: 0 },
  aimY: HOUSE.y, power: 0.62, charging: false, sweep: 0,
  msg: 'AIM WITH MOUSE · HOLD CLICK FOR POWER · RELEASE TO THROW',
  t: 0, aiTimer: 0, lastScored: '',
};
function resetEnd() {
  G.stones = []; G.thrown = 0; G.phase = 'aim';
  G.msg = 'END ' + G.end + ' — YOUR STONE. FIND THE BUTTON!';
}
function distHouse(s) {
  const dx = s.x - HOUSE.x, dy = (s.y - HOUSE.y) / 0.62;
  return Math.hypot(dx, dy);
}
function throwStone(team, targetY, power) {
  const dx = HOUSE.x - HACK.x, dy = targetY - HACK.y;
  const len = Math.hypot(dx, dy);
  const speed = 265 + power * 330;
  G.stones.push({
    x: HACK.x, y: HACK.y, team, spin: team === 'red' ? 0.5 : -0.5,
    vx: dx / len * speed, vy: dy / len * speed, moving: true,
  });
  G.thrown++;
}
function stepPhysics(dt) {
  let anyMoving = false;
  for (const s of G.stones) {
    if (!s.moving) continue;
    anyMoving = true;
    const sp = Math.hypot(s.vx, s.vy);
    // curl: the stone bends as it slows; sweeping straightens + carries it
    const curl = (s.team === 'red' ? 1 : -1) * clamp(46 - sp * 0.09, 0, 30);
    s.vy += curl * dt * (1 - G.sweep * 0.75);
    const friction = 62 * (1 - G.sweep * 0.45);
    const ns = Math.max(0, sp - friction * dt);
    if (sp > 0) { s.vx *= ns / sp; s.vy *= ns / sp; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.spin += dt * 2.2;
    if (ns < 7 || s.x > 1245 || s.y < 318 || s.y > 688) {
      s.moving = false; s.vx = 0; s.vy = 0;
      if (s.x > 1220 || distHouse(s) > RING[0] + 60) s.out = true;
    }
  }
  // stone-on-stone collisions: takeouts are the soul of curling
  for (let i = 0; i < G.stones.length; i++) for (let j = i + 1; j < G.stones.length; j++) {
    const a = G.stones[i], b = G.stones[j];
    if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = (b.y - a.y) / 0.72, d = Math.hypot(dx, dy);
    if (d > 0 && d < STONE_R * 1.72) {
      const nx = dx / d, ny = dy / d;
      const push = (STONE_R * 1.72 - d) / 2;
      a.x -= nx * push; a.y -= ny * push * 0.72;
      b.x += nx * push; b.y += ny * push * 0.72;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel > 0) {
        a.vx -= rel * nx * 0.92; a.vy -= rel * ny * 0.92;
        b.vx += rel * nx * 0.98; b.vy += rel * ny * 0.98;
        a.moving = b.moving = true;
        G.msg = 'CRACK! GRANITE ON GRANITE!';
      }
    }
  }
  return anyMoving;
}
function scoreEnd() {
  const live = G.stones.filter(s => !s.out && distHouse(s) <= RING[0] + STONE_R);
  if (!live.length) { G.lastScored = 'BLANK END — NO STONE IN THE HOUSE'; return; }
  live.sort((a, b) => distHouse(a) - distHouse(b));
  const winner = live[0].team;
  const bestOpp = live.find(s => s.team !== winner);
  const limit = bestOpp ? distHouse(bestOpp) : Infinity;
  const pts = live.filter(s => s.team === winner && distHouse(s) < limit).length;
  G.score[winner] += pts;
  G.lastScored = (winner === 'red' ? 'YOU' : 'RIVAL') + ' SCORE ' + pts +
    (pts > 1 ? ' POINTS!' : ' POINT!');
}
function afterStone() {
  if (G.thrown >= 8) {
    scoreEnd();
    if (G.end >= 4) { G.phase = 'over'; }
    else { G.phase = 'end'; G.aiTimer = 2.6; }
    G.msg = G.lastScored;
    return;
  }
  if (G.thrown % 2 === 1) {           // rival answers
    G.phase = 'ai'; G.aiTimer = 1.1;
    G.msg = 'RIVAL SKIP TO PLAY…';
  } else {
    G.phase = 'aim';
    G.msg = 'YOUR STONE ' + (G.thrown / 2 + 1) + ' OF 4 — DRAW, GUARD OR TAKE OUT!';
  }
}
function aiThrow() {
  // the rival guards when ahead, attacks the button when behind
  const mine = G.stones.filter(s => !s.out && s.team === 'red')
    .sort((a, b) => distHouse(a) - distHouse(b))[0];
  let targetY = HOUSE.y + rr(-26, 26), power = rr(0.56, 0.66);
  if (mine && distHouse(mine) < 70) {          // takeout attempt
    targetY = mine.y + rr(-12, 12); power = rr(0.78, 0.9);
    G.msg = 'RIVAL CALLS THE TAKEOUT!';
  } else if (G.score.gold > G.score.red) {     // guard the house
    targetY = HOUSE.y + rr(-40, 40); power = rr(0.42, 0.5);
    G.msg = 'RIVAL DROPS A GUARD…';
  } else G.msg = 'RIVAL DRAWS TO THE BUTTON…';
  throwStone('gold', targetY, power);
  G.phase = 'slide';
}

/* ---- HUD: scoreboard, end, stones, power ---- */
function drawHUD() {
  rrect(24, 16, 470, 86, 16, 'rgba(255,255,255,0.96)', '#0a1c38', 4);
  text('YOU  ' + G.score.red, 128, 48, 40, '#ff3355');
  text('—', 248, 48, 40, '#ffffff');
  text(G.score.gold + '  RIVAL', 382, 48, 40, '#ffb703');
  text('END ' + Math.min(G.end, 4) + ' / 4', 128, 84, 22, '#ffffff');
  for (let i = 0; i < 8; i++) {
    const x = 232 + i * 30;
    ellipse(x, 84, 11, 8, i < G.thrown ? (i % 2 ? '#ffb703' : '#e8002d') : 'rgba(255,255,255,0.25)', '#0a1c38', 2);
  }
  rrect(180, 634, 920, 46, 14, 'rgba(255,255,255,0.96)', '#0a1c38', 3);
  text(G.msg, 640, 658, 24, '#ffffff');
  if (G.phase === 'aim') {
    rrect(60, 380, 34, 250, 12, 'rgba(255,255,255,0.92)', '#0a1c38', 3);
    const ph = 238 * G.power;
    ctx.fillStyle = grad(0, 618, 0, 392, [[0, '#06d6a0'], [0.6, '#ffd23e'], [1, '#e8002d']]);
    ctx.fillRect(66, 618 - ph, 22, ph);
    text('POWER', 77, 356, 19, '#ffffff');
  }
  if (G.phase === 'slide') {
    text(G.sweep > 0.1 ? 'SWEEPING! HURRY HARD!' : 'HOLD SPACE / CLICK TO SWEEP!',
      640, 150, 34, G.sweep > 0.1 ? '#ffd23e' : '#ffffff');
  }
}

/* ---- composed scenes (also the screenshot presets) ---- */
function sceneStones(list) { for (const [x, y, team, r] of list) drawStone(x, y, r || STONE_R, team, x * 0.01); }
function drawCover(t) {
  drawArena(t); drawHouse(1);
  sceneStones([
    [HOUSE.x - 18, HOUSE.y + 6, 'red', 40], [HOUSE.x + 92, HOUSE.y - 34, 'gold', 38],
    [HOUSE.x - 118, HOUSE.y + 44, 'gold', 36], [820, 520, 'red', 36],
    [640, 470, 'red', 34], [470, 560, 'gold', 34],
  ]);
  drawCurler(560, 560, 1.42, '#e8002d', 'sweep', t);
  drawCurler(700, 470, 1.3, '#e8002d', 'sweep', t + 2);
  iceSpray(680, 545, 26, t); iceSpray(820, 455, 20, t + 1);
  drawCurler(HOUSE.x + 173, HOUSE.y + 78, 1.18, '#ffb703', 'skip', t);
  drawCurler(215, 610, 1.48, '#e8002d', 'throw', t);
  drawStone(300, 566, 40, 'red', 0.4);
  text('GRANITE GLORY', 640, 118, 92, '#ffd23e');
  text('CHAMPIONSHIP CURLING', 640, 182, 44, '#ffffff');
  rrect(390, 596, 500, 52, 16, '#e8002d', '#0a1c38', 4);
  text('DRAW · GUARD · TAKE OUT · SWEEP!', 640, 623, 27, '#ffffff');
}
function drawThrow(t) {
  drawArena(t); drawHouse(1);
  sceneStones([[HOUSE.x + 40, HOUSE.y - 20, 'gold', 38], [HOUSE.x - 96, HOUSE.y + 40, 'gold', 36],
    [860, 430, 'gold', 34]]);
  // dotted aim line with curl bend
  for (let i = 0; i < 26; i++) {
    const p = i / 26;
    const x = lerp(HACK.x + 60, HOUSE.x - 10, p);
    const y = lerp(HACK.y - 6, HOUSE.y + 4, p) + Math.sin(p * Math.PI) * -34;
    ellipse(x, y, 9 - p * 3, 6 - p * 2, i % 2 ? '#e8002d' : '#ffffff', '#0a1c38', 2);
  }
  drawCurler(210, 618, 1.72, '#e8002d', 'throw', t);
  drawStone(312, 562, 46, 'red', 0.4);
  drawCurler(430, 600, 1.36, '#e8002d', 'sweep', t);
  drawCurler(540, 520, 1.24, '#e8002d', 'sweep', t + 1);
  drawCurler(HOUSE.x + 173, HOUSE.y + 82, 1.18, '#ffb703', 'skip', t);
  G.phase = 'aim'; G.power = 0.78; G.msg = 'RELEASE AT THE PERFECT WEIGHT…';
  drawHUD();
  text('THE DELIVERY', 640, 118, 64, '#ffffff');
}
function drawSweep(t) {
  drawArena(t); drawHouse(1);
  sceneStones([[HOUSE.x - 30, HOUSE.y + 10, 'gold', 38], [HOUSE.x + 105, HOUSE.y + 30, 'red', 36]]);
  // hero stone racing down the sheet, spray flying
  for (let i = 1; i <= 5; i++)
    ellipse(660 - i * 46, 540 - i * 7, 44 - i * 4, 30 - i * 3, 'rgba(160,220,255,' + (0.34 - i * 0.05) + ')');
  drawStone(660, 540, 58, 'red', t * 2);
  drawCurler(560, 585, 1.78, '#e8002d', 'sweep', t);
  drawCurler(790, 500, 1.62, '#e8002d', 'sweep', t + 2);
  iceSpray(700, 560, 44, t); iceSpray(880, 492, 36, t + 1);
  drawCurler(HOUSE.x + 173, HOUSE.y + 82, 1.18, '#e8002d', 'skip', t);
  G.phase = 'slide'; G.sweep = 1; G.msg = 'SWEEP! SWEEP! CARRY IT TO THE BUTTON!';
  drawHUD();
  text('HURRY HARD!', 640, 118, 72, '#ffd23e');
}
function drawVictory(t) {
  drawArena(t); drawHouse(1);
  sceneStones([
    [HOUSE.x, HOUSE.y, 'red', 48], [HOUSE.x - 78, HOUSE.y + 38, 'red', 40],
    [HOUSE.x + 84, HOUSE.y - 30, 'red', 40], [HOUSE.x + 150, HOUSE.y + 66, 'gold', 36],
    [HOUSE.x - 168, HOUSE.y - 44, 'gold', 36],
  ]);
  drawCurler(430, 600, 1.68, '#e8002d', 'skip', t);
  drawCurler(600, 620, 1.58, '#e8002d', 'skip', t + 1);
  drawCurler(760, 600, 1.68, '#e8002d', 'sweep', t);
  // confetti storm
  seed = 31337;
  for (let i = 0; i < 240; i++) {
    const x = rnd() * W, y = (rnd() * H + t * 130 * (0.5 + rnd())) % H;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rnd() * 6.28 + t * 3);
    ctx.fillStyle = ['#ffd23e', '#ff4d6d', '#3ee6ff', '#06d6a0', '#ffffff'][i % 5];
    ctx.fillRect(-7, -3, 14, 6); ctx.restore();
  }
  text('CHAMPIONS!', 640, 112, 88, '#ffd23e');
  rrect(340, 150, 600, 74, 18, 'rgba(255,255,255,0.97)', '#0a1c38', 5);
  text('YOU WIN 7 — 3 · THREE ON THE BUTTON!', 640, 188, 34, '#ffffff');
}
function drawGame(t) {
  drawArena(t); drawHouse(1);
  if (G.phase === 'aim') {
    for (let i = 0; i < 24; i++) {
      const p = i / 24;
      const x = lerp(HACK.x + 46, HOUSE.x, p);
      const y = lerp(HACK.y, G.aimY, p) + Math.sin(p * Math.PI) * -26;
      ellipse(x, y, 8 - p * 3, 5 - p * 2, i % 2 ? '#e8002d' : '#ffffff', '#0a1c38', 2);
    }
    drawCurler(205, 612, 1.45, '#e8002d', 'throw', t);
    drawStone(HACK.x + 58, HACK.y + 16, 40, 'red', 0.4);
  }
  for (const s of G.stones) if (!s.out) drawStone(s.x, s.y, STONE_R, s.team, s.spin);
  const moving = G.stones.find(s => s.moving);
  if (moving) {
    drawCurler(moving.x - 105, moving.y + 52, 1.25, moving.team === 'red' ? '#e8002d' : '#ffb703', 'sweep', t);
    drawCurler(moving.x + 118, moving.y - 26, 1.15, moving.team === 'red' ? '#e8002d' : '#ffb703', 'sweep', t + 2);
    if (G.sweep > 0.1) iceSpray(moving.x + 40, moving.y + 18, 30, t);
  }
  drawCurler(HOUSE.x + 173, HOUSE.y + 82, 1.05, '#ffb703', 'skip', t);
  drawHUD();
  if (G.phase === 'over') {
    ctx.fillStyle = 'rgba(4,18,48,0.55)'; ctx.fillRect(0, 0, W, H);
    const won = G.score.red > G.score.gold;
    text(won ? 'CHAMPIONS!' : G.score.red === G.score.gold ? 'DEAD HEAT!' : 'RIVAL TAKES IT',
      640, 300, 92, won ? '#ffd23e' : '#ffffff');
    text('FINAL  YOU ' + G.score.red + ' — ' + G.score.gold + ' RIVAL', 640, 392, 46, '#ffffff');
    text('CLICK TO PLAY AGAIN', 640, 470, 32, '#3ee6ff');
  }
  if (G.phase === 'end') text(G.lastScored, 640, 250, 58, '#ffd23e');
}

/* ---- input ---- */
let mouseDown = false;
cv.addEventListener('mousemove', e => {
  const r = cv.getBoundingClientRect();
  const y = (e.clientY - r.top) / r.height * H;
  G.aimY = clamp(y, 350, 640);
});
cv.addEventListener('mousedown', () => {
  mouseDown = true;
  if (G.phase === 'over') { G.score = { red: 0, gold: 0 }; G.end = 1; resetEnd(); return; }
  if (G.phase === 'aim') { G.charging = true; G.power = 0.25; }
});
addEventListener('mouseup', () => {
  mouseDown = false;
  if (G.phase === 'aim' && G.charging) {
    G.charging = false;
    throwStone('red', G.aimY, G.power);
    G.phase = 'slide';
    G.msg = 'STONE AWAY — SWEEP TO CARRY IT!';
  }
});
const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; });

/* ---- main loop ---- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  G.t += dt;
  if (SHOT === 'cover') drawCover(G.t);
  else if (SHOT === 'throw') drawThrow(G.t);
  else if (SHOT === 'sweep') drawSweep(G.t);
  else if (SHOT === 'victory') drawVictory(G.t);
  else {
    if (G.charging) G.power = clamp(G.power + dt * 0.85, 0.25, 1);
    G.sweep = (G.phase === 'slide' && (mouseDown || keys.Space)) ? 1 : Math.max(0, G.sweep - dt * 3);
    if (G.phase === 'slide' && !stepPhysics(dt)) afterStone();
    if (G.phase === 'ai') { G.aiTimer -= dt; if (G.aiTimer <= 0) aiThrow(); }
    if (G.phase === 'end') {
      G.aiTimer -= dt;
      if (G.aiTimer <= 0) { G.end++; resetEnd(); }
    }
    drawGame(G.t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
