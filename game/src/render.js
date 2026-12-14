// Canvas painting: dawn harbour, perahu, fisher, line, fish, HUD panels.
// Everything is drawn from code — the game ships no image files at all.
import { BAITS, DAY, GEAR, SPOTS, VIEW, clockText, rupiah } from './config.js';

const W = VIEW.w, H = VIEW.h, HORIZON = VIEW.horizon;
export const ROD_TIP = { x: 372, y: 286 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(16,12,34,0.82)'; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour || '#fff6e6';
  ctx.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawFish(ctx, x, y, len, fish, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0);
  const hgt = len * (fish.shape === 'deep' ? 0.52 : fish.shape === 'heavy' ? 0.46 : 0.34);
  if (fish.shape === 'ray') {
    ctx.fillStyle = fish.hue;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0); ctx.quadraticCurveTo(0, -hgt, len / 2, 0);
    ctx.quadraticCurveTo(0, hgt * 0.7, -len / 2, 0); ctx.fill();
    ctx.strokeStyle = fish.fin; ctx.lineWidth = Math.max(3, len * 0.03);
    ctx.beginPath(); ctx.moveTo(len / 2, 0);
    ctx.quadraticCurveTo(len * 0.85, hgt * 0.5, len * 1.05, hgt * 0.15); ctx.stroke();
  } else if (fish.shape === 'junk') {
    ctx.fillStyle = fish.hue; rr(ctx, -len / 2, -hgt / 2, len, hgt, hgt / 2); ctx.fill();
    ctx.strokeStyle = fish.fin; ctx.lineWidth = Math.max(3, len * 0.05);
    ctx.beginPath(); ctx.moveTo(-len * 0.1, -hgt / 2); ctx.lineTo(len * 0.18, 0);
    ctx.lineTo(-len * 0.1, hgt / 2); ctx.stroke();
  } else {
    // tail
    ctx.fillStyle = fish.fin;
    ctx.beginPath();
    ctx.moveTo(len * 0.34, 0); ctx.lineTo(len * 0.58, -hgt * 0.62);
    ctx.lineTo(len * 0.52, 0); ctx.lineTo(len * 0.58, hgt * 0.62); ctx.closePath(); ctx.fill();
    // body
    const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
    grad.addColorStop(0, fish.fin); grad.addColorStop(0.45, fish.hue); grad.addColorStop(1, '#fff3da');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(-len * 0.1, -hgt / 2, len * 0.38, -hgt * 0.16);
    ctx.quadraticCurveTo(len * 0.44, 0, len * 0.38, hgt * 0.16);
    ctx.quadraticCurveTo(-len * 0.1, hgt / 2, -len / 2, 0);
    ctx.fill();
    // dorsal fin + stripes for kerapu / baronang
    ctx.fillStyle = fish.fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.02, -hgt * 0.44); ctx.lineTo(len * 0.14, -hgt * 0.66);
    ctx.lineTo(len * 0.28, -hgt * 0.32); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,40,0.35)'; ctx.lineWidth = Math.max(2, len * 0.025);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.22 + i * len * 0.18, -hgt * 0.4);
      ctx.quadraticCurveTo(-len * 0.14 + i * len * 0.18, 0, -len * 0.22 + i * len * 0.18, hgt * 0.4);
      ctx.stroke();
    }
    // gill + eye
    ctx.beginPath(); ctx.arc(-len * 0.3, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.arc(-len * 0.38, -hgt * 0.12, Math.max(3, len * 0.035), 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-len * 0.395, -hgt * 0.16, Math.max(1.5, len * 0.014), 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawPerahu(ctx, x, y, s, hull, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  ctx.fillStyle = 'rgba(20,14,38,0.9)';
  ctx.beginPath(); // hull with raised bow, classic perahu silhouette
  ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, 22, 62, 0);
  ctx.lineTo(84, -26); ctx.lineTo(70, -30); ctx.lineTo(48, -8);
  ctx.lineTo(-52, -8); ctx.lineTo(-78, -24); ctx.closePath(); ctx.fill();
  ctx.fillRect(-3, -78, 5, 72);                       // mast
  ctx.beginPath();                                     // lateen sail
  ctx.moveTo(2, -76); ctx.lineTo(58, -14); ctx.lineTo(2, -14); ctx.closePath();
  ctx.fillStyle = hull; ctx.fill();
  ctx.fillStyle = 'rgba(255,190,90,0.95)';             // lantern
  ctx.beginPath(); ctx.arc(-58, -26, 5, 0, 7); ctx.fill();
  ctx.restore();
}

function drawHarbour(ctx, day, t) {
  const spot = SPOTS[day.spotIndex];
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(0.62, spot.sky[1]); sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HORIZON);
  // the one big visual moment: a huge dawn sun sitting on the water
  const sunX = 880, sunY = HORIZON - 6;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  glow.addColorStop(0, 'rgba(255,214,140,0.85)'); glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 360, 0, 720, HORIZON);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, 104, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 82, Math.PI, 0); ctx.fill();
  // cloud bands
  ctx.fillStyle = 'rgba(70,34,84,0.55)';
  [[120, 92, 330], [560, 64, 260], [980, 118, 300], [300, 168, 210]].forEach(([x, y, w]) => {
    rr(ctx, x, y, w, 17, 9); ctx.fill(); rr(ctx, x + 40, y + 18, w * 0.62, 12, 6); ctx.fill();
  });
  // gulls
  ctx.strokeStyle = 'rgba(30,18,48,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const gx = 180 + i * 150 + Math.sin(t * 0.7 + i) * 12, gy = 120 + (i % 3) * 42;
    ctx.beginPath();
    ctx.moveTo(gx - 16, gy); ctx.quadraticCurveTo(gx - 5, gy - 9, gx, gy);
    ctx.quadraticCurveTo(gx + 5, gy - 9, gx + 16, gy); ctx.stroke();
  }
  // volcano + headland silhouettes
  ctx.fillStyle = 'rgba(43,26,70,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON); ctx.lineTo(150, 300); ctx.lineTo(300, HORIZON); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(34,20,58,0.95)';
  ctx.beginPath();
  ctx.moveTo(1020, HORIZON); ctx.quadraticCurveTo(1150, 330, W, 386); ctx.lineTo(W, HORIZON);
  ctx.closePath(); ctx.fill();
  // water
  const sea = ctx.createLinearGradient(0, HORIZON, 0, H);
  sea.addColorStop(0, spot.water[0]); sea.addColorStop(1, spot.water[1]);
  ctx.fillStyle = sea; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 12 + i * 7.4;
    const wdt = 26 + i * 4.6, off = Math.sin(t * 2.2 + i * 1.7) * (6 + i * 0.5);
    ctx.fillStyle = 'rgba(255,196,110,' + (0.5 - i * 0.008) + ')';
    rr(ctx, sunX - wdt / 2 + off, y, wdt, 3.4, 2); ctx.fill();
  }
  // wave strokes
  ctx.strokeStyle = 'rgba(190,225,255,0.28)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const y = HORIZON + 26 + i * 13.5, x = ((i * 173 + t * (14 + i)) % (W + 160)) - 80;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y - 5, x + 52, y); ctx.stroke();
  }
  drawPerahu(ctx, 1085, HORIZON + 26, 0.95, 'rgba(255,226,180,0.92)', false);
  drawPerahu(ctx, 640, HORIZON + 8, 0.55, 'rgba(255,205,160,0.8)', true);
  if (spot.id === 'mangrove') drawMangroves(ctx);
  if (spot.id === 'reef') drawReef(ctx, t);
  drawPier(ctx);
}

