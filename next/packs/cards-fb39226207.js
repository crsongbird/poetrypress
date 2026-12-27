
/* ==== cartomancyTable.js ==== */
const CRT_KIT = {};
const tobKit = CRT_KIT;

const TAU = Math.PI*2;
const tobDisc = (x, y, r) => (c, ox, oy) => { c.moveTo(x + ox + r, y + oy); c.arc(x + ox, y + oy, r, 0, TAU); };

const tobLocal = (L, rot, hgt) => { const c = Math.cos(rot), s = Math.sin(rot), dx = L.sx*hgt, dy = L.sy*hgt; return [dx*c + dy*s, -dx*s + dy*c]; };
const tobToward = (L, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [L.tx*c + L.ty*s, -L.tx*s + L.ty*c]; };
 
function tobMetal(ctx, x, y, r, M, L, rim = 0.1){
  const g = ctx.createRadialGradient(x + L.tx*r*0.45, y + L.ty*r*0.45, r*0.05, x, y, r*1.05);
  g.addColorStop(0, tobKit.css(tobKit.mix(M, [255,255,255], 0.35))); g.addColorStop(0.55, tobKit.css(M)); g.addColorStop(1, tobKit.css(tobKit.mix(M, [0,0,0], 0.5)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  const rg = ctx.createLinearGradient(x + L.tx*r, y + L.ty*r, x - L.tx*r, y - L.ty*r);
  rg.addColorStop(0, tobKit.css(tobKit.mix(M, [255,255,255], 0.5))); rg.addColorStop(0.5, tobKit.css(M)); rg.addColorStop(1, tobKit.css(tobKit.mix(M, [0,0,0], 0.55)));
  ctx.strokeStyle = rg; ctx.lineWidth = Math.max(cpx(0.6), r*rim); ctx.beginPath(); ctx.arc(x, y, r*(1 - rim/2), 0, TAU); ctx.stroke();
}
 
function tobGlint(ctx, x, y, r, a = 0.6, col = '255,250,238'){
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.3, `rgba(${col},${a*0.35})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r*2, r*2); ctx.restore();
}
const METALS = { brass: [196, 160, 88], silver: [200, 204, 210], pewter: [150, 154, 158], gold: [222, 180, 90], iron: [96, 98, 102], copper: [186, 112, 72] };



 
function tobCandle(ctx, { x, y, s, v }, L){
  const dish = s*0.5, cr = s*0.2, hgt = s*(1.1 + v.tall*1.3), wax = v.wax, R = Math.random;
  tobKit.shadow(ctx, tobDisc(x, y, dish), L.sx*s*0.04, L.sy*s*0.04, s*0.03, 0.45, 2);
  tobKit.shadow(ctx, tobDisc(x, y, cr*0.95), L.sx*hgt, L.sy*hgt, s*0.1, 0.3, 24);
  tobMetal(ctx, x, y, dish, METALS[v.dish], L, 0.14);

  ctx.fillStyle = tobKit.css(tobKit.mix(wax, [0,0,0], 0.08));
  for(let k = 0; k < v.drips; k++){ const a = R()*TAU, d = cr*(1.05 + R()*0.9); ctx.beginPath(); ctx.ellipse(x + Math.cos(a)*d, y + Math.sin(a)*d, cr*(0.18 + R()*0.22), cr*(0.12 + R()*0.15), a, 0, TAU); ctx.fill(); }

  ctx.fillStyle = tobKit.css(tobKit.mix(wax, [0,0,0], 0.2)); ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill();
  for(let k = 0; k < 3 + v.drips; k++){ const a = R()*TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a)*cr*0.98, y + Math.sin(a)*cr*0.98, cr*(0.12 + R()*0.16), 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(x + L.tx*cr*0.35, y + L.ty*cr*0.35, 0, x, y, cr);
  g.addColorStop(0, tobKit.css(tobKit.mix(wax, [255,255,255], 0.25))); g.addColorStop(1, tobKit.css(wax));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, cr*0.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = tobKit.css(tobKit.mix(wax, [0,0,0], 0.25), 0.5); ctx.lineWidth = Math.max(cpx(0.4), cr*0.05); ctx.beginPath(); ctx.arc(x, y, cr*0.62, 0, TAU); ctx.stroke();
  tobGlint(ctx, x + L.tx*cr*0.4, y + L.ty*cr*0.4, cr*0.35, 0.35);
  ctx.fillStyle = '#1a1612'; ctx.beginPath(); ctx.arc(x, y, Math.max(cpx(0.6), cr*0.08), 0, TAU); ctx.fill();
  if(v.lit){

    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const gl = ctx.createRadialGradient(x, y, 0, x, y, s*3.2); gl.addColorStop(0, 'rgba(255,190,110,0.32)'); gl.addColorStop(0.25, 'rgba(255,160,80,0.12)'); gl.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - s*3.2, y - s*3.2, s*6.4, s*6.4); ctx.restore();
    tobGlint(ctx, x, y, cr*0.75, 0.95, '255,236,190'); tobGlint(ctx, x, y, cr*0.25, 1, '255,255,250');
    if(v.moth) tobMoth(ctx, x + Math.cos(v.mothA)*s*0.95, y + Math.sin(v.mothA)*s*0.95, s*0.32, v.mothA + 1.2, L);
  } else {

    ctx.strokeStyle = 'rgba(210,210,210,0.22)'; ctx.lineWidth = Math.max(cpx(0.6), s*0.025); ctx.beginPath(); ctx.moveTo(x, y);
    let px = x, py = y, a = R()*TAU; for(let k = 0; k < 16; k++){ a += (R() - 0.5)*0.9; px += Math.cos(a)*s*0.09; py += Math.sin(a)*s*0.09; ctx.lineTo(px, py); } ctx.stroke();
  }
}
 
function tobMoth(ctx, x, y, s, rot, L){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.9);
  const wings = (c, ox, oy) => { for(const sg of [-1, 1]){ c.moveTo(ox, oy); c.ellipse(ox + sg*s*0.32, oy - s*0.05, s*0.34, s*0.22, sg*0.5, 0, TAU); c.moveTo(ox, oy); c.ellipse(ox + sg*s*0.24, oy + s*0.2, s*0.22, s*0.15, -sg*0.4, 0, TAU); } };
  tobKit.shadow(ctx, wings, dx, dy, s*0.15, 0.25, 0);
  ctx.fillStyle = 'rgba(150,132,108,0.95)'; ctx.beginPath(); wings(ctx, 0, 0); ctx.fill();
  ctx.fillStyle = 'rgba(90,76,60,0.6)'; for(const sg of [-1, 1]){ ctx.beginPath(); ctx.arc(sg*s*0.3, -s*0.06, s*0.06, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(70,58,46,0.9)'; ctx.lineWidth = Math.max(cpx(0.6), s*0.07); ctx.beginPath(); ctx.moveTo(0, -s*0.2); ctx.lineTo(0, s*0.28); ctx.stroke();
  ctx.lineWidth = Math.max(cpx(0.3), s*0.015); ctx.beginPath(); ctx.moveTo(0, -s*0.2); ctx.quadraticCurveTo(-s*0.1, -s*0.4, -s*0.22, -s*0.42); ctx.moveTo(0, -s*0.2); ctx.quadraticCurveTo(s*0.1, -s*0.4, s*0.22, -s*0.42); ctx.stroke();
  ctx.restore();
}
 
function tobCup(ctx, { x, y, s, v }, L){
  const sr = s*0.5, cr = s*0.33, hgt = s*0.42, P = v.ware, R = Math.random;
  const hx = x + Math.cos(v.h)*cr*1.2, hy = y + Math.sin(v.h)*cr*1.2;
  tobKit.shadow(ctx, tobDisc(x, y, sr), L.sx*s*0.03, L.sy*s*0.03, s*0.03, 0.4, 2);
  tobKit.shadow(ctx, (c, ox, oy) => { tobDisc(x, y, cr)(c, ox, oy); tobDisc(hx, hy, cr*0.24)(c, ox, oy); }, L.sx*hgt, L.sy*hgt, s*0.06, 0.32, 8);

  const sg = ctx.createRadialGradient(x + L.tx*sr*0.4, y + L.ty*sr*0.4, sr*0.1, x, y, sr);
  sg.addColorStop(0, tobKit.css(tobKit.mix(P, [255,255,255], 0.2))); sg.addColorStop(1, tobKit.css(tobKit.mix(P, [0,0,0], 0.18)));
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, sr, 0, TAU); ctx.fill();
  ctx.strokeStyle = tobKit.css(tobKit.mix(P, [0,0,0], 0.15), 0.6); ctx.lineWidth = Math.max(cpx(0.5), sr*0.02); ctx.beginPath(); ctx.arc(x, y, sr*0.7, 0, TAU); ctx.stroke();
  if(v.band){ ctx.strokeStyle = tobKit.css(v.band); ctx.lineWidth = Math.max(cpx(0.5), sr*0.03); ctx.beginPath(); ctx.arc(x, y, sr*0.92, 0, TAU); ctx.stroke(); }
  if(v.spoon){ const a = v.h + Math.PI*0.7, M = METALS.silver; ctx.strokeStyle = tobKit.css(M); ctx.lineWidth = Math.max(cpx(0.6), s*0.035); ctx.beginPath();
    ctx.moveTo(x + Math.cos(a)*sr*0.5, y + Math.sin(a)*sr*0.5); ctx.lineTo(x + Math.cos(a + 0.5)*sr*1.25, y + Math.sin(a + 0.5)*sr*1.25); ctx.stroke();
    ctx.fillStyle = tobKit.css(tobKit.mix(M, [255,255,255], 0.2)); ctx.beginPath(); ctx.ellipse(x + Math.cos(a)*sr*0.5, y + Math.sin(a)*sr*0.5, s*0.09, s*0.06, a + 0.5, 0, TAU); ctx.fill(); }

  ctx.strokeStyle = tobKit.css(tobKit.mix(P, [0,0,0], 0.08)); ctx.lineWidth = Math.max(cpx(0.8), cr*0.12); ctx.beginPath(); ctx.arc(hx, hy, cr*0.22, 0, TAU); ctx.stroke();

  const cg = ctx.createRadialGradient(x + L.tx*cr*0.5, y + L.ty*cr*0.5, cr*0.1, x, y, cr);
  cg.addColorStop(0, tobKit.css(tobKit.mix(P, [255,255,255], 0.3))); cg.addColorStop(1, tobKit.css(tobKit.mix(P, [0,0,0], 0.15)));
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill();
  const ir = cr*0.86;
  if(v.fill === 'leaves' || v.fill === 'empty'){

    const ig = ctx.createLinearGradient(x + L.tx*ir, y + L.ty*ir, x - L.tx*ir, y - L.ty*ir);
    ig.addColorStop(0, tobKit.css(tobKit.mix(P, [0,0,0], 0.3))); ig.addColorStop(0.6, tobKit.css(tobKit.mix(P, [0,0,0], 0.05))); ig.addColorStop(1, tobKit.css(tobKit.mix(P, [255,255,255], 0.1)));
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x, y, ir, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,70,30,0.18)'; ctx.beginPath(); ctx.arc(x, y, ir*0.55, 0, TAU); ctx.fill();
    if(v.fill === 'leaves'){

      ctx.fillStyle = 'rgba(46,32,18,0.85)';
      const leaf = (px, py) => { ctx.beginPath(); ctx.ellipse(px, py, ir*(0.025 + R()*0.03), ir*(0.012 + R()*0.015), R()*TAU, 0, TAU); ctx.fill(); };
      if(v.omen === 'moon') for(let k = 0; k < 40; k++){ const a = Math.PI*0.6 + R()*Math.PI*0.8, d = ir*(0.42 + (R() - 0.5)*0.12*Math.sin(a - Math.PI*0.6)*2); leaf(x + Math.cos(a)*d*0.9 + ir*0.05, y + Math.sin(a)*d*0.9); }
      else if(v.omen === 'ring') for(let k = 0; k < 40; k++){ const a = R()*TAU, d = ir*(0.4 + (R() - 0.5)*0.08); leaf(x + Math.cos(a)*d, y + Math.sin(a)*d); }
      else if(v.omen === 'ears') for(const sg of [-1, 1]) for(let k = 0; k < 18; k++){ const t = R(); leaf(x + sg*ir*(0.15 + t*0.18) + (R() - 0.5)*ir*0.05, y - ir*(0.05 + (1 - Math.abs(t - 0.5)*2)*0.4)); }
      else for(let c = 0; c < 4; c++){ const cx = x + (R() - 0.5)*ir*1.1, cy = y + (R() - 0.5)*ir*1.1; for(let k = 0; k < 8; k++) leaf(cx + (R() - 0.5)*ir*0.25, cy + (R() - 0.5)*ir*0.25); }
    }
  } else {

    const T = v.fill === 'coffee' ? [42, 26, 18] : [128, 70, 28], tg = ctx.createRadialGradient(x, y, 0, x, y, ir);
    tg.addColorStop(0, tobKit.css(T)); tg.addColorStop(1, tobKit.css(tobKit.mix(T, [0,0,0], 0.4)));
    ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(x, y, ir*0.96, 0, TAU); ctx.fill();
    ctx.strokeStyle = tobKit.css(tobKit.mix(T, [255,230,200], 0.35), 0.5); ctx.lineWidth = Math.max(cpx(0.4), ir*0.04); ctx.beginPath(); ctx.arc(x, y, ir*0.93, 0, TAU); ctx.stroke();
    tobGlint(ctx, x + L.tx*ir*0.45, y + L.ty*ir*0.45, ir*0.3, 0.5);
  }
  ctx.strokeStyle = tobKit.css(tobKit.mix(P, [255,255,255], 0.35)); ctx.lineWidth = Math.max(cpx(0.5), cr*0.07); ctx.beginPath(); ctx.arc(x, y, cr*0.93, 0, TAU); ctx.stroke();
  if(v.band){ ctx.strokeStyle = tobKit.css(v.band); ctx.lineWidth = Math.max(cpx(0.4), cr*0.035); ctx.beginPath(); ctx.arc(x, y, cr*0.99, 0, TAU); ctx.stroke(); }
  tobGlint(ctx, x + L.tx*cr*0.8, y + L.ty*cr*0.8, cr*0.25, 0.55);
}
 
function tobGlass(ctx, { x, y, s, v }, L){
  const fr = s*0.42, br = s*0.36, hgt = s*1.1, W = v.wine;
  tobKit.shadow(ctx, tobDisc(x, y, br), L.sx*hgt, L.sy*hgt, s*0.1, 0.16, 10);
  if(v.level > 0){ const cx = x + L.sx*hgt*0.8, cy = y + L.sy*hgt*0.8; ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, br*0.7); g.addColorStop(0, tobKit.css(tobKit.mix(W, [255,255,255], 0.2), 0.4)); g.addColorStop(1, tobKit.css(W, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - br, cy - br, br*2, br*2); ctx.restore(); }
  ctx.strokeStyle = 'rgba(235,240,245,0.35)'; ctx.lineWidth = Math.max(cpx(0.5), s*0.015); ctx.beginPath(); ctx.arc(x, y, fr, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(235,240,245,0.06)'; ctx.beginPath(); ctx.arc(x, y, br, 0, TAU); ctx.fill();
  if(v.level > 0){ const wr = br*(0.45 + v.level*0.45), g = ctx.createRadialGradient(x + L.tx*wr*0.3, y + L.ty*wr*0.3, 0, x, y, wr);
    g.addColorStop(0, tobKit.css(tobKit.mix(W, [255,220,220], 0.15), 0.9)); g.addColorStop(1, tobKit.css(tobKit.mix(W, [0,0,0], 0.45), 0.95));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, wr, 0, TAU); ctx.fill();
    ctx.strokeStyle = tobKit.css(tobKit.mix(W, [255,255,255], 0.4), 0.45); ctx.lineWidth = Math.max(cpx(0.4), wr*0.04); ctx.beginPath(); ctx.arc(x, y, wr*0.97, 0, TAU); ctx.stroke(); }
  else { ctx.strokeStyle = tobKit.css(W, 0.35); ctx.lineWidth = Math.max(cpx(0.4), br*0.04); ctx.beginPath(); ctx.arc(x, y, br*0.3, 0.3, TAU - 0.6); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(245,248,252,0.6)'; ctx.lineWidth = Math.max(cpx(0.5), s*0.02); ctx.beginPath(); ctx.arc(x, y, br, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(cpx(0.6), s*0.03); const la = Math.atan2(L.ty, L.tx); ctx.beginPath(); ctx.arc(x, y, br*0.97, la - 0.5, la + 0.5); ctx.stroke();
  tobGlint(ctx, x + L.tx*br*0.6, y + L.ty*br*0.6, br*0.22, 0.7);
}
 
function tobBall(ctx, { x, y, s, v }, L){
  const r = s*0.45, hgt = s*0.95, T = v.tint;
  tobKit.shadow(ctx, tobDisc(x, y, r*0.98), L.sx*hgt, L.sy*hgt, s*0.1, 0.32, 10);

  tobGlint(ctx, x + L.sx*hgt*0.85, y + L.sy*hgt*0.85, r*0.35, 0.55, '255,246,220');
  tobMetal(ctx, x, y, r*0.82, v.stand, L, 0.2);
  const g = ctx.createRadialGradient(x - L.tx*r*0.25, y - L.ty*r*0.25, r*0.1, x, y, r);
  g.addColorStop(0, tobKit.css(T, 0.18)); g.addColorStop(0.75, tobKit.css(tobKit.mix(T, [0,0,0], 0.15), 0.4)); g.addColorStop(1, tobKit.css(tobKit.mix(T, [0,0,0], 0.5), 0.75));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();

  ctx.strokeStyle = tobKit.css(tobKit.mix(T, [255,255,255], 0.6), 0.35); ctx.lineWidth = r*0.08; const la = Math.atan2(L.ty, L.tx);
  ctx.beginPath(); ctx.arc(x, y, r*0.72, la + Math.PI - 0.7, la + Math.PI + 0.7); ctx.stroke();
  if(v.mist){ ctx.save(); ctx.beginPath(); ctx.arc(x, y, r*0.9, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff';
    for(let k = 0; k < 7; k++){ const a = Math.random()*TAU, d = Math.random()*r*0.5; ctx.beginPath(); ctx.ellipse(x + Math.cos(a)*d, y + Math.sin(a)*d, r*0.35, r*0.12, a, 0, TAU); ctx.fill(); } ctx.restore(); }

  const wx = x + L.tx*r*0.45, wy = y + L.ty*r*0.45, q = r*0.13;
  ctx.fillStyle = 'rgba(255,252,240,0.8)'; for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) ctx.fillRect(wx + a*q*0.55 - q*0.45, wy + b*q*0.55 - q*0.45, q*0.9, q*0.9);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(cpx(0.4), r*0.02); ctx.beginPath(); ctx.arc(x, y, r*0.99, 0, TAU); ctx.stroke();
}
 
function tobQuartz(ctx, { x, y, s, v, rot }, L){
  const len = s*1.0, wd = s*0.3, T = v.tint, hgt = s*0.24;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const body = (c, ox, oy) => { c.moveTo(-len/2 + ox, -wd/2 + oy); c.lineTo(len*0.25 + ox, -wd/2 + oy); c.lineTo(len/2 + ox, oy); c.lineTo(len*0.25 + ox, wd/2 + oy); c.lineTo(-len/2 + ox, wd/2 + oy); c.closePath(); };
  const [dx, dy] = tobLocal(L, rot, hgt), [, ly] = tobToward(L, rot);
  tobKit.shadow(ctx, body, dx, dy, s*0.05, 0.3, 6);

  const faces = [[-wd/2, -wd*0.17, -0.8], [-wd*0.17, wd*0.17, 0], [wd*0.17, wd/2, 0.8]];
  for(const [y0, y1, ny] of faces){ const lit = 0.55 + 0.45*(ny ? -ny*ly : 0.3);
    ctx.fillStyle = tobKit.css(tobKit.mix(T, lit > 0.6 ? [255,255,255] : [0,0,0], Math.abs(lit - 0.6)*0.9), 0.62);
    ctx.beginPath(); ctx.moveTo(-len/2, y0); ctx.lineTo(len*0.25, y0); ctx.lineTo(len/2, 0); ctx.lineTo(len*0.25, y1); ctx.lineTo(-len/2, y1); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = tobKit.css(tobKit.mix(T, [255,255,255], 0.6), 0.6); ctx.lineWidth = Math.max(cpx(0.4), s*0.01); ctx.beginPath();
  for(const yy of [-wd*0.17, wd*0.17]){ ctx.moveTo(-len/2, yy); ctx.lineTo(len*0.25, yy); ctx.lineTo(len/2, 0); } ctx.moveTo(len*0.25, -wd/2); ctx.lineTo(len*0.25, wd/2); ctx.stroke();
  body(ctx, 0, 0); ctx.beginPath(); body(ctx, 0, 0); ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-len/2, -wd/2, len*0.08, wd);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; for(let k = 0; k < 3; k++){ const px = -len*0.3 + Math.random()*len*0.4; ctx.beginPath(); ctx.moveTo(px, -wd*0.3); ctx.lineTo(px + len*0.08, wd*0.25); ctx.stroke(); }
  ctx.restore();
  tobGlint(ctx, x + L.tx*s*0.12, y + L.ty*s*0.12, s*0.12, 0.6);
}
 
function tobDice(ctx, { x, y, s, v }, L){
  const d = s*0.34, R = Math.random, PIPS = { 1: [[0,0]], 2: [[-1,-1],[1,1]], 3: [[-1,-1],[0,0],[1,1]], 4: [[-1,-1],[1,-1],[-1,1],[1,1]], 5: [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]], 6: [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]] };
  const same = 1 + Math.floor(R()*6);
  for(let k = 0; k < v.n; k++){
    const px = x + (k - (v.n - 1)/2)*d*1.5 + (R() - 0.5)*d*0.6, py = y + (R() - 0.5)*d*1.4, rot = R()*TAU, val = v.doubles ? same : 1 + Math.floor(R()*6);
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    const sq = (c, ox, oy) => { c.moveTo(-d/2 + ox, -d/2 + oy); c.lineTo(d/2 + ox, -d/2 + oy); c.lineTo(d/2 + ox, d/2 + oy); c.lineTo(-d/2 + ox, d/2 + oy); c.closePath(); };
    const [dx, dy] = tobLocal(L, rot, d), [lx, ly] = tobToward(L, rot);
    tobKit.shadow(ctx, sq, dx, dy, d*0.12, 0.4, 6);
    const g = ctx.createLinearGradient(lx*d*0.6, ly*d*0.6, -lx*d*0.6, -ly*d*0.6);
    g.addColorStop(0, tobKit.css(tobKit.mix(v.col, [255,255,255], 0.25))); g.addColorStop(1, tobKit.css(tobKit.mix(v.col, [0,0,0], 0.25)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-d/2, -d/2, d, d, d*0.18) : sq(ctx, 0, 0); ctx.fill();
    ctx.fillStyle = tobKit.css(v.pip); ctx.strokeStyle = tobKit.css(v.pip); ctx.lineWidth = Math.max(cpx(0.5), d*0.06);
    if(v.elem){ tobKit.element(ctx, 0, 0, d*0.28, (val - 1) % 4, false); }
    else for(const [a, b] of PIPS[val]){ ctx.beginPath(); ctx.arc(a*d*0.26, b*d*0.26, d*0.075, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
 
function tobWatch(ctx, { x, y, s, v }, L){
  const r = s*0.42, M = METALS[v.metal];

  const a = v.a, bx = x + Math.cos(a)*r*1.12, by = y + Math.sin(a)*r*1.12, ex = bx + Math.cos(a + v.bend)*s*1.6, ey = by + Math.sin(a + v.bend)*s*1.6, cx = bx + Math.cos(a)*s*0.9, cy = by + Math.sin(a)*s*0.9;
  ctx.strokeStyle = tobKit.css(M); ctx.lineWidth = Math.max(cpx(0.5), s*0.02);
  for(let k = 0; k <= 26; k++){ const t = k/26, px = (1-t)*(1-t)*bx + 2*(1-t)*t*cx + t*t*ex, py = (1-t)*(1-t)*by + 2*(1-t)*t*cy + t*t*ey;
    ctx.strokeStyle = tobKit.css(tobKit.mix(M, k % 2 ? [0,0,0] : [255,255,255], 0.2)); ctx.beginPath(); ctx.ellipse(px, py, s*0.04, s*0.025, k % 2 ? a : a + Math.PI/2, 0, TAU); ctx.stroke(); }
  ctx.lineWidth = Math.max(cpx(0.6), s*0.04); ctx.beginPath(); ctx.moveTo(ex - Math.sin(a)*s*0.12, ey + Math.cos(a)*s*0.12); ctx.lineTo(ex + Math.sin(a)*s*0.12, ey - Math.cos(a)*s*0.12); ctx.stroke();
  if(v.lid){ const lx = x - Math.cos(a)*r*2.05, ly = y - Math.sin(a)*r*2.05;
    tobKit.shadow(ctx, tobDisc(lx, ly, r), L.sx*s*0.05, L.sy*s*0.05, s*0.04, 0.4, 2); tobMetal(ctx, lx, ly, r, M, L, 0.12);
    ctx.save(); ctx.translate(lx, ly); ctx.strokeStyle = tobKit.css(tobKit.mix(M, [0,0,0], 0.45), 0.7); ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = Math.max(cpx(0.4), r*0.03); tobKit.emblem(ctx, v.engraved, r*0.55); ctx.restore(); }
  tobKit.shadow(ctx, tobDisc(x, y, r), L.sx*s*0.1, L.sy*s*0.1, s*0.05, 0.42, 3);
  tobMetal(ctx, x, y, r, M, L, 0.14);
  ctx.strokeStyle = tobKit.css(M); ctx.lineWidth = Math.max(cpx(0.6), s*0.035); ctx.beginPath(); ctx.arc(x + Math.cos(a)*r*1.06, y + Math.sin(a)*r*1.06, s*0.06, 0, TAU); ctx.stroke();

  const fr = r*0.8; ctx.fillStyle = tobKit.css(v.dial); ctx.beginPath(); ctx.arc(x, y, fr, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI/2); ctx.strokeStyle = 'rgba(30,26,24,0.85)'; ctx.fillStyle = 'rgba(30,26,24,0.85)';
  for(let k = 0; k < 12; k++){ const q = k/12*TAU - Math.PI/2; ctx.lineWidth = Math.max(cpx(0.4), fr*(k % 3 ? 0.02 : 0.05)); ctx.beginPath(); ctx.moveTo(Math.cos(q)*fr*0.82, Math.sin(q)*fr*0.82); ctx.lineTo(Math.cos(q)*fr*0.94, Math.sin(q)*fr*0.94); ctx.stroke(); }
  ctx.font = `${fr*0.2}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for(const [k, t] of [[0, 'XII'], [3, 'III'], [6, 'VI'], [9, 'IX']]){ const q = k/12*TAU - Math.PI/2; ctx.fillText(t, Math.cos(q)*fr*0.62, Math.sin(q)*fr*0.62); }
  const [hh, mm] = v.time, ha = (hh % 12 + mm/60)/12*TAU - Math.PI/2, ma = mm/60*TAU - Math.PI/2;
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(cpx(0.6), fr*0.06); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha)*fr*0.48, Math.sin(ha)*fr*0.48); ctx.stroke();
  ctx.lineWidth = Math.max(cpx(0.5), fr*0.035); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ma)*fr*0.75, Math.sin(ma)*fr*0.75); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, fr*0.05, 0, TAU); ctx.fill(); ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = fr*0.06; const la = Math.atan2(L.ty, L.tx); ctx.beginPath(); ctx.arc(x, y, fr*0.88, la - 0.6, la + 0.4); ctx.stroke();
  tobGlint(ctx, x + L.tx*fr*0.4, y + L.ty*fr*0.4, fr*0.35, 0.35);
}
 
