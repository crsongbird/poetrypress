
/* ==== stepsGenerative.js ==== */
const GEN_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const genClamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const genSeed = (E, n) => ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;



const genDial = (E, n, port, light = true) => { const v = E.input(n, port), deg = typeof v === 'number' ? v*360 : (E.ctx.light ?? 315), a = (deg - 90)*Math.PI/180, k = light ? -1 : 1;
  return { deg, x: k*Math.cos(a), y: k*Math.sin(a) }; };







function genLichtenberg(aspX, aspY, o){
  const G = 240, h = 1/G, gx = Math.round(G*aspX), gy = Math.round(G*aspY);
  const poles = Math.max(1, Math.min(3, o.poles)), eta = o.eta, target = o.count;

  const cx = aspX/2, cy = aspY/2, rad = Math.min(aspX, aspY)*0.46, P = [];
  for(let k = 0; k < poles; k++){ const a = Math.atan2(o.dy, o.dx) + k*Math.PI*2/poles;
    const R = poles === 1 ? rad*0.15 : rad;
    P.push([Math.round((cx + Math.cos(a)*R)/h), Math.round((cy + Math.sin(a)*R)/h)]); }

  const X = [], Y = [], JX = [], JY = [], par = [], tree = [], occ = new Uint8Array(gx*gy);
  const cand = new Map();
  const R1 = 0.5;
  const addCharge = (ix, iy, t, p) => {
    const id = X.length; X.push(ix); Y.push(iy); JX.push((Math.random() - 0.5)*0.7); JY.push((Math.random() - 0.5)*0.7); par.push(p); tree.push(t);
    occ[iy*gx + ix] = 1; cand.delete(iy*gx + ix);

    for(const c of cand.values()){ const dx = c.x - ix, dy = c.y - iy, r = Math.sqrt(dx*dx + dy*dy); c.s[t] += 1 - R1/Math.max(R1, r); }

    for(let j = -1; j <= 1; j++) for(let i = -1; i <= 1; i++){ if(!i && !j) continue; const x = ix + i, y = iy + j;
      if(x < 1 || y < 1 || x >= gx - 1 || y >= gy - 1 || occ[y*gx + x]) continue; const k = y*gx + x; if(cand.has(k)) continue;
      const s = new Float64Array(poles); for(let q = 0; q < X.length; q++){ const dx = x - X[q], dy = y - Y[q], r = Math.sqrt(dx*dx + dy*dy); s[tree[q]] += 1 - R1/Math.max(R1, r); }
      cand.set(k, { x, y, s, t, p: id }); }
    return id;
  };
  const count = new Array(poles).fill(0);
  P.forEach((p, t) => { addCharge(Math.min(gx - 2, Math.max(1, p[0])), Math.min(gy - 2, Math.max(1, p[1])), t, -1); count[t]++; });

  const ga = o.grain, gcx = 1, gcy = 0;
  let turn = 0;
  for(let step = poles; step < target; step++){
    const t = turn; turn = (turn + 1) % poles;



    const list = []; let lo = Infinity, hi = -Infinity, alo = Infinity, ahi = -Infinity;
    for(const c of cand.values()){ if(c.t !== t) continue;
      const phi = c.s[t]/Math.max(1, count[t]); let att = 0;
      if(poles > 1){ let dm = Infinity; for(let q = 0; q < poles; q++) if(q !== t){ const d2 = Math.hypot(c.x - P[q][0], c.y - P[q][1]); if(d2 < dm) dm = d2; } att = -dm; }
      list.push([c, phi, att]); if(phi < lo) lo = phi; if(phi > hi) hi = phi; if(att < alo) alo = att; if(att > ahi) ahi = att; }
    if(!list.length) break;
    let tot = 0; const w = new Float64Array(list.length), pull = poles > 1 ? 0.62 : 0;
    for(let i = 0; i < list.length; i++){ const c = list[i][0], pn = (1 - pull)*(list[i][1] - lo)/Math.max(1e-9, hi - lo) + pull*(list[i][2] - alo)/Math.max(1e-9, ahi - alo);
      let g = 1; if(ga > 0){ const dx = c.x - X[c.p], dy = c.y - Y[c.p], m = Math.hypot(dx, dy) || 1; g = 1 + ga*2.5*Math.abs((dx*gcx + dy*gcy)/m); }
      w[i] = Math.pow(pn, eta)*g; tot += w[i]; }
    let r = Math.random()*tot, pick = list.length - 1; for(let i = 0; i < list.length; i++){ r -= w[i]; if(r <= 0){ pick = i; break; } }
    const c = list[pick][0]; addCharge(c.x, c.y, t, c.p); count[t]++;
  }

  const n = X.length, desc = new Float64Array(n).fill(1);
  for(let i = n - 1; i >= 0; i--) if(par[i] >= 0) desc[par[i]] += desc[i];
  const zoom = o.zoom || 1, off = o.offset || 0, sx = cx + o.dx*off*aspX*0.45, sy = cy + o.dy*off*aspY*0.45;
  const camX = v => zoom === 1 && !off ? v : sx + (v - cx)*zoom, camY = v => zoom === 1 && !off ? v : sy + (v - cy)*zoom;
  const segs = [];
  for(let i = 0; i < n; i++){ const p = par[i]; if(p < 0) continue;
    segs.push([camX((X[p] + JX[p])*h), camY((Y[p] + JY[p])*h), camX((X[i] + JX[i])*h), camY((Y[i] + JY[i])*h), desc[i]]); }
  return { segs, n };
}










function genRaindrops(ww, wh, unit, o){
  const N = ww*wh, H = new Float32Array(N), S = new Float32Array(N), D = new Float32Array(N);
  const lam = 0.012*o.size, packets = 2.5, Rmax = lam*(6 + 22*o.spread), reach = Rmax + lam*(packets + 1.5), C = Math.max(0.01, reach/2);
  const density = 20 + 520*o.rain, perCell = density*C*C, fresh = o.splash > 0 ? 0.015 + 0.05*o.splash : 0, salt = o.salt >>> 0;
  const hash = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647) ^ salt; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
  const cells = new Map();
  const dropsIn = (cx, cy) => { const key = cx*73856093 ^ cy*19349663; let L = cells.get(key); if(L) return L; L = [];
    const n = Math.floor(perCell + hash(cx, cy, 0));
    for(let k = 1; k <= n; k++){

      const a = Math.pow(hash(cx, cy, k*7 + 1), 0.7 + (1 - o.spread)*1.6), l = lam*(0.8 + 0.4*hash(cx, cy, k*7 + 2))*(1 + 0.7*a);
      L.push({ x: (cx + hash(cx, cy, k*7 + 3))*C, y: (cy + hash(cx, cy, k*7 + 4))*C, a, l, R: a*Rmax, amp: Math.pow(1 - a, 1.3)/Math.sqrt(1 + a*Rmax/lam),
        splash: a < fresh, turn: hash(cx, cy, k*7 + 5)*6.283 }); }
    cells.set(key, L); return L; };
  const t = Math.max(0, Math.min(0.9, o.tilt)), zFar = 1/(1 - t), aspX = ww/unit, aspY = wh/unit;

  const Z = new Float32Array(wh), GY = new Float32Array(wh), FT = new Float32Array(wh);
  for(let y = 0; y < wh; y++){ const v = (y + 0.5)/wh, z = t > 1e-4 ? 1/(1 - t + t*v) : 1; Z[y] = z; GY[y] = (t > 1e-4 ? 1 - (z - 1)/t : v)*aspY; FT[y] = z*z/unit;
    const dist = t > 1e-4 ? (z - 1)/(zFar - 1) : 0; D.fill(dist, y*ww, y*ww + ww); }

  const rowOf = gy => { if(t <= 1e-4) return gy/aspY*wh - 0.5; const G = 1 - gy/aspY, v = (1 - G + G*t)/(1 + G*t); return v*wh - 0.5; };
  const h = new Float32Array(N);

  const gx0 = (0.5 - 0.5*zFar)*aspX - reach, gx1 = (0.5 + 0.5*zFar)*aspX + reach, gy0 = Math.min(GY[0], GY[wh - 1]) - reach, gy1 = Math.max(GY[0], GY[wh - 1]) + reach;
  for(let cy = Math.floor(gy0/C); cy <= Math.floor(gy1/C); cy++) for(let cx = Math.floor(gx0/C); cx <= Math.floor(gx1/C); cx++) for(const d of dropsIn(cx, cy)){
    const r0 = lam*0.7*(1 + d.a*12), rout = Math.max(d.R + d.l*1.5, d.splash ? r0*2.4 : 0), rin = d.splash ? 0 : Math.max(0, d.R - d.l*packets);
    const ya = Math.max(0, Math.floor(Math.min(rowOf(d.y - rout), rowOf(d.y + rout)))), yb = Math.min(wh - 1, Math.ceil(Math.max(rowOf(d.y - rout), rowOf(d.y + rout))));
    if(ya > yb) continue;

    const mid = Math.max(0, Math.min(wh - 1, Math.round(rowOf(d.y))));
    if(!d.splash && d.l/FT[mid] < 1.2) continue;
    for(let y = ya; y <= yb; y++){
      const dy = GY[y] - d.y, dy2 = dy*dy; if(dy2 > rout*rout) continue;
      const xo = Math.sqrt(rout*rout - dy2), xi = dy2 < rin*rin ? Math.sqrt(rin*rin - dy2) : 0, z = Z[y], foot = FT[y], row = y*ww;
      const toPx = gx => ((gx/aspX - 0.5)/z + 0.5)*ww - 0.5;
      for(const [a0, a1] of xi > 0 ? [[d.x - xo, d.x - xi], [d.x + xi, d.x + xo]] : [[d.x - xo, d.x + xo]]){
        const xa = Math.max(0, Math.floor(toPx(a0))), xb = Math.min(ww - 1, Math.ceil(toPx(a1)));
        for(let x = xa; x <= xb; x++){
          const gx = (0.5 + ((x + 0.5)/ww - 0.5)*z)*aspX, dx = gx - d.x, r = Math.sqrt(dx*dx + dy2), w = (d.R - r)/d.l, q = row + x;
          if(w > -1 && w < packets){

            const sharp = Math.max(0, Math.min(1, (d.l/foot - 1.2)/2)), e = Math.sin(Math.PI*(w + 1)/(packets + 1));
            h[q] += 1.6*d.amp*sharp*e*e*Math.sin(6.283*w); }
          if(d.splash){

            const cr = (r - r0)/(lam*0.18);
            if(r < r0) h[q] -= 0.6*(1 - r/r0)*(1 - r/r0);
            if(cr > -3 && cr < 3){ const g = Math.exp(-cr*cr); h[q] += 0.5*g; if(g > S[q]) S[q] = g; }
            for(let k = 0; k < 6; k++){ const ang = d.turn + k*1.047, rr = r0*1.9, ox = d.x + Math.cos(ang)*rr, oy = d.y + Math.sin(ang)*rr*0.9, dd = Math.hypot(gx - ox, GY[y] - oy)/(lam*0.14);
              if(dd < 3){ const g = Math.exp(-dd*dd); if(g > S[q]) S[q] = g; h[q] += 0.3*g; } } }
        }
      }
    }
  }
  for(let q = 0; q < N; q++){ const v = h[q]; H[q] = 0.5 + 0.22*v/(1 + 0.45*Math.abs(v)); S[q] = Math.min(1, S[q]*(0.4 + o.splash*0.6)); }
  return [H, S, D];
}


function genWood(ww, wh, unit, o){
  const N = ww*wh, pic = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, H = new Float32Array(N);
  const warp = makeNoiseGrid(9, 9), fib = makeNoiseGrid(64, 12), fig = makeNoiseGrid(6, 6), knot = makeNoiseGrid(5, 5);
  const pithY = -0.22 - Math.random()*0.35, pithX = 0.2 + Math.random()*0.6, rings = 34*o.rings + 8, L = o.light, D = o.dark;
  const cam = o.cam || null, ex = 9 - 4*o.figure, lateMean = 1/(ex + 1);
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    let u = x/unit, v = y/unit, ringK = 1, fibK = 1;
    const i = y*ww + x;
    if(cam){ const g = cam.toGround((x + 0.5)/unit, (y + 0.5)/unit); if(!g) continue; u = g[0]; v = g[1];

      const foot = g[3]/unit; ringK = genClamp((1/rings/foot - 1.5)/2.5); fibK = genClamp((Math.min(ww/unit/63, wh/unit/11)/foot - 1)/2); }
    const wv = sampleNoiseGrid(warp, 9, 9, u/(ww/unit)*8, v/(wh/unit)*8) - 0.5;


    const dv = v >= 0 ? v - pithY : -pithY*Math.exp(v/-pithY);
    const r = Math.hypot((u - pithX*ww/unit)*0.8, dv) + wv*0.05*o.figure + (sampleNoiseGrid(fig, 6, 6, u*2, v*2) - 0.5)*0.025*o.figure;
    const f = r*rings, q = f - Math.floor(f);

    const late = ringK === 1 ? Math.pow(q, ex) : lateMean + (Math.pow(q, ex) - lateMean)*ringK;
    const fb = sampleNoiseGrid(fib, 64, 12, u/(ww/unit)*63, v/(wh/unit)*11), fibre = fibK === 1 ? fb : 0.5 + (fb - 0.5)*fibK, pore = sampleNoiseGrid(knot, 5, 5, u*1.3, v*1.3);
    const tone = genClamp(0.1 + late*0.62 + (fibre - 0.5)*0.42 + (pore - 0.5)*0.18);
    pic.r[i] = L[0] + (D[0] - L[0])*tone; pic.g[i] = L[1] + (D[1] - L[1])*tone; pic.b[i] = L[2] + (D[2] - L[2])*tone;
    H[i] = 0.55 - late*0.05 + (fibre - 0.5)*0.05;
  }
  return [pic, H];
}



function genGrowth(aspX, aspY, o){
  const d = 0.0065*o.fold, R = d*2.6, maxEdge = d*1.15, cap = Math.round(1000 + 5200*o.growth), iters = Math.round(120 + 720*o.growth);
  const loops = [];
  const seeds = Math.max(1, Math.round(o.seeds));
  for(let s = 0; s < seeds; s++){
    const cx = aspX*(seeds === 1 ? 0.5 : 0.18 + Math.random()*0.64), cy = aspY*(seeds === 1 ? 0.5 : 0.18 + Math.random()*0.64), r0 = 0.02 + Math.random()*0.02, k = 24;
    const L = []; for(let i = 0; i < k; i++){ const a = i/k*Math.PI*2; L.push([cx + Math.cos(a)*r0, cy + Math.sin(a)*r0, 0]); } loops.push(L); }
  const sun = o.sun, sunK = o.photo;
  const cell = R, gw = Math.ceil(aspX/cell) + 1, gh = Math.ceil(aspY/cell) + 1;
  for(let it = 1; it <= iters; it++){
    let total = 0; for(const L of loops) total += L.length;

    const head = new Int32Array(gw*gh).fill(-1), next = new Int32Array(total), PX = new Float64Array(total), PY = new Float64Array(total);
    let q = 0; for(const L of loops) for(const p of L){ PX[q] = p[0]; PY[q] = p[1]; const c = Math.min(gh - 1, Math.max(0, p[1]/cell|0))*gw + Math.min(gw - 1, Math.max(0, p[0]/cell|0)); next[q] = head[c]; head[c] = q; q++; }
    q = 0;
    for(const L of loops){ const m = L.length, NX = new Float64Array(m), NY = new Float64Array(m);
      for(let i = 0; i < m; i++, q++){
        const p = L[i], a = L[(i - 1 + m) % m], b = L[(i + 1) % m];

        let fx = ((a[0] + b[0])/2 - p[0])*0.35, fy = ((a[1] + b[1])/2 - p[1])*0.35;
        const ci = p[0]/cell|0, cj = p[1]/cell|0;
        for(let j = cj - 1; j <= cj + 1; j++){ if(j < 0 || j >= gh) continue; for(let k2 = ci - 1; k2 <= ci + 1; k2++){ if(k2 < 0 || k2 >= gw) continue;
          for(let z = head[j*gw + k2]; z >= 0; z = next[z]){ if(z === q) continue; const dx = p[0] - PX[z], dy = p[1] - PY[z], dd = dx*dx + dy*dy;
            if(dd < R*R && dd > 1e-12){ const dl = Math.sqrt(dd), f = (R - dl)/R*0.5*d/dl; fx += dx*f; fy += dy*f; } } } }
        NX[i] = Math.min(aspX - 0.01, Math.max(0.01, p[0] + fx)); NY[i] = Math.min(aspY - 0.01, Math.max(0.01, p[1] + fy));
      }
      for(let i = 0; i < m; i++){ L[i][0] = NX[i]; L[i][1] = NY[i]; }
    }
    if(total >= cap) continue;

    for(let li = 0; li < loops.length; li++){ const L = loops[li], out = [];
      for(let i = 0; i < L.length; i++){ const p = L[i], b = L[(i + 1) % L.length]; out.push(p);
        const dx = b[0] - p[0], dy = b[1] - p[1], len = Math.hypot(dx, dy);
        let grow = len > maxEdge;
        if(!grow && Math.random() < 0.012){ const nx = dy/(len || 1), ny = -dx/(len || 1), face = nx*sun.x + ny*sun.y; grow = Math.random() < 0.5 + 0.5*sunK*face; }
        if(grow) out.push([(p[0] + b[0])/2, (p[1] + b[1])/2, it]); }
      loops[li] = out; }
  }
  return { loops, iters };
}









function genKnot(o){



  const n = Math.max(2, Math.round(o.cells)), shape = o.shape;
  const inShape = (u, v) => { const a = Math.abs(u), b = Math.abs(v);
    if(shape === 0) return u*u + v*v <= 1.0;
    if(shape === 1) return a <= 0.9 && b <= 0.9;
    if(shape === 2) return a + b <= 1.1;
    if(shape === 3) return (a <= 0.34 && b <= 1) || (b <= 0.34 && a <= 1);
    if(shape === 4){ const q = 0.46; return Math.hypot(a - q, v) <= 0.5 || Math.hypot(u, b - q) <= 0.5 || (a <= 0.42 && b <= 0.42); }
    return a <= o.aspX && b <= o.aspY;
  };
  const R = n*2, span = shape === 5 ? Math.ceil(n*Math.max(o.aspX, o.aspY)) + 1 : n + 1;
  const cells = new Set(), ck = (x, y) => x + ',' + y;


  for(let b = -span; b < span; b++) for(let a = -span; a < span; a++){ const x = 2*a + 1, y = 2*b + 1; if(inShape(x/R, y/R) && !(o.hole && o.hole(x, y))) cells.add(ck(x, y)); }
  const cell = (x, y) => cells.has(ck(x, y));
  const hsh = (a, b, k) => { const t = Math.sin(a*127.1 + b*311.7 + k*74.7 + o.salt*13.37)*43758.5453; return t - Math.floor(t); };

  const pieces = [], seen = new Set();
  const end = (c, dx, dy) => [c[0] + dx*0.5, c[1] + dy*0.5];
  for(const k of cells){ const [cx, cy] = k.split(',').map(Number);
    for(const [ex, ey] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]){
      const kk = ck(ex, ey); if(seen.has(kk)) continue; seen.add(kk);
      const upright = (ex & 1) === 0, c = [ex, ey];
      const A = upright ? cell(ex - 1, ey) : cell(ex, ey - 1), B = upright ? cell(ex + 1, ey) : cell(ex, ey + 1);
      const NE = end(c, 1, -1), NW = end(c, -1, -1), SE = end(c, 1, 1), SW = end(c, -1, 1);

      const along = (A && !B) || (B && !A) ? true : null;
      let brk = along ? 'along' : null;
      if(!brk){ const ax = Math.abs(ex), ay = Math.abs(ey), r = hsh(Math.min(ax, ay), Math.max(ax, ay), 1);
        if(r < o.breaks*0.5) brk = hsh(ax, ay, 2) < 0.5 ? 'along' : 'across'; }
      if(!brk){

        const first = !upright;
        pieces.push({ a: NE, b: SW, c, kind: first ? 'over' : 'under' }, { a: NW, b: SE, c, kind: first ? 'under' : 'over' });
        continue; }
      const alongPairs = upright ? [[NW, SW, A], [NE, SE, B]] : [[NW, NE, A], [SW, SE, B]];
      const acrossPairs = upright ? [[NW, NE, true], [SW, SE, true]] : [[NW, SW, true], [NE, SE, true]];
      for(const [p, q, live] of (brk === 'along' ? alongPairs : acrossPairs)) if(live) pieces.push({ a: p, b: q, c, kind: 'turn' });
    }
  }

  for(const pc of pieces) for(const k of ['a', 'b', 'c']) pc[k] = [pc[k][0]/2, pc[k][1]/2];
  return pieces;
}


function genDrawKnot(x, pieces, T, s, wd, edge, fill, gap){
  const curve = pc => { const A = T(pc.a), B = T(pc.b), C = T(pc.c);
    x.beginPath(); x.moveTo(A[0], A[1]);
    if(pc.kind === 'turn'){ const k = 0.9; x.bezierCurveTo(A[0] + (C[0] - A[0])*k, A[1] + (C[1] - A[1])*k, B[0] + (C[0] - B[0])*k, B[1] + (C[1] - B[1])*k, B[0], B[1]); }
    else { x.lineTo(C[0], C[1]); x.lineTo(B[0], B[1]); } };
  const rib = pc => { curve(pc); x.strokeStyle = edge; x.lineWidth = wd; x.stroke(); curve(pc); x.strokeStyle = fill; x.lineWidth = wd*0.62; x.stroke(); };
  x.lineCap = 'butt'; x.lineJoin = 'round';
  for(const pc of pieces) if(pc.kind !== 'over') rib(pc);
  for(const pc of pieces) if(pc.kind === 'over'){ curve(pc); x.strokeStyle = gap; x.lineWidth = wd*1.55; x.stroke(); }

  for(const pc of pieces) if(pc.kind === 'over') rib(pc);
  x.lineCap = 'round';

  for(const pc of pieces) if(pc.kind === 'turn' || pc.kind === 'pass') rib(pc);
}






function genMatrix(ww, wh, unit, o){
  const N = ww*wh, kind = o.kind, z = o.zoom, pic = new Float32Array(N), H = new Float32Array(N), W = new Float32Array(N);
  const n1 = makeNoiseGrid(7, 7), n2 = makeNoiseGrid(31, 31), n3 = makeNoiseGrid(90, 90);
  const S = (g, c, u, v) => sampleNoiseGrid(g, c, c, u*(c - 1), v*(c - 1));

  const cs = unit*0.06*z, gx = Math.ceil(ww/cs) + 2, gy = Math.ceil(wh/cs) + 2, P = new Float32Array(gx*gy*3);
  for(let i = 0; i < gx*gy; i++){ P[i*3] = 0.15 + Math.random()*0.7; P[i*3+1] = 0.15 + Math.random()*0.7; P[i*3+2] = Math.random(); }
  const ca = Math.cos(o.angle), sa = Math.sin(o.angle);
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x, u = x/unit/z, v = y/unit/z, au = (u*ca + v*sa), av = (-u*sa + v*ca);
    let p = 0.5, h = 0.5, w = 0;
    if(kind === 0){
      const b = av*7 + (S(n1, 7, u*0.25, v*0.25) - 0.5)*1.6 + (S(n2, 31, u*0.4, v*0.4) - 0.5)*0.25, f = b - Math.floor(b), band = Math.floor(b);
      const tone = 0.35 + 0.4*((Math.sin(band*12.9898)*43758.5453) % 1 + 1) % 1;
      const seam = Math.exp(-Math.pow(Math.min(f, 1 - f)*14, 2));
      p = tone*(0.88 + 0.24*S(n3, 90, u*0.5, v*0.5)) - seam*0.18; h = 0.5 + tone*0.12 - seam*0.25 + (S(n3, 90, u*0.5, v*0.5) - 0.5)*0.06; w = seam; }
    else if(kind === 1){
      const fx = x/cs + 1, fy = y/cs + 1, ci = Math.floor(fx), cj = Math.floor(fy); let d1 = 9, d2 = 9, t = 0;
      for(let dj = -1; dj <= 1; dj++) for(let di = -1; di <= 1; di++){ const a = ci + di, b2 = cj + dj; if(a < 0 || b2 < 0 || a >= gx || b2 >= gy) continue; const k = b2*gx + a, dx = fx - a - P[k*3], dy = fy - b2 - P[k*3+1], d = Math.sqrt(dx*dx + dy*dy);
        if(d < d1){ d2 = d1; d1 = d; t = P[k*3+2]; } else if(d < d2) d2 = d; }
      const edge = d2 - d1, dome = Math.min(1, edge*3.2);
      p = (0.3 + 0.45*t)*(0.85 + 0.3*S(n3, 90, u, v))*(0.55 + 0.45*dome) ; h = Math.sqrt(dome)*0.8 + 0.1; w = Math.max(0, 1 - edge*7); }
    else if(kind === 2){
      const g = S(n3, 90, u*1.8, v*1.8), rip = Math.sin((av + (S(n1, 7, u*0.3, v*0.3) - 0.5)*0.6)*48)*0.5 + 0.5;
      p = 0.45 + (g - 0.5)*0.5 + rip*0.08; h = 0.5 + rip*0.12 + (g - 0.5)*0.1; w = 0.55 + 0.45*(1 - rip); }
    else if(kind === 3){
      const f = S(n3, 90, au*0.08, av*1.8), f2 = S(n2, 31, au*0.05, av*0.9);
      p = 0.35 + f*0.45 + (f2 - 0.5)*0.2; h = 0.35 + f*0.5; w = Math.max(0, 1 - f*2.2); }
    else {
      const c1 = Math.abs(S(n1, 7, u*0.6, v*0.6)*2 - 1), c2 = Math.abs(S(n2, 31, u*0.35, v*0.35)*2 - 1), crease = Math.exp(-c1*c1*120) + 0.6*Math.exp(-c2*c2*200);
      const pore = S(n3, 90, u*1.2, v*1.2); p = 0.62 - crease*0.16 - Math.max(0, pore - 0.72)*0.8; h = 0.6 - crease*0.25 - Math.max(0, pore - 0.72)*0.6; w = Math.min(1, crease); }
    pic[i] = Math.max(0, Math.min(1, p)); H[i] = Math.max(0, Math.min(1, h)); W[i] = Math.max(0, Math.min(1, w));
  }
  return [pic, H, W];
}






