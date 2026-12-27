
/* ==== paintKit.js ==== */
const pkMix = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t);
const pkCss = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const pkPoly = (x, pts, fill) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.closePath(); x.fill(); };
const pkDisc = (x, X, Y, r, fill) => { if(!(r > 0)) return; x.fillStyle = fill; x.beginPath(); x.arc(X, Y, r, 0, Math.PI*2); x.fill(); };
const pkEll = (x, X, Y, rx, ry, fill) => { if(!(rx > 0 && ry > 0)) return; x.fillStyle = fill; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, Math.PI*2); x.fill(); };
const PK_WHITE = [255, 248, 232], PK_BLACK = [0, 0, 0];
const pkSub = R => { const b = (R()*4294967296) >>> 0, f = t => mulberry32((b ^ Math.imul(t, 0x9E3779B1)) >>> 0); f.b = b; pkNow = b; pkFace = 0; return f; };
let pkNow = 0, pkFace = 0;
function pkGlow(x, X, Y, r, col, a){ if(!(r > 0.5)) return; x.save(); x.globalCompositeOperation = 'screen'; const g = x.createRadialGradient(X, Y, 0, X, Y, r);
  g.addColorStop(0, pkCss(col, a)); g.addColorStop(1, pkCss(col, 0)); x.fillStyle = g; x.fillRect(X - r, Y - r, r*2, r*2); x.restore(); }







const pkShade = (x, pts, col, y0, y1, k = 0.14) => { const fi = ++pkFace; if(!(y1 - y0 > 2)) return pkPoly(x, pts, pkCss(col));
  const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, pkCss(pkMix(col, PK_WHITE, k*0.5))); g.addColorStop(0.62, pkCss(col)); g.addColorStop(1, pkCss(pkMix(col, PK_BLACK, k*1.2))); pkPoly(x, pts, g);
  if((y1 - y0) > 70) pkGrain(x, pts, col, fi); };




function pkGrain(x, pts, col, fi){
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for(const [a, b] of pts){ x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const w = x1 - x0, h = y1 - y0; if(w < 24 || h < 24) return;


  const R = mulberry32((pkNow ^ Math.imul(fi, 0x85EBCA77)) >>> 0), n = Math.min(90, Math.floor(w*h/1400));
  x.save(); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.clip();


  for(let q = 0; q < n; q++){ const cx = x0 + R()*w, cy = y0 + R()*h, r = Math.max(2, Math.min(w, h)*(0.015 + 0.035*R())), lt = R() < 0.5;
    x.fillStyle = pkCss(pkMix(col, lt ? PK_WHITE : PK_BLACK, 0.05 + 0.05*R()), 0.4); x.beginPath(); x.ellipse(cx, cy, r*(1 + R()), r*(0.5 + 0.4*R()), 0, 0, Math.PI*2); x.fill(); }
  x.strokeStyle = pkCss(pkMix(col, PK_BLACK, 0.12), 0.18); x.lineWidth = h*0.004; x.beginPath();
  for(let q = 0, m = Math.min(24, Math.floor(h/18)); q < m; q++){ const yy = y0 + R()*h, xa = x0 + R()*w*0.6; x.moveTo(xa, yy); x.lineTo(xa + w*(0.1 + 0.3*R()), yy + (R() - 0.5)*2); } x.stroke();
  x.restore(); }

const pkShadowWay = (c, h) => [-c.sd*h*0.42, h*0.07];
const pkCast = (x, X0, X1, Y, h, c, a = 0.22) => { const [dx, dy] = pkShadowWay(c, h); pkPoly(x, [[X0, Y], [X1, Y], [X1 + dx, Y + dy], [X0 + dx, Y + dy]], pkCss(pkMix(c.dark, PK_BLACK, 0.5), a)); };

const pkStreaks = (x, x0, top, w, ht, c, R, px, a = 0.16) => { if(ht < px(28) || w < px(6)) return;
  for(let k = 0, n = Math.min(14, 2 + Math.floor(w/px(9))); k < n; k++){ const sx = x0 + w*(0.04 + 0.92*R()), sy = top + ht*R()*0.7, len = ht*(0.06 + 0.22*R()), sw = Math.max(px(0.5), w*(0.005 + 0.012*R()));

    const g = x.createLinearGradient(0, sy, 0, sy + len); g.addColorStop(0, pkCss(c.dark, 0)); g.addColorStop(0.15, pkCss(c.dark, a*0.6)); g.addColorStop(1, pkCss(c.dark, 0)); x.fillStyle = g;
    x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + sw, sy); x.lineTo(sx + sw*0.75, sy + len); x.lineTo(sx + sw*0.25, sy + len); x.fill(); } };







function pkTreeForm(R){ return { wide: 0.78 + 0.5*R(), tall: 0.9 + 0.2*R(), lean: (R() - 0.5)*0.1, side: (R() - 0.5)*0.5, open: R(), age: R(), hue: R()*2 - 1, val: R()*2 - 1 }; }

function pkTreeTint(c, F){ const k = 1 + F.val*0.05, t = col => [Math.min(255, col[0]*k*(1 + F.hue*0.04)), Math.min(255, col[1]*k), Math.min(255, col[2]*k*(1 - F.hue*0.05))];
  return { ...c, dark: t(c.dark), body: t(c.body), lit: t(c.lit) }; }


function pkGrow(n, cx, cy, rx, ry, r0, R, F){ const lobes = [[cx, cy, r0]];
  for(let k = 1, tries = 0; k < n && tries < n*14; tries++){ const p = lobes[Math.floor(R()*lobes.length)], a = R()*Math.PI*2, r = r0*(0.5 + 0.5*R()), d = (p[2] + r)*(0.45 + 0.3*R());
    const X = p[0] + Math.cos(a)*d, Y = p[1] + Math.sin(a)*d*(ry/rx > 1 ? 1 : 0.85), u = (X - cx - F.side*rx*0.25)/rx, v = (Y - cy)/ry; if(u*u + v*v > 1) continue;
    lobes.push([X, Y, r]); k++; }
  return lobes; }


function pkLobes(x, lobes, c, R, cx, cy, rr, px){

  const lx = c.L[0], ly = c.L[1], rd = rr, big = px && rd > px(10), RLf = mulberry32((R()*4294967296) >>> 0); R();

  if(!big){
    for(const [X, Y, r] of lobes) pkDisc(x, X, Y, r, pkCss(c.dark));
    for(const [X, Y, r] of lobes) pkDisc(x, X + lx*r*0.22, Y + ly*r*0.22, r*0.78, pkCss(c.body));
    for(const [X, Y, r] of lobes){ const fx = (X - cx)/rr, fy = (Y - cy)/rr; if(fx*lx + fy*ly < 0.05) continue; pkDisc(x, X + lx*r*0.38, Y + ly*r*0.38, r*0.42, pkCss(c.lit)); }
    if(px && rd > px(6)) for(let q = 0; q < 3; q++){ const [X, Y, r] = lobes[Math.floor(R()*lobes.length)], a = Math.atan2(ly, lx) + (R() - 0.5)*1.2; pkDisc(x, X + Math.cos(a)*r*0.6, Y + Math.sin(a)*r*0.6, r*0.14, pkCss(pkMix(c.lit, PK_WHITE, 0.35))); }
    return; }



  const deep = pkMix(c.dark, PK_BLACK, 0.25);
  for(const [X, Y, r] of lobes){ pkDisc(x, X, Y, r*0.82, pkCss(c.dark)); for(let q = 0, n = 9; q < n; q++){ const a = q/n*Math.PI*2 + R()*0.5, d = r*(0.72 + 0.12*R()); pkDisc(x, X + Math.cos(a)*d, Y + Math.sin(a)*d*0.9, r*(0.22 + 0.12*R()), pkCss(c.dark)); } }
  for(const [X, Y, r] of lobes) for(let q = 0; q < 11; q++){ const a = R()*Math.PI*2, d = r*0.62*Math.sqrt(R()), ox = X + lx*r*0.2 + Math.cos(a)*d, oy = Y + ly*r*0.2 + Math.sin(a)*d;
    pkDisc(x, ox, oy, r*(0.14 + 0.12*R()), pkCss(c.body)); }

  { let bx = 0, by = 0, bw = 0; for(const [X, Y, r] of lobes){ bx += X*r; by += Y*r; bw += r; } x.save(); x.beginPath(); for(const [X, Y, r] of lobes){ x.moveTo(X + r*0.84, Y); x.arc(X, Y, r*0.84, 0, Math.PI*2); } x.clip();
    pkEll(x, bx/bw - lx*rr*0.15, by/bw + rr*0.45, rr*0.85, rr*0.42, pkCss(pkMix(c.dark, PK_BLACK, 0.25), 0.45)); x.restore(); }
  for(const [X, Y, r] of lobes){ const fx = (X - cx)/rr, fy = (Y - cy)/rr, lt = fx*lx + fy*ly; if(lt < -0.2) continue;
    for(let q = 0; q < 9; q++){ const a = Math.atan2(ly, lx) + (R() - 0.5)*1.8, d = r*(0.3 + 0.5*R()); pkDisc(x, X + Math.cos(a)*d, Y + Math.sin(a)*d, r*(0.06 + 0.07*R()), pkCss(lt > 0.2 && R() < 0.4 ? pkMix(c.lit, PK_WHITE, 0.1) : c.lit)); } }

  for(let q = 0; q < 3; q++){ const [X, Y, r] = lobes[Math.floor(R()*lobes.length)], a = R()*Math.PI*2; pkDisc(x, X + Math.cos(a)*r*0.45, Y + Math.sin(a)*r*0.45, r*0.09, pkCss(deep, 0.8)); }
  if(c.air) for(let q = 0; q < 2; q++){ const [X, Y, r] = lobes[Math.floor(R()*lobes.length)], a = R()*Math.PI*2; pkDisc(x, X + Math.cos(a)*r*0.8, Y + Math.sin(a)*r*0.8, r*0.07, pkCss(c.air, 0.85)); }


  if(rd > px(34)){ const n = Math.min(rd > px(90) ? 720 : 320, Math.round(rd*rd/(px(5)*px(5))*0.35)), s0 = Math.max(px(1.1), rr*0.028)*(c.leaf || 1), R = RLf;
    for(let q = 0; q < n; q++){ const [X, Y, r] = lobes[Math.floor(R()*lobes.length)], a = R()*Math.PI*2, d = r*Math.sqrt(R())*0.92, lxp = X + Math.cos(a)*d, lyp = Y + Math.sin(a)*d, f = ((lxp - cx)*lx + (lyp - cy)*ly)/rr + (R() - 0.5)*0.3;
      const col = f > 0.3 ? pkMix(c.lit, PK_WHITE, 0.08*R()) : f > -0.15 ? c.body : c.dark, s = s0*(0.7 + 0.6*R()); x.fillStyle = pkCss(col, 0.8); x.beginPath(); x.ellipse(lxp, lyp, s, s*(c.leafW || 0.45), R()*Math.PI, 0, Math.PI*2); x.fill(); } }
}


function pkLimb(x, x0, y0, x1, y1, w0, col, px, bend = 0.15){ const mx = (x0 + x1)/2 + (y1 - y0)*bend, my = (y0 + y1)/2 - (x1 - x0)*bend*0.4, w = Math.max(px(0.5), w0);
  if(w < px(2)){ x.strokeStyle = pkCss(col); x.lineCap = 'round'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my, x1, y1); x.stroke(); return; }
  const q = t => [(1 - t)*(1 - t)*x0 + 2*(1 - t)*t*mx + t*t*x1, (1 - t)*(1 - t)*y0 + 2*(1 - t)*t*my + t*t*y1], L = [], Rt = [];
  for(let k = 0; k <= 8; k++){ const t = k/8, [a, b] = q(t), [a1, b1] = q(Math.min(1, t + 0.02)), [a0, b0] = q(Math.max(0, t - 0.02)), d = Math.hypot(a1 - a0, b1 - b0) || 1, nx = -(b1 - b0)/d, ny = (a1 - a0)/d, hw = w*(1 - 0.55*t)/2;
    L.push([a + nx*hw, b + ny*hw]); Rt.push([a - nx*hw, b - ny*hw]); }
  pkPoly(x, [...L, ...Rt.reverse()], pkCss(col)); pkDisc(x, x0, y0, w/2, pkCss(col)); pkDisc(x, x1, y1, w*0.45/2, pkCss(col)); }

function pkBark(x, X, Y, top, wd, lean, kind, c, R, px){ if(wd < px(5)) return; const w = wd/2, at = u => X + lean*u, dk = pkMix(c.trunk, PK_BLACK, 0.4), lt = pkMix(c.trunk, PK_WHITE, 0.22);
  if(kind === 'birch'){ for(let k = 0, n = Math.round(top/(w*0.9)); k < n; k++){ const u = 0.06 + 0.9*R(), y = Y - top*u, bx = at(u) + (R() - 0.5)*w*0.6, len = w*(0.3 + 0.6*R()); x.fillStyle = pkCss(PK_BLACK, 0.55); x.fillRect(bx - len/2, y, len, Math.max(px(0.5), w*0.08)); }
    x.fillStyle = pkCss(PK_BLACK, 0.5); x.beginPath(); x.moveTo(X - w*1.6, Y); x.lineTo(X - w*0.9, Y - top*0.08); x.lineTo(X + w*0.9, Y - top*0.1); x.lineTo(X + w*1.6, Y); x.fill(); return; }
  x.lineCap = 'round';
  if(kind === 'pine'){ for(let k = 0, n = Math.round(top/(w*0.7)); k < n; k++){ const u = R()*0.9, y = Y - top*u, bx = at(u) + (R() - 0.5)*w*1.2; x.strokeStyle = pkCss(R() < 0.5 ? dk : lt, 0.6); x.lineWidth = Math.max(px(0.4), w*0.08); x.beginPath(); x.moveTo(bx - w*0.25, y); x.lineTo(bx + w*0.25, y + w*0.05); x.stroke(); } return; }
  const n = kind === 'poplar' ? 3 : 6;
  for(let k = 0; k < n; k++){ const o = (k/(n - 1) - 0.5)*w*1.4 + (R() - 0.5)*w*0.15, u0 = R()*0.3, u1 = 0.5 + 0.5*R(); x.strokeStyle = pkCss(dk, kind === 'poplar' ? 0.35 : 0.55); x.lineWidth = Math.max(px(0.4), w*0.07);
    x.beginPath(); x.moveTo(at(u0) + o, Y - top*u0); x.quadraticCurveTo(at((u0 + u1)/2) + o + (R() - 0.5)*w*0.3, Y - top*(u0 + u1)/2, at(u1) + o, Y - top*u1); x.stroke(); }
  if(kind === 'poplar'){ for(let k = 0; k < 3; k++){ const u = 0.2 + 0.6*R(), bx = at(u) + (R() - 0.5)*w; x.fillStyle = pkCss(dk, 0.6); x.beginPath(); x.moveTo(bx, Y - top*u - w*0.3); x.lineTo(bx + w*0.25, Y - top*u); x.lineTo(bx, Y - top*u + w*0.3); x.lineTo(bx - w*0.25, Y - top*u); x.fill(); } } }





function pkConifer(x, X, Y, h, c, R, F, o, px, small, sub){
  const rnd = (a, b) => a + (b - a)*R(), sd = c.sd, lean = F.lean*h*0.3, bare = h*o.bare, top = Y - h, n = small ? Math.min(5, o.n) : o.n, axis = u => X + lean*u;

  const tw = h*0.035*(0.8 + 0.4*F.age); if(tw < px(1.2)){ x.strokeStyle = pkCss(c.trunk); x.lineCap = 'round'; x.lineWidth = Math.max(px(0.6), tw); x.beginPath(); x.moveTo(X, Y); x.lineTo(axis(0.7), Y - h*0.7); x.stroke(); }
  else { pkPoly(x, [[X - tw*(small ? 0.5 : 1.5), Y + tw*0.2], [X - tw*0.5, Y - bare*0.6], [axis(0.85) - tw*0.08, Y - h*0.85], [axis(0.85) + tw*0.08, Y - h*0.85], [X + tw*0.5, Y - bare*0.6], [X + tw*(small ? 0.5 : 1.5), Y + tw*0.2]], pkCss(c.trunk));
    pkPoly(x, [[X + sd*tw*0.1, Y], [axis(0.85), Y - h*0.85], [X + sd*tw*0.5, Y - bare*0.6], [X + sd*tw*1.2, Y]], pkCss(pkMix(c.trunk, PK_WHITE, 0.15))); }
  if(!small && h > px(60)) pkBark(x, X, Y, bare + h*0.08, tw*1.3, lean*(bare/h), o.bark || 'spruce', c, sub(6), px);

  if(!small && F.age > 0.6){ const R = sub(7), rnd = (a, b) => a + (b - a)*R(); x.strokeStyle = pkCss(pkMix(c.trunk, PK_BLACK, 0.25), 0.8); x.lineWidth = Math.max(px(0.4), h*0.006); for(let k = 0; k < 4; k++){ const u = rnd(0.25, 1)*bare/h, s = R() < 0.5 ? -1 : 1, yy = Y - h*u, len = h*o.bw*rnd(0.3, 0.7);
    x.beginPath(); x.moveTo(axis(u), yy); x.lineTo(axis(u) + s*len, yy + len*0.25*o.droop); x.stroke(); } }
  const span = h*(1 - o.spire) - bare, th = span/n*1.5;
  for(let t = 0; t < n; t++){ const u = t/n, yt = Y - bare - span*u - th*0.15, env = h*o.bw*F.wide*Math.pow(1 - u*0.92, 0.95 + 0.3*F.age)*(o.round ? 1 - Math.pow(u, 3)*0.4 : 1);
    const ax = axis((Y - yt)/h), wl = env*rnd(0.78, 1.15)*(R() < 0.1 ? 0.45 : 1)*(1 - F.side*0.3), wr = env*rnd(0.78, 1.15)*(R() < 0.1 ? 0.45 : 1)*(1 + F.side*0.3);
    for(const [s, wd] of [[-1, wl], [1, wr]]){ const dr = wd*o.droop*rnd(0.35, 0.55), tipX = ax + s*wd, tipY = yt + dr, up = th*o.lift;


      const P = [[ax, yt - th*0.55]], Q = [];
      for(let k = 1; k <= 5; k++){ const v = k/5; P.push([ax + s*wd*v, yt - th*0.55*(1 - v) + dr*Math.pow(v, 1.6) - th*0.12*Math.sin(Math.PI*v)]); }
      P.push([tipX + s*wd*0.04, tipY - up]);
      for(let k = 5; k >= 0; k--){ const v = k/5, rag = !small && k % 2 ? th*0.18 : 0; Q.push([ax + s*wd*v*0.97, yt + th*0.35*(1 - v) + dr*Math.pow(v, 1.3) + th*0.12 + rag]); }
      pkPoly(x, [...P, ...Q], pkCss(c.dark));

      const lit = s === sd, T = P.map(([a, b], k) => [a, b + th*(0.3 + 0.35*k/P.length)]);
      pkPoly(x, [...P.slice(0, -1), ...T.slice(0, -1).reverse()], pkCss(lit ? c.body : pkMix(c.body, c.dark, 0.25)));
      if(lit && !small) pkPoly(x, [...P.slice(1, -1), ...P.slice(1, -1).reverse().map(([a, b], k, A) => [a, b + th*(0.1 + 0.3*(A.length - k)/A.length)])], pkCss(c.lit, 0.85));
      else if(!small) pkPoly(x, [...P.slice(3, -1), ...P.slice(3, -1).reverse().map(([a, b]) => [a, b + th*0.07])], pkCss(pkMix(c.body, c.lit, 0.35), 0.8));

      if(!small && h > px(80)){ const R = sub(16 + t*2 + (s > 0 ? 1 : 0)), rnd = (a, b) => a + (b - a)*R(), wdd = wd; x.lineCap = 'round'; x.lineWidth = Math.max(px(0.4), h*0.0035);
        for(let k = 0, m = Math.round(wdd/px(3)); k < m; k++){ const v = 0.15 + 0.85*R(), bx = ax + s*wd*v, by = yt + th*0.35*(1 - v) + dr*Math.pow(v, 1.3) + th*0.1, len = th*rnd(0.15, 0.35);
          x.strokeStyle = pkCss(R() < 0.6 ? pkMix(c.dark, PK_BLACK, 0.2) : c.body, 0.8); x.beginPath(); x.moveTo(bx, by - len*0.3); x.lineTo(bx + s*len*0.2, by + len*0.7); x.stroke(); }
        for(let k = 0, m = Math.round(wdd/px(5)); k < m; k++){ const v = 0.2 + 0.8*R(), [bx, by] = P[Math.min(P.length - 2, Math.round(v*5))], len = th*rnd(0.12, 0.25);
          x.strokeStyle = pkCss(lit ? (R() < 0.5 ? c.lit : pkMix(c.lit, PK_WHITE, 0.15)) : c.body, 0.85); x.beginPath(); x.moveTo(bx, by + th*0.08); x.lineTo(bx + s*len*0.6, by - len*0.4); x.stroke(); } } } }

  const sy = Y - bare - span + th*0.3, sw = h*o.bw*0.16*F.wide; x.strokeStyle = pkCss(c.dark); x.lineCap = 'round'; x.lineWidth = Math.max(px(0.5), h*0.01); x.beginPath(); x.moveTo(axis((Y - sy)/h), sy); x.lineTo(axis(1), top); x.stroke();
  for(const f of [0.35, 0.7]){ const yy = sy + (top - sy)*f, ax = axis((Y - yy)/h), ww = sw*(1.1 - f*0.8); pkPoly(x, [[ax, yy - th*0.25], [ax + ww, yy + th*0.12], [ax, yy + th*0.05], [ax - ww, yy + th*0.12]], pkCss(c.dark));
    pkPoly(x, [[ax, yy - th*0.25], [ax + sd*ww, yy + th*0.1], [ax, yy + th*0.02]], pkCss(c.body)); } }

const pkTreeFoot = (x, X, Y, h, c) => { const [dx, dy] = pkShadowWay(c, h*0.3); pkEll(x, X + dx*0.5, Y + dy*0.3, h*0.26 + Math.abs(dx)*0.3, h*0.055 + Math.abs(dy)*0.25, pkCss(c.dark, 0.3)); };
function pkTree(x, X, Y, h, c0, kind, R0, px){

  const sub = pkSub(R0), R = sub(1), RL = sub(2), F = pkTreeForm(sub(5)), c = pkTreeTint(c0, F), sd = c.sd, rnd = (a, b) => a + (b - a)*R(), small = h < px(7);
  h *= F.tall; const nR = R();
  const trunk = (top, wd, lean = 0, bark = kind) => { if(wd < px(2.5)){ x.strokeStyle = pkCss(c.trunk); x.lineWidth = Math.max(px(0.6), wd); x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + lean, Y - top); x.stroke(); return; }

    const w = wd/2, tk = c.trunk, dk = pkMix(tk, PK_BLACK, 0.35), lt = pkMix(tk, PK_WHITE, 0.18);
    pkPoly(x, [[X - w*2, Y + w*0.2], [X - w, Y - w*1.6], [X + lean - w*0.75, Y - top], [X + lean + w*0.75, Y - top], [X + w, Y - w*1.6], [X + w*2, Y + w*0.2]], pkCss(dk));
    pkPoly(x, [[X + sd*w*0.1, Y + w*0.2], [X + sd*w*0.2 + lean*0.05, Y - w*1.6], [X + lean + sd*w*0.15, Y - top], [X + lean + sd*w*0.75, Y - top], [X + sd*w, Y - w*1.6], [X + sd*w*1.8, Y + w*0.2]], pkCss(lt));
    pkDisc(x, X + lean, Y - top, w*0.75, pkCss(dk)); pkBark(x, X, Y, top, wd, lean, bark, c, sub(6), px); };
  if(!small) pkTreeFoot(x, X, Y, h*F.wide, c);

  if(kind === 'spruce'){ pkConifer(x, X, Y, h, c, R, F, { bw: rnd(0.2, 0.3), n: 8 + Math.floor(R()*5), droop: 0.55, lift: 0.22, spire: 0.07, bare: rnd(0.03, 0.08) + F.age*0.06, bark: 'spruce' }, px, small, sub); return; }
  if(kind === 'pine' && F.age < 0.35){
    pkConifer(x, X, Y, h, c, R, F, { bw: rnd(0.2, 0.28), n: 5 + Math.floor(R()*3), droop: 0.1, lift: 0.25, spire: 0.1, bare: rnd(0.08, 0.15), bark: 'pine' }, px, small, sub); return; }
  if(kind === 'pine'){


    const lean = h*F.lean*0.9, top = h*rnd(0.84, 0.9); trunk(top, h*0.045, lean, 'pine');
    if(!small && h > px(40)){ const R = sub(7), rnd = (a, b) => a + (b - a)*R(); x.strokeStyle = pkCss(pkMix(c.trunk, PK_BLACK, 0.2), 0.8); x.lineWidth = Math.max(px(0.4), h*0.008); for(let k = 0; k < 3; k++){ const u = rnd(0.25, 0.8), s = R() < 0.5 ? -1 : 1, yy = Y - top*u; x.beginPath(); x.moveTo(X + lean*u, yy); x.lineTo(X + lean*u + s*h*rnd(0.03, 0.07), yy - h*0.01); x.stroke(); } }


    const cw = h*0.26*F.wide, nc = small ? 2 : 3 + Math.floor(nR*3), clumps = []; let s0 = R() < 0.5 ? -1 : 1;
    for(let q = 0; q < nc; q++){ const u = q/(nc - 1 || 1), last = q === nc - 1, ty = Y - h*(0.64 + 0.27*u + rnd(-0.02, 0.02)), at = Math.min(top, Y - ty + h*rnd(0.02, 0.06)), ax = X + lean*at/top;
      const out = last ? rnd(-0.1, 0.1)*cw : s0*cw*(0.6 - 0.3*u)*rnd(0.7, 1.15) + F.side*cw*0.3, w = cw*(0.95 - 0.35*u)*rnd(0.85, 1.15); s0 = -s0; clumps.push([ax + out, ty, w, ax, Y - at]); }
    for(const [tx, ty, w, ax, ay] of clumps){ if(!small) pkLimb(x, ax, ay, tx, ty + h*0.012, h*0.026, c.trunk, px, (tx - ax)/(Math.abs(tx - ax) + 1e-6)*0.12);
      const lobes = pkGrow(small ? 2 : 6 + Math.floor(R()*3), tx, ty, w, h*0.07, w*0.34, R, F); x.save(); x.translate(0, ty); x.scale(1, 0.62 - F.age*0.12); x.translate(0, -ty);
      pkLobes(x, lobes, { ...c, leaf: 0.8, leafW: 0.22 }, RL, tx, ty, w, px); x.restore(); }
    return; }
  if(kind === 'poplar'){

    const lean = F.lean*h*0.2; trunk(h*0.22, h*0.04, lean*0.2, 'poplar');
    if(!small){ const R = sub(7), rnd = (a, b) => a + (b - a)*R(); for(let k = 0; k < 3; k++) pkLimb(x, X + lean*0.2, Y - h*0.2, X + lean*0.6 + rnd(-1, 1)*h*0.04, Y - h*rnd(0.45, 0.75), h*0.02, c.trunk, px, 0.02); }
    const cx = X + lean*0.6, cy = Y - h*0.58, lobes = [];

    for(let q = 0, m = small ? 4 : 10; q < m; q++){ const u = q/(m - 1), r = h*(0.1 - 0.055*u)*Math.min(1.15, F.wide), yy = Y - h*(0.24 + 0.68*u);
      lobes.push(...pkGrow(small ? 1 : 2, cx + rnd(-1, 1)*h*0.015, yy, r*1.1, r*0.8, r, R, F)); }
    pkLobes(x, lobes, { ...c, leaf: 0.7 }, RL, cx, cy, h*0.4, px); return; }
  if(kind === 'birch'){


    const lean = F.lean*h*0.5, tw = h*0.032, tp = h*0.68, pale = pkMix(c.lit, PK_WHITE, 0.55);
    x.strokeStyle = pkCss(pale); x.lineCap = 'round'; x.lineWidth = Math.max(px(0.6), tw); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + lean*0.2 + rnd(-1, 1)*h*0.02, Y - tp*0.5, X + lean, Y - tp); x.stroke();
    if(!small) pkBark(x, X, Y, tp*0.8, tw, lean*0.8, 'birch', c, sub(6), px);
    const cx = X + lean, cy = Y - h*0.58, lobes = pkGrow(small ? 3 : 12, cx, cy, h*0.18*F.wide, h*0.33, h*0.085, R, F);
    if(!small) for(const [lx2, ly2] of lobes.slice(1, 5)) pkLimb(x, X + lean*0.6, Y - h*0.55, lx2, ly2, h*0.012, pale, px, 0.2);
    pkLobes(x, lobes, { ...c, leaf: 0.7, air: c.air || pkMix(c.lit, PK_WHITE, 0.3) }, RL, cx, cy, h*0.25, px);
    if(h > px(60)){ const R = sub(9), rnd = (a, b) => a + (b - a)*R(); x.strokeStyle = pkCss(c.body, 0.7); x.lineWidth = Math.max(px(0.4), h*0.004); for(let k = 0; k < 14; k++){ const [lx2, ly2, r2] = lobes[Math.floor(R()*lobes.length)], ex = lx2 + rnd(-1, 1)*r2, ey = ly2 + r2*0.6; x.beginPath(); x.moveTo(ex, ey); x.quadraticCurveTo(ex + rnd(-1, 1)*r2*0.2, ey + r2*0.4, ex + rnd(-1, 1)*r2*0.3, ey + r2*rnd(0.5, 0.9)); x.stroke(); } }
    return; }


  const lean = F.lean*h*0.4, fork = h*rnd(0.36, 0.5); trunk(fork, h*0.06*(0.8 + 0.4*F.age), lean, 'broadleaf');
  const cx = X + lean + F.side*h*0.06, cy = Y - h*0.6, rr = h*0.34*F.wide, n = small ? 3 : 8 + Math.floor(nR*5);
  const lobes = pkGrow(n, cx, cy, rr*1.05, h*0.32, rr*0.46, R, F); if(!small) for(const s of [-1, 1]) lobes.push(...pkGrow(2, cx + s*rr*0.5, cy + h*0.12, rr*0.5, h*0.1, rr*0.36, R, F));
  if(!small){ const R = sub(7); for(const [lx2, ly2] of lobes.slice(1).sort((p, q) => q[1] - p[1]).slice(0, 2 + Math.floor(R()*2))) pkLimb(x, X + lean, Y - fork, lx2, ly2, h*0.045, c.trunk, px, (R() - 0.5)*0.4); }
  pkLobes(x, lobes, c, RL, cx, cy, rr, px);
}

function pkSpire(x, X, Y, hh, c, broken, R, px){
  const bw = hh*0.06; if(hh < 2) return;
  pkPoly(x, [[X - bw*1.8, Y + bw*0.4], [X - bw*1.2, Y - bw*1.6], [X + bw*1.2, Y - bw*1.6], [X + bw*1.8, Y + bw*0.4]], pkCss(c.dark));
  pkPoly(x, [[X - bw*1.2, Y - bw*1.6], [X - bw*1.2, Y - bw*1.9], [X + bw*1.2, Y - bw*1.9], [X + bw*1.2, Y - bw*1.6]], pkCss(c.lit));
  const tip = broken ? 0.55 + 0.2*R() : 1;
  pkPoly(x, [[X - bw, Y - bw*1.9], [X - bw*(1 - tip)*0.8, Y - hh*tip], [X + bw*(1 - tip)*0.3, Y - hh*tip*0.97], [X + bw, Y - bw*1.9]], pkCss(c.body));
  pkPoly(x, [[X + c.sd*bw*0.1, Y - bw*1.9], [X + c.sd*bw*(1 - tip)*0.5, Y - hh*tip], [X + c.sd*bw, Y - bw*1.9]], pkCss(c.lit));
  if(hh > px(20)){ x.fillStyle = pkCss(c.dark, 0.6); for(let q = 1; q < 4; q++){ const u = q/4*tip, wd = bw*(1 - u*0.9); x.fillRect(X - wd, Y - hh*u, wd*2, Math.max(px(0.5), hh*0.006)); } }
  if(!broken){ const ry = Y - hh*0.42, rw = bw*2.2; x.strokeStyle = pkCss(c.glow, 0.85); x.lineWidth = Math.max(px(0.6), hh*0.006); x.beginPath(); x.ellipse(X, ry, rw, rw*0.22, 0, 0, Math.PI*2); x.stroke();
    pkGlow(x, X, Y - hh, bw*4, c.glow, 0.6); }
}


function pkMonolith(x, X, Y, hh, c, count, R, px){
  const mw = hh*0.2, pl = mw*0.35; if(hh < 1.5) return; const sd = c.sd, tl = hh*0.06*(R() < 0.5 ? 1 : -1), top = Y - hh;
  pkCast(x, X - mw*1.4, X + mw*1.4, Y, hh*0.6, c, 0.2);
  for(const [k, w] of [[0, 1.45], [1, 1.25]]) pkShade(x, [[X - mw*w, Y - pl*k], [X - mw*w, Y - pl*(k + 1)], [X + mw*w, Y - pl*(k + 1)], [X + mw*w, Y - pl*k]], k ? c.body : c.dark, Y - pl*(k + 1), Y - pl*k);
  const b = Y - pl*2, face = [[X - mw, b], [X - mw*0.92, top + Math.max(0, tl)], [X + mw*0.92, top + Math.max(0, -tl)], [X + mw, b]];
  pkShade(x, face, c.body, top, b, 0.18);
  pkPoly(x, [[X + sd*mw, b], [X + sd*mw*0.92, top + Math.max(0, -sd*tl)], [X + sd*mw*1.3, top + mw*0.25 + Math.max(0, -sd*tl)], [X + sd*mw*1.38, b + mw*0.1]], pkCss(c.dark));
  pkPoly(x, [[X + sd*mw*0.78, b], [X + sd*mw*0.74, top + Math.max(0, -sd*tl) + mw*0.1], [X + sd*mw*0.92, top + Math.max(0, -sd*tl)], [X + sd*mw, b]], pkCss(c.lit));
  if(hh > px(10)){ const lx = X - sd*mw*0.3; x.fillStyle = pkCss(pkMix(c.glow, PK_WHITE, 0.4), 0.85); x.fillRect(lx - Math.max(px(0.4), mw*0.035), top + hh*0.12, Math.max(px(0.8), mw*0.07), (b - top)*0.82); pkGlow(x, lx, top + hh*0.5, mw*1.6, c.glow, 0.3); }
  if(hh > px(22)){ x.fillStyle = pkCss(c.dark, 0.5); for(let k = 1; k < 6; k++) x.fillRect(X - mw*0.92, top + (b - top)*k/6, mw*1.84, Math.max(px(0.4), hh*0.004));
    x.strokeStyle = pkCss(c.glow, 0.75); x.lineWidth = Math.max(px(0.4), mw*0.03); x.beginPath(); const gy = top + hh*0.07;
    for(let k = 0; k < 7; k++){ const gx = X - mw*0.6 + k*mw*0.2, t = Math.floor(R()*3); if(t === 0){ x.moveTo(gx, gy - mw*0.07); x.lineTo(gx, gy + mw*0.07); } else if(t === 1){ x.moveTo(gx - mw*0.06, gy + mw*0.07); x.lineTo(gx, gy - mw*0.07); x.lineTo(gx + mw*0.06, gy + mw*0.07); } else { x.moveTo(gx - mw*0.06, gy); x.lineTo(gx + mw*0.06, gy); } } x.stroke();
    pkStreaks(x, X - mw*0.9, top, mw*1.8, b - top, c, R, px, 0.1); }
}
function pkCrystals(x, X, Y, cs0, cols, c, n, R, px){
  for(let q = 0; q < n; q++){ const cs = cs0*(0.5 + R()), ang = (R() - 0.5)*0.9, ox = (R() - 0.5)*cs0*3, len = cs*(3 + 2*R()); if(cs < 1) continue;
    const tipX = X + ox + Math.sin(ang)*len, tipY = Y - Math.cos(ang)*len, nx = Math.cos(ang)*cs, ny = Math.sin(ang)*cs, sx = X + ox + Math.sin(ang)*len*0.75, sy = Y - Math.cos(ang)*len*0.75, cc = cols[q % cols.length];
    pkPoly(x, [[X + ox - nx, Y - ny], [sx - nx, sy - ny], [tipX, tipY], [sx + nx, sy + ny], [X + ox + nx, Y + ny]], pkCss(pkMix(cc, PK_BLACK, 0.4)));
    pkPoly(x, [[X + ox, Y], [sx, sy], [tipX, tipY], [sx + c.sd*nx, sy + c.sd*ny], [X + ox + c.sd*nx, Y + c.sd*ny]], pkCss(cc));
    pkPoly(x, [[sx, sy], [tipX, tipY], [sx + c.sd*nx*0.5, sy + c.sd*ny*0.5]], pkCss(pkMix(cc, PK_WHITE, 0.45)));
    pkGlow(x, tipX, tipY, cs*2, cc, 0.5); }
}


