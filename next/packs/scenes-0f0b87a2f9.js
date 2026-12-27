
/* ==== stepsCloth.js ==== */
const CL_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const CL_HANGS = ['from a rod, gathered', 'from two corners', 'from one corner', 'twisted', 'over a hidden form', 'crumpled', 'laid flat'];
const CL_FABRICS = ['silk', 'satin', 'muslin', 'linen', 'denim', 'canvas', 'tweed', 'burlap', 'velvet'];



const CL_FABRIC = {
  silk:   { bend: 3e-1, draft: 'plain',  threads: 420, slub: 0.05, gap: 0.04, gloss: 0.85, fuzz: 0.0 },
  satin:  { bend: 1.5e-1, draft: 'satin', threads: 360, slub: 0.02, gap: 0.02, gloss: 0.95, fuzz: 0.0 },
  muslin: { bend: 1e-1, draft: 'plain',  threads: 150, slub: 0.25, gap: 0.30, gloss: 0.15, fuzz: 0.3 },
  linen:  { bend: 1e-2, draft: 'plain',  threads: 110, slub: 0.55, gap: 0.12, gloss: 0.30, fuzz: 0.25 },
  denim:  { bend: 6e-4, draft: 'twill',  threads: 90,  slub: 0.30, gap: 0.05, gloss: 0.20, fuzz: 0.2 },
  canvas: { bend: 1e-3, draft: 'basket', threads: 70,  slub: 0.20, gap: 0.10, gloss: 0.10, fuzz: 0.3 },
  tweed:  { bend: 1e-3, draft: 'herringbone', threads: 60, slub: 0.45, gap: 0.08, gloss: 0.08, fuzz: 0.7 },
  burlap: { bend: 3e-4, draft: 'plain',  threads: 32,  slub: 0.80, gap: 0.38, gloss: 0.05, fuzz: 0.8 },
  velvet: { bend: 3e-3, draft: 'plain',  threads: 500, slub: 0.0,  gap: 0.0,  gloss: 0.55, fuzz: 1.0 } };



const clArch = t => 4*t*(1 - t);


function clSettle(o){
  const C = o.cols, s = 1/(C - 1), Rr = Math.max(4, Math.round(o.aspect/s) + 1), n = C*Rr, R = mulberry32(o.seed >>> 0);
  const hang = o.hang, top = hang === 'over a hidden form' || hang === 'crumpled' || hang === 'laid flat', folds = o.folds;
  const P = new Float64Array(n*3), Q = new Float64Array(n*3), V = new Float64Array(n*3), W = new Float64Array(n).fill(1);
  const id = (i, j) => j*C + i, set = (k, x, y, z) => { P[k*3] = x; P[k*3 + 1] = y; P[k*3 + 2] = z; };

  const bumps = (() => { const g = 6, L = new Float64Array((g + 1)*(g + 1)); for(let q = 0; q < L.length; q++) L[q] = R()*2 - 1;
    return (u, v) => { const x = u*g, y = v*g, i0 = Math.min(g - 1, x | 0), j0 = Math.min(g - 1, y | 0), fx = x - i0, fy = y - j0, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy);
      return (L[j0*(g + 1) + i0]*(1 - sx) + L[j0*(g + 1) + i0 + 1]*sx)*(1 - sy) + (L[(j0 + 1)*(g + 1) + i0]*(1 - sx) + L[(j0 + 1)*(g + 1) + i0 + 1]*sx)*sy; }; })();
  const pins = [];

  if(hang === 'from a rod, gathered'){

    const gather = 0.42 + 0.4*(1 - folds), ring = 3 + Math.floor(R()*3), A = ring*s*Math.sqrt(Math.max(0, 1 - gather*gather))*0.55;
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ const k = id(i, j), seg = Math.floor(i/ring), t = (i % ring)/ring;
      set(k, (i*s - 0.5)*gather, -j*s, (seg % 2 ? -1 : 1)*A*clArch(t)*(0.6 + 0.4*(1 - j/Rr)) + 0.01*bumps(i/C, j/Rr)); }
    for(let i = 0; i < C; i += ring) pins.push(id(i, 0)); if((C - 1) % ring) pins.push(id(C - 1, 0));

    for(const p of pins){ const i = p % C; if(i > 0 && i < C - 1) P[p*3] += (R() - 0.5)*ring*s*gather*0.7; }
  } else if(hang === 'from two corners'){
    const spread = 0.95 - 0.4*folds;
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++) set(id(i, j), (i*s - 0.5)*spread, -j*s*0.95, 0.03*bumps(i/C, j/Rr));
    pins.push(id(0, 0), id(C - 1, 0));
  } else if(hang === 'from one corner'){

    const h = Math.SQRT1_2, nail = Math.max(1, Math.round((C - 1)*(0.45 - 0.25*folds)));
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ const x = i*s, y = -j*s; set(id(i, j), (x + y)*h*0.9, (y - x)*h*0.9, 0.02*bumps(i/C, j/Rr)); }
    pins.push(id(0, 0), id(nail, 0));
  } else if(hang === 'twisted'){

    const t = 0.25 + 0.75*folds, cr = (1 - t*t)/(1 + t*t), sr = 2*t/(1 + t*t);
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ const x = (i*s - 0.5)*0.9, f = j/(Rr - 1), c = 1 + (cr - 1)*f, sn = sr*f; set(id(i, j), x*c, -j*s*0.97, x*sn); }
    for(let i = 0; i < C; i++){ pins.push(id(i, 0)); pins.push(id(i, Rr - 1)); }
  } else {
    const sq = hang === 'crumpled' ? 0.66 + 0.18*(1 - folds) : hang === 'laid flat' ? 0.95 + 0.04*(1 - folds) : 1;
    const lift = hang === 'over a hidden form' ? 0.42 : 0.06;

    const push = hang === 'over a hidden form' ? 0 : hang === 'crumpled' ? 0.035 : 0.01;


    const t = hang === 'crumpled' ? (R() - 0.5)*0.9 : 0, cr = (1 - t*t)/(1 + t*t), sr = 2*t/(1 + t*t), gat = [];
    if(hang === 'crumpled') for(let q = 0, m = 2 + Math.floor(R()*2); q < m; q++) gat.push([(R() - 0.5)*0.6, (R() - 0.5)*0.6*o.aspect, 0.25 + 0.2*R(), 0.18 + 0.25*folds]);
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ const u = i/(C - 1), v = j/(Rr - 1);
      let x = (u - 0.5)*sq + push*bumps(v*0.9 + 0.31, u*0.9 + 0.17), z = (v - 0.5)*o.aspect*sq + push*bumps(u*0.8 + 0.53, 1 - v*0.8);
      for(const [gx, gz, gr, gk] of gat){ const dx = x - gx, dz = z - gz, f = Math.max(0, 1 - (dx*dx + dz*dz)/(gr*gr)); x -= dx*gk*f*f; z -= dz*gk*f*f; }
      set(id(i, j), x*cr - z*sr, lift + (hang === 'crumpled' ? 0.12 : hang === 'laid flat' ? 0.03 : 0.02)*(bumps(u, v) + 1), x*sr + z*cr); }
  }
  for(const k of pins) W[k] = 0;


  if(hang === 'laid flat'){
    const b2 = (() => { const g = 14, Lt = new Float64Array((g + 1)*(g + 1)); for(let q = 0; q < Lt.length; q++) Lt[q] = R()*2 - 1;
      return (u, v) => { const x = u*g, y = v*g, i0 = Math.min(g - 1, x | 0), j0 = Math.min(g - 1, y | 0), fx = x - i0, fy = y - j0, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy);
        return (Lt[j0*(g + 1) + i0]*(1 - sx) + Lt[j0*(g + 1) + i0 + 1]*sx)*(1 - sy) + (Lt[(j0 + 1)*(g + 1) + i0]*(1 - sx) + Lt[(j0 + 1)*(g + 1) + i0 + 1]*sx)*sy; }; })();
    const lines = [[0, 0.5 + (R() - 0.5)*0.1], [1, 0.5 + (R() - 0.5)*0.1]]; if(R() < 0.5) lines.push([R() < 0.5 ? 0 : 1, 0.25 + (R() - 0.5)*0.06]);
    const amp = 0.006 + 0.03*folds, cw = 0.012 + 0.01*(1 - folds);
    for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ const u = i/(C - 1), v = j/(Rr - 1), k = id(i, j);
      let h = amp*(bumps(u, v)*0.7 + b2(u, v)*0.3);
      for(const [ax, at] of lines){ const d = Math.abs((ax ? v : u) - at), t = Math.max(0, 1 - d/cw); h += (ax ? -1 : 1)*amp*0.6*t*t; }
      P[k*3] = (u - 0.5); P[k*3 + 1] = h; P[k*3 + 2] = (v - 0.5)*o.aspect; }
    return { P, C, Rr, view: 'top', fill: true, CU: new Float64Array(n), CV: new Float64Array(n) };
  }

  const form = { x: (R() - 0.5)*0.2, z: (R() - 0.5)*0.2*o.aspect, r: 0.2 + 0.08*folds + 0.04*R() };

  const CA = [], CB = [], CL = [], CK = [];


  const JX = new Float64Array(n), JZ = new Float64Array(n);
  if(hang === 'crumpled') for(let k = 0; k < n; k++){ const i = k % C, j = (k/C) | 0; if(i > 0 && i < C - 1) JX[k] = (R() - 0.5)*0.5*s; if(j > 0 && j < Rr - 1) JZ[k] = (R() - 0.5)*0.5*s; }
  const rest = (a, b) => { const ia = a % C, ja = (a/C) | 0, ib = b % C, jb = (b/C) | 0, dx = (ib - ia)*s + JX[b] - JX[a], dz = (jb - ja)*s + JZ[b] - JZ[a]; return Math.sqrt(dx*dx + dz*dz); };
  const con = (a, b, kind) => { CA.push(a); CB.push(b); CL.push(hang === 'crumpled' ? rest(a, b) : s*(kind === 1 ? Math.SQRT2 : kind === 2 ? (b - a === 2*C + 2 || b - a === 2*C - 2 ? 2*Math.SQRT2 : 2) : 1)); CK.push(kind); };
  for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ if(i + 1 < C) con(id(i, j), id(i + 1, j), 0); if(j + 1 < Rr) con(id(i, j), id(i, j + 1), 0); }
  for(let j = 0; j + 1 < Rr; j++) for(let i = 0; i + 1 < C; i++){ con(id(i, j), id(i + 1, j + 1), 1); con(id(i + 1, j), id(i, j + 1), 1); }
  for(let j = 0; j < Rr; j++) for(let i = 0; i < C; i++){ if(i + 2 < C) con(id(i, j), id(i + 2, j), 2); if(j + 2 < Rr) con(id(i, j), id(i, j + 2), 2); }


  for(let j = 0; j + 2 < Rr; j++) for(let i = 0; i + 2 < C; i++){ con(id(i, j), id(i + 2, j + 2), 2); con(id(i + 2, j), id(i, j + 2), 2); }
  const NC = CA.length, A = Int32Array.from(CA), B = Int32Array.from(CB), L0 = Float64Array.from(CL), KND = Uint8Array.from(CK);

  const TP = new Int32Array(n).fill(-1), TL = new Float64Array(n);
  if(pins.length) for(let k = 0; k < n; k++){ if(!W[k]) continue; const i = k % C, j = (k/C) | 0; let best = Infinity;
    for(const p of pins){ const pi = p % C, pj = (p/C) | 0, d = Math.sqrt((pi - i)*(pi - i) + (pj - j)*(pj - j))*s; if(d < best){ best = d; TP[k] = p; } } TL[k] = best; }

  const dt = 1/30, sub = 2, iters = 5, h = dt/sub, g = -9.8, damp = 0.93, vmax = 0.5*s/h, comp = [0, 1e-4, o.bend];
  const softC = 4e-6;
  const ground = top ? 0 : -Infinity, frames = top ? 110 : 80;
  for(let f = 0; f < frames; f++){
    for(let st = 0; st < sub; st++){
      for(let k = 0; k < n; k++){ if(!W[k]) continue; const q = k*3; V[q + 1] += g*h;
        let vx = V[q]*damp, vy = V[q + 1]*damp, vz = V[q + 2]*damp; const sp = Math.sqrt(vx*vx + vy*vy + vz*vz); if(sp > vmax){ const m = vmax/sp; vx *= m; vy *= m; vz *= m; }
        V[q] = vx; V[q + 1] = vy; V[q + 2] = vz; Q[q] = P[q]; Q[q + 1] = P[q + 1]; Q[q + 2] = P[q + 2]; P[q] += vx*h; P[q + 1] += vy*h; P[q + 2] += vz*h; }
      for(let it = 0; it < iters; it++){
        for(let c = 0; c < NC; c++){ const a = A[c], b = B[c], wa = W[a], wb = W[b], w = wa + wb; if(!w) continue;
          const qa = a*3, qb = b*3, dx = P[qb] - P[qa], dy = P[qb + 1] - P[qa + 1], dz = P[qb + 2] - P[qa + 2], len = Math.sqrt(dx*dx + dy*dy + dz*dz); if(len < 1e-12) continue;
          const Cv = len - L0[c], kd = KND[c], al = (kd === 0 ? (Cv < 0 ? softC : 0) : comp[kd])/(h*h), dl = -Cv/(w + al)/len;
          P[qa] -= dx*dl*wa; P[qa + 1] -= dy*dl*wa; P[qa + 2] -= dz*dl*wa; P[qb] += dx*dl*wb; P[qb + 1] += dy*dl*wb; P[qb + 2] += dz*dl*wb; }

        if(pins.length) for(let k = 0; k < n; k++){ const p = TP[k]; if(p < 0) continue; const q = k*3, qp = p*3, dx = P[q] - P[qp], dy = P[q + 1] - P[qp + 1], dz = P[q + 2] - P[qp + 2], d = Math.sqrt(dx*dx + dy*dy + dz*dz);
          if(d > TL[k]*1.01){ const m = TL[k]*1.01/d; P[q] = P[qp] + dx*m; P[q + 1] = P[qp + 1] + dy*m; P[q + 2] = P[qp + 2] + dz*m; } }

        if(top) for(let k = 0; k < n; k++){ const q = k*3;
          if(hang === 'over a hidden form'){ const dx = P[q] - form.x, dy = P[q + 1], dz = P[q + 2] - form.z, d = Math.sqrt(dx*dx + dy*dy + dz*dz), r = form.r + s*0.3;
            if(d < r && d > 1e-9){ const m = r/d; P[q] = form.x + dx*m; P[q + 1] = dy*m; P[q + 2] = form.z + dz*m; P[q] += (Q[q] - P[q])*0.6; P[q + 2] += (Q[q + 2] - P[q + 2])*0.6; } }
          if(P[q + 1] < ground){ P[q + 1] = ground; P[q] += (Q[q] - P[q])*0.8; P[q + 2] += (Q[q + 2] - P[q + 2])*0.8; } }
      }
      for(let k = 0; k < n*3; k++) V[k] = (P[k] - Q[k])/h;
    }
  }

  const CP = new Float64Array(n), CU = new Float64Array(n), CV = new Float64Array(n), cnt = new Float64Array(n);
  for(let c = 0; c < NC; c++){ if(KND[c] === 1 || L0[c] > 2.5*s) continue; const a = A[c], b = B[c], qa = a*3, qb = b*3, len = Math.hypot(P[qb] - P[qa], P[qb + 1] - P[qa + 1], P[qb + 2] - P[qa + 2]);
    const e = Math.max(0, 1 - len/L0[c]), across = b - a < C; for(const k of [a, b]){ (across ? CU : CV)[k] += e; cnt[k] += 0.5; } }
  for(let k = 0; k < n; k++) if(cnt[k]){ CU[k] /= cnt[k]; CV[k] /= cnt[k]; CP[k] = CU[k] + CV[k]; }
  return { P, C, Rr, view: top ? 'top' : 'front', fill: hang === 'from a rod, gathered' || hang === 'twisted' || hang === 'laid flat', CU, CV };
}



const clCR = (a, b, c, d, t) => { const t2 = t*t, t3 = t2*t; return 0.5*(2*b + (c - a)*t + (2*a - 5*b + 4*c - d)*t2 + (3*b - a - 3*c + d)*t3); };


function clRaster(S, ww, wh, sub = 3){
  const { P, C, Rr } = S, top = S.view === 'top';

  const sx = k => P[k*3], sy = k => top ? P[k*3 + 2] : -P[k*3 + 1], sd = k => top ? P[k*3 + 1] : P[k*3 + 2];

  const FC = (C - 1)*sub + 1, FR = (Rr - 1)*sub + 1, FX = new Float64Array(FC*FR), FY = new Float64Array(FC*FR), FD = new Float64Array(FC*FR), FU = new Float64Array(FC*FR), FV = new Float64Array(FC*FR);
  const at = (f, i, j) => f(Math.min(Rr - 1, Math.max(0, j))*C + Math.min(C - 1, Math.max(0, i)));
  const smooth = (f, i, j, ti, tj) => { const row = jj => clCR(at(f, i - 1, jj), at(f, i, jj), at(f, i + 1, jj), at(f, i + 2, jj), ti);
    return clCR(row(j - 1), row(j), row(j + 1), row(j + 2), tj); };
  const lin = (F, i, j, ti, tj) => { const a = F[Math.min(Rr - 1, j)*C + Math.min(C - 1, i)], b = F[Math.min(Rr - 1, j)*C + Math.min(C - 1, i + 1)], c = F[Math.min(Rr - 1, j + 1)*C + Math.min(C - 1, i)], d = F[Math.min(Rr - 1, j + 1)*C + Math.min(C - 1, i + 1)];
    return (a*(1 - ti) + b*ti)*(1 - tj) + (c*(1 - ti) + d*ti)*tj; };
  for(let J = 0; J < FR; J++) for(let I = 0; I < FC; I++){ const i = Math.min(C - 2, (I/sub) | 0), j = Math.min(Rr - 2, (J/sub) | 0), ti = I/sub - i, tj = J/sub - j, k = J*FC + I;
    FX[k] = smooth(sx, i, j, ti, tj); FY[k] = smooth(sy, i, j, ti, tj); FD[k] = smooth(sd, i, j, ti, tj); FU[k] = lin(S.CU, i, j, ti, tj); FV[k] = lin(S.CV, i, j, ti, tj); }

  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, d0 = Infinity, d1 = -Infinity;
  for(let k = 0; k < FC*FR; k++){ x0 = Math.min(x0, FX[k]); x1 = Math.max(x1, FX[k]); y0 = Math.min(y0, FY[k]); y1 = Math.max(y1, FY[k]); d0 = Math.min(d0, FD[k]); d1 = Math.max(d1, FD[k]); }
  const bw = x1 - x0, bh = y1 - y0, inset = S.fill ? 0.06 : 0, sc = S.fill ? Math.max(ww/(bw*(1 - 2*inset)), wh/(bh*(1 - 2*inset))) : Math.min(ww/bw, wh/bh)*0.9;
  const ox = ww/2 - (x0 + bw/2)*sc, oy = wh/2 - (y0 + bh/2)*sc;
  const N = ww*wh, DEP = new Float32Array(N).fill(-Infinity), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N).fill(1);
  const U = new Float32Array(N), Vv = new Float32Array(N), GU = new Float32Array(N), GV = new Float32Array(N), MASK = new Float32Array(N), BACK = new Float32Array(N);

  const NRM = new Float64Array(FC*FR*3);
  for(let J = 0; J < FR; J++) for(let I = 0; I < FC; I++){ const k = J*FC + I, a = J*FC + Math.max(0, I - 1), b = J*FC + Math.min(FC - 1, I + 1), c = Math.max(0, J - 1)*FC + I, d = Math.min(FR - 1, J + 1)*FC + I;
    const ux = FX[b] - FX[a], uy = FY[b] - FY[a], ud = FD[b] - FD[a], vx = FX[d] - FX[c], vy = FY[d] - FY[c], vd = FD[d] - FD[c];

    let nx = uy*vd - ud*vy, ny = ud*vx - ux*vd, nz = ux*vy - uy*vx; const l = Math.hypot(nx, ny, nz) || 1; NRM[k*3] = nx/l; NRM[k*3 + 1] = ny/l; NRM[k*3 + 2] = nz/l; }
  const tri = (a, b, c) => {
    const ax = FX[a]*sc + ox, ay = FY[a]*sc + oy, bx = FX[b]*sc + ox, by = FY[b]*sc + oy, cx = FX[c]*sc + ox, cy = FY[c]*sc + oy;
    const den = (by - cy)*(ax - cx) + (cx - bx)*(ay - cy); if(Math.abs(den) < 1e-9) return;
    const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx))), maxX = Math.min(ww - 1, Math.ceil(Math.max(ax, bx, cx))), minY = Math.max(0, Math.floor(Math.min(ay, by, cy))), maxY = Math.min(wh - 1, Math.ceil(Math.max(ay, by, cy)));
    const ia = a % FC, ja = (a/FC) | 0, ib = b % FC, jb = (b/FC) | 0, ic = c % FC, jc = (c/FC) | 0;
    for(let y = minY; y <= maxY; y++) for(let x = minX; x <= maxX; x++){ const px = x + 0.5, py = y + 0.5;
      const l1 = ((by - cy)*(px - cx) + (cx - bx)*(py - cy))/den, l2 = ((cy - ay)*(px - cx) + (ax - cx)*(py - cy))/den, l3 = 1 - l1 - l2;
      if(l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const d = l1*FD[a] + l2*FD[b] + l3*FD[c], q = y*ww + x; if(d <= DEP[q]) continue;
      DEP[q] = d; MASK[q] = 1;
      let nx = l1*NRM[a*3] + l2*NRM[b*3] + l3*NRM[c*3], ny = l1*NRM[a*3 + 1] + l2*NRM[b*3 + 1] + l3*NRM[c*3 + 1], nz = l1*NRM[a*3 + 2] + l2*NRM[b*3 + 2] + l3*NRM[c*3 + 2];

      if(nz < 0){ nx = -nx; ny = -ny; nz = -nz; BACK[q] = 1; } else BACK[q] = 0;
      const nl = Math.hypot(nx, ny, nz) || 1; NX[q] = nx/nl; NY[q] = ny/nl; NZ[q] = nz/nl;
      U[q] = (l1*ia + l2*ib + l3*ic)/(FC - 1); Vv[q] = (l1*ja + l2*jb + l3*jc)/(FR - 1)*(Rr - 1)/(C - 1);
      GU[q] = l1*FU[a] + l2*FU[b] + l3*FU[c]; GV[q] = l1*FV[a] + l2*FV[b] + l3*FV[c]; } };
  for(let J = 0; J + 1 < FR; J++) for(let I = 0; I + 1 < FC; I++){ const k = J*FC + I; tri(k, k + 1, k + FC); tri(k + 1, k + FC + 1, k + FC); }

  const H = new Float32Array(N); for(let q = 0; q < N; q++) H[q] = MASK[q] ? (DEP[q] - d0)*sc : 0;
  return { H, NX, NY, NZ, U, V: Vv, GU, GV, MASK, BACK, sc };
}



function clDraft(kind, i, j){
  switch(kind){
    case 'twill': return (((i - j) % 4) + 4) % 4 < 3;
    case 'satin': return (((i*3 - j) % 5) + 5) % 5 === 0 ? false : true;
    case 'basket': return (((i >> 1) + (j >> 1)) & 1) === 0;
    case 'herringbone': { const k = Math.floor(i/6), s = k & 1 ? 1 : -1; return ((((i*s - j) % 4) + 4) % 4) < 2; }
    default: return ((i + j) & 1) === 0; }
}

const clHash = (a, b, s) => { let x = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ s; x = Math.imul(x ^ (x >>> 15), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0)/4294967296; };


function clWeave(ww, wh, U, V, f, seed){
  const N = ww*wh, H = new Float32Array(N), G = new Float32Array(N), T = new Float32Array(N), GP = new Float32Array(N), mn = Math.min(ww, wh), th = f.threads;
  const uAt = q => U ? U[q] : (q % ww)/mn, vAt = q => V ? V[q] : ((q/ww) | 0)/mn;
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const q = y*ww + x;
    const tu = uAt(q)*th, tv = vAt(q)*th;

    const qx = x + 1 < ww ? q + 1 : q - 1, qy = y + 1 < wh ? q + ww : q - ww;
    const fu = Math.max(Math.abs(uAt(qx) - uAt(q)), Math.abs(uAt(qy) - uAt(q)))*th, fv = Math.max(Math.abs(vAt(qx) - vAt(q)), Math.abs(vAt(qy) - vAt(q)))*th;
    const foot = Math.max(fu, fv), keep = foot > 0 ? Math.max(0, Math.min(1, (1/foot - 1.5)/2)) : 1;
    const i = Math.floor(tu), j = Math.floor(tv), au = tu - i, av = tv - j, warp = clDraft(f.draft, i, j);

    const slubU = f.slub*(clHash(i, Math.floor(tv*0.25), seed) - 0.5), slubV = f.slub*(clHash(j + 7919, Math.floor(tu*0.25), seed) - 0.5);
    const half = 0.5*(1 - f.gap) + (warp ? slubU : slubV)*0.18, a = warp ? au - 0.5 : av - 0.5, along = warp ? av : au;
    const inT = Math.abs(a) < half, prof = inT ? 1 - (a/half)*(a/half) : 0;

    const arch = 0.75 + 0.25*4*along*(1 - along), h = inT ? Math.sqrt(prof)*arch : 0, fuzz = f.fuzz*(clHash(x, y, seed ^ 0x51) - 0.5)*0.25;
    const tone = (warp ? 0.68 : 0.32) + (clHash(warp ? i : j + 31337, warp ? 1 : 2, seed) - 0.5)*0.2 + fuzz*0.4;
    H[q] = h*keep + 0.55*(1 - keep) + fuzz*keep; T[q] = tone*keep + 0.5*(1 - keep); GP[q] = (inT ? 0 : 1)*keep + f.gap*(1 - keep);
    G[q] = f.gloss*(inT ? 0.6 + 0.4*prof : 0.2)*keep + f.gloss*0.6*(1 - keep); }
  return { H, G, T, GP };
}

const clClamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

const clNoise = (x, y, seed) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy);
  return (clHash(i, j, seed)*(1 - sx) + clHash(i + 1, j, seed)*sx)*(1 - sy) + (clHash(i, j + 1, seed)*(1 - sx) + clHash(i + 1, j + 1, seed)*sx)*sy; };

const clPick = (list, v) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v/100*list.length)))];

const CL_KEPT = new Map();
const CLOTH_STEPS = {
  drape: { cat: 'Textures', label: 'Drape', ins: [], outs: ['height', 'normals', 'u', 'v', 'gather', 'cloth', 'back'],
    io: { ins: [], outs: ['field', 'image', 'field', 'field', 'field', 'field', 'field'] },
    params: [CL_R('hang', 'Hang: ' + CL_HANGS.join(' · '), 0), CL_R('fabric', 'Fabric: ' + CL_FABRICS.join(' · '), 40),
      CL_R('folds', 'Folds', 50), CL_R('detail', 'Detail', 40, 20, 80), CL_R('wrinkles', 'Wrinkles', 50), CL_R('variation', 'Variation', 0, 0, 99)],
    cost: () => 8,
    run(E, n){ const { ww, wh, num } = E, N = ww*wh, fname = clPick(CL_FABRICS, num(n, 'fabric', 40));
      const hang = clPick(CL_HANGS, num(n, 'hang', 0)), fabric = CL_FABRIC[fname];
      const seed = ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variation', 0))*7919) >>> 0) ^ 0xc107) >>> 0, folds = num(n, 'folds', 50)/100;
      const cols = Math.round(num(n, 'detail', 40)), aspect = wh/ww, key = [hang, fname, folds.toFixed(3), cols, aspect.toFixed(3), seed].join('|');
      let S = CL_KEPT.get(key); if(!S){ S = clSettle({ cols, aspect: Math.max(0.5, Math.min(2.2, aspect)), hang, bend: fabric.bend, folds, seed }); CL_KEPT.set(key, S); if(CL_KEPT.size > 6) CL_KEPT.delete(CL_KEPT.keys().next().value); }
      const M = clRaster(S, ww, wh);


      const wr = num(n, 'wrinkles', 50)/100, lam = 0.01 + 0.02*Math.pow(0.3/fabric.bend, 0.25), H = M.H, nrm = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
      const wrH = new Float32Array(N);


      if(wr > 0) for(let q = 0; q < N; q++){ if(!M.MASK[q]) continue; const uu = M.U[q], vv = M.V[q];
        const a = Math.sqrt(Math.max(0, Math.min(0.25, M.GU[q]) - 0.02)), b = Math.sqrt(Math.max(0, Math.min(0.25, M.GV[q]) - 0.02)); if(a + b === 0) continue;
        const u = uu/lam + 1.6*clNoise(uu*4, vv*4, seed), v = vv/lam + 1.6*clNoise(uu*4 + 9.3, vv*4 + 4.1, seed);
        const fu = u - Math.floor(u), fv = v - Math.floor(v), wu = 4*fu*(1 - fu) - 0.5, wv = 4*fv*(1 - fv) - 0.5;
        const eu = Math.max(0, clNoise(uu*2.5 + 3.3, vv*9, seed ^ 0x77)*2 - 0.2), ev = Math.max(0, clNoise(uu*9, vv*2.5 + 5.5, seed ^ 0x99)*2 - 0.2);
        wrH[q] = (a*wu*eu + b*wv*ev)*lam*M.sc*wr*0.9; }
      const HT = new Float32Array(N); for(let q = 0; q < N; q++) HT[q] = H[q] + wrH[q];

      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const q = y*ww + x; if(!M.MASK[q]){ nrm.r[q] = 0.5; nrm.g[q] = 0.5; nrm.b[q] = 1; continue; }
        const gx = (wrH[x + 1 < ww ? q + 1 : q] - wrH[x > 0 ? q - 1 : q])*0.5, gy = (wrH[y + 1 < wh ? q + ww : q] - wrH[y > 0 ? q - ww : q])*0.5;
        let nx = M.NX[q] - gx*M.NZ[q], ny = M.NY[q] - gy*M.NZ[q], nz = M.NZ[q]; const l = Math.hypot(nx, ny, nz) || 1;
        nrm.r[q] = clClamp(nx/l*0.5 + 0.5); nrm.g[q] = clClamp(ny/l*0.5 + 0.5); nrm.b[q] = clClamp(nz/l*0.5 + 0.5); }

      const k = 1/(Math.min(ww, wh)*0.03); for(let q = 0; q < N; q++) HT[q] *= k;
      const gather = new Float32Array(N); for(let q = 0; q < N; q++) gather[q] = clClamp((M.GU[q] + M.GV[q])*4);
      return [HT, nrm, M.U, M.V, gather, M.MASK, M.BACK]; } },
  weavemaps: { cat: 'Textures', label: 'Weave Maps', ins: ['u', 'v'], outs: ['height', 'gloss', 'tone', 'gaps'],
    params: [CL_R('fabric', 'Fabric: ' + CL_FABRICS.join(' · '), 40), ['draft', 'Weave', 'select', 'the fabric’s', { options: ['the fabric’s', 'plain', 'twill', 'satin', 'basket', 'herringbone'] }],
      CL_R('size', 'Thread Size', 100, 25, 400), CL_R('slub', 'Slub', 100, 0, 200), CL_R('variation', 'Variation', 0, 0, 99)],
    cost: () => 3,
    run(E, n){ const { ww, wh, num } = E, P = E.P || ((nn, k, d) => nn.params && nn.params[k] != null ? nn.params[k] : d);
      const F = { ...CL_FABRIC[clPick(CL_FABRICS, num(n, 'fabric', 40))] }, dr = P(n, 'draft', 'the fabric’s');
      if(['plain', 'twill', 'satin', 'basket', 'herringbone'].includes(dr)) F.draft = dr;
      F.threads *= 100/Math.max(5, num(n, 'size', 100)); F.slub *= num(n, 'slub', 100)/100;

      const U = E.asField(E.input(n, 1)), V = E.asField(E.input(n, 2)), seed = ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variation', 0))*7919) >>> 0) ^ 0x3ea7) >>> 0;
      const R = clWeave(ww, wh, U, V, F, seed);
      return [R.H, R.G, R.T, R.GP]; } },
  detailnormals: { cat: 'Light & Color', label: 'Detail Normals', ins: ['normal map', 'detail'], outs: ['normal map'], io: { ins: ['image', 'field'], outs: ['image'] }, maps: ['strength'],
    params: [CL_R('strength', 'Strength', 50, 0, 200)], cost: () => 1,
    run(E, n){ const { ww, wh, N } = E, nm = E.input(n, 1) != null ? E.asImage(E.input(n, 1)) : null, D = E.asField(E.input(n, 2)), out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
      const st = E.map(n, 'strength', 50);
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const q = y*ww + x;
        let nx = nm ? nm.r[q]*2 - 1 : 0, ny = nm ? nm.g[q]*2 - 1 : 0, nz = nm ? Math.max(1e-3, nm.b[q]*2 - 1) : 1;
        if(D){ const k = E.at(st, q)/100*2, gx = (D[x + 1 < ww ? q + 1 : q] - D[x > 0 ? q - 1 : q])*0.5*k, gy = (D[y + 1 < wh ? q + ww : q] - D[y > 0 ? q - ww : q])*0.5*k;
          nx -= gx*nz; ny -= gy*nz; }
        const l = Math.hypot(nx, ny, nz) || 1; out.r[q] = clClamp(nx/l*0.5 + 0.5); out.g[q] = clClamp(ny/l*0.5 + 0.5); out.b[q] = clClamp(nz/l*0.5 + 0.5); }
      return [out]; } },
};
registerSteps(CLOTH_STEPS);


/* ==== stepsRoom.js ==== */
const RM_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const rmClamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
 
const ROOM_KINDS = {

  lobby:     { lay: 'open',  cs: 1.2, h: [2.5, 2.7], w: [1, 1], lamp: 'troffer', every: 2, floor: 'carpet', wall: 'stripes', ceil: 'droptile', trim: 'none', tone: [0.78, 0.95, 0.92, 0.8], weight: 18 },
  warehouse: { lay: 'hall',  cs: 1.2, h: [3.5, 6],   w: [1, 1], lamp: 'hanging', every: 5, floor: 'concrete', wall: 'concrete', ceil: 'concrete', trim: 'none', tone: [0.62, 0.72, 0.5, 0.6], weight: 8 },
  tunnels:   { lay: 'maze',  cs: 1.2, h: [2.2, 2.4], w: [1, 1], lamp: 'bulb',    every: 3, floor: 'concrete', wall: 'pipes', ceil: 'concrete', trim: 'band', tone: [0.42, 0.55, 0.45, 0.9], weight: 6 },
  poolrooms: { lay: 'pools', cs: 1.2, h: [3, 5],     w: [1, 1], lamp: 'skylight', every: 3, floor: 'tile', wall: 'tile', ceil: 'tile', trim: 'pooledge', tone: [0.98, 0.98, 0.96, 0.9], weight: 18 },
  hotel:     { lay: 'corridor', cs: 1.2, h: [2.4, 2.6], w: [1, 2], lamp: 'sconce', every: 3, floor: 'hexcarpet', wall: 'damask', ceil: 'plain', trim: 'wainscot', tone: [0.55, 0.85, 0.9, 0.6], weight: 9 },
  school:    { lay: 'corridor', cs: 1.2, h: [2.7, 3],  w: [2, 3], lamp: 'troffer', every: 3, floor: 'vct', wall: 'block', ceil: 'droptile', trim: 'lockers', tone: [0.82, 0.9, 0.92, 0.7], weight: 8 },
  hospital:  { lay: 'corridor', cs: 1.2, h: [2.6, 2.8], w: [2, 2], lamp: 'troffer', every: 2, floor: 'vinyl', wall: 'plain', ceil: 'droptile', trim: 'rail', tone: [0.9, 0.95, 0.95, 0.75], weight: 7 },
  subway:    { lay: 'corridor', cs: 1.2, h: [2.5, 2.7], w: [2, 3], lamp: 'strip', every: 1, floor: 'tactile', wall: 'tile', ceil: 'plain', trim: 'posters', tone: [0.78, 0.97, 0.9, 0.85], weight: 8 },
  garage:    { lay: 'garage', cs: 1.2, h: [2.1, 2.4], w: [1, 1], lamp: 'tube', every: 4, floor: 'stalls', wall: 'concrete', ceil: 'concrete', trim: 'colband', tone: [0.55, 0.68, 0.6, 0.9], weight: 7 },
  mall:      { lay: 'hall',  cs: 1.2, h: [4, 7],     w: [1, 1], lamp: 'skylight', every: 2, floor: 'bigtile', wall: 'storefront', ceil: 'plain', trim: 'grille', tone: [0.85, 0.7, 0.8, 0.75], weight: 6 },
  office:    { lay: 'open',  cs: 1.2, h: [2.5, 2.7], w: [1, 1], lamp: 'troffer', every: 2, floor: 'carpettile', wall: 'plain', ceil: 'droptile', trim: 'cubicle', tone: [0.62, 0.88, 0.92, 0.72], weight: 5 },
};
const ROOM_KIND_KEYS = Object.keys(ROOM_KINDS);
 
const ROOM_KIND_LABEL = 'Kind: Seeded · ' + ['Lobby', 'Warehouse', 'Tunnels', 'Poolrooms', 'Hotel', 'School', 'Hospital', 'Subway', 'Garage', 'Mall', 'Office'].join(' · ');


function rmNoise(seed){
  const H = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0)/4294967296; };
  const s = t => t*t*(3 - 2*t);
  const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = s(x - X), v = s(y - Y);
    return (H(X, Y)*(1 - u) + H(X + 1, Y)*u)*(1 - v) + (H(X, Y + 1)*(1 - u) + H(X + 1, Y + 1)*u)*v; };
  return { H, vn, fbm: (x, y) => vn(x, y)*0.55 + vn(x*2.1 + 7, y*2.1)*0.3 + vn(x*4.3, y*4.3 + 3)*0.15 };
}





function roomPlan(R, o){
  const rnd = (a, b) => a + R()*(b - a);
  let kind = o.kind;
  if(!ROOM_KINDS[kind]){ const tot = ROOM_KIND_KEYS.reduce((t, k) => t + ROOM_KINDS[k].weight, 0); let t = R()*tot; kind = ROOM_KIND_KEYS.find(k => (t -= ROOM_KINDS[k].weight) < 0) || 'lobby'; }
  const K = ROOM_KINDS[kind], strange = o.strange;
  const H = (K.h[0] + (K.h[1] - K.h[0])*o.ceiling)*(R() < strange*0.5 ? rnd(0.82, 0.9) : 1);
  const W = 64, D = 64, M = new Uint8Array(W*D).fill(1), at = (x, z) => x < 0 || z < 0 || x >= W || z >= D ? 1 : M[z*W + x], set = (x, z, v) => { if(x >= 0 && z >= 0 && x < W && z < D) M[z*W + x] = v; };
  const reach = Math.round(14 + o.reach*44);
  let cam = { x: W/2 + 0.5, z: 2.5, yaw: 0 }, axis = true;
  if(K.lay === 'corridor'){

    const w = Math.max(1, Math.round(K.w[0] + (K.w[1] - K.w[0])*o.width + (R() < 0.2 ? 1 : 0))), x0 = Math.floor(W/2 - w/2), len = Math.min(D - 8, Math.round(reach*(0.7 + strange*0.5)));
    for(let z = 1; z < 1 + len; z++) for(let x = x0; x < x0 + w; x++) set(x, z, 0);
    const doorEvery = 2 + Math.floor(R()*3);
    for(let z = 3; z < len; z += doorEvery){ for(const side of [-1, 1]){ const x = side < 0 ? x0 - 1 : x0 + w; if(R() < 0.85){
      if(R() < 0.18){ set(x, z, 0); for(let k = 1; k < 3; k++) for(let dz = -1; dz <= 1; dz++) set(x + side*k, z + dz, 0); }
      else set(x, z, 2); } } }
    const end = 1 + len, turn = R() < 0.5 ? -1 : 1, tw = w;
    for(let z = end; z < end + tw; z++) for(let x = x0; x < x0 + w; x++) set(x, z, 0);
    for(let k = 0; k < 20; k++) for(let z = end; z < end + tw; z++) set(turn < 0 ? x0 - 1 - k : x0 + w + k, z, 0);
    if(R() < 0.4){ const bz = 4 + Math.floor(R()*(len - 6)), side = R() < 0.5 ? -1 : 1; for(let k = 1; k < 16; k++) for(let dz = 0; dz < w; dz++) set(side < 0 ? x0 - k : x0 + w - 1 + k, bz + dz, 0); }
    cam = { x: x0 + w/2, z: 1.3, yaw: R() < 0.7 ? rnd(-0.06, 0.06) : rnd(-0.35, 0.35) };
  } else if(K.lay === 'maze'){

    const C = 15, cell = (i, j) => [W/2 - C + 2*i, 2 + 2*j], seen = new Uint8Array(C*C), stack = [[Math.floor(C/2), 0]]; seen[stack[0][1]*C + stack[0][0]] = 1;
    { const [x, z] = cell(...stack[0]); set(x, z, 0); }
    while(stack.length){ const [i, j] = stack[stack.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < C && !seen[b*C + a]);
      if(!nb.length){ stack.pop(); continue; }
      const [a, b] = nb[Math.floor(R()*nb.length)], [x1, z1] = cell(i, j), [x2, z2] = cell(a, b); seen[b*C + a] = 1;
      set(x2, z2, 0); set((x1 + x2)/2, (z1 + z2)/2, R() < 0.12 ? 2 : 0); stack.push([a, b]); }

    for(let k = 0; k < 18; k++){ const x = W/2 - C + 1 + Math.floor(R()*(2*C - 2)), z = 3 + Math.floor(R()*(2*C - 2)); if((x + z) % 2) set(x, z, 0); }
    const [sx, sz] = cell(Math.floor(C/2), 0); cam = { x: sx + 0.5, z: sz + 0.5, yaw: 0 };
  } else {

    const ow = Math.round(18 + o.reach*26), od = Math.round(18 + o.reach*30), x0 = Math.floor(W/2 - ow/2);
    for(let z = 1; z < 1 + od; z++) for(let x = x0; x < x0 + ow; x++) set(x, z, 0);
    if(K.lay === 'open'){

      for(let k = 0, n = Math.round(10 + R()*14); k < n; k++){ const horiz = R() < 0.5, len = 2 + Math.floor(R()*7), x = x0 + 2 + Math.floor(R()*(ow - 4)), z = 4 + Math.floor(R()*(od - 4));
        for(let s = 0; s < len; s++) set(horiz ? x + s : x, horiz ? z : z + s, 1); }
      for(let k = 0, n = Math.round(R()*8); k < n; k++) set(x0 + 2 + Math.floor(R()*(ow - 4)), 4 + Math.floor(R()*(od - 4)), 4);
      if(kind === 'office') for(let z = 6; z < od - 2; z += 2) for(let x = x0 + 2; x < x0 + ow - 2; x += 2) if(R() < 0.55) set(x, z, 5);
    } else {
      const g = K.lay === 'garage' ? 6 : 5 + Math.floor(R()*2);
      for(let z = 4; z < od; z += g) for(let x = x0 + 2; x < x0 + ow - 1; x += g) set(x, z, 4);
      if(K.lay === 'pools'){

        for(let k = 0, n = 2 + Math.floor(R()*4); k < n; k++){ const pw = 3 + Math.floor(R()*7), pd = 3 + Math.floor(R()*9), px = x0 + 1 + Math.floor(R()*(ow - pw - 2)), pz = 4 + Math.floor(R()*(od - pd - 3));
          for(let z = pz; z < pz + pd; z++) for(let x = px; x < px + pw; x++) if(at(x, z) !== 1) set(x, z, at(x, z) === 4 && R() < 0.5 ? 4 : 3); }

        for(let k = 0, n = 1 + Math.floor(R()*3); k < n; k++){ const z = 6 + Math.floor(R()*(od - 8)); for(let x = x0; x < x0 + ow; x++) if(at(x, z) === 0) set(x, z, 1);
          for(let a = 0; a < 2; a++){ const ax = x0 + 1 + Math.floor(R()*(ow - 3)); set(ax, z, 0); set(ax + 1, z, 0); } }
      }
      if(K.lay === 'garage') for(let z = 1; z < 1 + od; z++){ set(x0 - 1, z, 6); set(x0 + ow, z, 6); }
    }

    cam = { x: x0 + ow*rnd(0.3, 0.7), z: 2.2, yaw: R() < 0.4 ? 0 : rnd(-0.6, 0.6) }; axis = Math.abs(cam.yaw) < 0.1;
    set(Math.floor(cam.x), Math.floor(cam.z), at(Math.floor(cam.x), Math.floor(cam.z)) === 3 ? 0 : 0);
  }

  const lamps = [], ev = K.every, dens = 0.35 + 0.65*o.lights;
  const maze = K.lay === 'maze';
  for(let z = 1; z < D - 1; z += maze ? 1 : ev) for(let x = 1; x < W - 1; x += (maze || K.lamp === 'strip' || K.lamp === 'sconce' ? 1 : ev)){ const v = at(x, z); if(v !== 0 && v !== 3) continue;
    if(K.lamp === 'sconce' && !(at(x - 1, z) === 1 || at(x + 1, z) === 1)) continue;
    if(R() > dens/(maze ? ev : 1)) continue;
    lamps.push({ x: x + 0.5, z: z + 0.5, on: R() > o.failing*0.45, k: rnd(0.8, 1.15) }); }

  if(K.lay !== 'corridor'){ let best = -1, by = cam.yaw;
    for(let k = 0; k < 24; k++){ const a = k/24*Math.PI*2, sx = Math.sin(a), sz = Math.cos(a); let d = 0; while(d < 40){ const v = at(Math.floor(cam.x + sx*d), Math.floor(cam.z + sz*d)); if(v !== 0 && v !== 3 && v !== 5) break; d += 0.25; }
      const score = d*(0.8 + 0.4*R()); if(score > best){ best = score; by = a; } }
    cam.yaw = by + (axis ? 0 : rnd(-0.25, 0.25)); }
  return { kind, K, M, W, D, H, cam, lamps, reach, axis, at };
}

 
function roomCast(ww, wh, P, o){
  const { K, W, D, at } = P, cs = K.cs, Hc = P.H, nz = rmNoise(o.seed), R = mulberry32(o.seed ^ 0x9e37);
  const N = ww*wh, surf = new Float32Array(N), depth = new Float32Array(N), light = new Float32Array(N), pat = new Float32Array(N), lamps = new Float32Array(N), water = new Float32Array(N), shade = new Float32Array(N);

  const L = new Float32Array(W*D), open = (x, z) => { const v = at(x, z); return v === 0 || v === 3 || v === 5; };

  const Hn0 = Hc/cs, spread = 1 + K.every*K.every*0.3 + Hn0*0.6, Rr = Math.round(4 + K.every*1.6 + Hn0*0.5);
  for(const l of P.lamps){ if(!l.on) continue; const lx = Math.floor(l.x), lz = Math.floor(l.z), q = [[lx, lz, 0]], seen = new Map([[lz*W + lx, 0]]);
    while(q.length){ const [x, z, d] = q.shift(); const e = Math.hypot(x + 0.5 - l.x, z + 0.5 - l.z); L[z*W + x] += l.k/(1 + (e*e)/spread);
      if(d >= Rr) continue; for(const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + a, Z = z + b, k = Z*W + X; if(!open(X, Z) || seen.has(k)) continue; seen.set(k, d + 1); q.push([X, Z, d + 1]); } } }
  const Lat = (x, z) => { const fx = x - 0.5, fz = z - 0.5, X = Math.floor(fx), Z = Math.floor(fz), u = fx - X, v = fz - Z, g = (a, b) => open(a, b) ? L[b*W + a] : 0;
    return (g(X, Z)*(1 - u) + g(X + 1, Z)*u)*(1 - v) + (g(X, Z + 1)*(1 - u) + g(X + 1, Z + 1)*u)*v; };

  const eye = (0.8 + 0.9*R())/cs*(K.lay === 'pools' ? 0.9 : 1), Hn = Hc/cs, yaw = P.cam.yaw + (o.turn || 0)*Math.PI/180;
  const pitch = -(1 - Math.min(1, (o.view ?? 100)/100))*0.75 + (R() - 0.5)*0.06, roll = (R() < o.strange*0.6 ? (R() - 0.5)*0.09 : 0) + (K === ROOM_KINDS.lobby ? (R() - 0.5)*0.05 : 0);
  const hfov = (60 + 30*R())*Math.PI/180/Math.max(0.25, (o.lens || 100)/100), fx = Math.tan(hfov/2), aspect = wh/ww;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const far = P.reach*1.1, poolDepth = 0.35 + 0.6*R(), wl = poolDepth/cs;
  const floorAt = v => v === 3 ? -wl : 0;

  const patOf = (kindOfSurface, cls, u, v) => {
    const tone = K.tone[cls === 0.25 ? 0 : cls === 0.75 ? 1 : cls === 0.5 ? 2 : 3], line = (t, w) => { const f = t - Math.floor(t); return f < w || f > 1 - w ? 1 : 0; };
    const m = cs, U = u*m, V = v*m;
    switch(kindOfSurface){
      case 'carpet': return tone*(0.86 + 0.14*nz.fbm(U*1.5, V*1.5) - 0.2*Math.max(0, nz.fbm(U*0.25 + 9, V*0.25) - 0.62)*3);
      case 'carpettile': return tone*(0.9 + 0.1*nz.vn(U*6, V*6) - 0.08*line(U/0.5, 0.02) - 0.08*line(V/0.5, 0.02));
      case 'hexcarpet': { const a = Math.floor(U/0.3 + Math.floor(V/0.26) % 2*0.5), b = Math.floor(V/0.26); return tone*((a + b) % 3 === 0 ? 0.72 : (a + b) % 3 === 1 ? 1 : 0.86); }
      case 'concrete': return tone*(0.8 + 0.2*nz.fbm(U*0.8, V*0.8) - 0.25*Math.max(0, nz.fbm(U*0.3 + 3, V*0.3 + 5) - 0.6)*2.5);
      case 'tile': return tone*(1 - 0.32*Math.max(line(U/0.15, 0.06), line(V/0.15, 0.06)));
      case 'bigtile': return tone*(0.95 + 0.05*nz.vn(U*3, V*3) - 0.25*Math.max(line(U/0.45, 0.025), line(V/0.45, 0.025)) - 0.15*Math.max(0, nz.fbm(U*0.5, V*0.5) - 0.7)*3);
      case 'vct': return tone*(((Math.floor(U/0.305) + Math.floor(V/0.305)) & 1) ? 0.82 : 1);
      case 'vinyl': return tone*(0.94 + 0.06*nz.fbm(U*2, V*2));
      case 'tactile': { const strip = Math.abs((u % 1 + 1) % 1 - 0.5) < 0.12; return strip ? -1 : tone*(1 - 0.25*Math.max(line(U/0.3, 0.03), line(V/0.3, 0.03))); }
      case 'stalls': return tone*(0.85 + 0.15*nz.fbm(U*0.7, V*0.7)) + (line(U/2.5, 0.02)*(line(V/5, 0.45) ? 0 : 1) ? 0.6 : 0);
      case 'stripes': return tone*(0.88 + 0.12*(Math.sin(U/0.15*Math.PI*2) > 0.6 ? 1 : 0) - 0.12*Math.max(0, nz.fbm(U*0.4, V*0.4) - 0.6)*3);
      case 'damask': return tone*(0.86 + 0.14*Math.abs(Math.sin(U/0.12*3.1)*Math.sin(V/0.12*3.1)));
      case 'block': return tone*(1 - 0.18*Math.max(line(V/0.2, 0.04), line(U/0.4 + (Math.floor(V/0.2) % 2)*0.5, 0.02)));
      case 'pipes': return v > 0.66*Hn && v < 0.88*Hn ? tone*(0.55 + 0.45*Math.abs(Math.sin(V/0.11*Math.PI))) : tone*(0.85 + 0.15*nz.fbm(U, V));
      case 'storefront': return v < 0.75*Hn ? tone*(0.35 + 0.15*line(U/1.2, 0.05)) : tone;
      case 'droptile': return tone*(1 - 0.22*Math.max(line(U/0.6, 0.03), line(V/0.6, 0.03)));
      default: return tone*(0.95 + 0.05*nz.vn(U*2, V*2));
    }
  };

  const trimOf = (u, v) => { const m = cs, V = v*m, U = u*m;
    switch(K.trim){
      case 'wainscot': return V < 0.9 ? 1 : 0;
      case 'lockers': return V < 1.8 && Math.abs(((U/0.3) % 1 + 1) % 1 - 0.5) < 0.47 ? 1 : 0;
      case 'rail': return Math.abs(V - 0.9) < 0.05 || V < 0.12 ? 1 : 0;
      case 'band': return Math.abs(V - 1.0) < 0.08 ? 1 : 0;
      case 'posters': return V > 1.2 && V < 1.8 && ((U/2.4) % 1 + 1) % 1 < 0.45 ? 1 : 0;
      case 'colband': return V > 0.9 && V < 1.4 ? 1 : 0;
      case 'grille': return V > 2.2 && V < 2.9 ? 1 : 0;
      default: return V < 0.1 ? 1 : 0;
    } };
  for(let j = 0; j < wh; j++) for(let i = 0; i < ww; i++){
    const q = j*ww + i;

    let px = (2*(i + 0.5)/ww - 1)*fx, py = -(2*(j + 0.5)/wh - 1)*fx*aspect;
    const rx = px*cr - py*sr, ry = px*sr + py*cr;
    let dx = rx, dy = ry*cp + sp, dz = -ry*sp + cp;
    const n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n;
    const wx = dx*cy + dz*sy, wz = -dx*sy + dz*cy, wy = dy;

    let X = Math.floor(P.cam.x), Z = Math.floor(P.cam.z), t = 0;
    const stepX = wx > 0 ? 1 : -1, stepZ = wz > 0 ? 1 : -1, tdx = Math.abs(1/(wx || 1e-9)), tdz = Math.abs(1/(wz || 1e-9));
    let tmx = (wx > 0 ? X + 1 - P.cam.x : P.cam.x - X)*tdx, tmz = (wz > 0 ? Z + 1 - P.cam.z : P.cam.z - Z)*tdz;
    let hit = null;
    for(let s = 0; s < 400 && t < far; s++){
      const v = at(X, Z), fl = floorAt(v), tEnd = Math.min(tmx, tmz);

      const t0 = t, t1 = tEnd;
      if(wy < 0){ const tf = (fl - eye)/wy; if(tf >= t0 && tf <= t1){ hit = { cls: v === 3 ? 'water' : 'floor', t: tf, x: P.cam.x + wx*tf, z: P.cam.z + wz*tf }; break; } }
      if(wy > 0){ const tc = (Hn - eye)/wy; if(tc >= t0 && tc <= t1){ hit = { cls: 'ceil', t: tc, x: P.cam.x + wx*tc, z: P.cam.z + wz*tc }; break; } }

      const sideX = tmx < tmz; t = tEnd; if(sideX){ X += stepX; tmx += tdx; } else { Z += stepZ; tmz += tdz; }
      const nv = at(X, Z), y = eye + wy*t, hx = P.cam.x + wx*t, hz = P.cam.z + wz*t, u = sideX ? hz : hx;
      if(nv === 1 || nv === 2 || nv === 4 || nv === 6){ if(nv === 6){ hit = { cls: 'void', t }; break; } hit = { cls: nv === 2 ? 'door' : nv === 4 ? 'pillar' : 'wall', t, u, y, side: sideX ? stepX : 2*stepZ, x: hx, z: hz, fx: X - (sideX ? stepX : 0), fz: Z - (sideX ? 0 : stepZ) }; break; }
      if(nv === 5 && y < 1.2/cs){ hit = { cls: 'cubicle', t, u, y, side: sideX ? stepX : 2*stepZ, x: hx, z: hz, fx: X - (sideX ? stepX : 0), fz: Z - (sideX ? 0 : stepZ) }; break; }

      const fv = floorAt(nv), fb = floorAt(v);
      if(fv > fb && y < fv){ hit = { cls: 'pooledge', t, u, y, side: sideX ? stepX : 2*stepZ, x: hx, z: hz, fx: X, fz: Z }; break; }
    }
    if(!hit || hit.cls === 'void'){ surf[q] = 0; depth[q] = 1; continue; }
    const dd = rmClamp(hit.t/far);
    depth[q] = dd;
    if(hit.cls === 'floor' || hit.cls === 'water'){
      surf[q] = 0.25; shade[q] = 1; light[q] = Lat(hit.x, hit.z);
      let p = patOf(K.floor, 0.25, hit.x, hit.z); if(p < 0){ surf[q] = 1; p = K.tone[3]; } pat[q] = p;
      if(hit.cls === 'water'){ water[q] = 1; pat[q] = 0.8 + 0.2*nz.fbm(hit.x*3, hit.z*3); light[q] *= 0.85; }
      else if(K.floor === 'stalls' && p > 1){ pat[q] = 1; surf[q] = 1; }
    } else if(hit.cls === 'ceil'){
      surf[q] = 0.5; shade[q] = 0.82; light[q] = Lat(hit.x, hit.z)*0.7; pat[q] = patOf(K.ceil, 0.5, hit.x, hit.z);

      for(const l of P.lamps){ const ex = Math.abs(hit.x - l.x), ez = Math.abs(hit.z - l.z), sz = K.lamp;
        const inLamp = sz === 'troffer' ? ex < 0.25 && ez < 0.5 : sz === 'strip' ? ex < 0.08 && ez < 0.5 : sz === 'skylight' ? ex < 0.42 && ez < 0.42 : sz === 'tube' ? ex < 0.05 && ez < 0.5 : sz === 'hanging' ? ex < 0.12 && ez < 0.5 : sz === 'bulb' ? ex*ex + ez*ez < 0.012 : false;
        if(inLamp){ lamps[q] = l.on ? 1 : 0.12; break; } }
    } else {

      const isTrim = hit.cls === 'door' || hit.cls === 'pooledge' || hit.cls === 'cubicle' || trimOf(hit.u, hit.y) > 0;
      surf[q] = isTrim ? 1 : 0.75; shade[q] = Math.abs(hit.side) === 1 ? 0.72 : 0.86;
      light[q] = Lat(hit.fx + 0.5 + (hit.x - Math.floor(hit.x) - 0.5)*0.2, hit.fz + 0.5 + (hit.z - Math.floor(hit.z) - 0.5)*0.2)*(0.7 + 0.3*rmClamp(hit.y/Hn));
      pat[q] = hit.cls === 'door' ? K.tone[3]*(Math.abs(((hit.u % 1) + 1) % 1 - 0.5) < 0.42 && hit.y*cs < 2.05 ? 0.85 : 1.1) : isTrim ? K.tone[3] : patOf(K.wall, 0.75, hit.u, hit.y);

      if(K.lamp === 'sconce') for(const l of P.lamps){ if(!l.on) continue; const e = Math.hypot(hit.x - l.x, hit.z - l.z); if(e < 0.7 && Math.abs(hit.y*cs - 1.7) < 0.12 && e < 0.12){ lamps[q] = 1; break; } }
    }

    light[q] = rmClamp(light[q]*0.55)*(1 - dd*dd*0.5);
  }
  return [surf, depth, light, pat, lamps, water, shade];
}