function genTendrils(ww, wh, unit, W, o){
  const step = unit*0.006*o.zoom, reach = step*(10 + 22*o.branching), kill = step*2.2;
  const nA = Math.round(1800*o.amount*(ww*wh)/(unit*unit)/(o.zoom*o.zoom)), AX = [], AY = [];
  for(let t = 0; AX.length < nA && t < nA*30; t++){ const x = Math.random()*ww, y = Math.random()*wh, w = W[(y|0)*ww + (x|0)];
    if(Math.random() < 0.08 + 0.92*w*w) { AX.push(x); AY.push(y); } }

  const NX = [], NY = [], PAR = [];
  const rx = ww/2 - o.dx*ww*(0.5 - 0.5*o.inner) + o.dy*o.slide*ww*0.4, ry = wh/2 - o.dy*wh*(0.5 - 0.5*o.inner) - o.dx*o.slide*wh*0.4;
  const roots = Math.max(1, Math.round(o.roots));
  for(let r = 0; r < roots; r++){ NX.push(Math.min(ww - 1, Math.max(0, rx + (r - (roots - 1)/2)*o.dy*unit*0.18))); NY.push(Math.min(wh - 1, Math.max(0, ry - (r - (roots - 1)/2)*o.dx*unit*0.18))); PAR.push(-1); }
  const alive = new Uint8Array(AX.length).fill(1);
  const cell = reach, gw = Math.ceil(ww/cell) + 1, gh = Math.ceil(wh/cell) + 1;
  for(let it = 0; it < 420; it++){

    const head = new Int32Array(gw*gh).fill(-1), next = new Int32Array(NX.length);
    for(let k = 0; k < NX.length; k++){ const c = Math.min(gh - 1, NY[k]/cell|0)*gw + Math.min(gw - 1, NX[k]/cell|0); next[k] = head[c]; head[c] = k; }
    const sx = new Float64Array(NX.length), sy = new Float64Array(NX.length), cnt = new Int32Array(NX.length); let any = false;
    for(let a = 0; a < AX.length; a++){ if(!alive[a]) continue;
      const ci = AX[a]/cell|0, cj = AY[a]/cell|0; let best = -1, bd = reach*reach;
      for(let j = cj - 1; j <= cj + 1; j++){ if(j < 0 || j >= gh) continue; for(let i = ci - 1; i <= ci + 1; i++){ if(i < 0 || i >= gw) continue;
        for(let k = head[j*gw + i]; k >= 0; k = next[k]){ const dx = AX[a] - NX[k], dy = AY[a] - NY[k], d = dx*dx + dy*dy; if(d < bd){ bd = d; best = k; } } } }
      if(best < 0) continue;
      if(bd < kill*kill){ alive[a] = 0; continue; }
      const d = Math.sqrt(bd); sx[best] += (AX[a] - NX[best])/d; sy[best] += (AY[a] - NY[best])/d; cnt[best]++; any = true; }
    if(!any) break;
    const n0 = NX.length;
    for(let k = 0; k < n0; k++){ if(!cnt[k]) continue; let dx = sx[k], dy = sy[k]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;

      let best = -1, bx = dx, by = dy;
      for(const t of [0, -0.55, 0.55]){ const c = Math.cos(t), sn = Math.sin(t), ex = dx*c - dy*sn, ey = dx*sn + dy*c, qx = NX[k] + ex*step*2, qy = NY[k] + ey*step*2;
        const w = qx < 0 || qy < 0 || qx >= ww || qy >= wh ? 0 : W[(qy|0)*ww + (qx|0)], sc = w*o.keep + (t === 0 ? 0.35 : 0);
        if(sc > best){ best = sc; bx = ex; by = ey; } }
      NX.push(NX[k] + bx*step); NY.push(NY[k] + by*step); PAR.push(k); }
    if(NX.length > 30000) break;
  }

  const n = NX.length, flow = new Float64Array(n).fill(1);
  for(let k = n - 1; k >= 0; k--) if(PAR[k] >= 0) flow[PAR[k]] += flow[k];
  return { NX, NY, PAR, flow };
}










const CIR_DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

const CIR_FONT = { U: '101101101101111', R: '110101110101101', C: '111100100100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111',
  3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111',

  A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '111100101101111', H: '101101111101101',
  I: '111010010010111', J: '001001001101111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '111101101101111',
  P: '110101110100100', Q: '111101101111001', S: '111100111001111', T: '111010010010010', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', '-': '000000111000000', '.': '000000000000010', '/': '001001010100100', ' ': '000000000000000', '+': '000010111010000',
  ':': '000010000010000', '!': '010010010000010', '?': '111001011000010', '>': '100010001010100', '<': '001010100010001', '=': '000111000111000',
  '#': '101111101111101', ',': '000000000010100', "'": '010010000000000', '%': '101001010100101', '*': '000101010101000', '(': '010100100100010', ')': '010001001001010',

  a: '010011010110010', b: '010111010010010', c: '101010010010101', d: '010010111010010', e: '110011010110011', f: '010101010101010',
  g: '011010010010110', h: '101110100110101', i: '010010010101101', j: '100110111110100', k: '001011111011001', l: '111010010010111' };



const CIR_EGGS = [
  '1000001110001111111111011101111111101111100011100', '0000110000111101111101111100001110000010000010100',
  '0011100011000011000001100000110000001100000011100', '0001000000100011111110011100011011001000100000000',
  '0001000000110000111000011110011111011111110000000', '0000000011111011000111011101110001101111100000000',
  '0100010001010011010111111111011111011010111000001', '1000001110001111111111011101111111111010110111110',
  '0011100011111011010111111111111111111111111010101', '0110110111111111111110111110001110000010000000000',
  '0000000011000010010001001111011010100000000000000', '0011100011111011010111111111001010000101000111110',
  '0011100000100000010000011100011111001111100011100', '0000011001111001111101111111011111001111001100000',
  '0000011000011100011100011100011100001000001000000', '0000000111011110010011001001100100111101110001000',
  '0000100000100000111000100010111111111111110111110', '0001000001110000010000011100001110000111000111110',
  '1111111100000010111101010010101011010000101111110', '1111111100000110101011000001111111100110000010000'];


const CIR_SAYS = [
  ['REV A', 'REV B', 'REV C', 'LOT 0427', 'DO NOT FLEX', 'ESD SAFE', 'TP1', 'GND', '3V3', '5V0', 'MADE BY HAND', 'KEEP DRY', 'PASS QC', 'SER 0091',
   'VBAT', 'AGND', 'SDA', 'SCL', 'MOSI', 'MISO', 'TX >', '< RX', 'RST', 'BOOT', 'CLK IN', 'EN', 'PWR', 'LED1', 'SW1', 'J1', 'FB1', 'F1 2A', 'BAT+', 'BAT-',
   'PROTO 2', 'EVAL ONLY', 'NOT FOR SALE', 'DO NOT PROBE', 'CUT HERE', 'BRIDGE TO ENABLE', 'V1.3', 'WK 42', 'HAND SOLDER', 'NO CLEAN', 'THIS SIDE UP',
   'POEM IN', 'VERSE OUT', 'LINE 14', 'STANZA 3', 'RHYME BUS', 'METER CLK', 'IAMB X5', 'EM DASH', 'KERNING', 'LEADING 1.4', 'DRAFT 9', 'NO ADVERBS', 'INK ONLY'],
  ['PHOTONIC BUS', 'NEURAL MESH', 'FUSION OK', 'GRAV LINK', 'SYNTH CORE', 'LIGHT PIPE 4', 'SELF HEAL', 'ORBITAL', 'NANO FAB 9', 'DREAM CACHE',
   'WARP SAFE', 'FIELD COIL 2', 'ION BUS', 'PLASMA OK', 'HOLO IO', 'SENTIENT? NO', 'MESH NODE 7', 'GRAPHENE', 'COLD FUSION', 'VAC SEALED', 'ZERO G OK', 'LUNAR LOT 3',
   'MUSE LINK', 'VERSE CORE', 'SONNET ENGINE', 'METAPHOR UNIT', 'SIMILE CACHE', 'HAIKU 5-7-5', 'LYRIC BUS', 'ODE PROC', 'ELEGY SAFE', 'GHAZAL MODE'],
  ['KEEP BELOW 20 MK', 'QUBIT ARRAY', 'ENTANGLED', 'OBSERVE GENTLY', 'SUPERPOSED', 'COHERENT', 'DO NOT LOOK', 'PHASE 0/1', 'SPIN UP', 'TUNNEL',
   'DECOHERE', 'BOTH AND NEITHER', 'Q0 Q1 Q2', 'BELL PAIR', 'UNMEASURED', 'CRYO ONLY', 'HERE AND THERE', 'COLLAPSE ON READ', 'NOISE FLOOR', 'GATE H',
   'ENJAMBED', 'CAESURA', 'BOTH MEANINGS', 'UNREAD UNTIL READ', 'VOLTA', 'UNCERTAIN METER', 'THE CAT IS FINE', 'MEANING: ?'],
  ['WARDED', 'BOUND', 'THIRD MOON', 'SPELLBOUND', 'HEX SAFE', 'FAMILIAR PORT', 'MANA 9', 'BRAZIER', 'SIGIL 7', 'WITCH OK',
   'VALVE 6', 'BRASS WORKS', 'RADIANT', 'PRESSURE OK', 'TUBE WARM', 'GEAR 12', 'STEAM VENT', 'DIAL 0-9', 'LAMPLIT', 'MOTH LAMP', 'CANDLE OK',
   'QUILL WIRE', 'INKWELL 3', 'THE SCRIBE', 'BOOK OF HOURS', 'WAX SEAL', 'LETTERPRESS', 'TYPE CASE 4'],
  ['LEYLINE 3', 'AETHER BUS', 'SUMMON GATE', 'PRISM CORE', 'STAR SEAL', 'ARCANE IO', 'SPELL CACHE', 'HALO 7', 'CRYSTAL OK', 'MANA 12', 'LIGHT ONLY', 'SING TO IT',
   'MOON WELL', 'CIRCLE CLOSED', 'SIGIL ROM', 'RITE 3', 'ASTRAL OUT', 'GLYPH CORE', 'FAMILIAR LINK', 'WARD 9', 'MOTHS WELCOME',
   'RUNE INK', 'WORDS OF POWER', 'TRUE NAME', 'SPEAK IT', 'VERSE OF BINDING', 'SAY IT TWICE', 'THE SPELL IS A POEM']];



const CIR_SPACE = [
  ['ICE MOON', 'E RING', 'TIGER STRIPES', 'PLUME OK', 'SATURN 6', 'RINGED', "DON'T PANIC", '42'],
  ['ENCELADUS BASE', 'PLUME SAMPLER', 'E-RING DUST', 'RING HABITAT', 'GENERATION SHIP', 'ANSIBLE', 'DYSON GRID', 'FTL INHIBIT', 'HYPERSPACE OK'],
  ['SUBSURFACE SEA', 'UNDER THE ICE', 'GEYSER FIELD', 'FIRST CONTACT', 'WORMHOLE SAFE', 'TACHYON?', 'SATURN SIX'],
  ['SATURNINE', 'RINGED GOD', 'LEAD OF SATURN', 'ICE AND STEAM', 'GEYSER VALVE', 'ORRERY 6'],
  ['KITSUNE OF ENCELADUS', 'SEVEN TAILS', 'SATURN SEAL', 'RING OF ICE', 'MOON OF GEYSERS', 'THE E RING SINGS']];
const CIR_ENCELADUS = '0011100011111001101100111110001110001010101010101';

const CIR_STAMPS = [
  [['say', 50], ['barcode', 10], ['tp', 10], ['warn', 6], ['maker', 6], ['egg', 6]],
  [['say', 50], ['matrix', 12], ['barcode', 8], ['tp', 6], ['warn', 6], ['maker', 6], ['egg', 6]],
  [['say', 50], ['matrix', 14], ['barcode', 4], ['tp', 6], ['warn', 6], ['maker', 6], ['egg', 6]],
  [['say', 60], ['moons', 10], ['maker', 8], ['warn', 5], ['egg', 6]],
  [['say', 60], ['moons', 10], ['maker', 8], ['warn', 5], ['egg', 6]]];

const CIR_VALUES = [['10K', '4K7', '220', '1M', '47R', '100K', '2K2', '330', '68K', '1K'], ['100N', '10U', '4U7', '22P', '1N', '47U', '220N', '10P']];
const CIR_SYLL = ['AR', 'VEL', 'ION', 'KAI', 'SOL', 'NYX', 'OR', 'TEL', 'LUM', 'QUA', 'MER', 'ZEN', 'RHO', 'AXI', 'DRA', 'FEN'];
function genCircuit(cw, ch, o){
  const R = Math.random, occ = new Int32Array(cw*ch), age = new Int32Array(cw*ch);
  const inb = (x, y) => x >= 0 && y >= 0 && x < cw && y < ch, at = (x, y) => (y | 0)*cw + (x | 0);

  if(o.clear) for(let y = 0; y < ch; y++) for(let x = 0; x < cw; x++) if(o.clear(x + 0.5, y + 0.5) > 0.5) occ[y*cw + x] = -3;
  const chips = [], smd = [], vias = [], traces = [], names = [];

  const nChips = Math.round(o.parts*cw*ch/650) + (o.parts > 0.08 ? 1 : 0);
  for(let t = 0; t < nChips*14 && chips.length < nChips; t++){
    const quad = R() < 0.5, a = quad ? 5 + (R()*7 | 0) : 2 + (R()*2 | 0), b = quad ? a : 5 + (R()*9 | 0);
    const [W, H] = quad || R() < 0.5 ? [a, b] : [b, a];
    const x = 3 + (R()*Math.max(1, cw - W - 6) | 0), y = 3 + (R()*Math.max(1, ch - H - 6) | 0);
    let ok = x + W + 3 < cw && y + H + 3 < ch;
    for(let j = y - 3; j < y + H + 3 && ok; j++) for(let i = x - 3; i < x + W + 3; i++) if(!inb(i, j) || occ[j*cw + i]){ ok = false; break; }
    if(!ok) continue;
    for(let j = y - 1; j <= y + H; j++) for(let i = x - 1; i <= x + W; i++) occ[j*cw + i] = -1;
    const c = { x, y, w: W, h: H, pins: [], rank: R() }, sides = quad ? [0, 1, 2, 3] : W < H ? [1, 3] : [0, 2];
    for(const sd of sides){ const len = sd % 2 === 0 ? W : H;
      for(let k = 0; k < len; k++) c.pins.push({ side: sd, k, used: false, rank: -1,
        x: sd === 0 || sd === 2 ? x + k + 0.5 : sd === 1 ? x + W + 0.5 : x - 0.5, y: sd === 1 || sd === 3 ? y + k + 0.5 : sd === 0 ? y - 0.5 : y + H + 0.5, dir: [6, 0, 2, 4][sd] }); }
    chips.push(c); names.push({ kind: 'U', n: chips.length, x: x, y: y - 2.2, chip: c });
  }

  const free = (x, y, id, t) => { if(!inb(x, y)) return 2; const q = at(x, y), v = occ[q]; return v === 0 || (v === id && age[q] > t - 4) ? 1 : 0; };
  const mark = (ax, ay, bx, by, id, t) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)*4));
    for(let s = 0; s <= n; s++){ const x = ax + (bx - ax)*s/n, y = ay + (by - ay)*s/n; if(!inb(x, y)) continue; const q = at(x, y); if(occ[q] === 0 || occ[q] === id){ occ[q] = id; age[q] = t; } } };
  const nrm = d => { const [dx, dy] = CIR_DIRS[d], l = Math.hypot(dx, dy); return [dy/l, -dx/l]; };
  const nBus = Math.round((0.2 + 3.4*o.traces)*cw*ch/150);
  let id = 0;
  const walk = (P, d, k, start, near = null) => {
    id++; const offs = Array.from({ length: k }, (_, i) => i - (k - 1)/2), busRank = near == null ? R() : near*0.65 + R()*0.35;
    let n = nrm(d);
    const pts = offs.map(oi => [[P[0] + n[0]*oi, P[1] + n[1]*oi]]), cur = pts.map(p => p[0].slice());

    const ok = (Q, dd, t) => { const nn = nrm(dd); let out = 0;
      for(const oi of offs){ const f = free(Q[0] + nn[0]*oi, Q[1] + nn[1]*oi, id, t); if(f === 0) return 0; if(f === 2) out++; }

      for(const oi of [offs[0] - 0.8, offs[k - 1] + 0.8]) if(free(Q[0] + nn[0]*oi, Q[1] + nn[1]*oi, id, t) === 0) return 0;
      return out === k ? 2 : 1; };
    const maxSteps = 8 + Math.round(R()*R()*150), turnP = 0.05 + 0.08*R(), diagonal = dd => dd % 2 === 1;
    let t = 0, run = 0, mov = 0, end = R() < 0.62 ? 'via' : 'pad';
    while(t < maxSteps){
      t++;
      const [dx, dy] = CIR_DIRS[d], Q = [P[0] + dx, P[1] + dy], mid = [P[0] + dx/2, P[1] + dy/2];
      const f = ok(Q, d, t), fm = ok(mid, d, t);
      if(f === 2){ end = 'off'; for(let i = 0; i < k; i++) pts[i].push([Q[0] + n[0]*offs[i], Q[1] + n[1]*offs[i]]); mov++; break; }
      const blocked = !f || !fm;

      const want = blocked || (run >= (diagonal(d) ? 2 + (R()*4 | 0) : 3) && R() < (diagonal(d) ? 0.45 : turnP));
      if(want){

        const opts = diagonal(d) || R() < o.bends ? [1, -1] : [2, -2];
        const room = sg => { const dd = (d + sg + 8) % 8, [ex, ey] = CIR_DIRS[dd]; let r = 0;
          for(let q = 1; q <= 6; q++){ if(!ok([P[0] + ex*q, P[1] + ey*q], dd, t)) break; r++; } return r + R()*0.5; };
        let turned = false;
        for(const [sg, r] of opts.map(sg => [sg, room(sg)]).sort((a, b) => b[1] - a[1])){
          const d2 = (d + sg + 8) % 8;
          if(r < 2 || (!o.diag && diagonal(d2))) continue;

          const n2 = nrm(d2), c = n[0]*n2[0] + n[1]*n2[1], m = [(n[0] + n2[0])/(1 + c), (n[1] + n2[1])/(1 + c)];
          for(let i = 0; i < k; i++){ const q = [P[0] + m[0]*offs[i], P[1] + m[1]*offs[i]]; mark(cur[i][0], cur[i][1], q[0], q[1], id, t); pts[i].push(q); cur[i] = q; }
          d = d2; n = n2; run = 0; turned = true; break;
        }
        if(turned) continue;
        if(blocked) break;
      }

      for(let i = 0; i < k; i++){ const q = [Q[0] + n[0]*offs[i], Q[1] + n[1]*offs[i]]; mark(cur[i][0], cur[i][1], q[0], q[1], id, t); cur[i] = q; }
      P = Q; run++; mov++;
    }
    if(mov < 2) return false;
    const [dx, dy] = CIR_DIRS[d], ln = Math.hypot(dx, dy);
    if(end !== 'off') for(let i = 0; i < k; i++){

      const ext = end === 'via' && k > 1 && i % 2 ? 1.1 : 0; pts[i].push([cur[i][0] + dx/ln*ext, cur[i][1] + dy/ln*ext]); }
    offs.forEach((_, i) => traces.push({ pts: pts[i], rank: Math.min(1, Math.max(0, busRank + (R() - 0.5)*0.14)), bus: id, start, end: end === 'off' ? null : end, w: k }));
    return true;
  };
  for(let b = 0; b < nBus; b++){
    const r = R();
    const k = (q => q < 0.32 ? 1 : q < 0.46 ? 2 : q < 0.7 ? 3 + (R()*2 | 0) : 5 + (R()*4 | 0))(R());
    if(r < 0.5 && chips.length){

      const c = chips[R()*chips.length | 0], sd = c.pins[R()*c.pins.length | 0].side, row = c.pins.filter(p => p.side === sd);

      const k2 = Math.min(k, row.length); let run = [];
      for(let tries = 0; tries < 6 && !run.length; tries++){ const s0 = R()*(row.length - k2 + 1) | 0, r2 = row.slice(s0, s0 + k2); if(!r2.some(p => p.used)) run = r2; }
      if(!run.length) continue;

      const P = [run.reduce((a, p) => a + p.x, 0)/run.length, run.reduce((a, p) => a + p.y, 0)/run.length];
      const before = traces.length;
      if(walk(P, run[0].dir, run.length, 'pin', c.rank)){ run.forEach(p => { p.used = true; });

        for(const tr of traces.slice(before)){ const s = tr.pts[0]; let best = null, bd = 9; for(const p of run){ const dd = Math.hypot(p.x - s[0], p.y - s[1]); if(dd < bd){ bd = dd; best = p; } } if(best) best.rank = tr.rank; } }
    } else if(r < 0.72){

      const e = R()*4 | 0, d = [2, 4, 6, 0][e], along = e % 2 === 0 ? cw : ch, s = 2 + (R()*(along - 4) | 0);
      const P = e === 0 ? [s + 0.5, -0.5] : e === 1 ? [cw + 0.5, s + 0.5] : e === 2 ? [s + 0.5, ch + 0.5] : [-0.5, s + 0.5];
      walk(P, d, k, 'edge');
    } else {

      const x = 2 + (R()*(cw - 4) | 0), y = 2 + (R()*(ch - 4) | 0);
      if(occ[at(x, y)]) continue;
      walk([x + 0.5, y + 0.5], o.diag ? R()*8 | 0 : (R()*4 | 0)*2, Math.min(k, 4), 'via');
    }
  }

  const room = (x, y, w, h, m) => { for(let j = y - m; j < y + h + m; j++) for(let i = x - m; i < x + w + m; i++) if(!inb(i, j) || occ[j*cw + i]) return false; return true; };
  const nSmd = Math.round(o.parts*cw*ch/170);
  for(let t = 0; t < nSmd*6 && smd.length < nSmd; t++){
    const horiz = R() < 0.5, w = horiz ? 3 : 2, h = horiz ? 2 : 3, x = 1 + (R()*(cw - w - 2) | 0), y = 1 + (R()*(ch - h - 2) | 0);
    if(!room(x, y, w, h, 1)) continue;
    for(let j = y; j < y + h; j++) for(let i = x; i < x + w; i++) occ[j*cw + i] = -2;
    smd.push({ x, y, w, h, horiz, cap: R() < 0.45 }); if(R() < 0.5) names.push({ kind: smd[smd.length - 1].cap ? 'C' : 'R', n: smd.length, x: x + w + 0.4, y: y + 0.2 });
  }
  const nVia = Math.round(o.parts*cw*ch/260);
  for(let t = 0; t < nVia*4 && vias.length < nVia; t++){ const x = 1 + (R()*(cw - 2) | 0), y = 1 + (R()*(ch - 2) | 0); if(!room(x, y, 1, 1, 1)) continue; occ[y*cw + x] = -2; vias.push([x + 0.5, y + 0.5]); }

  const named = names.filter(nm => { const x = Math.floor(nm.x), y = Math.floor(nm.y); return room(x, y, 3, 2, 0); });





  const eh = k => { const v = Math.sin((k + 1)*91.17 + o.salt*12.9898)*43758.5453; return v - Math.floor(v); };
  const era = Math.max(0, Math.min(4, (o.era || 0)*4)), level = k => Math.min(4, Math.floor(era + eh(k)));
  const runes = (k, n) => Array.from({ length: n }, (_, i) => 'abcdefghijkl'[Math.floor(eh(k*7 + i)*12)]).join('');
  chips.forEach((c, i) => { c.era = level(100 + i); }); smd.forEach((p, i) => { p.era = level(501 + i); });



  const taken = new Uint8Array(cw*ch);
  const clear = (x, y, w, h, m = 0) => { x = Math.floor(x); y = Math.floor(y);
    for(let j = y - m; j < y + h + m; j++) for(let i = x - m; i < x + w + m; i++) if(!inb(i, j) || occ[j*cw + i] || taken[j*cw + i]) return false; return true; };
  const take = (x, y, w, h) => { x = Math.floor(x); y = Math.floor(y); for(let j = y; j < y + h; j++) for(let i = x; i < x + w; i++) if(inb(i, j)) taken[j*cw + i] = 1; };
  const span = (txt, px = 0.24) => Math.ceil(txt.length*px*4);
  const shown = named.filter(nm => {
    const lv = nm.chip ? nm.chip.era : level(500 + nm.n);
    const txt = !lv ? nm.kind + nm.n : nm.kind === 'U' ? ['', 'NX' + nm.n, 'Q' + nm.n, runes(nm.n, 3), runes(nm.n + 40, 2)][lv] : ['', (nm.kind === 'C' ? 'CL' : 'PH') + nm.n, (nm.kind === 'C' ? 'CQ' : 'JJ') + nm.n, runes(600 + nm.n, 2), runes(640 + nm.n, 1)][lv];

    if(lv === 4 && nm.chip) nm.y = nm.chip.y - 2.9;
    if(!clear(nm.x, nm.y, span(txt), 2)) return false;
    if(lv) nm.text = txt; take(nm.x, nm.y, span(txt), 2); return true; });




  const marks = o.marks || 0, syl = k => CIR_SYLL[Math.floor(eh(k)*16)];
  if(marks > 0){
    chips.forEach((c, i) => { if(c.era || eh(1500 + i) >= marks || c.w < 4 || c.h < 2) return;
      const room1 = Math.floor((c.w - 0.5)/0.72), code = (syl(1510 + i) + syl(1520 + i) + (eh(1530 + i) < 0.5 ? '-' : '') + Math.floor(10 + eh(1540 + i)*89)).slice(0, room1);
      c.mark = c.h >= 3 ? [code, ['WK', 'L', 'D', 'R'][Math.floor(eh(1550 + i)*4)] + Math.floor(10 + eh(1560 + i)*89)].map(t => t.slice(0, room1)) : [code]; });
    smd.forEach((p, i) => { if(p.era || eh(1600 + i) >= marks*0.8) return;
      const list = CIR_VALUES[p.cap ? 1 : 0], txt = list[Math.floor(eh(1610 + i)*list.length)], wc = span(txt, 0.2);
      for(const [x, y] of p.horiz ? [[p.x, p.y + p.h + 0.25], [p.x, p.y - 1.3]] : [[p.x - wc - 0.2, p.y + 1], [p.x + p.w + 0.3, p.y + 1]])
        if(clear(x, y, wc, 1)){ take(x, y, wc, 1); shown.push({ kind: 'V', n: i, x, y: y + 0.05, text: txt, px: 0.2 }); break; } });
  }

  const glyphs = [];
  traces.forEach((tr, ti) => { tr.id = ti; tr.era = level(800 + ti); });
  if(era > 0) traces.forEach((tr, ti) => { if(level(800 + ti) < 3 || tr.pts.length < 2) return;
    let best = 0, A = null, Bp = null; for(let i = 1; i < tr.pts.length; i++){ const l = Math.hypot(tr.pts[i][0] - tr.pts[i - 1][0], tr.pts[i][1] - tr.pts[i - 1][1]); if(l > best){ best = l; A = tr.pts[i - 1]; Bp = tr.pts[i]; } }
    if(best < 6) return; const mx = (A[0] + Bp[0])/2, my = (A[1] + Bp[1])/2, dx = (Bp[0] - A[0])/best, dy = (Bp[1] - A[1])/best;
    const txt = runes(900 + ti, 1 + Math.floor(eh(950 + ti)*3)), x = mx - dy*1.4 - txt.length*0.48, y = my + dx*1.4 - 0.6;
    if(clear(x, y, span(txt), 2)){ take(x, y, span(txt), 2); glyphs.push({ x, y, text: txt }); } });

  const stamps = [], nMarks = Math.round(marks*(1 + cw*ch/700)), CE = seedChoice(o.salt >>> 0, 'circuit eggs');
  if(nMarks > 0){
    const name = () => CIR_SYLL[R()*16 | 0] + CIR_SYLL[R()*16 | 0] + (R() < 0.6 ? '-' + (2 + (R()*98 | 0)) : '');
    const place = (wc, hc) => { for(let t = 0; t < 60; t++){ const x = 1 + (R()*Math.max(1, cw - wc - 2) | 0), y = 1 + (R()*Math.max(1, ch - hc - 2) | 0);
      if(clear(x, y, wc, hc, 1)){ for(let j = y; j < y + hc; j++) for(let i = x; i < x + wc; i++) occ[j*cw + i] = -4; take(x, y, wc, hc); return [x, y]; } } return null; };
    const at = (kind, wc, hc, more) => { const p = place(wc, hc); if(p) stamps.push({ kind, x: p[0], y: p[1], w: wc, h: hc, ...more }); };
    for(let k = 0; k < nMarks; k++){

      const lv = level(1000 + k), r = k === 0 ? 0 : R();
      let kind = k === 0 ? 'title' : k === 1 && marks > 0.35 ? 'egg' : null;
      if(!kind){ const W = CIR_STAMPS[lv]; let x = r*W.reduce((a, q) => a + q[1], 0); for(const [kd, wt] of W){ if(x < wt){ kind = kd; break; } x -= wt; } kind = kind || 'say'; }
      if(kind === 'egg'){ const e = R()*CIR_EGGS.length | 0; at(kind, 3, 3, { egg: CE() < 0.2 ? -1 : e }); continue; }
      if(kind === 'matrix'){ at(kind, 2, 2, { bits: Array.from({ length: 36 }, () => R() < 0.5) }); continue; }
      if(kind === 'barcode'){ let x = 0; const bars = []; while(x < 5.4){ const w = 0.12 + (R()*3 | 0)*0.1; if(R() < 0.55) bars.push([x, w]); x += w + 0.1; }
        at(kind, 6, 3, { bars, code: Array.from({ length: 6 }, () => R()*10 | 0).join('') }); continue; }
      if(kind === 'warn'){ const word = [['HOT', 'HV', 'ESD', 'LASER', 'HIGH VOLTAGE'], ['PLASMA', 'FIELD', 'G FORCE', 'RADIATION'], ['CRYO', 'OBSERVER', 'DO NOT LOOK', 'COHERENCE'],
          ['RADIANT', 'PRESSURE', 'HOT BRASS', 'STEAM'], ['MANA', 'SUMMONING', 'WILD MAGIC', 'DO NOT SPEAK']][lv], txt = word[R()*word.length | 0];
        at(kind, span(txt) + 3, 2, { text: txt }); continue; }
      if(kind === 'tp'){ const txt = 'TP' + (1 + (R()*40 | 0)); at(kind, span(txt) + 2, 2, { text: txt }); continue; }
      if(kind === 'maker'){ at(kind, 3, 3, { text: 'ABCDEFGHJKLMNPRSTVWXYZ'[R()*22 | 0] + 'ABCDEFGHJKLMNPRSTVWXYZ'[R()*22 | 0], lv }); continue; }
      if(kind === 'moons'){ at(kind, 6, 2, { phase: R() }); continue; }
      const lines = kind === 'title' ? [lv >= 3 ? runes(1100, 4) + ' ' + name() : name(), lv >= 3 ? runes(1200, 3) : ['REV ', 'MK ', 'GEN ', 'CIRCLE '][lv] + 'ABCDEFGH'[R()*8 | 0]]
        : [lv >= 3 && R() < 0.4 ? runes(1300 + k, 2 + (R()*4 | 0)) : (t => CE() < 0.07 ? CIR_SPACE[lv][CE()*CIR_SPACE[lv].length | 0] : t)(CIR_SAYS[lv][R()*CIR_SAYS[lv].length | 0])];
      const wc = Math.ceil(Math.max(...lines.map(t => t.length))*0.96 + 0.6), hc = Math.ceil(lines.length*1.45 + 0.4);
      at(kind, wc, hc, { lines, box: kind === 'title' || R() < 0.35 });
    }
  }


  if(o.cut){
    const out = (x, y) => !o.cut(x, y), boxOut = (x, y, w, h) => out(x, y) && out(x + w, y) && out(x, y + h) && out(x + w, y + h) && out(x + w/2, y + h/2);
    const keepChips = new Set(chips.filter(c => boxOut(c.x - 1, c.y - 1, c.w + 2, c.h + 2)));
    const cutTraces = [];
    for(const tr of traces){
      let piece = [], first = true;
      const flush = (endsCut) => { if(piece.length >= 2){ let L = 0; for(let i = 1; i < piece.length; i++) L += Math.hypot(piece[i][0] - piece[i - 1][0], piece[i][1] - piece[i - 1][1]);
          if(L >= 1.2) cutTraces.push({ ...tr, pts: piece, start: first ? tr.start : 'via', end: endsCut ? 'via' : tr.end }); }
        piece = []; first = false; };
      for(let i = 0; i < tr.pts.length; i++){
        const a = tr.pts[i];
        if(i === 0){ if(out(a[0], a[1])) piece.push(a); else first = false; continue; }
        const b = tr.pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1])*4));
        for(let k = 1; k <= n; k++){ const p = [b[0] + (a[0] - b[0])*k/n, b[1] + (a[1] - b[1])*k/n], o2 = out(p[0], p[1]);
          if(o2){ if(!piece.length && k < n){ piece.push(p); continue; } if(k === n) piece.push(a); }
          else if(piece.length){ piece.push(p); flush(true); } }
      }
      flush(false);
    }

    return { chips: chips.filter(c => keepChips.has(c)), smd: smd.filter(p => boxOut(p.x, p.y, p.w, p.h)), vias: vias.filter(v => out(v[0], v[1])), traces: cutTraces,
      names: shown.filter(nm => (!nm.chip || keepChips.has(nm.chip)) && boxOut(nm.x, nm.y, (nm.text || 'U00').length*0.96, 1.2)),
      glyphs: glyphs.filter(gl => boxOut(gl.x, gl.y, gl.text.length*0.96, 1.2)), stamps: stamps.filter(st => boxOut(st.x, st.y, st.w || 3, st.h || 3)) };
  }
  return { chips, smd, vias, traces, names: shown, glyphs, stamps };
}





