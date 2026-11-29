// Lantern Clash — everything drawn: night stage, the two fighters,
// health bars, banners and the title screen. One job: paint a match state.

import { GROUND_Y, MAX_HP, MAX_METER, ROUND_TIME, VIEW_H, VIEW_W } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawMatch(ctx, m, now) {
  ctx.save();
  if (m.shake > 0.5) ctx.translate((Math.random() - 0.5) * m.shake, (Math.random() - 0.5) * m.shake);
  drawStage(ctx, now);
  drawProjectiles(ctx, m);
  for (const f of m.fighters) drawFighter(ctx, f, m, now);
  drawParticles(ctx, m);
  drawFloaters(ctx, m);
  ctx.restore();
  drawHud(ctx, m);
  drawBanner(ctx, m);
  if (m.phase === 'title') drawTitle(ctx, m, now);
  if (m.phase === 'matchEnd') drawMatchEnd(ctx, m, now);
}

function drawStage(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#160b2e');
  sky.addColorStop(0.55, '#3a1550');
  sky.addColorStop(0.78, '#7a2d4d');
  sky.addColorStop(1, '#1c0f22');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Moon and stars.
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath(); ctx.arc(1050, 110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.beginPath(); ctx.arc(1032, 98, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d8';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + 41) % VIEW_W;
    const y = (i * 97 + 23) % 300;
    ctx.globalAlpha = 0.35 + ((i * 37) % 10) / 18;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;

  // Distant rooftops and a torii silhouette.
  ctx.fillStyle = '#221031';
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(180, 430); ctx.lineTo(360, 470); ctx.lineTo(520, 420);
  ctx.lineTo(760, 470); ctx.lineTo(980, 425); ctx.lineTo(1280, 470); ctx.lineTo(1280, 620);
  ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1238';
  ctx.fillRect(118, 380, 14, 90); ctx.fillRect(196, 380, 14, 90);
  ctx.fillRect(100, 372, 128, 12); ctx.fillRect(108, 348, 112, 10);

  // Paper lanterns strung across the stage, swaying gently.
  ctx.strokeStyle = '#5a2a4d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(640, 210, 1280, 150); ctx.stroke();
  const lanternColors = ['#ff5a3c', '#ffb02e', '#ff7a5c', '#ffc46b'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 60 + t * 1160;
    const y = 150 + Math.sin(t * Math.PI) * 52 + Math.sin(now / 900 + i) * 3;
    const c = lanternColors[i % 4];
    ctx.strokeStyle = '#5a2a4d';
    ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x, y + 8, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.85)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2d12';
    ctx.fillRect(x - 6, y - 12, 12, 4); ctx.fillRect(x - 6, y + 24, 12, 4);
  }

  // Wooden bridge floor.
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#5d3a20';
  for (let x = 0; x < VIEW_W; x += 86) ctx.fillRect(x, GROUND_Y, 78, 14);
  ctx.fillStyle = '#3a2110';
  for (let x = 0; x < VIEW_W; x += 86) ctx.fillRect(x + 78, GROUND_Y, 8, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,180,90,0.12)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 4);
}