const ROOM_STEPS = {

  roomcaster: { cat: 'Shape', label: 'Room Caster', ins: ['turn', 'view', 'zoom'], outs: ['surface', 'depth', 'light', 'pattern', 'lamps', 'water', 'shade'],
    io: { ins: ['value', 'value', 'value'], outs: ['field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [RM_R('kind', ROOM_KIND_LABEL, 0), RM_R('reach', 'Reach', 50), RM_R('ceiling', 'Ceiling', 50), RM_R('width', 'Width', 50), RM_R('lights', 'Lights', 60),
      RM_R('failing', 'Failing Lights', 25), RM_R('strange', 'Strangeness', 30), RM_R('variant', 'Variation', 0, 0, 99)], cost: () => 8,
    run(E, n){ const { ww, wh, num } = E, sel = Math.min(ROOM_KIND_KEYS.length, Math.floor(num(n, 'kind', 0)/100*(ROOM_KIND_KEYS.length + 1)));
      const seed = (((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x2f6b;
      const tv = E.input(n, 1), vv = E.input(n, 2), zv = E.input(n, 3), cam = E.ctx.camera || {};
      const o = { kind: sel ? ROOM_KIND_KEYS[sel - 1] : 'seeded', reach: num(n, 'reach', 50)/100, ceiling: num(n, 'ceiling', 50)/100, width: num(n, 'width', 50)/100, lights: num(n, 'lights', 60)/100,
        failing: num(n, 'failing', 25)/100, strange: num(n, 'strange', 30)/100, seed,
        turn: typeof tv === 'number' ? tv*360 : (cam.turn ?? 0), view: typeof vv === 'number' ? vv*100 : (cam.view ?? 100), lens: typeof zv === 'number' ? 25 + zv*375 : (cam.zoom ?? 100) };

      if(o.turn > 180) o.turn -= 360;
      const P = roomPlan(mulberry32(seed), o);
      return roomCast(ww, wh, P, o); } },
};
registerSteps(ROOM_STEPS);


/* ==== stepsNetwork.js ==== */
const NW_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const NET_WEAVES = ['Tree + Loops', 'Relative', 'Gabriel', 'Slime', 'Streets', 'Subdivided'];


const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a, b, t) => a + (b - a)*t;
 
function uf(n){ const p = Int32Array.from({ length: n }, (_, i) => i); const f = i => { while(p[i] !== i){ p[i] = p[p[i]]; i = p[i]; } return i; };
  return { f, join(a, b){ a = f(a); b = f(b); if(a === b) return false; p[a] = b; return true; } }; }
 
function mst(n, E){ const U = uf(n), order = E.map((e, i) => i).sort((i, j) => E[i][2] - E[j][2]), keep = new Set();
  for(const i of order) if(U.join(E[i][0], E[i][1])) keep.add(i); return keep; }
 
function adjOf(n, E){ const A = Array.from({ length: n }, () => []); E.forEach((e, k) => { A[e[0]].push([e[1], k]); A[e[1]].push([e[0], k]); }); return A; }
 
function dijkstra(n, A, L, src){
  const D = new Float64Array(n).fill(Infinity), PE = new Int32Array(n).fill(-1), done = new Uint8Array(n); D[src] = 0;

  const H = [[0, src]], push = v => { H.push(v); let i = H.length - 1; while(i > 0){ const p = (i - 1) >> 1; if(H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const top = H[0], last = H.pop(); if(H.length){ H[0] = last; let i = 0; for(;;){ const l = 2*i + 1, r = l + 1; let m = i;
    if(l < H.length && H[l][0] < H[m][0]) m = l; if(r < H.length && H[r][0] < H[m][0]) m = r; if(m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return top; };
  while(H.length){ const [d, u] = pop(); if(done[u]) continue; done[u] = 1;
    for(const [v, k] of A[u]){ const nd = d + L[k]; if(nd < D[v]){ D[v] = nd; PE[v] = k; push([nd, v]); } } }
  return [D, PE];
}






function netGraph(o){
  const { R, W, H } = o, m = 0.07, X0 = -m, Y0 = -m, X1 = W + m, Y1 = H + m, area = (X1 - X0)*(Y1 - Y0);
  const want = Math.max(3, Math.round(o.count)), rmin = o.even*0.8*Math.sqrt(area/want), P = [];

  const cell = Math.max(rmin, 1e-3), gw = Math.ceil((X1 - X0)/cell) + 1, grid = new Map();
  const near = (x, y) => { const gx = Math.floor((x - X0)/cell), gy = Math.floor((y - Y0)/cell);
    for(let j = gy - 1; j <= gy + 1; j++) for(let i = gx - 1; i <= gx + 1; i++){ const b = grid.get(j*gw + i); if(b) for(const k of b) if(dist(P[k], [x, y]) < rmin) return true; } return false; };
  for(let t = 0; t < want*40 && P.length < want; t++){
    const x = lerp(X0, X1, R()), y = lerp(Y0, Y1, R()), w = o.where(x, y);
    if(R() > w*w*1.2 + 0.02) continue;
    if(rmin > 0 && near(x, y)) continue;
    const key = Math.floor((y - Y0)/cell)*gw + Math.floor((x - X0)/cell); (grid.get(key) || grid.set(key, []).get(key)).push(P.length); P.push([x, y]); }
  while(P.length < 3) P.push([lerp(X0, X1, R()), lerp(Y0, Y1, R())]);
  const n = P.length, cx = W/2, cy = H/2;

  const nh = Math.max(1, Math.min(8, Math.round(o.hubs))), hubs = [], taken = new Uint8Array(n), apart = 0.6/Math.sqrt(nh);
  const pickBy = score => { let best = -1, bs = -Infinity; for(let i = 0; i < n; i++){ if(taken[i] || hubs.some(h => dist(P[h], P[i]) < apart)) continue; const s = score(i); if(s > bs){ bs = s; best = i; } }
    if(best < 0) for(let i = 0; i < n; i++) if(!taken[i]){ best = i; break; } if(best >= 0){ taken[best] = 1; hubs.push(best); } };
  const layout = Math.floor(R()*5);
  for(let h = 0; h < nh; h++){
    let tx, ty;
    if(layout === 1){ const t = nh === 1 ? 0.5 : h/(nh - 1); tx = lerp(W*0.15, W*0.85, t); ty = H*(0.3 + R()*0.4); }
    else if(layout === 2){ const a = h/nh*Math.PI*2 + R(); tx = cx + Math.cos(a)*W*0.32; ty = cy + Math.sin(a)*H*0.32; }
    else if(layout === 3){ tx = W*(R() < 0.5 ? 1/3 : 2/3); ty = H*(R() < 0.5 ? 1/3 : 2/3); }
    else if(layout === 4){ const a = R()*Math.PI*2; tx = cx + Math.cos(a)*W*0.7; ty = cy + Math.sin(a)*H*0.7; }
    else { tx = lerp(0, W, R()); ty = lerp(0, H, R()); }

    tx = lerp(tx, cx + o.flow[0]*W*0.5, 0.35); ty = lerp(ty, cy + o.flow[1]*H*0.5, 0.35);
    pickBy(o.hubsAt ? i => o.hubsAt(P[i][0], P[i][1])*4 - dist(P[i], [tx, ty])*0.3 : i => -dist(P[i], [tx, ty]));
  }

  const tris = patDelaunay(P), seen = new Set(), D = [];
  for(const t of tris) for(const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]){ const k = a < b ? a*n + b : b*n + a; if(!seen.has(k)){ seen.add(k); D.push([Math.min(a, b), Math.max(a, b)]); } }
  const cost = (a, b) => { const mx = (P[a][0] + P[b][0])/2, my = (P[a][1] + P[b][1])/2; return dist(P[a], P[b])*(1.6 - o.where(mx, my)); };
  D.forEach(e => e[2] = cost(e[0], e[1]));
  let E = [], faces = null, chords = [];
  const weave = o.weave;

  const loopy = S => {
    const T = mst(n, D), tree = [...T].map(i => D[i]), A = adjOf(n, tree), L = tree.map(e => e[2]);

    const detour = e => { const [Dd] = dijkstra(n, A, L, e[0]); return Dd[e[1]]/Math.max(1e-6, e[2]); };
    const inS = D.map(S), extra = D.map((e, i) => i).filter(i => !T.has(i)).map(i => [i, detour(D[i]) + R()*0.3]).sort((a, b) => b[1] - a[1]);
    const fromS = extra.filter(([i]) => inS[i]), fromD = extra.filter(([i]) => !inS[i]);
    const keepS = Math.round(fromS.length*Math.min(1, o.loops*2)), addD = Math.round(fromD.length*Math.max(0, o.loops*2 - 1)*0.8);
    return [...tree, ...fromS.slice(0, keepS).map(([i]) => D[i]), ...fromD.slice(0, addD).map(([i]) => D[i])];
  };
  if(weave === 0) E = loopy(() => false);
  else if(weave === 1 || weave === 2){

    const ok = e => { const a = P[e[0]], b = P[e[1]], d = dist(a, b), mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
      for(let c = 0; c < n; c++){ if(c === e[0] || c === e[1]) continue; const p = P[c];
        if(weave === 1 ? Math.max(dist(a, p), dist(b, p)) < d : Math.hypot(p[0] - mx, p[1] - my) < d/2) return false; } return true; };
    E = loopy(ok);
  }
  else if(weave === 3){


    const m2 = D.length, C = new Float64Array(m2).fill(1), Ln = D.map(e => Math.max(1e-4, e[2])), A = adjOf(n, D), pr = new Float64Array(n);
    const ends = hubs.length > 1 ? hubs : [hubs[0], ...Array.from({ length: 3 }, () => Math.floor(R()*n))];
    for(let it = 0; it < 36; it++){
      let s = ends[it % ends.length]; if(R() < o.loops*0.3) s = Math.floor(R()*n); let t = ends[(it + 1 + Math.floor(R()*(ends.length - 1))) % ends.length];
      if(R() < 0.3 + o.loops*0.5) t = Math.floor(R()*n);
      if(s === t) continue;

      pr.fill(0);
      for(let g = 0; g < 60; g++) for(let i = 0; i < n; i++){ if(i === t){ pr[i] = 0; continue; } let num = i === s ? 1 : 0, den = 0;
        for(const [j, k] of A[i]){ const c = C[k]/Ln[k]; num += c*pr[j]; den += c; } if(den > 0) pr[i] = num/den; }
      let qmax = 1e-9; const Q = D.map((e, k) => { const q = Math.abs(C[k]/Ln[k]*(pr[e[0]] - pr[e[1]])); qmax = Math.max(qmax, q); return q; });
      for(let k = 0; k < m2; k++) C[k] = Math.max(1e-4, C[k] + 0.6*(Q[k]/qmax - C[k]*0.5));
    }
    let cmax = 0; for(const c of C) cmax = Math.max(cmax, c);
    const T = mst(n, D.map((e, k) => [e[0], e[1], e[2]/(0.05 + C[k]/cmax)]));
    const thr = 0.04 + (1 - o.loops)*0.14;

    E = D.filter((e, k) => T.has(k) || C[k]/cmax > thr);
    E.forEach(e => { const k = D.indexOf(e); e.slime = C[k]/cmax; });
  }
  else if(weave === 4) E = netStreets(o, P, hubs).E;
  else {

    const coarse = Math.max(6, Math.round(n/7)), Pc = P.slice(0, coarse);
    const okG = e => { const a = Pc[e[0]], b = Pc[e[1]], d = dist(a, b), mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
      for(let c = 0; c < coarse; c++){ if(c === e[0] || c === e[1]) continue; if(Math.hypot(Pc[c][0] - mx, Pc[c][1] - my) < d/2) return false; } return true; };
    const tri = patDelaunay(Pc), sn = new Set(), Ec = [];
    for(const t of tri) for(const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]){ const k = a < b ? a*coarse + b : b*coarse + a; if(!sn.has(k)){ sn.add(k); Ec.push([Math.min(a, b), Math.max(a, b), dist(Pc[a], Pc[b])]); } }
    const Tc = mst(coarse, Ec);
    E = Ec.filter((e, k) => Tc.has(k) || okG(e));
    P.length = coarse; hubs.length = 0; for(let h = 0; h < nh && h < coarse; h++){ let b = 0, bs = Infinity; for(let i = 0; i < coarse; i++){ const s = dist(P[i], [cx + o.flow[0]*W*0.4*(h ? R() : 1), cy + o.flow[1]*H*0.4*(h ? R() : 1)]); if(s < bs && !hubs.includes(i)){ bs = s; b = i; } } hubs.push(b); }
    faces = netFaces(P, E);
    const depth = 2 + Math.round(o.order*3), minA = 0.0015 + (1 - o.loops)*0.012;
    const split = (poly, k) => {
      const A = polyArea(poly); if(k >= depth || A < minA*(0.6 + R()*0.8)) return;

      let li = 0, ll = 0; for(let i = 0; i < poly.length; i++){ const l = dist(poly[i], poly[(i + 1) % poly.length]); if(l > ll){ ll = l; li = i; } }
      const mid = i => { const a = poly[i], b = poly[(i + 1) % poly.length]; return [(a[0] + b[0])/2, (a[1] + b[1])/2]; };
      let oj = -1, od = 0; for(let j = 0; j < poly.length; j++){ if(j === li) continue; const d = dist(mid(j), mid(li)); if(d > od){ od = d; oj = j; } }
      if(oj < 0) return;
      const at = (i, t) => { const a = poly[i], b = poly[(i + 1) % poly.length]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
      const p = at(li, 0.3 + R()*0.4), q = at(oj, 0.3 + R()*0.4);
      chords.push([p, q, k + 1]);
      const [i, j] = li < oj ? [li, oj] : [oj, li], [pi, pj] = li < oj ? [p, q] : [q, p];
      const A1 = [pi, ...poly.slice(i + 1, j + 1), pj], A2 = [pj, ...poly.slice(j + 1), ...poly.slice(0, i + 1), pi];
      split(A1, k + 1); split(A2, k + 1); };
    for(const f of faces) split(f, 0);
  }
  return { P, E, hubs, chords };
}

 
function polyArea(p){ let s = 0; for(let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; s += a[0]*b[1] - b[0]*a[1]; } return Math.abs(s)/2; }
 
function netFaces(P, E){
  const out = P.map(() => []); E.forEach(([a, b]) => { out[a].push(b); out[b].push(a); });
  const ang = (a, b) => Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]);
  out.forEach((l, a) => l.sort((x, y) => ang(a, x) - ang(a, y)));
  const used = new Set(), faces = [];
  for(const [a0, b0] of E) for(const [s, t] of [[a0, b0], [b0, a0]]){
    if(used.has(s + ',' + t)) continue; const f = []; let u = s, v = t, guard = 0;
    while(!used.has(u + ',' + v) && guard++ < 400){ used.add(u + ',' + v); f.push(P[u]); const l = out[v], i = l.indexOf(u), w = l[(i - 1 + l.length) % l.length]; u = v; v = w; }
    let sg = 0; for(let i = 0; i < f.length; i++){ const p = f[i], q = f[(i + 1) % f.length]; sg += p[0]*q[1] - q[0]*p[1]; }
    if(f.length >= 3) faces.push([f, sg]); }

  const pos = faces.filter(f => f[1] > 0).length;
  return faces.filter(f => pos*2 >= faces.length ? f[1] > 0 : f[1] < 0).map(f => f[0]);
}






function netStreets(o, P0, hubs0){
  const { R, W, H } = o, P = [], E = [], seeds = P0.slice(), m = 0.07, step = 0.9/Math.sqrt(Math.max(9, o.count)), snap = step*0.7, budget = Math.round(o.count*2.2);
  const frame = (x, y) => { const e = 0.01, gx = o.ways(x + e, y) - o.ways(x - e, y), gy = o.ways(x, y + e) - o.ways(x, y - e);
    return Math.hypot(gx, gy) > 1e-4 ? Math.atan2(gy, gx) + Math.PI/2 : o.base; };
  const segHit = (a, b, skip) => { let best = null, bt = 1; for(let k = 0; k < E.length; k++){ if(k === skip) continue; const [i, j] = E[k]; if(i === a.id || j === a.id) continue;
      const p = P[i], q = P[j], d1 = [b[0] - a[0], b[1] - a[1]], d2 = [q[0] - p[0], q[1] - p[1]], den = d1[0]*d2[1] - d1[1]*d2[0]; if(Math.abs(den) < 1e-12) continue;
      const t = ((p[0] - a[0])*d2[1] - (p[1] - a[1])*d2[0])/den, u = ((p[0] - a[0])*d1[1] - (p[1] - a[1])*d1[0])/den;
      if(t > 1e-4 && t <= 1 && u >= 0 && u <= 1 && t < bt){ bt = t; best = [k, t, u]; } } return best; };
  const nearNode = (x, y, not) => { let b = -1, bd = snap; for(let i = 0; i < P.length; i++){ if(not.includes(i)) continue; const d = Math.hypot(P[i][0] - x, P[i][1] - y); if(d < bd){ bd = d; b = i; } } return b; };
  o.base = R()*Math.PI;
  const q = [];
  const hubs = [];
  for(const h of hubs0){ const p = P0[h]; hubs.push(P.length); P.push([p[0], p[1]]);
    const a0 = frame(p[0], p[1]), arms = 2 + Math.floor(R()*3);
    for(let k = 0; k < arms; k++) q.push({ from: P.length - 1, ang: a0 + k*Math.PI/2*(arms === 2 ? 2 : 1), gen: 0, life: 40 }); }
  let made = 0, tries = 0;
  while(made < budget && tries++ < budget*3){

    if(!q.length){ let i = Math.floor(R()*P.length);

      if(R() < 0.5){ const p = seeds[Math.floor(R()*seeds.length)]; if(nearNode(p[0], p[1], []) < 0){ i = P.length; P.push([p[0], p[1]]); } }
      const p = P[i]; q.push({ from: i, ang: frame(p[0], p[1]) + Math.floor(R()*4)*Math.PI/2, gen: 1, life: 12 }); }
    const r = q.shift(); let cur = r.from, ang = r.ang, prev = [cur];
    for(let s = 0; s < r.life && made < budget; s++){
      const a = P[cur], f = frame(a[0], a[1]);

      let best = ang, bd = 9; for(let k = 0; k < 4; k++){ const c = f + k*Math.PI/2, d = Math.abs(Math.atan2(Math.sin(c - ang), Math.cos(c - ang))); if(d < bd){ bd = d; best = c; } }
      ang = lerp(ang, best, 0.6) + (R() - 0.5)*o.wander*0.5;
      const len = step*(r.gen ? 0.75 : 1)*(0.8 + R()*0.4), b = [a[0] + Math.cos(ang)*len, a[1] + Math.sin(ang)*len];
      if(b[0] < -m || b[1] < -m || b[0] > W + m || b[1] > H + m) break;
      if(o.where(b[0], b[1]) < 0.12) break;
      a.id = cur; const hit = segHit(a, b, -1);
      if(hit){ const [k, , u] = hit, [i, j] = E[k], p = [lerp(P[i][0], P[j][0], u), lerp(P[i][1], P[j][1], u)], id = P.length; P.push(p);
        E[k] = [i, id, 0, E[k][3]]; E.push([id, j, 0, E[k][3]]); E.push([cur, id, 0, r.gen]); made++; break; }
      const nn = nearNode(b[0], b[1], prev);
      if(nn >= 0){ E.push([cur, nn, 0, r.gen]); made++; break; }
      const id = P.length; P.push(b); E.push([cur, id, 0, r.gen]); made++; prev = [...prev.slice(-3), id]; cur = id;

      if(R() < 0.12 + o.loops*0.3) q.push({ from: cur, ang: ang + (R() < 0.5 ? 1 : -1)*Math.PI/2, gen: r.gen + 1, life: Math.round((r.gen ? 8 : 14)*(0.5 + R())) });
    }
  }
  P0.length = 0; P.forEach(p => P0.push(p)); hubs0.length = 0; hubs.forEach(h => hubs0.push(h));
  E.forEach(e => e[2] = dist(P[e[0]], P[e[1]]));
  return { P: P0, E };
}



function netFlow(G){
  const { P, E, hubs } = G, n = P.length, A = adjOf(n, E), L = E.map(e => dist(P[e[0]], P[e[1]])), use = new Float64Array(E.length), way = new Int8Array(E.length), best = new Float64Array(n).fill(Infinity);
  for(const h of hubs){ const [D, PE] = dijkstra(n, A, L, h), order = [...Array(n).keys()].filter(i => isFinite(D[i])).sort((a, b) => D[b] - D[a]), below = new Float64Array(n).fill(1);
    for(const v of order){ const k = PE[v]; if(k < 0) continue; const u = E[k][0] === v ? E[k][1] : E[k][0]; use[k] += below[v]; below[u] += below[v];
      if(D[v] < best[v]){ best[v] = D[v]; way[k] = E[k][1] === v ? 1 : -1; } } }
  let mx = 1; for(const u of use) mx = Math.max(mx, u);
  return { use: Array.from(use, u => u/mx), way };
}

 
function netRoute(a, b, style, R, wander, ways){
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  const mode = style + (R() - 0.5)*0.14;
  if(mode < 0.33){

    const nx = -dy/len, ny = dx/len, e = len*0.25;

    const bend = t => { const px = lerp(a[0], b[0], t), py = lerp(a[1], b[1], t); return (ways(px + nx*e, py + ny*e) - ways(px - nx*e, py - ny*e))*1.2 + (R() - 0.5)*(0.3 + wander*0.9); };
    const l1 = bend(1/3), l2 = bend(2/3), c1 = [lerp(a[0], b[0], 1/3) + nx*len*l1, lerp(a[1], b[1], 1/3) + ny*len*l1], c2 = [lerp(a[0], b[0], 2/3) + nx*len*l2, lerp(a[1], b[1], 2/3) + ny*len*l2], out = [];
    for(let i = 0; i <= 10; i++){ const t = i/10, u = 1 - t; out.push([u*u*u*a[0] + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*b[0], u*u*u*a[1] + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*b[1]]); }
    return out; }
  if(mode < 0.66) return [a, b];
  if(mode < 0.9){

    const ax = Math.abs(dx), ay = Math.abs(dy), d = Math.min(ax, ay), sx = Math.sign(dx), sy = Math.sign(dy), first = R() < 0.5;
    const c = ax > ay ? (first ? [a[0] + sx*(ax - d), a[1]] : [b[0] - sx*(ax - d), b[1]]) : (first ? [a[0], a[1] + sy*(ay - d)] : [b[0], b[1] - sy*(ay - d)]);
    return [a, c, b]; }
  return R() < 0.5 ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b];
}
 
function offsetLine(pts, d){
  const nrm = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y/l, x/l]; };
  return pts.map((p, i) => { const n0 = i > 0 ? nrm(pts[i - 1], p) : nrm(p, pts[i + 1]), n1 = i < pts.length - 1 ? nrm(p, pts[i + 1]) : n0;
    let mx = n0[0] + n1[0], my = n0[1] + n1[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml; const k = Math.min(2, 1/Math.max(0.5, mx*n1[0] + my*n1[1]));
    return [p[0] + mx*d*k, p[1] + my*d*k]; });
}

const NETWORK_STEPS = {
  network: { cat: 'Marks', label: 'Network', ins: ['where', 'ways', 'hubs at', 'flow from'], outs: ['lines', 'core', 'order', 'nodes', 'pulses', 'loops', 'height'],
    io: { ins: ['field', 'field', 'field', 'value'], outs: ['field', 'field', 'field', 'field', 'field', 'field', 'field'] },
    params: [NW_R('weave', 'Weave: ' + NET_WEAVES.join(' · '), 0), NW_R('nodes', 'Nodes', 120, 3, 600), NW_R('even', 'Evenness', 60), NW_R('loops', 'Loops', 50), NW_R('hubs', 'Hubs', 3, 1, 8),
      NW_R('order', 'Hierarchy', 60), NW_R('style', 'Organic ↔ Circuit', 65), NW_R('wander', 'Wander', 30), NW_R('width', 'Line Width', 100, 30, 300), NW_R('pads', 'Pads', 50), NW_R('bus', 'Buses', 20),
      NW_R('pulses', 'Pulses', 30), NW_R('variant', 'Variation', 0, 0, 99)], cost: () => 10,
    run(E, n){ const { ww, wh, num } = E, mn = Math.min(ww, wh), W = ww/mn, H = wh/mn;
      const fieldAt = f => f ? (x, y) => f[Math.min(wh - 1, Math.max(0, y*mn | 0))*ww + Math.min(ww - 1, Math.max(0, x*mn | 0))] : null;
      const whereF = E.asField(E.input(n, 1)), waysF = E.asField(E.input(n, 2)), hubF = E.asField(E.input(n, 3)), fv = E.input(n, 4);
      const deg = typeof fv === 'number' ? fv*360 : (E.ctx.light ?? 315), fa = deg*Math.PI/180;
      const seed = ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x5e1a) >>> 0, R = mulberry32(seed);
      const style = num(n, 'style', 65)/100, order = num(n, 'order', 60)/100, wander = num(n, 'wander', 30)/100;
      const hubMax = hubF ? hubF.reduce((m, v) => Math.max(m, v), 0) : 0;
      const o = { R, W, H, weave: Math.min(5, Math.floor(num(n, 'weave', 0)/100*6)), count: num(n, 'nodes', 120), even: num(n, 'even', 60)/100, loops: num(n, 'loops', 50)/100,
        hubs: num(n, 'hubs', 3), order, wander, flow: [Math.sin(fa), -Math.cos(fa)],
        where: fieldAt(whereF) || (() => 1), ways: fieldAt(waysF) || (() => 0.5), hubsAt: hubMax > 0.05 ? fieldAt(hubF) : null };
      const G = netGraph(o), F = netFlow(G), { P } = G;

      const wk = num(n, 'width', 100)/100, wMax = E.px(26)*wk, wMin = E.px(4)*wk*(1 - order*0.35), mur = 1/lerp(3, 2, order);
      const wOf = u => lerp(wMax*0.45, lerp(wMin, wMax, Math.pow(u, mur)), 0.25 + order*0.75);
      const strokes = G.E.map((e, k) => { const u = e.slime != null ? Math.max(F.use[k], e.slime) : F.use[k] ?? 0, gen = e[3] || 0;
        return { a: e[0], b: e[1], u: gen ? u*Math.pow(0.55, gen) : u, w: wOf(gen ? u*Math.pow(0.55, gen) : u), way: F.way[k] || 1 }; });

      const nw = new Float64Array(P.length), deg2 = new Int32Array(P.length);
      for(const s of strokes){ nw[s.a] = Math.max(nw[s.a], s.w); nw[s.b] = Math.max(nw[s.b], s.w); deg2[s.a]++; deg2[s.b]++; }
      const lines = strokes.map(s => { const pts = netRoute(P[s.a], P[s.b], style, R, wander, o.ways); return { ...s, pts }; });

      for(const [p, q, k] of G.chords){ const w = Math.max(wMin*0.6, wMax*0.5*Math.pow(0.58, k)*(0.5 + order)); lines.push({ pts: netRoute(p, q, style, R, wander, o.ways), w, u: Math.pow(0.4, k), way: 1, chord: true, w0: w, w1: w }); }
      lines.sort((a, b) => a.u - b.u);
      const taper = Math.max(0, 1 - style*1.4);
      for(const L of lines) if(!L.chord){ const wa = L.w, wb = lerp(L.w, L.w*0.35, taper*(deg2[L.b] === 1 ? 1 : 0.3));
        L.w0 = L.way > 0 ? wa : wb; L.w1 = L.way > 0 ? wb : wa; }

      const busShare = num(n, 'bus', 20)/100*Math.max(0, Math.min(1, (style - 0.4)/0.2)),
        busCut = 1 - busShare*0.6;

      const S = mn, T = p => [p[0]*S, p[1]*S];
      const pathOf = (x, pts) => { x.beginPath(); pts.forEach((p, i) => { const [X, Y] = T(p); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); };
      const strokeLine = (x, L, scale, grey) => {
        const pts = L.pts, many = L.w0 !== L.w1 && pts.length > 1;
        x.strokeStyle = grey; x.lineCap = 'round'; x.lineJoin = style > 0.6 ? 'miter' : 'round';
        if(!many){ x.lineWidth = L.w0*scale; pathOf(x, pts); x.stroke(); return; }

        const seg = []; for(let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[i + 1], k = Math.max(1, Math.ceil(dist(a, b)*S/(E.px(14)))); for(let j = 0; j < k; j++) seg.push([[lerp(a[0], b[0], j/k), lerp(a[1], b[1], j/k)], [lerp(a[0], b[0], (j + 1)/k), lerp(a[1], b[1], (j + 1)/k)]]); }
        seg.forEach(([a, b], i) => { x.lineWidth = lerp(L.w0, L.w1, (i + 0.5)/seg.length)*scale; pathOf(x, [a, b]); x.stroke(); }); };
      const busLines = L => { if(L.chord || L.u < busCut || busShare <= 0) return [L]; const k = 2 + Math.floor(L.u*4*busShare + R()*2), pitch = L.w0*1.9/S, out = [];
        for(let i = 0; i < k; i++){ const off = (i - (k - 1)/2)*pitch; out.push({ ...L, pts: offsetLine(L.pts, off), w0: L.w0*0.62, w1: L.w1*0.62 }); } return out; };
      const drawn = lines.flatMap(busLines);
      const linesF = E.marks(null, 0, x => { for(const L of drawn) strokeLine(x, L, 1, '#fff'); });
      const coreF = E.marks(null, 0, x => { for(const L of drawn) strokeLine(x, L, 0.35, '#fff'); });
      const orderF = E.marks(null, 0, x => { for(const L of drawn){ const g = Math.round(40 + 215*Math.pow(L.u, 0.5)); strokeLine(x, L, 1, `rgb(${g},${g},${g})`); } });

      const padK = num(n, 'pads', 50)/100, pads = [];
      if(padK > 0) for(let i = 0; i < P.length; i++){ const d = deg2[i]; if(d === 0 || (d === 2 && (style > 0.5 || R() > 0.15))) continue;
        if(d >= 3 && style < 0.4 && R() > 0.5) continue;
        const r = (nw[i]*0.5 + E.px(3))*(0.6 + padK*1.6)*(d === 1 ? 1.15 : 1); pads.push([P[i], r, style > 0.55 && (d === 1 || R() < 0.4)]); }
      const nodesF = E.marks(null, 0, x => { for(const [p, r, via] of pads){ const [X, Y] = T(p); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r, 0, Math.PI*2); x.fill();
        if(via){ x.fillStyle = '#000'; x.beginPath(); x.arc(X, Y, r*0.42, 0, Math.PI*2); x.fill(); } } });

      const pk = num(n, 'pulses', 30)/100;
      const pulsesF = E.marks(null, 0, x => { if(pk <= 0) return; x.lineCap = 'round';
        for(const L of lines){ if(R() > pk*(0.35 + L.u)) continue; const pts = L.way > 0 ? L.pts : [...L.pts].reverse(), segs = [];
          let tot = 0; for(let i = 0; i < pts.length - 1; i++){ const d = dist(pts[i], pts[i + 1]); segs.push(d); tot += d; }
          const at = s => { let i = 0; while(i < segs.length - 1 && s > segs[i]){ s -= segs[i]; i++; } const t = Math.min(1, s/(segs[i] || 1)); return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; };
          const head = (0.2 + R()*0.8)*tot, tail = Math.min(head, tot*0.45), K = 10;
          for(let j = K; j >= 1; j--){ const g = Math.round(255*Math.pow(1 - j/K, 1.6)); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = L.w0*0.7;
            pathOf(x, [at(head - tail*j/K), at(head - tail*(j - 1)/K)]); x.stroke(); }
          const [X, Y] = T(at(head)); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, L.w0*0.75, 0, Math.PI*2); x.fill(); } });

      const N = ww*wh, loopsF = new Float32Array(N), lab = new Int32Array(N).fill(-1), Rq = mulberry32(seed ^ 0x77), stack = new Int32Array(N);

      const members = [];
      for(let i = 0, id = 0; i < N; i++){ if(lab[i] >= 0 || linesF[i] > 0.5) continue; const g = 0.08 + Rq()*0.92; let sp = 0, open = false; stack[sp++] = i; lab[i] = id; members.length = 0;
        while(sp){ const j = stack[--sp]; members.push(j); const xj = j % ww; if(xj === 0 || xj === ww - 1 || j < ww || j >= N - ww) open = true;
          for(const k of [xj > 0 ? j - 1 : -1, xj < ww - 1 ? j + 1 : -1, j - ww, j + ww]) if(k >= 0 && k < N && lab[k] < 0 && linesF[k] <= 0.5){ lab[k] = id; stack[sp++] = k; } }
        if(!open) for(const j of members) loopsF[j] = g; id++; }

      const heightF = new Float32Array(N), blurL = E.boxBlur(linesF, Math.max(1, E.px(1.5)));
      for(let i = 0; i < N; i++) heightF[i] = Math.min(1, blurL[i]*0.6 + coreF[i]*0.25 + nodesF[i]*0.3);
      return [linesF, coreF, orderF, nodesF, pulsesF, loopsF, heightF]; } },
};
registerSteps(NETWORK_STEPS);


/* ==== stepsStreamers.js ==== */
const ST_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const STREAMER_SHAPES = ['Gust', 'Spiral', 'Loop', 'Wave', 'Mixed'];


const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
 
const turn = (v, k, t) => { const c = Math.cos(t), s = Math.sin(t); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v)*(1 - c))); };