function cirEraChip(c, K){
  const { CU, HT, PD, PT, EA, LG, rect, disc, line, poly, s, tw, g } = K, x0 = c.x - 0.1, y0 = c.y - 0.1, W = c.w + 0.2, H = c.h + 0.2, mx = c.x + c.w/2, my = c.y + c.h/2, m = Math.min(c.w, c.h);
  const h = k => { const v = Math.sin((c.x*31 + c.y*17 + k)*12.9898)*43758.5453; return v - Math.floor(v); };
  const used = c.pins.filter(p => p.rank >= 0), e = g(0.1 + 0.85*(used.length ? Math.max(...used.map(p => p.rank)) : h(9)));
  const lit = (draw) => { draw(CU, '#fff'); draw(PD, '#fff'); draw(EA, e); };
  const wide = c.w >= c.h, long = Math.max(c.w, c.h) > m*1.6;
  if(c.era === 1){
    const k = Math.min(0.9, m*0.25), body = [[x0 + k, y0], [x0 + W - k, y0], [x0 + W, y0 + k], [x0 + W, y0 + H - k], [x0 + W - k, y0 + H], [x0 + k, y0 + H], [x0, y0 + H - k], [x0, y0 + k]];
    poly(PT, body, '#fff'); poly(HT, body, 'rgb(205,205,205)');
    const win = wide ? [c.x + 0.7, my - 0.2, c.w - 1.4, 0.4] : [mx - 0.2, c.y + 0.7, 0.4, c.h - 1.4];
    lit((x, col) => rect(x, ...win, col)); rect(HT, ...win, 'rgb(214,214,214)');
    LG.strokeStyle = '#fff'; LG.lineWidth = 0.12*s;
    for(const [ax, ay, sx, sy] of [[c.x - 1.15, c.y - 1.15, 1, 1], [c.x + c.w + 1.15, c.y - 1.15, -1, 1], [c.x - 1.15, c.y + c.h + 1.15, 1, -1], [c.x + c.w + 1.15, c.y + c.h + 1.15, -1, -1]]){
      LG.beginPath(); LG.moveTo(ax*s, (ay + sy*1.2)*s); LG.lineTo(ax*s, ay*s); LG.lineTo((ax + sx*1.2)*s, ay*s); LG.stroke(); }
    poly(LG, [[c.x - 1.15, c.y - 0.5], [c.x - 0.5, c.y - 1.15], [c.x - 1.15, c.y - 1.15]], '#fff');
    return;
  }
  if(c.era === 2){
    const ax = long ? (wide ? c.w*0.42 : 0.6) : Math.max(0.9, m*0.42), ay = long ? (wide ? 0.6 : c.h*0.42) : ax, aw = 0.45;
    for(const r of [[mx - ax, my - aw/2, ax*2, aw], [mx - aw/2, my - ay, aw, ay*2]]){ lit((x, col) => rect(x, ...r, col)); rect(HT, ...r, 'rgb(118,118,118)'); }

    if(c.w >= 4 && c.h >= 4){ const turns = 2 + Math.floor(h(1)*3), pitch = (c.w*0.5 - 0.6)/(turns*2), top = c.y + 0.5, bot = my - 0.7, pts = [[mx + 0.4, bot]];
      let x = mx + 0.4; for(let i = 0; i < turns*2; i++){ pts.push([x, i % 2 ? bot : top]); x += pitch; pts.push([x, i % 2 ? bot : top]); }
      line(CU, pts, tw*0.55*s, '#fff'); line(PD, pts, tw*0.55*s, '#fff'); line(HT, pts, tw*0.55*s, 'rgb(104,104,104)'); }

    for(const sd of [0, 1, 2, 3]){ const ps = c.pins.filter(p => p.side === sd); if(!ps.length) continue; const p = ps[ps.length >> 1];
      const end = sd === 0 ? [mx, my - ay] : sd === 1 ? [mx + ax, my] : sd === 2 ? [mx, my + ay] : [mx - ax, my];
      line(CU, [end, [p.x, p.y]], tw*0.45*s, '#fff'); line(PD, [end, [p.x, p.y]], tw*0.3*s, '#fff'); }
    LG.strokeStyle = '#fff'; LG.lineWidth = 0.1*s; if(LG.setLineDash) LG.setLineDash([0.5*s, 0.4*s]);
    LG.strokeRect((c.x - 1.15)*s, (c.y - 1.15)*s, (c.w + 2.3)*s, (c.h + 2.3)*s); if(LG.setLineDash) LG.setLineDash([]);
    return;
  }
  if(c.era === 4){ cirMagitekChip(c, K, h, e, mx, my, m, long, wide); return; }




  const { BR } = K, crystal = (cx, cy, r) => { const pts = [[cx, cy - r], [cx + r*0.5, cy - r*0.45], [cx + r*0.5, cy + r*0.45], [cx, cy + r], [cx - r*0.5, cy + r*0.45], [cx - r*0.5, cy - r*0.45]];
    lit((x, col) => poly(x, pts, col)); poly(HT, pts, 'rgb(240,240,240)'); line(HT, [[cx, cy - r], [cx, cy + r]], 0.06*s, 'rgb(255,255,255)'); };
  const rivet = (x, y) => { disc(BR, [x, y], 0.2, '#fff'); disc(HT, [x, y], 0.2, 'rgb(214,214,214)'); };
  if(!long){
    const R = m/2 + 0.35, teeth = 8 + Math.floor(h(2)*6), hub = Math.max(0.55, R*0.38), spokes = 3 + Math.floor(h(3)*3);
    disc(PT, [mx, my], R, '#fff'); disc(HT, [mx, my], R, 'rgb(150,150,150)');
    const gear = []; for(let k = 0; k < teeth*4; k++){ const a = (k/(teeth*4))*Math.PI*2 + h(4), on = (k % 4) < 2, rr = on ? R + 0.32 : R; gear.push([mx + Math.cos(a)*rr, my + Math.sin(a)*rr]); }
    poly(BR, gear, '#fff'); poly(HT, gear, 'rgb(200,200,200)');

    const r1 = R - 0.35, r0 = hub + 0.2;
    if(r1 - r0 > 0.25) for(let k = 0; k < spokes; k++){ const a0 = (k + 0.18)/spokes*Math.PI*2 + h(5), a1 = (k + 0.82)/spokes*Math.PI*2 + h(5);
      for(const X of [BR, HT]){ X.fillStyle = X === BR ? '#000' : 'rgb(150,150,150)'; X.beginPath(); X.arc(mx*s, my*s, r1*s, a0, a1); X.arc(mx*s, my*s, r0*s, a1, a0, true); X.closePath(); X.fill(); } }
    disc(BR, [mx, my], hub, '#000'); crystal(mx, my, hub*0.95);
    for(let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4; rivet(mx + Math.cos(a)*(R + 0.75), my + Math.sin(a)*(R + 0.75)); }
  } else {
    const L = Math.max(c.w, c.h), n = Math.max(1, Math.round(L/2.6)), ux = wide ? 1 : 0, uy = wide ? 0 : 1, bw = wide ? W : W, bh = H;
    rect(BR, x0, y0, bw, bh, '#fff'); rect(HT, x0, y0, bw, bh, 'rgb(196,196,196)');
    for(let k = 0; k < n; k++){ const t = n === 1 ? 0 : -L/2 + 1.3 + (L - 2.6)*k/(n - 1), cx = mx + ux*t, cy = my + uy*t, r = Math.max(0.4, m*0.42);
      disc(BR, [cx, cy], r + 0.08, '#000'); crystal(cx, cy, r); }
    rivet(mx - ux*(L/2 - 0.35) , my - uy*(L/2 - 0.35)); rivet(mx + ux*(L/2 - 0.35), my + uy*(L/2 - 0.35));
  }

  { const k = 0.6, X0 = c.x - 1.15, Y0 = c.y - 1.15, X1 = c.x + c.w + 1.15, Y1 = c.y + c.h + 1.15;
    poly(LG, [[X0 + k, Y0], [X1 - k, Y0], [X1, Y0 + k], [X1, Y1 - k], [X1 - k, Y1], [X0 + k, Y1], [X0, Y1 - k], [X0, Y0 + k]], '#fff', false, 0.1); }
}






function cirMagitekChip(c, K, h, e, mx, my, m, long, wide){
  const { HT, PD, PT, EA, LG, AR, poly, line, s } = K;
  const ring = (X, cx, cy, r, w, col, a0 = 0, a1 = Math.PI*2) => { X.strokeStyle = col; X.lineWidth = w*s; X.beginPath(); X.arc(cx*s, cy*s, r*s, a0, a1); X.stroke(); };
  const glow = (draw, a = 1) => { AR.globalAlpha = a; draw(AR, '#fff'); AR.globalAlpha = 1; draw(EA, e); };
  const gem = (cx, cy, rx, ry, rot = 0) => {
    const n = 6, pts = Array.from({ length: n }, (_, k) => { const a = rot + k/n*Math.PI*2; return [cx + Math.cos(a)*rx, cy + Math.sin(a)*ry]; });

    const bez = pts.map(([x, y]) => [cx + (x - cx)*1.22, cy + (y - cy)*1.22]);
    poly(PT, bez, '#fff'); poly(HT, bez, 'rgb(212,212,212)'); poly(PD, bez, '#fff');
    poly(PD, pts, '#000'); poly(HT, pts, 'rgb(236,236,236)');
    glow((X, col) => poly(X, pts, col), 0.75);
    const tbl = pts.map(([x, y]) => [cx + (x - cx)*0.45, cy + (y - cy)*0.45]);
    glow((X, col) => poly(X, tbl, col), 1);
    for(let k = 0; k < n; k++){ line(HT, [pts[k], tbl[k]], 0.07*s, 'rgb(255,255,255)'); line(AR, [pts[k], tbl[k]], 0.08*s, '#fff'); } };
  if(!long){
    const R = Math.max(c.w, c.h)/2 + 0.9, n = 5 + Math.floor(h(6)*3);

    for(const X of [LG]){ ring(X, mx, my, R, 0.12, '#fff'); ring(X, mx, my, R*0.8, 0.1, '#fff'); }
    glow((X, col) => { ring(X, mx, my, R, 0.16, col); ring(X, mx, my, R*0.8, 0.12, col); }, 0.7);
    const star = Array.from({ length: n }, (_, k) => { const a = -Math.PI/2 + k/n*Math.PI*2 + h(7); return [mx + Math.cos(a)*R*0.8, my + Math.sin(a)*R*0.8]; });
    for(let k = 0; k < n; k++){ const A = star[k], B = star[(k + 2) % n]; line(LG, [A, B], 0.08*s, '#fff'); AR.globalAlpha = 0.5; line(AR, [A, B], 0.1*s, '#fff'); AR.globalAlpha = 1; line(EA, [A, B], 0.1*s, e); }

    const nr = Math.max(6, Math.floor(R*2*Math.PI*0.9/1.2));
    for(let k = 0; k < nr; k++){ const a = k/nr*Math.PI*2, rr = R*0.9, bits = CIR_FONT['abcdefghijkl'[Math.floor(h(20 + k)*12)]], px = 0.13, x0 = mx + Math.cos(a)*rr - px*1.5, y0 = my + Math.sin(a)*rr - px*2.5;
      for(let r = 0; r < 5; r++) for(let q = 0; q < 3; q++) if(bits[r*3 + q] === '1'){ LG.fillStyle = '#fff'; LG.fillRect((x0 + q*px)*s, (y0 + r*px)*s, px*0.9*s, px*0.9*s); AR.globalAlpha = 0.6; AR.fillStyle = '#fff'; AR.fillRect((x0 + q*px)*s, (y0 + r*px)*s, px*0.9*s, px*0.9*s); AR.globalAlpha = 1; } }

    gem(mx, my, m*0.32 + 0.2, (m*0.32 + 0.2)*1.15, -Math.PI/2);

    for(const p of c.pins){ if(p.rank < 0) continue; const a = Math.atan2(p.y - my, p.x - mx), r0 = m*0.42 + 0.3, sx = mx + Math.cos(a)*r0, sy = my + Math.sin(a)*r0, k1 = [(sx + p.x)/2 + Math.sin(a)*0.6, (sy + p.y)/2 - Math.cos(a)*0.6];
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i/8; return [(1 - t)*(1 - t)*sx + 2*(1 - t)*t*k1[0] + t*t*p.x, (1 - t)*(1 - t)*sy + 2*(1 - t)*t*k1[1] + t*t*p.y]; });
      line(HT, pts, 0.16*s, 'rgb(150,150,150)'); line(AR, pts, 0.1*s, '#fff'); line(EA, pts, 0.22*s, K.g(0.1 + 0.85*p.rank)); }


    if(h(8) < 0.55){ AR.globalAlpha = 0.4; for(const [rr, a0, span] of [[R + 0.28, h(9)*6.3, 4.2], [R + 0.5, h(10)*6.3, 2.6]]){ ring(AR, mx, my, rr, 0.07, '#fff', a0, a0 + span);
        for(let k = 0; k < 24; k++){ const a = a0 + span*k/24; line(AR, [[mx + Math.cos(a)*rr, my + Math.sin(a)*rr], [mx + Math.cos(a)*(rr + 0.16), my + Math.sin(a)*(rr + 0.16)]], 0.05*s, '#fff'); } }
      AR.globalAlpha = 1; }
  } else {

    const L = Math.max(c.w, c.h), ux = wide ? 1 : 0, uy = wide ? 0 : 1, vx = uy, vy = ux, half = L/2 - 0.2, t = Math.max(0.45, m*0.38);
    const rod = [[-half - t*0.8, 0], [-half, -t], [half, -t], [half + t*0.8, 0], [half, t], [-half, t]].map(([a, b]) => [mx + ux*a + vx*b, my + uy*a + vy*b]);
    const cradle = rod.map(([x, y]) => [mx + (x - mx)*1.08 + vx*0, my + (y - my)*1.35]);
    poly(PT, cradle, '#fff'); poly(HT, cradle, 'rgb(200,200,200)'); poly(PD, cradle, '#fff'); poly(PD, rod, '#000');
    poly(HT, rod, 'rgb(240,240,240)'); glow((X, col) => poly(X, rod, col), 0.75);
    glow((X, col) => line(X, [[mx - ux*half + vx*0, my - uy*half], [mx + ux*half, my + uy*half]], 0.16*s, col), 1);
    for(const sg of [-1, 1]) line(HT, [[mx - ux*half + vx*sg*t*0.5, my - uy*half + vy*sg*t*0.5], [mx + ux*half + vx*sg*t*0.5, my + uy*half + vy*sg*t*0.5]], 0.06*s, 'rgb(255,255,255)');
    const n = Math.max(2, Math.floor(L/1.1)); for(let k = 0; k < n; k++){ const a = -half + 0.5 + (2*half - 1)*k/Math.max(1, n - 1), x = mx + ux*a + vx*(t + 0.75) - 0.2, y = my + uy*a + vy*(t + 0.75) - 0.3, bits = CIR_FONT['abcdefghijkl'[Math.floor(h(30 + k)*12)]];
      for(let r = 0; r < 5; r++) for(let q = 0; q < 3; q++) if(bits[r*3 + q] === '1'){ LG.fillStyle = '#fff'; LG.fillRect((x + q*0.13)*s, (y + r*0.13)*s, 0.12*s, 0.12*s); } }
  }
}

