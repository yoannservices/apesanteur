'use strict';
/* ===== Interface « plan d'ingénieur » : règle de vitesse, règle de propulsion, plan de ville, cotes autour de la voiture ===== */
window.createHUD = function () {
  const $ = id => document.getElementById(id);
  const sp = $('speedo'), tk = $('tank'), mn = $('mini'), co = $('cotes');
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const INK = '#e9ecef', PAPER = 'rgba(12,14,18,.62)', RED = '#e0786f';
  const SANS = "'Barlow Condensed','Arial Narrow',sans-serif", MONO = "'IBM Plex Mono',Consolas,monospace";
  function prep(c) {
    const w = c.width, h = c.height;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    c.width = w * DPR; c.height = h * DPR;
    const g = c.getContext('2d'); g.scale(DPR, DPR);
    return { g, w, h };
  }
  const S = prep(sp), T = prep(tk), Mi = prep(mn);

  // Règle de vitesse : graduations dessinées une fois, puis glissées sous le repère fixe
  const MAXK = 500, PPK = 1.1; // px par km/h
  let scaleBg = null;
  function buildScale() {
    const { h } = S, W = MAXK * PPK + 20, y1 = h - 4;
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * DPR); c.height = Math.ceil(h * DPR);
    const g = c.getContext('2d'); g.scale(DPR, DPR);
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, y1 + 0.5); g.lineTo(W, y1 + 0.5); g.stroke();
    for (let k = 0; k <= MAXK; k += 5) {
      const x = k * PPK + 0.5, big = k % 50 === 0, mid = k % 10 === 0;
      const len = big ? 26 : mid ? 14 : 7;
      g.lineWidth = big ? 1.6 : 1;
      g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y1 - len); g.stroke();
      if (big) { g.font = `600 14px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(String(k), x, y1 - len - 2); }
    }
    scaleBg = c;
  }
  buildScale();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildScale);

  let shownK = 0;
  function speedo(kmh, boost, mode, alt, dt) {
    shownK += (kmh - shownK) * Math.min(1, dt * 12);
    const { g, w, h } = S;
    g.clearRect(0, 0, w, h);
    g.fillStyle = PAPER; g.fillRect(0.5, 0.5, w - 1, h - 1);
    g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(0.5, 0.5, w - 1, h - 1);
    if (scaleBg) { // règle rognée dans le cadre (bords compris)
      g.save(); g.beginPath(); g.rect(4, 4, w - 8, h - 8); g.clip();
      g.drawImage(scaleBg, w / 2 - shownK * PPK, 0, scaleBg.width / DPR, scaleBg.height / DPR);
      g.restore();
    }
    // repère fixe, rouge
    g.strokeStyle = RED; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(w / 2 + 0.5, 34); g.lineTo(w / 2 + 0.5, h - 2); g.stroke();
    g.fillStyle = RED; g.beginPath(); g.moveTo(w / 2 - 5, 1); g.lineTo(w / 2 + 5, 1); g.lineTo(w / 2, 8); g.closePath(); g.fill();
    // lecture numérique
    g.fillStyle = INK; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.font = `600 30px ${SANS}`;
    const v = String(Math.round(Math.max(0, kmh)));
    g.fillText(v, 12, 28);
    const vw = g.measureText(v).width; // mesuré avant de changer de police
    g.font = `500 12px ${MONO}`; g.fillText('km/h', 12 + vw + 8, 28);
    g.textAlign = 'right';
    g.fillText(mode === 'VOL' ? `VOL ${Math.round(alt)} m` : mode, w - 12, 15);
    if (boost) { g.fillStyle = RED; g.fillText('BOOST', w - 12, 29); }
  }

  // Règle de propulsion : colonne hachurée, graduations à gauche, repère rouge au niveau
  let shownF = 100;
  function tank(fuel, using, recharging, accel, t, dt) {
    shownF += (fuel - shownF) * Math.min(1, dt * 10);
    const { g, w, h } = T;
    g.clearRect(0, 0, w, h);
    g.fillStyle = PAPER; g.fillRect(0.5, 0.5, w - 1, h - 1);
    g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(0.5, 0.5, w - 1, h - 1);
    const xa = 56, xb = 86, ya = 34, yb = h - 44;
    const yOf = p => yb - (yb - ya) * p / 100;
    const level = yOf(shownF), low = shownF < 20;
    // colonne : hachures sous le niveau (défilent quand on consomme)
    g.save();
    g.beginPath(); g.rect(xa, level, xb - xa, yb - level); g.clip();
    g.strokeStyle = INK; g.lineWidth = 0.8;
    const sh = using ? (t * 30) % 6 : 0;
    g.beginPath();
    for (let d = xa - (yb - ya) + sh; d < xb; d += 6) { g.moveTo(d, yb); g.lineTo(d + (yb - ya), ya); }
    g.stroke();
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(xa, ya, xb - xa, yb - ya);
    // graduations et chiffres
    g.lineWidth = 1; g.font = `500 11px ${MONO}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = INK;
    for (let p = 0; p <= 100; p += 5) {
      const y = yOf(p) + 0.5, big = p % 25 === 0;
      g.beginPath(); g.moveTo(xa - (big ? 10 : 5), y); g.lineTo(xa, y); g.stroke();
      if (big) g.fillText(String(p), xa - 13, y);
    }
    // repère de niveau, rouge ; clignote quand c'est bas
    if (!low || (t * 4) % 1 < 0.5) {
      g.strokeStyle = RED; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(xa - 14, level); g.lineTo(xb + 6, level); g.stroke();
      g.fillStyle = RED; g.beginPath(); g.moveTo(xb + 6, level - 4); g.lineTo(xb + 12, level); g.lineTo(xb + 6, level + 4); g.closePath(); g.fill();
    }
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = `500 10px ${MONO}`; g.fillText('PROPULSION', w / 2, h - 24);
    g.font = `600 17px ${SANS}`; g.fillText(Math.round(shownF) + ' %', w / 2, h - 7);
  }

  // Plan de ville, orienté sur la voiture, bord gradué (cap)
  function minimap(mapCanvas, MAP, x, z, heading, traffic) {
    const { g, w, h } = Mi;
    g.clearRect(0, 0, w, h);
    g.save();
    g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3, 0, Math.PI * 2); g.clip();
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    const scale = 0.45; // px par mètre
    g.translate(w / 2, h / 2);
    g.rotate(-heading);
    g.scale(scale / MAP.ppm, scale / MAP.ppm);
    g.globalAlpha = 0.85;
    g.drawImage(mapCanvas, -(x - MAP.x0) * MAP.ppm, -(z - MAP.z0) * MAP.ppm);
    g.globalAlpha = 1;
    g.fillStyle = INK;
    for (const c of traffic) { g.beginPath(); g.arc((c.x - x) * MAP.ppm, (c.z - z) * MAP.ppm, 4, 0, Math.PI * 2); g.fill(); }
    g.restore();
    // voiture au centre
    g.save(); g.translate(w / 2, h / 2);
    g.fillStyle = RED; g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 7); g.lineTo(0, 3); g.lineTo(-6, 7); g.closePath(); g.fill();
    g.restore();
    // bord : graduations tous les 10 degrés, cap tourné
    g.strokeStyle = INK; g.lineWidth = 1.2;
    g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3, 0, Math.PI * 2); g.stroke();
    for (let d = 0; d < 360; d += 10) {
      const a = (d * Math.PI / 180) - heading, big = d % 30 === 0, r1 = w / 2 - 3, r0 = r1 - (big ? 8 : 4);
      g.lineWidth = big ? 1.2 : 0.8;
      g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0); g.lineTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1); g.stroke();
    }
    // nord
    const na = -heading;
    g.fillStyle = RED; g.font = `600 14px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('N', w / 2 + Math.sin(na) * (w / 2 - 18), h / 2 - Math.cos(na) * (w / 2 - 18));
  }

  // Cotes autour de la voiture : coins de repère et cote horizontale, placés sur sa projection écran
  let coShown = false;
  function cotes(pos, camera, show) {
    if (!co) return;
    const v = show ? pos.clone().project(camera) : null;
    if (!v || v.z > 1 || v.z < -1) { if (coShown) { co.classList.add('hide'); coShown = false; } return; }
    const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
    const s = Math.max(64, Math.min(300, 1100 / Math.max(1, pos.distanceTo(camera.position))));
    co.style.width = co.style.height = s.toFixed(0) + 'px';
    co.style.transform = `translate(${(x - s / 2).toFixed(1)}px,${(y - s / 2).toFixed(1)}px)`;
    if (!coShown) { co.classList.remove('hide'); coShown = true; }
  }

  return { speedo, tank, minimap, cotes };
};