function tobRing(ctx, { x, y, s, v }, L){
  const r = s*0.32, t = s*0.11, M = METALS[v.metal];
  tobKit.shadow(ctx, (c, ox, oy) => { c.moveTo(x + ox + r + t/2, y + oy); c.arc(x + ox, y + oy, r + t/2, 0, TAU); c.moveTo(x + ox + r - t/2, y + oy); c.arc(x + ox, y + oy, r - t/2, 0, TAU, true); }, L.sx*s*0.12, L.sy*s*0.12, s*0.05, 0.42, 4);
  const g = ctx.createLinearGradient(x + L.tx*r, y + L.ty*r, x - L.tx*r, y - L.ty*r);
  g.addColorStop(0, tobKit.css(tobKit.mix(M, [255,255,255], 0.45))); g.addColorStop(0.5, tobKit.css(M)); g.addColorStop(1, tobKit.css(tobKit.mix(M, [0,0,0], 0.5)));
  ctx.strokeStyle = g; ctx.lineWidth = t; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = t*0.25; const la = Math.atan2(L.ty, L.tx); ctx.beginPath(); ctx.arc(x, y, r + t*0.15, la - 0.7, la + 0.7); ctx.stroke();
  if(v.stone){ const sx = x + Math.cos(v.a)*r, sy = y + Math.sin(v.a)*r, q = t*0.9;
    ctx.fillStyle = tobKit.css(M); ctx.beginPath(); ctx.arc(sx, sy, q*1.25, 0, TAU); ctx.fill();
    const sg = ctx.createRadialGradient(sx - L.tx*q*0.3, sy - L.ty*q*0.3, 0, sx, sy, q); sg.addColorStop(0, tobKit.css(tobKit.mix(v.stone, [255,255,255], 0.3))); sg.addColorStop(1, tobKit.css(tobKit.mix(v.stone, [0,0,0], 0.4)));
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, q, 0, TAU); ctx.fill(); tobGlint(ctx, sx + L.tx*q*0.4, sy + L.ty*q*0.4, q*0.5, 0.8); }
}
 
function tobHagstone(ctx, { x, y, s, v, rot }, L){
  const R = Math.random, n = 22, pts = [];
  for(let k = 0; k < n; k++){ const a = k/n*TAU, rr = s*0.42*(1 + 0.08*Math.sin(a*2 + v.ph) + 0.05*Math.sin(a*3 + v.ph*2)); pts.push([Math.cos(a)*rr, Math.sin(a)*rr*0.78]); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const hx = v.hx*s, hy = v.hy*s, hr = s*0.1;
  const shape = (c, ox, oy) => { pts.forEach(([px, py], i) => i ? c.lineTo(px + ox, py + oy) : c.moveTo(px + ox, py + oy)); c.closePath(); c.moveTo(hx + hr + ox, hy + oy); c.ellipse(hx + ox, hy + oy, hr, hr*0.8, 0, 0, TAU, true); };
  const [dx, dy] = tobLocal(L, rot, s*0.18), [lx, ly] = tobToward(L, rot);
  tobKit.shadow(ctx, shape, dx, dy, s*0.05, 0.42, 5);
  const g = ctx.createRadialGradient(lx*s*0.2, ly*s*0.2, s*0.05, 0, 0, s*0.5); g.addColorStop(0, tobKit.css(tobKit.mix(v.col, [255,255,255], 0.25))); g.addColorStop(1, tobKit.css(tobKit.mix(v.col, [0,0,0], 0.35)));
  ctx.fillStyle = g; ctx.beginPath(); shape(ctx, 0, 0); ctx.fill('nonzero');
  ctx.save(); ctx.beginPath(); shape(ctx, 0, 0); ctx.clip('nonzero');
  for(let k = 0; k < 60; k++){ ctx.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)'; ctx.fillRect((R() - 0.5)*s*0.9, (R() - 0.5)*s*0.7, s*0.012, s*0.012); }
  if(v.band){ ctx.strokeStyle = 'rgba(240,236,226,0.5)'; ctx.lineWidth = s*0.035; ctx.beginPath(); ctx.moveTo(-s*0.5, s*0.1); ctx.quadraticCurveTo(0, -s*0.05, s*0.5, s*0.15); ctx.stroke(); }
  ctx.restore();

  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = s*0.025; ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr*0.8, 0, Math.atan2(ly, lx) - 1.2, Math.atan2(ly, lx) + 1.2); ctx.stroke();
  ctx.restore();
}
 
function tobKey(ctx, { x, y, s, v, rot }, L){
  const len = s*1.1, M = METALS[v.metal], t = s*0.055;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.06), [lx, ly] = tobToward(L, rot);
  const bowX = -len/2 + s*0.14;
  const shape = (c, ox, oy) => { c.moveTo(bowX + s*0.16 + ox, oy); c.arc(bowX + ox, oy, s*0.16, 0, TAU); c.rect(bowX + s*0.12 + ox, -t/2 + oy, len*0.8, t); c.rect(len*0.38 + ox, oy, s*0.14, s*0.17); };
  tobKit.shadow(ctx, shape, dx, dy, s*0.03, 0.45, 3);
  const g = ctx.createLinearGradient(lx*s*0.3, ly*s*0.3, -lx*s*0.3, -ly*s*0.3); g.addColorStop(0, tobKit.css(tobKit.mix(M, [255,255,255], 0.35))); g.addColorStop(1, tobKit.css(tobKit.mix(M, [0,0,0], 0.35)));
  ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = s*0.06;
  if(v.trefoil) for(const a of [0, 2.1, -2.1]){ ctx.beginPath(); ctx.arc(bowX + Math.cos(a + Math.PI)*s*0.08, Math.sin(a + Math.PI)*s*0.08, s*0.08, 0, TAU); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(bowX, 0, s*0.12, 0, TAU); ctx.stroke(); }
  ctx.fillRect(bowX + s*0.12, -t/2, len*0.8, t); ctx.fillRect(bowX + s*0.25, -t*0.9, s*0.04, t*1.8);
  ctx.beginPath(); ctx.rect(len*0.38, 0, s*0.14, s*0.17); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(len*0.38 + s*0.04, s*0.08, s*0.03, s*0.09); ctx.fillRect(len*0.38 + s*0.09, s*0.04, s*0.025, s*0.13);
  if(v.metal === 'iron'){ ctx.fillStyle = 'rgba(140,70,30,0.35)'; for(let k = 0; k < 10; k++) ctx.fillRect(bowX + Math.random()*len*0.8, (Math.random() - 0.5)*t, s*0.03, s*0.02); }
  ctx.restore();
}
 
function tobFeather(ctx, { x, y, s, v, rot }, L){
  const len = s*1.3, R = Math.random;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.04);
  const ax = t => -len/2 + t*len, ay = t => -Math.sin(t*Math.PI)*len*0.08*v.curve, half = t => len*0.13*Math.pow(Math.sin(Math.min(1, t*1.15)*Math.PI*0.95), 0.6)*(t < 0.2 ? t/0.2 : 1);
  tobKit.shadow(ctx, (c, ox, oy) => { c.moveTo(ax(0.15) + ox, ay(0.15) + oy); for(let k = 0; k <= 20; k++){ const t = 0.15 + k/20*0.85; c.lineTo(ax(t) + ox, ay(t) - half(t) + oy); } for(let k = 20; k >= 0; k--){ const t = 0.15 + k/20*0.85; c.lineTo(ax(t) + ox, ay(t) + half(t)*0.8 + oy); } c.closePath(); }, dx, dy, s*0.03, 0.28, 2);
  ctx.lineWidth = Math.max(cpx(0.4), s*0.008);
  for(let k = 0; k < 140; k++){ const t = 0.12 + k/140*0.88, side = k % 2 ? 1 : -1;
    if(v.split && Math.abs(t - v.split) < 0.02 && side > 0) continue;
    const band = v.bars ? (Math.sin(t*v.bars*Math.PI) > 0.3 ? 0.35 : 0) : 0, base = v.robin && t < 0.55 ? [200, 96, 50] : v.col;
    ctx.strokeStyle = tobKit.css(tobKit.mix(base, [0,0,0], band + (R() - 0.5)*0.1), 0.85);
    const hw = half(t)*(side > 0 ? 1 : 0.8), px = ax(t), py = ay(t), ang = side*(Math.PI/2 - 0.55);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + Math.cos(ang - side*0.2)*hw*0.5, py + side*hw*0.55, px + Math.cos(ang)*hw*0.45 + hw*0.35, py + side*hw); ctx.stroke(); }

  ctx.strokeStyle = tobKit.css(tobKit.mix(v.col, [255,255,255], 0.4), 0.35); for(let k = 0; k < 20; k++){ const t = 0.05 + R()*0.12; ctx.beginPath(); ctx.moveTo(ax(t), ay(t)); ctx.lineTo(ax(t) + (R() - 0.3)*s*0.1, ay(t) + (R() - 0.5)*s*0.18); ctx.stroke(); }
  ctx.strokeStyle = tobKit.css(tobKit.mix(v.col, [255,255,255], 0.55)); ctx.lineWidth = Math.max(cpx(0.5), s*0.018); ctx.beginPath(); ctx.moveTo(ax(0), ay(0));
  for(let k = 1; k <= 20; k++) ctx.lineTo(ax(k/20), ay(k/20)); ctx.stroke();
  ctx.restore();
}
 
function tobLetter(ctx, { x, y, s, v, rot }, L){
  const W = s*1.2, H = s*0.82, P = v.paper, R = Math.random;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.04), [lx, ly] = tobToward(L, rot);
  tobKit.shadow(ctx, (c, ox, oy) => c.rect(-W/2 + ox, -H/2 + oy, W, H), dx, dy, s*0.04, 0.35, 2);
  const g = ctx.createLinearGradient(lx*W*0.5, ly*H*0.5, -lx*W*0.5, -ly*H*0.5); g.addColorStop(0, tobKit.css(tobKit.mix(P, [255,255,255], 0.1))); g.addColorStop(1, tobKit.css(tobKit.mix(P, [0,0,0], 0.1)));
  ctx.fillStyle = g; ctx.fillRect(-W/2, -H/2, W, H);
  if(v.open){

    for(const f of [-1/6, 1/6]){ ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(-W/2, f*H*2 - H*0.01, W, H*0.012); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-W/2, f*H*2 + H*0.004, W, H*0.008); }
    ctx.strokeStyle = tobKit.css(v.ink, 0.6); ctx.lineWidth = Math.max(cpx(0.4), s*0.008);
    for(let row = 0; row < 9; row++){ const yy = -H*0.38 + row*H*0.09; let px = -W*0.4 + (row ? 0 : W*0.1); const end = W*(0.25 + R()*0.15);
      ctx.beginPath(); ctx.moveTo(px, yy); while(px < end){ const wl = s*(0.03 + R()*0.08); for(let k = 0; k < 4; k++){ px += wl/4; ctx.lineTo(px, yy + Math.sin(k*2.3 + px)*s*0.012); } px += s*0.025; ctx.moveTo(px, yy); } ctx.stroke(); }
  } else {

    ctx.strokeStyle = tobKit.css(tobKit.mix(P, [0,0,0], 0.2), 0.6); ctx.lineWidth = Math.max(cpx(0.4), s*0.008); ctx.beginPath();
    ctx.moveTo(-W/2, -H/2); ctx.lineTo(0, H*0.08); ctx.lineTo(W/2, -H/2); ctx.moveTo(-W/2, H/2); ctx.lineTo(-W*0.1, -H*0.02); ctx.moveTo(W/2, H/2); ctx.lineTo(W*0.1, -H*0.02); ctx.stroke();
    const wr = s*0.11, sx = 0, sy = H*0.06;
    tobKit.shadow(ctx, tobDisc(sx, sy, wr), dx*2, dy*2, wr*0.3, 0.4, 2);
    ctx.fillStyle = tobKit.css(v.wax); ctx.beginPath(); for(let k = 0; k <= 16; k++){ const a = k/16*TAU, rr = wr*(1 + (R() - 0.5)*0.25); k ? ctx.lineTo(sx + Math.cos(a)*rr, sy + Math.sin(a)*rr) : ctx.moveTo(sx + Math.cos(a)*rr, sy + Math.sin(a)*rr); } ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(sx, sy); ctx.strokeStyle = tobKit.css(tobKit.mix(v.wax, [0,0,0], 0.35)); ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = Math.max(cpx(0.4), wr*0.1); tobKit.emblem(ctx, v.seal, wr*0.65); ctx.restore();
    tobGlint(ctx, sx + lx*wr*0.4, sy + ly*wr*0.4, wr*0.5, 0.5);
  }
  ctx.restore();
}
 