function genDrawCircuit(B, ww, wh, s, o){
  const mk = () => kitCanvas(ww, wh), cv = {}, fillAll = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, ww, wh); };
  for(const k of ['copper', 'height', 'each', 'data', 'pads', 'parts', 'legend', 'brass', 'arcana']){ const [c, x] = mk(); fillAll(x, k === 'height' ? 'rgb(77,77,77)' : '#000'); x.lineCap = 'round'; x.lineJoin = 'round'; cv[k] = [c, x]; }
  const g = v => { const q = Math.round(Math.max(0, Math.min(1, v))*255); return `rgb(${q},${q},${q})`; };
  const line = (x, pts, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0]*s, p[1]*s) : x.moveTo(p[0]*s, p[1]*s)); x.stroke(); };
  const disc = (x, p, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(p[0]*s, p[1]*s, r*s, 0, Math.PI*2); x.fill(); };
  const rect = (x, X, Y, W, H, col) => { x.fillStyle = col; x.fillRect(X*s, Y*s, W*s, H*s); };
  const [, CU] = cv.copper, [, HT] = cv.height, [, EA] = cv.each, [, DA] = cv.data, [, PD] = cv.pads, [, PT] = cv.parts, [, LG] = cv.legend, [, BR] = cv.brass, [, AR] = cv.arcana;
  const tw = 0.34;

  for(const tr of B.traces){
    const e = g(0.1 + 0.85*tr.rank);
    line(CU, tr.pts, tw*s, '#fff'); line(HT, tr.pts, tw*s, 'rgb(107,107,107)'); line(EA, tr.pts, 0.78*s, e);
    const ends = [];
    if(tr.start === 'via') ends.push([tr.pts[0], 'via']);
    if(tr.end) ends.push([tr.pts[tr.pts.length - 1], tr.end]);
    for(const [p, kind] of ends){
      if(kind === 'via'){ disc(CU, p, 0.4, '#fff'); disc(HT, p, 0.4, 'rgb(117,117,117)'); disc(HT, p, 0.16, 'rgb(31,31,31)'); disc(CU, p, 0.16, '#000'); disc(PD, p, 0.4, '#fff'); disc(PD, p, 0.16, '#000'); disc(EA, p, 0.46, e); }
      else { rect(CU, p[0] - 0.36, p[1] - 0.36, 0.72, 0.72, '#fff'); rect(HT, p[0] - 0.36, p[1] - 0.36, 0.72, 0.72, 'rgb(117,117,117)'); rect(PD, p[0] - 0.36, p[1] - 0.36, 0.72, 0.72, '#fff'); rect(EA, p[0] - 0.42, p[1] - 0.42, 0.84, 0.84, e); }
    }
  }

  const write = (txt, X, Y, px = 0.24) => { let x0 = X; for(const ch of txt){ const bits = CIR_FONT[ch] || ''; for(let r = 0; r < 5; r++) for(let q = 0; q < 3; q++) if(bits[r*3 + q] === '1') rect(LG, x0 + q*px, Y + r*px, px*0.92, px*0.92, '#fff'); x0 += px*4; } };
  const poly = (x, pts, col, fill = true, w = 0.12) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0]*s, p[1]*s) : x.moveTo(p[0]*s, p[1]*s)); x.closePath();
    if(fill){ x.fillStyle = col; x.fill(); } else { x.strokeStyle = col; x.lineWidth = w*s; x.stroke(); } };


  for(const c of B.chips){
    if(c.era){ cirEraChip(c, { CU, HT, PD, PT, EA, LG, BR, AR, rect, disc, line, poly, s, tw, g });
      for(const p of c.pins){ const [dx, dy] = CIR_DIRS[p.dir], L = 0.75, W = 0.4, cx = p.x - dx*0.15, cy = p.y - dy*0.15;
        const [X, Y, Wd, Hd] = dx ? [cx - L/2, cy - W/2, L, W] : [cx - W/2, cy - L/2, W, L];
        rect(CU, X, Y, Wd, Hd, '#fff'); rect(PD, X, Y, Wd, Hd, '#fff'); rect(HT, X, Y, Wd, Hd, 'rgb(122,122,122)');
        if(p.rank >= 0) rect(EA, X - 0.05, Y - 0.05, Wd + 0.1, Hd + 0.1, g(0.1 + 0.85*p.rank)); }
      continue; }
    rect(PT, c.x - 0.1, c.y - 0.1, c.w + 0.2, c.h + 0.2, '#fff');
    rect(HT, c.x - 0.1, c.y - 0.1, c.w + 0.2, c.h + 0.2, 'rgb(205,205,205)'); rect(HT, c.x + 0.25, c.y + 0.25, c.w - 0.5, c.h - 0.5, 'rgb(218,218,218)');
    disc(HT, [c.x + 0.9, c.y + 0.9], 0.3, 'rgb(196,196,196)');
    for(const p of c.pins){ const [dx, dy] = CIR_DIRS[p.dir], L = 0.75, W = 0.4, cx = p.x - dx*0.15, cy = p.y - dy*0.15;
      const [X, Y, Wd, Hd] = dx ? [cx - L/2, cy - W/2, L, W] : [cx - W/2, cy - L/2, W, L];
      rect(CU, X, Y, Wd, Hd, '#fff'); rect(PD, X, Y, Wd, Hd, '#fff'); rect(HT, X, Y, Wd, Hd, 'rgb(122,122,122)');
      if(p.rank >= 0) rect(EA, X - 0.05, Y - 0.05, Wd + 0.1, Hd + 0.1, g(0.1 + 0.85*p.rank)); }

    LG.strokeStyle = '#fff'; LG.lineWidth = 0.12*s; LG.strokeRect((c.x - 1.15)*s, (c.y - 1.15)*s, (c.w + 2.3)*s, (c.h + 2.3)*s);
    disc(LG, [c.x - 1.15, c.y - 1.15], 0.32, '#fff');

    if(c.mark) c.mark.forEach((t, i) => write(t, c.x + c.w/2 - t.length*0.36 + 0.04, c.y + c.h/2 - c.mark.length*0.5 + i*1.0 + 0.1, 0.18));
  }

  for(const p of B.smd){
    const [a, b] = p.horiz ? [[p.x, p.y + 0.5, 0.9, 1], [p.x + 2.1, p.y + 0.5, 0.9, 1]] : [[p.x + 0.5, p.y, 1, 0.9], [p.x + 0.5, p.y + 2.1, 1, 0.9]];
    for(const q of [a, b]){ rect(CU, ...q, '#fff'); rect(PD, ...q, '#fff'); rect(HT, ...q, 'rgb(122,122,122)'); }
    const body = p.horiz ? [p.x + 0.55, p.y + 0.45, 1.9, 1.1] : [p.x + 0.45, p.y + 0.55, 1.1, 1.9];
    if(p.era === 4){

      const [bx, by, bw, bh] = body, e = g(0.1 + 0.85*((Math.sin((p.x*7 + p.y*13)*12.9898)*43758.5453 % 1 + 1) % 1)), cx = bx + bw/2, cy = by + bh/2;
      const pts = p.horiz ? [[bx, cy], [cx, by - 0.1], [bx + bw, cy], [cx, by + bh + 0.1]] : [[cx, by], [bx + bw + 0.1, cy], [cx, by + bh], [bx - 0.1, cy]];
      poly(PD, pts, '#000'); poly(HT, pts, 'rgb(232,232,232)'); poly(AR, pts, '#fff'); poly(EA, pts, e);
      line(HT, [pts[0], pts[2]], 0.06*s, 'rgb(255,255,255)');
      continue;
    }
    if(p.era === 3){

      const [bx, by, bw, bh] = body, e = g(0.1 + 0.85*((Math.sin((p.x*7 + p.y*13)*12.9898)*43758.5453 % 1 + 1) % 1));
      rect(PD, bx + 0.1, by + 0.1, bw - 0.2, bh - 0.2, 'rgb(90,90,90)'); rect(HT, bx, by, bw, bh, 'rgb(176,176,176)');
      const cap = p.horiz ? [[bx, by, 0.3, bh], [bx + bw - 0.3, by, 0.3, bh]] : [[bx, by, bw, 0.3], [bx, by + bh - 0.3, bw, 0.3]];
      for(const q of cap){ rect(BR, ...q, '#fff'); rect(HT, ...q, 'rgb(196,196,196)'); }
      const fil = p.horiz ? [[bx + 0.4, by + bh/2], [bx + bw - 0.4, by + bh/2]] : [[bx + bw/2, by + 0.4], [bx + bw/2, by + bh - 0.4]];
      line(CU, fil, 0.12*s, '#fff'); line(EA, fil, 0.3*s, e);
      continue;
    }
    rect(PT, ...body, p.cap ? 'rgb(150,150,150)' : '#fff'); rect(HT, ...body, p.cap ? 'rgb(168,168,168)' : 'rgb(158,158,158)');
    LG.strokeStyle = '#fff'; LG.lineWidth = 0.1*s; LG.strokeRect((p.x - 0.25)*s, (p.y - 0.25)*s, (p.w + 0.5)*s, (p.h + 0.5)*s);
  }

  for(const tr of B.traces){ if(tr.era !== 4 || tr.pts.length < 2) continue; line(AR, tr.pts, tw*0.32*s, '#fff'); }

  for(const tr of B.traces){ if(tr.era !== 3 || tr.pts.length < 2) continue;
    let best = 0, A = null, Bp = null; for(let i = 1; i < tr.pts.length; i++){ const l = Math.hypot(tr.pts[i][0] - tr.pts[i - 1][0], tr.pts[i][1] - tr.pts[i - 1][1]); if(l > best){ best = l; A = tr.pts[i - 1]; Bp = tr.pts[i]; } }
    if(best < 5) continue;
    const dx = (Bp[0] - A[0])/best, dy = (Bp[1] - A[1])/best, len = Math.min(best*0.5, 4), t0 = (best - len)/2, turns = Math.round(len/0.28);
    for(let k = 0; k <= turns; k++){ const t = t0 + len*k/turns, cx = A[0] + dx*t, cy = A[1] + dy*t;
      for(const [X, col, wd] of [[BR, '#fff', 0.09], [HT, 'rgb(190,190,190)', 0.09]]){ X.strokeStyle = col; X.lineWidth = wd*s; X.beginPath();
        X.ellipse(cx*s, cy*s, 0.12*s, 0.42*s, Math.atan2(dy, dx), 0, Math.PI*2); X.stroke(); } } }
  for(const v of B.vias){ disc(CU, v, 0.38, '#fff'); disc(CU, v, 0.15, '#000'); disc(PD, v, 0.38, '#fff'); disc(PD, v, 0.15, '#000'); disc(HT, v, 0.38, 'rgb(115,115,115)'); disc(HT, v, 0.15, 'rgb(31,31,31)'); }

  for(const nm of B.names) write(nm.text || nm.kind + nm.n, nm.x, nm.y, nm.px);
  for(const gl of B.glyphs || []) write(gl.text, gl.x, gl.y);

  for(const st of B.stamps || []){
    if(st.kind === 'egg'){ const bits = st.egg < 0 ? CIR_ENCELADUS : CIR_EGGS[st.egg], px = 0.38; for(let r = 0; r < 7; r++) for(let q = 0; q < 7; q++) if(bits[r*7 + q] === '1') rect(LG, st.x + q*px, st.y + r*px, px*0.9, px*0.9, '#fff'); continue; }
    if(st.kind === 'matrix'){ const px = 0.3; LG.strokeStyle = '#fff'; LG.lineWidth = 0.08*s; LG.strokeRect(st.x*s, st.y*s, 6*px*s, 6*px*s);
      st.bits.forEach((b, i) => { if(b) rect(LG, st.x + (i % 6)*px, st.y + Math.floor(i/6)*px, px*0.9, px*0.9, '#fff'); }); continue; }
    if(st.kind === 'barcode'){ for(const [x, w] of st.bars) rect(LG, st.x + 0.3 + x, st.y + 0.3, w, 1.5, '#fff'); write(st.code, st.x + 0.3, st.y + 2.05, 0.16); continue; }
    if(st.kind === 'warn'){ const cx = st.x + 1.2, cy = st.y + 1.05; poly(LG, [[cx, cy - 0.85], [cx + 0.95, cy + 0.75], [cx - 0.95, cy + 0.75]], '#fff', false, 0.12);
      write('!', cx - 0.3, cy - 0.35, 0.2); write(st.text, st.x + 2.6, st.y + 0.4); continue; }
    if(st.kind === 'tp'){ const p = [st.x + 0.9, st.y + 1]; disc(CU, p, 0.42, '#fff'); disc(PD, p, 0.42, '#fff'); disc(HT, p, 0.42, 'rgb(122,122,122)');
      LG.strokeStyle = '#fff'; LG.lineWidth = 0.08*s; LG.beginPath(); LG.arc(p[0]*s, p[1]*s, 0.68*s, 0, Math.PI*2); LG.stroke(); write(st.text, st.x + 1.8, st.y + 0.4); continue; }
    if(st.kind === 'maker'){ const cx = st.x + 1.5, cy = st.y + 1.5, n = st.lv === 3 ? 10 : st.lv === 4 ? 7 : st.lv ? 6 : 0;

      if(!n){ LG.strokeStyle = '#fff'; LG.lineWidth = 0.1*s; LG.beginPath(); LG.arc(cx*s, cy*s, 1.25*s, 0, Math.PI*2); LG.stroke(); }
      else poly(LG, Array.from({ length: st.lv === 3 ? n*2 : st.lv === 4 ? n : n }, (_, k) => { const N = st.lv === 3 ? n*2 : n, a = -Math.PI/2 + k/N*Math.PI*2*(st.lv === 4 ? 3 : 1), r = st.lv === 3 && k % 2 ? 1.05 : 1.3; return [cx + Math.cos(a)*r, cy + Math.sin(a)*r]; }), '#fff', false, 0.1);
      write(st.lv >= 3 ? 'abcdefghijkl'[st.text.charCodeAt(0) % 12] + 'abcdefghijkl'[st.text.charCodeAt(1) % 12] : st.text, cx - 0.9, cy - 0.6); continue; }
    if(st.kind === 'moons'){ for(let k = 0; k < 5; k++){ const cx = st.x + 0.75 + k*1.12, cy = st.y + 1, f = ((st.phase + k/8) % 1)*2 - 1;
        disc(LG, [cx, cy], 0.45, '#fff'); if(Math.abs(f) < 0.97) disc(LG, [cx + f*0.9, cy], 0.45, '#000'); } continue; }
    st.lines.forEach((t, i) => write(t, st.x + 0.3, st.y + 0.35 + i*1.45));
    if(st.box){ LG.strokeStyle = '#fff'; LG.lineWidth = 0.1*s; LG.strokeRect((st.x + 0.05)*s, (st.y + 0.05)*s, (st.w - 0.1)*s, (st.h - 0.1)*s); }
  }


  const flow = o.flow;
  if(flow > 0) B.traces.forEach((tr, tix) => { const ti = tr.id ?? tix;
    const P = tr.pts, seg = []; let L = 0;
    for(let i = 1; i < P.length; i++){ const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push([L, l, P[i - 1], P[i]]); L += l; }
    if(L < 1) return;
    const point = u => { for(const [s0, l, a, b] of seg) if(u <= s0 + l || seg[seg.length - 1][2] === a){ const f = l ? Math.max(0, Math.min(1, (u - s0)/l)) : 0; return [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f]; } return P[P.length - 1]; };
    const hs = k => { const v = Math.sin((ti + 1)*127.1 + k*311.7 + o.salt*17.3)*43758.5453; return v - Math.floor(v); };
    const slots = Math.ceil(L/3);
    for(let k = 0; k < slots; k++){
      if(hs(k*3) > flow*0.9) continue;
      const head = hs(k*3 + 1)*L, len = 0.8 + hs(k*3 + 2)*2.6*(0.5 + flow), back = hs(k*7 + 5) < 0.5;
      if(hs(k*5 + 9) < 0.28*flow){

        for(let b = 0; b < 6; b++){ if(hs(k*13 + b) < 0.45) continue; const u = head + (back ? -b : b)*0.42; if(u < 0 || u > L) continue; disc(DA, point(u), 0.13, '#fff'); }
        continue; }

      for(let q = 0; q < 10; q++){ const u0 = head - (back ? -1 : 1)*len*(q + 1)/10, u1 = head - (back ? -1 : 1)*len*q/10;
        if(Math.max(u0, u1) < 0 || Math.min(u0, u1) > L) continue;
        DA.globalAlpha = Math.pow(1 - q/10, 1.6); line(DA, [point(Math.max(0, Math.min(L, u0))), point(Math.max(0, Math.min(L, u1)))], tw*0.9*s, '#fff'); }
      DA.globalAlpha = 1; disc(DA, point(Math.max(0, Math.min(L, head))), 0.2, '#fff');
    }
  });
  return cv;
}





const mnHash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function mnValue(x, y, s){ const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
  const a = mnHash(xi, yi, s), b = mnHash(xi + 1, yi, s), c = mnHash(xi, yi + 1, s), d = mnHash(xi + 1, yi + 1, s);
  return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; }
function genMapNoise(X, Y, D, N, o){
  const out = new Float32Array(N), slope = new Float32Array(N), base = 1/Math.max(1e-6, o.size), seed = o.seed | 0, oct = Math.max(1, Math.min(14, Math.round(o.octaves)));
  const fbm = (x, y, foot) => {
    if(o.warp > 0){ const wx = (mnValue(x*base*0.5 + 17.3, y*base*0.5, seed + 7) - 0.5)*o.warp*o.size, wy = (mnValue(x*base*0.5, y*base*0.5 + 41.1, seed + 9) - 0.5)*o.warp*o.size; x += wx; y += wy; }
    let sum = 0, norm = 0, amp = 1, fq = base;
    for(let k = 0; k < oct; k++){

      const w = foot ? genClamp(1/(fq*foot) - 1) : 1;
      if(w <= 0){ sum += amp*0.5; norm += amp; break; }
      let nv = mnValue(x*fq, y*fq, seed + k*101);
      if(o.ridges > 0){ const r = 1 - Math.abs(2*nv - 1); nv = nv + (r*r - nv)*o.ridges; }
      sum += amp*(0.5 + (nv - 0.5)*w); norm += amp; amp *= o.rough; fq *= 2.03;
    }
    return sum/norm; };
  for(let i = 0; i < N; i++){
    const x = X ? X[i] : 0, y = Y ? Y[i] : 0, foot = D ? Math.max(1e-9, D[i]) : 0, v = fbm(x, y, foot);
    out[i] = v;


    if(o.steep > 0){ const e = Math.max(foot*2.5, o.size*1e-4), gx = (fbm(x + e, y, foot) - v)/e, gy = (fbm(x, y + e, foot) - v)/e, g = Math.hypot(gx, gy)*o.steep*o.size*4;
      slope[i] = 1 - 1/Math.sqrt(1 + g*g); }
  }
  return [out, slope];
}







const GS_TINTS = [[1, 1, 1], [0.55, 0.86, 0.6], [0.96, 0.7, 0.34], [0.52, 0.7, 1], [0.8, 0.96, 0.9], [0.78, 0.58, 0.95]];
function gsShards(aspX, aspY, o){
  const R = Math.random, salt = (R()*4294967296) >>> 0, area = aspX*aspY, n = Math.round(o.count*150*area), piles = [];
  for(let k = 0; k < 3; k++) piles.push([aspX*(0.2 + 0.6*R()), aspY*(0.2 + 0.6*R())]);
  const np = 1 + (salt % 3), out = [];
  for(let i = 0; i < n; i++){

    const r = mulberry32((salt + Math.imul(i + 1, 0x9E3779B1)) >>> 0), P = piles[Math.floor(r()*np)];
    const g = () => { let u = 0; while(!u) u = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r()); };

    const sig = 0.06 + 0.5*o.spread, flung = r() < Math.pow(o.spread, 1.5)*0.85, gx = g(), gy = g(), ux = r(), uy = r();
    let cx = flung ? aspX*(-0.05 + 1.1*ux) : P[0] + gx*sig*aspX*0.5, cy = flung ? aspY*(-0.05 + 1.1*uy) : P[1] + gy*sig*aspY*0.5;
    let size = o.size*(0.012 + 0.1*Math.pow(r(), 2.4)); const k = r() < 0.4 ? 3 : r() < 0.75 ? 4 : 5;


    if(o.lines && o.lines.length){
      if(o.fill){ const r2 = mulberry32((salt ^ 0x51ED27) + Math.imul(i + 1, 0x2545F491) >>> 0), Ln = gsPickLine(o.lines, r2()), lh = (Ln[3] - Ln[1])*aspY;
        cx = (Ln[0] + (Ln[2] - Ln[0])*r2())*aspX; cy = (Ln[1] + (Ln[3] - Ln[1])*r2())*aspY; size = lh*o.size*(0.1 + 0.55*Math.pow(r2(), 2)); }


      else if(o.around){ const pad = size*1.15;
        if(o.lines.some(L => cx >= L[0]*aspX - pad && cx <= L[2]*aspX + pad && cy >= L[1]*aspY - pad && cy <= L[3]*aspY + pad)){ size *= 1 - o.around; if(size < 0.002) continue; } }
      else if(o.lines.some(L => cx >= L[0]*aspX && cx <= L[2]*aspX && cy >= (L[1] - (L[3] - L[1])*0.2)*aspY && cy <= (L[3] + (L[3] - L[1])*0.2)*aspY)) size *= 0.4; }

    const angs = Array.from({ length: k }, (_, j) => (j + (r() - 0.5)*0.7)/k*Math.PI*2).sort((a, b) => a - b);
    const stretch = 1 + o.slivers*3.5*r(), rot = r()*Math.PI, cr = Math.cos(rot), sr = Math.sin(rot);
    const pts = angs.map(a => { const rr = size*(0.45 + 0.55*r()), x = Math.cos(a)*rr*stretch, y = Math.sin(a)*rr; return [cx + x*cr - y*sr, cy + x*sr + y*cr]; });

    const tl = 0.25 + 0.75*r()*r(), ta = r()*Math.PI*2, nx = Math.cos(ta)*tl*0.75, ny = Math.sin(ta)*tl*0.75, nl = Math.hypot(nx, ny, 1), lift = size*(0.04 + 0.4*r()*r()), tinted = r() < o.colors, tint = tinted ? GS_TINTS[1 + Math.floor(r()*(GS_TINTS.length - 1))] : GS_TINTS[0];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for(const p of pts){ x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    const mx = pts.reduce((a, p) => a + p[0], 0)/k, my = pts.reduce((a, p) => a + p[1], 0)/k;

    out.push({ pts, n: [nx/nl, ny/nl, 1/nl], lift, tint, edge: tinted ? tint : [0.82, 1, 0.9], size, mx, my, box: [x0, y0, x1, y1], th: size*(0.025 + 0.03*r()) });
  }
  return out;
}

function gsPickLine(lines, u){ const a = lines.map(L => Math.max(1e-6, (L[2] - L[0])*(L[3] - L[1]))), tot = a.reduce((x, y) => x + y, 0); let acc = 0;
  for(let i = 0; i < lines.length; i++){ acc += a[i]/tot; if(u <= acc) return lines[i]; } return lines[lines.length - 1]; }

const genLinesOf = text => String(text || '').split(';').map(p => p.split(',').map(Number)).filter(v => v.length >= 4 && v.slice(0, 4).every(isFinite) && v[2] > v[0] && v[3] > v[1]);

function gsDist(pts, x, y){
  let d2 = Infinity, ex = 0, ey = 0, inside = false;
  for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){
    const ax = pts[j][0], ay = pts[j][1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, L2 = dx*dx + dy*dy || 1e-12, t = Math.max(0, Math.min(1, ((x - ax)*dx + (y - ay)*dy)/L2));
    const qx = ax + dx*t - x, qy = ay + dy*t - y, q2 = qx*qx + qy*qy;
    if(q2 < d2){ d2 = q2; const l = Math.sqrt(L2); ex = dy/l; ey = -dx/l; }
    if((ay > y) !== (pts[i][1] > y) && x < ax + (y - ay)*dx/dy) inside = !inside;
  }
  return [inside ? Math.sqrt(d2) : -Math.sqrt(d2), ex, ey];
}
function gsRender(ww, wh, unit, S, o, cam, ground){
  const N = ww*wh, aspX = ww/unit, aspY = wh/unit, out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, cov = new Float32Array(N), cau = new Float32Array(N);

  const a = (o.deg - 90)*Math.PI/180, Ex = Math.max(3, 90 - 78*Math.min(1.3, o.reach))*Math.PI/180, Lx = Math.cos(a)*Math.cos(Ex), Ly = Math.sin(a)*Math.cos(Ex), Lz = Math.sin(Ex);
  const hl = Math.hypot(Lx, Ly, Lz + 1), Hx = Lx/hl, Hy = Ly/hl, Hz = (Lz + 1)/hl, ax = Math.cos(a), ay = Math.sin(a), cot = Math.cos(Ex)/Math.sin(Ex);

  const cs = 0.05, gx0 = -2, gy0 = -2, gw = Math.ceil((aspX + 4)/cs), gh = Math.ceil((aspY + 4)/cs), cells = new Map();
  for(const sh of S){ const off = Math.min(sh.size*3, sh.lift*cot); sh.ox = -ax*off; sh.oy = -ay*off; const m = sh.size*0.15;
    const bx0 = Math.min(sh.box[0], sh.box[0] + sh.ox) - m, by0 = Math.min(sh.box[1], sh.box[1] + sh.oy) - m, bx1 = Math.max(sh.box[2], sh.box[2] + sh.ox) + m, by1 = Math.max(sh.box[3], sh.box[3] + sh.oy) + m;
    for(let cy = Math.max(0, Math.floor((by0 - gy0)/cs)); cy <= Math.min(gh - 1, Math.floor((by1 - gy0)/cs)); cy++)
      for(let cx = Math.max(0, Math.floor((bx0 - gx0)/cs)); cx <= Math.min(gw - 1, Math.floor((bx1 - gx0)/cs)); cx++){ const key = cy*gw + cx; let l = cells.get(key); if(!l) cells.set(key, l = []); l.push(sh); } }
  const look = (F, x, y) => { x = Math.max(0, Math.min(ww - 1.001, x)); y = Math.max(0, Math.min(wh - 1.001, y)); const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0*ww + x0, j = Math.min(wh - 1, y0 + 1)*ww + x0, x1 = x0 < ww - 1 ? 1 : 0;
    return (F[i]*(1 - fx) + F[i + x1]*fx)*(1 - fy) + (F[j]*(1 - fx) + F[j + x1]*fx)*fy; };
  const base = [0, 0, 0], col = [0, 0, 0];
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const q = y*ww + x; let px, py, fp;
    if(cam){ const g = cam.toGround((x + 0.5)/unit, (y + 0.5)/unit); if(!g){ for(const [c, F] of [[0, out.r], [1, out.g], [2, out.b]]) F[q] = ground ? [ground.r, ground.g, ground.b][c][q] : 128/255; continue; } px = g[0]; py = g[1]; fp = g[3]/unit; }
    else { px = (x + 0.5)/unit; py = (y + 0.5)/unit; fp = 1/unit; }
    if(ground){ base[0] = ground.r[q]; base[1] = ground.g[q]; base[2] = ground.b[q]; } else base[0] = base[1] = base[2] = 128/255;
    const cx = Math.floor((px - gx0)/cs), cy = Math.floor((py - gy0)/cs), list = cx >= 0 && cy >= 0 && cx < gw && cy < gh ? cells.get(cy*gw + cx) : null;
    if(!list){ out.r[q] = base[0]; out.g[q] = base[1]; out.b[q] = base[2]; continue; }

    let shade = 0, cl = [0, 0, 0];
    for(const sh of list){ const qx = px - sh.ox, qy = py - sh.oy, soft = fp + sh.lift*0.3;
      const ds = gsDist(sh.pts, qx, qy)[0]; if(ds < -soft*2) continue;
      shade = Math.max(shade, genClamp(0.5 + ds/soft)*o.shadows);
      for(let c = 0; c < 3; c++){ const k = 0.86 - c*0.03, dc = gsDist(sh.pts, sh.mx + (qx - sh.mx)/k, sh.my + (qy - sh.my)/k)[0]*k, w = Math.max(fp, sh.size*0.02) + sh.lift*0.08;
        if(dc < -w*3) continue; const inner = genClamp(0.5 + dc/w), edge = Math.exp(-(dc*dc)/(w*w));
        cl[c] += o.caustics*(0.22*inner + 0.75*edge)*(0.4 + 0.6*sh.tint[c]); } }
    for(let c = 0; c < 3; c++){ const v = base[c]*(1 - 0.28*shade); base[c] = 1 - (1 - v)*(1 - Math.min(1, cl[c])); }
    cau[q] = Math.min(1, (cl[0] + cl[1] + cl[2])/3);

    for(const sh of list){
      const [sd, ex, ey] = gsDist(sh.pts, px, py), c = genClamp(0.5 + sd/fp); if(c <= 0) continue;
      if(c > cov[q]) cov[q] = c;
      const n = sh.n, spec = Math.pow(Math.max(0, n[0]*Hx + n[1]*Hy + n[2]*Hz), 70)*o.glints*1.2, face = 0.035 + 0.09*Math.max(0, n[0]*ax + n[1]*ay)/0.3;
      const ew = Math.max(sh.th, fp*1.2), facing = ex*ax + ey*ay, inner = 0.12*Math.exp(-Math.pow((sd - ew*1.7)/(ew*0.6), 2));

      let cd = Infinity; for(const p of sh.pts){ const d = Math.hypot(p[0] - px, p[1] - py); if(d < cd) cd = d; }
      const corner = Math.max(0, facing)*Math.exp(-(cd*cd)/(ew*ew*6))*o.glints;
      for(let ch = 0; ch < 3; ch++){

        let v = ground ? look([ground.r, ground.g, ground.b][ch], x + n[0]*sh.th*unit*6, y + n[1]*sh.th*unit*6) : base[ch];

        if(ground) v = 1 - (1 - v*(1 - 0.28*shade))*(1 - Math.min(1, cl[ch]));
        v *= (0.9 + 0.1*sh.tint[ch])*(1 - 0.35*(1 - sh.tint[ch]));

        const band = genClamp(1 - sd/(ew*(1.25 - 0.2*ch))), L = face*sh.tint[ch] + spec + band*(Math.max(0, facing)*0.85 + 0.08)*sh.edge[ch] + corner*1.5;
        v = v*(1 - band*Math.max(0, -facing)*0.3 - inner);
        col[ch] = 1 - (1 - v)*(1 - Math.min(1, L));
      }
      for(let ch = 0; ch < 3; ch++) base[ch] = base[ch]*(1 - c) + col[ch]*c;

      if(o.lensDX){ o.lensDX[q] = o.lensDX[q]*(1 - c) + n[0]*sh.th*unit*6*c; o.lensDY[q] = o.lensDY[q]*(1 - c) + n[1]*sh.th*unit*6*c; }
    }
    out.r[q] = base[0]; out.g[q] = base[1]; out.b[q] = base[2];
  }
  return [out, cov, cau];
}







function dwWebs(aspX, aspY, o){
  const R = Math.random, salt = (R()*4294967296) >>> 0, webs = [], nW = o.fill && o.lines && o.lines.length ? Math.max(o.lines.length, 1 + Math.round(o.webs*4)) : 1 + Math.round(o.webs*4);
  for(let w = 0; w < nW; w++){

    const r = mulberry32((salt + Math.imul(w + 1, 0x85EBCA6B)) >>> 0); let size = Math.min(aspX, aspY)*(w ? 0.16 + 0.22*r() : 0.32 + 0.12*r())*o.size;


    let hx = 0, hy = 0, best = -Infinity;
    const onWords = (x, y) => (o.lines || []).some(L => x >= L[0]*aspX && x <= L[2]*aspX && y >= L[1]*aspY - 0.03 && y <= L[3]*aspY + 0.03);
    for(let t = 0; t < 6; t++){ const x = aspX*(0.12 + 0.76*r()), y = aspY*(0.12 + 0.76*r()), d = webs.reduce((m, W) => Math.min(m, Math.hypot(x - W.hx, y - W.hy) - W.size*0.8), 9) - (o.fill ? 0 : onWords(x, y) ? 5 : 0);
      if(d > best){ best = d; hx = x; hy = y; } }

    if(o.fill && o.lines && o.lines.length){ const Ln = o.lines[w % o.lines.length], u = r(); hx = (Ln[0] + (Ln[2] - Ln[0])*(0.15 + 0.7*u))*aspX; hy = (Ln[1] + Ln[3])/2*aspY; size = (Ln[3] - Ln[1])*aspY*1.1*o.size; }

    else if(o.around && o.lines && o.lines.length){ const room = o.lines.reduce((m, L) => Math.min(m, Math.hypot(Math.max(L[0]*aspX - hx, 0, hx - L[2]*aspX), Math.max(L[1]*aspY - hy, 0, hy - L[3]*aspY))), 9);
      size = size*(1 - o.around) + Math.max(Math.min(aspX, aspY)*0.05, Math.min(size, room*0.8))*o.around; }

    const nf = 4 + Math.floor(r()*4), rot = r()*Math.PI*2, frame = Array.from({ length: nf }, (_, k) => { const t = rot + (k + (r() - 0.5)*0.55)/nf*Math.PI*2, s2 = Math.sin(t) > 0 ? 1.15 : 0.9;
      return [hx + Math.cos(t)*size*(0.8 + 0.35*r()), hy + Math.sin(t)*size*(0.75 + 0.35*r())*s2]; });

    const tears = Array.from({ length: 3 }, (_, k) => ({ at: r()*Math.PI*2, wide: 0.25 + 0.6*r(), r0: 0.15 + 0.5*r(), r1: 0.55 + 0.6*r(), need: k*0.3 + 0.08*r(), hang: r() }));
    webs.push({ hx, hy, size, spokes: 20 + Math.floor(r()*14), turns: Math.round(8 + o.threads*28*(0.8 + 0.4*r())), frame, tears, rot, salt: (r()*1e6) | 0,
      anchors: frame.map(p => { const k = 1.5 + r()*3; return [p[0] + (p[0] - hx)*k, p[1] + (p[1] - hy)*k]; }) });
  }
  return webs;
}
const dwHue = h => [0, 1/3, 2/3].map(o => genClamp(Math.abs(((h + o) % 1)*6 - 3) - 1)*0.75 + 0.25);

