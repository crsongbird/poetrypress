
/* ==== floraKit.js ==== */
const flClamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const flHex = h => { const n = parseInt(String(h || '#808080').replace('#', '').slice(0, 6), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const flMix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const flCss = (c, k = 1, a = 1) => `rgba(${Math.round(flClamp(c[0]*k, 0, 255))},${Math.round(flClamp(c[1]*k, 0, 255))},${Math.round(flClamp(c[2]*k, 0, 255))},${a})`;
const SPC_TAU = Math.PI*2, SPC_UP = -Math.PI/2;
const spcGrey = v => { const g = Math.round(flClamp(v)*255); return `rgb(${g},${g},${g})`; };
const spcAngTo = (a, b) => { let d = b - a; while(d > Math.PI) d -= SPC_TAU; while(d < -Math.PI) d += SPC_TAU; return d; };




const SPC_SHAPES = {
  linear:      [[0, 0.55], [0.06, 0.95], [0.5, 1], [0.82, 0.85], [0.95, 0.42], [1, 0]],
  strap:       [[0, 0.72], [0.12, 0.96], [0.35, 1], [0.72, 0.82], [0.93, 0.38], [1, 0]],
  sword:       [[0, 0.8], [0.15, 0.97], [0.42, 1], [0.78, 0.72], [0.95, 0.22], [1, 0]],
  lanceolate:  [[0, 0.08], [0.1, 0.62], [0.3, 1], [0.56, 0.84], [0.8, 0.44], [1, 0]],
  oblanceolate:[[0, 0.05], [0.28, 0.34], [0.6, 0.84], [0.78, 1], [0.92, 0.68], [1, 0]],
  elliptic:    [[0, 0.05], [0.12, 0.62], [0.48, 1], [0.84, 0.62], [1, 0]],
  ovate:       [[0, 0.28], [0.07, 0.76], [0.3, 1], [0.58, 0.84], [0.84, 0.42], [1, 0]],
  obovate:     [[0, 0.05], [0.25, 0.45], [0.62, 1], [0.86, 0.86], [0.97, 0.42], [1, 0]],
  spatulate:   [[0, 0.07], [0.4, 0.17], [0.62, 0.68], [0.8, 1], [0.94, 0.76], [1, 0]],
  oblong:      [[0, 0.32], [0.06, 0.86], [0.2, 1], [0.74, 0.95], [0.92, 0.58], [1, 0]],
  cordate:     [[0, 0], [-0.1, 0.36], [-0.07, 0.8], [0.12, 1], [0.42, 0.86], [0.72, 0.46], [1, 0]],
  reniform:    [[0, 0], [-0.15, 0.42], [-0.1, 0.88], [0.15, 1], [0.5, 0.94], [0.8, 0.56], [1, 0]],
  obcordate:   [[0, 0.05], [0.3, 0.52], [0.68, 1], [0.94, 0.8], [1, 0.32], [0.96, 0]],
  wedge:       [[0, 0.06], [0.45, 0.5], [0.85, 1], [0.98, 0.7], [1, 0]],
  scale:       [[0, 0.6], [0.3, 1], [0.7, 0.8], [1, 0]],
};
function spcSpline(cp, per = 10){
  const out = [], P = [cp[0], ...cp, cp[cp.length - 1]];
  for(let i = 1; i < P.length - 2; i++) for(let k = 0; k < per; k++){ const u = k/per, u2 = u*u, u3 = u2*u;
    const f = j => 0.5*(2*P[i][j] + (-P[i - 1][j] + P[i + 1][j])*u + (2*P[i - 1][j] - 5*P[i][j] + 4*P[i + 1][j] - P[i + 2][j])*u2 + (-P[i - 1][j] + 3*P[i][j] - 3*P[i + 1][j] + P[i + 2][j])*u3);
    out.push([f(0), Math.max(0, f(1))]); }
  out.push(cp[cp.length - 1]);
  return out;
}
const SPC_SPLINES = Object.fromEntries(Object.entries(SPC_SHAPES).map(([k, v]) => [k, spcSpline(v)]));
 
function spcTooth(kind, u){
  const f = u - Math.floor(u);
  switch(kind){
    case 'serrate': return f < 0.78 ? f/0.78 : (1 - f)/0.22;
    case 'double': { const g = (u*3) - Math.floor(u*3); return 0.75*(f < 0.78 ? f/0.78 : (1 - f)/0.22) + 0.35*(g < 0.7 ? g/0.7 : (1 - g)/0.3); }
    case 'dentate': return 1 - Math.abs(f*2 - 1);
    case 'crenate': return Math.sqrt(Math.max(0, Math.sin(Math.PI*f)));
    case 'incised': return Math.pow(1 - Math.abs(f*2 - 1), 2.2);
    default: return 0;
  }
}




function spcPath(ctx, pts){ ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function spcFillAll(L, pts, m){
  for(const [k, v] of [['mask', '#fff'], ['height', m.h != null ? spcGrey(m.h) : null], ['thick', m.thick != null ? spcGrey(m.thick) : null], ['gloss', m.gloss != null ? spcGrey(m.gloss) : null], ['face', spcGrey(m.face ?? 0.78)], ['cen', m.cen ? '#fff' : null]]){
    if(!v) continue; spcPath(L[k], pts); L[k].fillStyle = v; L[k].fill(); }
}
 
function spcRibbon(pts, k = 1){
  const l = [], r = [];
  for(const p of pts){ const nx = -Math.sin(p.a), ny = Math.cos(p.a), w = p.w*k/2; l.push([p.x + nx*w, p.y + ny*w]); r.push([p.x - nx*w, p.y - ny*w]); }
  const e = pts[pts.length - 1], tip = [e.x + Math.cos(e.a)*e.w*k*0.3, e.y + Math.sin(e.a)*e.w*k*0.3];
  return [...l, tip, ...r.reverse()];
}
 
function spcBand(L, pts, col, m = {}){
  const poly = spcRibbon(pts);
  spcPath(L.pic, poly); L.pic.fillStyle = flCss(col, 0.86); L.pic.fill();
  const inner = spcRibbon(pts, 0.5);
  spcPath(L.pic, inner); L.pic.fillStyle = flCss(col, m.wood ? 1.02 : 1.06, 0.55); L.pic.fill();
  spcFillAll(L, poly, { h: m.h ?? 0.4, thick: m.thick ?? 0.8, gloss: m.gloss ?? 0.22, face: 0.76 });
  spcPath(L.height, inner); L.height.fillStyle = spcGrey((m.h ?? 0.4) + 0.08); L.height.fill();
}
 
function spcHairs(L, R, pts, col, len, every = 1){
  L.pic.strokeStyle = flCss(col, 1.08, 0.75); L.mask.strokeStyle = '#fff'; L.height.strokeStyle = spcGrey(0.38);
  for(let i = 1; i < pts.length - 1; i += every) for(const sd of [-1, 1]){ if(R() < 0.35) continue;
    const p = pts[i], nx = -Math.sin(p.a)*sd, ny = Math.cos(p.a)*sd, x = p.x + nx*p.w/2, y = p.y + ny*p.w/2, l = len*(0.6 + R()*0.7), fw = 0.35 + R()*0.6;
    const ex = x + (nx + Math.cos(p.a)*fw)*l, ey = y + (ny + Math.sin(p.a)*fw)*l;
    for(const c of [L.pic, L.mask, L.height]){ c.lineWidth = (p.w*0.07); c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); } }
}
 
function spcPrickles(L, R, pts, col, size){
  for(let i = 2; i < pts.length - 2; i++){ if(R() > 0.32) continue;
    const p = pts[i], sd = R() < 0.5 ? -1 : 1, nx = -Math.sin(p.a)*sd, ny = Math.cos(p.a)*sd, bx = p.x + nx*p.w*0.45, by = p.y + ny*p.w*0.45, s = size*(0.7 + R()*0.6);
    const back = [-Math.cos(p.a), -Math.sin(p.a)];
    const tri = [[bx + back[0]*s*0.5, by + back[1]*s*0.5], [bx - back[0]*s*0.5, by - back[1]*s*0.5], [bx + nx*s*0.95 + back[0]*s*0.75, by + ny*s*0.95 + back[1]*s*0.75]];
    spcPath(L.pic, tri); L.pic.fillStyle = flCss(flMix(col, [150, 60, 50], 0.35), 0.9); L.pic.fill();
    spcFillAll(L, tri, { h: 0.5, thick: 0.9, gloss: 0.35 }); }
}




function spcBlade(L, R, x, y, a, len, sp, c){

  if(len < 7){ const W = (sp.w || 0.25)*len, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], b = (c.bend || 0)*len*0.2, pts = [];
    for(let i = 0; i <= 6; i++){ const t = i/6, w = W*Math.sin(Math.PI*Math.min(1, t*1.05)); pts.push([x + d[0]*t*len + n[0]*(w + b*t*t), y + d[1]*t*len + n[1]*(w + b*t*t)]); }
    for(let i = 6; i >= 0; i--){ const t = i/6, w = W*Math.sin(Math.PI*Math.min(1, t*1.05)); pts.push([x + d[0]*t*len - n[0]*(w - b*t*t), y + d[1]*t*len - n[1]*(w - b*t*t)]); }
    spcPath(L.pic, pts); L.pic.fillStyle = flCss(c.under ? flMix(c.col, [200, 210, 190], 0.28) : c.col, 0.9 + R()*0.14); L.pic.fill(); spcFillAll(L, pts, { h: c.h ?? 0.46, thick: 0.42, gloss: sp.gloss ?? 0.22 }); return; }
  const N = 44, sh = SPC_SPLINES[sp.shape] || SPC_SPLINES.lanceolate, W = (sp.w || 0.25)*len;
  const bend = c.bend ?? (R() - 0.5)*0.6, droop = c.droop ?? 0, roll = c.roll ?? 1, asym = 1 + (R() - 0.5)*0.2;

  const mid = []; { let X = x, Y = y, A = a; for(let i = 0; i <= N; i++){ const t = i/N; mid.push([X, Y, A]);
    A += bend/N + spcAngTo(A, Math.PI/2)*droop*t*2.2/N; X += Math.cos(A)*len/N; Y += Math.sin(A)*len/N; } }
  const at = t => { if(t <= 0){ const [X, Y, A] = mid[0]; return [X + Math.cos(A)*t*len, Y + Math.sin(A)*t*len, A]; }
    const f = Math.min(N - 1e-6, t*N), i = Math.floor(f), u = f - i, p = mid[i], q = mid[i + 1]; return [p[0] + (q[0] - p[0])*u, p[1] + (q[1] - p[1])*u, p[2] + (q[2] - p[2])*u]; };
  const teeth = sp.teeth || 0, amp = sp.tooth ?? (sp.margin === 'incised' ? 0.22 : sp.margin === 'crenate' ? 0.06 : 0.07), wave = sp.wave || 0, wph = R()*6;
  const half = side => sh.map(([t, w0]) => {
    let w = w0;
    if(teeth && t > 0.04 && t < 0.97 && w0 > 0.08) w += amp*spcTooth(sp.margin, t*teeth + (side > 0 ? 0 : 0.5))*Math.min(1, w0*3);
    if(sp.tip === 'acuminate' && t > 0.78) w *= Math.pow(Math.max(0, 1 - (t - 0.78)/0.22), 0.8)*0.85 + 0.15*(1 - (t - 0.78)/0.22);
    if(wave) w *= 1 + wave*Math.sin(t*14 + wph + side);
    const [X, Y, A] = at(t), nx = -Math.sin(A), ny = Math.cos(A), k = W*w*(side > 0 ? asym : 1/asym)*(side > 0 ? 1 : roll);
    return [X + nx*k*side, Y + ny*k*side, t]; });
  const right = half(1), left = half(-1), outline = [...right.map(p => [p[0], p[1]]), ...left.reverse().map(p => [p[0], p[1]])];

  const v = 0.92 + R()*0.14, under = !!c.under, base = under ? flMix(flMix(c.col, [200, 210, 190], 0.28), [128, 128, 128], 0.12) : c.col;
  const [bx, by] = at(0), [tx, ty] = at(1), g = L.pic.createLinearGradient(bx, by, tx, ty);
  g.addColorStop(0, flCss(base, v*0.84)); g.addColorStop(0.5, flCss(base, v)); g.addColorStop(1, flCss(base, v*1.04));
  spcPath(L.pic, outline); L.pic.fillStyle = g; L.pic.fill();
  spcFillAll(L, outline, { h: c.h ?? 0.46, thick: 0.42, gloss: (sp.gloss ?? 0.22)*(under ? 0.5 : 1), face: 0.8 });
  if(len < 4) return;
  L.pic.save(); spcPath(L.pic, outline); L.pic.clip(); L.height.save(); spcPath(L.height, outline); L.height.clip(); L.thick.save(); spcPath(L.thick, outline); L.thick.clip();

  L.pic.strokeStyle = flCss(base, 0.78, 0.22); L.pic.lineWidth = W*0.28; spcPath(L.pic, outline); L.pic.stroke();
  if(c.age > 0.05){ const r = len*(0.25 + c.age*0.45), gg = L.pic.createRadialGradient(tx, ty, 0, tx, ty, r); gg.addColorStop(0, flCss(flMix(base, [128, 92, 48], 0.75), 0.9, 0.85*c.age)); gg.addColorStop(1, 'rgba(0,0,0,0)'); L.pic.fillStyle = gg; L.pic.fillRect(tx - r, ty - r, r*2, r*2); }

  const vc = flCss(base, under ? 1.18 : 1.12, under ? 0.6 : 0.42), vw = Math.max(0.35, W*0.05);
  const line = (pts, w, ctxs) => { for(const [cx, st] of ctxs){ cx.strokeStyle = st; cx.lineWidth = w; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke(); } };
  const veinCtx = w => [[L.pic, vc], [L.height, under ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)'], [L.thick, 'rgba(255,255,255,0.18)']];
  const ven = sp.vein || 'pinnate';
  if(ven === 'parallel'){
    for(let k = -3; k <= 3; k++){ const pts = []; for(let i = 0; i <= 24; i++){ const t = i/24, j = Math.min(sh.length - 1, Math.round(t*(sh.length - 1))), w = sh[j][1]*W*(k/4), [X, Y, A] = at(t); pts.push([X - Math.sin(A)*w, Y + Math.cos(A)*w]); }
      line(pts, vw*(k ? 0.45 : 0.8), veinCtx()); }
  } else {
    line(Array.from({ length: 21 }, (_, i) => at(i/20*0.96)), vw, veinCtx());
    if(ven === 'palmate' || ven === 'tripli'){ for(const sd of [-1, 1]) for(const spread of ven === 'palmate' ? [0.55, 1.05] : [0.45]){ const pts = []; for(let i = 0; i <= 12; i++){ const t = i/12, [X, Y, A] = at(t*0.6 + 0.04); pts.push([X - Math.sin(A)*sd*W*spread*Math.sin(t*1.4), Y + Math.cos(A)*sd*W*spread*Math.sin(t*1.4)]); } line(pts, vw*0.6, veinCtx()); } }
    if(ven !== 'none'){ const nv = sp.veins || Math.max(4, Math.round(len/W*2.4));
      for(let k = 1; k < nv; k++){ const t0 = k/nv*0.9 + 0.03; for(const sd of [-1, 1]){ const pts = [], j = Math.min(sh.length - 1, Math.round(Math.max(0, t0)*(sh.length - 1))), ww = Math.max(0.1, sh[j][1])*W;
        for(let i = 0; i <= 8; i++){ const u = i/8, [X, Y, A] = at(Math.min(1, t0 + u*0.22)), off = ww*u*0.86; pts.push([X - Math.sin(A)*off*sd, Y + Math.cos(A)*off*sd]); }
        line(pts, vw*0.45, veinCtx()); } } }
  }

  L.height.strokeStyle = 'rgba(0,0,0,0.16)'; L.height.lineWidth = W*0.45; spcPath(L.height, outline); L.height.stroke();
  L.pic.restore(); L.height.restore(); L.thick.restore();
}



function spcLeaf(L, R, x, y, a, len, sp, c){
  const stalk = (l, w) => { const pts = []; let X = x, Y = y, A = a; const b = (R() - 0.5)*0.3;
    for(let i = 0; i <= 10; i++){ pts.push({ x: X, y: Y, a: A, w: w*(1 - i/10*0.45) }); A += b/10 + spcAngTo(A, Math.PI/2)*(c.droop || 0)*0.06; X += Math.cos(A)*l/10; Y += Math.sin(A)*l/10; }
    spcBand(L, pts, flMix(c.col, c.stalk || c.col, 0.5), { h: (c.h ?? 0.46) - 0.04, thick: 0.6 }); const e = pts[pts.length - 1]; return [e.x, e.y, e.a]; };
  const pet = sp.pet || 0, kind = sp.kind || 'simple';
  let [X, Y, A] = pet > 0 ? stalk(len*pet, Math.max(0.6, len*0.035)) : [x, y, a];
  const rest = len*(1 - pet);

  if(sp.stip){ for(const sd of [-1, 1]) spcBlade(L, R, x, y, a + sd*0.45, len*sp.stip, { shape: 'lanceolate', w: 0.32, vein: 'none' }, { ...c, bend: sd*0.3, under: false, age: 0 }); }
  if(kind === 'simple'){ spcBlade(L, R, X, Y, A, rest, sp, c); return; }
  const sub = { ...sp, kind: sp.sub || 'simple', sub: 'simple', pet: sp.subPet || 0, stip: 0, chevron: false, depth: 1, pairs: sp.subPairs || 2 };
  if(kind === 'pinnatifid' || kind === 'pinnate'){


    const n = sp.pairs || 4, wing = kind === 'pinnatifid' ? (sp.wing || 0.1) : 0;
    const rach = []; { let x2 = X, y2 = Y, A2 = A; const b = c.bend ?? (R() - 0.5)*0.4; for(let i = 0; i <= 24; i++){ rach.push([x2, y2, A2]); A2 += b/24 + spcAngTo(A2, Math.PI/2)*(c.droop || 0)*0.04; x2 += Math.cos(A2)*rest/24; y2 += Math.sin(A2)*rest/24; } }
    if(wing) spcBlade(L, R, X, Y, A, rest, { shape: 'linear', w: wing, vein: 'none', margin: sp.margin, teeth: sp.teeth ? 8 : 0 }, { ...c, bend: c.bend ?? 0 });
    else { const pts = rach.map(([px, py, pa], i) => ({ x: px, y: py, a: pa, w: Math.max(0.5, rest*0.02*(1 - i/30)) })); spcBand(L, pts, c.col, { h: c.h ?? 0.46 }); }
    for(let k = 0; k < n; k++) for(const sd of [-1, 1]){
      const t = (sp.from ?? 0.12) + (k + (sd > 0 ? 0 : 0.35*(kind === 'pinnatifid' ? 1 : 0)))/n*(0.86 - (sp.from ?? 0.12)), [px, py, pa] = rach[Math.min(24, Math.round(t*24))];
      const sz = (sp.lf || 0.38)*rest*(kind === 'pinnatifid' ? (0.75 + 0.35*Math.sin(Math.PI*Math.min(1, t*1.2))) : (0.85 + 0.25*t))*(0.88 + R()*0.24);
      spcLeaf(L, R, px, py, pa + sd*(sp.ang ?? 0.95)*(0.85 + R()*0.3), sz, sub, { ...c, bend: sd*(0.15 + R()*0.25), droop: 0, roll: c.roll });
    }
    const [ex, ey, ea] = rach[24]; spcLeaf(L, R, ex, ey, ea, (sp.lf || 0.38)*rest*(kind === 'pinnate' ? 1.15 : 0.9), sub, { ...c, bend: (R() - 0.5)*0.3, droop: 0 });
    return;
  }
  if(kind === 'dissect'){

    const order = sp.order || 2, thread = sp.seg !== 'lobe';
    const branch = (bx, by, ba, l, depth) => {
      const pts = []; let x2 = bx, y2 = by, A2 = ba; const b = (R() - 0.5)*0.5;
      for(let i = 0; i <= 12; i++){ pts.push({ x: x2, y: y2, a: A2, w: Math.max(0.35, l*(depth === order ? 0.022 : thread ? 0.05 : 0.03))*(1 - i/16) }); A2 += b/12 + spcAngTo(A2, Math.PI/2)*(c.droop || 0)*0.03; x2 += Math.cos(A2)*l/12; y2 += Math.sin(A2)*l/12; }
      if(depth === 0){ if(thread) spcBand(L, pts, c.col, { h: c.h ?? 0.46, thick: 0.4, gloss: 0.2 }); else spcBlade(L, R, bx, by, ba, l, { shape: 'lanceolate', w: 0.28, vein: 'none' }, { ...c, bend: b }); return; }
      spcBand(L, pts, c.col, { h: c.h ?? 0.46, thick: 0.5 });
      const n = sp.pairs || (depth === order ? 6 : 4);
      for(let k = 0; k < n; k++) for(const sd of [-1, 1]){ const t = 0.12 + (k + (sd > 0 ? 0 : 0.5))/n*0.8, p = pts[Math.min(12, Math.round(t*12))];
        branch(p.x, p.y, p.a + sd*(0.7 + R()*0.35), l*(depth === order ? 0.42 : 0.5)*(1.05 - t*0.6)*(0.85 + R()*0.3), depth - 1); }
      const e = pts[12]; branch(e.x, e.y, e.a + (R() - 0.5)*0.3, l*0.3, depth - 1);
    };
    branch(X, Y, A, rest, order); return;
  }
  if(kind === 'ternate' || kind === 'palmate' || kind === 'trifoliate'){

    const n = kind === 'palmate' ? (sp.lobes || 5) : 3, spread = kind === 'palmate' ? 1.25 : kind === 'trifoliate' ? 1.05 : 0.8;
    for(let k = 0; k < n; k++){ const u = n === 1 ? 0 : k/(n - 1) - 0.5, ang = A + u*2*spread*(0.9 + R()*0.2), l = rest*(sp.lf || 0.6)*(1 - Math.abs(u)*(kind === 'palmate' ? 0.45 : 0.15))*(0.9 + R()*0.2);
      if(kind === 'ternate' && (sp.depth || 1) > 1){ const sl = l*0.38, ex = X + Math.cos(ang)*sl, ey = Y + Math.sin(ang)*sl;
        spcBand(L, [{ x: X, y: Y, a: ang, w: Math.max(0.5, l*0.03) }, { x: ex, y: ey, a: ang, w: Math.max(0.4, l*0.02) }], flMix(c.col, c.stalk || c.col, 0.5), { h: c.h ?? 0.46 });
        spcLeaf(L, R, ex, ey, ang, l*0.7, { ...sp, depth: sp.depth - 1, pet: 0 }, { ...c, bend: u*0.6 }); }
      else spcLeaf(L, R, X, Y, ang, l, sub, { ...c, bend: u*0.5 + (R() - 0.5)*0.2 });

      if(kind === 'trifoliate' && sp.chevron){ const cx = X + Math.cos(ang)*l*0.55, cy = Y + Math.sin(ang)*l*0.55, w = l*0.2, pa = ang + Math.PI;
        L.pic.strokeStyle = flCss(flMix(c.col, [235, 240, 220], 0.55), 1, 0.7); L.pic.lineWidth = (l*0.05); L.pic.beginPath();
        L.pic.moveTo(cx + Math.cos(pa + 0.9)*w, cy + Math.sin(pa + 0.9)*w); L.pic.lineTo(cx, cy); L.pic.lineTo(cx + Math.cos(pa - 0.9)*w, cy + Math.sin(pa - 0.9)*w); L.pic.stroke(); } }
    return;
  }
}





const SPC_LEAVES = {
  oxeyeBasal: { kind: 'simple', shape: 'spatulate', w: 0.24, pet: 0.35, margin: 'crenate', teeth: 7, vein: 'pinnate' },
  oxeyeStem:  { kind: 'simple', shape: 'oblong', w: 0.17, margin: 'dentate', teeth: 9, tooth: 0.12, vein: 'pinnate' },
  bellis:     { kind: 'simple', shape: 'spatulate', w: 0.3, pet: 0.2, margin: 'crenate', teeth: 5, vein: 'pinnate' },
  thread:     { kind: 'dissect', order: 2, seg: 'thread', pairs: 4 },
  cosmos:     { kind: 'dissect', order: 2, seg: 'thread', pairs: 5 },
  carrot:     { kind: 'dissect', order: 3, seg: 'lobe', pairs: 3, pet: 0.18 },
  sunflower:  { kind: 'simple', shape: 'cordate', w: 0.52, pet: 0.38, margin: 'serrate', teeth: 14, vein: 'tripli', gloss: 0.15 },
  zinnia:     { kind: 'simple', shape: 'ovate', w: 0.34, vein: 'tripli', gloss: 0.12, tip: 'acuminate' },
  cornLower:  { kind: 'pinnatifid', pairs: 2, wing: 0.07, lf: 0.3, ang: 0.8, sub: 'simple', shape: 'linear', w: 0.14 },
  cornStem:   { kind: 'simple', shape: 'linear', w: 0.07, vein: 'pinnate', veins: 2 },
  poppy:      { kind: 'pinnatifid', pairs: 4, wing: 0.07, lf: 0.32, ang: 0.9, pet: 0.12, sub: 'simple', shape: 'lanceolate', w: 0.3, margin: 'dentate', teeth: 3, tooth: 0.25 },
  anemone:    { kind: 'ternate', depth: 2, pet: 0.45, lf: 0.7, sub: 'pinnatifid', pairs: 2, wing: 0.1, shape: 'lanceolate', w: 0.32, margin: 'incised', teeth: 2 },
  ruff:       { kind: 'pinnatifid', pairs: 2, wing: 0.06, lf: 0.45, ang: 0.7, sub: 'simple', shape: 'linear', w: 0.12 },
  buttercup:  { kind: 'palmate', lobes: 5, pet: 0.6, lf: 0.7, sub: 'pinnatifid', subPairs: 1, wing: 0.1, ang: 0.5, shape: 'wedge', w: 0.4, margin: 'incised', teeth: 2, tooth: 0.35, vein: 'pinnate', veins: 2 },
  buttercupUp:{ kind: 'palmate', lobes: 3, lf: 0.9, sub: 'simple', shape: 'linear', w: 0.1, vein: 'none' },
  rose:       { kind: 'pinnate', pairs: 2, lf: 0.36, ang: 1.05, pet: 0.2, stip: 0.14, sub: 'simple', shape: 'ovate', w: 0.4, margin: 'serrate', teeth: 10, tooth: 0.07, gloss: 0.35, vein: 'pinnate' },
  peony:      { kind: 'ternate', depth: 2, pet: 0.3, lf: 0.85, sub: 'simple', shape: 'lanceolate', w: 0.24, vein: 'pinnate', gloss: 0.4 },
  tulip:      { kind: 'simple', shape: 'strap', w: 0.13, vein: 'parallel', wave: 0.04, gloss: 0.2 },
  lily:       { kind: 'simple', shape: 'lanceolate', w: 0.15, vein: 'parallel', gloss: 0.25 },
  iris:       { kind: 'simple', shape: 'sword', w: 0.075, vein: 'parallel', gloss: 0.18 },
  cherry:     { kind: 'simple', shape: 'ovate', w: 0.36, pet: 0.18, margin: 'double', teeth: 16, tooth: 0.05, tip: 'acuminate', vein: 'pinnate', veins: 9, gloss: 0.3 },
  myosotis:   { kind: 'simple', shape: 'oblong', w: 0.28, vein: 'pinnate', veins: 3 },
  violet:     { kind: 'simple', shape: 'cordate', w: 0.72, pet: 0.58, margin: 'crenate', teeth: 11, tooth: 0.05, vein: 'palmate', gloss: 0.18 },
  bluebell:   { kind: 'simple', shape: 'linear', w: 0.045, vein: 'parallel', gloss: 0.35 },
  foxglove:   { kind: 'simple', shape: 'ovate', w: 0.34, pet: 0.18, margin: 'crenate', teeth: 12, tooth: 0.04, vein: 'pinnate', veins: 8 },
  lavender:   { kind: 'simple', shape: 'linear', w: 0.1, vein: 'none' },
  clover:     { kind: 'trifoliate', pet: 0.5, lf: 0.55, stip: 0.12, chevron: true, sub: 'simple', shape: 'elliptic', w: 0.48, vein: 'pinnate', veins: 6 },
  cloverWhite:{ kind: 'trifoliate', pet: 0.6, lf: 0.5, chevron: true, sub: 'simple', shape: 'obcordate', w: 0.62, margin: 'serrate', teeth: 10, tooth: 0.03, vein: 'pinnate', veins: 6 },
  hydrangea:  { kind: 'simple', shape: 'ovate', w: 0.5, pet: 0.12, margin: 'serrate', teeth: 15, tooth: 0.06, tip: 'acuminate', vein: 'pinnate', veins: 8, gloss: 0.4 },
};

 
const SPC_STEM_LEAF = { daisy: 'oxeyeStem', chamomile: 'thread', cosmos: 'cosmos', sunflower: 'sunflower', zinnia: 'zinnia', cornflower: 'cornStem', poppy: 'poppy',
  anemone: 'ruff', buttercup: 'buttercupUp', rose: 'rose', peony: 'peony', tulip: 'tulip', lily: 'lily', iris: 'iris', cherry: 'cherry', forgetmenot: 'myosotis', violet: 'violet',
  bluebell: 'bluebell', foxglove: 'foxglove', lavender: 'lavender', clover: 'clover', queenannes: 'carrot', hydrangea: 'hydrangea' };


/* ==== stepsFlora.js ==== */
const FL_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];







const FLORA_SPECIES = [
  ['daisy',      { type: 'ray',    n: [15, 35], shape: 'oblong', tip: 'notch', cup: 4,  len: 1,    wid: 0.13, disc: ['flat', 0.3],     cols: ['#F7F5EE', '#F2EEE6', '#E8B21C', '#5E7F3A'] }],
  ['chamomile',  { type: 'ray',    n: [10, 20], shape: 'oblong', tip: 'notch', cup: -12, len: 0.9, wid: 0.16, disc: ['cone', 0.34],    cols: ['#FBFAF4', '#F2F0E6', '#F0C02A', '#6E8F48'] }],
  ['cosmos',     { type: 'ray',    n: [8, 8],   shape: 'wedge',  tip: 'teeth', cup: 8,  len: 1,    wid: 0.42, disc: ['flat', 0.2],     cols: ['#E25A9A', '#F4C0DA', '#E8B21C', '#5E8A3E'] }],
  ['sunflower',  { type: 'ray',    n: [17, 30], shape: 'point',  tip: 'point', cup: 10, len: 0.62, wid: 0.2,  disc: ['vogel', 0.46],   cols: ['#F2B31B', '#E89A12', '#4A2A14', '#4E7A2E'] }],
  ['zinnia',     { type: 'tiers',  n: [12, 18], shape: 'round',  tip: 'notch', cup: 12, len: 0.85, wid: 0.32, disc: ['vogel', 0.18],   cols: ['#F05A28', '#E83F7A', '#C89A22', '#4F7A3A'] }],
  ['cornflower', { type: 'ray',    n: [9, 14],  shape: 'wedge',  tip: 'teeth', cup: 20, len: 0.8,  wid: 0.38, disc: ['tufts', 0.3],    cols: ['#3A5FD0', '#5A80F0', '#22307A', '#6A8A6A'] }],
  ['poppy',      { type: 'cup',    n: [4, 4],   shape: 'round',  tip: 'round', cup: 30, len: 1,    wid: 1.05, disc: ['crown', 0.24],   cols: ['#D7261E', '#C21C16', '#1A1414', '#6A8A4A'] }],
  ['anemone',    { type: 'cup',    n: [5, 8],   shape: 'round',  tip: 'round', cup: 14, len: 1,    wid: 0.72, disc: ['crown', 0.3],    cols: ['#C8102E', '#B01028', '#16121C', '#4E6E3A'] }],
  ['buttercup',  { type: 'cup',    n: [5, 5],   shape: 'round',  tip: 'round', cup: 34, len: 1,    wid: 0.82, disc: ['boss', 0.22],    cols: ['#F7D21E', '#FFE24A', '#C89A12', '#4E7A2E'], gloss: 1 }],
  ['rose',       { type: 'double', n: [26, 40], shape: 'round',  tip: 'round', cup: 40, len: 1,    wid: 0.7,  disc: ['none', 0],       cols: ['#B3123A', '#D8405E', '#6A0A20', '#3E5E2A'] }],
  ['peony',      { type: 'double', n: [40, 60], shape: 'round',  tip: 'teeth', cup: 30, len: 1,    wid: 0.6,  disc: ['none', 0],       cols: ['#F3C6CF', '#FBE2E6', '#C2264B', '#4E6E3A'] }],
  ['tulip',      { type: 'cup',    n: [6, 6],   shape: 'oval',   tip: 'round', cup: 68, len: 1.1,  wid: 0.62, disc: ['none', 0],       cols: ['#D9332B', '#F2C230', '#2A1A12', '#5E8A6A'], gloss: 0.7 }],
  ['lily',       { type: 'cup',    n: [6, 6],   shape: 'point',  tip: 'point', cup: 22, len: 1.15, wid: 0.36, disc: ['stamens', 0.9], cols: ['#E8742A', '#F6B26A', '#5A2A12', '#4E7A3A'], curl: -40, spots: 1 }],
  ['iris',       { type: 'iris',   n: [3, 3],   shape: 'oval',   tip: 'round', cup: 60, len: 1.1,  wid: 0.6,  disc: ['beard', 0.3],    cols: ['#5B3C9C', '#7E5CC4', '#F2C230', '#5E7E6A'] }],
  ['cherry',     { type: 'cup',    n: [5, 5],   shape: 'round',  tip: 'notch', cup: 16, len: 1,    wid: 0.82, disc: ['stamens', 0.35], cols: ['#F6D3DC', '#FFF7F8', '#C24A6A', '#7A5A3A'] }],
  ['forgetmenot',{ type: 'cup',    n: [5, 5],   shape: 'round',  tip: 'round', cup: 6,  len: 1,    wid: 0.86, disc: ['eye', 0.3],      cols: ['#7FB2E5', '#A2CCF2', '#F3D24A', '#5E8A4A'] }],
  ['violet',     { type: 'violet', n: [5, 5],   shape: 'round',  tip: 'round', cup: 10, len: 1,    wid: 0.7,  disc: ['eye', 0.16],     cols: ['#5C2E91', '#7A4AB4', '#F2E25A', '#4E7A3A'] }],
  ['bluebell',   { type: 'spike',  n: [4, 8],  shape: 'bell',   tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['none', 0],       cols: ['#4B4FB8', '#6A6ED8', '#F0E6C0', '#4E7A4A'], spike: 'bells', arch: 1 }],
  ['foxglove',   { type: 'spike',  n: [8, 18],  shape: 'bell',   tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['none', 0],       cols: ['#B04F9B', '#D07CC0', '#5A1E4A', '#4E6E3A'], spike: 'bells', spots: 1 }],
  ['lavender',   { type: 'spike',  n: [6, 10],  shape: 'bud',    tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['none', 0],       cols: ['#8C7BC4', '#A898D8', '#5A4A8A', '#8FA08A'], spike: 'whorls' }],
  ['clover',     { type: 'ball',   n: [40, 60], shape: 'bud',    tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['none', 0],       cols: ['#C25A8E', '#F0C8DA', '#7A2A4A', '#4E7A3A'], ball: 'pea' }],
  ['queenannes', { type: 'umbel',  n: [10, 18], shape: 'bud',    tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['dot', 0.05],     cols: ['#F5F3EC', '#FFFFFF', '#4A1F3D', '#6A8A5A'] }],
  ['hydrangea',  { type: 'ball',   n: [40, 70], shape: 'round',  tip: 'round', cup: 0,  len: 1,    wid: 1,    disc: ['none', 0],       cols: ['#7E9BD6', '#E79BB8', '#4A5AA0', '#4E7A4A'], ball: 'florets' }],
];
const FLORA_KEYS = FLORA_SPECIES.map(s => s[0]);
const FLORA = Object.fromEntries(FLORA_SPECIES);
 
const FLORA_HABITATS = [['daisy', 'poppy', 'cornflower', 'buttercup', 'clover', 'queenannes', 'chamomile'], ['bluebell', 'foxglove', 'violet', 'anemone'], ['rose', 'peony', 'lavender', 'foxglove'], ['tulip', 'cherry', 'forgetmenot']];

const FLORA_NAMES = ['Daisy', 'Chamomile', 'Cosmos', 'Sunflower', 'Zinnia', 'Cornflower', 'Poppy', 'Anemone', 'Buttercup', 'Rose', 'Peony', 'Tulip', 'Lily', 'Iris', 'Cherry', 'Forget-me-not', 'Violet', 'Bluebell', 'Foxglove', 'Lavender', 'Clover', 'Queen Anne’s Lace', 'Hydrangea', 'Mixed (seeded)'];
const FLORA_SPECIES_LABEL = 'Species: ' + FLORA_NAMES.join(' · ');

 
function flWidth(shape, s){
  switch(shape){
    case 'oblong': return Math.min(1, s*4)*Math.pow(Math.max(0, 1 - Math.pow(s, 6)), 0.5);
    case 'wedge': return Math.min(1, 0.25 + s*0.95)*Math.pow(Math.max(0, 1 - Math.pow(s, 10)), 0.3);
    case 'point': return Math.sin(Math.PI*Math.min(1, s*0.85 + 0.0))*Math.pow(1 - s, 0.35);
    case 'oval': return Math.pow(Math.sin(Math.PI*s), 0.7);
    case 'bud': return Math.pow(Math.sin(Math.PI*s), 0.8);
    default: return Math.pow(Math.sin(Math.PI*Math.min(1, s*0.92 + 0.04)), 0.55)*(s < 0.15 ? 0.4 + s*4 : 1);
  }
}






function flDrawBloom(L, R, cx, cy, Rad, f){
  const S = f.sp, rnd = (a, b) => a + R()*(b - a);
  const alpha = (f.flat ? 0 : f.view)*Math.PI/2*0.95, ca = Math.cos(alpha), sa = Math.sin(alpha), tc = Math.cos(f.turn), ts = Math.sin(f.turn);

  const P = (x, y, z) => { const Y = y*ca - z*sa, Dz = y*sa + z*ca; return [cx + (x*tc - Y*ts)*Rad, cy + (x*ts + Y*tc)*Rad, Dz]; };
  const [lx, ly, lz] = f.albedo ? [0, 0, 0.75] : f.light, [Lx, Ly, Lz] = f.light, st = f.stage;


  const [cP, cT, cC, cF] = f.cols;

  const open = st < 0.25 ? st/0.25 : 1, past = flClamp((st - 0.6)/0.35), bare = st > 0.96;
  const brown = flMix(cC, [70, 48, 30], 0.55);




  if(f.stem && alpha > 0.35){ const sx0 = cx, sy0 = cy - Rad*0.04*sa, len = Rad*(2.2 + R()*1.8)*sa, bend = rnd(-0.4, 0.4)*Rad;
    const sx1 = cx + bend*1.4 + Math.sin(f.turn)*len*0.3, sy1 = sy0 + len, qx = cx + bend, qy = sy0 + len*0.5, pts = [];
    for(let i = 0; i <= 20; i++){ const t = i/20, u = 1 - t, x = u*u*sx0 + 2*u*t*qx + t*t*sx1, y = u*u*sy0 + 2*u*t*qy + t*t*sy1;
      const dx = 2*u*(qx - sx0) + 2*t*(sx1 - qx), dy = 2*u*(qy - sy0) + 2*t*(sy1 - qy); pts.push({ x, y, a: Math.atan2(dy, dx), w: Rad*(0.055 + 0.03*t) }); }
    const stemCol = flMix(cF, [150, 170, 90], 0.12);
    spcBand(L, pts, stemCol, { h: 0.4, thick: 0.8, gloss: 0.22 });
    if(f.key === 'rose') spcPrickles(L, R, pts, flMix(cF, [96, 70, 54], 0.6), Rad*0.07);
    if(['poppy', 'sunflower', 'foxglove', 'zinnia', 'cornflower', 'forgetmenot'].includes(f.key)) spcHairs(L, R, pts, stemCol, Rad*0.05);

    for(const [ctx, col] of [[L.pic, flCss(flMix(cF, [120, 150, 70], 0.15), 0.9)], [L.mask, '#fff'], [L.height, 'rgb(130,130,130)'], [L.thick, 'rgb(210,210,210)'], [L.face, 'rgb(200,200,200)']]){
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(sx0, sy0 + Rad*0.05*sa, Rad*0.11, Rad*0.08, Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x), 0, Math.PI*2); ctx.fill(); }
    const spec = SPC_LEAVES[SPC_STEM_LEAF[f.key]];
    for(let k = 0, n = 1 + Math.floor(R()*3); k < n; k++){ const t = 0.35 + R()*0.5, p = pts[Math.round(t*20)], side = R() < 0.5 ? -1 : 1, a = (side < 0 ? Math.PI : 0) + rnd(-0.6, -0.2)*side;
      if(spec) spcLeaf(L, R, p.x, p.y, a, Rad*rnd(0.8, 1.3), spec, { col: cF, stalk: stemCol, h: 0.46, roll: 0.6 + R()*0.4, under: false, droop: 0.25, bend: side*rnd(0.1, 0.4), age: past*0.6 });
      else flLeaf(L, p.x, p.y, Rad*rnd(0.7, 1.3), a, cF, R, past); } }

  const petals = [];
  const addPetal = (theta, len, wid, cup, curl, colK, zBase = 0, rBase = 0, id = 0) => {
    const pts = [], N = Math.min(44, 14 + Math.round(Rad/14)), cupR = cup*Math.PI/180, curlR = curl*Math.PI/180;

    const crK = past*0.32 + f.jitter*0.05, crF = 2 + R()*3, crP = R()*6.283, crF2 = 5 + R()*4, crP2 = R()*6.283;
    const crumple = (s, side) => 1 + crK*(Math.sin(s*crF*Math.PI + crP + side)*0.7 + Math.sin(s*crF2*Math.PI + crP2 - side)*0.3)*Math.sin(Math.PI*Math.min(1, s*1.15));
    const lateral = [-Math.sin(theta), Math.cos(theta)];
    const ctr = s => { const a = cupR + curlR*s*s, r = rBase + len*s*Math.cos(a)*0.98, z = zBase + len*s*Math.sin(a); return [Math.cos(theta)*r, Math.sin(theta)*r, z]; };
    for(let side = -1; side <= 1; side += 2) for(let k = 0; k <= N; k++){ const s = side < 0 ? k/N : 1 - k/N, c = ctr(s);
      let w = flWidth(S.shape, s)*wid*len*0.5*(1 + f.jitter*(R() - 0.5)*0.15)*crumple(s, side);

      if(S.tip === 'notch' && s > 0.9) w *= 1;
      const cupAcross = Math.sin(cupR)*0.18*w;
      pts.push(P(c[0] + lateral[0]*w*side, c[1] + lateral[1]*w*side, c[2] + cupAcross)); }

    if(S.tip === 'notch' || S.tip === 'teeth'){ const tip = ctr(1), back = ctr(S.tip === 'notch' ? 0.9 : 0.94), n = S.tip === 'notch' ? 1 : 3;
      const at = Math.floor(pts.length/2), ins = [];
      for(let k = 1; k <= n*2 - 1; k++){ const u = k/(n*2) - 0.5, w = flWidth(S.shape, 0.97)*wid*len*0.5*u*2, q = k % 2 ? back : tip; ins.push(P(q[0] + lateral[0]*w, q[1] + lateral[1]*w, q[2])); }
      pts.splice(at, 0, ...ins); }
    const base = P(...ctr(0)), tipP = P(...ctr(1));

    const a = cupR + curlR*0.36, nx = -Math.cos(theta)*Math.sin(a), ny = -Math.sin(theta)*Math.sin(a), nz = Math.cos(a);
    const NY = ny*ca - nz*sa, NZ = ny*sa + nz*ca, NX = nx*tc - NY*ts, NYs = nx*ts + NY*tc;
    const lam = NX*lx + NYs*ly + NZ*lz, depth = pts.reduce((t, p) => t + p[2], 0)/pts.length;



    const nAt = (s, side) => { const a2 = cupR + curlR*s*s; let ux = -Math.cos(theta)*Math.sin(a2), uy = -Math.sin(theta)*Math.sin(a2), uz = Math.cos(a2);
      if(side){ const b = -side*Math.min(0.9, Math.abs(cupR)*0.8 + 0.12), cb = Math.cos(b), sb = Math.sin(b); ux = ux*cb + lateral[0]*sb; uy = uy*cb + lateral[1]*sb; uz = uz*cb; }
      const qY = uy*ca - uz*sa, qZ = uy*sa + uz*ca, qX = ux*tc - qY*ts, qYs = ux*ts + qY*tc; return flClamp((qX*Lx + qYs*Ly + qZ*Lz + 0.3)/1.3); };
    const mi = Math.round(N*0.55);
    petals.push({ pts, base, tipP, depth, lam, colK, id, back: NZ < 0, zTop: Math.max(...pts.map(p => p[2])),
      face: [nAt(0.12, 0), nAt(0.9, 0), nAt(0.55, -1), nAt(0.55, 0), nAt(0.55, 1)], edgeL: pts[mi], edgeR: pts[2*N + 1 - mi] }); };
  const n = Math.round(S.n[0] + (S.n[1] - S.n[0])*R()), spin = f.spin;
  const dropped = st > 0.75 ? Math.floor((st - 0.75)/0.25*n*0.6) : 0;
  const cupNow = (c) => c*(0.25 + 0.75*open) + (1 - open)*70 - past*60, curlNow = (S.curl || 0) - past*70;
  const lenK = 0.35 + 0.65*open - past*0.12;
  if(!bare){
    if(S.type === 'ray' || S.type === 'tiers'){
      const tiers = S.type === 'tiers' ? 3 : 1;
      for(let t = 0; t < tiers; t++) for(let i = 0; i < n; i++){ if(t === 0 && i < dropped) continue;
        const th = spin + (i + t*0.5)/n*Math.PI*2 + f.jitter*(R() - 0.5)*0.25, ln = S.len*(1 - t*0.22)*lenK*(1 + f.jitter*(R() - 0.5)*0.3);
        addPetal(th, ln, S.wid, cupNow(S.cup + t*14) + f.jitter*(R() - 0.5)*20 - (past > 0 ? R()*past*40 : 0), curlNow, 1 - t*0.08, t*0.05, S.disc[1]*0.5, (i + t*n)/(n*tiers)); }
    } else if(S.type === 'cup' || S.type === 'violet' || S.type === 'iris'){
      const whorls = S.type === 'iris' ? 2 : n >= 6 ? 2 : 1, per = S.type === 'iris' ? 3 : Math.ceil(n/whorls);
      for(let w = 0; w < whorls; w++) for(let i = 0; i < per; i++){ const k = w*per + i; if(k >= n && S.type !== 'iris') break; if(w === 0 && i < dropped) continue;
        const th = spin + (i + w*0.5)/per*Math.PI*2 + f.jitter*(R() - 0.5)*0.2;
        let ln = S.len*lenK*(1 + f.jitter*(R() - 0.5)*0.2), cp = cupNow(S.cup) - w*6, wid = S.wid;
        if(S.type === 'iris'){ if(w === 0){ cp = cupNow(-35) - 10; ln *= 1.05; wid *= 1.1; } else { cp = cupNow(80); ln *= 0.85; wid *= 0.8; } }
        if(S.type === 'violet'){ const lower = i === 0; ln *= lower ? 1.15 : 0.9; wid *= lower ? 1.25 : 0.85; }
        addPetal(th, ln, wid, cp + f.jitter*(R() - 0.5)*12, curlNow, w ? 0.92 : 1, w*0.04, 0.02, k/n); }
    } else if(S.type === 'double'){

      for(let i = n - 1; i >= 0; i--){ if(i >= n - dropped) continue; const u = i/(n - 1), th = spin + i*2.39996;
        const ln = S.len*lenK*(0.28 + 0.72*Math.pow(u, 0.7)), cp = cupNow(S.cup + (1 - u)*45) - u*20*(1 - open);
        addPetal(th, ln, S.wid*(0.8 + 0.5*u), cp, curlNow - u*25*(S === FLORA.peony ? 0.3 : 1), 0.86 + 0.14*u, (1 - u)*0.25*open, 0.02 + u*0.08, i/n); }
    }
  }

  const florets = [];
  if(S.type === 'spike' || S.type === 'ball' || S.type === 'umbel'){
    const fl = (x, y, z, r, k, th, kind) => florets.push({ x, y, z, r, k, th, kind });
    if(S.type === 'spike'){



      const H = 2.2*lenK, side = R() < 0.5 ? -1 : 1, arch = S.arch ? 0.9*side : 0.06*side, pts = [];
      const at = t => [arch*(Math.pow(t, 1.6) - 0.5)*(S.arch ? 1 : 0.5), 1.15 - t*H + (S.arch ? Math.pow(t, 2.2)*H*0.45 : 0)];
      for(let k = 0; k <= 20; k++) pts.push(at(k/20));
      florets.stemPts = pts;
      if(S.spike === 'bells'){ for(let i = 0; i < n; i++){ const t = S.arch ? 0.3 + 0.7*i/(n - 1 || 1) : 0.15 + 0.85*i/(n - 1 || 1), [x, y] = at(t), big = S.arch ? 0.17*(1 - t*0.3) : 0.34*(1 - t*0.55);
        fl(x + side*0.08, y, 0.1, big*(i/(n - 1) > 1 - (1 - open)*0.8 ? 0.45 : 1), 1 - t*0.1, S.arch ? Math.PI/2 + side*0.25 : Math.PI/2 - side*0.9, 'bell'); } }
      else for(let i = 0; i < n; i++){ const t = 0.3 + 0.7*Math.pow(i/(n - 1 || 1), 0.7), [x, y] = at(t); for(let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + i*0.7; fl(x + Math.cos(a)*0.09, y - Math.sin(a)*0.035, Math.sin(a)*0.09, 0.075*(1 - t*0.25), 0.8 + 0.2*Math.cos(a), Math.PI/2 + Math.cos(a)*0.6, 'bud'); } }
    } else if(S.type === 'ball'){

      const m = n*(S.ball === 'pea' ? 4 : 2); for(let i = 0; i < m; i++){ const z = 1 - (i + 0.5)/m*2, r = Math.sqrt(1 - z*z), a = i*2.39996; if(z < -0.1) continue;
        fl(Math.cos(a)*r*0.8, Math.sin(a)*r*0.8, z*0.8, S.ball === 'pea' ? 0.2 : 0.21, 0.75 + 0.25*z, a, S.ball === 'pea' ? 'pea' : 'four'); }
      florets.ball = true;
    } else {

      for(let i = 0; i < n; i++){ const a = i*2.39996, r = Math.sqrt((i + 0.5)/n)*0.85; for(let k = 0; k < 9; k++){ const b = k*2.39996, q = Math.sqrt((k + 0.5)/9)*0.12;
        fl(Math.cos(a)*r + Math.cos(b)*q, Math.sin(a)*r + Math.sin(b)*q, 0.05*(1 - r), 0.035, 0.9 + 0.1*R(), b, 'dot'); } }
    }
  }

  const drawPetal = p => {
    const shade = f.albedo ? (p.back ? 0.9 : 1)*p.colK : flClamp(0.62 + 0.45*p.lam, 0.35, 1.15)*(p.back ? 0.82 : 1)*p.colK;
    const age = past*0.9, cBase = flMix(cP, cC, 0.18), cTip = flMix(cT, brown, age*0.7), cMid = flMix(cP, brown, age*0.25);
    const path = ctx => { ctx.beginPath(); p.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); };
    const g = L.pic.createLinearGradient(p.base[0], p.base[1], p.tipP[0], p.tipP[1]);
    g.addColorStop(0, flCss(cBase, shade*0.85)); g.addColorStop(0.45, flCss(cMid, shade)); g.addColorStop(1, flCss(cTip, shade*1.02));
    path(L.pic); L.pic.fillStyle = g; L.pic.fill();



    if(Rad > 14){ L.pic.save(); path(L.pic); L.pic.clip(); const pl = Math.hypot(p.tipP[0] - p.base[0], p.tipP[1] - p.base[1]) || 1;
      for(let k = 0; k < 3; k++){ const t = 0.25 + R()*0.7, x = p.base[0] + (p.tipP[0] - p.base[0])*t + (R() - 0.5)*pl*0.25, y = p.base[1] + (p.tipP[1] - p.base[1])*t + (R() - 0.5)*pl*0.25, r = pl*(0.12 + R()*0.2);
        const lite = R() < 0.5, gg = L.pic.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, lite ? 'rgba(255,248,236,0.10)' : 'rgba(30,10,10,0.10)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
        L.pic.fillStyle = gg; L.pic.fillRect(x - r, y - r, r*2, r*2); }
      if(age > 0.05){ const x = p.tipP[0], y = p.tipP[1], r = pl*(0.35 + age*0.5), gg = L.pic.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, flCss(brown, 0.75, Math.min(0.85, age*0.9))); gg.addColorStop(0.6, flCss(brown, 0.9, age*0.35)); gg.addColorStop(1, 'rgba(0,0,0,0)');
        L.pic.fillStyle = gg; L.pic.fillRect(x - r, y - r, r*2, r*2);
        for(let k = 0; k < 2; k++){ const t = 0.5 + R()*0.5, sd = R() < 0.5 ? -1 : 1, q = p.pts[Math.floor((sd < 0 ? t : 1 - t)*(p.pts.length - 1)*0.5 + (sd < 0 ? 0 : p.pts.length*0.5)) % p.pts.length], rr = pl*(0.1 + R()*0.18)*age;
          const g2 = L.pic.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr); g2.addColorStop(0, flCss(brown, 0.7, 0.7*age)); g2.addColorStop(1, 'rgba(0,0,0,0)'); L.pic.fillStyle = g2; L.pic.fillRect(q[0] - rr, q[1] - rr, rr*2, rr*2); } }
      L.pic.restore(); }

    if(Rad > 18){ L.pic.save(); path(L.pic); L.pic.clip(); L.pic.strokeStyle = flCss(cP, shade*0.82, 0.22); L.pic.lineWidth = Rad*0.006;
      for(let v = -2; v <= 2; v++){ L.pic.beginPath(); L.pic.moveTo(p.base[0], p.base[1]); const mx = (p.base[0] + p.tipP[0])/2 + (p.tipP[1] - p.base[1])*v*0.08, my = (p.base[1] + p.tipP[1])/2 - (p.tipP[0] - p.base[0])*v*0.08; L.pic.quadraticCurveTo(mx, my, p.tipP[0] + (mx - (p.base[0] + p.tipP[0])/2)*0.6, p.tipP[1] + (my - (p.base[1] + p.tipP[1])/2)*0.6); L.pic.stroke(); }
      L.pic.restore(); }

    if(S.spots && Rad > 12){ L.pic.fillStyle = flCss(cC, 0.8, 0.8); for(let k = 0; k < 6; k++){ const t = 0.15 + R()*0.4, x = p.base[0] + (p.tipP[0] - p.base[0])*t + (R() - 0.5)*Rad*0.06, y = p.base[1] + (p.tipP[1] - p.base[1])*t + (R() - 0.5)*Rad*0.06; L.pic.beginPath(); L.pic.arc(x, y, Math.max(0.6, Rad*0.012), 0, 6.283); L.pic.fill(); } }

    if(S.gloss && p.lam > 0.55 && !f.albedo){ const t = 0.55, x = p.base[0] + (p.tipP[0] - p.base[0])*t, y = p.base[1] + (p.tipP[1] - p.base[1])*t, gg = L.pic.createRadialGradient(x, y, 0, x, y, Rad*0.18);
      gg.addColorStop(0, `rgba(255,255,240,${0.55*S.gloss*(p.lam - 0.5)})`); gg.addColorStop(1, 'rgba(255,255,240,0)'); L.pic.save(); path(L.pic); L.pic.clip(); L.pic.fillStyle = gg; L.pic.fillRect(x - Rad*0.2, y - Rad*0.2, Rad*0.4, Rad*0.4); L.pic.restore(); }

    L.thick.save(); L.thick.globalCompositeOperation = 'lighter'; path(L.thick); L.thick.fillStyle = 'rgb(56,56,56)'; L.thick.fill(); L.thick.restore();
    for(const [ctx, col] of [[L.mask, '#fff'], [L.ids, (v => `rgb(${v},${v},${v})`)(Math.round(30 + p.id*220))],
      [L.gloss, (v => `rgb(${v},${v},${v})`)(Math.round(255*(S.gloss ? 0.42 + 0.5*S.gloss : 0.14)))]]){ path(ctx); ctx.fillStyle = col; ctx.fill(); }
    { const pl = Math.hypot(p.tipP[0] - p.base[0], p.tipP[1] - p.base[1]) || 1;
      { const [f0, f1, fl, fm, fr] = p.face, gv = v => Math.round(255*(0.22 + 0.78*v)), gF = L.face.createLinearGradient(p.base[0], p.base[1], p.tipP[0], p.tipP[1]);
      gF.addColorStop(0, `rgb(${gv(f0)},${gv(f0)},${gv(f0)})`); gF.addColorStop(1, `rgb(${gv(f1)},${gv(f1)},${gv(f1)})`); path(L.face); L.face.fillStyle = gF; L.face.fill();
      if(p.edgeL && p.edgeR){ const ov = v => Math.round(255*flClamp(0.5 + 0.6*(v - fm))), gX = L.face.createLinearGradient(p.edgeL[0], p.edgeL[1], p.edgeR[0], p.edgeR[1]);
        gX.addColorStop(0, `rgb(${ov(fl)},${ov(fl)},${ov(fl)})`); gX.addColorStop(0.5, 'rgb(128,128,128)'); gX.addColorStop(1, `rgb(${ov(fr)},${ov(fr)},${ov(fr)})`);
        L.face.save(); L.face.globalCompositeOperation = 'overlay'; path(L.face); L.face.fillStyle = gX; L.face.fill(); L.face.restore(); } }

      L.thick.save(); path(L.thick); L.thick.clip(); L.thick.globalCompositeOperation = 'multiply'; L.thick.strokeStyle = 'rgb(150,150,150)'; L.thick.lineWidth = pl*0.18; path(L.thick); L.thick.stroke();

      L.thick.globalCompositeOperation = 'lighter'; L.thick.strokeStyle = 'rgb(34,34,34)'; L.thick.lineWidth = Math.max(Rad*0.004, pl*0.007);
      for(let v = -3; v <= 3; v++){ L.thick.beginPath(); L.thick.moveTo(p.base[0], p.base[1]); const mx = (p.base[0] + p.tipP[0])/2 + (p.tipP[1] - p.base[1])*v*0.07, my = (p.base[1] + p.tipP[1])/2 - (p.tipP[0] - p.base[0])*v*0.07;
        L.thick.quadraticCurveTo(mx, my, p.tipP[0] + (mx - (p.base[0] + p.tipP[0])/2)*0.7, p.tipP[1] + (my - (p.base[1] + p.tipP[1])/2)*0.7); L.thick.stroke(); }
      L.thick.restore(); }
    const hg = L.height.createLinearGradient(p.base[0], p.base[1], p.tipP[0], p.tipP[1]), h0 = f.albedo ? flClamp(0.22 + p.pts[0][2]*0.6) : flClamp(0.45 + p.depth*0.0 + (p.pts[0][2])*0.35), h1 = f.albedo ? flClamp(0.3 + p.zTop*0.7) : flClamp(0.45 + p.zTop*0.4);
    hg.addColorStop(0, `rgb(${h0*255|0},${h0*255|0},${h0*255|0})`); hg.addColorStop(1, `rgb(${h1*255|0},${h1*255|0},${h1*255|0})`); path(L.height); L.height.fillStyle = hg; L.height.fill();


    { const pl = Math.hypot(p.tipP[0] - p.base[0], p.tipP[1] - p.base[1]) || 1, cupK = Math.max(-1, Math.min(1, (S.cup + (S.curl || 0)*0.3)/40));
      L.height.save(); path(L.height); L.height.clip();
      L.height.strokeStyle = cupK > 0 ? `rgba(255,255,255,${0.22*cupK})` : `rgba(0,0,0,${-0.22*cupK})`; L.height.lineWidth = pl*0.35; path(L.height); L.height.stroke();
      L.height.strokeStyle = `rgba(0,0,0,${f.albedo ? 0.06 : 0.16})`; L.height.lineWidth = Math.max(Rad*0.005, pl*0.008);
      for(let v = -3; v <= 3; v++){ L.height.beginPath(); L.height.moveTo(p.base[0], p.base[1]); const mx = (p.base[0] + p.tipP[0])/2 + (p.tipP[1] - p.base[1])*v*0.07, my = (p.base[1] + p.tipP[1])/2 - (p.tipP[0] - p.base[0])*v*0.07;
        L.height.quadraticCurveTo(mx, my, p.tipP[0] + (mx - (p.base[0] + p.tipP[0])/2)*0.7, p.tipP[1] + (my - (p.base[1] + p.tipP[1])/2)*0.7); L.height.stroke(); }


      if(f.albedo){ L.height.strokeStyle = 'rgba(0,0,0,0.12)'; L.height.lineWidth = pl*0.06; path(L.height); L.height.stroke(); }
      L.height.restore(); } };
  const drawFloret = q => { const [X, Y, Z] = P(q.x, q.y, q.z), r = q.r*Rad, shade = f.albedo ? flClamp(0.8 + 0.2*q.k) : flClamp(q.k*(0.7 + 0.35*(lz*0.8 + 0.2)));
    const c = q.kind === 'pea' ? flMix(cP, cT, R()*0.6) : q.kind === 'dot' ? flMix(cP, cT, R()) : flMix(cP, cT, R()*0.35);
    const shapeP = ctx => { ctx.beginPath();
      if(q.kind === 'bell'){

        const a = q.th + f.turn, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, pt = (s, w) => [X + ux*s*r*1.6 + vx*w*r, Y + uy*s*r*1.6 + vy*w*r];
        const prof = [[0, 0.18], [0.3, 0.32], [0.65, 0.42], [0.92, 0.52], [1, 0.66], [1.04, 0.5]]; const L2 = [...prof.map(([s, w]) => pt(s, w)), ...prof.slice().reverse().map(([s, w]) => pt(s, -w))];
        L2.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
      else if(q.kind === 'four'){ for(let k = 0; k < 4; k++){ const a = q.th + k*Math.PI/2; ctx.moveTo(X, Y); ctx.ellipse(X + Math.cos(a)*r*0.5, Y + Math.sin(a)*r*0.5, r*0.5, r*0.36, a, 0, 6.283); } }
      else if(q.kind === 'pea'){ ctx.ellipse(X, Y, r*0.4, r, q.th, 0, 6.283); }
      else ctx.arc(X, Y, Math.max(0.6, r), 0, 6.283); };
    shapeP(L.pic); L.pic.fillStyle = flCss(c, shade); L.pic.fill();
    if(q.kind === 'bell'){ const a = q.th + f.turn, mx = X + Math.cos(a)*r*1.6, my = Y + Math.sin(a)*r*1.6; L.pic.beginPath(); L.pic.ellipse(mx, my, r*0.42, r*0.13, a + Math.PI/2, 0, 6.283); L.pic.fillStyle = flCss(flMix(cP, cC, 0.5), 0.6); L.pic.fill();
      if(S.spots){ L.pic.fillStyle = flCss(flMix(cC, [20, 10, 20], 0.4), 1, 0.8); for(let k = 0; k < 5; k++){ L.pic.beginPath(); L.pic.arc(mx - Math.cos(a)*r*(0.2 + k*0.12) + (R() - 0.5)*r*0.4, my - Math.sin(a)*r*(0.2 + k*0.12) + (R() - 0.5)*r*0.4, Math.max(0.5, r*0.06), 0, 6.283); L.pic.fill(); } } }
    for(const [ctx, col] of [[L.mask, '#fff'], [L.thick, 'rgb(90,90,90)'], [L.height, (v => `rgb(${v},${v},${v})`)(flClamp(0.5 + Z*0.4)*255|0)], [L.gloss, 'rgb(46,46,46)'], [L.face, 'rgb(205,205,205)']]){ shapeP(ctx); ctx.fillStyle = col; ctx.fill(); } };
  if(florets.stemPts){ const pp = florets.stemPts.map(([x, y]) => P(x, y, 0));
    for(const [ctx, col] of [[L.pic, flCss(cF, 0.8)], [L.mask, '#fff'], [L.thick, 'rgb(200,200,200)'], [L.gloss, 'rgb(80,80,80)'], [L.face, 'rgb(190,190,190)']]){ ctx.strokeStyle = col; ctx.lineWidth = Rad*0.045; ctx.lineCap = 'round'; ctx.beginPath(); pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } }

  if(florets.ball){ const c0 = P(0, 0, 0); for(const [ctx, col] of [[L.pic, flCss(flMix(cC, cP, 0.4), 0.8)], [L.mask, '#fff'], [L.thick, 'rgb(150,150,150)'], [L.height, 'rgb(150,150,150)']]){ ctx.beginPath(); ctx.arc(c0[0], c0[1], Rad*0.82, 0, 6.283); ctx.fillStyle = col; ctx.fill(); } }
  if(S.type === 'umbel'){ const c0 = P(0, 0, 0); L.pic.strokeStyle = flCss(cF, 0.75, 0.7); L.pic.lineWidth = Rad*0.01; for(let i = 0; i < n; i++){ const a = i*2.39996, r = Math.sqrt((i + 0.5)/n)*0.85, e = P(Math.cos(a)*r, Math.sin(a)*r, 0.05*(1 - r)); L.pic.beginPath(); L.pic.moveTo(c0[0], c0[1]); L.pic.lineTo(e[0], e[1]); L.pic.stroke(); } }
  petals.sort((a, b) => a.depth - b.depth);
  const front = [], back = [];
  for(const p of petals) (p.depth < 0 ? back : front).push(p);
  back.forEach(drawPetal);
  florets.sort((a, b) => a.z - b.z).forEach(drawFloret);

  const dk = S.disc[0], dr = S.disc[1]*Rad*(bare ? 1.15 : 1);
  if(dk !== 'none' && dr > 0){ const c0 = P(0, 0, 0.04), shadeC = f.albedo ? 0.95 : flClamp(0.75 + 0.3*lz);
    const disc = (ctx, col) => { ctx.beginPath(); ctx.ellipse(c0[0], c0[1], dr*(dk === 'stamens' ? 0.25 : 1), dr*(dk === 'stamens' ? 0.25 : 1)*Math.max(0.25, ca), f.turn, 0, 6.283); ctx.fillStyle = col; ctx.fill(); };
    front.forEach(drawPetal);
    disc(L.pic, flCss(dk === 'eye' ? cT : cC, shadeC*(dk === 'cone' ? 1.1 : 1)));
    disc(L.mask, '#fff'); disc(L.cen, '#fff'); disc(L.thick, 'rgb(230,230,230)'); disc(L.gloss, dk === 'boss' ? 'rgb(150,150,150)' : 'rgb(26,26,26)'); disc(L.face, 'rgb(215,215,215)'); disc(L.height, dk === 'cone' ? 'rgb(240,240,240)' : 'rgb(190,190,190)');
    if(dk === 'vogel' || dk === 'flat' || dk === 'cone' || dk === 'tufts'){

      const m = Math.round(dk === 'vogel' ? 240 : 90), sz = dr/Math.sqrt(m)*1.05;
      for(let i = 0; i < m; i++){ const a = i*2.39996, r = Math.sqrt((i + 0.5)/m), q = P(Math.cos(a)*r*S.disc[1], Math.sin(a)*r*S.disc[1], 0.04 + (1 - r*r)*(dk === 'cone' ? 0.25 : 0.06));
        const k = 0.75 + 0.35*Math.cos(a*3 + r*8)*(dk === 'vogel' ? 1 : 0.3), c = dk === 'vogel' ? flMix(cC, flMix(cC, cT, 0.4), r > 0.75 ? 0.6 : 0) : cC;
        L.pic.beginPath(); L.pic.arc(q[0], q[1], Math.max(0.5, sz*0.55), 0, 6.283); L.pic.fillStyle = flCss(c, shadeC*k*(0.8 + 0.4*r)); L.pic.fill(); } }
    if(dk === 'eye'){ L.pic.beginPath(); L.pic.ellipse(c0[0], c0[1], dr*0.62, dr*0.62*Math.max(0.25, ca), f.turn, 0, 6.283); L.pic.fillStyle = flCss(cC, shadeC); L.pic.fill();
      L.pic.beginPath(); L.pic.ellipse(c0[0], c0[1], dr*0.2, dr*0.2*Math.max(0.25, ca), f.turn, 0, 6.283); L.pic.fillStyle = flCss(flMix(cC, [40, 30, 20], 0.6), 1); L.pic.fill(); }
    if(dk === 'crown' || dk === 'stamens' || dk === 'boss'){

      const m = dk === 'stamens' ? (S === FLORA.lily ? 6 : 24) : 40, long = dk === 'stamens' ? S.disc[1] : S.disc[1]*1.3;
      for(let i = 0; i < m; i++){ const a = i*2.39996 + spin, rr = long*(dk === 'stamens' ? 1 : 0.6 + 0.4*R()), e = P(Math.cos(a)*rr, Math.sin(a)*rr, 0.15 + (dk === 'stamens' ? 0.25 : 0.08));
        L.pic.strokeStyle = flCss(dk === 'boss' ? cC : flMix(cC, cT, 0.3), 0.9, 0.85); L.pic.lineWidth = Rad*0.008; L.pic.beginPath(); L.pic.moveTo(c0[0], c0[1]); L.pic.lineTo(e[0], e[1]); L.pic.stroke();
        L.pic.beginPath(); L.pic.arc(e[0], e[1], Math.max(0.6, Rad*(dk === 'stamens' ? 0.03 : 0.018)), 0, 6.283); L.pic.fillStyle = flCss(dk === 'boss' ? flMix(cC, [255, 230, 120], 0.4) : cC, 0.8); L.pic.fill();
        L.cen.beginPath(); L.cen.arc(e[0], e[1], Math.max(0.6, Rad*0.02), 0, 6.283); L.cen.fillStyle = '#fff'; L.cen.fill(); }
      if(dk === 'crown'){ L.pic.beginPath(); L.pic.arc(c0[0], c0[1], dr*0.35, 0, 6.283); L.pic.fillStyle = flCss(flMix(cC, cF, 0.4), 1.1); L.pic.fill(); } }
    if(dk === 'beard'){ for(const p of petals.filter(p => p.depth >= 0).slice(0, 3)){ L.pic.strokeStyle = flCss(cC, 1); L.pic.lineWidth = Rad*0.04; L.pic.beginPath(); L.pic.moveTo(p.base[0], p.base[1]); L.pic.lineTo(p.base[0] + (p.tipP[0] - p.base[0])*0.45, p.base[1] + (p.tipP[1] - p.base[1])*0.45); L.pic.stroke(); } }
    if(dk === 'dot'){ L.pic.beginPath(); L.pic.arc(c0[0], c0[1], Math.max(1, Rad*0.05), 0, 6.283); L.pic.fillStyle = flCss(cC, 1); L.pic.fill(); }
  } else front.forEach(drawPetal);

  if(open < 0.7 && S.type !== 'spike' && S.type !== 'ball' && S.type !== 'umbel'){ for(let k = 0; k < 5; k++){ const th = spin + k/5*6.283 + 0.3, b = P(0, 0, 0), e = P(Math.cos(th)*0.45, Math.sin(th)*0.45, -0.25);
    L.pic.strokeStyle = flCss(cF, 0.85); L.pic.lineWidth = Rad*0.06*(1 - open); L.pic.beginPath(); L.pic.moveTo(b[0], b[1]); L.pic.lineTo(e[0], e[1]); L.pic.stroke(); } }
}
 