function tobPetals(ctx, { x, y, s, v }, L){
  const R = Math.random;
  for(let k = 0; k < v.n; k++){ const px = x + (R() - 0.5)*s*0.9, py = y + (R() - 0.5)*s*0.9, rot = R()*TAU, q = s*(0.13 + R()*0.08)*(v.leaf ? 2.4 : 1);
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    const petal = (c, ox, oy) => { c.moveTo(ox, -q + oy); c.bezierCurveTo(q*0.9 + ox, -q*0.7 + oy, q*0.7 + ox, q*0.8 + oy, ox, q*(v.leaf ? 1 : 0.6) + oy); c.bezierCurveTo(-q*0.7 + ox, q*0.8 + oy, -q*0.9 + ox, -q*0.7 + oy, ox, -q + oy); };
    const [dx, dy] = tobLocal(L, rot, s*0.03); tobKit.shadow(ctx, petal, dx, dy, q*0.2, 0.25, 2);
    const g = ctx.createLinearGradient(0, -q, 0, q); g.addColorStop(0, tobKit.css(tobKit.mix(v.col, [255,255,255], 0.15))); g.addColorStop(1, tobKit.css(tobKit.mix(v.col, [0,0,0], 0.3)));
    ctx.fillStyle = g; ctx.beginPath(); petal(ctx, 0, 0); ctx.fill();
    ctx.strokeStyle = tobKit.css(tobKit.mix(v.col, v.leaf ? [0,0,0] : [255,255,255], 0.25), 0.5); ctx.lineWidth = Math.max(cpx(0.3), q*0.04); ctx.beginPath(); ctx.moveTo(0, -q*0.9); ctx.lineTo(0, q*0.7);
    if(v.leaf) for(let j = -3; j <= 3; j++){ ctx.moveTo(0, j*q*0.22); ctx.lineTo(q*0.45, j*q*0.22 - q*0.2); ctx.moveTo(0, j*q*0.22); ctx.lineTo(-q*0.45, j*q*0.22 - q*0.2); }
    ctx.stroke(); ctx.restore();
    if(v.leaf) break; }
}
 