/* ==== texWhimsy.js ==== */
function buildMatterMap(){
  const bandAngle = Math.random()*Math.PI, bandOff = (Math.random()-0.5)*0.5;
  const bandWidth = 0.13 + Math.random()*0.12, bandStrength = 0.55 + Math.random()*0.35;
  const ca = Math.cos(bandAngle), sa = Math.sin(bandAngle);
  const clusters = [];
  const nc = 4 + Math.floor(Math.random()*4);
  for(let i = 0; i < nc; i++){
    const t = (Math.random()-0.5)*1.3, off = bandOff + (Math.random()-0.5)*bandWidth*1.8;
    clusters.push({ x: 0.5 + ca*t - sa*off, y: 0.5 + sa*t + ca*off, r: 0.035 + Math.random()*0.08, s: 0.5 + Math.random()*0.8 });
  }
  const grids = []; let amp = 1, maxA = 0;
  for(let o = 0; o < 6; o++){
    const f = 2.5*Math.pow(2, o), g = Math.max(2, Math.round(f) + 1);
    grids.push({ grid: makeNoiseGrid(g, g), g, f, amp }); maxA += amp; amp *= 0.55;
  }
  const noise = (u, v) => { let t = 0; for(const o of grids) t += sampleNoiseGrid(o.grid, o.g, o.g, u*o.f, v*o.f)*o.amp; return t/maxA; };
  const clusterAt = (u, v) => { let c = 0; for(const k of clusters){ const q = ((u-k.x)**2 + (v-k.y)**2)/(k.r*k.r); c += k.s*Math.exp(-q); } return c; };
  const density = (u, v) => {
    const across = -sa*(u-0.5) + ca*(v-0.5) - bandOff;
    const band = bandStrength*Math.exp(-(across*across)/(2*bandWidth*bandWidth));
    const n = noise(u, v);
    return Math.max(0, Math.min(1, (0.32*n + 0.45*band + 0.35*clusterAt(u, v))*(0.55 + 0.9*n) - 0.07));
  };
  return { density, clusterAt, noise, clusters };
}

function genAstralFog(w,h,amt,zoom,light,tint,form){
  amt = (amt==null?1:amt);
  const M = buildMatterMap();
  const neb = tint ? parseHex(tint) : null;
  const workDiv = canonDiv(4);
  const workW = Math.max(24, Math.round(w/workDiv)), workH = Math.max(24, Math.round(h/workDiv));
  const small = document.createElement('canvas'); small.width = workW; small.height = workH;
  const sctx = small.getContext('2d', CPU), img = sctx.createImageData(workW, workH), d = img.data;



  const NEB = smoothField(workW, workH, 3, (u, v) => {
    const dens = M.density(u, v), glow = M.clusterAt(u, v);
    const wisp = 0.75 + 0.5*M.noise(u*3.3 + 7.1, v*3.3 + 2.9);
    return Math.min(1, Math.pow(dens, 1.25)*wisp + 0.35*Math.min(1, glow)*dens);
  });
  for(let py = 0; py < workH; py++) for(let px = 0; px < workW; px++){
    const density = NEB[py*workW + px];
    const val = 128 + (75 - 128 + density*150) * amt;
    const i = (py*workW + px)*4;
    if(neb){
      const t = Math.max(0, Math.min(1, (val - 128) / 127));
      d[i] = val + (neb.r - 128)*t; d[i+1] = val + (neb.g - 128)*t; d[i+2] = val + (neb.b - 128)*t;
    } else { d[i] = val; d[i+1] = val; d[i+2] = val; }
    d[i+3] = 255;
  }
  sctx.putImageData(img, 0, 0);
  const full = document.createElement('canvas'); full.width = w; full.height = h;
  const fctx = full.getContext('2d', CPU);
  fctx.imageSmoothingEnabled = true; fctx.drawImage(small, 0, 0, w, h);
  return full;
}

function genAstralStars(w,h,accent1,accent2,amt,zoom,form,GL,room){
  amt = (amt==null?1:amt);
  const M = buildMatterMap();
  const atm = Math.max(0, Math.min(1, form==null ? 0.2 : form));
  const full = document.createElement('canvas'); full.width = w; full.height = h;
  const fctx = full.getContext('2d', CPU);
  const A1 = parseHex(accent1 || '#d9a6b3'), A2 = parseHex(accent2 || '#9B7FE8');





  const TEMPS = [[175,198,255],[214,226,255],[255,250,242],[255,236,204],[255,206,164]];
  const colourOf = () => { const t = TEMPS[Math.floor(Math.pow(Math.random(), 0.9)*TEMPS.length)], a = Math.random() < 0.5 ? A1 : A2;
    return [t[0]*0.78 + a.r*0.22, t[1]*0.78 + a.g*0.22, t[2]*0.78 + a.b*0.22]; };
  const n = Math.round(canonArea(w,h)/2125 * amt);
  const glowAt = (x, y, r, c, a) => {
    const g = fctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`);
    g.addColorStop(0.22, `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a*0.42})`);
    g.addColorStop(1, `rgba(${c[0]|0},${c[1]|0},${c[2]|0},0)`);
    fctx.fillStyle = g; fctx.beginPath(); fctx.arc(x, y, r, 0, Math.PI*2); fctx.fill();
  };
  for(let i = 0; i < n; i++){


    let x, y;
    if(Math.random() < 0.3){
      const k = M.clusters[Math.floor(Math.random()*M.clusters.length)];
      const r = k.r*Math.sqrt(-2*Math.log(Math.max(1e-6, Math.random())))*0.7, a = Math.random()*Math.PI*2;
      x = (k.x + Math.cos(a)*r)*w; y = (k.y + Math.sin(a)*r)*h;
    } else {
      let tries = 0;
      do { x = Math.random()*w; y = Math.random()*h; tries++; }
      while(tries < 8 && Math.random() > 0.05 + 0.95*Math.pow(M.density(x/w, y/h), 1.1));
    }
    let b = Math.pow(Math.random(), 3.2);
    b *= 1 + atm*(Math.random() - 0.5)*0.9;
    b *= 1 - atm*0.7*Math.pow(Math.max(0, y/h), 2.4);
    b *= 1 - atm*0.4;
    if(b <= 0.01) continue;
    const c = colourOf();
    const core = cpx(0.7 + b*2.6) * (1 + atm*0.35);
    const halo = core*(2.6 + b*4.5);
    if(atm > 0.15 && b > 0.35){

      const dx = cpx(0.8 + b*3)*atm;
      fctx.globalCompositeOperation = 'lighter';
      glowAt(x + dx, y, core*1.6, [255, 80, 80], 0.32*atm);
      glowAt(x - dx, y, core*1.6, [80, 130, 255], 0.32*atm);
      fctx.globalCompositeOperation = 'source-over';
    }

    const rm = room ? room[Math.min(h - 1, Math.max(0, y | 0))*w + Math.min(w - 1, Math.max(0, x | 0))] : 1; fctx.globalAlpha = rm;
    glowAt(x, y, halo, c, Math.min(1, 0.35 + b*0.75));
    glowAt(x, y, core, [Math.min(255, c[0] + 40), Math.min(255, c[1] + 40), Math.min(255, c[2] + 40)], 1);
    if(b > 0.8){



      const len = cpx(3 + 600*Math.pow(b - 0.8, 1.5)) * (1 - atm*0.6);
      fctx.lineCap = 'round';
      for(let s = 0; s < 6; s++){
        const a = (s/6)*Math.PI*2 + Math.PI/2;
        const g = fctx.createLinearGradient(x, y, x + Math.cos(a)*len, y + Math.sin(a)*len);
        g.addColorStop(0, `rgba(${c[0]|0},${c[1]|0},${c[2]|0},0.8)`); g.addColorStop(1, `rgba(${c[0]|0},${c[1]|0},${c[2]|0},0)`);
        fctx.strokeStyle = g; fctx.lineWidth = cpx(0.6 + (b - 0.8)*5);
        fctx.beginPath(); fctx.moveTo(x, y); fctx.lineTo(x + Math.cos(a)*len, y + Math.sin(a)*len); fctx.stroke();
      }
    }
    fctx.globalAlpha = 1;
  }



  const AG = (GL && GL.r + GL.g + GL.b > 0.004) ? [GL.r*255|0, GL.g*255|0, GL.b*255|0] : null;
  if(AG){
    const bw = Math.max(32, Math.round(w/canonDiv(8))), bh = Math.max(32, Math.round(h/canonDiv(8)));
    const bc = document.createElement('canvas'); bc.width = bw; bc.height = bh;
    const bx = bc.getContext('2d', CPU), bi = bx.createImageData(bw, bh), bd = bi.data;
    for(let y = 0; y < bh; y++) for(let x = 0; x < bw; x++){

      const u = x/bw, v = y/bh, warp = M.noise(u*0.9 + 4.2, v*0.9 + 8.7);
      const band = Math.pow(0.5 + 0.5*Math.sin((v*11 + u*2.2 + warp*1.1)*Math.PI), 2)*(0.35 + 0.65*M.noise(u*1.6 + 1.3, v*1.6 + 5.9));
      const k = (y*bw + x)*4; bd[k] = AG[0]; bd[k+1] = AG[1]; bd[k+2] = AG[2]; bd[k+3] = Math.round(255*0.16*band*(0.5 + 0.5*v));
    }
    bx.putImageData(bi, 0, 0);
    fctx.save(); fctx.imageSmoothingEnabled = true; fctx.globalCompositeOperation = 'destination-over'; fctx.drawImage(bc, 0, 0, w, h); fctx.restore();
  }
  if(atm > 0.02){

    const g = fctx.createLinearGradient(0, h, 0, h*0.5), ag = AG ? AG.join(',') : '110,255,170';
    g.addColorStop(0, `rgba(${ag},${0.13*atm})`); g.addColorStop(1, `rgba(${ag},0)`);
    fctx.fillStyle = g; fctx.fillRect(0, h*0.5, w, h*0.5);
    if(atm > 0.5){
      const p = (atm - 0.5)*2, g2 = fctx.createLinearGradient(0, h, 0, h*0.78);
      g2.addColorStop(0, `rgba(255,170,95,${0.16*p})`); g2.addColorStop(1, 'rgba(255,170,95,0)');
      fctx.fillStyle = g2; fctx.fillRect(0, h*0.78, w, h*0.22);
    }
  }
  return full;
}



const BOKEH_OBJECTS = ['dot', 'petal', 'leaf', 'star', 'snowflake', 'droplet', 'crescent', 'flower'];


const FEATURE = { dot: 1, petal: 0.5, leaf: 0.4, star: 0.25, snowflake: 0.13, droplet: 0.6, crescent: 0.2, flower: 0.45 };
function objectPath(ctx, kind, x, y, r, rot){
  const c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + u*c - v*s, y + u*s + v*c];
  const poly = pts => { ctx.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
  const curve = (n, f) => { const pts = []; for(let k = 0; k <= n; k++){ const t = k/n*Math.PI*2; pts.push(f(t)); } poly(pts); };
  switch(kind){
    case 'petal':    curve(40, t => [Math.sin(t)*r*0.55*Math.pow(Math.abs(Math.sin(t/2)), 0.6), -Math.cos(t)*r]); return true;
    case 'leaf':     curve(40, t => [Math.sin(t)*r*0.42, -Math.cos(t)*r*(1 + 0.08*Math.sin(t))]); return true;
    case 'star':     { const pts = []; for(let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k % 2 ? r*0.28 : r; pts.push([Math.sin(a)*rr, -Math.cos(a)*rr]); } poly(pts); return true; }
    case 'droplet':  curve(40, t => { const q = Math.sin(t/2); return [Math.sin(t)*r*0.62*q, (-Math.cos(t)*r*0.75) + r*0.2]; }); return true;
    case 'crescent': { const q = P(r*0.38, -r*0.1); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.arc(q[0], q[1], r*0.82, 0, Math.PI*2, true); return true; }
    case 'flower':   curve(60, t => { const rr = r*(0.55 + 0.45*Math.abs(Math.cos(t*2.5))); return [Math.sin(t)*rr, -Math.cos(t)*rr]; }); return true;
    case 'snowflake':{ ctx.beginPath(); for(let k = 0; k < 6; k++){ const a = k*Math.PI/3, e = P(Math.sin(a)*r, -Math.cos(a)*r), o = P(0, 0);
                       ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]);
                       for(const d of [-0.55, 0.55]){ const m = P(Math.sin(a)*r*0.58, -Math.cos(a)*r*0.58), b = P(Math.sin(a + d)*r*0.82, -Math.cos(a + d)*r*0.82); ctx.moveTo(m[0], m[1]); ctx.lineTo(b[0], b[1]); } }
                       return false; }
    default:         ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); return true;
  }
}

function hueTurn(rgb, deg){
  const a = deg*Math.PI/180, c = Math.cos(a), s = Math.sin(a), k = 1/3, q = Math.sqrt(k);
  const m = [c + (1 - c)*k, k*(1 - c) - q*s, k*(1 - c) + q*s];
  const [r, g, b] = rgb, cl = v => Math.max(0, Math.min(255, v));
  return [cl(r*m[0] + g*m[1] + b*m[2]), cl(r*m[2] + g*m[0] + b*m[1]), cl(r*m[1] + g*m[2] + b*m[0])];
}





function apertureOutline(x, y, r, f, rot){
  const pts = [];
  if(f >= 0.875){
    const k = Math.min(1, (f - 0.875)/0.125), s = r*1.05, c = Math.cos(rot*0.15), sn = Math.sin(rot*0.15);
    const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
    const curves = [[[0, s*0.9], [-s*(1.2+0.2*k), s*0.05], [-s*0.6, -s*1.05], [0, -s*0.38]],
                    [[0, -s*0.38], [s*0.6, -s*1.05], [s*(1.2+0.2*k), s*0.05], [0, s*0.9]]];
    for(const [p0, p1, p2, p3] of curves) for(let i = 0; i < 36; i++){
      const [u, v] = bez(p0, p1, p2, p3, i/36); pts.push([x + u*c - v*sn, y + u*sn + v*c]); }
    return pts;
  }
  const seg = Math.min(2, Math.floor(f/0.25)), t = (f - seg*0.25)/0.25;
  const blades = [0, 7, 6, 5][seg + 1] || 5, round = seg === 0 ? 1 - t : 0.18*(1 - t) + 0.08;
  for(let k = 0; k < 72; k++){
    const a = (k/72)*Math.PI*2, sector = (Math.PI*2)/blades;
    const local = ((a - rot) % sector + sector) % sector - sector/2;
    const poly = Math.cos(sector/2)/Math.cos(local);
    const rr = r*(round + (1 - round)*poly)*(1 - 0.05*(1 - round));
    pts.push([x + Math.cos(a)*rr, y + Math.sin(a)*rr]);
  }
  return pts;
}
function aperturePath(ctx, x, y, r, f, rot){
  const pts = apertureOutline(x, y, r, f, rot);
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
}

function insidePolygon(pts, x, y){
  let inside = false;
  for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function genBokeh(w,h,amt,zoom,form,shapeKnob,hueSpread,tint){

  const shape = Math.max(0, Math.min(1, form || 0)), rot = Math.random()*Math.PI*2;
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);


  const obj = BOKEH_OBJECTS[Math.max(0, Math.min(7, Math.round((shapeKnob || 0)/100*7)))];
  const spread = Math.max(0, Math.min(180, hueSpread || 0));
  const baseHex = (tint && !/^#?f{6}$/i.test(tint.replace('#','')) ) ? tint : '#ffc7da';
  const B = parseHex(baseHex), base = [B.r, B.g, B.b];
  const c = document.createElement('canvas'); c.width=w; c.height=h;
  const ctx = c.getContext('2d', CPU);
  ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(0,0,w,h);








  const unit = Math.min(w,h), F = 50, A = F/1.8, Dn = 300, Df = 6000, pxPerMm = unit/24;
  const dist = z => Dn*Math.pow(Df/Dn, z);
  const zf = Math.max(0, Math.min(1, Math.log(zoom/0.25) / Math.log(16)));
  const S1 = dist(zf);
  const cocR = S2 => 0.5*A*F*Math.abs(S2 - S1)/(S2*(S1 - F))*pxPerMm;
  const imgR = (mm, S2) => mm*F/(S2 - F)*pxPerMm;




  const outline = apertureOutline(0, 0, 1, shape, rot);
  const samples = [];
  for(let gy = -1; gy <= 1.0001; gy += 2/13) for(let gx = -1; gx <= 1.0001; gx += 2/13){
    const jx = gx + (Math.random() - 0.5)*0.12, jy = gy + (Math.random() - 0.5)*0.12;
    if(insidePolygon(outline, jx, jy)) samples.push([jx, jy, jx*jx + jy*jy]);
  }
  for(let i = samples.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [samples[i], samples[j]] = [samples[j], samples[i]]; }






  const n = Math.max(20, Math.round(canonArea(w,h)/9000 * amt));
  const motes = [];
  for(let i=0;i<n;i++){
    const z = Math.sqrt(Math.random());
    motes.push({ x: Math.random()*w, y: Math.random()*h, z, S2: dist(z),



                 I: obj === 'dot' ? 1.5 + 180*Math.pow(Math.random(), 6)
                  : obj === 'snowflake' ? 0.6 + 2.6*Math.pow(Math.random(), 3)
                  : 0.45 + 1.4*Math.pow(Math.random(), 2),
                 mm: obj === 'dot' ? 0.5 + Math.random()*1.2 : 2.5 + Math.random()*4.5,
                 lum: 200 + Math.random()*55, spin: Math.random()*Math.PI*2, hue: (Math.random() - 0.5)*spread });
  }
  motes.sort((a,b) => b.z - a.z);





  const shapes = new Map();
  const tintCv = document.createElement('canvas'), tc = tintCv.getContext('2d', CPU);
  function blurShape(ratioB, spinB, behind){
    const key = ratioB + '|' + spinB + '|' + (behind ? 1 : 0);
    if(shapes.has(key)) return shapes.get(key);
    const ratio = Math.pow(2, ratioB/2), reach = 46;
    const r0 = reach/(1.3 + ratio), coc0 = r0*ratio;

    const spacing = coc0*2/13, k = Math.min(1, 1.25/Math.max(1e-3, spacing));
    const rk = r0*k, ck = coc0*k, size = Math.ceil(2*(rk*1.3 + ck) + 8), cc = size/2;
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const g = cv.getContext('2d', CPU);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    const sa = behind ? 0.7 : -0.6;
    const feature = rk*(FEATURE[obj] || 1);
    const need = Math.max(8, Math.ceil(samples.length/Math.max(1, Math.pow(feature/Math.max(spacing*k, 1e-3), 2))));
    const pick = samples.slice(0, Math.min(samples.length, need)).map(([u, v, rr]) => [u, v, Math.max(0.05, 1 + sa*(rr - 0.5))]);
    const wsum = pick.reduce((a2, p) => a2 + p[2], 0) || 1;
    const spin = spinB*Math.PI/3;
    for(const [u, v, wt] of pick){
      g.globalAlpha = Math.min(1, wt/wsum);
      const px = cc + u*ck, py = cc + v*ck;
      if(obj === 'dot'){ g.beginPath(); g.arc(px, py, Math.max(0.6, rk), 0, Math.PI*2); g.fill(); }
      else if(objectPath(g, obj, px, py, Math.max(0.6, rk), spin)) g.fill();
      else { g.lineWidth = Math.max(cpx(0.7)*k, rk*0.14); g.lineCap = 'round'; g.stroke(); }
    }
    const out = { canvas: cv, size, r: rk };
    shapes.set(key, out);
    return out;
  }
  const cx0 = w/2, cy0 = h/2, half = Math.hypot(w, h)/2;
  ctx.globalCompositeOperation = 'lighter';
  for(const m of motes){
    const col = spread > 0 ? hueTurn(base.map(v => v*m.lum/255), m.hue) : [m.lum, m.lum, m.lum];
    const rgb = `${col[0]|0},${col[1]|0},${col[2]|0}`;
    const r = Math.max(cpx(0.6), imgR(m.mm, m.S2)), coc = cocR(m.S2);
    const behind = m.S2 > S1;


    const ox = (m.x - cx0)/half, oy = (m.y - cy0)/half, cat = 0.55;


    const sa = behind ? 0.7 : -0.6;
    if(coc <= r*0.2){

      ctx.globalAlpha = Math.min(1, m.I*0.9); ctx.fillStyle = `rgb(${rgb})`; ctx.strokeStyle = `rgb(${rgb})`;
      if(obj === 'dot'){ ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI*2); ctx.fill(); }
      else if(objectPath(ctx, obj, m.x, m.y, r, obj === 'droplet' ? 0 : m.spin)) ctx.fill();
      else { ctx.lineWidth = Math.max(cpx(0.8), r*0.14); ctx.lineCap = 'round'; ctx.stroke(); }
      continue;
    }
    if(obj === 'dot' && coc > r*2.5){


      const v = Math.min(1, m.I*(r*r)/(coc*coc));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, coc);
      const k = t => Math.max(0, Math.min(1, v*(1 + sa*(t*t - 0.5))));
      g.addColorStop(0, `rgba(${rgb},${k(0)})`); g.addColorStop(0.5, `rgba(${rgb},${k(0.5)})`);
      g.addColorStop(0.9, `rgba(${rgb},${k(0.9)})`); g.addColorStop(behind ? 0.97 : 0.8, `rgba(${rgb},${k(behind ? 0.97 : 0.8)})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.save();
      ctx.beginPath(); ctx.arc(m.x + ox*cat*coc, m.y + oy*cat*coc, coc*1.05, 0, Math.PI*2); ctx.clip();
      ctx.globalAlpha = 1; ctx.fillStyle = g; aperturePath(ctx, m.x, m.y, coc, shape, rot); ctx.fill();
      ctx.restore();
      continue;
    }


    if(m.I*Math.pow(r/(r + coc), 2) < 0.6/255) continue;





    const ratioB = Math.max(-5, Math.min(12, Math.round(Math.log2(Math.max(1e-3, coc/r))*2)));
    const spinB = obj === 'droplet' ? 0 : ((Math.round(m.spin/(Math.PI/3)) % 6) + 6) % 6;
    const S = blurShape(ratioB, spinB, behind);
    const scale = r / S.r, dw = S.size*scale;

    if(tintCv.width < S.size || tintCv.height < S.size){ tintCv.width = Math.max(tintCv.width, S.size); tintCv.height = Math.max(tintCv.height, S.size); }
    tc.globalCompositeOperation = 'source-over'; tc.globalAlpha = 1; tc.clearRect(0, 0, tintCv.width, tintCv.height);
    tc.drawImage(S.canvas, 0, 0);
    tc.globalCompositeOperation = 'source-in'; tc.fillStyle = `rgb(${rgb})`; tc.fillRect(0, 0, S.size, S.size);
    ctx.save();

    ctx.beginPath(); ctx.arc(m.x + ox*cat*coc, m.y + oy*cat*coc, (coc + r*1.3)*1.05, 0, Math.PI*2); ctx.clip();


    const times = Math.max(1, Math.ceil(m.I));
    ctx.globalAlpha = Math.min(1, m.I/times);
    for(let t = 0; t < times; t++) ctx.drawImage(tintCv, 0, 0, S.size, S.size, m.x - dw/2, m.y - dw/2, dw, dw);
    ctx.restore();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  return c;
}

function genEmbers(w,h,accent1,accent2,amt,zoom,form){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);
  const c = document.createElement('canvas'); c.width=w; c.height=h;
  const ctx = c.getContext('2d', CPU);
  const A = mixHex(accent1 || '#E0526F', accent1 || '#E0526F', 0);
  const B = mixHex(accent2 || '#9B7FE8', accent2 || '#9B7FE8', 0);






  const unit = Math.min(w,h);


  const n = Math.max(4, Math.round(canonArea(w,h)/130000 * amt));
  const g = unit * 0.9;


  const drift = Math.max(0, Math.min(1, form == null ? 0.1 : form))*140;
  const chaos = Math.max(0, (zoom || 1) - 1)*0.55;
  const stray = c => { if(drift <= 0) return c; const t = hueTurn([c.r, c.g, c.b], (Math.random() - 0.5)*drift); return { r: t[0]|0, g: t[1]|0, b: t[2]|0 }; };
  const trail = (x, y, vx, vy, len, width, col, depth) => {
    const steps = 22, dt = len / steps;
    let px = x, py = y, pvx = vx, pvy = vy;
    const pts = [[px, py]];
    for(let s=0;s<steps;s++){
      if(chaos > 0){ pvx += (Math.random() - 0.5)*chaos*unit*0.9; pvy += (Math.random() - 0.5)*chaos*unit*0.6; }
      pvy += g*dt; px += pvx*dt; py += pvy*dt; pts.push([px, py]);
    }

    for(let s=1;s<pts.length;s++){
      const f = s / (pts.length-1);
      ctx.globalAlpha = 0.08 + 0.7*f*f;
      ctx.strokeStyle = `rgb(${Math.round(col.r + (255-col.r)*f*f)},${Math.round(col.g + (255-col.g)*f*f*0.8)},${Math.round(col.b + (255-col.b)*f*f*0.6)})`;
      ctx.lineWidth = Math.max(cpx(0.5), width*(0.25 + 0.9*f));
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pts[s-1][0], pts[s-1][1]); ctx.lineTo(pts[s][0], pts[s][1]); ctx.stroke();
    }
    const [hx, hy] = pts[pts.length-1];

    const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, width*4);
    glow.addColorStop(0, `rgba(255,255,255,0.95)`);
    glow.addColorStop(0.3, `rgba(${col.r},${col.g},${col.b},0.55)`);
    glow.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);
    ctx.globalAlpha = 1; ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(hx, hy, width*4, 0, Math.PI*2); ctx.fill();

    if(depth < 1 && Math.random() < 0.28){
      const kids = 2 + Math.floor(Math.random()*3);
      for(let k=0;k<kids;k++){
        const a = Math.random()*Math.PI*2, sp = unit*(0.08 + Math.random()*0.14);
        trail(hx, hy, Math.cos(a)*sp, Math.sin(a)*sp - unit*0.05, len*0.45, width*0.55, col, depth+1);
      }
    }
  };

  for(let i=0;i<n;i++){
    const col = stray(Math.random() < 0.6 ? A : B);

    const x = Math.random()*w*1.2 - w*0.1, y = Math.random()*h*1.1 - h*0.25;
    const a = -Math.PI/2 + (Math.random()-0.5)*Math.PI*1.3;
    const sp = unit*(0.12 + Math.random()*0.35);
    const len = (0.25 + Math.random()*0.55) * (0.6 + zoom*0.4);
    trail(x, y, Math.cos(a)*sp, Math.sin(a)*sp, len, unit*0.0022*zoom*(0.6 + Math.random()), col, 0);
  }

  for(let i=0;i<n*3;i++){
    const col = Math.random() < 0.6 ? A : B;
    ctx.globalAlpha = 0.25 + Math.random()*0.5;
    ctx.fillStyle = `rgb(${Math.min(255,col.r+60)},${Math.min(255,col.g+50)},${Math.min(255,col.b+40)})`;
    ctx.beginPath(); ctx.arc(Math.random()*w, Math.random()*h, unit*0.0011*(0.5+Math.random()), 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}




function genSnow(w,h,amt,zoom,light,form,base){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);

  const SC = base ? `${base.r},${base.g},${base.b}` : '255,255,255';




  const wind = Math.max(0, Math.min(1, form==null ? 0 : form));
  let vx = 0, vy = 1;
  if(wind > 0){
    const a = ((light==null ? 315 : light) - 90) * Math.PI/180;
    vx = -Math.cos(a)*wind*1.6; vy = -Math.sin(a)*wind*1.6 + 1;
    const m = Math.hypot(vx, vy) || 1; vx /= m; vy /= m;
  }
  const streakAt = (size) => wind > 0 ? size*wind*(0.9 + size/cpx(7)) : 0;
  const full = document.createElement('canvas');
  full.width=w; full.height=h;
  const fctx = full.getContext('2d', CPU);
  const count = Math.round(canonArea(w,h)/3200 * amt);
  for(let i=0;i<count;i++){
    const x = Math.random()*w, y = Math.random()*h;
    const roll = Math.random();
    let size, alpha, crystal = false;
    if(roll < 0.25){ size = 0.6+Math.random()*0.5; alpha = 0.3+Math.random()*0.2; }
    else if(roll < 0.55){ size = 1+Math.random()*1.2; alpha = 0.7+Math.random()*0.3; }
    else if(roll < 0.78){ size = 2.5+Math.random()*2.5; alpha = 0.5+Math.random()*0.3; }
    else if(roll < 0.93){ size = 5+Math.random()*4; alpha = 0.35+Math.random()*0.25; crystal = true; }
    else { size = 9+Math.random()*9; alpha = 0.18+Math.random()*0.2; }
    size *= zoom;


    const tiny = size <= 1.3;
    size = cpx(size);

    if(tiny){
      fctx.fillStyle = `rgba(${SC},${alpha})`;
      if(wind > 0){
        const L = cpx(1) + cpx(3)*wind;
        fctx.strokeStyle = fctx.fillStyle; fctx.lineWidth = cpx(1); fctx.lineCap = 'round';
        fctx.beginPath(); fctx.moveTo(x, y); fctx.lineTo(x + vx*L, y + vy*L); fctx.stroke();
      } else fctx.fillRect(x,y,cpx(1),cpx(1));
      continue;
    }
    const streak = streakAt(size);
    if(streak > 0){

      fctx.save(); fctx.translate(x, y); fctx.rotate(Math.atan2(vy, vx)); fctx.scale(1 + streak/size, 1);
      const sg = fctx.createRadialGradient(0,0,0,0,0,size);
      const a2 = alpha/(1 + 0.3*streak/size);
      sg.addColorStop(0, `rgba(${SC},${a2})`); sg.addColorStop(0.6, `rgba(${SC},${a2*0.5})`); sg.addColorStop(1, `rgba(${SC},0)`);
      fctx.fillStyle = sg; fctx.beginPath(); fctx.arc(0,0,size,0,Math.PI*2); fctx.fill(); fctx.restore();
      if(crystal && wind < 0.35){
        objectPath(fctx, 'snowflake', x, y, size*0.72, Math.random()*Math.PI);
        fctx.strokeStyle = `rgba(${SC},${Math.min(1, alpha*1.5)*(1 - wind/0.35)})`; fctx.lineWidth = Math.max(cpx(0.6), size*0.075); fctx.lineCap = 'round'; fctx.stroke();
      }
      continue;
    }
    const grad = fctx.createRadialGradient(x,y,0,x,y,size);
    grad.addColorStop(0, `rgba(${SC},${alpha})`);
    grad.addColorStop(0.6, `rgba(${SC},${alpha*0.5})`);
    grad.addColorStop(1, `rgba(${SC},0)`);
    fctx.fillStyle = grad;
    fctx.beginPath(); fctx.arc(x,y,size,0,Math.PI*2); fctx.fill();


    if(crystal){
      objectPath(fctx, 'snowflake', x, y, size*0.72, Math.random()*Math.PI);
      fctx.strokeStyle = `rgba(${SC},${Math.min(1, alpha*1.5)})`; fctx.lineWidth = Math.max(cpx(0.6), size*0.075); fctx.lineCap = 'round'; fctx.stroke();
    }
  }
  return full;
}

function genMagicParticles(w,h,accent1,accent2,amt,zoom,form){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);



  const chaos = Math.max(0, Math.min(1, form==null ? 0.5 : form));
  const order = Math.max(0, 0.5-chaos)*2, wild = Math.max(0, chaos-0.5)*2;
  let sizeK = 1;



  const Z = zoom * 4.85;
  const c = document.createElement('canvas'); c.width=w; c.height=h;
  const ctx = c.getContext('2d', CPU);
  const A = mixHex(accent1 || '#E0526F', accent1 || '#E0526F', 0);
  const B = mixHex(accent2 || '#9B7FE8', accent2 || '#9B7FE8', 0);
  const rgb = (col, lift=0) => `rgb(${Math.min(255,col.r+lift)},${Math.min(255,col.g+lift)},${Math.min(255,col.b+lift)})`;





  const unit = Math.min(w,h);
  const count = Math.round(canonArea(w,h)/42000 * amt);

  const wisp = (x, y, col, along) => {
    const len = unit*(0.04 + Math.random()*0.07)*Z*sizeK;
    let a = Math.random()*Math.PI*2;
    if(along != null) a = along + (Math.random()-0.5)*0.5;
    const curl = (Math.random()-0.5)*0.22, curlGrow = (Math.random()-0.5)*0.02;
    const W = unit*0.0022*Z*(0.6 + Math.random())*Math.sqrt(sizeK);
    const steps = 26, pts = [];
    let px = x, py = y, k = curl;
    if(along != null){ k *= 0.35; }
    for(let s=0;s<=steps;s++){ pts.push([px, py, a]); a += k; k += curlGrow; px += Math.cos(a)*len/steps; py += Math.sin(a)*len/steps; }

    const L = [], R = [];
    pts.forEach(([x0,y0,a0], s) => { const t = s/steps, hw = W*Math.sin(t*Math.PI)*(0.4 + 0.6*(1-t));
      L.push([x0 + Math.cos(a0+Math.PI/2)*hw, y0 + Math.sin(a0+Math.PI/2)*hw]);
      R.push([x0 - Math.cos(a0+Math.PI/2)*hw, y0 - Math.sin(a0+Math.PI/2)*hw]); });
    ctx.globalAlpha = 0.55 + Math.random()*0.35; ctx.fillStyle = rgb(col, 40);
    ctx.beginPath(); L.forEach(([x0,y0],i) => i ? ctx.lineTo(x0,y0) : ctx.moveTo(x0,y0));
    for(let i=R.length-1;i>=0;i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); ctx.fill();

    for(let m=0;m<4;m++){ const [mx,my] = pts[Math.floor(Math.random()*pts.length)];
      ctx.globalAlpha = 0.4 + Math.random()*0.5;
      ctx.beginPath(); ctx.arc(mx + (Math.random()-0.5)*W*8, my + (Math.random()-0.5)*W*8, W*(0.4+Math.random()*0.7), 0, Math.PI*2); ctx.fill(); }
  };
  const sparkle = (x, y, col) => {
    const arms = 4 + Math.floor(Math.random()*3), base = unit*0.009*Z*(0.5 + Math.random())*sizeK;
    const rot = Math.random()*Math.PI, longArm = Math.floor(Math.random()*arms);

    const g = ctx.createRadialGradient(x, y, 0, x, y, base*1.6);
    g.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0.35)`); g.addColorStop(1, `rgba(${col.r},${col.g},${col.b},0)`);
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, base*1.6, 0, Math.PI*2); ctx.fill();

    ctx.fillStyle = rgb(col, 70); ctx.globalAlpha = 0.9;
    ctx.beginPath();
    for(let k=0;k<arms;k++){
      const a = rot + k/arms*Math.PI*2 + (Math.random()-0.5)*0.25;
      const r = base*(k === longArm ? 1.6 : 0.45 + Math.random()*0.7), wd = base*0.1;
      const tipX = x+Math.cos(a)*r, tipY = y+Math.sin(a)*r;
      const nx = Math.cos(a+Math.PI/2)*wd, ny = Math.sin(a+Math.PI/2)*wd;
      ctx.moveTo(x+nx, y+ny); ctx.quadraticCurveTo(x+Math.cos(a)*r*0.25+nx*0.3, y+Math.sin(a)*r*0.25+ny*0.3, tipX, tipY);
      ctx.quadraticCurveTo(x+Math.cos(a)*r*0.25-nx*0.3, y+Math.sin(a)*r*0.25-ny*0.3, x-nx, y-ny);
    }
    ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, base*0.12, 0, Math.PI*2); ctx.fill();
  };


  const trails = [];
  if(order > 0){
    const nt = 2 + Math.floor(Math.random()*3);
    for(let k=0;k<nt;k++){
      const p0=[Math.random()*w, Math.random()*h], p1=[Math.random()*w, Math.random()*h], p2=[Math.random()*w, Math.random()*h];
      const curl=(Math.random()<0.5?-1:1)*(0.5+Math.random()), spread=unit*(0.012+Math.random()*0.02);
      trails.push({ at:t => { const u=1-t, bx=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0], by=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];

        const e=Math.max(0,(t-0.7)/0.3), r=unit*0.05*e, an=curl*e*Math.PI*2.2;
        return [bx+Math.cos(an)*r-r, by+Math.sin(an)*r]; }, spread });
    }
  }
  for(let i=0;i<count;i++){
    let x = Math.random()*w, y = Math.random()*h, along = null;
    const col = Math.random() < 0.55 ? A : B;
    const roll = Math.random();
    if(order > 0 && Math.random() < order*0.85){
      const T = trails[Math.floor(Math.random()*trails.length)], t = Math.pow(Math.random(), 0.7);
      const [tx, ty] = T.at(t), [ux, uy] = T.at(Math.min(1, t+0.01)), sp = T.spread*(1 - 0.5*t);
      along = Math.atan2(uy-ty, ux-tx);

      const g = Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(6.2832*Math.random());
      x = tx - Math.sin(along)*g*sp; y = ty + Math.cos(along)*g*sp;
    }
    if(wild > 0) sizeK = Math.exp((Math.random()-0.5)*2.4*wild);
    if(roll < 0.34) wisp(x, y, col, along);
    else if(roll < 0.52) sparkle(x, y, col);
    else {
      ctx.globalAlpha = 0.3 + Math.random()*0.5; ctx.fillStyle = rgb(col, 50);
      ctx.beginPath(); ctx.arc(x, y, unit*0.0016*Z*(0.4 + Math.random())*sizeK, 0, Math.PI*2); ctx.fill();
    }
  }


  if(wild > 0){
    sizeK = 1;
    const nb = Math.max(1, Math.round(wild*5*Math.sqrt(amt)));
    for(let b=0;b<nb;b++){
      const cx = Math.random()*w, cy = Math.random()*h, R = unit*(0.05+Math.random()*0.1)*Math.sqrt(Z/4.85);
      const n = Math.round((40 + Math.random()*50)*wild);
      for(let k=0;k<n;k++){
        const an = Math.random()*Math.PI*2, d = R*Math.pow(Math.random(), 0.6), len = unit*0.008*Z*(0.4+Math.random())*(0.4+d/R);
        const col = Math.random()<0.5 ? A : B, lift = Math.round(40 + Math.random()*120*wild);
        const x0 = cx+Math.cos(an)*d, y0 = cy+Math.sin(an)*d, x1 = x0+Math.cos(an)*len, y1 = y0+Math.sin(an)*len;

        const g = ctx.createLinearGradient(x0,y0,x1,y1);
        g.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0)`); g.addColorStop(1, rgb(col, lift));
        ctx.globalAlpha = 0.5 + Math.random()*0.5; ctx.strokeStyle = g; ctx.lineCap = 'round';
        ctx.lineWidth = unit*0.0016*Z*(0.4+Math.random()*0.6);
        ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
      }
      if(Math.random() < 0.7) sparkle(cx, cy, Math.random()<0.5 ? A : B);
    }
  }
  ctx.globalAlpha = 1;
  return c;
}