function drawMangroves(ctx) {
  ctx.fillStyle = 'rgba(16,42,34,0.96)';
  for (let i = 0; i < 6; i++) {
    const x = 1010 + i * 46;
    ctx.beginPath(); ctx.arc(x, 392 - (i % 3) * 22, 44, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(16,42,34,0.96)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x - 18, 486); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x + 20, 490); ctx.stroke();
  }
}
function drawReef(ctx, t) {
  ctx.fillStyle = 'rgba(24,22,44,0.95)';
  [[980, 560, 130], [1120, 610, 170], [880, 640, 90]].forEach(([x, y, w]) => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 4, y - 42); ctx.lineTo(x + w / 5, y - 30);
    ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const y = 556 + i * 52 + Math.sin(t * 2 + i) * 3;
    ctx.beginPath(); ctx.moveTo(930 + i * 60, y);
    ctx.quadraticCurveTo(985 + i * 60, y - 10, 1040 + i * 60, y); ctx.stroke();
  }
}

function drawPier(ctx) {
  ctx.fillStyle = '#3a2748';
  ctx.fillRect(0, 492, 330, 20);
  ctx.fillStyle = '#2c1d3a';
  for (let i = 0; i < 5; i++) ctx.fillRect(22 + i * 72, 512, 16, 150);
  ctx.strokeStyle = 'rgba(255,205,150,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(8 + i * 48, 492); ctx.lineTo(8 + i * 48, 512); ctx.stroke(); }
  // crates, bucket, lantern on the pier
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(38, 448, 52, 44); ctx.fillRect(96, 462, 42, 30);
  ctx.strokeStyle = '#4a3018'; ctx.strokeRect(38, 448, 52, 44);
  ctx.fillStyle = '#b84a6e'; ctx.beginPath();
  ctx.moveTo(196, 492); ctx.lineTo(204, 452); ctx.lineTo(240, 452); ctx.lineTo(248, 492); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98c'; ctx.beginPath(); ctx.arc(310, 452, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c1d3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(310, 492); ctx.lineTo(310, 462); ctx.stroke();
  drawFisher(ctx);
}