function tobMatches(ctx, { x, y, s, v }, L){
  const R = Math.random;
  for(let k = 0; k < v.n; k++){ const px = x + (R() - 0.5)*s*0.6, py = y + (R() - 0.5)*s*0.6, rot = R()*TAU, len = s*0.55, t = s*0.035, burnt = k < v.burnt;
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    const [dx, dy] = tobLocal(L, rot, t*1.2); tobKit.shadow(ctx, (c, ox, oy) => c.rect(-len/2 + ox, -t/2 + oy, len, t), dx, dy, t*0.6, 0.35, 2);
    ctx.fillStyle = 'rgb(214,184,130)'; ctx.fillRect(-len/2, -t/2, len*(burnt ? 0.6 : 1), t);
    if(burnt){ ctx.strokeStyle = 'rgb(40,32,28)'; ctx.lineWidth = t*0.8; ctx.beginPath(); ctx.moveTo(len*0.1, 0); ctx.quadraticCurveTo(len*0.3, -t*1.5, len*0.42, t*0.5); ctx.stroke(); }
    else { ctx.fillStyle = tobKit.css(v.head); ctx.beginPath(); ctx.ellipse(len/2, 0, t*1.1, t*0.8, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); }
}
 
function tobStain(ctx, { x, y, s, v }){
  ctx.strokeStyle = tobKit.css(v.col, 0.22); ctx.lineWidth = s*0.035;
  for(let k = 0; k < v.n; k++){ const ox = (k ? (Math.random() - 0.5)*s*0.5 : 0), oy = (k ? (Math.random() - 0.5)*s*0.5 : 0), a0 = Math.random()*TAU;
    ctx.beginPath(); ctx.arc(x + ox, y + oy, s*0.32, a0, a0 + TAU*(0.6 + Math.random()*0.4)); ctx.stroke(); }
  ctx.fillStyle = tobKit.css(v.col, 0.05); ctx.beginPath(); ctx.arc(x, y, s*0.32, 0, TAU); ctx.fill();
}
 
function tobScore(ctx, { x, y, s, v, rot }, L){
  const W = s*0.85, H = s*1.25, R = Math.random;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.03);
  tobKit.shadow(ctx, (c, ox, oy) => c.rect(-W/2 + ox, -H/2 + oy, W, H), dx, dy, s*0.04, 0.32, 2);
  ctx.fillStyle = 'rgb(238,232,214)'; ctx.fillRect(-W/2, -H/2, W, H);
  ctx.strokeStyle = 'rgba(80,110,150,0.35)'; ctx.lineWidth = Math.max(cpx(0.4), s*0.006);
  for(let k = 1; k < 12; k++){ ctx.beginPath(); ctx.moveTo(-W/2, -H/2 + k*H/12); ctx.lineTo(W/2, -H/2 + k*H/12); ctx.stroke(); }
  const cols = v.heads.length, cw = W/cols;
  ctx.strokeStyle = 'rgba(160,60,60,0.35)'; for(let c = 1; c < cols; c++){ ctx.beginPath(); ctx.moveTo(-W/2 + c*cw, -H/2); ctx.lineTo(-W/2 + c*cw, H/2); ctx.stroke(); }
  ctx.fillStyle = 'rgba(50,46,44,0.85)'; ctx.strokeStyle = 'rgba(50,46,44,0.75)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  v.heads.forEach((hd, c) => { const hx = -W/2 + (c + 0.5)*cw, hy = -H/2 + H/24;
    if(hd.startsWith('emblem:')){ ctx.save(); ctx.translate(hx, hy); ctx.lineWidth = Math.max(cpx(0.4), s*0.008); tobKit.emblem(ctx, hd.slice(7), H*0.04); ctx.restore(); }
    else { ctx.font = `${H*0.06}px ${GLYPH_FONT}`; ctx.fillText(hd, hx, hy); } });

  ctx.strokeStyle = 'rgba(60,58,60,0.6)'; ctx.lineWidth = Math.max(cpx(0.4), s*0.009);
  v.heads.forEach((_, c) => { const n = 2 + Math.floor(R()*14); let row = 1, i = 0;
    for(let k = 0; k < n; k++){ const g = k % 5, gx = -W/2 + c*cw + cw*0.15 + (Math.floor(k/5) % 2)*cw*0.4, gy = -H/2 + (row + 0.5)*H/12;
      if(g < 4){ ctx.beginPath(); ctx.moveTo(gx + g*cw*0.07, gy - H*0.03); ctx.lineTo(gx + g*cw*0.07 + R()*s*0.005, gy + H*0.03); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(gx - cw*0.03, gy + H*0.025); ctx.lineTo(gx + cw*0.25, gy - H*0.025); ctx.stroke(); }
      if(g === 4 && ++i % 2 === 0) row++; } });

  ctx.translate(W/2 + s*0.12, 0); ctx.rotate(0.1 + (R() - 0.5)*0.3);
  const pl = s*1.0, pt = s*0.06; tobKit.shadow(ctx, (c, ox, oy) => c.rect(-pt/2 + ox, -pl/2 + oy, pt, pl), dx, dy, pt*0.5, 0.35, 3);
  ctx.fillStyle = tobKit.css(v.pencil); ctx.fillRect(-pt/2, -pl/2 + pl*0.1, pt, pl*0.9); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-pt/2, -pl/2 + pl*0.1, pt*0.33, pl*0.9);
  ctx.fillStyle = 'rgb(222,196,150)'; ctx.beginPath(); ctx.moveTo(-pt/2, -pl/2 + pl*0.1); ctx.lineTo(pt/2, -pl/2 + pl*0.1); ctx.lineTo(0, -pl/2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(50,48,50)'; ctx.beginPath(); ctx.moveTo(-pt*0.15, -pl/2 + pl*0.03); ctx.lineTo(pt*0.15, -pl/2 + pl*0.03); ctx.lineTo(0, -pl/2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
 
function tobIOU(ctx, { x, y, s, v, rot }, L){
  const W = s*0.9, H = s*0.42;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const [dx, dy] = tobLocal(L, rot, s*0.03); tobKit.shadow(ctx, (c, ox, oy) => c.rect(-W/2 + ox, -H/2 + oy, W, H), dx, dy, s*0.03, 0.35, 2);
  ctx.fillStyle = 'rgb(236,228,206)'; ctx.fillRect(-W/2, -H/2, W, H); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(-W*0.01, -H/2, W*0.02, H);
  ctx.fillStyle = 'rgba(40,36,60,0.8)'; ctx.font = `italic ${H*0.32}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('I.O.U.', 0, -H*0.15); ctx.font = `italic ${H*0.24}px Georgia, serif`; ctx.fillText(v.text, 0, H*0.22);
  ctx.restore();
}






const tobPick = a => a[Math.floor(Math.random()*a.length)];
const TABLE_OBJECTS = {
  candle:  { layer: 'tall',  weight: 5, size: 1.2, paint: tobCandle,
    vary: R => ({ wax: tobPick([[236, 228, 204], [236, 228, 204], [212, 176, 96], [140, 30, 36], [30, 28, 30], [60, 40, 90]]), dish: tobPick(['brass', 'silver', 'pewter', 'copper']), drips: 1 + Math.floor(R()*5), tall: R(), lit: R() < 0.7, moth: R() < 0.12, mothA: R()*TAU }) },
  cup:     { layer: 'tall',  weight: 4, size: 1.35, paint: tobCup,
    vary: R => ({ ware: tobPick([[240, 238, 232], [240, 238, 232], [196, 214, 196], [40, 40, 44], [226, 214, 236]]), band: R() < 0.5 ? tobPick([[200, 160, 70], [60, 90, 150], [150, 40, 50]]) : null,
      h: R()*TAU, spoon: R() < 0.4, fill: pickWeighted([['tea', 4], ['coffee', 2], ['leaves', 3], ['empty', 1]], R()), omen: R() < 0.3 ? tobPick(['moon', 'ring', 'ears']) : null }) },
  glass:   { layer: 'tall',  weight: 2, size: 1.05, paint: tobGlass,
    vary: R => ({ wine: tobPick([[110, 14, 30], [140, 30, 50], [200, 150, 60], [70, 10, 40]]), level: R() < 0.2 ? 0 : 0.3 + R()*0.7 }) },
  ball:    { layer: 'tall',  weight: 1.5, size: 1.25, one: true, paint: tobBall,
    vary: R => ({ tint: tobPick([[214, 228, 240], [214, 228, 240], [190, 170, 220], [150, 130, 110], [228, 196, 206]]), stand: tobPick([[60, 40, 30], [196, 160, 88], [30, 28, 32]]), mist: R() < 0.3 }) },
  quartz:  { layer: 'tall',  weight: 2, size: 1.2, paint: tobQuartz,
    vary: () => ({ tint: tobPick([[230, 236, 242], [170, 130, 210], [236, 180, 196], [130, 110, 96], [232, 196, 110]]) }) },
  dice:    { layer: 'tall',  weight: 2.5, size: 1.1, paint: tobDice,
    vary: R => { const bone = R() < 0.5; return { n: 1 + Math.floor(R()*3), col: bone ? [236, 226, 204] : tobPick([[150, 30, 36], [30, 30, 34], [40, 70, 120], [60, 110, 80]]), pip: bone ? [30, 26, 24] : [240, 234, 220], elem: R() < 0.25, doubles: R() < 0.15 }; } },
  watch:   { layer: 'tall',  weight: 1.5, size: 1.2, one: true, paint: tobWatch,
    vary: R => ({ metal: tobPick(['gold', 'silver', 'brass']), dial: tobPick([[244, 240, 228], [236, 230, 210], [232, 222, 196]]), a: R()*TAU, bend: (R() - 0.5)*1.6,
      time: R() < 0.5 ? tobPick([[3, 33], [11, 11], [4, 44], [12, 0], [7, 7]]) : [Math.floor(R()*12), Math.floor(R()*60)], lid: R() < 0.35, engraved: tobPick(['fox', 'bird', 'moon', 'star', 'sigil']) }) },
  ring:    { layer: 'tall',  weight: 1.5, size: 0.6, paint: tobRing,
    vary: R => ({ metal: tobPick(['gold', 'gold', 'silver', 'copper']), stone: R() < 0.55 ? tobPick([[150, 20, 40], [30, 60, 150], [30, 120, 80], [120, 60, 160], [240, 240, 250]]) : null, a: R()*TAU }) },
  hagstone:{ layer: 'tall',  weight: 1, size: 0.8, one: true, paint: tobHagstone,
    vary: R => ({ col: tobPick([[120, 118, 112], [150, 140, 126], [86, 90, 96]]), ph: R()*TAU, hx: (R() - 0.5)*0.25, hy: (R() - 0.5)*0.15, band: R() < 0.4 }) },
  key:     { layer: 'flat',  weight: 1.5, size: 1.3, paint: tobKey,
    vary: R => ({ metal: tobPick(['iron', 'brass', 'iron']), trefoil: R() < 0.4 }) },
  feather: { layer: 'flat',  weight: 2, size: 1.7, paint: tobFeather,
    vary: R => ({ col: tobPick([[150, 150, 152], [120, 90, 60], [30, 30, 36], [232, 228, 220]]), bars: R() < 0.4 ? 6 + Math.floor(R()*8) : 0, curve: 0.4 + R()*0.8, split: R() < 0.5 ? 0.4 + R()*0.4 : 0, robin: R() < 0.12 }) },
  letter:  { layer: 'flat',  weight: 2, size: 1.6, paint: tobLetter,
    vary: R => ({ paper: tobPick([[236, 228, 206], [224, 210, 180], [240, 236, 228]]), ink: tobPick([[40, 36, 70], [60, 30, 30], [30, 30, 30]]), open: R() < 0.5,
      wax: tobPick([[150, 24, 30], [150, 24, 30], [30, 30, 30], [40, 80, 60], [180, 140, 60]]), seal: R() < 0.15 ? 'fox' : tobPick(['sigil', 'moon', 'star', 'eye', 'lotus']) }) },
  petals:  { layer: 'flat',  weight: 2, size: 1.2, paint: tobPetals,
    vary: R => { const leaf = R() < 0.3; return { leaf, n: leaf ? 1 : 3 + Math.floor(R()*7), col: leaf ? tobPick([[150, 100, 50], [120, 80, 40], [170, 120, 40]]) : tobPick([[160, 20, 40], [220, 140, 160], [240, 230, 220], [110, 60, 140]]) }; } },
  matches: { layer: 'flat',  weight: 1.5, size: 1.2, paint: tobMatches,
    vary: R => ({ n: 2 + Math.floor(R()*5), burnt: Math.floor(R()*3), head: tobPick([[170, 30, 30], [30, 30, 30], [40, 90, 60]]) }) },
  stain:   { layer: 'under', weight: 2, size: 1.1, paint: tobStain,
    vary: R => ({ col: tobPick([[110, 60, 20], [110, 20, 40]]), n: 1 + Math.floor(R()*3) }) },

  score:   { layer: 'flat',  weight: 0, size: 1.3, paint: tobScore,
    vary: R => ({ heads: R() < 0.12 ? ['emblem:fox', 'emblem:bird'] : tobPick([['🜂', '🜄', '🜁', '🜃'], ['☉', '☽'], ['☿', '♀', '♂'], ['♃', '♄', '☽'], ['🜍', '🜔', '☿']]), pencil: tobPick([[200, 160, 40], [40, 90, 60], [140, 30, 40], [30, 30, 30]]) }) },
  iou:     { layer: 'flat',  weight: 0, size: 1.0, paint: tobIOU, vary: () => ({ text: '' }) },
};
 
function crtPaintObject(ctx, it, L){ const def = TABLE_OBJECTS[it.type]; if(!def) return; ctx.save(); def.paint(ctx, it, L); ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
 
function crtObject(type, x, y, cw, extra = {}){
  const def = TABLE_OBJECTS[type], R = Math.random;
  return { kind: 'object', type, layer: def.layer, x, y, s: cw*def.size*(extra.k || (0.85 + R()*0.3)), rot: extra.rot ?? R()*TAU, v: { ...(def.vary ? def.vary(R) : {}), ...(extra.v || {}) } };
}





function crtTableObjects(items, w, h, cw, clutter){
  const out = [], R = Math.random; if(!(clutter > 0)) return out;
  const n = Math.floor(clutter*4.5*(0.35 + R()*0.9) + R()*clutter*1.5);
  const used = new Set(items.filter(i => i.kind === 'object').map(i => i.type));
  const solid = items.map(it => ({ x: it.x, y: it.y, r: it.kind === 'card' ? (it.cw || cw)*0.8 : it.kind === 'object' ? it.s*0.5 : (it.r || cw*0.2)*1.2, obj: it.kind === 'object' }));
  const pool = Object.entries(TABLE_OBJECTS).filter(([, d]) => d.weight > 0).map(([k, d]) => [k, d.weight]);
  for(let i = 0; i < n; i++){
    let type = pickWeighted(pool, R()); if(TABLE_OBJECTS[type].one && used.has(type)) type = pickWeighted(pool, R());
    if(TABLE_OBJECTS[type].one && used.has(type)) continue;
    const it = crtObject(type, 0, 0, cw); let best = null, bs = -1e9;
    for(let k = 0; k < 18; k++){ const x = w*(0.03 + R()*0.94), y = h*(0.03 + R()*0.94);

      let sc = Math.min(0.82, Math.hypot((x - w/2)/(w/2), (y - h/2)/(h/2)))*2.2 + R()*0.25;
      for(const o of solid){ const d = Math.hypot(x - o.x, y - o.y), need = o.r + it.s*0.5; if(d < need) sc -= (1 - d/need)*(o.obj ? 3 : it.layer === 'under' ? 0.3 : 1.4); }
      if(sc > bs){ bs = sc; best = [x, y]; } }
    it.x = best[0]; it.y = best[1]; out.push(it); solid.push({ x: it.x, y: it.y, r: it.s*0.5, obj: true }); used.add(type);
  }
  return out;
}

 
function crtToken(ctx, x, y, r, tok, L){
  const R = Math.random;
  if(tok.type === 'bead'){
    tobKit.shadow(ctx, tobDisc(x, y, r), L.sx*r*0.5, L.sy*r*0.5, r*0.2, 0.3, 4);
    tobGlint(ctx, x + L.sx*r*0.7, y + L.sy*r*0.7, r*0.6, 0.25, tok.col.join(','));
    const g = ctx.createRadialGradient(x - L.tx*r*0.2, y - L.ty*r*0.2, 0, x, y, r); g.addColorStop(0, tobKit.css(tobKit.mix(tok.col, [255,255,255], 0.3), 0.75)); g.addColorStop(1, tobKit.css(tobKit.mix(tok.col, [0,0,0], 0.4), 0.95));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); tobGlint(ctx, x + L.tx*r*0.45, y + L.ty*r*0.45, r*0.35, 0.9);
  } else if(tok.type === 'button'){
    tobKit.shadow(ctx, tobDisc(x, y, r), L.sx*r*0.12, L.sy*r*0.12, r*0.15, 0.4, 2);
    ctx.fillStyle = tobKit.css(tok.col); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = tobKit.css(tobKit.mix(tok.col, [0,0,0], 0.3)); ctx.lineWidth = r*0.1; ctx.beginPath(); ctx.arc(x, y, r*0.75, 0, TAU); ctx.stroke();
    ctx.fillStyle = tobKit.css(tobKit.mix(tok.col, [0,0,0], 0.55)); for(const [a, b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ ctx.beginPath(); ctx.arc(x + a*r*0.22, y + b*r*0.22, r*0.1, 0, TAU); ctx.fill(); }
  } else {

    const rot = R()*TAU, ax = r*(tok.type === 'bean' ? 1.25 : 1.1), ay = r*(tok.type === 'bean' ? 0.75 : 0.85);
    tobKit.shadow(ctx, (c, ox, oy) => { c.moveTo(x + ox + ax, y + oy); c.ellipse(x + ox, y + oy, ax, ay, rot, 0, TAU); }, L.sx*r*0.3, L.sy*r*0.3, r*0.2, 0.4, 3);
    const g = ctx.createRadialGradient(x + L.tx*r*0.4, y + L.ty*r*0.4, 0, x, y, ax); g.addColorStop(0, tobKit.css(tobKit.mix(tok.col, [255,255,255], 0.25))); g.addColorStop(1, tobKit.css(tobKit.mix(tok.col, [0,0,0], 0.35)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, ax, ay, rot, 0, TAU); ctx.fill();
    if(tok.type === 'bean'){ ctx.strokeStyle = 'rgba(240,236,220,0.6)'; ctx.lineWidth = r*0.1; ctx.beginPath(); ctx.ellipse(x, y, ax*0.25, ay*0.12, rot, 0, TAU); ctx.stroke(); }
  }
}
 
function crtTokenKind(){
  const type = tobPick(['bead', 'bead', 'stone', 'bean', 'button']);
  const col = type === 'bead' ? tobPick([[150, 20, 40], [30, 90, 150], [40, 120, 80], [200, 160, 50], [110, 60, 150]]) : type === 'stone' ? tobPick([[130, 126, 120], [90, 96, 104], [170, 160, 140]])
    : type === 'bean' ? tobPick([[120, 40, 30], [60, 40, 30], [200, 180, 140]]) : tobPick([[230, 226, 214], [40, 40, 44], [150, 110, 70], [170, 40, 50]]);
  return { type, col };
}


 
function crtDamageFor(R, back){
  const kind = pickWeighted([['fold', 4], ['tear', 3], ['crease', 4], ['ring', 3], ['burn', 1.5], ['wax', 2], ['pin', 1.5], ['mark', 2], ['tide', 1.5]], R());
  const corner = Math.floor(R()*4), d = { kind, corner, backCol: back ? back.backCol || 0 : 0, a: R(), b: R(), c: R() };
  if(kind === 'tear') d.jag = Array.from({ length: 6 }, (_, i) => [(i + 1)/7, (R() - 0.4)*0.04]);
  d.size = kind === 'fold' ? 0.14 + R()*0.14 : 0.1 + R()*0.18;
  return d;
}
 
function crtCut(dmg){ return dmg && (dmg.kind === 'tear' || dmg.kind === 'fold') ? { corner: dmg.corner, a: dmg.size, b: dmg.size*(0.8 + dmg.b*0.5), jag: dmg.jag || null } : null; }
 
function crtCardPath(c, W, H, r, cut, begin = true){
  if(begin) c.beginPath();
  const C = [[-1,-1],[1,-1],[1,1],[-1,1]];
  C.forEach(([sx, sy], i) => {
    const cx = sx*W/2, cy = sy*H/2, isCut = cut && i === cut.corner, ax = isCut ? cut.a*W : r, ay = isCut ? cut.b*W : r;
    const vert = [cx, cy - sy*ay], hori = [cx - sx*ax, cy], [p, q] = i % 2 === 0 ? [vert, hori] : [hori, vert];
    if(i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
    if(!isCut) c.arcTo(cx, cy, q[0], q[1], r);
    else { if(cut.jag) for(const [t, j] of cut.jag) c.lineTo(p[0] + (q[0] - p[0])*t - sx*j*W, p[1] + (q[1] - p[1])*t - sy*j*W); c.lineTo(q[0], q[1]); }
  });
  c.closePath();
}
 
function crtDamage(ctx, W, H, r, dmg, paper, cols, [tx, ty], outline, isBack){
  const R = Math.random, k = dmg.kind;
  ctx.save(); outline(ctx); ctx.clip();
  if(k === 'crease'){

    const x0 = (dmg.a - 0.5)*W, y0 = -H/2, x1 = (dmg.b - 0.5)*W*1.4, y1 = H/2, nx = -(y1 - y0), ny = x1 - x0, m = Math.hypot(nx, ny), side = (nx*tx + ny*ty)/m > 0 ? 1 : -1;
    ctx.lineWidth = Math.max(cpx(0.5), W*0.012);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(x0 + side*nx/m*W*0.008, y0 + side*ny/m*W*0.008); ctx.lineTo(x1 + side*nx/m*W*0.008, y1 + side*ny/m*W*0.008); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(x0 - side*nx/m*W*0.006, y0 - side*ny/m*W*0.006); ctx.lineTo(x1 - side*nx/m*W*0.006, y1 - side*ny/m*W*0.006); ctx.stroke();
  } else if(k === 'ring'){

    const cx = (dmg.a - 0.5)*W*0.8, cy = (dmg.b - 0.5)*H*0.8, rr = W*(0.25 + dmg.c*0.2);
    ctx.strokeStyle = 'rgba(120,70,30,0.32)'; ctx.lineWidth = W*0.02; ctx.beginPath(); ctx.arc(cx, cy, rr, dmg.c*6, dmg.c*6 + TAU*0.82); ctx.stroke();
    ctx.fillStyle = 'rgba(140,90,40,0.07)'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.fill();
  } else if(k === 'burn'){

    const [sx, sy] = [[0,-1],[1,0],[0,1],[-1,0]][dmg.corner];
    for(let i = 0; i < 6; i++){ const ex = sx ? sx*W/2 : (R() - 0.5)*W, ey = sy ? sy*H/2 : (R() - 0.5)*H, q = W*(0.12 + R()*0.18), g = ctx.createRadialGradient(ex, ey, 0, ex, ey, q);
      g.addColorStop(0, 'rgba(20,10,4,0.95)'); g.addColorStop(0.35, 'rgba(70,36,12,0.7)'); g.addColorStop(0.7, 'rgba(150,90,40,0.25)'); g.addColorStop(1, 'rgba(150,90,40,0)');
      ctx.fillStyle = g; ctx.fillRect(ex - q, ey - q, q*2, q*2); }
  } else if(k === 'tide'){

    const y0 = (dmg.a - 0.2)*H*0.6; ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = W*0.012; ctx.beginPath();
    for(let i = 0; i <= 20; i++){ const x = -W/2 + i/20*W, y = y0 + Math.sin(i*1.3 + dmg.b*9)*H*0.03 + (R() - 0.5)*H*0.01; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,235,0.08)'; ctx.fillRect(-W/2, y0, W, H);
  } else if(k === 'mark'){

    const x = (dmg.corner % 2 ? 1 : -1)*W*0.36, y = (dmg.corner < 2 ? -1 : 1)*H*0.42; ctx.strokeStyle = 'rgba(70,70,76,0.55)'; ctx.lineWidth = Math.max(cpx(0.4), W*0.01); ctx.beginPath();
    if(dmg.a < 0.4){ ctx.moveTo(x - W*0.03, y - W*0.03); ctx.lineTo(x + W*0.03, y + W*0.03); ctx.moveTo(x + W*0.03, y - W*0.03); ctx.lineTo(x - W*0.03, y + W*0.03); }
    else if(dmg.a < 0.7){ ctx.moveTo(x - W*0.03, y); ctx.lineTo(x - W*0.005, y + W*0.03); ctx.lineTo(x + W*0.04, y - W*0.04); }
    else { ctx.arc(x, y, W*0.012, 0, TAU); }
    ctx.stroke();
  } else if(k === 'pin'){

    const x = (dmg.a - 0.5)*W*0.3, y = -H*0.4; ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(x, y, W*0.02, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(10,8,6,0.9)'; ctx.beginPath(); ctx.arc(x, y, W*0.009, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if(k === 'wax'){

    const x = (dmg.a - 0.5)*W*0.7, y = (dmg.b - 0.5)*H*0.7, col = [[236, 228, 204], [140, 30, 36], [30, 28, 30], [212, 176, 96]][Math.floor(dmg.c*4)], q = W*(0.06 + dmg.c*0.06);
    ctx.fillStyle = tobKit.css(col); ctx.beginPath(); ctx.arc(x, y, q, 0, TAU); ctx.arc(x + q*0.8, y + q*0.5, q*0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x + tx*q*0.35, y + ty*q*0.35, q*0.3, 0, TAU); ctx.fill();
  }
  if(k === 'fold'){

    const cut = crtCut(dmg), [sx, sy] = [[-1,-1],[1,-1],[1,1],[-1,1]][dmg.corner], cx = sx*W/2, cy = sy*H/2;
    const p = [cx, cy - sy*cut.b*W], q = [cx - sx*cut.a*W, cy], dx = q[0] - p[0], dy = q[1] - p[1], t = ((cx - p[0])*dx + (cy - p[1])*dy)/(dx*dx + dy*dy);
    const fx = p[0] + dx*t, fy = p[1] + dy*t, Q = [2*fx - cx, 2*fy - cy];
    tobKit.shadow(ctx, (c, ox, oy) => { c.moveTo(p[0] + ox, p[1] + oy); c.lineTo(q[0] + ox, q[1] + oy); c.lineTo(Q[0] + ox, Q[1] + oy); c.closePath(); }, -tx*W*0.02, -ty*W*0.02, W*0.03, 0.35, 0);
    const other = isBack ? tobKit.mix(paper, [0,0,0], 0.06) : tobKit.mix(cols[dmg.backCol] || [120, 90, 70], paper, 0.25);
    const g = ctx.createLinearGradient(fx, fy, Q[0], Q[1]); g.addColorStop(0, tobKit.css(tobKit.mix(other, [0,0,0], 0.18))); g.addColorStop(1, tobKit.css(tobKit.mix(other, [255,255,255], 0.12)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(Q[0], Q[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(cpx(0.4), W*0.006); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
  if(k === 'tear' && dmg.jag){

    const cut = crtCut(dmg), [sx, sy] = [[-1,-1],[1,-1],[1,1],[-1,1]][dmg.corner], cx = sx*W/2, cy = sy*H/2;
    const vert = [cx, cy - sy*cut.b*W], hori = [cx - sx*cut.a*W, cy], [p, q] = dmg.corner % 2 === 0 ? [vert, hori] : [hori, vert];
    ctx.strokeStyle = 'rgba(250,246,236,0.7)'; ctx.lineWidth = Math.max(cpx(0.5), W*0.012); ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for(const [t, j] of cut.jag) ctx.lineTo(p[0] + (q[0] - p[0])*t - sx*j*W, p[1] + (q[1] - p[1])*t - sy*j*W); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
}


/* ==== cartomancy.js ==== */
const CRT_SERIF = 'Georgia, "Times New Roman", serif';
const crtRGB = c => Array.isArray(c) ? c : (() => { const p = parseHex(c || '#808080'); return [p.r, p.g, p.b]; })();
const crtCss = (c, a = 1) => `rgba(${Math.max(0, Math.min(255, c[0]|0))},${Math.max(0, Math.min(255, c[1]|0))},${Math.max(0, Math.min(255, c[2]|0))},${a})`;
const crtMix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const crtPick = a => a[Math.floor(Math.random()*a.length)];


const TABLE_MATERIALS = {
  baize:   { label: 'Green Baize',    base: [38, 96, 62],   kind: 'felt' },
  bluefelt:{ label: 'Blue Felt',      base: [34, 62, 104],  kind: 'felt' },
  claret:  { label: 'Claret Velvet',  base: [96, 26, 40],   kind: 'velvet' },
  violet:  { label: 'Violet Velvet',  base: [62, 34, 92],   kind: 'velvet' },
  oak:     { label: 'Oak',            base: [150, 108, 66], kind: 'wood' },
  walnut:  { label: 'Walnut',         base: [86, 56, 38],   kind: 'wood' },
  marble:  { label: 'White Marble',   base: [222, 218, 210],kind: 'marble' },
  nero:    { label: 'Black Marble',   base: [34, 34, 38],   kind: 'marble' },
  slate:   { label: 'Slate',          base: [70, 78, 86],   kind: 'stone' },
  linen:   { label: 'Linen Cloth',    base: [214, 204, 184],kind: 'cloth' },
};
const CARD_STOCKS = {
  ivory:     { paper: [236, 228, 208], ink: [30, 26, 24], gloss: 0.15 },
  cream:     { paper: [242, 232, 204], ink: [40, 30, 22], gloss: 0.1 },
  parchment: { paper: [222, 200, 160], ink: [52, 34, 22], gloss: 0.05 },
  lacquer:   { paper: [26, 24, 30],    ink: [226, 214, 182], gloss: 0.6 },
  vellum:    { paper: [232, 222, 214], ink: [60, 28, 40], gloss: 0.2 },
};
const GILT = { gold: [226, 182, 92], silver: [206, 210, 216], rose: [222, 156, 136], copper: [196, 120, 74], none: null };
const COIN_METALS = { gold: [222, 178, 84], silver: [200, 204, 210], copper: [190, 112, 70], bronze: [168, 124, 72], iron: [110, 112, 116] };

const COINAGES = [
  { name: 'lunes', mark: '☽', metal: 'silver' }, { name: 'obols', mark: '♄', metal: 'bronze' }, { name: 'quints', mark: '🜚', metal: 'gold' },
  { name: 'cinders', mark: '🜂', metal: 'copper' }, { name: 'sigils', mark: '⛤', metal: 'iron' }, { name: 'crowns', mark: '♔', metal: 'gold' },
  { name: 'tides', mark: '🜄', metal: 'silver' }, { name: 'mercies', mark: '☿', metal: 'silver' },
];

const CARD_GAMES = {
  reading:  'a reading: a spread laid for one (a cross, a line, a horseshoe, a grid or a star), the deck beside it',
  trick:    'a trick-taking game: each player\'s hand, a trick in the middle, the stock and its trump',
  patience: 'patience for one: the tableau in five to eight columns, the foundations by suit, the stock and the waste',
  wager:    'a wagering game: hands, the shared cards in a row, a pot and each player\'s coin (or beads, or beans)',
  pairs:    'pairs: the deck face down in a grid, a few turned up and matched',
  crossroads: 'a crossing game: arms of cards run out from one card in the middle, a player at the end of each',
  duel:     'a duel for two: each player\'s line of cards before them, a crowned card between',
  ring:     'a ring game: the cards laid in a circle round a centerpiece, some turned up',
  stair:    'a stair: rows of cards overlapping, narrowing as they climb, some already taken',
  market:   'a market game: a row of cards to choose from, each player\'s kept cards laid out before them',
  abandoned:'a game abandoned: hands dropped where they were, the deck spilled, a card gone over the edge',
};


function crtElement(ctx, x, y, s, e, fill){

  if(e === 4){ ctx.beginPath(); ctx.arc(x, y, s*0.75, 0, Math.PI*2); if(fill) ctx.fill(); ctx.moveTo(x + s*0.18, y); ctx.arc(x, y, s*0.18, 0, Math.PI*2); ctx.stroke(); return; }
  const up = (e === 0 || e === 2); ctx.beginPath();
  if(up){ ctx.moveTo(x, y - s); ctx.lineTo(x + s*0.9, y + s*0.6); ctx.lineTo(x - s*0.9, y + s*0.6); }
  else { ctx.moveTo(x, y + s); ctx.lineTo(x + s*0.9, y - s*0.6); ctx.lineTo(x - s*0.9, y - s*0.6); }
  ctx.closePath(); if(fill) ctx.fill();
  if(e >= 2){ const by = up ? y + s*0.05 : y - s*0.05; ctx.moveTo(x - s*0.85, by); ctx.lineTo(x + s*0.85, by); }
  ctx.stroke();
}
const CRT_SUITS = ['Fire', 'Water', 'Air', 'Earth', 'Aether'];
const CRT_ARCANA = [['0','The Familiar','bird'],['I','The Witch','fox'],['II','The Vellum','sigil'],['III','The Seed','seed'],['IV','The Spell','eye'],
  ['V','The Grimoire','book'],['VI','The Lotus','lotus'],['VII','The Dial','dial'],['VIII','Kintsugi','bowl'],['IX','The Scrying Pool','pool'],
  ['X','The Wheel of Seeds','wheel'],['XIII','The Black Hole','hole'],['XIV','Transmutation','circle'],['XV','The Crystal','crystal'],
  ['XVII','The Star','star'],['XVIII','The Moon','moon'],['XIX','The Sun','sun'],['XXI','The World','world'],
  ['XI','The Alembic','glyph:🝪'],['XII','Caput Mortuum','glyph:🝎'],['XVI','The Crucible','glyph:🝥'],['XX','The Comet','glyph:☄'],
  ['XXII','Lilith','glyph:⚸'],['XXIII','The Caduceus','glyph:🝐'],['XXIV','Sedna','glyph:⯲'],['XXV','Quintessence','glyph:🜚']];

const CRT_RARE = [[['✦','Saturn','saturn'],3],[['✦','Enceladus','enceladus'],2],[['✦','The Kitsune','kitsune'],1],
  [['✦','The Robin','robin'],2],[['✦','The Moth','moth'],2],[['✦','The Hag Stone','hagstone'],2],[['✦','The Unwritten','blank'],1]];

const CRT_MEDALS = ['sigil', 'sigil', 'moon', 'eye', 'star', 'seed', 'sun', 'lotus', 'crystal', 'wheel'];

 
function crtEmblem(ctx, kind, s){
  if(kind.startsWith('glyph:')){ ctx.save(); ctx.font = `${s*1.5}px ${GLYPH_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(kind.slice(6), 0, s*0.05); ctx.restore(); return; }
  ctx.beginPath();
  const ray = (n2, r0, r1) => { for(let k = 0; k < n2; k++){ const a = k/n2*Math.PI*2; ctx.moveTo(Math.cos(a)*r0, Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1, Math.sin(a)*r1); } };
  switch(kind){
    case 'sun': ctx.arc(0,0,s*0.38,0,Math.PI*2); ray(16,s*0.48,s*0.78); break;
    case 'moon': ctx.arc(0,0,s*0.55,Math.PI*0.35,Math.PI*1.65); ctx.arc(s*0.2,0,s*0.45,Math.PI*1.5,Math.PI*0.5,true); break;
    case 'star': for(let k=0;k<16;k++){ const a=-Math.PI/2+k*Math.PI/8, r=k%2 ? s*0.22 : (k%4 ? s*0.5 : s*0.8); k?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); break;
    case 'eye': ctx.moveTo(-s*0.7,0); ctx.quadraticCurveTo(0,-s*0.55,s*0.7,0); ctx.quadraticCurveTo(0,s*0.55,-s*0.7,0); ctx.moveTo(s*0.2,0); ctx.arc(0,0,s*0.2,0,Math.PI*2); break;
    case 'lotus': for(let k=-2;k<=2;k++){ ctx.moveTo(0,s*0.4); ctx.quadraticCurveTo(k*s*0.32-s*0.12,-s*0.1+Math.abs(k)*s*0.12,k*s*0.3,-s*0.55+Math.abs(k)*s*0.2); ctx.quadraticCurveTo(k*s*0.32+s*0.12,-s*0.1+Math.abs(k)*s*0.12,0,s*0.4); } break;
    case 'seed': ctx.ellipse(0,s*0.15,s*0.18,s*0.28,0,0,Math.PI*2); ctx.moveTo(0,-s*0.13); ctx.quadraticCurveTo(s*0.25,-s*0.5,s*0.05,-s*0.75); ctx.moveTo(0,-s*0.35); ctx.quadraticCurveTo(-s*0.3,-s*0.45,-s*0.35,-s*0.6); break;
    case 'book': ctx.moveTo(0,-s*0.35); ctx.quadraticCurveTo(-s*0.35,-s*0.5,-s*0.7,-s*0.35); ctx.lineTo(-s*0.7,s*0.4); ctx.quadraticCurveTo(-s*0.35,s*0.25,0,s*0.4); ctx.quadraticCurveTo(s*0.35,s*0.25,s*0.7,s*0.4); ctx.lineTo(s*0.7,-s*0.35); ctx.quadraticCurveTo(s*0.35,-s*0.5,0,-s*0.35); ctx.lineTo(0,s*0.4); break;
    case 'dial': ctx.arc(0,0,s*0.45,0,Math.PI*2); ctx.moveTo(s*0.08,0); ctx.arc(0,0,s*0.08,0,Math.PI*2); ctx.moveTo(0,-s*0.5); ctx.lineTo(0,-s*0.82); ray(8,s*0.58,s*0.64); break;
    case 'bowl': ctx.moveTo(-s*0.6,-s*0.15); ctx.quadraticCurveTo(0,s*0.75,s*0.6,-s*0.15); ctx.closePath(); ctx.moveTo(-s*0.25,-s*0.1); ctx.lineTo(-s*0.05,s*0.15); ctx.lineTo(s*0.1,s*0.02); ctx.lineTo(s*0.3,s*0.3); break;
    case 'pool': ctx.ellipse(0,0,s*0.65,s*0.28,0,0,Math.PI*2); ctx.moveTo(s*0.4,0); ctx.ellipse(0,0,s*0.4,s*0.16,0,0,Math.PI*2); ctx.moveTo(-s*0.2,-s*0.02); ctx.quadraticCurveTo(0,-s*0.12,s*0.2,-s*0.02); break;
    case 'wheel': ctx.arc(0,0,s*0.55,0,Math.PI*2); ctx.moveTo(s*0.15,0); ctx.arc(0,0,s*0.15,0,Math.PI*2); ray(8,s*0.15,s*0.55); break;
    case 'hole': ctx.ellipse(0,0,s*0.8,s*0.22,-0.15,0,Math.PI*2); ctx.moveTo(s*0.3,0); ctx.arc(0,0,s*0.3,0,Math.PI*2); break;
    case 'circle': ctx.arc(0,0,s*0.6,0,Math.PI*2); for(let k=0;k<3;k++){ const a=-Math.PI/2+k*Math.PI*2/3, b2=-Math.PI/2+(k+1)*Math.PI*2/3; ctx.moveTo(Math.cos(a)*s*0.6,Math.sin(a)*s*0.6); ctx.lineTo(Math.cos(b2)*s*0.6,Math.sin(b2)*s*0.6); } break;
    case 'crystal': ctx.moveTo(0,-s*0.8); ctx.lineTo(s*0.3,-s*0.45); ctx.lineTo(s*0.3,s*0.55); ctx.lineTo(0,s*0.75); ctx.lineTo(-s*0.3,s*0.55); ctx.lineTo(-s*0.3,-s*0.45); ctx.closePath(); ctx.moveTo(0,-s*0.8); ctx.lineTo(0,s*0.75); break;
    case 'world': ctx.ellipse(0,0,s*0.42,s*0.62,0,0,Math.PI*2); ctx.moveTo(s*0.1,0); ctx.arc(0,0,s*0.1,0,Math.PI*2); break;
    case 'sigil': ctx.moveTo(0,-s*0.7); ctx.lineTo(s*0.6,0); ctx.lineTo(0,s*0.7); ctx.lineTo(-s*0.6,0); ctx.closePath(); ctx.moveTo(0,-s*0.35); ctx.lineTo(s*0.3,0); ctx.lineTo(0,s*0.35); ctx.lineTo(-s*0.3,0); ctx.closePath(); break;
    case 'bird': ctx.moveTo(-s*0.6,-s*0.1); ctx.quadraticCurveTo(-s*0.2,-s*0.6,0,-s*0.05); ctx.quadraticCurveTo(s*0.2,-s*0.6,s*0.6,-s*0.1); ctx.moveTo(0,-s*0.05); ctx.lineTo(0,s*0.35); break;
    case 'fox': ctx.moveTo(-s*0.45,-s*0.55); ctx.lineTo(-s*0.2,-s*0.15); ctx.lineTo(s*0.2,-s*0.15); ctx.lineTo(s*0.45,-s*0.55); ctx.lineTo(s*0.4,s*0.05); ctx.lineTo(0,s*0.5); ctx.lineTo(-s*0.4,s*0.05); ctx.closePath(); break;
    case 'saturn': ctx.arc(0,0,s*0.3,0,Math.PI*2); ctx.moveTo(s*0.8,0); ctx.ellipse(0,0,s*0.8,s*0.2,-0.35,0,Math.PI*2); ctx.moveTo(s*0.65,0); ctx.ellipse(0,0,s*0.62,s*0.15,-0.35,0,Math.PI*2); break;
    case 'enceladus': ctx.arc(0,s*0.2,s*0.4,0,Math.PI*2); for(let k=-2;k<=2;k++){ ctx.moveTo(k*s*0.08,s*0.6); ctx.lineTo(k*s*0.22,s*0.95); } for(let k=0;k<4;k++){ ctx.moveTo(-s*0.25+k*s*0.15,s*0.05); ctx.lineTo(-s*0.15+k*s*0.15,s*0.35); } break;
    case 'robin': ctx.ellipse(-s*0.05,s*0.1,s*0.42,s*0.32,-0.2,0,Math.PI*2); ctx.moveTo(s*0.5,-s*0.22); ctx.arc(s*0.3,-s*0.22,s*0.2,0,Math.PI*2); ctx.moveTo(s*0.5,-s*0.25); ctx.lineTo(s*0.72,-s*0.2); ctx.lineTo(s*0.5,-s*0.15);
      ctx.moveTo(-s*0.42,s*0.05); ctx.lineTo(-s*0.8,-s*0.15); ctx.moveTo(-s*0.05,s*0.42); ctx.lineTo(-s*0.1,s*0.68); ctx.moveTo(s*0.08,s*0.42); ctx.lineTo(s*0.08,s*0.68);
      ctx.moveTo(s*0.32,s*0.1); ctx.quadraticCurveTo(s*0.15,s*0.35,-s*0.15,s*0.38); break;
    case 'moth': for(const g of [-1,1]){ ctx.moveTo(0,-s*0.1); ctx.quadraticCurveTo(g*s*0.8,-s*0.7,g*s*0.7,s*0.05); ctx.quadraticCurveTo(g*s*0.4,s*0.1,0,0); ctx.moveTo(0,s*0.05); ctx.quadraticCurveTo(g*s*0.55,s*0.15,g*s*0.4,s*0.5); ctx.quadraticCurveTo(g*s*0.15,s*0.45,0,s*0.15);
      ctx.moveTo(0,-s*0.25); ctx.quadraticCurveTo(g*s*0.1,-s*0.5,g*s*0.3,-s*0.6); ctx.moveTo(g*s*0.38+s*0.06,-s*0.2); ctx.arc(g*s*0.38,-s*0.2,s*0.06,0,Math.PI*2); } ctx.moveTo(0,-s*0.25); ctx.lineTo(0,s*0.45); break;
    case 'hagstone': ctx.moveTo(s*0.65,0); ctx.ellipse(0,0,s*0.65,s*0.5,0.2,0,Math.PI*2); ctx.moveTo(s*0.22,-s*0.05); ctx.ellipse(s*0.08,-s*0.05,s*0.14,s*0.11,0.2,0,Math.PI*2); break;
    case 'blank': break;
    case 'kitsune': for(let k=0;k<7;k++){ const a=-Math.PI*0.9+k*Math.PI*0.8/6; ctx.moveTo(0,s*0.3); ctx.quadraticCurveTo(Math.cos(a)*s*0.4,s*0.3+Math.sin(a)*s*0.4,Math.cos(a)*s*0.8,s*0.1+Math.sin(a)*s*0.7); }
      ctx.moveTo(-s*0.18,s*0.05); ctx.lineTo(-s*0.1,-s*0.25); ctx.lineTo(0,-s*0.05); ctx.lineTo(s*0.1,-s*0.25); ctx.lineTo(s*0.18,s*0.05); ctx.lineTo(0,s*0.3); ctx.closePath(); break;
  }
  ctx.stroke();
}


function crtTable(ctx, w, h, mat, light, opts = {}){
  const M = TABLE_MATERIALS[mat] || TABLE_MATERIALS.baize, base = M.base, unit = Math.min(w, h);
  const lv = lightVec(light == null ? 315 : light), lampX = w/2 - lv.lx*w*0.28, lampY = h/2 - lv.ly*h*0.28;
  ctx.fillStyle = crtCss(base); ctx.fillRect(0, 0, w, h);

  const R = Math.random;
  if(M.kind === 'felt' || M.kind === 'velvet' || M.kind === 'cloth'){

    const n = Math.round(w*h/(unit*unit)*(M.kind === 'cloth' ? 2600 : 5200));
    for(let k = 0; k < n; k++){ const x = R()*w, y = R()*h, l = unit*(0.002 + R()*0.004), t = (R() - 0.5)*30;
      ctx.globalAlpha = 0.12; ctx.strokeStyle = crtCss(base.map(v => v + t)); ctx.lineWidth = Math.max(cpx(0.6), unit*0.0012);
      const a = M.kind === 'cloth' ? (k % 2 ? 0 : Math.PI/2) : R()*Math.PI; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); ctx.stroke(); }
    if(M.kind === 'velvet') for(let k = 0; k < 9; k++){ const x = R()*w, y = R()*h, r = unit*(0.08 + R()*0.18), g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, crtCss(crtMix(base, [255,255,255], 0.18), 0.35)); g.addColorStop(1, crtCss(base, 0)); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r*2, r*2); }
  } else if(M.kind === 'wood'){

    const boards = 3 + Math.floor(R()*3), bh = h/boards;
    for(let b = 0; b < boards; b++){ const tone = (R() - 0.5)*26; ctx.globalAlpha = 1; ctx.fillStyle = crtCss(base.map(v => v + tone)); ctx.fillRect(0, b*bh, w, bh);
      for(let k = 0; k < 60; k++){ const y0 = b*bh + R()*bh, ph = R()*6.28, amp = bh*0.04*(0.3 + R()), dk = (R() - 0.6)*40;
        ctx.globalAlpha = 0.18; ctx.strokeStyle = crtCss(base.map(v => v + dk)); ctx.lineWidth = Math.max(cpx(0.7), unit*(0.0008 + R()*0.0025)); ctx.beginPath();
        for(let x = 0; x <= w; x += w/80){ const y = y0 + Math.sin(x/w*6.28*1.3 + ph)*amp + Math.sin(x/w*6.28*5 + ph*2)*amp*0.25; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      ctx.globalAlpha = 0.5; ctx.strokeStyle = crtCss(base.map(v => v*0.45)); ctx.lineWidth = Math.max(cpx(1), unit*0.002); ctx.beginPath(); ctx.moveTo(0, b*bh); ctx.lineTo(w, b*bh); ctx.stroke(); }
  } else if(M.kind === 'marble' || M.kind === 'stone'){
    const dark = M.base[0] < 100, veins = M.kind === 'marble' ? 14 : 4;
    for(let k = 0; k < veins; k++){ let x = R()*w, y = R()*h, a = R()*6.28; const c = dark ? [200, 196, 190] : [120, 116, 120];
      ctx.globalAlpha = M.kind === 'marble' ? 0.25 + R()*0.3 : 0.12; ctx.strokeStyle = crtCss(c); ctx.lineWidth = Math.max(cpx(0.6), unit*(0.0008 + R()*0.003)); ctx.beginPath(); ctx.moveTo(x, y);
      for(let s = 0; s < 60; s++){ a += (R() - 0.5)*0.6; x += Math.cos(a)*unit*0.02; y += Math.sin(a)*unit*0.02; ctx.lineTo(x, y); } ctx.stroke(); }
    const n = Math.round(w*h/(unit*unit)*1800);
    for(let k = 0; k < n; k++){ ctx.globalAlpha = 0.08; ctx.fillStyle = crtCss(base.map(v => v + (R() - 0.5)*50)); ctx.fillRect(R()*w, R()*h, unit*0.004, unit*0.004); }
  }

  ctx.globalAlpha = 1;
  const pool = ctx.createRadialGradient(lampX, lampY, unit*0.05, lampX, lampY, Math.hypot(w, h)*0.75);
  pool.addColorStop(0, 'rgba(255,240,214,0.16)'); pool.addColorStop(0.45, 'rgba(255,240,214,0)'); pool.addColorStop(1, `rgba(0,0,0,${opts.vignette == null ? 0.5 : opts.vignette})`);
  ctx.fillStyle = pool; ctx.fillRect(0, 0, w, h);
}

 
function crtLight(light, tilt){
  const lv = lightVec(light == null ? 315 : light), m = Math.hypot(lv.lx, lv.ly), T = Math.min(1, m), dx = m ? lv.lx/m : 0, dy = m ? lv.ly/m : 1;
  const len = 0.3 + 1.5*T*(tilt == null ? 1 : Math.min(1.2, tilt));
  return { sx: dx*len, sy: dy*len, tx: -dx, ty: -dy };
}

 
function crtRound(ctx, W, H, r, begin = true){ if(begin) ctx.beginPath(); ctx.moveTo(-W/2+r,-H/2); ctx.lineTo(W/2-r,-H/2); ctx.arc(W/2-r,-H/2+r,r,-Math.PI/2,0);
  ctx.lineTo(W/2,H/2-r); ctx.arc(W/2-r,H/2-r,r,0,Math.PI/2); ctx.lineTo(-W/2+r,H/2); ctx.arc(-W/2+r,H/2-r,r,Math.PI/2,Math.PI);
  ctx.lineTo(-W/2,-H/2+r); ctx.arc(-W/2+r,-H/2+r,r,Math.PI,Math.PI*1.5); ctx.closePath(); }







function crtShadow(ctx, shape, dx, dy, blur, alpha, steps = 6){

  const FAR = 40000; ctx.save();
  if(ctx.getTransform){ const m = ctx.getTransform(); ctx.setTransform(m.a, m.b, m.c, m.d, m.e - FAR, m.f); } else ctx.translate(-FAR, 0);
  ctx.beginPath();
  for(let k = 0; k <= steps; k++) shape(ctx, steps ? dx*k/steps : dx, steps ? dy*k/steps : dy);
  ctx.shadowColor = `rgba(0,0,0,${alpha})`; ctx.shadowBlur = Math.max(0.5, blur); ctx.shadowOffsetX = FAR; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#000'; ctx.fill('nonzero'); ctx.restore();
}
 
function crtVary(){ const R = Math.random; return { tone: (R() - 0.5)*0.09, warm: (R() - 0.5)*0.08, age: R(), spec: 0.6 + R()*0.8, phase: R()*6.28, bow: (R() - 0.5)*0.6, wear: R() }; }






function crtCard(ctx, W, H, face, look){
  const S = CARD_STOCKS[look.stock] || CARD_STOCKS.ivory, gilt = GILT[look.gilt], r = W*0.06, L = look.L || crtLight(315, 1);
  const V = crtVary(), dark = S.paper[0] < 100;

  const paper = crtMix(crtMix(S.paper, V.tone > 0 ? [255,255,255] : [0,0,0], Math.abs(V.tone)), V.warm > 0 ? [236, 206, 150] : [196, 206, 222], Math.abs(V.warm)*(dark ? 0.4 : 1));
  const ink = S.ink, cols = (look.suitCols || []).map(crtRGB);


  const dmgs = Array.isArray(look.dmg) ? look.dmg : look.dmg ? [look.dmg] : [], cut = crtCut(dmgs.find(d => crtCut(d)) || null), outline = (c, begin = true) => crtCardPath(c, W, H, r, cut, begin);



  const lift = W*(0.008 + (look.lift || 0)), rot = look.rot || 0, co = Math.cos(rot), si = Math.sin(rot);
  const toLocal = (px, py) => [px*co + py*si, -px*si + py*co];


  const engine = !!look.engine;
  if(!engine){ const [dx, dy] = toLocal(L.sx*lift, L.sy*lift);

    crtShadow(ctx, (c, ox, oy) => { c.save(); c.translate(ox, oy); outline(c, false); c.restore(); }, 0, 0, W*0.012, 0.42, 0);
    crtShadow(ctx, (c, ox, oy) => { c.save(); c.translate(ox, oy); outline(c, false); c.restore(); }, dx, dy, W*0.04, 0.26, 4); }
  outline(ctx); ctx.fillStyle = crtCss(paper); ctx.fill();

  const tx = L.tx*Math.cos(rot) + L.ty*Math.sin(rot), ty = -L.tx*Math.sin(rot) + L.ty*Math.cos(rot);
  const cg = ctx.createLinearGradient(tx*W*0.6, ty*H*0.6, -tx*W*0.6, -ty*H*0.6);
  cg.addColorStop(0, crtCss(crtMix(paper, [255,255,255], 0.12))); cg.addColorStop(1, crtCss(crtMix(paper, [0,0,0], 0.12)));
  if(!engine){ outline(ctx); ctx.fillStyle = cg; ctx.fill(); }

  const edge = gilt || crtMix(paper, [0,0,0], 0.3), eg = ctx.createLinearGradient(tx*W*0.5, ty*H*0.5, -tx*W*0.5, -ty*H*0.5);
  eg.addColorStop(0, crtCss(crtMix(edge, [255,255,255], 0.45))); eg.addColorStop(0.5, crtCss(edge)); eg.addColorStop(1, crtCss(crtMix(edge, [0,0,0], 0.45)));
  ctx.strokeStyle = engine ? crtCss(edge) : eg; ctx.lineWidth = Math.max(cpx(0.6), W*(gilt ? 0.011 : 0.005)); outline(ctx); ctx.stroke();
  ctx.save(); if(cut){ outline(ctx); ctx.clip(); } crtCardFace(ctx, W, H, face, { gilt, paper, ink, cols, r }); ctx.restore();
  crtCardFinish(ctx, W, H, r, S, V, paper, [tx, ty], dark, outline, engine);

  let cutDone = false;
  for(const d of dmgs){ const own = crtCut(d) ? (cutDone ? { ...d, kind: 'crease' } : d) : d; if(crtCut(own)) cutDone = true; crtDamage(ctx, W, H, r, own, paper, cols, [tx, ty], outline, !!face.back); }
}

 
function crtBackPattern(ctx, pat, W, H){
  const T = Math.PI*2; ctx.beginPath();
  switch(pat){
    case 0: for(let k = -8; k <= 8; k++){ ctx.moveTo(k*W*0.12 - H, -H); ctx.lineTo(k*W*0.12 + H, H); ctx.moveTo(k*W*0.12 + H, -H); ctx.lineTo(k*W*0.12 - H, H); } break;
    case 1: for(let k = 0; k < 36; k++){ const a = k/36*T; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*H, Math.sin(a)*H); } break;
    case 2: for(let k = 1; k < 12; k++){ ctx.moveTo(k*W*0.07, 0); ctx.arc(0, 0, k*W*0.07, 0, T); } break;
    case 3: { const q = W*0.09; ctx.stroke(); for(let i = -8; i < 8; i++) for(let j = -10; j < 10; j++) if((i + j) & 1) ctx.fillRect(i*q, j*q, q, q); ctx.beginPath(); break; }
    case 4: { const q = W*0.1; for(let j = -10; j <= 10; j++) for(let i = -6; i <= 6; i++){ const x = i*q + (j & 1)*q/2, y = j*q*0.55; ctx.moveTo(x + q/2, y); ctx.arc(x, y, q/2, 0, Math.PI); } break; }
    case 5: { const q = W*0.13; for(let j = -8; j <= 8; j++) for(let i = -5; i <= 5; i++){ const x = i*q + (j & 1)*q/2, y = j*q*0.7, a = q*0.22;
      ctx.moveTo(x, y - a); ctx.lineTo(x + a*0.25, y - a*0.25); ctx.lineTo(x + a, y); ctx.lineTo(x + a*0.25, y + a*0.25); ctx.lineTo(x, y + a); ctx.lineTo(x - a*0.25, y + a*0.25); ctx.lineTo(x - a, y); ctx.lineTo(x - a*0.25, y - a*0.25); ctx.closePath(); } ctx.fill(); ctx.beginPath(); break; }
    case 6: for(let j = -14; j <= 14; j++){ const y0 = j*W*0.07; ctx.moveTo(-W, y0); for(let x = -W; x <= W; x += W*0.04) ctx.lineTo(x, y0 + Math.sin(x/W*Math.PI*6)*W*0.025*(j & 1 ? -1 : 1)); } break;
    case 7: { for(let k = 0; k < 12; k++){ const a = k/12*T, x = Math.cos(a)*W*0.33, y = Math.sin(a)*W*0.33*1.3, q = W*0.045; ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, T); }
      ctx.fill(); ctx.beginPath(); for(let j = -9; j <= 9; j++) for(let i = -5; i <= 5; i++){ const x = i*W*0.12, y = j*W*0.12; if(Math.hypot(x, y/1.3) > W*0.42){ ctx.moveTo(x + W*0.01, y); ctx.arc(x, y, W*0.01, 0, T); } } ctx.fill(); ctx.beginPath();
      for(let k = 0; k < 12; k++){ const a = k/12*T, x = Math.cos(a)*W*0.33, y = Math.sin(a)*W*0.33*1.3; ctx.moveTo(x + W*0.045, y); ctx.arc(x, y, W*0.045, 0, T); } break; }
    case 8: for(const [sx, sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]) for(let k = 0; k < 3; k++){ const cx = sx*W*(0.22 + k*0.06), cy = sy*H*(0.18 + k*0.1);
      ctx.moveTo(cx, cy); for(let t = 0; t <= 1; t += 0.05){ const a = t*T*1.4, rr = W*0.1*(1 - t*0.8); ctx.lineTo(cx + sx*Math.cos(a)*rr, cy + sy*Math.sin(a)*rr); } } break;
    default: { ctx.moveTo(-W, -H); ctx.lineTo(W, H); ctx.lineTo(W, -H); ctx.closePath(); ctx.globalAlpha *= 0.4; ctx.fill(); ctx.globalAlpha /= 0.4; ctx.beginPath();
      for(let k = -6; k <= 6; k++){ const x = k*W*0.1, y = k*H*0.1; ctx.moveTo(x, y - W*0.03); ctx.lineTo(x + W*0.03, y); ctx.lineTo(x, y + W*0.03); ctx.lineTo(x - W*0.03, y); ctx.closePath(); } break; }
  }
  ctx.stroke();
}
 