function flLeaf(L, x, y, r, a, cF, R, age = 0){
  const w = 0.22 + R()*0.18, curve = (R() - 0.5)*0.5, pts = [];
  const wav = 0.04 + age*0.18, wf = 3 + R()*4, wp = R()*6.283;
  for(let side = -1; side <= 1; side += 2) for(let k = 0; k <= 16; k++){ const s = side < 0 ? k/16 : 1 - k/16, wd = Math.pow(Math.sin(Math.PI*s), 0.8)*(1 - s*0.3)*w*r*side*(1 + wav*Math.sin(s*wf*Math.PI + wp + side*1.7)), c = curve*s*s*r;
    pts.push([x + Math.cos(a)*s*r - Math.sin(a)*(wd + c), y + Math.sin(a)*s*r + Math.cos(a)*(wd + c)]); }
  const tip = [x + Math.cos(a)*r - Math.sin(a)*curve*r, y + Math.sin(a)*r + Math.cos(a)*curve*r], col = flMix(cF, [110, 80, 40], age*0.6);
  const path = ctx => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  const g = L.pic.createLinearGradient(x, y, tip[0], tip[1]); g.addColorStop(0, flCss(col, 0.75)); g.addColorStop(1, flCss(col, 1.05));
  path(L.pic); L.pic.fillStyle = g; L.pic.fill();
  L.pic.save(); path(L.pic); L.pic.clip();

  L.pic.strokeStyle = flCss(col, 1.12, 0.22); L.pic.lineWidth = r*0.008;
  for(let k = 1; k <= 7; k++){ const s = k/8, mx = x + Math.cos(a)*s*r - Math.sin(a)*curve*s*s*r, my = y + Math.sin(a)*s*r + Math.cos(a)*curve*s*s*r;
    for(const sd of [-1, 1]){ const ang = a + sd*0.9, l = Math.sin(Math.PI*s)*w*r*1.05; L.pic.beginPath(); L.pic.moveTo(mx, my); L.pic.quadraticCurveTo(mx + Math.cos(ang)*l*0.6, my + Math.sin(ang)*l*0.6, mx + Math.cos(ang + sd*0.25)*l + Math.cos(a)*l*0.35, my + Math.sin(ang + sd*0.25)*l + Math.sin(a)*l*0.35); L.pic.stroke(); } }
  for(let k = 0; k < 3 + Math.round(age*4); k++){ const t = R(), sd = R() < 0.5 ? -1 : 1, ex = x + Math.cos(a)*t*r - Math.sin(a)*sd*w*r*0.8*Math.sin(Math.PI*t), ey = y + Math.sin(a)*t*r + Math.cos(a)*sd*w*r*0.8*Math.sin(Math.PI*t), rr = r*(0.08 + R()*0.15)*(k < 3 ? 1 : 1 + age);
    const gg = L.pic.createRadialGradient(ex, ey, 0, ex, ey, rr); gg.addColorStop(0, k < 3 ? (R() < 0.5 ? 'rgba(255,250,220,0.08)' : 'rgba(0,20,0,0.1)') : flCss([110, 74, 34], 0.8, 0.6*age)); gg.addColorStop(1, 'rgba(0,0,0,0)'); L.pic.fillStyle = gg; L.pic.fillRect(ex - rr, ey - rr, rr*2, rr*2); }
  L.pic.restore();
  L.pic.strokeStyle = flCss(col, 1.1, 0.35); L.pic.lineWidth = r*0.016; L.pic.beginPath(); L.pic.moveTo(x, y); L.pic.quadraticCurveTo((x + tip[0])/2 - Math.sin(a)*curve*r*0.3, (y + tip[1])/2 + Math.cos(a)*curve*r*0.3, tip[0], tip[1]); L.pic.stroke();
  for(const [ctx, col] of [[L.mask, '#fff'], [L.thick, 'rgb(120,120,120)'], [L.height, 'rgb(110,110,110)'], [L.gloss, (v => `rgb(${v},${v},${v})`)(Math.round(255*(0.38 - age*0.25)))], [L.face, 'rgb(200,200,200)']]){ path(ctx); ctx.fillStyle = col; ctx.fill(); }
  L.height.save(); path(L.height); L.height.clip(); L.height.strokeStyle = 'rgba(255,255,255,0.18)'; L.height.lineWidth = r*0.03; L.height.beginPath(); L.height.moveTo(x, y); L.height.quadraticCurveTo((x + tip[0])/2 - Math.sin(a)*curve*r*0.3, (y + tip[1])/2 + Math.cos(a)*curve*r*0.3, tip[0], tip[1]); L.height.stroke();
  L.height.strokeStyle = 'rgba(255,255,255,0.14)'; L.height.lineWidth = w*r*0.9; path(L.height); L.height.stroke(); L.height.restore();
}