function genAuroraVeil(w,h,amt,zoom,light,tint,tint2,form){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);
  const bloom = Math.max(0, Math.min(1, form==null ? 0 : form));
  const glow = tint ? parseHex(tint) : null;


  const hem = tint2 ? parseHex(tint2) : glow;



  const twoHues = !!(glow && hem && (glow.r !== hem.r || glow.g !== hem.g || glow.b !== hem.b));
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  const ctx = c.getContext('2d', CPU);
  let veil = null, vctx = null;
  if(twoHues){ veil = document.createElement('canvas'); veil.width = w; veil.height = h; vctx = veil.getContext('2d', CPU); }
  ctx.fillStyle = '#808080';
  ctx.fillRect(0,0,w,h);




  const ribbons = Math.max(2, Math.round((6 + Math.random()*5) * amt));
  const curtain = Math.min(1.1, 0.7 * zoom);

  for(let i=0;i<ribbons;i++){
    const baseX = Math.random()*w*1.15 - w*0.075;
    const width = w*(0.035 + Math.random()*0.075);
    const drop  = h*curtain*(0.5 + Math.random()*0.5);
    const wob   = w*(0.03 + Math.random()*0.07);
    const phase = Math.random()*Math.PI*2;
    const bright = Math.random() < 0.75;
    const tone  = bright ? 244 : 28;

    const rgb = glow && bright ? `${glow.r},${glow.g},${glow.b}` : `${tone},${tone},${tone}`;



    const mid = (glow && hem && bright)
      ? `${Math.round(glow.r+(hem.r-glow.r)*0.45)},${Math.round(glow.g+(hem.g-glow.g)*0.45)},${Math.round(glow.b+(hem.b-glow.b)*0.45)}` : rgb;
    const low = (glow && hem && bright) ? `${hem.r},${hem.g},${hem.b}` : rgb;

    const lay = (twoHues && bright) ? vctx : ctx;
    const fall = lay.createLinearGradient(0, 0, 0, drop);
    const W3 = '255,255,255', inVeil = lay === vctx;
    fall.addColorStop(0,    `rgba(${inVeil ? W3 : rgb},${bright?0.62:0.45})`);
    fall.addColorStop(0.45, `rgba(${inVeil ? W3 : mid},${bright?0.30:0.22})`);
    fall.addColorStop(1,    `rgba(${inVeil ? W3 : low},0)`);


    const steps = 26;
    lay.beginPath();
    for(let sIdx=0; sIdx<=steps; sIdx++){
      const t = sIdx/steps, y = t*drop;
      const sway = Math.sin(phase + t*3.0)*wob + Math.sin(phase*1.7 + t*7.1)*wob*0.28;
      const halfW = width*(1 - t*0.25);
      const x = baseX + sway - halfW;
      if(sIdx===0) lay.moveTo(x, y); else lay.lineTo(x, y);
    }
    for(let sIdx=steps; sIdx>=0; sIdx--){
      const t = sIdx/steps, y = t*drop;
      const sway = Math.sin(phase + t*3.0)*wob + Math.sin(phase*1.7 + t*7.1)*wob*0.28;
      const halfW = width*(1 - t*0.25);
      lay.lineTo(baseX + sway + halfW, y);
    }
    lay.closePath();
    lay.fillStyle = fall;
    lay.globalAlpha = 0.9;
    lay.fill();


    lay.globalAlpha = 0.5;
    lay.strokeStyle = `rgba(${inVeil ? W3 : rgb},0.5)`;
    lay.lineWidth = Math.max(cpx(0.8), w*0.0022);
    lay.beginPath();
    for(let sIdx=0; sIdx<=steps; sIdx++){
      const t = sIdx/steps, y = t*drop;
      const sway = Math.sin(phase + t*3.0)*wob + Math.sin(phase*1.7 + t*7.1)*wob*0.28;
      const x = baseX + sway - width*(1 - t*0.25)*0.55;
      if(sIdx===0) lay.moveTo(x, y); else lay.lineTo(x, y);
    }
    lay.stroke();
  }
  ctx.globalAlpha = 1;
  if(twoHues){
    vctx.globalAlpha = 1;

    const a = ((light==null ? 315 : light) - 90) * Math.PI/180, R = Math.hypot(w, h)/2, ux = Math.cos(a)*R, uy = Math.sin(a)*R;
    const g = vctx.createLinearGradient(w/2 + ux, h/2 + uy, w/2 - ux, h/2 - uy);
    g.addColorStop(0, `rgb(${glow.r},${glow.g},${glow.b})`);
    g.addColorStop(0.45, `rgb(${Math.round(glow.r+(hem.r-glow.r)*0.45)},${Math.round(glow.g+(hem.g-glow.g)*0.45)},${Math.round(glow.b+(hem.b-glow.b)*0.45)})`);
    g.addColorStop(1, `rgb(${hem.r},${hem.g},${hem.b})`);
    vctx.globalCompositeOperation = 'source-in'; vctx.fillStyle = g; vctx.fillRect(0, 0, w, h);
    ctx.drawImage(veil, 0, 0);
  }


  if(bloom > 0.01){
    const div = canonDiv(4), bw = Math.ceil(w/div), bh = Math.ceil(h/div), n = bw*bh;
    const sm = document.createElement('canvas'); sm.width = bw; sm.height = bh;
    const sx = sm.getContext('2d', CPU); sx.imageSmoothingEnabled = true; sx.drawImage(c, 0, 0, bw, bh);
    const img = sx.getImageData(0, 0, bw, bh), d = img.data, B = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for(let i = 0; i < n; i++){ const q = i*4, l = d[q]*0.2126 + d[q+1]*0.7152 + d[q+2]*0.0722, k = Math.max(0, (l - 140)/115);
      B[0][i] = d[q]*k; B[1][i] = d[q+1]*k; B[2][i] = d[q+2]*k; }
    const R = Math.max(2, Math.round(Math.min(bw, bh)*0.02*(0.6 + bloom))), tmp = new Float32Array(n);
    for(const F of B) for(let pass = 0; pass < 3; pass++){
      for(let y = 0; y < bh; y++){ const r = y*bw; let s = 0; for(let x = -R; x <= R; x++) s += F[r + Math.min(bw-1, Math.max(0, x))];
        for(let x = 0; x < bw; x++){ tmp[r + x] = s/(2*R + 1); s += F[r + Math.min(bw-1, x+R+1)] - F[r + Math.max(0, x-R)]; } }
      for(let x = 0; x < bw; x++){ let s = 0; for(let y = -R; y <= R; y++) s += tmp[Math.min(bh-1, Math.max(0, y))*bw + x];
        for(let y = 0; y < bh; y++){ F[y*bw + x] = s/(2*R + 1); s += tmp[Math.min(bh-1, y+R+1)*bw + x] - tmp[Math.max(0, y-R)*bw + x]; } }
    }
    for(let i = 0; i < n; i++){ const q = i*4, N = 0.35 + Math.random()*1.3;
      d[q] = Math.min(255, B[0][i]*N*2.2); d[q+1] = Math.min(255, B[1][i]*N*2.2); d[q+2] = Math.min(255, B[2][i]*N*2.2); d[q+3] = 255; }
    sx.putImageData(img, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bloom; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sm, 0, 0, w, h); ctx.restore();
  }
  return c;
}




function genMoon(w,h,amt,zoom,form,night){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);








  const clouds=Math.max(0, Math.min(1, form==null ? 0 : form)), nightK=Math.max(0, Math.min(1, night==null ? 0 : night));
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU);
  ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h);




  const unit=Math.min(w,h);
  const { rScale, px0, py0, phase, facing } = moonDraws();
  const R=unit*rScale*zoom;
  const cx=w*px0, cy=h*py0;
  const tilt=(Math.random()-0.5)*0.9;


  const perm=new Uint8Array(512), base=[...Array(256).keys()];
  for(let i=255;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [base[i],base[j]]=[base[j],base[i]]; }
  for(let i=0;i<512;i++) perm[i]=base[i&255];
  const fade=t=>t*t*(3-2*t);
  const vnoise=(x,y)=>{
    const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
    const h00=perm[(perm[xi&255]+yi)&511], h10=perm[(perm[(xi+1)&255]+yi)&511];
    const h01=perm[(perm[xi&255]+yi+1)&511], h11=perm[(perm[(xi+1)&255]+yi+1)&511];
    const u=fade(xf), v=fade(yf);
    return ((h00*(1-u)+h10*u)*(1-v) + (h01*(1-u)+h11*u)*v)/255;
  };

  const octaves=Math.max(2, Math.min(9, Math.round(2 + amt*4)));
  const fbm=(x,y)=>{ let s=0,a=0.5,f=1,n=0; for(let o=0;o<octaves;o++){ s+=vnoise(x*f,y*f)*a; n+=a; a*=0.5; f*=2.03; } return s/n; };
  const fbm4=(x,y)=>{ let s=0,a=0.5,f=1,n=0; for(let o=0;o<5;o++){ s+=vnoise(x*f,y*f)*a; n+=a; a*=0.55; f*=2.07; } return s/n; };

  const wind=(Math.random()-0.5)*0.5, cloudOff=Math.random()*200, mwA=Math.random()*Math.PI, mwOff=(Math.random()-0.5)*0.6;
  const shootP=Math.random(), haloR=2.1+Math.random()*0.5;


  const div=canonDiv(3), ww=Math.ceil(w/div), wh=Math.ceil(h/div);
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sctx=small.getContext('2d', CPU);
  const img=sctx.createImageData(ww,wh), d=img.data;

  const skyC=document.createElement('canvas'); skyC.width=ww; skyC.height=wh;
  const kctx=skyC.getContext('2d', CPU), kimg=kctx.createImageData(ww,wh), kd=kimg.data;
  const cosT=Math.cos(tilt), sinT=Math.sin(tilt);
  const sstepM=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
  const mwx=Math.cos(mwA), mwy=Math.sin(mwA);
  const CL=new Float32Array(ww*wh);
  for(let py=0;py<wh;py++){
    for(let px=0;px<ww;px++){
      const idx=(py*ww+px)*4;
      const X=(px*div-cx)/R, Y=(py*div-cy)/R;
      const u=X*cosT - Y*sinT, v=X*sinT + Y*cosT;
      const r2=u*u+v*v, r=Math.sqrt(r2);
      let val=128, alpha=255;

      if(nightK>0){
        const sx=px*div/unit, sy=py*div/unit;
        const across=(sx-0.5*w/unit)*mwy-(sy-0.5*h/unit)*mwx-mwOff, band=Math.exp(-((across/0.16)**2));
        const dust=fbm4(sx*6+40, sy*6+11), lane=Math.max(0, fbm4(sx*14+3, sy*14+70)-0.5);
        let sky=128 - nightK*(48 + 30*(1 - py/wh));
        sky+=nightK*band*(dust*80 - 12 - lane*90*band);
        const sv=Math.max(0,Math.min(255,sky)); kd[idx]=kd[idx+1]=kd[idx+2]=sv; kd[idx+3]=255;
      }
      if(r2<=1){
        const edge=Math.sqrt(1-v*v);


        const litAmt = sstepM(-0.012, 0.012, facing*u - phase*edge) * sstepM(1, 0.985, r);
        const limb = 1 - Math.sqrt(1-r2);

        const qx=fbm(u*2.1+1.7, v*2.1+9.2), qy=fbm(u*2.1+8.3, v*2.1+2.8);
        const n=fbm(u*2.4+3.2*qx, v*2.4+3.2*qy);
        if(litAmt<=0 && nightK<=0){



          alpha = 0; val = 0;
        } else {


          const band=Math.abs(((n*9)%1)-0.5)*2;
          const t = Math.max(0, Math.min(1, (n - 0.28) / 0.44));
          const litV = 138 + t*95 + (1 - sstepM(0, 0.45, band))*13 - limb*18;

          const ashen = 128 - nightK*38 + t*26*nightK - limb*8;
          val = litV*litAmt + ashen*(1-litAmt);
          alpha = nightK>0 ? Math.round(255*sstepM(1, 0.985, r)) : Math.round(255*litAmt);
        }
      } else {


        const side = Math.max(0, Math.min(1, facing*u/r*0.5 + 0.5 - phase*0.35));

        const bloom = Math.exp(-(r-1)*5.5) * (0.35 + 0.65*side);
        if(nightK>0){ val = 128 + bloom*70; alpha = Math.round(255*Math.min(1, bloom*1.6)); }
        else { val = 128 + bloom * 70; if(val < 129){ val = 0; alpha = 0; } }
      }


      if(clouds>0){
        const sx=px*div/unit, sy=py*div/unit, wx=sx+wind*sy;
        const cv=fbm4(wx*2.2+cloudOff, sy*5.5) * 0.75 + fbm4(wx*7+cloudOff*2, sy*14)*0.25;
        const cover=sstepM(0.6-clouds*0.32, 0.86-clouds*0.2, cv), ci=py*ww+px;
        CL[ci]=cover;
        if(cover>0.002){

          const bil=fbm4(wx*11+cloudOff, sy*22+5)-0.5, lx=-(X)/(r||1), ly=-(Y)/(r||1);

          const big=(x2,y2)=>vnoise(x2*2.2+cloudOff, y2*5.5)*0.65+vnoise(x2*4.5+cloudOff, y2*11)*0.35;
          const b0=big(wx,sy), gx=big(wx+0.02,sy)-b0, gy=big(wx,sy+0.02)-b0;
          const facing2=Math.max(-1, Math.min(1, -(gx*lx+gy*ly)*14));
          const near=Math.exp(-Math.max(0, r-1)*1.3), thin=cover*(1-cover)*4;
          const halo=Math.exp(-(((r-haloR)/0.07)**2))*(0.3+thin)*0.8 + Math.exp(-(((r-haloR*1.03)/0.05)**2))*(0.3+thin)*0.3;
          const tone=128 - nightK*44 + bil*26 + near*(18 + 70*thin + 22*facing2) + halo*45 + (1-near)*6*facing2;
          const a2=Math.min(1, cover*(0.45+0.55*cover)*1.15);

          const ua=alpha/255, A=1-(1-ua)*(1-a2);
          val=(tone*a2 + val*ua*(1-a2))/Math.max(0.001, A); alpha=Math.round(255*A);
        }
      }
      d[idx]=d[idx+1]=d[idx+2]=Math.max(0,Math.min(255,val)); d[idx+3]=alpha;
    }
  }
  ctx.imageSmoothingEnabled=true;
  if(nightK>0){
    kctx.putImageData(kimg,0,0); ctx.drawImage(skyC,0,0,w,h);

    const n=Math.round(canonArea(w,h)/4200*(0.4+nightK));
    for(let k=0;k<n;k++){
      const x=Math.random()*w, y=Math.random()*h, m=Math.random(), br=Math.pow(m, 3);
      const cov=CL[Math.min(wh-1,(y/div)|0)*ww+Math.min(ww-1,(x/div)|0)]||0, ok=1-cov*0.95;
      if(ok<0.05) continue;
      const rad=cpx(1+br*3), a=Math.min(1,(0.5+0.5*br)*ok*(0.4+0.6*nightK));
      ctx.globalAlpha=a; ctx.fillStyle='rgb(245,245,245)'; ctx.beginPath(); ctx.arc(x,y,rad,0,Math.PI*2); ctx.fill();
      if(br>0.55){ ctx.globalAlpha=a*0.5; ctx.strokeStyle='rgb(245,245,245)'; ctx.lineWidth=cpx(0.8);
        ctx.beginPath(); ctx.moveTo(x-rad*5,y); ctx.lineTo(x+rad*5,y); ctx.moveTo(x,y-rad*5); ctx.lineTo(x,y+rad*5); ctx.stroke(); }
    }




    const star=pickWeighted([['one',38],['fireball',5],['pair',2],['none',55]], shootP);
    if(star!=='none'){
      let x0=w*(0.1+Math.random()*0.8), y0=h*(0.05+Math.random()*0.4), ang=Math.PI*(0.15+Math.random()*0.25)*(Math.random()<0.5?1:-1)+Math.PI/2, len=unit*(0.12+Math.random()*0.15);


      const reach=(star==='fireball' ? 1.6 : 1)*len, crosses=(xa,ya,a)=>{ for(let k=0;k<=12;k++){ const t=k/12, x=xa+Math.cos(a)*reach*t, y=ya+Math.sin(a)*reach*0.6*t; if(Math.hypot(x-cx,y-cy)<R*1.2) return true; } return false; };
      if(crosses(x0,y0,ang)){ x0=w-x0; ang=Math.PI-ang; }
      const fit=L=>{ const ex=x0+Math.cos(ang)*L, ey=y0+Math.sin(ang)*L*0.6; return ex>w*0.03 && ex<w*0.97 && ey>h*0.03 && ey<h*0.97; };
      for(let k=0;k<8 && !fit(reach*(1-k*0.1));k++) len*=0.9;
      const streak=(xa,ya,L,width,head,headRGB)=>{
        const x1=xa+Math.cos(ang)*L, y1=ya+Math.sin(ang)*L*0.6, g=ctx.createLinearGradient(xa,ya,x1,y1);
        g.addColorStop(0,'rgba(245,245,245,0)'); g.addColorStop(1,`rgba(250,250,250,${0.85*nightK})`);
        ctx.globalAlpha=1; ctx.strokeStyle=g; ctx.lineWidth=width; ctx.lineCap='round';
        ctx.beginPath(); ctx.moveTo(xa,ya); ctx.lineTo(x1,y1); ctx.stroke();
        if(star==='fireball'){ const gl=ctx.createRadialGradient(x1,y1,0,x1,y1,head*5); gl.addColorStop(0,`rgba(${headRGB},${0.45*nightK})`); gl.addColorStop(1,`rgba(${headRGB},0)`);
          ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(x1,y1,head*5,0,Math.PI*2); ctx.fill(); }
        ctx.fillStyle=`rgba(${headRGB},${0.9*nightK})`; ctx.beginPath(); ctx.arc(x1,y1,head,0,Math.PI*2); ctx.fill();
      };
      if(star==='one') streak(x0,y0,len,cpx(2.2),cpx(2.6),'255,255,255');
      else if(star==='fireball') streak(x0,y0,len*1.6,cpx(4.2),cpx(4.4),'226,255,236');
      else { const off=unit*(0.035+Math.random()*0.03), nx=-Math.sin(ang), ny=Math.cos(ang)*0.6;
        streak(x0,y0,len,cpx(2.2),cpx(2.6),'255,255,255'); streak(x0+nx*off+Math.cos(ang)*len*0.25, y0+ny*off+Math.sin(ang)*len*0.15, len*0.7,cpx(1.8),cpx(2.1),'255,255,255'); }
    }
    ctx.globalAlpha=1;
  }
  sctx.putImageData(img,0,0);
  ctx.drawImage(small,0,0,w,h);
  return c;
}




















function genFeathers(w, h, o){
  const unit = Math.min(w, h), R = Math.random, rnd = (a, b) => a + R()*(b - a);
  const rgbOf = hx => { const c = parseHex(hx); return [c.r, c.g, c.b]; }, base = rgbOf(o.hue || '#ECE6DC'), tip = rgbOf(o.tip || '#7C6A5C');

  const sheenA = rgbOf(o.sheenA || '#C9D6E8'), sheenB = rgbOf(o.sheenB || '#E8D6C9'), patch = rgbOf(o.patch || '#FFF4D6'), dark = rgbOf(o.dark || '#1E2238');
  const kindOf = o.kind || 'plain', sheen = o.sheen ?? 0.15;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
  const css = (c, al) => `rgba(${Math.round(Math.max(0, Math.min(255, c[0])))},${Math.round(Math.max(0, Math.min(255, c[1])))},${Math.round(Math.max(0, Math.min(255, c[2])))},${al.toFixed(3)})`;
  const lv = lightVec(o.light == null ? 315 : o.light), lm = Math.hypot(lv.lx, lv.ly), tlx = lm > 1e-4 ? -lv.lx/lm : 0, tly = lm > 1e-4 ? -lv.ly/lm : 0;
  const lightAng = Math.atan2(tly, tlx);

  const comp = ['scatter', 'drift', 'fan', 'fallen'][Math.floor(R()*4)], drift = rnd(-0.9, 0.9) + Math.PI*0.5*(R() < 0.5 ? 1 : -1);
  const n = Math.max(1, Math.round(canonArea(w, h)/(unit*unit/(cpx(1)*cpx(1)))*0 + (w*h)/(unit*unit)*(4 + 26*o.count)/(o.size*o.size*0.9 + 0.1)));
  const F = [];
  for(let k = 0; k < Math.min(400, n); k++){
    const z = o.depth > 0 ? Math.pow(R(), 0.8) : 1;
    let x = R()*w, y = R()*h, ang;
    if(comp === 'drift') ang = drift + rnd(-0.35, 0.35);
    else if(comp === 'fan'){ const cx = w*rnd(0.3, 0.7), cy = h*1.08; x = cx + (R() - 0.5)*w*0.5; y = h*rnd(0.15, 1.0); ang = Math.atan2(y - cy, x - cx) + Math.PI/2 + rnd(-0.25, 0.25); }
    else if(comp === 'fallen'){ y = h*(1 - Math.pow(R(), 1.6)*0.85); ang = rnd(-Math.PI, Math.PI); }
    else ang = rnd(-Math.PI, Math.PI);
    const kind = kindOf === 'plain' ? (R() < 0.18 ? 'plume' : R() < 0.45 ? 'flight' : 'contour') : kindOf === 'magpie' ? (R() < 0.7 ? 'flight' : 'contour') : kindOf === 'jay' ? (R() < 0.5 ? 'flight' : 'contour') : (R() < 0.6 ? 'flight' : 'contour');
    const L = unit*o.size*(kind === 'flight' ? rnd(0.32, 0.5)*(kindOf === 'magpie' || kindOf === 'raven' ? 1.25 : 1) : kind === 'plume' ? rnd(0.22, 0.34) : rnd(0.18, 0.3))*(0.55 + 0.45*z);
    F.push({ x, y, ang, kind, L, z, flip: R() < 0.5 ? 1 : -1, curl: (o.curl*0.6 + rnd(-0.12, 0.12))*(R() < 0.5 ? 1 : -1), tone: rnd(-0.08, 0.08), seed: R() });
  }
  F.sort((a, b) => a.z - b.z);

  const out = document.createElement('canvas'); out.width = w; out.height = h; const ox = out.getContext('2d', CPU);
  const shades = document.createElement('canvas'), sd = Math.max(4, Math.round(unit/90)); shades.width = Math.ceil(w/sd); shades.height = Math.ceil(h/sd);
  const sx = shades.getContext('2d', CPU);
  const bands = [[0, 0.34], [0.34, 0.67], [0.67, 1.01]];
  for(const [z0, z1] of bands){
    const group = F.filter(f => f.z >= z0 && f.z < z1); if(!group.length) continue;
    const zm = (z0 + z1)/2, blur = o.depth*(1 - zm)*(1 - zm), div = 1 + blur*7, fade = 1 - o.depth*(1 - zm)*0.65;
    const lc = document.createElement('canvas'); lc.width = Math.ceil(w/div); lc.height = Math.ceil(h/div); const x = lc.getContext('2d', CPU);
    x.scale(1/div, 1/div); x.lineCap = 'round';

    if(o.lift > 0 && lm > 1e-4){ sx.clearRect(0, 0, shades.width, shades.height); sx.save(); sx.scale(1/sd, 1/sd);
      const off = unit*0.035*o.lift*(0.4 + 0.6*zm)*Math.min(1, lm);
      for(const f of group) silhouette(sx, f, f.x - tlx*off, f.y - tly*off, 'rgba(0,0,0,1)');
      sx.restore(); ox.save(); ox.globalAlpha = 0.32*o.lift*fade*Math.min(1, lm*1.4); ox.imageSmoothingEnabled = true; ox.drawImage(shades, 0, 0, w, h); ox.restore(); }
    for(const f of group) feather(x, f);
    ox.save(); ox.globalAlpha = fade; ox.imageSmoothingEnabled = true; ox.drawImage(lc, 0, 0, w, h); ox.restore();
  }
  return out;


  function halfWidth(f, t, s){
    const lead = f.kind === 'flight' && s === f.flip ? 0.42 : 1;
    const wmax = f.kind === 'flight' ? 0.11 : f.kind === 'plume' ? 0.2 : 0.17;
    const body = Math.pow(Math.sin(Math.PI*Math.min(1, t*0.92 + 0.04)), f.kind === 'contour' ? 0.55 : 0.8);
    const tipRound = t > 0.85 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85)/0.15, 2))) : 1;
    return wmax*lead*body*tipRound*(t < 0.12 ? 0.55 + t*3.7 : 1);
  }

  function shaft(f, t){ return [f.curl*f.L*0.22*t*t, -f.L*t]; }
  function toPage(f, p, X, Y){ const c = Math.cos(f.ang), s = Math.sin(f.ang); return [X + p[0]*c - p[1]*s, Y + p[0]*s + p[1]*c]; }
  function silhouette(x, f, X, Y, fill){
    x.fillStyle = fill; x.beginPath();
    for(let i = 0; i <= 24; i++){ const t = i/24, p = shaft(f, t), hw = halfWidth(f, t, 1)*f.L, q = toPage(f, [p[0] + hw, p[1] - hw*0.4], X, Y); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }
    for(let i = 24; i >= 0; i--){ const t = i/24, p = shaft(f, t), hw = halfWidth(f, t, -1)*f.L, q = toPage(f, [p[0] - hw, p[1] - hw*0.4], X, Y); x.lineTo(q[0], q[1]); }
    x.closePath(); x.fill();
  }
  function feather(x, f){
    const L = f.L, fr = mulberryLocal(Math.floor(f.seed*1e9) >>> 0), r = (a, b) => a + fr()*(b - a);
    const fluff = Math.min(1, o.fluff + (f.kind === 'plume' ? 0.45 : 0));
    const lw = Math.max(cpx(0.35), L*0.005), barbs = Math.round(Math.min(220, L/Math.max(cpx(0.9), L*0.0065)));

    const splitAt = [[], []]; for(const si of [0, 1]){ const ns = Math.round(o.splits*6*r(0.5, 1.4)); for(let k = 0; k < ns; k++) splitAt[si].push([r(0.18, 0.9), r(0.04, 0.12)]); }
    const c = Math.cos(f.ang), s = Math.sin(f.ang);


    { const A = toPage(f, [0, 0], f.x, f.y), B = toPage(f, [0, -L], f.x, f.y), gr = x.createLinearGradient(A[0], A[1], B[0], B[1]);
      gr.addColorStop(0, css(base.map(v => v*(1 + f.tone)), 0)); gr.addColorStop(0.18, css(base.map(v => v*(1 + f.tone)), 0.42*(1 - fluff)));
      gr.addColorStop(0.75, css(mix(base, tip, 0.45).map(v => v*(1 + f.tone)), 0.5*(1 - fluff))); gr.addColorStop(1, css(mix(base, tip, 0.85).map(v => v*(1 + f.tone)), 0.5*(1 - fluff)));
      silhouette(x, f, f.x, f.y, gr); }

    const eyeK = o.marks >= 0.66 ? Math.min(1, (o.marks - 0.66)/0.34) : 0, eyeAt = shaft(f, 0.78), eyeR = L*0.14*(0.7 + 0.3*eyeK);
    if(eyeK > 0){ const E0 = toPage(f, eyeAt, f.x, f.y);
      for(const [rk, colr, al] of [[1, mix(base, patch, 0.6), 0.75], [0.78, tip, 0.9], [0.5, mix(tip, sheenA, 0.5), 0.9], [0.28, dark, 0.95]]){
        x.fillStyle = css(colr, al*eyeK); x.beginPath(); x.ellipse(E0[0], E0[1], eyeR*rk*0.82, eyeR*rk*1.1, f.ang, 0, Math.PI*2); x.fill(); } }
    for(const side of [1, -1]){
      const si = side > 0 ? 0 : 1;

      const nx = side*c, ny = side*s, lit = 1 + 0.16*Math.min(1, lm*1.5)*(nx*tlx + ny*tly);
      let open = 0;
      for(let b = 0; b < barbs; b++){
        const t = 0.03 + 0.97*b/barbs, p = shaft(f, t), hw = halfWidth(f, t, side)*L; if(hw <= 0.3) continue;

        const down = Math.max(fluff, t < 0.16 ? 1 - t/0.16 : 0);
        let lean = 0.62 + 0.25*t;
        for(const [at, wd] of splitAt[si]) if(t > at && t < at + wd) open = Math.max(open, 1 - (t - at)/wd);
        lean += open*0.85; open *= 0.8;
        const len = hw/Math.max(0.35, Math.sin(lean))*(1 + down*0.35)*r(0.94, 1.06);
        const ax = side*Math.sin(lean), ay = -Math.cos(lean);
        const bend = (0.12 + 0.25*down)*len;
        const sx0 = p[0], sy0 = p[1], ex = sx0 + ax*len, ey = sy0 + ay*len - bend*0.4;
        const mx = sx0 + ax*len*0.55 + down*r(-0.45, 0.45)*len, my = sy0 + ay*len*0.55 - bend*0.15 + down*r(-0.45, 0.45)*len;

        let tt = Math.pow(t, 1.6)*0.85;
        if(o.marks > 0.05 && o.marks < 0.66){ const band = 0.5 + 0.5*Math.sin(t*Math.PI*(5 + 6*o.marks) + f.seed*6); tt = Math.max(tt, band > 0.7 ? Math.min(1, o.marks*1.6) : 0); }
        let col = mix(base, tip, tt);


        if(kindOf === 'magpie' && side === f.flip && t < 0.62) col = mix(patch, col, Math.max(0, (t - 0.5)/0.12));
        if(kindOf === 'jay'){ const bar = 0.5 + 0.5*Math.sin(t*Math.PI*14 + f.seed*4); if(bar > 0.78 && t < 0.86) col = mix(col, dark, 0.85); if(t > 0.86) col = mix(col, patch, Math.min(1, (t - 0.86)/0.06)); }


        const shk = kindOf === 'raven' ? 1 : kindOf === 'crow' ? 0.4 : kindOf === 'magpie' ? 0.9 : kindOf === 'jay' ? 0.25 : 0.5;
        if(sheen > 0 && lm > 1e-4){ const ba = f.ang - Math.PI/2 + side*lean, face = Math.cos(2*(ba - lightAng)), sc = mix(sheenA, sheenB, 0.5 + 0.5*Math.cos(ba - lightAng + t*1.5));
          const k = sheen*shk*(0.3 + 0.7*Math.abs(face))*Math.min(1, lm*1.4)*(kindOf === 'magpie' && side === f.flip && t < 0.5 ? 0 : 1); col = mix(col, sc, Math.min(0.85, k*0.8)); }

        const inEye = eyeK > 0 && Math.hypot((mx - eyeAt[0])/0.82, (my - eyeAt[1])/1.1) < eyeR*1.05 ? 0.3 : 1;
        col = col.map(v => v*lit*(1 + f.tone));
        const P0 = toPage(f, [sx0, sy0], f.x, f.y), P1 = toPage(f, [mx, my], f.x, f.y), P2 = toPage(f, [ex, ey], f.x, f.y);
        x.strokeStyle = css(col, (0.7 - 0.3*down)*(0.8 + 0.2*r(0, 1))*inEye); x.lineWidth = lw*(1 - 0.35*down);
        x.beginPath(); x.moveTo(P0[0], P0[1]); x.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); x.stroke();

        for(let q = 0; q < Math.round(down*3); q++){ const W0 = toPage(f, [mx + r(-1, 1)*len*0.5, my + r(-1, 1)*len*0.5], f.x, f.y), W1 = toPage(f, [ex + r(-1, 1)*len*0.45, ey + r(-1, 1)*len*0.45], f.x, f.y);
          x.strokeStyle = css(col, 0.14 + 0.16*down); x.lineWidth = lw*0.7; x.beginPath(); x.moveTo(P0[0], P0[1]); x.quadraticCurveTo(W0[0], W0[1], W1[0], W1[1]); x.stroke(); }
      }
    }

    x.lineCap = 'round';
    for(let i = 0; i < 16; i++){ const t0 = i/16, t1 = (i + 1)/16, a = toPage(f, shaft(f, t0), f.x, f.y), b = toPage(f, shaft(f, t1), f.x, f.y);
      x.strokeStyle = css(mix(base, patch, 0.35).map(v => v*(1 + f.tone)), 0.85); x.lineWidth = Math.max(cpx(0.4), L*0.012*(1 - 0.8*t0));
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    const q = toPage(f, [0, L*0.07], f.x, f.y), a0 = toPage(f, [0, 0], f.x, f.y);
    x.lineWidth = Math.max(cpx(0.5), L*0.014); x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(q[0], q[1]); x.stroke();
  }
  function mulberryLocal(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
}


/* ==== stepsWhimsy.js ==== */
const WHIM_STARS = new Map();

const WHIM_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];
 
const FEATHER_BIRDS = ['plain', 'crow', 'raven', 'magpie', 'jay'];
const WHIM_SEL = (key, label, options, def) => [key, label, 'select', def || options[0], { options }];
const whimClamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;


function whimNoise(){
  const perm = new Uint8Array(512), base = [...Array(256).keys()];
  for(let i = 255; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for(let i = 0; i < 512; i++) perm[i] = base[i & 255];
  const fade = t => t*t*(3 - 2*t);
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = fade(xf), v = fade(yf);
    const a = perm[(perm[xi & 255] + yi) & 511], b = perm[(perm[(xi + 1) & 255] + yi) & 511];
    const c2 = perm[(perm[xi & 255] + yi + 1) & 511], d = perm[(perm[(xi + 1) & 255] + yi + 1) & 511];
    return ((a*(1 - u) + b*u)*(1 - v) + (c2*(1 - u) + d*u)*v)/255; };
  const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for(let o = 0; o < 4; o++){ s += vn(x*f, y*f)*a; a *= 0.5; f *= 2.07; } return s/0.9375; };
  return { vn, fbm };
}