function streamPath(shape, d, L, curl, R, down){
  const up = [0, down ? -1 : 1, 0], side = norm(cross([0, 1, 0], d)), pts = [], plane = [];
  const K = 140, drift = (R() - 0.5)*0.25;
  if(shape === 1){
    const r0 = L*0.32, turns = 1.2 + curl*2.4, rise = L*(0.25 + R()*0.35)*(down ? -1 : 1);
    for(let i = 0; i <= K; i++){ const s = i/K, a = s*turns*Math.PI*2, r = r0*(0.22 + 0.78*Math.exp(-2.2*s));
      pts.push(add(add(mul(side, Math.cos(a)*r), mul(d, Math.sin(a)*r)), [0, rise*s, 0])); plane.push([0, 1, 0]); }
    return { pts, plane };
  }

  const run = shape === 3 ? 1 : shape === 2 ? 0.62 : Math.max(0.3, 1 - 0.18 - curl*0.32), wav = shape === 3 ? 0.08 + R()*0.06 : 0.025 + R()*0.03;
  const waves = shape === 3 ? 1.5 + R()*2 : 0.6 + R()*0.8, ph = R()*Math.PI*2, Kr = Math.round(K*run);
  const at = s => add(add(mul(d, s*L), mul(up, Math.sin(ph + s*waves*Math.PI*2)*wav*L - Math.sin(ph)*wav*L)), mul(side, drift*s*L));
  for(let i = 0; i <= Kr; i++){ pts.push(at(i/K)); plane.push(side); }
  if(shape === 3) return { pts, plane };

  const E = pts[pts.length - 1], T0 = norm(sub(E, pts[pts.length - 2])), U = norm(sub(up, mul(T0, dot(up, T0))));
  const turns = shape === 2 ? 1 : 0.6 + curl*1.9, r0 = L*(shape === 2 ? 0.1 : 0.07 + curl*0.06), Kc = K - Kr;
  const C = add(E, mul(U, r0));
  for(let i = 1; i <= Kc; i++){ const s = i/Kc, a = s*turns*Math.PI*2;

    const r = shape === 2 ? r0 : r0*(0.12 + 0.88*Math.exp(-2.6*s*turns/1.6));
    const p = add(add(C, add(mul(T0, Math.sin(a)*r), mul(U, -Math.cos(a)*r))), mul(side, s*r0*0.9*(drift > 0 ? 1 : -1)));
    pts.push(p); plane.push(side); }
  if(shape === 2){ const last = pts[pts.length - 1]; for(let i = 1; i <= 40; i++) { pts.push(add(last, mul(T0, i/40*L*0.35))); plane.push(side); } }
  return { pts, plane };
}

const STREAMER_STEPS = {
  streamers: { cat: 'Marks', label: 'Streamers', ins: ['where', 'blow from', 'light from'], outs: ['ribbons', 'facing', 'side', 'depth'],
    io: { ins: ['field', 'value', 'value'], outs: ['field', 'field', 'field', 'field'] },
    params: [ST_R('shape', 'Shape: ' + STREAMER_SHAPES.join(' · '), 0), ST_R('count', 'Gusts', 6, 0, 40), ST_R('strands', 'Strands', 3, 1, 8), ST_R('length', 'Length', 50),
      ST_R('curl', 'Curl', 50), ST_R('width', 'Width', 100, 20, 300), ST_R('twist', 'Twist', 30), ST_R('depth', 'Depth', 60), ST_R('horizon', 'Horizon', 45), ST_R('variant', 'Variation', 0, 0, 99)],
    cost: () => 4,
    run(E, n){ const { ww, wh, num } = E, mn = Math.min(ww, wh), W = ww/mn, H = wh/mn;

      const valOf = v => typeof v === 'number' ? v : v && v.length ? v.reduce((a, b) => a + b, 0)/v.length : null;
      const whereF = E.asField(E.input(n, 1)), bv = valOf(E.input(n, 2)), lv = valOf(E.input(n, 3));
      const fieldAt = (x, y) => whereF ? whereF[Math.min(wh - 1, Math.max(0, y*mn | 0))*ww + Math.min(ww - 1, Math.max(0, x*mn | 0))] : 1;
      const seed = ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x57a3) >>> 0, R = mulberry32(seed);
      const shapeK = Math.min(4, Math.floor(num(n, 'shape', 0)/100*5)), count = Math.round(num(n, 'count', 6)), strands = Math.round(num(n, 'strands', 3));
      const lenK = num(n, 'length', 50)/100, curl = num(n, 'curl', 50)/100, widK = num(n, 'width', 100)/100, twist = num(n, 'twist', 30)/100, depthK = num(n, 'depth', 60)/100;
      const hz = num(n, 'horizon', 45)/100*H;

      const f = 1.15*Math.max(W, H), eye = 1, proj = p => [W/2 + f*p[0]/p[2], hz - f*p[1]/p[2]];

      const bdeg = typeof bv === 'number' ? bv*360 : (E.ctx.light ?? 315), ba = bdeg*Math.PI/180;
      const d = norm([Math.sin(ba), 0, Math.cos(ba)*0.7]);
      const ldeg = typeof lv === 'number' ? lv*360 : (E.ctx.light ?? 315), la = ldeg*Math.PI/180, tilt = Math.min(1, Math.max(0, (E.ctx.lightTilt ?? 100)/100));
      const el = tilt*tilt*1.2, Ls = norm([Math.sin(la)*0.9*Math.cos(el), Math.sin(el), Math.cos(el)*0.6]);

      const quads = [], zNear = 1.6, zFar = zNear + 4 + depthK*36;
      for(let g = 0; g < count; g++){
        let sx = 0, sy = 0, ok = false;
        for(let t = 0; t < 40 && !ok; t++){ sx = R()*W; sy = R()*H; ok = R() < fieldAt(sx, sy); }
        if(!ok) continue;
        let z = zNear*Math.pow(zFar/zNear, Math.pow(R(), 0.8));
        const yAt = z => (hz - sy)*z/f;

        if(sy > hz){ const zMax = (eye - 0.12)*f/(sy - hz); if(zMax < zNear*0.7) continue; z = Math.min(z, zMax); }

        else if(sy < hz){ const zMin = (hz - sy)*f/(eye*2.2); if(zMin > zFar*1.6) continue; z = Math.max(z, zMin); }
        const start = [(sx - W/2)*z/f, yAt(z), z];
        const shape = shapeK === 4 ? [0, 0, 0, 1, 2, 3][Math.floor(R()*6)] : shapeK;
        const L = (0.6 + lenK*3.2)*(0.7 + R()*0.6)*Math.max(1, z*0.12), dg = norm(add(d, [0, 0, (R() - 0.5)*0.4]));

        const down = start[1] > 0.6 && R() < 0.3, hw0 = (0.006 + 0.022*widK)*(0.75 + R()*0.5)*Math.max(1, z*0.06);
        const ns = Math.max(1, Math.min(strands, 1 + Math.floor(R()*strands*1.3)));
        for(let k = 0; k < ns; k++){
          const { pts, plane } = streamPath(shape, dg, L*(1 - k*0.13 - R()*0.08), curl*(0.85 + R()*0.3), mulberry32((seed + g*131 + k*17) >>> 0), down);
          const off = add(mul([0, 1, 0], (k - (ns - 1)/2)*hw0*3.2), mul(norm(cross([0, 1, 0], dg)), (R() - 0.5)*hw0*4));
          const o = add(sub(start, mul(dg, L*0.35)), off), P = pts.map(p => add(p, o)), K = P.length - 1;
          if(P.some(p => p[2] < 0.35 || p[1] < -eye + 0.04)) continue;
          const tw0 = R()*Math.PI*2, tws = (R() < 0.5 ? -1 : 1)*twist*Math.PI*(1 + R()*1.5);
          const edges = P.map((p, i) => { const s = i/K, T = norm(sub(P[Math.min(K, i + 1)], P[Math.max(0, i - 1)]));

            let w = norm(cross(T, plane[i])); w = turn(w, T, tw0*twist + tws*s);
            const hw = hw0*Math.pow(Math.min(1, s/0.08), 0.5)*(1 - 0.75*Math.pow(s, 1.6));
            const nrm = norm(cross(T, w)), toEye = norm(mul(p, -1)), face = dot(nrm, toEye) >= 0 ? nrm : mul(nrm, -1);
            const lit = 0.5 + 0.5*dot(face, Ls), side = dot(nrm, toEye) >= 0 ? 1 : 0;
            const fade = Math.min(1, s/0.14, (1 - s)/0.05);
            return { a: proj(add(p, mul(w, hw))), b: proj(add(p, mul(w, -hw))), z: p[2], lit, side, fade: Math.max(0, fade) }; });
          for(let i = 0; i < K; i++){ const e0 = edges[i], e1 = edges[i + 1];
            quads.push({ q: [e0.a, e1.a, e1.b, e0.b], z: (e0.z + e1.z)/2, lit: (e0.lit + e1.lit)/2, side: e0.side, fade: (e0.fade + e1.fade)/2 }); }
        }
      }
      quads.sort((a, b) => b.z - a.z);

      const S = mn, lnZ = Math.log(zFar/zNear);
      const paint = (x, grey, mode) => { if(mode) x.globalCompositeOperation = mode; x.lineJoin = 'round'; x.lineWidth = 0.8;
        for(const Q of quads){ const g = Math.round(255*Math.max(0, Math.min(1, grey(Q)))), c = `rgb(${g},${g},${g})`; x.fillStyle = c; x.strokeStyle = c;
          x.beginPath(); Q.q.forEach(([X, Y], i) => i ? x.lineTo(X*S, Y*S) : x.moveTo(X*S, Y*S)); x.closePath(); x.fill(); x.stroke(); } };
      const ribF = E.marks(null, 0, x => paint(x, Q => Q.fade, 'lighten'));
      const faceF = E.marks(null, 0, x => paint(x, Q => Q.lit));
      const sideF = E.marks(null, 0, x => paint(x, Q => Q.side));
      const depthF = E.marks(null, 0, x => paint(x, Q => 1 - Math.log(Math.max(zNear, Q.z)/zNear)/lnZ));
      return [ribF, faceF, sideF, depthF]; } },
};
registerSteps(STREAMER_STEPS);