const FLORA_VISITORS = ['ladybird', 'spider', 'hoverfly', 'ant', 'aphids', 'petal', 'fluff'];
function flVisitor(L, R, cx, cy, s, ang, kind, c, light){
  const [lx, ly] = light, ca = Math.cos(ang), sa = Math.sin(ang);
  const T = (u, v) => [cx + u*s*ca - v*s*sa, cy + u*s*sa + v*s*ca];
  const g8 = v => { const k = Math.round(255*flClamp(v)); return `rgb(${k},${k},${k})`; };
  const ell = (ctx, u, v, ru, rv, rot = 0) => { const [x, y] = T(u, v); ctx.beginPath(); ctx.ellipse(x, y, ru*s, rv*s, ang + rot, 0, 6.283); };

  const dome = (u, v, ru, rv, col, gloss, hk = 1, thick = 0.9, rot = 0) => { const [x, y] = T(u, v), r = Math.max(ru, rv)*s;
    ell(L.pic, u, v, ru, rv, rot); L.pic.fillStyle = flCss(col); L.pic.fill();
    for(const [ctx, st] of [[L.mask, '#fff'], [L.gloss, g8(gloss)], [L.thick, g8(thick)]]){ ell(ctx, u, v, ru, rv, rot); ctx.fillStyle = st; ctx.fill(); }
    const hg = L.height.createRadialGradient(x, y, 0, x, y, r); hg.addColorStop(0, g8(0.55 + 0.45*hk)); hg.addColorStop(1, g8(0.55)); ell(L.height, u, v, ru, rv, rot); L.height.fillStyle = hg; L.height.fill();
    const fx = x - lx*r*0.45, fy = y - ly*r*0.45, fg = L.face.createRadialGradient(fx, fy, 0, x, y, r*1.05); fg.addColorStop(0, g8(1)); fg.addColorStop(0.7, g8(0.7)); fg.addColorStop(1, g8(0.35));
    ell(L.face, u, v, ru, rv, rot); L.face.fillStyle = fg; L.face.fill(); };
  const line = (pts, w, col, gloss = 0.3, thick = 0.9) => { for(const [ctx, st] of [[L.pic, flCss(col)], [L.mask, '#fff'], [L.gloss, g8(gloss)], [L.thick, g8(thick)], [L.height, g8(0.62)], [L.face, g8(0.7)]]){
      ctx.strokeStyle = st; ctx.lineWidth = w*s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = T(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); } };
  const spot = (u, v, r, col) => { ell(L.pic, u, v, r, r); L.pic.fillStyle = flCss(col); L.pic.fill(); };
  const legs = (pairs, len, w, col, gloss, bend = 0.5) => { for(let k = 0; k < pairs.length; k++) for(const sd of [-1, 1]){ const [u0, a0] = pairs[k], a = a0*sd;
      const knee = [u0 + Math.cos(a)*len*0.55, sd*0.12 + Math.sin(a)*len*0.55], foot = [knee[0] + Math.cos(a + sd*bend)*len*0.55, knee[1] + Math.sin(a + sd*bend)*len*0.55];
      line([[u0, sd*0.08], knee, foot], w, col, gloss); } };
  const dark = c[1], main = c[0], acc = c[2] || flMix(c[0], [255, 220, 120], 0.5), green = c[3];
  if(kind === 'fairy'){


    const core = flMix(acc, [255, 255, 255], 0.65), [x0, y0] = T(0, 0);
    for(const [u, v, ru, rv, rot] of [[0.12, 0.34, 0.34, 0.12, -0.6], [0.12, -0.34, 0.34, 0.12, 0.6], [-0.1, 0.3, 0.26, 0.1, -1.0], [-0.1, -0.3, 0.26, 0.1, 1.0]]){
      ell(L.pic, u, v, ru, rv, rot); L.pic.fillStyle = flCss(flMix(core, main, 0.25), 1, 0.55); L.pic.fill();
      for(const [ctx, st] of [[L.mask, g8(0.75)], [L.gloss, g8(0.95)], [L.thick, g8(0.15)], [L.height, g8(0.6)], [L.face, g8(0.8)]]){ ell(ctx, u, v, ru, rv, rot); ctx.fillStyle = st; ctx.fill(); } }
    const hg = L.mask.createRadialGradient(x0, y0, 0, x0, y0, s*0.9); hg.addColorStop(0, g8(0.5)); hg.addColorStop(1, g8(0.04));
    L.mask.save(); L.mask.globalCompositeOperation = 'lighten'; L.mask.fillStyle = hg; L.mask.fillRect(x0 - s, y0 - s, s*2, s*2); L.mask.restore();
    L.pic.save(); L.pic.globalCompositeOperation = 'screen'; const pg = L.pic.createRadialGradient(x0, y0, 0, x0, y0, s*0.9); pg.addColorStop(0, flCss(core, 1, 0.9)); pg.addColorStop(0.3, flCss(core, 1, 0.35)); pg.addColorStop(1, flCss(core, 1, 0));
    L.pic.fillStyle = pg; L.pic.fillRect(x0 - s, y0 - s, s*2, s*2); L.pic.restore();
    dome(0, 0, 0.12, 0.12, core, 0.95, 1, 0.3);
    return; }
  if(kind === 'ladybird'){
    legs([[0.15, 1.2], [0, 1.6], [-0.15, 2.0]], 0.42, 0.035, flMix(dark, [0, 0, 0], 0.5), 0.5, 0.4);
    dome(0.42, 0, 0.12, 0.13, flMix(dark, [0, 0, 0], 0.4), 0.7, 0.4);
    dome(0.28, 0, 0.16, 0.3, flMix(dark, [0, 0, 0], 0.5), 0.75, 0.6);
    spot(0.33, -0.18, 0.06, [235, 230, 220]); spot(0.33, 0.18, 0.06, [235, 230, 220]);
    dome(-0.08, 0, 0.42, 0.36, main, 0.85, 1, 1);
    line([[0.22, 0], [-0.48, 0]], 0.012, flMix(dark, [0, 0, 0], 0.5), 0.6);
    spot(0.16, 0, 0.07, flMix(dark, [0, 0, 0], 0.5));
    for(const sd of [-1, 1]) for(const [u, v, r] of [[0.02, 0.2, 0.075], [-0.2, 0.16, 0.08], [-0.12, 0.27, 0.05]]) spot(u, v*sd, r, flMix(dark, [0, 0, 0], 0.5));
  } else if(kind === 'spider'){

    const hair = flMix(dark, main, 0.25);
    legs([[0.28, 0.55], [0.18, 1.2], [0.05, 1.8], [-0.05, 2.4]], 0.62, 0.06, hair, 0.15, 0.6);
    dome(-0.32, 0, 0.3, 0.24, flMix(dark, [0, 0, 0], 0.3), 0.18, 0.8, 1);

    ell(L.pic, -0.3, 0, 0.22, 0.12); L.pic.fillStyle = flCss(main); L.pic.fill();
    line([[-0.1, -0.12], [-0.2, 0], [-0.1, 0.12]], 0.025, [240, 236, 226], 0.2);
    dome(0.14, 0, 0.24, 0.22, flMix(dark, [0, 0, 0], 0.4), 0.2, 0.7, 1);

    L.pic.strokeStyle = flCss(flMix(hair, [240, 230, 210], 0.5), 1, 0.5); L.pic.lineWidth = s*0.006;
    for(let k = 0; k < 70; k++){ const a = R()*6.283, inC = R() < 0.5, [x, y] = inC ? T(0.14 + Math.cos(a)*0.23, Math.sin(a)*0.21) : T(-0.32 + Math.cos(a)*0.29, Math.sin(a)*0.23), l = s*(0.03 + R()*0.04);
      L.pic.beginPath(); L.pic.moveTo(x, y); L.pic.lineTo(x + Math.cos(a + ang)*l, y + Math.sin(a + ang)*l); L.pic.stroke(); }

    dome(0.4, -0.05, 0.05, 0.04, flMix(acc, dark, 0.4), 0.9, 0.5); dome(0.4, 0.05, 0.05, 0.04, flMix(acc, dark, 0.4), 0.9, 0.5);
    dome(0.42, -0.13, 0.04, 0.04, flMix(hair, [240, 230, 210], 0.4), 0.2, 0.4); dome(0.42, 0.13, 0.04, 0.04, flMix(hair, [240, 230, 210], 0.4), 0.2, 0.4);
    for(const sd of [-1, 1]){ dome(0.33, sd*0.075, 0.07, 0.07, [12, 10, 12], 1, 1.2, 1); dome(0.31, sd*0.17, 0.035, 0.035, [12, 10, 12], 1, 0.8, 1); }
  } else if(kind === 'hoverfly'){

    for(const sd of [-1, 1]){ const [x, y] = T(-0.08, sd*0.26), r = 0.32*s;

      for(const [ctx, st] of [[L.pic, flCss(flMix(main, [235, 240, 245], 0.7))], [L.mask, 'rgb(85,85,85)'], [L.gloss, g8(0.95)], [L.thick, g8(0.08)], [L.height, g8(0.7)], [L.face, g8(0.8)]]){
        ctx.beginPath(); ctx.ellipse(x, y, r, r*0.32, ang + sd*0.35, 0, 6.283); ctx.fillStyle = st; ctx.fill(); }
      L.pic.strokeStyle = flCss(dark, 1, 0.35); L.pic.lineWidth = s*0.006; for(let k = -1; k <= 1; k++){ const [a1, b1] = T(0.1, sd*0.08), [a2, b2] = T(-0.42, sd*(0.35 + k*0.12)); L.pic.beginPath(); L.pic.moveTo(a1, b1); L.pic.lineTo(a2, b2); L.pic.stroke(); } }
    legs([[0.1, 1.3], [0, 1.7], [-0.1, 2.1]], 0.3, 0.025, dark, 0.4, 0.5);
    for(let k = 0; k < 4; k++){ const u = -0.12 - k*0.11; dome(u, 0, 0.07, 0.15 - k*0.015, k % 2 ? flMix(dark, [0, 0, 0], 0.4) : acc, 0.6, 0.6); }
    dome(0.12, 0, 0.13, 0.15, flMix(dark, main, 0.15), 0.5, 0.7);
    dome(0.3, 0, 0.09, 0.17, flMix(dark, [120, 40, 20], 0.5), 0.9, 0.9);
  } else if(kind === 'ant'){
    legs([[0.12, 0.9], [0.08, 1.6], [0.02, 2.3]], 0.5, 0.025, dark, 0.6, 0.3);
    dome(-0.3, 0, 0.2, 0.15, dark, 0.8, 0.8); dome(0.06, 0, 0.14, 0.07, dark, 0.8, 0.6); dome(0.32, 0, 0.12, 0.11, dark, 0.8, 0.7);
    for(const sd of [-1, 1]) line([[0.4, sd*0.05], [0.55, sd*0.14], [0.68, sd*0.06]], 0.018, dark, 0.6);
  } else if(kind === 'aphids'){
    const n = 5 + Math.floor(R()*8);
    for(let k = 0; k < n; k++){ const u = (R() - 0.5)*0.8, v = (R() - 0.5)*0.5, r = 0.05 + R()*0.06, col = flMix(green, main, R()*0.3);
      dome(u, v, r*1.3, r, col, 0.35, 0.6, 0.6, (R() - 0.5)*0.8);
      line([[u - r*1.1, v - r*0.4], [u - r*1.6, v - r*0.6]], 0.01, flMix(col, dark, 0.5)); line([[u - r*1.1, v + r*0.4], [u - r*1.6, v + r*0.6]], 0.01, flMix(col, dark, 0.5)); }
  } else if(kind === 'petal'){

    const pts = []; for(let k = 0; k <= 24; k++){ const t = k/24*6.283, r = 0.5*(0.6 + 0.4*Math.cos(t))*(1 + 0.05*Math.sin(t*5)); pts.push([Math.cos(t)*r*0.9 + 0.1, Math.sin(t)*r*0.55]); }
    const path = ctx => { ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = T(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
    const [x0, y0] = T(-0.35, 0), [x1, y1] = T(0.55, 0), gp = L.pic.createLinearGradient(x0, y0, x1, y1); gp.addColorStop(0, flCss(flMix(main, acc, 0.4))); gp.addColorStop(1, flCss(main));
    path(L.pic); L.pic.fillStyle = gp; L.pic.fill();
    for(const [ctx, st] of [[L.mask, '#fff'], [L.gloss, g8(0.15)], [L.thick, g8(0.12)], [L.face, g8(0.85)]]){ path(ctx); ctx.fillStyle = st; ctx.fill(); }
    const hg = L.height.createLinearGradient(x0, y0, x1, y1); hg.addColorStop(0, g8(0.62)); hg.addColorStop(0.6, g8(0.75)); hg.addColorStop(1, g8(0.9)); path(L.height); L.height.fillStyle = hg; L.height.fill();
  } else {

    line([[-0.5, 0], [-0.3, 0]], 0.04, flMix(dark, [120, 80, 40], 0.5), 0.3); line([[-0.3, 0], [0.1, 0]], 0.008, flMix(main, [240, 240, 235], 0.7), 0.5, 0.1);
    for(let k = 0; k < 40; k++){ const a = (k/40 - 0.5)*2.6 + (R() - 0.5)*0.08, l = 0.38 + R()*0.06; line([[0.1, 0], [0.1 + Math.cos(a)*l, Math.sin(a)*l]], 0.004, flMix(main, [250, 250, 245], 0.8), 0.6, 0.05); }
  }
}

 
function flLayers(w, h){
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', CPU); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); return x; };
  return { pic: mk(), mask: mk(), height: mk(), thick: mk(), cen: mk(), ids: mk(), gloss: mk(), face: mk() };
}





function genBloom(w, h, o){
  const L = flLayers(w, h), R = mulberry32(o.seed);
  const cols = o.cells >= 16 ? 4 : o.cells >= 4 ? (o.cells >= 8 ? 4 : 2) : 1, rows = Math.max(1, Math.round(o.cells/cols)), cw = w/cols, ch = h/rows;
  const habitat = FLORA_HABITATS[Math.floor(R()*FLORA_HABITATS.length)];
  for(let j = 0; j < rows; j++) for(let i = 0; i < cols; i++){
    const key = o.species === 'mixed' ? habitat[Math.floor(R()*habitat.length)] : o.species, S = FLORA[key] || FLORA.daisy;
    const cc = o.cols.map((c, k) => c || flHex(S.cols[k]));
    const many = o.cells > 1, cx = many ? (i + 0.5)*cw : (o.x ?? 0.5)*w, cy = many ? (j + 0.5)*ch : (o.y ?? 0.5)*h;
    const Rad = Math.min(cw, ch)*0.42*o.size*(many ? 0.75 + R()*0.3 : 1);
    if(o.part === 'visitor'){ const rv = o.visitor ? 0 : R(), kind = o.visitor ? FLORA_VISITORS[o.visitor - 1] : rv < 1/66 ? 'fairy' : FLORA_VISITORS[Math.min(FLORA_VISITORS.length - 1, Math.floor((rv - 1/66)/(1 - 1/66)*FLORA_VISITORS.length))];
      const sz = { ladybird: 0.12, spider: 0.165, hoverfly: 0.15, ant: 0.12, aphids: 0.15, petal: 0.24, fluff: 0.22, fairy: 0.14 }[kind];
      flVisitor(L, R, cx, cy, Math.min(cw, ch)*0.42*o.size*sz*2, R()*6.283, kind, [cc[0], cc[2], cc[1], cc[3]], o.light); continue; }
    if(o.part === 'leaf'){ flLeaf(L, cx - Math.min(cw, ch)*0.35, cy + Math.min(cw, ch)*0.1, Math.min(cw, ch)*0.7*o.size, -0.4 + (R() - 0.5)*0.8, cc[3], R, o.stage > 0.6 ? (o.stage - 0.6)/0.4 : 0); continue; }
    const f = { sp: S, view: flClamp(o.view + (many ? (R() - 0.5)*0.4 : 0)), stage: flClamp(o.stage + (many ? (R() - 0.5)*0.25 : 0)), spin: R()*6.283, turn: many ? (R() - 0.5)*0.6 : (o.turn || 0),
      jitter: o.jitter, flat: o.flat > 0.5, light: o.light, albedo: !!o.albedo, cols: cc, stem: o.stem && o.part === 'whole', key };
    if(o.part === 'petal'){

      const S1 = { ...S, type: 'cup', n: [1, 1], disc: ['none', 0], cup: 8 + R()*30, spots: 0 };
      flDrawBloom(L, R, cx - Rad*0.6, cy, Rad*1.4, { ...f, sp: S1, view: 0.15 + R()*0.3, spin: (R() - 0.5)*0.8, stem: false });
      continue; }

    flDrawBloom(L, R, cx, cy - (f.stem && f.view > 0.35 ? ch*0.18 : 0), Rad*(f.stem && f.view > 0.35 ? 0.7 : 1), f);
  }



  { const pd = L.pic.getImageData(0, 0, w, h), md = L.mask.getImageData(0, 0, w, h), d = pd.data, m = md.data;
    for(let i = 0; i < d.length; i += 4) if(m[i] > 8){ const k = m[i]/255;
      if(k < 0.97){ const u = 1/Math.max(0.2, k); d[i] = Math.min(255, d[i]*u); d[i + 1] = Math.min(255, d[i + 1]*u); d[i + 2] = Math.min(255, d[i + 2]*u); }
      d[i] = Math.max(d[i], 3*k); d[i + 1] = Math.max(d[i + 1], 3*k); d[i + 2] = Math.max(d[i + 2], 3*k); }
      else d[i] = d[i + 1] = d[i + 2] = 0;
    L.pic.putImageData(pd, 0, 0); }
  return [L.pic.canvas, L.mask.canvas, L.height.canvas, L.thick.canvas, L.cen.canvas, L.ids.canvas, L.gloss.canvas, L.face.canvas];
}

const FLORA_STEPS = {



  fairy: { cat: 'Marks', label: 'Fairy Light', ins: ['over', 'glow hue'], outs: ['picture', 'mask'], io: { ins: ['image', 'colour'], outs: ['image', 'field'] },
    params: [FL_R('chance', 'How Often', 18), FL_R('size', 'Size', 100, 30, 400), FL_R('x0', 'Across From', 10), FL_R('x1', 'Across To', 90), FL_R('y0', 'Down From', 50), FL_R('y1', 'Down To', 85), FL_R('variant', 'Variation', 0, 0, 99)], cost: () => 2,
    run(E, n){ const { ww, wh, num, input, ctx } = E, over = E.asImage(input(n, 1) ?? 0), N = ww*wh, M = new Float32Array(N);
      const seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0, R = mulberry32((seed ^ 0xFA1E) >>> 0);
      if(R() >= num(n, 'chance', 18)/100) return [over, M];
      const g = input(n, 2), col = Array.isArray(g) && !g.none ? g.map(c => c*255) : [214, 236, 255];
      const X = ww*(num(n, 'x0', 10) + (num(n, 'x1', 90) - num(n, 'x0', 10))*R())/100, Y = wh*(num(n, 'y0', 50) + (num(n, 'y1', 85) - num(n, 'y0', 50))*R())/100;
      const s = E.px(38)*num(n, 'size', 100)/100, flap = R()*0.6, trail = R()*Math.PI*2;
      const [c, x] = kitCanvas(ww, wh), glow = (cx, cy, r, a) => { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, flCss(flMix(col, [255, 255, 255], 0.5), 1, a)); gr.addColorStop(0.35, flCss(col, 1, a*0.35)); gr.addColorStop(1, flCss(col, 1, 0)); x.fillStyle = gr; x.fillRect(cx - r, cy - r, r*2, r*2); };
      x.fillStyle = '#000'; x.fillRect(0, 0, ww, wh); x.globalCompositeOperation = 'lighter';
      for(let k = 1; k <= 5; k++){ const d = s*1.4*k, tx = X - Math.cos(trail)*d, ty = Y - Math.sin(trail)*d + Math.sin(k*1.3)*s*0.4; glow(tx, ty, s*(0.5 - k*0.07), 0.5 - k*0.08); }
      glow(X, Y, s*4, 0.35);
      for(const [a, len] of [[-0.5 - flap, 1.1], [Math.PI + 0.5 + flap, 1.1], [-1.1 - flap*0.5, 0.8], [Math.PI + 1.1 + flap*0.5, 0.8]]){ x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.ellipse(s*len*0.55, 0, s*len*0.55, s*0.22, 0, 0, Math.PI*2); x.fillStyle = flCss(col, 1, 0.45); x.fill(); x.restore(); }
      glow(X, Y, s*0.7, 1); x.beginPath(); x.arc(X, Y, s*0.22, 0, Math.PI*2); x.fillStyle = 'rgba(255,255,255,0.95)'; x.fill();
      const L = E.readCanvas(c), out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
      for(let i = 0; i < N; i++){ const lr = L.r[i], lg = L.g[i], lb = L.b[i]; M[i] = Math.min(1, Math.max(lr, lg, lb));
        out.r[i] = 1 - (1 - over.r[i])*(1 - lr); out.g[i] = 1 - (1 - over.g[i])*(1 - lg); out.b[i] = 1 - (1 - over.b[i])*(1 - lb); }
      c.width = 0; c.height = 0; return [out, M]; } },
  bloom: { cat: 'Marks', label: 'Bloom', ins: ['light from', 'petal hue', 'tip hue', 'center hue', 'foliage hue'], outs: ['picture', 'mask', 'height', 'thickness', 'center', 'petals', 'gloss', 'facing'],
    io: { ins: ['value', 'colour', 'colour', 'colour', 'colour'], outs: ['image', 'field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [[...FL_R('species', FLORA_SPECIES_LABEL, 0).slice(0, 4), { min: 0, max: 100, bands: FLORA_NAMES.map(nm => nm.replace(' (seeded)', '')) }], FL_R('view', 'View: Face → Side', 30), FL_R('stage', 'Stage: Bud → Open → Wilted → Seed Head', 45), FL_R('jitter', 'Jitter', 40),
      FL_R('size', 'Size', 100, 30, 300), FL_R('flat', 'Pressed', 0), FL_R('part', 'Part: Whole · Petal · Leaf · Visitor', 0), FL_R('sheet', 'Sheet: One · 4 · 8 · 16', 0), FL_R('stem', 'Stem', 100), FL_R('variant', 'Variation', 0, 0, 99), FL_R('x', 'Across', 50), FL_R('y', 'Down', 50), FL_R('lit', 'Lit By: Bloom · The Light Engine', 0), FL_R('visitor', 'Visitor: Seeded · ' + ['Ladybird', 'Jumping Spider', 'Hoverfly', 'Ant', 'Aphids', 'Fallen Petal', 'Seed Fluff'].join(' · '), 0), FL_R('turn', 'Head Turn', 0)], cost: () => 3,
    run(E, n){ const { ww, wh, num } = E, k = Math.min(FLORA_KEYS.length, Math.floor(num(n, 'species', 0)/100*(FLORA_KEYS.length + 1))), d = E.input(n, 1);
      const deg = typeof d === 'number' ? d*360 : (E.ctx.light ?? 315), a = (deg - 90)*Math.PI/180, t = Math.min(1, Math.max(0, (E.ctx.lightTilt ?? 100)/100));
      const hue = j => { const v = E.input(n, j); return Array.isArray(v) && !v.none ? v.map(c => c*255) : null; };
      const sh = [1, 4, 8, 16][Math.min(3, Math.floor(num(n, 'sheet', 0)/100*4))], pv = num(n, 'part', 0), part = pv > 95 ? 'visitor' : ['whole', 'petal', 'leaf'][Math.min(2, Math.floor(pv/100*3))];
      const o = { species: k >= FLORA_KEYS.length ? 'mixed' : FLORA_KEYS[k], view: num(n, 'view', 30)/100, stage: num(n, 'stage', 45)/100, jitter: num(n, 'jitter', 40)/100, size: num(n, 'size', 100)/100,
        flat: num(n, 'flat', 0)/100, part, cells: sh, stem: num(n, 'stem', 100) > 50, light: [Math.cos(a)*t, Math.sin(a)*t, Math.sqrt(Math.max(0.05, 1 - t*t))], cols: [hue(2), hue(3), hue(4), hue(5)],
        seed: ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x6b10) >>> 0, x: num(n, 'x', 50)/100, y: num(n, 'y', 50)/100, albedo: num(n, 'lit', 0) >= 50, turn: num(n, 'turn', 0)/100*Math.PI*2, visitor: Math.min(FLORA_VISITORS.length, Math.floor(num(n, 'visitor', 0)/100*(FLORA_VISITORS.length + 1))) };
      const [pic, mask, height, thick, cen, ids, gloss, face] = genBloom(ww, wh, o);
      const M = E.asField(E.readCanvas(mask)), Hf = E.asField(E.readCanvas(height)), Ff = E.asField(E.readCanvas(face));




      if(o.albedo && o.part !== 'visitor'){ const unit = Math.min(ww, wh), inside = (F, r) => { const N = F.length, FM = new Float32Array(N); for(let i = 0; i < N; i++) FM[i] = F[i]*M[i];
          const a = E.boxBlur(FM, r), b = E.boxBlur(M, r), out = new Float32Array(N); for(let i = 0; i < N; i++) out[i] = M[i] > 0.004 ? Math.min(1, a[i]/Math.max(1e-4, b[i])) : 0; return out; };
        const sm = o.size*unit*(sh > 1 ? 0.5 : 1);
        const res = [E.readCanvas(pic), M, inside(Hf, Math.max(1, sm*0.012)), E.asField(E.readCanvas(thick)), E.asField(E.readCanvas(cen)), E.asField(E.readCanvas(ids)), E.asField(E.readCanvas(gloss)), inside(Ff, Math.max(1, sm*0.016))];
        freeCanvas(pic, mask, height, thick, cen, ids, gloss, face); return res; }
      const res = [E.readCanvas(pic), M, Hf, E.asField(E.readCanvas(thick)), E.asField(E.readCanvas(cen)), E.asField(E.readCanvas(ids)), E.asField(E.readCanvas(gloss)), Ff];
      freeCanvas(pic, mask, height, thick, cen, ids, gloss, face); return res; } },
};
registerSteps(FLORA_STEPS);


/* ==== stepsSpecimen.js ==== */
const SPC_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];



 
function spcCup(L, R, x, y, a, r, col, kind){
  const urn = kind === 'urn', d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], rows = urn ? 4 : 2;
  for(let row = 0; row < rows; row++) for(let k = -3; k <= 3; k++){ const u = k/3.4, back = urn ? 0.95 - row*0.22 : 0.32 - row*0.12;
    const bx = x - d[0]*r*back + n[0]*u*r*(urn ? 0.36 + row*0.06 : 0.55), by = y - d[1]*r*back + n[1]*u*r*(urn ? 0.36 + row*0.06 : 0.55);
    const ang = a + u*(urn ? 0.35 : 0.9), l = r*(urn ? 0.36 : 0.34);
    spcBlade(L, R, bx, by, ang, l, { shape: urn ? 'scale' : 'lanceolate', w: urn ? 0.55 : 0.3, vein: 'none', margin: urn ? 'dentate' : '', teeth: urn ? 4 : 0, tooth: 0.12 }, { col: flMix(col, [205, 210, 175], urn ? 0.2 : 0.1), h: 0.5, bend: 0, roll: 1, age: 0 });
    if(urn){ const tx = bx + Math.cos(ang)*l*0.92, ty = by + Math.sin(ang)*l*0.92; L.pic.fillStyle = flCss(flMix(col, [110, 80, 50], 0.7), 0.85, 0.8); L.pic.beginPath(); L.pic.ellipse(tx, ty, l*0.3, l*0.12, ang + Math.PI/2, 0, SPC_TAU); L.pic.fill(); } }
}