const whimSamp = (F, ww, wh, x, y) => { x = x < 0 ? 0 : x > ww - 1.001 ? ww - 1.001 : x; y = y < 0 ? 0 : y > wh - 1.001 ? wh - 1.001 : y;
  const x0 = x | 0, y0 = y | 0, tx = x - x0, ty = y - y0, k = y0*ww + x0;
  return (F[k]*(1 - tx) + F[k + 1]*tx)*(1 - ty) + (F[k + ww]*(1 - tx) + F[k + ww + 1]*tx)*ty; };

function whimBoxBlur(F, ww, wh, R){
  const N = ww*wh, tmp = new Float32Array(N), n = 2*R + 1;
  for(let y = 0; y < wh; y++){ const r = y*ww; let s = 0; for(let x = -R; x <= R; x++) s += F[r + Math.min(ww - 1, Math.max(0, x))];
    for(let x = 0; x < ww; x++){ tmp[r + x] = s/n; s += F[r + Math.min(ww - 1, x + R + 1)] - F[r + Math.max(0, x - R)]; } }
  for(let x = 0; x < ww; x++){ let s = 0; for(let y = -R; y <= R; y++) s += tmp[Math.min(wh - 1, Math.max(0, y))*ww + x];
    for(let y = 0; y < wh; y++){ F[y*ww + x] = s/n; s += tmp[Math.min(wh - 1, y + R + 1)*ww + x] - tmp[Math.max(0, y - R)*ww + x]; } }
}









function smokeField(ww, wh, lift, drag){
  const unit = Math.min(ww, wh), N = ww*wh, { fbm } = whimNoise();
  lift = Math.max(0.4, lift);

  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5)*2;

  const haze = smoothField(ww, wh, 4, (fu, fv) => { const u = fu*ww/unit, v = fv*wh/unit, up = 1 - fv;
    const q = fbm(u*1.1 + 3.1, v*1.1 + 7.7);
    const s = fbm((u + drag*0.5*up + 0.7*q)*1.3, (v*2.8 + 0.5*q)*1.3);
    return whimClamp01((s - 0.34)/0.44)*(0.15 + 0.85*Math.pow(up, 1.4/lift)); });



  const PA = smoothField(ww, wh, 3, (fu, fv) => fbm(fu*ww/unit*2.2 + 11.3, fv*wh/unit*2.2 + 2.9));
  const PB = smoothField(ww, wh, 3, (fu, fv) => fbm(fu*ww/unit*2.2 + 41.7, fv*wh/unit*2.2 + 19.1));

  const WL = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  let W = WL[0];
  const splat = (x, y, a) => { if(!(x >= 0 && y >= 0 && x < ww - 1 && y < wh - 1)) return; const x0 = x | 0, y0 = y | 0, tx = x - x0, ty = y - y0, k = y0*ww + x0;
    W[k] += a*(1 - tx)*(1 - ty); W[k + 1] += a*tx*(1 - ty); W[k + ww] += a*(1 - tx)*ty; W[k + ww + 1] += a*tx*ty; };
  const e = 1.5, gk = unit/(2*e)*0.55, ds = 1.2;

  const curlField = F => { const CX = new Float32Array(N), CY = new Float32Array(N);
    for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const k = y*ww + x;
      CX[k] = (whimSamp(F, ww, wh, x, y + e) - whimSamp(F, ww, wh, x, y - e))*gk; CY[k] = -(whimSamp(F, ww, wh, x + e, y) - whimSamp(F, ww, wh, x - e, y))*gk; }
    return [CX, CY]; };
  const [AX, AY] = curlField(PA), [BX, BY] = curlField(PB);
  const curl = (x, y, ph) => {
    x = x < 0 ? 0 : x > ww - 1.001 ? ww - 1.001 : x; y = y < 0 ? 0 : y > wh - 1.001 ? wh - 1.001 : y;
    const x0 = x | 0, y0 = y | 0, tx = x - x0, ty = y - y0, k = y0*ww + x0, a00 = (1 - tx)*(1 - ty), a10 = tx*(1 - ty), a01 = (1 - tx)*ty, a11 = tx*ty;
    const ax = AX[k]*a00 + AX[k + 1]*a10 + AX[k + ww]*a01 + AX[k + ww + 1]*a11, ay = AY[k]*a00 + AY[k + 1]*a10 + AY[k + ww]*a01 + AY[k + ww + 1]*a11;
    const bx = BX[k]*a00 + BX[k + 1]*a10 + BX[k + ww]*a01 + BX[k + ww + 1]*a11, by = BY[k]*a00 + BY[k + 1]*a10 + BY[k + ww]*a01 + BY[k + ww + 1]*a11;
    return [ax*(1 - ph) + bx*ph, ay*(1 - ph) + by*ph]; };
  const sources = 3 + Math.floor(Math.random()*4);
  for(let s = 0; s < sources; s++){
    const sx = ww*(0.08 + Math.random()*0.84), sy = wh*(0.6 + Math.random()*0.45), strength = 0.6 + Math.random()*0.6;
    const P = Math.round(150*strength);
    for(let p = 0; p < P; p++){
      let x = sx + gauss()*unit*0.0025, y = sy + gauss()*unit*0.002;
      const ph = Math.random(), life = unit*(0.45 + Math.random()*0.9)*lift, keep = unit*0.5*lift;
      for(let t = 0; t < life; t += ds){
        const up = 1 - y/wh, age = t/(unit*0.08), turb = Math.min(2.2, age*age);
        const [cx, cy] = curl(x, y, ph);
        const vx = cx*turb + drag*0.5*(0.25 + up), vy = cy*turb - lift;

        const m = Math.hypot(vx, vy) || 1, dif = ds*0.33*Math.min(1, age); x += vx/m*ds + gauss()*dif; y += vy/m*ds + gauss()*dif;
        W = WL[t < unit*0.1 ? 0 : t < unit*0.3 ? 1 : 2];
        splat(x, y, 0.0675*strength*Math.exp(-t/keep)*Math.min(1, t/(unit*0.02)));
        if(y < -2 || x < -ww*0.2 || x > ww*1.2) break;
      }
    }
  }

  const rings = Math.random() < 0.2 ? 0 : 1 + Math.floor(Math.random()*2.2);
  for(let r = 0; r < rings; r++){
    const cx = ww*(0.15 + Math.random()*0.7), cy = wh*(0.12 + Math.random()*0.55), R = unit*(0.05 + Math.random()*0.06);
    const sq = 0.3 + Math.random()*0.25, rot = (Math.random() - 0.5)*0.5, tube = R*(0.2 + Math.random()*0.1), ph = Math.random()*6.283;
    const cr = Math.cos(rot), sr = Math.sin(rot), n = Math.round(2*Math.PI*R*tube*5); W = WL[1];
    for(let k = 0; k < n; k++){
      const t = Math.random()*6.2832, wob = 1 + 0.07*Math.sin(3*t + ph) + 0.04*Math.sin(5*t + 2*ph);
      const rr = R*wob + gauss()*tube*0.5, X = Math.cos(t)*rr, Y = Math.sin(t)*rr*sq + gauss()*tube*0.35;
      let x = cx + X*cr - Y*sr, y = cy + X*sr + Y*cr;
      const [fx, fy] = curl(x, y, 0.5); x += fx*tube*0.12; y += fy*tube*0.12;
      splat(x, y, 0.03*(0.7 + 0.3*Math.sin(t)));
    }
    for(let j = 0; j < 18; j++){
      const t = Math.PI*(0.15 + Math.random()*0.7), ph2 = Math.random();
      let x = cx + Math.cos(t)*R*cr - Math.sin(t)*R*sq*sr, y = cy + Math.cos(t)*R*sr + Math.sin(t)*R*sq*cr;
      for(let s = 0; s < R*1.8; s += ds){
        const [vx0, vy0] = curl(x, y, ph2), vx = vx0*0.8 + (cx - x)*0.004, vy = vy0*0.8 + lift*0.6, m = Math.hypot(vx, vy) || 1;
        x += vx/m*ds; y += vy/m*ds; splat(x, y, 0.0525*(1 - s/(R*1.8)));
      }
    }
  }

  const soft = [1, Math.max(1, Math.round(unit*0.003)), Math.max(2, Math.round(unit*0.007))];
  for(let l = 0; l < 3; l++){ whimBoxBlur(WL[l], ww, wh, soft[l]); if(l) whimBoxBlur(WL[l], ww, wh, soft[l]); }
  const D = new Float32Array(N);
  for(let i = 0; i < N; i++) D[i] = 1 - Math.exp(-1.7*(haze[i]*0.5 + WL[0][i] + WL[1][i] + WL[2][i]));
  return D;
}








function lightShaft(D, ww, wh, dust, light, M3){
  const unit = Math.min(ww, wh), N = ww*wh, { vn } = whimNoise();

  const ang = ((light == null ? 315 : light) - 90)*Math.PI/180, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const off = (Math.random() - 0.5)*0.5, ox = ww/2 + nx*off*unit, oy = wh/2 + ny*off*unit, bw0 = unit*(0.13 + Math.random()*0.08);
  const streak = Math.random()*100;
  const beamAt = (x, y) => { const px = x - ox, py = y - oy, along = px*dx + py*dy, across = Math.abs(px*nx + py*ny);
    const bw = bw0*(1 - 0.25*along/unit), q = across/bw;

    return 1/(1 + q*q*q*q*q*q)*(0.8 + 0.2*vn(across/unit*14 + streak, along/unit*0.7)); };
  const B = new Float32Array(N);
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++) B[y*ww + x] = beamAt(x, y);
  const st = unit*0.012, r = new Float32Array(N), g = new Float32Array(N), b = new Float32Array(N);
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x, s0 = D[i], Bi = dust > 0 ? B[i] : 0;
    let val = 128, vr = 128, vg = 128, vb = 128;
    if(s0 > 0.002 || Bi > 0.01){

      let tau = 0; for(let k = 1; k <= 8; k++) tau += whimSamp(D, ww, wh, x + dx*st*k, y + dy*st*k);
      const T = Math.exp(-0.35*tau);
      const toward = whimSamp(D, ww, wh, x + dx*1.5, y + dy*1.5), rim = whimClamp01((s0 - toward)*5)*0.25;
      const lit = s0*(0.5 + 0.5*T)*(1 + 2.4*dust*Bi) + rim*s0;

      val = 128 + 127*(1 - Math.exp(-(118*lit + 48*dust*Bi)/127)) - 22*s0*(1 - T);
      if(M3){

        const own = 118*s0*(0.5 + 0.5*T) + rim*s0*118, all = 118*lit + 48*dust*Bi, fb = all > 0 ? Math.max(0, (all - own)/all) : 0;
        const rolled = 127*(1 - Math.exp(-all/127)), dark = 22*s0*(1 - T);
        const ch = c => 128 + rolled*((1 - fb) + fb*M3.hi[c]) - dark*Math.max(0, 1 + (1 - M3.sh[c])*0.7);
        vr = ch(0); vg = ch(1); vb = ch(2);
      } else vr = vg = vb = val;
    }
    r[i] = whimClamp01(vr/255); g[i] = whimClamp01(vg/255); b[i] = whimClamp01(vb/255);
  }
  return { img: { r, g, b }, B };
}