function drawFisher(ctx) {
  // Silhouette angler with a conical cap, rod bent toward ROD_TIP.
  ctx.strokeStyle = '#1d1230'; ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(238, 492); ctx.lineTo(246, 428); ctx.stroke();   // legs
  ctx.beginPath(); ctx.moveTo(262, 492); ctx.lineTo(252, 428); ctx.stroke();
  ctx.lineWidth = 19;
  ctx.beginPath(); ctx.moveTo(249, 432); ctx.lineTo(262, 366); ctx.stroke();   // torso
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(262, 378); ctx.lineTo(312, 402); ctx.stroke();   // arms to rod
  ctx.beginPath(); ctx.moveTo(260, 390); ctx.lineTo(300, 420); ctx.stroke();
  ctx.fillStyle = '#1d1230';
  ctx.beginPath(); ctx.arc(266, 344, 17, 0, 7); ctx.fill();                    // head
  ctx.beginPath();                                                              // caping hat
  ctx.moveTo(226, 338); ctx.lineTo(268, 306); ctx.lineTo(312, 338); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#140c24'; ctx.lineWidth = 6;                               // rod
  ctx.beginPath(); ctx.moveTo(292, 428);
  ctx.quadraticCurveTo(340, 352, ROD_TIP.x, ROD_TIP.y); ctx.stroke();
  ctx.fillStyle = '#ffb26b';
  ctx.beginPath(); ctx.arc(306, 414, 8, 0, 7); ctx.fill();                      // reel
}

export function lineTo(ctx, x, y, sag, colour) {
  ctx.strokeStyle = colour || 'rgba(255,246,220,0.95)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
  ctx.quadraticCurveTo((ROD_TIP.x + x) / 2, (ROD_TIP.y + y) / 2 + sag, x, y);
  ctx.stroke();
}

function drawHud(ctx, day) {
  panel(ctx, 18, 16, 1244, 74);
  text(ctx, 'DAWNCATCH', 40, 42, 30, '#ffd98c');
  text(ctx, 'one dawn · one quota', 40, 70, 16, '#cbb8e8', 'left', 600);
  text(ctx, clockText(day.minute), 330, 44, 34, '#ffffff');
  text(ctx, 'market bell 11:00', 330, 72, 15, '#cbb8e8', 'left', 600);
  // quota bar
  const frac = Math.min(1, day.earned / DAY.quotaRupiah);
  text(ctx, 'QUOTA ' + rupiah(day.earned) + ' / ' + rupiah(DAY.quotaRupiah), 520, 36, 19, '#fff6e6');
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, 520, 52, 380, 20, 10); ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#7be495' : '#ffb26b'; rr(ctx, 520, 52, Math.max(14, 380 * frac), 20, 10); ctx.fill();
  text(ctx, '🐟 ' + day.log.length + ' caught', 946, 42, 26, '#ffffff');
  text(ctx, rupiah(day.money) + ' in pocket', 946, 70, 16, '#ffd98c', 'left', 600);
}

function drawBottomBar(ctx, day, hint) {
  panel(ctx, 18, 706, 1244, 78);
  SPOTS.forEach((s, i) => {
    const x = 36 + i * 252, active = i === day.spotIndex;
    ctx.fillStyle = active ? '#ffb26b' : 'rgba(255,255,255,0.10)';
    rr(ctx, x, 718, 238, 54, 12); ctx.fill();
    text(ctx, s.key + '  ' + s.name, x + 16, 737, 20, active ? '#2b1b3d' : '#fff6e6');
    const short = { pier: 'shallow, steady', mangrove: 'kakap country', reef: 'deep, big, violent' }[s.id];
    text(ctx, s.depth + ' · ' + short, x + 16, 758, 14, active ? '#5a3a52' : '#cbb8e8', 'left', 600);
  });
  const bait = BAITS[day.baitIndex];
  text(ctx, 'B  ' + bait.name + ' ×' + (bait.id === 'cacing' ? '∞' : day.baitStock[bait.id]), 812, 737, 19, '#ffd98c');
  text(ctx, bait.note.split('·')[0].trim(), 812, 758, 14, '#cbb8e8', 'left', 600);
  text(ctx, hint, 1252, 745, 17, '#ffffff', 'right');
}