function spcBud(L, R, x, y, a, r, kind, c, open = 0.3){
  const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], pts = [];
  const prof = { button: [0.2, 0.75, 1, 0.92, 0.55], egg: [0.25, 0.75, 1, 0.82, 0.3], ball: [0.3, 0.85, 1, 0.85, 0.3], point: [0.25, 0.6, 0.62, 0.4, 0.04], long: [0.2, 0.42, 0.44, 0.3, 0.03], bell: [0.2, 0.42, 0.48, 0.38, 0.1] }[kind] || [0.25, 0.75, 1, 0.82, 0.3];
  const lenK = { button: 1.25, egg: 1.6, ball: 1.8, point: 2.3, long: 3.6, bell: 2.4 }[kind] || 1.6;
  const cp = [[0, prof[0]], [0.25, prof[1]], [0.5, prof[2]], [0.75, prof[3]], [1, prof[4]]], sp = spcSpline(cp, 6);
  for(const sd of [1, -1]) for(const [t, w] of sd > 0 ? sp : [...sp].reverse()) pts.push([x + d[0]*t*r*lenK + n[0]*w*r*sd, y + d[1]*t*r*lenK + n[1]*w*r*sd]);
  const green = c.F, col = flMix(green, c.P, kind === 'button' ? open*0.5 : open);
  const g = L.pic.createLinearGradient(x, y, x + d[0]*r*lenK, y + d[1]*r*lenK); g.addColorStop(0, flCss(green, 0.85)); g.addColorStop(0.55, flCss(col, 0.98)); g.addColorStop(1, flCss(flMix(col, c.P, 0.4), 1.05));
  spcPath(L.pic, pts); L.pic.fillStyle = g; L.pic.fill();
  spcFillAll(L, pts, { h: 0.6, thick: 0.85, gloss: 0.3 });

  { const cx = x + d[0]*r*lenK*0.5, cy = y + d[1]*r*lenK*0.5, gg = L.height.createRadialGradient(cx, cy, 0, cx, cy, r*lenK*0.6); gg.addColorStop(0, 'rgba(255,255,255,0.25)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    L.height.save(); spcPath(L.height, pts); L.height.clip(); L.height.fillStyle = gg; L.height.fillRect(cx - r*lenK, cy - r*lenK, r*lenK*2, r*lenK*2); L.height.restore(); }
  L.pic.save(); spcPath(L.pic, pts); L.pic.clip(); L.pic.strokeStyle = flCss(green, 0.7, 0.5); L.pic.lineWidth = (r*0.06);
  if(kind === 'button'){ for(let k = 0; k < 7; k++){ const t = 0.25 + (k % 3)*0.22, u = (k/6 - 0.5)*1.6; L.pic.beginPath(); L.pic.ellipse(x + d[0]*t*r*lenK + n[0]*u*r*0.5, y + d[1]*t*r*lenK + n[1]*u*r*0.5, r*0.3, r*0.18, a, 0, Math.PI); L.pic.stroke(); } }
  else for(const u of [-0.45, 0, 0.45]){ L.pic.beginPath(); L.pic.moveTo(x + n[0]*u*r*0.3, y + n[1]*u*r*0.3); L.pic.quadraticCurveTo(x + d[0]*r*lenK*0.6 + n[0]*u*r*0.9, y + d[1]*r*lenK*0.6 + n[1]*u*r*0.9, x + d[0]*r*lenK*0.98, y + d[1]*r*lenK*0.98); L.pic.stroke(); }
  L.pic.restore();
  if(kind === 'egg' && c.hairy) spcHairs(L, R, Array.from({ length: 9 }, (_, i) => ({ x: x + d[0]*i/8*r*lenK, y: y + d[1]*i/8*r*lenK, a, w: r*1.7*Math.sin(Math.PI*Math.min(0.95, 0.15 + i/9)) })), green, r*0.35);

  if(c.sepals){ L.pic.strokeStyle = flCss(green, 0.95); for(const sd of [-1, 0.2, 1]){ const sx = x + d[0]*r*lenK*0.55 + n[0]*sd*r*0.5, sy = y + d[1]*r*lenK*0.55 + n[1]*sd*r*0.5;
    L.pic.lineWidth = (r*0.12); L.pic.beginPath(); L.pic.moveTo(sx, sy); L.pic.quadraticCurveTo(sx + d[0]*r*1.4, sy + d[1]*r*1.4, sx + d[0]*r*2 + n[0]*sd*r*0.9, sy + d[1]*r*2 + n[1]*sd*r*0.9); L.pic.stroke();
    L.mask.strokeStyle = '#fff'; L.mask.lineWidth = L.pic.lineWidth; L.mask.beginPath(); L.mask.moveTo(sx, sy); L.mask.quadraticCurveTo(sx + d[0]*r*1.4, sy + d[1]*r*1.4, sx + d[0]*r*2 + n[0]*sd*r*0.9, sy + d[1]*r*2 + n[1]*sd*r*0.9); L.mask.stroke(); } }
}


function spcBell(L, R, x, y, a, len, c, kind){
  const fox = kind === 'foxglove', d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], sd = c.side || 1;
  const prof = fox ? [[0, 0.12], [0.18, 0.2], [0.55, 0.3], [0.86, 0.38], [1, 0.42]] : [[0, 0.1], [0.2, 0.15], [0.6, 0.2], [0.85, 0.22], [0.96, 0.3]];
  const sp = spcSpline(prof, 6), P = (t, w) => [x + d[0]*t*len + n[0]*w*len, y + d[1]*t*len + n[1]*w*len];

  const upper = sp.map(([t, w]) => P(t*(fox ? 0.9 : 1), w*sd)), lower = sp.map(([t, w]) => P(t*(fox ? 1.06 : 1), -w*sd));
  const tipU = fox ? [P(0.92, 0.47*sd)] : [P(1.02, 0.36*sd), P(0.95, 0.42*sd)], tipL = fox ? [P(1.14, -0.36*sd), P(1.1, -0.5*sd)] : [P(1.02, -0.36*sd), P(0.95, -0.42*sd)];
  const body = [...upper, ...tipU, ...tipL.reverse(), ...lower.reverse()];
  const g = L.pic.createLinearGradient(x, y, x + d[0]*len, y + d[1]*len); g.addColorStop(0, flCss(flMix(c.P, c.F, 0.25), 0.82)); g.addColorStop(0.6, flCss(c.P, 1)); g.addColorStop(1, flCss(flMix(c.P, c.T, 0.4), 1.05));
  spcPath(L.pic, body); L.pic.fillStyle = g; L.pic.fill();
  spcFillAll(L, body, { h: 0.58, thick: 0.62, gloss: 0.2 });
  L.pic.save(); spcPath(L.pic, body); L.pic.clip();

  L.pic.strokeStyle = flCss(c.P, 0.78, 0.35); L.pic.lineWidth = (len*0.015);
  for(const w of [-0.12, 0.05, 0.2]){ L.pic.beginPath(); L.pic.moveTo(...P(0.05, w*0.6)); L.pic.lineTo(...P(0.95, w*1.25)); L.pic.stroke(); }
  const [mx, my] = P(fox ? 0.97 : 0.95, fox ? -0.02*sd : 0); L.pic.fillStyle = flCss(flMix(c.P, c.C, 0.5), 0.45, 0.9); L.pic.beginPath(); L.pic.ellipse(mx, my, len*0.07, len*(fox ? 0.3 : 0.2), a, 0, SPC_TAU); L.pic.fill();
  if(fox){ for(let k = 0; k < 9; k++){ const [sx, sy] = P(0.62 + R()*0.42, (-0.12 - R()*0.28)*sd); L.pic.fillStyle = flCss(flMix(c.T, [255, 255, 255], 0.6), 1, 0.7); L.pic.beginPath(); L.pic.arc(sx, sy, len*0.034, 0, SPC_TAU); L.pic.fill(); L.pic.fillStyle = flCss(c.C, 0.9); L.pic.beginPath(); L.pic.arc(sx, sy, len*0.02, 0, SPC_TAU); L.pic.fill(); } }
  if(!fox){ L.pic.fillStyle = flCss(c.C, 1.1); for(let k = 0; k < 3; k++){ const [ax, ay] = P(0.88, (k - 1)*0.08); L.pic.beginPath(); L.pic.arc(ax, ay, len*0.028, 0, SPC_TAU); L.pic.fill(); } }
  L.pic.restore();

  for(const s2 of fox ? [-1, -0.3, 0.4, 1] : [-1, 1]) spcBlade(L, R, x - d[0]*len*0.02, y - d[1]*len*0.02, a + s2*0.5, len*(fox ? 0.22 : 0.16), { shape: 'lanceolate', w: 0.22, vein: 'none' }, { col: c.F, h: 0.56, bend: s2*0.2, age: 0 });
}
 
function spcWhorl(L, R, x, y, a, r, c){
  const n = 7 + Math.floor(R()*4), calyx = flMix(c.P, c.C, 0.45);
  for(let k = 0; k < n; k++){ const u = (k/(n - 1) - 0.5)*2, ang = a + u*0.95 + (R() - 0.5)*0.2, l = r*(0.85 + R()*0.3), front = Math.abs(u) < 0.4;
    const px = x + Math.cos(a + Math.PI/2)*u*r*0.12, py = y + Math.sin(a + Math.PI/2)*u*r*0.12;
    spcBlade(L, R, px, py, ang, l, { shape: 'oblong', w: 0.34, vein: 'parallel' }, { col: flMix(calyx, [140, 140, 150], 0.15), h: front ? 0.62 : 0.52, bend: 0, age: 0 });
    if(R() < 0.45){ const tx = px + Math.cos(ang)*l, ty = py + Math.sin(ang)*l; spcBlade(L, R, tx, ty, ang + (R() - 0.5)*0.6, l*0.5, { shape: 'obovate', w: 0.6, vein: 'none' }, { col: c.P, h: 0.64, bend: 0, age: 0 }); } }
}
 
function spcCapsule(L, R, x, y, a, r, c){
  const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], sp = spcSpline([[0, 0.25], [0.3, 0.8], [0.65, 0.95], [0.92, 0.7], [1, 0.62]], 6), pts = [];
  for(const sd of [1, -1]) for(const [t, w] of sd > 0 ? sp : [...sp].reverse()) pts.push([x + d[0]*t*r*1.5 + n[0]*w*r*sd*0.8, y + d[1]*t*r*1.5 + n[1]*w*r*sd*0.8]);
  const col = flMix(c.F, [200, 190, 140], 0.25); spcPath(L.pic, pts); L.pic.fillStyle = flCss(col, 0.95); L.pic.fill(); spcFillAll(L, pts, { h: 0.66, thick: 1, gloss: 0.45 });
  const lx = x + d[0]*r*1.55, ly = y + d[1]*r*1.55; L.pic.fillStyle = flCss(flMix(col, c.C, 0.4), 0.8); L.pic.beginPath(); L.pic.ellipse(lx, ly, r*0.2, r*0.62, a, 0, SPC_TAU); L.pic.fill();
  L.pic.strokeStyle = flCss(col, 1.15); L.pic.lineWidth = (r*0.05); for(let k = -3; k <= 3; k++){ L.pic.beginPath(); L.pic.moveTo(lx, ly); L.pic.lineTo(lx + n[0]*k*r*0.17 + d[0]*r*0.12, ly + n[1]*k*r*0.17 + d[1]*r*0.12); L.pic.stroke(); }
}


function spcUmbelSide(L, R, x, y, a, r, c, nest){
  const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], rays = 18 + Math.floor(R()*10), stalk = flMix(c.F, [200, 200, 170], 0.15);

  for(let k = 0; k < 7; k++){ const u = (k/6 - 0.5)*2, ang = a + Math.PI + u*1.2*(nest ? 0.6 : 1) + Math.PI*0.75*Math.sign(u || 1)*(nest ? 0.3 : 0.9);
    spcLeaf(L, R, x, y, a + u*1.25 + (nest ? 0 : Math.sign(u || 1)*0.35), r*0.55, { kind: 'dissect', order: 1, seg: 'thread', pairs: 2 }, { col: c.F, h: 0.5, droop: nest ? 0 : 0.3 }); void ang; }
  const ends = [];
  for(let k = 0; k < rays; k++){ const u = (k + R()*0.5)/rays*2 - 1, top = nest ? 0.55 : 0.85 + (1 - u*u)*0.05, sx = u*(nest ? 0.42*(1 - Math.abs(u)*0.3) : 1)*r;
    const ex = x + d[0]*top*r + n[0]*sx, ey = y + d[1]*top*r + n[1]*sx, mx = x + d[0]*top*r*0.45 + n[0]*sx*(nest ? 1.3 : 0.35), my = y + d[1]*top*r*0.45 + n[1]*sx*(nest ? 1.3 : 0.35);
    for(const [cx, st] of [[L.pic, flCss(stalk, 0.9)], [L.mask, '#fff'], [L.height, spcGrey(0.45)]]){ cx.strokeStyle = st; cx.lineWidth = (r*0.012); cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(mx, my, ex, ey); cx.stroke(); }
    ends.push([ex, ey]); }

  const fl = nest ? flMix(c.F, [150, 120, 80], 0.6) : c.P;
  ends.forEach(([ex, ey], i) => { const m = nest ? 6 : 12, rr = r*(nest ? 0.07 : 0.1);
    for(let k = 0; k < m; k++){ const b = k*2.39996, q = Math.sqrt((k + 0.5)/m)*rr, fx = ex + Math.cos(b)*q, fy = ey + Math.sin(b)*q*0.6 + d[1]*q*0.2, fr = Math.max(0.5, r*0.024);
      L.pic.fillStyle = flCss(fl, 0.9 + R()*0.15); L.pic.beginPath(); L.pic.arc(fx, fy, fr, 0, SPC_TAU); L.pic.fill();
      for(const [cx, st] of [[L.mask, '#fff'], [L.height, spcGrey(0.6)], [L.thick, spcGrey(0.3)], [L.face, spcGrey(0.8)]]){ cx.fillStyle = st; cx.beginPath(); cx.arc(fx, fy, fr, 0, SPC_TAU); cx.fill(); } }
    if(!nest && i === (ends.length >> 1)){ L.pic.fillStyle = flCss(c.C, 1); L.pic.beginPath(); L.pic.arc(ex, ey, Math.max(0.6, r*0.03), 0, SPC_TAU); L.pic.fill(); } });
}
 
function spcRoots(L, R, x, y, a, U, kind, c){
  const col = flMix(c.F, [196, 176, 138], 0.78), down = a + Math.PI;
  const strand = (sx, sy, sa, l, w, depth) => { const pts = []; let X = sx, Y = sy, A = sa;
    for(let i = 0; i <= 10; i++){ pts.push({ x: X, y: Y, a: A, w: w*(1 - i/11) }); A += (R() - 0.5)*0.5 + spcAngTo(A, Math.PI/2)*0.08; X += Math.cos(A)*l/10; Y += Math.sin(A)*l/10; }
    spcBand(L, pts, col, { h: 0.34, thick: 0.75, gloss: 0.1 });
    if(depth > 0) for(let k = 0; k < 3; k++){ const p = pts[2 + Math.floor(R()*7)]; strand(p.x, p.y, p.a + (R() < 0.5 ? -1 : 1)*(0.5 + R()*0.6), l*0.4, w*0.5, depth - 1); } };
  if(kind === 'cut' || kind === 'woodcut'){ const w = c.w0 || U*0.01, d = [Math.cos(down), Math.sin(down)];
    const pts = [[x - d[1]*w/2, y + d[0]*w/2], [x + d[1]*w/2 + d[0]*w*0.7, y - d[0]*w/2 + d[1]*w*0.7], [x + d[0]*w*0.25, y + d[1]*w*0.25]];
    spcPath(L.pic, pts); L.pic.fillStyle = flCss(kind === 'woodcut' ? flMix(col, [220, 200, 160], 0.5) : flMix(c.F, [230, 235, 200], 0.4), 1); L.pic.fill(); spcFillAll(L, pts, { h: 0.42, thick: 0.9 }); return; }
  if(kind === 'bulb' || kind === 'tuber'){ const r = U*(kind === 'bulb' ? 0.045 : 0.035), cx = x, cy = y + r*0.9;
    for(let k = 0; k < 9; k++) strand(cx + (k/8 - 0.5)*r*1.2, cy + r*0.75, Math.PI/2 + (k/8 - 0.5)*1.4, U*(0.06 + R()*0.05), Math.max(0.5, U*0.0025), 0);
    const pts = []; for(let i = 0; i <= 24; i++){ const t = i/24*SPC_TAU, rr = r*(1 + 0.05*Math.sin(t*5)); pts.push([cx + Math.cos(t)*rr*(kind === 'bulb' ? 0.9 : 1.1)*(1 - 0.35*Math.max(0, -Math.sin(t))), cy + Math.sin(t)*rr*(kind === 'bulb' ? 1 : 0.7) - (kind === 'bulb' && Math.sin(t) < -0.6 ? (-Math.sin(t) - 0.6)*r*1.4 : 0)]); }
    const bc = kind === 'bulb' ? flMix(col, [230, 215, 190], 0.4) : flMix(col, [60, 45, 40], 0.65);
    spcPath(L.pic, pts); L.pic.fillStyle = flCss(bc, 0.95); L.pic.fill(); spcFillAll(L, pts, { h: 0.6, thick: 1, gloss: 0.3 });
    if(kind === 'bulb'){ L.pic.strokeStyle = flCss(bc, 0.75, 0.6); L.pic.lineWidth = (r*0.04); for(const u of [-0.5, 0, 0.5]){ L.pic.beginPath(); L.pic.moveTo(cx + u*r*0.2, cy - r*1.2); L.pic.quadraticCurveTo(cx + u*r*1.2, cy, cx + u*r*0.6, cy + r*0.9); L.pic.stroke(); } }
    return; }
  if(kind === 'rhizome'){ const pts = []; for(let i = 0; i <= 12; i++){ const t = i/12; pts.push({ x: x - U*0.08 + t*U*0.16, y: y + U*0.012 + Math.sin(t*5)*U*0.004, a: 0, w: U*0.03*(0.8 + 0.3*Math.sin(t*9)) }); }
    spcBand(L, pts, flMix(col, [150, 120, 90], 0.4), { h: 0.55, thick: 1 }); for(let k = 0; k < 6; k++) strand(x - U*0.07 + k*U*0.028, y + U*0.025, Math.PI/2 + (R() - 0.5)*0.8, U*0.05, Math.max(0.5, U*0.002), 0); return; }
  if(kind === 'tap'){ strand(x, y, Math.PI/2 + (R() - 0.5)*0.3, U*0.18, U*0.016, 1); return; }
  for(let k = 0; k < 11; k++) strand(x + (R() - 0.5)*U*0.01, y, Math.PI/2 + (k/10 - 0.5)*1.6, U*(0.05 + R()*0.07), Math.max(0.5, U*0.003), 1);
}