function drawMotes(ctx, w, h, dust, beam, M3, px, area){
  if(dust <= 0.01) return;

  const MC = M3 ? (() => { const m = Math.max(...M3.hi); return M3.hi.map(v => Math.round(255*v/m)).join(','); })() : '255,255,255';
  const n = Math.round(area/(3072*3072)*3200*dust);
  for(let k = 0; k < n; k++){
    const x = Math.random()*w, y = Math.random()*h, b = Math.pow(beam ? beam(x, y) : 0.25, 1.5), near = Math.random() < 0.1, gl = Math.random();
    if(b < 0.03 && Math.random() > 0.15) continue;
    const a = (0.06 + 0.94*b)*(0.4 + 0.6*gl);
    if(near){
      const r = px(6 + Math.random()*14), g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${MC},${0.2*a})`); g.addColorStop(0.7, `rgba(${MC},${0.14*a})`); g.addColorStop(1, `rgba(${MC},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${MC},${0.85*a})`; ctx.beginPath(); ctx.arc(x, y, px(0.7 + Math.random()*1.6), 0, Math.PI*2); ctx.fill();
    }
  }
}


const LAND_BIOMES = {

  desert:   { bands:[3,5],  decay:0.18, sharp:false, amp:0.05, bump:0,   dab:'long',  horizon:0.55, pal:[[196,150,92],[214,176,118],[170,112,70],[226,196,150]] },
  grass:    { bands:[4,6],  decay:0.3,  sharp:false, amp:0.07, bump:0,   dab:'grass', horizon:0.5,  pal:[[96,134,64],[150,160,70],[70,110,72],[176,170,96]] },
  jungle:   { bands:[6,9],  decay:0.42, sharp:false, amp:0.06, bump:0.9, dab:'leaf',  horizon:0.42, pal:[[34,96,64],[60,128,70],[26,78,70],[104,140,60]] },
  plains:   { bands:[2,4],  decay:0.12, sharp:false, amp:0.018,bump:0,   dab:'long',  horizon:0.62, pal:[[196,176,104],[170,160,90],[210,190,130],[140,150,84]] },
  mountain: { bands:[6,9],  decay:0.36, sharp:true,  amp:0.15, bump:0,   dab:'rock',  horizon:0.38, wave:1.1, snow:true, pal:[[110,112,128],[130,120,118],[92,98,116],[150,140,130]] },
  mesa:     { bands:[3,5],  decay:0.2,  sharp:false, amp:0.09, bump:0,   dab:'long',  horizon:0.5,  wave:0.9, mesa:true, pal:[[176,90,58],[200,120,70],[150,70,52],[214,160,110]] },
  forest:   { bands:[4,6],  decay:0.28, sharp:false, amp:0.06, bump:0,   dab:'dot',   horizon:0.48, trees:true, pal:[[46,90,56],[70,108,60],[36,72,62],[96,120,64]] },
  tundra:   { bands:[2,4],  decay:0.15, sharp:false, amp:0.025,bump:0,   dab:'snow',  horizon:0.58, pale:true, pal:[[200,206,214],[176,186,196],[220,222,226],[160,170,170]] },
  lake:     { bands:[3,5],  decay:0.34, sharp:true,  amp:0.12, bump:0,   dab:'rock',  horizon:0.36, wave:1.1, lake:true, snow:true, pal:[[96,110,124],[120,124,120],[80,96,110],[70,100,80]] },
  coast:    { bands:[2,4],  decay:0.3,  sharp:false, amp:0.08, bump:0,   dab:'grass', horizon:0.46, sea:true, pal:[[120,140,80],[180,170,120],[96,120,80],[200,186,140]] },

  fields:   { bands:[4,6],  decay:0.22, sharp:false, amp:0.06, bump:0,   dab:'field', horizon:0.46, pal:[[150,170,70],[200,180,90],[110,140,60],[180,140,80],[130,160,90]] },

  volcano:  { bands:[3,5],  decay:0.24, sharp:false, amp:0.06, bump:0,   dab:'rock',  horizon:0.5,  cone:true, pal:[[80,70,72],[110,92,84],[60,58,64],[130,110,90]] },

  river:    { bands:[4,6],  decay:0.26, sharp:false, amp:0.075,bump:0,   dab:'grass', horizon:0.47, river:true, pal:[[96,134,64],[140,156,72],[74,112,70],[170,164,96]] },
};

const LAND_TIMES = {
  dawn:   { skyTop:[120,140,190], skyLow:[240,190,170], light:[255,214,180], shadow:[110,110,170], sun:[255,236,210], k:0.95 },
  day:    { skyTop:[90,140,210],  skyLow:[200,220,236], light:[255,248,226], shadow:[96,120,170],  sun:[255,252,236], k:1.05 },
  golden: { skyTop:[110,130,180], skyLow:[250,200,120], light:[255,200,120], shadow:[90,80,150],   sun:[255,224,160], k:1.0 },
  dusk:   { skyTop:[50,50,110],   skyLow:[220,120,110], light:[240,150,120], shadow:[70,60,120],   sun:[255,170,120], k:0.82 },
  night:  { skyTop:[14,22,48],    skyLow:[50,66,104],   light:[180,200,240], shadow:[30,40,80],    sun:[230,236,250], k:0.62, moon:true },
};





function landScene(seed, o = {}){
  const R = seedChoice(seed, 'landscape'), kinds = Object.keys(LAND_BIOMES), tkeys = Object.keys(LAND_TIMES);

  let kind = R() < 0.84 ? kinds[Math.floor(R()*10)] : kinds[10 + Math.floor(R()*2)];

  if(kind === 'grass' && seedChoice(seed, 'river')() < 0.4) kind = 'river';
  const hz = R(); let time = tkeys[Math.floor(R()*tkeys.length)]; const sx = R(), sy = R(), sr = R();
  if(o.country && LAND_BIOMES[o.country]) kind = o.country;
  if(o.time && LAND_TIMES[o.time]) time = o.time;
  const B = LAND_BIOMES[kind], pitch = Math.max(0, Math.min(1, o.tilt || 0));


  const WR = seedChoice(seed, 'landscape wind'), wind = { s: WR() < 0.5 ? -1 : 1, k: 0.3 + 0.7*WR(), vp: 0.2 + 0.6*WR(), dip: (WR() - 0.5)*1.2 };
  return { kind, B, time, TM: LAND_TIMES[time], pitch, seed, wind,
    horizon: h => Math.max(h*0.08, h*(B.horizon + (hz - 0.5)*0.08) - pitch*h*0.3),


    sun: (w, horizon, h) => { if(o.light == null || !h) return { x: w*(0.12 + sx*0.76), y: horizon*(0.25 + sy*0.5), k: 0.8 + sr*0.4 };
      const u = Math.min(w, h), p = pageSunAt(o.light, o.lightTilt ?? 100, w/u, h/u); return { x: p.x*u, y: Math.min(p.y*u, horizon*0.92), k: 0.8 + sr*0.4 }; } };
}
 
function landPalette(ck, TM){
  const lum = c => 0.299*c[0] + 0.587*c[1] + 0.114*c[2];
  const mixC = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];

  const atValue = (col, tone) => { const L = Math.max(1, lum(col)), f = tone/L; let r = [col[0]*f, col[1]*f, col[2]*f];
    const over = Math.max(r[0], r[1], r[2]) - 255; if(over > 0){ const t = Math.min(1, over/255); r = mixC(r.map(v => Math.min(255, v)), [255, 255, 255], t); } return r; };
  const css = col => `rgb(${Math.max(0, Math.min(255, col[0] | 0))},${Math.max(0, Math.min(255, col[1] | 0))},${Math.max(0, Math.min(255, col[2] | 0))})`;
  const paint = (tone, col) => { if(ck <= 0 || !col) return `rgb(${tone | 0},${tone | 0},${tone | 0})`;
    const v = Math.max(0, Math.min(255, tone*(1 + (TM.k - 1)*ck))); return css(mixC([tone, tone, tone], atValue(col, v), ck)); };
  const rgba = (tone, col, a) => paint(tone, col).replace('rgb', 'rgba').replace(')', `,${a})`);
  const jitHue = (col, amt) => [col[0]*(1 + (Math.random() - 0.5)*amt), col[1]*(1 + (Math.random() - 0.5)*amt), col[2]*(1 + (Math.random() - 0.5)*amt)];
  return { paint, rgba, mixC, jitHue };
}








function paintEvergreen(ctx, x, y, th, dark, light, sunSide, paint, tone, unit){

  const u = unit || th*8, rows = Math.max(6, Math.min(70, Math.round(th/(u*0.0075)))), lw = Math.max(cpx(0.6), Math.min(th*0.03, u*0.0045));
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.9; ctx.strokeStyle = paint(Math.max(0, tone - 30), dark); ctx.lineWidth = Math.max(cpx(0.6), th*0.025);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5)*th*0.02, y - th); ctx.stroke();
  ctx.strokeStyle = paint(tone, dark); ctx.lineWidth = lw;
  for(let r = 0; r < rows; r++){
    const t = (r + 0.5)/rows, yy = y - th*(1 - t)*0.97, wdt = th*(0.03 + 0.3*Math.pow(t, 0.95))*(0.85 + Math.random()*0.3), n = 2 + Math.floor(t*(4 + th/(u*0.06)));
    for(const side of [-1, 1]) for(let k = 0; k < n; k++){
      const reach = wdt*(0.35 + Math.random()*0.7), droop = Math.min(th*(0.025 + 0.05*t), u*0.03)*(0.6 + Math.random()*0.8);
      ctx.globalAlpha = 0.75 + Math.random()*0.2;
      ctx.beginPath(); ctx.moveTo(x + side*wdt*0.05, yy - th*0.02 + (Math.random() - 0.5)*th*0.02);
      ctx.quadraticCurveTo(x + side*reach*0.5, yy - th*0.01, x + side*reach, yy + droop); ctx.stroke(); }
  }

  ctx.strokeStyle = paint(Math.min(255, tone + 45), light); ctx.lineWidth = lw*0.8;
  for(let r = 1; r < rows; r++){ if(Math.random() < 0.35) continue;
    const t = (r + 0.5)/rows, yy = y - th*(1 - t)*0.97, wdt = th*(0.03 + 0.3*Math.pow(t, 0.95));
    ctx.globalAlpha = 0.45 + Math.random()*0.3;
    ctx.beginPath(); ctx.moveTo(x + sunSide*wdt*0.25, yy - th*0.015); ctx.lineTo(x + sunSide*wdt*(0.6 + Math.random()*0.35), yy + Math.min(th*0.03*t, u*0.015)); ctx.stroke(); }
}
 
function paintBush(ctx, x, y, r, dark, light, sunSide, paint, tone){
  for(let pass = 0; pass < 2; pass++){
    const n = pass ? 12 : 26;
    for(let k = 0; k < n; k++){
      const a = Math.random()*Math.PI, rr = Math.sqrt(Math.random())*r, px = x + Math.cos(a)*rr*(pass ? 0.8 : 1) + (pass ? sunSide*r*0.25 : 0),
        py = y - Math.sin(a)*rr*0.85 - (pass ? r*0.25 : 0), dr = r*(0.12 + Math.random()*0.12);
      ctx.globalAlpha = pass ? 0.45 + Math.random()*0.3 : 0.75;
      ctx.fillStyle = pass ? paint(Math.min(255, tone + 55), light) : paint(Math.min(255, tone + 10), dark);
      ctx.beginPath(); ctx.ellipse(px, py, dr*1.3, dr*0.8, (Math.random() - 0.5)*0.8, 0, Math.PI*2); ctx.fill(); }
  }
}





function paintKnife(ctx, prof, amp, unit, sunSide, light, shade, paint, tone, snowy){
  const peaks = [];
  for(let j = 2; j < prof.length - 2; j++){ const y = prof[j][1]; if(y <= prof[j - 1][1] && y <= prof[j + 1][1] && y <= prof[j - 2][1] && y <= prof[j + 2][1]) peaks.push(j); }
  const sliver = (x0, y0, dir, len, wd, col, a) => {
    const x1 = x0 + dir*len*(0.55 + Math.random()*0.4), y1 = y0 + len, wob = (Math.random() - 0.5)*wd;
    ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1)/2 + wob + dir*wd, (y0 + y1)/2, x1, y1); ctx.lineTo(x1 - dir*wd*0.3, y1 - len*0.02);
    ctx.quadraticCurveTo((x0 + x1)/2 + wob - dir*wd*0.2, (y0 + y1)/2, x0 - dir*wd*0.4, y0 + len*0.02); ctx.closePath(); ctx.fill(); };

  for(let j = 1; j < prof.length - 1; j += 2){
    const dy = prof[j + 1][1] - prof[j - 1][1], dx = prof[j + 1][0] - prof[j - 1][0], facing = dy*sunSide/(Math.hypot(dx, dy) || 1);
    if(Math.abs(facing) < 0.1 || Math.random() < 0.2) continue;
    const [x0, y0] = prof[j], len = amp*(0.25 + Math.random()*0.6)*Math.min(1, Math.abs(facing)*2.4), lit = facing > 0;
    ctx.globalAlpha = (lit ? 0.38 : 0.28)*(0.6 + Math.random()*0.6); ctx.strokeStyle = lit ? paint(Math.min(255, tone + (snowy ? 85 : 50)), light) : paint(Math.max(0, tone - 35), shade);
    ctx.lineWidth = unit*(0.004 + Math.random()*0.007); ctx.lineCap = 'butt';
    const dir = lit ? sunSide : -sunSide;
    ctx.beginPath(); ctx.moveTo(x0, y0 + unit*0.002); ctx.lineTo(x0 + dir*len*0.55, y0 + len); ctx.stroke();
  }
  for(const j of peaks){
    const [px, py] = prof[j], strokes = 3 + Math.floor(Math.random()*5);
    for(let k = 0; k < strokes; k++){

      const off = Math.floor(Math.random()*6)*sunSide, q = prof[Math.max(0, Math.min(prof.length - 1, j + off))];
      const len = amp*(0.25 + Math.random()*0.55), wd = unit*(0.004 + Math.random()*0.01);
      sliver(q[0], q[1] + unit*0.002, sunSide, len, wd, paint(Math.min(255, tone + (snowy ? 75 : 45)), light), 0.55 + Math.random()*0.35);
    }
    for(let k = 0; k < Math.ceil(strokes*0.6); k++){
      const off = -Math.floor(Math.random()*6)*sunSide, q = prof[Math.max(0, Math.min(prof.length - 1, j + off))];
      sliver(q[0], q[1] + unit*0.003, -sunSide, amp*(0.2 + Math.random()*0.45), unit*(0.004 + Math.random()*0.008), paint(Math.max(0, tone - 25), shade), 0.35 + Math.random()*0.25);
    }
    void px; void py;
  }
}
 
function paintMist(ctx, w, top, bottom, haze, paint, k){
  if(!(bottom > top)) return;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, paint(200, haze).replace('rgb', 'rgba').replace(')', ',0)'));
  g.addColorStop(0.5, paint(200, haze).replace('rgb', 'rgba').replace(')', `,${0.5*k})`));
  g.addColorStop(0.75, paint(200, haze).replace('rgb', 'rgba').replace(')', `,${0.6*k})`));
  g.addColorStop(1, paint(200, haze).replace('rgb', 'rgba').replace(')', ',0)'));
  ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(-10, top, w + 20, bottom - top);
}

 
function paintSky(ctx, w, h, S, o){
  const ck = o.colour || 0, zoom = o.size || 1, unit = Math.min(w, h), TM = S.TM, horizon = S.horizon(h), sun = S.sun(w, horizon, h);
  const { paint, rgba, mixC } = landPalette(ck, TM), pick = a => a[Math.floor(Math.random()*a.length)];
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, paint(150, TM.skyTop)); sky.addColorStop(1, paint(132, TM.skyLow));
  ctx.globalAlpha = 1; ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  ctx.lineCap = 'round';
  for(let k = 0, n = Math.round(w/(unit*0.025)); k < n; k++){
    const x = Math.random()*w, y = Math.random()*horizon*1.05, len = unit*(0.08 + Math.random()*0.12), a = (Math.random() < 0.5 ? 1 : -1)*(0.6 + Math.random()*0.35);
    const f = Math.max(0, Math.min(1, y/horizon));
    ctx.globalAlpha = 0.07; ctx.strokeStyle = paint(150 - f*18 + (Math.random() - 0.5)*16, mixC(TM.skyTop, TM.skyLow, f)); ctx.lineWidth = unit*(0.012 + Math.random()*0.014);
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a)*len/2, y - Math.sin(a)*len/2); ctx.lineTo(x + Math.cos(a)*len/2, y + Math.sin(a)*len/2); ctx.stroke(); }

  { const R = unit*(TM.moon ? 0.035 : 0.05)*sun.k, gl = ctx.createRadialGradient(sun.x, sun.y, R*0.5, sun.x, sun.y, R*6);
    gl.addColorStop(0, rgba(190, TM.sun, 0.45)); gl.addColorStop(1, rgba(150, TM.skyLow, 0));
    ctx.fillStyle = gl; ctx.fillRect(sun.x - R*6, sun.y - R*6, R*12, R*12);
    ctx.globalAlpha = 0.85; ctx.fillStyle = paint(212, TM.sun); ctx.beginPath(); ctx.arc(sun.x, sun.y, R, 0, Math.PI*2); ctx.fill(); }

  const ckind = o.clouds && o.clouds !== 'seed' ? o.clouds : pick(['cumulus', 'cumulus', 'stratus', 'cirrus', 'mixed']);
  const cloudLit = TM.light, cloudShade = mixC(TM.shadow, TM.skyTop, 0.4);
  const cumulus = (cx, cy, cw) => {
    const n = Math.round(26 + Math.random()*30), baseY = cy + cw*0.12;
    for(let k = 0; k < n; k++){

      const u = (Math.random()*2 - 1), rr = cw*(0.12 + Math.random()*0.16)*(1 - Math.abs(u)*0.45);
      const x = cx + u*cw*0.55, top = Math.sqrt(Math.max(0, 1 - u*u)), y = baseY - rr*0.4 - Math.random()*cw*0.32*top;
      const up = Math.max(0, Math.min(1, (baseY - y)/(cw*0.4)));
      const tone = 158 + up*50 + (Math.random() - 0.5)*10;
      ctx.globalAlpha = 0.35 + Math.random()*0.25; ctx.fillStyle = paint(tone, mixC(cloudShade, cloudLit, up));
      ctx.beginPath(); ctx.ellipse(x, Math.min(y, baseY - rr*0.35), rr, rr*0.82, 0, 0, Math.PI*2); ctx.fill();
    }

    ctx.globalAlpha = 0.3; ctx.fillStyle = paint(150, cloudShade);
    for(let k = 0; k < 4; k++){ ctx.beginPath(); ctx.ellipse(cx + (Math.random() - 0.5)*cw*0.3, baseY - cw*0.02*k, cw*(0.45 - k*0.06), cw*0.035, 0, 0, Math.PI*2); ctx.fill(); }
  };
  const stratus = cy => { const n = Math.round(10 + Math.random()*10);
    for(let k = 0; k < n; k++){ const x = Math.random()*w, len = w*(0.15 + Math.random()*0.35), th = unit*(0.006 + Math.random()*0.014), y = cy + (Math.random() - 0.5)*unit*0.05;
      const lit = Math.random(); ctx.globalAlpha = 0.16 + Math.random()*0.16; ctx.fillStyle = paint(170 + lit*30, mixC(cloudShade, cloudLit, lit));
      ctx.beginPath(); ctx.ellipse(x, y, len/2, th, (Math.random() - 0.5)*0.03, 0, Math.PI*2); ctx.fill(); } };
  const cirrus = () => { const n = Math.round(8 + Math.random()*10); ctx.lineCap = 'round';
    for(let k = 0; k < n; k++){ const x = Math.random()*w, y = horizon*(0.08 + Math.random()*0.5), len = unit*(0.08 + Math.random()*0.2), bend = (Math.random() - 0.5)*len*0.5, ang = (Math.random() - 0.5)*0.4;
      for(let p = 0; p < 3; p++){ ctx.globalAlpha = 0.12 + Math.random()*0.1; ctx.strokeStyle = paint(196, cloudLit); ctx.lineWidth = unit*(0.002 + Math.random()*0.004);
        const ox = x + p*unit*0.004, oy = y + p*unit*0.006; ctx.beginPath(); ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo(ox + Math.cos(ang)*len/2, oy + Math.sin(ang)*len/2 + bend*0.3, ox + Math.cos(ang)*len, oy + Math.sin(ang)*len + bend); ctx.stroke(); } } };
  if(ckind === 'cumulus' || ckind === 'mixed'){ const n = 1 + Math.floor(Math.random()*4); for(let k = 0; k < n; k++) cumulus(Math.random()*w, horizon*(0.2 + Math.random()*0.55), unit*(0.12 + Math.random()*0.16)*zoom); }
  if(ckind === 'stratus' || ckind === 'mixed') for(let k = 0; k < 2; k++) stratus(horizon*(0.2 + Math.random()*0.65));
  if(ckind === 'cirrus') cirrus();
  ctx.globalAlpha = 1;
}




function landSoft(ctx, x, y, rx, ry, rgba, tone, col, a){ if(!(rx > 0 && ry > 0)) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, ry/rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(tone, col, a)); g.addColorStop(0.6, rgba(tone, col, a*0.55)); g.addColorStop(1, rgba(tone, col, 0));
  ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI*2); ctx.fill(); ctx.restore(); }




















function landMarks(ctx, o){
  const { kind, prof, t, i, tone, bandCol, pal, face, base, unit, w, h, horizon, wl, sunSide, paint, rgba, mixC, TM, zoom, R, wind, cone } = o;
  const rnd = (a, b) => a + (b - a)*R(), n = prof.length, px0 = prof[0][0], pdx = (prof[n - 1][0] - px0)/(n - 1) || 1;
  const yAt = x => { const f = (x - px0)/pdx, j = Math.max(0, Math.min(n - 2, Math.floor(f))), u = Math.max(0, Math.min(1, f - j)); return Math.min(wl, prof[j][1]*(1 - u) + prof[j + 1][1]*u); };
  const G = y => Math.max(0.03, Math.min(1.1, (y - horizon)/Math.max(1, h - horizon))), S = y => (0.15 + 0.85*G(y))*zoom, C = y => 0.4 + 0.6*Math.min(1, G(y)*1.8);
  const tv = (d, y) => Math.max(0, Math.min(255, tone + d*1.5*C(y))), lite = mixC(bandCol, TM.light, 0.45), shade = mixC(bandCol, TM.shadow, 0.45), bot = Math.min(h + 40, wl), ys = prof.map(p => Math.min(p[1], wl));
  const ytop = Math.min(...ys), pick = a => a[Math.floor(R()*a.length)];

  const brush = (x0, y0, x1, y1, wd, v, col, a) => { ctx.lineCap = 'butt'; ctx.globalAlpha = a; ctx.strokeStyle = paint(v, col); ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 - wd*0.4, x1, y1); ctx.stroke();
    ctx.globalAlpha = a*0.6; ctx.strokeStyle = paint(Math.max(0, Math.min(255, v + (R() < 0.5 ? -14 : 14))), col); ctx.lineWidth = wd*0.4; ctx.beginPath(); ctx.moveTo(x0, y0 - wd*0.18); ctx.lineTo(x1, y1 - wd*0.18); ctx.stroke(); ctx.lineCap = 'round'; };
  const line = (pts, v, col, a, wd) => { if(pts.length < 2) return; ctx.globalAlpha = a; ctx.strokeStyle = paint(v, col); ctx.lineWidth = wd; ctx.beginPath(); pts.forEach(([x, y], q) => q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const dab = (x, y, rx, ry, v, col, a, rot = 0) => { ctx.globalAlpha = a; ctx.fillStyle = paint(v, col); ctx.beginPath(); ctx.ellipse(x, y, Math.max(1e-3, rx), Math.max(1e-3, ry), rot, 0, Math.PI*2); ctx.fill(); };
  const soft = (x, y, rx, ry, v, col, a) => landSoft(ctx, x, y, rx, ry, rgba, v, col, a);
  const shape = pts => { ctx.beginPath(); pts.forEach(([x, y], q) => q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  const between = (A, Bp) => shape([...A, ...Bp.slice().reverse()]);

  const along = (down, x0 = -20, x1 = w + 20) => { const pts = [], st = Math.max(unit*0.004, (x1 - x0)/160); for(let x = x0; x <= x1 + st*0.5; x += st) pts.push([x, yAt(x) + down]); return pts; };
  const steepAt = x => Math.abs(yAt(x + unit*0.01) - yAt(x - unit*0.01))/(unit*0.02);

  const apron = (x, ay, fh, nk) => { soft(x, ay + fh*0.6, fh*0.7, fh*0.45, tv(16, ay + fh), lite, 0.35);
    for(let k = 0; k < nk*0.6; k++){ const u = Math.pow(R(), 0.7), sy = ay + fh*Math.pow(u, 1.6), r = unit*0.003*S(sy)*(0.5 + 2*u), up = R() < 0.5;
    dab(x + (R() - 0.5)*fh*(0.2 + 1.2*u), sy, r, r*0.65, tv(up ? 26 : -30, sy), up ? lite : shade, 0.4); } };
  const grassy = kind === 'grass' || kind === 'plains' || kind === 'river' || kind === 'coast';

  ctx.save(); ctx.beginPath(); ctx.moveTo(px0, bot); prof.forEach(([x, y]) => ctx.lineTo(x, Math.min(y, wl))); ctx.lineTo(prof[n - 1][0], bot); ctx.closePath(); ctx.clip();
  if(grassy){
    for(let q = 0, nh = 2 + Math.floor(R()*3) + (kind === 'plains' ? 2 : 0); q < nh; q++){ const x = w*R(), y = yAt(x) + face*rnd(0.15, 0.7), rx = unit*rnd(0.14, 0.34)*S(y)*(kind === 'plains' ? 1.4 : 1), up = R() < 0.7;
      soft(x, y, rx, rx*G(y)*rnd(0.45, 0.7), tv(up ? 40 : -20, y), up ? lite : shade, 0.7); soft(x - wind.s*rx*0.4, y, rx*0.55, rx*G(y)*0.35, tv(up ? 48 : -26, y), up ? lite : shade, 0.5); }
    if(R() < 0.65){ const lightSp = R() < 0.6, fc = lightSp ? pick([[250, 246, 232], [240, 212, 92], [236, 236, 244]]) : pick([[196, 52, 44], [112, 86, 176], [176, 70, 120]]), dv = lightSp ? 34 : -34;
      for(let q = 0, nd = 1 + Math.floor(R()*3); q < nd; q++){ const cx = w*R(), y0 = yAt(cx) + face*rnd(0.1, 0.6), g = G(y0), span = unit*rnd(0.15, 0.4)*S(y0);
        soft(cx, y0, span, span*g*0.3, tv(dv*0.8, y0), fc, 0.6);
        if(g > 0.3) for(let k = 0, nk = Math.round(span/unit*1400*g); k < nk; k++){ const u = (R() + R() + R() - 1.5)/1.5, x = cx + u*span, y = y0 + (R() - 0.5)*span*g*0.4*(1 - Math.abs(u)), r = unit*0.0045*S(y)*(0.6 + 0.8*R());
          dab(x, y, r, r*0.7, tv(dv*(R() < 0.12 ? 2 : 1.2), y), fc, 0.85); } } }
    if(kind !== 'coast' && R() < 0.25){ const cx = w*R(), y0 = yAt(cx) + face*rnd(0.15, 0.45), span = unit*rnd(0.2, 0.45)*S(y0), ns = 3 + Math.floor(R()*4), dh = span*G(y0)*rnd(0.06, 0.1);
      const ySm = x => { let a = 0; for(let q = -4; q <= 4; q++) a += yAt(x + q*span*0.06); return a/9 + (y0 - yAt(cx)); }, strip = k => { const pts = []; for(let q = 0; q <= 24; q++){ const u = q/24*2 - 1, x = cx + u*span; pts.push([x, ySm(x) + k*dh*Math.sqrt(1 - u*u)]); } return pts; };
      if(G(y0) > 0.25) for(let k = 0; k < ns; k++){ between(strip(k), strip(k + 1)); ctx.globalAlpha = 0.42; ctx.fillStyle = paint(tv(k % 2 ? 26 : -18, y0), k % 2 ? mixC(bandCol, [214, 190, 110], 0.5) : bandCol); ctx.fill(); } }
    for(let k = 0, nb = Math.round(w/unit*70); k < nb; k++){ const x = w*R(), y = yAt(x) + face*Math.pow(R(), 0.8)*0.95; if(G(y) < 0.5) continue;
      const up = R() < 0.5, lean = wind.s*wind.k*0.45 + (R() - 0.5)*0.3;
      for(let b = 0, nbl = 3 + Math.floor(R()*4); b < nbl; b++){ const hb = unit*rnd(0.016, 0.036)*S(y), a = lean + (b - nbl/2)*0.18 + (R() - 0.5)*0.15, bx = x + (b - nbl/2)*unit*0.003*S(y), tx = bx + Math.sin(a)*hb, ty = y - Math.cos(a)*hb;
        brush(bx, y, tx, ty, unit*0.005*S(y), tv(up ? 20 : -28, y), up ? lite : shade, 0.45);
        if(R() < 0.25) dab(tx, ty, hb*0.08, hb*0.18, tv(32, y), lite, 0.65, a); } }
    if(kind === 'coast' && wl < h){ const hs = unit*0.012*S(wl);
      for(let x = -10; x < w + 10; x += unit*0.006){ if(yAt(x) > wl - hs*1.5) continue; ctx.globalAlpha = 0.4; ctx.fillStyle = paint(Math.min(250, tone + 50), mixC(TM.skyLow, [236, 226, 200], 0.4)); ctx.fillRect(x, wl - hs, unit*0.0062, hs);
        if(R() < 0.08) dab(x, wl, unit*rnd(0.008, 0.025)*S(wl), hs*rnd(0.6, 1.4), Math.min(250, tone + 70), mixC([244, 246, 250], TM.light, 0.3), 0.5); } }
  }
  if(kind === 'fields'){
    const vx = w*wind.vp, b2 = Math.min(h + 40, base + face*1.25), nt = 1 + Math.floor(R()*1.5 + (b2 - ytop)/Math.max(1, h - horizon)*3), dmax = b2 - Math.min(...ys.map(y => y)), hedges = [];
    const ray = (x, yref) => y => vx + (x - vx)*(y - horizon)/Math.max(1, yref - horizon);


    for(let k = 0; k < nt; k++){ const d0 = dmax*Math.pow(k/nt, 0.85), d1 = dmax*Math.pow((k + 1)/nt, 0.85), yB = Math.max(horizon + 1, base + d0), yF = Math.max(yB + 1, base + d1);
      const gs = Math.max(unit*0.01, yF - horizon), ft = Math.max(0.2, (yB - horizon)/Math.max(1, yF - horizon)), xL = vx - (vx + 20)/ft, xR = vx + (w + 20 - vx)/ft;
      if(k + 1 < nt) hedges.push(along(d1));
      for(let xa = xL - R()*gs; xa < xR;){ const xb = xa + gs*rnd(0.5, 1.6)*zoom, A = ray(xa, yF), Bq = ray(xb, yF), kind2 = R(), col = mixC(pick(pal), TM.skyLow, (1 - G(yF))*0.5);
        const qx0 = Math.min(A(yB), A(yF)), qx1 = Math.max(Bq(yB), Bq(yF));
        if(qx1 < -20 || qx0 > w + 20){ xa = xb; continue; }
        const cut = (d, y) => along(d, Math.max(-20, A(y)), Math.min(w + 20, Bq(y)));
        between(cut(d0, yB), cut(d1, yF)); ctx.globalAlpha = 0.55; ctx.fillStyle = paint(tv((R() < 0.5 ? 1 : -1)*rnd(10, 30), yF), col); ctx.fill();
        if(kind2 < 0.45 && G(yF) > 0.15){ const rs = unit*0.026*S(yF)*rnd(0.7, 1.3);
          for(let x = xa + rs*R(); x < xb; x += rs){ const Rr = ray(x, yF), ya0 = yAt(Rr(yB)) + d0, yz0 = yAt(Rr(yF)) + d1; if(Rr(yF) < -20 || Rr(yB) > w + 20) continue;
            for(let s = 0; s < 6; s++){ const ya = ya0 + (yz0 - ya0)*s/6, yz = ya0 + (yz0 - ya0)*(s + 1)/6;
              brush(Rr(ya), ya, Rr(yz), yz, rs*0.36*Math.max(0.25, G((ya + yz)/2)/G(yF)), tv(-32, yz), mixC(col, TM.shadow, 0.4), 0.42); } } }
        else if(kind2 < 0.7){ const dh = (d1 - d0)/(3 + Math.floor(R()*4)); for(let q = 1, d = d0 + dh; d + dh <= d1 + 0.5; q++, d += dh) if(q % 2){ between(cut(d, base + d), cut(d + dh, base + d + dh)); ctx.globalAlpha = 0.4; ctx.fillStyle = paint(tv(24, base + d), mixC(col, TM.light, 0.3)); ctx.fill(); } }
        else for(let q = 0, nq = Math.round((xb - xa)/unit*60*G(yF)); q < nq; q++){ const u = R(), Rr = ray(xa + (xb - xa)*u, yF), ya0 = yAt(Rr(yB)) + d0, y = ya0 + (yAt(Rr(yF)) + d1 - ya0)*R(), x = Rr(y), r = unit*0.004*S(y);
          brush(x - r, y, x + r, y - r*0.2, r*0.7, tv(R() < 0.5 ? 24 : -24, y), R() < 0.5 ? lite : shade, 0.45); }
        if(R() < 0.65) hedges.push({ ray: A, y0: yB, y1: yF, d0, d1 });
        xa = xb; } }

    const bush = (x, y) => { const r = unit*0.013*S(y)*rnd(0.7, 1.3)*(R() < 0.06 ? 2 : 1); dab(x, y - r*0.4, r, r*0.75, tv(-48, y), shade, 0.62); if(R() < 0.6) dab(x + sunSide*r*0.3, y - r*0.75, r*0.55, r*0.38, tv(16, y), lite, 0.45); };
    for(const hd of hedges){ if(Array.isArray(hd)){ if(R() < 0.6) for(let q = 0; q < hd.length; q++){ const [x, y] = hd[q]; if(R() < 0.85) bush(x, y); if(hd[q + 1] && R() < 0.85) bush((x + hd[q + 1][0])/2, (y + hd[q + 1][1])/2); } continue; }

      const sl = Math.hypot(hd.ray(hd.y1) - hd.ray(hd.y0), hd.y1 - hd.y0)/Math.max(1e-3, hd.y1 - hd.y0);
      for(let y = Math.max(hd.y0, horizon + (h - horizon)*0.05); y < hd.y1; y += unit*0.013*S(y)*0.7/sl){ const x = hd.ray(y), yy = yAt(x) + hd.d0 + (hd.d1 - hd.d0)*(y - hd.y0)/Math.max(1, hd.y1 - hd.y0); if(x > -20 && x < w + 20 && R() < 0.85) bush(x, yy); } }
  }
  if(kind === 'forest' || kind === 'jungle'){ const jg = kind === 'jungle';
    for(let d = face*0.04*R(), rows = 0; d < face*0.95 && rows < 30; rows++){ const g = G(base + d), cr = unit*0.028*S(base + d)*(jg ? 1.3 : 1), a = 0.2 + 0.18*Math.min(1, g*2);
      for(let x = -cr*R(); x < w + cr; x += cr*rnd(0.9, 1.7)){ const y = yAt(x) + d + cr*(0.5 + (R() - 0.5)*0.5), fl = 0.55 + 0.45*g, rr = cr*rnd(0.75, 1.2);
        dab(x, y + rr*0.3, rr*1.05, rr*0.75*fl, tv(-28, y), shade, a); dab(x + sunSide*rr*0.28, y - rr*0.15, rr*0.6, rr*0.4*fl, tv(22, y), lite, a*0.9); }
      d += cr*(0.6 + 0.5*g); }
    for(let q = 0, nq = 2 + Math.floor(R()*4); q < nq; q++){ const x = w*R(), y = yAt(x) + face*rnd(0.15, 0.75), rx = unit*rnd(0.15, 0.4)*S(y), up = R() < 0.4; soft(x, y, rx, rx*G(y)*0.5, tv(up ? 22 : -30, y), up ? lite : shade, 0.45); }
    if(R() < 0.4){ const x = w*R(), y = yAt(x) + face*rnd(0.3, 0.6), rx = unit*rnd(0.08, 0.18)*S(y); soft(x, y, rx, rx*G(y)*0.4, tv(22, y), mixC(bandCol, [170, 170, 96], 0.5), 0.55); }
    if(jg && t < 0.95){ const y0 = base + face*0.4, y1 = base + face*0.95, g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, rgba(205, TM.skyLow, 0)); g.addColorStop(0.65, rgba(205, TM.skyLow, 0.3*(1.1 - t))); g.addColorStop(1, rgba(205, TM.skyLow, 0)); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(-20, y0, w + 40, y1 - y0); }
  }
  if(kind === 'mountain' || kind === 'lake' || kind === 'volcano'){
    for(let q = 0, nq = Math.round((10 + 30*t)*(kind === 'volcano' ? 0.5 : 1)); q < nq; q++){ const x = w*R(), y = yAt(x) + face*Math.pow(R(), 1.4)*0.7, len = unit*rnd(0.02, 0.07)*S(y), a = wind.dip + (R() - 0.5)*0.3, wd = unit*0.0022*S(y), pts = [];
      for(let s = 0; s <= 4; s++) pts.push([x + Math.cos(a)*len*s/4 + (s && s < 4 ? (R() - 0.5)*len*0.12 : 0), y + Math.sin(a)*len*s/4]);
      line(pts, tv(-46, y), shade, 0.55, wd*1.4); line(pts.map(([px, py]) => [px - sunSide*wd*1.4, py - wd]), tv(36, y), lite, 0.45, wd); }
    if(kind !== 'volcano') for(let q = 0, ns = 1 + Math.floor(R()*3); q < ns; q++){ let x = w*R(); for(let k = 0; k < 12 && steepAt(x) < 0.3; k++) x = w*R(); apron(x, yAt(x) + face*0.04, face*rnd(0.2, 0.45), Math.round(50 + 120*t)); }
    if(kind === 'volcano'){ for(let k = 0, nk = Math.round(w/unit*120); k < nk; k++){ const x = w*R(), y = yAt(x) + face*R()*0.9, r = unit*0.002*S(y); dab(x, y, r, r*0.7, tv(-42, y), shade, 0.45); }
      if(cone && i === cone.band){ const top = base - cone.hgt*0.93, old = R() < 0.55, ng = old ? 10 + Math.floor(R()*7) : 5 + Math.floor(R()*3), wd = cone.half*0.012;
        const on = (ph, s) => { const ss = Math.pow(s, 1.15); return [cone.x + cone.half*Math.min(1, ss)*Math.sin(ph) + Math.max(0, ss - 1)*cone.half*Math.sin(ph)*1.5, top + (base - top)*ss + face*0.12*ss*Math.cos(ph)]; };

        for(let g = 0; g < ng; g++){ const ph0 = ((g + R()*0.8 + 0.1)/ng*2 - 1)*1.25, s0 = rnd(0.06, 0.3), s1 = rnd(0.55, 1), wob = rnd(0.03, 0.08), wf = rnd(4, 9), wp = R()*6, pts = [];
          for(let s = s0; s <= s1; s += 0.04) pts.push(on(ph0 + Math.sin(s*wf + wp)*wob, s));
          for(let q = 0; q + 1 < pts.length; q++){ const u = q/(pts.length - 1), env = Math.sin(Math.PI*Math.min(1, u*1.3)), wq = wd*(0.4 + 1.2*u)*(old ? 1.5 : 1);
            line([pts[q], pts[q + 1]], tone - 44, shade, (old ? 0.55 : 0.35)*env, wq); line([[pts[q][0] - sunSide*wq*1.2, pts[q][1]], [pts[q + 1][0] - sunSide*wq*1.2, pts[q + 1][1]]], tone + 30, lite, (old ? 0.4 : 0.25)*env, wq*0.6); } }
        const ph = rnd(-0.9, 0.9), aa = R() < 0.5, Lp = [], Rp = [], mid = [];
        const mf = rnd(5, 9), mp = R()*6; for(let s = 0.08; s <= 1.3; s += 0.04){ const [x, y] = on(ph + Math.sin(s*mf + mp)*0.06*s, s), hw = cone.half*(0.012 + 0.05*s)*(0.8 + 0.4*Math.sin(s*13 + mp)); Lp.push([x - hw, y]); Rp.push([x + hw, y]); mid.push([x, y, hw]); }
        between(Lp, Rp); ctx.globalAlpha = 0.6; ctx.fillStyle = paint(Math.max(0, tone - 58), mixC(bandCol, [40, 30, 30], 0.5)); ctx.fill();
        for(const [x, y, hw] of mid) for(let k = 0; k < 3; k++){ const bx = x + (R() - 0.5)*hw*1.8, r = hw*rnd(0.18, 0.38);
          if(aa){ ctx.globalAlpha = 0.5; ctx.fillStyle = paint(tv(R() < 0.5 ? -72 : -20, y), shade); ctx.fillRect(bx - r, y - r*0.5, r*2, r); }
          else dab(bx, y, r*1.3, r*0.6, tv(R() < 0.5 ? -68 : -24, y), shade, 0.5); }
        if(!aa){ const [x, y, hw] = mid[mid.length - 1]; for(let k = 0; k < 4; k++) dab(x + (k - 1.5)*hw*0.9, y + hw*rnd(0.1, 0.5), hw*0.5, hw*0.3, tv(-58, y), shade, 0.6); } } }
  }
  if(kind === 'mesa'){ const yfl = ys.slice().sort((a, b) => a - b)[Math.floor(ys.length*0.85)], span = yfl - ytop;
    if(span > unit*0.01){ const ns = 4 + Math.floor(R()*4);
      ctx.save(); ctx.beginPath(); ctx.rect(-20, ytop - 2, w + 40, span + 2); ctx.clip();
      for(let k = 0, y = ytop + span*rnd(0.06, 0.1); k < ns && y < yfl; k++){ const th = span/ns*rnd(0.6, 1.3), hard = k % 2 === 0;
        ctx.globalAlpha = hard ? 0.42 : 0.32; ctx.fillStyle = paint(tv(hard ? -30 : 20, y), hard ? shade : lite); ctx.fillRect(-20, y, w + 40, th*(hard ? 0.6 : 0.4));
        if(!hard){ ctx.globalAlpha = 0.4; ctx.fillStyle = paint(tv(36, y), lite); ctx.fillRect(-20, y, w + 40, unit*0.003*S(y)); } y += th; }
      for(let q = 0, nq = Math.round(w/unit*8); q < nq; q++){ const x = w*R(), y0 = yAt(x); if(y0 > yfl - span*0.25) continue; brush(x, y0 + span*0.05, x + (R() - 0.5)*unit*0.004, y0 + (yfl - y0)*rnd(0.3, 0.8), unit*0.009*S(y0), tv(-34, y0), shade, 0.2); }
      ctx.restore();
      for(let x = -10; x < w + 10; x += unit*0.006){ const y0 = yAt(x); if(y0 - ytop < span*0.3 && steepAt(x) < 0.2) brush(x, y0 + unit*0.003*S(y0), x + unit*0.007, yAt(x + unit*0.007) + unit*0.003*S(y0), unit*0.004*S(y0), tv(30, y0), lite, 0.45); }
      for(let q = 0; q < 3; q++){ let x = w*R(); for(let k = 0; k < 12 && steepAt(x) < 0.6; k++) x = w*R(); const y0 = yAt(x); apron(x, y0 + (yfl - y0)*0.5, (yfl - y0)*0.5 + span*0.25, Math.round(30 + 90*t)); } }
  }
  if(kind === 'desert'){ const slipV = wind.s === sunSide ? 18 : -38;
    for(let q = 0, nc = 1 + Math.floor(R()*3); q < nc; q++){ const d0 = face*rnd(0.15, 0.8), lam = unit*rnd(0.06, 0.16)*S(base + d0), A = unit*rnd(0.01, 0.03)*S(base + d0)*(0.4 + G(base + d0)), p1 = R()*6, p2 = R()*6, ph = R()*6;
      const crest = []; for(let x = -20; x <= w + 20; x += Math.max(unit*0.004, lam/8)) crest.push([x, yAt(x) + d0 + A*Math.sin(x/lam + p1) + A*0.45*Math.sin(x/(lam*0.43) + p2)]);
      const gy = base + d0, hS = unit*rnd(0.02, 0.045)*S(gy)*(0.5 + G(gy)), hL = hS*1.6, seg = 10;
      for(let k = 0; k + 1 < crest.length; k += seg){ const part = crest.slice(k, k + seg + 1), lf = 0.55 + 0.45*Math.sin(part[0][0]/(unit*0.25) + ph); if(lf < 0.15) continue;
        for(let j = 0; j < 5; j++){ line(part.map(([x, y]) => [x, y + hS*(j + 0.5)/5]), tv(slipV, gy), slipV > 0 ? lite : shade, 0.5*lf*(1 - j/5), hS/5*1.15);
          line(part.map(([x, y]) => [x, y - hL*(j + 0.5)/5]), tv(slipV > 0 ? -26 : 22, gy), slipV > 0 ? shade : lite, 0.38*lf*(1 - j/5), hL/5*1.15); }
        line(part, tv(48, gy), lite, 0.75*lf, unit*0.0035*S(gy)); } }
    for(let q = 0; q < 2; q++){ const cx = w*R(), cy = yAt(cx) + face*rnd(0.4, 0.9); if(G(cy) < 0.55) continue; const span = unit*rnd(0.15, 0.3)*S(cy), dd = unit*0.022*S(cy)*G(cy);
      for(let y = cy - span*G(cy)*0.4; y < cy + span*G(cy)*0.4; y += dd) for(let x = cx - span; x < cx + span;){ const len = unit*rnd(0.03, 0.06)*S(y), u = Math.abs(x - cx)/span, a = 0.5*(1 - u*u), wv = Math.sin(x/(unit*0.03) + y)*dd*0.3;
        if(a > 0.05){ brush(x, y + wv, x + len, y - wv, unit*0.004*S(y), tv(30, y), lite, a); brush(x, y + wv + unit*0.005*S(y), x + len, y - wv + unit*0.005*S(y), unit*0.003*S(y), tv(-32, y), shade, a*0.8); }
        x += len*rnd(1.05, 1.4); } }
    for(let k = 0, nk = Math.round(w/unit*50); k < nk; k++){ const x = w*R(), y = yAt(x) + face*R()*0.9; if(G(y) > 0.85) continue;
      for(let c = 0, nc = 1 + Math.floor(R()*4); c < nc; c++){ const r = unit*0.003*S(y)*rnd(0.6, 1.3); dab(x + (R() - 0.5)*r*6, y + (R() - 0.5)*r*G(y)*3, r, r*0.65, tv(-46, y), mixC(shade, [70, 80, 50], 0.4), 0.55); } }
    if(R() < 0.35){ const x = w*R(), y = yAt(x) + face*rnd(0.2, 0.5), r = unit*rnd(0.012, 0.03)*S(y); dab(x, y, r*1.3, r*0.6, tv(-42, y), shade, 0.65); dab(x + sunSide*r*0.3, y - r*0.25, r*0.8, r*0.3, tv(32, y), lite, 0.55); }
  }
  if(kind === 'tundra'){ const cw0 = unit*rnd(0.04, 0.065);

    const bounds = [], bound = (P, Q) => { if(R() < 0.15) return; const wd = unit*0.0045*S(P[1]); line([P, Q], tv(-30, P[1]), shade, 0.55, wd); line([[P[0], P[1] - wd*1.2], [Q[0], Q[1] - wd*1.2]], tv(26, P[1]), lite, 0.32, wd*0.7); };
    for(let d = face*0.02, rows = [], prev = null; d < face*0.98 && rows.length < 60;){ const y = base + d, g = G(y), cw = Math.max(unit*0.012, cw0*S(y)*rnd(0.8, 1.25)), ch = Math.max(unit*0.004, cw*g*1.2), row = [];
      if(g > 0.08){ for(let x = -cw*R(); x < w + cw; x += cw*rnd(0.6, 1.4)) row.push([x + (R() - 0.5)*cw*0.5, yAt(x) + d + (R() - 0.5)*ch*0.6]);
        row.forEach(([x, yy], k) => { if(row[k + 1]) bounds.push([[x, yy], row[k + 1]]);
          if(prev){ let best = prev[0]; for(const p of prev) if(Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p; bounds.push([[x, yy], best]);
            if(row[k + 1]){ const cx = (x + row[k + 1][0])/2, cy = (yy + best[1])/2, rx = Math.abs(row[k + 1][0] - x)*0.5, ry = Math.max(rx*g*0.5, Math.abs(yy - best[1])*0.5), z = R();
              if(z < 0.04) dab(cx, cy, rx*rnd(0.6, 1.1), ry*0.7, Math.min(250, tone + 50), TM.skyLow, 0.7);
              else dab(cx, cy, rx*0.9, ry*0.9, tv(z < 0.35 ? -24 : z < 0.6 ? -10 : 12, cy), z < 0.6 ? mixC(shade, [120, 100, 80], 0.3) : lite, 0.5); } } });
        prev = row; rows.push(row); }
      d += ch; }
    for(const [P, Q] of bounds) bound(P, Q);
    for(let q = 0, nq = 4 + Math.floor(R()*5); q < nq; q++){ const x = w*R(), y = yAt(x) + face*rnd(0.1, 0.8), rx = unit*rnd(0.08, 0.2)*S(y); soft(x, y, rx, rx*G(y)*0.35, tv(-44, y), mixC(shade, [120, 90, 80], 0.4), 0.6); }
    for(let q = 0, nq = Math.round(10 + 20*t); q < nq; q++){ const x = w*R(), y = yAt(x) + face*rnd(0.05, 0.9), len = unit*rnd(0.04, 0.14)*S(y); brush(x, y, x + wind.s*len, y + len*0.01, unit*0.004*S(y)*G(y), tv(40, y), lite, 0.45); }
  }
  ctx.restore();

  if(grassy) for(let k = 0, nb = Math.round(w/unit*90); k < nb; k++){ const x = w*R(), y = yAt(x) + unit*0.002; if(G(y) < 0.45 || y >= wl - unit*0.004) continue;
    const hb = unit*rnd(0.012, 0.03)*S(y), a = wind.s*wind.k*0.45 + (R() - 0.5)*0.5; brush(x, y, x + Math.sin(a)*hb, y - Math.cos(a)*hb, unit*0.0028*S(y), tv(-12, y), bandCol, 0.6); }
  if(kind === 'forest') for(let x = -10; x < w + 10;){ const y = yAt(x) + unit*0.001, g = G(y), hs = unit*rnd(0.006, 0.016)*S(y); x += hs*rnd(0.3, 0.7); if(g > 0.3) continue;
    ctx.globalAlpha = 0.85; ctx.fillStyle = paint(tone, bandCol); shape([[x - hs*0.3, y], [x, y - hs], [x + hs*0.3, y]]); ctx.fill(); }
  if(kind === 'jungle' && t > 0.15 && t < 0.85) for(let q = 0, ne = R() < 0.7 ? 1 + Math.floor(R()*2) : 0; q < ne; q++){ const x = w*rnd(0.05, 0.95), y = yAt(x) + unit*0.002, he = unit*0.1*S(y)*rnd(0.8, 1.4), rx = he*0.55;
    brush(x, y, x + (R() - 0.5)*he*0.1, y - he, unit*0.006*S(y), tv(-22, y), shade, 0.85);
    dab(x, y - he, rx, rx*0.28, tv(-14, y), bandCol, 0.92); dab(x + sunSide*rx*0.25, y - he - rx*0.1, rx*0.6, rx*0.14, tv(24, y), lite, 0.65); }
  if(kind === 'coast' && wl < h){ const runs = []; let on = null;
    for(let x = -10; x <= w + 10; x += unit*0.008){ const land = yAt(x) < wl - unit*0.01; if(land && on == null) on = x; if(!land && on != null){ runs.push([on, x]); on = null; } } if(on != null) runs.push([on, w + 10]);
    const nb = 2 + Math.floor(R()*3), g0 = unit*0.012*S(wl)*G(wl), foam = mixC([244, 246, 250], TM.light, 0.3), wd = unit*0.003*S(wl);
    for(const [xa, xb] of runs) for(let k = 1; k <= nb; k++){ const y = wl + g0*k*(1 + 0.6*k), pts = []; for(let x = xa; x <= xb; x += unit*0.006) pts.push([x, y + Math.sin(x/(unit*0.03) + k*2.1)*g0*0.3]);
      line(pts, 222, foam, 0.55/k, wd); for(const [px, py] of pts) if(R() < 0.35) dab(px, py + wd*0.5, unit*0.006*S(wl)*rnd(0.5, 1.5), wd*0.8, 232, foam, 0.5/k); }
  }
  ctx.globalAlpha = 1;
}








function waterMarks(ctx, o){
  const { top, prof, tone, col, w, h, horizon, unit, bft, wind, R, paint, rgba, mixC, TM, waterCol } = o, rnd = (a, b) => a + (b - a)*R(), dep = y => Math.max(0, (y - top)/Math.max(1, h - top));
  const light = mixC([240, 244, 250], TM.light, 0.4), dark = mixC(waterCol, TM.shadow, 0.45), hair = y => unit*0.0018*(1 + 2*dep(y)), vx = w*wind.vp;
  let rh = 0; if(prof) for(const [, y] of prof) rh = Math.max(rh, (top - Math.min(top, y))*0.9);
  if(prof && bft >= 1){ const sh = unit*rnd(0.006, 0.02)*(bft >= 3 ? 0.5 : 1); ctx.save(); ctx.beginPath(); ctx.rect(-20, top, w + 40, sh); ctx.clip();
    ctx.globalAlpha = 0.55; ctx.fillStyle = paint(tone, col); ctx.beginPath(); ctx.moveTo(-20, top); prof.forEach(([x, y]) => ctx.lineTo(x, top + (top - Math.min(top, y))*0.9)); ctx.lineTo(w + 20, top); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.globalAlpha = 0.3; ctx.fillStyle = paint(118, dark); ctx.fillRect(-20, top + sh, w + 40, hair(top)); }
  if(bft <= 2) for(let k = 0, nk = 2 + Math.floor(R()*4); k < nk; k++){ const y = top + (rh > 2 ? R()*rh*1.1 : Math.pow(R(), 1.5)*(h - top)*0.5), x = w*rnd(-0.1, 0.6), len = w*rnd(0.2, 0.6), tilt = dep(y)*0.03*wind.s;
    ctx.globalAlpha = 0.4 + 0.2*R(); ctx.strokeStyle = paint(218, light); ctx.lineWidth = hair(y)*1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + len*tilt); ctx.stroke(); }
  if(bft >= 1 && bft <= 3) for(let k = 0, nk = 1 + Math.floor(R()*3); k < nk; k++){ const y = top + (h - top)*rnd(0.08, 0.75), d = dep(y), rx = unit*(0.06 + 0.3*d)*rnd(0.7, 1.3), ry = rx*(0.05 + 0.2*d), x = w*R();
    landSoft(ctx, x, y, rx, ry*0.8, rgba, 104, dark, 0.42); landSoft(ctx, x - wind.s*rx*0.35, y, rx*0.5, ry*0.6, rgba, 96, dark, 0.3); }
  if(bft >= 1 && bft <= 2 && R() < 0.65){ ctx.save(); ctx.beginPath(); ctx.rect(-20, top + rh*0.7, w + 40, h); ctx.clip();

    for(let k = 0, nk = 3 + Math.floor(R()*3), xb0 = vx + (R() - 0.5)*w*2, gap = w*rnd(0.07, 0.14); k < nk; k++){ const xb = xb0 + (k - nk/2 + (R() - 0.5)*0.4)*gap, X = y => vx + (xb - vx)*(y - horizon)/Math.max(1, h - horizon);
      for(let y = Math.max(top, horizon + 1); y < h;){ const dy = unit*0.004*(1 + 8*dep(y)); if(R() < 0.6){ ctx.globalAlpha = 0.42; ctx.strokeStyle = paint(224, light); ctx.lineWidth = hair(y)*1.3; ctx.beginPath(); ctx.moveTo(X(y), y); ctx.lineTo(X(y + dy*0.7), y + dy*0.7); ctx.stroke(); } y += dy; } }
    ctx.restore(); }
  if(bft >= 3){ const lens = (x, y, L, th, tl) => { ctx.beginPath(); ctx.moveTo(x - L/2, y - tl*L/2); ctx.quadraticCurveTo(x, y - th, x + L/2, y + tl*L/2); ctx.quadraticCurveTo(x, y + th*0.35, x - L/2, y - tl*L/2); ctx.closePath(); };
    for(let k = 0, nW = Math.round([0, 0, 0, 10, 26, 50][bft]*w/unit); k < nW; k++){ const y = top + (h - top)*Math.pow(R(), 1.35), d = dep(y), L = unit*(0.01 + 0.08*d)*rnd(0.6, 1.4), th = L*0.14, x = w*R(), tl = wind.s*0.06;
      ctx.globalAlpha = 0.28; ctx.fillStyle = paint(105, dark); lens(x, y + th*0.6, L, th*1.4, tl); ctx.fill();
      if(R() < 0.25 + 0.15*(bft - 3)){ ctx.globalAlpha = 0.5 + 0.2*R(); ctx.fillStyle = paint(232, light); lens(x + L*0.08*wind.s, y, L*rnd(0.3, 0.6), th, tl); ctx.fill(); } }
    if(bft >= 4 && !prof){ const y = top + (h - top)*rnd(0.72, 0.88), am = unit*0.012, ph = R()*6, pts = []; for(let x = -20; x <= w + 20; x += unit*0.01) pts.push([x, y + Math.sin(x/(unit*0.12) + ph)*am + (x - w/2)*0.02*wind.s]);
      ctx.globalAlpha = 0.3; ctx.strokeStyle = paint(96, dark); ctx.lineWidth = unit*0.008; ctx.beginPath(); pts.forEach(([x, yy], q) => q ? ctx.lineTo(x, yy + am*1.2) : ctx.moveTo(x, yy + am*1.2)); ctx.stroke();
      ctx.strokeStyle = paint(228, light); ctx.lineWidth = hair(y)*2; for(let q = 0; q + 1 < pts.length; q++){ const a = 0.55*Math.max(0, Math.sin(pts[q][0]/(unit*0.2) + ph*2)); if(a < 0.08) continue; ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(...pts[q]); ctx.lineTo(...pts[q + 1]); ctx.stroke(); }
      ctx.fillStyle = paint(236, light); for(const [x, yy] of pts) if(R() < 0.45){ ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(x + (R() - 0.5)*unit*0.01, yy + am*R(), unit*rnd(0.002, 0.007), unit*0.0015, 0, 0, Math.PI*2); ctx.fill(); } }
  }
  ctx.globalAlpha = 1;
}








function paintRidges(ctx, w, h, S, o){
  const amt = o.amt ?? 1, zoom = o.zoom ?? 1, CK = o.colour || 0, unit = Math.min(w, h), B = S.B, TM = S.TM, pitch = S.pitch;
  const horizon = S.horizon(h), sun = S.sun(w, horizon, h), sunX = sun.x, sunY = sun.y, sunSide = sunX < w/2 ? -1 : 1;
  const { paint, rgba, mixC, jitHue } = landPalette(CK, TM), pick = a => a[Math.floor(Math.random()*a.length)];
  const bands = Math.max(2, Math.round((B.bands[0] + Math.random()*(B.bands[1] - B.bands[0]))*amt));
  const ridge = (x, seed, amp, decay, bump) => {

    let y = 0, a = amp, f = 1/(unit*(B.wave || 0.4)*zoom);
    for(let oc = 0; oc < 5; oc++){

      const tri = th => (2/Math.PI)*Math.asin(Math.sin(th));
      const n = (B.sharp && oc === 0) ? tri(x*f*6.283 + seed)*0.75 + tri(x*f*2.1*6.283 + seed*1.7)*0.25
        : Math.sin(x*f*6.283 + seed*(oc + 1))*0.6 + Math.sin(x*f*2.1*6.283 + seed*1.7*(oc + 1))*0.4;

      const m = (B.mesa && oc === 0) ? Math.max(-1, Math.min(1, n*3)) : n;
      y += (B.sharp && oc > 0 ? Math.abs(m)*2 - 1 : m)*a;
      a *= decay; f *= 2.1;
    }
    if(bump) y -= Math.abs(Math.sin(x/(unit*0.018*zoom) + seed))*amp*0.35*bump;
    return y;
  };

  const cone = B.cone ? { x: w*(0.25 + Math.random()*0.5), hgt: unit*(0.22 + Math.random()*0.12)*zoom, half: unit*(0.32 + Math.random()*0.15)*zoom, band: Math.floor((bands - 1)*0.35) } : null;
  const coastAt = B.sea ? { x: w*(0.3 + Math.random()*0.35), side: Math.random() < 0.5 ? 1 : -1 } : null;
  const waterCol = mixC(TM.skyLow, [40, 90, 130], 0.55);


  const mood = B.sea || B.lake || B.river ? ['still', 'ruffled', 'choppy'][Math.floor(Math.random()*3)] : 'ruffled', calm = mood === 'still' ? 1 : 0, chop = mood === 'choppy' ? 1 : 0;

  const RW = mulberry32((Math.imul((S.seed | 0) + 1, 0x9E3779B1) ^ 0x5EA5) >>> 0), bft = calm ? (RW() < 0.65 ? 0 : 1) : chop ? 3 + Math.floor(RW()*3) : 1 + Math.floor(RW()*2);







  const riv = B.river ? (() => { const EX = 1.35 + pitch*0.9, K = (h - horizon)*0.92, f = K*4.2, vp0 = w*(0.25 + Math.random()*0.5);
    const vp = Math.abs(vp0 - sunX) < w*0.1 ? vp0 + (vp0 < sunX ? -1 : 1)*w*0.13 : vp0, near = w*(0.36 + Math.random()*0.28), wN = unit*0.2*zoom, Wz = wN/f;
    const lam = (13 + Math.random()*5)*Wz, om = 0.7 + Math.random()*0.3, ph = Math.random()*6.28, Dmax = 1/Math.pow(0.05, EX), Ds = [], Ls = [];

    for(let sA = 0, D = 0.6, l = (near - vp)/f; D < Dmax*1.05; sA += Wz*0.25){ Ds.push(D); Ls.push(l); const th = om*Math.sin(2*Math.PI*sA/lam + ph); D += Math.cos(th)*Wz*0.25*Math.max(1, D/12); l += Math.sin(th)*Wz*0.25*Math.max(1, D/12); }
    return { EX, K, f, vp, wN, Wz, Dmax, Ds, Ls }; })() : null;

  const rvLat = D => { const A = riv.Ds; let lo = 0, hi = A.length - 1; if(D <= A[0]) return riv.Ls[0]; if(D >= A[hi]) return riv.Ls[hi];
    while(hi - lo > 1){ const m = (lo + hi) >> 1; if(A[m] <= D) lo = m; else hi = m; } const u = (D - A[lo])/(A[hi] - A[lo]); return riv.Ls[lo] + (riv.Ls[hi] - riv.Ls[lo])*u; };

  const rvAt = (D, side = 0) => { const e = Math.max(1e-3, D*0.002), g = (rvLat(D + e) - rvLat(D - e))/(2*e), n = Math.sqrt(1 + g*g), hw = riv.Wz/2;
    const l = rvLat(D) + side*hw/n, Db = Math.max(0.05, D - side*hw*g/n); return [riv.vp + riv.f*l/Db, horizon + riv.K/Db]; };
  const rvD = t => 1/Math.max(1/riv.Dmax, Math.pow(t, riv.EX)), rivX = t => rvAt(rvD(t))[0], rivW = t => riv.wN/2/rvD(t);

  const water = (top, prof, tone, col) => {
    ctx.globalAlpha = 0.95; ctx.fillStyle = paint(150, waterCol); ctx.fillRect(0, top, w, h - top);
    if(prof){
      ctx.globalAlpha = 0.32 + 0.22*calm - 0.12*chop; ctx.fillStyle = paint(tone, col);
      ctx.beginPath(); ctx.moveTo(-20, top); prof.forEach(([x, y]) => ctx.lineTo(x, top + (top - Math.min(top, y))*0.9)); ctx.lineTo(w + 20, top); ctx.closePath(); ctx.fill();
    }

    if(CK > 0 && sunY < top){ ctx.globalAlpha = 0.25*CK; ctx.fillStyle = paint(200, TM.sun); for(let k = 0; k < 26; k++){ const y = top + Math.pow(Math.random(), 1.3)*(h - top);
      ctx.fillRect(sunX + (Math.random() - 0.5)*unit*0.06*(1 + (y - top)/(h - top)*2), y, unit*(0.01 + Math.random()*0.03), unit*0.0025); } }

    for(let k = 0; k < 7; k++){ const y = top + Math.pow(Math.random(), 1.4)*(h - top)*0.6, x = Math.random()*w*0.8, len = w*(0.1 + Math.random()*0.3);
      ctx.globalAlpha = 0.25 + Math.random()*0.2; ctx.fillStyle = paint(215, mixC([240, 244, 250], TM.light, 0.4)); ctx.fillRect(x, y, len, Math.max(0.6, unit*0.0018)); }
    const n = Math.round(w/(unit*0.012)*(1 - 0.6*calm + 1.2*chop));
    for(let k = 0; k < n; k++){
      const y = top + Math.pow(Math.random(), 1.6)*(h - top), x = Math.random()*w, len = unit*(0.02 + Math.random()*0.05)*(0.5 + (y - top)/(h - top))*(1 + 0.8*calm - 0.45*chop);
      const tn = 150 + (Math.random() - 0.5)*60;
      ctx.globalAlpha = 0.35; ctx.strokeStyle = paint(tn, jitHue(waterCol, 0.25)); ctx.lineWidth = unit*0.002*(1 + (y - top)/(h - top)*2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();

      if(chop && Math.random() < 0.45){ ctx.globalAlpha = 0.4; ctx.strokeStyle = paint(225, mixC([244, 246, 250], TM.light, 0.35)); ctx.lineWidth = unit*0.0012*(1 + (y - top)/(h - top)*2);
        ctx.beginPath(); ctx.moveTo(x + len*0.2, y - unit*0.0015); ctx.lineTo(x + len*0.7, y - unit*0.0015); ctx.stroke(); }
    }
    waterMarks(ctx, { top, prof, tone, col, w, h, horizon, unit, bft, wind: S.wind, R: RW, paint, rgba, mixC, TM, waterCol });
  };
  if(B.sea) water(horizon, null, 0);
  let lakeTop = null;
  for(let i = 0; i < bands; i++){
    const t = bands === 1 ? 1 : i/(bands - 1);
    let base = horizon + (h - horizon)*Math.pow(t, 1.35 + pitch*0.9)*0.92;
    let amp = unit*B.amp*(0.35 + t*0.9)*(1 - 0.4*pitch)*((B.sharp && t < 0.4) ? 1.7 : 1);
    if(lakeTop != null){ const lk = Math.floor((bands - 1)/2), u = (i - lk)/Math.max(1, bands - 1 - lk); base = lakeTop + (h - lakeTop)*(0.5 + 0.45*u); amp *= 0.45; }
    const tone = B.pale ? Math.round(205 - t*95) : Math.round(178 - t*140);

    const own = B.pal[i % B.pal.length], bandCol = mixC(own, TM.skyLow, (1 - t)*0.6);
    const seed = Math.random()*100;
    const prof = [];

    const cliff = B.sea ? { x: coastAt.x + coastAt.side*(unit*0.1*t + (Math.random() - 0.5)*unit*0.07), side: coastAt.side, fall: unit*(0.06 + Math.random()*0.1)*(0.6 + t*0.6), ph: Math.random()*6.28 } : null;

    const wl = B.sea ? Math.min(h + 40, base + unit*(0.012 + t*t*0.14)) : h + 40;
    for(let x = -20; x <= w + 20; x += Math.max(2, w/400)){
      let y = base + ridge(x, seed, amp, B.decay, B.bump);
      if(B.sea) y = Math.min(y, wl - 0.5);
      if(cliff){ const d = (x - cliff.x)*cliff.side, k = Math.max(0, Math.min(1, d/cliff.fall)), e = k*k*(3 - 2*k);
        const ledge = k > 0 && k < 1 ? (Math.sin(k*9 + cliff.ph)*0.5 + Math.sin(k*23 + cliff.ph*2)*0.25)*unit*0.012*(1 - k) : 0;
        y += e*(wl - y) + ledge*(B.sea ? 0.5 : 1); }
      if(riv){ const d = (x - rivX(t))/(rivW(t)*3 + unit*0.06); y += amp*0.9*Math.exp(-d*d); }
      if(cone && i === cone.band){ const d = Math.abs(x - cone.x)/cone.half; if(d < 1){ const peak = base - cone.hgt*(1 - Math.pow(d, 0.85)); y = Math.min(y, d < 0.08 ? base - cone.hgt*0.93 : peak); } }
      prof.push([x, y]); }

    ctx.globalAlpha = 0.92; ctx.fillStyle = paint(tone, bandCol);
    ctx.beginPath(); ctx.moveTo(-20, Math.min(h, wl)); prof.forEach(([x, y]) => ctx.lineTo(x, Math.min(y, wl))); ctx.lineTo(w + 20, Math.min(h, wl)); ctx.closePath(); ctx.fill();
    if(B.sea && wl < h){

      ctx.globalAlpha = 0.28; ctx.fillStyle = paint(Math.max(0, tone - 25), mixC(bandCol, waterCol, 0.4));
      ctx.beginPath(); ctx.moveTo(-20, wl); prof.forEach(([x, y]) => ctx.lineTo(x, wl + (wl - Math.min(y, wl))*0.55)); ctx.lineTo(w + 20, wl); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillStyle = paint(215, mixC([240, 244, 250], TM.light, 0.4));
      for(let k = 0; k < 8; k++){ const x = Math.random()*w, j = prof.findIndex(([px]) => px >= x); if(j >= 0 && prof[j][1] < wl - 1) ctx.fillRect(x, wl, unit*(0.01 + Math.random()*0.04), Math.max(0.6, unit*0.0018)); } }

    for(let pass = 0; pass < 3; pass++){
      const jit = unit*0.004*(pass + 1);
      ctx.globalAlpha = 0.22; ctx.strokeStyle = paint(tone, bandCol); ctx.lineWidth = unit*0.006*(1 + pass);
      ctx.beginPath();
      const ph1 = Math.random()*6.28, ph2 = Math.random()*6.28;
      prof.forEach(([x, y], j) => {
        const yy = y + (Math.sin(x/(unit*0.05) + ph1)*0.6 + Math.sin(x/(unit*0.017) + ph2)*0.4)*jit;
        j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); });
      ctx.stroke();
    }

    if((B.sharp || B.cone || B.mesa) && t < 0.85) paintKnife(ctx, prof, amp, unit, sunSide, mixC([240, 244, 250], TM.light, 0.4), mixC(TM.shadow, bandCol, 0.4), paint, tone, !!B.snow && t < 0.6);

    if(cliff){ const rock = mixC(mixC(bandCol, [150, 140, 128], 0.55), TM.skyLow, (1 - t)*0.4), lit = cliff.side*sunSide < 0;
      for(let k = 0; k < Math.round(60*(0.4 + t)); k++){ const x = cliff.x + cliff.side*Math.random()*cliff.fall*0.95, j = prof.findIndex(([px]) => px >= x); if(j < 0) continue;
        const y0 = prof[j][1], len = Math.min(unit*(0.02 + Math.random()*0.06)*(0.5 + t), wl - y0 - unit*0.004); if(len <= 0) continue;
        ctx.globalAlpha = 0.28 + Math.random()*0.2; ctx.strokeStyle = paint(Math.max(0, Math.min(255, tone + (lit ? 40 : -25) + (Math.random() - 0.5)*30)), lit ? mixC(rock, TM.light, 0.35) : mixC(rock, TM.shadow, 0.35));
        ctx.lineWidth = unit*(0.003 + Math.random()*0.006)*(0.6 + t); ctx.beginPath(); ctx.moveTo(x, y0 + unit*0.003); ctx.lineTo(x + cliff.side*len*0.25, y0 + len); ctx.stroke(); }
      for(let k = 0; k < Math.round(40*(0.4 + t)); k++){ const j = Math.floor(Math.random()*prof.length), [x, y] = prof[j];
        if((x - cliff.x)*cliff.side < cliff.fall*0.35 || y < horizon || y > h) continue;
        ctx.globalAlpha = 0.25 + Math.random()*0.3; ctx.fillStyle = paint(235, mixC([244, 246, 250], TM.light, 0.3));
        ctx.beginPath(); ctx.ellipse(x + cliff.side*unit*0.006, y + (Math.random() - 0.5)*unit*0.01, unit*(0.004 + Math.random()*0.012)*(0.5 + t), unit*0.003, 0, 0, Math.PI*2); ctx.fill(); } }

    if(B.snow && t < 0.7){ ctx.globalAlpha = 0.5*(1 - t); ctx.fillStyle = paint(Math.min(240, tone + 60), mixC([240, 244, 250], TM.light, 0.3));
      let top = Infinity; for(const [, y] of prof) top = Math.min(top, y); const line = top + amp*0.5;
      ctx.beginPath(); let on = false; prof.forEach(([x, y]) => { if(y < line){ if(!on){ ctx.moveTo(x, line); on = true; } ctx.lineTo(x, y); } else if(on){ ctx.lineTo(x, line); on = false; } }); if(on) ctx.lineTo(prof[prof.length - 1][0], line); ctx.fill(); }


    const strokes = Math.round(w/(unit*0.016)*(0.5 + t)*(B.dab === 'leaf' ? 1.4 : 1)*(B.dab === 'field' ? 0.6 : 1));
    ctx.lineCap = 'butt';
    for(let d = 0; d < strokes; d++){
      const k = Math.floor(Math.random()*(prof.length - 1)), [x0, y0] = prof[k], [x1, y1] = prof[k + 1];
      const slope = Math.atan2(y1 - y0, x1 - x0);
      const depthInto = Math.pow(Math.random(), 1.5)*unit*(0.03 + t*0.16);
      const x = x0 + (Math.random() - 0.5)*unit*0.01, y = y0 + depthInto + unit*0.004;
      if(B.sea && y > wl - unit*0.006) continue;
      const tn = Math.max(0, Math.min(255, tone + (Math.random() - 0.5)*(30 + t*44)));
      const len = unit*(B.dab === 'long' ? 0.07 : B.dab === 'rock' ? 0.035 : B.dab === 'dot' ? 0.008 : B.dab === 'snow' ? 0.05 : B.dab === 'field' ? 0.12 : 0.04)*(0.6 + t*0.8)*(0.7 + Math.random()*0.6)*zoom;
      const wide = unit*(0.007 + t*0.013)*(0.7 + Math.random()*0.6)*(B.dab === 'field' ? 1.4 : 1);
      const ang = B.dab === 'grass' ? slope - 0.35 + (Math.random() - 0.5)*0.4
              : B.dab === 'leaf' ? slope + (Math.random() - 0.5)*1.1
              : B.dab === 'rock' ? slope + (Math.random() - 0.5)*0.9
              : B.dab === 'dot' ? Math.random()*6.283
              : B.dab === 'snow' ? (Math.random() - 0.5)*0.08
              : B.dab === 'field' ? slope + (Math.random() - 0.5)*0.05
              : slope + (Math.random() - 0.5)*0.18;
      const ex = x + Math.cos(ang)*len, ey = y + Math.sin(ang)*len;
      const face = Math.max(-1, Math.min(1, Math.sin(slope)*sunSide*3));
      const hue = jitHue(mixC(pick(B.pal), TM.skyLow, (1 - t)*0.5), 0.22);
      const strokeCol = face > 0 ? mixC(hue, TM.light, face*0.35) : mixC(hue, TM.shadow, -face*0.35);
      ctx.strokeStyle = paint(tn, strokeCol);
      ctx.globalAlpha = (0.2 + Math.random()*0.18)*(B.dab === 'field' ? 1.6 : 1); ctx.lineWidth = wide;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + ex)/2, (y + ey)/2 - wide*0.4, ex, ey); ctx.stroke();
      const tn2 = Math.max(0, Math.min(255, tn + (Math.random() < 0.5 ? -18 : 18)));
      ctx.strokeStyle = paint(tn2, jitHue(strokeCol, 0.15));
      ctx.globalAlpha = 0.22; ctx.lineWidth = wide*0.45;
      ctx.beginPath(); ctx.moveTo(x + wide*0.2, y - wide*0.18); ctx.lineTo(ex - wide*0.4, ey - wide*0.18); ctx.stroke();
    }
    ctx.lineCap = 'round';

    { const nb2 = i + 1 < bands ? horizon + (h - horizon)*Math.pow((i + 1)/(bands - 1), 1.35 + pitch*0.9)*0.92 : h;
      landMarks(ctx, { kind: S.kind, prof, t, i, tone, bandCol, pal: B.pal, face: Math.max(unit*0.01, nb2 - base + amp*0.6), base, unit, w, h, horizon, wl, sunSide, paint, rgba, mixC, TM, zoom, wind: S.wind, cone,
        R: mulberry32((Math.imul((S.seed | 0) + 1, 0x9E3779B1) ^ Math.imul(i + 1, 0x85EBCA6B) ^ Math.round(prof[0][1]*977)) >>> 0) }); }







    if(riv){ const Dn = i + 1 < bands ? rvD((i + 1)/(bands - 1)) : 0.7, Df = i ? rvD(t) : riv.Dmax, Ds = [];
      for(let D = Df; D > Dn*0.85; D -= Math.min(riv.Wz*1.5, Math.max(riv.Wz*0.25, D*D*0.5/riv.K))) Ds.push(D); Ds.push(Dn*0.85);
      const Lb = Ds.map(D => rvAt(D, -1)), Rb = Ds.map(D => rvAt(D, 1)), outline = () => { ctx.beginPath(); Lb.forEach(([a, b], q) => q ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); for(let q = Rb.length - 1; q >= 0; q--) ctx.lineTo(...Rb[q]); ctx.closePath(); };
      const Rf = D => { const sa = Math.sin(Math.atan(riv.K/riv.f/Math.max(0.05, D))); return 0.02 + 0.98*Math.pow(1 - sa, 5); };
      const bodyT = 48, skyT = 206 + 8*calm, tone0 = D => Math.round(bodyT + (skyT - bodyT)*Rf(D)), body = mixC(mixC([34, 58, 54], TM.shadow, 0.3), bandCol, 0.25), col0 = D => mixC(body, mixC(TM.skyLow, TM.skyTop, Math.min(1, riv.K/Math.max(0.05, D)/Math.max(1, horizon))), Rf(D));
      const yT = Math.min(...Lb.map(p => p[1]), ...Rb.map(p => p[1])), yB = Math.max(...Lb.map(p => p[1]), ...Rb.map(p => p[1])), Dm = Math.sqrt(Math.min(Df, riv.Dmax)*Dn);
      if(yB > yT + 0.5 && yT < h){
        ctx.save(); ctx.beginPath(); ctx.moveTo(-20, h + 40); prof.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(w + 20, h + 40); ctx.closePath(); ctx.clip();
        outline(); ctx.clip();
        const gw = ctx.createLinearGradient(0, yT, 0, Math.max(yT + 1, Math.min(yB, h))); for(let q = 0; q <= 4; q++){ const yy = yT + (Math.min(yB, h) - yT)*q/4, D = riv.K/Math.max(1e-3, yy - horizon); gw.addColorStop(q/4, paint(tone0(D), col0(D))); }

        const refl = unit*0.03*zoom/Math.max(0.8, Dm)*(1 + 0.5*calm - 0.45*chop);
        ctx.globalAlpha = 0.95; ctx.fillStyle = paint(Math.max(0, tone - 25), mixC(bandCol, TM.shadow, 0.3)); ctx.fillRect(-20, yT - 2, w + 40, yB - yT + 4);
        ctx.save(); ctx.translate(0, refl); outline(); ctx.restore(); ctx.fillStyle = gw; ctx.fill();

        if(!calm){ ctx.globalAlpha = 0.5; ctx.fillStyle = gw; for(let k = 0; k < Math.round(6 + 30*t*(1 + chop)); k++){ const q = Math.floor(Math.random()*Lb.length), xa = Lb[q][0], xb = Rb[q][0], y = Math.min(Lb[q][1], Rb[q][1]) + refl*(0.2 + 0.7*Math.random());
          ctx.fillRect(Math.min(xa, xb) + Math.random()*Math.abs(xb - xa)*0.7, y, Math.abs(xb - xa)*(0.1 + Math.random()*0.3), Math.max(0.6, refl*0.12)); } }

        const nr = Math.round((6 + 26*t)*(1 + chop - 0.5*calm));
        for(let k = 0; k < nr; k++){ const q = Math.floor(Math.random()*Lb.length), sq = Math.random(), x = Lb[q][0] + (Rb[q][0] - Lb[q][0])*sq, y = Lb[q][1] + (Rb[q][1] - Lb[q][1])*sq + refl*(0.5 + Math.random()), wd = Math.abs(Rb[q][0] - Lb[q][0]) + Math.abs(Rb[q][1] - Lb[q][1]), tq = tone0(Ds[q]);
          ctx.globalAlpha = 0.3 + Math.random()*0.25; ctx.fillStyle = tq < 150 ? paint(Math.min(250, tq + 45), mixC([240, 244, 250], TM.skyLow, 0.5)) : paint(Math.max(0, tq - 30), mixC(body, TM.skyLow, 0.5));
          ctx.fillRect(x - wd*0.08, y, wd*(0.06 + Math.random()*0.18)*(1 + calm), Math.max(0.6, unit*0.0016*(1 + t))); }
        if(sunY < horizon + unit*0.02){ ctx.fillStyle = paint(240, mixC([255, 250, 236], TM.sun, 0.5));
          for(let k = 0; k < Math.round(10 + 30*t); k++){ const y = yT + Math.random()*(Math.min(yB, h) - yT), x = sunX + (Math.random() - 0.5)*unit*(0.02 + 0.08*(y - horizon)/(h - horizon));
            ctx.globalAlpha = 0.35 + 0.35*Math.random(); ctx.fillRect(x, y, unit*(0.004 + Math.random()*0.02), Math.max(0.6, unit*0.0018)); } }
        ctx.restore(); ctx.save(); ctx.beginPath(); ctx.moveTo(-20, h + 40); prof.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(w + 20, h + 40); ctx.closePath(); ctx.clip();


        const hair = Math.max(0.6, unit*0.0012*(1 + 2*t)), lightC = paint(Math.min(250, tone0(Dm) + 40), mixC([240, 244, 250], TM.light, 0.4)), darkC = paint(Math.max(0, tone - 40), mixC(bandCol, TM.shadow, 0.5));
        for(let q = 0; q + 1 < Lb.length; q++){ const lUp = Lb[q][1] + Lb[q + 1][1] < Rb[q][1] + Rb[q + 1][1];
          for(const [S, up] of [[Lb, lUp], [Rb, !lUp]]){ ctx.globalAlpha = up ? 0.45 + 0.2*calm : 0.5; ctx.strokeStyle = up ? lightC : darkC; ctx.lineWidth = up ? hair : hair*2;
            ctx.beginPath(); ctx.moveTo(S[q][0], S[q][1]); ctx.lineTo(S[q + 1][0], S[q + 1][1]); ctx.stroke(); } }
        ctx.restore(); }


      const step = prof.length > 1 ? prof[1][0] - prof[0][0] : 1, dk = mixC(mixC([30, 70, 50], TM.shadow, 0.25), TM.skyLow, (1 - t)*0.45), lt = mixC(mixC([120, 160, 70], TM.light, 0.35), TM.skyLow, (1 - t)*0.3);
      for(let q = 0; q < Ds.length; q += 2){ if(Math.random() > 0.3) continue; const side = Math.random() < 0.5 ? -1 : 1, [x, y] = rvAt(Ds[q], side*(1.4 + 1.6*Math.random())), th = unit*0.07*zoom/Math.max(0.6, Ds[q])*(0.6 + 0.6*Math.random());
        const j = Math.round((x + 20)/step); if(th < 1.5 || x < -th || x > w + th || y > h + th || !prof[j] || y < prof[j][1] + th*0.05) continue;
        if(Math.random() < 0.6) paintBush(ctx, x, y + th*0.1, th*0.35, dk, lt, sunSide, paint, Math.max(0, tone - 25)); else paintEvergreen(ctx, x, y + th*0.08, th, dk, lt, sunSide, paint, Math.max(0, tone - 25), unit); } }

    ctx.globalAlpha = 0.12*(1 - t); ctx.strokeStyle = paint(200, TM.skyLow); ctx.lineWidth = unit*0.01;
    ctx.beginPath(); prof.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();

    if(cone && i === cone.band){ Math.random();
      const tx = cone.x, ty = base - cone.hgt*0.93, lean = S.wind.s*unit*0.25;
      for(let k = 0; k < 70; k++){ const q = k/70, px = tx + lean*q*q + (Math.random() - 0.5)*unit*0.03*(1 + q*3), py = ty - unit*0.35*q, r = unit*(0.012 + q*0.05);
        ctx.globalAlpha = 0.1*(1 - q*0.6); ctx.fillStyle = paint(120 + q*60, mixC([90, 84, 86], TM.skyLow, q*0.6)); ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI*2); ctx.fill(); } }


    const greens = B.trees || B.lake || (B.sharp && t > 0.3) || (B.dab === 'grass' && t > 0.4) || B.bump;
    if(greens && t > 0.12){
      const n = Math.round(w/(unit*(B.trees ? 0.022 : 0.05))*(0.35 + t)), tt = Math.max(0, tone - 25);
      const dark = mixC(mixC([30, 70, 50], TM.shadow, 0.25), TM.skyLow, (1 - t)*0.45), lit = mixC(mixC([120, 160, 70], TM.light, 0.35), TM.skyLow, (1 - t)*0.3);
      for(let k = 0; k < n; k++){
        const [x, y] = prof[Math.floor(Math.random()*prof.length)], th = unit*(0.02 + 0.06*t)*(0.6 + Math.random()*0.8)*zoom;
        if(riv && Math.abs(x - rivX(t)) < rivW(t)*1.6 + th*0.3) continue;
        if(B.bump || Math.random() < (B.trees ? 0.25 : 0.4)) paintBush(ctx, x, y + th*0.1, th*0.35, dark, lit, sunSide, paint, tt);
        else paintEvergreen(ctx, x, y + th*0.08, th, dark, lit, sunSide, paint, tt, unit);
      }
    }

    if(i < bands - 1 && !B.sea && !(B.lake && lakeTop == null && i === Math.floor((bands - 1)/2))){
      const nt = (i + 1)/(bands - 1), nb = horizon + (h - horizon)*Math.pow(nt, 1.35 + pitch*0.9)*0.92, nAmp = unit*B.amp*(0.35 + nt*0.9);
      paintMist(ctx, w, base - amp*0.15, Math.min(h, Math.max(nb, base + amp*0.4) + nAmp*1.2), TM.skyLow, paint, (1 - t)*(0.55 + 0.45*(B.sharp ? 1 : 0.6)));
    }

    if(B.lake && i === Math.floor((bands - 1)/2)){
      let top = 0; for(const [, y] of prof) top = Math.max(top, y);
      lakeTop = Math.min(h*0.8, top);
      water(lakeTop, prof, tone, bandCol);
    }
  }

  if(B.trees || B.lake || B.sharp || B.dab === 'grass' || B.sea){
    const side = Math.random() < 0.5 ? -1 : 1, count = 1 + Math.floor(Math.random()*2.4), tone = B.pale ? 70 : 40;
    const dark = mixC([24, 52, 40], TM.shadow, 0.3), lit = mixC([110, 150, 70], TM.light, 0.4);
    for(let k = 0; k < count; k++){
      const x = side < 0 ? w*(0.02 + k*0.09 + Math.random()*0.05) : w*(0.98 - k*0.09 - Math.random()*0.05), th = h*(0.55 + Math.random()*0.35)*(1 - k*0.2);
      paintEvergreen(ctx, x, h*1.02, th, dark, lit, sunSide, paint, tone, unit);
    }
  }
  ctx.globalAlpha = 1;
}






function paintWash(ctx, c, w, h, wet){
  const unit = Math.min(w, h);
  if(wet > 0.5){
    const n = Math.round((wet - 0.5)*8*(0.5 + Math.random()));
    for(let k = 0; k < n; k++){
      const x = Math.random()*w, y = h*0.3 + Math.random()*h*0.7, r = unit*(0.03 + Math.random()*0.07);
      const ph = [Math.random()*6, Math.random()*6, Math.random()*6, Math.random()*6], pts = [];
      for(let a = 0; a <= 96; a++){ const an = a/96*Math.PI*2;
        const rr = r*(1 + 0.22*Math.sin(an*3 + ph[0]) + 0.12*Math.abs(Math.sin(an*7 + ph[1])) + 0.07*Math.abs(Math.sin(an*13 + ph[2])) + 0.04*Math.sin(an*29 + ph[3]));
        pts.push([x + Math.cos(an)*rr, y + Math.sin(an)*rr*0.8]); }
      const path = () => { ctx.beginPath(); pts.forEach(([px, py], j) => j ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); };
      ctx.globalAlpha = 0.1; ctx.fillStyle = 'rgb(205,205,205)'; path(); ctx.fill();
      ctx.globalAlpha = 0.22; ctx.strokeStyle = 'rgb(80,80,80)'; ctx.lineWidth = unit*0.0018; path(); ctx.stroke();
    }
  }
  if(wet > 0.01){
    const k = Math.max(4, Math.round(12 - wet*6)), sw = Math.max(1, Math.round(w/k)), sh = Math.max(1, Math.round(h/k));
    const [soft, sx] = kitCanvas(sw, sh); sx.imageSmoothingEnabled = true; sx.drawImage(c, 0, 0, sw, sh);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.7*wet; ctx.drawImage(soft, 0, 0, w, h); ctx.restore();
  }
  ctx.globalAlpha = 1;
}



const whimGrid = (E, d) => E.canvasPass ? [Math.ceil(E.ww/canonDiv(d)), Math.ceil(E.wh/canonDiv(d))] : [E.ww, E.wh];
const whimPx = E => E.canvasPass ? cpx : E.px;
const whimArea = E => E.canvasPass ? canonArea(E.ww, E.wh) : E.carea;
const whimDial = (E, v) => typeof v === 'number' ? v*360 : (E.ctx.light ?? 315);
const LAND_COUNTRIES = ['seed', ...Object.keys(LAND_BIOMES)], LAND_TIMESEL = ['seed', ...Object.keys(LAND_TIMES)];
const landSceneOf = (E, n) => landScene(E.ctx.seed, { country: String(E.P(n, 'country', 'seed')), time: String(E.P(n, 'time', 'seed')), tilt: E.num(n, 'tilt', 0)/100, light: E.ctx.light ?? 315, lightTilt: E.ctx.lightTilt ?? 100 });











function whimFlowLines(w, h, o, px, area){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', CPU);
  const unit = Math.min(w, h), zoom = o.zoom, amt = o.amt, turb = o.turb;
  const lv = dialVec(o.light == null ? 0 : o.light), base = Math.hypot(lv.lx, lv.ly) > 1e-3 ? Math.atan2(lv.ly, lv.lx) : 0;
  let fieldAt;
  if(o.map){ const M = o.map, mw = o.mw, mh = o.mh;
    fieldAt = (x, y) => base + (M[Math.min(mh - 1, Math.max(0, y/h*mh|0))*mw + Math.min(mw - 1, Math.max(0, x/w*mw|0))] - 0.5)*Math.PI*2.6*turb; }
  else { const g1 = makeNoiseGrid(6, 6), g2 = makeNoiseGrid(13, 13);
    fieldAt = (x, y) => { const u = x/unit/zoom, v = y/unit/zoom;
      return base + (sampleNoiseGrid(g1, 6, 6, u*2.2, v*2.2)*0.75 + sampleNoiseGrid(g2, 13, 13, u*5, v*5)*0.25 - 0.5)*Math.PI*2.6*turb; }; }


  const R = o.room, rAt = (x, y) => R[Math.min(h - 1, Math.max(0, y | 0))*w + Math.min(w - 1, Math.max(0, x | 0))];
  if(R){ const free = fieldAt; fieldAt = (x, y) => { const a = free(x, y), r = rAt(x, y); if(r >= 0.999) return a;
    const gx = rAt(x + 2, y) - rAt(x - 2, y), gy = rAt(x, y + 2) - rAt(x, y - 2), g = Math.hypot(gx, gy); if(g < 1e-6) return a;
    let t = Math.atan2(gx, -gy); if(Math.cos(t - a) < 0) t += Math.PI;
    const k = 1 - r, d = Math.atan2(Math.sin(t - a), Math.cos(t - a)); return a + d*Math.min(1, k*1.6); }; }
  const sep = px(54)*zoom/Math.max(0.3, amt), step = Math.max(0.6, px(4)), cell = sep*0.5;
  const gw = Math.ceil(w/cell) + 1, gh = Math.ceil(h/cell) + 1, grid = new Array(gw*gh);
  const near = (x, y, own) => { const cx = Math.floor(x/cell), cy = Math.floor(y/cell);
    for(let j = cy - 2; j <= cy + 2; j++) for(let i = cx - 2; i <= cx + 2; i++){ if(i < 0 || j < 0 || i >= gw || j >= gh) continue; const L = grid[j*gw + i]; if(!L) continue;
      for(const p of L){ if(p[2] === own && p[3] > -1) continue; const dx = p[0] - x, dy = p[1] - y; if(dx*dx + dy*dy < sep*sep) return true; } }
    return false; };
  const add = (x, y, own) => { const k = Math.floor(y/cell)*gw + Math.floor(x/cell); (grid[k] || (grid[k] = [])).push([x, y, own, 0]); };
  const tries = Math.round(area/(3072*3072)*1400*Math.min(3, amt));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let strokeId = 0;
  for(let t = 0; t < tries; t++){
    const sx = Math.random()*w, sy = Math.random()*h;
    if(near(sx, sy, -1) || (R && rAt(sx, sy) < 0.3)) continue;
    const id = strokeId++, pts = [[sx, sy]];
    for(const dir of [1, -1]){
      let x = sx, y = sy;
      for(let s = 0; s < 900; s++){
        const a = fieldAt(x, y); const nx = x + Math.cos(a)*step*dir, ny = y + Math.sin(a)*step*dir;
        if(nx < -sep || ny < -sep || nx > w + sep || ny > h + sep) break;
        if(R && rAt(nx, ny) < 0.12) break;
        const cx = Math.floor(nx/cell), cy = Math.floor(ny/cell); let hit = false;
        for(let j = cy - 2; j <= cy + 2 && !hit; j++) for(let i = cx - 2; i <= cx + 2 && !hit; i++){ if(i < 0 || j < 0 || i >= gw || j >= gh) continue; const L = grid[j*gw + i]; if(!L) continue;
          for(const p of L){ if(p[2] === id) continue; const dx = p[0] - nx, dy = p[1] - ny; if(dx*dx + dy*dy < sep*sep*0.55){ hit = true; break; } } }
        if(hit) break;
        x = nx; y = ny; if(dir > 0) pts.push([x, y]); else pts.unshift([x, y]);
      }
    }
    if(pts.length < 12) continue;
    for(const p of pts) if(p[0] >= 0 && p[1] >= 0 && p[0] < w && p[1] < h) add(p[0], p[1], id);

    const wd = px(9 + Math.random()*9)*zoom*Math.min(1.3, 0.55 + 0.45/Math.max(0.4, amt)), col = Math.random() < 0.18 ? o.ink2 : o.ink1;
    ctx.strokeStyle = col; ctx.globalAlpha = 0.82 + Math.random()*0.15;
    const n = pts.length, seg = Math.max(4, Math.floor(n/14));
    for(let a = 0; a < n - 1; a += seg){
      const b = Math.min(n - 1, a + seg), m = (a + b)/2/(n - 1), taper = Math.min(1, Math.sin(m*Math.PI)*1.6);
      ctx.lineWidth = Math.max(px(0.4), wd*(0.35 + 0.65*taper));
      ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); for(let q = a + 1; q <= b; q++) ctx.lineTo(pts[q][0], pts[q][1]); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  return c;
}








function whimAurora(x, w, h, o, px){
  const unit = Math.min(w, h), R = Math.random, curtains = Math.max(1, Math.round(o.curtains));
  const lean = o.lean, H = unit*0.55*o.height;
  const hue = (t, k) => {
    const g = [80, 255, 120], r = [255, 40, 80], hem = [255, 110, 200];
    const top = Math.min(1, t*1.6), mix = Math.min(1, top*top*(0.15 + 1.1*k)), low = Math.max(0, 1 - t*14)*0.7*(0.3 + 0.7*o.fringe);
    return [0, 1, 2].map(c => (g[c]*(1 - mix) + r[c]*mix)*(1 - low) + hem[c]*low);
  };
  x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  for(let c = 0; c < curtains; c++){

    const y0 = h*(0.38 + 0.38*(curtains === 1 ? 0.5 : c/(curtains - 1)))*(0.85 + R()*0.3) + (o.horizon - 0.5)*h*0.7, amp = unit*(0.06 + R()*0.11), ph = [R()*6.3, R()*6.3, R()*6.3], fr = [1.2 + R()*1.6, 3 + R()*3, 7 + R()*6];
    const arc = o.arc*unit*0.25, bright = (0.55 + 0.45*R())*(1 - c*0.12);
    const hemY = X => y0 + Math.sin(X/unit*fr[0] + ph[0])*amp + Math.sin(X/unit*fr[1] + ph[1])*amp*0.35 + Math.sin(X/unit*fr[2] + ph[2])*amp*0.12 + arc*Math.pow((X/w - 0.5)*2, 2);

    const knots = [], nk = 4 + Math.floor(R()*5); for(let k = 0; k < nk; k++) knots.push([R()*w, unit*(0.05 + R()*0.18), 0.4 + R()*0.6]);
    const along = X => { let s = 0.18; for(const [kx, kw, ka] of knots){ const d = (X - kx)/kw; s += ka*Math.exp(-d*d); } return Math.min(1.4, s); };

    const st = [[R()*6.3, 40 + R()*30], [R()*6.3, 90 + R()*60], [R()*6.3, 190 + R()*120]];
    const stri = X => { let s = 0; for(const [p, f] of st) s += Math.sin(X/unit*f + p); return 0.55 + 0.45*s/3; };


    const colW = px(3.2), cols = Math.ceil(w/colW) + 1;
    for(let k = 0; k < cols; k++){
      const X = k*colW, a = along(X)*bright*stri(X); if(a < 0.04) continue;
      const len = H*(0.45 + 0.55*Math.min(1, a))*(0.85 + 0.3*stri(X*1.7 + 13)), base = hemY(X), lx = lean*len;
      const g = x.createLinearGradient(X, base, X + lx, base - len), col = t => hue(t, o.red);
      const stops = [[0, 0.0], [0.03, 0.85], [0.1, 0.7], [0.3, 0.38], [0.55, 0.16], [0.8, 0.05], [1, 0]];
      for(const [t, al] of stops){ const c2 = col(t); g.addColorStop(t, `rgba(${c2[0]|0},${c2[1]|0},${c2[2]|0},${Math.min(1, al*a*0.85*o.glow)})`); }
      x.fillStyle = g; x.beginPath(); x.moveTo(X - colW*0.6, base + px(2)); x.lineTo(X + colW*0.6, base + px(2)); x.lineTo(X + colW*0.6 + lx, base - len); x.lineTo(X - colW*0.6 + lx, base - len); x.closePath(); x.fill();
    }

    const rays = Math.round(w/px(9)*o.rays);
    for(let i = 0; i < rays; i++){
      const X = R()*w, a = along(X)*bright*stri(X); if(R() > a) continue;
      const len = H*(0.3 + 0.7*R())*(0.6 + 0.4*Math.min(1, a)), base = hemY(X) - px(2), wd = px(1.2 + R()*2.4), lx = lean*len;
      const g = x.createLinearGradient(X, base, X + lx, base - len);
      for(const [t, al] of [[0, 0.5], [0.15, 0.4], [0.5, 0.14], [1, 0]]){ const c2 = hue(t, o.red); g.addColorStop(t, `rgba(${c2[0]|0},${c2[1]|0},${c2[2]|0},${Math.min(1, al*a*0.9*o.glow)})`); }
      x.strokeStyle = g; x.lineWidth = wd; x.beginPath(); x.moveTo(X, base); x.lineTo(X + lx, base - len); x.stroke();
    }
  }
  x.restore();
}
const whimHex = v => '#' + v.slice(0, 3).map(c => Math.max(0, Math.min(255, Math.round(c*255))).toString(16).padStart(2, '0')).join('');







const rsMix = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t);
const rsCss = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const rsPoly = (x, pts, fill) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.closePath(); x.fill(); };

const rsFace = (dark, lit, nx, ny, L) => { const l = Math.hypot(nx, ny) || 1; return rsMix(dark, lit, 0.5 + 0.5*Math.max(-1, Math.min(1, (nx*L[0] + ny*L[1])/l))); };
const rsSmooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a)/(b - a))); return t*t*(3 - 2*t); };









function paintSaturn(x, X, Y, r, o = {}){
  if(!(r > 0.5)) return;
  const axis = o.axis || 0, open = Math.abs(o.open ?? 0.3) < 0.04 ? 0.04*Math.sign(o.open || 1) : (o.open ?? 0.3), a = o.alpha ?? 1, SPACE = [8, 10, 24];
  const tint = c => o.tint ? rsMix(c, o.tint, 0.12) : c;
  const BANDS = [[214, 194, 150], [230, 212, 168], [204, 178, 128], [238, 224, 188], [198, 170, 122], [226, 204, 158], [184, 160, 120]].map(tint);
  const RINGS = [[1.24, 1.53, tint([168, 150, 122]), 0.4], [1.53, 1.95, tint([234, 220, 186]), 0.88], [2.03, 2.27, tint([206, 192, 162]), 0.7]];
  const sl = Math.hypot(...(o.sun || [0.8, -0.6])) || 1, sun = (o.sun || [0.8, -0.6]).map(v => v/sl), sx = sun[0]*Math.cos(axis) + sun[1]*Math.sin(axis);
  const frame = () => { x.translate(X, Y); x.rotate(axis); };


  const rings = (far, ec = 0) => {
    for(const [r0, r1, c, al] of RINGS){ x.save(); frame(); x.scale(1, open); x.strokeStyle = rsCss(ec > 0 ? rsMix(c, [255, 244, 222], 0.5*ec) : c, (ec > 0 ? al + (1 - al)*0.6*ec : al)*a); x.lineWidth = (r1 - r0)*r;
      x.beginPath(); x.arc(0, 0, (r0 + r1)/2*r, far ? Math.PI : 0, far ? Math.PI*2 : Math.PI); x.stroke(); x.restore(); }
    if(Math.abs(sx) > 0.15){ x.save(); frame(); x.scale(1, open); x.beginPath(); x.rect(sx > 0 ? -2.4*r : 0, far ? -r : 0, 2.4*r, r); x.clip();
      x.strokeStyle = rsCss(SPACE, 0.55*a); x.lineWidth = (2.27 - 1.24)*r; x.beginPath(); x.arc(0, 0, 1.755*r, far ? Math.PI : 0, far ? Math.PI*2 : Math.PI); x.stroke(); x.restore(); } };
  const ec = Math.max(0, Math.min(1, o.eclipse || 0));
  rings(true, ec);

  x.fillStyle = rsCss(o.behind || SPACE); x.beginPath(); x.arc(X, Y, r, 0, Math.PI*2); x.fill();
  x.save(); x.beginPath(); x.arc(X, Y, r, 0, Math.PI*2); x.clip(); frame();
  let y = -r; for(let i = 0; y < r; i++){ const hh = r*(i === 0 ? 0.3 : 0.12 + 0.13*((i*0.618) % 1)); x.fillStyle = rsCss(BANDS[i % BANDS.length], a); x.fillRect(-r, y, 2*r, hh + 0.5); y += hh; }
  x.fillStyle = rsCss(rsMix(BANDS[6], SPACE, 0.2), 0.45*a); x.fillRect(-r, -r, 2*r, r*0.22); x.fillRect(-r, r*0.78, 2*r, r*0.22);
  x.strokeStyle = rsCss(SPACE, 0.32*a); x.lineWidth = r*0.07; x.save(); x.scale(1, open); x.beginPath(); x.arc(0, r*0.1/open, 1.3*r, 0, Math.PI); x.stroke(); x.restore();
  x.restore();
  x.save(); x.beginPath(); x.arc(X, Y, r, 0, Math.PI*2); x.clip();
  x.fillStyle = rsCss(SPACE, 0.62*a); x.beginPath(); x.arc(X - sun[0]*r*1.25, Y - sun[1]*r*1.25, r*1.02, 0, Math.PI*2); x.fill();
  x.fillStyle = rsCss(SPACE, 0.22*a); x.beginPath(); x.arc(X - sun[0]*r*0.85, Y - sun[1]*r*0.85, r*1.02, 0, Math.PI*2); x.fill();


  if(ec > 0){ x.fillStyle = rsCss(SPACE, 0.88*ec*a); x.fillRect(X - r, Y - r, 2*r, 2*r); }
  x.restore();
  if(ec > 0){ const L = o.limb || [255, 236, 200]; x.save(); x.globalCompositeOperation = 'screen';

    const g = x.createRadialGradient(X, Y, r*0.96, X, Y, r*1.18); g.addColorStop(0, rsCss(L, 0)); g.addColorStop(0.2, rsCss(L, 0.75*ec*a)); g.addColorStop(1, rsCss(L, 0));
    x.fillStyle = g; x.beginPath(); x.arc(X, Y, r*1.18, 0, Math.PI*2); x.fill();
    const t = x.createRadialGradient(X + sun[0]*r*0.9, Y + sun[1]*r*0.9, 0, X + sun[0]*r*0.9, Y + sun[1]*r*0.9, r*0.9); t.addColorStop(0, rsCss(L, 0.5*ec*a)); t.addColorStop(1, rsCss(L, 0));
    x.fillStyle = t; x.fillRect(X - r*2, Y - r*2, r*4, r*4);
    x.save(); frame(); x.scale(1, open); x.strokeStyle = rsCss(o.tint ? rsMix(L, o.tint, 0.3) : L, 0.07*ec*a); x.lineWidth = r*0.45; x.beginPath(); x.arc(0, 0, 3.4*r, 0, Math.PI*2); x.stroke(); x.restore();
    x.restore(); }
  rings(false, ec);
}



function paintEnceladus(x, X, Y, r, o = {}){
  if(!(r > 0.3)) return;
  const a = o.alpha ?? 1, px = o.px || (v => v), sl = Math.hypot(...(o.sun || [0.8, -0.6])) || 1, sun = (o.sun || [0.8, -0.6]).map(v => v/sl);
  x.save(); x.translate(X, Y); x.rotate(o.axis || 0);

  x.save(); x.globalCompositeOperation = 'screen';
  const g = x.createRadialGradient(0, r*1.6, 0, 0, r*1.6, r*3.2); g.addColorStop(0, rsCss([200, 226, 255], 0.35*a)); g.addColorStop(1, rsCss([200, 226, 255], 0)); x.fillStyle = g; x.fillRect(-r*3.2, -r*1.6, r*6.4, r*6.4);
  for(let k = -2; k <= 2; k++){ const jg = x.createLinearGradient(k*r*0.2, r*0.85, k*r*0.9, r*4); jg.addColorStop(0, rsCss([226, 240, 255], 0.5*a)); jg.addColorStop(1, rsCss([226, 240, 255], 0));
    x.strokeStyle = jg; x.lineWidth = Math.max(px(0.6), r*0.14); x.beginPath(); x.moveTo(k*r*0.2, r*0.85); x.lineTo(k*r*0.9, r*4); x.stroke(); }
  x.restore();
  x.fillStyle = rsCss([244, 247, 252], a); x.beginPath(); x.arc(0, 0, r, 0, Math.PI*2); x.fill();
  x.save(); x.beginPath(); x.arc(0, 0, r, 0, Math.PI*2); x.clip();
  if(r > px(5)){ x.strokeStyle = rsCss([110, 170, 226], 0.85*a); x.lineWidth = Math.max(px(0.5), r*0.07);
    for(let k = 0; k < 4; k++){ const yy = r*(0.42 + k*0.13); x.beginPath(); x.moveTo(-r*0.5 + k*r*0.05, yy - r*0.08); x.lineTo(r*0.45 - k*r*0.04, yy + r*0.06); x.stroke(); } }
  const sa = -(o.axis || 0), su = [sun[0]*Math.cos(sa) - sun[1]*Math.sin(sa), sun[0]*Math.sin(sa) + sun[1]*Math.cos(sa)];
  x.fillStyle = rsCss([60, 72, 98], 0.6*a); x.beginPath(); x.arc(-su[0]*r*1.3, -su[1]*r*1.3, r*1.05, 0, Math.PI*2); x.fill();
  x.restore(); x.restore();
}
function paintRingSky(x, mk, w, h, o){
  const unit = Math.min(w, h), R = o.rnd, S = o.sky, Lh = o.land, px = o.px;
  const SEA = rsMix([22, 58, 120], S, 0.3), CLOUD = [244, 245, 250], NIGHT = [20, 22, 48], METAL = rsMix([46, 50, 70], S, 0.2), SAND = rsMix(Lh, [218, 186, 128], 0.6), FOREST = rsMix(Lh, [20, 52, 34], 0.45);
  const VIOLET = [150, 92, 206], ROSE = [210, 98, 128], SC = [255, 246, 226], la = (o.light - 90)*Math.PI/180, L = [Math.cos(la), Math.sin(la)];


  x.save(); x.globalCompositeOperation = 'screen';
  const wash = (cx, cy, rx, ry, a, col, al) => { x.save(); x.translate(cx, cy); x.rotate(a); x.scale(1, ry/rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rsCss(col, al)); g.addColorStop(0.5, rsCss(col, al*0.35)); g.addColorStop(1, rsCss(col, 0)); x.fillStyle = g; x.fillRect(-rx, -rx, rx*2, rx*2); x.restore(); };
  const ga = (R() - 0.5)*1.4, gx = w*(0.3 + 0.4*R()), gy = h*(0.12 + 0.22*R()), nW = Math.round(3 + 9*o.nebula);
  for(let i = 0; i < nW; i++){ const d = (R() - 0.5)*unit*1.8, col = [S, VIOLET, ROSE, S][Math.floor(R()*4)];
    wash(gx + Math.cos(ga)*d + (R() - 0.5)*unit*0.12, gy + Math.sin(ga)*d + (R() - 0.5)*unit*0.12, unit*(0.16 + 0.3*R()), unit*(0.05 + 0.09*R()), ga + (R() - 0.5)*0.5, col, 0.24*o.nebula); }
  for(let i = 0; i < Math.round(1 + 3*o.nebula); i++) wash(R()*w, R()*h*0.6, unit*(0.3 + 0.5*R()), unit*(0.15 + 0.25*R()), R()*3, R() < 0.5 ? S : VIOLET, 0.12*o.nebula);

  const hz = x.createLinearGradient(0, h*0.3, 0, h); hz.addColorStop(0, rsCss(S, 0)); hz.addColorStop(0.55, rsCss(S, 0.32*o.haze)); hz.addColorStop(1, rsCss(rsMix(S, [255, 255, 255], 0.4), 0.9*o.haze));
  x.fillStyle = hz; x.fillRect(0, 0, w, h); x.restore();




  const F = skyRingFrame(w, h, o), { P, faceSeen, depthAt, A, cx, cy, Dw } = F;
  const s1 = R()*10, s2 = R()*10, s3 = R()*10, s4 = R()*10, nsq = 6 + Math.floor(R()*8), sq0 = R();
  const nz = (t, f, s) => { let v = 0, amp = 1, nm = 0; for(let k = 0; k < 3; k++){ v += amp*Math.sin(t*f*(k + 1)*1.31 + s*(k + 1)*2.3 + Math.sin(t*f*0.7 + s)*1.6); nm += amp; amp *= 0.5; } return v/nm; };

  const nightOf = t => { const ph = ((t/(Math.PI*2))*nsq + sq0) % 1; return ph < 0.34 ? rsSmooth(0, 0.045, Math.min(ph, 0.34 - ph)) : 0; };
  const N = 200, LANES = 3, step = Math.PI*2/N, ov = step*0.08, WALL = rsMix(METAL, [255, 255, 255], 0.3), LIP = rsMix(METAL, S, 0.25);


  const landAt = (tm, zm) => { const v = nz(tm, 2.2, s1) + 0.2*nz(tm*3 + zm*0.9, 5, s2), dry = nz(tm*1.4 + zm*0.4, 3, s3), nf = nightOf(tm);
    let col = v < -0.1 ? rsMix(SEA, [255, 255, 255], 0.1*Math.max(0, v + 0.35)) : dry > 0.45 ? SAND : v > 0.5 ? FOREST : rsMix(Lh, FOREST, 0.25 + 0.3*nz(tm, 9, s4));
    const cl = nz(tm*1.6 + zm*0.5, 6, s4 + 1); if(cl > 0.4) col = rsMix(col, CLOUD, Math.min(0.75, (cl - 0.4)*4));
    col = rsMix(rsMix(col, [255, 255, 255], 0.1), S, 0.16*o.haze);
    col = rsMix(col, [0, 0, 0], 0.12*Math.pow(Math.abs(zm*2 - 1), 3));
    return nf > 0 ? rsMix(col, NIGHT, 0.86*nf) : col; };

  const litMetal = (base, n, k) => { const d = n[0]*L[0] + n[1]*L[1]; return rsMix(base, d > 0 ? [235, 238, 248] : [0, 0, 0], Math.min(1, Math.abs(d))*k); };
  const faces = [];
  for(let i = 0; i < N; i++){
    const t0 = i*step, t1 = (i + 1)*step + ov, tm = (t0 + t1)/2, seam = i % 5 === 0, ct = Math.cos(tm), st = Math.sin(tm);

    const inside = faceSeen([-ct, st, 0], tm, 1, 0);
    for(let j = 0; j < LANES; j++){ const z0 = -1 + 2*j/LANES, z1 = -1 + 2*(j + 1)/LANES + (j < LANES - 1 ? 0.04 : 0), zm = (j + 0.5)/LANES;
      const q = [P(t0, 1, z0), P(t1, 1, z0), P(t1, 1, z1), P(t0, 1, z1)], d = depthAt(tm, 1, (z0 + z1)/2);
      if(inside) faces.push({ d, q, col: landAt(tm, zm), land: tm });
      else { let col = rsMix(METAL, j === 1 ? [0, 0, 0] : [255, 255, 255], j === 1 ? 0.12 : 0.04); col = litMetal(col, [ct, st], 0.22); if(seam) col = rsMix(col, [0, 0, 0], 0.2);
        faces.push({ d, q, col }); } }

    for(const z of [1, -1]){ const up = faceSeen([0, 0, 1], tm, 1 - Dw/2, z), q = [P(t0, 1, z), P(t1, 1, z), P(t1, 1 - Dw, z), P(t0, 1 - Dw, z)];
      if(!up && !faceSeen([0, 0, -1], tm, 1 - Dw/2, z)) continue;
      let col = z > 0 === up ? litMetal(WALL, [0, -1], 0.3) : rsMix(LIP, [0, 0, 0], 0.18);
      if(seam) col = rsMix(col, [0, 0, 0], 0.16);
      faces.push({ d: depthAt(tm, 1 - Dw/2, z), q, col, edge: z > 0 && up ? [P(t0, 1, z), P(t1, 1, z)] : null }); }
  }
  faces.sort((p, q) => p.d - q.d);
  const lay = f => { rsPoly(x, f.q, rsCss(f.col)); rsPoly(mk, f.q, '#fff');

    if(f.edge){ x.strokeStyle = rsCss(rsMix([232, 238, 250], S, 0.2), 0.7); x.lineWidth = px(1.6); x.beginPath(); x.moveTo(...f.edge[0]); x.lineTo(...f.edge[1]); x.stroke(); }

    if(f.land != null && nightOf(f.land) > 0.5 && nz(f.land, 3, s1) > -0.1 && R() < 0.45){ const u = R(), v = R(), [a0, a1, a2, a3] = f.q;
      const X = (a0[0]*(1 - u) + a1[0]*u)*(1 - v) + (a3[0]*(1 - u) + a2[0]*u)*v, Y = (a0[1]*(1 - u) + a1[1]*u)*(1 - v) + (a3[1]*(1 - u) + a2[1]*u)*v;
      x.fillStyle = 'rgba(255,214,150,0.9)'; x.fillRect(X, Y, px(2.4), px(2.4)); } };
  let k = 0;
  for(; k < faces.length && faces[k].d < 0; k++) lay(faces[k]);

  x.save(); x.globalCompositeOperation = 'screen'; x.lineWidth = F.Hw*2*A*Math.max(0.3, F.cp)*1.6; x.strokeStyle = rsCss(rsMix(S, [255, 255, 255], 0.3), 0.05*(0.5 + o.haze));
  x.beginPath(); for(let i = 0; i <= N/2; i++){ const [X, Y] = P(Math.PI + i*step, 1 - Dw, 0); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); x.restore();

  const rs = unit*0.022*Math.sqrt(o.size);
  x.save(); x.globalCompositeOperation = 'screen';
  for(const [r, a] of [[rs*16, 0.35], [rs*6, 0.6]]){ const gl = x.createRadialGradient(cx, cy, 0, cx, cy, r); gl.addColorStop(0, rsCss(SC, a)); gl.addColorStop(0.2, rsCss(SC, a*0.35)); gl.addColorStop(1, rsCss(SC, 0)); x.fillStyle = gl; x.fillRect(cx - r, cy - r, r*2, r*2); }
  for(let k = 0; k < 12; k++){ const a = k/12*Math.PI*2 + R()*0.2, Lr = rs*(k % 2 ? 4 : 9)*(0.8 + 0.4*R()), wd = rs*0.2;
    rsPoly(x, [[cx + Math.cos(a + Math.PI/2)*wd, cy + Math.sin(a + Math.PI/2)*wd], [cx + Math.cos(a)*Lr, cy + Math.sin(a)*Lr], [cx - Math.cos(a + Math.PI/2)*wd, cy - Math.sin(a + Math.PI/2)*wd]], rsCss(SC, 0.4)); }
  x.restore();
  x.fillStyle = rsCss(SC); x.beginPath(); x.arc(cx, cy, rs, 0, Math.PI*2); x.fill();
  for(let k = 0; k < nsq; k++){ const t = (k/nsq + sq0)*Math.PI*2, [X, Y] = P(t, 0.2, 0);
    const a = Math.atan2(Y - cy, X - cx) + Math.PI/2, Ls = rs*1.5, Wd = rs*0.4, ca = Math.cos(a), sa = Math.sin(a);
    rsPoly(x, [[X - ca*Ls, Y - sa*Ls], [X + ca*Ls, Y + sa*Ls], [X + ca*Ls - sa*Wd, Y + sa*Ls + ca*Wd], [X - ca*Ls - sa*Wd, Y - sa*Ls + ca*Wd]], rsCss(NIGHT, 0.92)); }

  for(; k < faces.length; k++) lay(faces[k]);
}
function paintShapeLand(x, mk, dk, w, h, o){
  const R = o.rnd, unit = Math.min(w, h), px = o.px, la = (o.light - 90)*Math.PI/180, L = [Math.cos(la), Math.sin(la)], Lh = o.land, HZ = o.haze3, SUN = [255, 244, 222], BLACK = [0, 0, 0];
  const AIR = rsMix(HZ, [255, 255, 255], 0.3), METAL = [204, 210, 226], GLOW = [150, 224, 255], GREEN = rsMix([40, 88, 54], Lh, 0.45);
  const nL = 3 + Math.round(o.layers*3), hy = h*o.horizon, rnd = (a, b) => a + (b - a)*R();
  const jit = (c, k = 0.07) => { const q = (R() - 0.5)*2*k; return q > 0 ? rsMix(c, [255, 255, 255], q) : rsMix(c, BLACK, -q); };

  const tree = (X, Y, sz, fa, kind) => { const gc = rsMix(jit(GREEN, 0.1), AIR, fa*0.7), sd = L[0] > 0 ? 1 : -1;
    const c = { trunk: rsMix([70, 52, 40], AIR, fa*0.7), dark: rsMix(gc, BLACK, 0.3*(1 - fa)), body: gc, lit: rsMix(gc, SUN, 0.28*(1 - fa*0.6)), glow: GLOW, sd, L };
    pkTree(x, X, Y, sz*1.7, c, kind < 0.3 ? 'spruce' : kind < 0.45 ? 'pine' : kind < 0.75 ? 'broadleaf' : kind < 0.88 ? 'poplar' : 'birch', R, px); };

  const structure = (ax, ay, s, fa) => { const kind = R(), m = rsMix(METAL, AIR, fa*0.75), md = rsMix(m, BLACK, 0.32*(1 - fa*0.5)), gl = rsMix(GLOW, AIR, fa*0.4), sd = L[0] > 0 ? 1 : -1;
    const glow = (X, Y, r) => { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, rsCss(gl, 0.8)); g.addColorStop(1, rsCss(gl, 0)); x.fillStyle = g; x.fillRect(X - r, Y - r, r*2, r*2); x.restore(); };
    const pc = { body: m, lit: rsMix(m, SUN, 0.3), dark: md, glow: gl, glow2: gl, sd, L };
    if(kind < 0.3){ pkSpire(x, ax, ay, unit*(0.16 + 0.16*R())*s, pc, false, R, px); }
    else if(kind < 0.52){ const gw = unit*(0.07 + 0.06*R())*s, gh = gw*(1.15 + 0.5*R()), th = gw*0.24, gy = ay + th*0.4, ry = gy - gh + gw/2;
      x.fillStyle = rsCss(md); x.beginPath(); x.moveTo(ax - gw/2, gy); x.lineTo(ax - gw/2, ry); x.arc(ax, ry, gw/2, Math.PI, 0); x.lineTo(ax + gw/2, gy);
      x.lineTo(ax + gw/2 - th, gy); x.lineTo(ax + gw/2 - th, ry); x.arc(ax, ry, gw/2 - th, 0, Math.PI, true); x.lineTo(ax - gw/2 + th, gy); x.closePath(); x.fill();
      x.fillStyle = rsCss(m); x.beginPath(); x.moveTo(ax + sd*gw/2, gy); x.lineTo(ax + sd*gw/2, ry); x.arc(ax, ry, gw/2, sd > 0 ? 0 : Math.PI, -Math.PI/2, sd > 0);
      x.lineTo(ax, ry - gw/2 + th); x.arc(ax, ry, gw/2 - th, -Math.PI/2, sd > 0 ? 0 : Math.PI, sd < 0); x.lineTo(ax + sd*(gw/2 - th), gy); x.closePath(); x.fill();
      x.save(); x.globalAlpha = 0.28; rsPoly(x, [[ax - gw/2 + th, gy], [ax - gw/2 + th, ry], [ax + gw/2 - th, ry], [ax + gw/2 - th, gy]], rsCss(gl)); x.restore(); }
    else if(kind < 0.7){ const rr = unit*(0.035 + 0.025*R())*s, ph = rr*0.5, ccy = ay - ph - rr;
      rsPoly(x, [[ax - rr*0.5, ay + rr*0.2], [ax - rr*0.3, ay - ph], [ax + rr*0.3, ay - ph], [ax + rr*0.5, ay + rr*0.2]], rsCss(md));
      x.fillStyle = rsCss(md); x.beginPath(); x.arc(ax, ccy, rr, 0, Math.PI*2); x.arc(ax, ccy, rr*0.74, 0, Math.PI*2, true); x.fill();
      const a0 = sd > 0 ? -Math.PI/2 : Math.PI/2; x.fillStyle = rsCss(m); x.beginPath(); x.arc(ax, ccy, rr, a0, a0 + Math.PI); x.arc(ax, ccy, rr*0.74, a0 + Math.PI, a0, true); x.closePath(); x.fill();
      x.strokeStyle = rsCss(gl, 0.9); x.lineWidth = Math.max(px(1.5), rr*0.06); x.beginPath(); x.arc(ax, ccy, rr*0.74, 0, Math.PI*2); x.stroke(); glow(ax, ccy, rr*0.9); }
    else if(kind < 0.86) pkMonolith(x, ax, ay, unit*(0.07 + 0.08*R())*s, pc, 1, R, px);
    else pkCrystals(x, ax, ay, unit*0.018*s, [rsMix(GLOW, AIR, fa*0.5), rsMix([176, 146, 255], AIR, fa*0.5)], pc, 3 + Math.floor(R()*3), R, px); };
  for(let i = 0; i < nL; i++){
    const t = nL > 1 ? i/(nL - 1) : 1, base = hy + (h - hy)*Math.pow(t, 1.15)*0.82, amp = h*(0.03 + 0.2*o.height)*(1 - 0.5*t);
    const fa = Math.pow(1 - t, 1.2)*(0.35 + 0.65*o.haze), col = rsMix(rsMix(Lh, BLACK, 0.1 + 0.42*t), AIR, fa*0.8);
    const lit = rsMix(col, SUN, 0.32*(1 - fa*0.5)), dark = rsMix(col, BLACK, 0.36*(1 - fa*0.7));
    const style = t < 0.3 ? 'peaks' : t > 0.72 ? 'hills' : ['peaks', 'mesas', 'hills'][Math.floor(R()*3)];


    const pts = [];
    if(style === 'peaks'){ let xx = -w*rnd(0.05, 0.2);
      while(xx < w*1.05){ const hw = w*rnd(0.12, 0.26)*(1 + 0.4*t), H = amp*rnd(0.55, 1), X = xx + hw, sk = rnd(-0.15, 0.15);
        for(const [u, v] of [[-1, 0.04], [-0.62, rnd(0.25, 0.45)], [-0.3 + sk, rnd(0.6, 0.78)], [sk, 1], [0.25 + sk, rnd(0.66, 0.84)], [0.6, rnd(0.3, 0.5)]]) pts.push([X + u*hw, base - H*v, v === 1 ? 1 : 0]);
        xx += hw*1.6; }
      pts.push([xx + w*0.1, base - amp*0.05, 0]); }
    else if(style === 'mesas'){ let xx = -w*rnd(0, 0.1);
      while(xx < w*1.05){ const mw = w*rnd(0.1, 0.3), top = base - amp*rnd(0.4, 1.05), side = mw*rnd(0.1, 0.22);
        pts.push([xx, base - amp*0.06*R(), 0], [xx + side, top, 2], [xx + mw - side, top + amp*(R() - 0.5)*0.08, 2], [xx + mw, base - amp*0.08*R(), 0]); xx += mw + w*rnd(0.03, 0.12); } }
    else { const f = [rnd(2, 4), rnd(5, 9), rnd(11, 17)].map(v => v*Math.PI*2/w), ph = [R(), R(), R()].map(v => v*7), st = w*rnd(0.05, 0.08);
      for(let xx = -st; xx < w + st*2; xx += st*rnd(0.8, 1.2)) pts.push([xx, base - amp*(0.45 + 0.3*Math.sin(xx*f[0] + ph[0]) + 0.17*Math.sin(xx*f[1] + ph[1]) + 0.08*Math.sin(xx*f[2] + ph[2])), 3]); }
    const cand = [], sil = [...pts.map(p => [p[0], p[1]]), [pts[pts.length - 1][0], h + 2], [pts[0][0], h + 2]];
    rsPoly(x, sil, rsCss(col)); rsPoly(mk, sil, '#fff'); const g = Math.round(255*(1 - t)); rsPoly(dk, sil, `rgb(${g},${g},${g})`);


    if(style !== 'mesas'){ const rough = style === 'peaks' ? 1 : 0.45, foot = base + (h - base)*0.14;
      for(let k = 0; k < pts.length - 1; k++){ const p0 = pts[k], p1 = pts[k + 1], q0 = [p0[0] + (p1[0] - p0[0])*(R() - 0.5)*0.3, p0[1] + (base - p0[1])*rnd(0.45, 0.7) + amp*0.1], q1 = [p1[0], p1[1] + (base - p1[1])*rnd(0.45, 0.7) + amp*0.1];
        const face = rsFace(dark, lit, p1[1] - p0[1], p0[0] - p1[0], L);
        rsPoly(x, [p0, p1, q0], rsCss(jit(face, 0.05*rough + 0.02))); rsPoly(x, [p1, q1, q0], rsCss(jit(rsMix(face, dark, 0.22*rough), 0.04)));
        rsPoly(x, [q0, q1, [(q0[0] + q1[0])/2, foot]], rsCss(jit(rsMix(rsMix(face, col, 0.55), dark, 0.12), 0.04)));
        if(style === 'peaks' ? p1[2] === 1 || (k % 6 === 2 && t > 0.2) : k % 3 === 1) cand.push([p1[0], p1[1]]); }
      if(style === 'peaks' && t < 0.45 && o.height > 0.25) for(let k = 1; k < pts.length - 1; k++){ if(pts[k][2] !== 1 || base - pts[k][1] < amp*0.7) continue;
        const pk = pts[k], pl = pts[k - 1], pr = pts[k + 1], f = rnd(0.3, 0.5), lf = [pk[0] + (pl[0] - pk[0])*f, pk[1] + (pl[1] - pk[1])*f], rf = [pk[0] + (pr[0] - pk[0])*f, pk[1] + (pr[1] - pk[1])*f], c = [pk[0] + (R() - 0.5)*(pr[0] - pl[0])*0.06, pk[1] + (base - pk[1])*f*0.5];
        const sl = rsMix([250, 251, 255], AIR, fa*0.4), sd2 = rsMix(rsMix([176, 188, 216], HZ, 0.3), AIR, fa*0.4);
        rsPoly(x, [pk, lf, [lf[0] + (c[0] - lf[0])*0.4, lf[1] + (base - lf[1])*0.08], c], rsCss(rsFace(sd2, sl, pk[1] - pl[1], pl[0] - pk[0], L)));
        rsPoly(x, [pk, c, [rf[0] + (c[0] - rf[0])*0.4, rf[1] + (base - rf[1])*0.1], rf], rsCss(rsFace(sd2, sl, pr[1] - pk[1], pk[0] - pr[0], L))); } }
    else for(let k = 0; k + 3 < pts.length; k += 4){ const [a, b, c, d] = pts.slice(k, k + 4), dep = (base - b[1])*0.8, front = rsMix(col, L[1] < 0 ? lit : dark, 0.2);

      const nf = 2 + Math.floor(R()*3), xs = Array.from({ length: nf + 1 }, (_, q) => b[0] + (c[0] - b[0])*(q/nf + (q && q < nf ? (R() - 0.5)*0.3/nf : 0)));
      for(let q = 0; q < nf; q++){ const y0 = b[1] + (c[1] - b[1])*(xs[q] - b[0])/(c[0] - b[0] || 1), y1 = b[1] + (c[1] - b[1])*(xs[q + 1] - b[0])/(c[0] - b[0] || 1);
        rsPoly(x, [[xs[q], y0], [xs[q + 1], y1], [xs[q + 1] + (R() - 0.5)*dep*0.1, y1 + dep], [xs[q], y0 + dep]], rsCss(jit(front, 0.06))); }
      rsPoly(x, [a, b, [b[0], b[1] + dep], [a[0] - dep*0.2, a[1] + dep*0.3]], rsCss(jit(rsFace(dark, lit, b[1] - a[1], a[0] - b[0], L))));
      rsPoly(x, [c, d, [d[0] + dep*0.2, d[1] + dep*0.3], [c[0], c[1] + dep]], rsCss(jit(rsFace(dark, lit, d[1] - c[1], c[0] - d[0], L))));
      rsPoly(x, [b, c, [c[0], c[1] + dep*0.06], [b[0], b[1] + dep*0.06]], rsCss(rsMix(lit, SUN, 0.25*(1 - fa))));
      const sy = b[1] + dep*rnd(0.3, 0.5); x.fillStyle = rsCss(rsMix(front, dark, 0.35)); x.fillRect(b[0], sy, c[0] - b[0], Math.max(px(1), dep*0.05));
      if(R() < 0.4 && c[0] - b[0] > w*0.08){ const tw = (c[0] - b[0])*rnd(0.3, 0.5), tx = b[0] + (c[0] - b[0] - tw)*R(), th = dep*rnd(0.2, 0.4), ty = b[1] + (c[1] - b[1])*(tx - b[0])/(c[0] - b[0]);
        rsPoly(x, [[tx, ty], [tx + tw*0.12, ty - th], [tx + tw*0.88, ty - th], [tx + tw, ty]], rsCss(jit(front, 0.05))); rsPoly(x, [[tx + tw*0.12, ty - th], [tx + tw*0.88, ty - th], [tx + tw*0.88, ty - th + dep*0.05], [tx + tw*0.12, ty - th + dep*0.05]], rsCss(rsMix(lit, SUN, 0.25*(1 - fa))));
        cand.push([tx + tw/2, ty - th]); }
      else cand.push([(b[0] + c[0])/2, (b[1] + c[1])/2]); }

    if(t > 0.12 && t < 0.85){ const nS = Math.round(o.structures*2.6*rnd(0.4, 1.6));
      for(let k = 0; k < nS && cand.length; k++){ const [ax, ay] = cand.splice(Math.floor(R()*cand.length), 1)[0]; if(ax > w*0.04 && ax < w*0.96) structure(ax, ay + unit*0.004, rnd(0.7, 1.3)*(0.5 + 0.7*t), fa); } }

    if(t >= 0.4 && o.foliage > 0){ const clumps = Math.round(o.foliage*7*(0.5 + R())*(0.6 + t));
      const yAt = X => { for(let k = 0; k < pts.length - 1; k++) if(pts[k][0] <= X && pts[k + 1][0] > X){ const u = (X - pts[k][0])/(pts[k + 1][0] - pts[k][0]); return pts[k][1] + (pts[k + 1][1] - pts[k][1])*u; } return base; };
      for(let c = 0; c < clumps; c++){ const X0 = R()*w, kind = R(), n = 2 + Math.floor(R()*6*o.foliage + R()*3), down = R() < 0.35 ? 0 : amp*rnd(0.1, 0.5);
        const trees = Array.from({ length: n }, () => { const X = X0 + (R() - 0.5)*w*0.08*(0.5 + t); return [X, yAt(X) + down + R()*amp*0.15, unit*rnd(0.03, 0.065)*(0.35 + 0.9*t), kind < 0.85 ? kind : R()]; }).sort((a, b) => a[1] - b[1]);
        for(const [X, Y, sz, k] of trees) tree(X, Y, sz, fa, k); } }
  }

  if(o.foliage > 0.15){ const side = R() < 0.5 ? -1 : 1, X0 = side < 0 ? w*rnd(-0.04, 0.08) : w*rnd(0.92, 1.04), n = 2 + Math.floor(R()*3*o.foliage), kind = R() < 0.7 ? R()*0.45 : rnd(0.76, 1);
    for(let k = 0; k < n; k++) tree(X0 + side*k*w*rnd(0.03, 0.07), h*rnd(1, 1.05), unit*rnd(0.2, 0.32)*(0.6 + 0.6*o.foliage)*(1 - 0.15*k), -0.25, kind); }
  const gr = rsMix(GREEN, BLACK, 0.25), grl = rsMix(GREEN, SUN, 0.2);
  for(let k = 0; k < Math.round(30*o.foliage + 6); k++){ const X = R()*w, Y = h*rnd(0.9, 1.0), sz = unit*rnd(0.01, 0.025);
    for(let b = -2; b <= 2; b++) rsPoly(x, [[X + b*sz*0.25, Y], [X + b*sz*0.5 + (R() - 0.5)*sz*0.4, Y - sz*rnd(0.7, 1.4)], [X + b*sz*0.25 + sz*0.15, Y]], rsCss(b*L[0] > 0 ? grl : gr)); }
}

const RING_INS = ['over', 'look toward', 'look up', 'zoom', 'sun height', 'sun from', 'land hue', 'sky hue', 'light hue', 'second light hue'], RING_KINDS = ['image', 'value', 'value', 'value', 'value', 'value', 'colour', 'colour', 'colour', 'colour'];
const RING_NAMES = { band: 'Band Width', walls: 'Rim Walls', lift: 'Look Up', look: 'Look Toward', hour: 'Time of Day', variant: 'Variation' };
const ringParts = keys => keys.map(k => k === 'saturn' ? WHIM_SEL('saturn', 'Gas Giant', ['by the seed', 'never', 'always']) : k === 'weather' ? WHIM_SEL('weather', 'Weather', ['by the seed', 'clear', 'clouds', 'rain', 'storm', 'snow', 'fog', 'sunshower', 'dust', 'aurora', 'petals', 'motes', 'ash'])
  : WHIM_R(k, RING_NAMES[k] || k[0].toUpperCase() + k.slice(1), k === 'band' ? 45 : k === 'air' ? 60 : 0));
const WHIMSY_STEPS = {

  ribbons: kitWhole({ cat: 'Marks', label: 'Silk Ribbons', ins: ['blend from', 'curtain hue', 'hem hue'], outs: ['ribbons'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [WHIM_R('zoom', 'Curtain Height', 100, 40, 220), WHIM_R('amount', 'Ribbon Count', 100, 20, 1800), WHIM_R('form', 'Bloom', 0), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 0);
      return () => genAuroraVeil(w, h, a, z, light, t1, t2, f); }),
  bokeh: kitWhole({ cat: 'Marks', label: 'Dream Bloom', ins: ['light hue'], outs: ['bloom'], io: { ins: ['colour'], outs: ['image'] },
    params: [WHIM_R('zoom', 'Focal Plane', 100, 25, 400), WHIM_R('amount', 'Orb Count', 100, 20, 260), WHIM_R('form', 'Aperture', 0), WHIM_R('object', 'Object Shape', 0), WHIM_R('spread', 'Color Variation', 0, 0, 180), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6 },
    (E, n, w, h) => { const t1 = wholeHex(E, n, 1), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 0), o = E.num(n, 'object', 0), sp = E.num(n, 'spread', 0);
      return () => genBokeh(w, h, a, z, f, o, sp, t1); }),


  feathers: kitWhole({ cat: 'Marks', label: 'Feathers', ins: ['light from', 'feather hue', 'tip hue', 'sheen hue', 'second sheen hue', 'pale hue', 'dark hue'], outs: ['feathers'],
    io: { ins: ['value', 'colour', 'colour', 'colour', 'colour', 'colour', 'colour'], outs: ['image'] },
    params: [WHIM_R('bird', 'Bird: Plain · Crow · Raven · Magpie · Blue Jay', 0), WHIM_R('size', 'Feather Size', 100, 40, 250), WHIM_R('count', 'Feathers', 30), WHIM_R('fluff', 'Fluff', 15),
      WHIM_R('curl', 'Curl', 30), WHIM_R('splits', 'Splits', 30), WHIM_R('marks', 'Markings', 0), WHIM_R('sheen', 'Sheen', 15), WHIM_R('depth', 'Depth', 50), WHIM_R('lift', 'Lift', 50),
      WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 5 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), v = k => E.num(n, k, 0)/100, kind = FEATHER_BIRDS[Math.min(4, Math.floor(E.num(n, 'bird', 0)/100*5))];
      const o = { kind, size: Math.max(0.4, E.num(n, 'size', 100)/100), count: v('count'), fluff: v('fluff'), curl: v('curl'), splits: v('splits'), marks: v('marks'), sheen: v('sheen'), depth: v('depth'), lift: v('lift'), light,
        hue: wholeHex(E, n, 2), tip: wholeHex(E, n, 3), sheenA: wholeHex(E, n, 4), sheenB: wholeHex(E, n, 5), patch: wholeHex(E, n, 6), dark: wholeHex(E, n, 7) };
      return () => genFeathers(w, h, o); }),

  moon: { cat: 'Textures', label: 'Fractal Moon', ins: [], outs: ['moon'], io: { outs: ['image'] },
    params: [WHIM_R('zoom', 'Moon Size', 100, 60, 150), WHIM_R('amount', 'Fractal Depth', 100, 20, 190), WHIM_R('form', 'Clouds', 30), WHIM_R('night', 'Night Sky', 70), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;
      return [withSeed(seed, () => genMoon(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), E.num(n, 'form', 30)/100, E.num(n, 'night', 70)/100))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  starfield: { cat: 'Marks', label: 'Starfield', ins: ['over', 'color a', 'color b'], outs: ['image'], io: { ins: ['image', 'colour', 'colour'], outs: ['image'] },
    params: [WHIM_R('amount', 'Stars', 100, 20, 300), WHIM_R('atmosphere', 'Atmosphere', 20), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,

    fresh: true,
    paint(E, n){ const { ww: w, wh: h } = E, a = E.input(n, 2), b = E.input(n, 3), seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919 + 977) >>> 0;

      const ha = Array.isArray(a) ? whimHex(a) : '#D9C8E8', hb = Array.isArray(b) ? whimHex(b) : '#9FB8E8', sk = [w, h, ha, hb, E.num(n, 'amount', 100), E.num(n, 'atmosphere', 20), seed].join('|');
      let c = WHIM_STARS.get(sk); if(!c){ c = withSeed(seed, () => genAstralStars(w, h, ha, hb, E.num(n, 'amount', 100)/100, 1, E.num(n, 'atmosphere', 20)/100, null)); WHIM_STARS.set(sk, c); while(WHIM_STARS.size > 2) WHIM_STARS.delete(WHIM_STARS.keys().next().value); }
      const [pc, x] = kitOwn(E, n, 1, w, h, 0); x.drawImage(c, 0, 0);



      const eg = seedChoice(seed, 'starfield saturn'), air = rsSmooth(0.12, 0.3, E.num(n, 'atmosphere', 20)/100);
      if(eg() < 0.04){ const r = Math.min(w, h)*(0.012 + 0.012*eg())*(1 - 0.9*air); paintSaturn(x, w*(0.1 + 0.8*eg()), h*(0.08 + 0.4*eg()), r, { axis: (eg() - 0.5)*0.8, open: (eg() < 0.5 ? -1 : 1)*(0.25 + 0.2*eg()), sun: [eg() - 0.5, -0.5], alpha: 0.85 - 0.65*air }); }
      return [pc]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  curtains: { cat: 'Marks', label: 'Aurora Curtains', ins: ['over', 'field from'], outs: ['image'], io: { ins: ['image', 'value'], outs: ['image'] },
    params: [WHIM_R('curtains', 'Curtains', 2, 1, 5), WHIM_R('rays', 'Rays', 100, 20, 250), WHIM_R('height', 'Height', 100, 40, 180), WHIM_R('red', 'Red Sky', 30),
      WHIM_R('fringe', 'Pink Hem', 50), WHIM_R('glow', 'Brightness', 100, 20, 250), WHIM_R('horizon', 'Horizon', 50), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, dv = E.input(n, 2), deg = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 0), a = (deg - 90)*Math.PI/180;
      const o = { curtains: E.num(n, 'curtains', 2), rays: E.num(n, 'rays', 100)/100, height: E.num(n, 'height', 100)/100, red: E.num(n, 'red', 30)/100,
        fringe: E.num(n, 'fringe', 50)/100, glow: E.num(n, 'glow', 100)/100, lean: Math.cos(a)*0.35, arc: Math.sin(a)*0.5, horizon: E.num(n, 'horizon', 50)/100 };
      const [pc, x] = kitPicture(E.input(n, 1) ?? 0, w, h);
      withSeed(((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919 + 4441) >>> 0, () => whimAurora(x, w, h, o, E.px));
      return [pc]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  flowlines: { cat: 'Marks', label: 'Flow Lines', ins: ['over', 'angle map', 'ink', 'second ink', 'flow from'], outs: ['image'], io: { ins: ['image', 'field', 'colour', 'colour', 'value'], outs: ['image'] },
    params: [WHIM_R('amount', 'Lines', 100, 30, 300), WHIM_R('size', 'Scale', 100, 40, 250), WHIM_R('turbulence', 'Turbulence', 50), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, i1 = E.input(n, 3), i2 = E.input(n, 4), dv = E.input(n, 5), mv = E.input(n, 2);
      const o = { amt: E.num(n, 'amount', 100)/100, zoom: E.num(n, 'size', 100)/100, turb: E.num(n, 'turbulence', 50)/100,
        light: typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 0),
        ink1: Array.isArray(i1) ? whimHex(i1) : '#2B2A3A', ink2: Array.isArray(i2) ? whimHex(i2) : '#7A4A6A' };
      if(mv != null){ const mw = Math.max(8, Math.min(512, w >> 2)), mh = Math.max(8, Math.round(mw*h/w)); o.map = kitField(mv, mw, mh); o.mw = mw; o.mh = mh; }


      o.room = wordsRoom(E.ctx, w, h, 0.3, 1.8); o.zoom *= 1 - 0.55*(+E.ctx.fill || 0);

      const seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;
      return withSeed(seed, () => { const c = whimFlowLines(w, h, o, E.px, E.carea);
        const over = E.input(n, 1); if(over == null) return [c];
        const [pc, px] = kitPicture(over, w, h); px.drawImage(c, 0, 0); return [pc]; }); },
    run(E, n){ const [c] = this.paint(E, n); return [E.readCanvas(c)]; } },
  particles: { cat: 'Marks', label: 'Particles', ins: ['over', 'color a', 'color b', 'wind from'], outs: ['image'], io: { ins: ['image', 'colour', 'colour', 'value'], outs: ['image'] },
    params: [WHIM_SEL('kind', 'Kind', ['flakes', 'sparks', 'motes']), WHIM_R('amount', 'Amount', 100, 10, 500), WHIM_R('size', 'Size', 100, 20, 600), WHIM_R('form', 'Wind · Drift · Chaos', 50), WHIM_R('scatter', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, kind = String(E.P(n, 'kind', 'flakes')), amt = Math.max(0.02, E.num(n, 'amount', 100)/100), zoom = Math.max(0.2, E.num(n, 'size', 100)/100), form = E.num(n, 'form', 50)/100;
      const ca = E.input(n, 2), cb = E.input(n, 3), dv = E.input(n, 4), light = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315);

      const seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'scatter', 0))*7919) >>> 0;
      return withSeed(seed, () => { let c;
      if(kind === 'sparks') c = genEmbers(w, h, Array.isArray(ca) ? whimHex(ca) : '#E0526F', Array.isArray(cb) ? whimHex(cb) : '#9B7FE8', amt, zoom, form);
      else if(kind === 'motes') c = genMagicParticles(w, h, Array.isArray(ca) ? whimHex(ca) : '#E0526F', Array.isArray(cb) ? whimHex(cb) : '#9B7FE8', amt, zoom, form);
      else c = genSnow(w, h, amt, zoom, light, form, Array.isArray(ca) ? { r: Math.round(ca[0]*255), g: Math.round(ca[1]*255), b: Math.round(ca[2]*255) } : (E.ctx.base || null));
      const over = E.input(n, 1); if(over == null) return [c];
      const [pc, px] = kitPicture(over, w, h); px.drawImage(c, 0, 0); return [pc]; }); },
    run(E, n){ const [c] = this.paint(E, n); return [E.readCanvas(c)]; } },
  smoke: { cat: 'Noise', label: 'Smoke', ins: [], outs: ['density'], params: [WHIM_R('lift', 'Lift', 100, 40, 250), WHIM_R('drag', 'Drag', 60, 0, 200)], cost: () => 24,
    density(E, n, gw, gh){ return smokeField(gw, gh, E.num(n, 'lift', 100)/100, E.num(n, 'drag', 60)/100); },
    paint(E, n){ const [gw, gh] = whimGrid(E, 6); return [kitFieldCanvas(this.density(E, n, gw, gh), gw, gh)]; },
    run(E, n){ return [this.density(E, n, E.ww, E.wh)]; } },
  shaft: { cat: 'Light & Color', label: 'Light Shaft', ins: ['density', 'dial'], outs: ['image', 'beam'], io: { ins: ['field', 'value'], outs: ['image', 'field'] },
    params: [WHIM_R('dust', 'Dust', 35)], cost: () => 10,
    lit(E, n, gw, gh){ const D = kitField(E.input(n, 1), gw, gh) || new Float32Array(gw*gh);
      return lightShaft(D, gw, gh, E.num(n, 'dust', 35)/100, whimDial(E, E.input(n, 2)), E.ctx.mat || null); },
    paint(E, n){ const [gw, gh] = whimGrid(E, 6), L = this.lit(E, n, gw, gh); return [kitFieldCanvas(L.img, gw, gh), kitFieldCanvas(L.B, gw, gh)]; },
    run(E, n){ const L = this.lit(E, n, E.ww, E.wh); return [L.img, L.B]; } },
  motes: { cat: 'Marks', label: 'Dust Motes', ins: ['picture', 'beam'], outs: ['image'], io: { ins: ['image', 'field'], outs: ['image'] },
    params: [WHIM_R('dust', 'Dust', 35)], cost: () => 3,
    paint(E, n){ const { ww, wh } = E, [c, x] = kitPicture(E.input(n, 1), ww, wh);
      const bv = E.input(n, 2), [gw, gh] = bv && isFinite(bv.width) ? [bv.width, bv.height] : [ww, wh], B = kitField(bv, gw, gh);
      const beam = B ? (px, py) => whimSamp(B, gw, gh, px/ww*gw, py/wh*gh) : null;
      drawMotes(x, ww, wh, E.num(n, 'dust', 35)/100, beam, E.ctx.mat || null, whimPx(E), whimArea(E));
      return [c]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  sky: { cat: 'Textures', label: 'Painted Sky', ins: [], outs: ['image'], io: { outs: ['image'] },
    params: [WHIM_SEL('time', 'Time of Day', LAND_TIMESEL), WHIM_SEL('clouds', 'Clouds', ['seed', 'cumulus', 'stratus', 'cirrus', 'mixed', 'clear']),
      WHIM_R('size', 'Cloud Size', 100, 60, 200), WHIM_R('tilt', 'Tilt', 0), WHIM_R('colour', 'Color', 0)], cost: () => 4,
    paint(E, n){ const [c, x] = kitCanvas(E.ww, E.wh);
      paintSky(x, E.ww, E.wh, landSceneOf(E, n), { colour: E.num(n, 'colour', 0)/100, size: E.num(n, 'size', 100)/100, clouds: String(E.P(n, 'clouds', 'seed')) });
      return [c]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  ridges: { cat: 'Marks', label: 'Painted Ridges', ins: ['sky'], outs: ['image'], io: { ins: ['image'], outs: ['image'] },
    params: [WHIM_SEL('country', 'Country', LAND_COUNTRIES), WHIM_SEL('time', 'Time of Day', LAND_TIMESEL),
      WHIM_R('bands', 'Ridges', 100, 20, 250), WHIM_R('distance', 'Distance', 100, 60, 200), WHIM_R('tilt', 'Tilt', 0), WHIM_R('colour', 'Color', 0)], cost: () => 8,
    paint(E, n){ const S = landSceneOf(E, n), sky = E.input(n, 1), colour = E.num(n, 'colour', 0)/100;
      let c, x;
      if(sky == null){ [c, x] = kitCanvas(E.ww, E.wh); paintSky(x, E.ww, E.wh, S, { colour, clouds: 'clear' }); }
      else [c, x] = kitPicture(sky, E.ww, E.wh, E.ww, E.wh);
      paintRidges(x, E.ww, E.wh, S, { amt: E.num(n, 'bands', 100)/100, zoom: E.num(n, 'distance', 100)/100, colour });
      return [c]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  ringsky: { cat: 'Textures', label: 'Ring in the Sky', ins: ['over', 'light from', 'land hue', 'sky hue'], outs: ['picture', 'ring'], io: { ins: ['image', 'value', 'colour', 'colour'], outs: ['image', 'field'] },
    params: [WHIM_R('width', 'Ring Width', 45), WHIM_R('tilt', 'Ring Open', 72, 2, 90), WHIM_R('turn', 'Turn', 8, 0, 360), WHIM_R('size', 'Ring Size', 100, 40, 250), WHIM_R('centre', 'Star Height', 38, 10, 90),
      WHIM_R('haze', 'Air', 60), WHIM_R('nebula', 'Nebula', 50), WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,
    paint(E, n){ const { ww: w, wh: h } = E, [c, x] = kitPicture(E.input(n, 1) ?? 0, w, h), [mc, mk] = kitCanvas(w, h), dv = E.input(n, 2), lh = E.input(n, 3), sh = E.input(n, 4);
      mk.fillStyle = '#000'; mk.fillRect(0, 0, w, h);
      const rgb = (v, d) => Array.isArray(v) ? v.slice(0, 3).map(q => q*255) : d;
      paintRingSky(x, mk, w, h, { width: E.num(n, 'width', 45)/100, tilt: E.num(n, 'tilt', 72), turn: E.num(n, 'turn', 8), size: E.num(n, 'size', 100)/100, centre: E.num(n, 'centre', 38)/100,
        haze: E.num(n, 'haze', 60)/100, nebula: E.num(n, 'nebula', 50)/100, light: typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315), land: rgb(lh, [111, 143, 85]), sky: rgb(sh, [134, 174, 220]), px: E.px,
        rnd: mulberry32((((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) ^ 0x51A9E) >>> 0) });
      return [c, mc]; },
    run(E, n){ const [c, m] = this.paint(E, n); return [E.readCanvas(c), E.asField(E.readCanvas(m))]; } },



  ringarch: { cat: 'Textures', label: 'The Arch', hidden: true, ins: RING_INS, outs: ['picture', 'ring'], io: { ins: RING_KINDS, outs: ['image', 'field'] },
    params: ringParts(['band', 'walls', 'altitude', 'landforms', 'world', 'life', 'works', 'air', 'look', 'lift', 'daylight', 'hour', 'variant', 'saturn', 'weather']), cost: () => 4,
    paint(E, n){ const from = [0, 1, 6, 7, 8], set = { width: ['band', 45], haze: ['air', 60], variant: ['variant', 0] };
      return WHIMSY_STEPS.ringsky.paint({ ...E, input: (m, j) => E.input(m, from[j]), num: (m, k, d) => set[k] ? E.num(m, ...set[k]) : k === 'tilt' ? 33 : k === 'centre' ? 45 : d }, n); },
    run(E, n){ const [c, m] = this.paint(E, n); return [E.readCanvas(c), E.asField(E.readCanvas(m))]; } },
  ringland: { cat: 'Marks', label: 'Land on the Ring', hidden: true, ins: RING_INS, outs: ['picture', 'land', 'distance'], io: { ins: RING_KINDS, outs: ['image', 'field', 'field'] },
    params: ringParts(['band', 'walls', 'altitude', 'landforms', 'world', 'life', 'fauna', 'detail', 'works', 'clutter', 'air', 'look', 'lift', 'daylight', 'hour', 'variant', 'weather']), cost: () => 1,
    paint(E, n){ const { ww: w, wh: h } = E, flat = f => { const [c, x] = kitCanvas(w, h); x.fillStyle = f; x.fillRect(0, 0, w, h); return c; };
      return [kitPicture(E.input(n, 1) ?? 0, w, h)[0], flat('#000'), flat('#fff')]; },
    run(E, n){ const [c, m, d] = this.paint(E, n); return [E.readCanvas(c), E.asField(E.readCanvas(m)), E.asField(E.readCanvas(d))]; } },
  shapeland: { cat: 'Marks', label: 'Land of Shapes', ins: ['over', 'light from', 'land hue', 'haze hue'], outs: ['picture', 'land', 'distance'], io: { ins: ['image', 'value', 'colour', 'colour'], outs: ['image', 'field', 'field'] },
    params: [WHIM_R('height', 'Landforms', 50), WHIM_R('layers', 'Ridges', 50), WHIM_R('structures', 'Structures', 40), WHIM_R('foliage', 'Trees', 40), WHIM_R('haze', 'Haze', 60), WHIM_R('horizon', 'Horizon', 66, 30, 90),
      WHIM_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,
    paint(E, n){ const { ww: w, wh: h } = E, [c, x] = kitPicture(E.input(n, 1) ?? 0, w, h), [mc, mk] = kitCanvas(w, h), [dc, dk] = kitCanvas(w, h), dv = E.input(n, 2), lh = E.input(n, 3), hh = E.input(n, 4);
      mk.fillStyle = '#000'; mk.fillRect(0, 0, w, h); dk.fillStyle = '#fff'; dk.fillRect(0, 0, w, h);
      const rgb = (v, d) => Array.isArray(v) ? v.slice(0, 3).map(q => q*255) : d;
      paintShapeLand(x, mk, dk, w, h, { height: E.num(n, 'height', 50)/100, layers: E.num(n, 'layers', 50)/100, structures: E.num(n, 'structures', 40)/100, foliage: E.num(n, 'foliage', 40)/100,
        haze: E.num(n, 'haze', 60)/100, horizon: E.num(n, 'horizon', 66)/100, light: typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315), land: rgb(lh, [111, 143, 85]), haze3: rgb(hh, [134, 174, 220]), px: E.px,
        rnd: mulberry32((((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) ^ 0x1A4D5) >>> 0) });
      return [c, mc, dc]; },
    run(E, n){ const [c, m, d] = this.paint(E, n); return [E.readCanvas(c), E.asField(E.readCanvas(m)), E.asField(E.readCanvas(d))]; } },
  wash: { cat: 'Shape', label: 'Watercolor Bleed', ins: ['picture'], outs: ['image'], io: { ins: ['image'], outs: ['image'] },
    params: [WHIM_R('wet', 'Wetness', 50)], cost: () => 2,
    paint(E, n){ const [c, x] = kitPicture(E.input(n, 1), E.ww, E.wh, E.ww, E.wh); paintWash(x, c, E.ww, E.wh, E.num(n, 'wet', 50)/100); return [c]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
};
registerSteps(WHIMSY_STEPS);


/* ==== chainsWhimsy.js ==== */
registerChains({



  clouds: { label: 'Sleep Haze', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['smoke', { lift: 100, drag: 60 }, 320, 40],
      ['shaft', { dust: 35 }, 600, 120],
      ['motes', { dust: 35 }, 880, 160],
      ['surface', { name: 'Sleep Haze', ground: 'grey' }, 1160, 180]],
    wires: [[1, 1, 5, 'lift'], [2, 1, 5, 'drag'], [5, 1, 6, 1], [4, 1, 6, 2], [3, 1, 6, 'dust'],
      [6, 1, 7, 1], [6, 2, 7, 2], [3, 1, 7, 'dust'], [7, 1, 8, 1]] },

  stainedglass: { label: 'Stained Glass', poem: 'shape', div: 3, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['hue', { slot: '1', name: 'Glass Hue' }, 40, 340],
      ['hue', { slot: '2', name: 'Second Glass Hue' }, 40, 440],
      ['panes', { size: 100, leading: 100, shape: 25, variety: 0, '~variety': '0,45', frame: 0, '~frame': '0,100' }, 320, 60],
      ['glass', { relief: 100, scene: 0, '~scene': '0,100', texture: 0, '~texture': '0,100', reflect: 100 }, 600, 140],
      ['surface', { name: 'Stained Glass', ground: 'colour', aa: 'edges only' }, 880, 180],
      ['knob', { slot: '4' }, 40, 540],
      ['knob', { slot: '5' }, 40, 640],
      ['knob', { slot: '6' }, 40, 740],
      ['sky', { time: 'seed', clouds: 'seed', size: 100, tilt: 0, colour: 100 }, 320, 560],
      ['ridges', { country: 'seed', time: 'seed', bands: 100, distance: 100, tilt: 0, colour: 100 }, 320, 700]],
    wires: [[1, 1, 6, 'size'], [2, 1, 6, 'leading'], [3, 1, 6, 'shape'],
      [6, 1, 7, 1], [6, 2, 7, 2], [6, 3, 7, 3], [6, 4, 7, 4], [4, 1, 7, 5], [5, 1, 7, 6], [6, 5, 7, 7], [7, 1, 8, 1],
      [9, 1, 7, 'scene'], [10, 1, 7, 'texture'], [11, 1, 6, 'frame'], [12, 1, 13, 1], [13, 1, 7, 8], [6, 6, 7, 9],
      [9, 1, 6, 'variety']] },


  aurorasky: { label: 'Aurora', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['dial', {}, 40, 540],
      ['starfield', { amount: 100, '~amount': '20,300', atmosphere: 30 }, 320, 360],
      ['curtains', { curtains: 2, '~curtains': '1,5', rays: 100, '~rays': '20,250', height: 100, '~height': '40,180', red: 30, '~red': '0,100', fringe: 50, glow: 100, horizon: 50, '~horizon': '0,100' }, 600, 160],
      ['surface', { name: 'Aurora', ground: 'colour' }, 880, 200],
      ['knob', { slot: '6' }, 40, 620]],
    wires: [[1, 1, 8, 'height'], [2, 1, 8, 'rays'], [3, 1, 8, 'curtains'], [4, 1, 8, 'red'],
      [5, 1, 7, 'amount'], [6, 1, 8, 2], [7, 1, 8, 1], [8, 1, 9, 1], [10, 1, 8, 'horizon']] },
  moon: { label: 'Fractal Moon', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['moon', { zoom: 100, '~zoom': '60,150', amount: 100, '~amount': '20,190', form: 30, '~form': '0,100', night: 70, '~night': '0,100' }, 320, 100],
      ['surface', { name: 'Fractal Moon', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 'night'], [5, 1, 6, 1]] },
  aurora: { label: 'Silk Ribbons', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Curtain Hue' }, 40, 440],
      ['hue', { slot: '2', name: 'Hem Hue' }, 40, 520],
      ['ribbons', { zoom: 100, '~zoom': '40,220', amount: 100, '~amount': '20,1800', form: 0, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Silk Ribbons', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 1], [5, 1, 7, 2], [6, 1, 7, 3], [7, 1, 8, 1]] },
  bokeh: { label: 'Dream Bloom', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['hue', { slot: '1', name: 'Light Hue' }, 40, 540],
      ['bokeh', { zoom: 100, '~zoom': '25,400', amount: 100, '~amount': '20,260', form: 0, '~form': '0,100', object: 0, '~object': '0,100', spread: 0, '~spread': '0,180' }, 320, 100],
      ['surface', { name: 'Dream Bloom', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 'object'], [5, 1, 7, 'spread'], [6, 1, 7, 1], [7, 1, 8, 1]] },
  feathers: { label: 'Feathers', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4' }, 40, 280],
      ['knob', { slot: '5' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['knob', { slot: '8' }, 40, 600],
      ['dial', {}, 40, 680],
      ['hue', { slot: '1', name: 'Feather Hue' }, 40, 760],
      ['hue', { slot: '2', name: 'Tip Hue' }, 40, 840],
      ['feathers', { bird: 0, size: 100, '~size': '40,250', count: 30, '~count': '0,100', fluff: 15, '~fluff': '0,100', curl: 30, '~curl': '0,100', splits: 30, '~splits': '0,100',
        marks: 0, '~marks': '0,100', sheen: 15, depth: 50, '~depth': '0,100', lift: 50, '~lift': '0,100' }, 320, 300],
      ['surface', { name: 'Feathers', ground: 'colour' }, 600, 320],
      ['hue', { slot: '3', name: 'Sheen Hue' }, 40, 920],
      ['hue', { slot: '4', name: 'Second Sheen Hue' }, 40, 1000],
      ['hue', { slot: '5', name: 'Pale Hue' }, 40, 1080],
      ['hue', { slot: '6', name: 'Dark Hue' }, 40, 1160]],
    wires: [[1, 1, 12, 'size'], [2, 1, 12, 'count'], [3, 1, 12, 'fluff'], [4, 1, 12, 'curl'],
      [5, 1, 12, 'splits'], [6, 1, 12, 'marks'], [7, 1, 12, 'depth'], [8, 1, 12, 'lift'],
      [9, 1, 12, 1], [10, 1, 12, 2], [11, 1, 12, 3], [14, 1, 12, 4], [15, 1, 12, 5], [16, 1, 12, 6], [17, 1, 12, 7], [12, 1, 13, 1]] },

  corvids: { label: 'Corvid Feathers', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40], ['knob', { slot: '2' }, 40, 120], ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4' }, 40, 280], ['knob', { slot: '5' }, 40, 360], ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520], ['knob', { slot: '8' }, 40, 600],
      ['dial', {}, 40, 680],
      ['hue', { slot: '1', name: 'Feather Hue' }, 40, 760], ['hue', { slot: '2', name: 'Tip Hue' }, 40, 840], ['hue', { slot: '3', name: 'Sheen Hue' }, 40, 920],
      ['hue', { slot: '4', name: 'Second Sheen Hue' }, 40, 1000], ['hue', { slot: '5', name: 'Pale Hue' }, 40, 1080], ['hue', { slot: '6', name: 'Dark Hue' }, 40, 1160],
      ['feathers', { bird: 50, '~bird': '0,100', size: 100, '~size': '40,250', count: 25, '~count': '0,100', fluff: 10, '~fluff': '0,100', curl: 25, splits: 30, '~splits': '0,100', sheen: 70, '~sheen': '0,100', depth: 40, '~depth': '0,100', lift: 60, '~lift': '0,100' }, 320, 300],
      ['surface', { name: 'Corvid Feathers', ground: 'colour' }, 600, 320]],
    wires: [[1, 1, 16, 'bird'], [2, 1, 16, 'size'], [3, 1, 16, 'count'], [4, 1, 16, 'fluff'],
      [5, 1, 16, 'splits'], [6, 1, 16, 'sheen'], [7, 1, 16, 'depth'], [8, 1, 16, 'lift'],
      [9, 1, 16, 1], [10, 1, 16, 2], [11, 1, 16, 3], [12, 1, 16, 4], [13, 1, 16, 5], [14, 1, 16, 6], [15, 1, 16, 7], [16, 1, 17, 1]] },



  skyring: { label: 'Ring in the Sky', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4' }, 40, 280],
      ['knob', { slot: '5' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['dial', {}, 40, 600], ['camdial', {}, 40, 680],
      ['hue', { slot: '1', name: 'Land Hue' }, 40, 760], ['hue', { slot: '2', name: 'Sky Hue' }, 40, 840],
      ['starfield', { amount: 45, '~amount': '5,100', atmosphere: 10 }, 320, 80],
      ['ringsky', { width: 45, '~width': '0,100', tilt: 33, turn: 8, size: 100, '~size': '63,250', centre: 45, '~centre': '15,85', haze: 60, '~haze': '0,100', nebula: 50, '~nebula': '0,100' }, 600, 120],
      ['oilpaint', { amount: 0, '~amount': '0,100', size: 100, length: 120, detail: 30, vary: 55, brush: 37, '~brush': '0,100' }, 880, 160],
      ['material', { relief: 16, gloss: 25, shine: 30, shadow: 40, occlusion: 25, ambient: 50 }, 1160, 180],
      ['surface', { name: 'Ring in the Sky', ground: 'colour' }, 1440, 160]],
    wires: [[1, 1, 13, 'width'], [2, 1, 12, 'amount'], [3, 1, 13, 'nebula'], [4, 1, 13, 'haze'],
      [5, 1, 13, 'centre'], [6, 1, 14, 'amount'], [7, 1, 14, 'brush'],
      [8, 1, 13, 2], [9, 1, 13, 'turn'], [9, 2, 13, 'tilt'], [9, 3, 13, 'size'],
      [10, 1, 13, 3], [11, 1, 13, 4], [12, 1, 13, 1], [13, 1, 14, 1], [14, 1, 15, 1], [14, 2, 15, 2], [15, 1, 16, 1]] },

  flowfield: { label: 'Flow-Field Ink', poem: 'shape', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Ink Hue' }, 40, 420], ['hue', { slot: '2', name: 'Second Ink Hue' }, 40, 500],
      ['flowlines', { amount: 100, '~amount': '30,300', size: 100, '~size': '40,250', turbulence: 50, '~turbulence': '0,100' }, 320, 140],
      ['surface', { name: 'Flow-Field Ink', ground: 'colour' }, 600, 160]],
    wires: [[1, 1, 7, 'size'], [2, 1, 7, 'amount'], [3, 1, 7, 'turbulence'],
      [4, 1, 7, 5], [5, 1, 7, 3], [6, 1, 7, 4], [7, 1, 8, 1]] },

  snow: { label: 'First Snow', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['particles', { kind: 'flakes', amount: 100, '~amount': '20,260', size: 100, '~size': '60,340', form: 0, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'First Snow', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'size'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 4], [5, 1, 6, 1]] },
  embers: { label: 'Burning Mana', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['hue', { slot: '1', name: 'Ember Hue' }, 40, 340], ['hue', { slot: '2', name: 'Spark Hue' }, 40, 420],
      ['particles', { kind: 'sparks', amount: 100, '~amount': '20,500', size: 100, '~size': '60,600', form: 10, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Burning Mana', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 6, 'size'], [2, 1, 6, 'amount'], [3, 1, 6, 'form'], [4, 1, 6, 2], [5, 1, 6, 3], [6, 1, 7, 1]] },
  magicparticles: { label: 'Euphoria Dust', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['hue', { slot: '1', name: 'Sparkle Hue' }, 40, 340], ['hue', { slot: '2', name: 'Glow Hue' }, 40, 420],
      ['particles', { kind: 'motes', amount: 100, '~amount': '10,400', size: 100, '~size': '20,200', form: 50, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Euphoria Dust', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 6, 'size'], [2, 1, 6, 'amount'], [3, 1, 6, 'form'], [4, 1, 6, 2], [5, 1, 6, 3], [6, 1, 7, 1]] },
  landscape: { label: 'Painted Landscape', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['math', { op: 'min' }, 40, 340],
      ['knob', { slot: '4' }, 40, 440],
      ['sky', { time: 'seed', clouds: 'seed', size: 100, tilt: 0, colour: 0 }, 320, 40],
      ['ridges', { country: 'seed', time: 'seed', bands: 100, distance: 100, tilt: 0, colour: 0 }, 600, 120],
      ['wash', { wet: 0 }, 880, 160],
      ['surface', { name: 'Painted Landscape', ground: 'grey' }, 1720, 180],
      ['oilpaint', { amount: 50, size: 100, length: 100, detail: 50, vary: 40 }, 1160, 160],
      ['material', { relief: 20, '~relief': '0,40', gloss: 25, shine: 30, shadow: 50, occlusion: 30, ambient: 45 }, 1440, 180],
      ['knob', { slot: '5' }, 880, 400],
      ['camdial', {}, 40, 760],
      ['number', { value: 100 }, 40, 820]],
    wires: [[13, 2, 4, 1], [14, 1, 4, 2], [1, 1, 6, 'size'], [1, 1, 7, 'distance'], [2, 1, 7, 'bands'], [3, 1, 8, 'wet'],
      [4, 1, 6, 'tilt'], [4, 1, 7, 'tilt'], [5, 1, 6, 'colour'], [5, 1, 7, 'colour'],
      [6, 1, 7, 1], [7, 1, 8, 1], [8, 1, 10, 1], [10, 1, 11, 1], [10, 2, 11, 2], [11, 1, 9, 1],
      [12, 1, 10, 'amount'], [12, 1, 11, 'relief']] },
});

packIn('whimsy');