function drawProjectiles(ctx, m) {
  for (const p of m.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    g.addColorStop(0, '#fff6c8');
    g.addColorStop(0.4, p.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    // Little lantern flame inside the fireball.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx, m) {
  for (const p of m.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const s of m.sparks) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = s.life / 6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * 6, s.y + Math.sin(a) * 6);
      ctx.lineTo(s.x + Math.cos(a) * 22, s.y + Math.sin(a) * 22);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, m) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px sans-serif';
  for (const f of m.floaters) {
    ctx.globalAlpha = Math.min(1, f.life / 20);
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// ---- fighters: original vector art, drawn from the fighter's state ----
function drawFighter(ctx, f, m, now) {
  const d = f.def;
  const dir = f.facing;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase) * d.walkBob : 0;
  const crouch = f.state === 'block' || f.state === 'blockstun' ? 10 : 0;
  const hitFlash = f.state === 'hit' && (f.stateT % 4 < 2);
  const ko = f.state === 'ko';

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();

  if (ko) {
    // Fallen on the bridge, stars circling.
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.translate(0, 26);
  } else {
    ctx.translate(0, -bob * 0.4 - crouch * 0.4);
  }

  const body = hitFlash ? '#ffffff' : d.color;
  const dark = hitFlash ? '#dddddd' : d.dark;
  const light = hitFlash ? '#ffffff' : d.light;

  if (f.def.id === 'ember') drawEmber(ctx, f, body, dark, light);
  else drawTide(ctx, f, body, dark, light);

  ctx.restore();

  // Attack limb reach cue: a translucent arc while an attack is active.
  if (f.state === 'attack' && f.attack !== 'special') {
    const move = { jab: 78, kick: 118 }[f.attack];
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(f.x, f.y - 80);
    ctx.arc(f.x, f.y - 80, move + 40, -0.5 * f.facing, 0.5 * f.facing, f.facing < 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawEmber(ctx, f, body, dark, light) {
  // Tail, sweeping behind.
  ctx.strokeStyle = dark; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.quadraticCurveTo(-52, -58 + Math.sin(f.walkPhase) * 4, -58, -30);
  ctx.stroke();
  ctx.strokeStyle = light; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-44, -46); ctx.quadraticCurveTo(-54, -44, -58, -30); ctx.stroke();

  // Legs.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
  ctx.strokeStyle = dark; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-6, -58); ctx.lineTo(-10 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -58); ctx.lineTo(12 - step, 0); ctx.stroke();

  // Body: a lantern-carrier's robe.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-20, -108); ctx.quadraticCurveTo(0, -122, 22, -106);
  ctx.lineTo(26, -52); ctx.quadraticCurveTo(0, -42, -24, -54);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.moveTo(-12, -104); ctx.quadraticCurveTo(0, -112, 14, -102);
  ctx.lineTo(12, -70); ctx.quadraticCurveTo(0, -64, -12, -72); ctx.closePath(); ctx.fill();

  // Arms: guard up, or extended on attack.
  const ext = attackExtension(f);
  ctx.strokeStyle = body; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -96); ctx.lineTo(26 + ext, -88 + (f.attack === 'kick' ? 26 : 0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -92); ctx.lineTo(20 + ext * 0.5, -70); ctx.stroke();
  // Fist.
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.arc(28 + ext, -88 + (f.attack === 'kick' ? 26 : 0), 8, 0, Math.PI * 2); ctx.fill();

  // Head with fox ears.
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(4, -128, 24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -142); ctx.lineTo(-20, -168); ctx.lineTo(-2, -150); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -146); ctx.lineTo(24, -168); ctx.lineTo(26, -142); ctx.closePath(); ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.moveTo(-12, -144); ctx.lineTo(-16, -160); ctx.lineTo(-5, -148); ctx.closePath(); ctx.fill();
  // Snout, eye, headband.
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.ellipse(22, -122, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a0b06';
  ctx.beginPath(); ctx.arc(12, -132, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(30, -124, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-18, -140); ctx.lineTo(24, -142); ctx.stroke();
}

function drawTide(ctx, f, body, dark, light) {
  // Long crane wing behind.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-14, -100);
  ctx.quadraticCurveTo(-58, -110, -64, -66);
  ctx.quadraticCurveTo(-40, -72, -18, -60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-20, -96); ctx.quadraticCurveTo(-50, -100, -56, -72);
  ctx.quadraticCurveTo(-38, -76, -20, -64); ctx.closePath(); ctx.fill();

  // Legs: one thin crane leg forward, one back.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 9 : 0;
  ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -56); ctx.lineTo(-8 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -56); ctx.lineTo(10 - step, 0); ctx.stroke();

  // Body: tall, slim, rain-blue robe.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-16, -112); ctx.quadraticCurveTo(0, -124, 18, -110);
  ctx.lineTo(20, -52); ctx.quadraticCurveTo(0, -44, -20, -54);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.moveTo(-10, -108); ctx.quadraticCurveTo(0, -116, 12, -106);
  ctx.lineTo(10, -66); ctx.quadraticCurveTo(0, -60, -10, -68); ctx.closePath(); ctx.fill();

  // Arms / wing-strike.
  const ext = attackExtension(f);
  ctx.strokeStyle = body; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, -100); ctx.lineTo(24 + ext, -92 + (f.attack === 'kick' ? 24 : 0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -94); ctx.lineTo(18 + ext * 0.5, -72); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(26 + ext, -92 + (f.attack === 'kick' ? 24 : 0), 7, 0, Math.PI * 2); ctx.fill();

  // Long neck and head with a beak.
  ctx.strokeStyle = body; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(2, -110); ctx.quadraticCurveTo(10, -132, 16, -146); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(18, -150, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath(); ctx.moveTo(28, -152); ctx.lineTo(52, -146); ctx.lineTo(28, -142); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#10202a';
  ctx.beginPath(); ctx.arc(22, -153, 3, 0, Math.PI * 2); ctx.fill();
  // Red crown crest.
  ctx.fillStyle = '#ff4d4d';
  ctx.beginPath(); ctx.ellipse(16, -162, 9, 5, -0.3, 0, Math.PI * 2); ctx.fill();
}

function attackExtension(f) {
  if (f.state !== 'attack') return 0;
  const t = f.stateT;
  if (f.attack === 'jab') return t > 6 && t < 14 ? 26 : 6;
  if (f.attack === 'kick') return t > 12 && t < 22 ? 34 : 8;
  if (f.attack === 'special') return t > 17 && t < 26 ? 14 : 0;
  return 0;
}

// ---- HUD ----
function drawHud(ctx, m) {
  const [a, b] = m.fighters;
  drawHealthBar(ctx, 40, 26, 480, a, false);
  drawHealthBar(ctx, VIEW_W - 520, 26, 480, b, true);
  // Timer.
  ctx.fillStyle = '#1c0f22';
  ctx.beginPath(); ctx.arc(VIEW_W / 2, 52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(m.timer / 60))), VIEW_W / 2, 63);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < a.roundsWon ? '#ffb02e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(66 + i * 26, 92, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < b.roundsWon ? '#ffb02e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(VIEW_W - 66 - i * 26, 92, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Names.
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = a.def.accent;
  ctx.fillText(`${a.def.name} — ${a.def.title}`, 40, 122);
  ctx.textAlign = 'right';
  ctx.fillStyle = b.def.accent;
  ctx.fillText(`${b.def.title} — ${b.def.name}`, VIEW_W - 40, 122);
  // Meter bars.
  drawMeter(ctx, 40, 132, 300, a);
  drawMeter(ctx, VIEW_W - 340, 132, 300, b);
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('LANTERN: P1 press H · P2 press / · ready at 30 meter', 40, 162);
  ctx.textAlign = 'right';
  ctx.fillText('LANTERN: P1 press H · P2 press / · ready at 30 meter', VIEW_W - 40, 162);
  // Controls reminder during a fight.
  if (m.phase === 'fight') {
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H lantern   |   P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · / lantern', VIEW_W / 2, VIEW_H - 12);
  }
}

function drawHealthBar(ctx, x, y, w, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x - 4, y - 4, w + 8, 30, 8); ctx.fill();
  const frac = Math.max(0, f.hp / MAX_HP);
  ctx.fillStyle = '#3a0d12';
  rr(ctx, x, y, w, 22, 6); ctx.fill();
  // Damage lag: pale bar drains toward the red one.
  ctx.fillStyle = '#ffe9a8';
  rr(ctx, x, y, w * frac, 22, 6); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, f.def.dark);
  grad.addColorStop(1, f.def.color);
  ctx.fillStyle = grad;
  rr(ctx, x, y, w * frac, 22, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 22, 6); ctx.stroke();
}