function spcPlan(key, R, U, c, o){
  const items = [], ext = [], S = FLORA[key] || FLORA.daisy, j = o.jitter;
  const put = (z, draw) => items.push({ z: z + R()*0.01, draw });
  const reach = (x, y, r = 0) => ext.push([x, y, r]);
  const rnd = (a, b) => a + R()*(b - a);
  const stemCol = flMix(c.F, [150, 170, 90], 0.12), wood = flMix(c.F, [96, 70, 54], 0.78);
  const st = o.stage;
   
  const grow = (x, y, a, len, w0, w1, g = {}) => {
    const N = 36, pts = []; let X = x, Y = y, A = a; const ph = R()*6.28, ph2 = R()*6.28, f1 = 0.6 + R()*0.9, wob = (g.wob ?? 0.35)*(0.6 + j*0.8), side = g.side || (R() < 0.5 ? -1 : 1);
    for(let i = 0; i <= N; i++){ const t = i/N; pts.push({ x: X, y: Y, a: A, w: w0 + (w1 - w0)*Math.pow(t, 0.7) });
      let dA = wob*(Math.sin(t*f1*6.28 + ph)*0.7 + Math.sin(t*2.7*6.28 + ph2)*0.3)/N*3 + spcAngTo(A, SPC_UP)*(g.up ?? 0.5)*3/N;
      if(g.nod && t > (g.nodAt ?? 0.8)) dA += side*g.nod*Math.PI/((1 - (g.nodAt ?? 0.8))*N);
      if(g.zig && i % Math.max(2, Math.round(N/g.zig)) === 0) dA += (i/Math.max(2, Math.round(N/g.zig)) % 2 ? 1 : -1)*0.14;
      A += dA; X += Math.cos(A)*len/N; Y += Math.sin(A)*len/N; reach(X, Y, w0); }
    return pts; };
  const at = (pts, t) => { const f = Math.min(pts.length - 1 - 1e-6, Math.max(0, t)*(pts.length - 1)), i = Math.floor(f), u = f - i, p = pts[i], q = pts[i + 1];
    return { x: p.x + (q.x - p.x)*u, y: p.y + (q.y - p.y)*u, a: p.a + (q.a - p.a)*u, w: p.w + (q.w - p.w)*u }; };
  const stem = (pts, z = 2, m = {}) => put(z, L => { spcBand(L, pts, m.wood ? wood : stemCol, { h: m.h ?? 0.42, wood: m.wood, thick: m.wood ? 1 : 0.8, gloss: m.wood ? 0.12 : 0.22 });
    if(m.hairs) spcHairs(L, R, pts, stemCol, U*m.hairs, 1); if(m.prickles) spcPrickles(L, R, pts, wood, U*m.prickles);
    if(m.lenticels){ L.pic.strokeStyle = flCss(wood, 1.35, 0.6); for(let i = 2; i < pts.length - 2; i += 2){ if(R() < 0.4) continue; const p = pts[i], w = p.w*0.35, nx = -Math.sin(p.a), ny = Math.cos(p.a), off = (R() - 0.5)*p.w*0.5;
      L.pic.lineWidth = (p.w*0.1); L.pic.beginPath(); L.pic.moveTo(p.x + nx*(off - w), p.y + ny*(off - w)); L.pic.lineTo(p.x + nx*(off + w), p.y + ny*(off + w)); L.pic.stroke(); } } });

  let turned = 0;
  const leaf = (x, y, a, len, spec, z = 2.5, m = {}) => { const under = m.under ?? (turned < 1 && R() < 0.3) ? (turned++, true) : false;
    const roll = m.roll ?? (o.flat ? (R() < 0.2 ? 0.25 : 1) : 0.55 + R()*0.45);
    reach(x + Math.cos(a)*len, y + Math.sin(a)*len, len*0.35);
    put(z, L => spcLeaf(L, R, x, y, a, len, spec, { col: m.col || c.F, stalk: stemCol, h: 0.44 + (z - 2)*0.04, roll, under, droop: m.droop ?? 0.15, bend: m.bend, age: m.age ?? 0 })); };
   
  const head = (x, y, a, rad, m = {}) => { const view = m.view ?? o.view, sp = m.sp || S;
    reach(x, y, rad*1.1);
    put(m.z ?? 4, L => { if(m.cup && view > 0.35) spcCup(L, R, x, y, a, rad*0.8, c.F, m.cup);
      flDrawBloom(L, R, x, y, rad, { sp, view, stage: m.stage ?? st, spin: R()*SPC_TAU, turn: a + Math.PI/2, jitter: j, flat: false, light: o.light, albedo: o.albedo, cols: [m.P || c.P, c.T, c.C, c.F], stem: false }); }); };
  const bud = (x, y, a, r, kind, m = {}) => { reach(x + Math.cos(a)*r*2.5, y + Math.sin(a)*r*2.5, r); put(m.z ?? 3.6, L => spcBud(L, R, x, y, a, r, kind, { ...c, hairy: m.hairy, sepals: m.sepals }, m.open ?? 0.25)); };
  const roots = (kind, w0) => put(1, L => spcRoots(L, R, 0, 0, SPC_UP, U, kind, { ...c, w0 }));
   
  const cauline = (pts, spec, n, from, to, len0, len1, arr = 'alt', ang = [0.5, 0.9], m = {}) => {
    let side = R() < 0.5 ? -1 : 1;
    for(let k = 0; k < n; k++){ const t = from + (to - from)*(n === 1 ? 0.5 : k/(n - 1)), p = at(pts, t), l = (len0 + (len1 - len0)*(n === 1 ? 0 : k/(n - 1)))*U*rnd(0.85, 1.15);
      const sides = arr === 'opp' ? [-1, 1] : arr === 'whorl' ? [-1, -0.3, 0.3, 1] : [side];
      for(const sd of sides){ const fore = arr === 'whorl' && Math.abs(sd) < 0.5;
        leaf(p.x, p.y, p.a + sd*rnd(ang[0], ang[1])*(fore ? 0.4 : 1), l*(fore ? 0.6 : 1), spec, R() < 0.5 ? 1.6 : 2.6, { ...m, age: m.age ?? (t < 0.15 ? 0.5*R() : 0), roll: fore ? 0.35 : undefined }); }
      if(arr === 'opp') side = -side; else side = -side*(R() < 0.85 ? 1 : -1); } };
  const rosette = (n, spec, l0, l1, spread = 1.2, m = {}) => { for(let k = 0; k < n; k++){ const u = n === 1 ? 0 : k/(n - 1) - 0.5, a = SPC_UP + u*2*spread + rnd(-0.15, 0.15);
    leaf(rnd(-0.01, 0.01)*U, 0, a, rnd(l0, l1)*U*(1 - Math.abs(u)*0.3), spec, 1.2 + R()*0.3, { ...m, droop: m.droop ?? 0.35, age: m.age ?? (Math.abs(u) > 0.35 ? 0.4*R() : 0) }); } };

  const stageOf = k => flClamp(st + (R() - 0.5)*0.25 - k*0.08, 0.05, 0.98);
  const lean = rnd(-0.18, 0.18);

  switch(key){
    case 'daisy': {
      if(R() < 0.3){
        roots('fibrous'); rosette(7 + Math.floor(R()*4), SPC_LEAVES.bellis, 0.22, 0.34, 1.4, { droop: 0.5 });
        for(let k = 0, n = 2 + Math.floor(R()*3); k < n; k++){ const p = grow(rnd(-0.02, 0.02)*U, 0, SPC_UP + (k/(n - 1 || 1) - 0.5)*0.9, U*rnd(0.55, 0.95), U*0.012, U*0.009, { up: 0.6 });
          stem(p, 2, { hairs: 0.006 }); const e = p[p.length - 1]; if(k === n - 1 && st < 0.7) bud(e.x, e.y, e.a, U*0.025, 'button', { open: 0.6 }); else head(e.x, e.y, e.a, U*0.09, { cup: 'cup', stage: stageOf(k) }); } break; }
      roots('fibrous'); rosette(4 + Math.floor(R()*3), SPC_LEAVES.oxeyeBasal, 0.2, 0.28, 1.1);
      for(let k = 0, n = 1 + Math.floor(R()*2.5); k < n; k++){ const p = grow(0, 0, SPC_UP + lean + (k - (n - 1)/2)*0.25, U*rnd(0.75, 1), U*0.014, U*0.008, { up: 0.55 });
        stem(p, 2); cauline(p, SPC_LEAVES.oxeyeStem, 4 + Math.floor(R()*3), 0.1, 0.62, 0.2, 0.07, 'alt', [0.35, 0.7]);
        const e = p[p.length - 1]; if(k > 0 && st < 0.5) bud(e.x, e.y, e.a, U*0.03, 'button'); else head(e.x, e.y, e.a, U*0.105, { cup: 'cup', stage: stageOf(k), view: k ? rnd(0.5, 0.9) : o.view }); }
      break; }
    case 'chamomile': {
      roots('tap');
      const p = grow(0, 0, SPC_UP + lean, U*0.95, U*0.012, U*0.005, { up: 0.5 }); stem(p);
      cauline(p, SPC_LEAVES.thread, 5, 0.08, 0.55, 0.26, 0.12, 'alt', [0.5, 0.9]);
      for(let k = 0, n = 5 + Math.floor(R()*4); k < n; k++){ const t = 0.38 + k/n*0.55, b = at(p, t), sd = k % 2 ? -1 : 1;
        const q = grow(b.x, b.y, b.a + sd*rnd(0.45, 0.8), U*(0.95 - t)*rnd(0.55, 0.9), b.w*0.7, U*0.003, { up: 0.6 }); stem(q, 2.2);
        if(R() < 0.6) cauline(q, SPC_LEAVES.thread, 1, 0.3, 0.3, 0.1, 0.1);
        const e = q[q.length - 1]; if(R() < 0.18 && st < 0.7) bud(e.x, e.y, e.a, U*0.014, 'button'); else head(e.x, e.y, e.a, U*0.045, { stage: stageOf(0), view: rnd(0.55, 0.95) }); }
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.05, { view: rnd(0.6, 0.95) }); break; }
    case 'cosmos': {
      roots('fibrous');
      const p = grow(0, 0, SPC_UP + lean, U*0.7, U*0.014, U*0.008, { up: 0.5 }); stem(p);
      cauline(p, SPC_LEAVES.cosmos, 3, 0.1, 0.8, 0.28, 0.16, 'opp', [0.5, 0.8]);
      const tips = [p[p.length - 1]];
      for(const t of [0.55, 0.85]){ const b = at(p, t), sd = R() < 0.5 ? -1 : 1, q = grow(b.x, b.y, b.a + sd*rnd(0.4, 0.7), U*rnd(0.3, 0.45), b.w*0.75, U*0.005, { up: 0.55 }); stem(q, 2.1);
        cauline(q, SPC_LEAVES.cosmos, 1, 0.15, 0.15, 0.15, 0.15, 'opp'); tips.push(q[q.length - 1]); }
      tips.forEach((e, k) => { const r = U*0.11; if(k === 2 && st < 0.6) bud(e.x, e.y, e.a, r*0.25, 'ball'); else head(e.x, e.y, e.a, r, { cup: 'cup', stage: stageOf(k), view: k === 1 ? rnd(0.5, 0.85) : o.view }); });
      break; }
    case 'sunflower': {
      roots('cut', U*0.04);
      const p = grow(0, 0, SPC_UP + lean, U*0.72, U*0.04, U*0.026, { up: 0.6, nod: 0.18, nodAt: 0.8 }); stem(p, 2, { hairs: 0.006 });
      cauline(p, SPC_LEAVES.sunflower, 4, 0.08, 0.7, 0.42, 0.26, 'alt', [0.75, 1.05], { droop: 0.4 });
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.2, { cup: 'cup', view: rnd(0.35, 0.7) }); break; }
    case 'zinnia': {
      roots('fibrous');
      const p = grow(0, 0, SPC_UP + lean, U*0.82, U*0.02, U*0.012, { up: 0.6 }); stem(p, 2, { hairs: 0.004 });
      cauline(p, SPC_LEAVES.zinnia, 3, 0.1, 0.62, 0.15, 0.1, 'opp', [0.55, 0.85]);
      const b = at(p, 0.55), q = grow(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*0.55, U*0.32, b.w*0.8, U*0.009, { up: 0.6 }); stem(q, 2.1);
      cauline(q, SPC_LEAVES.zinnia, 1, 0.25, 0.25, 0.1, 0.1, 'opp');
      const e = p[p.length - 1], e2 = q[q.length - 1];
      head(e.x, e.y, e.a, U*0.12, { cup: 'cup', view: rnd(0.45, 0.8) });
      if(st < 0.55) bud(e2.x, e2.y, e2.a, U*0.03, 'button'); else head(e2.x, e2.y, e2.a, U*0.09, { cup: 'cup', stage: stageOf(1) });
      break; }
    case 'cornflower': {
      roots('tap');
      const p = grow(0, 0, SPC_UP + lean, U*0.9, U*0.01, U*0.005, { up: 0.5, zig: 4 }); stem(p, 2, { hairs: 0.003 });
      cauline(p, SPC_LEAVES.cornLower, 2, 0.04, 0.12, 0.2, 0.18, 'alt', [0.5, 0.8], { col: flMix(c.F, [170, 180, 170], 0.25) });
      cauline(p, SPC_LEAVES.cornStem, 5, 0.2, 0.7, 0.2, 0.1, 'alt', [0.35, 0.6], { col: flMix(c.F, [170, 180, 170], 0.25) });
      const tips = [p[p.length - 1]];
      for(let k = 0, n = 2 + Math.floor(R()*3); k < n; k++){ const t = 0.45 + k/n*0.4, b = at(p, t), q = grow(b.x, b.y, b.a + (k % 2 ? -1 : 1)*rnd(0.4, 0.7), U*(1 - t)*rnd(0.6, 0.85), b.w*0.8, U*0.004, { up: 0.6 }); stem(q, 2.1); tips.push(q[q.length - 1]); }
      tips.forEach((e, k) => { if(k && R() < 0.35) bud(e.x, e.y, e.a, U*0.018, 'egg'); else head(e.x, e.y, e.a, U*0.05, { cup: 'urn', view: k ? rnd(0.65, 0.95) : rnd(0.55, 0.9), stage: stageOf(k) }); });
      break; }
    case 'poppy': {
      roots('tap');
      rosette(3, SPC_LEAVES.poppy, 0.24, 0.32, 0.9);
      const n = 2 + Math.floor(R()*2);
      for(let k = 0; k < n; k++){ const role = k === 0 ? 'flower' : k === 1 ? 'bud' : (st > 0.6 ? 'capsule' : 'bud');
        const p = grow(rnd(-0.01, 0.01)*U, 0, SPC_UP + lean + (k - (n - 1)/2)*0.32, U*rnd(0.7, 0.98), U*0.011, U*0.006, { up: 0.5, nod: role === 'bud' ? 0.95 : 0, nodAt: 0.86 });
        stem(p, 2, { hairs: 0.009 }); if(k === 0) cauline(p, SPC_LEAVES.poppy, 2, 0.12, 0.35, 0.22, 0.18, 'alt', [0.5, 0.8]);
        const e = p[p.length - 1];
        if(role === 'flower') head(e.x, e.y, e.a, U*0.15, { view: rnd(0.3, 0.6), stage: flClamp(st, 0.3, 0.9) });
        else if(role === 'bud') bud(e.x, e.y, e.a, U*0.03, 'egg', { hairy: true, open: 0.15 });
        else put(3.8, L => spcCapsule(L, R, e.x, e.y, e.a, U*0.035, c)); }
      break; }
    case 'anemone': {
      roots('tuber');
      rosette(3 + Math.floor(R()*2), SPC_LEAVES.anemone, 0.26, 0.36, 1.0);
      const p = grow(0, 0, SPC_UP + lean, U*0.88, U*0.012, U*0.009, { up: 0.6 }); stem(p, 2, { hairs: 0.003 });
      { const b = at(p, 0.68); for(const sd of [-1, 0, 1]) leaf(b.x, b.y, b.a + sd*0.95 + rnd(-0.1, 0.1), U*0.15, SPC_LEAVES.ruff, 2.8, { droop: 0.05, roll: sd ? 0.9 : 0.4 }); }
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.14, { view: rnd(0.2, 0.6) }); break; }
    case 'buttercup': {
      roots('fibrous');
      rosette(3 + Math.floor(R()*2), SPC_LEAVES.buttercup, 0.22, 0.3, 1.0);
      const p = grow(0, 0, SPC_UP + lean, U*0.95, U*0.011, U*0.005, { up: 0.5 }); stem(p, 2, { hairs: 0.002 });
      cauline(p, SPC_LEAVES.buttercupUp, 3, 0.35, 0.75, 0.12, 0.06, 'alt', [0.4, 0.7]);
      const tips = [p[p.length - 1]];
      for(let k = 0, n = 3 + Math.floor(R()*3); k < n; k++){ const t = 0.5 + k/n*0.42, b = at(p, t), q = grow(b.x, b.y, b.a + (k % 2 ? -1 : 1)*rnd(0.35, 0.7), U*(1 - t)*rnd(0.6, 1.1), b.w*0.7, U*0.003, { up: 0.6 }); stem(q, 2.1); tips.push(q[q.length - 1]); }
      tips.forEach((e, k) => { if(k > 2 && R() < 0.5) bud(e.x, e.y, e.a, U*0.014, 'ball', { open: 0.1 }); else head(e.x, e.y, e.a, U*0.045, { view: rnd(0.15, 0.85), stage: stageOf(k) }); });
      break; }
    case 'rose': {
      roots('woodcut', U*0.024);
      const p = grow(0, 0, SPC_UP + lean, U*0.82, U*0.024, U*0.013, { up: 0.45, zig: 5 }); stem(p, 2, { wood: true, prickles: 0.018 });
      cauline(p, SPC_LEAVES.rose, 4, 0.12, 0.72, 0.26, 0.2, 'alt', [0.65, 1.0]);
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.13, { view: rnd(0.3, 0.7) });
      const b = at(p, 0.78), q = grow(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*0.6, U*0.14, b.w*0.6, U*0.005, { up: 0.5 }); stem(q, 2.2, { wood: true });
      const e2 = q[q.length - 1]; bud(e2.x, e2.y, e2.a, U*0.022, 'point', { sepals: true, open: 0.55 });
      break; }
    case 'peony': {
      roots('cut', U*0.03);
      const p = grow(0, 0, SPC_UP + lean, U*0.76, U*0.03, U*0.02, { up: 0.6 }); stem(p, 2, { h: 0.45 });
      cauline(p, SPC_LEAVES.peony, 3, 0.12, 0.62, 0.42, 0.3, 'alt', [0.7, 1.0], { droop: 0.25 });
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.19, { view: rnd(0.25, 0.6) });
      const b = at(p, 0.7), q = grow(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*0.55, U*0.2, b.w*0.6, U*0.01, { up: 0.6 }); stem(q, 2.1);
      const e2 = q[q.length - 1]; bud(e2.x, e2.y, e2.a, U*0.035, 'ball', { open: 0.35 });
      break; }
    case 'tulip': {
      roots('bulb');
      for(let k = 0, n = 2 + Math.floor(R()*2); k < n; k++){ const sd = k % 2 ? -1 : 1;
        leaf(0, -U*0.02*k, SPC_UP + sd*rnd(0.2, 0.5), U*rnd(0.42, 0.58)*(1 - k*0.18), SPC_LEAVES.tulip, k ? 2.6 : 1.4, { droop: 0.35, bend: sd*0.35, col: flMix(c.F, [150, 170, 175], 0.25), roll: rnd(0.55, 1) }); }
      const p = grow(0, 0, SPC_UP + lean, U*0.85, U*0.022, U*0.018, { up: 0.55 }); stem(p, 2, { h: 0.45 });
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.12, { view: rnd(0.7, 0.95) }); break; }
    case 'lily': {
      roots('bulb');
      const p = grow(0, 0, SPC_UP + lean, U*0.78, U*0.02, U*0.012, { up: 0.6 }); stem(p);
      const whorled = R() < 0.4;
      if(whorled) for(const t of [0.18, 0.4, 0.62]) cauline(p, SPC_LEAVES.lily, 1, t, t, 0.2, 0.2, 'whorl', [0.7, 1.1]);
      else cauline(p, SPC_LEAVES.lily, 12, 0.08, 0.76, 0.2, 0.1, 'alt', [0.3, 0.6]);
      const n = 2 + Math.floor(R()*3);
      for(let k = 0; k < n; k++){ const b = at(p, 1), sd = k % 2 ? -1 : 1, q = grow(b.x, b.y, b.a + sd*rnd(0.35, 0.9), U*rnd(0.1, 0.18), U*0.006, U*0.005, { up: 0.1, nod: 0.45, nodAt: 0.4, side: sd }); stem(q, 2.2);
        const e = q[q.length - 1]; if(k >= 2 && st < 0.7) bud(e.x, e.y, e.a, U*0.022, 'long', { open: 0.5 }); else head(e.x, e.y, e.a, U*0.11, { view: rnd(0.6, 0.95), stage: stageOf(k) }); }
      break; }
    case 'iris': {
      roots('rhizome');
      for(let k = 0, n = 5 + Math.floor(R()*3); k < n; k++){ const u = k/(n - 1) - 0.5; leaf(u*U*0.05, U*0.01, SPC_UP + u*0.7 + rnd(-0.06, 0.06), U*rnd(0.48, 0.7)*(1 - Math.abs(u)*0.6), SPC_LEAVES.iris, 1.5 + (Math.abs(u) < 0.2 ? 1.2 : 0), { droop: 0.08, bend: u*0.5, col: flMix(c.F, [150, 170, 175], 0.28), roll: 1, age: Math.abs(u) > 0.4 ? 0.5 : 0, under: false }); }
      const p = grow(0, 0, SPC_UP + lean*0.5, U*0.95, U*0.02, U*0.014, { up: 0.7 }); stem(p, 2.3, { h: 0.45 });
      const spathe = (b, l) => leaf(b.x, b.y, b.a + rnd(-0.25, 0.25), l, { kind: 'simple', shape: 'lanceolate', w: 0.22, vein: 'parallel' }, 3, { col: flMix(c.F, [190, 170, 120], 0.35), droop: 0, roll: 1, under: false });
      const e = p[p.length - 1]; spathe(at(p, 0.93), U*0.08); head(e.x, e.y, e.a, U*0.14, { view: rnd(0.55, 0.85) });
      const b = at(p, 0.62), q = grow(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*0.4, U*0.16, b.w*0.7, U*0.009, { up: 0.6 }); stem(q, 2.2); spathe(at(q, 0.6), U*0.06);
      const e2 = q[q.length - 1]; bud(e2.x, e2.y, e2.a, U*0.02, 'long', { open: 0.6 });
      break; }
    case 'cherry': {

      roots('woodcut', U*0.02);
      const p = grow(0, 0, SPC_UP + lean*1.5 + rnd(-0.3, 0.3), U*0.95, U*0.02, U*0.006, { up: 0.25, zig: 7, wob: 0.5 }); stem(p, 2, { wood: true, lenticels: true });
      const side = grow(at(p, 0.4).x, at(p, 0.4).y, at(p, 0.4).a + (R() < 0.5 ? -1 : 1)*0.6, U*0.35, U*0.01, U*0.004, { up: 0.2, zig: 4 }); stem(side, 1.9, { wood: true, lenticels: true });
      const cluster = (b, n) => { const base = [b.x, b.y];
        put(3.2, L => { for(let k = 0; k < 4; k++) spcBlade(L, R, base[0], base[1], b.a + (k - 1.5)*0.5, U*0.012, { shape: 'scale', w: 0.6, vein: 'none' }, { col: flMix(wood, [180, 120, 90], 0.3), h: 0.5, bend: 0, age: 0 }); });
        for(let k = 0; k < n; k++){ const ang = b.a + (k/(n - 1 || 1) - 0.5)*2.2 + rnd(-0.2, 0.2), q = grow(base[0], base[1], ang, U*rnd(0.06, 0.1), U*0.0035, U*0.0025, { up: -0.3, wob: 0.6 });
          stem(q, 3.1); const e = q[q.length - 1]; if(R() < 0.3) bud(e.x, e.y, e.a, U*0.013, 'ball', { open: 0.75 }); else head(e.x, e.y, e.a, U*0.05, { view: rnd(0.1, 0.8), stage: stageOf(0) }); } };
      for(const t of [0.3, 0.55, 0.78, 0.98]) cluster(at(p, t), 2 + Math.floor(R()*3));
      cluster(at(side, 0.95), 2 + Math.floor(R()*2));
      for(const t of [0.65, 0.9]){ const b = at(p, t); leaf(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*0.7, U*0.09, SPC_LEAVES.cherry, 3.3, { col: flMix(c.F, [140, 90, 60], 0.25), roll: 0.45, droop: 0.05, under: false }); }
      break; }
    case 'forgetmenot': {
      roots('fibrous');
      const p = grow(0, 0, SPC_UP + lean, U*0.62, U*0.011, U*0.006, { up: 0.5 }); stem(p, 2, { hairs: 0.004 });
      rosette(3, { ...SPC_LEAVES.myosotis, shape: 'oblanceolate', pet: 0.25 }, 0.2, 0.26, 1.0);
      cauline(p, SPC_LEAVES.myosotis, 4, 0.12, 0.6, 0.14, 0.08, 'alt', [0.4, 0.7]);

      const spray = (b, a0, len) => { const sd = R() < 0.5 ? -1 : 1, q = grow(b.x, b.y, a0, len, U*0.005, U*0.003, { up: 0.3, nod: 1.6, nodAt: 0.75, side: sd }); stem(q, 2.2, { hairs: 0.003 });
        for(let k = 0; k < 11; k++){ const t = 0.3 + k/11*0.7, e = at(q, t), sd2 = k % 2 ? -1 : 1, off = U*(t < 0.75 ? 0.014 : 0.006), px = e.x - Math.sin(e.a)*sd2*off, py = e.y + Math.cos(e.a)*sd2*off;
          if(t < 0.75){ const pq = grow(e.x, e.y, e.a + sd2*1.1, off*1.2, U*0.002, U*0.0015, { up: 0, wob: 0 }); stem(pq, 2.3); head(px, py, e.a + sd2*0.9, U*0.02, { view: rnd(0, 0.35), stage: 0.45, z: 3.5 }); }
          else bud(px, py, e.a + sd2*0.6, U*0.0045*(1.3 - t*0.5), 'ball', { open: 0.8, z: 3.4 }); } };
      spray(p[p.length - 1], p[p.length - 1].a, U*0.36);
      for(const t of [0.55, 0.75]){ const b = at(p, t); spray(b, b.a + (R() < 0.5 ? -1 : 1)*0.6, U*0.24); }
      break; }
    case 'violet': {
      roots('fibrous');
      rosette(6 + Math.floor(R()*3), SPC_LEAVES.violet, 0.3, 0.45, 1.25, { droop: 0.25 });
      for(let k = 0, n = 2 + Math.floor(R()*2); k < n; k++){ const sd = k % 2 ? -1 : 1;
        const p = grow(rnd(-0.01, 0.01)*U, 0, SPC_UP + sd*rnd(0.1, 0.5), U*rnd(0.5, 0.75), U*0.006, U*0.004, { up: 0.5, nod: 0.5, nodAt: 0.88, side: sd }); stem(p, 2.4);
        const b = at(p, 0.55); for(const s2 of [-1, 1]) leaf(b.x, b.y, b.a + s2*0.5, U*0.02, { kind: 'simple', shape: 'linear', w: 0.15, vein: 'none' }, 2.5, { roll: 1 });
        const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.075, { view: rnd(0.25, 0.65), stage: stageOf(k) }); }

      { const q = grow(0, 0, (R() < 0.5 ? 0.15 : Math.PI - 0.15), U*0.35, U*0.005, U*0.004, { up: -0.2, wob: 0.4 }); stem(q, 1.1); const e = q[q.length - 1];
        rosette(0, SPC_LEAVES.violet, 0, 0); leaf(e.x, e.y, SPC_UP + 0.3, U*0.14, SPC_LEAVES.violet, 1.3, { droop: 0.2 }); put(1, L => spcRoots(L, R, e.x, e.y, SPC_UP, U*0.4, 'fibrous', c)); }
      break; }
    case 'bluebell': {
      roots('bulb');
      for(let k = 0, n = 3 + Math.floor(R()*3); k < n; k++){ const u = k/(n - 1) - 0.5; leaf(0, 0, SPC_UP + u*1.1 + rnd(-0.1, 0.1), U*rnd(0.5, 0.75), SPC_LEAVES.bluebell, 1.4 + R(), { droop: 0.5, bend: u*0.8, roll: rnd(0.6, 1), under: false }); }
      const sd = R() < 0.5 ? -1 : 1, p = grow(0, 0, SPC_UP + sd*0.08, U*0.95, U*0.012, U*0.006, { up: 0.5, nod: 0.6, nodAt: 0.62, side: sd }); stem(p, 2.2);
      const n = 6 + Math.floor(R()*7);
      for(let k = 0; k < n; k++){ const t = 0.6 + k/(n - 1)*0.4, b = at(p, t), stg = k/(n - 1);
        const pa = b.a + sd*1.35, px = b.x + Math.cos(pa)*U*0.012, py = b.y + Math.sin(pa)*U*0.012, hang = Math.PI/2 + sd*0.25 + rnd(-0.2, 0.2);
        if(stg > 0.8 && st < 0.8) bud(px, py, b.a + sd*0.3, U*0.009, 'bell', { open: 0.6 });
        else { reach(px + Math.cos(hang)*U*0.07, py + Math.sin(hang)*U*0.07, U*0.03); put(3.5, L => spcBell(L, R, px, py, hang, U*0.09*(1 - stg*0.25), { ...c, side: sd }, 'bluebell')); } }
      break; }
    case 'foxglove': {
      roots('fibrous');
      rosette(5, SPC_LEAVES.foxglove, 0.3, 0.42, 1.25, { droop: 0.35 });
      const sd = R() < 0.5 ? -1 : 1, p = grow(0, 0, SPC_UP + lean*0.5, U*0.98, U*0.022, U*0.006, { up: 0.75, nod: 0.12, nodAt: 0.9, side: sd }); stem(p, 2, { hairs: 0.003 });
      cauline(p, SPC_LEAVES.foxglove, 4, 0.08, 0.4, 0.2, 0.08, 'alt', [0.45, 0.75]);
      const n = 12 + Math.floor(R()*8);
      for(let k = 0; k < n; k++){ const t = 0.45 + k/(n - 1)*0.55, b = at(p, t), stg = k/(n - 1), side = sd*(R() < 0.85 ? 1 : -1);
        const pa = b.a + side*1.3, px = b.x + Math.cos(pa)*U*0.01, py = b.y + Math.sin(pa)*U*0.01;
        if(stg > 0.72) bud(px, py, b.a + side*0.45, U*0.008*(1.4 - stg), 'bell', { open: 0.4 });
        else { const hang = Math.PI/2 - side*0.55 + rnd(-0.15, 0.15), len = U*0.1*(1 - stg*0.45); reach(px + Math.cos(hang)*len, py + Math.sin(hang)*len, len*0.5); put(3.5 - stg*0.2, L => spcBell(L, R, px, py, hang, len, { ...c, side: -side }, 'foxglove')); } }
      break; }
    case 'lavender': {
      roots('woodcut', U*0.018);
      const base = grow(0, 0, SPC_UP + lean, U*0.12, U*0.02, U*0.014, { up: 0.6 }); stem(base, 2, { wood: true });
      const b0 = base[base.length - 1];
      for(let k = 0; k < 6; k++){ const u = k/5 - 0.5; leaf(b0.x, b0.y, SPC_UP + u*2.2, U*rnd(0.07, 0.1), SPC_LEAVES.lavender, 1.5, { col: flMix(c.F, [190, 195, 185], 0.3), droop: 0.1, under: false }); }
      for(let s = 0, ns = 3 + Math.floor(R()*4); s < ns; s++){ const u = s/(ns - 1 || 1) - 0.5, p = grow(b0.x, b0.y, SPC_UP + u*0.55 + rnd(-0.06, 0.06), U*rnd(0.72, 0.88), U*0.006, U*0.004, { up: 0.6, wob: 0.15 }); stem(p, 2.1, { h: 0.4 });
        const b = at(p, 0.12); for(const s2 of [-1, 1]) leaf(b.x, b.y, b.a + s2*0.35, U*0.05, SPC_LEAVES.lavender, 2.2, { col: flMix(c.F, [190, 195, 185], 0.3), droop: 0, under: false });

        const nw = 6 + Math.floor(R()*4);
        for(let k = 0; k < nw; k++){ const t = k === 0 ? 0.7 : 0.8 + Math.pow((k - 1)/(nw - 2 || 1), 0.8)*0.2, e = at(p, t); reach(e.x, e.y, U*0.025); put(3.4 + k*0.01, L => spcWhorl(L, R, e.x, e.y, e.a, U*0.022*(1 - k/nw*0.3), c)); } }
      break; }
    case 'clover': {
      const white = R() < 0.35;
      if(white){
        const q = grow(-U*0.3, 0, rnd(-0.08, 0.08), U*0.65, U*0.008, U*0.006, { up: 0, wob: 0.3 }); stem(q, 1.5);
        for(let k = 0; k < 4; k++){ const b = at(q, 0.15 + k*0.25); put(1, L => spcRoots(L, R, b.x, b.y, SPC_UP, U*0.3, 'fibrous', c));
          leaf(b.x, b.y, SPC_UP + rnd(-0.6, 0.6), U*rnd(0.3, 0.42), SPC_LEAVES.cloverWhite, 2 + R(), { droop: 0.1 });
          if(k % 2 === 0){ const p = grow(b.x, b.y, SPC_UP + rnd(-0.3, 0.3), U*rnd(0.5, 0.75), U*0.005, U*0.004, { up: 0.6 }); stem(p, 2.2); const e = p[p.length - 1];
            head(e.x, e.y, e.a, U*0.07, { view: 0.85, P: k ? flMix(c.P, [150, 120, 90], 0.45) : flMix(c.P, [245, 240, 230], 0.75) }); } }
        break; }
      roots('tap');
      for(let k = 0, n = 2 + Math.floor(R()*2); k < n; k++){ const p = grow(0, 0, SPC_UP + lean + (k - (n - 1)/2)*0.45, U*rnd(0.7, 0.95), U*0.011, U*0.007, { up: 0.5, zig: 4 }); stem(p, 2, { hairs: 0.003 });
        cauline(p, SPC_LEAVES.clover, 3, 0.15, 0.65, 0.34, 0.24, 'alt', [0.6, 1.0]);
        const e = p[p.length - 1];

        for(const sd of [-1, 1]) leaf(e.x, e.y, e.a + sd*1.0, U*0.15, { ...SPC_LEAVES.clover, pet: 0.15 }, 3, { droop: 0.05 });
        if(k === n - 1 && st < 0.5) bud(e.x, e.y, e.a, U*0.022, 'ball', { open: 0.4 }); else head(e.x, e.y, e.a, U*0.06, { view: rnd(0.55, 0.9), stage: stageOf(k) }); }
      break; }
    case 'queenannes': {
      roots('tap');
      rosette(2, SPC_LEAVES.carrot, 0.3, 0.38, 0.8);
      const p = grow(0, 0, SPC_UP + lean, U*0.9, U*0.014, U*0.008, { up: 0.6 }); stem(p, 2, { hairs: 0.002 });
      cauline(p, SPC_LEAVES.carrot, 2, 0.2, 0.5, 0.26, 0.16, 'alt', [0.6, 0.9]);
      const tips = [[p[p.length - 1], 0.17]];
      for(const t of [0.55, 0.72]){ const b = at(p, t), q = grow(b.x, b.y, b.a + (R() < 0.5 ? -1 : 1)*rnd(0.45, 0.75), U*(1 - t)*rnd(0.7, 0.95), b.w*0.7, U*0.005, { up: 0.6 }); stem(q, 2.1); tips.push([q[q.length - 1], 0.12]); }
      tips.forEach(([e, r], k) => { const nest = k === 2 && st > 0.55, face = !nest && R() < 0.35;
        if(face) head(e.x, e.y, e.a, U*r, { view: rnd(0, 0.3) });
        else { reach(e.x + Math.cos(e.a)*U*r, e.y + Math.sin(e.a)*U*r, U*r); put(4, L => spcUmbelSide(L, R, e.x, e.y, e.a, U*r, c, nest)); } });
      break; }
    case 'hydrangea': {
      roots('woodcut', U*0.026);
      const p = grow(0, 0, SPC_UP + lean, U*0.72, U*0.026, U*0.02, { up: 0.6 }); stem(p, 2, { wood: R() < 0.5 });
      cauline(p, SPC_LEAVES.hydrangea, 3, 0.15, 0.75, 0.32, 0.26, 'opp', [0.75, 1.05], { droop: 0.2 });
      const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.22, { view: rnd(0.25, 0.55) }); break; }
    default: {
      roots('fibrous'); const p = grow(0, 0, SPC_UP + lean, U*0.85, U*0.012, U*0.008); stem(p);
      cauline(p, SPC_LEAVES.oxeyeStem, 4, 0.1, 0.6, 0.2, 0.1); const e = p[p.length - 1]; head(e.x, e.y, e.a, U*0.1); }
  }
  return { items, ext };
}



function genSpecimen(w, h, o){
  const L = flLayers(w, h), R = mulberry32(o.seed);
  const habitat = FLORA_HABITATS[Math.floor(R()*FLORA_HABITATS.length)];
  const plantOf = (k, many) => { const key = o.species === 'mixed' ? habitat[Math.floor(R()*habitat.length)] : o.species, S = FLORA[key] || FLORA.daisy;
    const cc = o.cols.map((c, q) => c || flHex(S.cols[q])), c = { P: cc[0], T: cc[1], C: cc[2], F: cc[3] }, PR = mulberry32(((o.seed >>> 0) + (k + 1)*104729) >>> 0);
    const plan = spcPlan(key, PR, Math.min(w, h)*0.9, c, { stage: flClamp(o.stage + (many ? (PR() - 0.5)*0.2 : 0)), view: o.view, jitter: o.jitter, albedo: o.albedo, light: o.light, flat: o.flat > 0.5 });
    return { ...plan, PR }; };
  const bounds = (ext, turn) => { const ct = Math.cos(turn), stn = Math.sin(turn); let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity;
    for(const [x, y, r] of ext){ const X = x*ct - y*stn, Y = x*stn + y*ct; xa = Math.min(xa, X - r); xb = Math.max(xb, X + r); ya = Math.min(ya, Y - r); yb = Math.max(yb, Y + r); }
    return isFinite(xa) ? [xa, xb, ya, yb] : [-1, 1, -1, 1]; };
  const draw = (items, tx, ty, turn, k, clip) => { for(const ctx of Object.values(L)){ ctx.save(); if(clip){ ctx.beginPath(); ctx.rect(...clip); ctx.clip(); } ctx.translate(tx, ty); ctx.rotate(turn); ctx.scale(k, k); }
    items.sort((a, b) => a.z - b.z).forEach(it => it.draw(L)); for(const ctx of Object.values(L)) ctx.restore(); };
  if(o.page){


    const n = Math.max(1, Math.round(o.page)), band = w/n;
    for(let k = 0; k < n; k++){ const { items, ext, PR } = plantOf(k, n > 1), turn = (PR() - 0.5)*0.5 + (o.turn || 0), [xa, xb, ya, yb] = bounds(ext, turn);
      const tall = h*(0.66 + PR()*0.26)*o.size, sc = Math.min(tall/Math.max(1, yb - ya), band*(n > 1 ? 1.5 : 0.9)/Math.max(1, xb - xa));
      const yLo = h*0.03 - ya*sc, yHi = h*0.975 - yb*sc, ty = yHi > yLo ? yLo + (yHi - yLo)*(0.75 + PR()*0.25) : (yLo + yHi)/2;
      const want = (k + 0.5 + (PR() - 0.5)*0.35)*band - (xa + xb)/2*sc, txLo = w*0.02 - xa*sc, txHi = w*0.98 - xb*sc, tx = txHi > txLo ? Math.min(txHi, Math.max(txLo, want)) : (txLo + txHi)/2;
      draw(items, tx, ty, turn, sc, null); }
  }
  const cells = o.page ? 0 : o.cells;
  const cols = cells >= 16 ? 4 : cells >= 8 ? 4 : cells >= 4 ? 2 : 1, rows = cells ? Math.max(1, Math.round(cells/cols)) : 0, cw = w/cols, ch = rows ? h/rows : h;
  for(let j = 0; j < rows; j++) for(let i = 0; i < cols; i++){
    const many = cells > 1, x0 = i*cw, y0 = j*ch, { items, ext, PR } = plantOf(j*cols + i, many);

    const turn = (many ? (PR() - 0.5)*0.35 : 0) + (o.turn || 0), [xa, xb, ya, yb] = bounds(ext, turn);
    const room = many ? 0.94 : 0.9, k = Math.min(cw*room/Math.max(1, xb - xa), ch*room/Math.max(1, yb - ya))*(many ? 1 : o.size);
    const cx = x0 + (many ? cw/2 : (o.x ?? 0.5)*w) - (xa + xb)/2*k, cy = y0 + (many ? ch/2 : (o.y ?? 0.5)*h) - (ya + yb)/2*k;
    draw(items, cx, cy, turn, k, many ? [x0, y0, cw, ch] : null);
  }

  { const pd = L.pic.getImageData(0, 0, w, h), md = L.mask.getImageData(0, 0, w, h), d = pd.data, m = md.data;
    for(let i = 0; i < d.length; i += 4) if(m[i] > 8){ const k = m[i]/255;
      if(k < 0.97){ const u = 1/Math.max(0.2, k); d[i] = Math.min(255, d[i]*u); d[i + 1] = Math.min(255, d[i + 1]*u); d[i + 2] = Math.min(255, d[i + 2]*u); }
      d[i] = Math.max(d[i], 3*k); d[i + 1] = Math.max(d[i + 1], 3*k); d[i + 2] = Math.max(d[i + 2], 3*k); }
      else d[i] = d[i + 1] = d[i + 2] = 0;
    L.pic.putImageData(pd, 0, 0); }
  return [L.pic.canvas, L.mask.canvas, L.height.canvas, L.thick.canvas, L.cen.canvas, L.ids.canvas, L.gloss.canvas, L.face.canvas];
}