function dwReach(W, t){ const dx = Math.cos(t), dy = Math.sin(t); let best = W.size;
  for(let i = 0, j = W.frame.length - 1; i < W.frame.length; j = i++){ const ax = W.frame[j][0] - W.hx, ay = W.frame[j][1] - W.hy, bx = W.frame[i][0] - W.hx, by = W.frame[i][1] - W.hy, ex = bx - ax, ey = by - ay, den = dx*ey - dy*ex;
    if(Math.abs(den) < 1e-9) continue; const s = (ax*ey - ay*ex)/den, u = (ax*dy - ay*dx)/den; if(s > 0 && u >= 0 && u <= 1) best = Math.min(best, s); }
  return best; }
function dwDraw(ww, wh, unit, webs, o, E){
  const [tc, tx] = kitCanvas(ww, wh), [gc, gx] = kitCanvas(ww, wh), [dc, dxx] = kitCanvas(ww, wh);
  for(const X of [tx, gx, dxx]){ X.fillStyle = '#000'; X.fillRect(0, 0, ww, wh); X.lineCap = 'round'; X.lineJoin = 'round'; }
  const a = (o.deg - 90)*Math.PI/180, Lx = Math.cos(a), Ly = Math.sin(a), thin = E.px(0.9), drops = []; let cur = null, rr = Math.random;


  const silk = (pts, w0, alpha) => {
    let w = E.px(w0)*o.width, al = alpha; if(w < thin){ al *= w/thin; w = thin; } tx.lineWidth = w; gx.lineWidth = w*1.4;
    tx.globalAlpha = al; tx.strokeStyle = '#fff'; tx.beginPath(); pts.forEach((p, i) => i ? tx.lineTo(p[0]*unit, p[1]*unit) : tx.moveTo(p[0]*unit, p[1]*unit)); tx.stroke();
    for(let i = 1; i < pts.length; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, across = Math.abs(dx*Ly - dy*Lx)/l;
      const gl = Math.pow(across, 3)*Math.min(1, al*1.6); if(gl < 0.03) continue;
      const d = cur ? Math.hypot((x0 + x1)/2 - cur.hx, (y0 + y1)/2 - cur.hy)/cur.size : 0, hc = dwHue((across*1.4 + d*1.6 + 0.55) % 1), k = o.irid;
      gx.globalAlpha = gl; gx.strokeStyle = `rgb(${hc.map(c => Math.round(255*(1 - k + k*c))).join(',')})`; gx.beginPath(); gx.moveTo(x0*unit, y0*unit); gx.lineTo(x1*unit, y1*unit); gx.stroke(); } };

  const bead = (pts, W, share) => { if(o.dew <= 0) return;
    for(let i = 1; i < pts.length; i++){ const A = pts[i - 1], B = pts[i], len = Math.hypot(B[0] - A[0], B[1] - A[1]); let u = rr()*0.01;
      while(u < len){ const v = u/len, P = [A[0] + (B[0] - A[0])*v, A[1] + (B[1] - A[1])*v], fall = genClamp((P[1] - W.hy)/W.size*0.5 + 0.5);
        const rad = o.dropSize*(0.0011 + 0.0028*rr()*(0.4 + 0.8*fall))*(0.6 + 0.6*o.dew);
        if(rr() < share*(0.2 + 0.8*o.dew)){ drops.push([P[0], P[1], rad]); if(rr() < 0.5) drops.push([P[0] + (B[0] - A[0])/len*rad*3.2, P[1] + (B[1] - A[1])/len*rad*3.2, rad*0.4]); }
        u += rad*(5 + 9*(1 - o.dew))*(0.7 + 0.6*rr()); } } };
  for(const W of webs){ cur = W;
    const r = mulberry32(W.salt); rr = r;

    const torn = (t, f) => W.tears.some(T => o.torn > T.need && f > T.r0 && f < T.r1 && Math.abs(((t - T.at) % (Math.PI*2) + Math.PI*3) % (Math.PI*2) - Math.PI) < T.wide*Math.min(1, (o.torn - T.need)*3));

    for(let i = 0; i < W.frame.length; i++){ const f = W.frame[i], g = W.frame[(i + 1) % W.frame.length], A = W.anchors[i];
      silk([f, A], 1.8, 0.6); const fr = [f, [(f[0] + g[0])/2, (f[1] + g[1])/2 + Math.hypot(g[0] - f[0], g[1] - f[1])*o.sag*0.03], g]; silk(fr, 1.8, 0.7); bead(fr, W, 0.35); }

    const sp = Array.from({ length: W.spokes }, (_, k) => W.rot + (k + (r() - 0.5)*0.4)/W.spokes*Math.PI*2), reach = sp.map(t => dwReach(W, t));
    sp.forEach((t, k) => { const P = [[W.hx, W.hy], [W.hx + Math.cos(t)*reach[k], W.hy + Math.sin(t)*reach[k]]]; silk(P, 1.2, 0.6); bead(P, W, 0.15); });
    for(let j = 1; j <= 3; j++){ const hr = W.size*0.02*j; silk(sp.map(t => [W.hx + Math.cos(t)*hr, W.hy + Math.sin(t)*hr]).concat([[W.hx + Math.cos(sp[0])*hr, W.hy + Math.sin(sp[0])*hr]]), 0.9, 0.5); }

    const free = 0.16;
    for(let k = 0; k < W.spokes; k++){ const t0 = sp[k], t1 = sp[(k + 1) % W.spokes] + (k === W.spokes - 1 ? Math.PI*2 : 0);
      for(let j = 0; j < W.turns; j++){ const f0 = free + (1 - free)*(j + (t0 - W.rot)/(Math.PI*2))/W.turns, f1 = free + (1 - free)*(j + (t1 - W.rot)/(Math.PI*2))/W.turns;
        const r0 = f0*reach[k]*0.97, r1 = f1*reach[(k + 1) % W.spokes]*0.97; if(Math.max(r0/reach[k], r1/reach[(k + 1) % W.spokes]) > 0.97 || f1 > 1) break;
        if(torn((t0 + t1)/2, (f0 + f1)/2)){

          if(r() < 0.12){ const P = [W.hx + Math.cos(t0)*r0, W.hy + Math.sin(t0)*r0], L = W.size*(0.03 + 0.1*r()), sw = (r() - 0.5)*L*0.6;
            const loose = [P, [P[0] + sw*0.5, P[1] + L*0.5], [P[0] + sw, P[1] + L]]; silk(loose, 0.8, 0.7); bead(loose, W, 0.8); }
          continue; }
        const A = [W.hx + Math.cos(t0)*r0, W.hy + Math.sin(t0)*r0], B = [W.hx + Math.cos(t1)*r1, W.hy + Math.sin(t1)*r1], len = Math.hypot(B[0] - A[0], B[1] - A[1]), sag = len*o.sag*0.18;
        const pts = Array.from({ length: 4 }, (_, i) => { const u = i/3; return [A[0] + (B[0] - A[0])*u, A[1] + (B[1] - A[1])*u + sag*4*u*(1 - u)]; });
        silk(pts, 0.9, 0.75); bead(pts, W, 1); } } }


  for(const [x, y, rad] of drops){ let r = rad*unit; const floor = E.px(1.2); let al = 1; if(r < floor){ al = (r/floor)*(r/floor); r = floor; }
    dxx.globalAlpha = al*0.45; dxx.fillStyle = '#fff'; dxx.beginPath(); dxx.arc(x*unit, y*unit, r, 0, Math.PI*2); dxx.fill();
    dxx.globalAlpha = al; dxx.strokeStyle = '#fff'; dxx.lineWidth = Math.max(E.px(0.5), r*0.3); dxx.beginPath(); dxx.arc(x*unit, y*unit, r*0.78, a + Math.PI*0.65, a + Math.PI*1.35); dxx.stroke();
    gx.globalAlpha = al; gx.fillStyle = '#fff'; gx.beginPath(); gx.arc((x + Lx*rad*0.42)*unit, (y + Ly*rad*0.42)*unit, Math.max(floor*0.75, r*0.28), 0, Math.PI*2); gx.fill(); }
  return [tc, gc, dc];
}






const ORB_WORLDS = ['seeded', 'gas', 'rocky', 'ice', 'cratered', 'molten'];
const ORB_FRAMES = ['seeded', 'centred', 'close', 'horizon', 'eclipse', 'belt', 'system', 'black hole', 'pulsar'];
 
function orbNoise(seed){
  const H = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440670441) + Math.imul(seed, 2246822519) | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0)/4294967296; };
  const s = t => t*t*(3 - 2*t);
  const vn = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z);
    const l = (a, b, t) => a + (b - a)*t;
    return l(l(l(H(X, Y, Z), H(X + 1, Y, Z), u), l(H(X, Y + 1, Z), H(X + 1, Y + 1, Z), u), v), l(l(H(X, Y, Z + 1), H(X + 1, Y, Z + 1), u), l(H(X, Y + 1, Z + 1), H(X + 1, Y + 1, Z + 1), u), v), w); };
  const fbm = (x, y, z, oct = 4) => { let t = 0, a = 0.5, f = 1, n = 0; for(let o = 0; o < oct; o++){ t += vn(x*f + o*17.3, y*f, z*f)*a; n += a; a *= 0.5; f *= 2.03; } return t/n; };
  return { vn, fbm };
}
 
function orbFrame(R, aw, ah, o){
  const rnd = (a, b) => a + R()*(b - a), pick = a => a[Math.floor(R()*a.length)];
  const W = ['gas', 'rocky', 'ice', 'cratered', 'molten'], world = () => o.world !== 'seeded' ? o.world : pick(W);
  let frame = o.frame;
  if(frame === 'seeded'){ const t = R(); frame = t < 0.16 ? 'none' : t < 0.32 ? 'centred' : t < 0.43 ? 'close' : t < 0.54 ? 'horizon' : t < 0.62 ? 'eclipse' : t < 0.72 ? 'belt' : t < 0.82 ? 'system' : t < 0.92 ? 'black hole' : 'pulsar'; }
  if(frame === 'none') return { frame, bodies: [] };
  const thirds = () => [aw*pick([1/3, 2/3, 0.5]) + rnd(-0.08, 0.08), ah*pick([1/3, 2/3, 0.4, 0.6]) + rnd(-0.08, 0.08)];
  const ringed = k => o.ring > 0 && (k === 'gas' || k === 'ice' || R() < 0.3) && R() < 0.25 + o.ring*0.75;
  const body = (cx, cy, r, kind, extra) => ({ cx, cy, r, kind, tilt: rnd(-0.45, 0.45) + o.turn, spin: rnd(0, 6.28), seed: Math.floor(R()*1e9), ring: null, rough: 0, ...extra });
  const withRing = b => { if(ringed(b.kind)) b.ring = { rin: rnd(1.25, 1.6), rout: rnd(1.8, 2.5)*(0.8 + o.ring*0.4), open: rnd(0.14, 0.42)*(R() < 0.5 ? 1 : -1), gaps: rnd(0.2, 1) }; return b; };
  const moons = m => { const out = [], n = Math.round(R()*o.moons*5);
    for(let i = 0; i < n; i++){ const a = rnd(0, 6.28), d = rnd(1.5, 3.4), r = m.r*rnd(0.07, 0.26), ca = Math.cos(m.tilt), sa = Math.sin(m.tilt);
      const ex = Math.cos(a)*d*m.r, ey = Math.sin(a)*d*m.r*(m.ring ? Math.abs(m.ring.open) : rnd(0.2, 0.7));
      out.push(body(m.cx + ex*ca - ey*sa, m.cy + ex*sa + ey*ca, r, R() < 0.6 ? 'cratered' : pick(['rocky', 'ice', 'molten']), { behind: Math.sin(a) < 0 })); }
    return out; };
  const S = o.size, B = [];
  if(frame === 'centred'){ const [x, y] = thirds(), m = withRing(body(x, y, rnd(0.13, 0.3)*S, world())); const ms = moons(m); B.push(...ms.filter(b => b.behind), m, ...ms.filter(b => !b.behind)); }
  else if(frame === 'close'){ const a = (Math.hypot(o.toward.x, o.toward.y) > 0.05 ? Math.atan2(o.toward.y, o.toward.x) + Math.PI : rnd(0, 6.28)) + rnd(-1, 1), r = rnd(0.55, 1.05)*S, m = withRing(body(aw/2 + Math.cos(a)*r*rnd(0.6, 1.1), ah/2 + Math.sin(a)*r*rnd(0.6, 1.1), r, world())); B.push(m, ...moons(m).filter(b => !b.behind).slice(0, 2)); }
  else if(frame === 'horizon'){ const r = rnd(1.4, 4)*S, show = rnd(0.2, 0.42), t = Math.hypot(o.toward.x, o.toward.y) > 0.05 ? Math.atan2(o.toward.y, o.toward.x) : -Math.PI/2;

    const a = t + Math.PI + rnd(-0.5, 0.5), ex = Math.cos(a), ey = Math.sin(a), reach = Math.abs(ex)*aw/2 + Math.abs(ey)*ah/2;
    const cx = aw/2 + ex*(reach + r - show*Math.min(aw, ah)), cy = ah/2 + ey*(reach + r - show*Math.min(aw, ah));
    B.push(body(cx, cy, r, world(), { tilt: a - Math.PI/2 + rnd(-0.2, 0.2), atmos: 1 })); const [x, y] = thirds(); if(R() < 0.6) B.unshift(body(aw - x, ah - y, rnd(0.03, 0.09)*S, pick(W))); }
  else if(frame === 'eclipse'){ const [x, y] = thirds(), r = rnd(0.12, 0.26)*S; B.push(body(x, y, r, world(), { eclipse: { dx: rnd(-0.12, 0.12)*r, dy: rnd(-0.12, 0.12)*r, r: r*rnd(0.92, 1.12) } })); }
  else if(frame === 'belt'){ const a = rnd(-0.6, 0.6), cx = aw/2, cy = ah*rnd(0.3, 0.7), n = Math.round(rnd(22, 60)*(0.6 + o.moons*0.8));
    for(let i = 0; i < n; i++){ const t = rnd(-1, 1)*1.2, off = (R() + R() + R() - 1.5)*0.18, near = R(), r = (0.008 + Math.pow(near, 5)*0.12)*S;
      B.push(body(cx + Math.cos(a)*t - Math.sin(a)*off, cy + Math.sin(a)*t + Math.cos(a)*off, r, R() < 0.8 ? 'cratered' : 'rocky', { rough: rnd(0.15, 0.4), near })); }
    B.sort((p, q) => p.near - q.near); }


  else if(frame === 'black hole'){ const [x, y] = thirds(), r = rnd(0.05, 0.11)*S;
    B.push(body(x, y, r, 'void', { tilt: rnd(-0.35, 0.35) + o.turn, hole: { beam: R() < 0.5 ? 1 : -1 }, ring: { rin: rnd(1.5, 1.9), rout: rnd(3, 4.6), open: rnd(0.08, 0.26)*(R() < 0.5 ? 1 : -1), gaps: rnd(0.1, 0.5), lit: 1 } })); }
  else if(frame === 'pulsar'){ const [x, y] = thirds(); B.push(body(x, y, rnd(0.012, 0.025)*S, 'star', { tilt: rnd(-1.2, 1.2) + o.turn, pulsar: { k: rnd(5, 11), reach: rnd(10, 18) } })); }
  else { const n = 2 + Math.floor(R()*3); for(let i = 0; i < n; i++){ const r = rnd(0.04, 0.16)*S; B.push(withRing(body(rnd(0.1, 0.9)*aw, rnd(0.1, 0.9)*ah, r, i ? pick(W) : world()))); } B.sort((p, q) => p.r - q.r); }
  return { frame, bodies: B };
}





const SPIKE_STYLES = ['webb', 'hubble'];
function genSpikes(ww, wh, unit, o){
  const R = mulberry32(o.seed), N = ww*wh, stars = new Float32Array(N), spikes = new Float32Array(N), tips = new Float32Array(N);
  const add = (F, x, y, v) => { if(x < 0 || y < 0 || x >= ww || y >= wh) return; const q = (y | 0)*ww + (x | 0); F[q] = Math.min(1.5, F[q] + v); };
  const where = o.where, placeOk = (x, y) => !where || R() < where[Math.min(wh - 1, Math.max(0, y | 0))*ww + Math.min(ww - 1, Math.max(0, x | 0))];
  const place = () => { for(let k = 0; k < 14; k++){ const x = R()*ww, y = R()*wh; if(placeOk(x, y)) return [x, y]; } return null; };

  const nDots = Math.round(o.dots*2400*ww*wh/(unit*unit)*0.6);
  for(let i = 0; i < nDots; i++){ const p = place(); if(!p) continue; const b = Math.pow(R(), 3)*0.9 + 0.1, r = R() < 0.12 ? 0.8 + R()*1.6 : 0;
    if(!r){ add(stars, p[0], p[1], b); continue; }
    const rp = r*unit/600, Rr = Math.ceil(rp*2.5); for(let dy = -Rr; dy <= Rr; dy++) for(let dx = -Rr; dx <= Rr; dx++){ const d2 = (dx*dx + dy*dy)/(rp*rp + 1e-6); if(d2 < 6.25) add(stars, p[0] + dx, p[1] + dy, b*Math.exp(-d2)); } }

  const nBig = Math.round(1 + o.count*24), webb = o.style === 'webb';
  const dirs = webb ? [90, 30, 150, 270, 210, 330].map(a => [a, 1]).concat([[0, 0.5], [180, 0.5]]) : [45, 135, 225, 315].map(a => [a, 1]);
  for(let i = 0; i < nBig; i++){ const p = place(); if(!p) continue; const br = 0.35 + 0.65*Math.pow(R(), 1.8);
    const L = unit*(0.04 + 0.26*o.length)*Math.sqrt(br), core = Math.max(1, unit*0.006*(0.5 + br)), beads = 0.6 + R()*0.6, turn = o.turn;

    const Rr = Math.ceil(core*5); for(let dy = -Rr; dy <= Rr; dy++) for(let dx = -Rr; dx <= Rr; dx++){ const d2 = (dx*dx + dy*dy)/(core*core); add(stars, p[0] + dx, p[1] + dy, br*(Math.exp(-d2*1.5) + 0.25*Math.exp(-d2*0.15))); }
    for(const [deg, k] of dirs){ const a = (deg + turn)*Math.PI/180, cx = Math.cos(a), cy = -Math.sin(a), len = L*k, w = Math.max(0.5, core*0.35);
      for(let t = core*0.6; t < len; t += 0.5){ const f = br*k*(1 - t/len)*Math.min(1, core*2/t)*(0.72 + 0.28*Math.sin(t/core*beads*2.1)), x = p[0] + cx*t, y = p[1] + cy*t;
        for(let pp = -1; pp <= 1; pp++){ const v = f*(pp ? 0.35 : 1)*0.5, xx = x - cy*pp*w, yy = y + cx*pp*w; add(spikes, xx, yy, v); add(stars, xx, yy, v); if(t > len*0.45) add(tips, xx, yy, v*(t/len)); } } } }
  return [stars, spikes, tips];
}
 
function genOrbs(ww, wh, unit, o){
  const R = mulberry32(o.seed), N = ww*wh, { bodies, frame } = orbFrame(R, ww/unit, wh/unit, o);
  const mask = new Float32Array(N), shade = new Float32Array(N), surf = new Float32Array(N), rings = new Float32Array(N), glow = new Float32Array(N), height = new Float32Array(N), each = new Float32Array(N);

  const T = Math.min(1, o.tilt), Lz0 = Math.sqrt(Math.max(0, 1 - T*T)), d = o.toward;
  const det = o.detail;
  bodies.forEach((b, bi) => {
    const nz = orbNoise(b.seed), rp = b.r*unit, ca = Math.cos(b.tilt), sa = Math.sin(b.tilt), cs = Math.cos(b.spin), ss = Math.sin(b.spin);

    let lx = d.x*T, ly = d.y*T, lz = Lz0; if(b.eclipse){ lx = d.x*0.22; ly = d.y*0.22; lz = -0.975; }
    const Lx = lx*ca + ly*sa, Ly = -lx*sa + ly*ca, Lz = lz;
    const rg = b.ring, ci = rg ? Math.sqrt(1 - rg.open*rg.open)*Math.sign(rg.open) : 0, si = rg ? Math.abs(rg.open) : 1;
    const reach = b.pulsar ? b.pulsar.reach*1.1 : rg ? rg.rout : b.eclipse ? 2.6 : b.atmos ? 1.25 : 1.12, x0 = Math.max(0, Math.floor((b.cx - b.r*reach)*unit)), x1 = Math.min(ww - 1, Math.ceil((b.cx + b.r*reach)*unit));
    const y0 = Math.max(0, Math.floor((b.cy - b.r*reach)*unit)), y1 = Math.min(wh - 1, Math.ceil((b.cy + b.r*reach)*unit));
    const craters = b.kind === 'cratered' ? Array.from({ length: 26 + Math.floor(R()*30) }, () => { const u = R()*2 - 1, t = R()*6.283, s = Math.sqrt(1 - u*u); return [s*Math.cos(t), u, s*Math.sin(t), 0.06 + Math.pow(R(), 2.5)*0.35]; }) : null;
    const edge = th => 1 + b.rough*(nz.fbm(Math.cos(th)*2 + 5, Math.sin(th)*2, 0.5, 3) - 0.5)*2;
    const pattern = (px, py, pz) => {

      const X = px*cs + pz*ss, Y = py, Z = -px*ss + pz*cs, f = 1.6 + det*4;
      if(b.kind === 'gas'){ const w = nz.fbm(X*f*0.7, Y*f*0.7, Z*f*0.7) - 0.5; return 0.5 + 0.5*Math.sin((Y + w*0.35)*(5 + det*14) + nz.vn(0, Y*6, 0)*4); }
      if(b.kind === 'rocky'){ const h = nz.fbm(X*f, Y*f, Z*f, 5); return Math.min(1, Math.max(0, (h - 0.42)*3.2 + 0.5)); }
      if(b.kind === 'ice'){ const h = nz.fbm(X*f*1.4, Y*f*1.4, Z*f*1.4); return Math.min(1, 0.55 + (h - 0.5)*0.9 + Math.max(0, Math.abs(Y) - 0.6)*1.6); }
      if(b.kind === 'molten'){ const h = nz.fbm(X*f, Y*f, Z*f, 5), r = 1 - Math.abs(h*2 - 1); return Math.pow(r, 6); }
      if(b.kind === 'void') return 0;
      if(b.kind === 'star') return 1;
      let h = 0.55 + (nz.fbm(X*f*1.2, Y*f*1.2, Z*f*1.2) - 0.5)*0.6;
      for(const [cx, cy, cz, cr] of craters){ const dd = Math.hypot(X - cx, Y - cy, Z - cz)/cr; if(dd < 1.25) h += dd < 1 ? -0.28*(1 - dd*dd) + 0.25*Math.pow(dd, 6) : 0.22*(1.25 - dd)*4; }
      return Math.min(1, Math.max(0, h)); };
    for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
      const q = y*ww + x, ux = (x + 0.5)/unit - b.cx, uy = (y + 0.5)/unit - b.cy, a = (ux*ca + uy*sa)/b.r, c = (-ux*sa + uy*ca)/b.r, r = Math.hypot(a, c);
      const e = b.rough ? edge(Math.atan2(c, a)) : 1, rho = r/e, cov = Math.min(1, Math.max(0, (1 - rho)*rp*e + 0.5));

      let ringHere = 0, rz = 0, ringShade = 0, ringSurf = 0;
      if(rg){ rz = -c*ci/si; const rr = Math.hypot(a, c, rz);
        if(rr > rg.rin && rr < rg.rout){ const t = (rr - rg.rin)/(rg.rout - rg.rin), band = nz.vn(rr*9*(1 + rg.gaps), 3.3, 1.7);
          ringHere = Math.min(1, Math.min(t, 1 - t)*rp*(rg.rout - rg.rin)*0.9)*(band > 0.25*rg.gaps ? 1 : 0.15);

          const dot = a*Lx + c*Ly + rz*Lz, px = a - dot*Lx, py = c - dot*Ly, pz = rz - dot*Lz;
          ringShade = rg.lit ? 0.55 + 0.45*band*(0.75 + 0.25*Math.sign(b.hole.beam*a)) : dot < 0 && px*px + py*py + pz*pz < 1 ? 0.12 : 0.45 + 0.45*Math.abs(ci*Ly + si*Lz);
          ringSurf = 0.3 + 0.7*band; } }
      const zs = rho < 1 ? Math.sqrt(1 - rho*rho) : 0;
      const ringFront = ringHere > 0 && rz > zs;
      if(cov > 0){
        const lam = b.kind === 'void' ? 0 : b.kind === 'star' ? 1 : Math.max(0, a/e*Lx + c/e*Ly + zs*Lz);

        let sh = 1; if(rg){ const nl = ci*Ly + si*Lz; if(Math.abs(nl) > 1e-3){ const t = -(ci*c/e + si*zs)/nl; if(t > 0){ const hx = a/e + t*Lx, hy = c/e + t*Ly, hz = zs + t*Lz, hr = Math.hypot(hx, hy, hz); if(hr > rg.rin && hr < rg.rout) sh = 0.35; } } }
        const k = cov;
        glow[q] *= 1 - k; mask[q] = Math.max(mask[q], k); shade[q] = shade[q]*(1 - k) + lam*sh*k; surf[q] = surf[q]*(1 - k) + pattern(a/e, c/e, zs)*k; height[q] = height[q]*(1 - k) + zs*k; each[q] = each[q]*(1 - k) + (bodies.length > 1 ? 1 - bi/bodies.length*0.8 : 1)*k;
        if(ringHere > 0 && !ringFront) rings[q] *= 1 - k; }

      if(rg && rg.lit){ if(ringHere > 0 && (ringFront || cov < 1)){ const k = ringFront ? ringHere : ringHere*(1 - cov); glow[q] = Math.max(glow[q], k*ringShade); if(ringFront) mask[q] *= 1 - k; } }
      else if(ringHere > 0 && (ringFront || cov < 1)){ const k = ringFront ? ringHere : ringHere*(1 - cov);
        rings[q] = Math.max(rings[q], k); shade[q] = shade[q]*(1 - k) + ringShade*k; surf[q] = surf[q]*(1 - k) + ringSurf*k; }

      if(b.hole && rho > 1){ const t = (rho - 1)/0.5, top = 0.55 + 0.45*Math.max(0, -c*Math.sign(rg.open)/Math.max(1e-6, r));

        if(t < 1 && !(ringHere > 0 && rz > 0)){ const k = Math.pow(1 - t, 1.6)*top*(0.7 + 0.3*nz.vn(Math.atan2(c, a)*4 + 9, 1.3, rho*3)); glow[q] = Math.max(glow[q], k); }
        glow[q] = Math.max(glow[q], Math.max(0, 1 - Math.abs(rho - 1.04)/0.06)); }
      if(b.pulsar && rho > 1){ const P = b.pulsar, along = Math.abs(c), across = Math.abs(a);
        const beam = along > 1 && along < P.reach && across < 0.35 + along*0.06 ? (1 - along/P.reach)*(1 - across/(0.35 + along*0.06)) : 0;
        const ripple = rho < P.reach*0.8 ? Math.pow(Math.max(0, Math.cos(rho/P.k*Math.PI*2*1.5)), 8)*(1 - rho/(P.reach*0.8))*0.8 : 0;
        glow[q] = Math.max(glow[q], beam, ripple, Math.max(0, 1 - (rho - 1)/2.5)); }
      else if(rho > 1 && !b.hole){ if(b.eclipse){ const ec = b.eclipse, ex = ux/b.r - ec.dx/b.r, ey = uy/b.r - ec.dy/b.r, er = Math.hypot(ex, ey)/(ec.r/b.r);
          const disc = er < 1 ? 1 : 0, ray = 0.6 + 0.4*nz.vn(Math.atan2(ey, ex)*7 + 40, 0.5, er*0.6), cor = er >= 1 ? Math.pow(Math.max(0, 1 - (er - 1)/(1.6*ray)), 2.2) : 0;
          glow[q] = Math.max(glow[q], disc*(1 - cov) + cor*(1 - cov)); }
        else { const w = b.atmos ? 0.16 : 0.09, t = (rho - 1)/w; if(t < 1){ const side = Math.max(0, (a*Lx + c*Ly)/Math.max(1e-6, r)); glow[q] = Math.max(glow[q], Math.pow(1 - t, 2)*(0.3 + 0.7*side)*0.75); } } }
      else if(b.atmos){ const t = (1 - rho)/0.05; if(t < 1) glow[q] = Math.max(glow[q], (1 - t)*0.6*Math.max(0, (a*Lx + c*Ly)/Math.max(1e-6, r) + 0.3)); }
    }
  });
  return { frame, fields: [mask, shade, surf, rings, glow, height, each] };
}