function drawMeter(ctx, x, y, w, f) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x - 2, y - 2, w + 4, 12, 6); ctx.fill();
  const frac = f.meter / MAX_METER;
  ctx.fillStyle = frac >= 0.3 ? '#ffb02e' : '#7a5a2e';
  rr(ctx, x, y, Math.max(0, w * frac), 8, 4); ctx.fill();
}

function drawBanner(ctx, m) {
  if (m.phase !== 'intro' && m.phase !== 'fight' && m.phase !== 'roundEnd') return;
  if (!m.banner) return;
  const show = m.phase === 'intro' || m.phase === 'roundEnd' || (m.phase === 'fight' && m.phaseT < 45);
  if (!show) return;
  ctx.save();
  ctx.textAlign = 'center';
  const big = m.banner === 'K.O.!' || m.banner === 'FIGHT!';
  ctx.font = `bold ${big ? 92 : 64}px sans-serif`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20,5,20,0.85)';
  ctx.strokeText(m.banner, VIEW_W / 2, 300);
  ctx.fillStyle = m.banner === 'K.O.!' ? '#ff3b30' : '#ffe9a8';
  ctx.fillText(m.banner, VIEW_W / 2, 300);
  if (m.bannerSub) {
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.strokeText(m.bannerSub, VIEW_W / 2, 344);
    ctx.fillText(m.bannerSub, VIEW_W / 2, 344);
  }
  ctx.restore();
}