/* ==== stepsScroll.js ==== */
const SC_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
const SCROLL_LANDS = ['Peaks', 'Misty Peaks', 'Coast', 'Snowy North', 'Bamboo', 'Village', 'Great Tree', 'Cursed'];

const SC_ODDS = [0.2, 0.14, 0.13, 0.13, 0.12, 0.12, 0.1, 0.06];
 
function scrollLandOf(seed, v){ const k = Math.round((+v || 0)/12.5); if(k >= 1) return Math.min(SCROLL_LANDS.length, k) - 1;
  let u = seedChoice(seed >>> 0, 'scroll land')(), i = 0; while(i < SC_ODDS.length - 1 && u >= SC_ODDS[i]){ u -= SC_ODDS[i]; i++; } return i; }


function scBrush(x, pts, w, prof = t => 0.35 + 0.65*Math.sin(Math.PI*Math.min(1, Math.max(0, t)))){ if(pts.length < 2) return;
  const L = [], R = [], n = pts.length;
  for(let i = 0; i < n; i++){ const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, hw = w*prof(i/(n - 1))/2;
    L.push([pts[i][0] - dy/l*hw, pts[i][1] + dx/l*hw]); R.push([pts[i][0] + dy/l*hw, pts[i][1] - dx/l*hw]); }
  x.beginPath(); L.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); for(let i = n - 1; i >= 0; i--) x.lineTo(R[i][0], R[i][1]); x.closePath(); x.fill(); }

function scBlot(x, cx, cy, rx, ry, R, rough = 0.25){ const n = 18, p = R()*6.28, q = R()*6.28; x.beginPath();
  for(let i = 0; i <= n; i++){ const a = i/n*Math.PI*2, k = 1 + rough*(0.6*Math.sin(a*3 + p) + 0.4*Math.sin(a*5 + q)) + rough*0.3*(R() - 0.5);
    const X = cx + Math.cos(a)*rx*k, Y = cy + Math.sin(a)*ry*k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); x.fill(); }
const scGrey = (x, a) => { x.fillStyle = x.strokeStyle = `rgba(255,255,255,${Math.max(0, Math.min(1, a))})`; };

const SCROLL_STEPS = {
  scrolllands: { cat: 'Marks', label: 'Scroll Lands', ins: ['far', 'band 2', 'band 3', 'band 4', 'near'], outs: ['ink', 'wash', 'water', 'paper', 'accent', 'bloom'],
    io: { ins: ['field', 'field', 'field', 'field', 'field'], outs: ['field', 'field', 'field', 'field', 'field', 'field'] },
    params: [SC_R('land', 'Land: by the seed, then ' + SCROLL_LANDS.join(' · '), 0), SC_R('amount', 'Amount', 70), SC_R('scale', 'Scale', 100, 50, 200), SC_R('variant', 'Variation', 0, 0, 99)],
    cost: () => 4,
    run(E, n){ const { ww, wh, num } = E, N = ww*wh, U = Math.min(ww, wh), amt = num(n, 'amount', 70)/100, zs = num(n, 'scale', 100)/100, hair = E.px ? E.px(1.2) : 0.6;
      const land = scrollLandOf(E.ctx.seed, num(n, 'land', 0)), seed = ((((E.ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0) ^ 0x5c40) >>> 0, R = mulberry32(seed);
      const rnd = (a, b) => a + (b - a)*R();

      const masks = [1, 2, 3, 4, 5].map(j => E.asField(E.input(n, j)));
      if(masks.every(m => !m)) for(let j = 0; j < 5; j++){ const m = new Float32Array(N), base = wh*(0.32 + 0.13*j), a = U*(0.12 - 0.015*j), p = R()*6.28;
        for(let X = 0; X < ww; X++){ const c = base - a*(0.5 + 0.5*Math.sin(X/U*(3 + j) + p)*Math.sin(X/U*1.3 + p*2)); for(let Y = Math.max(0, Math.floor(c)); Y < wh; Y++) m[Y*ww + X] = 1; } masks[j] = m; }
      const B = masks.map(m => m || new Float32Array(N)), crest = B.map(m => { const c = new Float32Array(ww).fill(wh);
        for(let X = 0; X < ww; X++) for(let Y = 0; Y < wh; Y++) if(m[Y*ww + X] > 0.5){ c[X] = Y; break; } return c; });

      const occl = k => { const o = new Float32Array(N).fill(1); for(let j = k + 1; j < 5; j++){ const m = B[j]; for(let i = 0; i < N; i++) o[i] *= 1 - Math.min(1, m[i]); } return o; };
      const crAt = (k, X) => crest[k][Math.max(0, Math.min(ww - 1, Math.round(X)))];
      const grade = k => [0.3, 0.45, 0.6, 0.8, 1][k];

      const MAPS = ['ink', 'wash', 'water', 'paper', 'accent', 'bloom'], ops = [];
      const put = (k, map, draw) => ops.push({ k, map, draw }), fields = { snow: null };

      const pine = (k, X, Y, h, a) => put(k, 'ink', x => { scGrey(x, a); x.fillRect(X - h*0.03, Y - h, h*0.06, h);
        for(let t = 0; t < 4; t++){ const y = Y - h*(0.3 + t*0.2), wd = h*(0.42 - t*0.08); scBrush(x, [[X - wd, y + h*0.04], [X, y - h*0.05], [X + wd, y + h*0.03]], h*0.09); } });

      const walker = (k, X, Y, h, a) => put(k, 'ink', x => { scGrey(x, a); scBrush(x, [[X, Y - h], [X + h*0.05, Y - h*0.45]], h*0.22); scBrush(x, [[X + h*0.05, Y - h*0.45], [X - h*0.1, Y]], h*0.12); scBrush(x, [[X + h*0.05, Y - h*0.45], [X + h*0.18, Y]], h*0.12);
        x.beginPath(); x.arc(X, Y - h*1.08, h*0.11, 0, Math.PI*2); x.fill(); });

      const bare = (k, X, Y, h, a) => put(k, 'ink', x => { scGrey(x, a);
        const limb = (x0, y0, ang, len, w, d) => { const x1 = x0 + Math.cos(ang)*len, y1 = y0 - Math.sin(ang)*len; scBrush(x, [[x0, y0], [(x0 + x1)/2 + (R() - 0.5)*len*0.2, (y0 + y1)/2], [x1, y1]], w, t => 1 - 0.6*t);
          if(d > 0) for(let b = 0; b < 2 + (R() < 0.5 ? 1 : 0); b++) limb(x1, y1, ang + (R() - 0.5)*1.4 + (b - 0.5)*0.5, len*(0.55 + 0.2*R()), w*0.6, d - 1);
          else { scBrush(x, [[x1, y1], [x1 + Math.cos(ang - 0.9)*len*0.3, y1 - Math.sin(ang - 0.9)*len*0.3]], w*0.5, t => 1 - t); } };
        limb(X, Y, Math.PI/2 + (R() - 0.5)*0.3, h*0.42, h*0.07, 3); });

      if(land === 1){

        const nT = 4 + Math.floor(R()*5*amt + 1);

        const front = (k, X) => { let c = wh; for(let j = k + 1; j < 5; j++) c = Math.min(c, crAt(j, X)); return c; };
        const towers = []; for(let t = 0; t < nT; t++){ const k = [2, 3, 3, 4][Math.floor(R()*4)], h = U*rnd(0.24, 0.5)*zs*(0.75 + 0.12*k); let X = ww/2, best = -1e9;
          for(let tr = 0; tr < 8; tr++){ const X1 = ww*(0.06 + 0.88*R()), clear = front(k, X1) - (crAt(k, X1) + U*0.05 - h); if(clear > best){ best = clear; X = X1; } }
          if(best > h*0.45) towers.push({ k, X, h }); }
        towers.sort((a, b) => a.k - b.k);
        for(const { k, X, h } of towers){ const base = crAt(k, X) + U*0.05, w0 = h*rnd(0.18, 0.3), top = base - h, lean = (R() - 0.5)*w0*0.5, sug = R() < 0.5, ph = R()*6.28;

          const sideAt = (s, sd) => { const wd = w0*(sug ? Math.sqrt(Math.max(0, Math.sin(Math.min(1, s*1.6)*Math.PI/2))) : 0.55 + 0.45*Math.pow(s, 0.5))*(1 + 0.12*Math.sin(s*11 + ph + sd) + 0.06*Math.sin(s*23 + ph*2));
            return [X + lean*(1 - s) + sd*wd, top + h*s]; };
          const L = [], Rr = []; for(let q = 0; q <= 20; q++){ L.push(sideAt(q/20, -1)); Rr.push(sideAt(q/20, 1)); }
          if(!sug) L[0] = Rr[0] = [X + lean + w0*0.1*(R() - 0.5), top - h*0.03];
          const poly = [...L, ...Rr.reverse()], shade = R() < 0.5 ? L : Rr.slice().reverse();
          put(k, 'wash', x => { const g = x.createLinearGradient(0, top, 0, base); g.addColorStop(0, `rgba(255,255,255,${0.55*grade(k)})`); g.addColorStop(0.5, `rgba(255,255,255,${0.28*grade(k)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g;
            x.beginPath(); poly.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); x.closePath(); x.fill(); });
          put(k, 'ink', x => { const g = x.createLinearGradient(0, top, 0, top + h*0.7); g.addColorStop(0, `rgba(255,255,255,${0.6*grade(k)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g;
            scBrush(x, shade.slice(0, 15), w0*0.1, t => 0.9 - 0.6*t);
            for(let s2 = 0; s2 < 3 + 4*amt; s2++){ const q = Math.floor(rnd(0.05, 0.6)*20), p = shade[q], inw = (X - p[0])*rnd(0.1, 0.35);
              x.beginPath(); x.moveTo(p[0] + inw*0.2, p[1]); x.lineTo(p[0] + inw, p[1] + h*0.07); x.lineTo(p[0] + inw*0.5, p[1] + h*0.075); x.closePath(); x.fill(); }
            for(let d = 0; d < 10; d++){ const q = Math.floor(rnd(0, 0.35)*20), p = shade[q], dx = (X - p[0])*rnd(0, 0.8); x.beginPath(); x.arc(p[0] + dx, p[1] + h*0.01, Math.max(hair, w0*0.035), 0, Math.PI*2); x.fill(); } });
          if(R() < 0.65) pine(k, X + lean + w0*rnd(-0.25, 0.25), top + h*(sug ? 0.06 : 0.02), h*rnd(0.09, 0.14), 0.85*grade(k)); }

        const nM = 2 + Math.floor(R()*3); for(let m = 0; m < nM; m++){ const k = 1 + Math.floor(R()*3), y = crAt(k, ww/2) + U*rnd(-0.06, 0.04), x0 = ww*rnd(-0.2, 0.5), len = ww*rnd(0.5, 1), th = U*rnd(0.03, 0.06);
          put(k, 'paper', x => { const g = x.createLinearGradient(0, y - th, 0, y + th); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.7*amt + 0.2})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; scBlot(x, x0 + len/2, y, len/2, th, R, 0.12); }); }

        walker(4, ww*rnd(0.2, 0.8), crAt(4, ww*0.5) + U*0.02, U*0.02*zs, 0.9); }

      if(land === 2){
        const side = R() < 0.5 ? -1 : 1, seaY = Math.min(...Array.from({ length: 9 }, (_, q) => crAt(4, ww*q/8))) + U*rnd(0.02, 0.06), Ah = (wh - seaY);
        put(5, 'water', x => { const g = x.createLinearGradient(0, seaY, 0, wh); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0.95)'); x.fillStyle = g; x.fillRect(0, seaY, ww, wh - seaY); });
        put(5, 'paper', x => { scGrey(x, 0.5); x.fillRect(0, seaY - U*0.003, ww, U*0.004); });

        put(5, 'ink', x => { x.lineWidth = Math.max(hair, U*0.0015);
          for(let row = 0, y = seaY + U*0.01; y < wh && row < 40; row++){ const r = U*(0.008 + 0.04*(y - seaY)/Ah)*zs; scGrey(x, 0.18 + 0.2*(y - seaY)/Ah); x.strokeStyle = x.fillStyle;
            for(let X = (row % 2)*r; X < ww + r; X += r*2){ for(let c = 1; c <= 3; c++){ x.beginPath(); x.arc(X, y + r, r*c/3, Math.PI*1.05, Math.PI*1.95); x.stroke(); } } y += r*0.9; } });


        const crestX = side > 0 ? ww*rnd(0.38, 0.55) : ww*rnd(0.45, 0.62), crestY = seaY - wh*rnd(0.16, 0.3)*(0.6 + 0.4*amt), Hh = wh - crestY, r0 = Hh*rnd(0.2, 0.27), wx0 = side > 0 ? -ww*0.08 : ww*1.08;
        const back = []; for(let q = 0; q <= 24; q++){ const s2 = q/24; back.push([wx0 + (crestX - wx0)*s2, wh - (wh - crestY)*Math.pow(Math.sin(s2*Math.PI/2), 1.4)]); }
        const O = [crestX + side*r0*0.12, crestY + r0], spiral = [];
        for(let q = 0; q <= 30; q++){ const th = -Math.PI/2 + q/30*Math.PI*1.35, r = r0*Math.exp(-0.32*(th + Math.PI/2)); spiral.push([O[0] + side*Math.cos(th)*r, O[1] + Math.sin(th)*r]); }
        const inner = spiral[spiral.length - 1], face = [inner, [O[0] - side*r0*0.15, O[1] + r0*0.5], [crestX + side*r0*0.35, seaY + (wh - seaY)*0.15], [crestX + side*r0*0.6, wh + 4]];
        const body = [[wx0, wh + 4], ...back, ...spiral, ...face];
        put(5, 'water', x => { scGrey(x, 0.95); x.beginPath(); body.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); x.closePath(); x.fill(); });
        put(5, 'ink', x => {
          for(let st = 1; st <= 8; st++){ const t = st/9; scGrey(x, 0.2 + 0.45*t); const pts = back.slice(8).map(([p, q]) => [p + side*Hh*0.05*t - side*Hh*0.02, q + (wh - q)*t*0.85]); scBrush(x, pts, U*0.005*(1.2 - 0.6*t)); }
          scGrey(x, 0.95); scBrush(x, [...back.slice(4), ...spiral], U*0.007, t => 0.6 + 0.4*Math.sin(Math.PI*t)); scBrush(x, face.slice(0, 3), U*0.004); });
        put(5, 'paper', x => { scGrey(x, 0.95); const nC = Math.round(12 + 10*amt);

          for(let f = 0; f < 10; f++){ const p = back[16 + Math.floor(R()*8)]; scBlot(x, p[0], p[1] + U*0.006, U*rnd(0.01, 0.025), U*rnd(0.006, 0.012), R, 0.3); }
          for(let c = 0; c < nC; c++){ const q = Math.floor(c/nC*20), p = spiral[q], th = -Math.PI/2 + q/30*Math.PI*1.35, len = r0*rnd(0.18, 0.34)*(1 - 0.4*q/20), ang = th + (R() - 0.5)*0.4;
            const tip = [p[0] + side*Math.cos(ang)*len, p[1] + Math.sin(ang)*len]; scBrush(x, [p, [(p[0] + tip[0])/2, (p[1] + tip[1])/2 + len*0.08], tip], len*0.4, t => 1 - 0.7*t);
            for(let f = 0; f < 3; f++){ const a2 = ang + (f - 1)*0.7 + 0.3, l2 = len*rnd(0.35, 0.55); scBrush(x, [tip, [tip[0] + side*Math.cos(a2)*l2*0.6, tip[1] + Math.sin(a2)*l2*0.6 - l2*0.1], [tip[0] + side*Math.cos(a2)*l2, tip[1] + Math.sin(a2)*l2]], len*0.2, t => 1 - 0.85*t); } }
          for(let sp = 0; sp < 80*amt; sp++){ const X = crestX + side*r0*rnd(0, 1.8), Y = crestY + r0*rnd(-0.2, 1.6); x.beginPath(); x.arc(X, Y, U*rnd(0.002, 0.006), 0, Math.PI*2); x.fill(); } });

        { const X = crestX + side*ww*rnd(0.25, 0.4), Y = seaY + (wh - seaY)*0.2, hs = Hh*0.18;
          put(5, 'water', x => { scGrey(x, 0.85); x.beginPath(); x.moveTo(X - hs, Y + hs*0.2); x.quadraticCurveTo(X - hs*0.2, Y - hs*0.9, X + hs*0.3, Y - hs); x.quadraticCurveTo(X + hs*0.1, Y - hs*0.4, X + hs, Y + hs*0.2); x.closePath(); x.fill(); });
          put(5, 'paper', x => { scGrey(x, 0.9); scBlot(x, X + hs*0.15, Y - hs*0.9, hs*0.25, hs*0.12, R, 0.3); });
          put(5, 'ink', x => { scGrey(x, 0.8); scBrush(x, [[X - hs, Y + hs*0.2], [X - hs*0.2, Y - hs*0.7], [X + hs*0.3, Y - hs]], U*0.003); }); }

        for(let b = 0; b < 1 + Math.floor(R()*3); b++){ const X = crestX + side*r0*rnd(0.6, 1.8), Y = seaY + (wh - seaY)*rnd(0.35, 0.75), L = U*rnd(0.04, 0.07)*zs, tilt = side*rnd(0.1, 0.3);
          put(5, 'paper', x => { scGrey(x, 0.9); scBrush(x, [[X - L/2, Y - Math.sin(tilt)*L/2], [X + L/2, Y + Math.sin(tilt)*L/2]], L*0.16, t => 0.5 + 0.5*Math.sin(Math.PI*t)); });
          put(5, 'ink', x => { scGrey(x, 0.8); for(let r = 0; r < 4; r++){ const u = (r + 0.5)/4 - 0.5; x.beginPath(); x.arc(X + u*L*0.8, Y + u*Math.sin(tilt)*L - L*0.1, L*0.035, 0, Math.PI*2); x.fill(); } }); } }

      if(land === 3){
        const snow = new Float32Array(N), ph = R()*6.28;
        for(let k = 0; k < 5; k++){ if(!masks[k]) continue; const o = occl(k), d0 = U*(0.03 + 0.03*k)*(0.6 + 0.8*amt);
          for(let X = 0; X < ww; X++){ const c = crest[k][X]; if(c >= wh) continue; const d = d0*(0.6 + 0.4*Math.sin(X/U*23 + ph + k) + 0.25*Math.sin(X/U*61 + k*2)), top = c + U*0.006;
            for(let Y = Math.floor(top); Y < Math.min(wh, top + d*1.6); Y++){ const i = Y*ww + X, s = (Y - top)/d, v = s < 1 ? 1 : Math.max(0, 1 - (s - 1)/0.6); snow[i] = Math.max(snow[i], v*B[k][i]*o[i]*0.92); } } }
        fields.snow = snow;

        put(0, 'ink', x => { const top = Math.min(...crest[0]); const g = x.createLinearGradient(0, 0, 0, Math.max(1, top + U*0.05)); g.addColorStop(0, `rgba(255,255,255,${0.35 + 0.25*amt})`); g.addColorStop(1, 'rgba(255,255,255,0.05)'); x.fillStyle = g; x.fillRect(0, 0, ww, top + U*0.05); });
        put(5, 'paper', x => { scGrey(x, 0.9); for(let f = 0; f < 500*amt; f++){ const r = U*(0.0015 + 0.004*R()*R()); x.beginPath(); x.arc(R()*ww, R()*wh, r, 0, Math.PI*2); x.fill(); } });

        for(let t = 0; t < 4 + 8*amt; t++){ const k = 3 + (R() < 0.5 ? 1 : 0), X = ww*R(); pine(k, X, crAt(k, X) + U*0.01, U*rnd(0.05, 0.12)*zs*(k === 4 ? 1.4 : 1), 0.9*grade(k)); } }

      if(land === 4){

        const wind = (R() - 0.5)*0.35;
        const grove = (k, count, hgt, wid, a, sides) => { for(let s2 = 0; s2 < count; s2++){ let X = ww*R(); if(sides && Math.abs(X - ww/2) < ww*0.2) X = X < ww/2 ? X - ww*0.2 : X + ww*0.2;
          const Y = k === 5 ? wh + U*0.02 : crAt(k, X) + U*0.03, H = hgt*rnd(0.75, 1.2), w = wid*rnd(0.75, 1.2), lean = (wind*0.25 + (R() - 0.5)*0.06)*H, segs = 7 + Math.floor(R()*4);
          put(k, 'ink', x => { let y0 = Y, x0 = X;
            for(let g = 0; g < segs; g++){ const u = g/segs, len = H/segs*(0.7 + 0.6*Math.sin(Math.PI*u)), y1 = y0 - len, x1 = X + lean*(Y - y1)/H, ww2 = w*(1 - 0.35*u), gap = Math.max(hair, w*0.18);
              scGrey(x, a*0.45); x.beginPath(); x.moveTo(x0 - ww2/2, y0 - gap); x.lineTo(x1 - ww2/2, y1 + gap); x.lineTo(x1 + ww2/2, y1 + gap); x.lineTo(x0 + ww2/2, y0 - gap); x.closePath(); x.fill();
              scGrey(x, a); scBrush(x, [[x0 - ww2*0.42, y0 - gap], [x1 - ww2*0.42, y1 + gap]], ww2*0.22, () => 1); scBrush(x, [[x0 + ww2*0.42, y0 - gap], [x1 + ww2*0.42, y1 + gap]], ww2*0.18, () => 1);
              scBrush(x, [[x1 - ww2*0.55, y1 + gap*0.4], [x1 - ww2*0.1, y1 - gap*0.2], [x1 + ww2*0.55, y1 + gap*0.4]], gap*0.9, () => 1);
              if(g > segs*0.4 && R() < 0.7){ const sd = R() < 0.5 ? -1 : 1, bl = H*rnd(0.06, 0.12), bx = x1 + sd*bl, by = y1 - bl*0.35; scBrush(x, [[x1, y1], [bx, by]], ww2*0.18, t => 1 - 0.6*t);
                const nl = [2, 3, 3, 5][Math.floor(R()*4)];
                for(let l = 0; l < nl; l++){ const ang = Math.PI/2 + sd*rnd(0.25, 0.9) + (l - (nl - 1)/2)*0.35 + wind*1.2, ll = H*rnd(0.07, 0.11);
                  scGrey(x, a*rnd(0.7, 1)); scBrush(x, [[bx, by], [bx + Math.cos(ang)*ll*0.45, by + Math.sin(ang)*ll*0.45], [bx + Math.cos(ang)*ll, by + Math.sin(ang)*ll]], ll*0.17, t => t < 0.25 ? 0.3 + 2.8*t : 1.05 - (t - 0.25)/0.75); } }
              x0 = x1; y0 = y1; } }); } };
        grove(2, Math.round(12*amt + 4), U*0.32*zs, U*0.006*zs, 0.3, false);
        grove(3, Math.round(9*amt + 3), U*0.5*zs, U*0.009*zs, 0.55, false);
        grove(5, Math.round(4*amt + 2), U*1.15*zs, U*0.02*zs, 0.95, true);
        for(const k of [2, 3]) put(k, 'paper', x => { const y = crAt(k, ww/2) + U*0.05, g = x.createLinearGradient(0, y - U*0.08, 0, y + U*0.08); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, y - U*0.08, ww, U*0.16); });
        walker(4, ww*rnd(0.38, 0.62), crAt(4, ww/2) + U*0.04, U*0.03*zs, 0.85); }

      if(land === 5){

        const room = (k, X) => { let c = wh; for(let j = k + 1; j < 5; j++) c = Math.min(c, crAt(j, X)); return c - crAt(k, X); };
        let k = 2, xc = ww/2, best = -1; for(const kk of [2, 3]) for(let X = ww*0.18; X < ww*0.82; X += U*0.01){ const r = room(kk, X); if(r > best){ best = r; k = kk; xc = X; } }
        const nH = 5 + Math.floor(8*amt), sz = U*0.04*zs*(k === 3 ? 1.2 : 1), spread = ww*0.25;
        const houses = []; for(let hh = 0; hh < nH*3 && houses.length < nH; hh++){ const X = xc + (R() + R() - 1)*spread, s = sz*rnd(0.75, 1.25), r = room(k, X); if(r < s*1.6) continue;
          houses.push({ X, Y: crAt(k, X) + s*0.9 + (r - s*1.6)*Math.pow(R(), 1.5)*0.8, s, thatch: R() < 0.35 }); }
        houses.sort((a, b) => a.Y - b.Y);
        for(const { X, Y, s, thatch } of houses){ const wd = s*rnd(1.1, 1.6), wl = s*0.55, rh = s*(thatch ? 0.75 : 0.5), ov = s*0.22;
          const roof = [[X - wd/2 - ov, Y - wl], [X - wd/2 + s*0.2, Y - wl - rh], [X + wd/2 - s*0.2, Y - wl - rh], [X + wd/2 + ov, Y - wl], [X, Y - wl + s*0.04]];
          put(k, 'paper', x => { scGrey(x, 0.85); x.fillRect(X - wd/2, Y - wl, wd, wl); });
          put(k, 'wash', x => { scGrey(x, thatch ? 0.55 : 0.75); x.beginPath(); roof.slice(0, 4).forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); x.quadraticCurveTo(X, Y - wl + s*0.06, roof[0][0], roof[0][1]); x.fill(); });
          put(k, 'ink', x => { scGrey(x, 0.8); scBrush(x, [roof[0], [X - wd/2, Y - wl - s*0.02], [X + wd/2, Y - wl - s*0.02], roof[3]], s*0.05); scBrush(x, [roof[1], roof[2]], s*(thatch ? 0.12 : 0.06));
            if(!thatch) for(let r = 1; r < 5; r++){ const u = r/5; scGrey(x, 0.35); scBrush(x, [[roof[0][0] + (roof[1][0] - roof[0][0])*u + (roof[3][0] - roof[0][0])*0.0, roof[0][1] + (roof[1][1] - roof[0][1])*u], [roof[3][0] + (roof[2][0] - roof[3][0])*u, roof[3][1] + (roof[2][1] - roof[3][1])*u]], s*0.02, () => 1); }
            scGrey(x, 0.7); x.fillRect(X - wd*0.12, Y - wl*0.7, wd*0.24, wl*0.7); x.fillRect(X - wd/2, Y - s*0.03, wd, s*0.04); }); }

        { const X = xc + (R() < 0.5 ? -1 : 1)*spread*rnd(0.6, 1), Y = crAt(4, X) + U*0.05, h = U*0.09*zs, w = h*0.95;
          put(4, 'accent', x => { scGrey(x, 0.95); x.fillRect(X - w*0.38, Y - h, w*0.09, h); x.fillRect(X + w*0.29, Y - h, w*0.09, h); x.fillRect(X - w*0.45, Y - h*0.78, w*0.9, h*0.07); x.fillRect(X - w*0.52, Y - h*0.96, w*1.04, h*0.08); });
          put(4, 'ink', x => { scGrey(x, 0.95); scBrush(x, [[X - w*0.62, Y - h*0.98], [X - w*0.3, Y - h*1.02], [X + w*0.3, Y - h*1.02], [X + w*0.62, Y - h*0.98 - h*0.1]], h*0.06, () => 1);
            x.beginPath(); x.moveTo(X - w*0.62, Y - h*0.98); x.lineTo(X - w*0.7, Y - h*1.1); x.lineTo(X - w*0.5, Y - h*1.02); x.fill(); }); }

        if(R() < 0.55){ const X = xc + (R() - 0.5)*spread*1.6, Y = crAt(k, X) + sz*0.6, st = R() < 0.5 ? 3 : 5, H = sz*(st === 3 ? 3.2 : 4.6), w0 = sz*1.7;
          for(let t = 0; t < st; t++){ const y = Y - H*t/st - H*0.12, w = w0*(1 - 0.55*t/st), body = w*0.55, hh = H/st;
            put(k, 'paper', x => { scGrey(x, 0.8); x.fillRect(X - body/2, y - hh*0.75, body, hh*0.75); });
            put(k, 'wash', x => { scGrey(x, 0.8); x.beginPath(); x.moveTo(X - w/2, y - hh*0.72); x.quadraticCurveTo(X, y - hh*0.95, X + w/2, y - hh*0.72); x.lineTo(X + w*0.32, y - hh*0.95); x.lineTo(X - w*0.32, y - hh*0.95); x.closePath(); x.fill(); });
            put(k, 'ink', x => { scGrey(x, 0.85); scBrush(x, [[X - w/2, y - hh*0.68], [X, y - hh*0.78], [X + w/2, y - hh*0.68]], sz*0.07, () => 1); }); }
          put(k, 'ink', x => { scGrey(x, 0.9); x.fillRect(X - sz*0.03, Y - H*1.12 - sz*0.6, sz*0.06, sz*0.8); }); }

        put(4, 'paper', x => { const y = crAt(k, xc) - sz*rnd(0.5, 1.5), g = x.createLinearGradient(0, y - sz*0.6, 0, y + sz*0.6); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; scBlot(x, xc + spread*rnd(-0.5, 0.5), y, spread*rnd(0.4, 0.8), sz*0.5, R, 0.1); });
        for(let t = 0; t < 6 + 10*amt; t++){ const X = xc + (R() - 0.5)*spread*2.4; put(k, 'ink', x => { scGrey(x, 0.6); scBlot(x, X, crAt(k, X) + sz*rnd(0, 1), sz*rnd(0.3, 0.6), sz*rnd(0.25, 0.45), R, 0.3); }); }
        walker(4, xc + spread*rnd(-0.4, 0.4), crAt(4, xc) + U*0.03, U*0.025*zs, 0.85); }

      if(land === 6){
        const k = 4, sideX = R() < 0.5 ? ww*rnd(0.16, 0.3) : ww*rnd(0.7, 0.84), Y = crAt(k, sideX) + U*0.03, H = U*rnd(0.5, 0.7)*zs, tw = H*0.16, cherry = R() < 0.55;

        const nS = Math.round(6 + 8*amt); for(let s = 1; s <= nS; s++){ const off = (wh - Math.min(...crest[k]))*Math.pow(s/(nS + 1), 1.25);
          put(k, 'ink', x => { scGrey(x, 0.25 + 0.4*s/nS); const pts = []; for(let X = -4; X <= ww + 4; X += U*0.01) pts.push([X, crAt(k, X) + off + U*0.006*Math.sin(X/U*14 + s)]); scBrush(x, pts, U*(0.002 + 0.004*s/nS), () => 1); });
          put(k, 'wash', x => { scGrey(x, 0.12 + 0.15*(s % 2)); const pts = []; for(let X = -4; X <= ww + 4; X += U*0.01) pts.push([X, crAt(k, X) + off]); x.beginPath(); pts.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); for(let i = pts.length - 1; i >= 0; i--) x.lineTo(pts[i][0], pts[i][1] + U*0.012*(1 + s/nS)); x.closePath(); x.fill(); });
          put(k, 'paper', x => { scGrey(x, 0.55); for(let g = 0; g < 4; g++){ const X = ww*R(), y = crAt(k, X) + off + U*0.008*(1 + s/nS); x.fillRect(X, y, U*rnd(0.03, 0.09), Math.max(hair, U*0.0018)); } }); }

        const trunk = []; for(let q = 0; q <= 12; q++){ const s = q/12; trunk.push([sideX + Math.sin(s*3.1 + 1)*tw*0.3, Y - H*0.62*s]); }
        put(5, 'ink', x => { scGrey(x, 0.5); scBrush(x, trunk, tw, t => 1.4 - 0.7*t); scBrush(x, [[sideX - tw*1.1, Y + tw*0.1], [sideX, Y - tw*0.4], [sideX + tw*1.1, Y + tw*0.1]], tw*0.5); });
        put(5, 'ink', x => { scGrey(x, 0.95); for(const sd of [-1, 1]) scBrush(x, trunk.map(([p, q], i) => [p + sd*tw*(0.7 - 0.35*i/12)*0.98, q]), tw*0.12, t => 1 - 0.5*t);
          scGrey(x, 0.45); for(let b = 0; b < 14; b++){ const u = R(), p = trunk[Math.floor(u*11)], dx = (R() - 0.5)*tw*1.1; scBrush(x, [[p[0] + dx, p[1]], [p[0] + dx*1.05, p[1] - H*0.08]], tw*0.04, t => Math.sin(Math.PI*t)); }

          for(let b = 0; b < 5; b++){ const p = trunk[8 + Math.floor(R()*4)], ang = Math.PI/2 + (b - 2)*0.42 + (R() - 0.5)*0.2, len = H*rnd(0.25, 0.4); scGrey(x, 0.9);
            scBrush(x, [p, [p[0] + Math.cos(ang)*len*0.5, p[1] - Math.sin(ang)*len*0.45], [p[0] + Math.cos(ang)*len, p[1] - Math.sin(ang)*len]], tw*0.35, t => 1 - 0.7*t); } });

        { const p = trunk[3], rw = tw*1.5;
          put(5, 'paper', x => { scGrey(x, 0.95); x.fillRect(p[0] - rw/2, p[1] - tw*0.13, rw, tw*0.26);
            for(let s = 0; s < 4; s++){ const sx = p[0] - rw*0.35 + s*rw*0.23, sy = p[1] + tw*0.13; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + tw*0.08, sy + tw*0.12); x.lineTo(sx - tw*0.04, sy + tw*0.22); x.lineTo(sx + tw*0.06, sy + tw*0.34); x.lineTo(sx + tw*0.1, sy + tw*0.3); x.lineTo(sx + tw*0.02, sy + tw*0.22); x.lineTo(sx + tw*0.13, sy + tw*0.11); x.lineTo(sx + tw*0.05, sy); x.closePath(); x.fill(); } });
          put(5, 'ink', x => { scGrey(x, 0.6); for(let s = 0; s < 7; s++){ const sx = p[0] - rw/2 + s*rw/7; scBrush(x, [[sx, p[1] - tw*0.12], [sx + rw/9, p[1] + tw*0.12]], tw*0.03, () => 1); } }); }

        for(let c = 0; c < 9 + 8*amt; c++){ const a = Math.PI*(0.15 + 0.7*R()), r = H*rnd(0.15, 0.42), cx = sideX + Math.cos(a)*r*1.3, cy = Y - H*0.62 - Math.sin(a)*r*0.7 + H*0.08, rr = H*rnd(0.1, 0.18);
          if(cherry){ put(5, 'bloom', x => { scGrey(x, 0.9); scBlot(x, cx, cy, rr, rr*0.75, R, 0.3); }); put(5, 'paper', x => { scGrey(x, 0.35); scBlot(x, cx - rr*0.2, cy - rr*0.25, rr*0.5, rr*0.35, R, 0.3); }); put(5, 'ink', x => { scGrey(x, 0.35); for(let d = 0; d < 6; d++){ x.beginPath(); x.arc(cx + (R() - 0.5)*rr*1.6, cy + (R() - 0.5)*rr, H*0.004, 0, Math.PI*2); x.fill(); } }); }
          else { put(5, 'wash', x => { scGrey(x, 0.7); scBlot(x, cx, cy, rr, rr*0.6, R, 0.3); }); put(5, 'ink', x => { scGrey(x, 0.7); for(let d = 0; d < 7; d++){ const dx = cx + (R() - 0.5)*rr*1.6, dy = cy + (R() - 0.5)*rr*0.9; scBrush(x, [[dx - rr*0.15, dy], [dx + rr*0.15, dy - rr*0.03]], rr*0.08); } }); } }
        walker(5, sideX + (sideX < ww/2 ? 1 : -1)*tw*2.4, Y + U*0.004, U*0.028*zs, 0.9);

        { const X = sideX + (sideX < ww/2 ? 1 : -1)*tw*4, h = U*0.05*zs, w = h; put(5, 'accent', x => { scGrey(x, 0.9); x.fillRect(X - w*0.38, Y - h, w*0.09, h); x.fillRect(X + w*0.29, Y - h, w*0.09, h); x.fillRect(X - w*0.45, Y - h*0.78, w*0.9, h*0.07); });
          put(5, 'ink', x => { scGrey(x, 0.95); x.fillRect(X - w*0.55, Y - h*1.02, w*1.1, h*0.08); }); } }

      if(land === 7){
        const top = Math.min(...crest[2]);
        put(5, 'accent', x => { const g = x.createLinearGradient(0, top - U*0.12, 0, wh); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.4, `rgba(255,255,255,${0.12 + 0.15*amt})`); g.addColorStop(1, `rgba(255,255,255,${0.35 + 0.3*amt})`); x.fillStyle = g; x.fillRect(0, top - U*0.12, ww, wh);
          for(let w = 0; w < 6; w++){ const y = top + (wh - top)*R(); scGrey(x, 0.25); scBlot(x, ww*R(), y, ww*rnd(0.2, 0.45), U*rnd(0.02, 0.05), R, 0.2); } });
        put(5, 'ink', x => { for(let b = 0; b < 10 + 14*amt; b++){ const X = ww*R(), y = top + (wh - top)*Math.pow(R(), 0.7); scGrey(x, rnd(0.2, 0.55)); scBlot(x, X, y, U*rnd(0.02, 0.07), U*rnd(0.01, 0.03), R, 0.5); }
          const g = x.createLinearGradient(0, 0, 0, top); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, ww, top); });
        for(let t = 0; t < 3 + 5*amt; t++){ const k = 3 + (R() < 0.6 ? 1 : 0), X = ww*R(); bare(k, X, crAt(k, X) + U*0.01, U*rnd(0.08, 0.2)*zs*(k === 4 ? 1.3 : 1), 0.95); }

        put(5, 'ink', x => { scGrey(x, 0.5); for(let f = 0; f < 120*amt; f++){ const X = ww*R(), Y = wh*R(), r = U*rnd(0.002, 0.005); x.beginPath(); x.ellipse(X, Y, r*1.6, r, R()*3, 0, Math.PI*2); x.fill(); } });


        { const pts = []; for(let f = 0; f < 40 + 70*amt; f++){ const fallen = R() < 0.45; pts.push([ww*R(), fallen ? top + (wh - top)*Math.pow(R(), 0.6) : wh*0.92*R(), U*rnd(0.004, 0.009), R()*Math.PI, fallen, R() < 0.4]); }
          const petal = (x, [X, Y, r, a, fallen], k = 1) => { x.beginPath(); x.ellipse(X, Y, r*1.4*k, r*(fallen ? 0.42 : 0.8)*k, fallen ? a*0.2 : a, 0, Math.PI*2); x.fill(); };
          put(5, 'bloom', x => { scGrey(x, 0.88); for(const p of pts) petal(x, p); });
          put(5, 'ink', x => { scGrey(x, 0.42); for(const p of pts) if(p[5]){ x.save(); x.beginPath(); x.ellipse(p[0], p[1], p[2]*1.4, p[2]*(p[4] ? 0.42 : 0.8), p[4] ? p[3]*0.2 : p[3], 0, Math.PI*2); x.clip(); petal(x, [p[0] + p[2]*0.5, p[1] - p[2]*0.2, p[2], p[3], p[4]], 0.8); x.restore(); } }); } }


      const out = MAPS.map(() => new Float32Array(N));
      for(let k = 0; k <= 5; k++){ const mine = ops.filter(o => o.k === k); if(!mine.length) continue; const o = k < 5 ? occl(k) : null;
        MAPS.forEach((m, j) => { const these = mine.filter(q => q.map === m); if(!these.length) return; const f = E.marks(null, 0, x => these.forEach(q => q.draw(x))), dst = out[j];
          for(let i = 0; i < N; i++){ const v = o ? f[i]*o[i] : f[i]; if(v > dst[i]) dst[i] = v; } }); }
      if(fields.snow){ const p = out[3]; for(let i = 0; i < N; i++) p[i] = Math.max(p[i], fields.snow[i]); }
      return out; } },
};
registerSteps(SCROLL_STEPS);