function crtBack(){ const R = Math.random;
  return { back: true, backCol: Math.floor(R()*4), pattern: Math.floor(R()*10), medal: crtPick(CRT_MEDALS), border: Math.floor(R()*3), bleed: R() < 0.3,
    fox: R() < 0.05, off: R() < 0.04 ? [(R() - 0.5)*0.08, (R() - 0.5)*0.06] : null }; }

 
function crtCardFace(ctx, W, H, face, { gilt, paper, ink, cols, r }){
  ctx.strokeStyle = crtCss(ink); ctx.fillStyle = crtCss(ink); ctx.lineWidth = Math.max(cpx(0.7), W*0.01); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fw = W*0.84, fh = H*0.88;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if(face.back){




    const bc = cols.length ? cols[face.backCol || 0] : ink, lite = crtMix(bc, [255,255,255], 0.45), bleed = face.bleed;
    const bw = bleed ? W*0.97 : fw, bh = bleed ? H*0.975 : fh;
    ctx.save(); crtRound(ctx, bw, bh, r*0.6); ctx.clip(); ctx.fillStyle = crtCss(crtMix(bc, paper, 0.25)); ctx.fillRect(-W, -H, W*2, H*2);
    if(face.off) ctx.translate(face.off[0]*W, face.off[1]*H);
    ctx.strokeStyle = crtCss(lite); ctx.fillStyle = crtCss(lite, 0.5); ctx.lineWidth = Math.max(cpx(0.6), W*0.008); ctx.globalAlpha = 0.6;
    crtBackPattern(ctx, face.pattern || 0, W, H);
    if(face.fox){ ctx.globalAlpha = 0.85; ctx.save(); ctx.translate(bw*0.36, bh*0.4); ctx.lineWidth = Math.max(cpx(0.4), W*0.008); crtEmblem(ctx, 'fox', W*0.06); ctx.restore(); }
    ctx.restore(); ctx.globalAlpha = 1;

    ctx.strokeStyle = crtCss(gilt ? crtMix(gilt, bc, 0.3) : lite); ctx.lineWidth = Math.max(cpx(0.6), W*0.012);
    const rule = (k) => { crtRound(ctx, bw - k*W, bh - k*W, r*0.5); ctx.stroke(); };
    if(face.border === 2){ ctx.setLineDash([W*0.012, W*0.025]); rule(0.06); ctx.setLineDash([]); }
    else { rule(0.06); if(face.border === 1){ ctx.lineWidth *= 0.5; rule(0.1); } }

    ctx.save(); if(face.off) ctx.translate(face.off[0]*W, face.off[1]*H);
    ctx.fillStyle = crtCss(paper); ctx.strokeStyle = crtCss(lite); ctx.lineWidth = Math.max(cpx(0.6), W*0.012); ctx.beginPath(); ctx.arc(0, 0, W*0.22, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = crtCss(ink); ctx.fillStyle = crtCss(ink); ctx.lineWidth = Math.max(cpx(0.7), W*0.01);
    crtEmblem(ctx, face.medal || 'sigil', W*0.2); ctx.restore();
    return;
  }

  ctx.strokeRect(-fw/2, -fh/2, fw, fh); ctx.strokeRect(-fw/2 + W*0.03, -fh/2 + W*0.03, fw - W*0.06, fh - W*0.06);
  for(const [sx2, sy2] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const x = sx2*(fw/2 - W*0.015), y = sy2*(fh/2 - W*0.015); ctx.beginPath(); ctx.moveTo(x, y - W*0.03); ctx.lineTo(x + W*0.03, y); ctx.lineTo(x, y + W*0.03); ctx.lineTo(x - W*0.03, y); ctx.closePath(); ctx.fill(); }
  if(face.major){
    const card = face.major;
    ctx.font = `${W*0.11}px ${CRT_SERIF}`; ctx.fillText(card[0], 0, -fh/2 + W*0.13);
    ctx.save(); ctx.translate(0, -H*0.04); ctx.lineWidth = Math.max(cpx(0.8), W*0.016);
    if(face.rare){ ctx.globalAlpha = 0.35; ctx.beginPath(); for(let k = 0; k < 24; k++){ const a = k/24*Math.PI*2; ctx.moveTo(Math.cos(a)*W*0.36, Math.sin(a)*W*0.36); ctx.lineTo(Math.cos(a)*W*0.42, Math.sin(a)*W*0.42); } ctx.stroke(); ctx.globalAlpha = 1; }
    if(gilt){ ctx.strokeStyle = crtCss(crtMix(gilt, ink, 0.35)); ctx.fillStyle = ctx.strokeStyle; }
    crtEmblem(ctx, card[2], W*0.32); ctx.restore();
    ctx.strokeStyle = crtCss(ink); ctx.fillStyle = crtCss(ink);
    ctx.strokeRect(-fw/2 + W*0.07, fh/2 - W*0.24, fw - W*0.14, W*0.14);
    ctx.font = `${W*0.075}px ${CRT_SERIF}`; ctx.fillText(card[1].toUpperCase(), 0, fh/2 - W*0.17);
    return;
  }

  const e = face.suit || 0, col = cols[e] || ink;
  ctx.strokeStyle = crtCss(col); ctx.fillStyle = crtCss(crtMix(col, paper, 0.35)); ctx.lineWidth = Math.max(cpx(0.8), W*0.014);
  const ROM = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  if(typeof face.rank === 'string'){
    crtElement(ctx, 0, -H*0.06, W*0.22, e, true); ctx.beginPath(); ctx.arc(0, -H*0.06, W*0.32, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = crtCss(ink); ctx.strokeStyle = crtCss(ink); ctx.lineWidth = Math.max(cpx(0.7), W*0.01);
    ctx.font = `${W*0.075}px ${CRT_SERIF}`; ctx.fillText((face.rank + ' of ' + CRT_SUITS[e]).toUpperCase(), 0, fh/2 - W*0.17); ctx.strokeRect(-fw/2 + W*0.07, fh/2 - W*0.24, fw - W*0.14, W*0.14);
  } else {
    const rank = Math.max(1, Math.min(10, face.rank || 1));
    const PIPS = {1:[[0,0]],2:[[0,-0.5],[0,0.5]],3:[[0,-0.55],[0,0],[0,0.55]],4:[[-0.45,-0.5],[0.45,-0.5],[-0.45,0.5],[0.45,0.5]],5:[[-0.45,-0.5],[0.45,-0.5],[0,0],[-0.45,0.5],[0.45,0.5]],
      6:[[-0.45,-0.55],[0.45,-0.55],[-0.45,0],[0.45,0],[-0.45,0.55],[0.45,0.55]],7:[[-0.45,-0.55],[0.45,-0.55],[0,-0.27],[-0.45,0],[0.45,0],[-0.45,0.55],[0.45,0.55]],
      8:[[-0.45,-0.55],[0.45,-0.55],[0,-0.27],[-0.45,0],[0.45,0],[0,0.27],[-0.45,0.55],[0.45,0.55]],9:[[-0.45,-0.6],[0.45,-0.6],[-0.45,-0.2],[0.45,-0.2],[0,0],[-0.45,0.2],[0.45,0.2],[-0.45,0.6],[0.45,0.6]],
      10:[[-0.45,-0.6],[0.45,-0.6],[0,-0.4],[-0.45,-0.2],[0.45,-0.2],[-0.45,0.2],[0.45,0.2],[0,0.4],[-0.45,0.6],[0.45,0.6]]};
    for(const [u, v] of PIPS[rank]) crtElement(ctx, u*fw*0.38, v*fh*0.38, W*(rank === 1 ? 0.2 : 0.07), e, true);
    ctx.fillStyle = crtCss(col); ctx.font = `${W*0.1}px ${CRT_SERIF}`; ctx.fillText(ROM[rank - 1], -fw/2 + W*0.1, -fh/2 + W*0.11);
    ctx.save(); ctx.rotate(Math.PI); ctx.fillText(ROM[rank - 1], -fw/2 + W*0.1, -fh/2 + W*0.11); ctx.restore();
  }
}







function crtCardFinish(ctx, W, H, r, S, V, paper, [tx, ty], dark, outline = c => crtRound(c, W, H, r), engine = false){
  const R = Math.random;
  ctx.save(); outline(ctx); ctx.clip();

  const n = Math.round(26 + V.age*30);
  for(let k = 0; k < n; k++){ const d = R() < 0.5; ctx.fillStyle = d ? 'rgba(60,40,20,0.07)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect((R() - 0.5)*W, (R() - 0.5)*H, W*(0.004 + R()*0.012), W*(0.002 + R()*0.004)); }

  if(!dark && V.age > 0.6){ for(let k = 0; k < 3 + Math.floor(V.age*5); k++){ const x = (R() - 0.5)*W*0.9, y = (R() - 0.5)*H*0.9, q = W*(0.01 + R()*0.03), g = ctx.createRadialGradient(x, y, 0, x, y, q);
      g.addColorStop(0, 'rgba(150,100,50,0.16)'); g.addColorStop(1, 'rgba(150,100,50,0)'); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q*2, q*2); }
    ctx.strokeStyle = 'rgba(150,110,60,0.12)'; ctx.lineWidth = W*0.05; outline(ctx); ctx.stroke(); }

  if(V.wear > 0.45) for(const [cx, cy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) if(R() < 0.45){ const x = cx*W/2, y = cy*H/2, q = W*(0.08 + R()*0.08), g = ctx.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, `rgba(255,255,255,${dark ? 0.22 : 0.18})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q*2, q*2); }
  if(engine){ ctx.restore(); return; }

  const gl = Math.max(0.13, S.gloss)*V.spec, along = 0.5 + 0.32*Math.sin(V.phase);
  const ax = -ty, ay = tx, bx = tx + ax*V.bow, by = ty + ay*V.bow, m = Math.hypot(bx, by) || 1;
  const ux = bx/m*Math.hypot(W, H)*0.5, uy = by/m*Math.hypot(W, H)*0.5;
  const sh = ctx.createLinearGradient(ux, uy, -ux, -uy), wdt = 0.1 + 0.12*(1 - S.gloss);
  sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(Math.max(0.01, along - wdt), 'rgba(255,255,255,0)');
  sh.addColorStop(along, `rgba(255,252,244,${Math.min(0.5, gl*0.7)})`); sh.addColorStop(Math.min(0.99, along + wdt), 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = sh; ctx.fillRect(-W, -H, W*2, H*2);

  if(S.gloss > 0.12){ const x = tx*W*0.3, y = ty*H*0.3, q = W*(0.25 + 0.2*V.spec), g = ctx.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, `rgba(255,255,255,${S.gloss*0.35*V.spec})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q*2, q*2); }
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();

  ctx.save(); const eg = ctx.createLinearGradient(tx*W*0.5, ty*H*0.5, 0, 0);
  eg.addColorStop(0, `rgba(255,255,255,${0.25 + gl*0.5})`); eg.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.strokeStyle = eg; ctx.lineWidth = Math.max(cpx(0.5), W*0.006); outline(ctx); ctx.stroke(); ctx.restore();
}

 
function crtCoin(ctx, x, y, r, coin, look){
  const V = crtVary(), L = look.L || crtLight(315, 1), lift = r*(0.06 + (look.lift || 0)), R = Math.random;

  const TONES = { silver: [[186, 160, 110], [110, 124, 150]], gold: [[196, 128, 70], [150, 140, 90]], copper: [[110, 70, 50], [96, 120, 100]], bronze: [[110, 90, 60], [90, 116, 96]], iron: [[120, 90, 70], [70, 74, 80]] };
  const base = crtRGB(COIN_METALS[coin.metal] || COIN_METALS.gold), tone = (TONES[coin.metal] || TONES.gold)[V.phase < 3.14 ? 0 : 1];
  const M = crtMix(crtMix(base, tone, V.age*0.4), [0,0,0], 0.1 + V.wear*0.1);

  const engine = !!look.engine;
  if(!look.noShadow && !engine){ const dx = L.sx*lift, dy = L.sy*lift;
    crtShadow(ctx, (c, ox, oy) => { c.moveTo(x + ox + r, y + oy); c.arc(x + ox, y + oy, r, 0, Math.PI*2); }, dx, dy, r*0.16, 0.5, 3);
    crtShadow(ctx, (c, ox, oy) => { c.moveTo(x + ox + r, y + oy); c.arc(x + ox, y + oy, r, 0, Math.PI*2); }, dx*2.2, dy*2.2, r*0.5, 0.18, 3); }
  if(!engine){ ctx.beginPath(); ctx.arc(x + L.sx*r*0.035, y + L.sy*r*0.035, r, 0, Math.PI*2); ctx.fillStyle = crtCss(crtMix(M, [0,0,0], 0.55)); ctx.fill(); }

  const hx = x + L.tx*r*0.45, hy = y + L.ty*r*0.45, g = ctx.createRadialGradient(hx, hy, r*0.05, x, y, r*1.05);
  g.addColorStop(0, crtCss(crtMix(M, [255,255,255], 0.3))); g.addColorStop(0.5, crtCss(M)); g.addColorStop(1, crtCss(crtMix(M, [0,0,0], 0.5)));
  ctx.fillStyle = engine ? crtCss(M) : g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.clip();

  ctx.lineWidth = Math.max(cpx(0.3), r*0.012);
  for(let k = 3; k < 15; k++){ ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'; ctx.beginPath(); ctx.arc(x, y, r*k/16, 0, Math.PI*2); ctx.stroke(); }
  for(let k = 0; k < 4 + Math.floor(V.wear*10); k++){ const a = R()*6.28, q = r*(0.15 + R()*0.6), sx0 = x + (R() - 0.5)*r*1.4, sy0 = y + (R() - 0.5)*r*1.4;
    ctx.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx0 + Math.cos(a)*q, sy0 + Math.sin(a)*q); ctx.stroke(); }
  for(let k = 0; k < 10; k++){ ctx.fillStyle = `rgba(${R() < 0.5 ? '40,30,20' : '255,255,255'},0.14)`; ctx.fillRect(x + (R() - 0.5)*r*1.6, y + (R() - 0.5)*r*1.6, r*0.04, r*0.04); }
  ctx.restore();

  const rg = ctx.createLinearGradient(x + L.tx*r, y + L.ty*r, x - L.tx*r, y - L.ty*r);
  rg.addColorStop(0, crtCss(crtMix(M, [255,255,255], 0.45))); rg.addColorStop(0.5, crtCss(M)); rg.addColorStop(1, crtCss(crtMix(M, [0,0,0], 0.55)));
  ctx.strokeStyle = engine ? crtCss(crtMix(M, [255,255,255], 0.08)) : rg; ctx.lineWidth = Math.max(cpx(0.8), r*0.13); ctx.beginPath(); ctx.arc(x, y, r*0.91, 0, Math.PI*2); ctx.stroke();
  const beads = Math.max(12, Math.round(r*0.9)), br = r*0.035;
  for(let k = 0; k < beads; k++){ const a = k/beads*Math.PI*2, bx = x + Math.cos(a)*r*0.76, by = y + Math.sin(a)*r*0.76, lit = Math.cos(a)*L.tx + Math.sin(a)*L.ty;
    ctx.fillStyle = crtCss(engine ? M : crtMix(M, lit > 0 ? [255,255,255] : [0,0,0], Math.abs(lit)*0.4 + 0.05)); ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2); ctx.fill(); }

  ctx.save(); ctx.translate(x, y); ctx.rotate(coin.turn || 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const struck = coin.tails ? String(coin.value || 1) : coin.mark, [lx, ly] = [L.tx*Math.cos(-(coin.turn || 0)) - L.ty*Math.sin(-(coin.turn || 0)), L.tx*Math.sin(-(coin.turn || 0)) + L.ty*Math.cos(-(coin.turn || 0))];
  ctx.font = coin.tails ? `bold ${r*0.85}px ${CRT_SERIF}` : `${r*1.0}px ${GLYPH_FONT}`;
  if(!engine){ ctx.fillStyle = crtCss(crtMix(M, [0,0,0], 0.62), 0.85); ctx.fillText(struck, -lx*r*0.06, -ly*r*0.06);
    ctx.fillStyle = crtCss(crtMix(M, [255,255,255], 0.42), 0.8); ctx.fillText(struck, lx*r*0.05, ly*r*0.05); }
  ctx.fillStyle = crtCss(engine ? crtMix(M, [0,0,0], 0.12) : M); ctx.fillText(struck, 0, 0);
  ctx.restore();
  if(engine) return;

  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const sx1 = x + L.tx*r*0.42, sy1 = y + L.ty*r*0.42, sg = ctx.createRadialGradient(sx1, sy1, 0, sx1, sy1, r*0.55);
  sg.addColorStop(0, 'rgba(255,250,236,0.55)'); sg.addColorStop(0.18, 'rgba(255,250,236,0.22)'); sg.addColorStop(1, 'rgba(255,250,236,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill(); ctx.restore();
}
 
function crtStack(ctx, x, y, r, n, coin, look){
  const M = crtRGB(COIN_METALS[coin.metal] || COIN_METALS.gold), L = look.L || crtLight(315, 1), t = r*0.16;

  const reach = n*t*0.5, ell = (c, ox, oy) => { c.moveTo(x + ox + r, y + oy); c.ellipse(x + ox, y + oy, r, r*0.42, 0, 0, Math.PI*2); };
  const engine = !!look.engine;
  if(!engine){ crtShadow(ctx, ell, L.sx*r*0.05, L.sy*r*0.05, r*0.15, 0.5, 2);
    crtShadow(ctx, ell, L.sx*reach, L.sy*reach, r*0.35, 0.3, Math.max(4, n)); }
  for(let k = 0; k < n; k++){
    const yy = y - k*t, dx = (Math.random() - 0.5)*r*0.08;
    ctx.save();
    const side = ctx.createLinearGradient(x - r, 0, x + r, 0); side.addColorStop(0, crtCss(crtMix(M, [0,0,0], L.tx < 0 ? 0.1 : 0.5))); side.addColorStop(0.5, crtCss(M)); side.addColorStop(1, crtCss(crtMix(M, [0,0,0], L.tx > 0 ? 0.1 : 0.5)));
    ctx.fillStyle = engine ? crtCss(crtMix(M, [0,0,0], 0.15)) : side; ctx.beginPath(); ctx.ellipse(x + dx, yy, r, r*0.42, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = crtCss(crtMix(M, [0,0,0], 0.5), 0.6); ctx.lineWidth = Math.max(cpx(0.5), r*0.03); ctx.beginPath(); ctx.ellipse(x + dx, yy, r, r*0.42, 0, 0, Math.PI); ctx.stroke();
  }

  ctx.save(); ctx.translate(x, y - (n - 1)*t); ctx.scale(1, 0.42); crtCoin(ctx, 0, -t*0.6/0.42, r, coin, { L: { ...L, sx: 0, sy: 0 }, noShadow: true, engine }); ctx.restore();
}








function crtDeal(game, w, h, opts){
  const out = [], cw = opts.cw, ch = cw*1.7, sc = opts.scatter || 0, suits = opts.suits || [0, 1, 2, 3], coinage = opts.coinage || COINAGES[0], R = Math.random;
  const wear = opts.wear ?? 0.3, back = crtBack(), stranger = crtBack(), unit = Math.min(w, h);
  const jig = (v, a) => v + (R() - 0.5)*a;


  const harm = () => { if(!(R() < wear*0.85)) return null; const list = [crtDamageFor(R, back)];
    if(R() < wear*0.55) list.push(crtDamageFor(R, back)); if(R() < wear*0.3) list.push(crtDamageFor(R, back)); return list; };
  const mess = (x, y, rot, face, lift = 0) => out.push({ kind: 'card', x: jig(x, cw*sc*0.6), y: jig(y, cw*sc*0.6), rot: jig(rot, sc*0.6), face, lift, dmg: harm() });
  const rank = () => R() < 0.2 ? crtPick(['Page', 'Knight', 'Queen', 'King']) : 1 + Math.floor(R()*10);

  const suitCard = () => ({ suit: R() < 0.004 ? 4 : crtPick(suits), rank: rank() });
  const anyCard = () => R() < 0.035 ? { major: pickWeighted(CRT_RARE), rare: true } : R() < 0.3 ? { major: crtPick(CRT_ARCANA) } : suitCard();

  const backCard = () => R() < 0.015 ? stranger : back;
  const pile = (x, y, n, rot = 0) => { for(let k = 0; k < n; k++) mess(x + k*cw*0.006, y - k*cw*0.008, rot + (R() - 0.5)*0.05, backCard(), k*0.01); };
  const coinOf = () => { const foreign = R() < 0.03 ? crtPick(COINAGES) : coinage;
    return { mark: foreign.mark, metal: foreign.metal, tails: R() < 0.4, value: crtPick([1, 1, 5, 10, 20]), turn: R()*6.28 }; };
  const coins = (x, y, n, spread) => { for(let k = 0; k < n; k++) out.push({ kind: 'coin', x: jig(x, spread), y: jig(y, spread), r: cw*(0.16 + R()*0.05), coin: coinOf() }); };
  const stack = (x, y, n) => out.push({ kind: 'stack', x, y, r: cw*0.19, n, coin: { mark: coinage.mark, metal: coinage.metal, turn: R()*6.28 } });
  const tok = crtTokenKind(), tokens = (x, y, n, spread) => { for(let k = 0; k < n; k++) out.push({ kind: 'token', x: jig(x, spread), y: jig(y, spread), r: cw*(0.09 + R()*0.04), tok }); };
  const prop = (type, x, y, extra) => out.push(crtObject(type, x, y, cw, extra));
  const money = Math.random() < opts.stakes;

  const seat = (a, d) => [w/2 + Math.cos(a)*w*d, h/2 + Math.sin(a)*h*d];
  const hand = (a, n, up, spread = 0.12, d = 0.42) => { const [x, y] = seat(a, d), rot = a + Math.PI/2;
    for(let k = 0; k < n; k++){ const f = (k - (n - 1)/2)*spread, px = x + Math.cos(rot)*f*cw*2.1, py = y + Math.sin(rot)*f*cw*2.1;
      mess(px, py, rot - Math.PI + f*1.1, up ? suitCard() : backCard(), k*0.004); }

    if(R() < 0.02) mess(x + Math.cos(rot)*cw*0.9, y + Math.sin(rot)*cw*0.9 + cw*0.3, rot - Math.PI + 0.5, { suit: crtPick(suits), rank: 1 }, -0.004); };
  const scoreSheet = () => { const [x, y] = crtPick([[0.1, 0.12], [0.9, 0.12], [0.1, 0.88], [0.9, 0.88]]); prop('score', w*x, h*y, { rot: (R() - 0.5)*0.5 }); };
  const n = Math.max(0.2, opts.count || 1);
  if(game === 'reading'){

    const cx = w*(0.42 + R()*0.08), cy = h*0.5, spread = crtPick(['cross', 'cross', 'line', 'horseshoe', 'grid', 'star']);
    const [px, py] = crtPick([[0.86, 0.12], [0.14, 0.12], [0.86, 0.88]]); pile(w*px, h*py, 8);
    if(spread === 'cross'){

      const g = ch*1.15; for(const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) mess(cx + dx*cw*1.6, cy + dy*g, 0, anyCard());
      mess(cx, cy, 0, anyCard()); mess(cx, cy, Math.PI/2, anyCard(), 0.02);
      for(let k = 0; k < 4; k++) mess(w*0.8, h*0.88 - k*ch*0.62*Math.min(1, n), 0, anyCard());
    } else if(spread === 'line'){ const k = R() < 0.5 ? 3 : 5; for(let i = 0; i < k; i++) mess(w/2 + (i - (k - 1)/2)*cw*1.25, cy, 0, anyCard()); }
    else if(spread === 'horseshoe'){ const rad = Math.min(unit*0.32, ch*1.9); for(let i = 0; i < 7; i++){ const a = Math.PI*(1.1 - i/6*1.2); mess(w/2 + Math.cos(a)*rad, cy + 0.2*rad - Math.sin(a)*rad*0.8, -(a - Math.PI/2)*0.35, anyCard()); } }
    else if(spread === 'grid'){ for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) mess(w/2 + (i - 1)*cw*1.2, cy + (j - 1)*ch*1.08, 0, anyCard()); if(R() < 0.4) mess(w/2, cy, Math.PI/2, anyCard(), 0.02); }
    else { const rad = Math.min(unit*0.3, ch*1.25); mess(w/2, cy, 0, anyCard()); for(let i = 0; i < 5; i++){ const a = -Math.PI/2 + i/5*Math.PI*2; mess(w/2 + Math.cos(a)*rad, cy + Math.sin(a)*rad, a + Math.PI/2, anyCard()); } }
    if(spread !== 'cross' && R() < 0.4) mess(w*0.12, h*0.5, 0, { major: crtPick(CRT_ARCANA) });
    if(money) coins(w*0.15, h*0.85, Math.round(3*n), cw*0.5);
  } else if(game === 'trick'){

    const players = 2 + Math.floor(R()*4), handN = Math.max(2, Math.round(5*n));
    for(let p = 0; p < players; p++){ const a = Math.PI/2 + p/players*Math.PI*2; hand(a, handN, p === 0);

      const [tx, ty] = seat(a + 0.55, 0.36); if(R() < 0.7) pile(tx, ty, 1 + Math.floor(R()*4), a);
      if(money){ const [mx, my] = seat(a - 0.5, 0.33); stack(mx, my, 2 + Math.floor(R()*6)); } }
    const played = 1 + Math.floor(R()*players);
    for(let p = 0; p < played; p++){ const a = Math.PI/2 + p/players*Math.PI*2; mess(w/2 + Math.cos(a)*cw*0.7, h/2 + Math.sin(a)*cw*0.7, a + Math.PI/2 + (R() - 0.5)*0.4, suitCard(), 0.01*p); }

    mess(w*0.5 + cw*2.4, h*0.5 - ch*0.2, Math.PI/2, suitCard()); pile(w*0.5 + cw*2.4, h*0.5 - ch*0.2, 6);
    if(!money && R() < 0.6) scoreSheet();
  } else if(game === 'patience'){

    const cols = 5 + Math.floor(R()*4), gx = w/(cols + 0.5), top = h*0.34, step = ch*0.16, cwN = Math.round(3*n);
    if(cw > gx*0.86) return crtDeal(game, w, h, { ...opts, cw: gx*0.86 });
    for(let c = 0; c < cols; c++){ const x = gx*(c + 0.75), down = c, up = 1 + Math.floor(R()*Math.min(5, cwN + 1));
      for(let k = 0; k < down; k++) mess(x, top + k*step*0.6, 0, backCard(), k*0.003);
      for(let k = 0; k < up; k++) mess(x, top + down*step*0.6 + k*step*1.4, 0, { suit: crtPick(suits), rank: Math.max(1, 13 - c - k*1 - 3) > 10 ? crtPick(['Queen','King']) : Math.max(1, 10 - k) }, (down + k)*0.003); }
    suits.forEach((s, i) => mess(gx*(cols - suits.length + i + 0.75), h*0.12, 0, { suit: s, rank: 1 + Math.floor(R()*4) }));
    pile(gx*0.75, h*0.12, 10);
    for(let k = 0; k < 3; k++) mess(gx*1.75 + k*cw*0.22, h*0.12, 0, suitCard(), k*0.004);
  } else if(game === 'wager'){


    const players = 3 + Math.floor(R()*4);
    for(let p = 0; p < players; p++){ const a = Math.PI/2 + p/players*Math.PI*2; hand(a, 2, p === 0, 0.3);
      const [mx, my] = seat(a - 0.45, 0.32);
      if(money){ stack(mx, my, 3 + Math.floor(R()*9)); if(R() < 0.5) stack(mx + cw*0.45, my + cw*0.1, 2 + Math.floor(R()*5)); }
      else tokens(mx, my, 3 + Math.floor(R()*8), cw*0.5); }
    const shown = 3 + Math.floor(R()*3);
    for(let k = 0; k < 5; k++) mess(w/2 + (k - 2)*cw*1.12, h*0.46, 0, k < shown ? anyCard() : backCard());
    if(money){ coins(w/2, h*0.6, Math.round(10*n*(0.5 + opts.stakes)), cw*0.9);
      if(R() < 0.1) prop('iou', w/2 + (R() - 0.5)*cw, h*0.62, { v: { text: `${2 + Math.floor(R()*20)} ${coinage.name}` }, rot: (R() - 0.5)*0.8 }); }
    else tokens(w/2, h*0.6, Math.round(8*n), cw*0.8);
    pile(w/2 - cw*3.6, h*0.46, 9);
  } else if(game === 'crossroads'){

    const arms = 2 + Math.floor(R()*3), a0 = R() < 0.5 ? 0 : Math.PI/4, stepL = ch*0.72, len = Math.max(2, Math.min(Math.floor(unit*0.3/stepL), Math.round(2 + n)));
    mess(w/2, h/2, 0, anyCard());
    for(let k = 0; k < arms; k++){ const a = a0 + k*Math.PI*2/(arms === 3 ? 3 : 4) + (arms === 2 && k ? Math.PI/2 : 0);
      for(let i = 1; i <= len; i++) mess(w/2 + Math.cos(a)*stepL*i, h/2 + Math.sin(a)*stepL*i, a + Math.PI/2, i === len ? backCard() : suitCard(), i*0.003);
      hand(a, 3, k === 0, 0.14, 0.46);
      if(money){ const [mx, my] = seat(a + 0.4, 0.4); stack(mx, my, 2 + Math.floor(R()*5)); } }
    if(!money && R() < 0.4) scoreSheet();
  } else if(game === 'duel'){

    const side = w > h*1.25, k = 3 + Math.floor(R()*3);
    for(const near of [1, -1]){
      const a = side ? (near > 0 ? 0 : Math.PI) : (near > 0 ? Math.PI/2 : -Math.PI/2);
      hand(a, Math.max(2, Math.round(4*n)), near > 0, 0.12, 0.43);
      for(let i = 0; i < k; i++){ const off = (i - (k - 1)/2)*cw*1.15;
        const x = side ? w/2 + near*ch*0.85 : w/2 + off, y = side ? h/2 + off*1.0 : h/2 + near*ch*0.8;
        mess(x, y, side ? Math.PI/2 : 0, R() < 0.85 ? suitCard() : backCard(), 0); }
      const dx = side ? w/2 + near*ch*1.8 : w/2 + near*(k/2 + 0.9)*cw*1.15, dy = side ? h/2 - near*(k/2 + 0.9)*cw*1.15 : h/2 + near*ch*1.6;
      pile(dx, dy, 7, side ? Math.PI/2 : 0);
      if(money) stack(side ? dx : dx + near*cw*1.0, side ? dy + near*cw*1.0 : dy, 2 + Math.floor(R()*7)); }
    mess(w/2, h/2, side ? 0 : Math.PI/2, { major: R() < 0.06 ? pickWeighted(CRT_RARE) : crtPick(CRT_ARCANA) }, 0.01);
  } else if(game === 'ring'){

    const N = crtPick([7, 9, 11, 13]), rad = Math.min(unit*0.34, cw*N*0.26);
    const center = crtPick(['candle', 'ball', 'cup', 'hagstone', 'quartz', 'pile', 'pile']);
    if(center === 'pile') pile(w/2, h/2, 10, R()*6.28);
    for(let i = 0; i < N; i++){ const a = -Math.PI/2 + i/N*Math.PI*2; mess(w/2 + Math.cos(a)*rad, h/2 + Math.sin(a)*rad, a + Math.PI/2, R() < 0.4 ? anyCard() : backCard(), 0); }
    if(center !== 'pile') prop(center, w/2, h/2, { k: 1.1 });
    if(R() < 0.6) hand(Math.PI/2, Math.max(2, Math.round(3*n)), true, 0.14, 0.47);
    if(money) coins(w*0.82, h*0.86, Math.round(4*n), cw*0.5);
  } else if(game === 'stair'){

    const rows = 4 + Math.floor(R()*3), lean = (R() < 0.5 ? -1 : 1)*cw*0.3, rise = ch*0.42, base = h*0.5 + rise*(rows - 1)/2;
    for(let r = rows - 1; r >= 0; r--){ const count = rows - r, y = base - (rows - 1 - r)*rise, x0 = w/2 + (rows - 1 - r)*lean - (count - 1)/2*cw*1.08;
      for(let i = 0; i < count; i++) if(r === 0 || R() > 0.18) mess(x0 + i*cw*1.08, y, 0, R() < 0.9 ? suitCard() : backCard(), (rows - r)*0.003); }
    pile(w*0.14, h*0.86, 9); for(let k = 0; k < 3; k++) mess(w*0.14 + cw*1.3 + k*cw*0.25, h*0.86, 0, suitCard(), k*0.004);
    if(R() < 0.5) for(let k = 0; k < Math.round(3*n); k++) mess(w*0.86 + (R() - 0.5)*cw*0.4, h*0.86 + (R() - 0.5)*cw*0.3, (R() - 0.5)*0.6, suitCard(), k*0.004);
  } else if(game === 'market'){

    const players = 2 + Math.floor(R()*3), row = 4 + Math.floor(R()*3);
    pile(w/2 - (row/2 + 0.8)*cw*1.12, h/2, 12);
    for(let k = 0; k < row; k++) mess(w/2 + (k - (row - 1)/2)*cw*1.12 + cw*0.4, h/2, 0, anyCard());
    for(let p = 0; p < players; p++){ const a = Math.PI/2 + p/players*Math.PI*2; hand(a, Math.max(2, Math.round(3*n)), p === 0, 0.12, 0.44);
      const kept = 1 + Math.floor(R()*4), [kx, ky] = seat(a, 0.27);
      for(let i = 0; i < kept; i++) mess(kx + Math.cos(a + Math.PI/2)*(i - (kept - 1)/2)*cw*0.5, ky + Math.sin(a + Math.PI/2)*(i - (kept - 1)/2)*cw*0.5, a - Math.PI/2, suitCard(), i*0.004);
      if(money){ const [mx, my] = seat(a - 0.5, 0.36); coins(mx, my, 2 + Math.floor(R()*4), cw*0.3); } }
    if(!money && R() < 0.5) scoreSheet();
  } else if(game === 'abandoned'){

    const spill = Math.round(12*n), ax = w*(0.3 + R()*0.4), ay = h*(0.3 + R()*0.4), ar = unit*(0.15 + R()*0.15), a0 = R()*6.28;
    for(let k = 0; k < spill; k++){ const t = k/spill, a = a0 + t*2.4; mess(ax + Math.cos(a)*ar*(0.6 + t*0.6), ay + Math.sin(a)*ar*(0.6 + t*0.6), a + R()*1.2, R() < 0.3 ? anyCard() : backCard(), k*0.003); }
    for(let p = 0; p < 1 + Math.floor(R()*3); p++){ const hx = w*(0.15 + R()*0.7), hy = h*(0.15 + R()*0.7), hr = R()*6.28;
      for(let k = 0; k < 4; k++) mess(hx + Math.cos(hr)*k*cw*0.25, hy + Math.sin(hr)*k*cw*0.25, hr + k*0.15, backCard(), k*0.004); }
    const edge = crtPick([[0, 0.3 + R()*0.4], [1, 0.3 + R()*0.4], [0.3 + R()*0.4, 0], [0.3 + R()*0.4, 1]]);
    mess(w*edge[0], h*edge[1], R()*6.28, R() < 0.5 ? anyCard() : backCard());
    if(money) coins(w*(0.2 + R()*0.6), h*(0.2 + R()*0.6), Math.round(6*n), unit*0.25);
    if(R() < 0.6) prop('glass', w*(0.15 + R()*0.7), h*(0.15 + R()*0.7), { v: { level: 0 } });
  } else {

    const cols = Math.max(3, Math.round(5*Math.sqrt(n))), rows = Math.max(2, Math.round(cols*h/w*0.75)), gx = w/(cols + 0.5), gy = h/(rows + 0.5);
    const turned = new Set(); while(turned.size < Math.min(4, cols*rows)) turned.add(Math.floor(R()*cols*rows));
    const twin = anyCard();
    let t = 0;
    for(let r = 0; r < rows; r++) for(let c = 0; c < cols; c++){ const i = r*cols + c; mess(gx*(c + 0.75), gy*(r + 0.75), 0, turned.has(i) ? (t++ < 2 ? twin : anyCard()) : backCard()); }
    if(money) coins(w*0.88, h*0.9, Math.round(4*n), cw*0.4);
  }
  for(const it of out) if(it.kind === 'card') it.cw = cw;

  if(R() < 0.006){ const one = suitCard(); for(const it of out) if(it.kind === 'card' && !it.face.back) it.face = one; }
  return out;
}


const crtOr = (v, list) => (v && v !== 'seed' && list.includes(v)) ? v : crtPick(list);
function crtChooseTable(mat){ return crtOr(mat, Object.keys(TABLE_MATERIALS)); }
 
function crtChooseDeal(o = {}){
  const game = crtOr(o.game, Object.keys(CARD_GAMES)), stock = crtOr(o.stock, Object.keys(CARD_STOCKS)), gilt = crtOr(o.gilt, Object.keys(GILT));
  const coinage = COINAGES.find(c => c.name === o.coinage) || crtPick(COINAGES);

  const all = [0, 1, 2, 3].sort(() => Math.random() - 0.5), suits = all.slice(0, 2 + Math.floor(Math.random()*3)).sort();
  const k = parseInt(o.suits, 10);
  return { game, stock, gilt, coinage, suits: k >= 2 && k <= 4 ? all.slice(0, k).sort() : suits };
}









function crtPaintDeal(x, w, h, o){
  const unit = Math.min(w, h), count = Math.max(0.2, o.count ?? 1), cw = unit*0.11*(o.size ?? 1)*(0.85 + 0.3/Math.sqrt(Math.max(0.3, count)));
  const dealt = crtDeal(o.game, w, h, { cw, count, scatter: o.scatter ?? 0.22, stakes: o.stakes ?? 0.5, wear: o.wear ?? 0.3, suits: o.suits, coinage: o.coinage });
  const items = dealt.concat(crtTableObjects(dealt, w, h, cw, o.clutter ?? 0.4));
  const look = { stock: o.stock, gilt: o.gilt, suitCols: o.suitCols, L: crtLight(o.light, o.tilt), engine: !!o.hx };
  const draw = it => {
    if(it.kind === 'card'){ const k = it.cw || cw; x.save(); x.translate(it.x, it.y); x.rotate(it.rot); crtCard(x, k, k*1.7, it.face, { ...look, rot: it.rot, lift: it.lift, dmg: it.dmg }); x.restore(); }
    else if(it.kind === 'coin') crtCoin(x, it.x, it.y, it.r, it.coin, look);
    else if(it.kind === 'stack') crtStack(x, it.x, it.y, it.r, it.n, it.coin, look);
    else if(it.kind === 'token') crtToken(x, it.x, it.y, it.r, it.tok, look.L);
    else crtPaintObject(x, it, look.L);
  };
  const layer = it => it.kind !== 'object' ? 2 : it.layer === 'under' ? 0 : it.layer === 'flat' ? 1 : 3;
  for(const k of [0, 1, 2, 3]) for(const it of items) if(layer(it) === k) draw(it);
  x.globalAlpha = 1; x.shadowColor = 'transparent';
  if(o.hx) crtPaintMaps(o.hx, o.gx, items, cw, look, layer, [0, 1, 2, 3]);
  return { items, cw };
}






function crtPaintMaps(hx, gx, items, cw, look, layer, order){
  const grey = v => { const g = Math.round(Math.max(0, Math.min(1, v))*255); return `rgb(${g},${g},${g})`; }, step = 0.035;
  let level = 0.12;
  for(const k of order) for(const it of items){ if(layer(it) !== k) continue;
    if(it.kind === 'card'){ const W = it.cw || cw, H = W*1.7, r = W*0.06, S = CARD_STOCKS[look.stock] || CARD_STOCKS.ivory, gilt = GILT[look.gilt];
      level = Math.min(0.8, level + step + (it.lift || 0)*0.5);
      for(const [c, v, edge] of [[hx, level, level + step*0.4], [gx, 0.22 + Math.min(0.6, S.gloss*1.4), gilt ? 0.95 : 0.3]]){
        c.save(); c.translate(it.x, it.y); c.rotate(it.rot); crtRound(c, W, H, r); c.fillStyle = grey(v); c.fill();
        c.strokeStyle = grey(edge); c.lineWidth = Math.max(cpx(0.6), W*(gilt ? 0.011 : 0.005)); crtRound(c, W, H, r); c.stroke(); c.restore(); } }
    else if(it.kind === 'coin' || it.kind === 'stack'){ const n = it.kind === 'stack' ? it.n : 1, rr = it.r, t = rr*0.16, top = level + 0.04*n, cy = it.y - (n - 1)*t;
      if(n > 1){ hx.fillStyle = grey(level + 0.01*n); hx.beginPath(); hx.ellipse(it.x, it.y - (n - 1)*t/2, rr, rr*0.42 + (n - 1)*t/2, 0, 0, Math.PI*2); hx.fill(); }
      const sy = n > 1 ? 0.42 : 1, g = hx.createRadialGradient(it.x, cy, 0, it.x, cy, rr); g.addColorStop(0, grey(top + 0.1)); g.addColorStop(1, grey(top + 0.03));
      hx.save(); hx.translate(it.x, cy); hx.scale(1, sy); hx.translate(-it.x, -cy); hx.fillStyle = g; hx.beginPath(); hx.arc(it.x, cy, rr, 0, Math.PI*2); hx.fill();
      hx.strokeStyle = grey(top + 0.12); hx.lineWidth = Math.max(cpx(0.8), rr*0.13); hx.beginPath(); hx.arc(it.x, cy, rr*0.91, 0, Math.PI*2); hx.stroke();
      hx.font = it.coin.tails ? `bold ${rr*0.85}px ${CRT_SERIF}` : `${rr*1.0}px ${GLYPH_FONT}`; hx.textAlign = 'center'; hx.textBaseline = 'middle';
      hx.translate(it.x, cy); hx.rotate(it.coin.turn || 0); hx.fillStyle = grey(top + 0.05); hx.fillText(it.coin.tails ? String(it.coin.value || 1) : it.coin.mark, 0, 0); hx.restore();
      gx.save(); gx.translate(it.x, cy); gx.scale(1, sy); gx.fillStyle = grey(0.9); gx.beginPath(); gx.arc(0, 0, rr, 0, Math.PI*2); gx.fill(); gx.restore(); }
    else { const R0 = (it.s || it.r || cw*0.3)*0.5, g = hx.createRadialGradient(it.x, it.y, 0, it.x, it.y, R0);
      g.addColorStop(0, grey(level + (it.layer === 'tall' ? 0.25 : it.layer === 'flat' ? 0.015 : 0.03))); g.addColorStop(1, grey(level*0.5));
      hx.fillStyle = g; hx.beginPath(); hx.arc(it.x, it.y, R0, 0, Math.PI*2); hx.fill(); } }
}






const CRT_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const CRT_SEL = (key, label, options, def) => [key, label, 'select', def || options[0], { options }];
function crtStepCanvas(E){ const c = document.createElement('canvas'); c.width = E.ww; c.height = E.wh; return [c, c.getContext('2d', CPU)]; }
function crtMask(E, draw){ const [m, mx] = crtStepCanvas(E); mx.fillStyle = '#000'; mx.fillRect(0, 0, E.ww, E.wh); mx.save(); draw(mx); mx.restore(); return E.lum(E.readCanvas(m)); }
const CRT_SUIT_DEFAULTS = ['#B0303A', '#C9A33A', '#3E7D4F', '#2E5FA8'];
const crtIsCanvas = v => !!(v && typeof v === 'object' && typeof v.getContext === 'function');
 
function crtGround(E, v, grey = 128){
  const [c, x] = crtStepCanvas(E);
  if(crtIsCanvas(v)) x.drawImage(v, 0, 0, E.ww, E.wh);
  else if(v && v.r instanceof Float32Array){ const im = x.createImageData(E.ww, E.wh), d = im.data;
    for(let i = 0, q = 0; i < E.ww*E.wh; i++, q += 4){ d[q] = v.r[i]*255; d[q+1] = v.g[i]*255; d[q+2] = v.b[i]*255; d[q+3] = 255; } x.putImageData(im, 0, 0); }
  else { x.fillStyle = `rgb(${grey},${grey},${grey})`; x.fillRect(0, 0, E.ww, E.wh); }
  return [c, x];
}
function crtDealOpts(E, n){
  const { ctx, P, num, input } = E;
  const cols = [2, 3, 4, 5].map((j, i) => { const v = input(n, j); return Array.isArray(v) ? v.map(q => q*255) : crtRGB(CRT_SUIT_DEFAULTS[i]); });
  return { ...crtChooseDeal({ game: String(P(n, 'game', 'seed')), stock: String(P(n, 'stock', 'seed')), gilt: String(P(n, 'gilt', 'seed')), coinage: String(P(n, 'coinage', 'seed')), suits: String(P(n, 'suits', 'seed')) }),
    count: num(n, 'count', 100)/100, size: num(n, 'size', 100)/100, scatter: num(n, 'scatter', 20)/90, stakes: num(n, 'stakes', 50)/100,
    clutter: num(n, 'clutter', 40)/100, wear: num(n, 'wear', 30)/100,
    suitCols: cols, light: ctx.light, tilt: (ctx.lightTilt ?? 100)/100 };
}
const CARD_STEPS = {
  table: { cat: 'Textures', label: 'Table', ins: [], outs: ['image', 'grey'], io: { outs: ['image', 'field'] },
    params: [CRT_SEL('mat', 'Material', ['seed', ...Object.keys(TABLE_MATERIALS)]), CRT_R('lamp', 'Lamp', 50)], cost: () => 6,
    paint(E, n){ const { ww, wh, ctx, P, num } = E; const [c, x] = crtStepCanvas(E);
      crtTable(x, ww, wh, crtChooseTable(String(P(n, 'mat', 'seed'))), ctx.light, { vignette: num(n, 'lamp', 50)/100 }); return [c, null]; },
    run(E, n){ const im = E.readCanvas(this.paint(E, n)[0]); return [im, E.lum(im)]; } },
  deal: { cat: 'Marks', label: 'Card Deal', ins: ['table', 'fire hue', 'water hue', 'air hue', 'earth hue'], outs: ['image', 'mask', 'height', 'gloss'], io: { ins: ['image', 'colour', 'colour', 'colour', 'colour'], outs: ['image', 'field', 'field', 'field'] },
    params: [CRT_SEL('game', 'Game', ['seed', ...Object.keys(CARD_GAMES)]), CRT_SEL('stock', 'Card Stock', ['seed', ...Object.keys(CARD_STOCKS)]), CRT_SEL('gilt', 'Edge', ['seed', ...Object.keys(GILT)]),
      CRT_SEL('suits', 'Suits', ['seed', '2', '3', '4']), CRT_SEL('coinage', 'Coinage', ['seed', ...COINAGES.map(c => c.name)]),
      CRT_R('count', 'Cards in Play', 100, 20, 300), CRT_R('size', 'Card Size', 100, 50, 200), CRT_R('scatter', 'Scatter', 20, 0, 90), CRT_R('stakes', 'Stakes', 50),
      CRT_R('clutter', 'Clutter', 40), CRT_R('wear', 'Wear', 30), CRT_SEL('lighting', 'Lit By', ['its own painting', 'the light engine'])], cost: () => 8,


    paint(E, n){ const [c, x] = crtGround(E, E.input(n, 1)); const o = crtDealOpts(E, n);
      let hc = null, gc = null;
      if(String(E.P(n, 'lighting', 'its own painting')) === 'the light engine'){ let hx, gx; [hc, hx] = crtStepCanvas(E); [gc, gx] = crtStepCanvas(E);
        hx.fillStyle = '#000'; hx.fillRect(0, 0, E.ww, E.wh); hx.globalAlpha = 0.07; hx.drawImage(c, 0, 0); hx.globalAlpha = 1;
        gx.fillStyle = 'rgb(30,30,30)'; gx.fillRect(0, 0, E.ww, E.wh); o.hx = hx; o.gx = gx; }
      const d = crtPaintDeal(x, E.ww, E.wh, o); return [c, null, d, hc, gc]; },
    run(E, n){ const [c, , d, hc, gc] = this.paint(E, n), map = m => m ? E.lum(E.readCanvas(m)) : 0;
      return [E.readCanvas(c), crtMask(E, mx => { mx.fillStyle = '#fff'; for(const it of d.items){ if(it.kind === 'card'){ const k = it.cw || d.cw; mx.save(); mx.translate(it.x, it.y); mx.rotate(it.rot); mx.fillRect(-k/2, -k*0.85, k, k*1.7); mx.restore(); }
        else if(it.kind === 'object'){ if(it.layer !== 'under'){ mx.beginPath(); mx.arc(it.x, it.y, it.s*0.5, 0, Math.PI*2); mx.fill(); } }
        else { mx.beginPath(); mx.arc(it.x, it.y, it.r, 0, Math.PI*2); mx.fill(); } } }), map(hc), map(gc)]; } },

  objects: { cat: 'Marks', label: 'Table Objects', ins: ['ground'], outs: ['image', 'mask'], io: { ins: ['image'], outs: ['image', 'field'] },
    params: [CRT_SEL('kind', 'Kind', ['seed', ...Object.keys(TABLE_OBJECTS).filter(k => TABLE_OBJECTS[k].weight > 0)]), CRT_R('count', 'How Many', 4, 1, 24), CRT_R('size', 'Size', 100, 30, 300)], cost: () => 6,
    paint(E, n){ const { ww, wh, unit, ctx, P, num } = E; const [c, x] = crtGround(E, E.input(n, 1));
      const kind = String(P(n, 'kind', 'seed')), cw = unit*0.11*num(n, 'size', 100)/100, k = Math.round(num(n, 'count', 4)), L = crtLight(ctx.light, (ctx.lightTilt ?? 100)/100);
      const items = kind === 'seed' ? crtTableObjects([], ww, wh, cw, 1).slice(0, k) : [];
      if(kind !== 'seed') for(let i = 0; i < k; i++){ const it = crtObject(kind, 0, 0, cw); it.x = Math.random()*ww; it.y = Math.random()*wh; items.push(it); }
      while(kind === 'seed' && items.length < k){ const more = crtTableObjects(items, ww, wh, cw, 1); if(!more.length) break; items.push(...more.slice(0, k - items.length)); }
      for(const lay of ['under', 'flat', 'tall']) for(const it of items) if(it.layer === lay) crtPaintObject(x, it, L);
      return [c, null, items]; },
    run(E, n){ const [c, , items] = this.paint(E, n);
      return [E.readCanvas(c), crtMask(E, mx => { mx.fillStyle = '#fff'; for(const it of items){ mx.beginPath(); mx.arc(it.x, it.y, it.s*0.5, 0, Math.PI*2); mx.fill(); } })]; } },
  coins: { cat: 'Marks', label: 'Coins', ins: [], outs: ['image', 'mask'], io: { outs: ['image', 'field'] },
    params: [CRT_SEL('metal', 'Metal', Object.keys(COIN_METALS)), CRT_R('count', 'Coins', 30, 1, 200), CRT_R('size', 'Size', 100, 30, 300), CRT_R('stacks', 'Stacked', 30)], cost: () => 4,
    run(E, n){ const { ww, wh, unit, ctx, P, num, readCanvas } = E;
      const metal = String(P(n, 'metal', 'gold')), count = Math.round(num(n, 'count', 30)), r = unit*0.02*num(n, 'size', 100)/100, st = num(n, 'stacks', 30)/100;
      const L = crtLight(ctx.light, (ctx.lightTilt ?? 100)/100), items = [];
      for(let k = 0; k < count; k++){ const coin = { mark: crtPick(COINAGES).mark, metal, tails: Math.random() < 0.4, value: crtPick([1, 5, 10]), turn: Math.random()*6.28 };
        items.push(Math.random() < st ? { kind: 'stack', x: Math.random()*ww, y: Math.random()*wh, r, n: 2 + Math.floor(Math.random()*8), coin } : { kind: 'coin', x: Math.random()*ww, y: Math.random()*wh, r, coin }); }
      const [c, x] = crtStepCanvas(E); x.fillStyle = '#808080'; x.fillRect(0, 0, ww, wh);
      for(const it of items) it.kind === 'coin' ? crtCoin(x, it.x, it.y, it.r, it.coin, { L }) : crtStack(x, it.x, it.y, it.r, it.n, it.coin, { L });
      return [readCanvas(c), crtMask(E, mx => { mx.fillStyle = '#fff'; for(const it of items){ mx.beginPath(); mx.arc(it.x, it.y - (it.n ? it.n*it.r*0.08 : 0), it.r*(it.n ? 1.1 : 1), 0, Math.PI*2); mx.fill(); } })]; } },
};

Object.assign(CRT_KIT, { shadow: crtShadow, emblem: crtEmblem, element: crtElement, css: crtCss, mix: crtMix, rgb: crtRGB });
registerSteps(CARD_STEPS);


/* ==== chainsCards.js ==== */
registerChains({




  cards: { label: 'Cartomancy', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['accent', { slot: '1', name: 'First Suit' }, 40, 340],
      ['accent', { slot: '2', name: 'Second Suit' }, 40, 420],
      ['hue', { slot: '1', name: 'Third Suit Hue' }, 40, 500],
      ['hue', { slot: '2', name: 'Fourth Suit Hue' }, 40, 580],
      ['table', { mat: 'seed', lamp: 50 }, 320, 40],
      ['deal', { game: 'seed', stock: 'seed', gilt: 'seed', suits: 'seed', coinage: 'seed', count: 100, size: 100, scatter: 20, stakes: 50, clutter: 40, wear: 30, lighting: 'the light engine' }, 880, 120],
      ['surface', { name: 'Cartomancy', ground: 'colour' }, 1440, 160],
      ['knob', { slot: '4' }, 320, 300],
      ['knob', { slot: '5' }, 320, 400],
      ['backdrop', {}, 320, 520],
      ['blend', { mode: 'overlay', opacity: 100 }, 600, 60],
      ['material', { relief: 60, gloss: 45, shine: 55, shadow: 70, occlusion: 30, ambient: 40 }, 1160, 140]],
    wires: [[13, 1, 14, 1], [8, 1, 14, 2], [14, 1, 9, 1], [4, 1, 9, 2], [5, 1, 9, 3], [6, 1, 9, 4], [7, 1, 9, 5],
      [1, 1, 9, 'count'], [2, 1, 9, 'scatter'], [3, 1, 9, 'stakes'],
      [11, 1, 9, 'clutter'], [12, 1, 9, 'wear'], [9, 1, 15, 1], [9, 3, 15, 2], [9, 4, 15, 3], [15, 1, 10, 1]] },
});

packIn('cards');