function drawTitle(ctx, m, now) {
  ctx.fillStyle = 'rgba(10,4,20,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeStyle = 'rgba(20,5,20,0.9)';
  ctx.lineWidth = 12;
  ctx.strokeText('LANTERN CLASH', VIEW_W / 2, 190);
  ctx.fillText('LANTERN CLASH', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('EMBER the Fox Lantern  vs  TIDE the Crane of Rain', VIEW_W / 2, 240);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('Two fighters, one bridge, one lantern. First to 2 rounds wins.', VIEW_W / 2, 280);
  ctx.fillText('Jab is quick and short · Kick reaches further but recovers slow', VIEW_W / 2, 316);
  ctx.fillText('Lantern fireball flies the whole stage — it costs 30 meter', VIEW_W / 2, 344);

  // Control cards.
  ctx.font = 'bold 18px sans-serif';
  drawControlCard(ctx, 300, 390, 300, 130, 'PLAYER 1 — EMBER', ['A / D — move', 'W — jump · S — block', 'F — jab · G — kick · H — lantern']);
  drawControlCard(ctx, 680, 390, 300, 130, 'PLAYER 2 — TIDE', ['← / → — move', '↑ — jump · ↓ — block', ', — jab · . — kick · / — lantern']);

  // Blinking FIGHT button.
  const pulse = 0.75 + Math.sin(now / 300) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff7a2f';
  rr(ctx, VIEW_W / 2 - 130, 552, 260, 62, 12); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
  rr(ctx, VIEW_W / 2 - 130, 552, 260, 62, 12); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('▶  FIGHT', VIEW_W / 2, 593);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Click FIGHT or press Enter — M mutes sound', VIEW_W / 2, 648);
}

function drawControlCard(ctx, x, y, w, h, title, lines) {
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.5)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 28);
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 58 + i * 26));
}

function drawMatchEnd(ctx, m, now) {
  ctx.fillStyle = 'rgba(10,4,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 72px sans-serif';
  ctx.strokeStyle = 'rgba(20,5,20,0.9)';
  ctx.lineWidth = 10;
  ctx.strokeText(m.banner, VIEW_W / 2, 300);
  ctx.fillText(m.banner, VIEW_W / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(m.bannerSub, VIEW_W / 2, 350);
  const pulse = 0.75 + Math.sin(now / 300) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff7a2f';
  rr(ctx, VIEW_W / 2 - 130, 420, 260, 62, 12); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
  rr(ctx, VIEW_W / 2 - 130, 420, 260, 62, 12); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('↻  REMATCH', VIEW_W / 2, 461);
}
