
/* ==== texChaos.js ==== */
function genSigils(w,h,amt,zoom,light,form,M3){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);
  const chaos = Math.max(0, Math.min(1, form==null ? 0.2 : form));









  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div);
  const layer=bg=>{ const cv=document.createElement('canvas'); cv.width=ww; cv.height=wh; const x=cv.getContext('2d', CPU); x.fillStyle=bg; x.fillRect(0,0,ww,wh); return [cv,x]; };
  const [inkC, ink]=layer('#808080'), [, cut]=layer('#000'), [, up]=layer('#000');
  cut.globalCompositeOperation='lighten'; up.globalCompositeOperation='lighten';
  cut.fillStyle='#fff'; up.fillStyle='#fff';
  const unit = Math.max(ww,wh);
  const count = Math.max(6, Math.round((38 + Math.random()*26) * amt));

  const tremor = () => { const f=[2.3+Math.random(), 5.1+Math.random()*2, 11+Math.random()*4, 29+Math.random()*9, 53+Math.random()*13], ph=f.map(()=>Math.random()*6.283), a=[1,0.5,0.22,0.07,0.035];
    return t => { let s=0; for(let k=0;k<5;k++) s+=a[k]*Math.sin(f[k]*t*6.283+ph[k]); return s; }; };

  const lineAt = (x1,y1,x2,y2,curve,cx,cy,amp) => { const pts=[], n=amp>0?48:16, tr=amp>0?tremor():null;
    for(let k=0;k<=n;k++){ const t=k/n; let x, y;
      if(curve){ const u=1-t; x=u*u*x1+2*u*t*cx+t*t*x2; y=u*u*y1+2*u*t*cy+t*t*y2; }
      else { x=x1+(x2-x1)*t; y=y1+(y2-y1)*t; }
      pts.push([x,y]); }
    if(tr) for(let k=0;k<=n;k++){ const p=pts[k], q=pts[Math.min(n,k+1)], o=pts[Math.max(0,k-1)], dir=Math.atan2(q[1]-o[1], q[0]-o[0]), s=tr(k/n)*amp;
      p[0]-=Math.sin(dir)*s; p[1]+=Math.cos(dir)*s; }
    return pts; };


  const nibShape = (pts, nib, nibA, press) => { const L=[], Rr=[], pr=press>0?tremor():null;
    for(let k=0;k<pts.length;k++){
      const p=pts[k], q=pts[Math.min(pts.length-1,k+1)], o=pts[Math.max(0,k-1)];
      const dir=Math.atan2(q[1]-o[1], q[0]-o[0]);
      const t=k/(pts.length-1), end=Math.min(1, Math.min(t, 1-t)*7 + 0.35);
      const half=nib*(0.18 + 0.82*Math.abs(Math.sin(dir - nibA)))*end/2*(pr ? Math.max(0.2, 1+press*pr(t)*0.45) : 1);
      L.push([p[0]-Math.sin(dir)*half, p[1]+Math.cos(dir)*half]); Rr.push([p[0]+Math.sin(dir)*half, p[1]-Math.cos(dir)*half]); }

    return L.concat(Rr.reverse()); };
  const fillPoly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for(let k=1;k<pts.length;k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.closePath(); ctx.fill(); };
  let nibSum=0;
  for(let i=0;i<count;i++){
    const cx = Math.random()*ww, cy = Math.random()*wh;
    const r = unit*(0.012 + Math.random()*0.038) * zoom;

    const emerging = Math.random() < 0.62;
    const tone = emerging ? 18 : 226;
    const alpha = 0.40 + Math.random()*0.5;
    const nib = Math.max(cpx(1.4)/div, unit*0.0032*(0.6+Math.random()*0.8)*zoom); nibSum+=nib;
    const nibA = (35 + (Math.random()-0.5)*20)*Math.PI/180;
    const strokes = 3 + Math.floor(Math.random()*4);
    const rot = Math.random()*Math.PI*2;
    const wander = (r*0.04 + nib*0.25)*Math.pow(chaos, 1.5);
    const marks = [], thin = [];
    for(let s=0;s<strokes;s++){
      const a1 = rot + (s/strokes)*Math.PI*2 + (Math.random()-0.5)*0.9;
      const a2 = a1 + (Math.random()-0.5)*2.4;
      const r1 = r*(0.15+Math.random()*0.5), r2 = r*(0.55+Math.random()*0.6)*(1 + chaos*(Math.random()-0.3)*0.4);
      const x1=cx+Math.cos(a1)*r1, y1=cy+Math.sin(a1)*r1, x2=cx+Math.cos(a2)*r2, y2=cy+Math.sin(a2)*r2;
      const curve=Math.random()<0.4;
      if(chaos>0.3 && Math.random()<(chaos-0.2)*0.75){

        const K=2+Math.floor(Math.random()*2);
        for(let k=0;k<K;k++){
          const o=(k-(K-1)/2)*nib*0.5 + (Math.random()-0.5)*nib*0.4, a=Math.atan2(y2-y1,x2-x1)+Math.PI/2, ox=Math.cos(a)*o, oy=Math.sin(a)*o;
          const s0=(Math.random()-0.3)*0.15*chaos, s1=1+(Math.random()-0.5)*0.2*chaos;
          thin.push(lineAt(x1+(x2-x1)*s0+ox, y1+(y2-y1)*s0+oy, x1+(x2-x1)*s1+ox, y1+(y2-y1)*s1+oy, curve, cx+ox, cy+oy, wander));
        }
      } else marks.push(lineAt(x1,y1,x2,y2, curve, cx, cy, wander));
    }
    if(Math.random()<0.45){
      const rr=r*(0.2+Math.random()*0.45), pts=[], tr=chaos>0?tremor():null;
      for(let k=0;k<=40;k++){ const t=k/40*Math.PI*2, q=rr*(1+(tr?tr(k/40)*0.08*chaos:0)); pts.push([cx+Math.cos(t)*q, cy+Math.sin(t)*q]); }
      marks.push(pts);
    }
    const shapes = marks.map(p => nibShape(p, nib, nibA, chaos)).concat(thin.map(p => nibShape(p, nib*0.3, nibA, chaos)));

    for(const sh of shapes) fillPoly(emerging ? cut : up, sh);

    ink.save(); ink.shadowColor=`rgba(${tone},${tone},${tone},${alpha*0.5})`; ink.shadowBlur=nib*0.6;
    ink.fillStyle=`rgba(${tone},${tone},${tone},${alpha*0.8})`; for(const sh of shapes) fillPoly(ink, sh); ink.restore();

    ink.fillStyle=`rgba(${tone},${tone},${tone},${Math.min(1,alpha*1.05)})`;
    for(const p of marks){ const e=p[p.length-1]; ink.beginPath(); ink.arc(e[0],e[1],nib*0.42,0,Math.PI*2); ink.fill(); }
    if(chaos>0.4) for(let k=Math.round(Math.random()*chaos*5);k>0;k--){
      const p=(marks[0]||thin[0]), e=p[Math.floor(Math.random()*p.length)], d=nib*(1+Math.random()*5*chaos), a=Math.random()*6.283;
      ink.beginPath(); ink.arc(e[0]+Math.cos(a)*d, e[1]+Math.sin(a)*d, nib*(0.08+Math.random()*0.22), 0, Math.PI*2); ink.fill();
    }
  }


  const N=ww*wh, H=new Float32Array(N), D=new Float32Array(N);
  const nibAvg=nibSum/count, ridge=nibAvg*0.35;
  const depthOf=(data, sign)=>{
    for(let i=0;i<N;i++) D[i]=data[i*4]>=128 ? 1e6 : 0;
    for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){ const i=y*ww+x; if(!D[i]) continue; let v=D[i];
      if(x>0) v=Math.min(v,D[i-1]+1); if(y>0){ v=Math.min(v,D[i-ww]+1); if(x>0) v=Math.min(v,D[i-ww-1]+1.414); if(x<ww-1) v=Math.min(v,D[i-ww+1]+1.414); } D[i]=v; }
    for(let y=wh-1;y>=0;y--) for(let x=ww-1;x>=0;x--){ const i=y*ww+x; if(!D[i]) continue; let v=D[i];
      if(x<ww-1) v=Math.min(v,D[i+1]+1); if(y<wh-1){ v=Math.min(v,D[i+ww]+1); if(x<ww-1) v=Math.min(v,D[i+ww+1]+1.414); if(x>0) v=Math.min(v,D[i+ww-1]+1.414); } D[i]=v; }
    for(let i=0;i<N;i++){ const m=data[i*4]/255; if(m<=0) continue;
      const d = D[i]>0 ? D[i]-1+m : m*0.9;
      H[i] += sign<0 ? -d*0.9 : ridge*(1-Math.exp(-d/(nibAvg*0.22))); }
  };
  depthOf(cut.getImageData(0,0,ww,wh).data, -1);
  depthOf(up.getImageData(0,0,ww,wh).data, 1);
  const L=lightSparse(H, ww, wh, { light, relief:1, gloss:0.3, shadow:0.6, ao:0.5, ambient:0.4 });
  const sFlat=lightHeights(new Float32Array(1), 1, 1, { light, relief:1, gloss:0.3, shadow:0, ao:0, ambient:0.4 }).spec[0];
  const img=ink.getImageData(0,0,ww,wh), d=img.data, fl=L.flat||1;
  for(let i=0;i<N;i++){
    const k=L.light[i]/fl, s=(L.spec[i]-sFlat)*110;
    if(k===1 && s===0) continue;
    const q=i*4;
    if(L.hue) for(let c=0;c<3;c++){
      const k1 = k + litT(L,i,c)/fl, kc = M3 && k1<1 ? 1 - (1-k1)*Math.max(0, 1 + (1 - M3.sh[c])*0.7) : k1;
      d[q+c]=Math.max(0,Math.min(255,d[q+c]*kc + s*(M3 ? M3.hi[c] : 1)*litS(null,c,L,i))); }
    else if(!M3){ d[q]=Math.max(0,Math.min(255,d[q]*k+s)); d[q+1]=Math.max(0,Math.min(255,d[q+1]*k+s)); d[q+2]=Math.max(0,Math.min(255,d[q+2]*k+s)); }
    else for(let c=0;c<3;c++){
      const kc = k<1 ? 1 - (1-k)*Math.max(0, 1 + (1 - M3.sh[c])*0.7) : k;
      d[q+c]=Math.max(0,Math.min(255,d[q+c]*kc + s*M3.hi[c])); }
  }
  ink.putImageData(img,0,0);
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU); ctx.imageSmoothingEnabled=true; ctx.drawImage(inkC,0,0,w,h);
  return c;
}