/* ==== chainsScenes.js ==== */
registerChains({



  linen: { label: 'Linen Tooth', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['hue', { slot: '1', name: 'Fabric Hue' }, 40, 360],
      ['hue', { slot: '2', name: 'Light Hue' }, 40, 440],
      ['drape', { hang: 93, fabric: 39, '~fabric': '0,100', folds: 30, '~folds': '0,100', detail: 40, wrinkles: 40, '~wrinkles': '0,100' }, 320, 60],
      ['weavemaps', { fabric: 39, '~fabric': '0,100', size: 100, '~size': '50,400' }, 600, 60],
      ['blend', { mode: 'soft-light', opacity: 70 }, 880, 40],
      ['detailnormals', { strength: 30 }, 880, 200],
      ['material', { relief: 100, gloss: 35, shine: 25, shadow: 50, occlusion: 50, ambient: 40, translucency: 15 }, 1160, 60],
      ['surface', { name: 'Linen Tooth', ground: 'grey' }, 1440, 120]],
    wires: [[1, 1, 7, 'size'], [2, 1, 6, 'folds'], [2, 1, 6, 'wrinkles'], [3, 1, 6, 'fabric'], [3, 1, 7, 'fabric'],
      [6, 3, 7, 1], [6, 4, 7, 2], [4, 1, 8, 1], [7, 3, 8, 2], [6, 2, 9, 1], [7, 1, 9, 2],
      [8, 1, 10, 1], [6, 1, 10, 2], [7, 2, 10, 3], [5, 1, 10, 6], [9, 1, 10, 10], [7, 4, 10, 'translucency'], [10, 1, 11, 1]] },

  veins: { label: 'Veins of Light', div: 2,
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
      ['poem', {}, 40, 1030],
      ['hue', { slot: '1', name: 'Material Hue' }, 40, 1140],
      ['hue', { slot: '2', name: 'Second Material Hue' }, 40, 1250],
      ['hue', { slot: '3', name: 'Line Hue' }, 40, 1360],
      ['hue', { slot: '4', name: 'Glow Hue' }, 40, 1470],
      ['hue', { slot: '5', name: 'Node Hue' }, 40, 1580],
      ['hue', { slot: '6', name: 'Pulse Hue' }, 40, 1690],
      ['matrix', { kind: 25, scale: 100, '~scale': '70,180', angle: 0, '~angle': '0,180', variant: 0, '~variant': '0,99' }, 700, 40],
      ['switch', { at: 16.7 }, 480, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1800],
      ['maprange', { inLo: 16.7, inHi: 100, outLo: 0, outHi: 99.9 }, 260, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1910],
      ['random', { lo: 0, hi: 100 }, 40, 2020],
      ['random', { lo: 0, hi: 100 }, 40, 2130],
      ['blur', { radius: 6 }, 920, 40],
      ['network', { weave: 0, nodes: 120, '~nodes': '25,420', even: 60, '~even': '30,85', loops: 50, hubs: 3, '~hubs': '1,7', order: 60, style: 65, wander: 30, '~wander': '5,60', width: 100, '~width': '70,150', pads: 50, '~pads': '15,90', bus: 20, '~bus': '0,60', pulses: 30, variant: 0, '~variant': '0,99' }, 1360, 40],
      ['maprange', { outLo: 30, outHi: 100 }, 1140, 40],
      ['switch', { at: 14.3 }, 480, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2240],
      ['maprange', { inLo: 14.3, inHi: 100, outLo: 0, outHi: 99.9 }, 260, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2350],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['random', { lo: 0, hi: 100 }, 40, 2570],
      ['random', { lo: 0, hi: 100 }, 40, 2680],
      ['random', { lo: 0, hi: 100 }, 40, 2790],
      ['random', { lo: 0, hi: 100 }, 40, 2900],
      ['random', { lo: 0, hi: 100 }, 40, 3010],
      ['maprange', { outLo: 45, outHi: 100 }, 920, 150],
      ['blend', { mode: 'multiply', opacity: 100 }, 1140, 150],
      ['blend', { mode: 'multiply', opacity: 100 }, 1140, 260],
      ['threshold', { at: 80, '~at': '70,101', soft: 0 }, 1580, 40],
      ['random', { lo: 0, hi: 100 }, 40, 3120],
      ['blend', { mode: 'normal', opacity: 80 }, 1800, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2240, 40],
      ['maprange', { outLo: 0, outHi: 30, '~outHi': '0,70' }, 1580, 150],
      ['random', { lo: 0, hi: 100 }, 40, 3230],
      ['maprange', { outLo: 0, outHi: 40, '~outHi': '0,90' }, 1580, 260],
      ['random', { lo: 0, hi: 100 }, 40, 3340],
      ['math', { op: 'subtract' }, 1800, 150],
      ['math', { op: 'max' }, 2020, 150],
      ['material', { relief: 60, gloss: 35, shine: 45, shadow: 55, occlusion: 40, ambient: 40 }, 2460, 40],
      ['math', { op: 'max' }, 1580, 370],
      ['mix', { t: 70 }, 260, 260],
      ['blend', { mode: 'screen', opacity: 45 }, 2680, 40],
      ['math', { op: 'max' }, 1580, 480],
      ['math', { op: 'max' }, 1800, 260],
      ['blur', { radius: 3 }, 2020, 260],
      ['maprange', { inLo: 0, inHi: 22, outLo: 0, outHi: 100 }, 2240, 150],
      ['math', { op: 'max' }, 2460, 150],
      ['maprange', { outLo: 60, outHi: 100 }, 2680, 150],
      ['maprange', { outLo: 100, outHi: 55 }, 260, 370],
      ['math', { op: 'multiply' }, 2900, 40],
      ['glow', { radius: 16, aura: 70, strength: 70, '~strength': '0,100', auraK: 55, core: 45 }, 3340, 40],
      ['math', { op: 'multiply' }, 3120, 40],
      ['blend', { mode: 'screen', opacity: 100 }, 3560, 40],
      ['surface', { name: 'Veins of Light', ground: 'colour' }, 3780, 40]],
    wires: [[19, 1, 18, 1], [1, 1, 20, 1], [20, 1, 18, 2], [1, 1, 18, 3], [18, 1, 17, 'kind'], [21, 1, 17, 'scale'],
      [22, 1, 17, 'angle'], [23, 1, 17, 'variant'], [17, 3, 24, 1], [24, 1, 26, 1], [26, 1, 25, 1], [17, 3, 25, 2],
      [10, 9, 25, 3], [9, 1, 25, 4], [28, 1, 27, 1], [2, 1, 29, 1], [29, 1, 27, 2], [2, 1, 27, 3], [27, 1, 25, 'weave'],
      [3, 1, 25, 'nodes'], [4, 1, 25, 'loops'], [5, 1, 25, 'style'],
      [6, 1, 25, 'order'], [8, 1, 25, 'pulses'], [30, 1, 25, 'even'],
      [31, 1, 25, 'hubs'], [32, 1, 25, 'wander'], [33, 1, 25, 'width'],
      [34, 1, 25, 'pads'], [35, 1, 25, 'bus'], [36, 1, 25, 'variant'], [17, 1, 37, 1],
      [11, 1, 38, 1], [37, 1, 38, 2], [12, 1, 39, 1], [37, 1, 39, 2], [25, 6, 40, 1], [41, 1, 40, 'at'], [38, 1, 42, 1],
      [39, 1, 42, 2], [40, 1, 42, 3], [42, 1, 43, 1], [13, 1, 43, 2], [25, 1, 43, 3], [43, 1, 44, 1], [15, 1, 44, 2], [25, 4, 44, 3], [25, 1, 45, 1],
      [46, 1, 45, 'outHi'], [25, 7, 47, 1], [48, 1, 47, 'outHi'], [17, 2, 49, 1], [45, 1, 49, 2], [49, 1, 50, 1],
      [47, 1, 50, 2], [44, 1, 51, 1], [50, 1, 51, 2], [25, 1, 52, 1], [25, 4, 52, 2], [52, 1, 51, 3], [9, 1, 51, 7], [13, 1, 53, 1], [14, 1, 53, 2],
      [51, 1, 54, 1], [53, 1, 54, 2], [25, 2, 54, 3], [25, 2, 55, 1], [25, 4, 55, 2], [55, 1, 56, 1], [25, 5, 56, 2], [56, 1, 57, 1], [57, 1, 58, 1],
      [56, 1, 59, 1], [58, 1, 59, 2], [51, 2, 60, 1], [9, 2, 61, 1], [60, 1, 62, 1], [61, 1, 62, 2], [54, 1, 63, 1], [59, 1, 63, 2], [14, 1, 63, 3],
      [62, 1, 64, 1], [7, 1, 64, 2], [64, 1, 63, 'strength'], [63, 1, 65, 1], [16, 1, 65, 2], [25, 5, 65, 3], [65, 1, 66, 1]] },

  drapery: { label: 'Drapery', nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['hue', { slot: '1', name: 'Warp Hue' }, 40, 560],
      ['hue', { slot: '2', name: 'Weft Hue' }, 40, 640],
      ['hue', { slot: '3', name: 'Ground Hue' }, 40, 720],
      ['drape', { fabric: 39, '~fabric': '0,100', hang: 7, '~hang': '0,100', folds: 50, '~folds': '0,100', detail: 40, wrinkles: 50, '~wrinkles': '0,100' }, 320, 60],
      ['weavemaps', { fabric: 39, '~fabric': '0,100', size: 40, '~size': '25,400' }, 600, 60],
      ['gradmap', {}, 880, 40],
      ['detailnormals', { strength: 18 }, 880, 200],
      ['material', { relief: 100, gloss: 40, shine: 22, shadow: 55, occlusion: 60, ambient: 30, translucency: 15 }, 1160, 60],
      ['blend', { mode: 'normal', opacity: 100 }, 1440, 120],
      ['surface', { name: 'Drapery', ground: 'colour' }, 1720, 140]],
    wires: [[1, 1, 9, 'fabric'], [1, 1, 10, 'fabric'], [2, 1, 9, 'hang'], [3, 1, 9, 'folds'], [4, 1, 10, 'size'], [5, 1, 9, 'wrinkles'],
      [9, 3, 10, 1], [9, 4, 10, 2], [10, 3, 11, 1], [7, 1, 11, 2], [6, 1, 11, 3], [9, 2, 12, 1], [10, 1, 12, 2],
      [11, 1, 13, 1], [9, 1, 13, 2], [10, 2, 13, 3], [12, 1, 13, 10], [10, 4, 13, 'translucency'],
      [8, 1, 14, 1], [13, 1, 14, 2], [9, 6, 14, 3], [14, 1, 15, 1]] },

  liminal: { label: 'Liminal Spaces', div: 2,
    nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 150],
      ['knob', { slot: '3' }, 40, 260],
      ['knob', { slot: '4' }, 40, 370],
      ['knob', { slot: '5' }, 40, 480],
      ['knob', { slot: '6' }, 40, 590],
      ['knob', { slot: '7' }, 40, 700],
      ['knob', { slot: '8' }, 40, 810],
      ['camdial', {}, 40, 920],
      ['hue', { slot: '1', name: 'Wall Hue' }, 40, 1030],
      ['hue', { slot: '2', name: 'Floor Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Ceiling Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Accent Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Light Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Dark Hue' }, 40, 1580],
      ['roomcaster', {}, 260, 40],
      ['gradmap', { stops: 5, blend: 'bands' }, 480, 40],
      ['blend', { mode: 'multiply', opacity: 100 }, 700, 40],
      ['blend', { mode: 'normal', opacity: 85 }, 920, 40],
      ['gradmap', { stops: 2 }, 700, 150],
      ['maprange', { inLo: 0, inHi: 85, outLo: 6, outHi: 100 }, 480, 150],
      ['blend', { mode: 'multiply', opacity: 100 }, 1140, 40],
      ['maprange', { outLo: 0, outHi: 100 }, 480, 260],
      ['blend', { mode: 'multiply', opacity: 100 }, 1360, 40],
      ['blend', { mode: 'screen', opacity: 100 }, 1580, 40],
      ['glow', { radius: 18, aura: 70, strength: 60, auraK: 35, core: 50 }, 1800, 40],
      ['mix', { t: 18 }, 260, 150],
      ['maprange', { inLo: 15, inHi: 100, outLo: 0, outHi: 60, '~outHi': '0,100' }, 480, 370],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 40],
      ['grain', { size: 160, contrast: 120, kind: 33 }, 40, 1690],
      ['blend', { mode: 'overlay', opacity: 35, '~opacity': '0,80' }, 2240, 40],
      ['chroma', { amount: 10, '~amount': '0,30', angle: 0, edge: 30 }, 2460, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1800],
      ['surface', { name: 'Liminal Spaces', ground: 'colour' }, 2680, 40]],
    wires: [[1, 1, 16, 'reach'], [2, 1, 16, 'ceiling'], [3, 1, 16, 'width'],
      [4, 1, 16, 'lights'], [5, 1, 16, 'failing'], [8, 1, 16, 'strange'],
      [9, 1, 16, 1], [9, 2, 16, 2], [9, 3, 16, 3], [16, 1, 17, 1], [15, 1, 17, 2], [11, 1, 17, 3], [12, 1, 17, 4], [10, 1, 17, 5], [13, 1, 17, 6],
      [17, 1, 18, 1], [16, 4, 18, 2], [18, 1, 19, 1], [13, 1, 19, 2], [16, 6, 19, 3], [16, 3, 21, 1], [21, 1, 20, 1], [15, 1, 20, 2], [14, 1, 20, 3],
      [19, 1, 22, 1], [20, 1, 22, 2], [16, 7, 23, 1], [22, 1, 24, 1], [23, 1, 24, 2], [24, 1, 25, 1], [14, 1, 25, 2], [16, 5, 25, 3], [25, 1, 26, 1],
      [16, 5, 26, 2], [14, 1, 26, 3], [15, 1, 27, 1], [14, 1, 27, 2], [16, 2, 28, 1], [6, 1, 28, 'outHi'], [26, 1, 29, 1],
      [27, 1, 29, 2], [28, 1, 29, 3], [29, 1, 31, 1], [30, 1, 31, 2], [7, 1, 31, 'opacity'], [31, 1, 32, 1],
      [33, 1, 32, 'amount'], [32, 1, 34, 1]] },
  windsea: { label: 'Windward Sea', div: 2, v: 5,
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
      ['hue', { slot: '2', name: 'Sea Hue' }, 40, 1140],
      ['hue', { slot: '3', name: 'Deep Sea Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Foam Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Island Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Sun Hue' }, 40, 1580],
      ['maprange', { outLo: 0, outHi: 100 }, 480, 40],
      ['random', { lo: 0, hi: 100 }, 40, 1690],
      ['maprange', { inLo: 50, inHi: 100, outLo: 0, outHi: 45 }, 260, 40],
      ['maprange', { inLo: 0, inHi: 50, outLo: 55, outHi: 100 }, 260, 150],
      ['maprange', { inLo: 76, inHi: 96, outLo: 0, outHi: 100 }, 700, 40],
      ['gradient', { shape: 'linear', angle: 90 }, 40, 1800],
      ['threshold', { at: 45, '~at': '62,30', soft: 0 }, 260, 260],
      ['levels', { lo: 45, '~lo': '62,30', hi: 100, gamma: 50 }, 260, 370],
      ['gradmap', { stops: 3 }, 480, 150],
      ['mix', { t: 45 }, 260, 480],
      ['mix', { t: 70 }, 260, 590],
      ['math', { op: 'sine' }, 260, 700],
      ['dial', {}, 40, 1910],
      ['number', { value: 100 }, 40, 2020],
      ['math', { op: 'min' }, 260, 810],
      ['maprange', { outLo: 62, outHi: 30 }, 260, 920],
      ['math', { op: 'multiply' }, 480, 260],
      ['number', { value: 12 }, 40, 2130],
      ['math', { op: 'subtract' }, 480, 370],
      ['math', { op: 'multiply' }, 700, 150],
      ['math', { op: 'subtract' }, 920, 40],
      ['number', { value: 4 }, 40, 2240],
      ['math', { op: 'subtract' }, 1140, 40],
      ['ellipse', { size: 9, height: 100, soft: 1 }, 1360, 40],
      ['ellipse', { size: 16, height: 100, soft: 1, rings: 1, line: 6 }, 1360, 150],
      ['blend', { mode: 'normal', opacity: 100 }, 1580, 40],
      ['mix', { t: 40 }, 260, 1030],
      ['blend', { mode: 'normal', opacity: 70 }, 1800, 40],
      ['maprange', { inLo: 30, inHi: 45, outLo: 100, outHi: 0 }, 480, 480],
      ['maprange', { outLo: 50, outHi: 18 }, 260, 1140],
      ['maprange', { outLo: 62, outHi: 30 }, 260, 1250],
      ['threshold', { at: 18, soft: 4 }, 700, 260],
      ['threshold', { at: 75, soft: 25 }, 700, 370],
      ['math', { op: 'multiply' }, 920, 150],
      ['maprange', { inLo: 15, inHi: 100, outLo: 100, outHi: 30 }, 700, 480],
      ['math', { op: 'multiply' }, 1140, 150],
      ['scatter', { shape: 'dot', count: 40, '~count': '4,110', size: 30, '~size': '16,46', vary: 60, turn: 0, clump: 70, fade: 0, layers: 'largest', per: 'for the page' }, 1360, 260],
      ['maprange', { inLo: 0, inHi: 90, outLo: 3, outHi: 100 }, 700, 590],
      ['random', { lo: 0, hi: 100 }, 40, 2350],
      ['maprange', { inLo: 10, inHi: 90, outLo: 0, outHi: 100 }, 700, 700],
      ['math', { op: 'average' }, 920, 260],
      ['threshold', { at: 16, soft: 2 }, 700, 810],
      ['twirl', { angle: 120, '~angle': '0,220', radius: 30, '~radius': '18,50', x: 50, '~x': '10,90', y: 30, '~y': '15,40' }, 1800, 150],
      ['math', { op: 'multiply' }, 1580, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['random', { lo: 0, hi: 100 }, 40, 2570],
      ['random', { lo: 0, hi: 100 }, 40, 2680],
      ['twirl', { angle: -120, '~angle': '0,-220', radius: 26, '~radius': '14,44', x: 50, '~x': '10,90', y: 25, '~y': '10,40' }, 2020, 40],
      ['random', { lo: 0, hi: 100 }, 40, 2790],
      ['random', { lo: 0, hi: 100 }, 40, 2900],
      ['random', { lo: 0, hi: 100 }, 40, 3010],
      ['threshold', { at: 30, soft: 3 }, 2240, 40],
      ['math', { op: 'subtract' }, 480, 590],
      ['math', { op: 'multiply' }, 2460, 40],
      ['blur', { radius: 14 }, 2240, 150],
      ['mix', { t: 38 }, 260, 1360],
      ['mix', { t: 14 }, 260, 1470],
      ['material', { relief: 120, gloss: 10, shine: 0, shadow: 70, occlusion: 20, ambient: 30 }, 2460, 150],
      ['number', { value: 50 }, 40, 3120],
      ['posterize', { steps: 3, '~steps': '2,5' }, 2680, 40],
      ['gradmap', { stops: 3, blend: 'bands' }, 3120, 40],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 2900, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 3340, 40],
      ['perlin', { scale: 7, '~scale': '4,12', details: 3, contrast: 50 }, 260, 1580],
      ['random', { lo: 0, hi: 100 }, 40, 3230],
      ['maprange', { outLo: 0, outHi: 40, '~outHi': '0,100' }, 480, 700],
      ['math', { op: 'subtract' }, 700, 920],
      ['threshold', { at: 1, soft: 0 }, 920, 370],
      ['math', { op: 'subtract' }, 480, 810],
      ['math', { op: 'multiply' }, 1140, 260],
      ['blur', { radius: 8 }, 1360, 370],
      ['mix', { t: 45 }, 260, 1690],
      ['mix', { t: 40 }, 260, 1800],
      ['material', { relief: 140, gloss: 10, shine: 0, shadow: 70, occlusion: 20, ambient: 30 }, 1580, 260],
      ['number', { value: 50 }, 40, 3340],
      ['posterize', { steps: 3, '~steps': '2,5' }, 1800, 260],
      ['gradmap', { stops: 3, blend: 'bands' }, 2240, 260],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 2020, 150],
      ['blend', { mode: 'normal', opacity: 18 }, 2460, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 3560, 40],
      ['gradmap', { stops: 3 }, 480, 920],
      ['mix', { t: 45 }, 260, 1910],
      ['maprange', { inLo: 0, inHi: 100, outLo: 6, outHi: 100 }, 480, 1030],
      ['perlin', { scale: 4, '~scale': '2,7', details: 3, contrast: 50 }, 40, 3450],
      ['threshold', { at: 58, soft: 10 }, 260, 2020],
      ['scatter', { shape: 'dot', count: 160, '~count': '20,420', size: 9, '~size': '1,18', vary: 70, turn: 0, clump: 55, fade: 0, per: 'for the page' }, 920, 480],
      ['math', { op: 'multiply' }, 480, 1140],
      ['maprange', { outLo: 100, outHi: 40 }, 480, 1250],
      ['math', { op: 'multiply' }, 700, 1030],
      ['scale', { scale: 100, stretch: 55, cx: 50, cy: 100, edges: 'repeat' }, 1140, 370],
      ['warp', { amount: 18 }, 1360, 480],
      ['perlin', { scale: 10, details: 3 }, 40, 3560],
      ['scatter', { shape: 'dash', count: 60, '~count': '0,180', size: 22, '~size': '2,40', vary: 60, turn: 3, clump: 30, fade: 0, per: 'for the page' }, 1360, 590],
      ['maprange', { outLo: 0, outHi: 45 }, 920, 590],
      ['math', { op: 'add' }, 1140, 480],
      ['warp', { amount: 25 }, 1580, 370],
      ['perlin', { scale: 6, details: 3 }, 40, 3670],
      ['threshold', { at: 40, soft: 6 }, 1580, 480],
      ['blend', { mode: 'normal', opacity: 90 }, 1800, 370],
      ['threshold', { at: 40, soft: 6 }, 1800, 480],
      ['blend', { mode: 'normal', opacity: 100 }, 2020, 260],
      ['ellipse', { size: 40, height: 100, soft: 30 }, 480, 1360],
      ['scatter', { shape: 'dash', count: 60, '~count': '20,140', size: 6, vary: 60, turn: 4, clump: 0, fade: 0, per: 'for the page' }, 920, 700],
      ['math', { op: 'multiply' }, 700, 1140],
      ['mix', { t: 30 }, 260, 2130],
      ['blend', { mode: 'normal', opacity: 100 }, 2240, 370],
      ['blend', { mode: 'normal', opacity: 100 }, 3780, 40],
      ['maprange', { inLo: 0, inHi: 12, outLo: 55, outHi: 0 }, 480, 1470],
      ['mix', { t: 55 }, 260, 2240],
      ['math', { op: 'multiply' }, 700, 1250],
      ['blend', { mode: 'normal', opacity: 100 }, 4000, 40],
      ['mix', { t: 18 }, 260, 2350],
      ['maprange', { outLo: 100, outHi: 55 }, 480, 1580],
      ['math', { op: 'multiply' }, 920, 810],
      ['blend', { mode: 'normal', opacity: 84 }, 4220, 40],
      ['streamers', { shape: 0, count: 5, '~count': '0,11', strands: 3, length: 50, '~length': '25,60', curl: 50, '~curl': '25,85', width: 100, twist: 30, depth: 60, horizon: 45, '~horizon': '62,30' }, 1360, 700],
      ['random', { lo: 0, hi: 100 }, 40, 3780],
      ['maprange', { outLo: 19, outHi: 31 }, 260, 2460],
      ['random', { lo: 0, hi: 100 }, 40, 3890],
      ['threshold', { at: 50, soft: 0 }, 260, 2570],
      ['number', { value: 50 }, 40, 4000],
      ['math', { op: 'multiply' }, 480, 1690],
      ['math', { op: 'add' }, 700, 1360],
      ['maprange', { outLo: 0, outHi: 30 }, 920, 920],
      ['math', { op: 'add' }, 1140, 590],
      ['random', { lo: 0, hi: 100 }, 40, 4110],
      ['random', { lo: 0, hi: 100 }, 40, 4220],
      ['posterize', { steps: 3, '~steps': '2,5' }, 1580, 590],
      ['gradmap', { stops: 3, blend: 'bands' }, 2020, 370],
      ['maprange', { inLo: 20, inHi: 85, outLo: 0, outHi: 100 }, 1800, 590],
      ['mix', { t: 30 }, 260, 2680],
      ['mix', { t: 9 }, 260, 2790],
      ['invert', {}, 1580, 700],
      ['mix', { t: 22 }, 260, 2900],
      ['blend', { mode: 'normal', opacity: 50 }, 2240, 480],
      ['blend', { mode: 'normal', opacity: 96 }, 4440, 40],
      ['surface', { name: 'Windward Sea', ground: 'colour' }, 4660, 40],
      ['fairy', { chance: 18, size: 100, y0: 35, y1: 70 }, 4550, 160]],
    wires: [[17, 1, 16, 1], [2, 1, 18, 1], [18, 1, 16, 'outLo'], [2, 1, 19, 1], [19, 1, 16, 'outHi'], [16, 1, 20, 1],
      [21, 1, 22, 1], [1, 1, 22, 'at'], [21, 1, 23, 1], [1, 1, 23, 'lo'], [21, 1, 24, 1], [10, 1, 24, 2],
      [10, 1, 25, 1], [13, 1, 25, 2], [25, 1, 24, 3], [10, 1, 26, 1], [13, 1, 26, 2], [26, 1, 24, 4], [9, 1, 27, 1], [28, 2, 30, 1], [29, 1, 30, 2],
      [1, 1, 31, 1], [30, 1, 32, 1], [30, 1, 32, 2], [31, 1, 34, 1], [33, 1, 34, 2], [32, 1, 35, 1], [34, 1, 35, 2], [31, 1, 36, 1], [35, 1, 36, 2],
      [36, 1, 38, 1], [37, 1, 38, 2], [27, 1, 39, 'x'], [38, 1, 39, 'y'], [27, 1, 40, 'x'],
      [38, 1, 40, 'y'], [24, 1, 41, 1], [15, 1, 41, 2], [39, 1, 41, 3], [15, 1, 42, 1], [13, 1, 42, 2], [41, 1, 43, 1], [42, 1, 43, 2],
      [40, 1, 43, 3], [21, 1, 44, 1], [1, 1, 45, 1], [45, 1, 44, 'inLo'], [1, 1, 46, 1], [46, 1, 44, 'inHi'],
      [44, 1, 47, 1], [44, 1, 48, 1], [47, 1, 49, 1], [48, 1, 49, 2], [44, 1, 50, 1], [50, 1, 51, 1], [49, 1, 51, 2], [51, 1, 52, 2], [16, 1, 53, 1],
      [53, 1, 52, 'count'], [16, 1, 55, 1], [54, 1, 56, 1], [55, 1, 56, 2], [56, 1, 52, 'size'], [44, 1, 57, 1],
      [52, 2, 59, 1], [57, 1, 59, 2], [59, 1, 58, 1], [3, 1, 58, 'angle'], [60, 1, 58, 'radius'],
      [61, 1, 58, 'x'], [62, 1, 58, 'y'], [58, 1, 63, 1], [3, 1, 63, 'angle'],
      [64, 1, 63, 'radius'], [65, 1, 63, 'x'], [66, 1, 63, 'y'], [63, 1, 67, 1], [29, 1, 68, 1],
      [22, 1, 68, 2], [67, 1, 69, 1], [68, 1, 69, 2], [63, 1, 70, 1], [10, 1, 71, 1], [13, 1, 71, 2], [13, 1, 72, 1], [10, 1, 72, 2], [74, 1, 73, 1],
      [70, 1, 73, 2], [9, 1, 73, 7], [73, 2, 75, 1], [8, 1, 75, 'steps'], [75, 1, 77, 1], [77, 1, 76, 1], [71, 1, 76, 2],
      [72, 1, 76, 3], [13, 1, 76, 4], [43, 1, 78, 1], [76, 1, 78, 2], [69, 1, 78, 3], [80, 1, 79, 'scale'], [79, 1, 81, 1],
      [7, 1, 81, 'outHi'], [81, 1, 82, 1], [44, 1, 82, 2], [82, 1, 83, 1], [29, 1, 84, 1], [22, 1, 84, 2], [83, 1, 85, 1],
      [84, 1, 85, 2], [85, 1, 86, 1], [14, 1, 87, 1], [12, 1, 87, 2], [14, 1, 88, 1], [15, 1, 88, 2], [90, 1, 89, 1], [86, 1, 89, 2], [9, 1, 89, 7],
      [89, 2, 91, 1], [8, 1, 91, 'steps'], [91, 1, 93, 1], [93, 1, 92, 1], [87, 1, 92, 2], [14, 1, 92, 3], [88, 1, 92, 4],
      [92, 1, 94, 1], [10, 1, 94, 2], [78, 1, 95, 1], [94, 1, 95, 2], [85, 1, 95, 3], [23, 1, 96, 1], [11, 1, 97, 1], [10, 1, 97, 2], [97, 1, 96, 2],
      [11, 1, 96, 3], [12, 1, 96, 4], [23, 1, 98, 1], [99, 1, 100, 1], [22, 1, 102, 1], [100, 1, 102, 2], [23, 1, 103, 1], [102, 1, 104, 1], [103, 1, 104, 2],
      [104, 1, 101, 2], [5, 1, 101, 'count'], [98, 1, 101, 'size'], [101, 1, 105, 1], [105, 1, 106, 1],
      [107, 1, 106, 2], [22, 1, 108, 2], [20, 1, 109, 1], [4, 1, 110, 1], [109, 1, 110, 2], [110, 1, 108, 'count'],
      [98, 1, 108, 'size'], [108, 1, 111, 1], [112, 1, 111, 2], [106, 1, 113, 1], [96, 1, 114, 1], [13, 1, 114, 2], [113, 1, 114, 3],
      [111, 1, 115, 1], [114, 1, 116, 1], [13, 1, 116, 2], [115, 1, 116, 3], [27, 1, 117, 'x'], [117, 1, 119, 1], [22, 1, 119, 2],
      [119, 1, 118, 2], [4, 1, 118, 'count'], [15, 1, 120, 1], [13, 1, 120, 2], [116, 1, 121, 1], [120, 1, 121, 2], [118, 1, 121, 3],
      [95, 1, 122, 1], [121, 1, 122, 2], [22, 1, 122, 3], [23, 1, 123, 1], [10, 1, 124, 1], [13, 1, 124, 2], [123, 1, 125, 1], [22, 1, 125, 2],
      [122, 1, 126, 1], [124, 1, 126, 2], [125, 1, 126, 3], [12, 1, 127, 1], [13, 1, 127, 2], [22, 1, 128, 1], [20, 1, 129, 1], [128, 1, 129, 2],
      [126, 1, 130, 1], [127, 1, 130, 2], [129, 1, 130, 3], [132, 1, 133, 1], [134, 1, 135, 1], [135, 1, 137, 1], [136, 1, 137, 2], [133, 1, 138, 1],
      [137, 1, 138, 2], [138, 1, 131, 2], [9, 1, 131, 3], [20, 1, 139, 1], [6, 1, 140, 1], [139, 1, 140, 2], [140, 1, 131, 'count'],
      [1, 1, 131, 'horizon'], [141, 1, 131, 'length'], [142, 1, 131, 'curl'],
      [131, 2, 143, 1], [8, 1, 143, 'steps'], [143, 1, 145, 1], [145, 1, 144, 1], [13, 1, 146, 1], [10, 1, 146, 2], [146, 1, 144, 2],
      [13, 1, 147, 1], [10, 1, 147, 2], [147, 1, 144, 3], [13, 1, 144, 4], [131, 3, 148, 1], [13, 1, 149, 1], [12, 1, 149, 2], [144, 1, 150, 1],
      [149, 1, 150, 2], [148, 1, 150, 3], [130, 1, 151, 1], [150, 1, 151, 2], [131, 1, 151, 3], [151, 1, 153, 1], [153, 1, 152, 1]] },
  inkscroll: { label: 'Sunrise Scroll', div: 2, v: 5,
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
      ['hue', { slot: '3', name: 'Sky Hue' }, 40, 1250],
      ['hue', { slot: '4', name: 'Mountain Hue' }, 40, 1360],
      ['hue', { slot: '5', name: 'Blossom Hue' }, 40, 1470],
      ['hue', { slot: '6', name: 'Sun Hue' }, 40, 1580],
      ['gradient', { shape: 'linear', angle: 90 }, 40, 1690],
      ['coldpress', {}, 260, 40],
      ['gradient', { shape: 'radial' }, 40, 1800],
      ['maprange', { inLo: 35, inHi: 100, outLo: 0, outHi: 70, '~outHi': '0,100' }, 260, 150],
      ['mix', { t: 38 }, 260, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 480, 40],
      ['maprange', { inLo: 0, inHi: 26, outLo: 100, outHi: 0 }, 260, 370],
      ['warp', { amount: 10 }, 480, 150],
      ['perlin', { scale: 8, details: 3 }, 40, 1910],
      ['blend', { mode: 'normal', opacity: 85 }, 700, 40],
      ['math', { op: 'sine' }, 260, 480],
      ['dial', {}, 40, 2020],
      ['number', { value: 100 }, 40, 2130],
      ['math', { op: 'min' }, 260, 590],
      ['number', { value: 48 }, 40, 2240],
      ['math', { op: 'multiply' }, 480, 260],
      ['number', { value: 34 }, 40, 2350],
      ['math', { op: 'multiply' }, 700, 150],
      ['math', { op: 'subtract' }, 920, 40],
      ['ellipse', { size: 12, height: 100, soft: 1 }, 1140, 40],
      ['blend', { mode: 'normal', opacity: 92 }, 1360, 40],
      ['maprange', { inLo: 4, inHi: 14, outLo: 0, outHi: 100 }, 260, 700],
      ['maprange', { inLo: 30, inHi: 42, outLo: 100, outHi: 0 }, 260, 810],
      ['math', { op: 'multiply' }, 480, 370],
      ['scatter', { shape: 'dash', count: 8, '~count': '0,22', size: 40, '~size': '24,60', vary: 50, turn: 0, clump: 60, fade: 0, layers: 'largest', per: 'for the page' }, 700, 260],
      ['random', { lo: 0, hi: 100 }, 40, 2460],
      ['twirl', { angle: 120, '~angle': '60,200', radius: 12, '~radius': '6,18', x: 50, '~x': '15,85', y: 22, '~y': '12,30' }, 1360, 150],
      ['blur', { radius: 9 }, 920, 150],
      ['threshold', { at: 9, soft: 3 }, 1140, 150],
      ['random', { lo: 0, hi: 100 }, 40, 2570],
      ['random', { lo: 0, hi: 100 }, 40, 2680],
      ['random', { lo: 0, hi: 100 }, 40, 2790],
      ['random', { lo: 0, hi: 100 }, 40, 2900],
      ['threshold', { at: 40, soft: 2 }, 1580, 40],
      ['blur', { radius: 8 }, 1800, 40],
      ['mix', { t: 30 }, 260, 920],
      ['mix', { t: 8 }, 260, 1030],
      ['material', { relief: 110, gloss: 0, shine: 0, shadow: 55, occlusion: 20, ambient: 35 }, 2020, 40],
      ['number', { value: 50 }, 40, 3010],
      ['posterize', { steps: 3, '~steps': '2,5' }, 2240, 40],
      ['gradmap', { stops: 3, blend: 'bands' }, 2680, 40],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 2460, 40],
      ['blend', { mode: 'normal', opacity: 100 }, 2900, 40],
      ['edges', { strength: 80 }, 1800, 150],
      ['perlin', { scale: 5, details: 2, contrast: 40 }, 40, 3120],
      ['maprange', { outLo: 25, outHi: 100 }, 260, 1140],
      ['blur', { radius: 2, '~radius': '0.3,2.0' }, 2240, 150],
      ['math', { op: 'multiply' }, 2020, 150],
      ['threshold', { at: 14, soft: 4 }, 2460, 150],
      ['motionblur', { length: 40, angle: 0 }, 260, 1250],
      ['perlin', { scale: 60, details: 2, contrast: 70 }, 40, 3230],
      ['threshold', { at: 28, soft: 10 }, 480, 480],
      ['math', { op: 'multiply' }, 2680, 150],
      ['blend', { mode: 'normal', opacity: 65 }, 3120, 40],
      ['mix', { t: 50 }, 260, 1360],
      ['maprange', { inLo: 8, inHi: 50, outLo: 100, outHi: 0 }, 260, 1470],
      ['curve', { shape: 'noise', amount: 50, count: 3, low: 0, high: 100, variation: 0 }, 260, 1580],
      ['curve', { shape: 'noise', amount: 50, count: 12, low: 0, high: 100, variation: 7 }, 260, 1690],
      ['random', { lo: 0, hi: 99 }, 40, 3340],
      ['random', { lo: 0, hi: 99 }, 40, 3450],
      ['curveops', { op: 'blend', amount: 30 }, 480, 590],
      ['profile', { shape: 'linear', angle: 0 }, 700, 370],
      ['number', { value: 92 }, 40, 3560],
      ['math', { op: 'multiply' }, 920, 260],
      ['perlin', { scale: 30, details: 3, contrast: 40 }, 40, 3670],
      ['maprange', { outLo: 0, outHi: 6 }, 260, 1800],
      ['math', { op: 'add' }, 1140, 260],
      ['invert', {}, 1800, 260],
      ['math', { op: 'difference' }, 1360, 260],
      ['math', { op: 'add' }, 1580, 150],
      ['math', { op: 'multiply' }, 2020, 260],
      ['maprange', { outLo: 0, outHi: 80, '~outHi': '35,100' }, 2240, 260],
      ['math', { op: 'subtract' }, 2460, 260],
      ['threshold', { at: 1, soft: 0 }, 2680, 260],
      ['maprange', { inLo: 30, inHi: 50, outLo: 100, outHi: 0, '~inLo': '46,10' }, 260, 1910],
      ['mix', { t: 24 }, 480, 700],
      ['blur', { radius: 10 }, 2900, 150],
      ['perlin', { scale: 6, details: 4 }, 40, 3780],
      ['maprange', { outLo: 0, outHi: 22 }, 260, 2020],
      ['math', { op: 'add' }, 3120, 150],
      ['mix', { t: 30 }, 700, 480],
      ['mix', { t: 30 }, 700, 590],
      ['material', { relief: 130, gloss: 0, shine: 0, shadow: 55, occlusion: 20, ambient: 35 }, 3340, 40],
      ['posterize', { steps: 3, '~steps': '2,5' }, 3560, 40],
      ['gradmap', { stops: 3, blend: 'bands' }, 4000, 40],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 3780, 40],
      ['math', { op: 'multiply' }, 2900, 260],
      ['blend', { mode: 'normal', opacity: 100 }, 4220, 40],
      ['mix', { t: 40 }, 260, 2130],
      ['edges', { strength: 80 }, 2900, 370],
      ['perlin', { scale: 5, details: 2, contrast: 40 }, 40, 3890],
      ['maprange', { outLo: 25, outHi: 100 }, 260, 2240],
      ['blur', { radius: 2, '~radius': '0.4,2.7' }, 3340, 150],
      ['math', { op: 'multiply' }, 3120, 260],
      ['threshold', { at: 14, soft: 4 }, 3560, 150],
      ['motionblur', { length: 40, angle: 0 }, 260, 2350],
      ['perlin', { scale: 60, details: 2, contrast: 70 }, 40, 4000],
      ['threshold', { at: 28, soft: 10 }, 480, 810],
      ['math', { op: 'multiply' }, 3780, 150],
      ['blend', { mode: 'normal', opacity: 35 }, 4440, 40],
      ['maprange', { inLo: 20, inHi: 62, outLo: 100, outHi: 0 }, 260, 2460],
      ['curve', { shape: 'noise', amount: 50, count: 4, low: 0, high: 100, variation: 13 }, 260, 2570],
      ['curve', { shape: 'noise', amount: 50, count: 16, low: 0, high: 100, variation: 20 }, 260, 2680],
      ['random', { lo: 0, hi: 99 }, 40, 4110],
      ['random', { lo: 0, hi: 99 }, 40, 4220],
      ['curveops', { op: 'blend', amount: 30 }, 480, 920],
      ['profile', { shape: 'linear', angle: 0 }, 700, 700],
      ['math', { op: 'multiply' }, 920, 370],
      ['perlin', { scale: 30, details: 3, contrast: 40 }, 40, 4330],
      ['maprange', { outLo: 0, outHi: 6 }, 260, 2790],
      ['math', { op: 'add' }, 1140, 370],
      ['invert', {}, 1800, 370],
      ['math', { op: 'difference' }, 1360, 370],
      ['math', { op: 'add' }, 1580, 260],
      ['math', { op: 'multiply' }, 2020, 370],
      ['maprange', { outLo: 0, outHi: 80, '~outHi': '35,100' }, 2240, 370],
      ['math', { op: 'subtract' }, 2460, 370],
      ['threshold', { at: 1, soft: 0 }, 2680, 370],
      ['maprange', { inLo: 42, inHi: 62, outLo: 100, outHi: 0, '~inLo': '58,22' }, 260, 2900],
      ['mix', { t: 42 }, 480, 1030],
      ['blur', { radius: 14 }, 2900, 480],
      ['perlin', { scale: 6, details: 4 }, 40, 4440],
      ['maprange', { outLo: 0, outHi: 22 }, 260, 3010],
      ['math', { op: 'add' }, 3120, 370],
      ['mix', { t: 30 }, 700, 810],
      ['mix', { t: 30 }, 700, 920],
      ['material', { relief: 130, gloss: 0, shine: 0, shadow: 55, occlusion: 20, ambient: 35 }, 3340, 260],
      ['posterize', { steps: 3, '~steps': '2,5' }, 3560, 260],
      ['gradmap', { stops: 3, blend: 'bands' }, 4000, 150],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 3780, 260],
      ['math', { op: 'multiply' }, 2900, 590],
      ['blend', { mode: 'normal', opacity: 100 }, 4660, 40],
      ['mix', { t: 58 }, 260, 3120],
      ['edges', { strength: 80 }, 2900, 700],
      ['perlin', { scale: 5, details: 2, contrast: 40 }, 40, 4550],
      ['maprange', { outLo: 25, outHi: 100 }, 260, 3230],
      ['blur', { radius: 2, '~radius': '0.5,3.8' }, 3340, 370],
      ['math', { op: 'multiply' }, 3120, 480],
      ['threshold', { at: 14, soft: 4 }, 3560, 370],
      ['motionblur', { length: 40, angle: 0 }, 260, 3340],
      ['perlin', { scale: 60, details: 2, contrast: 70 }, 40, 4660],
      ['threshold', { at: 28, soft: 10 }, 480, 1140],
      ['math', { op: 'multiply' }, 3780, 370],
      ['blend', { mode: 'normal', opacity: 55 }, 4880, 40],
      ['maprange', { inLo: 36, inHi: 76, outLo: 100, outHi: 0 }, 260, 3450],
      ['curve', { shape: 'noise', amount: 50, count: 4, low: 0, high: 100, variation: 26 }, 260, 3560],
      ['curve', { shape: 'noise', amount: 50, count: 16, low: 0, high: 100, variation: 33 }, 260, 3670],
      ['random', { lo: 0, hi: 99 }, 40, 4770],
      ['random', { lo: 0, hi: 99 }, 40, 4880],
      ['curveops', { op: 'blend', amount: 22 }, 480, 1250],
      ['profile', { shape: 'linear', angle: 0 }, 700, 1030],
      ['math', { op: 'multiply' }, 920, 480],
      ['perlin', { scale: 30, details: 3, contrast: 40 }, 40, 4990],
      ['maprange', { outLo: 0, outHi: 6 }, 260, 3780],
      ['math', { op: 'add' }, 1140, 480],
      ['maprange', { outLo: 0, outHi: 80, '~outHi': '35,100' }, 1360, 480],
      ['math', { op: 'subtract' }, 1580, 370],
      ['threshold', { at: 1, soft: 0 }, 1800, 480],
      ['maprange', { inLo: 56, inHi: 76, outLo: 100, outHi: 0, '~inLo': '72,36' }, 260, 3890],
      ['mix', { t: 62 }, 480, 1360],
      ['blur', { radius: 18 }, 2020, 480],
      ['perlin', { scale: 6, details: 4 }, 40, 5100],
      ['maprange', { outLo: 0, outHi: 22 }, 260, 4000],
      ['math', { op: 'add' }, 2240, 480],
      ['mix', { t: 30 }, 700, 1140],
      ['mix', { t: 30 }, 700, 1250],
      ['material', { relief: 130, gloss: 0, shine: 0, shadow: 55, occlusion: 20, ambient: 35 }, 2460, 480],
      ['posterize', { steps: 3, '~steps': '2,5' }, 2680, 480],
      ['gradmap', { stops: 3, blend: 'bands' }, 3120, 590],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 2900, 810],
      ['math', { op: 'multiply' }, 2020, 590],
      ['blend', { mode: 'normal', opacity: 100 }, 5100, 40],
      ['mix', { t: 76 }, 260, 4110],
      ['edges', { strength: 80 }, 2020, 700],
      ['perlin', { scale: 5, details: 2, contrast: 40 }, 40, 5210],
      ['maprange', { outLo: 25, outHi: 100 }, 260, 4220],
      ['blur', { radius: 2, '~radius': '0.7,5.0' }, 2460, 590],
      ['math', { op: 'multiply' }, 2240, 590],
      ['threshold', { at: 14, soft: 4 }, 2680, 590],
      ['motionblur', { length: 40, angle: 0 }, 260, 4330],
      ['perlin', { scale: 60, details: 2, contrast: 70 }, 40, 5320],
      ['threshold', { at: 28, soft: 10 }, 480, 1470],
      ['math', { op: 'multiply' }, 2900, 920],
      ['blend', { mode: 'normal', opacity: 75 }, 5320, 40],
      ['maprange', { inLo: 56, inHi: 100, outLo: 100, outHi: 0 }, 260, 4440],
      ['curve', { shape: 'noise', amount: 50, count: 3, low: 0, high: 100, variation: 39 }, 260, 4550],
      ['curve', { shape: 'noise', amount: 50, count: 12, low: 0, high: 100, variation: 46 }, 260, 4660],
      ['random', { lo: 0, hi: 99 }, 40, 5430],
      ['random', { lo: 0, hi: 99 }, 40, 5540],
      ['curveops', { op: 'blend', amount: 22 }, 480, 1580],
      ['profile', { shape: 'linear', angle: 0 }, 700, 1360],
      ['math', { op: 'multiply' }, 920, 590],
      ['perlin', { scale: 30, details: 3, contrast: 40 }, 40, 5650],
      ['maprange', { outLo: 0, outHi: 6 }, 260, 4770],
      ['math', { op: 'add' }, 1140, 590],
      ['maprange', { outLo: 0, outHi: 80, '~outHi': '35,100' }, 1360, 590],
      ['math', { op: 'subtract' }, 1580, 480],
      ['threshold', { at: 1, soft: 0 }, 1800, 590],
      ['maprange', { inLo: 80, inHi: 100, outLo: 100, outHi: 0, '~inLo': '96,60' }, 260, 4880],
      ['mix', { t: 84 }, 480, 1690],
      ['blur', { radius: 22 }, 2020, 810],
      ['perlin', { scale: 6, details: 4 }, 40, 5760],
      ['maprange', { outLo: 0, outHi: 22 }, 260, 4990],
      ['math', { op: 'add' }, 2240, 700],
      ['mix', { t: 30 }, 700, 1470],
      ['mix', { t: 30 }, 700, 1580],
      ['material', { relief: 130, gloss: 0, shine: 0, shadow: 55, occlusion: 20, ambient: 35 }, 2460, 700],
      ['posterize', { steps: 3, '~steps': '2,5' }, 2680, 700],
      ['gradmap', { stops: 3, blend: 'bands' }, 3120, 700],
      ['maprange', { inLo: 15, inHi: 75, outLo: 0, outHi: 100 }, 2900, 1030],
      ['math', { op: 'multiply' }, 2020, 920],
      ['blend', { mode: 'normal', opacity: 100 }, 5540, 40],
      ['mix', { t: 94 }, 260, 5100],
      ['edges', { strength: 80 }, 2020, 1030],
      ['perlin', { scale: 5, details: 2, contrast: 40 }, 40, 5870],
      ['maprange', { outLo: 25, outHi: 100 }, 260, 5210],
      ['blur', { radius: 2, '~radius': '0.8,6.1' }, 2460, 810],
      ['math', { op: 'multiply' }, 2240, 810],
      ['threshold', { at: 14, soft: 4 }, 2680, 810],
      ['motionblur', { length: 40, angle: 0 }, 260, 5320],
      ['perlin', { scale: 60, details: 2, contrast: 70 }, 40, 5980],
      ['threshold', { at: 28, soft: 10 }, 480, 1800],
      ['math', { op: 'multiply' }, 2900, 1140],
      ['blend', { mode: 'normal', opacity: 92 }, 5760, 40],
      ['bloom', { species: 60.42, part: 40, sheet: 100, stage: 55, jitter: 60, lit: 0, variant: 3 }, 260, 5430],
      ['scatter', { shape: 'picture', ground: 'black is clear', count: 24, '~count': '0,90', size: 20, '~size': '14,28', vary: 45, turn: 100, clump: 40, fade: 0, layers: 'last thrown', per: 'for the page', sheet: 'a sheet of 16' }, 480, 1910],
      ['blend', { mode: 'normal', opacity: 100 }, 5980, 40],
      ['blend', { mode: 'multiply', opacity: 14 }, 6200, 40],
      ['surface', { name: 'Sunrise Scroll', ground: 'colour' }, 6420, 40],
      ['knob', { slot: '9' }, 40, 6100],
      ['scrolllands', { land: 0, amount: 70, scale: 100, variant: 0 }, 5540, 480],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 700],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 810],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 920],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 1030],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 1140],
      ['blend', { mode: 'normal', opacity: 100 }, 5760, 1250]],
    wires: [[9, 1, 17, 1], [18, 1, 19, 1], [7, 1, 19, 'outHi'], [10, 1, 20, 1], [11, 1, 20, 2], [10, 1, 21, 1], [20, 1, 21, 2],
      [19, 1, 21, 3], [16, 1, 22, 1], [22, 1, 23, 1], [24, 1, 23, 2], [21, 1, 25, 1], [12, 1, 25, 2], [23, 1, 25, 3], [9, 1, 26, 1], [27, 2, 29, 1],
      [28, 1, 29, 2], [29, 1, 31, 1], [29, 1, 31, 2], [31, 1, 33, 1], [32, 1, 33, 2], [30, 1, 34, 1], [33, 1, 34, 2], [26, 1, 35, 'x'],
      [34, 1, 35, 'y'], [25, 1, 36, 1], [15, 1, 36, 2], [35, 1, 36, 3], [16, 1, 37, 1], [16, 1, 38, 1], [37, 1, 39, 1], [38, 1, 39, 2],
      [39, 1, 40, 2], [5, 1, 40, 'count'], [41, 1, 40, 'size'], [40, 1, 43, 1], [43, 1, 44, 1], [44, 1, 42, 1],
      [45, 1, 42, 'angle'], [46, 1, 42, 'radius'], [47, 1, 42, 'x'],
      [48, 1, 42, 'y'], [42, 1, 49, 1], [49, 1, 50, 1], [10, 1, 51, 1], [12, 1, 51, 2], [10, 1, 52, 1], [12, 1, 52, 2], [54, 1, 53, 1],
      [50, 1, 53, 2], [9, 1, 53, 7], [53, 2, 55, 1], [8, 1, 55, 'steps'], [55, 1, 57, 1], [57, 1, 56, 1], [51, 1, 56, 2],
      [52, 1, 56, 3], [10, 1, 56, 4], [36, 1, 58, 1], [56, 1, 58, 2], [49, 1, 58, 3], [49, 1, 59, 1], [60, 1, 61, 1], [59, 1, 63, 1], [61, 1, 63, 2],
      [63, 1, 62, 1], [3, 1, 62, 'radius'], [62, 1, 64, 1], [66, 1, 65, 1], [65, 1, 67, 1], [64, 1, 68, 1], [67, 1, 68, 2], [58, 1, 69, 1],
      [11, 1, 69, 2], [68, 1, 69, 3], [11, 1, 70, 1], [13, 1, 70, 2], [4, 1, 70, 3], [16, 1, 71, 1], [74, 1, 72, 'variation'],
      [75, 1, 73, 'variation'], [72, 1, 76, 1], [73, 1, 76, 2], [76, 1, 77, 1], [77, 1, 79, 1], [78, 1, 79, 2], [80, 1, 81, 1],
      [79, 1, 82, 1], [81, 1, 82, 2], [82, 1, 84, 1], [54, 1, 84, 2], [84, 1, 85, 1], [84, 1, 85, 2], [85, 1, 83, 1], [83, 1, 86, 1], [83, 1, 86, 2],
      [86, 1, 87, 1], [1, 1, 87, 'outHi'], [87, 1, 88, 1], [71, 1, 88, 2], [88, 1, 89, 1], [16, 1, 90, 1],
      [2, 1, 90, 'inLo'], [10, 1, 91, 1], [70, 1, 91, 2], [89, 1, 92, 1], [93, 1, 94, 1], [92, 1, 95, 1], [94, 1, 95, 2],
      [91, 1, 96, 1], [11, 1, 96, 2], [91, 1, 97, 1], [10, 1, 97, 2], [54, 1, 98, 1], [95, 1, 98, 2], [9, 1, 98, 7], [98, 2, 99, 1],
      [8, 1, 99, 'steps'], [99, 1, 101, 1], [101, 1, 100, 1], [96, 1, 100, 2], [91, 1, 100, 3], [97, 1, 100, 4], [89, 1, 102, 1],
      [90, 1, 102, 2], [69, 1, 103, 1], [100, 1, 103, 2], [102, 1, 103, 3], [10, 1, 104, 1], [11, 1, 104, 2], [89, 1, 105, 1], [106, 1, 107, 1],
      [105, 1, 109, 1], [107, 1, 109, 2], [109, 1, 108, 1], [3, 1, 108, 'radius'], [108, 1, 110, 1], [112, 1, 111, 1], [111, 1, 113, 1],
      [110, 1, 114, 1], [113, 1, 114, 2], [103, 1, 115, 1], [104, 1, 115, 2], [114, 1, 115, 3], [16, 1, 116, 1],
      [119, 1, 117, 'variation'], [120, 1, 118, 'variation'], [117, 1, 121, 1], [118, 1, 121, 2], [121, 1, 122, 1],
      [122, 1, 123, 1], [78, 1, 123, 2], [124, 1, 125, 1], [123, 1, 126, 1], [125, 1, 126, 2], [126, 1, 128, 1], [54, 1, 128, 2], [128, 1, 129, 1],
      [128, 1, 129, 2], [129, 1, 127, 1], [127, 1, 130, 1], [127, 1, 130, 2], [130, 1, 131, 1], [1, 1, 131, 'outHi'], [131, 1, 132, 1],
      [116, 1, 132, 2], [132, 1, 133, 1], [16, 1, 134, 1], [2, 1, 134, 'inLo'], [10, 1, 135, 1], [70, 1, 135, 2], [133, 1, 136, 1],
      [137, 1, 138, 1], [136, 1, 139, 1], [138, 1, 139, 2], [135, 1, 140, 1], [11, 1, 140, 2], [135, 1, 141, 1], [10, 1, 141, 2], [54, 1, 142, 1],
      [139, 1, 142, 2], [9, 1, 142, 7], [142, 2, 143, 1], [8, 1, 143, 'steps'], [143, 1, 145, 1], [145, 1, 144, 1], [140, 1, 144, 2],
      [135, 1, 144, 3], [141, 1, 144, 4], [133, 1, 146, 1], [134, 1, 146, 2], [115, 1, 147, 1], [144, 1, 147, 2], [146, 1, 147, 3], [10, 1, 148, 1],
      [11, 1, 148, 2], [133, 1, 149, 1], [150, 1, 151, 1], [149, 1, 153, 1], [151, 1, 153, 2], [153, 1, 152, 1], [3, 1, 152, 'radius'],
      [152, 1, 154, 1], [156, 1, 155, 1], [155, 1, 157, 1], [154, 1, 158, 1], [157, 1, 158, 2], [147, 1, 159, 1], [148, 1, 159, 2], [158, 1, 159, 3],
      [16, 1, 160, 1], [163, 1, 161, 'variation'], [164, 1, 162, 'variation'], [161, 1, 165, 1], [162, 1, 165, 2],
      [165, 1, 166, 1], [166, 1, 167, 1], [78, 1, 167, 2], [168, 1, 169, 1], [167, 1, 170, 1], [169, 1, 170, 2], [170, 1, 171, 1],
      [1, 1, 171, 'outHi'], [171, 1, 172, 1], [160, 1, 172, 2], [172, 1, 173, 1], [16, 1, 174, 1],
      [2, 1, 174, 'inLo'], [10, 1, 175, 1], [70, 1, 175, 2], [173, 1, 176, 1], [177, 1, 178, 1], [176, 1, 179, 1], [178, 1, 179, 2],
      [175, 1, 180, 1], [11, 1, 180, 2], [175, 1, 181, 1], [10, 1, 181, 2], [54, 1, 182, 1], [179, 1, 182, 2], [9, 1, 182, 7], [182, 2, 183, 1],
      [8, 1, 183, 'steps'], [183, 1, 185, 1], [185, 1, 184, 1], [180, 1, 184, 2], [175, 1, 184, 3], [181, 1, 184, 4], [173, 1, 186, 1],
      [174, 1, 186, 2], [159, 1, 187, 1], [184, 1, 187, 2], [186, 1, 187, 3], [10, 1, 188, 1], [11, 1, 188, 2], [173, 1, 189, 1], [190, 1, 191, 1],
      [189, 1, 193, 1], [191, 1, 193, 2], [193, 1, 192, 1], [3, 1, 192, 'radius'], [192, 1, 194, 1], [196, 1, 195, 1], [195, 1, 197, 1],
      [194, 1, 198, 1], [197, 1, 198, 2], [187, 1, 199, 1], [188, 1, 199, 2], [198, 1, 199, 3], [16, 1, 200, 1],
      [203, 1, 201, 'variation'], [204, 1, 202, 'variation'], [201, 1, 205, 1], [202, 1, 205, 2], [205, 1, 206, 1],
      [206, 1, 207, 1], [78, 1, 207, 2], [208, 1, 209, 1], [207, 1, 210, 1], [209, 1, 210, 2], [210, 1, 211, 1], [1, 1, 211, 'outHi'],
      [211, 1, 212, 1], [200, 1, 212, 2], [212, 1, 213, 1], [16, 1, 214, 1], [2, 1, 214, 'inLo'], [10, 1, 215, 1], [70, 1, 215, 2],
      [213, 1, 216, 1], [217, 1, 218, 1], [216, 1, 219, 1], [218, 1, 219, 2], [215, 1, 220, 1], [11, 1, 220, 2], [215, 1, 221, 1], [10, 1, 221, 2],
      [54, 1, 222, 1], [219, 1, 222, 2], [9, 1, 222, 7], [222, 2, 223, 1], [8, 1, 223, 'steps'], [223, 1, 225, 1], [225, 1, 224, 1],
      [220, 1, 224, 2], [215, 1, 224, 3], [221, 1, 224, 4], [213, 1, 226, 1], [214, 1, 226, 2], [199, 1, 227, 1], [224, 1, 227, 2], [226, 1, 227, 3],
      [10, 1, 228, 1], [11, 1, 228, 2], [213, 1, 229, 1], [230, 1, 231, 1], [229, 1, 233, 1], [231, 1, 233, 2], [233, 1, 232, 1],
      [3, 1, 232, 'radius'], [232, 1, 234, 1], [236, 1, 235, 1], [235, 1, 237, 1], [234, 1, 238, 1], [237, 1, 238, 2], [227, 1, 239, 1],
      [228, 1, 239, 2], [238, 1, 239, 3], [9, 1, 240, 1], [14, 1, 240, 2], [14, 1, 240, 3], [14, 1, 240, 4], [240, 1, 241, 1],
      [6, 1, 241, 'count'], [252, 1, 242, 1], [49, 1, 246, 1], [102, 1, 246, 2], [146, 1, 246, 3], [186, 1, 246, 4], [226, 1, 246, 5], [245, 1, 246, 'land'], [239, 1, 247, 1], [13, 1, 247, 2], [246, 2, 247, 3], [247, 1, 248, 1], [12, 1, 248, 2], [246, 3, 248, 3], [248, 1, 249, 1], [15, 1, 249, 2], [246, 5, 249, 3], [249, 1, 250, 1], [14, 1, 250, 2], [246, 6, 250, 3], [250, 1, 251, 1], [10, 1, 251, 2], [246, 4, 251, 3], [251, 1, 252, 1], [11, 1, 252, 2], [246, 1, 252, 3], [241, 4, 242, 2], [241, 1, 242, 3], [242, 1, 243, 1], [17, 1, 243, 2], [243, 1, 244, 1]] },
});

packIn('scenes');