export function drawTension(ctx, fight) {
  const x = 340, y = 112, w = 600, h = 44;
  panel(ctx, x - 18, y - 34, w + 36, h + 74);
  text(ctx, 'LINE TENSION', x, y - 14, 19, '#ffd98c');
  text(ctx, fight.surge > 0.55 ? 'IT RUNS — EASE OFF!' : 'HOLD TO REEL', x + w, y - 14, 19,
    fight.surge > 0.55 ? '#ff7b7b' : '#7be495', 'right');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3fae6a'); grad.addColorStop(0.55, '#f2c14e');
  grad.addColorStop(0.78, '#e4572e'); grad.addColorStop(1, '#c81f2e');
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
  ctx.fillStyle = grad; ctx.fillRect(x, y, w * Math.min(1, fight.tension), h);
  ctx.restore();
  const redX = x + w * (0.78 + fight.line * 0.07);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(redX - 2, y - 5, 4, h + 10);
  text(ctx, 'SNAP', redX, y + h + 18, 14, '#ff9b9b', 'center');
  // distance to pier
  text(ctx, 'FISH ' + Math.max(0, Math.round(fight.distance * 42)) + ' m OUT', x, y + h + 18, 16, '#fff6e6');
}

export function drawCastMeter(ctx, meter, ringCentre) {
  const x = 440, y = 616, w = 560, h = 34;
  panel(ctx, x - 18, y - 42, w + 36, h + 66);
  text(ctx, 'CAST — STOP IN THE GOLD RING', x + w / 2, y - 20, 20, '#ffd98c', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#ffd98c';
  rr(ctx, x + w * (ringCentre - 0.09), y, w * 0.18, h, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * meter - 4, y - 8, 8, h + 16);
}

export function drawCatchCard(ctx, entry, count) {
  panel(ctx, 340, 168, 600, 420, 'rgba(20,14,40,0.94)');
  text(ctx, 'CAUGHT!  #' + count, 640, 212, 34, '#7be495', 'center');
  drawFish(ctx, 640, 330, 380, entry, -0.06);
  text(ctx, entry.name.toUpperCase(), 640, 446, 52, '#ffffff', 'center');
  text(ctx, entry.latin + ' · ' + entry.spot + ' · ' + entry.time, 640, 486, 20, '#cbb8e8', 'center', 600);
  text(ctx, entry.kg.toFixed(1) + ' kg', 500, 540, 34, '#ffd98c', 'center');
  text(ctx, rupiah(entry.value), 790, 540, 34, '#7be495', 'center');
}

export function drawLogShop(ctx, day) {
  panel(ctx, 150, 116, 980, 566, 'rgba(18,12,38,0.95)');
  text(ctx, 'DAY LOG & WARUNG SHOP', 190, 156, 32, '#ffd98c');
  text(ctx, rupiah(day.money) + ' in pocket', 1090, 156, 20, '#ffffff', 'right');
  // log table
  text(ctx, 'TIME   FISH              KG       VALUE', 190, 198, 17, '#cbb8e8');
  const rows = day.log.slice(-8);
  if (!rows.length) text(ctx, 'No fish yet — the harbour is waiting.', 190, 240, 20, '#fff6e6');
  rows.forEach((c, i) => {
    const y = 232 + i * 38;
    drawFish(ctx, 232, y, 64, c, 0);
    text(ctx, c.time, 282, y, 19, '#cbb8e8');
    text(ctx, c.name, 368, y, 21, '#ffffff');
    text(ctx, c.kg.toFixed(1) + ' kg', 540, y, 19, '#ffd98c');
    text(ctx, rupiah(c.value), 660, y, 19, '#7be495');
  });
  const totalY = 232 + Math.max(1, rows.length) * 38 + 12;
  text(ctx, 'DAY WORTH SO FAR: ' + rupiah(day.earned) + '  ·  ' + day.log.length + ' fish counted',
    190, totalY, 22, '#ffd98c');
  // shop column
  const sx = 800;
  text(ctx, 'SPEND IT (keys 4–8)', sx, 198, 17, '#cbb8e8');
  BAITS.slice(1).forEach((b, i) => {
    const y = 240 + i * 64;
    ctx.fillStyle = 'rgba(255,255,255,0.09)'; rr(ctx, sx, y - 24, 300, 52, 10); ctx.fill();
    text(ctx, (4 + i) + '  ' + b.name + ' ×3', sx + 14, y - 6, 18, '#ffffff');
    text(ctx, rupiah(b.cost) + ' · stock ' + day.baitStock[b.id], sx + 14, y + 15, 14, '#ffd98c', 'left', 600);
  });
  GEAR.forEach((g, i) => {
    const y = 384 + i * 64, lvl = day.gear[g.id];
    ctx.fillStyle = 'rgba(255,255,255,0.09)'; rr(ctx, sx, y - 24, 300, 52, 10); ctx.fill();
    text(ctx, (6 + i) + '  ' + g.name + '  ' + '●'.repeat(lvl) + '○'.repeat(2 - lvl), sx + 14, y - 6, 18, '#ffffff');
    text(ctx, lvl >= 2 ? 'fully upgraded' : rupiah(g.prices[lvl + 1]) + ' · ' + g.note, sx + 14, y + 15, 14, '#ffd98c', 'left', 600);
  });
  text(ctx, 'S / ESC — back to the water', 640, 652, 18, '#cbb8e8', 'center', 600);
}

export function drawEnd(ctx, day, summary) {
  ctx.fillStyle = 'rgba(14,8,28,0.72)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 150, 700, 470, 'rgba(20,14,40,0.96)');
  text(ctx, summary.quotaMet ? 'QUOTA FILLED!' : 'THE BELL RINGS…', 640, 216, 54,
    summary.quotaMet ? '#7be495' : '#ffb26b', 'center');
  text(ctx, summary.quotaMet
    ? 'The warung buys the whole basket. Dawn well spent.'
    : 'Short of quota today — the harbour keeps its secrets.', 640, 262, 21, '#fff6e6', 'center', 600);
  if (summary.best) drawFish(ctx, 640, 352, 330, summary.best, -0.05);
  text(ctx, summary.caught + ' fish · ' + rupiah(summary.earned) + ' earned · ' + summary.casts + ' casts',
    640, 458, 27, '#ffffff', 'center');
  text(ctx, summary.snapped + ' lines snapped · ' + summary.escaped + ' fish escaped' +
    (summary.best ? ' · best: ' + summary.best.name + ' ' + summary.best.kg.toFixed(1) + ' kg' : ''),
    640, 498, 19, '#cbb8e8', 'center', 600);
  text(ctx, 'Press R for another dawn', 640, 560, 23, '#ffd98c', 'center');
}

// Main entry: game = { day, t, hint, meter, ring, bobber, fight, leapFish,
// catchEntry, shopOpen, summary }
export function render(ctx, game) {
  const { day, t } = game;
  drawHarbour(ctx, day, t);
  if (game.bobber) {
    const b = game.bobber;
    lineTo(ctx, b.x, b.y, game.fight ? 6 : 46);
    // ripples + bobber
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 4, 18 + i * 16 + Math.sin(t * 3 + i) * 3, 5 + i * 3, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x, b.y - 4, 10, Math.PI, 0); ctx.fill();
  }
  if (game.leapFish) {
    const f = game.leapFish;
    const mouth = -f.len * 0.49;
    lineTo(ctx, f.x + mouth * Math.cos(f.angle), f.y + mouth * Math.sin(f.angle), 4);
    // spray
    ctx.fillStyle = 'rgba(230,245,255,0.9)';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI, r = 40 + (i % 5) * 17;
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * r * 1.5, f.y + 66 - Math.sin(a) * r * 0.55, 3.4, 0, 7);
      ctx.fill();
    }
    drawFish(ctx, f.x, f.y, f.len, f.fish, f.angle);
  }
  if (game.title) {
    text(ctx, 'DAWNCATCH', 640, 196, 84, '#ffffff', 'center');
    text(ctx, 'Fill the ' + rupiah(DAY.quotaRupiah) + ' quota before the 11:00 market bell.',
      640, 250, 25, '#ffe9c4', 'center', 600);
  }
  if (game.message && !game.fight && !game.shopOpen && !game.catchEntry) {
    ctx.fillStyle = 'rgba(16,12,34,0.78)';
    const wdt = Math.max(340, game.message.length * 13.4);
    rr(ctx, 640 - wdt / 2, 96, wdt, 48, 14); ctx.fill();
    text(ctx, game.message, 640, 121, 23, '#fff6e6', 'center');
  }
  drawHud(ctx, day);
  if (game.meter !== null && game.meter !== undefined) drawCastMeter(ctx, game.meter, game.ring);
  if (game.fight) drawTension(ctx, game.fight);
  if (game.catchEntry) drawCatchCard(ctx, game.catchEntry, day.log.length);
  if (game.shopOpen) drawLogShop(ctx, day);
  if (game.summary) drawEnd(ctx, day, game.summary);
  drawBottomBar(ctx, day, game.hint || '');
}