function genSummoningCircles(w,h,amt,zoom,light,form){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);
  const tech = Math.max(0, Math.min(1, form==null ? 0.3 : form)), org = 1 - tech;
  const c = document.createElement('canvas'); c.width=w; c.height=h;
  const ctx = c.getContext('2d', CPU);
  ctx.fillStyle = '#808080'; ctx.fillRect(0,0,w,h);









  const unit = Math.min(w,h);
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  const weighted = list => { const t = list.reduce((s, [, wt]) => s + wt, 0); let r = Math.random()*t; for(const [v, wt] of list){ r -= wt; if(r <= 0) return v; } return list[0][0]; };


  const sq = dialSquare(light), cx = w/2 + sq.u*w/2, cy = h/2 + sq.v*h/2;
  const R = unit*0.34*zoom;
  const rot = Math.random()*Math.PI*2;
  const lw = Math.max(cpx(1.2), R*(0.007 + 0.004*org));
  const wobble = org*0.012, wph = Math.random()*6.28;
  ctx.strokeStyle = ctx.fillStyle = 'rgb(236,236,236)';
  ctx.globalAlpha = 0.78;
  ctx.lineCap = tech > 0.5 ? 'butt' : 'round';
  const HEX = '0123456789ABCDEF';
  const glyph = (x, y, size, r, which) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);

    const digital = !which && Math.random() < tech*0.85;
    ctx.font = digital ? `${Math.max(6, size*0.85)}px monospace` : `${Math.max(6, size)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(digital ? HEX[Math.floor(Math.random()*16)] + (Math.random()<0.5 ? HEX[Math.floor(Math.random()*16)] : '') : (which || pick(GLYPHS)), 0, 0); ctx.restore();
  };
  const ring = (r, lwx, style) => {
    ctx.lineWidth = lwx;
    if(style === 'dotted'){
      const n = Math.max(24, Math.round(r / (lwx*3)));
      for(let k=0;k<n;k++){ const a=k/n*Math.PI*2; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*r, cy+Math.sin(a)*r, lwx*0.9, 0, Math.PI*2); ctx.fill(); }
      return;
    }
    if(style === 'dashed') ctx.setLineDash([lwx*6, lwx*4]);
    ctx.beginPath();
    for(let k=0;k<=96;k++){
      const a = k/96*Math.PI*2, rr = r*(1 + wobble*(Math.sin(a*3+wph)*0.6 + Math.sin(a*7+wph*1.7)*0.4));
      k ? ctx.lineTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr) : ctx.moveTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr);
    }
    ctx.stroke(); ctx.setLineDash([]);
  };
  const poly = (r, n, ro, step) => {
    ctx.beginPath();
    for(let k=0, j=0; k<=n; k++, j=(j+step)%n){ const a = ro + j/n*Math.PI*2; k ? ctx.lineTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r) : ctx.moveTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r); }
    ctx.stroke();
  };
  const crescent = (x, y, r, ro) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ro);
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI*0.5, Math.PI*1.5); ctx.bezierCurveTo(-r*0.35, -r*0.6, -r*0.35, r*0.6, 0, r); ctx.fill(); ctx.restore();
  };


  const nb = Math.max(1, Math.min(9, Math.round(1 + amt*2.6)));
  const kinds = [['rings', 3], ['glyphs', 3], ['dots', 1], ['planets', 1.2], ['zodiac', 0.9],
                 ['vines', 2.2*org], ['moons', 1.2*org], ['ticks', 3*tech], ['segments', 2.6*tech], ['circuit', 2*tech]];
  let r = R;
  ring(r, lw*1.7, 'solid');
  for(let b=0; b<nb && r > R*0.3; b++){
    const kind = b === 0 && tech > 0.5 ? 'ticks' : weighted(kinds), bw = R*(0.085 + Math.random()*0.04);
    if(kind === 'rings'){
      ring(r - bw*0.3, lw*0.8, pick(['solid','solid','dashed', tech > 0.5 ? 'solid' : 'dotted']));
      if(Math.random() < 0.5) ring(r - bw*0.7, lw*0.6, 'solid');
    } else if(kind === 'glyphs'){
      const rr = r - bw*0.5, n = Math.round(rr/(R*0.075)*2.2);
      for(let k=0;k<n;k++){ const a = rot + k/n*Math.PI*2; glyph(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr, bw*0.62, a+Math.PI/2); }
      ring(r - bw, lw*0.8, 'solid');
    } else if(kind === 'dots'){
      ring(r - bw*0.45, lw*0.7, 'dotted'); ring(r - bw, lw*0.6, 'solid');
    } else if(kind === 'planets'){
      const n = pick([4, 5, 6, 7, 8]), rr = r - bw*0.5, ns = bw*0.45;
      ring(rr, lw*0.7, 'solid');
      for(let k=0;k<n;k++){ const a = rot + k/n*Math.PI*2, x = cx+Math.cos(a)*rr, y = cy+Math.sin(a)*rr;
        ctx.save(); ctx.fillStyle = '#808080'; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, ns, 0, Math.PI*2); ctx.fill(); ctx.restore();

        ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, ns, 0, Math.PI*2); ctx.stroke(); glyph(x, y, ns*1.3, 0, PLANETS[k % PLANETS.length]); }
      ring(r - bw, lw*0.6, 'solid');
    } else if(kind === 'zodiac'){

      const rr = r - bw*0.5, z0 = Math.floor(Math.random()*12);
      ring(r - bw*0.05, lw*0.6, 'solid'); ring(r - bw, lw*0.6, 'solid');
      for(let k=0;k<12;k++){ const a = rot + k/12*Math.PI*2, a2 = a + Math.PI/12;
        ctx.lineWidth = lw*0.6; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*(r - bw*0.05), cy+Math.sin(a)*(r - bw*0.05)); ctx.lineTo(cx+Math.cos(a)*(r - bw), cy+Math.sin(a)*(r - bw)); ctx.stroke();
        glyph(cx+Math.cos(a2)*rr, cy+Math.sin(a2)*rr, bw*0.58, a2+Math.PI/2, ZODIAC[(z0 + k) % 12]); }
    } else if(kind === 'vines'){
      const rr = r - bw*0.5, vines = 2 + Math.floor(Math.random()*3); ctx.lineWidth = lw*0.8;
      for(let v=0; v<vines; v++){
        const a0 = rot + v/vines*Math.PI*2, dir = Math.random()<0.5 ? 1 : -1, span = (Math.PI*2/vines)*0.85;
        ctx.beginPath();
        for(let t=0; t<=1; t+=0.02){ const aa = a0 + dir*t*span, r2 = rr + Math.sin(t*Math.PI*4)*bw*0.25; t ? ctx.lineTo(cx+Math.cos(aa)*r2, cy+Math.sin(aa)*r2) : ctx.moveTo(cx+Math.cos(aa)*r2, cy+Math.sin(aa)*r2); }
        ctx.stroke();
        for(let l=1; l<8; l++){ const t = l/8, aa = a0 + dir*t*span, r2 = rr + Math.sin(t*Math.PI*4)*bw*0.25;
          ctx.save(); ctx.translate(cx+Math.cos(aa)*r2, cy+Math.sin(aa)*r2); ctx.rotate(aa + (l%2 ? 1 : -1)*0.9 + Math.PI/2);
          ctx.beginPath(); ctx.ellipse(bw*0.22, 0, bw*0.22, bw*0.08, 0, 0, Math.PI*2); ctx.fill(); ctx.restore(); }

        const ea = a0 + dir*span; ctx.beginPath();
        for(let k=0;k<=24;k++){ const t=k/24, sr=bw*0.3*(1-t), sa=ea + dir*t*Math.PI*2.2; const x=cx+Math.cos(ea)*rr + Math.cos(sa)*sr, y=cy+Math.sin(ea)*rr + Math.sin(sa)*sr; k ? ctx.lineTo(x,y) : ctx.moveTo(x,y); }
        ctx.stroke();
      }
    } else if(kind === 'moons'){
      const rr = r - bw*0.5, n = pick([4, 4, 8]);
      for(let k=0;k<n;k++){ const a = rot + k/n*Math.PI*2 + Math.PI/n; crescent(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr, bw*0.35, a); }
      ring(r - bw, lw*0.6, 'solid');
    } else if(kind === 'ticks'){

      const n = pick([60, 72, 120]), rr = r - bw*0.1; ctx.lineWidth = lw*0.6;
      for(let k=0;k<n;k++){ const a = rot + k/n*Math.PI*2, L = k%10===0 ? bw*0.7 : k%5===0 ? bw*0.45 : bw*0.22;
        ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr); ctx.lineTo(cx+Math.cos(a)*(rr-L), cy+Math.sin(a)*(rr-L)); ctx.stroke(); }
      ring(r - bw, lw*0.6, 'solid');
    } else if(kind === 'segments'){

      const rr = r - bw*0.5; ctx.lineWidth = bw*0.35; ctx.lineCap = 'butt';
      let a = rot; const end = rot + Math.PI*2;
      while(a < end){ const run = Math.min(end - a, 0.1 + Math.random()*0.7); if(Math.random() < 0.8){ ctx.beginPath(); ctx.arc(cx, cy, rr, a, a + run - 0.04); ctx.stroke(); } a += run; }
      ctx.lineCap = tech > 0.5 ? 'butt' : 'round';
      ring(r - bw, lw*0.6, 'solid');
    } else if(kind === 'circuit'){

      const n = 8 + Math.floor(Math.random()*10), rr = r - bw*0.5; ctx.lineWidth = lw*0.7;
      ring(rr, lw*0.7, 'solid');
      for(let k=0;k<n;k++){ const a = rot + (k + Math.random()*0.5)/n*Math.PI*2, out = Math.random() < 0.5 ? 1 : -1;
        const x0 = cx+Math.cos(a)*rr, y0 = cy+Math.sin(a)*rr, l1 = bw*(0.4+Math.random()*0.8)*out;
        const x1 = x0 + Math.cos(a)*l1, y1 = y0 + Math.sin(a)*l1, side = (Math.random()<0.5?-1:1)*bw*(0.3+Math.random()*0.6);
        const x2 = x1 - Math.sin(a)*side, y2 = y1 + Math.cos(a)*side;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x2, y2, lw*1.6, 0, Math.PI*2); ctx.fill(); }
    }
    r -= bw*(1.05 + Math.random()*0.2);
  }

  const inner = Math.max(R*0.22, r);
  const npoly = Math.max(1, Math.min(4, Math.round(0.6 + amt*0.9)));
  ctx.lineWidth = lw*1.15;
  for(let p=0; p<npoly; p++){
    const ri = inner*(1 - p*0.22), geo = pick(tech > 0.6 ? ['square','hexagram','octagram','star'] : ['star','star','hexagram','octagram','triangle']);
    const ro = rot + p*0.37, n = geo === 'star' ? 5 + Math.floor(Math.random()*5) : 0;
    if(geo === 'star') poly(ri, n, ro, n === 6 ? 1 : (n === 8 ? 3 : 2));
    if(geo === 'hexagram'){ poly(ri, 3, ro, 1); poly(ri, 3, ro+Math.PI/3, 1); }
    if(geo === 'octagram'){ poly(ri, 4, ro, 1); poly(ri, 4, ro+Math.PI/4, 1); }
    if(geo === 'triangle'){ poly(ri, 3, ro, 1); ring(ri*0.5, lw, 'solid'); }
    if(geo === 'square'){ poly(ri, 4, ro, 1); poly(ri*0.707, 4, ro+Math.PI/4, 1); }
    if(p < npoly-1) ring(ri*0.78, lw*0.7, 'solid');
  }

  ring(inner*0.2, lw*1.1, 'solid');
  const seal = weighted([['glyph', 2], ['star', 1], ['dot', 1], ['spiral', 1.5*org], ['eye', 1.2*tech]]);
  if(seal === 'glyph') glyph(cx, cy, inner*0.24, 0);
  if(seal === 'star'){ ctx.lineWidth = lw; poly(inner*0.17, 5, rot, 2); }
  if(seal === 'dot'){ ctx.beginPath(); ctx.arc(cx, cy, inner*0.06, 0, Math.PI*2); ctx.fill(); }
  if(seal === 'spiral'){ ctx.lineWidth = lw; ctx.beginPath();
    for(let k=0;k<=60;k++){ const t=k/60, sr=inner*0.17*t, sa=rot + t*Math.PI*5; k ? ctx.lineTo(cx+Math.cos(sa)*sr, cy+Math.sin(sa)*sr) : ctx.moveTo(cx, cy); }
    ctx.stroke(); }
  if(seal === 'eye'){ ctx.lineWidth = lw; const e = inner*0.16;
    ctx.beginPath(); ctx.arc(cx, cy, e, 0, Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, e*0.45, 0, Math.PI*2); ctx.fill(); }
  ctx.globalAlpha = 1;

  const bloom = Math.max(0, (tech - 0.45)/0.55);
  if(bloom > 0.01){
    const div = canonDiv(4), bw2 = Math.ceil(w/div), bh = Math.ceil(h/div), n = bw2*bh;
    const sm = document.createElement('canvas'); sm.width = bw2; sm.height = bh;
    const sx = sm.getContext('2d', CPU); sx.imageSmoothingEnabled = true; sx.drawImage(c, 0, 0, bw2, bh);
    const img = sx.getImageData(0, 0, bw2, bh), d = img.data, B = new Float32Array(n), tmp = new Float32Array(n);
    for(let i = 0; i < n; i++) B[i] = Math.max(0, d[i*4] - 140)/115;
    const Rb = Math.max(2, Math.round(Math.min(bw2, bh)*0.012));
    for(let pass = 0; pass < 3; pass++){
      for(let y = 0; y < bh; y++){ const rr = y*bw2; let s = 0; for(let x = -Rb; x <= Rb; x++) s += B[rr + Math.min(bw2-1, Math.max(0, x))];
        for(let x = 0; x < bw2; x++){ tmp[rr + x] = s/(2*Rb + 1); s += B[rr + Math.min(bw2-1, x+Rb+1)] - B[rr + Math.max(0, x-Rb)]; } }
      for(let x = 0; x < bw2; x++){ let s = 0; for(let y = -Rb; y <= Rb; y++) s += tmp[Math.min(bh-1, Math.max(0, y))*bw2 + x];
        for(let y = 0; y < bh; y++){ B[y*bw2 + x] = s/(2*Rb + 1); s += tmp[Math.min(bh-1, y+Rb+1)*bw2 + x] - tmp[Math.max(0, y-Rb)*bw2 + x]; } }
    }
    for(let i = 0; i < n; i++){ const v = Math.min(255, B[i]*(0.35 + Math.random()*1.3)*330), q = i*4; d[q] = d[q+1] = d[q+2] = v; d[q+3] = 255; }
    sx.putImageData(img, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bloom*0.8; ctx.imageSmoothingEnabled = true; ctx.drawImage(sm, 0, 0, w, h); ctx.restore();
  }
  return c;
}




function genInkBleed(w,h,amt,zoom,form,colour,tint1,tint2){
  amt = (amt==null?1:amt); zoom = (zoom==null?1:zoom);















  const wet = Math.max(0, Math.min(1, form==null ? 0.5 : form)), col = Math.max(0, Math.min(1, colour==null ? 0.35 : colour));
  const INK = parseHex(tint1 || '#141414'), ACC = parseHex(tint2 || '#B0283A');
  const div = canonDiv(2), ww = Math.ceil(w/div), wh = Math.ceil(h/div), unit = Math.min(ww, wh), N = ww*wh;
  const fold = ww/2 + (Math.random()-0.5)*ww*0.04;

  const toHsl=(c)=>{ const r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2; let hh=0,ss=0;
    if(mx!==mn){ const d=mx-mn; ss=l>0.5?d/(2-mx-mn):d/(mx+mn); hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; hh/=6; } return [hh,ss,l]; };
  const fromHsl=(hh,ss,l)=>{ const f=(n)=>{ const k=(n+hh*12)%12, a=ss*Math.min(l,1-l); return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))); }; return { r:f(0), g:f(8), b:f(4) }; };
  const [ah, as2, al] = toHsl(ACC);
  const pastel = (k) => fromHsl((ah + k*0.21 + Math.random()*0.05)%1, Math.min(0.75, as2*0.8+0.2), Math.min(0.72, al*0.6+0.3));

  const KINDS = ['bat', 'pair', 'column', 'islands', 'pelvis'];
  const kind = KINDS[Math.floor(Math.random()*KINDS.length)];
  const S = unit*zoom, L = [];
  const lobe = (x, y, rx, ry, wgt, layer) => L.push({ x, y, rx: rx*S, ry: ry*S, w: wgt, layer });
  const midY = wh*(0.46 + (Math.random()-0.5)*0.1), sp = 0.75 + 0.5*amt;

  const roll = Math.random(), polyOK = col > 0.66 && roll < (col-0.66)*2.4 + 0.25, redOK = col > 0.2 && roll < col*1.4;
  const layerCol = [INK]; if(redOK || polyOK) layerCol.push(ACC);
  if(polyOK){ layerCol[0] = pastel(1); for(let k=2;k<5;k++) layerCol.push(pastel(k)); }
  const lay = () => layerCol.length > 1 && Math.random() < (polyOK ? 0.85 : 0.3) ? 1 + Math.floor(Math.random()*(layerCol.length-1)) : 0;
  if(kind === 'bat'){
    lobe(0, midY, 0.07, 0.13, 1.2, 0); lobe(0, midY - S*0.12, 0.035, 0.05, 0.9, 0);
    const wings = 4 + Math.floor(Math.random()*3);
    for(let k=0;k<wings;k++){ const t=(k+1)/wings; lobe(S*(0.06+0.3*t*sp), midY - S*(0.05+0.12*Math.sin(t*Math.PI)*(0.5+Math.random())), 0.06+0.05*(1-t), 0.05+0.04*Math.random(), 0.9, k>wings-2 ? lay() : 0); }
  } else if(kind === 'pair'){
    const gap = S*(0.05+Math.random()*0.04);
    for(const k of [0,1,2,3,4]){ const ty=midY - S*0.22 + k*S*0.11; lobe(gap + S*(0.07+0.05*Math.sin(k*1.3)), ty, 0.05+0.02*Math.random(), 0.06, 1, k===0 ? lay() : 0); }
    lobe(gap*0.4, midY - S*0.02, 0.05, 0.015, 0.8, 0);
    lobe(0, midY + S*0.2, 0.045, 0.04, 0.9, lay());
  } else if(kind === 'column'){
    for(let k=0;k<6;k++){ lobe(S*0.01*Math.random(), midY - S*0.28 + k*S*0.11, 0.04+0.03*Math.random(), 0.07, 1.1, 0); }
    for(let k=0;k<3;k++){ lobe(S*(0.08+0.08*Math.random()*sp), midY - S*0.2 + k*S*0.18, 0.05, 0.03, 0.85, lay()); }
  } else if(kind === 'islands'){
    const n = 5 + Math.floor(Math.random()*3);
    for(let k=0;k<n;k++){ lobe(S*(0.02+Math.random()*0.26*sp), wh*(0.15+0.7*k/(n-1)) + (Math.random()-0.5)*S*0.05, 0.04+0.04*Math.random(), 0.03+0.04*Math.random(), 1, k%layerCol.length); }
  } else {
    for(let k=0;k<8;k++){ const a2=k/8*Math.PI*2; lobe(S*0.04 + Math.abs(Math.cos(a2))*S*0.12*sp, midY + Math.sin(a2)*S*0.15, 0.06, 0.05, 1, k===2 ? lay() : 0); }
    lobe(0, midY, 0.04, 0.06, -2.2, 0);
    lobe(S*0.18*sp, midY + S*0.22, 0.05, 0.04, 0.9, lay());
  }


  const big = L.filter(l => l.w > 0).slice();
  for(let k=0;k<10+Math.round(8*amt);k++){ const l = big[Math.floor(Math.random()*big.length)], a2 = Math.random()*Math.PI*2, f = 0.8 + Math.random()*0.6;
    L.push({ x: Math.max(0, l.x + Math.cos(a2)*l.rx*f), y: l.y + Math.sin(a2)*l.ry*f, rx: l.rx*(0.15+Math.random()*0.25), ry: l.ry*(0.15+Math.random()*0.35), w: 0.7, layer: l.layer }); }
  for(let k=0;k<2+Math.floor(Math.random()*3);k++){ const l = big[Math.floor(Math.random()*big.length)];
    L.push({ x: l.x + (Math.random()-0.5)*l.rx*0.6, y: l.y + (Math.random()-0.5)*l.ry*0.6, rx: l.rx*0.18, ry: l.ry*0.22, w: -1.6, layer: l.layer }); }

  const drips = [];
  if(wet > 0.4){ const nd = Math.round((wet-0.4)*7); for(let k=0;k<nd;k++){ const l = L[Math.floor(Math.random()*L.length)]; if(l.w < 0) continue;
    drips.push({ x: l.x + (Math.random()-0.5)*l.rx, y: l.y + l.ry*0.8, len: S*(0.04+Math.random()*0.18)*wet, wd: S*(0.004+Math.random()*0.005), layer: l.layer }); } }
  const warpA = makeNoiseGrid(14,14), warpB = makeNoiseGrid(14,14), fib = makeNoiseGrid(96,96), mot = makeNoiseGrid(12,12), gran = makeNoiseGrid(80,80), slip = makeNoiseGrid(6,6);
  const nl = layerCol.length, TR = new Float32Array(N*3).fill(1);
  const ew = 0.02 + wet*0.07;
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    const side = x < fold ? 0 : 1, k = y*ww + x;

    const sl = (sampleNoiseGrid(slip,6,6, y/wh*5 + side*3, side*2.5) - 0.5)*unit*0.02;
    let dx = Math.abs(x - fold) + sl, yy = y;

    const u = (dx/unit)*6 + side*0.37, v = (y/unit)*6;
    const wa = (sampleNoiseGrid(warpA,14,14,u*1.7,v*1.7)-0.5)*unit*(0.05+0.03*wet), wb = (sampleNoiseGrid(warpB,14,14,u*1.7,v*1.7)-0.5)*unit*0.05;
    dx += wa; yy += wb;

    const fibre = (sampleNoiseGrid(fib,96,96, x/ww*95, y/wh*30) - 0.5)*wet*0.35;

    const mott = sampleNoiseGrid(mot,12,12, x/ww*11, y/wh*11)*0.8 + sampleNoiseGrid(gran,80,80, x/ww*79, y/wh*79)*0.2;
    for(let li=0; li<nl; li++){
      let D = 0;
      for(const l of L){ if(l.layer !== li && l.w > 0) continue; const ax = (dx - l.x)/l.rx, ay = (yy - l.y)/l.ry; const q = ax*ax + ay*ay; if(q < 9) D += l.w*Math.exp(-q); }
      for(const d of drips){ if(d.layer !== li) continue; const t = (yy - d.y)/d.len; if(t < -0.1 || t > 1.08) continue;
        const wd = d.wd*(1 - 0.5*Math.max(0,t)) + (t > 0.92 ? d.wd*1.2 : 0), ax = (dx - d.x)/wd; D += 0.9*Math.exp(-ax*ax)*(t > 1 ? Math.exp(-(((t-1)/0.04)**2)) : 1); }
      if(D < 0.2) continue;
      const cover = Math.max(0, Math.min(1, (D + fibre - (0.5 - ew))/(2*ew)));
      if(cover <= 0) continue;

      const depth = Math.max(0, Math.min(1, (D - 0.5)/0.7)), rim = Math.exp(-depth*9);
      const dens = (0.93 - wet*0.45*(1-rim) + wet*0.07*rim)*(1 - wet*0.6*(mott-0.5));
      const op = Math.min(1, cover*dens), C = layerCol[li];

      TR[k*3]   *= 1 - op*(1 - C.r/255); TR[k*3+1] *= 1 - op*(1 - C.g/255); TR[k*3+2] *= 1 - op*(1 - C.b/255);
    }
  }
  const small = document.createElement('canvas'); small.width = ww; small.height = wh;
  const sctx = small.getContext('2d', CPU), img = sctx.createImageData(ww, wh), d = img.data;
  for(let k=0;k<N;k++){
    const r = TR[k*3], g = TR[k*3+1], b = TR[k*3+2], a = 1 - Math.min(r, g, b), q = k*4;
    if(a < 0.003){ d[q+3] = 0; continue; }

    d[q] = Math.max(0, 255*(r - (1-a))/a); d[q+1] = Math.max(0, 255*(g - (1-a))/a); d[q+2] = Math.max(0, 255*(b - (1-a))/a); d[q+3] = 255*a;
  }
  sctx.putImageData(img, 0, 0);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', CPU); ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, w, h);

  const nfl = Math.round((6 + 30*wet)*amt), F = div;
  for(let k=0;k<nfl;k++){ const l = L[Math.floor(Math.random()*L.length)]; if(l.w < 0) continue;
    const ang = Math.random()*Math.PI*2, dist = (1.1 + Math.random()*1.6)*Math.max(l.rx, l.ry), r0 = cpx(1.5 + Math.random()*Math.random()*9)*Math.sqrt(zoom);
    const fx = (l.x + Math.cos(ang)*dist)*F, fy = (l.y + Math.sin(ang)*dist)*F, C = layerCol[l.layer] || INK;
    ctx.fillStyle = `rgba(${C.r|0},${C.g|0},${C.b|0},${0.55 + Math.random()*0.4})`;
    for(const sx2 of [fold*F - fx, fold*F + fx + (Math.random()-0.5)*cpx(6)]){ ctx.beginPath(); ctx.arc(sx2, fy, r0, 0, Math.PI*2); ctx.fill(); } }
  ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = cpx(1.5); ctx.beginPath(); ctx.moveTo(fold*F, 0); ctx.lineTo(fold*F, h); ctx.stroke();
  return c;
}




function genTessellate(w,h,amt,zoom,light,tint1,tint2,M3,GL,ctx){
  amt = (amt==null?0:amt); zoom = (zoom==null?1:zoom);





  const lightCol = parseHex(tint1 || '#FFFFFF'), mat = parseHex(tint2 && !/^#?0{6}$/.test(tint2.replace('#','')) ? tint2 : '#808080');
  const div = canonDiv(2), ww = Math.ceil(w/div), wh = Math.ceil(h/div);
  const cell = (Math.max(ww,wh)/14) * zoom;
  const cols = Math.ceil(ww/cell) + 2, rows = Math.ceil(wh/cell) + 2;

  const J = cell*0.30*amt, V = [];
  for(let ry = 0; ry <= rows; ry++){ const row = []; for(let rx = 0; rx <= cols; rx++){
    const edge = rx === 0 || ry === 0 || rx === cols || ry === rows;
    row.push([(rx - 1)*cell + (edge ? 0 : (Math.random() - 0.5)*J), (ry - 1)*cell + (edge ? 0 : (Math.random() - 0.5)*J)]); } V.push(row); }
  const H = new Float32Array(ww*wh);


  const room = ctx ? wordsRoom(ctx, ww, wh, 0.35, 1.3) : null;

  const facet = (A, Bv, C) => {
    let depth = -Math.pow(Math.random(), 1.6)*cell*0.32;
    let tx = (Math.random() - 0.5)*0.55, ty = (Math.random() - 0.5)*0.55;
    const cx = (A[0] + Bv[0] + C[0])/3, cy = (A[1] + Bv[1] + C[1])/3;
    if(room){ const k = room[Math.min(wh - 1, Math.max(0, cy | 0))*ww + Math.min(ww - 1, Math.max(0, cx | 0))], f = k < 0.5 ? 0 : (k - 0.5)*2; depth *= f; tx *= f; ty *= f; }
    const x0 = Math.max(0, Math.floor(Math.min(A[0], Bv[0], C[0]))), x1 = Math.min(ww - 1, Math.ceil(Math.max(A[0], Bv[0], C[0])));
    const y0 = Math.max(0, Math.floor(Math.min(A[1], Bv[1], C[1]))), y1 = Math.min(wh - 1, Math.ceil(Math.max(A[1], Bv[1], C[1])));
    const area = (Bv[0] - A[0])*(C[1] - A[1]) - (C[0] - A[0])*(Bv[1] - A[1]);
    if(Math.abs(area) < 1e-6) return;
    for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((Bv[0] - px)*(C[1] - py) - (C[0] - px)*(Bv[1] - py))/area;
      const w1 = ((C[0] - px)*(A[1] - py) - (A[0] - px)*(C[1] - py))/area;
      const w2 = 1 - w0 - w1;
      if(w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
      H[y*ww + x] = depth + tx*(px - cx) + ty*(py - cy);
    }
  };
  for(let ry = 0; ry < rows; ry++) for(let rx = 0; rx < cols; rx++){
    const a = V[ry][rx], b = V[ry][rx + 1], c = V[ry + 1][rx], dd = V[ry + 1][rx + 1];
    if((rx + ry) % 2 === 0){ facet(a, b, c); facet(b, dd, c); } else { facet(a, b, dd); facet(a, dd, c); }
  }
  const L = lightHeights(H, ww, wh, { light, relief: 1, gloss: 0.25, shadow: 0.7, ao: 0.2, ambient: 0.4 });

  const flat = lightHeights(new Float32Array(1), 1, 1, { light, relief: 1, gloss: 0.25, shadow: 0, ao: 0, ambient: 0.4 }).light[0] || 1;
  const small = document.createElement('canvas'); small.width = ww; small.height = wh;
  const sctx = small.getContext('2d', CPU), img = sctx.createImageData(ww, wh), dta = img.data;
  for(let i = 0; i < ww*wh; i++){
    const K = c => litK(L, i, 0.4, M3, c)/flat, sp = L.spec[i]*0.6, q = i*4;

    const e = GL ? 255*Math.pow(Math.min(1, Math.max(0, (-H[i]/(cell*0.3) - 0.4)/0.6)), 1.6) : 0;
    dta[q]   = Math.max(0, Math.min(255, mat.r*K(0)*(lightCol.r/255) + lightCol.r*sp*litS(M3, 0, L, i) + (GL ? GL.r*e : 0)));
    dta[q+1] = Math.max(0, Math.min(255, mat.g*K(1)*(lightCol.g/255) + lightCol.g*sp*litS(M3, 1, L, i) + (GL ? GL.g*e : 0)));
    dta[q+2] = Math.max(0, Math.min(255, mat.b*K(2)*(lightCol.b/255) + lightCol.b*sp*litS(M3, 2, L, i) + (GL ? GL.b*e : 0)));
    dta[q+3] = 255;
  }
  sctx.putImageData(img, 0, 0);
  const full = document.createElement('canvas'); full.width = w; full.height = h;
  const fctx = full.getContext('2d', CPU); fctx.imageSmoothingEnabled = true; fctx.drawImage(small, 0, 0, w, h);
  return full;
}






function genBlackHole(w,h,amt,zoom,light,form,lens=1,place=null){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);

























  const jets=Math.max(0, Math.min(1, form==null ? 0 : form)), chaos=zoom;
  const deg=light==null ? 315 : light, lv=lightVec(deg), view=Math.min(1, Math.hypot(lv.lx, lv.ly));


  const unit=Math.min(w,h), sx0=Math.random(), sy0=Math.random(), cx=place ? w/2+place.u*w/2 : w*(0.2+sx0*0.6), cy=place ? h/2+place.v*h/2 : h*(0.2+sy0*0.6);
  const Rsh=unit*(0.055+Math.random()*0.03)*lens, S=Rsh/2.6;
  const tilt0=(8+Math.random()*10)*Math.PI/180, elev=tilt0 + (Math.PI/2 - tilt0)*(1-view);
  const spin=(Math.random()-0.5)*0.15 + ((((deg-315+540)%360)+360)%360 - 180)*Math.PI/180;
  const dirSign=Math.random()<0.5?1:-1, cosR=Math.cos(spin), sinR=Math.sin(spin);

  const ce=Math.cos(elev), se=Math.sin(elev), Cy=se, Cz=ce, Uy=ce, Uz=-se, D=70;
  const Dsky=8+14*chaos;
  const rIn=3, rOut=8+4*Math.min(2.5, chaos), Lj=(6+16*jets)*Math.max(0.2, ce)+ (1-ce)*4;

  const GW=40, GH=24, gas=makeNoiseGrid(GW,GH), gas2=makeNoiseGrid(GW,GH), dust=makeNoiseGrid(GW/2,GH/2);
  const twist=0.25+Math.random()*0.2, turb=Math.min(1, 0.45+0.3*chaos), ph0=Math.random()*GW;
  const prof=(r)=>Math.pow(rIn/r,1.5)*Math.sqrt(Math.max(0,1-Math.sqrt(rIn/r)));
  let pmax=0; for(let r=rIn;r<rIn*3;r+=0.05) pmax=Math.max(pmax,prof(r));
  const jph=Math.random()*6.28;


  const spots=[], vary={ neb:1, dust:1, gal:null };
  if(place){ const ns=Math.floor(Math.random()*5); for(let i=0;i<ns;i++) spots.push([Math.random()*Math.PI*2, rIn+0.5+Math.random()*(rOut-rIn)*0.6, 0.25+Math.random()*0.5, 0.6+Math.random()*1.2]);
    vary.neb=0.2+Math.random()*1.4; vary.dust=0.3+Math.random()*1.4;
    if(Math.random()<0.45){ const a=Math.random()*6.28, o=Math.random()*1.6; vary.gal={ dx:Math.cos(a)*o, dy:Math.sin(a)*o, r:1.2+Math.random()*2.2, arms:2+Math.floor(Math.random()*3), turn:Math.random()*6.28, tilt:0.35+Math.random()*0.65 }; } }
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), N=ww*wh;
  const EM=new Float32Array(N), TR=new Float32Array(N), BX=new Float32Array(N), BY=new Float32Array(N), CAP=new Float32Array(N);
  const jw0=0.22, jwk=0.06, jetK=60+120*jets, jetOn=jets>0.01;

  const trace=(i, j)=>{
    const k=j*ww+i, X=(i+0.5)*div-cx, Y=(j+0.5)*div-cy;
    const sx=( X*cosR + Y*sinR)/S, sy=(-X*sinR + Y*cosR)/S;
    let px=sx, py=Cy*D - Uy*sy, pz=Cz*D - Uz*sy, vx=0, vy=-Cy, vz=-Cz;
    const hx=py*vz-pz*vy, hy=pz*vx-px*vz, hz=px*vy-py*vx, h2=hx*hx+hy*hy+hz*hz, K=-1.5*h2;
    let em=0, T=1, cap=0, steps=0, rmin=1e9, half=0;


    while(steps++<600){
      const r2=px*px+py*py+pz*pz, r=Math.sqrt(r2);
      if(r<1.02){ cap=1; break; }
      if(r<rmin) rmin=r;
      const f=K/(r2*r2*r);
      if(half){ vx+=f*px*half; vy+=f*py*half; vz+=f*pz*half; }
      if(r>D+5 && (px*vx+py*vy+pz*vz)>0) break;

      let dt=r<8 ? 0.03*r*r : 0.24*r;
      const ay=py<0?-py:py;
      let jw=0;
      if(jetOn && ay>1 && ay<Lj+2){ jw=jw0+jwk*ay; const rho2=px*px+pz*pz; if(rho2<16*jw*jw && dt>jw*0.5) dt=jw*0.5; }
      const y0=py; half=dt*0.5;
      vx+=f*px*half; vy+=f*py*half; vz+=f*pz*half;
      const ox=px, oz=pz; px+=vx*dt; py+=vy*dt; pz+=vz*dt;

      if(jw>0){ const hh=py<0?-py:py;
        if(hh>1 && hh<Lj){ const hel=0.18*Math.sqrt(hh), a2=hh*0.9+jph+(py>0?0:3.1), ex=px-hel*Math.cos(a2), ez=pz-hel*Math.sin(a2), rho2=ex*ex+ez*ez;
          if(rho2<9*jw*jw){
            const fall=Math.pow(1-hh/Lj,1.3), sk=Math.sin(hh*0.75+jph), knot=0.45+0.55*sk*sk*sk*sk;
            const toward=(py>0)===(Cy>0) ? 1 : 0.4;
            em+=T*Math.exp(-rho2/(jw*jw))*fall*knot*toward*dt*Math.sqrt(vx*vx+vy*vy+vz*vz)*jetK; } } }

      if((y0>0)!==(py>0)){
        const t=y0/(y0-py), qx=ox+(px-ox)*t, qz=oz+(pz-oz)*t, rr=Math.sqrt(qx*qx+qz*qz);
        if(rr>rIn*0.92 && rr<rOut*1.15){
          const edge=Math.min(1, (rr-rIn*0.92)/(rIn*0.25))*Math.min(1, (rOut*1.15-rr)/(rOut*0.35));
          const phi=Math.atan2(qz,qx), lr=Math.log(rr);
          const u=((phi/(2*Math.PI))+twist*lr*dirSign)*GW+ph0, vv=lr*GH/1.2;

          const g1=sampleNoiseGrid(gas,GW,GH,u,vv*1.6), g2=sampleNoiseGrid(gas2,GW,GH,u*2,vv*3);
          let filament=0.55+turb*(g1*0.9+g2*0.25-0.58);
          for(const [sp, sr, ss, sa] of spots){ let dp=phi-sp; dp-=Math.round(dp/(2*Math.PI))*2*Math.PI; const q=(dp*rr)*(dp*rr)/(ss*ss*4)+(rr-sr)*(rr-sr)/(ss*ss); if(q<9) filament+=sa*Math.exp(-q); }
          const lane=Math.max(0, sampleNoiseGrid(dust,GW/2,GH/2,u*0.5,vv*1.1)-0.62)/0.38;

          const vk=Math.sqrt(0.5/Math.max(1.05,rr-1)), bx=-qz/rr*vk*dirSign, bz=qx/rr*vk*dirSign, vl=Math.sqrt(vx*vx+vy*vy+vz*vz);
          const cosT=-(bx*vx+bz*vz)/(vl*vk), gam=1/Math.sqrt(1-vk*vk), dop=1/(gam*(1-vk*cosT)), red=Math.sqrt(1-1/rr);
          const I=prof(rr)/pmax*Math.pow(dop*red, 2.2)*Math.max(0, filament)*1.6;
          const alpha=Math.min(0.97, edge*(0.55+0.4*Math.min(1,filament*1.5)+0.6*lane));
          const tone=128+150*Math.min(1.6, I)*(1-0.85*lane) - 90*lane*(1-Math.min(1,I));
          em+=T*alpha*tone; T*=1-alpha;
          if(T<0.01) break;
        }
      }
    }

    const pr=(rmin-1.5)/0.06; em+=T*100*Math.exp(-pr*pr);
    EM[k]=em; TR[k]=T; CAP[k]=cap;

    if(!cap){ const back=-(vy*Cy+vz*Cz), along=(py*Cy+pz*Cz);
      let bxs, bys;
      if(back>0.15){ const tt=(along+Dsky)/back; const qy=py+vy*tt, qz=pz+vz*tt; bxs=px+vx*tt; bys=-(qy*Uy+qz*Uz); }
      else { bxs=vx*400; bys=-(vy*Uy+vz*Uz)*400; }
      BX[k]=cx+(bxs*cosR - bys*sinR)*S; BY[k]=cy+(bxs*sinR + bys*cosR)*S; }
  };



  const done=new Uint8Array(N);
  for(let j=0;j<wh;j+=2) for(let i=0;i<ww;i+=2){ trace(i,j); done[j*ww+i]=1; }
  const close=(a, b)=>CAP[a]===CAP[b] && Math.abs(EM[a]-EM[b])<6 && Math.abs(TR[a]-TR[b])<0.04 && (CAP[a] || (Math.abs(BX[a]-BX[b])<div*3 && Math.abs(BY[a]-BY[b])<div*3));
  const fill=(k, a, b)=>{ EM[k]=(EM[a]+EM[b])/2; TR[k]=(TR[a]+TR[b])/2; CAP[k]=CAP[a]; BX[k]=(BX[a]+BX[b])/2; BY[k]=(BY[a]+BY[b])/2; done[k]=1; };

  for(let j=0;j<wh;j+=2) for(let i=1;i<ww;i+=2){ const k=j*ww+i, a=k-1, b=k+1;
    if(i+1<ww && close(a,b)) fill(k,a,b); else trace(i,j); done[k]=1; }

  for(let j=1;j<wh;j+=2) for(let i=0;i<ww;i++){ const k=j*ww+i, a=k-ww, b=k+ww;
    if(j+1<wh && close(a,b)) fill(k,a,b); else trace(i,j); done[k]=1; }

  const bl=new Float32Array(N); for(let k=0;k<N;k++) bl[k]=Math.max(0, EM[k]-190);
  const blur=(A,R)=>{ const tmp=new Float32Array(N);
    for(let j=0;j<wh;j++){ let acc=0; for(let i=-R;i<ww+R;i++){ if(i+R<ww) acc+=A[j*ww+i+R]; if(i-R-1>=0) acc-=A[j*ww+i-R-1]; if(i>=0&&i<ww) tmp[j*ww+i]=acc/(2*R+1); } }
    for(let i=0;i<ww;i++){ let acc=0; for(let j=-R;j<wh+R;j++){ if(j+R<wh) acc+=tmp[(j+R)*ww+i]; if(j-R-1>=0) acc-=tmp[(j-R-1)*ww+i]; if(j>=0&&j<wh) A[j*ww+i]=acc/(2*R+1); } } };
  const BR=Math.max(1, Math.round(Rsh*0.25/div)); for(let p=0;p<3;p++) blur(bl, BR);
  const BR2=Math.max(1, Math.round(Rsh*1.2/div)), wide=Float32Array.from(bl); for(let p=0;p<2;p++) blur(wide, BR2);

  const nebA=makeNoiseGrid(32,32), nebB=makeNoiseGrid(64,64), dustA=makeNoiseGrid(48,48);
  const neb=Math.min(1.5, 0.5+0.5*amt)*vary.neb, cs=cpx(22), pStar=Math.min(0.85, 0.22*amt);
  const hash=(a,b,s2)=>{ let x=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(s2,2246822519); x=Math.imul(x^(x>>>13),1274126177); return ((x^(x>>>16))>>>0)/4294967296; };
  const seed=(Math.random()*1e9)|0, U2=unit;

  const SKY=new Float32Array(N);
  for(let k=0;k<N;k++){
    if(CAP[k]){ SKY[k]=4; continue; }
    const bx=BX[k], by=BY[k], nx=bx/U2, ny=by/U2, gasv=sampleNoiseGrid(nebA,32,32,nx*5,ny*5)*0.65+sampleNoiseGrid(nebB,64,64,nx*17,ny*17)*0.35;
    const dl=sampleNoiseGrid(dustA,48,48,nx*9+3,ny*9+7), lit=1+0.6*Math.exp(-(((bx-cx)**2+(by-cy)**2)/((Rsh*5)**2)));
    let gl=0; const G=vary.gal; if(G){ const gx=(bx-cx)/(Rsh*2)-G.dx, gy=(by-cy)/(Rsh*2)-G.dy, ux=gx*Math.cos(G.turn)+gy*Math.sin(G.turn), uy=(-gx*Math.sin(G.turn)+gy*Math.cos(G.turn))/G.tilt, rg=Math.hypot(ux,uy)/G.r;
      if(rg<1.6){ const arm=0.5+0.5*Math.cos(G.arms*(Math.atan2(uy,ux)-Math.log(rg+0.05)*2.2)); gl=Math.exp(-rg*rg*1.6)*(0.55+0.45*arm)*110+Math.exp(-rg*rg*30)*90; } }
    SKY[k]=128 + neb*(Math.max(0,gasv-0.5)*50*lit - Math.max(0,dl-0.55)*90*vary.dust) + gl;
  }

  const FR=new Float32Array(N), bk=0.9*Math.min(1.4,chaos), wk=0.5*Math.min(1.4,chaos);
  for(let k=0;k<N;k++) FR[k]=EM[k]+bl[k]*bk+wide[k]*wk;
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU), img=ctx.createImageData(w,h), d=img.data;

  for(let y=0;y<h;y++){
    const fy=Math.min(wh-1.001, Math.max(0, y/div-0.5)), j0=fy|0, ty=fy-j0;
    for(let x=0;x<w;x++){
      const fx=Math.min(ww-1.001, Math.max(0, x/div-0.5)), i0=fx|0, tx=fx-i0, k=j0*ww+i0, k1=k+1, k2=k+ww, k3=k2+1;
      const w00=(1-tx)*(1-ty), w10=tx*(1-ty), w01=(1-tx)*ty, w11=tx*ty;
      const T=TR[k]*w00+TR[k1]*w10+TR[k2]*w01+TR[k3]*w11;
      let sky=SKY[k]*w00+SKY[k1]*w10+SKY[k2]*w01+SKY[k3]*w11;
      if(T>0.02 && !(CAP[k]&&CAP[k1]&&CAP[k2]&&CAP[k3])){

        let bx=0, by=0, ws=0;
        if(!CAP[k]){ bx+=BX[k]*w00; by+=BY[k]*w00; ws+=w00; } if(!CAP[k1]){ bx+=BX[k1]*w10; by+=BY[k1]*w10; ws+=w10; }
        if(!CAP[k2]){ bx+=BX[k2]*w01; by+=BY[k2]*w01; ws+=w01; } if(!CAP[k3]){ bx+=BX[k3]*w11; by+=BY[k3]*w11; ws+=w11; }
        bx/=ws; by/=ws;
        const ix=Math.floor(bx/cs), iy=Math.floor(by/cs);
        if(hash(ix,iy,seed)<pStar){ const sxp=(ix+0.25+0.5*hash(ix,iy,seed+1))*cs, syp=(iy+0.25+0.5*hash(ix,iy,seed+2))*cs;
          const near=hash(ix,iy,seed+3), rr=cs*(0.03+0.14*near*near*near), dd2=(bx-sxp)**2+(by-syp)**2;
          if(dd2<rr*rr*9) sky+=ws*(60+120*near)*Math.exp(-dd2/(rr*rr)); }
      }
      const val=FR[k]*w00+FR[k1]*w10+FR[k2]*w01+FR[k3]*w11+T*sky;
      const q=(y*w+x)*4, o=val<0?0:val>255?255:val; d[q]=d[q+1]=d[q+2]=o; d[q+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  return c;
}


/* ==== texSharpness.js ==== */
const FORMS = [
  { at:0.00, n:5,  rings:1, len:0.82, wide:0.66, round:1.3, notch:0, spread:0.30, heart:0.05, seeds:0, stamens:0,  stamLen:0.20, rib:0, sepals:0.5, spiral:0, cluster:0, pod:0 },
  { at:0.25, n:5,  rings:1, len:0.95, wide:0.62, round:1.6, notch:1, spread:1,    heart:0.07, seeds:0, stamens:26, stamLen:0.46, rib:0, sepals:0,   spiral:0, cluster:0, pod:0 },
  { at:0.38, n:6,  rings:1, len:1.00, wide:0.30, round:0.1, notch:0, spread:1,    heart:0.06, seeds:0, stamens:6,  stamLen:0.72, rib:1, sepals:0,   spiral:0, cluster:0, pod:0 },
  { at:0.50, n:11, rings:3, len:1.00, wide:0.44, round:0.55,notch:0, spread:1,    heart:0.20, seeds:0, stamens:44, stamLen:0.26, rib:0, sepals:0.6, spiral:0, cluster:0, pod:1 },
  { at:0.65, n:26, rings:1, len:1.00, wide:0.12, round:0.4, notch:0, spread:1,    heart:0.36, seeds:1, stamens:0,  stamLen:0.20, rib:0, sepals:0,   spiral:0, cluster:0, pod:0 },
  { at:0.82, n:7,  rings:6, len:0.92, wide:0.52, round:1.8, notch:0, spread:1,    heart:0.05, seeds:0, stamens:0,  stamLen:0.20, rib:0, sepals:0,   spiral:1, cluster:0, pod:0 },
  { at:1.00, n:4,  rings:1, len:0.90, wide:0.62, round:1.4, notch:0, spread:1,    heart:0.08, seeds:0, stamens:0,  stamLen:0.20, rib:0, sepals:0,   spiral:0, cluster:1, pod:0 },
];
function formAt(f){
  f = Math.max(0, Math.min(1, f));
  let i = 0; while(i < FORMS.length - 2 && f > FORMS[i+1].at) i++;
  const a = FORMS[i], b = FORMS[i+1], t = (f - a.at) / (b.at - a.at);
  const s = t*t*(3 - 2*t);
  const out = {};
  for(const k of Object.keys(a)) out[k] = a[k] + (b[k] - a[k])*s;
  out.n = Math.max(3, Math.round(out.n)); out.rings = Math.max(1, Math.round(out.rings));
  out.stamens = Math.round(out.stamens);
  return out;
}

function genFlowers(w,h,amt,zoom,tint1,tint2,form,light,GL){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);





  const lv=lightVec(light==null?315:light), tilt=Math.min(1, Math.hypot(lv.lx, lv.ly));
  const la=((light==null?315:light)-90)*Math.PI/180, SX=Math.cos(la), SY=Math.sin(la);
  const shadowLen=0.08+0.16*tilt;
  const F=formAt(form==null?0.5:form);
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU);
  const unit=Math.min(w,h);
  const A=parseHex(tint1||'#E8739E'), B=parseHex(tint2||'#F2B33D');
  const L=o=>(o.r*0.299+o.g*0.587+o.b*0.114)/255;
  const mix=(a,b,t)=>({r:a.r+(b.r-a.r)*t, g:a.g+(b.g-a.g)*t, b:a.b+(b.b-a.b)*t});
  const WHITE={r:255,g:255,b:255};





  const fadeRule = L(A)>0.6 ? 'light' : L(A)>0.28 ? 'mid' : 'dark';
  const fadeOf=o=> fadeRule==='light' ? mix(o,WHITE,0.9)
                 : fadeRule==='mid' ? mix(o,{r:0,g:0,b:0},0.62)
                 : {r:(255-o.r)*0.11, g:(255-o.g)*0.11, b:(255-o.b)*0.11};

  const brightOf=o=> L(o)>0.6 ? mix(o,WHITE,0.66) : L(o)>0.28 ? mix(o,WHITE,0.5) : mix({r:255-o.r,g:255-o.g,b:255-o.b},WHITE,0.34);

  const vary=(o,amt)=>{
    const r=o.r/255,g=o.g/255,b=o.b/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn;
    let hh=0; if(d){ hh = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; hh/=6; }
    let ss = mx ? d/mx : 0, vv = mx;

    hh=(hh+(Math.random()-0.5)*2*(11/360)+1)%1; ss=Math.max(0,Math.min(1,ss*(1+(Math.random()-0.5)*2*amt)));
    vv=Math.max(0,Math.min(1,vv*(1+(Math.random()-0.5)*2*amt)));
    const i=Math.floor(hh*6), f=hh*6-i, P=vv*(1-ss), Q=vv*(1-f*ss), T=vv*(1-(1-f)*ss);
    const [rr,gg,bb]=[[vv,T,P],[Q,vv,P],[P,vv,T],[P,Q,vv],[T,P,vv],[vv,P,Q]][i%6];
    return {r:rr*255,g:gg*255,b:bb*255};
  };
  const css=(o,a=1)=>`rgba(${o.r|0},${o.g|0},${o.b|0},${a})`;



  const hueOf=o=>{ const r=o.r/255,g=o.g/255,b=o.b/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn;
    if(!d) return 0; let hh = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; return ((hh*60)+360)%360; };
  const fromHSL=(hh,ss,ll)=>{ const c=(1-Math.abs(2*ll-1))*ss, x=c*(1-Math.abs((hh/60)%2-1)), m=ll-c/2;
    const [r,g,b]=hh<60?[c,x,0]:hh<120?[x,c,0]:hh<180?[0,c,x]:hh<240?[0,x,c]:hh<300?[x,0,c]:[c,0,x];
    return {r:(r+m)*255, g:(g+m)*255, b:(b+m)*255}; };
  const greenHue=Math.max(85, Math.min(160, (hueOf(A)+180)%360));
  const SEPAL=fromHSL(greenHue, 0.42, 0.36), SEPAL_TIP=fromHSL(greenHue, 0.38, 0.55);
  const WHITE_TIP=o=>mix(o,WHITE,0.9);



  const toHSL=o=>{ const r=o.r/255, g=o.g/255, b=o.b/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2;
    if(mx===mn) return {h:0,s:0,l}; const d=mx-mn, s2=l>0.5 ? d/(2-mx-mn) : d/(mx+mn);
    const h=(mx===r ? (g-b)/d + (g<b?6:0) : mx===g ? (b-r)/d + 2 : (r-g)/d + 4)/6; return {h:h*360,s:s2,l}; };
  const tipOf=o=>{
    if(fadeRule==='light') return mix(o,WHITE,0.9);
    const c=toHSL(o);
    return fadeRule==='mid' ? fromHSL(c.h, Math.min(1, c.s + 0.25), Math.min(0.88, c.l + 0.2))
                            : fromHSL(c.h, Math.min(1, Math.max(0.6, c.s + 0.3)), 0.07);
  };



  for(let i=0;i<4;i++){
    const y=h*(0.1+Math.random()*0.8), band=h*(0.08+Math.random()*0.14);
    const g=ctx.createLinearGradient(0,y-band,0,y+band);
    g.addColorStop(0,'rgba(236,236,236,0)'); g.addColorStop(0.5,'rgba(236,236,236,0.06)'); g.addColorStop(1,'rgba(236,236,236,0)');
    ctx.fillStyle=g; ctx.fillRect(0,y-band,w,band*2);
  }




  const maxR=unit*0.085*zoom;




  const target=Math.max(2,Math.round(18*amt));
  const radii=[]; for(let i=0;i<target;i++) radii.push(maxR*(0.2+Math.pow(Math.random(),1.6)*0.8));
  radii.sort((a,b)=>b-a);
  const placed=[];
  for(const r of radii){
    for(let tries=0;tries<60;tries++){
      const x=Math.random()*w, y=Math.random()*h;
      if(placed.some(p=>Math.hypot(p.x-x,p.y-y) < (p.r+r)*0.85)) continue;
      placed.push({x,y,r}); break;
    }
  }

  const petal=(cx,cy,a,len,wide,round,base,tip,alpha)=>{
    const dx=Math.cos(a), dy=Math.sin(a), px=Math.cos(a+Math.PI/2), py=Math.sin(a+Math.PI/2);
    const at=(al,ac)=>[cx+dx*len*al+px*wide*ac, cy+dy*len*al+py*wide*ac];
    const [x1,y1]=at(0.18,1.0), [x2,y2]=at(0.72+round*0.12,0.92+round*0.18), [tx,ty]=at(1,0);
    const [x3,y3]=at(0.72+round*0.12,-(0.92+round*0.18)), [x4,y4]=at(0.18,-1.0);

    const shape=()=>{ ctx.beginPath(); ctx.moveTo(cx,cy); ctx.bezierCurveTo(x1,y1,x2,y2,tx,ty); ctx.bezierCurveTo(x3,y3,x4,y4,cx,cy); ctx.closePath(); };
    const g=ctx.createLinearGradient(cx,cy,tx,ty);
    g.addColorStop(0,css(base,alpha)); g.addColorStop(0.3,css(base,alpha)); g.addColorStop(1,css(tip,alpha));
    ctx.fillStyle=g; shape(); ctx.fill();



    const away = (-(px*SX + py*SY)) > 0 ? 1 : -1;
    ctx.save(); shape(); ctx.clip();
    const [h0x,h0y]=at(0,0), [h1x,h1y]=at(1.05,0), [h2x,h2y]=at(1.05,away*1.6), [h3x,h3y]=at(0,away*1.6);
    ctx.fillStyle=`rgba(0,0,0,${0.13*alpha})`; ctx.beginPath(); ctx.moveTo(h0x,h0y); ctx.lineTo(h1x,h1y); ctx.lineTo(h2x,h2y); ctx.lineTo(h3x,h3y); ctx.closePath(); ctx.fill();
    const [c0x,c0y]=at(0.12,-away*0.035), [c1x,c1y]=at(0.86,-away*0.02);
    ctx.strokeStyle=`rgba(255,255,255,${0.32*alpha})`; ctx.lineWidth=Math.max(cpx(0.5),len*0.014);
    ctx.beginPath(); ctx.moveTo(c0x,c0y); ctx.lineTo(c1x,c1y); ctx.stroke();
    ctx.restore();
    shape(); ctx.strokeStyle=css(mix(base,{r:0,g:0,b:0},0.35),alpha*0.35); ctx.lineWidth=Math.max(cpx(0.5),len*0.012); ctx.stroke();
  };


  const flower=(cx,cy,R,base,tip,F)=>{
    const rot=Math.random()*Math.PI*2;

    const fan=F.spread<0.999, baseY=cy+R*0.45*(1-F.spread);
    for(let ri=0; ri<F.rings; ri++){
      const rt=F.rings>1 ? ri/(F.rings-1) : 0;
      const scale=1 - ri*(F.rings>3 ? 0.13 : 0.2);
      const b2=mix(base, mix(base,{r:base.r*0.76,g:base.g*0.5,b:base.b*0.66},0.7), rt);
      const n=Math.max(3, Math.round(F.n*(1 - ri*0.1)*(0.8+Math.random()*0.2)));
      const off=F.spiral ? ri*2.39996*F.spiral : (ri%2)*0.5/n*Math.PI*2;

      if(ri>0){
        const sr=R*F.len*scale*0.95, ox2=(fan?cx:cx)-SX*R*shadowLen*0.6, oy2=(fan?baseY:cy)-SY*R*shadowLen*0.6;
        const sg=ctx.createRadialGradient(ox2,oy2,sr*0.35,ox2,oy2,sr*1.08);
        sg.addColorStop(0,'rgba(20,10,20,0.22)'); sg.addColorStop(1,'rgba(20,10,20,0)');
        ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(ox2,oy2,sr*1.08,0,Math.PI*2); ctx.fill();
      }
      for(let k=0;k<n;k++){



        const a = fan ? -Math.PI/2 + ((k+0.5)/n - 0.5)*Math.PI*2*F.spread + (Math.random()-0.5)*0.08
                      : rot + off + (k/n)*Math.PI*2 + (Math.random()-0.5)*0.12;
        const len=R*F.len*scale*(0.92+Math.random()*0.16), wide=R*F.wide*scale*(0.9+Math.random()*0.2);
        const ox=cx, oy=fan ? baseY : cy;
        const sepal = ri===0 && Math.random()<F.sepals;
        const pb=sepal ? SEPAL : vary(b2,0.04), pt=sepal ? SEPAL_TIP : tipOf(pb);
        if(F.notch>0.05){

          const d=F.notch*0.13;
          petal(ox,oy,a-d,len,wide*0.62,F.round,pb,pt,0.96);
          petal(ox,oy,a+d,len,wide*0.62,F.round,pb,pt,0.96);
        } else petal(ox,oy,a,len*(sepal?0.94:1),wide*(sepal?0.85:1),F.round,pb,pt,0.96);
        if(F.rib>0.05 && !sepal){
          ctx.strokeStyle=css(WHITE_TIP(pb),0.55*F.rib); ctx.lineWidth=Math.max(cpx(0.6),R*0.012);
          ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(a)*len*0.82, oy+Math.sin(a)*len*0.82); ctx.stroke();
        }
      }
    }

    const lit=ctx.createRadialGradient(cx+SX/0.7071*R*0.35,cy+SY/0.7071*R*0.4,R*0.05,cx+SX/0.7071*R*0.2,cy+SY/0.7071*R*0.25,R*1.05);
    lit.addColorStop(0,'rgba(255,255,255,0.22)'); lit.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=lit; ctx.beginPath(); ctx.arc(cx,cy,R*1.02,0,Math.PI*2); ctx.fill();
    if(fan && F.spread<0.6) return;
    const hr=R*F.heart, bright=brightOf(B);
    const stamens=()=>{
      ctx.strokeStyle=css(bright,0.95); ctx.lineCap='round';
      for(let k=0;k<F.stamens;k++){
        const a=rot+(k/F.stamens)*Math.PI*2+(Math.random()-0.5)*0.08;

        const r0=hr*(0.5 + 0.5*F.pod), r1=Math.max(r0*1.05, R*(F.stamLen*(0.9+Math.random()*0.2))*(1 + 0.35*F.pod));
        ctx.lineWidth=Math.max(cpx(0.6),R*0.012);
        ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); ctx.stroke();
        ctx.fillStyle=css(bright); ctx.beginPath(); ctx.arc(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,Math.max(0.6,R*0.013),0,Math.PI*2); ctx.fill();
      }
    };

    if(F.pod>0.02) stamens();

    const heart=ctx.createRadialGradient(cx,cy,0,cx,cy,hr);
    heart.addColorStop(0,css(mix(B,{r:0,g:0,b:0},0.25))); heart.addColorStop(1,css(B));
    ctx.fillStyle=heart; ctx.beginPath(); ctx.arc(cx,cy,hr,0,Math.PI*2); ctx.fill();
    if(F.pod>0.02){



      const P=F.pod, sideCol=mix(B,{r:0,g:0,b:0},0.45), topCol=mix(B,{r:255,g:255,b:255},0.12);
      ctx.fillStyle=css(sideCol,0.9*P); ctx.beginPath(); ctx.arc(cx-SX*hr*0.14, cy-SY*hr*0.14, hr*1.02, 0, Math.PI*2); ctx.fill();
      const tg=ctx.createLinearGradient(cx+SX*hr, cy+SY*hr, cx-SX*hr, cy-SY*hr);
      tg.addColorStop(0, css(mix(topCol,{r:255,g:255,b:255},0.25), P)); tg.addColorStop(1, css(mix(topCol,{r:0,g:0,b:0},0.15), P));
      ctx.fillStyle=tg; ctx.beginPath(); ctx.arc(cx, cy, hr*0.94, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle=css(mix(topCol,{r:255,g:255,b:255},0.5), 0.55*P); ctx.lineWidth=Math.max(cpx(0.6), hr*0.05);
      ctx.beginPath(); ctx.arc(cx, cy, hr*0.94, la-1.1, la+1.1); ctx.stroke();

      const cr=hr*0.12, cells=[[0,0]];
      for(let ring=1; ring*cr*2.5<hr*0.8; ring++){ const m=1+ring*5, rr=ring*cr*2.5, ph=Math.random()*6.283;
        for(let k=0;k<m;k++){ const aa=ph+k/m*Math.PI*2; cells.push([Math.cos(aa)*rr, Math.sin(aa)*rr]); } }
      for(const [ux,uy] of cells){
        const x=cx+ux, y=cy+uy;
        ctx.fillStyle=css(mix(B,{r:0,g:0,b:0},0.6), 0.85*P); ctx.beginPath(); ctx.arc(x, y, cr, 0, Math.PI*2); ctx.fill();

        ctx.strokeStyle=css(mix(topCol,{r:255,g:255,b:255},0.35), 0.6*P); ctx.lineWidth=Math.max(cpx(0.4), cr*0.28);
        ctx.beginPath(); ctx.arc(x, y, cr*0.8, la+Math.PI-1.0, la+Math.PI+1.0); ctx.stroke();

        if(Math.random()<0.7){ ctx.fillStyle=css(mix(B,{r:60,g:90,b:30},0.35), 0.9*P); ctx.beginPath(); ctx.arc(x-SX*cr*0.12, y-SY*cr*0.12, cr*0.55, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle=`rgba(255,255,255,${0.35*P})`; ctx.beginPath(); ctx.arc(x+SX*cr*0.22, y+SY*cr*0.22, cr*0.18, 0, Math.PI*2); ctx.fill(); }

        if(GL){ const g3=`${GL.r*255|0},${GL.g*255|0},${GL.b*255|0}`, gr=ctx.createRadialGradient(x,y,0,x,y,cr*2.4);
          gr.addColorStop(0,`rgba(255,255,255,${0.9*P})`); gr.addColorStop(0.25,`rgba(${g3},${0.9*P})`); gr.addColorStop(1,`rgba(${g3},0)`);
          ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y,cr*2.4,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      }
    }

    if(F.seeds>0.05){
      const seeds=Math.round(60+hr*0.6), dark=mix(B,{r:0,g:0,b:0},0.55);
      ctx.fillStyle=css(dark,0.8*F.seeds);
      for(let k=1;k<seeds;k++){ const rr=hr*0.92*Math.sqrt(k/seeds), aa=k*2.39996;
        ctx.beginPath(); ctx.arc(cx+Math.cos(aa)*rr, cy+Math.sin(aa)*rr, Math.max(0.5,hr*0.045), 0, Math.PI*2); ctx.fill(); }
    }

    if(F.pod<=0.02) stamens();

    if(GL && F.pod<=0.02){ const gr=ctx.createRadialGradient(cx,cy,0,cx,cy,hr*1.8); gr.addColorStop(0,`rgba(${GL.r*255|0},${GL.g*255|0},${GL.b*255|0},0.8)`); gr.addColorStop(1,`rgba(${GL.r*255|0},${GL.g*255|0},${GL.b*255|0},0)`);
      ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,hr*1.8,0,Math.PI*2); ctx.fill(); }
  };

  for(const {x:cx,y:cy,r:R} of placed){
    const base=vary(A,0.16);
    const tip=fadeOf(base);

    const shx=cx-SX*R*shadowLen*1.4, shy=cy-SY*R*shadowLen*1.4;
    const sh=ctx.createRadialGradient(shx,shy,R*0.2,shx,shy,R*1.25);
    sh.addColorStop(0,'rgba(10,10,14,0.34)'); sh.addColorStop(1,'rgba(10,10,14,0)');
    ctx.fillStyle=sh; ctx.beginPath(); ctx.arc(shx,shy,R*1.25,0,Math.PI*2); ctx.fill();
    if(F.cluster>0.02){

      const count=Math.round(1+F.cluster*13), fr=R/(1+F.cluster*2.3);
      for(let k=0;k<count;k++){
        const rr=(R-fr)*Math.sqrt((k+0.5)/count), aa=k*2.39996;
        flower(cx+Math.cos(aa)*rr, cy+Math.sin(aa)*rr, fr*(0.85+Math.random()*0.3), vary(base,0.06), tip, F);
      }
    } else flower(cx,cy,R,base,tip,F);
  }
  return c;
}
























function genCityscape(w,h,amt,zoom,tint1,tint2,GL){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);


  const hasNeedle = Math.random() < 0.1;
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU);
  ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h);
  const unit=Math.min(w,h);
  const win=parseHex(tint1||'#FFE3A8'), wat=parseHex(tint2||'#2E4F6E');
  const rgb=(o,a=1)=>`rgba(${o.r},${o.g},${o.b},${a})`;
  const grey=(v,a=1)=>`rgba(${v|0},${v|0},${v|0},${a})`;



  const roll=Math.random();
  const scene = hasNeedle ? 'water' : roll<0.45 ? 'water' : roll<0.72 ? 'fields' : 'rail';
  const ground = h*(0.64 + Math.random()*0.08);
  const H = unit*0.34*zoom;


  for(let i=0;i<Math.round(canonArea(w,h)/16000);i++){
    ctx.globalAlpha=0.25+Math.random()*0.6; ctx.fillStyle=grey(230);
    ctx.beginPath(); ctx.arc(Math.random()*w, Math.random()*ground*0.85, unit*0.0012*(0.4+Math.random()), 0, Math.PI*2); ctx.fill();
  }

  const windows=(x,top,bw,bh,density)=>{
    const cw=Math.max(3,unit*0.006), ch=Math.max(3,unit*0.008), gap=cw*0.9;
    const lit=[[],[],[]];
    for(let yy=top+ch; yy<ground-ch*1.5; yy+=ch+gap*1.1)
      for(let xx=x+gap; xx<x+bw-cw-gap*0.3; xx+=cw+gap)
        if(Math.random()<density){ const a=0.55+Math.random()*0.45; lit[Math.min(2, Math.floor((a-0.55)/0.15))].push(xx,yy); }

    ctx.fillStyle=rgb(win);
    lit.forEach((P,b)=>{ if(!P.length) return; ctx.globalAlpha=0.625+b*0.15; ctx.beginPath(); for(let i=0;i<P.length;i+=2) ctx.rect(P[i],P[i+1],cw,ch); ctx.fill(); });
  };

  const peakX=w*(0.2+Math.random()*0.6), peakW=w*(0.18+Math.random()*0.22);


  const row=(scale, tone, alpha, density, types)=>{
    let x=-unit*0.02, tallest=0;
    while(x<w){
      const type=types[Math.floor(Math.random()*types.length)];
      let bw=unit*(0.035+Math.random()*0.06)*scale, bh=H*scale*(0.25+Math.random()*0.75)*(0.55+0.85*Math.exp(-(((x-peakX)/peakW)**2)));
      if(type==='block'||type==='warehouse'||type==='brick') { bw*=type==='brick'?1.3:1.8; bh*=type==='brick'?0.6:0.45; }
      if(type==='twin') bw*=1.4;
      if(type==='house'){ bw=unit*0.022*scale; bh=unit*0.02*scale; }
      const top=ground-bh;
      ctx.globalAlpha=alpha; ctx.fillStyle=grey(tone);
      const draws=[]; pkSilhouette(ctx, x, ground, bw, bh, type, ()=>{ const v=Math.random(); draws.push(v); return v; }, cpx);

      if(density>0 && type!=='warehouse'){ const shaped = type!=='tower' && type!=='block' && type!=='spire'; let k=0; if(shaped){ ctx.save(); pkSilhouette(ctx, x, ground, bw, bh, type, ()=>draws[k++], cpx, true); }
        windows(x, top+(type==='dome'?bw*0.3:0), bw, bh, density*(type==='house'?0.5:1)); if(shaped) ctx.restore(); }
      if(type!=='house') tallest=Math.max(tallest, bh);
      x+=bw;
    }
    return tallest;
  };


  const types = scene==='fields' ? ['tower','block','setback','brick','house'] : ['tower','tower','setback','deco','slant','twin','brick','spire','block','dome'];
  const f = scene==='fields' ? 0.7 : 1;

  const layers=[
    { scale:0.6*f,  tone:96, alpha:0.32, density:0 },
    { scale:0.82*f, tone:70, alpha:0.55, density:0.04*amt },
    { scale:0.95*f, tone:46, alpha:0.82, density:0.12*amt },
    { scale:1.05*f, tone:28, alpha:0.97, density:0.22*amt },
  ];


  const needleLayer = hasNeedle ? 1 + Math.floor(Math.random()*2) : -1;



  if(GL && GL.r + GL.g + GL.b > 0.004){
    const up = Math.max(1, ground - unit*0.6), g = ctx.createLinearGradient(0, ground, 0, up), c = (a) => `rgba(${GL.r*255|0},${GL.g*255|0},${GL.b*255|0},${a})`;
    g.addColorStop(0, c(0.85)); g.addColorStop(0.25, c(0.5)); g.addColorStop(0.6, c(0.16)); g.addColorStop(1, c(0));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, up, w, ground - up); ctx.restore();
  }
  layers.forEach((L, i) => {
    const tallest = row(L.scale, L.tone, L.alpha, L.density, types);


    if(i === needleLayer){


      const side = peakX > w/2 ? -1 : 1, nx = Math.max(w*0.08, Math.min(w*0.92, peakX + side*peakW*(1.4 + Math.random()*0.8)));




      drawNeedle(nx, Math.max(tallest*0.8, H*f*0.68), Math.min(L.tone, 50), Math.max(L.alpha, 0.82));
    }
  });



  function drawNeedle(nx, NH, tone, alpha){
    const base=ground, y=f=>base-NH*f, spread=NH*0.11, waist=NH*0.035, top=NH*0.075;
    ctx.globalAlpha=alpha; ctx.strokeStyle=grey(tone); ctx.fillStyle=grey(tone); ctx.lineWidth=Math.max(cpx(1.5),NH*0.012);
    for(const s of [-1,0,1]){
      ctx.beginPath(); ctx.moveTo(nx+s*spread, base);
      ctx.bezierCurveTo(nx+s*waist*1.2, y(0.25), nx+s*waist, y(0.4), nx+s*waist*1.1, y(0.5));
      ctx.bezierCurveTo(nx+s*waist*1.4, y(0.66), nx+s*top*0.8, y(0.8), nx+s*top, y(0.86));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(nx, y(0.87), NH*0.125, NH*0.018, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(nx, y(0.895), NH*0.085, NH*0.022, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillRect(nx-NH*0.004, y(1), NH*0.008, NH*0.09);
    ctx.fillStyle=rgb(win);
    const dot=Math.max(cpx(1.5), NH*0.006);
    for(let k=0;k<14;k++){ const a=(k/14)*Math.PI*2; if(Math.cos(a)<0) continue;
      ctx.globalAlpha=0.85*alpha; ctx.fillRect(nx+Math.sin(a)*NH*0.1-dot/2, y(0.872)-dot/2, dot, dot); }
  }

  if(scene==='water'){
    const walk=unit*0.008, treesH=unit*0.02;
    ctx.globalAlpha=1; ctx.fillStyle=grey(64); ctx.fillRect(0,ground,w,walk);
    ctx.fillStyle=grey(34); ctx.beginPath(); ctx.moveTo(0,ground+walk+treesH);
    for(let x=0;x<=w;x+=unit*0.012) ctx.lineTo(x, ground+walk+treesH*(0.2+Math.random()*0.55));
    ctx.lineTo(w,ground+walk+treesH); ctx.closePath(); ctx.fill();
    const wy=ground+walk+treesH;
    const g=ctx.createLinearGradient(0,wy,0,h);
    g.addColorStop(0,rgb(wat,0.85)); g.addColorStop(1,rgb({r:wat.r*0.5,g:wat.g*0.5,b:wat.b*0.5},0.95));
    ctx.fillStyle=g; ctx.fillRect(0,wy,w,h-wy);

    for(let i=0;i<Math.round(w/(unit*0.004)*amt);i++){
      const x=Math.random()*w, depth=Math.random();
      const ry=wy+depth*(h-wy)*0.8, len=unit*(0.004+Math.random()*0.012)*(1+depth);
      ctx.globalAlpha=(1-depth)*0.55; ctx.fillStyle=rgb(win);
      ctx.fillRect(x+Math.sin(ry*0.08)*unit*0.004, ry, len, Math.max(1,unit*0.0016));
    }
    ctx.globalAlpha=0.18; ctx.strokeStyle=grey(200); ctx.lineWidth=cpx(1);
    for(let y=wy+unit*0.01;y<h;y+=unit*(0.012+Math.random()*0.02)){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y+Math.random()*2); ctx.stroke(); }
  } else if(scene==='fields'){
    ctx.globalAlpha=1; ctx.fillStyle=grey(92); ctx.fillRect(0,ground,w,h-ground);

    const ex=w*(0.1+Math.random()*0.7), sil=unit*0.018;
    ctx.fillStyle=grey(38);
    for(let k=0;k<4;k++) ctx.fillRect(ex+k*sil, ground-H*0.4, sil*0.9, H*0.4);
    ctx.fillRect(ex+sil*4, ground-H*0.52, sil*1.2, H*0.52);
    ctx.fillRect(ex-sil*0.3, ground-H*0.42, sil*4.6, sil*0.35);

    for(let x=0;x<w;x+=unit*(0.05+Math.random()*0.08)){
      const bw=unit*0.02, bh=unit*0.016, top=ground-bh;
      ctx.fillStyle=grey(40); ctx.beginPath(); ctx.moveTo(x,ground); ctx.lineTo(x,top); ctx.lineTo(x+bw/2,top-bh*0.6); ctx.lineTo(x+bw,top); ctx.lineTo(x+bw,ground); ctx.fill();
      if(Math.random()<0.6*amt){ ctx.fillStyle=rgb(win); ctx.globalAlpha=0.8; ctx.fillRect(x+bw*0.35,top+bh*0.35,bw*0.25,bh*0.3); ctx.globalAlpha=1; }
    }

    const vx=w*(0.3+Math.random()*0.4);
    for(let i=0;i<60;i++){
      const bx=(i/59)*w*2-w*0.5;
      ctx.globalAlpha=0.28; ctx.strokeStyle=grey(i%2?168:118); ctx.lineWidth=unit*0.006;
      ctx.beginPath(); ctx.moveTo(vx+(bx-vx)*0.02, ground+unit*0.004); ctx.lineTo(bx, h); ctx.stroke();
    }
  } else {
    ctx.globalAlpha=1; ctx.fillStyle=grey(40); ctx.fillRect(0,ground,w,h-ground);

    const deck=ground+unit*0.035, dh=unit*0.012;
    ctx.fillStyle=grey(24); ctx.fillRect(0,deck,w,dh);
    for(let x=unit*0.02;x<w;x+=unit*0.07) ctx.fillRect(x,deck+dh,unit*0.008,h-deck);
    if(Math.random()<0.5){

      for(let i=0;i<Math.round(24*amt)+4;i++){
        const x=Math.random()*w, len=unit*(0.02+Math.random()*0.05), red=Math.random()<0.5;
        ctx.globalAlpha=0.75; ctx.fillStyle=red?'rgb(255,70,70)':rgb(win);
        ctx.fillRect(x, deck-unit*(red?0.004:0.007), len, Math.max(1.5,unit*0.0018));
      }
    } else {

      const tx=Math.random()*w*0.4, tl=w*(0.35+Math.random()*0.3), th=unit*0.016;
      ctx.fillStyle=grey(30); ctx.fillRect(tx,deck-th,tl,th);
      ctx.fillStyle=rgb(win);
      for(let x=tx+th*0.4;x<tx+tl-th*0.4;x+=th*0.9){ ctx.globalAlpha=0.8; ctx.fillRect(x,deck-th*0.72,th*0.55,th*0.35); }
    }
  }
  ctx.globalAlpha=1;
  return c;
}



















function pkSilhouette(x, X0, ground, bw, bh, kind, R, px, clip = false){
  const top = ground - bh, R2 = (a, b) => a + (b - a)*R();
  x.beginPath();
  const rect = (a, t, w2) => x.rect(a, t, w2, ground - t);
  if(kind === 'setback'){ const s1 = bw*0.18, s2 = bw*0.34; x.moveTo(X0, ground); x.lineTo(X0, top + bh*0.35); x.lineTo(X0 + s1, top + bh*0.35); x.lineTo(X0 + s1, top + bh*0.12);
    x.lineTo(X0 + s2, top + bh*0.12); x.lineTo(X0 + s2, top); x.lineTo(X0 + bw - s2, top); x.lineTo(X0 + bw - s2, top + bh*0.12); x.lineTo(X0 + bw - s1, top + bh*0.12); x.lineTo(X0 + bw - s1, top + bh*0.35); x.lineTo(X0 + bw, top + bh*0.35); x.lineTo(X0 + bw, ground); }
  else if(kind === 'deco'){
    rect(X0, top + bh*0.18, bw); rect(X0 + bw*0.15, top + bh*0.08, bw*0.7); rect(X0 + bw*0.3, top, bw*0.4);
    x.moveTo(X0 + bw*0.42, top); x.lineTo(X0 + bw*0.5, top - bh*0.16); x.lineTo(X0 + bw*0.58, top); }
  else if(kind === 'slant'){ const up = R() < 0.5; x.moveTo(X0, ground); x.lineTo(X0, top + (up ? bh*0.12 : 0)); x.lineTo(X0 + bw, top + (up ? 0 : bh*0.12)); x.lineTo(X0 + bw, ground); }
  else if(kind === 'twin'){ rect(X0, top + bh*0.3, bw); rect(X0 + bw*0.05, top + bh*0.02, bw*0.36); rect(X0 + bw*0.59, top, bw*0.36); }
  else if(kind === 'brick'){ rect(X0, top, bw); x.rect(X0 - bw*0.03, top - Math.max(px(1), bh*0.02), bw*1.06, Math.max(px(1), bh*0.03));
    if(R() < 0.5){ const tx = X0 + bw*R2(0.2, 0.7), tw = bw*0.2; x.rect(tx, top - tw*1.5, tw, tw); x.moveTo(tx - tw*0.1, top - tw*1.5); x.lineTo(tx + tw*0.5, top - tw*1.95); x.lineTo(tx + tw*1.1, top - tw*1.5); x.rect(tx + tw*0.1, top - tw*0.6, tw*0.1, tw*0.6); x.rect(tx + tw*0.8, top - tw*0.6, tw*0.1, tw*0.6); } }
  else if(kind === 'dome'){ x.rect(X0, top + bw*0.3, bw, bh - bw*0.3); x.moveTo(X0 + bw, top + bw*0.3); x.arc(X0 + bw/2, top + bw*0.3, bw/2, 0, Math.PI, true); }
  else if(kind === 'house'){ x.moveTo(X0, ground); x.lineTo(X0, top + bh*0.4); x.lineTo(X0 + bw/2, top - bh*0.2); x.lineTo(X0 + bw, top + bh*0.4); x.lineTo(X0 + bw, ground);
    x.rect(X0 + bw*0.68, top - bh*0.1, bw*0.12, bh*0.3); }
  else if(kind === 'warehouse'){ x.moveTo(X0, ground); x.lineTo(X0, top + bh*0.3); x.quadraticCurveTo(X0 + bw/2, top - bh*0.1, X0 + bw, top + bh*0.3); x.lineTo(X0 + bw, ground); }
  else { rect(X0, top, bw);

    const r = R(); if(r < 0.35) x.rect(X0 + bw*R2(0.15, 0.5), top - bh*0.05, bw*0.35, bh*0.05); else if(r < 0.55) x.rect(X0 + bw*0.5 - Math.max(px(0.5), bw*0.015), top - bh*0.15, Math.max(px(1), bw*0.03), bh*0.15); }
  if(clip){ x.clip(); return; }
  x.fill();
  if(kind === 'spire'){ x.fillRect(X0 + bw/2 - Math.max(px(0.5), bw*0.02), top - bh*0.18, Math.max(px(1), bw*0.04), bh*0.18); x.beginPath(); x.moveTo(X0 + bw*0.2, top); x.lineTo(X0 + bw/2, top - bh*0.1); x.lineTo(X0 + bw*0.8, top); x.fill(); }
}


/* ==== stepsChaos.js ==== */
const CHAOS_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];







function crackNet(ww, wh, size){
  const gx = Math.ceil(ww/size) + 2, gy = Math.ceil(wh/size) + 2, P = new Float32Array(gx*gy*2), id = new Float32Array(gx*gy);
  for(let k = 0; k < gx*gy; k++){ P[k*2] = 0.1 + Math.random()*0.8; P[k*2+1] = 0.1 + Math.random()*0.8; id[k] = Math.random(); }
  return (x, y, out) => {
    const fx = x/size + 1, fy = y/size + 1, ci = Math.floor(fx), cj = Math.floor(fy);
    let d1 = 81, d2 = 81, k1 = 0;
    for(let dj = -1; dj <= 1; dj++){ const j2 = cj + dj; if(j2 < 0 || j2 >= gy) continue;
      for(let di = -1; di <= 1; di++){ const i2 = ci + di; if(i2 < 0 || i2 >= gx) continue;
        const k = j2*gx + i2, dx = fx - i2 - P[k*2], dy = fy - j2 - P[k*2+1], dd = dx*dx + dy*dy;
        if(dd < d1){ d2 = d1; d1 = dd; k1 = k; } else if(dd < d2) d2 = dd; } }
    out.e = (Math.sqrt(d2) - Math.sqrt(d1))*0.5*size; out.id = id[k1];
    out.cx = ((k1 % gx) + P[k1*2] - 1)*size; out.cy = (Math.floor(k1/gx) + P[k1*2+1] - 1)*size;
  };
}








function chaosTuring(ww, wh, growth, zoom, form, room){
  const FK = [[0.0367, 0.0649], [0.0545, 0.062], [0.029, 0.057], [0.078, 0.061], [0.039, 0.058]];
  const t = Math.max(0, Math.min(1, form))*(FK.length - 1), i0 = Math.min(FK.length - 2, Math.floor(t)), fr = t - i0;
  const Fd = FK[i0][0] + (FK[i0 + 1][0] - FK[i0][0])*fr, Kd = FK[i0][1] + (FK[i0 + 1][1] - FK[i0][1])*fr;
  const G = Math.max(48, Math.min(160, Math.round(110/zoom))), short = Math.min(ww, wh);
  const gx = Math.max(16, Math.round(G*ww/short)), gy = Math.max(16, Math.round(G*wh/short)), n = gx*gy;
  let A = new Float32Array(n).fill(1), B = new Float32Array(n), A2 = new Float32Array(n), B2 = new Float32Array(n);

  const seeds = 6 + Math.floor(Math.random()*10);
  for(let s = 0; s < seeds; s++){ const cx = Math.floor(Math.random()*gx), cy = Math.floor(Math.random()*gy), r = 1 + Math.floor(Math.random()*3);
    for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++){ const k = ((cy + y + gy) % gy)*gx + ((cx + x + gx) % gx); B[k] = 1; A[k] = 0.5; } }
  for(let k = 0; k < n; k++) if(Math.random() < 0.002) B[k] = 0.5;

  const iters = Math.min(Math.round(900 + 5100*growth), Math.round(55e6/n));


  const KILL = room ? Float32Array.from({ length: n }, (_, k) => { const x = k % gx, y = (k/gx) | 0, v = room[Math.min(wh - 1, (y + 0.5)/gy*wh | 0)*ww + Math.min(ww - 1, (x + 0.5)/gx*ww | 0)]; return 1 - 0.35*(1 - v); }) : null;
  for(let it = 0; it < iters; it++){
    for(let y = 0; y < gy; y++){
      const yu = ((y - 1 + gy) % gy)*gx, yc = y*gx, yd = ((y + 1) % gy)*gx;
      for(let x = 0; x < gx; x++){
        const xl = x === 0 ? gx - 1 : x - 1, xr = x === gx - 1 ? 0 : x + 1, k = yc + x, a = A[k], b = B[k];
        const la = 0.2*(A[yu + x] + A[yd + x] + A[yc + xl] + A[yc + xr]) + 0.05*(A[yu + xl] + A[yu + xr] + A[yd + xl] + A[yd + xr]) - a;
        const lb = 0.2*(B[yu + x] + B[yd + x] + B[yc + xl] + B[yc + xr]) + 0.05*(B[yu + xl] + B[yu + xr] + B[yd + xl] + B[yd + xr]) - b;
        const abb = a*b*b;
        A2[k] = a + (1.0*la - abb + Fd*(1 - a)); B2[k] = b + (0.5*lb + abb - (Kd + Fd)*b);
        if(KILL) B2[k] *= KILL[k];
      }
    }
    let tmp = A; A = A2; A2 = tmp; tmp = B; B = B2; B2 = tmp;
  }
  const at = (x, y) => B[((y % gy + gy) % gy)*gx + ((x % gx + gx) % gx)];
  const cub = (p0, p1, p2, p3, t2) => p1 + 0.5*t2*(p2 - p0 + t2*(2*p0 - 5*p1 + 4*p2 - p3 + t2*(3*(p1 - p2) + p3 - p0)));
  let bmin = Infinity, bmax = -Infinity; for(let k = 0; k < n; k++){ if(B[k] < bmin) bmin = B[k]; if(B[k] > bmax) bmax = B[k]; }
  const mid = bmin + (bmax - bmin)*0.45, soft = Math.max(0.01, (bmax - bmin)*0.12), S = new Float32Array(ww*wh);
  for(let y = 0; y < wh; y++){ const fy = (y + 0.5)/wh*gy - 0.5, y1 = Math.floor(fy), ty = fy - y1;
    for(let x = 0; x < ww; x++){ const fx = (x + 0.5)/ww*gx - 0.5, x1 = Math.floor(fx), tx = fx - x1;
      const row = j => cub(at(x1 - 1, y1 + j), at(x1, y1 + j), at(x1 + 1, y1 + j), at(x1 + 2, y1 + j), tx);
      const v = cub(row(-1), row(0), row(1), row(2), ty), s = Math.max(0, Math.min(1, (v - mid)/soft*0.5 + 0.5));
      S[y*ww + x] = s*s*(3 - 2*s); } }
  return S;
}









function chaosCracks(w, h, o){
  const N = w*h, A = new Float32Array(N).fill(NaN), ID = new Int32Array(N).fill(-1), marked = [];
  const ix = (x, y) => (y|0)*w + (x|0);
  const segs = [], active = [], maxCracks = Math.round(o.count);
  let made = 0;
  const start = (x, y, a, gen) => { if(made >= maxCracks) return; made++; active.push({ id: made, x, y, a, gen, sx: x, sy: y, curve: (Math.random() - 0.5)*o.wander*0.012, steps: 0 }); };

  const px = w/2 + o.dx*w*0.38, py = h/2 + o.dy*h*0.38, nRad = Math.round(o.spread*12), nFree = Math.max(2, Math.round((1 - o.spread)*8));
  for(let k = 0; k < nRad; k++){ const a = k/nRad*Math.PI*2 + Math.random()*0.4; start(px + Math.cos(a)*2, py + Math.sin(a)*2, a, 0); }
  for(let k = 0; k < nFree; k++) start(Math.random()*w, Math.random()*h, Math.random()*Math.PI*2, 0);
  const step = 0.6;
  while(active.length){
    const c = active.shift(); let alive = true, run = 0; const pts = [c.x, c.y];
    while(alive){
      c.a += c.curve + (Math.random() - 0.5)*o.wander*0.03; const nx = c.x + Math.cos(c.a)*step, ny = c.y + Math.sin(c.a)*step;
      if(nx < 0 || ny < 0 || nx >= w || ny >= h){ alive = false; break; }
      const k = ix(nx, ny);

      if(run > 2){ let hit = false; const X0 = nx|0, Y0 = ny|0;
        for(let dy = -1; dy <= 1 && !hit; dy++) for(let dx = -1; dx <= 1 && !hit; dx++){ if(dx && dy) continue; const xx = X0 + dx, yy = Y0 + dy; if(xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const q = ID[yy*w + xx]; if(q >= 0 && q !== c.id) hit = true; }
        if(hit){ c.x = nx; c.y = ny; alive = false; break; } }
      c.x = nx; c.y = ny; run++; if(run % 6 === 0) pts.push(c.x, c.y);
      if(ID[k] < 0){ ID[k] = c.id; A[k] = c.a; marked.push(k); }
    }
    pts.push(c.x, c.y);
    if(run > 1) for(let q = 0; q + 3 < pts.length; q += 2) segs.push([pts[q], pts[q+1], pts[q+2], pts[q+3], c.gen]);

    for(let t = 0; t < 2; t++){ if(made >= maxCracks || !marked.length) break;
      const k = marked[Math.floor(Math.random()*marked.length)], x = k % w + 0.5, y = (k/w | 0) + 0.5;
      const a = A[k] + (Math.random() < 0.5 ? 1 : -1)*(Math.PI/2 + (Math.random() - 0.5)*0.25*o.wander);
      start(x + Math.cos(a)*1.2, y + Math.sin(a)*1.2, a, Math.min(6, c.gen + 1)); }
  }
  return { segs };
}














function chaosSand(w,h,amt,zoom,light,form,where){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const modeK=Math.max(0,Math.min(1, form==null?0.4:form));
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU); ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h);
  const unit=Math.min(w,h), aspX=w/unit, aspY=h/unit;

  const lo=1 + Math.round(modeK*6), n=lo + Math.floor(Math.random()*3), m=Math.max(1, n + 1 + Math.floor(Math.random()*(2 + modeK*4)));
  const n2=n + (Math.random()<0.5 ? 1 : 2), m2=m + 1, mix=0.15 + Math.random()*0.35, ph=Math.random()*0.4;
  const plate=(u,v)=>{ const X=u*aspX, Y=v*aspY, P=Math.PI;
    const a=Math.cos(n*P*X)*Math.cos(m*P*Y) - Math.cos(m*P*X)*Math.cos(n*P*Y);
    const b=Math.cos(n2*P*X + ph)*Math.cos(m2*P*Y) - Math.cos(m2*P*X)*Math.cos(n2*P*Y + ph);
    return a*(1-mix) + b*mix; };

  const lineW=0.045 + 0.035*(1-modeK);
  const count=Math.round(canonArea(w,h)/(3072*3072)*420000*amt);
  const lv=lightVec(light==null?315:light), lm=Math.hypot(lv.lx,lv.ly)||1, sdx=lv.lx/lm, sdy=lv.ly/lm;



  const N=w*h, SAND=new Float32Array(N), SH=new Float32Array(N), BR=new Float32Array(N);
  const shOff=cpx(1.2), splat=(arr, x, y, a)=>{ const x0=Math.floor(x), y0=Math.floor(y), fx=x-x0, fy=y-y0;
    if(x0<0||y0<0||x0>=w-1||y0>=h-1) return;
    const i=y0*w+x0; arr[i]+=a*(1-fx)*(1-fy); arr[i+1]+=a*fx*(1-fy); arr[i+w]+=a*(1-fx)*fy; arr[i+w+1]+=a*fx*fy; };
  for(let k=0, tries=0; k<count && tries<count*14; tries++){
    const u=Math.random(), v=Math.random(), am=where ? 0 : plate(u,v), p=where ? where(u,v) : Math.exp(-(am/lineW)*(am/lineW));
    if(Math.random() >= p*0.98 + 0.01) continue;
    k++;
    const r=cpx((0.55 + Math.random()*0.9)*zoom), area=Math.PI*r*r, x=u*w, y=v*h, t=Math.random();

    if(r > 1.2){ const R=Math.ceil(r); for(let dy=-R;dy<=R;dy++) for(let dx=-R;dx<=R;dx++){ if(dx*dx+dy*dy>r*r) continue; splat(SAND, x+dx, y+dy, 1); splat(BR, x+dx, y+dy, t + (-(dx*sdx+dy*sdy)/r)*0.35); splat(SH, x+dx+sdx*shOff, y+dy+sdy*shOff, 1); } }
    else { splat(SAND, x, y, area); splat(BR, x, y, area*t); splat(SH, x+sdx*shOff, y+sdy*shOff, area); }
  }
  const img=ctx.createImageData(w,h), d=img.data;
  for(let i=0;i<N;i++){
    const sd=Math.min(1, SAND[i]), sh=Math.min(1, SH[i])*(1-sd), br=SAND[i] > 0 ? BR[i]/SAND[i] : 0;
    const sand=200 + br*45, v=128*(1 - sh*0.45) + (sand - 128)*sd;
    const q=i*4; d[q]=d[q+1]=d[q+2]=v<0?0:v>255?255:v; d[q+3]=255;
  }
  ctx.putImageData(img,0,0);
  return c;
}






function chaosBitGrid(w, h, amt, zoom, where){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', CPU);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
  const cell = Math.max(cpx(6), Math.round((Math.max(w, h)/72)*zoom));
  const cols = Math.ceil(w/cell), rows = Math.ceil(h/cell);
  const gw = Math.max(2, Math.round(cols/6)), gh = Math.max(2, Math.round(rows/6));
  const field = where ? null : makeNoiseGrid(gw, gh);
  for(let ry = 0; ry < rows; ry++){
    for(let rx = 0; rx < cols; rx++){
      const n = where ? where(rx/cols, ry/rows) : sampleNoiseGrid(field, gw, gh, rx/cols, ry/rows);

      const gate = Math.max(0.02, Math.min(0.95, 0.46/amt));
      if(n < gate) continue;
      const strength = (n - gate)/(1 - gate);
      const x = rx*cell, y = ry*cell, pad = cell*0.22;
      const dark = Math.random() < 0.7, tone = dark ? 26 : 232;
      ctx.globalAlpha = 0.18 + strength*0.62*Math.random();
      ctx.strokeStyle = `rgb(${tone},${tone},${tone})`; ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.lineWidth = Math.max(cpx(0.5), cell*0.09);
      const kind = Math.floor(Math.random()*4);
      if(kind === 0) ctx.fillRect(x + pad, y + pad, cell - pad*2, cell - pad*2);
      else if(kind === 1) ctx.strokeRect(x + pad, y + pad, cell - pad*2, cell - pad*2);
      else if(kind === 2){ ctx.beginPath(); ctx.moveTo(x + pad, y + cell*0.5); ctx.lineTo(x + cell - pad, y + cell*0.5); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(x + cell*0.5, y + pad); ctx.lineTo(x + cell*0.5, y + cell - pad); ctx.stroke(); }
    }
  }
  ctx.globalAlpha = 1;
  return c;
}


const chaosSeed = (E, n) => ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;

const chaosHex = v => Array.isArray(v) ? '#' + v.slice(0, 3).map(c => Math.round(Math.max(0, Math.min(1, c))*255).toString(16).padStart(2, '0')).join('') : null;
const CHAOS_STEPS = {


  transmutation: kitWhole({ cat: 'Marks', label: 'Transmutation Circle', ins: ['position'], outs: ['circle'], io: { ins: ['value'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Circle Size', 100, 40, 200), CHAOS_R('amount', 'Complexity', 100, 20, 300), CHAOS_R('form', 'Organic ↔ Tech', 30), CHAOS_R('variant', 'Variation', 0, 0, 99),
      ['from', 'Placed By', 'select', 'the dial', { options: ['the dial', 'its own reach'] }], CHAOS_R('reach', 'Reach', 100)], cost: () => 6 },


    (E, n, w, h) => { const light = wholeDial(E, n, 1), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 30);
      const own = E.P(n, 'from', 'the dial') === 'its own reach', reach = E.num(n, 'reach', 100)/100;
      return () => own ? withLightTilt(reach, () => genSummoningCircles(w, h, a, z, light, f)) : genSummoningCircles(w, h, a, z, light, f); }),

  sigilmarks: { cat: 'Marks', label: 'Sigils', ins: ['light from'], outs: ['sigils'], io: { ins: ['value'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Sigil Zoom', 100, 100, 500), CHAOS_R('amount', 'Sigil Count', 100, 15, 260), CHAOS_R('form', 'Chaos', 20), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, dv = E.input(n, 1), light = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315);
      return [withSeed(chaosSeed(E, n), () => genSigils(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), light, E.num(n, 'form', 20)/100, E.ctx.mat || null))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  blot: { cat: 'Marks', label: 'Ink Blot', ins: ['ink', 'accent'], outs: ['blot'], io: { ins: ['colour', 'colour'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Blot Scale', 100, 60, 400), CHAOS_R('amount', 'Spread', 100, 30, 240), CHAOS_R('form', 'Wetness', 50), CHAOS_R('color', 'Color', 35), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, t = E.ctx.tints || [];
      const ink = chaosHex(E.input(n, 1)) || t[0] || '#141414', acc = chaosHex(E.input(n, 2)) || t[1] || '#B0283A';
      return [withSeed(chaosSeed(E, n), () => genInkBleed(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), E.num(n, 'form', 50)/100, E.num(n, 'color', 35)/100, ink, acc))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  facets: { cat: 'Textures', label: 'Facet Field', ins: ['light from', 'light hue', 'material hue'], outs: ['facets'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Facet Size', 100, 50, 400), CHAOS_R('amount', 'Irregularity', 0, 0, 240), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    paint(E, n){ const { ww: w, wh: h } = E, dv = E.input(n, 1), light = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315), t = E.ctx.tints || [];
      const t1 = chaosHex(E.input(n, 2)) || t[0] || null, t2 = chaosHex(E.input(n, 3)) || t[1] || null;

      return [withSeed(chaosSeed(E, n), () => genTessellate(w, h, Math.max(0.02, E.num(n, 'amount', 0)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100*(1 - 0.55*(+E.ctx.fill || 0))), light, t1, t2, E.ctx.mat || null, E.ctx.glow || null, E.ctx))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },




  blackhole: { cat: 'Textures', label: 'Black Hole', ins: ['view from', 'place at', 'place out'], outs: ['sky'], io: { ins: ['value', 'value', 'value'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Chaos', 100, 40, 250), CHAOS_R('amount', 'Particles', 100, 10, 300), CHAOS_R('form', 'Jets', 0), CHAOS_R('variant', 'Variation', 0, 0, 99),
      CHAOS_R('turn', 'Turn', 0, 0, 360), CHAOS_R('view', 'View', 100, 0, 130), CHAOS_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 12,
    paint(E, n){ const { ww: w, wh: h } = E, dv = E.input(n, 1), own = n.data && n.data.turn !== undefined && typeof dv !== 'number';
      const light = typeof dv === 'number' ? dv*360 : own ? 315 + E.num(n, 'turn', 0) : (E.ctx.light ?? 315), lens = own ? Math.max(0.25, E.num(n, 'lens', 100)/100) : 1;
      const pa = E.input(n, 2), po = E.input(n, 3), pDeg = typeof pa === 'number' ? pa*360 : (E.ctx.light ?? 315), pTilt = typeof po === 'number' ? po : Math.max(0, Math.min(1.3, (E.ctx.lightTilt ?? 100)/100));
      const place = own ? withLightTilt(pTilt, () => dialSquare(pDeg)) : null;
      const draw = () => withSeed(chaosSeed(E, n), () => genBlackHole(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), light, E.num(n, 'form', 0)/100, lens, place));
      return [own ? withLightTilt(E.num(n, 'view', 100)/100, draw) : draw()]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  sand: { cat: 'Marks', label: 'Chladni Sand', ins: ['where', 'light from'], outs: ['sand'], io: { ins: ['field', 'value'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Grain Size', 100, 50, 300), CHAOS_R('amount', 'Sand', 100, 20, 300), [...CHAOS_R('form', 'Mode', 40).slice(0, 4), { min: 0, max: 100, marks: [0, 100/6, 200/6, 50, 400/6, 500/6, 100] }], CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 4,

    paint(E, n){ const { ww: w, wh: h } = E, wv = E.input(n, 1), wf = wv != null ? E.asField(wv) : null, dv = E.input(n, 2);
      const where = wf ? (u, v) => wf[Math.min(h - 1, v*h | 0)*w + Math.min(w - 1, u*w | 0)] : null, light = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315);
      const seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;
      return [withSeed(seed, () => chaosSand(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), light, E.num(n, 'form', 40)/100, where))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  bits: { cat: 'Marks', label: 'Bit Grid', ins: ['where'], outs: ['pattern'], io: { ins: ['field'], outs: ['image'] },
    params: [CHAOS_R('zoom', 'Cell Size', 140, 100, 500), CHAOS_R('amount', 'Emergence', 130, 30, 240), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 2,

    paint(E, n){ const { ww: w, wh: h } = E, wv = E.input(n, 1), wf = wv != null ? E.asField(wv) : null;
      const where = wf ? (u, v) => wf[Math.min(h - 1, v*h | 0)*w + Math.min(w - 1, u*w | 0)] : null;
      const seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;
      return [withSeed(seed, () => chaosBitGrid(w, h, Math.max(0.02, E.num(n, 'amount', 130)/100), Math.max(0.25, E.num(n, 'zoom', 140)/100), where))]; },
    run(E, n){ return [E.readCanvas(this.paint(E, n)[0])]; } },
  cracks: { cat: 'Noise', label: 'Spreading Cracks', ins: ['impact at'], outs: ['height', 'glaze', 'grime', 'fine'], io: { ins: ['value'], outs: ['field', 'field', 'field', 'field'] },
    params: [CHAOS_R('scale', 'Crack Scale', 100, 50, 300), CHAOS_R('count', 'Cracks', 100, 20, 400), CHAOS_R('spread', 'From One Point', 30), CHAOS_R('wander', 'Wander', 40), CHAOS_R('age', 'Chipping', 0), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 10,
    run(E, n){ const { ww, wh, N, unit, num, input, ctx } = E;
      const dv = input(n, 1), deg = typeof dv === 'number' ? dv*360 : (ctx.light ?? 315), da = (deg + 90)*Math.PI/180, zoom = num(n, 'scale', 100)/100;


      const [GW, GH] = ctx.page || [ww, wh], K = unit/Math.min(GW, GH);
      const area = (GW/Math.min(GW, GH))*(GH/Math.min(GW, GH)), o = { count: 240*area*num(n, 'count', 100)/100/(zoom*zoom), spread: num(n, 'spread', 30)/100, wander: num(n, 'wander', 40)/100, dx: Math.cos(da), dy: Math.sin(da) };
      const seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0;
      return withSeed(seed, () => {
        const segs = K === 1 ? chaosCracks(ww, wh, o).segs : chaosCracks(GW, GH, o).segs.map(([a, b, c, d, g]) => [a*K, b*K, c*K, d*K, g]), age = num(n, 'age', 0)/100;

        const [cc, cx] = kitCanvas(ww, wh), [fc, fx] = kitCanvas(ww, wh), [kc, kx] = kitCanvas(ww, wh);
        for(const x of [cx, fx, kx]){ x.fillStyle = '#000'; x.fillRect(0, 0, ww, wh); x.lineCap = 'round'; }
        cx.strokeStyle = '#fff'; fx.strokeStyle = '#fff';
        for(const [x0, y0, x1, y1, g] of segs){ const wd = Math.max(E.px(1.1), E.px(4.2)*Math.sqrt(zoom)*Math.pow(0.7, g));
          const t = g >= 3 ? fx : cx; t.lineWidth = g >= 3 ? Math.max(E.px(0.9), wd) : wd; t.beginPath(); t.moveTo(x0, y0); t.lineTo(x1, y1); t.stroke(); }

        if(age > 0){ kx.fillStyle = '#fff'; const nC = Math.round(o.count*age*0.5);
          for(let k = 0; k < nC; k++){ const s = segs[Math.floor(Math.random()*segs.length)], t = Math.random() < 0.6 ? 1 : Math.random(), x = s[0] + (s[2] - s[0])*t, y = s[1] + (s[3] - s[1])*t, r = E.px(6 + Math.random()*26)*Math.sqrt(zoom)*(0.5 + age);
            kx.beginPath(); const m = 6 + Math.floor(Math.random()*4); for(let q = 0; q < m; q++){ const a = q/m*Math.PI*2, rr = r*(0.5 + Math.random()*0.7); q ? kx.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr) : kx.moveTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } kx.closePath(); kx.fill(); } }
        const CR = E.asField(E.readCanvas(cc)), FN = E.asField(E.readCanvas(fc)), CH = E.asField(E.readCanvas(kc));

        const near = E.boxBlur(CR, unit*0.012*Math.sqrt(zoom)), lip = E.boxBlur(CR, unit*0.002);
        const H = new Float32Array(N), GL = new Float32Array(N), DIRT = new Float32Array(N);
        for(let i = 0; i < N; i++){ const c = Math.max(CR[i], FN[i]*0.6), ch = CH[i];
          H[i] = Math.max(0, 1 - c*0.85 - near[i]*0.35 - ch*0.45); GL[i] = Math.min(1 - c*0.6, 1 - ch);
          DIRT[i] = Math.min(1, lip[i]*1.6 + c*0.8); }
        return [H, GL, DIRT, FN]; }); } },
  grayscott: { cat: 'Noise', label: 'Turing Pattern', ins: [], outs: ['pattern'],
    params: [CHAOS_R('pattern', 'Pattern', 25), CHAOS_R('growth', 'Growth', 80, 20, 100), CHAOS_R('scale', 'Scale', 100, 50, 250), CHAOS_R('variant', 'Variation', 0, 0, 99)], cost: () => 30,
    run(E, n){ const { ww, wh, num, ctx } = E, seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0;

      return withSeed(seed, () => [chaosTuring(ww, wh, Math.max(0.1, Math.min(1, num(n, 'growth', 80)/100)), num(n, 'scale', 100)/100*(1 - 0.45*(+ctx.fill || 0)), num(n, 'pattern', 25)/100, wordsRoom(ctx, ww, wh, 0.25, 0.8))]); } },
  crazing: { cat: 'Textures', label: 'Crazing', ins: [], outs: ['height', 'glaze', 'grime', 'fine'],
    params: [CHAOS_R('scale', 'Fracture Scale', 100, 60, 400), CHAOS_R('density', 'Crack Density', 100, 10, 900), CHAOS_R('age', 'Enameling', 0)], cost: () => 14,





    run(E, n){ const { ww, wh, unit, num } = E;
      const zoom = num(n, 'scale', 100)/100, amt = num(n, 'density', 100)/100, enamel = Math.max(0, Math.min(1, num(n, 'age', 0)/100));
      const N = ww*wh, nCells = Math.max(4, Math.round(26*amt/(zoom*zoom)));
      const cs = Math.sqrt(N/nCells), fineCs = cs*0.42;
      const primary = crackNet(ww, wh, cs), secondary = crackNet(ww, wh, fineCs), crackle = crackNet(ww, wh, cs*0.17);
      const warp = makeNoiseGrid(9, 9), warpY = makeNoiseGrid(9, 9), peelField = makeNoiseGrid(6, 6), grit = makeNoiseGrid(64, 64);
      const t = unit*0.006*Math.sqrt(zoom);
      const H = new Float32Array(N), GL = new Float32Array(N), DIRT = new Float32Array(N), FN = new Float32Array(N);
      const peelAt = enamel < 0.6 ? 1.1 : 1.05 - (enamel - 0.6)*1.05;
      const chipAt = enamel < 0.4 ? 1.1 : 1.0 - (enamel - 0.4)*0.9;

      const w1 = Math.max(1.1, unit*0.0024), w2 = Math.max(0.9, unit*0.0018), w3 = Math.max(0.8, unit*0.001);
      const A = { e: 0, id: 0, cx: 0, cy: 0 }, B = { e: 0, id: 0, cx: 0, cy: 0 }, C = { e: 0, id: 0, cx: 0, cy: 0 };
      for(let y = 0; y < wh; y++){ const v = y/wh;
        for(let x = 0; x < ww; x++){
          const u = x/ww, k = y*ww + x;
          const qx = x + (sampleNoiseGrid(warp, 9, 9, u*8, v*8) - 0.5)*cs*0.35, qy = y + (sampleNoiseGrid(warpY, 9, 9, u*8, v*8) - 0.5)*cs*0.35;
          primary(qx, qy, A); secondary(qx, qy, B);
          const rough = (sampleNoiseGrid(grit, 64, 64, u*63, v*63) - 0.5)*t*0.25;
          const field = sampleNoiseGrid(peelField, 6, 6, Math.max(0, Math.min(1, A.cx/ww))*5, Math.max(0, Math.min(1, A.cy/wh))*5);
          const peeled = field*0.7 + A.id*0.45 > peelAt;
          const chipped = !peeled && A.e < cs*0.14*(0.4 + B.id) && ((A.id*7.3 + B.id*3.1) % 1) > chipAt;
          if(peeled || chipped){ H[k] = rough; continue; }
          crackle(qx, qy, C);

          const g1 = Math.pow(Math.max(0, 1 - A.e/w1), 1.6), g2 = Math.pow(Math.max(0, 1 - B.e/w2), 1.4)*0.55, g3 = Math.max(0, 1 - C.e/w3)*0.22;
          const fine = Math.max(g2, g3);
          H[k] = t - t*0.55*g1 + rough*0.2;
          FN[k] = fine;
          GL[k] = 1 - Math.max(g1*0.6, fine*0.25);
          DIRT[k] = Math.max(g1*0.9, g2*0.7, g3*0.4);
        }
      }

      if(enamel > 0.35){
        const R = Math.max(2, unit*0.012), D = new Float32Array(N);
        for(let k = 0; k < N; k++) D[k] = GL[k] > 0 ? 1e6 : 0;
        for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const k = y*ww + x; if(!D[k]) continue; let m = D[k];
          if(x > 0) m = Math.min(m, D[k-1] + 1); if(y > 0){ m = Math.min(m, D[k-ww] + 1); if(x > 0) m = Math.min(m, D[k-ww-1] + 1.414); if(x < ww-1) m = Math.min(m, D[k-ww+1] + 1.414); } D[k] = m; }
        for(let y = wh-1; y >= 0; y--) for(let x = ww-1; x >= 0; x--){ const k = y*ww + x; if(!D[k]) continue; let m = D[k];
          if(x < ww-1) m = Math.min(m, D[k+1] + 1); if(y < wh-1){ m = Math.min(m, D[k+ww] + 1); if(x < ww-1) m = Math.min(m, D[k+ww+1] + 1.414); if(x > 0) m = Math.min(m, D[k+ww-1] + 1.414); } D[k] = m; }
        const lift = Math.min(1, (enamel - 0.35)/0.45);
        for(let k = 0; k < N; k++){ if(GL[k] <= 0 || D[k] > R) continue;
          const q = D[k]/R; H[k] += t*1.0*lift*Math.sin(Math.PI*Math.min(1, q*1.15))*(1 - q*0.4); DIRT[k] *= 0.5; }
      }

      const nBub = Math.round(Math.sin(Math.min(1, enamel*1.4)*Math.PI)*N/(unit*unit)*240);
      for(let q = 0; q < nBub; q++){
        const bx = Math.random()*ww, by = Math.random()*wh, r = unit*(0.003 + Math.pow(Math.random(), 1.6)*0.012), burst = Math.random() < 0.3;
        const x0 = Math.max(0, Math.floor(bx - r)), x1 = Math.min(ww - 1, Math.ceil(bx + r)), y0 = Math.max(0, Math.floor(by - r)), y1 = Math.min(wh - 1, Math.ceil(by + r));
        for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){ const k = y*ww + x; if(GL[k] <= 0) continue;
          const q2 = 1 - ((x - bx)**2 + (y - by)**2)/(r*r); if(q2 <= 0) continue;
          if(burst){ H[k] -= t*0.7*Math.pow(q2, 2); DIRT[k] = Math.max(DIRT[k], q2*0.7); } else H[k] += t*0.9*Math.sqrt(q2); }
      }

      for(let k = 0; k < N; k++) H[k] /= t;
      return [H, GL, DIRT, FN];
    } },

  brushwork: { cat: 'Noise', label: 'Brushwork', ins: [], outs: ['thickness'],
    params: [CHAOS_R('streaks', 'Streaks', 55), CHAOS_R('runs', 'Runs', 30), CHAOS_R('pools', 'Pools', 60)], cost: () => 3,


    run(E, n){ const { num, field } = E;
      const ks = num(n, 'streaks', 55)/100, kr = num(n, 'runs', 30)/100, kp = num(n, 'pools', 60)/100;
      const ba = Math.random()*Math.PI, bc = Math.cos(ba), bs = Math.sin(ba);
      const strk = makeNoiseGrid(48, 48), runs = makeNoiseGrid(64, 16), pool = makeNoiseGrid(7, 7);
      return [field((u, v) => { const al = u*bc + v*bs, ac = -u*bs + v*bc;
        return Math.max(0, Math.min(1, 0.5 + (sampleNoiseGrid(strk, 48, 48, al*3, ac*40) - 0.5)*ks + (sampleNoiseGrid(runs, 64, 16, u*63, v*4) - 0.5)*kr + (sampleNoiseGrid(pool, 7, 7, u*6, v*6) - 0.5)*kp)); })];
    } },

  glaze: { cat: 'Light & Color', label: 'Glaze', ins: ['height', 'glaze', 'grime', 'fine', 'thickness', 'glaze hue', 'base hue'], outs: ['image'], req: true,
    io: { ins: ['field', 'field', 'field', 'field', 'field', 'colour', 'colour'], outs: ['image'] },
    params: [CHAOS_R('scale', 'Fracture Scale', 100, 60, 400), CHAOS_R('gloss', 'Gloss', 85), CHAOS_R('grime', 'Grime', 40)], cost: () => 16,






    run(E, n){ const { ww, wh, unit, ctx, input, num, asField, asColour, hexCol } = E;
      const N = ww*wh, h0 = asField(input(n, 1), 1), GL = asField(input(n, 2), 1), DIRT = asField(input(n, 3), 0), FN = asField(input(n, 4), 0), THK = asField(input(n, 5), 0.5);
      const gz = asColour(input(n, 6), hexCol((ctx.tints || [])[0] || '#A9B4B0')), bs = asColour(input(n, 7), hexCol((ctx.tints || [])[1] || '#7A6A5E'));
      const GZ = [gz[0]*255, gz[1]*255, gz[2]*255], BS = [bs[0]*255, bs[1]*255, bs[2]*255];
      const zoom = num(n, 'scale', 100)/100, gloss = num(n, 'gloss', 85)/100, grime = num(n, 'grime', 40)/100, M3 = ctx.mat || null, GLW = ctx.glow || null;
      const t = unit*0.006*Math.sqrt(zoom), H = new Float32Array(N);
      for(let k = 0; k < N; k++) H[k] = h0[k]*t + (GL[k] > 0 ? t*0.35*(THK[k] - 0.5) : 0);

      const NM = new Float32Array(N*3), fd = t*0.22;
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const k = y*ww + x;
        const gx = -(FN[y*ww + Math.min(ww-1, x+1)] - FN[y*ww + Math.max(0, x-1)])*0.5*fd, gy = -(FN[Math.min(wh-1, y+1)*ww + x] - FN[Math.max(0, y-1)*ww + x])*0.5*fd;
        const l = Math.sqrt(gx*gx + gy*gy + 1); NM[k*3] = -gx/l; NM[k*3+1] = -gy/l; NM[k*3+2] = 1/l; }
      const GM = new Float32Array(N); for(let k = 0; k < N; k++) GM[k] = 0.06 + 0.84*GL[k];
      const L = lightHeights(H, ww, wh, { light: ctx.light ?? 315, relief: 1, gloss, shadow: 0.6, ao: 0.35, ambient: 0.45, normals: NM, glossMap: GM });
      const fl = L.flat || 1;

      const sh2 = (Math.random() - 0.5)*0.5, G2 = [GZ[0] + (GZ[1] - GZ[0])*sh2, GZ[1] + (GZ[2] - GZ[1])*sh2, GZ[2] + (GZ[0] - GZ[2])*sh2];
      const hueN = makeNoiseGrid(5, 5), grain2 = makeNoiseGrid(80, 80);
      const o = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, OUT = [o.r, o.g, o.b];
      const GW = GLW ? [GLW.r, GLW.g, GLW.b] : null;
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
        const k = y*ww + x, g = GL[k], th = THK[k];
        const hv = sampleNoiseGrid(hueN, 5, 5, x/ww*4, y/wh*4), gr = 0.85 + 0.3*sampleNoiseGrid(grain2, 80, 80, x/ww*79, y/wh*79);
        const sp = L.spec[k]*(0.35 + 0.65*g)*0.75, thin = Math.max(0, 0.45 - th)*1.2, dirt = 1 - DIRT[k]*grime;
        for(let c = 0; c < 3; c++){
          const gzc = GZ[c]*(1 - hv) + G2[c]*hv;
          const alb = g > 0 ? gzc*(1.12 - 0.3*th)*(1 - thin) + BS[c]*thin : BS[c]*gr;
          let v = alb*(litK(L, k, 0.45, M3, c)/fl)*dirt + 255*sp*litS(M3, c, L, k);
          if(GW && g > 0) v += 255*GW[c]*(0.4 + 0.6*th)*0.55;
          OUT[c][k] = (v < 0 ? 0 : v > 255 ? 255 : v)/255;
        }
      }
      return [o];
    } },
};
registerSteps(CHAOS_STEPS);


/* ==== stepsSharpness.js ==== */
const SH_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];

 
function paintScreen(w, h, tone, weight, scale, angleDeg, room){
  const [c, x] = kitCanvas(w, h);
  x.fillStyle = 'rgb(205,205,205)'; x.fillRect(0, 0, w, h);
  const cell = Math.max(w, h)/48*scale, a = angleDeg*Math.PI/180, ca = Math.cos(a), sa = Math.sin(a);

  const reach = Math.hypot(w, h)/2, n = Math.ceil(reach/cell) + 1, cx0 = w/2, cy0 = h/2;
  x.fillStyle = 'rgb(60,60,60)';
  for(let j = -n; j <= n; j++) for(let i = -n; i <= n; i++){
    const u = (i + 0.5)*cell, v = (j + 0.5)*cell, px = cx0 + u*ca - v*sa, py = cy0 + u*sa + v*ca;
    if(px < -cell || py < -cell || px > w + cell || py > h + cell) continue;
    const q = Math.min(h - 1, Math.max(0, py|0))*w + Math.min(w - 1, Math.max(0, px|0)), t = tone[q]*(room ? room[q] : 1);
    const r = t*cell*0.48*weight; if(r < 0.6) continue;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI*2); x.fill();
  }
  return c;
}


function paintGrain(w,h,amt,zoom,form){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const f=Math.max(0, Math.min(1, form==null ? 0.33 : form));
  const STOPS=[0, 0.33, 0.66, 1], KINDS=['silver', 'film', 'paper', 'digital'];
  let k=0; while(k<2 && f>STOPS[k+1]) k++;
  const t=(f-STOPS[k])/(STOPS[k+1]-STOPS[k]);
  const gz=5*zoom*scaleNow(), gw0=Math.max(1,Math.round(w/gz)), gh0=Math.max(1,Math.round(h/gz));
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU);
  const gauss=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(6.2832*Math.random());

  const coarse=(cell, gw=gw0, gh=gh0)=>{ const cw=Math.ceil(gw/cell)+2, ch=Math.ceil(gh/cell)+2, g=new Float32Array(cw*ch);
    for(let i=0;i<g.length;i++) g[i]=Math.random();
    return (x,y)=>{ const fx=x/cell, fy=y/cell, i=fx|0, j=fy|0, tx=fx-i, ty=fy-j, q=j*cw+i, sx=tx*tx*(3-2*tx), sy=ty*ty*(3-2*ty);
      return (g[q]*(1-sx)+g[q+1]*sx)*(1-sy)+(g[q+cw]*(1-sx)+g[q+cw+1]*sx)*sy; }; };
  const draw=(kind, alpha)=>{

    const fine=kind==='paper'?2:1, gw=gw0*fine, gh=gh0*fine, n=gw*gh;
    const small=document.createElement('canvas'); small.width=gw; small.height=gh;
    const sctx=small.getContext('2d', CPU), img=sctx.createImageData(gw,gh), d=img.data;
    if(kind==='film'){
      for(let i=0;i<d.length;i+=4){ const v=128+(Math.random()*2-1)*100*amt; d[i]=v; d[i+1]=v; d[i+2]=v; d[i+3]=255; }
    } else if(kind==='silver'){

      const clump=coarse(2.7);
      for(let y=0;y<gh;y++) for(let x=0;x<gw;x++){ const s=0.55*Math.random()+0.45*clump(x,y), v=Math.max(-1,Math.min(1,(s-0.5)*3.4));
        const q=(y*gw+x)*4; d[q]=d[q+1]=d[q+2]=128+v*100*amt; d[q+3]=255; }
    } else if(kind==='paper'){

      const m1=coarse(18, gw, gh), m2=coarse(6, gw, gh), F=new Float32Array(n);
      const fibres=Math.round(n/30);
      for(let k2=0;k2<fibres;k2++){
        const x0=Math.random()*gw, y0=Math.random()*gh, len=4+Math.random()*14, a=(Math.random()<0.6 ? (Math.random()-0.5)*0.7 : Math.random()*Math.PI), s=(Math.random()<0.5?-1:1)*(0.12+Math.random()*0.16);
        for(let u=0;u<len;u+=0.5){ const x=(x0+Math.cos(a)*u)|0, y=(y0+Math.sin(a)*u)|0; if(x>=0&&y>=0&&x<gw&&y<gh) F[y*gw+x]+=s*Math.sin(Math.PI*u/len); }
      }
      for(let y=0;y<gh;y++) for(let x=0;x<gw;x++){ const i=y*gw+x, v=(m1(x,y)-0.5)*1.3+(m2(x,y)-0.5)*0.6+F[i]+(Math.random()-0.5)*0.3;
        const q=i*4; d[q]=d[q+1]=d[q+2]=128+Math.max(-1.2,Math.min(1.2,v))*85*amt; d[q+3]=255; }
    } else {


      const row=new Float32Array(gh), col=new Float32Array(gw);
      for(let y=0;y<gh;y++) row[y]=gauss()*0.08; for(let x=0;x<gw;x++) col[x]=gauss()*0.05;
      for(let y=0;y<gh;y++) for(let x=0;x<gw;x++){ const base=gauss()*0.42+row[y]+col[x], q=(y*gw+x)*4;
        for(let ch=0;ch<3;ch++) d[q+ch]=128+Math.max(-1.3,Math.min(1.3,base+gauss()*0.16))*100*amt; d[q+3]=255; }
    }
    sctx.putImageData(img,0,0);
    ctx.globalAlpha=alpha; ctx.imageSmoothingEnabled = kind!=='digital';
    ctx.drawImage(small,0,0,w,h); ctx.globalAlpha=1; ctx.imageSmoothingEnabled=true;
  };
  if(t<=1e-6) draw(KINDS[k], 1);
  else if(t>=1-1e-6) draw(KINDS[k+1], 1);
  else { draw(KINDS[k], 1); draw(KINDS[k+1], t); }
  return c;
}














function shGuilloche(w,h,amt,zoom,light,form){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const lobeK=Math.max(0,Math.min(1, form==null?0.5:form));
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;
  const cv=document.createElement('canvas'); cv.width=ww; cv.height=wh;
  const x=cv.getContext('2d', CPU); x.fillStyle='#000'; x.fillRect(0,0,ww,wh);
  x.strokeStyle='#fff'; x.lineCap='round'; x.lineJoin='round';
  const lw=Math.max(0.55, unit*0.0011);

  const lam=unit*(0.07+0.05*Math.random())*zoom, amp=lam*(0.18+0.12*Math.random()), gap=unit*0.0065/Math.max(0.3, amt)*zoom;
  const tilt=(Math.random()-0.5)*0.4, ct=Math.cos(tilt), st=Math.sin(tilt);
  x.globalAlpha=0.55; x.lineWidth=lw*0.85;
  for(let fam=0; fam<2; fam++){
    for(let y0=-unit*0.5; y0<wh+unit*0.5; y0+=gap){
      x.beginPath();
      for(let px=-unit*0.3; px<=ww+unit*0.3; px+=Math.max(1, lam/24)){
        const yy=y0 + amp*Math.sin(px/lam*Math.PI*2 + fam*Math.PI + y0/(gap*9));
        const X=px*ct - (yy-wh/2)*st + 0, Y=wh/2 + px*st + (yy-wh/2)*ct;
        if(px===-unit*0.3) x.moveTo(X,Y); else x.lineTo(X,Y);
      }
      x.stroke();
    }
  }

  const nR=1 + Math.floor(Math.random()*3);
  for(let k=0;k<nR;k++){
    const R=unit*(0.16+0.16*Math.random())*zoom, cx=ww*(0.15+0.7*Math.random()), cy=wh*(0.15+0.7*Math.random());
    const lobes=Math.round(5 + lobeK*19 + Math.random()*4), lobes2=Math.round(lobes*(1.5+Math.random())), a1=0.17+0.14*Math.random(), a2=0.04+0.05*Math.random()*lobeK;
    const copies=Math.round((24 + 40*Math.min(2, amt))*(0.7+Math.random()*0.5)), inner=0.42+0.12*Math.random();

    x.globalAlpha=1; x.fillStyle='#000'; x.beginPath(); x.arc(cx, cy, R*(1+a1+a2)*1.03, 0, Math.PI*2); x.fill();


    x.globalAlpha=0.9; x.lineWidth=lw;
    const steps=Math.max(360, lobes*36);
    for(let j=0;j<copies;j++){
      const ph=j/copies*Math.PI*2;
      x.beginPath();
      for(let s2=0;s2<=steps;s2++){ const t=s2/steps*Math.PI*2;
        const r=R*(1 + a1*Math.sin(lobes*t + ph) + a2*Math.sin(lobes2*t - ph*2));
        const X=cx + Math.cos(t)*r, Y=cy + Math.sin(t)*r; if(s2) x.lineTo(X,Y); else x.moveTo(X,Y); }
      x.stroke();
    }

    const Rr=R*inner*(1 - a1*0.5), m=[2,3,5,7][Math.floor(Math.random()*4)], nT=Math.max(m+1, Math.round(lobes*0.6)), rr=Rr*m/nT, dd=rr*(0.65+0.3*Math.random());
    const turns=Math.max(3, Math.round(6 + 10*Math.min(2, amt)*0.5));
    x.globalAlpha=0.8; x.lineWidth=lw*0.9;
    for(let j=0;j<turns;j++){
      const rot=j/turns*Math.PI*2/nT; x.beginPath();
      const st2=Math.max(600, nT*m*20);
      for(let s2=0;s2<=st2;s2++){ const t=s2/st2*Math.PI*2*m;
        const X0=(Rr-rr)*Math.cos(t) + dd*Math.cos((Rr-rr)/rr*t), Y0=(Rr-rr)*Math.sin(t) - dd*Math.sin((Rr-rr)/rr*t);
        const X=cx + X0*Math.cos(rot) - Y0*Math.sin(rot), Y=cy + X0*Math.sin(rot) + Y0*Math.cos(rot); if(s2) x.lineTo(X,Y); else x.moveTo(X,Y); }
      x.stroke();
    }
  }
  x.globalAlpha=1;

  const px=x.getImageData(0,0,ww,wh).data, H=new Float32Array(N), C=new Float32Array(N);
  for(let i=0;i<N;i++){ const v=px[i*4]/255; C[i]=v; H[i]=-v*unit*0.0025; }
  const L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.6, shadow:0.3, ao:0.4, ambient:0.5 });
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sx=small.getContext('2d', CPU), im=sx.createImageData(ww,wh), d=im.data;
  for(let i=0;i<N;i++){

    const k=L.light[i]/L.flat, v=128*k - C[i]*34 + L.spec[i]*90;
    const q=i*4; d[q]=d[q+1]=d[q+2]=v<0?0:v>255?255:v; d[q+3]=255;

    if(L.hue) for(let c=0;c<3;c++){ const vc=v + 128*litT(L,i,c)/L.flat + L.spec[i]*90*(litS(null,c,L,i) - 1); d[q+c]=vc<0?0:vc>255?255:vc; }
  }
  sx.putImageData(im,0,0);
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const cx2=c.getContext('2d', CPU); cx2.imageSmoothingEnabled=true; cx2.drawImage(small,0,0,w,h);
  return [c, cv];
}

const SHARP_STEPS = {

  cityscape: kitWhole({ cat: 'Textures', label: 'Night City', ins: ['window hue', 'water hue'], outs: ['city'], io: { ins: ['colour', 'colour'], outs: ['image'] },
    params: [SH_R('zoom', 'Skyline Height', 100, 60, 180), SH_R('amount', 'Lit Windows', 100, 0, 300), SH_R('variant', 'Variation', 0, 0, 99)], cost: () => 5 },
    (E, n, w, h) => { const t1 = wholeHex(E, n, 1), t2 = wholeHex(E, n, 2), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100);
      return () => genCityscape(w, h, a, z, t1, t2, E.ctx.glow || null); }),
  lotus: kitWhole({ cat: 'Marks', label: 'Lotus Pond', ins: ['light from', 'petal hue', 'heart hue'], outs: ['blooms'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [SH_R('zoom', 'Bloom Size', 150, 50, 450), SH_R('amount', 'Bloom Count', 60, 10, 300), SH_R('form', 'Flower', 50), SH_R('variant', 'Variation', 0, 0, 99)], cost: () => 6 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 60), z = wholeZoom(E, n, 'zoom', 150), f = wholeShare(E, n, 'form', 50);
      return () => genFlowers(w, h, a, z, t1, t2, f, light, E.ctx.glow || null); }),
  rosettes: { cat: 'Marks', label: 'Guilloché', ins: ['light from'], outs: ['engraving', 'lines'], io: { ins: ['value'], outs: ['image', 'field'] },
    params: [SH_R('zoom', 'Rosette Size', 100, 50, 250), SH_R('amount', 'Line Density', 100, 30, 200), SH_R('form', 'Lobes', 45), SH_R('variant', 'Variation', 0, 0, 99)], cost: () => 8,

    paint(E, n){ const { ww: w, wh: h } = E, dv = E.input(n, 1), light = typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315);
      const seed = ((E.ctx.seed >>> 0) + Math.round(E.num(n, 'variant', 0))*7919) >>> 0;
      return withSeed(seed, () => shGuilloche(w, h, Math.max(0.02, E.num(n, 'amount', 100)/100), Math.max(0.25, E.num(n, 'zoom', 100)/100), light, E.num(n, 'form', 45)/100)); },
    run(E, n){ const [c, l] = this.paint(E, n); return [E.readCanvas(c), E.asField(E.readCanvas(l))]; } },
  screen: { cat: 'Marks', label: 'Halftone Screen', ins: ['tone'], outs: ['dots'], io: { ins: ['field'], outs: ['field'] },
    params: [SH_R('scale', 'Dot Scale', 100, 50, 400), SH_R('weight', 'Dot Weight', 100, 30, 240), SH_R('angle', 'Screen Angle', 0, 0, 90)], cost: () => 3,


    paint(E, n){ const tone = kitField(E.input(n, 1) ?? 0.5, E.ww, E.wh) || new Float32Array(E.ww*E.wh).fill(0.5);
      return [paintScreen(E.ww, E.wh, tone, E.num(n, 'weight', 100)/100, E.num(n, 'scale', 100)/100*(1 - 0.55*(+E.ctx.fill || 0)), E.num(n, 'angle', 0), wordsRoom(E.ctx, E.ww, E.wh, 0.3, 1.4))]; },
    run(E, n){ return [kitField(this.paint(E, n)[0], E.ww, E.wh)]; } },
  grain: { cat: 'Noise', label: 'Film Grain', ins: [], outs: ['grain'], io: { outs: ['image'] },
    params: [SH_R('size', 'Grain Size', 100, 100, 600), SH_R('contrast', 'Contrast', 100, 30, 240), SH_R('kind', 'Kind', 33)], cost: () => 3,
    paint(E, n){ return [paintGrain(E.ww, E.wh, E.num(n, 'contrast', 100)/100, E.num(n, 'size', 100)/100, E.num(n, 'kind', 33)/100)]; },
    run(E, n){ return [kitImage(this.paint(E, n)[0], E.ww, E.wh)]; } },
};
registerSteps(SHARP_STEPS);


/* ==== chainsChaos.js ==== */
registerChains({


  crackedglaze: { label: 'Fractured Glaze', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 170],
      ['knob', { slot: '3' }, 40, 300],
      ['crazing', { scale: 100, density: 100, age: 0 }, 320, 40],
      ['brushwork', { streaks: 55, runs: 30, pools: 60 }, 320, 330],
      ['hue', { slot: '1', name: 'Glaze Hue' }, 320, 460],
      ['hue', { slot: '2', name: 'Base Hue' }, 320, 580],
      ['glaze', { scale: 100, gloss: 85, grime: 40 }, 620, 160],
      ['surface', { name: 'Fractured Glaze', ground: 'colour' }, 900, 220]],
    wires: [[1, 1, 4, 'scale'], [2, 1, 4, 'density'], [3, 1, 4, 'age'], [1, 1, 8, 'scale'],
      [4, 1, 8, 1], [4, 2, 8, 2], [4, 3, 8, 3], [4, 4, 8, 4], [5, 1, 8, 5], [6, 1, 8, 6], [7, 1, 8, 7], [8, 1, 9, 1]] },

  crackle: { label: 'Fractured Glaze', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 130],
      ['knob', { slot: '3' }, 40, 220],
      ['knob', { slot: '4' }, 40, 310],
      ['knob', { slot: '5' }, 40, 400],
      ['dial', {}, 40, 490],
      ['cracks', { scale: 100, '~scale': '50,300', count: 100, '~count': '20,400', spread: 30, '~spread': '0,100', wander: 40, '~wander': '0,100', age: 0, '~age': '0,100' }, 320, 60],
      ['brushwork', { streaks: 55, runs: 30, pools: 60 }, 320, 380],
      ['hue', { slot: '1', name: 'Glaze Hue' }, 320, 500], ['hue', { slot: '2', name: 'Body Hue' }, 320, 600],
      ['glaze', { scale: 100, gloss: 85, grime: 40 }, 620, 160],
      ['surface', { name: 'Fractured Glaze', ground: 'colour', aa: 'edges only' }, 900, 220]],
    wires: [[1, 1, 7, 'scale'], [2, 1, 7, 'count'], [3, 1, 7, 'spread'], [4, 1, 7, 'wander'], [5, 1, 7, 'age'],
      [6, 1, 7, 1], [1, 1, 11, 'scale'], [7, 1, 11, 1], [7, 2, 11, 2], [7, 3, 11, 3], [7, 4, 11, 4], [8, 1, 11, 5], [9, 1, 11, 6], [10, 1, 11, 7], [11, 1, 12, 1]] },

  sigils: { label: 'Sigil Scatter', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['sigilmarks', { zoom: 100, '~zoom': '100,500', amount: 100, '~amount': '15,260', form: 20, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Sigil Scatter', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 1], [5, 1, 6, 1]] },
  inkbleed: { label: 'Rorschach Test', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['hue', { slot: '1', name: 'Ink Hue' }, 40, 440], ['hue', { slot: '2', name: 'Accent Hue' }, 40, 520],
      ['blot', { zoom: 100, '~zoom': '60,400', amount: 100, '~amount': '30,240', form: 50, '~form': '0,100', color: 35, '~color': '0,100' }, 320, 100],
      ['surface', { name: 'Rorschach Test', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 'color'], [5, 1, 7, 1], [6, 1, 7, 2], [7, 1, 8, 1]] },
  tessellate: { label: 'Facet Field', poem: 'shape', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['dial', {}, 40, 240],
      ['hue', { slot: '1', name: 'Light Hue' }, 40, 320], ['hue', { slot: '2', name: 'Facet Hue' }, 40, 400],
      ['facets', { zoom: 100, '~zoom': '50,400', amount: 0, '~amount': '0,240' }, 320, 100],
      ['surface', { name: 'Facet Field', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 6, 'zoom'], [2, 1, 6, 'amount'], [3, 1, 6, 1], [4, 1, 6, 2], [5, 1, 6, 3], [6, 1, 7, 1]] },
  blackhole: { label: 'Black Hole', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['camdial', {}, 40, 340],
      ['blackhole', { zoom: 100, '~zoom': '40,250', amount: 100, '~amount': '10,300', form: 0, '~form': '0,100', turn: 0, '~turn': '0,360', view: 100, '~view': '0,100', lens: 100, '~lens': '25,400' }, 320, 100],
      ['surface', { name: 'Black Hole', ground: 'grey' }, 600, 120],
      ['dial', {}, 40, 440]],
    wires: [[7, 1, 5, 2], [7, 2, 5, 3], [1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'],
      [4, 1, 5, 'turn'], [4, 2, 5, 'view'], [4, 3, 5, 'lens'], [5, 1, 6, 1]] },
  cityscape: { label: 'Night City', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['hue', { slot: '1', name: 'Window Hue' }, 40, 240],
      ['hue', { slot: '2', name: 'Water Hue' }, 40, 320],
      ['cityscape', { zoom: 100, '~zoom': '60,180', amount: 100, '~amount': '0,300' }, 320, 100],
      ['surface', { name: 'Night City', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 1], [4, 1, 5, 2], [5, 1, 6, 1]] },
  flowers: { label: 'Lotus Pond', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Petal Hue' }, 40, 440],
      ['hue', { slot: '2', name: 'Heart Hue' }, 40, 520],
      ['lotus', { zoom: 150, '~zoom': '50,450', amount: 60, '~amount': '10,300', form: 50, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Lotus Pond', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 1], [5, 1, 7, 2], [6, 1, 7, 3], [7, 1, 8, 1]] },
  summoning: { label: 'Transmutation Circle', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['camdial', {}, 40, 340],
      ['transmutation', { zoom: 100, '~zoom': '40,200', amount: 100, '~amount': '20,300', form: 30, '~form': '0,100', from: 'its own reach', reach: 100 }, 320, 100],
      ['surface', { name: 'Transmutation Circle', ground: 'grey' }, 600, 120]],
    wires: [[4, 2, 5, 'reach'], [1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 1], [5, 1, 6, 1]] },

  chladni: { label: 'Chladni Sand', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['sand', { zoom: 100, '~zoom': '50,300', amount: 100, '~amount': '20,300', form: 40, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Chladni Sand', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 2], [5, 1, 6, 1]] },

  guilloche: { label: 'Guilloché', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['rosettes', { zoom: 100, '~zoom': '50,250', amount: 100, '~amount': '30,200', form: 45, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Guilloché', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 1], [5, 1, 6, 1]] },

  mathnoise: { label: 'Binary Pattern', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['bits', { zoom: 140, '~zoom': '100,500', amount: 130, '~amount': '30,240' }, 320, 60],
      ['surface', { name: 'Binary Pattern', ground: 'grey' }, 600, 80]],
    wires: [[1, 1, 3, 'zoom'], [2, 1, 3, 'amount'], [3, 1, 4, 1]] },

  turing: { label: 'Turing Skin', poem: 'shape', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['grayscott', { pattern: 25, '~pattern': '0,100', growth: 80, '~growth': '20,100', scale: 100, '~scale': '50,250', variant: 0 }, 300, 80],
      ['maprange', { inLo: 0, inHi: 100, outLo: 31, outHi: 69 }, 560, 40],
      ['material', { relief: 23, '~relief': '6,40', gloss: 35, shine: 47, shadow: 45, occlusion: 40, ambient: 45 }, 800, 120],
      ['surface', { name: 'Turing Skin', ground: 'grey' }, 1060, 140]],
    wires: [[1, 1, 5, 'scale'], [2, 1, 5, 'growth'], [3, 1, 5, 'pattern'], [4, 1, 7, 'relief'],
      [5, 1, 6, 1], [6, 1, 7, 1], [5, 1, 7, 2], [7, 1, 8, 1]] },

  halftone: { label: 'Halftone', poem: 'shape', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['noise', { scale: 10, octaves: 1 }, 320, 40],
      ['screen', { scale: 100, weight: 100, angle: 0 }, 600, 80],
      ['surface', { name: 'Halftone', ground: 'grey' }, 880, 100]],
    wires: [[1, 1, 4, 'scale'], [2, 1, 4, 'weight'], [3, 1, 4, 1], [4, 1, 5, 1]] },

  grain: { label: 'Film Grain', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['grain', { size: 100, contrast: 100, kind: 33 }, 320, 80],
      ['surface', { name: 'Film Grain', ground: 'grey' }, 600, 100]],
    wires: [[1, 1, 4, 'size'], [2, 1, 4, 'contrast'], [3, 1, 4, 'kind'], [4, 1, 5, 1]] },
});

packIn('chaos');