const GEN_STEPS = {

  spikes: { cat: 'Marks', label: 'Diffraction Spikes', ins: ['where'], outs: ['stars', 'spikes', 'tips'], io: { ins: ['field'], outs: ['field', 'field', 'field'] },
    params: [GEN_R('style', 'Telescope: Webb · Hubble', 0), GEN_R('count', 'Spiked Stars', 30), GEN_R('length', 'Spike Length', 50), GEN_R('dots', 'Other Stars', 50), GEN_R('turn', 'Turn', 0, -30, 30), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 3,
    run(E, n){ const { ww, wh, unit, num } = E, w = E.input(n, 1);
      const o = { seed: genSeed(E, n) ^ 0x5b1c, style: SPIKE_STYLES[Math.min(1, Math.floor(num(n, 'style', 0)/50))], count: num(n, 'count', 30)/100, length: num(n, 'length', 50)/100, dots: num(n, 'dots', 50)/100,
        turn: num(n, 'turn', 0), where: w == null ? null : E.asField(w) };
      return genSpikes(ww, wh, unit, o); } },

  orbs: { cat: 'Marks', label: 'Orbs', ins: ['light from', 'light height'], outs: ['bodies', 'shade', 'surface', 'rings', 'glow', 'height', 'each body'],
    io: { ins: ['value', 'value'], outs: ['field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [GEN_R('world', 'World: Seeded · Gas · Rocky · Ice · Cratered · Molten', 0), GEN_R('frame', 'Framing: Seeded · Centred · Close · Horizon · Eclipse · Belt · System · Black Hole · Pulsar', 0),
      GEN_R('size', 'Size', 100, 40, 250), GEN_R('moons', 'Moons', 40), GEN_R('ring', 'Rings', 50), GEN_R('detail', 'Detail', 50), GEN_R('turn', 'Turn', 0, -90, 90), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,
    run(E, n){ const { ww, wh, unit, num } = E, dial = genDial(E, n, 1), h = E.input(n, 2), sixth = (k, m) => Math.min(m - 1, Math.floor(num(n, k, 0)/100*m));
      const o = { seed: genSeed(E, n) ^ 0x51ab, world: ORB_WORLDS[sixth('world', 6)], frame: ORB_FRAMES[sixth('frame', 9)], size: num(n, 'size', 100)/100, moons: num(n, 'moons', 40)/100,
        ring: num(n, 'ring', 50)/100, detail: num(n, 'detail', 50)/100, turn: num(n, 'turn', 0)*Math.PI/180, toward: { x: -dial.x, y: -dial.y },
        tilt: typeof h === 'number' ? h : Math.max(0, Math.min(1.3, (E.ctx.lightTilt ?? 100)/100)) };
      return genOrbs(ww, wh, unit, o).fields; } },


  groundview: { cat: 'Shape', label: 'Ground Coordinates', ins: [], outs: ['across', 'down', 'detail'], io: { outs: ['field', 'field', 'field'] },
    params: [GEN_R('turn', 'Turn', 0, 0, 360), GEN_R('view', 'View', 0), GEN_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 1,
    run(E, n){ const { ww, wh, unit, N, num } = E, cam = groundCam(ww/unit, wh/unit, num(n, 'turn', 0), num(n, 'view', 0), num(n, 'lens', 100));
      const X = new Float32Array(N), Y = new Float32Array(N), D = new Float32Array(N);
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const q = y*ww + x, sx = (x + 0.5)/unit, sy = (y + 0.5)/unit;
        if(!cam){ X[q] = sx; Y[q] = sy; D[q] = 1/unit; continue; }
        const g = cam.toGround(sx, sy); if(!g){ D[q] = 1; continue; } X[q] = g[0]; Y[q] = g[1]; D[q] = g[3]/unit; }
      return [X, Y, D]; } },
  mapnoise: { cat: 'Noise', label: 'Noise at Coordinates', ins: ['across', 'down', 'detail'], outs: ['noise', 'slope'], io: { ins: ['field', 'field', 'field'], outs: ['field', 'field'] },
    params: [GEN_R('size', 'Size', 100, 1, 1000), GEN_R('octaves', 'Octaves', 8, 1, 14), GEN_R('rough', 'Roughness', 50), GEN_R('ridges', 'Ridges', 0), GEN_R('warp', 'Warp', 0), GEN_R('variation', 'Variation', 0, 0, 99),
      GEN_R('steep', 'Steepness', 0)], cost: () => 4,
    run(E, n){ const { N, num, input, asField } = E, X = asField(input(n, 1)), Y = asField(input(n, 2)), D = input(n, 3) != null ? asField(input(n, 3)) : null;
      return genMapNoise(X, Y, D, N, { size: num(n, 'size', 100)/100, octaves: num(n, 'octaves', 8), rough: 0.3 + 0.4*num(n, 'rough', 50)/100, ridges: num(n, 'ridges', 0)/100,
        warp: num(n, 'warp', 0)/100*2, steep: num(n, 'steep', 0)/100, seed: ((E.ctx.seed >>> 0) % 100003) + Math.round(num(n, 'variation', 0))*7919 }); } },
  raindrops: { cat: 'Marks', label: 'Raindrops', ins: [], outs: ['ripples', 'splashes', 'distance'], io: { outs: ['field', 'field', 'field'] },
    params: [GEN_R('size', 'Ripple Size', 100, 40, 250), GEN_R('rain', 'Rain', 50), GEN_R('spread', 'Spread', 50), GEN_R('splash', 'Splashes', 40), GEN_R('view', 'View', 35, 0, 85), GEN_R('variation', 'Variation', 0, 0, 99)], cost: () => 8,
    run(E, n){ const { num } = E;
      return genRaindrops(E.ww, E.wh, E.unit, { size: num(n, 'size', 100)/100, rain: num(n, 'rain', 50)/100, spread: num(n, 'spread', 50)/100, splash: num(n, 'splash', 40)/100,
        tilt: num(n, 'view', 35)/100, salt: ((E.ctx.seed >>> 0) + Math.round(num(n, 'variation', 0))*7919) >>> 0 }); } },
  traces: { cat: 'Marks', label: 'Circuit Traces', ins: ['keep clear'], outs: ['copper', 'height', 'each trace', 'data', 'pads', 'parts', 'silkscreen', 'brass', 'arcana'],
    io: { ins: ['field'], outs: ['field', 'field', 'field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [GEN_R('traces', 'Traces', 55), GEN_R('scale', 'Scale', 100, 40, 300), GEN_R('bends', 'Bends', 70), GEN_R('parts', 'Components', 45), GEN_R('flow', 'Data Flow', 40), GEN_R('variant', 'Variation', 0, 0, 99),
      GEN_R('era', 'Era', 0), GEN_R('marks', 'Markings', 0), ['clearing', 'Keep Clear By', 'select', 'routing around it', { options: ['routing around it', 'cutting it away'] }]], cost: () => 6,


    paint(E, n){ const { ww: w, wh: h } = E, unit = Math.min(w, h), across = 80/(E.num(n, 'scale', 100)/100)*(1 + 0.7*(+E.ctx.fill || 0)), s = unit/across;
      const [PW, PH] = E.ctx.page || [w, h], sp = Math.min(PW, PH)/across;
      const cw = Math.max(4, Math.ceil(PW/sp)), ch = Math.max(4, Math.ceil(PH/sp)), kv = E.ctx.fill ? null : E.input(n, 1), keep = kv != null ? E.asField(kv) : null;
      const bends = E.num(n, 'bends', 70)/100;
      const o = { traces: E.num(n, 'traces', 55)/100, parts: E.num(n, 'parts', 45)/100, bends, diag: bends > 0, flow: E.num(n, 'flow', 40)/100,
        era: E.num(n, 'era', 0)/100, marks: E.num(n, 'marks', 0)/100,
        salt: Math.round(E.num(n, 'variant', 0)) + ((E.ctx.seed >>> 0) % 997),
        clear: null, cut: null };


      const look = keep ? (x, y) => keep[Math.min(h - 1, Math.max(0, y*s | 0))*w + Math.min(w - 1, Math.max(0, x*s | 0))] : null;

      if(look){ if(E.ctx.around || E.P(n, 'clearing', 'routing around it') !== 'cutting it away') o.clear = look; else if(keep.some(v => v > 0.5)) o.cut = (x, y) => look(x, y) > 0.5; }
      const B = withSeed(genSeed(E, n), () => genCircuit(cw, ch, o)), cv = genDrawCircuit(B, w, h, s, o);
      return ['copper', 'height', 'each', 'data', 'pads', 'parts', 'legend', 'brass', 'arcana'].map(k => cv[k][0]); },
    run(E, n){ return this.paint(E, n).map(c => E.asField(E.readCanvas(c))); } },
  matrix: { cat: 'Textures', label: 'Growth Medium', ins: [], outs: ['picture', 'height', 'ways'], io: { outs: ['field', 'field', 'field'] },
    params: [GEN_R('kind', 'Strata · Pebbles · Sand · Fibres · Skin', 25), GEN_R('scale', 'Scale', 100, 40, 300), GEN_R('angle', 'Angle', 0, 0, 180), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,
    run(E, n){ const k = Math.min(4, Math.floor(E.num(n, 'kind', 25)/100*5));
      return withSeed(genSeed(E, n), () => genMatrix(E.ww, E.wh, E.unit, { kind: k, zoom: E.num(n, 'scale', 100)/100, angle: E.num(n, 'angle', 0)*Math.PI/180 })); } },
  tendrils: { cat: 'Marks', label: 'Tendrils', ins: ['ways', 'grow from'], outs: ['wires', 'glow'], io: { ins: ['field', 'value'], outs: ['field', 'field'] },
    params: [GEN_R('amount', 'Reach', 60), GEN_R('branching', 'Branching', 50), GEN_R('roots', 'Roots', 2, 1, 6), GEN_R('inner', 'Start Inside', 0), GEN_R('slide', 'Slide', 0, -100, 100),
      GEN_R('zoom', 'Scale', 100, 40, 300), GEN_R('width', 'Wire Width', 100, 30, 300), GEN_R('keep', 'Follow the Ways', 60), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 14,
    run(E, n){ const { ww, wh, unit, N, num } = E, dial = genDial(E, n, 2), Wv = E.asField(E.input(n, 1)) || new Float32Array(N).fill(0.6);
      const o = { amount: num(n, 'amount', 60)/100 + 0.05, branching: num(n, 'branching', 50)/100, roots: num(n, 'roots', 2), inner: num(n, 'inner', 0)/100, slide: num(n, 'slide', 0)/100,
        zoom: num(n, 'zoom', 100)/100, dx: dial.x, dy: dial.y, keep: num(n, 'keep', 60)/100 };
      const T = withSeed(genSeed(E, n), () => genTendrils(ww, wh, unit, Wv, o));
      const [c, x] = kitCanvas(ww, wh); x.fillStyle = '#000'; x.fillRect(0, 0, ww, wh); x.strokeStyle = '#fff'; x.lineCap = 'round';
      const wk = num(n, 'width', 100)/100;
      for(let k = 0; k < T.NX.length; k++){ const p = T.PAR[k]; if(p < 0) continue;
        x.lineWidth = Math.max(E.px(0.9), E.px(1.1)*wk*o.zoom*Math.cbrt(T.flow[k])); x.beginPath(); x.moveTo(T.NX[p], T.NY[p]); x.lineTo(T.NX[k], T.NY[k]); x.stroke(); }
      const wires = E.asField(E.readCanvas(c)), g1 = E.boxBlur(wires, unit*0.004), g2 = E.boxBlur(wires, unit*0.016), glow = new Float32Array(N);
      for(let i = 0; i < N; i++) glow[i] = Math.min(1, wires[i]*0.8 + g1[i]*1.2 + g2[i]*1.1);
      return [wires, glow]; } },
  knotwork: { cat: 'Marks', label: 'Knotwork', ins: ['slide toward'], outs: ['picture', 'height'], io: { ins: ['value'], outs: ['image', 'field'] },
    params: [GEN_R('size', 'Size', 100, 40, 300), GEN_R('cells', 'Strands', 8, 3, 24), GEN_R('breaks', 'Breaks', 45), GEN_R('shape', 'Circle · Square · Diamond · Cross · Quatrefoil · Page', 0),
      GEN_R('width', 'Ribbon Width', 55, 20, 90), GEN_R('offset', 'Slide', 0, -100, 100), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,
    paint(E, n){ const { ww: w, wh: h } = E, unit = Math.min(w, h), dial = genDial(E, n, 1), sh = E.num(n, 'shape', 0);

      const o = { cells: E.num(n, 'cells', 8)*(1 + 1.5*(+E.ctx.fill || 0)), breaks: E.num(n, 'breaks', 45)/100, shape: Math.min(5, Math.floor(sh/100*6)), salt: Math.round(E.num(n, 'variant', 0)) + ((E.ctx.seed >>> 0) % 997),
        aspX: w/unit, aspY: h/unit };
      const size = E.num(n, 'size', 100)/100, off = E.num(n, 'offset', 0)/100;

      const s = unit*0.44*size/Math.max(2, Math.round(o.cells))*2, cx = w/2 + dial.x*off*w*0.42, cy = h/2 + dial.y*off*h*0.42;
      const T = p => [cx + p[0]*s/2, cy + p[1]*s/2], wd = s*0.5*0.707*E.num(n, 'width', 55)/100*1.3;
      const room = wordsRoom(E.ctx, w, h, 0.3, 0.9);
      if(room) o.hole = (x, y) => { const [px, py] = T([x, y]); return px >= 0 && py >= 0 && px < w && py < h && room[(py | 0)*w + (px | 0)] < 0.55; };
      const pieces = genKnot(o);
      const [pc, px] = kitCanvas(w, h), [hc, hx] = kitCanvas(w, h);
      px.fillStyle = 'rgb(128,128,128)'; px.fillRect(0, 0, w, h); hx.fillStyle = '#000'; hx.fillRect(0, 0, w, h);
      genDrawKnot(px, pieces, T, s, wd, 'rgb(28,26,24)', 'rgb(232,226,214)', 'rgb(128,128,128)');

      genDrawKnot(hx, pieces, T, s, wd, 'rgb(150,150,150)', 'rgb(235,235,235)', '#000');
      return [pc, hc]; },
    run(E, n){ const [pc, hc] = this.paint(E, n); return [E.readCanvas(pc), E.asField(E.readCanvas(hc))]; } },
  discharge: { cat: 'Marks', label: 'Discharge', ins: ['strike from'], outs: ['channels'], io: { ins: ['value'], outs: ['field'] },
    params: [GEN_R('reach', 'Reach', 50), GEN_R('branching', 'Branching', 50), GEN_R('poles', 'Poles', 2, 1, 3), GEN_R('grain', 'Along the Grain', 30), GEN_R('width', 'Channel Width', 100, 30, 300),
      GEN_R('zoom', 'Zoom', 100, 50, 400), GEN_R('offset', 'Slide', 0, -100, 100), GEN_R('variant', 'Variation', 0, 0, 99),
      GEN_R('turn', 'Turn', 0, 0, 360), GEN_R('view', 'View', 0), GEN_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 12,
    run(E, n){ const { ww, wh, unit, num } = E, dial = genDial(E, n, 1, false), zoom = num(n, 'zoom', 100)/100, cam = groundCam(ww/unit, wh/unit, num(n, 'turn', 0), num(n, 'view', 0), num(n, 'lens', 100));
      const o = { count: Math.round(700 + 8000*num(n, 'reach', 50)/100), eta: 1.2 + (1 - num(n, 'branching', 50)/100)*6.5, poles: Math.round(num(n, 'poles', 2)),
        grain: num(n, 'grain', 30)/100, dx: dial.x, dy: dial.y, zoom, offset: num(n, 'offset', 0)/100 };
      const { segs } = withSeed(genSeed(E, n), () => genLichtenberg(ww/unit, wh/unit, o));
      const [c, x] = kitCanvas(ww, wh); x.fillStyle = '#000'; x.fillRect(0, 0, ww, wh); x.strokeStyle = '#fff'; x.lineCap = 'round';
      const wk = num(n, 'width', 100)/100;



      const thin = E.px(0.9);
      for(const [x0, y0, x1, y1, cur] of segs){ let w = Math.max(E.px(0.9)*zoom, E.px(1.6)*wk*Math.pow(cur, 0.34)*zoom), a = Math.min(1, 0.35 + Math.pow(cur, 0.5)*0.22);
        let p = [x0, y0], q = [x1, y1];
        if(cam){ p = cam.toScreen(x0, y0); q = cam.toScreen(x1, y1); if(!p || !q) continue; w *= (p[2] + q[2])/2; if(w < thin){ a *= w/thin; w = thin; } }
        x.globalAlpha = a; x.lineWidth = w;
        x.beginPath(); x.moveTo(p[0]*unit, p[1]*unit); x.lineTo(q[0]*unit, q[1]*unit); x.stroke(); }
      return [E.asField(E.readCanvas(c))]; } },
  wood: { cat: 'Textures', label: 'Wood', ins: ['light wood', 'dark wood'], outs: ['picture', 'height'], io: { ins: ['colour', 'colour'], outs: ['image', 'field'] },
    params: [GEN_R('rings', 'Rings', 40), GEN_R('figure', 'Figure', 50), GEN_R('variant', 'Variation', 0, 0, 99), GEN_R('turn', 'Turn', 0, 0, 360), GEN_R('view', 'View', 0), GEN_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 4,
    run(E, n){ const a = E.input(n, 1), b = E.input(n, 2);
      const o = { rings: E.num(n, 'rings', 40)/100, figure: E.num(n, 'figure', 50)/100, light: Array.isArray(a) ? a : [0.80, 0.64, 0.45], dark: Array.isArray(b) ? b : [0.42, 0.26, 0.15],
        cam: groundCam(E.ww/E.unit, E.wh/E.unit, E.num(n, 'turn', 0), E.num(n, 'view', 0), E.num(n, 'lens', 100)) };
      return withSeed(genSeed(E, n), () => genWood(E.ww, E.wh, E.unit, o)); } },
  burn: { cat: 'Light & Color', label: 'Burn', ins: ['picture', 'channels', 'glow'], outs: ['picture', 'height'], req: true, io: { ins: ['image', 'field', 'colour'], outs: ['image', 'field'] },
    params: [GEN_R('material', 'Charred · Embers · Acrylic', 0), GEN_R('scorch', 'Scorch', 50), GEN_R('depth', 'Depth', 50), GEN_R('etch', 'Etched', 0)], cost: () => 3,
    run(E, n){ const { N, unit } = E, ch = E.asField(E.input(n, 2)); if(!ch) return null;
      const pic = E.asImage(E.input(n, 1) ?? 0.6), gv = E.input(n, 3), m = E.num(n, 'material', 0)/100, sc = E.num(n, 'scorch', 50)/100, dp = E.num(n, 'depth', 50)/100, et = E.num(n, 'etch', 0)/100;
      const ember = genClamp(1 - Math.abs(m - 0.5)*2), acr = genClamp((m - 0.5)*2), wood = genClamp(1 - m*2);
      const glow = Array.isArray(gv) ? gv : [1*(1 - acr) + 0.62*acr, 0.42*(1 - acr) + 0.86*acr, 0.12*(1 - acr) + 1*acr];

      const wide = E.boxBlur(ch, unit*0.012*(0.4 + sc)), lip = E.boxBlur(ch, unit*0.0025);
      const out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, H = new Float32Array(N), P = [pic.r, pic.g, pic.b], O = [out.r, out.g, out.b];
      const block = [0.035, 0.05, 0.075];
      for(let i = 0; i < N; i++){
        const c = ch[i], s = genClamp(wide[i]*3.2*sc), core = genClamp(c*1.4), inner = genClamp((lip[i] - 0.72)*3.5);
        for(let k = 0; k < 3; k++){

          const brown = [0.42, 0.24, 0.12][k], burnt = P[k][i]*(1 - s*0.55) + brown*P[k][i]*s*0.55, charred = burnt*(1 - core*0.92) + 0.03*core;

          const hot = charred*(1 - inner*0.4) + glow[k]*(inner*0.85 + core*s*0.18);

          const lit = block[k] + glow[k]*(s*0.45 + core*0.8) + inner*0.9;
          const o = wood*charred + ember*hot + acr*lit;

          O[k][i] = et > 0 ? o*(1 - et) + et*(P[k][i]*(1 - s*0.25) + (0.8 + 0.2*P[k][i] - P[k][i]*(1 - s*0.25))*core*0.85) : o;
        }

        H[i] = (0.55 - dp*0.45*core - dp*0.12*s + dp*0.18*genClamp(lip[i]*2 - core))*(1 - acr) + 0.5*acr;
      }
      return [out, H]; } },
  growline: { cat: 'Marks', label: 'Differential Growth', ins: ['sun'], outs: ['line', 'body', 'relief'], io: { ins: ['value'], outs: ['field', 'field', 'field'] },
    params: [GEN_R('growth', 'Growth', 55), GEN_R('fold', 'Fold Size', 100, 50, 250), GEN_R('seeds', 'Seeds', 1, 1, 7), GEN_R('photo', 'Toward the Sun', 40),
      GEN_R('zoom', 'Zoom', 100, 50, 400), GEN_R('offset', 'Slide', 0, -100, 100), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 14,
    run(E, n){ const { ww, wh, unit, num } = E, dial = genDial(E, n, 1), zoom = num(n, 'zoom', 100)/100, off = num(n, 'offset', 0)/100;
      const o = { growth: num(n, 'growth', 55)/100, fold: num(n, 'fold', 100)/100, seeds: num(n, 'seeds', 1), photo: num(n, 'photo', 40)/100, sun: { x: dial.x, y: dial.y } };

      const [GW, GH] = E.ctx.page || [ww, wh], gu = Math.min(GW, GH);
      const { loops } = withSeed(genSeed(E, n), () => genGrowth(GW/gu, GH/gu, o));

      const cx = ww/unit/2, cy = wh/unit/2, sx = cx + dial.x*off*cx*0.9, sy = cy + dial.y*off*cy*0.9;
      for(const L of loops) for(const p of L){ p[0] = sx + (p[0] - cx)*zoom; p[1] = sy + (p[1] - cy)*zoom; }
      const [lc, lx] = kitCanvas(ww, wh), [bc, bx] = kitCanvas(ww, wh);
      bx.fillStyle = '#000'; bx.fillRect(0, 0, ww, wh); lx.fillStyle = '#000'; lx.fillRect(0, 0, ww, wh);

      bx.fillStyle = '#fff'; bx.beginPath(); for(const L of loops){ L.forEach((p, i) => i ? bx.lineTo(p[0]*unit, p[1]*unit) : bx.moveTo(p[0]*unit, p[1]*unit)); bx.closePath(); } bx.fill('evenodd');
      lx.strokeStyle = '#fff'; lx.lineJoin = 'round'; lx.lineWidth = Math.max(1, E.px(3.2)*o.fold*zoom);
      lx.beginPath(); for(const L of loops){ L.forEach((p, i) => i ? lx.lineTo(p[0]*unit, p[1]*unit) : lx.moveTo(p[0]*unit, p[1]*unit)); lx.closePath(); } lx.stroke();
      const line = E.asField(E.readCanvas(lc)), body = E.asField(E.readCanvas(bc));

      const soft = E.boxBlur(body, unit*0.0045*o.fold*zoom), rel = new Float32Array(E.N);
      for(let i = 0; i < E.N; i++) rel[i] = genClamp(soft[i]*0.9 - line[i]*0.25 + 0.05);
      return [line, body, rel]; } },



  shards: { cat: 'Marks', label: 'Glass Shards', ins: ['picture', 'light from', 'light height'], outs: ['picture', 'shards', 'caustics'],
    io: { ins: ['image', 'value', 'value'], outs: ['image', 'field', 'field'] },
    params: [GEN_R('count', 'Shards', 40), GEN_R('size', 'Size', 100, 30, 300), GEN_R('spread', 'Spread', 55), GEN_R('slivers', 'Slivers', 35), GEN_R('caustics', 'Caustics', 60),
      GEN_R('glints', 'Glints', 60), GEN_R('colors', 'Colored Glass', 25), GEN_R('shadows', 'Shadows', 50), GEN_R('variant', 'Variation', 0, 0, 99),
      GEN_R('turn', 'Turn', 0, 0, 360), GEN_R('view', 'View', 0), GEN_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 10,
    run(E, n){ const { ww, wh, unit, num, input } = E, dial = genDial(E, n, 2), h = input(n, 3), pic = input(n, 1);
      const o = { count: num(n, 'count', 40)/100, size: num(n, 'size', 100)/100, spread: num(n, 'spread', 55)/100, slivers: num(n, 'slivers', 35)/100, caustics: num(n, 'caustics', 60)/100,
        glints: num(n, 'glints', 60)/100, colors: num(n, 'colors', 25)/100, shadows: num(n, 'shadows', 50)/100, deg: dial.deg,
        reach: typeof h === 'number' ? h : Math.max(0, Math.min(1.3, (E.ctx.lightTilt ?? 100)/100)) };

      o.lines = genLinesOf(E.ctx.text); o.fill = !!E.ctx.fill && o.lines.length > 0; o.around = Math.min(1, +E.ctx.around || 0);
      const cam = o.fill ? null : groundCam(ww/unit, wh/unit, num(n, 'turn', 0), num(n, 'view', 0), num(n, 'lens', 100));
      if(cam) o.lines = [];
      const S = withSeed(genSeed(E, n), () => gsShards(ww/unit, wh/unit, o));
      if(E.ctx.lens){ o.lensDX = new Float32Array(ww*wh); o.lensDY = new Float32Array(ww*wh); }
      const res = gsRender(ww, wh, unit, S, o, cam, pic != null ? E.asImage(pic) : null);
      if(o.lensDX) res.lens = { DX: o.lensDX, DY: o.lensDY, w: ww, h: wh, cell: (E.ctx.div || 1)/(E.ctx.scale || 1) };
      return res; } },


  dewwebs: { cat: 'Marks', label: 'Dewy Webs', ins: ['light from'], outs: ['silk', 'glints', 'dew'], io: { ins: ['value'], outs: ['field', 'image', 'field'] },
    params: [GEN_R('webs', 'Webs', 30), GEN_R('size', 'Size', 100, 40, 250), GEN_R('dew', 'Dew', 60), GEN_R('drops', 'Drop Size', 100, 30, 300), GEN_R('torn', 'Torn', 20),
      GEN_R('sag', 'Sag', 40), GEN_R('irid', 'Iridescence', 50), GEN_R('threads', 'Threads', 50), GEN_R('width', 'Thread Width', 100, 30, 300), GEN_R('variant', 'Variation', 0, 0, 99)], cost: () => 5,
    run(E, n){ const { ww, wh, unit, num } = E, dial = genDial(E, n, 1);
      const o = { webs: num(n, 'webs', 30)/100, size: num(n, 'size', 100)/100, dew: num(n, 'dew', 60)/100, dropSize: num(n, 'drops', 100)/100, torn: num(n, 'torn', 20)/100,
        sag: num(n, 'sag', 40)/100, irid: num(n, 'irid', 50)/100, threads: num(n, 'threads', 50)/100, width: num(n, 'width', 100)/100, deg: dial.deg };
      o.lines = genLinesOf(E.ctx.text); o.fill = !!E.ctx.fill && o.lines.length > 0; o.around = Math.min(1, +E.ctx.around || 0);
      const [tc, gc, dc] = withSeed(genSeed(E, n), () => dwDraw(ww, wh, unit, dwWebs(ww/unit, wh/unit, o), o, E));
      return [E.asField(E.readCanvas(tc)), E.readCanvas(gc), E.asField(E.readCanvas(dc))]; } },
};
registerSteps(GEN_STEPS);


/* ==== chainsGrowth.js ==== */
registerChains({


  circuit: { label: 'Circuit Board', div: 2, poem: 'lines', nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '3' }, 40, 130],
      ['knob', { slot: '4' }, 40, 220],
      ['knob', { slot: '6' }, 40, 310],
      ['knob', { slot: '5' }, 40, 400],
      ['knob', { slot: '2' }, 40, 490],
      ['dial', {}, 40, 580],
      ['hue', { slot: '1', name: 'Trace Hue' }, 40, 660], ['hue', { slot: '2', name: 'Data Hue' }, 40, 740], ['glowhue', {}, 40, 820],
      ['backdrop', {}, 300, 700],
      ['traces', { traces: 55, '~traces': '0,100', scale: 100, '~scale': '40,300', bends: 70, '~bends': '0,100', parts: 45, '~parts': '0,100', flow: 40, '~flow': '0,100', clearing: 'cutting it away' }, 300, 120],
      ['threshold', { at: 100, '~at': '100,4', soft: 2 }, 800, 40],
      ['threshold', { at: 100, '~at': '100,4', soft: 2 }, 800, 160],
      ['threshold', { at: 100, '~at': '100,4', soft: 2 }, 800, 280],
      ['math', { op: 'multiply' }, 1040, 40],
      ['math', { op: 'multiply' }, 1040, 160],
      ['colour', { hex: '#FFFFFF' }, 560, 900],
      ['blend', { mode: 'soft-light', opacity: 70 }, 560, 620],
      ['colour', { hex: '#C9C1AA' }, 800, 900],
      ['blend', { mode: 'source-over', opacity: 90 }, 800, 620],
      ['colour', { hex: '#141418' }, 1040, 900],
      ['blend', { mode: 'source-over', opacity: 96 }, 1040, 620],
      ['colour', { hex: '#ECE8DC' }, 1280, 900],
      ['blend', { mode: 'source-over', opacity: 75 }, 1280, 620],
      ['blend', { mode: 'source-over', opacity: 100 }, 1520, 620],
      ['blur', { radius: 2 }, 1040, 440],
      ['material', { relief: 45, gloss: 50, shine: 45, shadow: 50, occlusion: 35, ambient: 42 }, 1760, 480],
      ['blur', { radius: 22 }, 1040, 140],
      ['blend', { mode: 'screen', opacity: 85 }, 2000, 420],
      ['blend', { mode: 'screen', opacity: 45 }, 2240, 420],
      ['blur', { radius: 60 }, 1280, 140],
      ['blend', { mode: 'screen', opacity: 90 }, 2480, 420],
      ['math', { op: 'multiply' }, 1520, 40],
      ['blur', { radius: 5 }, 1760, 40],
      ['math', { op: 'screen' }, 2000, 40],
      ['blend', { mode: 'screen', opacity: 100 }, 2720, 420],
      ['scatter', { shape: 'spark', count: 14, size: 8, vary: 70, turn: 100, clump: 0, fade: 50 }, 800, 300],
      ['blur', { radius: 8 }, 1040, 300],
      ['math', { op: 'screen' }, 1280, 300],
      ['blend', { mode: 'screen', opacity: 100 }, 2960, 420],
      ['surface', { name: 'Circuit Board', ground: 'colour', aa: 'edges only' }, 3200, 440],
      ['number', { value: 70 }, 300, 900], ['number', { value: 36 }, 300, 980],
      ['math', { op: 'multiply' }, 560, 160], ['math', { op: 'multiply' }, 560, 280],

      ['knob', { slot: '7' }, 40, 1060], ['knob', { slot: '8' }, 40, 1140],

      ['poem', { padding: 45, softness: 0 }, 40, 1220],

      ['colour', { hex: '#B8893C' }, 1160, 900], ['blend', { mode: 'source-over', opacity: 100 }, 1160, 620],


      ['math', { op: 'multiply' }, 1520, 1300], ['blur', { radius: 16 }, 1760, 1300],
      ['colour', { hex: '#9FE8FF' }, 2720, 1100], ['blend', { mode: 'screen', opacity: 35 }, 3200, 760], ['blend', { mode: 'screen', opacity: 100 }, 3440, 760],
      ['colour', { hex: '#9B6BFF' }, 2960, 1100], ['blend', { mode: 'screen', opacity: 100 }, 3680, 760],
      ['math', { op: 'multiply' }, 1520, 1420], ['scatter', { shape: 'spark', count: 40, size: 7, vary: 80, turn: 100, clump: 0, fade: 40 }, 1760, 1420],
      ['blur', { radius: 6 }, 2000, 1420], ['math', { op: 'screen' }, 2240, 1420], ['colour', { hex: '#FFD98A' }, 2960, 1200], ['blend', { mode: 'screen', opacity: 100 }, 3920, 760]],
    wires: [[49, 1, 12, 1], [47, 1, 12, 'era'], [48, 1, 12, 'marks'], [1, 1, 12, 'traces'], [4, 1, 12, 'scale'], [6, 1, 12, 'bends'], [5, 1, 12, 'parts'], [3, 1, 12, 'flow'],
      [2, 1, 13, 'at'], [2, 1, 14, 'at'], [2, 1, 15, 'at'],
      [12, 3, 13, 1], [12, 3, 45, 1], [43, 1, 45, 2], [12, 3, 46, 1], [44, 1, 46, 2], [45, 1, 14, 1], [46, 1, 15, 1], [13, 1, 16, 1], [12, 1, 16, 2], [14, 1, 17, 1], [12, 1, 17, 2],
      [11, 1, 19, 1], [18, 1, 19, 2], [12, 1, 19, 3], [19, 1, 21, 1], [20, 1, 21, 2], [12, 5, 21, 3], [21, 1, 23, 1], [22, 1, 23, 2], [12, 6, 23, 3],
      [23, 1, 51, 1], [50, 1, 51, 2], [12, 8, 51, 3], [51, 1, 25, 1], [24, 1, 25, 2], [12, 7, 25, 3], [25, 1, 26, 1], [8, 1, 26, 2], [16, 1, 26, 3],
      [12, 2, 27, 1], [26, 1, 28, 1], [27, 1, 28, 2], [12, 1, 28, 3], [7, 1, 28, 7],
      [17, 1, 29, 1], [28, 1, 30, 1], [8, 1, 30, 2], [29, 1, 30, 3], [30, 1, 31, 1], [18, 1, 31, 2], [17, 1, 31, 3],
      [17, 1, 32, 1], [31, 1, 33, 1], [10, 1, 33, 2], [32, 1, 33, 3],
      [12, 4, 34, 1], [16, 1, 34, 2], [34, 1, 35, 1], [34, 1, 36, 1], [35, 1, 36, 2], [33, 1, 37, 1], [9, 1, 37, 2], [36, 1, 37, 3],
      [15, 1, 38, 2], [38, 1, 39, 1], [38, 1, 40, 1], [39, 1, 40, 2], [37, 1, 41, 1], [18, 1, 41, 2], [40, 1, 41, 3], [41, 1, 55, 1],
      [12, 9, 52, 1], [13, 1, 52, 2], [52, 1, 53, 1], [54, 1, 55, 2], [12, 9, 55, 3], [55, 1, 56, 1], [54, 1, 56, 2], [52, 1, 56, 3], [56, 1, 58, 1], [57, 1, 58, 2], [53, 1, 58, 3],
      [12, 9, 59, 1], [15, 1, 59, 2], [59, 1, 60, 2], [60, 1, 61, 1], [60, 1, 62, 1], [61, 1, 62, 2], [58, 1, 64, 1], [63, 1, 64, 2], [62, 1, 64, 3], [64, 1, 42, 1]] },



  pixelspace: { label: 'Pixel Space', div: 4, crisp: true,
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
      ['hue', { slot: '1', name: 'Deep Sky' }, 40, 1030],
      ['hue', { slot: '2', name: 'Mid Sky' }, 40, 1140],
      ['hue', { slot: '3', name: 'Nebula Heart' }, 40, 1250],
      ['hue', { slot: '4', name: 'Nebula Rim' }, 40, 1360],
      ['hue', { slot: '5', name: 'Worlds' }, 40, 1470],
      ['hue', { slot: '6', name: 'Starlight' }, 40, 1580],
      ['perlin', { scale: 45, '~scale': '22,80', details: 4, rough: 45, contrast: 35 }, 260, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1690],
      ['perlin', { scale: 18, details: 3, rough: 50, contrast: 20 }, 40, 1800],
      ['gradient', { shape: 'linear', angle: 60 }, 260, 150],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['number', { value: 50 }, 40, 2020],
      ['math', { op: 'difference' }, 480, 40],
      ['maprange', { inLo: 0, inHi: 30, '~inHi': '18,42', outLo: 100, outHi: 0 }, 700, 40],
      ['random', { lo: 0, hi: 100 }, 40, 2130],
      ['warp', { amount: 30, '~amount': '0,80' }, 920, 40],
      ['maprange', { outLo: 45, outHi: 100 }, 480, 150],
      ['math', { op: 'multiply' }, 1140, 40],
      ['perlin', { scale: 12, details: 2, contrast: 70 }, 40, 2240],
      ['warp', { amount: 30, '~amount': '0,80' }, 480, 260],
      ['maprange', { inLo: 42, inHi: 62, outLo: 0, outHi: 100 }, 260, 260],
      ['math', { op: 'multiply' }, 700, 150],
      ['maprange', { inLo: 0, inHi: 12, '~inHi': '6,18', outLo: 100, outHi: 0 }, 700, 260],
      ['perlin', { scale: 22, '~scale': '12,40', details: 2, rough: 40, contrast: 30 }, 260, 370],
      ['random', { lo: 0, hi: 100 }, 40, 2350],
      ['math', { op: 'difference' }, 480, 370],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['maprange', { inLo: 42, inHi: 62, outLo: 0, outHi: 100 }, 260, 480],
      ['maprange', { outLo: 55, outHi: 100 }, 480, 480],
      ['warp', { amount: 30, '~amount': '0,80' }, 920, 150],
      ['math', { op: 'multiply' }, 1140, 150],
      ['number', { value: 40 }, 40, 2570],
      ['math', { op: 'multiply' }, 480, 590],
      ['math', { op: 'max' }, 1360, 40],
      ['math', { op: 'multiply' }, 1580, 40],
      ['random', { lo: 25, hi: 75 }, 40, 2680],
      ['random', { lo: 25, hi: 75 }, 40, 2790],
      ['ellipse', { size: 110, '~size': '70,160', height: 100, soft: 100 }, 260, 590],
      ['random', { lo: 0, hi: 100 }, 40, 2900],
      ['invert', {}, 480, 700],
      ['twirl', { angle: 520, radius: 60, '~angle': '300,720' }, 1360, 150],
      ['math', { op: 'multiply' }, 700, 370],
      ['math', { op: 'screen' }, 920, 260],
      ['math', { op: 'multiply' }, 1140, 260],
      ['random', { lo: 0, hi: 100 }, 40, 3010],
      ['math', { op: 'multiply' }, 700, 480],
      ['number', { value: 70 }, 40, 3120],
      ['math', { op: 'multiply' }, 920, 370],
      ['math', { op: 'screen' }, 1580, 150],
      ['ellipse', { size: 90, '~size': '50,130', height: 70, '~height': '35,100', angle: 0, soft: 100 }, 260, 700],
      ['random', { lo: 0, hi: 100 }, 40, 3230],
      ['random', { lo: 0, hi: 100 }, 40, 3340],
      ['random', { lo: 0, hi: 100 }, 40, 3450],
      ['maprange', { inLo: 0, inHi: 22, '~inHi': '12,30', outLo: 100, outHi: 0 }, 700, 590],
      ['math', { op: 'difference' }, 480, 810],
      ['number', { value: 60 }, 40, 3560],
      ['random', { lo: 0, hi: 100 }, 40, 3670],
      ['maprange', { outLo: 35, outHi: 100 }, 480, 920],
      ['math', { op: 'multiply' }, 920, 480],
      ['warp', { amount: 30, '~amount': '0,80' }, 1140, 370],
      ['mapswitch', { soft: 0 }, 2240, 40],
      ['random', { lo: 0, hi: 100 }, 40, 3780],
      ['number', { value: 85 }, 40, 3890],
      ['math', { op: 'multiply' }, 1800, 40],
      ['math', { op: 'max' }, 2020, 40],
      ['random', { lo: 0, hi: 100 }, 40, 4000],
      ['mapswitch', { soft: 0 }, 2460, 40],
      ['levels', { lo: 35, '~lo': '75,5', hi: 95, gamma: 50 }, 2680, 40],
      ['maprange', { inLo: 30, inHi: 85, outLo: 0, outHi: 22 }, 260, 810],
      ['perlin', { scale: 25, details: 3, contrast: 20 }, 40, 4110],
      ['maprange', { outLo: 18, outHi: 100 }, 2900, 40],
      ['number', { value: 2 }, 40, 4220],
      ['math', { op: 'greater' }, 2900, 150],
      ['math', { op: 'multiply' }, 3120, 40],
      ['math', { op: 'max' }, 3340, 40],
      ['mix', { t: 40 }, 260, 920],
      ['gradmap', { stops: 4 }, 4000, 40],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 3560, 40],
      ['posterize', { steps: 6, dither: 40, cell: 12, '~cell': '5,24', pattern: 'ordered' }, 3780, 40],
      ['number', { value: 25 }, 40, 4330],
      ['math', { op: 'subtract' }, 260, 1030],
      ['math', { op: 'less' }, 260, 1140],
      ['number', { value: 75 }, 40, 4440],
      ['math', { op: 'add' }, 260, 1250],
      ['math', { op: 'multiply' }, 480, 1030],
      ['math', { op: 'add' }, 700, 700],
      ['blur', { radius: 5 }, 2900, 260],
      ['number', { value: 10 }, 40, 4550],
      ['math', { op: 'greater' }, 3120, 150],
      ['smudge', { length: 16, '~length': '8,32', strength: 100, trail: 85 }, 3340, 150],
      ['random', { lo: 0, hi: 100 }, 40, 4660],
      ['math', { op: 'subtract' }, 3560, 150],
      ['number', { value: 100 }, 40, 4770],
      ['math', { op: 'multiply' }, 3780, 150],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 4000, 150],
      ['threshold', { at: 4, soft: 0 }, 4220, 40],
      ['threshold', { at: 30, soft: 0 }, 4220, 150],
      ['threshold', { at: 88, soft: 0 }, 1360, 260],
      ['math', { op: 'multiply' }, 700, 810],
      ['math', { op: 'greater' }, 260, 1360],
      ['math', { op: 'multiply' }, 920, 590],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 1140, 480],
      ['blend', { opacity: 100 }, 4220, 260],
      ['blend', { opacity: 100 }, 4440, 40],
      ['blend', { opacity: 55 }, 4660, 40],
      ['scatter', { shape: 'dot', count: 120, '~count': '20,400', size: 3, vary: 60, fade: 75, clump: 30, per: 'for the page' }, 260, 1470],
      ['random', { lo: 0, hi: 100 }, 40, 4880],
      ['scatter', { shape: 'cross', count: 8, '~count': '1,24', size: 24, vary: 75, turn: 0, fade: 30, per: 'for the page' }, 260, 1580],
      ['threshold', { at: 30, soft: 0 }, 700, 920],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the brightest' }, 480, 1140],
      ['threshold', { at: 40, soft: 0 }, 700, 1030],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the brightest' }, 480, 1250],
      ['blur', { radius: 10 }, 480, 1360],
      ['threshold', { at: 12, soft: 0 }, 920, 700],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 700, 1140],
      ['blend', { opacity: 55 }, 4880, 40],
      ['threshold', { at: 70, soft: 0 }, 480, 1470],
      ['threshold', { at: 60, soft: 0 }, 480, 1580],
      ['math', { op: 'max' }, 920, 810],
      ['blend', { opacity: 100 }, 5100, 40],
      ['blend', { opacity: 100 }, 5320, 40],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 700, 1250],
      ['math', { op: 'multiply' }, 920, 920],
      ['blend', { opacity: 100 }, 5540, 40],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 700, 1360],
      ['math', { op: 'multiply' }, 920, 1030],
      ['orbs', { size: 100, '~size': '50,200' }, 260, 1690],
      ['maprange', { outLo: 40, outHi: 100 }, 480, 1690],
      ['maprange', { outLo: 6, outHi: 100 }, 480, 1800],
      ['math', { op: 'multiply' }, 700, 1470],
      ['mix', { t: 40 }, 260, 1800],
      ['gradmap', { stops: 4 }, 1360, 370],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 920, 1140],
      ['posterize', { steps: 5, dither: 40, cell: 12, '~cell': '5,24', pattern: 'ordered' }, 1140, 590],
      ['pixelate', { size: 12, '~size': '5,24' }, 480, 1910],
      ['posterize', { steps: 4, dither: 40, cell: 12, '~cell': '5,24', pattern: 'ordered' }, 700, 1580],
      ['gradmap', { stops: 3 }, 920, 1250],
      ['threshold', { at: 10, soft: 0 }, 920, 1360],
      ['blend', { opacity: 100 }, 5760, 40],
      ['threshold', { at: 50, soft: 0 }, 920, 1470],
      ['math', { op: 'max' }, 480, 2020],
      ['pixelate', { size: 12, '~size': '5,24', take: 'the average' }, 700, 1690],
      ['blend', { opacity: 100 }, 5980, 40],
      ['surface', { name: 'Pixel Space', ground: 'colour' }, 6200, 40]],
    wires: [[17, 1, 16, 'scale'], [20, 1, 19, 'angle'], [19, 1, 22, 1], [21, 1, 22, 2], [22, 1, 23, 1],
      [24, 1, 23, 'inHi'], [23, 1, 25, 1], [18, 1, 25, 2], [7, 1, 25, 'amount'], [25, 1, 27, 1], [26, 1, 27, 2],
      [16, 1, 26, 1], [16, 1, 29, 1], [18, 1, 29, 2], [7, 1, 29, 'amount'], [29, 1, 31, 1], [30, 1, 31, 2], [28, 1, 30, 1],
      [34, 1, 33, 'scale'], [33, 1, 35, 1], [21, 1, 35, 2], [35, 1, 32, 1], [36, 1, 32, 'inHi'], [28, 1, 37, 1],
      [16, 1, 38, 1], [32, 1, 39, 1], [18, 1, 39, 2], [7, 1, 39, 'amount'], [39, 1, 40, 1], [38, 1, 40, 2], [16, 1, 42, 1], [41, 1, 42, 2],
      [40, 1, 43, 1], [42, 1, 43, 2], [43, 1, 44, 1], [37, 1, 44, 2], [45, 1, 47, 'x'], [46, 1, 47, 'y'],
      [48, 1, 47, 'size'], [47, 2, 49, 1], [49, 1, 51, 1], [49, 1, 51, 2], [49, 1, 52, 1], [51, 1, 52, 2], [52, 1, 53, 1],
      [16, 1, 53, 2], [53, 1, 50, 1], [45, 1, 50, 'x'], [46, 1, 50, 'y'], [54, 1, 50, 'angle'],
      [49, 1, 55, 1], [49, 1, 55, 2], [55, 1, 57, 1], [56, 1, 57, 2], [50, 1, 58, 1], [57, 1, 58, 2], [45, 1, 59, 'x'],
      [46, 1, 59, 'y'], [60, 1, 59, 'size'], [61, 1, 59, 'height'],
      [62, 1, 59, 'angle'], [59, 2, 64, 1], [65, 1, 64, 2], [64, 1, 63, 1], [66, 1, 63, 'inHi'], [16, 1, 67, 1],
      [63, 1, 68, 1], [67, 1, 68, 2], [68, 1, 69, 1], [18, 1, 69, 2], [7, 1, 69, 'amount'], [71, 1, 70, 1], [58, 1, 70, 2], [58, 1, 73, 1],
      [72, 1, 73, 2], [27, 1, 74, 1], [73, 1, 74, 2], [74, 1, 70, 3], [69, 1, 70, 4], [75, 1, 76, 1], [27, 1, 76, 2], [31, 1, 76, 3], [44, 1, 76, 4],
      [70, 1, 76, 5], [76, 1, 77, 1], [2, 1, 77, 'lo'], [79, 1, 78, 1], [77, 1, 80, 1], [77, 1, 82, 1], [81, 1, 82, 2], [80, 1, 83, 1],
      [82, 1, 83, 2], [78, 1, 84, 1], [83, 1, 84, 2], [12, 1, 85, 1], [15, 1, 85, 2], [84, 1, 87, 1], [1, 1, 87, 'size'],
      [87, 1, 88, 1], [1, 1, 88, 'cell'], [6, 1, 88, 'dither'], [8, 1, 88, 'steps'],
      [88, 1, 86, 1], [10, 1, 86, 2], [11, 1, 86, 3], [12, 1, 86, 4], [85, 1, 86, 5], [9, 1, 90, 1], [89, 1, 90, 2], [9, 1, 91, 1], [89, 1, 91, 2],
      [9, 1, 93, 1], [92, 1, 93, 2], [91, 1, 94, 1], [93, 1, 94, 2], [90, 1, 95, 1], [94, 1, 95, 2], [77, 1, 96, 1], [96, 1, 98, 1], [97, 1, 98, 2],
      [98, 1, 99, 1], [95, 1, 99, 2], [100, 1, 99, 'length'], [99, 1, 101, 1], [98, 1, 101, 2], [101, 1, 103, 1], [102, 1, 103, 2],
      [103, 1, 104, 1], [1, 1, 104, 'size'], [104, 1, 105, 1], [104, 1, 106, 1], [49, 1, 108, 1], [49, 1, 108, 2], [75, 1, 109, 1],
      [92, 1, 109, 2], [108, 1, 110, 1], [109, 1, 110, 2], [110, 1, 111, 1], [1, 1, 111, 'size'], [111, 1, 107, 1], [86, 1, 112, 1],
      [15, 1, 112, 2], [107, 1, 112, 3], [112, 1, 113, 1], [13, 1, 113, 2], [105, 1, 113, 3], [113, 1, 114, 1], [15, 1, 114, 2], [106, 1, 114, 3],
      [3, 1, 115, 'count'], [116, 1, 115, 'clump'], [4, 1, 117, 'count'], [115, 1, 119, 1],
      [1, 1, 119, 'size'], [119, 1, 118, 1], [117, 1, 121, 1], [1, 1, 121, 'size'], [121, 1, 120, 1],
      [117, 1, 122, 1], [122, 1, 124, 1], [1, 1, 124, 'size'], [124, 1, 123, 1], [114, 1, 125, 1], [12, 1, 125, 2], [123, 1, 125, 3],
      [115, 3, 126, 1], [117, 3, 127, 1], [118, 1, 128, 1], [120, 1, 128, 2], [125, 1, 129, 1], [15, 1, 129, 2], [128, 1, 129, 3], [129, 1, 130, 1],
      [14, 1, 130, 2], [126, 1, 131, 1], [1, 1, 131, 'size'], [118, 1, 132, 1], [131, 1, 132, 2], [132, 1, 130, 3], [130, 1, 133, 1],
      [13, 1, 133, 2], [127, 1, 134, 1], [1, 1, 134, 'size'], [120, 1, 135, 1], [134, 1, 135, 2], [135, 1, 133, 3], [9, 1, 136, 1],
      [9, 2, 136, 2], [5, 1, 136, 'size'], [136, 3, 137, 1], [136, 2, 138, 1], [138, 1, 139, 1], [137, 1, 139, 2], [14, 1, 140, 1],
      [15, 1, 140, 2], [139, 1, 142, 1], [1, 1, 142, 'size'], [142, 1, 143, 1], [1, 1, 143, 'cell'],
      [6, 1, 143, 'dither'], [143, 1, 141, 1], [10, 1, 141, 2], [11, 1, 141, 3], [14, 1, 141, 4], [140, 1, 141, 5], [136, 5, 144, 1],
      [1, 1, 144, 'size'], [144, 1, 145, 1], [1, 1, 145, 'cell'], [6, 1, 145, 'dither'],
      [145, 1, 146, 1], [11, 1, 146, 2], [13, 1, 146, 3], [15, 1, 146, 4], [145, 1, 147, 1], [133, 1, 148, 1], [146, 1, 148, 2], [147, 1, 148, 3],
      [136, 1, 150, 1], [136, 4, 150, 2], [150, 1, 151, 1], [1, 1, 151, 'size'], [151, 1, 149, 1], [148, 1, 152, 1], [141, 1, 152, 2],
      [149, 1, 152, 3], [152, 1, 153, 1]] },

  webb: { label: 'Webb Sky', div: 2,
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
      ['hue', { slot: '1', name: 'Deep Sky' }, 40, 1030],
      ['hue', { slot: '2', name: 'Dust Shadow' }, 40, 1140],
      ['hue', { slot: '3', name: 'Dust' }, 40, 1250],
      ['hue', { slot: '4', name: 'Dust Light' }, 40, 1360],
      ['hue', { slot: '5', name: 'Starlight' }, 40, 1470],
      ['hue', { slot: '6', name: 'Ionized Gas' }, 40, 1580],
      ['number', { value: 25 }, 40, 1690],
      ['perlin', { scale: 40, '~scale': '20,90', details: 5, rough: 55, contrast: 30 }, 260, 40],
      ['perlin', { scale: 14, details: 2, contrast: 40 }, 40, 1800],
      ['number', { value: 50 }, 40, 1910],
      ['math', { op: 'difference' }, 480, 40],
      ['maprange', { inLo: 0, inHi: 50, outLo: 100, outHi: 0 }, 700, 40],
      ['ellipse', { size: 90, height: 80, soft: 100 }, 40, 2020],
      ['perlin', { scale: 10, details: 2, contrast: 60 }, 40, 2130],
      ['maprange', { inLo: 25, inHi: 60, outLo: 0, outHi: 100 }, 260, 150],
      ['scatter', { shape: 'picture', count: 360, '~count': '260,400', size: 10, '~size': '6,16', vary: 80, turn: 100, clump: 40, fade: 45, per: 'for the page' }, 480, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2240],
      ['smudge', { length: 30, '~length': '5,70', strength: 100, trail: 65 }, 700, 150],
      ['maprange', { inLo: 0, inHi: 30, outLo: 0, outHi: 90 }, 920, 40],
      ['math', { op: 'max' }, 1140, 40],
      ['number', { value: 85 }, 40, 2350],
      ['math', { op: 'multiply' }, 480, 260],
      ['math', { op: 'multiply' }, 700, 260],
      ['math', { op: 'max' }, 1360, 40],
      ['gradient', { shape: 'linear', angle: 90 }, 260, 260],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['levels', { lo: 45, '~lo': '30,60', hi: 70, '~hi': '55,80', gamma: 50 }, 1360, 150],
      ['number', { value: 70 }, 40, 2570],
      ['math', { op: 'multiply' }, 480, 370],
      ['number', { value: 45 }, 40, 2680],
      ['math', { op: 'multiply' }, 920, 150],
      ['math', { op: 'add' }, 1140, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2790],
      ['maprange', { outLo: 40, outHi: 100 }, 480, 480],
      ['math', { op: 'multiply' }, 1580, 40],
      ['math', { op: 'multiply' }, 1580, 150],
      ['math', { op: 'max' }, 1800, 40],
      ['random', { lo: 25, hi: 75 }, 40, 2900],
      ['random', { lo: 25, hi: 75 }, 40, 3010],
      ['ellipse', { size: 100, '~size': '60,150', height: 75, '~height': '40,100', soft: 100 }, 260, 370],
      ['random', { lo: 0, hi: 100 }, 40, 3120],
      ['random', { lo: 0, hi: 100 }, 40, 3230],
      ['random', { lo: 0, hi: 100 }, 40, 3340],
      ['number', { value: 62 }, 40, 3450],
      ['math', { op: 'difference' }, 480, 590],
      ['maprange', { inLo: 0, inHi: 25, '~inHi': '12,35', outLo: 100, outHi: 0 }, 700, 370],
      ['maprange', { inLo: 0, inHi: 65, outLo: 35, outHi: 0 }, 480, 700],
      ['maprange', { outLo: 0, outHi: 60 }, 480, 810],
      ['math', { op: 'screen' }, 920, 260],
      ['math', { op: 'multiply' }, 1140, 260],
      ['warp', { amount: 35, '~amount': '10,70' }, 1360, 260],
      ['random', { lo: 0, hi: 100 }, 40, 3560],
      ['math', { op: 'multiply' }, 700, 480],
      ['math', { op: 'max' }, 1580, 260],
      ['warp', { amount: 35, '~amount': '10,70' }, 480, 920],
      ['random', { lo: 0, hi: 100 }, 40, 3670],
      ['maprange', { outLo: 30, outHi: 100 }, 480, 1030],
      ['math', { op: 'multiply' }, 700, 590],
      ['number', { value: 18 }, 40, 3780],
      ['math', { op: 'multiply' }, 480, 1140],
      ['random', { lo: 0, hi: 100 }, 40, 3890],
      ['mapswitch', { soft: 0 }, 920, 370],
      ['random', { lo: 0, hi: 100 }, 40, 4000],
      ['mapswitch', { soft: 0 }, 2020, 40],
      ['number', { value: 75 }, 40, 4110],
      ['math', { op: 'greater' }, 260, 480],
      ['math', { op: 'greater' }, 260, 590],
      ['math', { op: 'multiply' }, 480, 1250],
      ['perlin', { scale: 200, details: 3, rough: 65, contrast: 60 }, 40, 4220],
      ['maprange', { outLo: 20, outHi: 100 }, 260, 700],
      ['math', { op: 'multiply' }, 2240, 40],
      ['motionblur', { length: 20, '~length': '0,60' }, 2460, 40],
      ['maprange', { inLo: 0, inHi: 70, outLo: 0, outHi: 80 }, 2680, 40],
      ['math', { op: 'max' }, 2900, 40],
      ['levels', { lo: 30, '~lo': '70,0', hi: 90, gamma: 50 }, 3120, 40],
      ['blur', { radius: 5 }, 3340, 40],
      ['light', { relief: 70, gloss: 20, shadow: 40 }, 3560, 40],
      ['maprange', { inLo: 20, inHi: 80, outLo: 30, outHi: 100 }, 3780, 40],
      ['math', { op: 'multiply' }, 4000, 40],
      ['maprange', { inLo: 0, inHi: 62, outLo: 0, outHi: 100 }, 4220, 40],
      ['gradmap', { stops: 4 }, 4440, 40],
      ['blend', { mode: 'screen', opacity: 70 }, 4660, 40],
      ['math', { op: 'multiply' }, 3780, 150],
      ['blur', { radius: 30 }, 3340, 150],
      ['perlin', { scale: 8, details: 3, contrast: 30 }, 40, 4330],
      ['maprange', { inLo: 30, inHi: 80, outLo: 0, outHi: 100 }, 260, 810],
      ['maprange', { inLo: 0, inHi: 40, outLo: 0, outHi: 100 }, 3560, 150],
      ['maprange', { outLo: 100, outHi: 0 }, 3340, 260],
      ['math', { op: 'multiply' }, 3780, 260],
      ['math', { op: 'multiply' }, 4000, 150],
      ['blend', { mode: 'screen', opacity: 45 }, 4880, 40],
      ['ellipse', { size: 100, height: 38, soft: 100 }, 40, 4440],
      ['levels', { lo: 0, hi: 100, gamma: 25 }, 480, 1360],
      ['maprange', { outLo: 100, outHi: 0 }, 260, 920],
      ['mix', { t: 0 }, 700, 700],
      ['number', { value: 100 }, 40, 4550],
      ['maprange', { outLo: 100, outHi: 0 }, 480, 1470],
      ['scatter', { shape: 'picture', count: 40, '~count': '0,140', size: 10, '~size': '9,22', vary: 85, turn: 100, fade: 50, per: 'for the page' }, 920, 480],
      ['threshold', { at: 55, soft: 0 }, 1140, 370],
      ['blur', { radius: 3 }, 1140, 480],
      ['math', { op: 'multiply' }, 1360, 370],
      ['number', { value: 60 }, 40, 4660],
      ['math', { op: 'multiply' }, 1140, 590],
      ['math', { op: 'multiply' }, 1360, 480],
      ['math', { op: 'screen' }, 1580, 370],
      ['blend', { mode: 'screen', opacity: 90 }, 5100, 40],
      ['math', { op: 'multiply' }, 1800, 150],
      ['blend', { mode: 'screen', opacity: 90 }, 5320, 40],
      ['math', { op: 'subtract' }, 1360, 590],
      ['math', { op: 'multiply' }, 1800, 260],
      ['number', { value: 0 }, 40, 4770],
      ['math', { op: 'add' }, 480, 1580],
      ['math', { op: 'subtract' }, 700, 810],
      ['math', { op: 'less' }, 480, 1690],
      ['math', { op: 'add' }, 480, 1800],
      ['math', { op: 'multiply' }, 700, 920],
      ['math', { op: 'add' }, 920, 590],
      ['math', { op: 'difference' }, 480, 1910],
      ['maprange', { inLo: 0, inHi: 15, outLo: 100, outHi: 0 }, 700, 1030],
      ['scatter', { shape: 'dash', count: 16, '~count': '5,36', size: 16, vary: 70, turn: 8, fade: 40, per: 'for the page' }, 1140, 700],
      ['random', { lo: 0, hi: 100 }, 40, 4880],
      ['blur', { radius: 1 }, 1360, 700],
      ['blend', { mode: 'screen', opacity: 100 }, 5540, 40],
      ['math', { op: 'multiply' }, 1580, 480],
      ['spikes', { count: 30, length: 50, dots: 50 }, 260, 1030],
      ['blend', { mode: 'screen', opacity: 100 }, 5760, 40],
      ['blend', { mode: 'screen', opacity: 60 }, 5980, 40],
      ['glow', { radius: 20, aura: 60, strength: 70, auraK: 40, core: 40 }, 6200, 40],
      ['surface', { name: 'Webb Sky', ground: 'colour' }, 6420, 40]],
    wires: [[8, 1, 17, 'scale'], [17, 1, 20, 1], [19, 1, 20, 2], [20, 1, 21, 1], [23, 1, 24, 1], [22, 1, 25, 1], [24, 1, 25, 2],
      [26, 1, 25, 'count'], [8, 1, 25, 'size'], [25, 1, 27, 1], [9, 3, 27, 2],
      [2, 1, 27, 'length'], [27, 1, 28, 1], [25, 1, 29, 1], [28, 1, 29, 2], [17, 1, 31, 1], [30, 1, 31, 2], [24, 1, 32, 1],
      [31, 1, 32, 2], [29, 1, 33, 1], [32, 1, 33, 2], [35, 1, 34, 'angle'], [34, 1, 38, 1], [37, 1, 38, 2], [21, 1, 40, 1],
      [39, 1, 40, 2], [38, 1, 41, 1], [40, 1, 41, 2], [41, 1, 36, 1], [42, 1, 36, 'lo'], [17, 1, 43, 1], [36, 1, 44, 1], [43, 1, 44, 2],
      [36, 1, 45, 1], [21, 1, 45, 2], [44, 1, 46, 1], [45, 1, 46, 2], [47, 1, 49, 'x'], [48, 1, 49, 'y'],
      [50, 1, 49, 'size'], [51, 1, 49, 'height'], [52, 1, 49, 'angle'], [49, 2, 54, 1],
      [53, 1, 54, 2], [54, 1, 55, 1], [49, 2, 56, 1], [17, 1, 57, 1], [21, 1, 58, 1], [57, 1, 58, 2], [55, 1, 59, 1], [58, 1, 59, 2], [59, 1, 60, 1],
      [18, 1, 60, 2], [61, 1, 60, 'amount'], [56, 1, 62, 1], [17, 1, 62, 2], [60, 1, 63, 1], [62, 1, 63, 2], [17, 1, 64, 1], [18, 1, 64, 2],
      [65, 1, 64, 'amount'], [24, 1, 66, 1], [64, 1, 67, 1], [66, 1, 67, 2], [17, 1, 69, 1], [68, 1, 69, 2], [70, 1, 71, 1], [67, 1, 71, 2],
      [69, 1, 71, 3], [72, 1, 73, 1], [33, 1, 73, 2], [46, 1, 73, 3], [63, 1, 73, 4], [71, 1, 73, 5], [72, 1, 75, 1], [74, 1, 75, 2], [70, 1, 76, 1],
      [19, 1, 76, 2], [75, 1, 77, 1], [76, 1, 77, 2], [78, 1, 79, 1], [73, 1, 80, 1], [79, 1, 80, 2], [80, 1, 81, 1],
      [9, 3, 81, 'angle'], [2, 1, 81, 'length'], [81, 1, 82, 1], [80, 1, 83, 1], [82, 1, 83, 2],
      [83, 1, 84, 1], [1, 1, 84, 'lo'], [84, 1, 85, 1], [85, 1, 86, 1], [9, 1, 86, 2], [86, 1, 87, 1], [84, 1, 88, 1], [87, 1, 88, 2],
      [88, 1, 89, 1], [89, 1, 90, 1], [10, 1, 90, 2], [11, 1, 90, 3], [12, 1, 90, 4], [13, 1, 90, 5], [90, 1, 91, 1], [13, 1, 91, 2], [86, 2, 92, 1],
      [84, 1, 92, 2], [92, 1, 91, 3], [84, 1, 93, 1], [94, 1, 95, 1], [93, 1, 96, 1], [84, 1, 97, 1], [96, 1, 98, 1], [97, 1, 98, 2], [95, 1, 99, 1],
      [98, 1, 99, 2], [91, 1, 100, 1], [15, 1, 100, 2], [99, 1, 100, 3], [101, 2, 103, 1], [103, 1, 102, 1], [105, 1, 104, 1], [49, 2, 106, 1],
      [106, 1, 104, 2], [77, 1, 104, 3], [102, 1, 107, 1], [104, 1, 107, 2], [6, 1, 107, 'count'],
      [77, 1, 107, 'size'], [107, 3, 108, 1], [107, 1, 109, 1], [109, 1, 110, 1], [30, 1, 110, 2], [107, 1, 112, 1], [111, 1, 112, 2],
      [107, 1, 113, 1], [112, 1, 113, 2], [110, 1, 114, 1], [113, 1, 114, 2], [100, 1, 115, 1], [15, 1, 115, 2], [114, 1, 116, 1], [108, 1, 116, 2],
      [116, 1, 115, 3], [115, 1, 117, 1], [12, 1, 117, 2], [105, 1, 118, 1], [108, 1, 118, 2], [114, 1, 119, 1], [118, 1, 119, 2], [119, 1, 117, 3],
      [49, 3, 121, 1], [120, 1, 121, 2], [121, 1, 122, 1], [16, 1, 122, 2], [49, 3, 123, 1], [16, 1, 123, 2], [49, 3, 124, 1], [74, 1, 124, 2],
      [123, 1, 125, 1], [124, 1, 125, 2], [122, 1, 126, 1], [125, 1, 126, 2], [49, 2, 127, 1], [39, 1, 127, 2], [127, 1, 128, 1], [128, 1, 129, 2],
      [126, 1, 129, 3], [130, 1, 129, 'count'], [129, 1, 131, 1], [117, 1, 132, 1], [15, 1, 132, 2], [131, 1, 133, 1], [77, 1, 133, 2],
      [133, 1, 132, 3], [3, 1, 134, 'dots'], [4, 1, 134, 'count'], [5, 1, 134, 'length'],
      [132, 1, 135, 1], [14, 1, 135, 2], [134, 1, 135, 3], [135, 1, 136, 1], [12, 1, 136, 2], [134, 3, 136, 3], [136, 1, 137, 1], [134, 1, 137, 2],
      [14, 1, 137, 3], [7, 1, 137, 'strength'], [137, 1, 138, 1]] },

  knotwork: { label: 'Knotwork', poem: 'shape', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 130],
      ['knob', { slot: '3' }, 40, 220],
      ['knob', { slot: '4' }, 40, 310],
      ['knob', { slot: '5' }, 40, 400],
      ['knob', { slot: '6' }, 40, 490],
      ['dial', {}, 40, 580],
      ['knotwork', { size: 100, '~size': '40,300', cells: 6, '~cells': '3,24', breaks: 45, '~breaks': '0,100', shape: 0, '~shape': '0,100', width: 55, '~width': '20,90', offset: 0, '~offset': '-100,100' }, 320, 160],
      ['blur', { radius: 5 }, 600, 260],
      ['material', { relief: 30, gloss: 45, shine: 40, shadow: 60, occlusion: 45, ambient: 40 }, 840, 180],
      ['surface', { name: 'Knotwork', ground: 'grey', aa: 'edges only' }, 1080, 200]],
    wires: [[1, 1, 8, 'size'], [2, 1, 8, 'cells'], [3, 1, 8, 'breaks'], [4, 1, 8, 'shape'],
      [5, 1, 8, 'width'], [6, 1, 8, 'offset'], [7, 1, 8, 1], [8, 2, 9, 1], [8, 1, 10, 1], [9, 1, 10, 2], [10, 1, 11, 1]] },

  lichtenberg: { label: 'Lichtenberg Figures', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4', name: 'Material', def: 0, kind: 'steps', steps: 4, names: 'Charred Wood, Slate, Brass, Acrylic' }, 40, 280],
      ['knob', { slot: '5', name: 'Strike Angle', def: 87.5, kind: 'angle' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['knob', { slot: '8' }, 40, 600],
      ['camdial', {}, 40, 700], ['dial', {}, 40, 800],
      ['hue', { slot: '1', name: 'Wood Hue' }, 40, 880], ['hue', { slot: '2', name: 'Grain Hue' }, 40, 960], ['glowhue', {}, 40, 1040],
      ['wood', { rings: 40, figure: 50, turn: 0, '~turn': '0,360', view: 0, '~view': '0,100', lens: 100, '~lens': '25,400' }, 300, 700],
      ['groundview', { turn: 0, '~turn': '0,360', view: 0, '~view': '0,100', lens: 100, '~lens': '25,400' }, 300, 860],
      ['mapnoise', { size: 35, octaves: 7, rough: 60, ridges: 20, variation: 3 }, 560, 860],
      ['tint', {}, 800, 860],
      ['number', { value: 4 }, 300, 1000], ['math', { op: 'multiply' }, 560, 1000],
      ['mapnoise', { size: 1, octaves: 5, rough: 50, variation: 7 }, 800, 1000],
      ['colour', { hex: '#E2C27A' }, 800, 1100], ['colour', { hex: '#9C7836' }, 800, 1180], ['tint', {}, 1040, 1000],
      ['mapswitch', { soft: 0 }, 1280, 760],
      ['discharge', { reach: 50, '~reach': '0,100', branching: 50, '~branching': '0,100', poles: 2, '~poles': '1,3', grain: 30, width: 100, '~width': '30,300', zoom: 100, offset: 0, '~offset': '-100,100',
        turn: 0, '~turn': '0,360', view: 0, '~view': '0,100', lens: 100, '~lens': '25,400' }, 300, 120],
      ['threshold', { at: 90, soft: 1 }, 560, 360], ['threshold', { at: 15, soft: 1 }, 560, 440], ['math', { op: 'subtract' }, 800, 440],
      ['burn', { material: 0, '~material': '0,100', scorch: 50, depth: 55, '~depth': '10,100', etch: 0, '~etch': '0,100' }, 1520, 300],
      ['material', { relief: 35, '~relief': '0,70', gloss: 30, '~gloss': '25,70', shine: 25, '~shine': '25,75', shadow: 55, occlusion: 40, ambient: 40 }, 1760, 300],
      ['glow', { radius: 10, aura: 40, strength: 85, auraK: 35, core: 45, hex: '#000000' }, 2000, 300],
      ['surface', { name: 'Lichtenberg Figures', ground: 'colour' }, 2240, 320],
      ['colour', { hex: '#6E7680' }, 560, 940], ['colour', { hex: '#2A2E35' }, 560, 1020]],
    wires: [[1, 1, 25, 'reach'], [2, 1, 25, 'branching'], [3, 1, 25, 'poles'], [5, 1, 25, 1],
      [7, 1, 25, 'width'], [8, 1, 25, 'offset'],
      [9, 1, 14, 'turn'], [9, 2, 14, 'view'], [9, 3, 14, 'lens'],
      [9, 1, 15, 'turn'], [9, 2, 15, 'view'], [9, 3, 15, 'lens'],
      [9, 1, 25, 'turn'], [9, 2, 25, 'view'], [9, 3, 25, 'lens'],
      [11, 1, 14, 1], [12, 1, 14, 2],
      [15, 1, 16, 1], [15, 2, 16, 2], [15, 3, 16, 3], [16, 1, 17, 1], [33, 1, 17, 2], [34, 1, 17, 3],
      [15, 1, 19, 1], [18, 1, 19, 2], [19, 1, 20, 1], [15, 2, 20, 2], [15, 3, 20, 3], [20, 1, 23, 1], [21, 1, 23, 2], [22, 1, 23, 3],
      [4, 1, 24, 1], [14, 1, 24, 2], [17, 1, 24, 3], [23, 1, 24, 4], [14, 1, 24, 5],
      [4, 1, 26, 1], [4, 1, 27, 1], [27, 1, 28, 1], [26, 1, 28, 2],
      [24, 1, 29, 1], [25, 1, 29, 2], [26, 1, 29, 'material'], [28, 1, 29, 'etch'], [6, 1, 29, 'depth'],
      [29, 1, 30, 1], [29, 2, 30, 2], [10, 1, 30, 7], [6, 1, 30, 'relief'], [4, 1, 30, 'gloss'], [4, 1, 30, 'shine'],
      [30, 1, 31, 1], [25, 1, 31, 2], [13, 1, 31, 3], [31, 1, 32, 1]] },

  growth: { label: 'Ruffled Growth', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['dial', {}, 40, 440],
      ['growline', { growth: 55, '~growth': '0,100', fold: 100, '~fold': '50,250', seeds: 1, '~seeds': '1,7', photo: 40, zoom: 100, '~zoom': '50,400', offset: 0, '~offset': '-100,100' }, 300, 120],
      ['number', { value: 40 }, 300, 380], ['number', { value: 74 }, 300, 460],
      ['mix', { t: 50 }, 560, 300],
      ['number', { value: 18 }, 560, 460],
      ['mix', { t: 50 }, 780, 300],
      ['material', { relief: 40, '~relief': '0,90', gloss: 35, shine: 30, shadow: 55, occlusion: 45, ambient: 40 }, 1000, 200],
      ['surface', { name: 'Ruffled Growth', ground: 'grey', aa: 'edges only' }, 1240, 220],
      ['knob', { slot: '5' }, 40, 540], ['knob', { slot: '6' }, 40, 620]],
    wires: [[1, 1, 6, 'growth'], [2, 1, 6, 'fold'], [3, 1, 6, 'seeds'], [4, 1, 12, 'relief'],
      [5, 1, 6, 1], [7, 1, 9, 1], [8, 1, 9, 2], [6, 2, 9, 3], [9, 1, 11, 1], [10, 1, 11, 2], [6, 1, 11, 3], [11, 1, 12, 1], [6, 3, 12, 2], [12, 1, 13, 1], [14, 1, 6, 'zoom'], [15, 1, 6, 'offset']] },
  rainwater: { label: 'Rain on Water', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['math', { op: 'min' }, 40, 440],
      ['dial', {}, 40, 540],
      ['hue', { slot: '1', name: 'Water Hue' }, 40, 620], ['hue', { slot: '2', name: 'Sky Hue' }, 40, 700],
      ['raindrops', { size: 100, '~size': '40,250', rain: 50, '~rain': '0,100', spread: 50, '~spread': '0,100', splash: 40, '~splash': '0,100', view: 35, '~view': '0,85' }, 300, 120],
      ['tint', {}, 560, 520],
      ['material', { relief: 110, gloss: 85, shine: 90, shadow: 20, occlusion: 10, ambient: 40 }, 1060, 300],
      ['glow', { radius: 4, aura: 14, strength: 45, auraK: 10, core: 40, hex: '#EAF4FF' }, 1300, 300],
      ['surface', { name: 'Rain on Water', ground: 'colour', aa: 'edges only' }, 1540, 320],
      ['displace', { amount: 35, blur: 10 }, 800, 520],
      ['camdial', {}, 40, 640],
      ['number', { value: 100 }, 40, 700]],
    wires: [[15, 2, 5, 1], [16, 1, 5, 2], [1, 1, 9, 'size'], [2, 1, 9, 'rain'], [3, 1, 9, 'spread'], [4, 1, 9, 'splash'], [5, 1, 9, 'view'],
      [9, 3, 10, 1], [8, 1, 10, 2], [7, 1, 10, 3], [10, 1, 14, 1], [9, 1, 14, 2], [14, 1, 11, 1], [9, 1, 11, 2], [6, 1, 11, 7], [11, 1, 12, 1], [9, 2, 12, 2], [12, 1, 13, 1]] },

  brokenglass: { label: 'Broken Glass', div: 2, poem: 'lines',
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2', def: 25.9 }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4' }, 40, 280],
      ['knob', { slot: '5' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['knob', { slot: '8' }, 40, 600],
      ['camdial', {}, 40, 700], ['dial', {}, 40, 780],
      ['shards', { count: 40, '~count': '0,100', size: 100, '~size': '30,300', spread: 55, '~spread': '0,100', slivers: 35, '~slivers': '0,100', caustics: 60, '~caustics': '0,100',
        glints: 60, '~glints': '0,100', colors: 25, '~colors': '0,100', shadows: 50, '~shadows': '0,100', turn: 0, '~turn': '0,360', view: 0, '~view': '0,100', lens: 100, '~lens': '25,400' }, 320, 300],
      ['surface', { name: 'Broken Glass', ground: 'grey' }, 600, 320]],
    wires: [[1, 1, 11, 'count'], [2, 1, 11, 'size'], [3, 1, 11, 'spread'], [4, 1, 11, 'slivers'],
      [5, 1, 11, 'caustics'], [6, 1, 11, 'glints'], [7, 1, 11, 'colors'], [8, 1, 11, 'shadows'],
      [9, 1, 11, 'turn'], [9, 2, 11, 'view'], [9, 3, 11, 'lens'], [10, 1, 11, 2], [10, 2, 11, 3], [11, 1, 12, 1]] },

  dewwebs: { label: 'Dewy Webs', div: 2, poem: 'lines',
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2', def: 28.6 }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4', def: 25.9 }, 40, 280],
      ['knob', { slot: '5' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['knob', { slot: '8' }, 40, 600],
      ['dial', {}, 40, 700],
      ['dewwebs', { webs: 30, '~webs': '0,100', size: 100, '~size': '40,250', dew: 60, '~dew': '0,100', drops: 100, '~drops': '30,300', torn: 20, '~torn': '0,100',
        sag: 40, '~sag': '0,100', irid: 50, '~irid': '0,100', threads: 50, '~threads': '0,100', width: 100 }, 300, 300],
      ['number', { value: 50 }, 560, 120],
      ['maprange', { inLo: 0, inHi: 100, outLo: 0, outHi: 55 }, 560, 220],
      ['blend', { mode: 'screen', opacity: 100 }, 800, 160],
      ['blur', { radius: 4 }, 560, 420],
      ['maprange', { inLo: 0, inHi: 100, outLo: 100, outHi: 66 }, 800, 420],
      ['blend', { mode: 'multiply', opacity: 100 }, 1040, 220],
      ['maprange', { inLo: 0, inHi: 100, outLo: 0, outHi: 80 }, 800, 520],
      ['blend', { mode: 'screen', opacity: 100 }, 1280, 260],
      ['blur', { radius: 5 }, 800, 620],
      ['blend', { mode: 'screen', opacity: 70 }, 1520, 300],
      ['blend', { mode: 'screen', opacity: 100 }, 1760, 300],
      ['surface', { name: 'Dewy Webs', ground: 'grey', aa: 'edges only' }, 2000, 320]],
    wires: [[1, 1, 10, 'webs'], [2, 1, 10, 'size'], [3, 1, 10, 'dew'], [4, 1, 10, 'drops'],
      [5, 1, 10, 'torn'], [6, 1, 10, 'sag'], [7, 1, 10, 'irid'], [8, 1, 10, 'threads'], [9, 1, 10, 1],
      [10, 1, 12, 1], [11, 1, 13, 1], [12, 1, 13, 2], [10, 3, 14, 1], [14, 1, 15, 1], [13, 1, 16, 1], [15, 1, 16, 2], [10, 3, 17, 1], [16, 1, 18, 1], [17, 1, 18, 2],
      [10, 2, 19, 1], [18, 1, 20, 1], [19, 1, 20, 2], [20, 1, 21, 1], [10, 2, 21, 2], [21, 1, 22, 1]] },
});

packIn('growth');