const SPECIMEN_STEPS = {

  specimen: { cat: 'Marks', label: 'Specimen', ins: ['light from', 'petal hue', 'tip hue', 'center hue', 'foliage hue'], outs: ['picture', 'mask', 'height', 'thickness', 'center', 'petals', 'gloss', 'facing'],
    io: { ins: ['value', 'colour', 'colour', 'colour', 'colour'], outs: ['image', 'field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [[...SPC_R('species', FLORA_SPECIES_LABEL, 0).slice(0, 4), { min: 0, max: 100, bands: FLORA_NAMES.map(nm => nm.replace(' (seeded)', '')) }], SPC_R('view', 'Flowers: Face → Side', 40), SPC_R('stage', 'Stage: Buds → Open → Seed', 50), SPC_R('jitter', 'Jitter', 40),
      SPC_R('size', 'Size', 100, 30, 200), SPC_R('flat', 'Pressed', 0), SPC_R('sheet', 'Sheet: One · 4 · 8 · 16', 0), SPC_R('page', 'On the Page (0: the sheet)', 0, 0, 7), SPC_R('variant', 'Variation', 0, 0, 99), SPC_R('x', 'Across', 50), SPC_R('y', 'Down', 50),
      SPC_R('turn', 'Turn', 50), SPC_R('lit', 'Lit By: Specimen · The Light Engine', 0)], cost: () => 3,
    run(E, n){ const { ww, wh, num } = E, k = Math.min(FLORA_KEYS.length, Math.floor(num(n, 'species', 0)/100*(FLORA_KEYS.length + 1))), d = E.input(n, 1);
      const deg = typeof d === 'number' ? d*360 : (E.ctx.light ?? 315), a = (deg - 90)*Math.PI/180, t = Math.min(1, Math.max(0, (E.ctx.lightTilt ?? 100)/100));
      const hue = j => { const v = E.input(n, j); return Array.isArray(v) && !v.none ? v.map(c => c*255) : null; };
      const o = { species: k >= FLORA_KEYS.length ? 'mixed' : FLORA_KEYS[k], view: num(n, 'view', 40)/100, stage: num(n, 'stage', 50)/100, jitter: num(n, 'jitter', 40)/100, size: num(n, 'size', 100)/100,
        flat: num(n, 'flat', 0)/100, cells: [1, 4, 8, 16][Math.min(3, Math.floor(num(n, 'sheet', 0)/100*4))], page: Math.round(num(n, 'page', 0)), light: [Math.cos(a)*t, Math.sin(a)*t, Math.sqrt(Math.max(0.05, 1 - t*t))], cols: [hue(2), hue(3), hue(4), hue(5)],
        seed: ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x51ec) >>> 0, x: num(n, 'x', 50)/100, y: num(n, 'y', 50)/100, turn: (num(n, 'turn', 50) - 50)/100*Math.PI, albedo: num(n, 'lit', 0) >= 50 };
      const [pic, mask, height, thick, cen, ids, gloss, face] = genSpecimen(ww, wh, o);
      const res = [E.readCanvas(pic), E.asField(E.readCanvas(mask)), E.asField(E.readCanvas(height)), E.asField(E.readCanvas(thick)), E.asField(E.readCanvas(cen)), E.asField(E.readCanvas(ids)), E.asField(E.readCanvas(gloss)), E.asField(E.readCanvas(face))];
      freeCanvas(pic, mask, height, thick, cen, ids, gloss, face); return res; } },
};
registerSteps(SPECIMEN_STEPS);


/* ==== stepsGrass.js ==== */
const GR_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const grClamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const grMix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const grCss = c => `rgb(${Math.round(grClamp(c[0])*255)},${Math.round(grClamp(c[1])*255)},${Math.round(grClamp(c[2])*255)})`;
 
function grNoise(seed){
  const h = (x, y) => { let t = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0)/4294967296; };
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u*u*(3 - 2*u), sv = v*v*(3 - 2*v);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a)*su + (c - a)*sv + (a - b - c + d)*su*sv; };
}





function genGrass(w, h, o){
  const N = w*h, R = mulberry32(o.seed >>> 0), noise = grNoise(o.seed % 100003), noise2 = grNoise((o.seed + 7919) % 100003);
  const M = o.where, Wd = o.wind, at = (F, x, y, d) => F ? F[Math.min(h - 1, Math.max(0, y | 0))*w + Math.min(w - 1, Math.max(0, x | 0))] : d;
  const hz = o.horizon, depth = y => grClamp((y/h - hz)/Math.max(0.05, 1 - hz));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const s = sc.getContext('2d', { willReadFrequently: true });
  const mc = document.createElement('canvas'); mc.width = w; mc.height = h; const m = mc.getContext('2d', { willReadFrequently: true });

  g.fillStyle = grCss(grMix(o.root, o.tip, 0.4)); g.fillRect(0, 0, w, h); s.fillStyle = '#000'; s.fillRect(0, 0, w, h); m.fillStyle = '#000'; m.fillRect(0, 0, w, h);


  { const im = g.getImageData(0, 0, w, h), d = im.data, cs = o.unit*0.05*(0.4 + o.clumps*1.6);
    for(let y = 0; y < h; y++){ const dp = depth(y), base = 0.62 - 0.32*dp;
      for(let x = 0; x < w; x++){ const q = y*w + x; if(M && M[q] < 0.5) continue; const v = noise(x/(cs*(0.3 + dp)), y/(cs*0.35*(0.3 + dp)));
        const col = grMix(o.root, o.tip, grClamp(base + (v - 0.5)*o.variety*0.6)); d[q*4] = col[0]*255; d[q*4 + 1] = col[1]*255; d[q*4 + 2] = col[2]*255; } }
    g.putImageData(im, 0, 0); }

  const L0 = o.unit*0.26*o.height, lean = o.lean, minL = Math.max(1.2, o.unit*0.006), rowStep = d => Math.max(1, o.unit*(0.003 + 0.016*d*d)/(0.35 + o.count*1.3));
  for(let y = Math.max(0, Math.floor(hz*h)); y < h + L0*0.55; ){
    const d = depth(y), len0 = L0*(0.12 + 0.88*d*d); const dy = rowStep(d);
    if(len0 >= minL){ const dx = dy*1.1;
      for(let x = -len0*0.3 + R()*dx; x < w + len0*0.3; x += dx*(0.6 + R()*0.8)){
        const yy = y + (R() - 0.5)*dy; if(at(M, x, yy, 1) < 0.5) continue;

        const cs = o.unit*0.035*(0.4 + o.clumps*2)*(0.35 + d), cv = noise(x/cs, yy/(cs*0.45)), cv2 = noise2(x/cs, yy/(cs*0.45));
        const gust = grClamp(at(Wd, x, yy, 0)), L = len0*(0.7 + 0.6*cv)*(0.85 + R()*0.3)*(1 - gust*o.bend*0.25);
        const a = -Math.PI/2 + lean + (cv2 - 0.5)*0.5 + (R() - 0.5)*0.35 + gust*o.bend*0.9*Math.sign(lean || 0.0001), wb = L*(0.08 + R()*0.05);
        const tx = x + Math.cos(a)*L, ty = yy + Math.sin(a)*L, mx = x + (tx - x)*0.22, my = yy - L*0.55;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const blade = (k, w0, cx = g) => { const bx = x + (tx - x)*k, by = yy + (ty - yy)*k, cx2 = mx + (tx - mx)*k*0.5, cy2 = my + (ty - my)*k*0.5;
          cx.beginPath(); cx.moveTo(bx - nx*w0, by - ny*w0); cx.quadraticCurveTo(cx2 - nx*w0*0.6, cy2 - ny*w0*0.6, tx, ty); cx.quadraticCurveTo(cx2 + nx*w0*0.6, cy2 + ny*w0*0.6, bx + nx*w0, by + ny*w0); cx.closePath(); };
        const hueShift = (cv2 - 0.5)*o.variety*0.5, root = grMix(o.root, o.tip, grClamp(0.08 + hueShift*0.4)), tip = grMix(grMix(o.tip, o.root, grClamp(-hueShift)), o.sheen, grClamp(gust*o.bend*1.1));

        blade(0, wb); g.fillStyle = grCss(root); g.fill(); blade(0, wb, m); m.fillStyle = '#fff'; m.fill();
        blade(0.42 + 0.1*cv, wb*0.62); g.fillStyle = grCss(tip); g.fill();
        if(gust*o.bend > 0.08){ const v = Math.round(grClamp(gust*o.bend*1.4)*255); s.fillStyle = `rgb(${v},${v},${v})`; s.beginPath(); s.moveTo(x + (tx - x)*0.45, yy + (ty - yy)*0.45); s.lineTo(tx, ty); s.lineWidth = wb*1.2; s.strokeStyle = s.fillStyle; s.stroke(); }
      } }
    y += dy;
  }

  const pd = g.getImageData(0, 0, w, h).data, sd = s.getImageData(0, 0, w, h).data, md = m.getImageData(0, 0, w, h).data, mask = new Float32Array(N), height = new Float32Array(N), sheen = new Float32Array(N);
  const lr = 0.299*o.root[0] + 0.587*o.root[1] + 0.114*o.root[2], lt = 0.299*o.tip[0] + 0.587*o.tip[1] + 0.114*o.tip[2], span = Math.abs(lt - lr) > 0.03 ? lt - lr : 0.1;
  for(let q = 0; q < N; q++){ const cover = Math.max(md[q*4]/255, M ? (M[q] >= 0.5 ? 1 : 0) : 1); mask[q] = cover;
    if(cover <= 0) continue; const l = (0.299*pd[q*4] + 0.587*pd[q*4 + 1] + 0.114*pd[q*4 + 2])/255; height[q] = grClamp(0.35 + 0.45*(l - lr)/span); sheen[q] = sd[q*4]/255; }
  return { pic: c, mask, height, sheen };
}

const GRASS_STEPS = {

  grass: { cat: 'Marks', label: 'Grass Blades', ins: ['where', 'wind', 'root hue', 'tip hue', 'sheen hue'], outs: ['picture', 'mask', 'height', 'sheen'],
    io: { ins: ['field', 'field', 'colour', 'colour', 'colour'], outs: ['image', 'field', 'field', 'field'] }, cost: () => 4,
    params: [GR_R('count', 'Density', 50), GR_R('height', 'Blade Length', 45), GR_R('horizon', 'Horizon', 40), GR_R('lean', 'Lean', 62), GR_R('bend', 'Gusts Bend', 55),
      GR_R('clumps', 'Clumps', 45), GR_R('variety', 'Hue Variety', 40), GR_R('variation', 'Variation', 0, 0, 99)],
    run(E, n){ const { ww, wh, num, input, asField } = E;
      const hue = (j, d) => { const v = input(n, j); return Array.isArray(v) && !v.none ? [v[0], v[1], v[2]] : d; };
      const o = { where: asField(input(n, 1)), wind: asField(input(n, 2)), root: hue(3, [0.24, 0.42, 0.18]), tip: hue(4, [0.55, 0.74, 0.3]), sheen: hue(5, [0.86, 0.92, 0.62]),
        count: num(n, 'count', 50)/100, height: num(n, 'height', 45)/100, horizon: num(n, 'horizon', 40)/100, lean: (num(n, 'lean', 62) - 50)/50*1.0, bend: num(n, 'bend', 55)/100,
        clumps: num(n, 'clumps', 45)/100, variety: num(n, 'variety', 40)/100, unit: E.unit, seed: ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variation', 0))*7919) >>> 0) ^ 0x6a55) >>> 0 };
      const r = genGrass(ww, wh, o);
      return [E.readCanvas(r.pic), r.mask, r.height, r.sheen]; } },
};
registerSteps(GRASS_STEPS);


/* ==== stepsLens.js ==== */
const LB_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const LENS_BLADES = ['Round', '5 Blades', '6 Blades', '7 Blades', '8 Blades', '9 Blades'];
const GOLDEN = 2.39996323;
const Z_NEAR = 1, Z_FAR = 80;

 
function lensCoc(d, df, rFar){
  const z = Z_NEAR*Math.exp(d*Math.log(Z_FAR/Z_NEAR)), zf = Z_NEAR*Math.exp(df*Math.log(Z_FAR/Z_NEAR));
  return Math.min(2.5, Math.abs(1 - zf/z))*rFar;
}
const polyR = (a, blades, rot) => { if(blades < 3) return 1; const seg = Math.PI*2/blades, t = ((a - rot)%seg + seg)%seg - seg/2; return Math.cos(Math.PI/blades)/Math.cos(t); };

const LENS_FRAG = `
uniform sampler2D uImg; uniform sampler2D uDepth; uniform vec2 uSize; uniform float uMaxR; uniform float uStep; uniform float uBlades; uniform float uRot;
float polyR(float a){ if(uBlades < 3.0) return 1.0; float seg = 6.2831853/uBlades; float t = mod(a - uRot, seg) - seg*0.5; return cos(3.14159265/uBlades)/cos(t); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy), hi = ivec2(uSize) - 1;
  vec4 c0 = texelFetch(uImg, p, 0); float d0 = texelFetch(uDepth, p, 0).r, cs = c0.a;
  vec3 acc = c0.rgb; float tot = 1.0, r = uStep, ang = 0.0, w = max(0.5, uStep*0.5);
  for(int i = 0; i < 6000; i++){
    if(r >= uMaxR) break;
    vec2 off = vec2(cos(ang), sin(ang))*r*polyR(ang);
    ivec2 q = clamp(p + ivec2(floor(off + 0.5)), ivec2(0), hi);
    vec4 s = texelFetch(uImg, q, 0); float ds = texelFetch(uDepth, q, 0).r, ss = s.a;
    if(ds > d0) ss = clamp(ss, 0.0, cs*2.0);
    float m = smoothstep(r - w, r + w, ss);
    acc += mix(acc/tot, s.rgb, m); tot += 1.0;
    ang += ${GOLDEN}; r += uStep/r;
  }
  o = vec4(acc/tot, 1.0);
}`;

 
function lensGatherCpu(R, G, B, C, D, ww, wh, maxR, blades, rot, budget){
  const N = ww*wh, oR = new Float32Array(N), oG = new Float32Array(N), oB = new Float32Array(N);
  const step = Math.max(0.5, maxR*maxR/(2*budget)), w = Math.max(0.5, step*0.5);

  const offs = []; for(let r = step, a = 0; r < maxR; a += GOLDEN, r += step/r){ const k = r*polyR(a, blades, rot); offs.push([Math.round(Math.cos(a)*k), Math.round(Math.sin(a)*k), r]); }
  const sm = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0)/(e1 - e0))); return t*t*(3 - 2*t); };
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x, cs = C[i], d0 = D[i];
    let r0 = R[i], g0 = G[i], b0 = B[i], tot = 1;
    for(const [ox, oy, r] of offs){
      const qx = Math.min(ww - 1, Math.max(0, x + ox)), qy = Math.min(wh - 1, Math.max(0, y + oy)), j = qy*ww + qx;
      let ss = C[j]; if(D[j] > d0) ss = Math.min(ss, cs*2);
      const m = sm(r - w, r + w, ss);
      r0 += r0/tot + (R[j] - r0/tot)*m; g0 += g0/tot + (G[j] - g0/tot)*m; b0 += b0/tot + (B[j] - b0/tot)*m; tot++;
    }
    oR[i] = r0/tot; oG[i] = g0/tot; oB[i] = b0/tot;
  }
  return { r: oR, g: oG, b: oB };
}

const LENS_STEPS = {
  lensblur: { cat: 'Shape', label: 'Lens Blur', ins: ['picture', 'depth'], outs: ['picture', 'blur'], maps: ['focus:4'],
    io: { ins: ['image', 'field'], outs: ['image', 'field'] }, req: true,
    params: [LB_R('focus', 'Focus', 35), LB_R('aperture', 'Aperture', 60), LB_R('size', 'Blur Size', 40, 5, 120), LB_R('blades', 'Blades: ' + LENS_BLADES.join(' · '), 0),
      LB_R('turn', 'Blade Turn', 0), LB_R('highlights', 'Highlights', 50)],
    cost: () => 6,
    run(E, n){ const { ww, wh, N, num, input, asImage, asField, map } = E;
      const im = asImage(input(n, 1)); if(!im) return null;
      const depth = asField(input(n, 2)) || new Float32Array(N).fill(1);
      const fv = map(n, 'focus', 35), focusAt = i => (typeof fv === 'number' ? fv : fv[i])/100;
      const ap = Math.pow(num(n, 'aperture', 60)/100, 1.4), rFar = num(n, 'size', 40)/1000*Math.min(ww, wh)*ap;
      const blades = [0, 5, 6, 7, 8, 9][Math.min(5, Math.floor(num(n, 'blades', 0)/100*6))], rot = num(n, 'turn', 0)/100*Math.PI*2/Math.max(3, blades || 3);
      const hl = num(n, 'highlights', 50)/100;

      const C = new Float32Array(N); let maxC = 0;
      for(let i = 0; i < N; i++){ const c = lensCoc(depth[i], focusAt(i), rFar); C[i] = c; if(c > maxC) maxC = c; }
      const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N);
      for(let i = 0; i < N; i++){ const l = 0.299*im.r[i] + 0.587*im.g[i] + 0.114*im.b[i], k = 1 + hl*Math.max(0, l - 0.9)*40;
        R[i] = im.r[i]*k; G[i] = im.g[i]*k; B[i] = im.b[i]*k; }
      const blurF = new Float32Array(N); for(let i = 0; i < N; i++) blurF[i] = maxC > 0 ? C[i]/maxC : 0;
      if(maxC < 0.6) return [{ r: im.r, g: im.g, b: im.b }, blurF];
      const maxR = maxC + 1;

      const rgba = new Float32Array(N*4); for(let i = 0; i < N; i++){ rgba[i*4] = R[i]; rgba[i*4 + 1] = G[i]; rgba[i*4 + 2] = B[i]; rgba[i*4 + 3] = C[i]; }
      const step = Math.max(0.5, maxR*maxR/(2*1400));
      const g = gpuKernel('lensblur', LENS_FRAG, ww, wh, [{ name: 'uImg', data: rgba, ch: 4 }, { name: 'uDepth', data: depth, ch: 1 }],
        { uSize: [ww, wh], uMaxR: maxR, uStep: step, uBlades: blades, uRot: rot });
      let out;
      if(g){ out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }; for(let i = 0; i < N; i++){ out.r[i] = g[i*4]; out.g[i] = g[i*4 + 1]; out.b[i] = g[i*4 + 2]; } }
      else out = lensGatherCpu(R, G, B, C, depth, ww, wh, maxR, blades, rot, 160);

      for(let i = 0; i < N; i++){ out.r[i] = Math.min(1, out.r[i]); out.g[i] = Math.min(1, out.g[i]); out.b[i] = Math.min(1, out.b[i]); }
      return [out, blurF]; } },
};
registerSteps(LENS_STEPS);


/* ==== stepsImprint.js ==== */
const IMP_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];

const IMPRINT_MEDIA = ['By the Seed', 'Cyanotype', 'Lumen Print', 'White Chalk', 'Rubbing', 'Graphite', 'Charcoal', 'Pressed Flower',
  'Blind Emboss', 'Gold Foil', 'Letterpress', 'Nature Print', 'Eco-print', 'Rubber Stamp', 'Risograph', 'Watercolour'];

const IMP_INK = {
  'Cyanotype':     ['#14315F', '#7FA6CF'],
  'Lumen Print':   ['#5D5262', '#E9C64A'],
  'White Chalk':   ['#F2F0EA', '#C9D8B5'],
  'Rubbing':       ['#2A2930', '#4E6A86'],
  'Graphite':      ['#3F4144', '#9A9C9F'],
  'Charcoal':      ['#18181A', '#4A4746'],
  'Pressed Flower':['#7A2F2A', '#D9C8A2'],
  'Blind Emboss':  ['#F4F1E8', '#F4F1E8'],
  'Gold Foil':     ['#C9A54C', '#F5E4A3'],
  'Letterpress':   ['#23324F', '#A1402B'],
  'Nature Print':  ['#3F5B3A', '#6B4E34'],
  'Eco-print':     ['#5E5578', '#3E3D3A'],
  'Rubber Stamp':  ['#A1402B', '#6D2427'],
  'Risograph':     ['#FF48B0', '#3255A4'],
  'Watercolour':   ['#914E72', '#3F5B3A'],
};
const impCol = (hex) => { const c = parseHex(hex); return [c.r/255, c.g/255, c.b/255]; };


function impBlur(S, ww, wh, r){
  if(r < 1) return S;
  const N = ww*wh, T = new Float32Array(N), O = new Float32Array(N), n = 2*r + 1;
  const pass = (A, B) => {
    for(let y = 0; y < wh; y++){ let s = 0; for(let x = -r; x <= r; x++) s += A[y*ww + Math.min(ww - 1, Math.max(0, x))];
      for(let x = 0; x < ww; x++){ T[y*ww + x] = s/n; s += A[y*ww + Math.min(ww - 1, x + r + 1)] - A[y*ww + Math.max(0, x - r)]; } }
    for(let x = 0; x < ww; x++){ let s = 0; for(let y = -r; y <= r; y++) s += T[Math.min(wh - 1, Math.max(0, y))*ww + x];
      for(let y = 0; y < wh; y++){ B[y*ww + x] = s/n; s += T[Math.min(wh - 1, y + r + 1)*ww + x] - T[Math.max(0, y - r)*ww + x]; } } };
  pass(S, O); const O2 = new Float32Array(N); pass(O, O2); return O2;
}
const sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smooth = (a, b, v) => { const t = sat((v - a)/(b - a)); return t*t*(3 - 2*t); };





function developImprint(o){
  const { ww, wh } = o, N = ww*wh, unit = Math.min(ww, wh);
  let medium = o.medium;
  if(medium === 'By the Seed') medium = IMPRINT_MEDIA[1 + Math.floor(Math.random()*(IMPRINT_MEDIA.length - 1))];
  const [inkHex, ink2Hex] = IMP_INK[medium] || IMP_INK['Cyanotype'];
  const ink = o.ink || impCol(inkHex), ink2 = o.ink2 || impCol(ink2Hex), load = o.load, wear = o.wear, soft = o.soft;
  const M = o.M, T = o.T || M, part = o.part, Hs = o.Hs || M;

  let P = o.paper;
  if(!P){ const f = fbmSampler(Math.max(40, unit/6), 2); P = new Float32Array(N); for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++) P[y*ww + x] = f(x/ww, y/wh); }
  const base = i => o.neutral === 'page' && o.ground ? [o.ground.r[i], o.ground.g[i], o.ground.b[i]] : o.neutral === 'white' ? [1, 1, 1] : o.neutral === 'black' ? [0, 0, 0] : o.neutral === 'mid' ? [0.5, 0.5, 0.5] : [0.94, 0.92, 0.88];


  const sr = Math.max(1, Math.round(unit*(0.002 + soft*0.012)));
  const Ms = impBlur(M, ww, wh, sr), Mw = impBlur(M, ww, wh, sr*3);
  const Tb = impBlur(T, ww, wh, Math.max(1, Math.round(unit*0.004)));
  const V = new Float32Array(N); for(let i = 0; i < N; i++) V[i] = sat((T[i] - Tb[i])*6 + (Hs[i] - Tb[i])*2);
  const acc = fbmSampler(6, 4), spk = fbmSampler(Math.max(30, unit/10), 2);
  const fail = new Float32Array(N); for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const i = y*ww + x;
    fail[i] = smooth(1 - wear*0.55, 1.02 - wear*0.4, acc(x/ww, y/wh)) * 0.8 + smooth(1 - wear*0.25, 1, spk(x/ww, y/wh))*0.6; }
  const lv = dialVec(o.light == null ? 315 : o.light), lm = Math.hypot(lv.lx, lv.ly) || 1, lx = lv.lx/lm, ly = lv.ly/lm;
  const shade = i => { const x = i % ww, y = (i - x)/ww, xl = Math.max(0, x - 1), xr = Math.min(ww - 1, x + 1), yu = Math.max(0, y - 1), yd = Math.min(wh - 1, y + 1);
    const gx = (Hs[y*ww + xr] - Hs[y*ww + xl])*ww*0.02, gy = (Hs[yd*ww + x] - Hs[yu*ww + x])*wh*0.02; return sat(0.5 - (gx*lx + gy*ly)*2.5); };
  const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), H = new Float32Array(N), GL = new Float32Array(N);
  const lay = (i, c, a) => { R[i] += (c[0] - R[i])*a; G[i] += (c[1] - G[i])*a; B[i] += (c[2] - B[i])*a; };
  const pic = o.pic;

  const coat = (medium === 'Cyanotype' || medium === 'Lumen Print') ? (() => { const f = fbmSampler(5, 3), inset = 0.035 + Math.random()*0.05, C = new Float32Array(N);
    for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const u = x/ww, v = y/wh, d = Math.min(u, v, 1 - u, 1 - v)*Math.min(ww, wh)/unit;
      const n = (f(u*1.3, v*1.3) - 0.5)*0.05 + (spk(u*0.5, v*7) - 0.5)*0.012; C[y*ww + x] = smooth(inset - 0.008, inset + 0.006, d + n); } return C; })() : null;
  for(let i = 0; i < N; i++){
    const b = base(i); R[i] = b[0]; G[i] = b[1]; B[i] = b[2];
    const p = P[i], m = M[i], ms = Ms[i], t = T[i], v = V[i], f = fail[i];
    H[i] = 0.45 + (p - 0.5)*0.12; GL[i] = 0.06;
    switch(medium){
      case 'Cyanotype': case 'Lumen Print': {


        const exposed = coat[i]*(0.55 + 0.45*load)*(0.92 + (p - 0.5)*0.25), stop = sat(ms*(0.35 + 0.65*sat(t*1.6)));
        const dark = ink, pale = medium === 'Cyanotype' ? [0.95, 0.94, 0.9] : ink2;
        lay(i, dark, exposed*(1 - stop));

        if(stop > 0.02){ const through = sat((1 - sat(t*1.7))*0.55 + v*0.35); const c = medium === 'Cyanotype' ? [ink2[0]*0.9 + 0.08, ink2[1]*0.9 + 0.08, ink2[2]*0.92 + 0.06] : pale;
          lay(i, c, coat[i]*stop*(1 - through*0.5)); lay(i, dark, coat[i]*stop*through*0.35*load); }

        if(medium === 'Lumen Print'){ const halo = sat(Mw[i] - ms)*1.6; lay(i, ink2, coat[i]*halo*0.45); }
        lay(i, [0.97, 0.95, 0.9], f*0.5*coat[i]);
        break; }
      case 'White Chalk': case 'Graphite': case 'Charcoal': {


        const edge = sat(Math.abs(ms - Mw[i])*5), tone = m*(medium === 'White Chalk' ? shade(i) : 1 - shade(i));
        const x = i % ww, y = (i - x)/ww, hatch = 0.5 + 0.5*Math.sin((x*0.7071 + y*0.7071)/(unit*0.0055)*Math.PI);
        let d = sat(edge*(0.6 + 0.4*load) + tone*(0.25 + 0.5*load)*(hatch > 0.55 - tone*0.3 ? 1 : 0.35) + v*0.4*m);
        if(medium === 'Charcoal') d = sat(impBlurAt(Ms, Mw, i)*0.25 + d);
        const peak = medium === 'White Chalk' ? smooth(0.62 - d*0.55, 0.7 - d*0.45, p) : smooth(0.25 + (1 - d)*0.5, 0.15 + (1 - d)*0.55, 1 - p);
        const a = d*(medium === 'White Chalk' ? peak : 0.55 + 0.45*peak)*(1 - f*0.7);
        lay(i, ink, a);
        if(medium === 'Graphite'){ GL[i] = 0.06 + a*0.55; }
        H[i] += a*0.03; break; }
      case 'Rubbing': {


        const x = i % ww, y = (i - x)/ww, stroke = 0.5 + 0.5*Math.sin((x*0.94 - y*0.34)/(unit*0.004)*Math.PI);
        const relief = sat(m*(0.35 + Hs[i]*0.4) + v*0.9 + sat(ms - Mw[i])*1.5);
        const a = sat(relief*(0.4 + 0.6*load)*smooth(0.35, 0.65, p*0.7 + stroke*0.3) + 0.06*load*stroke*smooth(0.5, 0.7, p))*(1 - f*0.6);
        lay(i, ink, a); GL[i] = 0.06 + a*0.25; break; }
      case 'Pressed Flower': {


        if(m > 0.01 && pic){ let r = pic.r[i], g = pic.g[i], bl = pic.b[i];
          const yellow = r > 0.55 && g > 0.45 && bl < 0.45;
          const age = 0.35 + 0.45*load;
          if(!yellow){ const grey = (r + g + bl)/3; r = r + (grey*0.85 + 0.1 - r)*age*0.6 + 0.06*age; g = g + (grey*0.8 + 0.06 - g)*age*0.6; bl = bl + (grey*0.7 - bl)*age*0.7; }
          const through = sat(1 - t*1.4)*0.45;
          lay(i, [r, g, bl], ms*(1 - through)*(1 - f*0.4));
          GL[i] = 0.06 + ms*0.18; H[i] += ms*0.06 + t*0.05; }
        const stain = sat(Mw[i]*1.4 - ms)*0.25*load; lay(i, [0.6, 0.5, 0.32], stain); break; }
      case 'Blind Emboss': {

        H[i] += (Ms[i]*0.7 + Mw[i]*0.3)*(0.18 + 0.35*load) + v*0.04*load; break; }
      case 'Gold Foil': {

        const a = smooth(0.35, 0.6, ms)*(1 - smooth(0.5, 0.9, f));
        const c = [ink[0] + (ink2[0] - ink[0])*v*0.6, ink[1] + (ink2[1] - ink[1])*v*0.6, ink[2] + (ink2[2] - ink[2])*v*0.6];
        lay(i, c, a); GL[i] = 0.06 + a*0.88; H[i] -= a*(0.04 + 0.08*load); break; }
      case 'Letterpress': {

        const a = smooth(0.4, 0.6, ms), rim = sat((ms - Mw[i])*4)*0.35, cover = a*(0.7 + 0.3*load)*(0.82 + 0.18*smooth(0.3, 0.6, p))*(1 - f*0.6);
        lay(i, ink, sat(cover + rim*a)); H[i] -= a*(0.08 + 0.16*load); GL[i] = 0.06 + cover*0.12; break; }
      case 'Nature Print': case 'Rubber Stamp': {


        const nature = medium === 'Nature Print';
        const a = smooth(0.35, 0.55, ms)*(nature ? 0.45 + 0.55*sat(v*1.6 + t*0.4) : 0.85)*(0.55 + 0.45*load)*(0.75 + 0.25*smooth(0.3, 0.7, p));
        const rim = sat((ms - Mw[i])*4)*0.3;
        lay(i, nature && part && part[i] < 0.4 ? ink2 : ink, sat(a + rim*smooth(0.35, 0.55, ms))*(1 - f*0.85)); break; }
      case 'Eco-print': {

        const tan = smooth(0.3, 0.55, ms)*(0.45 + 0.55*sat(t + v))*(0.6 + 0.4*load), halo = sat(Mw[i]*1.3 - ms)*0.8;
        const c = pic && m > 0.05 ? [ink[0]*0.7 + pic.r[i]*0.3*0.6, ink[1]*0.7 + pic.g[i]*0.3*0.5, ink[2]*0.7 + pic.b[i]*0.3*0.5] : ink;
        lay(i, ink2, halo*(0.4 + 0.4*load)); lay(i, c, tan*(1 - f*0.5)); break; }
      case 'Risograph': {


        const x = i % ww, y = (i - x)/ww, off = Math.max(1, Math.round(unit*0.006*(0.5 + load)));
        const xo = Math.min(ww - 1, x + off), yo = Math.min(wh - 1, y + Math.round(off*0.6)), j = yo*ww + xo;
        const isLeaf = part ? part[i] < 0.4 : false, isLeafJ = part ? part[j] < 0.4 : false;
        const grain = smooth(0.2, 0.75, spk(x/ww*1.7, y/wh*1.7)*0.5 + p*0.5);
        if(!isLeaf) lay(i, ink, smooth(0.4, 0.6, ms)*0.85*(0.55 + 0.45*grain)*(1 - f*0.5));
        if(isLeafJ || (!part && Ms[j] > 0)) lay(i, ink2, smooth(0.4, 0.6, Ms[j])*0.8*(0.55 + 0.45*grain)*(1 - f*0.5));
        break; }
      case 'Watercolour': {


        if(ms > 0.01){ const c = pic ? [pic.r[i], pic.g[i], pic.b[i]] : ink;
          const rimW = sat((ms - Mw[i])*3.5), gran = smooth(0.2, 0.8, 1 - p)*0.35;
          lay(i, c, sat(ms*(0.38 + 0.3*load) + rimW*0.4 + gran*ms*0.5)*(1 - f*0.4)); }
        break; }
      default: break;
    }
  }

  if(medium === 'Pressed Flower' && part){
    const strips = 2 + Math.floor(Math.random()*4), cand = [];
    for(let k = 0; k < 400 && cand.length < strips; k++){ const i = Math.floor(Math.random()*N); if(M[i] > 0.5 && part[i] < 0.4) cand.push(i); }
    for(const c of cand){ const cx = c % ww, cy = (c - cx)/ww, a = Math.random()*Math.PI, L = unit*(0.05 + Math.random()*0.03), Wd = unit*0.012;
      const ca = Math.cos(a), sa = Math.sin(a), r = Math.ceil(L);
      for(let y = Math.max(0, cy - r); y < Math.min(wh, cy + r); y++) for(let x = Math.max(0, cx - r); x < Math.min(ww, cx + r); x++){
        const dx = x - cx, dy = y - cy, u = dx*ca + dy*sa, v = -dx*sa + dy*ca; if(Math.abs(u) < L/2 && Math.abs(v) < Wd/2){ const i = y*ww + x; lay(i, ink2, 0.42); H[i] += 0.03; GL[i] = 0.3; } } }
  }
  return { img: { r: R, g: G, b: B }, H, G: GL, medium };
}

