// Summit Current fish art: each of the 12 species drawn from its own colours and marks.
// Grayling get the tall sail fin, kokanee the hooked jaw, char the pale spots on dark skin.

export function drawFish(ctx, sp, x, y, len, angle = 0, flip = 1) {
  const h = len * 0.30;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);

  // tail fin
  ctx.fillStyle = sp.band;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.62, -h * 0.72);
  ctx.lineTo(-len * 0.56, 0);
  ctx.lineTo(-len * 0.62, h * 0.72);
  ctx.closePath(); ctx.fill();

  // dorsal fin, a tall sail for the grayling
  const sail = sp.name.includes('Grayling') ? 1.9 : 1;
  ctx.fillStyle = sp.band;
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * (0.85 * sail), len * 0.20, -h * 0.40);
  ctx.closePath(); ctx.fill();

  // body with a two tone flank
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.55, sp.flank);
  grad.addColorStop(1, '#f7f3e3');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.30, -h * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.10, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.14, len * 0.30, h * 0.36);
  ctx.quadraticCurveTo(-len * 0.1, h * 0.62, -len * 0.46, 0);
  ctx.fill();

  // lateral band, the rainbow and golden trout signature
  ctx.strokeStyle = sp.band; ctx.lineWidth = Math.max(2, h * 0.14); ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, h * 0.02);
  ctx.quadraticCurveTo(0, -h * 0.08, len * 0.44, h * 0.04);
  ctx.stroke(); ctx.globalAlpha = 1;

  // spots in two staggered rows, pale on char, dark on trout
  ctx.fillStyle = sp.spots;
  for (let i = 0; i < 9; i++) {
    const sx = -len * 0.36 + i * len * 0.09;
    const sy = -h * 0.24 + (i % 2) * h * 0.20;
    ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.6, len * 0.022), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + len * 0.04, sy + h * 0.30, Math.max(1.3, len * 0.017), 0, Math.PI * 2); ctx.fill();
  }

  // pectoral fin and gill curve
  ctx.fillStyle = sp.band; ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.18);
  ctx.lineTo(len * 0.02, h * 0.55);
  ctx.lineTo(len * 0.30, h * 0.42);
  ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(30,40,35,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.30, 0, h * 0.38, -1.1, 1.1); ctx.stroke();

  // cutthroat slash and kokanee hooked jaw
  if (sp.name.includes('Cutthroat')) {
    ctx.strokeStyle = '#d64545'; ctx.lineWidth = Math.max(2.5, h * 0.10);
    ctx.beginPath(); ctx.moveTo(len * 0.34, h * 0.22); ctx.lineTo(len * 0.46, h * 0.34); ctx.stroke();
  }
  if (sp.name.includes('Kokanee')) {
    ctx.strokeStyle = sp.body; ctx.lineWidth = Math.max(3, h * 0.12);
    ctx.beginPath(); ctx.moveTo(len * 0.44, h * 0.18); ctx.quadraticCurveTo(len * 0.58, h * 0.10, len * 0.54, -h * 0.08); ctx.stroke();
  }

  // eye and mouth
  ctx.fillStyle = '#17201c';
  ctx.beginPath(); ctx.arc(len * 0.40, -h * 0.12, Math.max(2, len * 0.030), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.41, -h * 0.16, Math.max(1, len * 0.012), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,35,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(len * 0.52, h * 0.02); ctx.lineTo(len * 0.42, h * 0.08); ctx.stroke();

  ctx.restore();
}

// A shadow cruising under the surface, used while the fly drifts.
export function drawFishShadow(ctx, x, y, len, t) {
  ctx.save();
  ctx.globalAlpha = 0.30;
  ctx.fillStyle = '#0d3a4a';
  ctx.translate(x, y + Math.sin(t * 2 + x * 9) * 3);
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, len * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0); ctx.lineTo(-len * 0.64, -len * 0.16); ctx.lineTo(-len * 0.64, len * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