function impBlurAt(Ms, Mw, i){ return sat(Mw[i] - Ms[i]*0.5); }

const IMPRINT_STEPS = {
  imprint: { cat: 'Light & Color', label: 'Imprint', ins: ['shape', 'maps', 'picture', 'paper', 'ground', 'ink hue', 'second hue', 'light from'],
    outs: ['picture', 'height', 'gloss'], req: true,
    io: { ins: ['field', 'image', 'image', 'field', 'image', 'colour', 'colour', 'value'], outs: ['image', 'field', 'field'] },
    params: [[...IMP_R('medium', 'Medium: ' + IMPRINT_MEDIA.join(' · '), 7).slice(0, 4), { min: 0, max: 100, bands: IMPRINT_MEDIA }],
      IMP_R('load', 'Exposure · Pressure · Ink', 55), IMP_R('wear', 'Wear', 25), IMP_R('soft', 'Soft Edges', 30), IMP_R('variation', 'Variation', 0, 0, 99)],
    cost: () => 6,
    run(E, n){ const { ww, wh, N, input, num, asField, asImage, ctx } = E, M = asField(input(n, 1)); if(!M) return null;
      const maps = input(n, 2) != null ? asImage(input(n, 2)) : null, pic = input(n, 3) != null ? asImage(input(n, 3)) : null;
      const k = Math.min(IMPRINT_MEDIA.length - 1, Math.floor(num(n, 'medium', 7)/100*IMPRINT_MEDIA.length));
      const hue = c => Array.isArray(c) && !c.none ? [c[0], c[1], c[2]] : null, dv = input(n, 8);

      const v = Math.round(num(n, 'variation', 0)); for(let s = 0; s < v*3; s++) Math.random();
      const out = developImprint({ ww, wh, M, T: maps ? maps.r : null, part: maps ? maps.g : null, Hs: maps ? maps.b : null, pic,
        paper: input(n, 4) != null ? asField(input(n, 4)) : null, ground: input(n, 5) != null ? asImage(input(n, 5)) : null,
        neutral: ctx.neutral || 'page', ink: hue(input(n, 6)), ink2: hue(input(n, 7)), medium: IMPRINT_MEDIA[k],
        load: num(n, 'load', 55)/100, wear: num(n, 'wear', 25)/100, soft: num(n, 'soft', 30)/100,
        light: typeof dv === 'number' ? dv*360 : (ctx.light ?? 315) });
      void N; return [out.img, out.H, out.G]; } },
};
registerSteps(IMPRINT_STEPS);


/* ==== chainsFlora.js ==== */
registerChains({
  imprints: { label: 'Floral Imprints', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Ink Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Second Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Petal Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Center Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Leaf Hue' }, 40, 1470],
      ['backdrop', {}, 40, 1580],
      ['perlin', { scale: 190, details: 3, rough: 65, contrast: 40, '~contrast': '5,95' }, 260, 1580],
      ['specimen', { species: 41, view: 40, stage: 55, '~stage': '35,80', page: 3, '~page': '1,6', size: 90, '~size': '60,120', turn: 50, '~turn': '35,65', flat: 100, jitter: 50, variant: 2 }, 260, 40],
      ['maprange', { outLo: 0, outHi: 60 }, 480, 260],
      ['math', { op: 'max' }, 700, 260],
      ['merge', {}, 920, 260],
      ['imprint', { medium: 10, load: 55, wear: 25, soft: 30 }, 1360, 150],
      ['material', { relief: 70, gloss: 35, shine: 45, shadow: 45, occlusion: 15, ambient: 55 }, 1580, 150],
      ['surface', { name: 'Floral Imprints', ground: 'colour' }, 1800, 150]],
    wires: [[5, 1, 16, 'contrast'], [9, 1, 17, 1], [12, 1, 17, 2], [13, 1, 17, 4], [14, 1, 17, 5], [1, 1, 17, 'species'],
      [2, 1, 17, 'page'], [3, 1, 17, 'size'], [8, 1, 17, 'turn'],
      [17, 6, 18, 1], [18, 1, 19, 1], [17, 5, 19, 2], [17, 4, 20, 1], [19, 1, 20, 2], [17, 3, 20, 3],
      [17, 2, 21, 1], [20, 1, 21, 2], [17, 1, 21, 3], [16, 1, 21, 4], [15, 1, 21, 5], [10, 1, 21, 6], [11, 1, 21, 7], [9, 1, 21, 8],
      [6, 1, 21, 'medium'], [4, 1, 21, 'load'], [7, 1, 21, 'wear'],
      [21, 1, 22, 1], [21, 2, 22, 2], [21, 3, 22, 3], [9, 1, 22, 7], [22, 1, 23, 1]] },
  bouquets: { label: 'Bouquets', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Ground Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Main Bloom Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Second Bloom Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Filler Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Foliage Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Wrap Hue' }, 40, 1580],
      ['random', { lo: 38, hi: 62 }, 40, 1690],
      ['random', { lo: 36, hi: 60 }, 40, 1800],
      ['ellipse', { size: 70, '~size': '35,110', height: 100, soft: 30 }, 260, 40],
      ['ellipse', { size: 80, '~size': '50,95', height: 100, rings: 1, line: 30, soft: 40 }, 260, 150],
      ['ellipse', { size: 110, '~size': '60,160', height: 36, soft: 40, angle: 30 }, 260, 260],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['mapswitch', { soft: 0 }, 480, 40],
      ['levels', { lo: 10, hi: 60, gamma: 50 }, 700, 40],
      ['grow', { amount: 60, radius: 25 }, 920, 40],
      ['perlin', { scale: 80, details: 4, rough: 55, contrast: 25 }, 40, 2130],
      ['maprange', { outLo: 42, outHi: 58 }, 260, 370],
      ['gradmap', { stops: 3 }, 480, 150],
      ['mix', { t: 20 }, 260, 480],
      ['mix', { t: 15 }, 260, 590],
      ['polar', { rings: 6, turn: 0 }, 260, 700],
      ['waves', { freq: 18, angle: 0 }, 40, 2240],
      ['gradmap', { stops: 3 }, 480, 260],
      ['mix', { t: 30 }, 260, 810],
      ['mix', { t: 20 }, 260, 920],
      ['maprange', { outLo: 0, outHi: 100 }, 260, 1030],
      ['math', { op: 'subtract' }, 1140, 40],
      ['number', { value: 34 }, 40, 2350],
      ['math', { op: 'less' }, 260, 1140],
      ['math', { op: 'multiply' }, 480, 370],
      ['math', { op: 'multiply' }, 1360, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 1580, 40],
      ['bloom', { part: 90, sheet: 100, stage: 40, size: 110, variant: 4 }, 260, 1250],
      ['bloom', { species: 88, view: 10, stage: 50, sheet: 100, stem: 0, size: 80, jitter: 50, variant: 5 }, 260, 1360],
      ['bloom', { species: 41, view: 8, '~view': '0,40', stage: 45, '~stage': '25,65', sheet: 100, stem: 0, jitter: 40, variant: 1 }, 260, 1470],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['random', { lo: 0, hi: 100 }, 40, 2570],
      ['bloom', { species: 43, view: 12, stage: 50, sheet: 100, stem: 0, jitter: 40, variant: 2 }, 260, 1580],
      ['scatter', { shape: 'picture', ground: 'black is clear', vary: 45, turn: 100, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16', count: 40, '~count': '0,120', size: 40, big: 200, clump: 30 }, 1140, 150],
      ['scatter', { shape: 'picture', ground: 'black is clear', vary: 45, turn: 100, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16', count: 30, '~count': '0,90', size: 30, big: 200, clump: 40 }, 920, 150],
      ['scatter', { shape: 'picture', ground: 'black is clear', vary: 45, turn: 100, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16', count: 8, '~count': '2,22', size: 45, big: 250, clump: 20 }, 920, 260],
      ['scatter', { shape: 'picture', ground: 'black is clear', vary: 45, turn: 100, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16', count: 10, '~count': '3,26', size: 55, big: 250, clump: 20 }, 920, 370],
      ['blend', { mode: 'normal', opacity: 100 }, 1800, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2240, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2460, 40],
      ['blur', { radius: 2 }, 2020, 150],
      ['number', { value: 35 }, 40, 2680],
      ['math', { op: 'multiply' }, 1360, 150],
      ['number', { value: 50 }, 40, 2790],
      ['math', { op: 'multiply' }, 1140, 260],
      ['math', { op: 'max' }, 1580, 150],
      ['number', { value: 75 }, 40, 2900],
      ['math', { op: 'multiply' }, 1140, 370],
      ['number', { value: 90 }, 40, 3010],
      ['math', { op: 'multiply' }, 1140, 480],
      ['math', { op: 'max' }, 1360, 260],
      ['math', { op: 'max' }, 1800, 150],
      ['material', { relief: 45, '~relief': '0,90', gloss: 20, shine: 25, shadow: 65, occlusion: 55, ambient: 40 }, 2680, 40],
      ['surface', { name: 'Bouquets', ground: 'colour' }, 2900, 40]],
    wires: [[16, 1, 18, 'x'], [17, 1, 18, 'y'], [4, 1, 18, 'size'],
      [4, 1, 19, 'size'], [21, 1, 20, 'angle'], [16, 1, 20, 'x'],
      [17, 1, 20, 'y'], [4, 1, 20, 'size'], [22, 1, 23, 1], [18, 1, 23, 2], [19, 1, 23, 3], [20, 1, 23, 4],
      [23, 1, 24, 1], [24, 1, 25, 1], [26, 1, 27, 1], [27, 1, 28, 1], [10, 1, 29, 1], [14, 1, 29, 2], [29, 1, 28, 2], [10, 1, 28, 3], [10, 1, 30, 1],
      [15, 1, 30, 2], [30, 1, 28, 4], [32, 1, 31, 1], [31, 1, 33, 1], [15, 1, 34, 1], [10, 1, 34, 2], [34, 1, 33, 2], [15, 1, 33, 3], [15, 1, 35, 1],
      [13, 1, 35, 2], [35, 1, 33, 4], [8, 1, 36, 1], [25, 1, 37, 1], [24, 1, 37, 2], [22, 1, 39, 1], [38, 1, 39, 2], [39, 1, 40, 1], [36, 1, 40, 2],
      [37, 1, 41, 1], [40, 1, 41, 2], [28, 1, 42, 1], [33, 1, 42, 2], [41, 1, 42, 3], [9, 1, 43, 1], [14, 1, 43, 2], [14, 1, 43, 5], [9, 1, 44, 1],
      [13, 1, 44, 2], [14, 1, 44, 5], [9, 1, 45, 1], [11, 1, 45, 2], [14, 1, 45, 5], [1, 1, 45, 'species'],
      [46, 1, 45, 'view'], [47, 1, 45, 'stage'], [9, 1, 48, 1], [12, 1, 48, 2], [14, 1, 48, 5],
      [2, 1, 48, 'species'], [43, 1, 49, 1], [25, 1, 49, 2], [5, 1, 49, 'count'], [44, 1, 50, 1], [24, 1, 50, 2],
      [6, 1, 50, 'count'], [48, 1, 51, 1], [24, 1, 51, 2], [3, 1, 51, 'count'], [45, 1, 52, 1], [24, 1, 52, 2],
      [3, 1, 52, 'count'], [42, 1, 53, 1], [49, 4, 53, 2], [49, 1, 53, 3], [53, 1, 54, 1], [50, 4, 54, 2], [50, 1, 54, 3],
      [54, 1, 55, 1], [51, 4, 55, 2], [51, 1, 55, 3], [55, 1, 56, 1], [52, 4, 56, 2], [52, 1, 56, 3], [49, 1, 59, 1], [58, 1, 59, 2], [50, 1, 61, 1],
      [60, 1, 61, 2], [59, 1, 62, 1], [61, 1, 62, 2], [51, 1, 64, 1], [63, 1, 64, 2], [52, 1, 66, 1], [65, 1, 66, 2], [64, 1, 67, 1], [66, 1, 67, 2],
      [62, 1, 68, 1], [67, 1, 68, 2], [68, 1, 57, 1], [56, 1, 69, 1], [57, 1, 69, 2], [9, 1, 69, 7], [7, 1, 69, 'relief'],
      [69, 1, 70, 1]] },
  petals: { label: 'Fallen Petals', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Surface Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Petal Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Aged Petal Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Center Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Leaf Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Light Hue' }, 40, 1580],
      ['waves', { freq: 30, '~freq': '14,60', angle: 90 }, 260, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1690],
      ['warp', { amount: 30 }, 480, 40],
      ['perlin', { scale: 6, details: 3 }, 40, 1800],
      ['canvasweave', { size: 60 }, 40, 1910],
      ['perlin', { scale: 30, details: 6, rough: 60, contrast: 30 }, 40, 2020],
      ['mapswitch', { soft: 0 }, 700, 40],
      ['random', { lo: 0, hi: 100 }, 40, 2130],
      ['maprange', { outLo: 40, outHi: 60, '~outLo': '50,15', '~outHi': '50,85' }, 920, 40],
      ['gradmap', { stops: 3 }, 1140, 40],
      ['mix', { t: 35 }, 260, 150],
      ['mix', { t: 40 }, 260, 260],
      ['bloom', { species: 41, stage: 75, '~stage': '55,100', view: 70, sheet: 34, stem: 100, jitter: 60, variant: 3 }, 260, 370],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 2, '~count': '0,6', size: 70, '~size': '45,95', big: 300, vary: 40, turn: 100, clump: 0, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 4' }, 480, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2240],
      ['bloom', { species: 41, part: 50, sheet: 100, stage: 60, '~stage': '20,95', jitter: 60, variant: 9 }, 260, 480],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 60, '~count': '5,320', size: 12, '~size': '6,30', big: 200, vary: 55, turn: 100, clump: 55, '~clump': '0,95', fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 1360, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 1580, 40],
      ['blur', { radius: 5 }, 1140, 150],
      ['number', { value: 70 }, 40, 2350],
      ['math', { op: 'multiply' }, 700, 150],
      ['number', { value: 45 }, 40, 2460],
      ['math', { op: 'multiply' }, 700, 260],
      ['math', { op: 'max' }, 920, 150],
      ['math', { op: 'max' }, 700, 370],
      ['math', { op: 'multiply' }, 1360, 150],
      ['material', { relief: 35, '~relief': '0,65', gloss: 12, shine: 18, shadow: 45, occlusion: 55, ambient: 50, translucency: 25 }, 1800, 40],
      ['surface', { name: 'Fallen Petals', ground: 'colour' }, 2020, 40]],
    wires: [[17, 1, 16, 'freq'], [16, 1, 18, 1], [19, 1, 18, 2], [23, 1, 22, 1], [18, 1, 22, 2], [20, 1, 22, 3], [21, 1, 22, 4], [22, 1, 24, 1],
      [7, 1, 24, 'outLo'], [7, 1, 24, 'outHi'], [24, 1, 25, 1], [10, 1, 26, 1], [13, 1, 26, 2], [26, 1, 25, 2],
      [10, 1, 25, 3], [10, 1, 27, 1], [15, 1, 27, 2], [27, 1, 25, 4], [9, 1, 28, 1], [11, 1, 28, 2], [12, 1, 28, 3], [13, 1, 28, 4], [14, 1, 28, 5],
      [8, 1, 28, 'species'], [3, 1, 28, 'stage'], [28, 1, 29, 1], [4, 1, 29, 'count'],
      [30, 1, 29, 'size'], [9, 1, 31, 1], [11, 1, 31, 2], [12, 1, 31, 3], [13, 1, 31, 4], [14, 1, 31, 5],
      [8, 1, 31, 'species'], [3, 1, 31, 'stage'], [31, 1, 32, 1], [1, 1, 32, 'count'],
      [2, 1, 32, 'size'], [5, 1, 32, 'clump'], [25, 1, 33, 1], [29, 4, 33, 2], [29, 1, 33, 3], [33, 1, 34, 1],
      [32, 4, 34, 2], [32, 1, 34, 3], [29, 1, 37, 1], [36, 1, 37, 2], [32, 1, 39, 1], [38, 1, 39, 2], [37, 1, 40, 1], [39, 1, 40, 2], [40, 1, 35, 1],
      [29, 1, 41, 1], [32, 1, 41, 2], [35, 1, 42, 1], [41, 1, 42, 2], [34, 1, 43, 1], [42, 1, 43, 2], [15, 1, 43, 6], [9, 1, 43, 7],
      [6, 1, 43, 'relief'], [43, 1, 44, 1]] },
  meadow: { label: 'Idyllic Meadow', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Sky Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Far Land Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Grass Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Flower Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Second Flower Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Sunlight Hue' }, 40, 1580],
      ['gradient', { shape: 'linear', angle: 90 }, 40, 1690],
      ['perlin', { scale: 6, '~scale': '3,12', details: 2, contrast: 30 }, 40, 1800],
      ['maprange', { outLo: 0, outHi: 14, '~outHi': '4,24' }, 260, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['threshold', { at: 40, '~at': '22,62', soft: 2 }, 700, 40],
      ['math', { op: 'add' }, 480, 40],
      ['levels', { lo: 40, '~lo': '22,62', hi: 100, gamma: 40 }, 260, 150],
      ['mix', { t: 45 }, 260, 260],
      ['gradmap', { stops: 2 }, 480, 150],
      ['maprange', { outLo: 0, outHi: 100 }, 260, 370],
      ['perlin', { scale: 7, '~scale': '4,12', details: 4, rough: 50, contrast: 35 }, 260, 480],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['motionblur', { length: 40, '~length': '20,70', angle: 0 }, 480, 260],
      ['random', { lo: 0, hi: 100 }, 40, 2130],
      ['threshold', { at: 55, '~at': '80,35', soft: 40 }, 700, 150],
      ['blur', { radius: 6 }, 920, 40],
      ['gradmap', { stops: 2 }, 480, 370],
      ['maprange', { outLo: 0, outHi: 100 }, 260, 590],
      ['mix', { t: 30 }, 260, 700],
      ['mix', { t: 35 }, 260, 810],
      ['blend', { mode: 'normal', opacity: 70 }, 1140, 40],
      ['gradmap', { stops: 3 }, 480, 480],
      ['mix', { t: 35 }, 260, 920],
      ['mix', { t: 55 }, 260, 1030],
      ['perlin', { scale: 60, details: 4, rough: 60, contrast: 30 }, 40, 2240],
      ['maprange', { outLo: 82, outHi: 100 }, 260, 1140],
      ['waves', { freq: 9, '~freq': '5,16', angle: 90 }, 260, 1250],
      ['random', { lo: 0, hi: 100 }, 40, 2350],
      ['warp', { amount: 25 }, 480, 590],
      ['perlin', { scale: 5, details: 2 }, 40, 2460],
      ['gradmap', { stops: 3 }, 700, 260],
      ['mix', { t: 45 }, 260, 1360],
      ['mix', { t: 50 }, 260, 1470],
      ['maprange', { inLo: 0, inHi: 55, outLo: 75, outHi: 0 }, 480, 700],
      ['blend', { mode: 'multiply', opacity: 100 }, 700, 370],
      ['blend', { mode: 'normal', opacity: 80 }, 920, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 1360, 40],
      ['perlin', { scale: 45, '~scale': '30,80', details: 4, rough: 60, contrast: 60 }, 40, 2570],
      ['maprange', { outLo: 0, outHi: 6, '~outHi': '2,9' }, 260, 1580],
      ['random', { lo: 0, hi: 100 }, 40, 2680],
      ['threshold', { at: 34, '~at': '16,56', soft: 1 }, 920, 260],
      ['math', { op: 'add' }, 480, 810],
      ['math', { op: 'add' }, 700, 480],
      ['mix', { t: 35 }, 260, 1690],
      ['perlin', { scale: 40, details: 4, contrast: 50 }, 40, 2790],
      ['maprange', { outLo: 55, outHi: 95 }, 260, 1800],
      ['blend', { mode: 'multiply', opacity: 100 }, 480, 920],
      ['blend', { mode: 'normal', opacity: 28 }, 700, 590],
      ['math', { op: 'subtract' }, 1140, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 1580, 40],
      ['random', { lo: 17, hi: 33 }, 40, 2900],
      ['perlin', { scale: 30, details: 2 }, 40, 3010],
      ['maprange', { outLo: 0, outHi: 8 }, 260, 1910],
      ['math', { op: 'add' }, 480, 1030],
      ['scatter', { shape: 'dash', count: 220, '~count': '60,400', size: 14, vary: 70, turn: 12, fade: 40, clump: 30 }, 920, 370],
      ['maprange', { outLo: 2, outHi: 16 }, 480, 1140],
      ['light', { relief: 60, gloss: 30, shadow: 20 }, 1140, 260],
      ['gradmap', { stops: 3 }, 1360, 150],
      ['mix', { t: 40 }, 260, 2020],
      ['mix', { t: 45 }, 260, 2130],
      ['blend', { mode: 'normal', opacity: 85 }, 1800, 40],
      ['scatter', { shape: 'dot', count: 40, '~count': '3,90', size: 3, vary: 60, clump: 75, fade: 30 }, 1140, 370],
      ['maprange', { inLo: 0, inHi: 60, outLo: 100, outHi: 0 }, 480, 1250],
      ['math', { op: 'multiply' }, 920, 480],
      ['threshold', { at: 50, '~at': '20,80', soft: 0 }, 1360, 260],
      ['math', { op: 'multiply' }, 1580, 150],
      ['blend', { mode: 'normal', opacity: 90 }, 2020, 40],
      ['math', { op: 'subtract' }, 1580, 260],
      ['blend', { mode: 'normal', opacity: 90 }, 2240, 40],
      ['bloom', { species: 0, view: 55, '~view': '35,80', stage: 45, '~stage': '35,60', sheet: 100, stem: 100, jitter: 45 }, 260, 2240],
      ['random', { lo: 0, hi: 100 }, 40, 3120],
      ['bloom', { species: 99, view: 60, stage: 50, sheet: 100, stem: 100, jitter: 45, variant: 7 }, 260, 2350],
      ['maprange', { inLo: 25, inHi: 100, outLo: 0, outHi: 100 }, 480, 1360],
      ['math', { op: 'multiply' }, 920, 590],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 60, '~count': '6,140', size: 22, vary: 60, turn: 8, clump: 65, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16' }, 1140, 480],
      ['maprange', { inLo: 20, inHi: 100, outLo: 6, outHi: 100 }, 480, 1470],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 30, '~count': '0,90', size: 22, vary: 60, turn: 8, clump: 65, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 16' }, 1140, 590],
      ['maprange', { inLo: 20, inHi: 100, outLo: 6, outHi: 100 }, 480, 1580],
      ['blend', { mode: 'normal', opacity: 100 }, 2460, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2680, 40],
      ['scatter', { shape: 'dash', count: 70, '~count': '20,160', size: 70, '~size': '40,110', vary: 60, turn: 16, fade: 30, clump: 20, per: 'for the page' }, 700, 700],
      ['maprange', { inLo: 70, inHi: 100, outLo: 0, outHi: 100 }, 480, 1690],
      ['blur', { radius: 4 }, 920, 700],
      ['mix', { t: 40 }, 260, 2460],
      ['blend', { mode: 'normal', opacity: 85 }, 2900, 40],
      ['dial', {}, 40, 3230],
      ['math', { op: 'sine' }, 260, 2570],
      ['number', { value: 75 }, 40, 3340],
      ['math', { op: 'sine' }, 260, 2680],
      ['number', { value: 100 }, 40, 3450],
      ['math', { op: 'min' }, 260, 2790],
      ['ellipse', { size: 40, height: 100, soft: 100 }, 1140, 700],
      ['math', { op: 'multiply' }, 480, 1800],
      ['number', { value: 50 }, 40, 3560],
      ['math', { op: 'subtract' }, 480, 1910],
      ['math', { op: 'multiply' }, 700, 810],
      ['math', { op: 'add' }, 920, 810],
      ['math', { op: 'multiply' }, 480, 2020],
      ['math', { op: 'subtract' }, 480, 2130],
      ['math', { op: 'multiply' }, 700, 920],
      ['math', { op: 'add' }, 920, 920],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 0 }, 1360, 370],
      ['levels', { lo: 30, hi: 100, gamma: 30 }, 1580, 370],
      ['maprange', { inLo: 0, inHi: 80, outLo: 100, outHi: 30 }, 260, 2900],
      ['math', { op: 'multiply' }, 1800, 150],
      ['blend', { mode: 'screen', opacity: 45 }, 3120, 40],
      ['scatter', { shape: 'diamond', count: 60, '~count': '0,240', size: 5, vary: 70, turn: 30, clump: 40, fade: 20, per: 'for the page' }, 260, 3010],
      ['motionblur', { length: 6, '~length': '0,20', angle: 20 }, 480, 2240],
      ['mix', { t: 35 }, 260, 3120],
      ['blend', { mode: 'normal', opacity: 90 }, 3340, 40],
      ['surface', { name: 'Idyllic Meadow', ground: 'colour' }, 3560, 40],
      ['fairy', { chance: 18, size: 100, y0: 55, y1: 85 }, 3450, 160]],
    wires: [[17, 1, 18, 1], [19, 1, 18, 'outHi'], [16, 1, 21, 1], [18, 1, 21, 2], [21, 1, 20, 1], [5, 1, 20, 'at'],
      [16, 1, 22, 1], [5, 1, 22, 'lo'], [10, 1, 23, 1], [15, 1, 23, 2], [16, 1, 25, 1], [25, 1, 24, 1], [10, 1, 24, 2], [23, 1, 24, 3],
      [27, 1, 26, 'scale'], [26, 1, 28, 1], [29, 1, 28, 'length'], [28, 1, 30, 1],
      [6, 1, 30, 'at'], [30, 1, 31, 1], [16, 1, 33, 1], [33, 1, 32, 1], [10, 1, 34, 1], [15, 1, 34, 2], [34, 1, 32, 2], [15, 1, 35, 1],
      [10, 1, 35, 2], [35, 1, 32, 3], [24, 1, 36, 1], [32, 1, 36, 2], [31, 1, 36, 3], [22, 1, 37, 1], [11, 1, 38, 1], [10, 1, 38, 2], [38, 1, 37, 2],
      [11, 1, 39, 1], [12, 1, 39, 2], [39, 1, 37, 3], [12, 1, 37, 4], [40, 1, 41, 1], [43, 1, 42, 'freq'], [42, 1, 44, 1], [45, 1, 44, 2],
      [44, 1, 46, 1], [12, 1, 47, 1], [11, 1, 47, 2], [47, 1, 46, 2], [12, 1, 46, 3], [12, 1, 48, 1], [15, 1, 48, 2], [48, 1, 46, 4], [22, 1, 49, 1],
      [37, 1, 50, 1], [41, 1, 50, 2], [50, 1, 51, 1], [46, 1, 51, 2], [49, 1, 51, 3], [36, 1, 52, 1], [51, 1, 52, 2], [20, 1, 52, 3], [53, 1, 54, 1],
      [55, 1, 54, 'outHi'], [16, 1, 57, 1], [18, 1, 57, 2], [57, 1, 58, 1], [54, 1, 58, 2], [58, 1, 56, 1],
      [5, 1, 56, 'at'], [11, 1, 59, 1], [12, 1, 59, 2], [60, 1, 61, 1], [59, 1, 62, 1], [61, 1, 62, 2], [62, 1, 63, 1], [10, 1, 63, 2],
      [56, 1, 64, 1], [20, 1, 64, 2], [52, 1, 65, 1], [63, 1, 65, 2], [64, 1, 65, 3], [67, 1, 68, 1], [66, 1, 69, 1], [68, 1, 69, 2], [20, 1, 70, 2],
      [69, 1, 70, 3], [2, 1, 70, 'count'], [22, 1, 71, 1], [71, 1, 70, 'size'], [70, 2, 72, 1], [9, 1, 72, 2],
      [72, 1, 73, 1], [12, 1, 74, 1], [11, 1, 74, 2], [74, 1, 73, 2], [12, 1, 73, 3], [12, 1, 75, 1], [15, 1, 75, 2], [75, 1, 73, 4], [65, 1, 76, 1],
      [73, 1, 76, 2], [70, 1, 76, 3], [22, 1, 78, 1], [20, 1, 79, 1], [78, 1, 79, 2], [79, 1, 77, 2], [1, 1, 77, 'count'],
      [77, 3, 80, 1], [7, 1, 80, 'at'], [77, 1, 81, 1], [80, 1, 81, 2], [76, 1, 82, 1], [13, 1, 82, 2], [81, 1, 82, 3], [77, 1, 83, 1],
      [80, 1, 83, 2], [82, 1, 84, 1], [14, 1, 84, 2], [83, 1, 84, 3], [9, 1, 85, 1], [13, 1, 85, 2], [8, 1, 85, 'species'],
      [86, 1, 85, 'view'], [9, 1, 87, 1], [14, 1, 87, 2], [22, 1, 88, 1], [20, 1, 89, 1], [88, 1, 89, 2], [85, 1, 90, 1], [89, 1, 90, 2],
      [1, 1, 90, 'count'], [22, 1, 91, 1], [91, 1, 90, 'size'], [87, 1, 92, 1], [89, 1, 92, 2],
      [7, 1, 92, 'count'], [22, 1, 93, 1], [93, 1, 92, 'size'], [84, 1, 94, 1], [92, 4, 94, 2], [92, 1, 94, 3],
      [94, 1, 95, 1], [90, 4, 95, 2], [90, 1, 95, 3], [22, 1, 97, 1], [97, 1, 96, 2], [69, 1, 96, 3], [2, 1, 96, 'count'],
      [96, 1, 98, 1], [12, 1, 99, 1], [11, 1, 99, 2], [95, 1, 100, 1], [99, 1, 100, 2], [98, 1, 100, 3], [101, 1, 102, 1], [101, 1, 104, 1], [103, 1, 104, 2],
      [101, 2, 106, 1], [105, 1, 106, 2], [102, 1, 108, 1], [106, 1, 108, 2], [105, 1, 110, 1], [106, 1, 110, 2], [109, 1, 111, 1], [110, 1, 111, 2],
      [108, 1, 112, 1], [111, 1, 112, 2], [112, 1, 107, 'x'], [104, 1, 113, 1], [106, 1, 113, 2], [105, 1, 114, 1], [106, 1, 114, 2],
      [109, 1, 115, 1], [114, 1, 115, 2], [113, 1, 116, 1], [115, 1, 116, 2], [116, 1, 107, 'y'], [107, 2, 117, 1], [117, 1, 118, 1],
      [16, 1, 119, 1], [118, 1, 120, 1], [119, 1, 120, 2], [100, 1, 121, 1], [15, 1, 121, 2], [120, 1, 121, 3], [66, 1, 122, 3],
      [4, 1, 122, 'count'], [122, 1, 123, 1], [3, 1, 123, 'length'], [13, 1, 124, 1], [15, 1, 124, 2],
      [121, 1, 125, 1], [124, 1, 125, 2], [123, 1, 125, 3], [125, 1, 127, 1], [127, 1, 126, 1]] },
  macro: { label: 'Macro Bloom', div: 2, v: 5,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['camdial', {}, 40, 1030],
      ['hue', { slot: '1', name: 'Bokeh Hue' }, 40, 1140],
      ['hue', { slot: '2', name: 'Visitor Hue' }, 40, 1250],
      ['hue', { slot: '3', name: 'Petal Hue' }, 40, 1360],
      ['hue', { slot: '4', name: 'Center Hue' }, 40, 1470],
      ['hue', { slot: '5', name: 'Foliage Hue' }, 40, 1580],
      ['hue', { slot: '6', name: 'Key Light Hue' }, 40, 1690],
      ['math', { op: 'sine' }, 260, 40],
      ['number', { value: 25 }, 40, 1800],
      ['math', { op: 'sine' }, 260, 150],
      ['maprange', { outLo: 37, outHi: 63 }, 480, 40],
      ['maprange', { outLo: 62, outHi: 38 }, 480, 150],
      ['perlin', { scale: 4, '~scale': '2,7', details: 3, contrast: 55 }, 260, 260],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['blur', { radius: 6 }, 480, 260],
      ['gradmap', { stops: 3 }, 700, 40],
      ['mix', { t: 45 }, 260, 370],
      ['mix', { t: 45 }, 260, 480],
      ['bloom', { species: 27, view: 40, '~view': '10,85', stage: 45, '~stage': '20,85', sheet: 34, stem: 100, jitter: 60, variant: 5 }, 260, 590],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['random', { lo: 0, hi: 100 }, 40, 2130],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 3, '~count': '0,6', size: 60, '~size': '40,90', big: 300, vary: 50, turn: 30, clump: 30, fade: 0, layers: 'largest', per: 'for the page', sheet: 'a sheet of 4' }, 480, 370],
      ['random', { lo: 0, hi: 100 }, 40, 2240],
      ['random', { lo: 0, hi: 100 }, 40, 2350],
      ['blend', { mode: 'normal', opacity: 65 }, 700, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 920, 40],
      ['scatter', { shape: 'dot', count: 30, '~count': '0,90', size: 7, vary: 60, turn: 0, clump: 60, fade: 10, per: 'for the page' }, 260, 700],
      ['threshold', { at: 55, soft: 0 }, 480, 480],
      ['mix', { t: 30 }, 260, 810],
      ['math', { op: 'multiply' }, 700, 260],
      ['blend', { mode: 'screen', opacity: 100 }, 1140, 40],
      ['mix', { t: 25 }, 260, 920],
      ['number', { value: 100 }, 40, 2460],
      ['math', { op: 'subtract' }, 700, 370],
      ['math', { op: 'multiply' }, 920, 150],
      ['blend', { mode: 'screen', opacity: 100 }, 1360, 40],
      ['bloom', { species: 27, view: 25, '~view': '0,100', stage: 45, size: 110, '~size': '45,300', stem: 0, '~stem': '0,100', jitter: 40, x: 50, y: 50, lit: 100, turn: 0, '~turn': '0,100' }, 700, 480],
      ['random', { lo: 0, hi: 100 }, 40, 2570],
      ['maprange', { outLo: 8, outHi: 46 }, 260, 1030],
      ['threshold', { at: 30, soft: 20 }, 1140, 150],
      ['blur', { radius: 6 }, 920, 260],
      ['maprange', { outLo: 100, outHi: 40 }, 260, 1140],
      ['bloom', { species: 27, part: 100, size: 110, '~size': '45,300', x: 50, y: 50, lit: 100, visitor: 0, variant: 13 }, 1140, 260],
      ['mix', { t: 55 }, 260, 1250],
      ['random', { lo: 0, hi: 100 }, 40, 2680],
      ['math', { op: 'sine' }, 260, 1360],
      ['maprange', { outLo: 40, outHi: 60 }, 920, 370],
      ['math', { op: 'subtract' }, 700, 590],
      ['math', { op: 'add' }, 700, 700],
      ['math', { op: 'sine' }, 260, 1470],
      ['maprange', { outLo: 40, outHi: 60 }, 920, 480],
      ['math', { op: 'subtract' }, 700, 810],
      ['math', { op: 'add' }, 700, 920],
      ['threshold', { at: 90, soft: 0 }, 480, 590],
      ['random', { lo: 0, hi: 100 }, 40, 2790],
      ['math', { op: 'multiply' }, 1360, 150],
      ['math', { op: 'multiply' }, 1580, 40],
      ['maprange', { outLo: 100, outHi: 75 }, 260, 1580],
      ['bloom', { species: 27, part: 100, size: 110, '~size': '45,300', x: 50, y: 50, lit: 100, visitor: 0, variant: 31 }, 1140, 370],
      ['mix', { t: 55 }, 260, 1690],
      ['random', { lo: 0, hi: 100 }, 40, 2900],
      ['math', { op: 'sine' }, 260, 1800],
      ['maprange', { outLo: 40, outHi: 60 }, 920, 590],
      ['math', { op: 'subtract' }, 700, 1030],
      ['math', { op: 'add' }, 700, 1140],
      ['math', { op: 'sine' }, 260, 1910],
      ['maprange', { outLo: 40, outHi: 60 }, 920, 700],
      ['math', { op: 'subtract' }, 700, 1250],
      ['math', { op: 'add' }, 700, 1360],
      ['threshold', { at: 90, soft: 0 }, 480, 700],
      ['random', { lo: 0, hi: 100 }, 40, 3010],
      ['math', { op: 'multiply' }, 1360, 260],
      ['math', { op: 'multiply' }, 1580, 150],
      ['math', { op: 'multiply' }, 1800, 40],
      ['math', { op: 'max' }, 2020, 40],
      ['material', { relief: 120, gloss: 30, shine: 45, shadow: 50, occlusion: 45, ambient: 32, translucency: 50, '~translucency': '0,100', second: 55, secondTurn: 180, secondHeight: 120 }, 3120, 40],
      ['perlin', { scale: 70, '~scale': '45,110', details: 4, rough: 60, contrast: 40 }, 260, 2020],
      ['random', { lo: 0, hi: 100 }, 40, 3120],
      ['maprange', { outLo: 0, outHi: 8 }, 480, 810],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 0 }, 920, 810],
      ['math', { op: 'multiply' }, 1140, 480],
      ['blend', { mode: 'normal', opacity: 100 }, 1800, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 150],
      ['math', { op: 'subtract' }, 1800, 260],
      ['math', { op: 'multiply' }, 2020, 260],
      ['math', { op: 'multiply' }, 1800, 370],
      ['math', { op: 'add' }, 2240, 40],
      ['math', { op: 'subtract' }, 2020, 370],
      ['math', { op: 'multiply' }, 2460, 40],
      ['math', { op: 'multiply' }, 2020, 480],
      ['math', { op: 'add' }, 2680, 40],
      ['math', { op: 'multiply' }, 920, 920],
      ['math', { op: 'add' }, 1140, 590],
      ['math', { op: 'multiply' }, 1800, 480],
      ['math', { op: 'multiply' }, 2020, 590],
      ['math', { op: 'add' }, 2240, 150],
      ['math', { op: 'add' }, 2460, 150],
      ['math', { op: 'subtract' }, 1800, 590],
      ['math', { op: 'multiply' }, 2020, 700],
      ['math', { op: 'multiply' }, 1800, 700],
      ['math', { op: 'add' }, 2240, 260],
      ['math', { op: 'subtract' }, 2020, 810],
      ['math', { op: 'multiply' }, 2460, 260],
      ['math', { op: 'multiply' }, 2020, 920],
      ['math', { op: 'add' }, 2680, 150],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 0 }, 1360, 370],
      ['math', { op: 'subtract' }, 1800, 810],
      ['math', { op: 'multiply' }, 2020, 1030],
      ['math', { op: 'multiply' }, 1800, 920],
      ['math', { op: 'add' }, 2240, 370],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 0 }, 1360, 480],
      ['math', { op: 'subtract' }, 2020, 1140],
      ['math', { op: 'multiply' }, 2460, 370],
      ['math', { op: 'multiply' }, 2020, 1250],
      ['math', { op: 'add' }, 2680, 260],
      ['blend', { mode: 'multiply', opacity: 100 }, 2900, 40],
      ['math', { op: 'multiply' }, 2900, 150],
      ['blur', { radius: 1 }, 2460, 480],
      ['math', { op: 'max' }, 2240, 480],
      ['blend', { mode: 'normal', opacity: 100 }, 3340, 40],
      ['dial', {}, 40, 3230],
      ['math', { op: 'sine' }, 260, 2130],
      ['math', { op: 'sine' }, 260, 2240],
      ['scatter', { shape: 'dash', count: 1, '~count': '0,3', size: 160, '~size': '90,240', vary: 40, turn: 100, clump: 0, fade: 0, per: 'for the page' }, 260, 2350],
      ['random', { lo: 0, hi: 100 }, 40, 3340],
      ['random', { lo: 0, hi: 100 }, 40, 3450],
      ['bloom', { species: 27, part: 70, sheet: 34, stage: 40, jitter: 60, variant: 21 }, 260, 2460],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 3, '~count': '0,6', size: 80, '~size': '50,110', big: 300, vary: 50, turn: 100, clump: 50, fade: 0, per: 'for the page', sheet: 'a sheet of 4' }, 480, 920],
      ['random', { lo: 0, hi: 100 }, 40, 3560],
      ['mapswitch', { soft: 0 }, 920, 1030],
      ['random', { lo: 0, hi: 100 }, 40, 3670],
      ['number', { value: 0 }, 40, 3780],
      ['math', { op: 'max' }, 700, 1470],
      ['threshold', { at: 68, soft: 0 }, 260, 2570],
      ['random', { lo: 0, hi: 100 }, 40, 3890],
      ['math', { op: 'subtract' }, 480, 1030],
      ['offset', { x: 0, y: 0, '~x': '-7,7', '~y': '-7,7' }, 1140, 700],
      ['blur', { radius: 22 }, 1360, 590],
      ['math', { op: 'multiply' }, 1580, 260],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 50 }, 1800, 1030],
      ['blend', { mode: 'multiply', opacity: 100 }, 3560, 40],
      ['math', { op: 'multiply' }, 1140, 810],
      ['scatter', { shape: 'dot', count: 30, '~count': '0,160', size: 3, '~size': '2,6', vary: 80, clump: 60, fade: 10, per: 'for the page' }, 920, 1140],
      ['light', { relief: 90, gloss: 90, shadow: 40 }, 1140, 920],
      ['offset', { x: 0, y: 0, '~x': '-1.4,1.4', '~y': '-1.4,1.4' }, 1140, 1030],
      ['blur', { radius: 2 }, 1580, 370],
      ['math', { op: 'subtract' }, 1360, 700],
      ['edges', { strength: 100 }, 1140, 1140],
      ['math', { op: 'multiply' }, 1800, 1140],
      ['blend', { mode: 'screen', opacity: 75 }, 3780, 40],
      ['maprange', { inLo: 0, inHi: 40, outLo: 0, outHi: 60 }, 1360, 810],
      ['blend', { mode: 'multiply', opacity: 30 }, 4000, 40],
      ['mix', { t: 30 }, 260, 2680],
      ['maprange', { outLo: 0, outHi: 35 }, 1140, 1250],
      ['blend', { mode: 'multiply', opacity: 100 }, 4220, 40],
      ['math', { op: 'multiply' }, 1360, 920],
      ['blend', { mode: 'screen', opacity: 90 }, 4440, 40],
      ['blur', { radius: 10 }, 920, 1250],
      ['scatter', { shape: 'dot', count: 80, '~count': '0,260', size: 1.5, '~size': '1,3', vary: 70, clump: 85, fade: 30, per: 'for the page' }, 1360, 1030],
      ['maprange', { inLo: 0, inHi: 35, outLo: 0, outHi: 100 }, 1140, 1360],
      ['random', { lo: 0, hi: 100 }, 40, 4000],
      ['mix', { t: 55 }, 260, 2790],
      ['blend', { mode: 'normal', opacity: 85 }, 4660, 40],
      ['bloom', { species: 27, view: 20, '~view': '0,60', stage: 45, size: 260, '~size': '180,320', stem: 0, jitter: 50, x: 50, '~x': '0,100', y: 50, '~y': '0,100', variant: 9, lit: 0 }, 260, 2900],
      ['random', { lo: 0, hi: 100 }, 40, 4110],
      ['random', { lo: 0, hi: 100 }, 40, 4220],
      ['random', { lo: 0, hi: 100 }, 40, 4330],
      ['random', { lo: 0, hi: 100 }, 40, 4440],
      ['threshold', { at: 55, soft: 0 }, 260, 3010],
      ['random', { lo: 0, hi: 100 }, 40, 4550],
      ['math', { op: 'multiply' }, 480, 1140],
      ['shape', { form: 'vignette', size: 100, soft: 60 }, 40, 4660],
      ['maprange', { outLo: 100, outHi: 0 }, 260, 3120],
      ['math', { op: 'multiply' }, 700, 1580],
      ['blend', { mode: 'normal', opacity: 100 }, 4880, 40],
      ['mix', { t: 30 }, 260, 3230],
      ['blend', { mode: 'normal', opacity: 95 }, 5100, 40],
      ['math', { op: 'multiply' }, 1800, 1250],
      ['math', { op: 'add' }, 2020, 1360],
      ['maprange', { inLo: 0, inHi: 100, outLo: 42, outHi: 36 }, 2240, 590],
      ['number', { value: 78 }, 40, 4770],
      ['math', { op: 'subtract' }, 700, 1690],
      ['math', { op: 'multiply' }, 920, 1360],
      ['math', { op: 'multiply' }, 700, 1800],
      ['math', { op: 'add' }, 1140, 1470],
      ['math', { op: 'subtract' }, 2680, 370],
      ['math', { op: 'multiply' }, 2900, 260],
      ['math', { op: 'multiply' }, 2680, 480],
      ['math', { op: 'add' }, 3120, 150],
      ['number', { value: 4 }, 40, 4880],
      ['math', { op: 'subtract' }, 920, 1470],
      ['math', { op: 'multiply' }, 3340, 150],
      ['math', { op: 'multiply' }, 920, 1580],
      ['math', { op: 'add' }, 3560, 150],
      ['number', { value: 8 }, 40, 4990],
      ['math', { op: 'subtract' }, 1360, 1140],
      ['math', { op: 'multiply' }, 3780, 150],
      ['math', { op: 'multiply' }, 1360, 1250],
      ['math', { op: 'add' }, 4000, 150],
      ['blur', { radius: 2 }, 4440, 150],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 0 }, 4220, 150],
      ['material', { relief: 200, gloss: 0, shine: 0, shadow: 100, occlusion: 0, ambient: 0 }, 4660, 150],
      ['material', { relief: 200, gloss: 0, shine: 0, shadow: 0, occlusion: 0, ambient: 0 }, 4660, 260],
      ['math', { op: 'divide' }, 4880, 150],
      ['threshold', { at: 35, soft: 6 }, 4440, 260],
      ['math', { op: 'subtract' }, 4220, 260],
      ['math', { op: 'subtract' }, 5100, 150],
      ['math', { op: 'multiply' }, 5320, 40],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 42 }, 5540, 40],
      ['blend', { mode: 'multiply', opacity: 100 }, 5760, 40],
      ['lensblur', { focus: 40, '~focus': '18,62', aperture: 60, size: 110, blades: 0, highlights: 100 }, 5980, 40],
      ['surface', { name: 'Macro Bloom', ground: 'colour' }, 6200, 40]],
    wires: [[10, 1, 17, 1], [10, 1, 19, 1], [18, 1, 19, 2], [17, 1, 20, 1], [19, 1, 21, 1], [23, 1, 22, 'scale'], [22, 1, 24, 1],
      [24, 1, 25, 1], [15, 1, 26, 1], [14, 1, 26, 2], [26, 1, 25, 2], [15, 1, 25, 3], [15, 1, 27, 1], [11, 1, 27, 2], [27, 1, 25, 4], [9, 1, 28, 1],
      [13, 1, 28, 2], [14, 1, 28, 4], [15, 1, 28, 5], [1, 1, 28, 'species'], [29, 1, 28, 'view'],
      [30, 1, 28, 'stage'], [28, 1, 31, 1], [32, 1, 31, 'count'], [33, 1, 31, 'size'],
      [15, 1, 34, 1], [31, 4, 34, 2], [25, 1, 35, 1], [34, 1, 35, 2], [31, 1, 35, 3], [5, 1, 36, 'count'], [36, 3, 37, 1],
      [11, 1, 38, 1], [16, 1, 38, 2], [36, 1, 39, 1], [37, 1, 39, 2], [35, 1, 40, 1], [38, 1, 40, 2], [39, 1, 40, 3], [16, 1, 41, 1], [11, 1, 41, 2],
      [42, 1, 43, 1], [37, 1, 43, 2], [36, 1, 44, 1], [43, 1, 44, 2], [40, 1, 45, 1], [41, 1, 45, 2], [44, 1, 45, 3], [9, 1, 46, 1], [13, 1, 46, 2],
      [14, 1, 46, 4], [15, 1, 46, 5], [1, 1, 46, 'species'], [2, 1, 46, 'stage'],
      [10, 3, 46, 'size'], [10, 2, 46, 'view'], [10, 1, 46, 'turn'],
      [20, 1, 46, 'x'], [21, 1, 46, 'y'], [47, 1, 46, 'stem'], [10, 3, 48, 1], [46, 2, 50, 1],
      [50, 1, 49, 1], [8, 1, 51, 1], [9, 1, 52, 1], [12, 1, 52, 2], [12, 1, 53, 1], [16, 1, 53, 2], [53, 1, 52, 3], [14, 1, 52, 4], [15, 1, 52, 5],
      [10, 3, 52, 'size'], [54, 1, 55, 1], [55, 1, 56, 1], [20, 1, 57, 1], [48, 1, 57, 2], [57, 1, 56, 'outLo'],
      [20, 1, 58, 1], [48, 1, 58, 2], [58, 1, 56, 'outHi'], [56, 1, 52, 'x'], [54, 1, 59, 1], [18, 1, 59, 2],
      [59, 1, 60, 1], [21, 1, 61, 1], [48, 1, 61, 2], [61, 1, 60, 'outLo'], [21, 1, 62, 1], [48, 1, 62, 2],
      [62, 1, 60, 'outHi'], [60, 1, 52, 'y'], [64, 1, 63, 1], [51, 1, 63, 'at'],
      [52, 2, 65, 1], [63, 1, 65, 2], [65, 1, 66, 1], [49, 1, 66, 2], [8, 1, 67, 1], [9, 1, 68, 1], [12, 1, 68, 2], [12, 1, 69, 1], [16, 1, 69, 2],
      [69, 1, 68, 3], [14, 1, 68, 4], [15, 1, 68, 5], [10, 3, 68, 'size'], [70, 1, 71, 1], [71, 1, 72, 1], [20, 1, 73, 1], [48, 1, 73, 2],
      [73, 1, 72, 'outLo'], [20, 1, 74, 1], [48, 1, 74, 2], [74, 1, 72, 'outHi'],
      [72, 1, 68, 'x'], [70, 1, 75, 1], [18, 1, 75, 2], [75, 1, 76, 1], [21, 1, 77, 1], [48, 1, 77, 2],
      [77, 1, 76, 'outLo'], [21, 1, 78, 1], [48, 1, 78, 2], [78, 1, 76, 'outHi'],
      [76, 1, 68, 'y'], [80, 1, 79, 1], [67, 1, 79, 'at'], [68, 2, 81, 1], [79, 1, 81, 2], [81, 1, 82, 1],
      [49, 1, 82, 2], [82, 1, 83, 1], [63, 1, 83, 2], [66, 1, 84, 1], [83, 1, 84, 2], [87, 1, 86, 'scale'], [86, 1, 88, 1],
      [46, 4, 89, 1], [89, 1, 90, 1], [46, 2, 90, 2], [46, 1, 91, 1], [52, 1, 91, 2], [66, 1, 91, 3], [91, 1, 92, 1], [68, 1, 92, 2], [83, 1, 92, 3],
      [42, 1, 93, 1], [66, 1, 93, 2], [46, 8, 94, 1], [93, 1, 94, 2], [52, 8, 95, 1], [66, 1, 95, 2], [94, 1, 96, 1], [95, 1, 96, 2], [42, 1, 97, 1],
      [83, 1, 97, 2], [96, 1, 98, 1], [97, 1, 98, 2], [68, 8, 99, 1], [83, 1, 99, 2], [98, 1, 100, 1], [99, 1, 100, 2], [88, 1, 101, 1], [46, 2, 101, 2],
      [46, 3, 102, 1], [101, 1, 102, 2], [52, 3, 103, 1], [66, 1, 103, 2], [68, 3, 104, 1], [83, 1, 104, 2], [103, 1, 105, 1], [104, 1, 105, 2],
      [102, 1, 106, 1], [105, 1, 106, 2], [42, 1, 107, 1], [66, 1, 107, 2], [46, 7, 108, 1], [107, 1, 108, 2], [52, 7, 109, 1], [66, 1, 109, 2],
      [108, 1, 110, 1], [109, 1, 110, 2], [42, 1, 111, 1], [83, 1, 111, 2], [110, 1, 112, 1], [111, 1, 112, 2], [68, 7, 113, 1], [83, 1, 113, 2],
      [112, 1, 114, 1], [113, 1, 114, 2], [52, 4, 115, 1], [42, 1, 116, 1], [66, 1, 116, 2], [90, 1, 117, 1], [116, 1, 117, 2], [115, 1, 118, 1],
      [66, 1, 118, 2], [117, 1, 119, 1], [118, 1, 119, 2], [68, 4, 120, 1], [42, 1, 121, 1], [83, 1, 121, 2], [119, 1, 122, 1], [121, 1, 122, 2],
      [120, 1, 123, 1], [83, 1, 123, 2], [122, 1, 124, 1], [123, 1, 124, 2], [92, 1, 125, 1], [100, 1, 125, 2], [125, 1, 85, 1], [106, 1, 85, 2],
      [114, 1, 85, 3], [16, 1, 85, 6], [9, 1, 85, 7], [124, 1, 126, 1], [7, 1, 126, 2], [126, 1, 85, 'translucency'], [46, 2, 128, 1],
      [84, 1, 128, 2], [128, 1, 127, 1], [45, 1, 129, 1], [85, 1, 129, 2], [127, 1, 129, 3], [130, 3, 131, 1], [18, 1, 131, 2], [130, 3, 132, 1],
      [134, 1, 133, 'count'], [135, 1, 133, 'size'], [9, 1, 136, 1], [15, 1, 136, 5], [136, 1, 137, 1],
      [138, 1, 137, 'count'], [140, 1, 139, 1], [141, 1, 139, 2], [133, 1, 139, 3], [137, 1, 139, 4], [133, 1, 142, 1], [137, 1, 142, 2],
      [142, 1, 139, 5], [144, 1, 143, 1], [42, 1, 145, 1], [143, 1, 145, 2], [139, 1, 146, 1], [131, 1, 146, 'x'],
      [132, 1, 146, 'y'], [146, 1, 147, 1], [147, 1, 148, 1], [145, 1, 148, 2], [148, 1, 149, 1], [129, 1, 150, 1], [149, 1, 150, 2],
      [127, 1, 150, 3], [139, 1, 151, 1], [143, 1, 151, 2], [46, 2, 152, 2], [6, 1, 152, 'count'], [152, 2, 153, 1], [9, 1, 153, 2],
      [152, 1, 154, 1], [131, 1, 154, 'x'], [132, 1, 154, 'y'], [154, 1, 156, 1], [152, 1, 156, 2], [156, 1, 155, 1],
      [152, 1, 157, 1], [155, 1, 158, 1], [46, 2, 158, 2], [150, 1, 159, 1], [16, 1, 159, 2], [158, 1, 159, 3], [157, 1, 160, 1], [159, 1, 161, 1],
      [14, 1, 161, 2], [160, 1, 161, 3], [13, 1, 162, 1], [15, 1, 162, 2], [152, 1, 163, 1], [161, 1, 164, 1], [162, 1, 164, 2], [163, 1, 164, 3],
      [153, 2, 165, 1], [152, 1, 165, 2], [164, 1, 166, 1], [16, 1, 166, 2], [165, 1, 166, 3], [46, 5, 167, 1], [167, 1, 169, 1], [169, 1, 168, 2],
      [170, 1, 168, 'count'], [14, 1, 171, 1], [16, 1, 171, 2], [166, 1, 172, 1], [171, 1, 172, 2], [168, 1, 172, 3], [9, 1, 173, 1],
      [13, 1, 173, 2], [14, 1, 173, 4], [15, 1, 173, 5], [1, 1, 173, 'species'], [174, 1, 173, 'view'],
      [175, 1, 173, 'size'], [176, 1, 173, 'x'], [177, 1, 173, 'y'], [179, 1, 178, 1],
      [173, 2, 180, 1], [178, 1, 180, 2], [181, 1, 182, 1], [180, 1, 183, 1], [182, 1, 183, 2], [172, 1, 184, 1], [173, 1, 184, 2], [183, 1, 184, 3],
      [15, 1, 185, 1], [14, 1, 185, 2], [184, 1, 186, 1], [185, 1, 186, 2], [151, 1, 186, 3], [52, 3, 187, 1], [66, 1, 187, 2], [46, 3, 188, 1],
      [187, 1, 188, 2], [188, 1, 189, 1], [42, 1, 191, 1], [31, 1, 191, 2], [42, 1, 192, 1], [191, 1, 192, 2], [190, 1, 193, 1], [31, 1, 193, 2],
      [192, 1, 194, 1], [193, 1, 194, 2], [42, 1, 195, 1], [127, 1, 195, 2], [194, 1, 196, 1], [195, 1, 196, 2], [189, 1, 197, 1], [127, 1, 197, 2],
      [196, 1, 198, 1], [197, 1, 198, 2], [42, 1, 200, 1], [183, 1, 200, 2], [198, 1, 201, 1], [200, 1, 201, 2], [199, 1, 202, 1], [183, 1, 202, 2],
      [201, 1, 203, 1], [202, 1, 203, 2], [42, 1, 205, 1], [151, 1, 205, 2], [203, 1, 206, 1], [205, 1, 206, 2], [204, 1, 207, 1], [151, 1, 207, 2],
      [206, 1, 208, 1], [207, 1, 208, 2], [208, 1, 210, 1], [210, 1, 209, 1], [42, 1, 211, 1], [209, 1, 211, 2], [9, 1, 211, 7], [42, 1, 212, 1],
      [209, 1, 212, 2], [9, 1, 212, 7], [211, 2, 213, 1], [212, 2, 213, 2], [42, 1, 215, 1], [208, 1, 215, 2], [215, 1, 214, 1], [42, 1, 216, 1],
      [213, 1, 216, 2], [216, 1, 217, 1], [214, 1, 217, 2], [217, 1, 218, 1], [186, 1, 219, 1], [218, 1, 219, 2], [219, 1, 220, 1], [208, 1, 220, 2],
      [3, 1, 220, 'aperture'], [4, 1, 220, 'focus'], [220, 1, 221, 1]] },
  ditsy: { label: 'Ditsy Print', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Ground Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Flower Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Second Flower Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Third Flower Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Center Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Sprig Hue' }, 40, 1580],
      ['canvasweave', { pitch: 70, '~pitch': '45,120' }, 260, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1690],
      ['maprange', { outLo: 92, outHi: 100, '~outLo': '100,72' }, 480, 40],
      ['blend', { mode: 'multiply', opacity: 100 }, 700, 40],
      ['bloom', { species: 98, view: 0, flat: 100, stage: 50, '~stage': '30,65', sheet: 100, stem: 0, jitter: 55, variant: 1 }, 260, 150],
      ['random', { lo: 0, hi: 100 }, 40, 1800],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 160, '~count': '10,350', size: 26, '~size': '12.0,48.0', vary: 35, turn: 70, clump: 30, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 150],
      ['bloom', { species: 98, view: 0, flat: 100, stage: 50, '~stage': '30,65', sheet: 100, stem: 0, jitter: 55, variant: 2 }, 260, 260],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 160, '~count': '6,210', size: 26, '~size': '12.0,48.0', vary: 35, turn: 70, clump: 30, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 260],
      ['bloom', { species: 98, view: 0, flat: 100, stage: 50, '~stage': '30,65', sheet: 100, stem: 0, jitter: 55, variant: 3 }, 260, 370],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 160, '~count': '4,140', size: 26, '~size': '12.0,48.0', vary: 35, turn: 70, clump: 30, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 370],
      ['threshold', { at: 33, soft: 0 }, 260, 480],
      ['threshold', { at: 66, soft: 0 }, 260, 590],
      ['bloom', { species: 0, part: 70, sheet: 100, stage: 40, jitter: 50, variant: 4 }, 260, 700],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 80, '~count': '0,300', size: 20, '~size': '10,36', vary: 40, turn: 100, clump: 30, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 480],
      ['blend', { mode: 'normal', opacity: 100 }, 920, 40],
      ['math', { op: 'multiply' }, 700, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 1140, 40],
      ['math', { op: 'multiply' }, 700, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 1360, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 1580, 40],
      ['blend', { mode: 'multiply', opacity: 70 }, 1800, 40],
      ['surface', { name: 'Ditsy Print', ground: 'colour' }, 2020, 40]],
    wires: [[17, 1, 16, 'pitch'], [16, 1, 18, 1], [5, 1, 18, 'outLo'], [10, 1, 19, 1], [18, 1, 19, 2],
      [9, 1, 20, 1], [11, 1, 20, 2], [11, 1, 20, 3], [14, 1, 20, 4], [15, 1, 20, 5], [8, 1, 20, 'species'],
      [21, 1, 20, 'stage'], [20, 1, 22, 1], [1, 1, 22, 'count'], [2, 1, 22, 'size'],
      [6, 1, 22, 'clump'], [7, 1, 22, 'turn'], [9, 1, 23, 1], [12, 1, 23, 2], [12, 1, 23, 3], [14, 1, 23, 4],
      [15, 1, 23, 5], [8, 1, 23, 'species'], [24, 1, 23, 'stage'], [23, 1, 25, 1],
      [1, 1, 25, 'count'], [2, 1, 25, 'size'], [6, 1, 25, 'clump'],
      [7, 1, 25, 'turn'], [9, 1, 26, 1], [13, 1, 26, 2], [13, 1, 26, 3], [14, 1, 26, 4], [15, 1, 26, 5],
      [8, 1, 26, 'species'], [27, 1, 26, 'stage'], [26, 1, 28, 1], [1, 1, 28, 'count'],
      [2, 1, 28, 'size'], [6, 1, 28, 'clump'], [7, 1, 28, 'turn'], [4, 1, 29, 1],
      [4, 1, 30, 1], [9, 1, 31, 1], [15, 1, 31, 5], [31, 1, 32, 1], [3, 1, 32, 'count'], [2, 1, 32, 'size'],
      [6, 1, 32, 'clump'], [19, 1, 33, 1], [32, 4, 33, 2], [32, 1, 33, 3], [28, 1, 34, 1], [30, 1, 34, 2], [33, 1, 35, 1],
      [28, 4, 35, 2], [34, 1, 35, 3], [25, 1, 36, 1], [29, 1, 36, 2], [35, 1, 37, 1], [25, 4, 37, 2], [36, 1, 37, 3], [37, 1, 38, 1], [22, 4, 38, 2],
      [22, 1, 38, 3], [38, 1, 39, 1], [18, 1, 39, 2], [39, 1, 40, 1]] },
  botline: { label: 'Botanical Line', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['dial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Paper Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Ink Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Petal Wash Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Center Wash Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Leaf Wash Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Second Ink Hue' }, 40, 1580],
      ['perlin', { scale: 420, details: 4, rough: 60, contrast: 20 }, 40, 1690],
      ['maprange', { outLo: 97, outHi: 100, '~outLo': '100,90' }, 260, 40],
      ['blend', { mode: 'multiply', opacity: 100 }, 480, 40],
      ['bloom', { species: 98, view: 70, '~view': '45,90', stage: 45, '~stage': '20,75', sheet: 34, stem: 100, jitter: 45, variant: 6 }, 260, 150],
      ['random', { lo: 0, hi: 100 }, 40, 1800],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 4, '~count': '1,14', size: 60, '~size': '30,95', big: 300, vary: 35, turn: 25, '~turn': '0,60', clump: 20, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 4' }, 480, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['edges', { strength: 100 }, 700, 40],
      ['edges', { strength: 100 }, 700, 150],
      ['maprange', { inLo: 0, inHi: 60, outLo: 0, outHi: 60, '~outHi': '0,100' }, 920, 40],
      ['maprange', { inLo: 0, inHi: 25, outLo: 0, outHi: 100 }, 920, 150],
      ['math', { op: 'max' }, 1140, 40],
      ['blur', { radius: 1, '~radius': '0,3' }, 1360, 40],
      ['threshold', { at: 30, '~at': '45,12', soft: 25 }, 1580, 40],
      ['offset', { x: 0, y: 0, '~x': '0,5', '~y': '0,4' }, 700, 260],
      ['blur', { radius: 3 }, 920, 260],
      ['maprange', { outLo: 0, outHi: 40, '~outHi': '0,90' }, 1140, 150],
      ['blend', { mode: 'multiply', opacity: 100 }, 1360, 150],
      ['splithsb', {}, 700, 370],
      ['threshold', { at: 22, soft: 6 }, 1360, 260],
      ['maprange', { inLo: 20, inHi: 45, outLo: 0, outHi: 100 }, 920, 370],
      ['maprange', { inLo: 15, inHi: 40, outLo: 0, outHi: 100 }, 920, 480],
      ['math', { op: 'multiply' }, 1140, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 1800, 40],
      ['math', { op: 'multiply' }, 1800, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 40],
      ['surface', { name: 'Botanical Line', ground: 'colour' }, 2240, 40]],
    wires: [[16, 1, 17, 1], [7, 1, 17, 'outLo'], [10, 1, 18, 1], [17, 1, 18, 2], [9, 1, 19, 1], [12, 1, 19, 2], [12, 1, 19, 3],
      [13, 1, 19, 4], [14, 1, 19, 5], [8, 1, 19, 'species'], [20, 1, 19, 'view'],
      [21, 1, 19, 'stage'], [19, 1, 22, 1], [1, 1, 22, 'count'], [2, 1, 22, 'size'],
      [23, 1, 22, 'turn'], [22, 1, 24, 1], [22, 4, 25, 1], [25, 1, 26, 1], [4, 1, 26, 'outHi'], [24, 1, 27, 1],
      [27, 1, 28, 1], [26, 1, 28, 2], [28, 1, 29, 1], [3, 1, 29, 'radius'], [29, 1, 30, 1], [3, 1, 30, 'at'],
      [22, 1, 31, 1], [6, 1, 31, 'x'], [6, 1, 31, 'y'], [31, 1, 32, 1], [32, 1, 33, 1],
      [5, 1, 33, 'outHi'], [18, 1, 34, 1], [22, 4, 34, 2], [33, 1, 34, 3], [22, 4, 35, 1], [35, 1, 37, 1], [35, 2, 38, 1],
      [37, 1, 39, 1], [38, 1, 39, 2], [39, 1, 36, 1], [34, 1, 40, 1], [11, 1, 40, 2], [30, 1, 40, 3], [30, 1, 41, 1], [36, 1, 41, 2], [40, 1, 42, 1],
      [15, 1, 42, 2], [41, 1, 42, 3], [42, 1, 43, 1]] },
});

packIn('flora');
