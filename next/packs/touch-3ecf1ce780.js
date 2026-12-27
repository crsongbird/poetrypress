
/* ==== texTouch.js ==== */
function litGrey(L, i, fl, dl, sp, M3){
  const v = c => { const d = dl + litT(L, i, c)/fl*120; return clamp255(M3 ? greyLit(d, sp, M3, c) : 128 + d + sp); };
  return [v(0), v(1), v(2)];
}




function genColdPress(w,h,amt,zoom,light,form,M3){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const press=Math.max(0,Math.min(1, form==null ? 0.5 : form));






  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);

  const cell=Math.max(2.2, unit*(0.006 + 0.012*press)*zoom);
  const felt=(sc, jit)=>{
    const gx=Math.ceil(ww/sc)+2, gy=Math.ceil(wh/sc)+2, P=new Float32Array(gx*gy*3);
    for(let k=0;k<gx*gy;k++){ P[k*3]=Math.random()*jit; P[k*3+1]=Math.random()*jit; P[k*3+2]=0.6+Math.random()*0.8; }


    return (x,y)=>{ const fx=x/sc, fy=y/sc, ci=Math.floor(fx), cj=Math.floor(fy); let s=0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const i2=ci+di+1, j2=cj+dj+1; if(i2<0||j2<0||i2>=gx||j2>=gy) continue;
        const k=(j2*gx+i2)*3, px=ci+di+P[k], py=cj+dj+P[k+1], dd=(fx-px)*(fx-px)+(fy-py)*(fy-py);
        if(dd<1.1){ const q=1-dd/1.1; s+=P[k+2]*q*q*q; } }
      return s*0.7; };
  };
  const coarse=felt(cell, 0.95), fine=felt(cell*0.45, 0.9);
  const swell=smoothField(ww, wh, Math.max(3, Math.round(cell*3)), (()=>{ const f=fbmSampler(3, 3); return (u,v)=>f(u,v); })());
  const depth=cell*(0.12 + 0.55*press)*amt;
  const H=new Float32Array(ww*wh);
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){ const k=y*ww+x;
    H[k]=depth*(coarse(x,y) + 0.4*fine(x,y)); }




  const F=new Float32Array(ww*wh), nFib=Math.round(ww*wh/(unit*0.8)*(0.6 + 0.6*(1-press)));
  for(let q=0;q<nFib;q++){
    const cx=Math.random()*ww, cy=Math.random()*wh, a=Math.random()*Math.PI, len=unit*(0.006+Math.random()*0.02), ca=Math.cos(a), sa=Math.sin(a), hgt=0.5+Math.random()*0.8;
    for(let s=-len/2; s<=len/2; s+=0.7){ const x=Math.round(cx+ca*s), y=Math.round(cy+sa*s); if(x<1||y<1||x>=ww-1||y>=wh-1) continue;
      const fade=1-Math.pow(2*s/len,2); F[y*ww+x]+=hgt*fade; F[y*ww+x-1]+=hgt*fade*0.35; F[y*ww+x+1]+=hgt*fade*0.35; F[(y-1)*ww+x]+=hgt*fade*0.35; F[(y+1)*ww+x]+=hgt*fade*0.35; }
  }
  const N=new Float32Array(ww*wh*3), fk=0.45, sw=cell*0.9;
  for(let k=0;k<ww*wh;k++) F[k]=F[k]*fk + swell[k]*sw;
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){ const k=y*ww+x;
    const gx=(F[y*ww+Math.min(ww-1,x+1)]-F[y*ww+Math.max(0,x-1)])*0.5, gy=(F[Math.min(wh-1,y+1)*ww+x]-F[Math.max(0,y-1)*ww+x])*0.5;
    const l=Math.hypot(gx,gy,1); N[k*3]=-gx/l; N[k*3+1]=-gy/l; N[k*3+2]=1/l; }
  const L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.06, shadow:0.55, ao:0.3, ambient:0.45, normals:N });
  const fl=L.flat||1, fs=lightHeights(new Float32Array(1), 1, 1, { light, gloss:0.06, shadow:0, ao:0, ambient:0.45 }).spec[0];
  return paintLit(w,h,div,ww,wh, i => { const dl=(L.light[i]/fl - 1)*120, sp=(L.spec[i]-fs)*60;
    if(L.hue) return litGrey(L, i, fl, dl, sp, M3);
    if(!M3){ const v=128 + dl + sp; return [clamp255(v), clamp255(v), clamp255(v)]; }
    return [clamp255(greyLit(dl, sp, M3, 0)), clamp255(greyLit(dl, sp, M3, 1)), clamp255(greyLit(dl, sp, M3, 2))]; });
}












function genCupRing(w,h,amt,zoom,light,tint,form,M3,GL){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const spill=Math.max(0,Math.min(1, form==null ? 0.35 : form));
  const t = parseHex(tint || '#6B4A2F');













  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);
  const D=new Float32Array(ww*wh);
  const fibre=fbmSampler(70, 2), mottle=fbmSampler(9, 3), feather=fbmSampler(40, 2);
  const angular=(seed)=>{ const p=[Math.random()*6.28, Math.random()*6.28, Math.random()*6.28];
    return a => 0.5 + 0.28*Math.sin(a*2+p[0]+seed) + 0.14*Math.sin(a*5+p[1]) + 0.08*Math.sin(a*11+p[2]); };

  const ring=(cx, cy, R, bw, heavy, pool, partial, fill=0)=>{
    const wob=angular(Math.random()*6), pad=R+bw*0.5+unit*0.02;
    const x0=Math.max(0,Math.floor(cx-pad)), x1=Math.min(ww-1,Math.ceil(cx+pad)), y0=Math.max(0,Math.floor(cy-pad)), y1=Math.min(wh-1,Math.ceil(cy+pad));
    const spanA=Math.random()*6.28, spanW=partial ? 1.2+Math.random()*2.2 : 99;
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      const dx=x-cx, dy=y-cy, a=Math.atan2(dy,dx), r0=Math.hypot(dx,dy);



      const fib=feather((a + Math.PI)/(2*Math.PI)*Math.max(8, R*0.09), r0*0.004 + heavy*7);

      const outer=Math.max(0, Math.min(1, (r0 - (R - bw*0.3))/(bw*0.3)));
      const r=r0 - outer*Math.pow(Math.max(0, fib - 0.35)/0.65, 3)*unit*0.006*(R > unit*0.03 ? 1 : 0.25);
      const Rw=R*(1 + 0.01*Math.sin(a*3 + pool) + 0.006*Math.sin(a*7 + heavy*9));

      const side=Math.pow(0.5 + 0.5*Math.cos(a - pool), 1.4);

      let along=R < unit*0.03 ? 1 : Math.max(0, Math.min(1, 0.15 + 0.85*side*1.1 + (wob(a)-0.5)*0.9));
      if(partial){ const da=Math.abs(((a-spanA+Math.PI*3)%(Math.PI*2))-Math.PI); along*=Math.max(0, Math.min(1, (spanW/2 - da)*3)); }
      const s=(r - (Rw - bw))/bw;
      if(along<=0.01 && s>=0) continue;
      let v=0;
      if(s>=0 && s<=1){
        v = 0.32 + 0.6*s*s;
        v += 0.7*Math.exp(-Math.pow((s-0.97)/0.035, 2));
        v += 0.18*Math.exp(-Math.pow((s-0.04)/0.04, 2));
      } else if(s>1){
        v = 0.75*Math.exp(-Math.pow((s-1)/0.03, 2));
      } else if(s<0 && r<Rw-bw){

        v = (fill || spill*0.10)*(0.6 + 0.8*mottle(x/ww+3.1, y/wh+1.7)) * (fill ? 1 : Math.min(1, -s*4));
      }
      const k=y*ww+x;

      D[k]=Math.min(1.25, D[k] + v*(s<0 ? 1 : along)*heavy*1.55);
    }
  };
  const nPlaced=Math.max(1, Math.round((1+Math.random()*1.4)*amt));
  for(let k=0;k<nPlaced;k++){
    const R=unit*(0.11+Math.random()*0.07)*zoom, bw=R*(0.06+Math.random()*0.07);
    const cx=ww*(0.15+Math.random()*0.7), cy=wh*(0.15+Math.random()*0.7), pool=Math.random()*6.28, heavy=0.75+Math.random()*0.4;
    ring(cx, cy, R, bw, heavy, pool, false);

    if(Math.random()<0.45){ const a=Math.random()*6.28, d=R*(0.08+Math.random()*0.3);
      ring(cx+Math.cos(a)*d, cy+Math.sin(a)*d, R*(0.97+Math.random()*0.05), bw*(0.7+Math.random()*0.5), heavy*(0.35+Math.random()*0.3), pool+(Math.random()-0.5), true); }

    const drips=Math.round(spill*(1+Math.random()*4));
    for(let q=0;q<drips;q++){
      const a=Math.random()*6.28, d=R*(1.02+Math.random()*0.45), r=unit*(0.004+Math.random()*0.012)*zoom;
      ring(cx+Math.cos(a)*d, cy+Math.sin(a)*d, r, r*0.35, heavy*(0.5+Math.random()*0.4), Math.random()*6.28, false, 0.45);
    }
  }

  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){ const k=y*ww+x; if(D[k]>0) D[k]*=0.72 + 0.4*mottle(x/ww,y/wh) + 0.18*(fibre(x/ww,y/wh)-0.5); }



  const Hf=smoothField(ww, wh, Math.max(2, Math.round(unit/120)), (u, v) => Math.min(1, D[Math.min(wh-1, Math.round(v*(wh-1)))*ww + Math.min(ww-1, Math.round(u*(ww-1)))]));
  for(let i=0;i<Hf.length;i++) Hf[i]*=Math.max(0.25, unit*0.0007);
  const L=lightHeights(Hf, ww, wh, { light, relief:1, gloss:0.7, shadow:0, ao:0, ambient:0.6 });
  const fs=L.flat ? lightHeights(new Float32Array(1), 1, 1, { light, relief:1, gloss:0.7, shadow:0, ao:0, ambient:0.6 }).spec[0] : 0;


  const deep=[t.r*0.55, t.g*0.45, t.b*0.38];
  return paintLit(w,h,div,ww,wh, i => {
    const dn=D[i];
    if(dn<0.003) return [128,128,128];
    const a=Math.min(1, dn), b=Math.max(0, Math.min(1, (dn-0.75)/0.45));
    const sh=Math.max(0, L.spec[i]-fs)*Math.min(1, dn)*60;
    const col=c=>{ const base=[t.r,t.g,t.b][c], dp=deep[c];

      return 128 + ((base + (dp-base)*b) - 128)*a + sh*litS(M3,c, L, i) + (GL ? 255*[GL.r,GL.g,GL.b][c]*b*a*0.8 : 0); };
    return [clamp255(col(0)), clamp255(col(1)), clamp255(col(2))];
  });
}





























function genWater(w,h,amt,zoom,light,form,haze,murk,tilt,M3,cam){
  amt=(amt==null?0.35:amt); zoom=(zoom==null?1:zoom);
  const turb=Math.max(0,Math.min(1,amt)), depth=Math.max(0,Math.min(1, form==null ? 0.35 : form));
  const hz=Math.max(0,Math.min(1, haze==null ? 0.1 : haze)), mk=Math.max(0,Math.min(1, murk==null ? 0 : murk));
  const tl=Math.max(0,Math.min(1, tilt==null ? 0 : tilt));
  const div=tl > 0.001 ? canonDiv(3) : canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);
  const la=((light==null?315:light)-90)*Math.PI/180, SX=Math.cos(la), SY=Math.sin(la);
  const ltilt=Math.min(1, Math.hypot(lightVec(light).lx, lightVec(light).ly));

  const wind=Math.random()*Math.PI*2, waves=[];
  const nw=7+Math.round(turb*7);
  for(let k=0;k<nw;k++){
    const f=k/(nw-1);
    const lam=Math.max(unit*0.025, unit*0.22*zoom*Math.pow(0.55, f*(1.5+turb*2)));
    const dir=wind+(Math.random()-0.5)*(0.6+turb*1.8);
    waves.push({ kx:Math.cos(dir)*6.283/lam, ky:Math.sin(dir)*6.283/lam, a:lam*(0.03+0.05*turb)*(1-0.4*f), ph:Math.random()*6.283 });
  }
  const KINDS=['koi','stream','well'], kind=KINDS[Math.floor(Math.random()*KINDS.length)];

  const F=obliqueFrame(ww, wh, tl*0.8, unit*0.01, cam), DW=F.GW, DH=F.GH;
  const floor=unit*(0.03+depth*0.3), bend=floor*(1-1/1.33);
  const ox=-SX*ltilt*floor*0.35, oy=-SY*ltilt*floor*0.35;
  const M=Math.ceil(Math.abs(ox)+Math.abs(oy)+bend*0.8+6), PW=DW+2*M, PH=DH+2*M, PN=PW*PH;



  const GX0=(F.flat ? ww/2 : F.gcx)+M, GZ0=(F.flat ? wh/2 : F.gcz)+M, LW=4*Math.max(ww,wh);
  const worldX=()=>GX0+(Math.random()*2-1)*LW, worldY=()=>GZ0+(Math.random()*2-1)*LW;
  const H=smoothField(PW,PH,2,(u,v)=>{ const x=u*PW-GX0, y=v*PH-GZ0; let s=0;
    for(const q of waves){ const p=q.kx*x+q.ky*y+q.ph; s+=q.a*(Math.sin(p) + 0.35*turb*Math.sin(2*p+1)); } return s; });
  const GX=new Float32Array(PN), GY=new Float32Array(PN);
  for(let y=0;y<PH;y++) for(let x=0;x<PW;x++){ const i=y*PW+x;
    GX[i]=(H[y*PW+Math.min(PW-1,x+1)]-H[y*PW+Math.max(0,x-1)])*0.5; GY[i]=(H[Math.min(PH-1,y+1)*PW+x]-H[Math.max(0,y-1)*PW+x])*0.5; }

  const C=new Float32Array(PN);
  for(let y=0;y<PH;y++) for(let x=0;x<PW;x++){ const i=y*PW+x;
    const fx=x+ox-GX[i]*bend, fy=y+oy-GY[i]*bend;
    if(!(fx>=0 && fy>=0 && fx<PW-1 && fy<PH-1)) continue;
    const x0=fx|0, y0=fy|0, tx=fx-x0, ty=fy-y0, k=y0*PW+x0;
    C[k]+=(1-tx)*(1-ty); C[k+1]+=tx*(1-ty); C[k+PW]+=(1-tx)*ty; C[k+PW+1]+=tx*ty; }
  const cl=(v,n)=>v<0?0:v>=n?n-1:v;
  const boxBlur=(A, R, passes)=>{ if(R<1) return; const tmp=new Float32Array(PN);
    for(let pass=0;pass<passes;pass++){
      for(let y=0;y<PH;y++){ const r=y*PW; let s=0; for(let x=-R;x<=R;x++) s+=A[r+cl(x,PW)];
        for(let x=0;x<PW;x++){ tmp[r+x]=s/(2*R+1); s+=A[r+cl(x+R+1,PW)]-A[r+cl(x-R,PW)]; } }
      for(let x=0;x<PW;x++){ let s=0; for(let y=-R;y<=R;y++) s+=tmp[cl(y,PH)*PW+x];
        for(let y=0;y<PH;y++){ A[y*PW+x]=s/(2*R+1); s+=tmp[cl(y+R+1,PH)*PW+x]-tmp[cl(y-R,PH)*PW+x]; } } } };

  boxBlur(C, Math.round(1 + depth*depth*unit*0.004 + hz*unit*0.008), 2);


  const area=(2*LW)*(2*LW)/(ww*wh);
  const FL=new Float32Array(PN), FA=new Float32Array(PN);
  const OB=new Float32Array(PN), OT=new Float32Array(PN), OZ=new Float32Array(PN).fill(1);
  const LF=new Float32Array(PN), LT=new Float32Array(PN);
  const SH=new Float32Array(PN);
  const ellipse=(cx, cy, rx, ry, ang, fn)=>{ const R=Math.max(rx,ry)+2, ca=Math.cos(ang), sa=Math.sin(ang);
    for(let y=Math.max(0,Math.floor(cy-R)); y<=Math.min(PH-1,Math.ceil(cy+R)); y++) for(let x=Math.max(0,Math.floor(cx-R)); x<=Math.min(PW-1,Math.ceil(cx+R)); x++){
      const dx=x-cx, dy=y-cy, u=(dx*ca+dy*sa)/rx, v=(-dx*sa+dy*ca)/ry; fn(y*PW+x, u, v, u*u+v*v); } };
  const shadowAt=(cx, cy, z)=>{ const off=(1-z)*floor*(0.3+0.9*ltilt); return [cx-SX*off, cy-SY*off]; };

  const stoneN=Math.round((kind==='stream' ? 70 : kind==='well' ? 26 : 14)*area);
  for(let k=0;k<stoneN;k++){
    const r=unit*(kind==='stream' ? 0.025+Math.random()*0.05 : 0.02+Math.random()*0.035), x=worldX(), y=worldY(), ang=Math.random()*Math.PI, tone=(Math.random()-0.5)*0.5;
    ellipse(x, y, r*(1+Math.random()*0.5), r, ang, (i,u,v,q)=>{ if(q>=1) { if(q<1.5) FL[i]=Math.min(FL[i], -0.35*(1.5-q)); return; }
      const nz=Math.sqrt(1-q), nx=u, ny=v, ca=Math.cos(ang), sa=Math.sin(ang), wx=nx*ca-ny*sa, wy=nx*sa+ny*ca;
      FL[i]=Math.max(FL[i], (-(wx*SX+wy*SY)*0.8 + nz*0.4) - 0.2); FA[i]=tone; });
  }

  if(kind==='well'){ const n=Math.round((18+Math.random()*16)*area);
    for(let k=0;k<n;k++){ const r=unit*(0.02+Math.random()*0.012), x=worldX(), y=worldY(), ang=Math.random()*Math.PI, squash=0.35+Math.random()*0.65;
      ellipse(x, y, r, r*squash, ang, (i,u,v,q)=>{ if(q>=1) return; const rim=q>0.72 ? 0.5 : 0; FL[i]=0.9 - rim + Math.sin(u*9)*0.08; FA[i]=0.55; }); } }

  if(kind!=='well'){ const n=Math.round((kind==='stream' ? 10 : 5)*area);
    for(let k=0;k<n;k++){ let x=worldX(), y=worldY(); const len=unit*(0.12+Math.random()*0.25), ph=Math.random()*6.28, ang=Math.random()*Math.PI*2, wdt=unit*0.006;
      for(let t=0;t<1;t+=0.01){ const px=x+Math.cos(ang)*len*t + Math.sin(t*6+ph)*unit*0.02*t, py=y+Math.sin(ang)*len*t + Math.cos(t*5+ph)*unit*0.02*t, z=1-t*0.55;
        ellipse(px, py, wdt*(1.2-t), wdt*(1.2-t), 0, (i,u,v,q)=>{ if(q<1 && z<OZ[i]+0.02){ OB[i]=Math.max(OB[i], 0.75*(1-q)); OT[i]=0.55; OZ[i]=z; } }); } } }

  const fishN=Math.round((kind==='koi' ? 5+Math.random()*4 : kind==='stream' ? 10+Math.random()*10 : 1)*area);
  for(let k=0;k<fishN;k++){
    const Lf=unit*(kind==='koi' ? 0.11+Math.random()*0.07 : kind==='stream' ? 0.03+Math.random()*0.02 : 0.08);
    const x=worldX(), y=worldY(), hd=kind==='stream' ? wind+(Math.random()-0.5)*0.6 : Math.random()*Math.PI*2, bendF=(Math.random()-0.5)*0.6;
    const z=0.15+Math.random()*0.6, tone=kind==='koi' ? (Math.random()<0.55 ? 1.85 : Math.random()<0.5 ? 0.3 : 1.45) : 0.32;
    const pat=Math.random()*6.28, ca=Math.cos(hd), sa=Math.sin(hd), R=Lf*0.8;
    const [sxx, syy]=shadowAt(x, y, z);
    for(let yy=Math.max(0,Math.floor(Math.min(y,syy)-R)); yy<=Math.min(PH-1,Math.ceil(Math.max(y,syy)+R)); yy++) for(let xx=Math.max(0,Math.floor(Math.min(x,sxx)-R)); xx<=Math.min(PW-1,Math.ceil(Math.max(x,sxx)+R)); xx++){
      const body=(px, py)=>{ const dx=px, dy=py, u=(dx*ca+dy*sa)/Lf, v0=(-dx*sa+dy*ca)/Lf;
        const v=v0 - bendF*Math.sin((u+0.5)*Math.PI)*0.12;
        if(u>-0.5 && u<0.5){ const half=0.2*Math.pow(Math.sin((u+0.5)*Math.PI), 0.75)*(u<0 ? 0.75+0.25*(u+0.5)*2 : 1); return Math.abs(v)<half ? 1-Math.pow(Math.abs(v)/half, 4) : 0; }
        if(u<=-0.5 && u>-0.78){ const s=(-0.5-u)/0.28, half=0.04+s*0.16; return (Math.abs(v)<half && Math.abs(v)>s*0.07) ? 0.85 : 0; }
        return 0; };
      const i=yy*PW+xx, b=body(xx-x, yy-y);
      if(b>0 && z<OZ[i]+0.02){ OB[i]=Math.max(OB[i], b); OZ[i]=Math.min(OZ[i], z);

        OT[i]=kind==='koi' && tone>1 ? tone - 0.9*Math.max(0, Math.sin((xx*ca+yy*sa)/Lf*7+pat)) * (tone>1.4 ? 1 : 0.4) : tone; }
      const sb=body(xx-sxx, yy-syy); if(sb>0) SH[i]=Math.max(SH[i], sb*0.75*(1-z*0.4));
    }
  }

  const leafN=kind==='koi' ? Math.round((2+Math.random()*4)*area) : Math.round((Math.random()<0.6 ? 1 : 0)*area + (kind==='stream' ? 1 : 0));
  for(let k=0;k<leafN;k++){
    const pad=kind==='koi', r=unit*(pad ? 0.05+Math.random()*0.05 : 0.025+Math.random()*0.02), x=worldX(), y=worldY(), ang=Math.random()*Math.PI*2, tone=pad ? 1.05+Math.random()*0.3 : 0.55+Math.random()*0.7;
    const [sxx, syy]=shadowAt(x, y, 0);
    const shapeF=(u,v,q)=>{ if(pad){ const a=Math.atan2(v,u); return q<1 && !(Math.abs(a)<0.22 && q>0.02); }
      return Math.abs(v) < 0.42*Math.pow(Math.max(0, 1-u*u), 0.9); };
    ellipse(x, y, r, pad ? r : r*0.9, ang, (i,u,v,q)=>{ if(shapeF(u,v,q)){ LF[i]=1; LT[i]=tone*(1 - (pad ? 0.12*Math.abs(Math.sin(Math.atan2(v,u)*9)) : 0.25*Math.exp(-((v/0.04)**2)))); } });
    ellipse(sxx, syy, r, pad ? r : r*0.9, ang, (i,u,v,q)=>{ if(shapeF(u,v,q)) SH[i]=Math.max(SH[i], 0.85); });
  }

  boxBlur(SH, Math.round(1 + floor*0.06), 2);
  const fb=Math.round(depth*unit*0.004 + hz*unit*0.004); if(fb>0){ boxBlur(FL, fb, 1); boxBlur(FA, fb, 1); }
  boxBlur(OB, Math.max(1, Math.round(hz*unit*0.004 + depth*unit*0.002)), 1);


  const elev=(90-ltilt*78)*Math.PI/180, Lx=SX*Math.cos(elev), Ly=SY*Math.cos(elev), Lz=Math.sin(elev);
  const hx=Lx, hy=Ly, hzv=Lz+1, hl=Math.hypot(hx,hy,hzv);
  const floorVis=1-0.75*depth, absorb=1-0.6*mk, veil=hz*0.55, waterTone=128 - mk*38 + hz*14;
  const DN=DW*DH, RGB=new Float32Array(DN*3), HS=new Float32Array(DN);
  const samp=(A, fx, fy)=>{ fx=Math.max(0,Math.min(PW-1.001,fx)); fy=Math.max(0,Math.min(PH-1.001,fy)); const x0=fx|0, y0=fy|0, tx=fx-x0, ty=fy-y0, k=y0*PW+x0;
    return (A[k]*(1-tx)+A[k+1]*tx)*(1-ty)+(A[k+PW]*(1-tx)+A[k+PW+1]*tx)*ty; };
  for(let i=0;i<DN;i++){
    const X=(i%DW)+M, Y=((i/DW)|0)+M, P=Y*PW+X;
    HS[i]=H[P];
    const nx=-GX[P]*3, ny=-GY[P]*3, nl=Math.hypot(nx,ny,1), nh=Math.max(0,(nx*hx+ny*hy+hzv)/(nl*hl));
    const glint=Math.pow(nh, 400)*(1-0.6*hz)*(1-0.5*mk)*0.85;

    const fx=X-GX[P]*bend*1.6, fy=Y-GY[P]*bend*1.6;
    const caus=(samp(C,fx,fy)-1)*0.9*floorVis*absorb*(1-veil), sh=samp(SH,fx,fy)*floorVis*absorb;
    const trough=Math.min(0, H[P])/(unit*0.02);
    let v=128 - 16*depth + (caus*52)*(1-0.85*sh) - sh*40 + trough*6*(1-veil) + (samp(FL,fx,fy)*78 + samp(FA,fx,fy)*48)*floorVis*absorb*(1-veil) - mk*38 + hz*14;

    const z=samp(OZ,X,Y), zx=X-GX[P]*bend*1.6*z, zy=Y-GY[P]*bend*1.6*z, ob=samp(OB,zx,zy);
    if(ob>0.01){ const ot=samp(OT,zx,zy), fade=Math.min(0.8, z*depth*0.7 + mk*0.5*z + veil*0.4);
      const sv=(128*ot + caus*30*(1-z)) * (1-fade) + waterTone*fade; v=v*(1-ob) + sv*ob; }

    const lf=samp(LF,X,Y); let g=glint;
    if(lf>0.01){ const shade=0.9 + 0.2*(-(GX[P]*SX + GY[P]*SY))*3; v=v*(1-lf) + 128*samp(LT,X,Y)*shade*lf; g*=1-lf*0.7; }
    for(let c=0;c<3;c++){
      const shd = M3 && trough<0 ? trough*6*(M3.sh[c]-1)*0.8 : 0;
      RGB[i*3+c]=clamp255(v + shd + g*170*(M3 ? M3.hi[c] : 1));
    }
  }
  let OUT=RGB;
  if(!F.flat){

    const sky=Math.min(255, 128 + 52 + hz*20);

    OUT=obliqueRender(F, HS, RGB, { fog:[sky, sky, sky], fogK: tl > 0.001 ? 0.2 + 0.25*tl : 0 });
    if(tl > 0.001) for(let y=0;y<wh;y++){
      const dy=-F.Df*F.sp - F.cp*(y - wh/2), dz=-F.Df*F.cp + F.sp*(y - wh/2), cosT=-dy/Math.hypot(dy, dz);
      const fr=Math.min(0.75, 0.04 + 1.2*Math.pow(1 - cosT, 2.2));
      for(let x=0;x<ww;x++){ const k=(y*ww+x)*3; for(let c=0;c<3;c++) OUT[k+c]=OUT[k+c]*(1-fr) + sky*fr; }
    }
  }
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sctx=small.getContext('2d', CPU), img=sctx.createImageData(ww,wh), d=img.data;
  for(let i=0;i<ww*wh;i++){ const q=i*4; d[q]=OUT[i*3]; d[q+1]=OUT[i*3+1]; d[q+2]=OUT[i*3+2]; d[q+3]=255; }
  sctx.putImageData(img,0,0);
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU); ctx.imageSmoothingEnabled=true; ctx.drawImage(small,0,0,w,h);

  if(mk>0.02){
    const n=Math.round(canonArea(w,h)/(3072*3072)*1800*mk);
    for(let k=0;k<n;k++){ const x=Math.random()*w, y=Math.random()*h, near=Math.random()<0.2, r=cpx(near ? 2+Math.random()*5 : 0.6+Math.random()*1.4);
      ctx.fillStyle=`rgba(40,36,30,${near ? 0.12 : 0.35})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  }
  return c;
}












function genGlassRain(w,h,amt,zoom,light,form,M3,env,see=false){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const mist=Math.max(0,Math.min(1, form==null ? 0.3 : form));
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;
  const H=new Float32Array(N);













  const S0=scaleNow(), sw=w/S0/2, sh=h/S0/2, su=Math.min(sw,sh), f2g=ww/sw;

  const CELL=Math.max(4, su*0.03*zoom);
  const D=[];
  const ST=[];
  const nBig=Math.round((90+Math.random()*40)*amt);
  for(let k=0;k<nBig;k++){
    const r=su*(0.003 + 0.04*Math.pow(Math.random(), 3))*zoom;
    D.push({ x:Math.random()*sw, y:Math.random()*sh*1.05 - sh*0.05, r, vx:(Math.random()-0.5)*0.6, vy:0, crit:su*0.024*zoom*(0.7+Math.random()*0.8), wob:Math.random()*6.28, alive:true, moved:0, stuck:false });
  }
  const nSmall=Math.round(nBig*7);
  for(let k=0;k<nSmall;k++) ST.push({ x:Math.random()*sw, y:Math.random()*sh, r:su*(0.0012 + 0.0042*Math.pow(Math.random(), 2))*zoom, alive:true });
  const PATHS=[];
  const TRAIL=[];
  const grid=new Map(), key=(cx,cy)=>cx*100003+cy;
  const gridOf=(arr)=>{ grid.clear(); arr.forEach((o,i)=>{ if(!o.alive) return; const k=key(Math.floor(o.x/CELL), Math.floor(o.y/CELL)); let g=grid.get(k); if(!g){ g=[]; grid.set(k,g); } g.push(i); }); };
  const near=(x,y,rad,fn)=>{ const c0=Math.floor((x-rad)/CELL), c1=Math.floor((x+rad)/CELL), r0=Math.floor((y-rad)/CELL), r1=Math.floor((y+rad)/CELL);
    for(let cy=r0;cy<=r1;cy++) for(let cx=c0;cx<=c1;cx++){ const g=grid.get(key(cx,cy)); if(g) for(const i of g) fn(i); } };
  const STEPS=180;

  const sgrid=new Map(); ST.forEach((o,i)=>{ const k=key(Math.floor(o.x/CELL), Math.floor(o.y/CELL)); let g=sgrid.get(k); if(!g){ g=[]; sgrid.set(k,g); } g.push(i); });
  const nearS=(x,y,rad,fn)=>{ const c0=Math.floor((x-rad)/CELL), c1=Math.floor((x+rad)/CELL), r0=Math.floor((y-rad)/CELL), r1=Math.floor((y+rad)/CELL);
    for(let cy=r0;cy<=r1;cy++) for(let cx=c0;cx<=c1;cx++){ const g=sgrid.get(key(cx,cy)); if(g) for(const i of g) fn(i); } };
  for(let step=0;step<STEPS;step++){
    gridOf(D);
    for(let i=0;i<D.length;i++){
      const d=D[i]; if(!d.alive) continue;


      if(!d.stuck && d.r>d.crit*(d.vy>0 ? 0.8 : 1)){ d.vy=Math.min(su*0.0075, d.vy + su*0.0006*(d.r/d.crit)); if(Math.random()<0.006) d.stuck=true; }
      else d.vy*=0.5;
      if(d.vy<su*0.00008){ d.vy=0; continue; }

      d.vx = d.vx*0.9 + (Math.random()-0.5)*su*0.0032;
      if(Math.random()<0.02) d.vx += (Math.random()-0.5)*su*0.01;
      const ox=d.x, oy=d.y;
      d.x += d.vx; d.y += d.vy; d.moved += d.vy;
      PATHS.push([ox, oy, d.x, d.y, d.r*0.85]);

      if(d.moved > d.r*(0.7 + Math.random()*1.4)){ d.moved=0;
        const rt=d.r*(0.12 + Math.random()*0.22); TRAIL.push({ x:ox + (Math.random()-0.5)*d.r*0.4, y:oy - d.r*0.5, r:rt });
        d.r=Math.sqrt(Math.max(d.r*d.r*0.5, d.r*d.r - rt*rt*1.4)); }

      nearS(d.x, d.y, d.r*1.2, j=>{ const s2=ST[j]; if(!s2.alive) return; if(Math.hypot(s2.x-d.x, s2.y-d.y) < d.r + s2.r){ s2.alive=false; d.r=Math.sqrt(d.r*d.r + s2.r*s2.r*0.8); } });

      near(d.x, d.y, d.r*2.4, j=>{ if(j===i) return; const e=D[j]; if(!e.alive) return;
        if(Math.hypot(e.x-d.x, e.y-d.y) < (d.r + e.r)*0.82){
          const big=d.r>=e.r ? d : e, sml=big===d ? e : d, m1=big.r*big.r, m2=sml.r*sml.r;
          big.x=(big.x*m1 + sml.x*m2)/(m1+m2); big.y=(big.y*m1 + sml.y*m2)/(m1+m2);
          big.r=Math.sqrt(m1+m2); big.vy=Math.max(big.vy, sml.vy); big.stuck=false; sml.alive=false; } });
      if(d.y - d.r > sh*1.02) d.alive=false;
    }
  }

  if(f2g!==1){
    for(const o of D){ o.x*=f2g; o.y*=f2g; o.r*=f2g; o.vy*=f2g; }
    for(const o of ST){ o.x*=f2g; o.y*=f2g; o.r*=f2g; }
    for(const o of TRAIL){ o.x*=f2g; o.y*=f2g; o.r*=f2g; }
    for(const p of PATHS){ p[0]*=f2g; p[1]*=f2g; p[2]*=f2g; p[3]*=f2g; p[4]*=f2g; }
  }

  const WIPE=new Uint8Array(N);
  for(const [x0,y0,x1,y1,wd] of PATHS){
    const L2=Math.hypot(x1-x0, y1-y0), n=Math.max(1, Math.ceil(L2)), rad=wd*0.5;
    for(let k=0;k<=n;k++){ const cx=x0+(x1-x0)*k/n, cy=y0+(y1-y0)*k/n;
      const xa=Math.max(0,Math.floor(cx-rad)), xb=Math.min(ww-1,Math.ceil(cx+rad)), ya=Math.max(0,Math.floor(cy-rad)), yb=Math.min(wh-1,Math.ceil(cy+rad));
      for(let y=ya;y<=yb;y++) for(let x=xa;x<=xb;x++) if((x-cx)*(x-cx)+(y-cy)*(y-cy) <= rad*rad) WIPE[y*ww+x]=1; }
  }




  const F=new Float32Array(N), FR=new Float32Array(N), REACH=1.55, T=Math.pow(1 - 1/(REACH*REACH), 3);
  const blob=(cx, cy, r, vy, ph)=>{
    const stretch=1 + Math.min(0.9, vy/(r*0.55+1e-6)*0.9);
    const x0=Math.max(0,Math.floor(cx-r*REACH*1.1)), x1=Math.min(ww-1,Math.ceil(cx+r*REACH*1.1));
    const y0=Math.max(0,Math.floor(cy-r*REACH*stretch*1.2)), y1=Math.min(wh-1,Math.ceil(cy+r*REACH*1.15));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      const dx=x-cx, dyr=y-cy;

      const dy=dyr<0 ? dyr/stretch : dyr/(1 + 0.12*Math.min(1, r/(unit*0.02)));
      const a=Math.atan2(dy,dx), wob=1 + 0.07*Math.sin(a*3+ph) + 0.04*Math.sin(a*5+ph*1.7);
      const q=Math.hypot(dx,dy)/(r*REACH*wob); if(q>=1) continue;
      const g=Math.pow(1-q*q, 3), i=y*ww+x; F[i]+=g; FR[i]+=g*r;
    }
  };
  for(const d of D) if(d.alive) blob(d.x, d.y, d.r, d.vy, d.wob);
  for(const t of TRAIL) blob(t.x, t.y, t.r, 0, t.x*0.37);
  for(const o of ST) if(o.alive) blob(o.x, o.y, o.r, 0, o.y*0.29);
  for(let i=0;i<N;i++){ const f=F[i]; if(f<=T) continue; const rl=FR[i]/f; H[i]=rl*0.5*Math.pow(Math.min(1,(f-T)/(1-T)), 0.55); }


  const fine=Math.round(canonArea(w,h)/1800*mist/4);
  for(let k=0;k<fine;k++){
    const cx=Math.random()*ww, cy=Math.random()*wh, r=Math.max(0.6*f2g, unit*(0.0012+Math.random()*0.0025));
    const ci=Math.min(wh-1,Math.floor(cy))*ww+Math.min(ww-1,Math.floor(cx)); if(WIPE[ci]) continue;
    const x0=Math.max(0,Math.floor(cx-r)), x1=Math.min(ww-1,Math.ceil(cx+r)), y0=Math.max(0,Math.floor(cy-r)), y1=Math.min(wh-1,Math.ceil(cy+r));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const q=Math.hypot(x-cx,y-cy)/r; if(q>=1) continue; const hgt=r*0.5*Math.pow(1-q*q,0.55), i=y*ww+x; if(hgt>H[i]) H[i]=hgt; }
  }




  const cols=(env && env.length ? env : ['#6A7C96','#2A3140']).map(c=>parseHex(c));
  const mixc=(a,b,t)=>({ r:a.r+(b.r-a.r)*t, g:a.g+(b.g-a.g)*t, b:a.b+(b.b-a.b)*t });
  const EW=96, EH=96, E=new Float32Array(EW*EH*3), horizon=0.5+Math.random()*0.15;
  const sky0=mixc(cols[0], {r:255,g:255,b:255}, 0.3), sky1=mixc(cols[Math.min(1,cols.length-1)], {r:255,g:255,b:255}, 0.12);
  const land=mixc(cols[cols.length-1], {r:0,g:0,b:0}, 0.35);
  const ph=[Math.random()*6,Math.random()*6,Math.random()*6], city=Math.random()<0.5;
  for(let y=0;y<EH;y++) for(let x=0;x<EW;x++){
    const u=x/EW, v=y/EH;

    const sk = city ? 0.06*(Math.floor(Math.abs(Math.sin(u*9+ph[0]))*4)/4) + 0.02*Math.sin(u*31+ph[1])
                    : 0.05*(0.5+0.5*Math.sin(u*7+ph[0])) + 0.025*Math.sin(u*23+ph[1]) + 0.012*Math.sin(u*61+ph[2]);
    let c = v < horizon - sk ? mixc(sky0, sky1, v/(horizon)) : mixc(land, mixc(land,{r:0,g:0,b:0},0.4), (v-horizon)/(1-horizon));
    const k=(y*EW+x)*3; E[k]=c.r; E[k+1]=c.g; E[k+2]=c.b;
  }

  const nl=city ? 18 : 6;
  for(let q=0;q<nl;q++){ const lx=Math.floor(Math.random()*EW), ly=Math.floor((horizon - Math.random()*0.04)*EH), lc=mixc(cols[q%cols.length], {r:255,g:240,b:200}, 0.6);
    for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const xx=lx+dx, yy=ly+dy; if(xx<0||yy<0||xx>=EW||yy>=EH) continue; const k=(yy*EW+xx)*3; E[k]=lc.r; E[k+1]=lc.g; E[k+2]=lc.b; } }

  const tmp=new Float32Array(EW*EH*3), R=1;
  for(let pass=0;pass<2;pass++){
    for(let y=0;y<EH;y++) for(let x=0;x<EW;x++) for(let ch=0;ch<3;ch++){ let s=0,n2=0; for(let d=-R;d<=R;d++){ const xx=Math.min(EW-1,Math.max(0,x+d)); s+=E[(y*EW+xx)*3+ch]; n2++; } tmp[(y*EW+x)*3+ch]=s/n2; }
    for(let y=0;y<EH;y++) for(let x=0;x<EW;x++) for(let ch=0;ch<3;ch++){ let s=0,n2=0; for(let d=-R;d<=R;d++){ const yy=Math.min(EH-1,Math.max(0,y+d)); s+=tmp[(yy*EW+x)*3+ch]; n2++; } E[(y*EW+x)*3+ch]=s/n2; }
  }
  const envAt=(u,v,ch)=>{ u=Math.max(0,Math.min(0.999,u))*(EW-1); v=Math.max(0,Math.min(0.999,v))*(EH-1); const x0=u|0, y0=v|0, tx=u-x0, ty=v-y0, k=(y0*EW+x0)*3+ch;
    return (E[k]*(1-tx)+E[k+3]*tx)*(1-ty) + (E[k+EW*3]*(1-tx)+E[k+EW*3+3]*tx)*ty; };
  const L=lightHeights(H, ww, wh, { light, relief:1.6, gloss:0.95, shadow:0.25, ao:0, ambient:0.55 });
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sctx=small.getContext('2d', CPU), img=sctx.createImageData(ww,wh), d=img.data;
  const fog={r:236,g:238,b:240};


  const DX=new Float32Array(ww*wh), DY=new Float32Array(ww*wh), LK=-Math.min(ww,wh)*0.09;
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    const i=y*ww+x, q=i*4, hv=H[i];
    if(hv<=0){

      d[q]=fog.r; d[q+1]=fog.g; d[q+2]=fog.b; d[q+3]=WIPE[i] ? 0 : Math.round(255*mist*0.28); continue;
    }
    const gx=(H[y*ww+Math.min(ww-1,x+1)]-H[y*ww+Math.max(0,x-1)])*0.5, gy=(H[Math.min(wh-1,y+1)*ww+x]-H[Math.max(0,y-1)*ww+x])*0.5;


    const nz=1/Math.sqrt(1+gx*gx+gy*gy), u=x/ww, v=0.3 + 0.3*(y/wh); DX[i]=gx*LK; DY[i]=gy*LK;


    const K=0.45;
    const rr=envAt(u+gx*K*0.96, v+gy*K*0.96, 0), gg=envAt(u+gx*K, v+gy*K, 1), bb=envAt(u+gx*K*1.05, v+gy*K*1.05, 2);



    const size=Math.min(1, hv/(unit*0.004));
    const tilt=1-nz, rim=Math.min(1, Math.pow(tilt*2.2, 2))*size, fres=Math.min(1, Math.pow(tilt*2, 3))*0.45;
    const sp=L.spec[i]*255*1.2;
    const sky=[envAt(u,0.05,0), envAt(u,0.05,1), envAt(u,0.05,2)], ref=[rr,gg,bb];


    if(see){ const ra=Math.min(1, 0.22 + rim*0.85), ha=Math.min(1, sp/255*1.6 + fres*0.7), a=ra + ha*(1-ra), k=Math.min(1, hv/0.6);
      for(let c=0;c<3;c++){ const hi=Math.min(255, sky[c]*0.6 + 255*0.4)*(M3 ? M3.hi[c] : 1), dk=26*(M3 ? 0.6 + 0.4*M3.sh[c] : 1), val=(dk*ra*(1-ha) + hi*ha)/Math.max(1e-3, a); d[q+c]=val<0?0:val>255?255:val; }
      d[q+3]=Math.round(255*k*a); continue; }
    for(let c=0;c<3;c++){
      const sh=M3 ? M3.sh[c] : 1;
      let val=ref[c]*(1-rim*0.6*(2-sh)) + sky[c]*fres + sp*(M3 ? M3.hi[c] : 1);
      d[q+c]=val<0?0:val>255?255:val;
    }
    d[q+3]=Math.round(255*Math.min(1, hv/0.6));
  }

  sctx.putImageData(img,0,0);

  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d', CPU); ctx.imageSmoothingEnabled=true; ctx.drawImage(small,0,0,w,h);
  c.lens={ DX, DY, w:ww, h:wh, pxCell:w/ww };
  return c;
}




function paintLit(w, h, div, ww, wh, colour){
  const small = document.createElement('canvas'); small.width = ww; small.height = wh;
  const sctx = small.getContext('2d', CPU), img = sctx.createImageData(ww, wh), d = img.data;
  for(let i = 0; i < ww*wh; i++){ const c = colour(i); const k = i*4; d[k] = c[0]; d[k+1] = c[1]; d[k+2] = c[2]; d[k+3] = 255; }
  sctx.putImageData(img, 0, 0);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', CPU); ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, w, h);
  return c;
}
const clamp255 = v => v < 0 ? 0 : v > 255 ? 255 : v;


















function genDunes(w,h,amt,zoom,light,tint1,tint2,form,tilt,M3,GL,cam){
  amt=(amt==null?0.5:amt); zoom=(zoom==null?1:zoom);
  const swell=Math.max(0,Math.min(1, form==null ? 0.4 : form)), tl=Math.max(0, Math.min(1, tilt==null ? 0 : tilt));
  const sand=parseHex(tint1||'#D9B98C'), sun=parseHex(tint2||'#FFF1D8');

  const div=tl > 0.001 ? canonDiv(3) : canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);
  const lambda=Math.max(3, unit*0.032*zoom), wind=Math.random()*Math.PI, cw=Math.cos(wind), sw=Math.sin(wind);
  const KINDS=['transverse','barchanoid','linear'], kind=KINDS[Math.floor(Math.random()*KINDS.length)];
  const L0=unit*(0.42+Math.random()*0.25), duneH=swell*unit*0.16;
  const F=obliqueFrame(ww, wh, tl*0.85, duneH*1.2 + lambda*0.3, cam), GW=F.GW, GH=F.GH, N=GW*GH;

  const ox=F.flat ? 0 : F.gcx - ww/2, oz=F.flat ? 0 : F.gcz - wh/2;
  const fs=(n, oct) => { const f=fbmSampler(n, oct); return (x, y) => f((x - ox)/ww + 3, (y - oz)/wh + 3); };
  const warp=fs(2, 3), breakup=fs(6, 2), big=fs(1.2, 3), along=fs(3.5, 2), grainN=fs(40, 1), duneW=fs(0.9, 2);
  const lee=0.34 - 0.22*Math.min(1, amt), meander=1.35 - 0.85*Math.min(1, amt), crest=0.55 + 0.7*Math.min(1, amt);
  const st=Math.max(2, Math.round(lambda/3));
  const gridF=(step, fn) => { const cw2=Math.ceil(GW/step)+2, ch=Math.ceil(GH/step)+2, g=new Float32Array(cw2*ch);
    for(let j=0;j<ch;j++) for(let i=0;i<cw2;i++) g[j*cw2+i]=fn(i*step, j*step);
    const out=new Float32Array(N);
    for(let y=0;y<GH;y++){ const fy=y/step, j=Math.floor(fy), ty=fy-j; for(let x=0;x<GW;x++){ const fx=x/step, i=Math.floor(fx), tx=fx-i, k=j*cw2+i;
      out[y*GW+x]=(g[k]*(1-tx)+g[k+1]*tx)*(1-ty)+(g[k+cw2]*(1-tx)+g[k+cw2+1]*tx)*ty; } }
    return out; };
  const Wf=gridF(st, (x,y)=>(3.2*warp(x,y) + 0.9*breakup(x,y))*meander), Af=gridF(st, (x,y)=>breakup(x+37,y+11));

  const Bw=gridF(2, (x,y)=>(big(x,y)-0.5)*2.2), Al=gridF(2, (x,y)=>along(x,y)), Dv=gridF(3, (x,y)=>duneW(x,y));
  const H=new Float32Array(N), RIP=new Float32Array(N), CR=GL ? new Float32Array(N) : null, TR=new Float32Array(N);
  const soft=(e)=>e*e*(3-2*e);
  for(let y=0;y<GH;y++) for(let x=0;x<GW;x++){
    const i=y*GW+x;

    const acr=(x*cw + y*sw), alo=(-x*sw + y*cw);
    let D=0, windward=1, shadow=0;
    if(kind==='linear'){
      const ph=alo/(L0*0.8) + Bw[i]*0.8 + 0.3*Math.sin(acr/(L0*1.6)), t=ph-Math.floor(ph);
      const s2=1-Math.abs(t*2-1); D=Math.pow(s2, 1.6);
      windward=0.7; shadow=0;
    } else {
      const ph=acr/L0 + Bw[i], t=ph-Math.floor(ph), lf=0.22;
      if(t < 1-lf){ const e=t/(1-lf); D=1-(1-e)*(1-e); windward=1; shadow=0; }
      else { const e=(1-t)/lf; D=soft(e); windward=0.12; shadow=1-e; }

      if(t < 0.18) shadow=Math.max(shadow, 1 - t/0.18);
      if(kind==='barchanoid') D*=Math.max(0, Math.min(1, (Al[i]-0.28)*2.6));
    }
    D*=0.55 + 0.9*Dv[i];

    const rph=(x*cw + y*sw)/lambda + Wf[i], rt=rph-Math.floor(rph);
    const prof = rt < 1-lee ? rt/(1-lee) : (1-rt)/lee, sprof=soft(prof);
    const rip = windward*(1 - 0.85*shadow)*(0.5 + 0.6*Af[i]);
    RIP[i]=rip; TR[i]=(1-sprof)*rip;
    if(CR) CR[i]=Math.pow(sprof, 4)*rip;
    H[i] = D*duneH + sprof*lambda*0.1*crest*rip + (grainN(x,y)-0.5)*0.4;
  }
  const L=lightHeights(H, GW, GH, { light, relief:1, gloss:0.08, shadow:0.7, ao:0.2, ambient:0.42 });
  const RGB=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    const s=L.spec[i]*0.35, tone=1.05 - 0.09*TR[i], e=CR ? CR[i]*180 : 0;
    for(let c=0;c<3;c++){ const sc=c===0?sand.r:c===1?sand.g:sand.b, uc=c===0?sun.r:c===1?sun.g:sun.b, gc=GL ? (c===0?GL.r:c===1?GL.g:GL.b) : 0;
      RGB[i*3+c]=clamp255(sc*litK(L,i,0.42,M3,c)*tone + uc*s*litS(M3,c, L, i) + gc*e); }
  }
  let OUT=RGB;
  if(!F.flat){

    const fog=[sand.r*0.45+sun.r*0.55, sand.g*0.45+sun.g*0.55, sand.b*0.45+sun.b*0.55];
    OUT=obliqueRender(F, H, RGB, { fog, fogK: tl > 0.001 ? 0.3 + 0.4*tl : 0 });
  }
  return paintLit(w,h,div,ww,wh, i => [OUT[i*3], OUT[i*3+1], OUT[i*3+2]]);
}








function genKintsugi(w,h,amt,zoom,light,tint1,tint2,form,M3,GL){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const gloss=Math.max(0,Math.min(1, form==null ? 0.7 : form));
  const glaze=parseHex(tint1||'#E8E1D3'), gold=parseHex(tint2||'#D4AF37');
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);
  const cells=Math.max(3, Math.round(5*Math.sqrt(amt))), cs=unit/cells;
  const gx=Math.ceil(ww/cs)+2, gy=Math.ceil(wh/cs)+2, pts=new Float32Array(gx*gy*2), keep=new Float32Array(gx*gy);
  for(let j=0;j<gy;j++) for(let i=0;i<gx;i++){ const k=j*gx+i; pts[k*2]=(i-1+0.15+Math.random()*0.7)*cs; pts[k*2+1]=(j-1+0.15+Math.random()*0.7)*cs; keep[k]=Math.random(); }
  const warp=fbmSampler(3, 3), jag=fbmSampler(22, 2), glazeN=fbmSampler(8, 2);
  const seam=Math.max(0.8, unit*0.0026*zoom);
  const H=new Float32Array(ww*wh), G=new Float32Array(ww*wh);

  const st=Math.max(2, Math.round(unit/200));
  const WX=smoothField(ww,wh,st,(u,v)=>(warp(u,v)-0.5)*cs*0.55 + (jag(u,v)-0.5)*cs*0.16), WY=smoothField(ww,wh,st,(u,v)=>(warp(u+0.5,v+0.3)-0.5)*cs*0.55 + (jag(u+0.3,v+0.7)-0.5)*cs*0.16);
  const GZ=smoothField(ww,wh,st*2,(u,v)=>glazeN(u,v));
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    const px=x + WX[y*ww+x], py=y + WY[y*ww+x];
    const ci=Math.floor(px/cs)+1, cj=Math.floor(py/cs)+1;
    let d1=1e9, d2=1e9, k1=0, k2=0;
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){
      const i2=ci+di, j2=cj+dj; if(i2<0||j2<0||i2>=gx||j2>=gy) continue;
      const k=j2*gx+i2, d=Math.hypot(px-pts[k*2], py-pts[k*2+1]);
      if(d<d1){ d2=d1; k2=k1; d1=d; k1=k; } else if(d<d2){ d2=d; k2=k; }
    }

    const broken = ((keep[k1] + keep[k2]) % 1) < 0.72;
    const e=(d2-d1)*0.5, g = broken ? Math.max(0, 1 - e/seam) : 0;
    G[y*ww+x]=g;
    H[y*ww+x]=(GZ[y*ww+x]-0.5)*1.2 + Math.sqrt(g)*seam*0.9;
  }





  const shape=Math.random(), across=Math.random()<0.5, Rv=Math.max(ww,wh)*(0.5+Math.random()*0.3);
  const vcx=ww*(0.3+Math.random()*0.4), vcy=wh*(0.3+Math.random()*0.4), CN=new Float32Array(ww*wh*3);
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    let sx=0, sy=0;
    if(shape<0.65){ const d=((across ? y-vcy : x-vcx))/Rv; if(across) sy=d; else sx=d; }
    else { sx=(x-vcx)/Rv; sy=(y-vcy)/Rv; }
    const m=Math.hypot(sx,sy), lim=0.92; if(m>lim){ sx*=lim/m; sy*=lim/m; }
    const k=(y*ww+x)*3; CN[k]=sx; CN[k+1]=sy; CN[k+2]=Math.sqrt(Math.max(0.01, 1-sx*sx-sy*sy));
  }



  const GM=new Float32Array(ww*wh), gz=0.35 + gloss*0.6;
  for(let i=0;i<ww*wh;i++){ const g=Math.min(1, G[i]*1.6); GM[i]=gz*(1-g) + 0.93*g; }
  const L=lightHeights(H, ww, wh, { light, relief:1.2, gloss:gz, shadow:0.5, ao:0.3, ambient:0.66, normals:CN, glossMap:GM });
  return paintLit(w,h,div,ww,wh, i => {
    const k0=litK(L,i,0.66,M3,0), k1=litK(L,i,0.66,M3,1), k2=litK(L,i,0.66,M3,2), s=L.spec[i], g=Math.min(1, G[i]*1.6);
    const s0=s*litS(M3,0, L, i), s1=s*litS(M3,1, L, i), s2=s*litS(M3,2, L, i);
    const gc=[gold.r*(0.35+0.75*k0) + 255*s0*1.2, gold.g*(0.35+0.75*k1) + 235*s1*1.2, gold.b*(0.35+0.75*k2) + 170*s2*1.0];
    const cc=[glaze.r*k0*1.12 + 255*s0*gloss, glaze.g*k1*1.12 + 255*s1*gloss, glaze.b*k2*1.12 + 255*s2*gloss];

    if(GL){ const e=255*(g*0.9 + Math.min(1, G[i]*4)*(1-g)*0.25); gc[0]+=GL.r*e; gc[1]+=GL.g*e; gc[2]+=GL.b*e; cc[0]+=GL.r*e; cc[1]+=GL.g*e; cc[2]+=GL.b*e; }
    return [clamp255(cc[0]*(1-g) + gc[0]*g), clamp255(cc[1]*(1-g) + gc[1]*g), clamp255(cc[2]*(1-g) + gc[2]*g)];
  });
}







function genMoss(w,h,amt,zoom,light,tint1,tint2,form,tilt,M3,GL,cam){
  amt=(amt==null?0.45:amt); zoom=(zoom==null?1:zoom);
  const damp=Math.max(0,Math.min(1, form==null ? 0.3 : form)), tl=Math.max(0, Math.min(1, tilt || 0));
  const stone=parseHex(tint1||'#8A8579'), moss=parseHex(tint2||'#5F7E34');

  const div=tl > 0.001 ? canonDiv(3) : canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh);
  const F=obliqueFrame(ww, wh, tl*0.8, unit*0.07, cam), GW=F.GW, GH=F.GH, N=GW*GH;
  const ox=F.flat ? 0 : F.gcx - ww/2, oz=F.flat ? 0 : F.gcz - wh/2;
  const rock=fbmSampler(2.2/zoom, 5), ridge=fbmSampler(5/zoom, 3), growth=fbmSampler(4, 3), fibre=fbmSampler(48, 2);
  const H=new Float32Array(N), M=new Float32Array(N);
  const st=Math.max(2, Math.round(unit/220));
  const base=fieldOn(F, st, (u,v)=>{ const r=1-Math.abs(ridge(u,v)*2-1);
    return (rock(u,v)*0.75 + r*0.35)*unit*0.06; });
  const GR=fieldOn(F, st*2, (u,v)=>growth(u,v));
  const TIP=GL ? new Float32Array(N) : null;

  const at=(x,y)=>base[Math.min(GH-1,Math.max(0,y))*GW+Math.min(GW-1,Math.max(0,x))];
  const R=Math.max(2, Math.round(unit*0.02));
  for(let y=0;y<GH;y++) for(let x=0;x<GW;x++){
    const i=y*GW+x, hollow=(at(x-R,y)+at(x+R,y)+at(x,y-R)+at(x,y+R))/4 - base[i];
    const slope=Math.hypot(at(x+1,y)-at(x-1,y), at(x,y+1)-at(x,y-1));
    const want=GR[i] + hollow*0.12 - slope*0.08 + (amt - 0.5)*0.9;
    const m=Math.max(0, Math.min(1, (want - 0.42)*5));
    M[i]=m;
    const fb=fibre((x-ox)/ww,(y-oz)/wh);
    H[i]=base[i] + m*(1.5 + 2.2*fb);
    if(TIP) TIP[i]=m*Math.max(0, fb-0.45)*1.8;
  }


  const GMs=new Float32Array(N), sg=0.15 + damp*0.55, mgl=0.03 + damp*0.1;
  for(let i=0;i<N;i++) GMs[i]=sg*(1-M[i]) + mgl*M[i];
  const L=lightHeights(H, GW, GH, { light, relief:1, gloss:sg, shadow:0.7, ao:0.45, ambient:0.36, glossMap:GMs });
  const sd=1 - damp*0.35, mg=1 + damp*0.25, RGB=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    const k0=litK(L,i,0.36,M3,0), k1=litK(L,i,0.36,M3,1), k2=litK(L,i,0.36,M3,2), m=M[i], s=L.spec[i]*(1 - m*(1 - damp*0.6));
    const sc=[stone.r*sd*k0 + 255*s*litS(M3,0, L, i), stone.g*sd*k1 + 255*s*litS(M3,1, L, i), stone.b*sd*k2 + 255*s*litS(M3,2, L, i)];
    const mc=[moss.r*k0*0.95, moss.g*k1*mg, moss.b*k2*0.9];

    if(TIP){ const e=255*Math.min(1, TIP[i])*0.9; mc[0]+=GL.r*e; mc[1]+=GL.g*e; mc[2]+=GL.b*e; }
    RGB[i*3]=clamp255(sc[0]*(1-m) + mc[0]*m); RGB[i*3+1]=clamp255(sc[1]*(1-m) + mc[1]*m); RGB[i*3+2]=clamp255(sc[2]*(1-m) + mc[2]*m);
  }

  const OUT=F.flat ? RGB : obliqueRender(F, H, RGB, { fog:[stone.r*0.55+moss.r*0.2+60, stone.g*0.55+moss.g*0.2+62, stone.b*0.55+moss.b*0.2+60], fogK: tl > 0.001 ? 0.25 + 0.35*tl : 0 });
  return paintLit(w,h,div,ww,wh, i => [OUT[i*3], OUT[i*3+1], OUT[i*3+2]]);
}





















function genSpangle(w,h,amt,zoom,light,tint,form,varK,brush,M3,GL){
  amt=(amt==null?0.5:amt); zoom=(zoom==null?1:zoom);
  const terr=Math.max(0,Math.min(1, form==null ? 0 : form)), dend=Math.max(0,Math.min(1,amt));
  const vr=Math.max(0,Math.min(1, varK==null ? 0.4 : varK)), br=Math.max(0,Math.min(1, brush==null ? 0 : brush));
  const metal=parseHex(tint||'#C9CED6');
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;

  const la=((light==null?315:light)-90)*Math.PI/180, SX=-Math.cos(la), SY=-Math.sin(la);


  const cs=unit*0.09*zoom, gx=Math.ceil(ww/cs)+2, gy=Math.ceil(wh/cs)+2, G=[];
  const jit=0.8 + 0.2*vr;
  for(let j=0;j<gy;j++) for(let i=0;i<gx;i++){
    const a=Math.random()*Math.PI*2, tilt=0.08+Math.random()*0.32, arms=[];
    const plain = Math.random() < vr*0.3;
    for(let k=0;k<6;k++){
      const gone = plain || Math.random() < vr*0.35;
      arms.push({ a: k*Math.PI/3 + (Math.random()-0.5)*vr*0.45,
                  len: gone ? 0 : 1 - vr*Math.random()*0.75,
                  bend: (Math.random()-0.5)*vr*0.7,
                  sp: 1 + (Math.random()-0.5)*vr*0.9, ph: Math.random(),
                  sl: 1 - vr*Math.random()*0.6, sr: 1 - vr*Math.random()*0.6 });
    }
    G.push({ x:(i-1+0.5+(Math.random()-0.5)*jit)*cs, y:(j-1+0.5+(Math.random()-0.5)*jit)*cs, th:Math.random()*Math.PI*2,
      tx:Math.cos(a)*tilt, ty:Math.sin(a)*tilt, size:(0.8+Math.random()*0.5)*(1 + (Math.random()-0.5)*vr*0.8), arms,
      film: Math.random()*0.5 });
  }

  for(const g of G){ g.c=Math.cos(g.th); g.s=Math.sin(g.th); for(const A of g.arms){ A.ca=Math.cos(A.a); A.sa=Math.sin(A.a); } }

  const NB=new Array(gx*gy);
  for(let cj=0;cj<gy;cj++) for(let ci=0;ci<gx;ci++){ const L=[];
    for(let b=cj-2;b<=cj+2;b++) for(let a=ci-2;a<=ci+2;a++){ if(a<0||b<0||a>=gx||b>=gy) continue; L.push(G[b*gx+a]); }
    NB[cj*gx+ci]=L; }
  const H=new Float32Array(N), Nm=new Float32Array(N*3), LV=terr>0.02 ? new Float32Array(N) : null, FL=terr>0.02 ? new Float32Array(N) : null;
  const bw=Math.max(0.8, unit*0.0012), aw=Math.max(0.7, unit*0.0011*zoom), bp=unit*0.008*zoom;
  const step=Math.max(3, unit*0.016*zoom), shH=Math.max(0.8, step*0.22);
  const S60=Math.sin(Math.PI/3), COT60=1/Math.tan(Math.PI/3);

  const BL = br>0.01 ? (()=>{ const n=Math.ceil(2*Math.hypot(ww,wh))+6, a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=Math.random(); return a; })() : null;
  const bOff=Math.hypot(ww,wh)+2;
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    const ci=Math.floor(x/cs)+1, cj=Math.floor(y/cs)+1;
    let d1=1e18, d2=1e18, g1=null, g2=null;
    const nb=NB[Math.min(gy-1,cj)*gx+Math.min(gx-1,ci)];
    for(let q=0;q<nb.length;q++){
      const g=nb[q], dd=((x-g.x)*(x-g.x)+(y-g.y)*(y-g.y))/(g.size*g.size);
      if(dd<d1){ d2=d1; g2=g1; d1=dd; g1=g; } else if(dd<d2){ d2=dd; g2=g; }
    }
    const e1=Math.sqrt(d1)*g1.size, e2=g2 ? Math.sqrt(d2)*g2.size : 1e9, edge=(e2-e1)*0.5;
    const i=y*ww+x, ux=x-g1.x, uy=y-g1.y, c=g1.c, s=g1.s;
    const lu=ux*c+uy*s, lv=-ux*s+uy*c;
    let hgt=-0.9*Math.exp(-(edge/bw)*(edge/bw));
    if(dend>0.02){
      const reach=cs*0.75*g1.size; let f=0;
      for(const A of g1.arms){
        if(A.len<=0) continue;
        const R=reach*A.len;
        let ca=A.ca, sa=A.sa, al=lu*ca+lv*sa;
        if(al<=0 || al>R) continue;

        const tb=A.a + A.bend*(al/R); ca=Math.cos(tb); sa=Math.sin(tb);
        al=lu*ca+lv*sa; const ac=-lu*sa+lv*ca;
        if(al<=0 || al>R) continue;
        const fall=1-al/R;
        f=Math.max(f, Math.exp(-(ac/aw)*(ac/aw))*fall);

        const aa=Math.abs(ac), bl=(R-al)*0.28*(ac<0 ? A.sl : A.sr), sp=bp*A.sp;
        if(aa<bl){ const ph=(al+aa*COT60)/sp + A.ph, fr=ph-Math.round(ph); f=Math.max(f, Math.exp(-((fr*sp/(aw*S60))**2))*fall*(1-aa/bl)*0.8); }
      }
      hgt+=f*1.5*dend;
    }
    if(LV){

      const r=Math.max(Math.abs(lu),Math.abs(lv))*(1+0.04*Math.sin(Math.atan2(lv,lu)*4)), q=r/step, fl=Math.floor(q), sm=q-fl;
      hgt+=terr*shH*(fl + Math.max(0,(sm-0.82)/0.18));
      LV[i]=fl; FL[i]=g1.film;
    }
    H[i]=hgt;


    let tx=g1.tx, ty=g1.ty;
    if(BL){


      let dX=SX+2.2*g1.tx, dY=SY+2.2*g1.ty; const dl=Math.hypot(dX,dY)||1; dX/=dl; dY/=dl;
      const n=BL.length-2, u=((x*dX+y*dY+bOff+g1.film*977)%n+n)%n, u0=Math.floor(u), t=u-u0, v=-x*dY+y*dX;
      const bv=(BL[u0]*(1-t)+BL[u0+1]*t) - 0.5 + 0.15*Math.sin(v*0.05 + u0);
      tx+=dX*bv*0.5*br; ty+=dY*bv*0.5*br; }
    const nz=1/Math.sqrt(1+tx*tx+ty*ty);
    Nm[i*3]=tx*nz; Nm[i*3+1]=ty*nz; Nm[i*3+2]=nz;
  }
  const L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.9, shadow:0.6, ao:0.35, ambient:0.3, normals:Nm });
  const fl=L.flat||1;


  const lum=Math.max(1, 0.2126*metal.r+0.7152*metal.g+0.0722*metal.b), hue=[metal.r/lum, metal.g/lum, metal.b/lum];
  const iri=Math.pow(terr, 0.8)*0.85;
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sctx=small.getContext('2d', CPU), img=sctx.createImageData(ww,wh), d=img.data;
  for(let i=0;i<N;i++){
    const sp=L.spec[i], q=i*4;


    let film=null;
    if(LV && iri>0){ const t=0.32 + LV[i]*0.085 + FL[i]; film=[0.5+0.5*Math.cos(6.283*(t*1.55)), 0.5+0.5*Math.cos(6.283*(t*1.9+0.1)), 0.5+0.5*Math.cos(6.283*(t*2.25+0.2))]; }
    for(let c=0;c<3;c++){
      const k=litK(L,i,0.3,M3,c)/fl;
      let hc=hue[c]; if(film){ const fn=film[c]/Math.max(0.2,(0.2126*film[0]+0.7152*film[1]+0.0722*film[2])); hc=hc*(1-iri)+Math.min(2.2,fn)*iri; }
      const v=128*(0.45+0.55*k) + 150*sp*litS(M3,c, L, i);

      const sat=film ? 0.55 - 0.3*iri : 0.55;
      d[q+c]=Math.max(0,Math.min(255, v*(sat+(1-sat)*hc) + 40*sp*(hc-1)));
    }
    d[q+3]=255;
  }
  sctx.putImageData(img,0,0);
  const out=document.createElement('canvas'); out.width=w; out.height=h;
  const octx=out.getContext('2d', CPU); octx.imageSmoothingEnabled=true; octx.drawImage(small,0,0,w,h);


  const nf=Math.round(canonArea(w,h)/(3072*3072)*900*(0.4+vr));
  const lx=SX, ly=SY;
  for(let k=0;k<nf;k++){
    const x=Math.random()*w, y=Math.random()*h, fa=Math.random()*Math.PI*2, face=Math.max(0, Math.cos(fa - Math.atan2(ly,lx)));
    const glint=Math.pow(face, 10)*(0.5+0.5*Math.random()), r=cpx(0.7+Math.random()*1.2);
    if(glint>0.05){ octx.fillStyle=`rgba(255,255,255,${Math.min(1, glint)})`; octx.beginPath(); octx.arc(x,y,r,0,Math.PI*2); octx.fill(); }
    if(GL){ const g=octx.createRadialGradient(x,y,0,x,y,r*4), c3=`${GL.r*255|0},${GL.g*255|0},${GL.b*255|0}`;
      g.addColorStop(0,`rgba(${c3},0.9)`); g.addColorStop(1,`rgba(${c3},0)`); octx.fillStyle=g; octx.beginPath(); octx.arc(x,y,r*4,0,Math.PI*2); octx.fill(); }
  }
  return out;
}


















function genOldPaper(w,h,amt,zoom,light,tint1,tint2,form,crinkle,M3,GL){
  amt=(amt==null?0.35:amt); zoom=(zoom==null?1:zoom);
  const folds=Math.max(0,Math.min(1,amt)), age=Math.max(0,Math.min(1, form==null ? 0.3 : form)), crk=Math.max(0,Math.min(1, crinkle==null ? 0.25 : crinkle));
  const AGEC=parseHex(tint1||'#8A6A3C'), MOLD=parseHex(tint2||'#5F6A4E');
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;
  const H=new Float32Array(N), depth=unit*0.0035*zoom;

  const nFolds=folds<0.04 ? 0 : Math.max(1, Math.round(1 + folds*5));
  const a0=Math.random()<0.5 ? 0 : Math.PI/2, scheme=Math.floor(Math.random()*4);
  const askew=()=>(Math.random()-0.5)*0.14, hand=s=>(Math.random()-0.5)*s, side=()=>Math.random()<0.5 ? 1 : -1;
  const plan=[];
  if(scheme===0) plan.push([a0+askew(), hand(0.24), 1], [a0+Math.PI/2+askew(), hand(0.24), 1]);
  else if(scheme===1) plan.push([a0+askew(), -1/6+hand(0.08), 1], [a0+askew()*0.6, 1/6+hand(0.08), 1]);
  else if(scheme===2) plan.push([a0+askew(), -1/6+hand(0.08), 1], [a0+askew()*0.6, 1/6+hand(0.08), 1], [a0+Math.PI/2+askew(), hand(0.2), 0.8]);
  else plan.push([a0+askew(), hand(0.26), 1], [a0+side()*Math.PI/4+askew(), side()*(0.3+Math.random()*0.12), 0.8]);
  while(plan.length < nFolds) plan.push([Math.random()*Math.PI, hand(0.8), 0.5+Math.random()*0.5]);
  plan.splice(nFolds);
  const fd=depth*(0.4+folds*0.9);
  const FL=plan.map(([a, off, str]) => { const nx=-Math.sin(a), ny=Math.cos(a), px=ww*(0.5 + off*nx), py=wh*(0.5 + off*ny);
    return { a, nx, ny, px, py, c: nx*px + ny*py, s: side(), d: fd*str, reach: unit*(0.06+Math.random()*0.06) }; });

  const nCrum=Math.round(60*Math.pow(crk, 1.6));
  const crum=[];
  for(let k=0;k<nCrum;k++){ const a=Math.random()*Math.PI, L=unit*(0.05+Math.random()*0.2);
    crum.push({ x:Math.random()*ww, y:Math.random()*wh, dx:Math.cos(a), dy:Math.sin(a), L, s:Math.random()<0.5?1:-1, d:depth*(0.2+Math.random()*0.35), reach:unit*(0.012+Math.random()*0.02) }); }
  const fibre=fbmSampler(60, 2), buckle=fbmSampler(3, 2);
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    let hv=(fibre(x/ww,y/wh)-0.5)*0.3 + (buckle(x/ww,y/wh)-0.5)*unit*0.03*crk;
    for(const f of FL){ const dd=Math.abs(x*f.nx + y*f.ny - f.c); hv += f.s*f.d*(Math.max(0, 1 - dd/(f.reach*0.08))*1.2 - Math.min(dd, f.reach)/f.reach); }
    for(const c of crum){ const rx=x-c.x, ry=y-c.y, along=rx*c.dx + ry*c.dy; if(along < -c.L || along > c.L) continue;
      const across=Math.abs(-rx*c.dy + ry*c.dx); if(across > c.reach) continue; hv += c.s*c.d*(1 - Math.pow(along/c.L, 2))*(1 - across/c.reach); }
    H[y*ww+x]=hv;
  }

  const TEARS=[];
  const nTear=folds>0.75 ? Math.max(1, Math.round((folds-0.75)*8)) : 0;
  for(let t=0;t<nTear && FL.length;t++){
    const f=FL[t%FL.length], dir=[Math.cos(f.a), Math.sin(f.a)];

    let sx=f.px, sy=f.py, sgn=Math.random()<0.5?1:-1; for(let k=0;k<4000;k++){ const nx2=sx+dir[0]*sgn, ny2=sy+dir[1]*sgn; if(nx2<0||ny2<0||nx2>=ww||ny2>=wh) break; sx=nx2; sy=ny2; }
    const len=unit*(0.1+Math.random()*0.2), pts=[[sx,sy]];
    let x=sx, y=sy, ang=Math.atan2(-dir[1]*sgn, -dir[0]*sgn);
    for(let s=0;s<len;s+=unit*0.006){ ang+=(Math.random()-0.5)*0.5; x+=Math.cos(ang)*unit*0.006; y+=Math.sin(ang)*unit*0.006; pts.push([x,y]); }
    TEARS.push(pts);

    for(let i=1;i<pts.length;i++){ const [px,py]=pts[i], wdt=unit*0.006*(1 - i/pts.length);
      for(let yy=Math.max(0,Math.floor(py-wdt*3));yy<Math.min(wh,Math.ceil(py+wdt*3));yy++) for(let xx=Math.max(0,Math.floor(px-wdt*3));xx<Math.min(ww,Math.ceil(px+wdt*3));xx++){
        const d=Math.hypot(xx-px,yy-py); if(d<wdt*3) H[yy*ww+xx]+=depth*1.2*(1-d/(wdt*3))*(((xx-px)*Math.sin(ang)-(yy-py)*Math.cos(ang))>0 ? 1 : -0.5); } }
  }

  const L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.1, shadow:0.4, ao:0.2, ambient:0.5 });
  const fl=L.flat||1, fs=lightHeights(new Float32Array(1), 1, 1, { light, relief:1, gloss:0.1, shadow:0, ao:0, ambient:0.5 }).spec[0];
  const c=paintLit(w,h,div,ww,wh, i => { const dl=(L.light[i]/fl - 1)*120, sp=(L.spec[i]-fs)*90;
    if(L.hue) return litGrey(L, i, fl, dl, sp, M3);
    if(!M3){ const v=128 + dl + sp; return [clamp255(v), clamp255(v), clamp255(v)]; }
    return [clamp255(greyLit(dl, sp, M3, 0)), clamp255(greyLit(dl, sp, M3, 1)), clamp255(greyLit(dl, sp, M3, 2))]; });
  const ctx=c.getContext('2d', CPU), U=Math.min(w,h), rgba=(o,a)=>`rgba(${o.r|0},${o.g|0},${o.b|0},${a})`;


  const deepen=(o,k)=>({ r:o.r*k, g:o.g*k, b:o.b*k });
  const SPOT=deepen(AGEC, 0.55), MOLDD=deepen(MOLD, 0.6), TONE=deepen(AGEC, 0.8);

  if(age>0.02){
    const g=ctx.createRadialGradient(w/2,h/2,U*0.25,w/2,h/2,Math.hypot(w,h)*0.6);
    g.addColorStop(0, rgba(TONE,0)); g.addColorStop(1, rgba(TONE, Math.min(0.55, age*0.5)));
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    for(let k=0;k<Math.round(age*4);k++){ const x=Math.random()*w, y=Math.random()*h, r=U*(0.1+Math.random()*0.2);
      ctx.strokeStyle=rgba(TONE, 0.18*age); ctx.lineWidth=cpx(2); ctx.beginPath();
      for(let a=0;a<=48;a++){ const an=a/48*Math.PI*2, rr=r*(1+0.15*Math.sin(an*3+k)+0.08*Math.sin(an*7+k*2)); a?ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr):ctx.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr); }
      ctx.stroke(); }
  }

  const SPOTS=[];
  const clusters=age<0.08 ? 0 : Math.round(2 + age*9);
  for(let k=0;k<clusters;k++){
    const edge=Math.random(), cx=edge<0.5 ? w*(Math.random()*0.28) : w*(0.72+Math.random()*0.28), cy=h*Math.random();
    const spread=U*(0.06+Math.random()*0.14)*zoom, n=4+Math.floor(Math.random()*9*Math.min(1, age*1.6));
    for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, d=Math.pow(Math.random(),0.7)*spread, x=cx+Math.cos(a)*d, y=cy+Math.sin(a)*d, rr=U*(0.003+Math.random()*0.012)*zoom;
      const gg=ctx.createRadialGradient(x,y,0,x,y,rr); const al=Math.min(1, 0.25 + age*0.45);
      gg.addColorStop(0, rgba(SPOT, 0.75*al)); gg.addColorStop(0.55, rgba(SPOT, 0.38*al)); gg.addColorStop(1, rgba(SPOT, 0));
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(x,y,rr,0,Math.PI*2); ctx.fill(); SPOTS.push({x,y,r:rr}); }
  }

  if(age>0.45){
    const n=Math.round((age-0.45)/0.55*12*(0.6+Math.random()*0.8));
    for(let k=0;k<n;k++){
      const x=Math.random()*w, y=Math.random()*h, r=U*(0.012+Math.random()*0.045)*zoom, al=0.3+0.4*(age-0.45)/0.55;
      const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0, rgba(MOLDD, al*0.7)); g.addColorStop(0.75, rgba(MOLDD, al*0.45)); g.addColorStop(1, rgba(MOLDD, 0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=rgba({r:MOLD.r*0.6,g:MOLD.g*0.6,b:MOLD.b*0.6}, al*0.6); ctx.lineWidth=cpx(1.2); ctx.beginPath();
      for(let a=0;a<=72;a++){ const an=a/72*Math.PI*2, rr=r*0.8*(1+0.12*Math.sin(an*5+k)+0.1*(Math.random()-0.5)); a?ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr):ctx.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr); }
      ctx.stroke();
      ctx.fillStyle=rgba({r:MOLD.r*0.7,g:MOLD.g*0.7,b:MOLD.b*0.7}, al*0.8);
      for(let s=0;s<40;s++){ const a=Math.random()*Math.PI*2, d=r*(0.5+Math.random()*1.3); ctx.beginPath(); ctx.arc(x+Math.cos(a)*d, y+Math.sin(a)*d, cpx(0.6+Math.random()*1.4), 0, Math.PI*2); ctx.fill(); }
    }
  }

  if(age>0.8){
    const nb=1+Math.floor((age-0.8)*10);
    for(let b=0;b<nb;b++){
      const hole=b>0 && Math.random()<0.5, e=Math.floor(Math.random()*4);
      const x=hole ? w*(0.2+Math.random()*0.6) : (e===0 ? Math.random()*w : e===1 ? w : e===2 ? Math.random()*w : 0);
      const y=hole ? h*(0.2+Math.random()*0.6) : (e===0 ? 0 : e===1 ? Math.random()*h : e===2 ? h : Math.random()*h);
      const R=U*(hole ? 0.025+Math.random()*0.03 : 0.07+Math.random()*0.12), ph=[Math.random()*6,Math.random()*6,Math.random()*6];

      const edgeAt=an=>R*(1+0.22*Math.sin(an*2+ph[0])+0.1*Math.sin(an*5+ph[1])+0.035*Math.sin(an*11+ph[2]));
      const ring=(k)=>{ ctx.beginPath(); for(let a=0;a<=96;a++){ const an=a/96*Math.PI*2, rr=edgeAt(an)*k; a?ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr):ctx.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr); } ctx.closePath(); };

      for(let k=1.6;k>1.0;k-=0.1){ ring(k); ctx.fillStyle=`rgba(110,62,26,${0.08})`; ctx.fill(); }
      ring(1.0); ctx.fillStyle='rgba(40,22,12,0.85)'; ctx.fill();
      ring(0.88); ctx.fillStyle=hole ? 'rgba(8,6,5,0.95)' : 'rgba(14,10,8,0.95)'; ctx.fill();

      ring(0.98); ctx.strokeStyle='rgba(150,70,20,0.35)'; ctx.lineWidth=cpx(1.5); ctx.stroke();
    }
  }

  for(const pts of TEARS){
    for(let i=1;i<pts.length;i++){ const t=1-i/pts.length;
      ctx.strokeStyle=`rgba(20,16,12,${0.85})`; ctx.lineWidth=Math.max(cpx(0.8), U*0.006*t); ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(pts[i-1][0]*div, pts[i-1][1]*div); ctx.lineTo(pts[i][0]*div, pts[i][1]*div); ctx.stroke();
      ctx.strokeStyle='rgba(250,246,236,0.5)'; ctx.lineWidth=Math.max(cpx(0.6), U*0.002);
      ctx.beginPath(); ctx.moveTo(pts[i-1][0]*div+cpx(2), pts[i-1][1]*div+cpx(2)); ctx.lineTo(pts[i][0]*div+cpx(2)+(Math.random()-0.5)*cpx(2), pts[i][1]*div+cpx(2)); ctx.stroke(); }
  }

  if(GL){
    const g3=`${GL.r*255|0},${GL.g*255|0},${GL.b*255|0}`;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    for(const sp of SPOTS){ const g=ctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,sp.r*1.4);
      g.addColorStop(0,`rgba(${g3},0.55)`); g.addColorStop(1,`rgba(${g3},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(sp.x,sp.y,sp.r*1.4,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }
  return c;
}























const CRYSTAL_KEPT={ key:null, V:null, L:null, O:null };
function genCrystalLeaf(w,h,amt,zoom,light,tint1,tint2,form,phantoms,inclusions,M3,GL){
  amt=(amt==null?0.7:amt); zoom=(zoom==null?1:zoom);
  const clarity=Math.max(0,Math.min(1,amt)), fire=Math.max(0,Math.min(1, form==null ? 0.5 : form));
  const ph=Math.max(0,Math.min(1, phantoms==null ? 0.3 : phantoms)), inc=Math.max(0,Math.min(1, inclusions==null ? 0.2 : inclusions));
  const CR=parseHex(tint1||'#B9A6D8'), IN=parseHex(tint2||'#D9A441');
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;

  const la=((light==null?315:light)-90)*Math.PI/180, SX=-Math.cos(la), SY=-Math.sin(la);

  const faces=(cs)=>{ const gx=Math.ceil(ww/cs)+2, gy=Math.ceil(wh/cs)+2, F=[];
    for(let j=0;j<gy;j++) for(let i=0;i<gx;i++){ const a=Math.random()*Math.PI*2, t=0.2+Math.random()*0.5;
      F.push({ x:(i-1+0.1+Math.random()*0.8)*cs, y:(j-1+0.1+Math.random()*0.8)*cs, tx:Math.cos(a)*t, ty:Math.sin(a)*t,
               tone:Math.random(), ghost:Math.random()<0.45,
               rot:Math.random()*Math.PI/3, slope:0.45+Math.random()*0.5, h:Math.random()*cs*0.4, film:Math.random(), stri:0.4+Math.random()*1.2 }); }
    return { cs, gx, gy, F }; };





  const near=(S,x,y,o)=>{ const ci=Math.floor(x/S.cs)+1, cj=Math.floor(y/S.cs)+1; let d1=1e18, d2=1e18, f1=null, f2=null;
    for(let b=cj-1;b<=cj+1;b++){ if(b<0||b>=S.gy) continue; for(let a=ci-1;a<=ci+1;a++){ if(a<0||a>=S.gx) continue; const f=S.F[b*S.gx+a], ex=x-f.x, ey=y-f.y, dd=ex*ex+ey*ey;
      if(dd<d1){ d2=d1; f2=f1; d1=dd; f1=f; } else if(dd<d2){ d2=dd; f2=f; } } }
    o.f=f1; o.edge=f2 ? (d2-d1)/(2*Math.sqrt((f2.x-f1.x)**2+(f2.y-f1.y)**2)) : 1e9; return o; };
  const FRONT=faces(unit*0.42*zoom), BACK=faces(unit*0.27*zoom);

  const np=Math.round(3+fire*12), P=[];
  for(let k=0;k<np;k++){ const a=Math.random()*Math.PI, nx=-Math.sin(a), ny=Math.cos(a), px=Math.random()*ww, py=Math.random()*wh;
    const meet=Math.abs(nx*SX+ny*SY), flash=(0.25+0.75*Math.pow(1-meet, 2))*(0.15+0.85*Math.random()**1.5);
    P.push({ nx, ny, c:nx*px+ny*py, wd:unit*(0.004+Math.random()*0.018), flash, ax:Math.cos(a), ay:Math.sin(a), mid:px*Math.cos(a)+py*Math.sin(a), len:unit*(0.15+Math.random()*0.5) }); }
  const veil=makeNoiseGrid(8,8), feathers=makeNoiseGrid(40,40);

  const lv0=lightVec(light==null?315:light), rg=lightRig(), keyC=[ww,wh,clarity,zoom,fire,ph,light,lv0.lx,lv0.ly,lightLow(),GL?[GL.r,GL.g,GL.b].join():'',rg?JSON.stringify(rg):'',
    FRONT.F.length, FRONT.F[0].x, FRONT.F[FRONT.F.length-1].tone, BACK.F[0].y, P[0].c, P[P.length-1].len, veil[3], feathers[7]].join('|');
  let V, L, O;
  if(CRYSTAL_KEPT.key===keyC){ V=CRYSTAL_KEPT.V; L=CRYSTAL_KEPT.L; O=CRYSTAL_KEPT.O; }
  else {
  const NM=new Float32Array(N*3), H=new Float32Array(N); V=new Float32Array(N*3); O=new Float32Array(N*2);
  const REFR=unit*0.12, R3=Math.sqrt(3)/2, SEC=[0,1,2,3,4,5].map(s=>(s+0.5)*Math.PI/3);
  const nA={f:null,edge:0}, nB={f:null,edge:0}, oneMinusClar=1-clarity;

  for(const f of FRONT.F){ const dc=new Float64Array(12); for(let k=0;k<6;k++){ const m=SEC[k]+f.rot; dc[k*2]=Math.cos(m); dc[k*2+1]=Math.sin(m); } f.dc=dc; }
  const thinS=unit*0.0016, apexS=unit*0.01, striS=Math.max(1, unit*0.004), backS=unit*0.004;
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    const i=y*ww+x, A=near(FRONT,x,y,nA), f=A.f;



    const dx=x-f.x, dy=y-f.y, rr=Math.sqrt(dx*dx+dy*dy), R=FRONT.cs*0.62;

    let best=-2, mx=1, my=0; const DC=f.dc;
    for(let k=0;k<12;k+=2){ const dd=dx*DC[k]+dy*DC[k+1]; if(dd>best){ best=dd; mx=DC[k]; my=DC[k+1]; } }
    const along=dx*mx+dy*my, across=Math.abs(dx*my-dy*mx);

    const stri=Math.sin(along/striS+f.film*6)*0.05*f.stri;
    const sl=f.slope*(1+stri), nz=1/Math.sqrt(1+sl*sl);
    NM[i*3]=mx*sl*nz; NM[i*3+1]=my*sl*nz; NM[i*3+2]=nz;
    H[i]=(f.h - f.slope*along)*0.35;

    const admit=0.3+0.7*Math.max(0, -(mx*SX+my*SY));
    let v=0.08+0.08*f.tone + admit*0.42*Math.max(0, 1-along/R*0.8);

    const g0=rr/(R*0.55); v+=0.22*clarity*Math.exp(-(g0*g0));

    const B=near(BACK, x+mx*f.slope*REFR, y+my*f.slope*REFR, nB); O[i*2]=mx*f.slope*REFR*0.6; O[i*2+1]=my*f.slope*REFR*0.6;
    v+=0.07*B.f.tone + 0.3*Math.exp(-B.edge/backS)*clarity*(0.4+0.6*admit);

    const ridge=Math.max(0, 0.5*along - R3*across);
    v+=0.55*Math.exp(-ridge/thinS)*Math.min(1, rr/apexS) + 0.35*Math.exp(-A.edge/thinS);

    if(ph>0.02 && f.ghost){ const st=R*0.22, k=along/st;
      if(k>0.6 && k<3.6){ const q=k-Math.floor(k), e=(Math.min(q, 1-q))*st/thinS; v+=Math.exp(-(e*e))*ph*0.4; } }
    let r=v, g=v, bl=v;

    if(fire>0.05){ const t=0.5+0.5*Math.sin(along/R*9 + f.film*9), k2=0.06*fire*admit;
      r+=Math.max(0, Math.min(1, 1.5-Math.abs(t*4-3)))*k2; g+=Math.max(0, Math.min(1, 1.5-Math.abs(t*4-2)))*k2; bl+=Math.max(0, Math.min(1, 1.5-Math.abs(t*4-1)))*k2; }
    for(let k=0;k<P.length;k++){ const p=P[k], d=x*p.nx+y*p.ny-p.c; if(Math.abs(d)>p.wd*7) continue;
      const al=x*p.ax+y*p.ay-p.mid; if(Math.abs(al)>p.len) continue;
      const fade=Math.sin(Math.PI*0.5*(1-Math.abs(al)/p.len)), str=p.flash*fade*(0.3+0.7*fire);
      const dw=d/p.wd, dh=d/(p.wd*5), core=Math.exp(-(dw*dw))*str*0.75, halo=Math.exp(-(dh*dh))*str*0.12;
      const t=Math.max(0,Math.min(1, 0.5+d/(p.wd*2.5)*0.5)), dsp=0.3+0.7*fire;
      r+=halo+core*((1-dsp)+dsp*Math.max(0, Math.min(1, 1.5-Math.abs(t*4-3)))*1.5); g+=halo+core*((1-dsp)+dsp*Math.max(0, Math.min(1, 1.5-Math.abs(t*4-2)))*1.5); bl+=halo+core*((1-dsp)+dsp*Math.max(0, Math.min(1, 1.5-Math.abs(t*4-1)))*1.5);
      if(GL){ r+=(core+halo*2)*GL.r; g+=(core+halo*2)*GL.g; bl+=(core+halo*2)*GL.b; } }

    if(oneMinusClar>0){ const cloud=oneMinusClar*(0.35+0.65*sampleNoiseGrid(veil,8,8,x/ww*7,y/wh*7))*(0.7+0.3*sampleNoiseGrid(feathers,40,40,x/ww*39,y/wh*39));
      r=r*(1-cloud*0.55)+cloud*0.6; g=g*(1-cloud*0.55)+cloud*0.6; bl=bl*(1-cloud*0.55)+cloud*0.6; }
    V[i*3]=r; V[i*3+1]=g; V[i*3+2]=bl;
  }
  L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.95, shadow:0.45, ao:0.25, ambient:0.5, normals:NM });
  CRYSTAL_KEPT.key=keyC; CRYSTAL_KEPT.V=V; CRYSTAL_KEPT.L=L; CRYSTAL_KEPT.O=O;
  }





  let IL=null;
  if(inc>0.02){
    const lay=document.createElement('canvas'); lay.width=ww; lay.height=wh;
    const lc=lay.getContext('2d', CPU), U=unit, sprays=Math.round(1+inc*5), px=1/div;
    lc.lineCap='round';
    for(let s2=0;s2<sprays;s2++){ const cx=Math.random()*ww, cy=Math.random()*wh, a0=Math.random()*Math.PI, n=Math.round(4+inc*22), deep=0.35+Math.random()*0.65;
      for(let k=0;k<n;k++){ const a=a0+(Math.random()-0.5)*0.5, L2=U*(0.05+Math.random()*0.2), ox=cx+(Math.random()-0.5)*U*0.15, oy=cy+(Math.random()-0.5)*U*0.15;
        lc.strokeStyle=`rgba(${IN.r},${IN.g},${IN.b},${Math.min(1, (0.7+Math.random()*0.3)*(1.25-deep*0.45))})`; lc.lineWidth=cpx(1.8+Math.random()*2.2)*px;
        lc.beginPath(); lc.moveTo(ox, oy); lc.lineTo(ox+Math.cos(a)*L2, oy+Math.sin(a)*L2); lc.stroke();
        const gl=Math.pow(Math.abs(Math.sin(a-la)), 4);
        if(gl>0.2){ lc.strokeStyle=`rgba(255,248,225,${0.5*gl})`; lc.lineWidth=cpx(0.9)*px;
          lc.beginPath(); lc.moveTo(ox+Math.cos(a)*L2*0.35, oy+Math.sin(a)*L2*0.35); lc.lineTo(ox+Math.cos(a)*L2*0.55, oy+Math.sin(a)*L2*0.55); lc.stroke(); } } }
    const nb=Math.round(inc*120);
    for(let k=0;k<nb;k++){ const x=Math.random()*ww, y=Math.random()*wh, r=cpx(2+Math.random()*Math.random()*11)*px*2;
      lc.strokeStyle='rgba(20,14,28,0.55)'; lc.lineWidth=r*0.28; lc.beginPath(); lc.arc(x,y,r,0,Math.PI*2); lc.stroke();
      lc.fillStyle='rgba(255,255,255,0.7)'; lc.beginPath(); lc.arc(x-SX*r*0.35, y-SY*r*0.35, r*0.22, 0, Math.PI*2); lc.fill(); }
    IL=lc.getImageData(0,0,ww,wh).data; lay.width=0; lay.height=0;
  }
  const fl=L.flat||1, lum=Math.max(1, 0.2126*CR.r+0.7152*CR.g+0.0722*CR.b), hue=[CR.r/lum, CR.g/lum, CR.b/lum];
  const HT=hue.map(hc=>{ const t=new Float64Array(1026); for(let k=0;k<=1025;k++) t[k]=hc**(1.2-Math.min(1, k/1024)); return t; });
  const seen=(0.5+0.5*clarity), hueIn=hue.map(hc=>Math.pow(Math.max(0.05, hc), 0.45));
  const small=document.createElement('canvas'); small.width=ww; small.height=wh;
  const sctx=small.getContext('2d', CPU), img=sctx.createImageData(ww,wh), d=img.data;
  for(let i=0;i<N;i++){
    const q=i*4, sp=L.spec[i];
    let ia=0, iq=0;
    if(IL){ const x=i%ww, y=(i/ww)|0, sx=Math.round(x+O[i*2]), sy=Math.round(y+O[i*2+1]);
      if(sx>=0 && sy>=0 && sx<ww && sy<wh){ iq=(sy*ww+sx)*4; ia=IL[iq+3]/255*seen; } }
    for(let c=0;c<3;c++){

      const k=litK(L,i,0.5,M3,c)/fl, inside=V[i*3+c], u=(inside<0?0:inside>1?1:inside)*1024, u0=u|0, T=HT[c], tint=u0>=1024 ? T[1024] : T[u0]+(T[u0+1]-T[u0])*(u-u0);
      let val=255*inside*tint*(0.45+0.6*k);
      if(ia>0){ const top=inside>0.55 ? Math.max(0, 1-(inside-0.55)*2.5) : 1;
        const a=ia*top; val=val*(1-a) + IL[iq+c]*hueIn[c]*(0.4+0.65*k)*a; }
      val+=230*sp*litS(M3,c, L, i);
      d[q+c]=val<0?0:val>255?255:val;
    }
    d[q+3]=255;
  }
  sctx.putImageData(img,0,0);
  const out=document.createElement('canvas'); out.width=w; out.height=h;
  const ctx=out.getContext('2d', CPU); ctx.imageSmoothingEnabled=true; ctx.drawImage(small,0,0,w,h);
  small.width=0; small.height=0;
  return out;
}


















function genBurntLetter(w,h,amt,zoom,light,tintAsh,tintEmber,form,embers,M3){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const charK=Math.max(0,Math.min(1, form==null?0.55:form)), emb=Math.max(0,Math.min(1, embers==null?0.2:embers));
  const ash=parseHex(tintAsh||'#D6D0C6'), em=parseHex(tintEmber||'#FF5A1E');
  const ASH=[ash.r, ash.g, ash.b], CHAR=[ash.r*0.1+8, ash.g*0.09+6, ash.b*0.08+5];
  const EM=[em.r, em.g, em.b], HOT=[255, Math.min(255, em.g*0.6+150), Math.min(255, em.b*0.4+110)];
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;
  const A=new Float32Array(N), C=new Float32Array(N), H=new Float32Array(N), E=new Float32Array(N), S=new Float32Array(N);
  const jag=fbmSampler(18, 3), lace=fbmSampler(7, 3), dust=fbmSampler(5, 2), crack=fbmSampler(3, 2);
  const n=Math.max(6, Math.round(canonArea(w,h)/(3072*3072)*110*amt));
  const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };



  const P=new Float32Array(N), PT=new Float32Array(N), grit=fbmSampler(48, 2), PILES=[];
  const nP=Math.max(2, Math.round((2 + Math.random()*2.2)*Math.sqrt(amt)));
  for(let p=0;p<nP;p++){
    const Rp=unit*(0.08 + Math.random()*0.12)*zoom, pcx=Math.random()*ww, pcy=Math.random()*wh, hp=Rp*(0.22 + Math.random()*0.14), pox=Math.random()*9, poy=Math.random()*9;
    PILES.push({ x:pcx, y:pcy, R:Rp });
    const NA=128, PR=new Float32Array(NA);
    const lobes=[2,3,4,5].map(k2=>({ k:k2, a:0.05+Math.random()*0.08, p:Math.random()*6.28 }));
    for(let j=0;j<NA;j++){ const a=j/(NA-1)*2*Math.PI-Math.PI; let v=0.9; for(const L2 of lobes) v+=L2.a*Math.sin(a*L2.k+L2.p); PR[j]=v; }
    const pad=Rp*1.5, x0=Math.max(0,Math.floor(pcx-pad)), x1=Math.min(ww-1,Math.ceil(pcx+pad)), y0=Math.max(0,Math.floor(pcy-pad)), y1=Math.min(wh-1,Math.ceil(pcy+pad));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      const dx=x-pcx, dy=y-pcy, a=Math.atan2(dy,dx), r=Math.hypot(dx,dy)/(Rp*PR[Math.round((a+Math.PI)/(2*Math.PI)*(NA-1))]);
      if(r>=1.25) continue;
      const k=y*ww+x, g=grit(x/ww, y/wh), body=r<1 ? Math.pow(1-r*r, 1.6) : 0;


      const hx=Math.floor(x*div*0.5), hy=Math.floor(y*div*0.5), hr=((Math.imul(hx*374761393 + hy*668265263 + p*1013904223, 1274126177) >>> 0) % 10007)/10007, hr2=((Math.imul(hy*2654435761 + hx*40503 + p*97, 2246822519) >>> 0) % 9973)/9973;
      const cov=r<0.9 ? 1 : (hr < sm(1.25, 0.88, r)*(0.6 + 0.6*g) ? 1 : 0);
      if(cov<=P[k]) continue;
      P[k]=cov; H[k]=Math.max(H[k], hp*body*(0.85 + 0.3*g));
      PT[k]=Math.max(0, Math.min(1, 0.06 + charK*0.22 + (g-0.5)*0.8 + (hr2-0.5)*0.4 + (hr2<0.06 ? 0.6 : 0)));
    }
  }
  const PH=H.slice();
  for(let f=0; f<n; f++){

    const big=Math.random();
    const R=unit*0.028*zoom*(big<0.15 ? 1.4 + Math.random()*1.3 : 0.28 + 1.1*Math.pow(Math.random(), 1.6)), e=0.55+Math.random()*0.45, th=Math.random()*Math.PI;

    let cx=Math.random()*ww, cy=Math.random()*wh;
    if(PILES.length && Math.random()<0.3){ const pl=PILES[Math.floor(Math.random()*PILES.length)], ga=Math.random()*6.28, gr=pl.R*1.1*Math.sqrt(-2*Math.log(1-Math.random()*0.999))*0.6;
      cx=pl.x + Math.cos(ga)*gr; cy=pl.y + Math.sin(ga)*gr; }
    const co=Math.cos(th), si=Math.sin(th);
    const m=Math.max(0, Math.min(1, charK + (Math.random()-0.5)*0.7));
    const curl=0.3+Math.random()*0.9, lit=Math.random()<emb, ox=Math.random()*9, oy=Math.random()*9;
    const harm=[2,3,5].map(k=>({ k, a:(0.05+Math.random()*0.1)/k*2, p:Math.random()*6.28 }));
    const q=0.08 + Math.min(0.3, R/unit*2), cell=unit*0.013*Math.sqrt(zoom)*(0.8+Math.random()*0.4), cwk=0.045;

    const NA=256, RIM=new Float32Array(NA), FIRE=new Float32Array(NA);
    for(let j=0;j<NA;j++){ const a=j/(NA-1)*2*Math.PI-Math.PI; let Rw=1+(jag(ox+Math.cos(a)*q, oy+Math.sin(a)*q)-0.5)*0.42;
      for(const hm of harm) Rw+=hm.a*Math.sin(a*hm.k+hm.p);
      RIM[j]=Math.max(0.3, Rw); FIRE[j]=sm(0.35, 0.7, jag(ox+Math.cos(a)*q*2.5, oy+Math.sin(a)*q*2.5)); }

    const RIMS=new Float32Array(NA);
    for(let j=0;j<NA;j++){ let t=0; for(let d=-12;d<=12;d++) t+=RIM[(j+d+NA)%NA]; RIMS[j]=t/25; }
    const pad=R*1.6, x0=Math.max(0,Math.floor(cx-pad)), x1=Math.min(ww-1,Math.ceil(cx+pad)), y0=Math.max(0,Math.floor(cy-pad)), y1=Math.min(wh-1,Math.ceil(cy+pad));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
      const dx=x-cx, dy=y-cy, u=(dx*co+dy*si)/R, v=(-dx*si+dy*co)/(R*e), r=Math.hypot(u,v);
      if(r>1.7) continue;
      const a=Math.atan2(v,u), Rw=RIM[Math.round((a+Math.PI)/(2*Math.PI)*(NA-1))];
      const s=r/Rw, k=y*ww+x;
      const fire=lit ? FIRE[Math.round((a+Math.PI)/(2*Math.PI)*(NA-1))] : 0;
      if(s>=1){ if(s<1.6 && A[k]<0.5) S[k]=Math.min(1, S[k]+0.16*(0.3+m)*Math.pow(1-(s-1)/0.6, 2));
        if(fire>0 && s<1.3) E[k]=Math.max(E[k], 0.3*fire*Math.exp(-(((s-1)/0.1)**2)));
        continue; }

      const lx=(dx*co+dy*si)/cell, ly=(-dx*si+dy*co)/(cell*1.6);
      const wx=lx+(crack(ox+u*0.3, oy+v*0.3)-0.5)*1.4, wy=ly+(crack(oy+u*0.3, ox+v*0.3)-0.5)*1.4;
      const fu=Math.abs(wx-Math.round(wx)), fv=Math.abs(wy-Math.round(wy));
      const brk=lace(ox+u*0.9+x*0.002, oy+v*0.9+y*0.002);
      const crk=(fv<cwk && brk>0.38) || (fu<cwk*0.8 && brk>0.62);
      if(crk && s<0.93) continue;

      if(lace(ox+u*0.5, oy+v*0.5) > 0.78 - (1-m)*0.18 && s>0.25) continue;
      const sIn=r/RIMS[Math.round((a+Math.PI)/(2*Math.PI)*(NA-1))];
      const t=m*(1-0.8*sm(0.5, 0.98, Math.min(s, sIn*0.98)));
      const hh=unit*0.0015 + curl*u*u*R*0.11 + brk*unit*0.0012;
      const edge=Math.min(1, (1-s)*R*0.8);
      H[k]=(A[k]>0.5 ? Math.max(PH[k], H[k]*0.5) : PH[k]) + hh;
      C[k]=t; A[k]=Math.max(A[k], edge);
      if(lit){ E[k]=Math.max(E[k], Math.exp(-(((s-0.93)/0.07)**2))*fire); }
      else E[k]*=1-edge;
    }
  }

  const specks=Math.round(canonArea(w,h)/(div*div)*0.004*amt*(div*div)/4);
  for(let i=0;i<specks;i++){ const x=Math.floor(Math.random()*ww), y=Math.floor(Math.random()*wh), k=y*ww+x;
    if(Math.random() < dust(x/ww, y/wh)*1.6-0.2) S[k]=Math.min(1, S[k]+0.35+Math.random()*0.5); }
  const L=lightSparse(H, ww, wh, { light, relief:1, gloss:0.45, shadow:0.55, ao:0.3, ambient:0.45 });
  return paintLit(w,h,div,ww,wh, i => {
    const k=litK(L, i, 0.45, null, 0)/L.flat, a=A[i], t=C[i], s=S[i], sheen=L.spec[i]*t*70;
    const out=[0,0,0];
    for(let c=0;c<3;c++){
      let ground=128*(1-s*0.55)*Math.min(1.1, k);

      if(P[i]>0){ const powder=(ASH[c]*0.88 + (CHAR[c]-ASH[c]*0.88)*PT[i])*litK(L, i, 0.45, M3, c)/L.flat; ground += (powder-ground)*P[i]; }
      const flake=(ASH[c]+(CHAR[c]-ASH[c])*t)*litK(L, i, 0.45, M3, c)/L.flat + sheen*litS(M3, c, L, i);
      const e=E[i], glow=e>0 ? (EM[c]+(HOT[c]-EM[c])*e*e)*e : 0;
      out[c]=clamp255(ground+(flake-ground)*a + glow*1.1);
    }
    return out;
  });
}














function genHoarfrost(w,h,amt,zoom,light,tint,form,rime,M3,GL){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const feather=Math.max(0,Math.min(1, form==null?0.55:form)), rm=Math.max(0,Math.min(1, rime==null?0.3:rime));
  const ice=parseHex(tint||'#EAF4FF'), ICE=[ice.r, ice.g, ice.b];
  const div=canonDiv(2), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;


  const [SW, SH]=pageGrid(ww, wh, 2), SU=Math.min(SW, SH), K=unit/SU;
  const step=SU*0.0055*zoom, Ri=SU*0.085*zoom, Kr=SU*0.013*zoom;
  const edgeD=(x,y)=>Math.min(x, SW-x, y, SH-y)/SU;
  const patch=fbmSampler(4, 2);

  const area=(SW*SH)/(SU*SU), nA=Math.round(2200*Math.min(2.5, amt)*area/(zoom*zoom)*0.6 + 300);
  const AT=[];
  for(let tries=0; AT.length<nA && tries<nA*12; tries++){
    const x=Math.random()*SW, y=Math.random()*SH;
    const p=(0.12 + 0.88*Math.exp(-edgeD(x,y)/(0.12 + 0.25*Math.min(1.5, amt))))*(0.4 + 0.9*patch(x/SW, y/SH));
    if(Math.random()<p) AT.push({ x, y, alive:true });
  }

  const NODES=[];
  const addNode=(x,y,dx,dy,parent,axis)=>{ NODES.push({ x, y, dx, dy, parent, axis, kids:0 }); return NODES.length-1; };
  const nEdge=Math.round(8 + 10*Math.min(2, amt)), nIn=Math.round(2 + 4*Math.min(2, amt)*Math.random());
  for(let s=0;s<nEdge;s++){
    const side=Math.floor(Math.random()*4), t=Math.random();
    const [x,y,dx,dy]= side===0 ? [t*SW, 0.5, 0, 1] : side===1 ? [SW-0.5, t*SH, -1, 0] : side===2 ? [t*SW, SH-0.5, 0, -1] : [0.5, t*SH, 1, 0];
    addNode(x, y, dx, dy, -1, Math.random()*Math.PI/3);
  }
  for(let s=0;s<nIn;s++){ const a=Math.random()*6.28; addNode(Math.random()*SW, Math.random()*SH, Math.cos(a), Math.sin(a), -1, Math.random()*Math.PI/3); }

  const CELL=Ri, gcol=Math.ceil(SW/CELL)+1, grow=Math.ceil(SH/CELL)+1, NG=Array.from({ length: gcol*grow }, () => []);
  const cellOf=(x,y)=>Math.max(0,Math.min(grow-1,Math.floor(y/CELL)))*gcol + Math.max(0,Math.min(gcol-1,Math.floor(x/CELL)));
  NODES.forEach((nd,i)=>NG[cellOf(nd.x,nd.y)].push(i));
  const SUMX=[], SUMY=[], CNT=[];
  for(let it=0; it<420; it++){
    SUMX.length=SUMY.length=CNT.length=0;
    let any=false;
    for(const a of AT){ if(!a.alive) continue;
      const cx=Math.floor(a.x/CELL), cy=Math.floor(a.y/CELL); let best=-1, bd=Ri*Ri;
      for(let yy=cy-1;yy<=cy+1;yy++) for(let xx=cx-1;xx<=cx+1;xx++){ if(xx<0||yy<0||xx>=gcol||yy>=grow) continue;
        for(const i of NG[yy*gcol+xx]){ const nd=NODES[i], dd=(nd.x-a.x)**2+(nd.y-a.y)**2; if(dd<bd){ bd=dd; best=i; } } }
      if(best<0) continue;
      const nd=NODES[best], l=Math.sqrt(bd)||1;
      SUMX[best]=(SUMX[best]||0)+(a.x-nd.x)/l; SUMY[best]=(SUMY[best]||0)+(a.y-nd.y)/l; CNT[best]=(CNT[best]||0)+1; any=true;
    }
    if(!any) break;
    const born=[];
    for(let i=0;i<SUMX.length;i++){ if(!CNT[i]) continue;
      const nd=NODES[i]; let dx=SUMX[i]/CNT[i]*0.6 + nd.dx*0.4, dy=SUMY[i]/CNT[i]*0.6 + nd.dy*0.4; const l=Math.hypot(dx,dy)||1; dx/=l; dy/=l;

      const a=Math.atan2(dy,dx), k=Math.round((a-nd.axis)/(Math.PI/3)), sa=nd.axis + k*Math.PI/3;
      const wob=(Math.random()-0.5)*0.22;
      const fx=Math.cos(sa+wob)*0.58 + dx*0.42, fy=Math.sin(sa+wob)*0.58 + dy*0.42, fl=Math.hypot(fx,fy)||1;
      const nx=nd.x + fx/fl*step, ny=nd.y + fy/fl*step;
      if(nx<0||ny<0||nx>=SW||ny>=SH) continue;
      born.push(addNode(nx, ny, fx/fl, fy/fl, i, nd.axis));
    }
    for(const j of born){ const nd=NODES[j]; NG[cellOf(nd.x,nd.y)].push(j);

      for(const a of AT) if(a.alive && Math.abs(a.x-nd.x)<Kr && Math.abs(a.y-nd.y)<Kr && (a.x-nd.x)**2+(a.y-nd.y)**2<Kr*Kr) a.alive=false; }
    if(!born.length) break;
  }

  for(let i=NODES.length-1;i>=0;i--){ const p=NODES[i].parent; if(p>=0) NODES[p].kids+=NODES[i].kids+1; }

  const cv=document.createElement('canvas'); cv.width=ww; cv.height=wh;
  const cx2=cv.getContext('2d', CPU); cx2.fillStyle='#000'; cx2.fillRect(0,0,ww,wh);
  cx2.lineCap='round'; cx2.strokeStyle='#fff';

  cx2.setTransform(K, 0, 0, K, 0, 0);
  const tw=Math.max(0.35, unit*0.0011*zoom)/K;
  for(let i=0;i<NODES.length;i++){ const nd=NODES[i]; if(nd.parent<0) continue; const p=NODES[nd.parent];
    cx2.globalAlpha=Math.min(1, 0.6 + 0.08*Math.log(1+nd.kids));
    cx2.lineWidth=tw*Math.pow(1+nd.kids, 0.2); cx2.beginPath(); cx2.moveTo(p.x,p.y); cx2.lineTo(nd.x,nd.y); cx2.stroke();


    if(Math.random()<0.35 + 0.6*feather){
      const ln=step*(1.2 + 4.2*feather)*(0.45 + 0.55*Math.random())*Math.min(1.6, 0.55 + 0.12*Math.log(2 + nd.kids));
      const base=Math.atan2(nd.dy, nd.dx);
      for(const sgn of [-1, 1]){ if(Math.random()<0.15) continue; const a=base + sgn*Math.PI/3, ex=nd.x+Math.cos(a)*ln, ey=nd.y+Math.sin(a)*ln;
        cx2.globalAlpha=0.6; cx2.lineWidth=tw*0.6; cx2.beginPath(); cx2.moveTo(nd.x,nd.y); cx2.lineTo(ex, ey); cx2.stroke();
        if(feather>0.4 && ln>step*2){ for(let b=0.35;b<0.95;b+=0.3){ const bx=nd.x+Math.cos(a)*ln*b, by=nd.y+Math.sin(a)*ln*b, bl=ln*0.28*(1-b);
          for(const s2 of [-1, 1]){ const a2=a + s2*Math.PI/3; cx2.globalAlpha=0.45; cx2.lineWidth=tw*0.45; cx2.beginPath(); cx2.moveTo(bx,by); cx2.lineTo(bx+Math.cos(a2)*bl, by+Math.sin(a2)*bl); cx2.stroke(); } } }
      }
    }
  }

  const nR=Math.round((SW*SH)/(SU*SU)*1536*1536*0.05*rm*0.25);
  cx2.fillStyle='#fff';
  for(let k=0;k<nR;k++){ const x=Math.random()*SW, y=Math.random()*SH; if(Math.random() > Math.exp(-edgeD(x,y)/0.1)*1.2) continue;
    const rs=SU/1536; cx2.globalAlpha=0.25+Math.random()*0.5; cx2.fillRect(x, y, (0.6+Math.random()*1.4)*rs*1.5, (0.6+Math.random()*1.4)*rs*1.5); }
  cx2.globalAlpha=1; cx2.setTransform(1, 0, 0, 1, 0, 0);
  const px=cx2.getImageData(0,0,ww,wh).data, H=new Float32Array(N), Cv=new Float32Array(N);
  for(let i=0;i<N;i++){ const v=px[i*4]/255; Cv[i]=v; H[i]=v*unit*0.0035; }
  const L=lightHeights(H, ww, wh, { light, relief:1, gloss:0.85, shadow:0.25, ao:0.2, ambient:0.6 });
  const fs=L.flat ? lightHeights(new Float32Array(1), 1, 1, { light, relief:1, gloss:0.85, shadow:0, ao:0, ambient:0.6 }).spec[0] : 0;
  return paintLit(w,h,div,ww,wh, i => {
    const cov=Cv[i], sp=Math.max(0, L.spec[i]-fs)*cov*255*1.4;
    const out=[0,0,0];
    for(let c=0;c<3;c++){
      const lit=ICE[c]*litK(L, i, 0.6, M3, c)/L.flat;
      out[c]=clamp255(128 + (lit-128)*cov + sp*litS(M3, c, L, i) + (GL ? 255*[GL.r,GL.g,GL.b][c]*cov*0.35 : 0));
    }
    return out;
  });
}

















function genSuminagashi(w,h,amt,zoom,light,form,tint1,tint2){
  amt=(amt==null?1:amt); zoom=(zoom==null?1:zoom);
  const breath=Math.max(0,Math.min(1, form==null?0.4:form));
  const div=canonDiv(3), ww=Math.ceil(w/div), wh=Math.ceil(h/div), unit=Math.min(ww,wh), N=ww*wh;
  const aspX=ww/unit, aspY=wh/unit;

  const nC=Math.max(2, Math.round((2 + Math.random()*2)*aspX*aspY)), centres=[];
  for(let c=0;c<nC;c++) centres.push([0.1*aspX + Math.random()*aspX*0.8, 0.1*aspY + Math.random()*aspY*0.8, 0]);

  const r0=0.085*zoom, rounds=Math.round((10 + 12*amt)/Math.max(0.5, zoom)), OPS=[];
  for(let k=0;k<rounds;k++) for(const C of centres){
    const ink = C[2]++ % 2 === 0;
    const kind = !ink ? 0 : (Math.random() < 0.22 ? 2 : 1);
    OPS.push({ t:0, cx:C[0] + (Math.random()-0.5)*r0*0.2, cy:C[1] + (Math.random()-0.5)*r0*0.2, r:r0*(0.7 + Math.random()*0.5)*(ink ? 0.75 : 1), kind, dens:0.42 + Math.random()*0.45 });
  }

  const lv=dialVec(light==null?45:light), lm=Math.hypot(lv.lx,lv.ly), ang=lm>1e-3 ? Math.atan2(lv.ly,lv.lx) : Math.random()*Math.PI*2;
  const nS=Math.round(2 + breath*5);
  for(let s=0;s<nS;s++){
    const a=ang + (Math.random()-0.5)*0.7, mx=Math.cos(a), my=Math.sin(a);
    OPS.push({ t:1, bx:Math.random()*aspX, by:Math.random()*aspY, mx, my, z:breath*(0.06 + Math.random()*0.12)*(Math.random()<0.5?1:-1), c:Math.LN2/(0.05 + Math.random()*0.12) });
  }
  const nE=Math.round(breath*3.5);
  for(let s=0;s<nE;s++) OPS.push({ t:2, cx:Math.random()*aspX, cy:Math.random()*aspY, s:(Math.random()<0.5?1:-1)*breath*(1.2 + Math.random()*1.6), sig:0.08 + Math.random()*0.14 });
  const ink1=parseHex(tint1 || '#1C1C26'), ink2=parseHex(tint2 || '#2C4C8E');
  const grain=fbmSampler(24, 2), bleed=fbmSampler(6, 3);
  const D=new Float32Array(N), K=new Uint8Array(N);
  for(let y=0;y<wh;y++) for(let x=0;x<ww;x++){
    let px=x/unit, py=y/unit;

    px+=(bleed(px, py)-0.5)*0.004; py+=(bleed(py+5.3, px+2.1)-0.5)*0.004;
    let hit=null, tt=0;
    for(let o=OPS.length-1;o>=0;o--){
      const op=OPS[o];
      if(op.t===0){
        const dx=px-op.cx, dy=py-op.cy, d2=dx*dx+dy*dy, r2=op.r*op.r;
        if(d2 < r2){ hit=op; tt=Math.sqrt(d2/r2); break; }
        const f=Math.sqrt(1 - r2/d2); px=op.cx + dx*f; py=op.cy + dy*f;
      } else if(op.t===1){
        const d=Math.abs((px-op.bx)*(-op.my) + (py-op.by)*op.mx), m=op.z*Math.exp(-d*op.c);
        px-=op.mx*m; py-=op.my*m;
      } else {
        const dx=px-op.cx, dy=py-op.cy, th=-op.s*Math.exp(-(dx*dx+dy*dy)/(op.sig*op.sig)), cs=Math.cos(th), sn=Math.sin(th);
        px=op.cx + dx*cs - dy*sn; py=op.cy + dx*sn + dy*cs;
      }
    }
    const i=y*ww+x;
    if(hit && hit.kind){

      const pool=Math.max(Math.pow(tt, 8), Math.pow(1-tt, 14));
      D[i]=hit.dens*(0.88 + 0.16*pool)*(0.92 + 0.16*grain(x/unit*3, y/unit*3)); K[i]=hit.kind;
    }
  }
  return paintLit(w,h,div,ww,wh, i => {
    if(!K[i]) return [255,255,255];
    const c=K[i]===2 ? ink2 : ink1, d=D[i];
    return [clamp255(255 + (c.r-255)*d), clamp255(255 + (c.g-255)*d), clamp255(255 + (c.b-255)*d)];
  });
}


/* ==== stepsTouch.js ==== */
const TOUCH_R = (key, label, def, min = 0, max = 100) => [key, label, 'range', def, { min, max }];





const WEAVES = [

  { at:0.00, pitch:0.0060, tw:0.97, slub:0.03, sheen:1.0, pattern:0, fuzz:0.00, round:0.55 },
  { at:0.25, pitch:0.0062, tw:0.92, slub:0.10, sheen:0.4, pattern:1, fuzz:0.05, round:0.8 },
  { at:0.50, pitch:0.0066, tw:0.84, slub:0.45, sheen:0.15,pattern:2, fuzz:0.12, round:1.0 },
  { at:0.75, pitch:0.0074, tw:0.93, slub:0.18, sheen:0.08,pattern:2, fuzz:0.18, round:1.15 },
  { at:1.00, pitch:0.0090, tw:0.62, slub:0.60, sheen:0.0, pattern:2, fuzz:0.6,  round:1.3 },
];
function weaveAt(f){
  f=Math.max(0,Math.min(1,f)); let i=0; while(i<WEAVES.length-2 && f>WEAVES[i+1].at) i++;
  const a=WEAVES[i], b=WEAVES[i+1], t=(f-a.at)/(b.at-a.at), o={};
  for(const k of Object.keys(a)) o[k]=a[k]+(b[k]-a[k])*t;


  o.patA=a.pattern; o.patB=b.pattern; o.mix=t;
  if(t>0.999){ o.patA=o.patB=b.pattern; o.mix=0; } else if(t<0.001){ o.patB=a.pattern; o.mix=0; }
  return o;
}




function touchWashes(ww, wh, amt, zoom, wet){
  const unit = Math.min(ww, wh), N = ww*wh;
  const gauss = () => { let u = 0, v = 0; while(!u) u = Math.random(); while(!v) v = Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
  const deform = (poly, depth, vs) => { let P = poly;
    for(let d = 0; d < depth; d++){ const Q = [];
      for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        Q.push(a); Q.push([(a[0] + b[0])/2 + gauss()*len*a[2]*vs, (a[1] + b[1])/2 + gauss()*len*a[2]*vs, a[2]*(0.85 + Math.random()*0.3)]); }
      P = Q; }
    return P; };
  const layers = [document.createElement('canvas'), document.createElement('canvas')];
  const lx = layers.map(c => { c.width = ww; c.height = wh; const x = c.getContext('2d', CPU); x.fillStyle = '#000'; return x; });
  const nB = Math.max(3, Math.round((4 + Math.random()*3)*(ww*wh)/(unit*unit)/zoom));
  const LAY = Math.round((30 + wet*14)*(0.75 + 0.25*Math.min(2.5, amt))), alpha = Math.min(0.1, 0.024*Math.sqrt(amt)*(1.15 - wet*0.3));
  for(let b = 0; b < nB; b++){

    const ground = b === 0, cx = ground ? ww*(0.3 + Math.random()*0.4) : Math.random()*ww, cy = ground ? wh*(0.3 + Math.random()*0.4) : Math.random()*wh;
    const R = unit*zoom*(ground ? 0.6 + Math.random()*0.2 : 0.2*(0.55 + Math.random()*0.8)), k = Math.random() < 0.62 ? 0 : 1;
    const sides = 10, base = [], sq = 0.7 + Math.random()*0.3;
    for(let s = 0; s < sides; s++){ const a = s/sides*Math.PI*2, rr = R*(0.85 + Math.random()*0.3); base.push([cx + Math.cos(a)*rr, cy + Math.sin(a)*rr*sq, 0.5 + Math.random()*0.9]); }
    const shape = deform(base, 3, 0.2), ctx = lx[k]; ctx.globalAlpha = ground ? alpha*0.45 : alpha;
    for(let l = 0; l < LAY; l++){ const P = deform(shape, 3, 0.07 + wet*0.2);
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for(let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); ctx.fill(); }
  }
  return lx.map(ctx => { const d = ctx.getImageData(0, 0, ww, wh).data, D = new Float32Array(N); for(let i = 0; i < N; i++) D[i] = d[i*4 + 3]/255; return D; });
}



function touchPigment(D, img, ww, wh, col, wet, light){
  const unit = Math.min(ww, wh), N = ww*wh;
  const blurF = (S, r) => { const T = new Float32Array(N), O = new Float32Array(N), n = 2*r + 1;
    for(let y = 0; y < wh; y++){ let s = 0; for(let x = -r; x <= r; x++) s += S[y*ww + Math.min(ww - 1, Math.max(0, x))];
      for(let x = 0; x < ww; x++){ T[y*ww + x] = s/n; s += S[y*ww + Math.min(ww - 1, x + r + 1)] - S[y*ww + Math.max(0, x - r)]; } }
    for(let x = 0; x < ww; x++){ let s = 0; for(let y = -r; y <= r; y++) s += T[Math.min(wh - 1, Math.max(0, y))*ww + x];
      for(let y = 0; y < wh; y++){ O[y*ww + x] = s/n; s += T[Math.min(wh - 1, y + r + 1)*ww + x] - T[Math.max(0, y - r)*ww + x]; } }
    return O; };
  const er = Math.max(1, Math.round(unit*(0.006 + wet*0.012))), blurred = blurF(blurF(D, er), er);
  const tooth = fbmSampler(28, 2), bloom = fbmSampler(5, 3);
  const lv = dialVec(light == null ? 0 : light), lm = Math.hypot(lv.lx, lv.ly), gx = lm > 1e-3 ? lv.lx/lm : 0, gy = lm > 1e-3 ? lv.ly/lm : 0, run = Math.min(1, lm);
  const rim = 1.1*(1 - wet*0.6), gran = 0.12 + 0.12*(1 - wet), out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
  for(let i = 0; i < N; i++){
    const x = i % ww, y = (i/ww) | 0, u = x/unit, v = y/unit;
    let r = img.r[i], g = img.g[i], b = img.b[i], d = D[i];
    if(d >= 0.004){
      const grade = 1 + run*0.45*((u - ww/unit/2)*gx + (v - wh/unit/2)*gy);
      d += Math.max(0, d - blurred[i])*rim*2.2;
      d *= grade*(1 + gran*(tooth(u*1.5, v*1.5) - 0.5)*2)*(0.62 + 0.76*bloom(u, v)**2);
      d = Math.max(0, Math.min(1, d*1.1));
      r *= 1 - d*(1 - col[0]); g *= 1 - d*(1 - col[1]); b *= 1 - d*(1 - col[2]);
    }
    out.r[i] = r; out.g[i] = g; out.b[i] = b;
  }
  return out;
}










function druseMaps(ww, wh, o){
  const unit = Math.min(ww, wh), N = ww*wh, zoom = o.zoom, clarity = o.clarity, fire = o.fire, ph = o.phantoms, inc = o.inclusions;
  const la = ((o.light == null ? 315 : o.light) - 90)*Math.PI/180, SX = -Math.cos(la), SY = -Math.sin(la), R = Math.random;
  const faces = cs => { const gx = Math.ceil(ww/cs) + 2, gy = Math.ceil(wh/cs) + 2, F = [];
    for(let j = 0; j < gy; j++) for(let i = 0; i < gx; i++){ const t = R();
      F.push({ x: (i - 1 + 0.1 + R()*0.8)*cs, y: (j - 1 + 0.1 + R()*0.8)*cs, tone: t, ghost: R() < 0.45, rot: R()*Math.PI/3, slope: 0.45 + R()*0.5, h: R()*cs*0.4, film: R(), stri: 0.4 + R()*1.2 }); }
    return { cs, gx, gy, F }; };
  const near = (S, x, y, out) => { const ci = Math.floor(x/S.cs) + 1, cj = Math.floor(y/S.cs) + 1; let d1 = 1e18, d2 = 1e18, f1 = null, f2 = null;
    for(let b = cj - 1; b <= cj + 1; b++){ if(b < 0 || b >= S.gy) continue; for(let a = ci - 1; a <= ci + 1; a++){ if(a < 0 || a >= S.gx) continue; const f = S.F[b*S.gx + a], ex = x - f.x, ey = y - f.y, dd = ex*ex + ey*ey;
      if(dd < d1){ d2 = d1; f2 = f1; d1 = dd; f1 = f; } else if(dd < d2){ d2 = dd; f2 = f; } } }
    out.f = f1; out.edge = f2 ? (d2 - d1)/(2*Math.sqrt((f2.x - f1.x)**2 + (f2.y - f1.y)**2)) : 1e9; return out; };
  const FRONT = faces(unit*0.42*zoom), BACK = faces(unit*0.27*zoom);
  const np = Math.round(3 + fire*12), P = [];
  for(let k = 0; k < np; k++){ const a = R()*Math.PI, nx = -Math.sin(a), ny = Math.cos(a), px = R()*ww, py = R()*wh;
    const meet = Math.abs(nx*SX + ny*SY), flash = (0.25 + 0.75*Math.pow(1 - meet, 2))*(0.15 + 0.85*R()**1.5);
    P.push({ nx, ny, c: nx*px + ny*py, wd: unit*(0.004 + R()*0.018), flash, ax: Math.cos(a), ay: Math.sin(a), mid: px*Math.cos(a) + py*Math.sin(a), len: unit*(0.15 + R()*0.5) }); }
  const veil = makeNoiseGrid(8, 8), feathers = makeNoiseGrid(40, 40);

  let IL = null;
  if(inc > 0.02){ const [lay, lc] = kitCanvas(ww, wh), sprays = Math.round(1 + inc*5), px = o.px; lc.lineCap = 'round';
    for(let s2 = 0; s2 < sprays; s2++){ const cx = R()*ww, cy = R()*wh, a0 = R()*Math.PI, n = Math.round(4 + inc*22), deep = 0.35 + R()*0.65;
      for(let k = 0; k < n; k++){ const a = a0 + (R() - 0.5)*0.5, L2 = unit*(0.05 + R()*0.2), ox = cx + (R() - 0.5)*unit*0.15, oy = cy + (R() - 0.5)*unit*0.15;
        lc.strokeStyle = `rgba(${o.IN[0]},${o.IN[1]},${o.IN[2]},${Math.min(1, (0.7 + R()*0.3)*(1.25 - deep*0.45))})`; lc.lineWidth = px(1.8 + R()*2.2);
        lc.beginPath(); lc.moveTo(ox, oy); lc.lineTo(ox + Math.cos(a)*L2, oy + Math.sin(a)*L2); lc.stroke(); } }
    for(let k = 0, nb = Math.round(inc*120); k < nb; k++){ const x = R()*ww, y = R()*wh, r = px(4 + R()*R()*22);
      lc.strokeStyle = 'rgba(20,14,28,0.55)'; lc.lineWidth = r*0.28; lc.beginPath(); lc.arc(x, y, r, 0, Math.PI*2); lc.stroke();
      lc.fillStyle = 'rgba(255,255,255,0.7)'; lc.beginPath(); lc.arc(x - SX*r*0.35, y - SY*r*0.35, r*0.22, 0, Math.PI*2); lc.fill(); }
    IL = lc.getImageData(0, 0, ww, wh).data; lay.width = 0; lay.height = 0; }

  const INS = o.inside;
  const albedo = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, H = new Float32Array(N), G = new Float32Array(N), VEIL = new Float32Array(N);
  const FIRE = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, FE = new Float32Array(N);
  const NRM = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
  const REFR = unit*0.12, R3 = Math.sqrt(3)/2, SEC = [0, 1, 2, 3, 4, 5].map(s => (s + 0.5)*Math.PI/3), nA = { f: null, edge: 0 }, nB = { f: null, edge: 0 };
  for(const f of FRONT.F){ const dc = new Float64Array(12); for(let k = 0; k < 6; k++){ const m = SEC[k] + f.rot; dc[k*2] = Math.cos(m); dc[k*2 + 1] = Math.sin(m); } f.dc = dc; }
  const thinS = unit*0.0016, striS = Math.max(1, unit*0.004), backS = unit*0.004, CR = o.CR, seen = 0.5 + 0.5*clarity;
  const hueC = [0, 1, 2].map(c => Math.max(0.04, CR[c]/255)), hueIn = hueC.map(h => Math.pow(h, 0.45));
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x, A = near(FRONT, x, y, nA), f = A.f, dx = x - f.x, dy = y - f.y, rr = Math.sqrt(dx*dx + dy*dy), Rf = FRONT.cs*0.62;
    let best = -2, mx = 1, my = 0; const DC = f.dc; for(let k = 0; k < 12; k += 2){ const dd = dx*DC[k] + dy*DC[k + 1]; if(dd > best){ best = dd; mx = DC[k]; my = DC[k + 1]; } }
    const along = dx*mx + dy*my, across = Math.abs(dx*my - dy*mx);

    const stri = Math.sin(along/striS + f.film*6)*0.05*f.stri;
    H[i] = (f.h - f.slope*along*(1 + stri))/unit;
    { const sl = f.slope*(1 + stri), nz = 1/Math.sqrt(1 + sl*sl); NRM.r[i] = 0.5 + 0.5*mx*sl*nz; NRM.g[i] = 0.5 + 0.5*my*sl*nz; NRM.b[i] = 0.5 + 0.5*nz; }


    let v = 0.14 + 0.1*f.tone + 0.22*Math.max(0, 1 - along/Rf*0.8);
    const g0 = rr/(Rf*0.55); v += 0.22*clarity*Math.exp(-(g0*g0));
    const ox = mx*f.slope*REFR, oy = my*f.slope*REFR, B = near(BACK, x + ox, y + oy, nB);
    v += 0.07*B.f.tone + 0.3*Math.exp(-B.edge/backS)*clarity*0.7;
    if(ph > 0.02 && f.ghost){ const st = Rf*0.22, k = along/st; if(k > 0.6 && k < 3.6){ const q = k - Math.floor(k), e = Math.min(q, 1 - q)*st/thinS; v += Math.exp(-(e*e))*ph*0.4; } }

    const ridge = Math.max(0, 0.5*along - R3*across); v += 0.25*Math.exp(-ridge/thinS) + 0.2*Math.exp(-A.edge/thinS);
    let r = 0, g = 0, b = 0; const vv = Math.min(1.2, v);
    for(let c = 0; c < 3; c++){ const t = Math.pow(hueC[c], 1.2 - Math.min(1, vv)); const val = vv*t; if(c === 0) r = val; else if(c === 1) g = val; else b = val; }

    const sx = Math.round(x + ox*0.6), sy = Math.round(y + oy*0.6);
    if(sx >= 0 && sy >= 0 && sx < ww && sy < wh){ const j = sy*ww + sx;
      if(INS){ const a = 0.55*clarity; r = r*(1 - a) + INS.r[j]*hueIn[0]*a; g = g*(1 - a) + INS.g[j]*hueIn[1]*a; b = b*(1 - a) + INS.b[j]*hueIn[2]*a; }
      if(IL){ const q = j*4, a = IL[q + 3]/255*seen; if(a > 0){ r = r*(1 - a) + IL[q]/255*hueIn[0]*a; g = g*(1 - a) + IL[q + 1]/255*hueIn[1]*a; b = b*(1 - a) + IL[q + 2]/255*hueIn[2]*a; } } }

    const cloud = (1 - clarity)*(0.35 + 0.65*sampleNoiseGrid(veil, 8, 8, x/ww*7, y/wh*7))*(0.7 + 0.3*sampleNoiseGrid(feathers, 40, 40, x/ww*39, y/wh*39));
    r = r*(1 - cloud*0.55) + cloud*0.6; g = g*(1 - cloud*0.55) + cloud*0.6; b = b*(1 - cloud*0.55) + cloud*0.6;
    albedo.r[i] = r; albedo.g[i] = g; albedo.b[i] = b; VEIL[i] = cloud;

    G[i] = Math.max(0, (0.92 - 0.25*Math.exp(-A.edge/(thinS*3)))*(1 - 0.6*cloud));

    let fr = 0, fg = 0, fb = 0;
    if(fire > 0.02) for(let k = 0; k < P.length; k++){ const p = P[k], d = x*p.nx + y*p.ny - p.c; if(Math.abs(d) > p.wd*7) continue;
      const al = x*p.ax + y*p.ay - p.mid; if(Math.abs(al) > p.len) continue;
      const fade = Math.sin(Math.PI*0.5*(1 - Math.abs(al)/p.len)), str = p.flash*fade*(0.3 + 0.7*fire), dw = d/p.wd, dh = d/(p.wd*5), core = Math.exp(-(dw*dw))*str*0.75, halo = Math.exp(-(dh*dh))*str*0.12;
      const t = Math.max(0, Math.min(1, 0.5 + d/(p.wd*2.5)*0.5)), dsp = 0.3 + 0.7*fire;
      fr += halo + core*((1 - dsp) + dsp*Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 3)))*1.5); fg += halo + core*((1 - dsp) + dsp*Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 2)))*1.5); fb += halo + core*((1 - dsp) + dsp*Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 1)))*1.5); }

    if(fire > 0.05){ const t = 0.5 + 0.5*Math.sin(along/Rf*9 + f.film*9), k2 = 0.05*fire;
      fr += Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 3)))*k2; fg += Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 2)))*k2; fb += Math.max(0, Math.min(1, 1.5 - Math.abs(t*4 - 1)))*k2; }
    FIRE.r[i] = fr; FIRE.g[i] = fg; FIRE.b[i] = fb; FE[i] = Math.max(fr, fg, fb);
  }
  return { albedo, H, G, VEIL, FIRE, FE, NRM };
}

const TOUCH_STEPS = {

  coldpress: kitWhole({ cat: 'Textures', label: 'Cold Press', ins: ['light from'], outs: ['paper'], io: { ins: ['value'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Tooth Scale', 100, 75, 400), TOUCH_R('amount', 'Tooth Depth', 100, 20, 300), TOUCH_R('form', 'Press', 50), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 6 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 50);
      return () => genColdPress(w, h, a, z, light, f, E.ctx.mat || null); }),
  cupring: kitWhole({ cat: 'Marks', label: 'Cup Ring', ins: ['light from', 'stain hue'], outs: ['rings'], io: { ins: ['value', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Ring Size', 100, 40, 320), TOUCH_R('amount', 'Ring Count', 100, 30, 300), TOUCH_R('form', 'Spill', 35), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 5 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 35);
      return () => genCupRing(w, h, a, z, light, t1, f, E.ctx.mat || null, E.ctx.glow || null); }),
  oldpaper: kitWhole({ cat: 'Textures', label: 'Old Paper', ins: ['light from', 'age hue', 'mold hue'], outs: ['paper'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Scale', 100, 40, 400), TOUCH_R('amount', 'Folds', 35), TOUCH_R('form', 'Age', 30), TOUCH_R('crinkle', 'Crinkle', 25), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 8 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 35), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 30), c = wholeShare(E, n, 'crinkle', 25);
      return () => genOldPaper(w, h, a, z, light, t1, t2, f, c, E.ctx.mat || null, E.ctx.glow || null); }),
  ash: kitWhole({ cat: 'Textures', label: 'Burnt Letter', ins: ['light from', 'ash hue', 'ember hue'], outs: ['ash'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Flake Size', 100, 40, 300), TOUCH_R('amount', 'Ashfall', 100, 20, 400), TOUCH_R('form', 'Char', 55), TOUCH_R('embers', 'Embers', 20), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 8 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 55), em = wholeShare(E, n, 'embers', 20);
      return () => genBurntLetter(w, h, a, z, light, t1, t2, f, em, E.ctx.mat || null); }),
  hoarfrost: kitWhole({ cat: 'Marks', label: 'Hoarfrost', ins: ['light from', 'frost hue'], outs: ['frost'], io: { ins: ['value', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Crystal Size', 100, 50, 250), TOUCH_R('amount', 'Frost', 100, 20, 250), TOUCH_R('form', 'Feathering', 55), TOUCH_R('rime', 'Rime', 30), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 10 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 55), r = wholeShare(E, n, 'rime', 30);
      return () => genHoarfrost(w, h, a, z, light, t1, f, r, E.ctx.mat || null, E.ctx.glow || null); }),
  glassrain: kitWhole({ cat: 'Textures', label: 'Rain on Glass', ins: ['light from'], outs: ['glass'], io: { ins: ['value'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Drop Size', 100, 40, 300), TOUCH_R('amount', 'Rain', 100, 20, 300), TOUCH_R('form', 'Condensation', 30), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 12 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 30);
      return () => genGlassRain(w, h, a, z, light, f, E.ctx.mat || null, E.ctx.env || null, !!E.ctx.lens); }),
  water: kitWhole({ cat: 'Textures', label: 'Scrying Pool', ins: ['light from'], outs: ['pool'], io: { ins: ['value'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Wave Scale', 100, 40, 250), TOUCH_R('amount', 'Turbulence', 35), TOUCH_R('form', 'Depth', 35), TOUCH_R('haze', 'Haze', 10), TOUCH_R('murk', 'Murk', 0), TOUCH_R('tilt', 'View', 35), TOUCH_R('variant', 'Variation', 0, 0, 99),
      TOUCH_R('turn', 'Turn', 0, 0, 360), TOUCH_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 12 },
    (E, n, w, h) => { const cam = wholeCam(E, n), light = wholeTurned(wholeDial(E, n, 1), cam), a = wholeAmt(E, n, 'amount', 35), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 35);
      const hz = wholeShare(E, n, 'haze', 10), mk = wholeShare(E, n, 'murk', 0), tl = wholeShare(E, n, 'tilt', 35);
      return () => genWater(w, h, a, z, light, f, hz, mk, tl, E.ctx.mat || null, cam); }),
  dunes: kitWhole({ cat: 'Textures', label: 'Dune Ripples', ins: ['light from', 'sand hue', 'sun hue'], outs: ['sand'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Ripple Size', 100, 40, 300), TOUCH_R('amount', 'Wind', 50), TOUCH_R('form', 'Dune Height', 40), TOUCH_R('tilt', 'View', 40), TOUCH_R('variant', 'Variation', 0, 0, 99),
      TOUCH_R('turn', 'Turn', 0, 0, 360), TOUCH_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 10 },
    (E, n, w, h) => { const cam = wholeCam(E, n), light = wholeTurned(wholeDial(E, n, 1), cam), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 50), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 40), tl = wholeShare(E, n, 'tilt', 40);
      return () => genDunes(w, h, a, z, light, t1, t2, f, tl, E.ctx.mat || null, E.ctx.glow || null, cam); }),
  moss: kitWhole({ cat: 'Textures', label: 'Moss on Stone', ins: ['light from', 'stone hue', 'moss hue'], outs: ['stone'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Stone Scale', 100, 40, 300), TOUCH_R('amount', 'Moss', 45), TOUCH_R('form', 'Dampness', 30), TOUCH_R('tilt', 'View', 30), TOUCH_R('variant', 'Variation', 0, 0, 99),
      TOUCH_R('turn', 'Turn', 0, 0, 360), TOUCH_R('lens', 'Camera Zoom', 100, 25, 400)], cost: () => 8 },
    (E, n, w, h) => { const cam = wholeCam(E, n), light = wholeTurned(wholeDial(E, n, 1), cam), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 45), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 30), tl = wholeShare(E, n, 'tilt', 30);
      return () => genMoss(w, h, a, z, light, t1, t2, f, tl, E.ctx.mat || null, E.ctx.glow || null, cam); }),
  kintsugi: kitWhole({ cat: 'Textures', label: 'Kintsugi', ins: ['light from', 'glaze hue', 'gold hue'], outs: ['vessel'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Seam Width', 100, 50, 300), TOUCH_R('amount', 'Fractures', 100, 20, 400), TOUCH_R('form', 'Gloss', 70), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 8 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 70);
      return () => genKintsugi(w, h, a, z, light, t1, t2, f, E.ctx.mat || null, E.ctx.glow || null); }),
  spangle: kitWhole({ cat: 'Textures', label: 'Metal Spangle', ins: ['light from', 'metal hue'], outs: ['metal'], io: { ins: ['value', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Crystal Size', 100, 40, 300), TOUCH_R('amount', 'Dendrites', 50), TOUCH_R('form', 'Terraces', 0), TOUCH_R('irregular', 'Irregularity', 40), TOUCH_R('brushing', 'Brushing', 0), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 8 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), a = wholeAmt(E, n, 'amount', 50), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 0), v = wholeShare(E, n, 'irregular', 40), b = wholeShare(E, n, 'brushing', 0);
      return () => genSpangle(w, h, a, z, light, t1, f, v, b, E.ctx.mat || null, E.ctx.glow || null); }),
  crystal: kitWhole({ cat: 'Textures', label: 'Crystal Leaf', ins: ['light from', 'crystal hue', 'inclusion hue'], outs: ['crystal'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Facet Size', 100, 40, 300), TOUCH_R('amount', 'Clarity', 70), TOUCH_R('form', 'Fire', 50), TOUCH_R('phantoms', 'Phantoms', 30), TOUCH_R('inclusions', 'Inclusions', 20), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 10 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 70), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 50);
      const ph = wholeShare(E, n, 'phantoms', 30), inc = wholeShare(E, n, 'inclusions', 20);
      return () => genCrystalLeaf(w, h, a, z, light, t1, t2, f, ph, inc, E.ctx.mat || null, E.ctx.glow || null); }),


  druse: { cat: 'Textures', label: 'Crystal Druse', ins: ['inside', 'crystal hue', 'inclusion hue'], outs: ['albedo', 'height', 'gloss', 'veil', 'fire', 'fire mask', 'normals'],
    io: { ins: ['image', 'colour', 'colour'], outs: ['image', 'field', 'field', 'field', 'image', 'field', 'image'] },
    params: [TOUCH_R('zoom', 'Point Size', 100, 40, 300), TOUCH_R('clarity', 'Clarity', 70), TOUCH_R('fire', 'Fire', 50), TOUCH_R('phantoms', 'Phantoms', 30), TOUCH_R('inclusions', 'Inclusions', 20), TOUCH_R('variation', 'Variation', 0, 0, 99)], cost: () => 9,
    run(E, n){ const { ww, wh, num, input, ctx } = E, rgb = (v, d) => Array.isArray(v) ? v.slice(0, 3).map(q => q*255) : d, ins = input(n, 1);
      const M = druseMaps(ww, wh, { zoom: num(n, 'zoom', 100)/100, clarity: num(n, 'clarity', 70)/100, fire: num(n, 'fire', 50)/100, phantoms: num(n, 'phantoms', 30)/100, inclusions: num(n, 'inclusions', 20)/100,
        light: ctx.light ?? 315, px: E.px, CR: rgb(input(n, 2), [185, 166, 216]), IN: rgb(input(n, 3), [217, 164, 65]), inside: ins == null ? null : E.asImage(ins) });
      const H01 = new Float32Array(M.H.length); for(let i = 0; i < H01.length; i++) H01[i] = Math.max(0, Math.min(1, 0.62 + M.H[i]*1.5));
      return [M.albedo, H01, M.G, M.VEIL, M.FIRE, M.FE, M.NRM]; } },
  marbling: kitWhole({ cat: 'Textures', label: 'Suminagashi', ins: ['breath from', 'ink hue', 'second ink hue'], outs: ['marbling'], io: { ins: ['value', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('zoom', 'Ring Size', 100, 50, 250), TOUCH_R('amount', 'Drops', 100, 30, 250), TOUCH_R('form', 'Breath', 40), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 10 },
    (E, n, w, h) => { const light = wholeDial(E, n, 1), t1 = wholeHex(E, n, 2), t2 = wholeHex(E, n, 3), a = wholeAmt(E, n, 'amount', 100), z = wholeZoom(E, n, 'zoom', 100), f = wholeShare(E, n, 'form', 40);
      return () => genSuminagashi(w, h, a, z, light, f, t1, t2); }),




  pours: { cat: 'Marks', label: 'Pours', ins: ['thrown from'], outs: ['amount'], io: { ins: ['value'], outs: ['field'] },
    params: [TOUCH_R('size', 'Pool Size', 100, 40, 400), TOUCH_R('count', 'Pool Count', 100, 25, 300), TOUCH_R('viscosity', 'Viscosity', 45), TOUCH_R('splatter', 'Splatter', 0), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 3,
    run(E, n){ const { ww, wh, unit, num, ctx } = E, seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0;
      const zoom = num(n, 'size', 100)/100, amt = num(n, 'count', 100)/100, visc = num(n, 'viscosity', 45)/100, spl = num(n, 'splatter', 0)/100;
      const dv = E.input(n, 1), deg = typeof dv === 'number' ? dv*360 : (ctx.light ?? 315), da = (deg - 90)*Math.PI/180, tx = Math.cos(da), ty = Math.sin(da);
      return withSeed(seed, () => {
        const nP = Math.max(1, Math.round(3*amt)), spread = 1.2 - 0.45*visc, pours = [];
        for(let k = 0; k < nP; k++){
          const V = 0.4 + Math.random()*0.9, R = unit*0.12*zoom*spread*Math.sqrt(V), cx = ww*(0.1 + Math.random()*0.8), cy = wh*(0.1 + Math.random()*0.8);
          pours.push({ cx, cy, R, V, ph1: Math.random()*6.28, ph2: Math.random()*6.28, lobes: 3 + Math.floor(Math.random()*3) });

          const runs = Math.floor(Math.random()*3*(1 - visc*0.6));
          for(let r = 0; r < runs; r++){ const a = Math.random()*6.28, d = R*(0.6 + Math.random()*0.5);
            pours.push({ cx: cx + Math.cos(a)*d, cy: cy + Math.sin(a)*d, R: R*(0.35 + Math.random()*0.3), V: V*0.5, ph1: Math.random()*6.28, ph2: Math.random()*6.28, lobes: 3, run: true }); }
        }

        if(spl > 0){ const mains = pours.filter(p => !p.run);
          for(const p of mains){

            const nS = Math.round(7 + spl*16); p.spikes = [];
            for(let k = 0; k < nS; k++){ const a = Math.random() < 0.5 ? Math.atan2(ty, tx) + (Math.random() - 0.5)*2.2 : Math.random()*6.283;
              p.spikes.push([a, Math.pow(Math.random(), 1.6)*spl*1.7, 0.05 + Math.random()*0.12]); }
            const m = Math.round(spl*46*Math.sqrt(p.V));
            for(let k = 0; k < m; k++){

              const a0 = Math.atan2(ty, tx), a = Math.random() < 0.65 ? a0 + (Math.random() - 0.5)*1.6 : Math.random()*6.283;
              const dist = p.R*(1.05 + Math.pow(Math.random(), 1.8)*(1.2 + 3.6*spl)), r = p.R*(0.035 + Math.pow(Math.random(), 2)*0.16)*(1.15 - 0.6*spl);
              const stretch = 1 + Math.random()*2.6*spl*Math.min(1, dist/(p.R*2));
              pours.push({ cx: p.cx + Math.cos(a)*dist, cy: p.cy + Math.sin(a)*dist, R: r, V: 0.75 + Math.random()*0.5, ph1: Math.random()*6.28, ph2: Math.random()*6.28, lobes: 4, ex: Math.cos(a), ey: Math.sin(a), st: stretch, drop: true });

              if(stretch > 2 && Math.random() < 0.5){ const beads = 2 + Math.floor(Math.random()*3);
                for(let b = 1; b <= beads; b++){ const t = b/(beads + 1)*0.5; pours.push({ cx: p.cx + Math.cos(a)*dist*(1 - t), cy: p.cy + Math.sin(a)*dist*(1 - t), R: r*(0.45 - t*0.4), V: 0.8, ph1: 0, ph2: 0, lobes: 3, drop: true }); } }
            } } }
        const F = new Float32Array(ww*wh);
        for(const p of pours){
          const st = p.st || 1, reach = p.R*1.6*st*(p.spikes ? 1 + spl*1.7 : 1), x0 = Math.max(0, Math.floor(p.cx - reach)), x1 = Math.min(ww - 1, Math.ceil(p.cx + reach)), y0 = Math.max(0, Math.floor(p.cy - reach)), y1 = Math.min(wh - 1, Math.ceil(p.cy + reach));
          for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
            let dx = x - p.cx, dy = y - p.cy;
            if(st > 1){ const u = dx*p.ex + dy*p.ey, v = -dx*p.ey + dy*p.ex; dx = u/st; dy = v; }
            const a = Math.atan2(dy, dx);
            let Rw = p.R*(1 + 0.12*Math.sin(a*p.lobes + p.ph1) + 0.06*Math.sin(a*7 + p.ph2));
            if(p.spikes){ let g = 0; for(const [sa, sl, sw] of p.spikes){ let d = a - sa; d -= Math.round(d/6.283185)*6.283185; g += sl*Math.exp(-(d*d)/(sw*sw)); } Rw *= 1 + g; }
            const q = (dx*dx + dy*dy)/(Rw*Rw*2.2);
            if(q < 1) F[y*ww + x] += p.V*(1 - q)*(1 - q);
          }
        }
        return [F]; }); } },

  meniscus: { cat: 'Shape', label: 'Meniscus', ins: ['amount'], outs: ['height', 'coverage', 'thin', 'thick'], req: true, io: { ins: ['field'], outs: ['field', 'field', 'field', 'field'] },
    params: [TOUCH_R('viscosity', 'Viscosity', 45), TOUCH_R('height', 'Height', 50), TOUCH_R('lumps', 'Lumps', 50), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 2,
    run(E, n){ const { ww, wh, N, num, input, asField, ctx } = E, F = asField(input(n, 1)); if(!F) return null;
      const visc = num(n, 'viscosity', 45)/100, hk = num(n, 'height', 50)/50, lk = num(n, 'lumps', 50)/50;
      const lump = withSeed(((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919 + 31) >>> 0, () => fbmSampler(5, 3));

      const thickK = (0.004 + 0.009*visc)/0.013, T0 = 0.16, T1 = 0.16 + 0.10 + 0.25*visc;
      const H = new Float32Array(N), C = new Float32Array(N), TH = new Float32Array(N), TK = new Float32Array(N);
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){ const i = y*ww + x, f = F[i]; if(f <= T0) continue;
        const t = Math.min(1, (f - T0)/(T1 - T0)), m = t*t*(3 - 2*t);
        C[i] = Math.min(1, (f - T0)/0.025);
        const h0 = thickK*hk*(m + visc*0.35*lk*(lump(x/ww, y/wh) - 0.5) + 0.25*Math.max(0, f - T1*1.6));
        H[i] = Math.max(0, Math.min(1, h0*0.75)); TH[i] = C[i]*(1 - Math.min(1, m/0.7)); TK[i] = C[i]*Math.min(1, m); }
      return [H, C, TH, TK]; } },
  washes: { cat: 'Marks', label: 'Washes', ins: [], outs: ['first', 'second'],
    params: [TOUCH_R('amount', 'Pigment', 100, 30, 250), TOUCH_R('size', 'Wash Size', 100, 40, 250), TOUCH_R('wet', 'Wetness', 50), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 6,
    run(E, n){ const { ww, wh, num, ctx } = E, seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0;
      return withSeed(seed, () => touchWashes(ww, wh, num(n, 'amount', 100)/100, num(n, 'size', 100)/100, num(n, 'wet', 50)/100)); } },
  pigment: { cat: 'Light & Color', label: 'Pigment', ins: ['paper', 'density', 'color', 'runs to'], outs: ['image'], req: true, io: { ins: ['image', 'field', 'colour', 'value'], outs: ['image'] },
    params: [TOUCH_R('wet', 'Wetness', 50)], cost: () => 4,
    run(E, n){ const { ww, wh, input, num, asField, asImage, ctx } = E, D = asField(input(n, 2)); if(!D) return null;
      const img = asImage(input(n, 1) ?? 1), c = input(n, 3), col = Array.isArray(c) ? c : [0.18, 0.36, 0.54], dv = input(n, 4);
      return [touchPigment(D, img, ww, wh, col, num(n, 'wet', 50)/100, typeof dv === 'number' ? dv*360 : (ctx.light ?? 0))]; } },


  terrain: { cat: 'Noise', label: 'Terrain', ins: [], outs: ['height'],
    params: [TOUCH_R('scale', 'Scale', 100, 40, 300), TOUCH_R('crests', 'Crests', 22), TOUCH_R('variant', 'Variation', 0, 0, 99)], cost: () => 3,
    run(E, n){ const { ww, wh, N, unit, num, ctx } = E;
      const sc = 100/Math.max(1, num(n, 'scale', 100))*(1 + 1.2*(+ctx.fill || 0)), cr = num(n, 'crests', 22)/100, seed = ((ctx.seed >>> 0) + Math.round(num(n, 'variant', 0))*7919) >>> 0;
      return withSeed(seed, () => {
        const broad = fbmSampler(3, 4), ridge = fbmSampler(5, 3), warp = fbmSampler(3, 2), H = new Float32Array(N);
        for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
          const u = x/unit*sc, v = y/unit*sc, wu = u + (warp(u*0.5, v*0.5) - 0.5)*0.6, wv = v + (warp(v*0.5 + 3.1, u*0.5 + 1.7) - 0.5)*0.6;
          const r = 1 - Math.abs(ridge(wu*0.6, wv*0.6)*2 - 1);
          H[y*ww + x] = (1 - cr)*broad(wu*0.45, wv*0.45) + cr*r*r*r;
        }
        let lo = Infinity, hi = -Infinity; for(let i = 0; i < N; i++){ if(H[i] < lo) lo = H[i]; if(H[i] > hi) hi = H[i]; }
        for(let i = 0; i < N; i++) H[i] = (H[i] - lo)/Math.max(1e-6, hi - lo);


        const room = wordsRoom(ctx, ww, wh, 0.3, 2.2);
        if(room){ let m = 0, wsum = 0; for(let i = 0; i < N; i++){ const k = 1 - room[i]; m += H[i]*k; wsum += k; }
          const lev = wsum > 0 ? m/wsum + 0.013 : 0.5; for(let i = 0; i < N; i++) H[i] = H[i]*room[i] + lev*(1 - room[i]); }
        return [H]; }); } },





  contours: { cat: 'Marks', label: 'Contour Lines', ins: ['height'], outs: ['lines'], req: true,
    params: [TOUCH_R('levels', 'Levels', 20, 3, 60), TOUCH_R('weight', 'Line Weight', 100, 25, 400), TOUCH_R('index', 'Heavy Line Every', 5, 0, 10), TOUCH_R('strength', 'Strength', 90)], cost: () => 2,
    run(E, n){ const { ww, wh, N, unit, num, input, asField } = E, H = asField(input(n, 1)); if(!H) return null;

      const levels = Math.max(3, Math.round(num(n, 'levels', 20))), lw0 = unit*0.0011*num(n, 'weight', 100)/100, lw = Math.max(0.5, lw0), lwIdx = Math.max(0.5, lw0*2.1);
      const fade = Math.min(1, lw0/0.5), fadeIdx = Math.min(1, lw0*2.1/0.5);
      const every = Math.round(num(n, 'index', 5)), st = num(n, 'strength', 90)/100, LN = new Float32Array(N);
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
        const i = y*ww + x, v = H[i]*levels;
        const gx = (H[y*ww + Math.min(ww - 1, x + 1)] - H[y*ww + Math.max(0, x - 1)])*0.5*levels, gy = (H[Math.min(wh - 1, y + 1)*ww + x] - H[Math.max(0, y - 1)*ww + x])*0.5*levels;
        const g = Math.max(1e-4, Math.hypot(gx, gy)), f = v - Math.floor(v), dist = Math.min(f, 1 - f)/g;
        const k = Math.round(v), idx = every > 0 && k % every === 0, half = (idx ? lwIdx : lw)*0.5;
        LN[i] = Math.max(0, Math.min(1, half + 0.5 - dist))*(idx ? fadeIdx : 0.8*fade)*st;
      }
      return [LN]; } },
  weave: { cat: 'Textures', label: 'Weave', ins: [], outs: ['shade', 'sheen'],
    params: [TOUCH_R('weave', 'Weave', 50), TOUCH_R('scale', 'Scale', 100, 50, 400)], cost: () => 6,







    run(E, n){ const { ww, wh, unit, ctx, num } = E;
      const W = weaveAt(num(n, 'weave', 50)/100), zoom = num(n, 'scale', 100)/100;
      const LB = lightBasis(ctx.light ?? 315), flatD = Math.max(0.05, LB.flat), threadGloss = 0.12 + W.sheen*0.55;
      const p = Math.max(2, unit*W.pitch*zoom);
      const seedA = (Math.random()*4294967296) >>> 0, seedB = Math.random()*1000;

      const hash = v => { let x = ((v*1024) | 0) ^ seedA; x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); x ^= x >>> 16; return (x >>> 0)/4294967296; };
      const lump = (i, t) => { const a = Math.floor(t), f = t - a, u = f*f*(3 - 2*f); return hash(i*31.7 + a)*(1 - u) + hash(i*31.7 + a + 1)*u; };
      const slubAmp = W.slub*0.9;
      const top = (pat, i, j) => pat === 2 ? ((i + j) & 1) === 0 : pat === 1 ? ((((i - j) % 3) + 3) % 3) < 2 : ((i*2 + j) % 5) === 0;

      const Lx = LB.Lx, Ly = LB.Ly, Lz = LB.Lz, Hx = LB.Hx, Hy = LB.Hy, Hz = LB.Hz, spPow = 4 + threadGloss*120, spK = 0.15 + threadGloss*0.85;
      let tS = 0, tP = 0;


      const TB = 256, PROF = new Float32Array(TB + 1), SINF = new Float32Array(TB + 1), COSF = new Float32Array(TB + 1);
      for(let q = 0; q <= TB; q++){ const t = q/TB; PROF[q] = Math.pow(Math.max(0, 1 - t*t), 0.5*W.round); SINF[q] = Math.sin(Math.PI*t); COSF[q] = Math.cos(Math.PI*t); }
      const thread = (warp, a, f, onTop, idx, along, toneK) => {
        const qa = ((a < 0 ? -a : a)*TB + 0.5) | 0, qf = (f*TB + 0.5) | 0;
        const ht = PROF[qa]*(0.78 + 0.22*SINF[qf]);

        const s1 = a*0.62*W.round, s2 = COSF[qf]*0.24*(onTop ? 1 : -1);
        let nx = warp ? s1 : s2, ny = warp ? s2 : s1, nz = 1; const l = Math.sqrt(nx*nx + ny*ny + 1); nx /= l; ny /= l; nz /= l;
        const diff = Math.max(0, nx*Lx + ny*Ly + nz*Lz), nh = Math.max(0, nx*Hx + ny*Hy + nz*Hz), rel = Math.min(1.6, diff/flatD);
        const fibre = 0.94 + 0.12*hash(Math.floor(along)*17.3 + idx);
        tS = (0.82 + 0.16*ht)*fibre*toneK*(0.76 + 0.24*rel); tP = W.sheen > 0 ? W.sheen*Math.pow(nh, spPow)*spK*1.4 : 0;
      };
      let oS = 0, oP = 0;
      const shadeAt = (pat, i, j, fu, fv, aw, af, cW, cF, tW, tF) => {
        const warpTop = top(pat, i, j);

        const a = warpTop ? cW : cF, b = (warpTop ? cF : cW)*(1 - a), g = 1 - a - b;
        let S = 0, P = 0;
        if(a > 0){ if(warpTop) thread(true, Math.max(-1, Math.min(1, aw)), fv, true, i, fu*7.0 + i*3.1, tW); else thread(false, Math.max(-1, Math.min(1, af)), fu, true, j, fv*7.0 + j*2.7, tF); S += tS*a; P += tP*a; }
        if(b > 0){ if(warpTop) thread(false, Math.max(-1, Math.min(1, af)), fu, false, j, fv*7.0 + j*2.7, tF); else thread(true, Math.max(-1, Math.min(1, aw)), fv, false, i, fu*7.0 + i*3.1, tW); S += tS*b; P += tP*b; }
        if(g > 0){

          const edge = Math.min(Math.abs(Math.abs(aw) - 1)*W.tw, Math.abs(Math.abs(af) - 1)*W.tw);
          S += (0.72 - Math.min(0.24, edge*1.2))*g;
        }
        oS = S; oP = P;
      };

      const toneOf = new Map(), tone = key => { let v = toneOf.get(key); if(v === undefined){ v = 1 + (hash(key*7.13 + 3.7) - 0.5)*0.1*(0.5 + W.slub); toneOf.set(key, v); } return v; };
      const N = ww*wh, SH = new Float32Array(N), SP = new Float32Array(N), wob = 0.08 + W.slub*0.18;
      for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){

        const u0 = x/p, v0 = y/p;
        const u = u0 + wob*Math.sin(v0*0.45 + Math.floor(u0)*1.7), v = v0 + wob*Math.sin(u0*0.45 + Math.floor(v0)*2.3);
        const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
        const thW = W.tw*(1 + slubAmp*(lump(i, v*0.11 + seedB) - 0.5)*1.6), thF = W.tw*(1 + slubAmp*(lump(j + 500, u*0.11) - 0.5)*1.6);
        const aw = (fu - 0.5)/(thW/2), af = (fv - 0.5)/(thF/2);

        const cW = Math.max(0, Math.min(1, (1 - Math.abs(aw))*p*thW/2 + 0.5)), cF = Math.max(0, Math.min(1, (1 - Math.abs(af))*p*thF/2 + 0.5));
        const tW = tone(i), tF = tone(j + 100000);
        shadeAt(W.patA, i, j, fu, fv, aw, af, cW, cF, tW, tF);
        let shade = oS, spec = oP;
        if(W.patB !== W.patA && W.mix > 0){
          shadeAt(W.patB, i, j, fu, fv, aw, af, cW, cF, tW, tF);
          shade = shade + (oS - shade)*W.mix; spec = spec + (oP - spec)*W.mix;
        }

        if(W.fuzz > 0) shade += (hash(x*0.731 + y*91.17) - 0.5)*W.fuzz*0.22;
        const k = y*ww + x; SH[k] = shade; SP[k] = spec;
      }
      return [SH, SP];
    } },

  cloth: { cat: 'Textures', label: 'Cloth & Details', ins: ['shade', 'sheen', 'fabric hue', 'light hue'], outs: ['image'],
    io: { ins: ['field', 'field', 'colour', 'colour'], outs: ['image'] },
    params: [TOUCH_R('details', 'Details', 42), TOUCH_R('scale', 'Scale', 100, 50, 400)], cost: () => 18,






    run(E, n){ const { ww, wh, unit, ctx, input, num, asField, asColour, hexCol, px } = E;
      const shadeF = asField(input(n, 1), 0.82), specF = asField(input(n, 2), 0);
      const fc = asColour(input(n, 3), hexCol((ctx.tints || [])[0] || '#808080')), lc = asColour(input(n, 4), hexCol((ctx.tints || [])[1] || '#FFFFFF'));
      const F = { r: fc[0]*255, g: fc[1]*255, b: fc[2]*255 }, Lc = { r: lc[0]*255, g: lc[1]*255, b: lc[2]*255 };
      const amt = num(n, 'details', 42)/100, zoom = num(n, 'scale', 100)/100, light = ctx.light ?? 315, GL = ctx.glow || null;
      const N = ww*wh, d = new Float32Array(N*3);
      const lr0 = 1 + (Lc.r/255 - 1)*0.3, lg0 = 1 + (Lc.g/255 - 1)*0.3, lb0 = 1 + (Lc.b/255 - 1)*0.3;
      for(let k = 0; k < N; k++){ const s = shadeF[k], sp = specF[k];
        d[k*3] = Math.max(0, Math.min(255, F.r*s*lr0 + Lc.r*sp)); d[k*3+1] = Math.max(0, Math.min(255, F.g*s*lg0 + Lc.g*sp)); d[k*3+2] = Math.max(0, Math.min(255, F.b*s*lb0 + Lc.b*sp)); }
      const tri = (x, c, r) => Math.max(0, 1 - Math.abs(x - c)/r);
      const dS = tri(amt, 0.15, 0.2), dL = tri(amt, 0.42, 0.22), dB = tri(amt, 0.68, 0.22), dR = tri(amt, 0.95, 0.22);
      const seedA = Math.random()*1000, hash = v => { const s = Math.sin(v*127.1 + seedA)*43758.5453; return s - Math.floor(s); };
      const H = new Float32Array(N), cov = new Float32Array(N), alb = new Float32Array(N*3);
      const shine = new Float32Array(N), metal = new Uint8Array(N), TG = GL ? new Float32Array(N) : null;
      const over = (i, a, c, s, m) => { if(a <= 0) return; const o = 1 - a, q = i*3;
        alb[q] = alb[q]*o + c.r*a; alb[q+1] = alb[q+1]*o + c.g*a; alb[q+2] = alb[q+2]*o + c.b*a;
        cov[i] = cov[i]*o + a; shine[i] = shine[i]*o + s*a; if(m && a > 0.5) metal[i] = 1; else if(a > 0.5) metal[i] = 0; };
      const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, smooth = (a, b, v) => { const t = clamp01((v - a)/(b - a)); return t*t*(3 - 2*t); };
      const g = unit;
      const thread = { r: Math.min(255, F.r*0.45 + Lc.r*0.6), g: Math.min(255, F.g*0.45 + Lc.g*0.6), b: Math.min(255, F.b*0.45 + Lc.b*0.5) };


      const SEAM_STITCHES = ['dashed', 'zigzag', 'cross', 'herringbone', 'chain', 'blanket', 'wave', 'satindiamond'];
      const seamStitch = SEAM_STITCHES[Math.floor(Math.random()*SEAM_STITCHES.length)];
      const seams = []; const ns = 2 + Math.floor(Math.random()*2);
      for(let k = 0; k < ns; k++) seams.push({ vert: Math.random() < 0.5, at: (0.14 + Math.random()*0.72) });
      const seamOn = Math.max(dS, dR, dL*0.4, dB*0.6);
      const bR = g*0.026*zoom;
      seams.forEach((sm, k) => { sm.side = Math.random() < 0.5 ? -1 : 1; sm.ph = Math.random()*6.283; sm.buttons = k === 0 && dB > 0.02; sm.band = sm.buttons ? bR*2.7 : g*0.022*zoom; });
      const ditch = Math.max(1.2, g*0.0035*zoom), lam = g*0.016*zoom, tw = Math.max(1.6, px(7)*zoom);
      for(const sm of seams){
        if(seamOn <= 0.02) break;
        const atG = sm.at*(sm.vert ? ww : wh), len = sm.vert ? wh : ww, band = sm.band, pkW = g*0.013*zoom, reachD = band*1.2 + pkW*3;


        const fold = 1.7*seamOn, dig = 1.3*seamOn, pk = 0.55*seamOn*(0.5 + 1.4*dS);
        const lo = Math.max(0, Math.floor(atG - reachD)), hi = Math.min(sm.vert ? ww : wh, Math.ceil(atG + reachD));
        for(let c = lo; c < hi; c++){
          const dd = (c - atG)*sm.side, ad = Math.abs(dd);
          const base = dd > 0 ? fold*smooth(0, ditch*2.2, dd)*(1 - smooth(band*0.82, band*1.12, dd))
                              : fold*0.3*smooth(0, ditch*2.2, -dd)*Math.exp(dd/(band*0.5))*(1 - smooth(reachD*0.7, reachD, ad));
          const dip = -dig*Math.exp(-(dd/ditch)*(dd/ditch)), env = Math.exp(-ad/pkW)*(1 - smooth(reachD*0.7, reachD, ad));
          for(let t = 0; t < len; t++){
            const i = sm.vert ? t*ww + c : c*ww + t;
            const wave = Math.sin(6.2832*(t + 0.55*ad)/lam + 1.6*Math.sin(t/(lam*3.7) + sm.ph));
            H[i] += base + dip + pk*wave*env*(0.6 + 0.4*Math.sin(t/(lam*9) + sm.ph*2));
          }
        }
      }



      const sw = Math.max(dS, dR*0.8, dB*0.7);
      if(seamOn > 0.02 && sw > 0.02){
        const mk = document.createElement('canvas'); mk.width = ww; mk.height = wh;
        const mx = mk.getContext('2d', CPU);
        for(const sm of seams){
          const atG = sm.at*(sm.vert ? ww : wh), len = sm.vert ? wh : ww;
          const P = (t, o) => sm.vert ? [atG + o*sm.side, t] : [t, atG + o*sm.side];
          const offs = sm.buttons ? [sm.band*0.12, sm.band*0.9] : (amt > 0.25 ? [sm.band*0.24, sm.band*0.66] : [sm.band*0.36]);
          offs.forEach((off, r) => {
            const sp = { period: g*0.02*zoom, amp: g*0.006*zoom, width: tw, side: (r ? -1 : 1) };
            drawStitch(mx, pathFromPoints([P(0, off), P(len, off)], false), sm.buttons ? 'running' : seamStitch, { ...sp, color: '#fff' });
          });
        }
        const A = mx.getImageData(0, 0, ww, wh).data, m = new Float32Array(N);
        for(let i = 0; i < N; i++) m[i] = A[i*4+3]/255;
        const rb = Math.max(1, Math.round(tw*0.3)), tmp = new Float32Array(N), sm2 = new Float32Array(N);
        for(let pass = 0; pass < 2; pass++){
          const src = pass ? sm2 : m;
          for(let y = 0; y < wh; y++){ let s = 0; const r = y*ww; for(let x = -rb; x <= rb; x++) s += src[r + Math.min(ww - 1, Math.max(0, x))];
            for(let x = 0; x < ww; x++){ tmp[r + x] = s/(2*rb + 1); s += src[r + Math.min(ww - 1, x + rb + 1)] - src[r + Math.max(0, x - rb)]; } }
          for(let x = 0; x < ww; x++){ let s = 0; for(let y = -rb; y <= rb; y++) s += tmp[Math.min(wh - 1, Math.max(0, y))*ww + x];
            for(let y = 0; y < wh; y++){ sm2[y*ww + x] = s/(2*rb + 1); s += tmp[Math.min(wh - 1, y + rb + 1)*ww + x] - tmp[Math.max(0, y - rb)*ww + x]; } }
        }
        const thH = tw*0.6*sw, per = tw*0.9;
        for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
          const i = y*ww + x, a = m[i]; if(a <= 0.01) continue;
          H[i] += sm2[i]*thH;
          const tf = 0.84 + 0.16*Math.sin((x + y)*4.443/per);
          over(i, a*sw, { r: thread.r*tf, g: thread.g*tf, b: thread.b*tf }, 0.25, false);
          if(TG) TG[i] = Math.max(TG[i], a*sw);
        }
      }


      if(dR > 0.02 && seamOn > 0.02){
        const r = g*0.0095*zoom, rH = r*0.45*dR, step = g*0.075*zoom, R2 = r*2.2;
        for(const sm of seams){
          if(sm.buttons) continue;
          const atG = sm.at*(sm.vert ? ww : wh), len = sm.vert ? wh : ww, tarnish = 0.25 + Math.random()*0.5;
          for(let t = step*(0.4 + Math.random()*0.3); t < len; t += step){
            const cx = sm.vert ? atG + sm.band*0.45*sm.side : t, cy = sm.vert ? t : atG + sm.band*0.45*sm.side;
            const tn = tarnish*(0.6 + Math.random()*0.8);
            for(let y = Math.max(0, Math.floor(cy - R2)); y < Math.min(wh, Math.ceil(cy + R2)); y++) for(let x = Math.max(0, Math.floor(cx - R2)); x < Math.min(ww, Math.ceil(cx + R2)); x++){
              const i = y*ww + x, rho = Math.hypot(x - cx, y - cy), e = rho/r;
              if(e < 1.02){
                const dome = rH*(0.55 + 0.45*Math.sqrt(Math.max(0, 1 - e*e))) - rH*0.14*Math.exp(-(((e - 0.62)/0.07)**2));
                const a = clamp01(r - rho + 0.5); H[i] = H[i]*(1 - a) + (H[i] + dome)*a;
                const rim = e*e*tn, warm = 0.78 + 0.22*(1 - e);
                over(i, a, { r: (190*warm)*(1 - rim) + 88*rim, g: (112*warm)*(1 - rim) + 62*rim, b: (60*warm)*(1 - rim) + 40*rim }, 1, true);
              } else if(e < 2.2){
                H[i] += rH*0.22*Math.max(0, 1 - (e - 1)/0.4) - rH*0.1*Math.sin(Math.PI*clamp01((e - 1.4)/0.8));
              }
            }
          }
        }
      }



      if(dB > 0.02 && seamOn > 0.02){
        const sm = seams[0], atG = sm.at*(sm.vert ? ww : wh), len = sm.vert ? wh : ww, step = g*0.15*zoom;
        const MATS = [ { c: { r: 72, g: 50, b: 34 }, s: 0.75, grain: 'mottle' }, { c: { r: 232, g: 226, b: 214 }, s: 0.85, grain: 'nacre' },
                       { c: { r: 150, g: 104, b: 64 }, s: 0.25, grain: 'rings' }, { c: { r: Math.min(255, F.r*0.85 + 26), g: Math.min(255, F.g*0.85 + 24), b: Math.min(255, F.b*0.85 + 22) }, s: 0.55, grain: 'none' } ];
        const mat = MATS[Math.floor(Math.random()*MATS.length)], crossed = Math.random() < 0.5;
        const bH = bR*0.3*dB, hr = bR*0.085, ho = bR*0.22, thw = bR*0.1;
        const holes = [[-ho, -ho], [ho, -ho], [-ho, ho], [ho, ho]];
        const strands = crossed ? [[holes[0], holes[3]], [holes[1], holes[2]]] : [[holes[0], holes[1]], [holes[2], holes[3]]];
        const segD = (qx, qy, [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, t = clamp01(((qx - ax)*vx + (qy - ay)*vy)/(vx*vx + vy*vy)); return Math.hypot(qx - ax - vx*t, qy - ay - vy*t); };
        for(let t = step*(0.5 + Math.random()*0.3); t < len - bR; t += step){
          const cx = sm.vert ? atG + sm.band*0.5*sm.side : t, cy = sm.vert ? t : atG + sm.band*0.5*sm.side, rot = Math.random()*0.5;
          const cs = Math.cos(rot), sn = Math.sin(rot);
          for(let y = Math.max(0, Math.floor(cy - bR - 1)); y < Math.min(wh, Math.ceil(cy + bR + 1)); y++) for(let x = Math.max(0, Math.floor(cx - bR - 1)); x < Math.min(ww, Math.ceil(cx + bR + 1)); x++){
            const i = y*ww + x, dx = x - cx, dy = y - cy, rho = Math.hypot(dx, dy), e = rho/bR;
            if(e > 1.02) continue;
            const a = clamp01(bR - rho + 0.5);
            let hgt = e > 0.8 ? bH*(1 - 0.5*((e - 0.8)/0.2)**2) : e > 0.68 ? bH*(0.8 + 0.2*smooth(0.68, 0.8, e)) : bH*(0.8 - 0.07*(1 - (e/0.68)**2));
            let k = 1;
            if(mat.grain === 'mottle') k = 0.82 + 0.3*hash(Math.floor(dx*0.18 + 9)*7.1 + Math.floor(dy*0.18 + 9)*3.3 + t)*(0.5 + 0.5*Math.sin(dx*0.07 + dy*0.05 + t));
            else if(mat.grain === 'rings') k = 0.86 + 0.14*Math.sin(Math.hypot(dx + bR*0.9, dy*0.6)*0.9);
            else if(mat.grain === 'nacre') k = 0.94 + 0.06*Math.sin(dx*0.21 + Math.sin(dy*0.17)*2);
            let col = { r: mat.c.r*k, g: mat.c.g*k, b: mat.c.b*k }, s = mat.s;
            if(mat.grain === 'nacre'){ const ph = dx*0.09 + dy*0.13; col = { r: col.r*(0.97 + 0.03*Math.sin(ph)), g: col.g*(0.97 + 0.03*Math.sin(ph + 2.1)), b: col.b*(0.97 + 0.03*Math.sin(ph + 4.2)) }; }
            const ux = dx*cs + dy*sn, uy = -dx*sn + dy*cs;
            let inHole = 0; for(const [hx, hy] of holes) inHole = Math.max(inHole, clamp01(hr - Math.hypot(ux - hx, uy - hy) + 0.5));
            if(inHole > 0){ hgt = hgt*(1 - inHole) + bH*0.15*inHole; col = { r: col.r*(1 - inHole*0.75), g: col.g*(1 - inHole*0.75), b: col.b*(1 - inHole*0.75) }; }
            let thd = Infinity; for(const s2 of strands) thd = Math.min(thd, segD(ux, uy, s2[0], s2[1]));
            if(thd < thw*0.6){
              const q = clamp01(1 - thd/(thw*0.6)), ta = clamp01((thw*0.6 - thd) + 0.5);
              hgt = Math.max(hgt, bH*0.74 + Math.sqrt(q)*thw*0.6);
              const tf = 0.84 + 0.16*Math.sin((ux + uy)*4.443/(thw*0.9));
              col = { r: col.r*(1 - ta) + thread.r*tf*ta, g: col.g*(1 - ta) + thread.g*tf*ta, b: col.b*(1 - ta) + thread.b*tf*ta }; s = s*(1 - ta) + 0.25*ta;
            }
            H[i] = H[i]*(1 - a) + (H[i] + hgt)*a;
            over(i, a*dB, col, s, false);
          }
        }
      }

      const o = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) };
      let any = false; for(let i = 0; i < N && !any; i++) if(H[i] !== 0 || cov[i] !== 0) any = true;
      if(!any){ for(let i = 0; i < N; i++){ o.r[i] = d[i*3]/255; o.g[i] = d[i*3+1]/255; o.b[i] = d[i*3+2]/255; } return [o]; }
      const Ls = lightSparse(H, ww, wh, { light, relief: 1, gloss: 0.72, shadow: 0.7, ao: 0.45, ambient: 0.4 });
      const fl = Ls.flat || 1;
      for(let i = 0; i < N; i++){
        const kk = Ls.light[i]/fl, c = cov[i], q = i*3;
        let r = d[q], gg = d[q+1], b = d[q+2];
        if(kk !== 1 || c !== 0){
          const sp = Ls.spec[i]*shine[i];
          r *= (1 - c)*kk; gg *= (1 - c)*kk; b *= (1 - c)*kk;
          if(c > 0){
            const mk = metal[i] ? 0.55 : 1;
            r += alb[q]*kk*mk*lr0; gg += alb[q+1]*kk*mk*lg0; b += alb[q+2]*kk*mk*lb0;
            if(sp > 0){
              if(metal[i]){ const ic = 1/Math.max(1e-3, c); r += sp*Math.min(255, alb[q]*ic*1.5); gg += sp*Math.min(255, alb[q+1]*ic*1.5); b += sp*Math.min(255, alb[q+2]*ic*1.5); }
              else { r += sp*Lc.r*0.8; gg += sp*Lc.g*0.8; b += sp*Lc.b*0.8; }
            }
          }
        }
        if(TG && TG[i] > 0){ const e = 255*TG[i]*0.9; r += GL.r*e; gg += GL.g*e; b += GL.b*e; }
        o.r[i] = Math.min(255, r)/255; o.g[i] = Math.min(255, gg)/255; o.b[i] = Math.min(255, b)/255;
      }
      return [o];
    } },
};













function paneLayout(ww, wh, zoom, amt, order, more = {}){
  const unit = Math.min(ww, wh), N = ww*wh, sep = unit*0.1*zoom;
  const kind = order < 0.3 ? 'random' : order < 0.55 ? 'pattern' : order < 0.8 ? 'rose' : 'grid';

  const S = [];
  if(kind === 'random'){
    const jit = 0.5 - order*0.7;
    for(let gy = -1; gy <= Math.ceil(wh/sep) + 1; gy++) for(let gx = -1; gx <= Math.ceil(ww/sep) + 1; gx++){
      const ox = (gy % 2 ? 0.5 : 0)*order*1.6;
      S.push([(gx + 0.5 + ox + (Math.random()*2 - 1)*jit)*sep, (gy + 0.5 + (Math.random()*2 - 1)*jit)*sep, -1, 0]);
    }
  } else if(kind === 'pattern'){

    const lat = Math.floor(Math.random()*3), jit = sep*0.04*(1 - (order - 0.3)/0.25), cyc = 2 + Math.floor(Math.random()*2);
    const R = Math.ceil(Math.hypot(ww, wh)/sep) + 2;
    for(let gy = -2; gy <= R; gy++) for(let gx = -2; gx <= R; gx++){
      let x, y;
      if(lat === 0){ x = (gx + 0.5*(gy & 1))*sep*1.15; y = gy*sep*0.58; }
      else if(lat === 1){ x = (gx + 0.5*(gy & 1))*sep; y = gy*sep*0.866; }
      else { x = (gx + 0.5*(gy & 1))*sep*1.4; y = gy*sep*0.6; }
      if(x < -sep*2 || y < -sep*2 || x > ww + sep*2 || y > wh + sep*2) continue;
      S.push([x + (Math.random()*2 - 1)*jit, y + (Math.random()*2 - 1)*jit, -2, ((gx % cyc) + cyc + (gy % cyc)*(cyc - 1) + 9*cyc) % (cyc*2)]);
    }
  } else if(kind === 'grid'){
    const g = sep*0.9;
    for(let gy = -1; gy <= Math.ceil(wh/g) + 1; gy++) for(let gx = -1; gx <= Math.ceil(ww/g) + 1; gx++)
      S.push([(gx + 0.5)*g, (gy + 0.5)*g, -2, (gx + 2*gy + 100) % 4]);
  } else {
    const cx = ww/2, cy = wh/2, sym = Math.random() < 0.5 ? 6 : 8, jit = (1 - order)*0.6*sep, K = Math.ceil(Math.hypot(ww, wh)/2/sep) + 1;
    S.push([cx, cy, 0, 0]);
    for(let k = 1; k <= K; k++){ const n = sym*k, off = (k % 2)*0.5;
      for(let j = 0; j < n; j++){ const a = (j + off)/n*Math.PI*2, r = k*sep;
        S.push([cx + Math.cos(a)*r + (Math.random()*2 - 1)*jit, cy + Math.sin(a)*r + (Math.random()*2 - 1)*jit, k, j]); } }
  }


  const variety = more.variety || 0;
  if(variety > 0 && kind === 'random'){ const extra = [];
    for(const s0 of S){ if(Math.random() > variety*0.55) continue; const k = 2 + Math.floor(Math.random()*4*variety);
      for(let j = 0; j < k; j++) extra.push([s0[0] + (Math.random() - 0.5)*sep*0.9, s0[1] + (Math.random() - 0.5)*sep*0.9, -1, 0]); }
    S.push(...extra); }

  const RHY = [0, 3, 8, 6, 4, 9].slice(0, 4 + Math.floor(Math.random()*2));
  const slot = S.map(s => s[2] >= 0 ? (s[2]*3 + (s[3] % 2)*5) % 10 : s[2] === -2 ? RHY[s[3] % RHY.length] : Math.floor(Math.random()*10));
  const own = S.map(() => Math.random());

  const bs = sep*1.15, bw = Math.ceil(ww/bs) + 4, bh = Math.ceil(wh/bs) + 4, B2 = new Array(bw*bh);
  S.forEach((s, i) => { const bx = Math.floor(s[0]/bs) + 2, by = Math.floor(s[1]/bs) + 2; if(bx < 0 || by < 0 || bx >= bw || by >= bh) return; (B2[by*bw + bx] || (B2[by*bw + bx] = [])).push(i); });
  const lw = Math.max(0.6, unit*0.0065*amt);
  const lead = new Float32Array(N), edge = new Float32Array(N), pane = new Float32Array(N), pal = new Float32Array(N), win = new Float32Array(N).fill(1);



  const frame = more.frame || 0, mg = unit*0.07;
  const lancet = (L, Rr, top, bot) => (x, y) => {
      const half = (Rr - L)/2, rad = (Rr - L)*0.86, spring = top + Math.sqrt(Math.max(0, rad*rad - (rad - half)**2));
      let d = Math.min(x - L, Rr - x, bot - y);
      if(y < spring){ const dl = rad - Math.hypot(x - (L + rad), y - spring), dr = rad - Math.hypot(x - (Rr - rad), y - spring); d = Math.min(d, dl, dr); }
      return d; };
  const arc3 = (() => { const gap = unit*0.05, wd = (ww - mg*2 - gap*2)/3, A = [0, 1, 2].map(k => lancet(mg + k*(wd + gap), mg + k*(wd + gap) + wd, mg + (k === 1 ? 0 : wh*0.08), wh - mg));
    return (x, y) => Math.max(A[0](x, y), A[1](x, y), A[2](x, y)); })();
  const frameD = frame === 1 ? lancet(mg, ww - mg, mg, wh - mg) : frame === 2 ? (x, y) => Math.min(ww, wh)/2 - mg - Math.hypot(x - ww/2, y - wh/2) : frame === 3 ? arc3 : null;


  const inW = more.room ? more.room.map(v => v < 0.5 ? 1 : 0) : null, dIn = inW ? chamferDistance(inW.map(v => 1 - v), ww, wh) : null, dOut = inW ? chamferDistance(inW, ww, wh) : null;
  const joint = new Float32Array(N);
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const bx = Math.floor(x/bs) + 2, by = Math.floor(y/bs) + 2;
    let best = -1, bd = Infinity;
    for(let j = by - 1; j <= by + 1; j++) for(let i = bx - 1; i <= bx + 1; i++){ if(i < 0 || j < 0 || i >= bw || j >= bh) continue; const L = B2[j*bw + i]; if(!L) continue;
      for(const k of L){ const dx = S[k][0] - x, dy = S[k][1] - y, d = dx*dx + dy*dy; if(d < bd){ bd = d; best = k; } } }

    let e = Infinity, e2 = Infinity; const s1 = S[best];
    for(let j = by - 1; j <= by + 1; j++) for(let i = bx - 1; i <= bx + 1; i++){ if(i < 0 || j < 0 || i >= bw || j >= bh) continue; const L = B2[j*bw + i]; if(!L) continue;
      for(const k of L){ if(k === best) continue; const s2 = S[k], gx = s2[0] - s1[0], gy = s2[1] - s1[1], gl = Math.hypot(gx, gy) || 1;
        const dd = ((x - s1[0])*gx + (y - s1[1])*gy)/gl, ed = gl/2 - dd; if(ed < e){ e2 = e; e = ed; } else if(ed < e2) e2 = ed; } }
    const p = y*ww + x;
    let own2 = own[best], lwHere = lw;
    if(frameD){ const fd = frameD(x, y), af = Math.abs(fd);
      if(fd < 0){ win[p] = 0; own2 = (own2 + 0.5) % 1; }
      if(af/1.8 < e){ e2 = e; e = af/1.8; lwHere = lw; } else if(af/1.8 < e2) e2 = af/1.8; }
    let slotHere = slot[best];
    if(inW){ if(inW[p]){ e = dIn[p]/1.8; e2 = Infinity; own2 = 0.97; slotHere = 9; } else { const af = dOut[p]/1.8; if(af < e){ e2 = e; e = af; } else if(af < e2) e2 = af; } }
    const q = e/lwHere;
    lead[p] = q < 1 ? Math.sqrt(Math.max(0, 1 - q*q)) : 0; edge[p] = Math.min(1, e/(lw*8)); pane[p] = own2; pal[p] = (slotHere + 0.5)/10;
    joint[p] = lead[p] > 0 ? Math.max(0, 1 - e2/(lw*2.4)) : 0;
  }
  return { lead, edge, pane, pal, win, joint };
}









function litGlass(F, ww, wh, colA, colB, light, relief, more = {}){
  const { lead, edge, pane, pal } = F, win = F.win || null, scene = more.scene || null, sceneK = more.sceneK || 0, tex = more.texture || 0, refl = more.reflect ?? 1, unit = Math.min(ww, wh), N = ww*wh, lwPx = Math.max(0.6, unit*0.0065)*relief;
  const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t), A = colA, Bc = colB, AMBER = [214, 152, 40], GREEN = [46, 122, 62], PALE = [232, 224, 196];
  const PAL = [A, A, mixA(A, [0, 0, 0], 0.35), Bc, Bc, mixA(Bc, AMBER, 0.5), AMBER, GREEN, mixA(A, PALE, 0.6), PALE];
  const fbm = (cells, oct) => { const gs = []; for(let o = 0; o < oct; o++){ const g = Math.max(2, Math.round(cells*Math.pow(2, o))) + 1; gs.push({ g, grid: makeNoiseGrid(g, g), a: Math.pow(0.5, o) }); }
    const nm = gs.reduce((s, o) => s + o.a, 0); return (u, v) => { let s = 0; for(const o of gs) s += sampleNoiseGrid(o.grid, o.g, o.g, u*(o.g - 1), v*(o.g - 1))*o.a; return s/nm; }; };
  const streak = fbm(4, 3), tooth = fbm(18, 2);


  const tri = (t, c) => Math.max(0, 1 - Math.abs(t - c)/0.34), wHam = tex > 0 ? tri(tex, 0.34) : 0, wSeed = tex > 0 ? tri(tex, 0.67) : 0, wOpal = Math.max(0, (tex - 0.67)/0.33);
  const swirl = tex > 0.5 ? fbm(3, 4) : null;

  let paneCol = null;
  if(scene && sceneK > 0){ paneCol = new Map();
    for(let i = 0; i < N; i++){ if(lead[i] > 0 || (win && win[i] < 0.5)) continue; const k = pane[i]; let a = paneCol.get(k); if(!a){ a = [0, 0, 0, 0]; paneCol.set(k, a); } a[0] += scene.r[i]; a[1] += scene.g[i]; a[2] += scene.b[i]; a[3]++; }
    for(const a of paneCol.values()){ const m = (a[0] + a[1] + a[2])/(3*a[3]);

      const mm = 0.5 + (m - 0.5)*1.35; for(let c = 0; c < 3; c++) a[c] = Math.max(18, Math.min(255, (mm + (a[c]/a[3] - m)*1.9)*255*1.05)); } }

  const H = new Float32Array(N);

  const JT = F.joint || null;
  for(let i = 0; i < N; i++){ const x = i % ww, y = (i/ww) | 0;
    H[i] = lead[i] > 0 ? lwPx*(1.1*Math.min(1, lead[i]*2.6) + 0.5 + (JT ? JT[i]*0.55 : 0)) : (tooth(x/unit*2, y/unit*2) - 0.5)*lwPx*0.35; }
  const L = lightHeights(H, ww, wh, { light, relief: 1, gloss: 0.45, shadow: 0.5, ao: 0.35, ambient: 0.4 });

  const lv = lightVec(light == null ? 315 : light), sunX = ww/2 - lv.lx*ww*0.45, sunY = wh/2 - lv.ly*wh*0.45, diag = Math.hypot(ww, wh);

  const tl = Math.min(1, Math.hypot(lv.lx, lv.ly)), el = (90 - tl*70)*Math.PI/180, lm2 = tl > 1e-6 ? tl : 1;
  const FX = -lv.lx/lm2*Math.cos(el), FY = -lv.ly/lm2*Math.cos(el), FZ = Math.sin(el), HL = Math.hypot(FX, FY, FZ + 1) || 1, HX = FX/HL, HY = FY/HL, HZ = (FZ + 1)/HL;

  const panes = new Map(), paneOf = p => { let P = panes.get(p); if(P) return P; const R = mulberry32((p*2147483647) >>> 0);
    const sh = 0.82 + R()*0.3, ang = R()*Math.PI, ta = R()*Math.PI*2, tm = 0.04 + R()*0.22;
    P = { sh, cs: Math.cos(ang), sn: Math.sin(ang), nx: Math.cos(ta)*tm, ny: Math.sin(ta)*tm, nz: Math.sqrt(1 - tm*tm), k: (p*997) % 1 }; panes.set(p, P); return P; };
  const bub = unit*0.022, hashB = (cx, cy, k) => { const s = Math.sin(cx*127.1 + cy*311.7 + k*74.7)*43758.5453; return s - Math.floor(s); };
  const r = new Float32Array(N), g = new Float32Array(N), b = new Float32Array(N), clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  for(let i = 0; i < N; i++){
    const x = i % ww, y = (i/ww) | 0, er = edge[i]*8;
    if(lead[i] > 0){

      const pat = 0.85 + 0.3*tooth(x/unit*9, y/unit*9), jt = JT ? JT[i] : 0;
      const gv = ((26 + 30*L.light[i]/L.flat)*pat + 48*L.spec[i] + jt*(30 + 70*L.spec[i]))/255; r[i] = clamp(gv*0.98); g[i] = clamp(gv); b[i] = clamp(gv*1.03); continue;
    }
    const P = paneOf(pane[i]), u = x/unit, v = y/unit; let col = PAL[Math.min(9, Math.floor(pal[i]*10))];

    if(win && win[i] < 0.5){ const b3 = Math.floor(pane[i]*3); col = b3 === 0 ? mixA(Bc, [0, 0, 0], 0.45) : b3 === 1 ? mixA(AMBER, Bc, 0.3) : mixA(PALE, Bc, 0.25); }
    if(paneCol){ const sc = paneCol.get(pane[i]); if(sc) col = [0, 1, 2].map(c => col[c] + (sc[c] - col[c])*sceneK); }
    const back = 0.72 + 0.5*Math.max(0, 1 - Math.hypot(x - sunX, y - sunY)/diag*1.4);
    const along = u*P.cs + v*P.sn, across = -u*P.sn + v*P.cs;
    const st = 0.86 + 0.28*streak(along*0.6 + P.k*37, across*7);
    let bk = P.sh*back*st*(0.72 + 0.28*Math.min(1, (er - 1)/2.5));

    if(er > 2.5){ const bs = bub*(1 - 0.6*wSeed), cx = Math.floor(x/bs), cy = Math.floor(y/bs), hb = hashB(cx, cy, P.k);
      if(hb < 0.022 + 0.2*wSeed){ const bx = (cx + 0.5)*bs, by = (cy + 0.5)*bs, rr = bs*(0.12 + hb*(8 - 6*wSeed)), d = Math.hypot(x - bx, y - by); if(d < rr) bk *= 1.12 + 0.2*(d/rr); } }

    let dimX = 0, dimY = 0;
    if(wHam > 0){ const ds = unit*0.012, cx = Math.floor(x/ds), cy = Math.floor(y/ds), jx = (hashB(cx, cy, 3.1) - 0.5)*0.6, jy = (hashB(cx, cy, 5.7) - 0.5)*0.6;
      const ox = x/ds - cx - 0.5 - jx, oy = y/ds - cy - 0.5 - jy, dd = Math.min(1, Math.hypot(ox, oy)*1.6);
      dimX = ox*wHam*0.9; dimY = oy*wHam*0.9; bk *= 1 + wHam*(0.22*(1 - dd*dd) - 0.08); }

    if(wOpal > 0){ const sw = swirl(u*1.2 + P.k*13, v*1.2), milk = wOpal*(0.35 + 0.4*sw); bk = bk*(1 - wOpal*0.35) + milk*0.5; col = col.map((c, k) => c + ((PALE[k] + c)/2 - c)*milk*0.6); }

    const gx = edge[i + (x < ww - 1 ? 1 : 0)] - edge[i - (x > 0 ? 1 : 0)], gy = edge[i + (y < wh - 1 ? ww : 0)] - edge[i - (y > 0 ? ww : 0)], gl = Math.hypot(gx, gy) || 1;
    const dome = (1 - edge[i])*0.35, qx = P.nx - gx/gl*dome + dimX, qy = P.ny - gy/gl*dome + dimY, ql = Math.hypot(qx, qy, P.nz) || 1;
    const rip = (L.spec[i] - 0.02)*0.6, nh = Math.max(0, (qx*HX + qy*HY + P.nz*HZ)/ql + rip);
    const flash = Math.pow(nh, 60)*230, roll = Math.pow(nh, 8)*30;
    let rim = 0; if(er < 2.2){ const face = -(gx*FX + gy*FY)/gl; if(face > 0) rim = face*(1 - (er - 1)/1.2)*70; }
    const sheen = (L.spec[i]*70 + flash + roll + Math.max(0, rim))*refl;
    r[i] = clamp((col[0]*bk + sheen)/255); g[i] = clamp((col[1]*bk + sheen)/255); b[i] = clamp((col[2]*bk + sheen)/255);
  }
  return { r, g, b };
}














function drawFlakes(ctx, w, h, o){
  const amt = o.amt ?? 1, zoom = o.zoom ?? 1, px = o.px || cpx, leaf = o.leaf;
  const shapeV = Math.max(0, Math.min(1, o.shape || 0)), sheen = Math.max(0, Math.min(1, o.sheen || 0)), glitter = Math.max(0, Math.min(1, o.glitter || 0));
  const lv = lightVec(o.light == null ? 315 : o.light), lm = Math.hypot(lv.lx, lv.ly) || 1, TX = -lv.lx/lm, TY = -lv.ly/lm;

  const tone = (k, a) => { const f = v => Math.round(k > 1 ? v + (255 - v)*Math.min(1, k - 1) : v*k); return `rgba(${f(leaf.r)},${f(leaf.g)},${f(leaf.b)},${a})`; };
  const unit = Math.max(w, h);
  const flakes = Math.max(10, Math.round((120 + Math.random()*90)*amt));
  for(let i = 0; i < flakes; i++){
    const cx = Math.random()*w, cy = Math.random()*h;
    const r = unit*(0.015 + Math.random()*0.055)*zoom;
    const sides = 5 + Math.floor(Math.random()*4);
    const rot = Math.random()*Math.PI*2;
    const pts = [];
    for(let s = 0; s < sides; s++){ const a = rot + (s/sides)*Math.PI*2, rr = r*(0.55 + Math.random()*0.7); pts.push([cx + Math.cos(a)*rr, cy + Math.sin(a)*rr]); }

    if(shapeV > 0 && Math.random() < shapeV){
      const stretch = 1 + Math.random()*shapeV*shapeV*2.6;

      const n = Math.min(stretch > 1.8 ? 6 : 10, 3 + Math.floor(Math.pow(Math.random(), 1.4)*(3 + shapeV*5.99)));
      const even = Math.random() < 0.35 + 0.3*(1 - shapeV);
      const ca = Math.cos(rot), sa = Math.sin(rot), a = r*Math.sqrt(stretch)*(0.8 + Math.random()*0.4), b = r/Math.sqrt(stretch)*(0.8 + Math.random()*0.4);
      const ang = [];
      for(let s = 0; s < n; s++) ang.push((s + (even ? 0 : (Math.random() - 0.5)*0.85))/n*Math.PI*2);
      ang.sort((p, q) => p - q);
      pts.length = 0;
      for(const t of ang){ const u = Math.cos(t)*a, v = Math.sin(t)*b; pts.push([cx + u*ca - v*sa, cy + u*sa + v*ca]); }
    }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for(let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]); ctx.closePath();

    let lift = (178 + Math.floor(Math.random()*66))/210;
    const alpha = 0.16 + Math.random()*0.4;

    let facing = 0;
    if(sheen > 0){ const ta = Math.random()*Math.PI*2, tm = 0.3 + Math.random()*0.7; facing = (Math.cos(ta)*TX + Math.sin(ta)*TY)*tm; if(facing < 0) lift *= 1 + sheen*0.55*facing; }
    ctx.globalAlpha = alpha;
    if(facing > 0){ const m = sheen*0.5*facing, ch = v => Math.round(Math.min(255, v*lift) + (255 - Math.min(255, v*lift))*m);
      ctx.fillStyle = `rgb(${ch(leaf.r)},${ch(leaf.g)},${ch(leaf.b)})`; }
    else ctx.fillStyle = `rgb(${Math.min(255, Math.round(leaf.r*lift))},${Math.min(255, Math.round(leaf.g*lift))},${Math.min(255, Math.round(leaf.b*lift))})`;
    ctx.fill();
    if(sheen > 0){
      ctx.save(); ctx.clip();

      const Lb = r*1.4, band = ctx.createLinearGradient(cx + TX*Lb, cy + TY*Lb, cx - TX*Lb, cy - TY*Lb), off = 0.3 + 0.4*Math.random();
      band.addColorStop(0, tone(1.5, 0)); band.addColorStop(Math.max(0, off - 0.18), tone(1.5, 0)); band.addColorStop(off, tone(1.7, 0.55*sheen*(0.5 + 0.5*Math.max(0, facing))));
      band.addColorStop(Math.min(1, off + 0.18), tone(1.5, 0)); band.addColorStop(1, tone(0.5, 0.25*sheen));
      ctx.globalAlpha = Math.min(1, alpha*1.6); ctx.fillStyle = band; ctx.fillRect(cx - Lb*1.5, cy - Lb*1.5, Lb*3, Lb*3);

      if(facing > 0){ const hx = cx + TX*r*0.55, hy = cy + TY*r*0.55, sp = ctx.createRadialGradient(hx, hy, 0, hx, hy, r*0.7);
        sp.addColorStop(0, `rgba(255,252,240,${(0.7*sheen*facing*facing).toFixed(3)})`); sp.addColorStop(1, 'rgba(255,252,240,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = sp; ctx.fillRect(hx - r, hy - r, r*2, r*2); }
      ctx.restore();
    }

    ctx.globalAlpha = 0.10 + Math.random()*0.25;
    ctx.strokeStyle = 'rgb(48,48,48)';
    ctx.lineWidth = Math.max(px(0.5), unit*0.0009);
    ctx.stroke();

    if(glitter > 0){
      const n = Math.round(glitter*(4 + r*r/(unit*unit)*9000));
      ctx.save(); ctx.clip();
      for(let k = 0; k < n; k++){ const gx = cx + (Math.random() - 0.5)*r*2, gy = cy + (Math.random() - 0.5)*r*2, gr = px(0.6 + Math.random()*Math.random()*3.2);
        const gl = Math.random()**3*(0.35 + 0.65*Math.max(0, 0.5 + facing));
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr*2.4); g.addColorStop(0, `rgba(255,250,235,${(gl*0.9).toFixed(3)})`); g.addColorStop(1, 'rgba(255,250,235,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(gx - gr*2.4, gy - gr*2.4, gr*4.8, gr*4.8); }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

const touchRGB = (v, def) => { if(Array.isArray(v)) return v.map(q => Math.round(q*255)); const p = parseHex(def); return [p.r, p.g, p.b]; };
Object.assign(TOUCH_STEPS, {
  panes: { cat: 'Noise', label: 'Panes', ins: [], outs: ['lead', 'edge', 'pane', 'palette', 'window', 'joints'],
    params: [TOUCH_R('size', 'Pane Size', 100, 50, 250), TOUCH_R('leading', 'Leading', 100, 30, 250), TOUCH_R('shape', 'Shape', 25), TOUCH_R('variety', 'Size Variety', 0), TOUCH_R('frame', 'Window: None · Lancet · Arcade · Round', 0)], cost: () => 10,

    run(E, n){ const fr = E.num(n, 'frame', 0), more = { variety: E.num(n, 'variety', 0)/100, frame: fr < 30 ? 0 : fr < 55 ? 1 : fr < 80 ? 3 : 2, room: wordsRoom(E.ctx, E.ww, E.wh, 0.35, 0.7) };
      const L = paneLayout(E.ww, E.wh, E.num(n, 'size', 100)/100*(1 - 0.55*(+E.ctx.fill || 0)), E.num(n, 'leading', 100)/100, Math.max(0, Math.min(1, E.num(n, 'shape', 25)/100)), more);
      return [L.lead, L.edge, L.pane, L.pal, L.win, L.joint]; } },
  glass: { cat: 'Light & Color', label: 'Stained Glass', ins: ['lead', 'edge', 'pane', 'palette', 'glass hue', 'second hue', 'window', 'scene', 'joints'],
    outs: ['image'], io: { ins: ['field', 'field', 'field', 'field', 'colour', 'colour', 'field', 'image', 'field'], outs: ['image'] },
    params: [TOUCH_R('relief', 'Lead Relief', 100, 25, 300), TOUCH_R('scene', 'Scene', 0), TOUCH_R('texture', 'Cathedral · Hammered · Seedy · Opal', 0), TOUCH_R('reflect', 'Reflectance', 100, 0, 250)], cost: () => 16,
    run(E, n){ const { ww, wh, N, input, asField, ctx } = E;
      const f = j => asField(input(n, j)) || new Float32Array(N);
      return [litGlass({ lead: f(1), edge: (asField(input(n, 2)) || new Float32Array(N).fill(1)), pane: f(3), pal: f(4), win: asField(input(n, 7)), joint: asField(input(n, 9)) }, ww, wh,
        touchRGB(input(n, 5), '#2148A8'), touchRGB(input(n, 6), '#A8182C'), ctx.light, E.num(n, 'relief', 100)/100,
        { scene: E.num(n, 'scene', 0) > 0 && input(n, 8) != null ? E.asImage(input(n, 8)) : null, sceneK: E.num(n, 'scene', 0)/100,
          texture: E.num(n, 'texture', 0)/100, reflect: E.num(n, 'reflect', 100)/100 })]; } },
  flakes: { cat: 'Marks', label: 'Flakes', ins: ['base', 'leaf hue'], outs: ['image', 'mask'], io: { ins: ['image', 'colour'], outs: ['image', 'field'] },
    params: [TOUCH_R('size', 'Leaf Size', 100, 60, 360), TOUCH_R('coverage', 'Coverage', 100, 20, 260), TOUCH_R('shape', 'Shape', 0), TOUCH_R('sheen', 'Sheen', 0), TOUCH_R('glitter', 'Glitter', 0)], cost: () => 4,
    opts(E, n){ const c = touchRGB(E.input(n, 2), '#E0B38D');
      return { amt: E.num(n, 'coverage', 100)/100, zoom: Math.max(0.25, E.num(n, 'size', 100)/100), shape: E.num(n, 'shape', 0)/100, sheen: E.num(n, 'sheen', 0)/100,
        glitter: E.num(n, 'glitter', 0)/100, leaf: { r: c[0], g: c[1], b: c[2] }, light: E.ctx.light, px: E.canvasPass ? cpx : E.px }; },
    paint(E, n){ const [c, x] = kitPicture(E.input(n, 1), E.ww, E.wh); drawFlakes(x, E.ww, E.wh, this.opts(E, n)); return [c, null]; },
    run(E, n){ const [c, x] = kitPicture(E.input(n, 1), E.ww, E.wh), before = E.lum(E.readCanvas(c));
      drawFlakes(x, E.ww, E.wh, this.opts(E, n)); const im = E.readCanvas(c), after = E.lum(im), m = new Float32Array(E.N);
      for(let i = 0; i < E.N; i++) m[i] = Math.min(1, Math.abs(after[i] - before[i])*6);
      return [im, m]; } },
});













const ugUnit = (aspX, aspY, deg, reach) => { const a = (deg - 90)*Math.PI/180, d = reach*0.62*Math.hypot(aspX, aspY)/2;
  return { x: aspX/2 + Math.cos(a)*d, y: aspY/2 + Math.sin(a)*d, dx: Math.cos(a), dy: Math.sin(a) }; };
const ugLight = (E, n, dirPort, reachPort) => { const dv = dirPort ? E.input(n, dirPort) : null, rv = reachPort ? E.input(n, reachPort) : null;
  return { deg: typeof dv === 'number' ? dv*360 : (E.ctx.light ?? 315), reach: typeof rv === 'number' ? rv : Math.max(0, Math.min(1.3, (E.ctx.lightTilt ?? 100)/100)) }; };
const ugStep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };





function ugScratchLines(aspX, aspY, o){
  const R = Math.random, salt = (R()*4294967296) >>> 0, area = aspX*aspY, n = Math.round(o.count*480*area), lines = [];
  const bunches = [], wipes = [];
  for(let k = 0; k < 6; k++) bunches.push({ x: R()*aspX, y: R()*aspY, a: R()*Math.PI, s: 0.12 + R()*0.3 });
  for(let k = 0; k < 5; k++) wipes.push({ x: (R()*1.1 - 0.05)*aspX, y: (R()*1.1 - 0.05)*aspY });
  const nb = 3 + (salt % 4), nw = 2 + (salt >>> 3) % 4;
  for(let k = 0; k < n; k++){
    const r = mulberry32((salt + Math.imul(k + 1, 0x9E3779B1)) >>> 0), depth = 0.25 + 0.75*Math.pow(r(), 1.8), wide = 0.6 + r()*0.8, kind = r(), pick = r(), a = r(), b = r(), c = r(), d = r();
    if(kind < o.swirl*0.9){

      const W = wipes[Math.floor(pick*nw)], rad = 0.02 + Math.pow(a, 0.8)*0.55, a0 = b*Math.PI*2, span = (0.04 + c*0.3)*(0.3 + 1.4*o.length)/Math.sqrt(rad + 0.05);
      const steps = Math.max(2, Math.ceil(span/0.04)), pts = [];
      for(let s = 0; s <= steps; s++){ const t = a0 + span*s/steps; pts.push([W.x + Math.cos(t)*rad, W.y + Math.sin(t)*rad]); }
      lines.push({ pts, depth, wide });
    } else {
      const B = pick < 0.7 ? bunches[Math.floor(pick/0.7*nb)] : null;
      const ang = B ? B.a + (a - 0.5)*0.22 : a*Math.PI, cx = B ? B.x + (b - 0.5)*B.s*2 : b*aspX, cy = B ? B.y + (c - 0.5)*B.s*2 : c*aspY;
      const len = (0.012 + Math.pow(d, 2.2)*0.32)*(0.3 + 1.4*o.length), sag = (r() - 0.5)*0.16*len, steps = Math.max(2, Math.ceil(len/0.02)), pts = [], ux = Math.cos(ang), uy = Math.sin(ang);
      for(let s = 0; s <= steps; s++){ const t = s/steps - 0.5, q = sag*(1 - 4*t*t); pts.push([cx + ux*t*len - uy*q, cy + uy*t*len + ux*q]); }
      lines.push({ pts, depth, wide });
    }
  }
  return lines;
}
function ugDrawScratches(lines, ww, wh, unit, hot, o, px){
  const [sc, sx] = kitCanvas(ww, wh), [gc, gx] = kitCanvas(ww, wh);
  for(const x of [sx, gx]){ x.fillStyle = '#000'; x.fillRect(0, 0, ww, wh); x.strokeStyle = '#fff'; x.lineCap = 'butt'; }
  const thin = px(0.8), k = 2 + o.sharp*60, spread = 0.12 + 0.6*(1 - o.sharp);
  for(const L of lines){
    let w = px(1.8)*o.width*L.wide, a = L.depth; if(w < thin){ a *= w/thin; w = thin; }
    sx.lineWidth = gx.lineWidth = w;
    const P = L.pts, m = P.length - 1;
    for(let s = 0; s < m; s++){
      const x0 = P[s][0], y0 = P[s][1], x1 = P[s + 1][0], y1 = P[s + 1][1], taper = Math.sqrt(Math.sin(Math.PI*(s + 0.5)/m)), al = a*taper;
      sx.globalAlpha = al; sx.beginPath(); sx.moveTo(x0*unit, y0*unit); sx.lineTo(x1*unit, y1*unit); sx.stroke();

      const tx = x1 - x0, ty = y1 - y0, hx = hot.x - (x0 + x1)/2, hy = hot.y - (y0 + y1)/2, tl = Math.hypot(tx, ty) || 1, hl = Math.hypot(hx, hy) || 1;
      const g = Math.pow(Math.abs(tx*hy - ty*hx)/(tl*hl), k)*(0.25 + 0.75*Math.exp(-(hl*hl)/spread))*al;
      if(g > 0.006){ gx.globalAlpha = Math.min(1, g*2); gx.beginPath(); gx.moveTo(x0*unit, y0*unit); gx.lineTo(x1*unit, y1*unit); gx.stroke(); }
    }
  }
  return [sc, gc];
}




function ugSmudges(ww, wh, unit, o, px){
  const N = ww*wh, R = Math.random, salt = (R()*4294967296) >>> 0, aspX = ww/unit, aspY = wh/unit, area = aspX*aspY;
  const oil = new Float32Array(N), spots = new Float32Array(N), warp = fbmSampler(3, 3), grain = fbmSampler(20, 2);
  const box = (cx, cy, r) => [Math.max(0, Math.floor((cx - r)*unit)), Math.min(ww - 1, Math.ceil((cx + r)*unit)), Math.max(0, Math.floor((cy - r)*unit)), Math.min(wh - 1, Math.ceil((cy + r)*unit))];

  const touches = Math.round(o.prints*4.5*area);
  for(let t = 0; t < touches; t++){
    const r = mulberry32((salt + Math.imul(t + 1, 0x85EBCA6B)) >>> 0);
    const hx = r()*aspX, hy = r()*aspY, ha = r()*Math.PI*2, fingers = 1 + Math.floor(r()*4), Rp = 0.036*o.size*(0.85 + r()*0.3);
    for(let f = 0; f < fingers; f++){
      const off = (f - (fingers - 1)/2)*Rp*1.9, fwd = -0.3*off*off/Rp;
      const cx = hx + Math.cos(ha + Math.PI/2)*off + Math.cos(ha)*fwd, cy = hy + Math.sin(ha + Math.PI/2)*off + Math.sin(ha)*fwd;
      const pa = ha + (r() - 0.5)*0.5, ca = Math.cos(pa), sa = Math.sin(pa), nr = 12 + r()*5, kind = r(), side = r() < 0.5 ? -1 : 1, spiral = r() < 0.5 ? 0 : side;
      const pdx = r()*2 - 1, pdy = r()*2 - 1, str = 0.55 + 0.45*r(), ox = r(), oy = r();
      const period = Rp/nr*unit, rc = Math.max(0, Math.min(1, (period - 1.6)/2.4));
      const [x0, x1, y0, y1] = box(cx, cy, Rp*1.2);
      for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
        const u = (x + 0.5)/unit - cx, v = (y + 0.5)/unit - cy, lx = (u*sa - v*ca)/Rp, ly = (u*ca + v*sa)/Rp, rho = Math.hypot(lx/0.74, ly);
        if(rho > 1.2) continue;
        let ph;
        if(kind < 0.35) ph = Math.hypot(lx*1.08, ly - 0.08)*nr + spiral*Math.atan2(ly, lx)/(2*Math.PI);
        else if(kind < 0.85){
          const ax = side*1.4, ay = -0.9, bx = 0, by = 0.12, ex = ax - bx, ey = ay - by, q = Math.max(0, Math.min(1, ((lx - bx)*ex + (ly - by)*ey)/(ex*ex + ey*ey)));
          ph = Math.hypot(lx - bx - q*ex, ly - by - q*ey)*nr;
        } else ph = (ly + 0.5*Math.exp(-(lx*lx)/0.3))*nr;
        ph += (warp(ox + lx*0.5, oy + ly*0.5) - 0.5)*2.4;
        const ridge = 0.5 + 0.5*Math.cos(ph*2*Math.PI), rv = 0.5 + (ridge - 0.5)*rc;
        const rim = ugStep(0, 0.45, 1 - rho - (warp(oy + lx*0.7, ox + ly*0.7) - 0.5)*0.4), press = Math.max(0, Math.min(1, 0.6 + 0.8*(lx*pdx + ly*pdy)));
        const i = y*ww + x, m = rim*press*str*(0.15 + 0.85*rv);
        if(m > oil[i]) oil[i] = m;
      }
    }
  }

  const smears = Math.round(o.smears*4*area);
  for(let s = 0; s < smears; s++){
    const r = mulberry32((salt + Math.imul(s + 1, 0xC2B2AE35)) >>> 0);
    const Rr = 0.12 + r()*0.5, mx = r()*aspX, my = r()*aspY, a = r()*Math.PI*2, cx = mx - Math.cos(a)*Rr, cy = my - Math.sin(a)*Rr;
    const span = (0.08 + r()*0.3)/Rr, hw = (0.012 + r()*0.03)*o.size, str = 0.5 + 0.5*r(), gy = r();
    const [x0, x1, y0, y1] = box(cx, cy, Rr + hw);
    for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
      const dx = (x + 0.5)/unit - cx, dy = (y + 0.5)/unit - cy, rr = Math.hypot(dx, dy), across = (rr - Rr)/hw;
      if(across <= -1 || across >= 1) continue;
      let ang = Math.atan2(dy, dx) - a; ang -= Math.round(ang/(2*Math.PI))*2*Math.PI;
      const t = ang/span + 0.5; if(t <= 0 || t >= 1) continue;
      const streak = grain(0.5 + across*0.4, gy), env = (1 - across*across)*(1 - across*across)*Math.pow(Math.sin(Math.PI*t), 0.6)*(1 - 0.55*t);
      const i = y*ww + x; oil[i] = Math.min(1, oil[i] + env*str*0.75*(0.2 + 0.8*ugStep(0.35, 0.75, streak)));
    }
  }

  const splashes = o.spots > 0 ? Math.max(1, Math.round(o.spots*3*area)) : 0;
  for(let s = 0; s < splashes; s++){
    const r = mulberry32((salt + Math.imul(s + 1, 0x27D4EB2F)) >>> 0), sx = r()*aspX, sy = r()*aspY, m = Math.round(4 + o.spots*26*r());
    for(let k = 0; k < m; k++){
      const q = Math.pow(r(), 0.7)*0.12, an = r()*Math.PI*2, cx = sx + Math.cos(an)*q, cy = sy + Math.sin(an)*q, rs = (0.003 + Math.pow(r(), 2)*0.013)*o.size, str = 0.5 + 0.5*r();
      const f1 = r()*6.28, f2 = r()*6.28, w1 = 0.01 + r()*0.04, w2 = r()*0.03;
      const [x0, x1, y0, y1] = box(cx, cy, rs*1.5);
      for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
        const ex = (x + 0.5)/unit - cx, ey = (y + 0.5)/unit - cy, th = Math.atan2(ey, ex), d = Math.hypot(ex, ey)/(rs*(1 + w1*Math.sin(3*th + f1) + w2*Math.sin(5*th + f2))); if(d > 1.3) continue;
        const e = (d - 1)/0.14, v = str*(Math.exp(-(e*e))*0.9 + (d < 1 ? 0.16 : 0)), i = y*ww + x;
        if(v > spots[i]) spots[i] = v;
      }
    }
  }

  const [dc, dx] = kitCanvas(ww, wh); dx.fillStyle = '#000'; dx.fillRect(0, 0, ww, wh); dx.fillStyle = dx.strokeStyle = '#fff'; dx.lineCap = 'round';
  const specks = Math.round(o.dust*900*area), floor = px(0.7);
  for(let k = 0; k < specks; k++){
    const r = mulberry32((salt + Math.imul(k + 1, 0x165667B1)) >>> 0);
    const x = r()*ww, y = r()*wh; let rad = px(0.45 + Math.pow(r(), 3)*2.4), al = 0.35 + 0.65*r();
    if(rad < floor){ al *= (rad/floor)*(rad/floor); rad = floor; }
    dx.globalAlpha = al; dx.beginPath(); dx.arc(x, y, rad, 0, Math.PI*2); dx.fill();
  }
  const fibres = Math.round(o.dust*28*area);
  for(let k = 0; k < fibres; k++){
    const r = mulberry32((salt + Math.imul(k + 1, 0xD3A2646C)) >>> 0);
    let x = r()*aspX, y = r()*aspY, h = r()*Math.PI*2; const len = 0.01 + r()*0.04, steps = 10, turn = (r() - 0.5)*0.9;
    dx.globalAlpha = 0.45 + 0.4*r(); dx.lineWidth = Math.max(floor, px(0.6 + r()*0.6)); dx.beginPath(); dx.moveTo(x*unit, y*unit);
    for(let s = 0; s < steps; s++){ h += turn + (r() - 0.5)*0.8; x += Math.cos(h)*len/steps; y += Math.sin(h)*len/steps; dx.lineTo(x*unit, y*unit); }
    dx.stroke();
  }
  return { oil, spots, dust: dc };
}





function ugReflection(ww, wh, unit, hot, o, B){
  const N = ww*wh, R = Math.random, out = new Float32Array(N), aspX = ww/unit, aspY = wh/unit, half = Math.hypot(aspX, aspY)/2;
  const sl = o.slant*Math.PI/180, nx = hot.dx*Math.cos(sl) - hot.dy*Math.sin(sl), ny = hot.dx*Math.sin(sl) + hot.dy*Math.cos(sl);
  const bands = [], nb = Math.max(1, Math.round(o.bands)); let at = 0;
  for(let k = 0; k < nb; k++){ const w = (k === 0 ? 1 : 0.2 + R()*0.55)*o.width*0.2, gap = (0.015 + R()*0.07)*o.width;
    bands.push({ c: at + w/2, w, b: k === 0 ? 0.8 : 0.4 + R()*0.4 }); at += w + gap; }
  const mid = at/2 + (R() - 0.5)*0.08, len = 0.7 + R()*0.5, soft = 0.04 + 0.96*o.soft;
  for(const b of bands) b.c -= mid;
  const cx = aspX/2, cy = aspY/2;
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x, u = (x + 0.5)/unit, v = (y + 0.5)/unit, px = u - hot.x, py = v - hot.y;
    const s = px*nx + py*ny + (B ? (B[i] - 0.5)*0.03*o.ripple : 0), t = -px*ny + py*nx;
    let val = 0;
    for(const b of bands){ const e = Math.max(1.5/unit, soft*b.w*0.5), lo = b.c - b.w/2, hi = b.c + b.w/2;
      if(s < lo - e || s > hi + e) continue;
      val += b.b*ugStep(lo - e, lo + e, s)*(1 - ugStep(hi - e, hi + e, s))*(0.8 + 0.2*(s - lo)/b.w); }
    val *= Math.exp(-(t*t)/(len*len))*Math.exp(-Math.max(0, Math.abs(s) - 0.15)*1.6);

    const sky = o.sky*0.35*ugStep(-0.9, 1, ((u - cx)*hot.dx + (v - cy)*hot.dy)/half);
    out[i] = Math.min(1, val + sky);
  }
  return out;
}




function ugShatter(aspX, aspY, o){
  const R = Math.random, salt = (R()*4294967296) >>> 0, cracks = [], cells = [];
  const impacts = o.breaks <= 0 ? 0 : 1 + (o.breaks > 0.55 ? 1 : 0) + (o.breaks > 0.88 ? 1 : 0);
  for(let m = 0; m < impacts; m++){
    const r = mulberry32((salt + Math.imul(m + 1, 0x9E3779B1)) >>> 0);
    const cx = (0.15 + r()*0.7)*aspX, cy = (0.15 + r()*0.7)*aspY, reach = (0.25 + 0.6*o.breaks)*(0.8 + 0.4*r())*o.reach*(m ? 0.6 : 1);
    const nr = 6 + Math.round(o.rays*14 + r()*3), rays = [];
    for(let k = 0; k < nr; k++){
      const base = (k + (r() - 0.5)*0.6)/nr*Math.PI*2, L = reach*(0.45 + 0.75*r()), pts = [[cx, cy, 0]];
      let h = base, x = cx, y = cy, d = 0;
      while(d < L){ h += (r() - 0.5)*0.16 + (base - h)*0.15; x += Math.cos(h)*0.012; y += Math.sin(h)*0.012; d = Math.hypot(x - cx, y - cy); pts.push([x, y, d]); }
      rays.push(pts); cracks.push(pts.map(p => [p[0], p[1]]));
    }

    const nR = 2 + Math.round(o.rings*6), radius = j => reach*0.06*Math.pow(0.85/0.06, j/Math.max(1, nR - 1));
    const vtx = rays.map(pts => { const out = []; for(let j = 0; j < nR; j++){ const want = radius(j)*(0.9 + 0.2*r()), q = pts.findIndex(p => p[2] >= want); out.push(q > 0 ? q : -1); } return out; });
    const arc = [];
    for(let k = 0; k < nr; k++){ arc.push([]); const A = rays[k], B = rays[(k + 1) % nr];
      for(let j = 0; j < nR; j++){ const qa = vtx[k][j], qb = vtx[(k + 1) % nr][j];
        if(qa < 0 || qb < 0){ arc[k].push(null); continue; }
        const p = A[qa], q = B[qb], pts = [[p[0], p[1]]];
        for(let s = 1; s < 3; s++){ const t = s/3, mx = p[0] + (q[0] - p[0])*t, my = p[1] + (q[1] - p[1])*t, sag = 0.06 + (r() - 0.5)*0.05;
          pts.push([mx + (cx - mx)*sag, my + (cy - my)*sag]); }
        pts.push([q[0], q[1]]);
        const cracked = r() < 0.8 || j === 0; arc[k].push({ pts, cracked }); if(cracked) cracks.push(pts); }
    }

    for(let k = 0; k < 26; k++){ const a = r()*Math.PI*2, l = 0.003 + r()*0.018, b = a + (r() - 0.5)*1.2, q = r()*0.006;
      cracks.push([[cx + Math.cos(b)*q, cy + Math.sin(b)*q], [cx + Math.cos(a)*(q + l), cy + Math.sin(a)*(q + l)]]); }

    const ids = new Map(), root = key => { while(ids.get(key) !== key) key = ids.get(key); return key; };
    for(let k = 0; k < nr; k++) for(let j = -1; j < nR - 1; j++){ const key = k*64 + j + 1; ids.set(key, key); }
    for(let k = 0; k < nr; k++) for(let j = 0; j < nR - 1; j++){ const a = arc[k][j]; if(a && !a.cracked){ const lo = root(k*64 + j), hi = root(k*64 + j + 1); if(lo !== hi) ids.set(hi, lo); } }
    for(let k = 0; k < nr; k++){ const A = rays[k], B = rays[(k + 1) % nr];
      for(let j = -1; j < nR - 1; j++){
        const a0 = j < 0 ? 0 : vtx[k][j], a1 = vtx[k][j + 1], b0 = j < 0 ? 0 : vtx[(k + 1) % nr][j], b1 = vtx[(k + 1) % nr][j + 1];
        if(a0 < 0 || a1 < 0 || b0 < 0 || b1 < 0 || !arc[k][j + 1] || (j >= 0 && !arc[k][j])) continue;
        const poly = [];
        for(let q = a0; q <= a1; q++) poly.push(A[q]);
        for(const p of arc[k][j + 1].pts) poly.push(p);
        for(let q = b1; q >= b0; q--) poly.push(B[q]);
        if(j >= 0) for(const p of arc[k][j].pts.slice().reverse()) poly.push(p);
        const id = root(k*64 + j + 1), h = mulberry32((salt ^ Math.imul(m + 1, 0x632BE5AB) ^ Math.imul(id + 7, 0x85EBCA6B)) >>> 0)();
        cells.push({ poly, v: 0.1 + 0.9*h });
      }
    }
  }
  return { cracks, cells };
}





function ugPane(E, n){
  const { ww, wh, N, unit, input, asField, asImage, num, ctx } = E;
  const pic = asImage(input(n, 1) ?? 128/255), f = j => input(n, j) != null ? asField(input(n, j)) : null;
  const Rf = f(2), G = f(3), O = f(4), D = f(5), Sp = f(6), C = f(7), SH = f(8), W = f(9);
  const rk = num(n, 'reflect', 60)/100, gk = num(n, 'glint', 80)/100, ok = num(n, 'smudge', 60)/100, dk = num(n, 'dust', 70)/100, bk = num(n, 'bend', 30)/100, ek = num(n, 'edge', 0)/100;
  const la = ((ctx.light ?? 315) - 90)*Math.PI/180, lx = Math.cos(la), ly = Math.sin(la);
  const halo = C ? E.boxBlur(C, Math.max(1, E.px(3))) : null, bevel = (0.004 + 0.035*ek)*unit;
  const P = [pic.r, pic.g, pic.b], out = { r: new Float32Array(N), g: new Float32Array(N), b: new Float32Array(N) }, Q = [out.r, out.g, out.b];
  const look = (F, x, y) => { x = Math.max(0, Math.min(ww - 1.001, x)); y = Math.max(0, Math.min(wh - 1.001, y)); const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0*ww + x0, j = Math.min(wh - 1, y0 + 1)*ww + x0, x1 = x0 < ww - 1 ? 1 : 0;
    return (F[i]*(1 - fx) + F[i + x1]*fx)*(1 - fy) + (F[j]*(1 - fx) + F[j + x1]*fx)*fy; };
  const edgeTint = [0.84, 0.97, 0.91];

  const DX = ctx.lens ? new Float32Array(N) : null, DY = DX ? new Float32Array(N) : null;
  for(let y = 0; y < wh; y++) for(let x = 0; x < ww; x++){
    const i = y*ww + x;

    let ox = 0, oy = 0;
    if(W && bk > 0){ const gx = (W[y*ww + Math.min(ww - 1, x + 1)] - W[y*ww + Math.max(0, x - 1)])*0.5, gy = (W[Math.min(wh - 1, y + 1)*ww + x] - W[Math.max(0, y - 1)*ww + x])*0.5;
      ox += gx*unit*unit*bk*0.006; oy += gy*unit*unit*bk*0.006; }
    const sh = SH ? SH[i] : 0, tx = sh > 0.02 ? Math.sin(sh*917.3) : 0, ty = sh > 0.02 ? Math.cos(sh*533.7) : 0;
    if(sh > 0.02){ ox += tx*unit*0.006*(0.3 + bk); oy += ty*unit*0.006*(0.3 + bk); }
    if(DX){ DX[i] = ox; DY[i] = oy; }

    const Rv = Rf ? (sh > 0.02 ? look(Rf, x + tx*unit*0.09, y + ty*unit*0.09) : Rf[i]) : 0, oil = O ? O[i] : 0;
    let L = rk*Rv*(1 - 0.75*ok*oil) + ok*oil*0.34 + gk*(G ? G[i] : 0) + dk*((D ? D[i] : 0)*0.9 + (Sp ? Sp[i] : 0)*0.8);
    if(sh > 0.02) L += 0.035*Math.max(0, tx*lx + ty*ly);
    if(C) L += 0.85*C[i] + 0.3*halo[i];

    let tint = 0;
    if(ek > 0){ const dl = x + 0.5, dr = ww - x - 0.5, dt = y + 0.5, db = wh - y - 0.5, d = Math.min(dl, dr, dt, db);
      if(d < bevel*1.2){ const q = d/bevel, nx = d === dl ? -1 : d === dr ? 1 : 0, ny = d === dt ? -1 : d === db ? 1 : 0, face = Math.max(0, nx*lx + ny*ly);
        const inb = q < 1 ? 1 : 0, ln = (q - 1)/0.08;
        L += inb*face*0.35*Math.sin(Math.PI*Math.min(1, q)) + 0.25*Math.exp(-(ln*ln)); tint = inb*(1 - q*0.6); } }
    L = Math.max(0, Math.min(1, L));
    for(let c = 0; c < 3; c++){
      let v = (ox || oy) ? look(P[c], x + ox, y + oy) : P[c][i];
      v = 1 - (1 - v)*(1 - L);
      if(tint > 0) v *= 1 - tint*(1 - edgeTint[c]);
      Q[c][i] = v; }
  }
  if(DX) out.lens = { DX, DY, w: ww, h: wh, cell: (ctx.div || 1)/(ctx.scale || 1) };
  return out;
}

Object.assign(TOUCH_STEPS, {
  scratches: { cat: 'Marks', label: 'Scratches', ins: ['light from', 'light height'], outs: ['scratches', 'glints'], io: { ins: ['value', 'value'], outs: ['field', 'field'] },
    params: [TOUCH_R('count', 'Scratches', 40), TOUCH_R('length', 'Length', 50), TOUCH_R('swirl', 'Swirl', 30), TOUCH_R('width', 'Width', 100, 30, 300), TOUCH_R('sharp', 'Glint Sharpness', 50), TOUCH_R('variation', 'Variation', 0, 0, 99)], cost: () => 4,
    run(E, n){ const { ww, wh, unit, num } = E, L = ugLight(E, n, 1, 2), hot = ugUnit(ww/unit, wh/unit, L.deg, L.reach);
      const o = { count: num(n, 'count', 40)/100, length: num(n, 'length', 50)/100, swirl: num(n, 'swirl', 30)/100, width: num(n, 'width', 100)/100, sharp: num(n, 'sharp', 50)/100 };
      const [sc, gc] = ugDrawScratches(ugScratchLines(ww/unit, wh/unit, o), ww, wh, unit, hot, o, E.px);

      const G = E.asField(E.readCanvas(gc)), bloom = E.boxBlur(G, Math.max(1, E.px(4)));
      for(let i = 0; i < G.length; i++) G[i] = Math.min(1, G[i] + bloom[i]*1.6);
      return [E.asField(E.readCanvas(sc)), G]; } },
  smudges: { cat: 'Marks', label: 'Smudges', ins: [], outs: ['oil', 'spots', 'dust'], io: { outs: ['field', 'field', 'field'] },
    params: [TOUCH_R('prints', 'Fingerprints', 35), TOUCH_R('smears', 'Smears', 30), TOUCH_R('spots', 'Water Spots', 20), TOUCH_R('dust', 'Dust', 30), TOUCH_R('size', 'Size', 100, 40, 250), TOUCH_R('variation', 'Variation', 0, 0, 99)], cost: () => 6,
    run(E, n){ const { ww, wh, unit, num } = E;
      const S = ugSmudges(ww, wh, unit, { prints: num(n, 'prints', 35)/100, smears: num(n, 'smears', 30)/100, spots: num(n, 'spots', 20)/100, dust: num(n, 'dust', 30)/100, size: num(n, 'size', 100)/100 }, E.px);
      return [S.oil, S.spots, E.asField(E.readCanvas(S.dust))]; } },
  reflection: { cat: 'Light & Color', label: 'Window Reflection', ins: ['light from', 'light height', 'bend'], outs: ['reflection'], io: { ins: ['value', 'value', 'field'], outs: ['field'] },
    params: [TOUCH_R('bands', 'Bands', 2, 1, 5), TOUCH_R('width', 'Width', 100, 30, 300), TOUCH_R('soft', 'Softness', 35), TOUCH_R('slant', 'Slant', 20, -90, 90), TOUCH_R('sky', 'Sky', 30), TOUCH_R('ripple', 'Ripple', 50), TOUCH_R('variation', 'Variation', 0, 0, 99)], cost: () => 2,
    run(E, n){ const { ww, wh, unit, num } = E, L = ugLight(E, n, 1, 2), B = E.input(n, 3) != null ? E.asField(E.input(n, 3)) : null;
      return [ugReflection(ww, wh, unit, ugUnit(ww/unit, wh/unit, L.deg, L.reach), { bands: num(n, 'bands', 2), width: num(n, 'width', 100)/100, soft: num(n, 'soft', 35)/100, slant: num(n, 'slant', 20),
        sky: num(n, 'sky', 30)/100, ripple: num(n, 'ripple', 50)/100 }, B)]; } },
  shatter: { cat: 'Marks', label: 'Shatter', ins: [], outs: ['cracks', 'shards'], io: { outs: ['field', 'field'] },
    params: [TOUCH_R('breaks', 'Breakage', 60), TOUCH_R('reach', 'Reach', 100, 40, 250), TOUCH_R('rays', 'Rays', 50), TOUCH_R('rings', 'Rings', 50), TOUCH_R('width', 'Crack Width', 100, 30, 300), TOUCH_R('variation', 'Variation', 0, 0, 99)], cost: () => 3,
    run(E, n){ const { ww, wh, unit, num } = E, S = ugShatter(ww/unit, wh/unit, { breaks: num(n, 'breaks', 60)/100, reach: num(n, 'reach', 100)/100, rays: num(n, 'rays', 50)/100, rings: num(n, 'rings', 50)/100 });
      const [cc, cx] = kitCanvas(ww, wh), [sc, sx] = kitCanvas(ww, wh); cx.fillStyle = sx.fillStyle = '#000'; cx.fillRect(0, 0, ww, wh); sx.fillRect(0, 0, ww, wh);
      for(const c of S.cells){ const g = Math.round(c.v*255); sx.fillStyle = `rgb(${g},${g},${g})`; sx.beginPath(); c.poly.forEach((p, k) => k ? sx.lineTo(p[0]*unit, p[1]*unit) : sx.moveTo(p[0]*unit, p[1]*unit)); sx.closePath(); sx.fill(); }
      let w = E.px(2.4)*num(n, 'width', 100)/100, a = 1; const thin = E.px(0.8); if(w < thin){ a *= w/thin; w = thin; }
      cx.strokeStyle = '#fff'; cx.lineWidth = w; cx.globalAlpha = a; cx.lineJoin = cx.lineCap = 'round';
      for(const pts of S.cracks){ cx.beginPath(); pts.forEach((p, k) => k ? cx.lineTo(p[0]*unit, p[1]*unit) : cx.moveTo(p[0]*unit, p[1]*unit)); cx.stroke(); }
      return [E.asField(E.readCanvas(cc)), E.asField(E.readCanvas(sc))]; } },
  glasspane: { cat: 'Light & Color', label: 'Glass Pane', ins: ['picture', 'reflection', 'glints', 'oil', 'dust', 'spots', 'cracks', 'shards', 'waves'], outs: ['picture'],
    io: { ins: ['image', 'field', 'field', 'field', 'field', 'field', 'field', 'field', 'field'], outs: ['image'] },
    params: [TOUCH_R('reflect', 'Reflection', 60), TOUCH_R('glint', 'Glints', 80), TOUCH_R('smudge', 'Smudges', 60), TOUCH_R('dust', 'Dust', 70), TOUCH_R('bend', 'Bend', 30), TOUCH_R('edge', 'Edge', 0)], cost: () => 3,
    run(E, n){ const o = ugPane(E, n), r = [o]; if(o.lens) r.lens = o.lens; return r; } },
});
registerSteps(TOUCH_STEPS);


/* ==== chainsTouch.js ==== */
registerChains({

  metalleaf: { label: 'Scattered Polygons', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['hue', { slot: '1', name: 'Leaf Hue' }, 40, 540],
      ['flakes', { size: 100, coverage: 100, shape: 0, sheen: 0, glitter: 0 }, 340, 160],
      ['surface', { name: 'Scattered Polygons', ground: 'grey' }, 640, 200]],
    wires: [[1, 1, 7, 'size'], [2, 1, 7, 'coverage'], [3, 1, 7, 'shape'], [4, 1, 7, 'sheen'],
      [5, 1, 7, 'glitter'], [6, 1, 7, 2], [7, 1, 8, 1]] },

  coldpress: { label: 'Cold Press', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['coldpress', { zoom: 100, '~zoom': '75,400', amount: 100, '~amount': '20,300', form: 50, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Cold Press', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 1], [5, 1, 6, 1]] },
  cupring: { label: 'Cup Ring', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Stain Hue' }, 40, 440],
      ['cupring', { zoom: 100, '~zoom': '40,320', amount: 100, '~amount': '30,300', form: 35, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Cup Ring', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 6, 'zoom'], [2, 1, 6, 'amount'], [3, 1, 6, 'form'], [4, 1, 6, 1], [5, 1, 6, 2], [6, 1, 7, 1]] },
  oldpaper: { label: 'Old Paper', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['dial', {}, 40, 440],
      ['hue', { slot: '1', name: 'Age Hue' }, 40, 540],
      ['hue', { slot: '2', name: 'Mold Hue' }, 40, 620],
      ['oldpaper', { zoom: 100, '~zoom': '40,400', amount: 35, '~amount': '0,100', form: 30, '~form': '0,100', crinkle: 25, '~crinkle': '0,100' }, 320, 100],
      ['surface', { name: 'Old Paper', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'crinkle'], [5, 1, 8, 1], [6, 1, 8, 2], [7, 1, 8, 3], [8, 1, 9, 1]] },
  ash: { label: 'Burnt Letter', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['dial', {}, 40, 440],
      ['hue', { slot: '1', name: 'Ash Hue' }, 40, 540],
      ['hue', { slot: '2', name: 'Ember Hue' }, 40, 620],
      ['ash', { zoom: 100, '~zoom': '40,300', amount: 100, '~amount': '20,400', form: 55, '~form': '0,100', embers: 20, '~embers': '0,100' }, 320, 100],
      ['surface', { name: 'Burnt Letter', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'embers'], [5, 1, 8, 1], [6, 1, 8, 2], [7, 1, 8, 3], [8, 1, 9, 1]] },
  frost: { label: 'Hoarfrost', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['dial', {}, 40, 440],
      ['hue', { slot: '1', name: 'Frost Hue' }, 40, 540],
      ['hoarfrost', { zoom: 100, '~zoom': '50,250', amount: 100, '~amount': '20,250', form: 55, '~form': '0,100', rime: 30, '~rime': '0,100' }, 320, 100],
      ['surface', { name: 'Hoarfrost', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 'rime'], [5, 1, 7, 1], [6, 1, 7, 2], [7, 1, 8, 1]] },
  glassrain: { label: 'Rain on Glass', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['glassrain', { zoom: 100, '~zoom': '40,300', amount: 100, '~amount': '20,300', form: 30, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Rain on Glass', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 5, 'zoom'], [2, 1, 5, 'amount'], [3, 1, 5, 'form'], [4, 1, 5, 1], [5, 1, 6, 1]] },
  water: { label: 'Scrying Pool', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['camdial', {}, 40, 540],
      ['dial', {}, 40, 640],
      ['water', { zoom: 100, '~zoom': '40,250', amount: 35, '~amount': '0,100', form: 35, '~form': '0,100', haze: 10, '~haze': '0,100', murk: 0, '~murk': '0,100', tilt: 35, '~tilt': '0,100', turn: 0, '~turn': '0,360', lens: 100, '~lens': '25,400' }, 320, 100],
      ['surface', { name: 'Scrying Pool', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'haze'], [5, 1, 8, 'murk'], [6, 1, 8, 'turn'], [6, 2, 8, 'tilt'], [6, 3, 8, 'lens'], [7, 1, 8, 1], [8, 1, 9, 1]] },
  dunes: { label: 'Dune Ripples', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['camdial', {}, 40, 340],
      ['dial', {}, 40, 440],
      ['hue', { slot: '1', name: 'Sand Hue' }, 40, 540],
      ['hue', { slot: '2', name: 'Sun Hue' }, 40, 620],
      ['dunes', { zoom: 100, '~zoom': '40,300', amount: 50, '~amount': '0,100', form: 40, '~form': '0,100', tilt: 40, '~tilt': '0,100', turn: 0, '~turn': '0,360', lens: 100, '~lens': '25,400' }, 320, 100],
      ['surface', { name: 'Dune Ripples', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'turn'], [4, 2, 8, 'tilt'], [4, 3, 8, 'lens'], [5, 1, 8, 1], [6, 1, 8, 2], [7, 1, 8, 3], [8, 1, 9, 1]] },
  moss: { label: 'Moss on Stone', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['camdial', {}, 40, 340],
      ['dial', {}, 40, 440],
      ['hue', { slot: '1', name: 'Stone Hue' }, 40, 540],
      ['hue', { slot: '2', name: 'Moss Hue' }, 40, 620],
      ['moss', { zoom: 100, '~zoom': '40,300', amount: 45, '~amount': '0,100', form: 30, '~form': '0,100', tilt: 30, '~tilt': '0,100', turn: 0, '~turn': '0,360', lens: 100, '~lens': '25,400' }, 320, 100],
      ['surface', { name: 'Moss on Stone', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'turn'], [4, 2, 8, 'tilt'], [4, 3, 8, 'lens'], [5, 1, 8, 1], [6, 1, 8, 2], [7, 1, 8, 3], [8, 1, 9, 1]] },
  kintsugi: { label: 'Kintsugi', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Glaze Hue' }, 40, 440],
      ['hue', { slot: '2', name: 'Gold Hue' }, 40, 520],
      ['kintsugi', { zoom: 100, '~zoom': '50,300', amount: 100, '~amount': '20,400', form: 70, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Kintsugi', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 1], [5, 1, 7, 2], [6, 1, 7, 3], [7, 1, 8, 1]] },
  spangle: { label: 'Metal Spangle', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['dial', {}, 40, 540],
      ['hue', { slot: '1', name: 'Metal Hue' }, 40, 640],
      ['spangle', { zoom: 100, '~zoom': '40,300', amount: 50, '~amount': '0,100', form: 0, '~form': '0,100', irregular: 40, '~irregular': '0,100', brushing: 0, '~brushing': '0,100' }, 320, 100],
      ['surface', { name: 'Metal Spangle', ground: 'grey' }, 600, 120]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'amount'], [3, 1, 8, 'form'], [4, 1, 8, 'irregular'], [5, 1, 8, 'brushing'], [6, 1, 8, 1], [7, 1, 8, 2], [8, 1, 9, 1]] },
  crystal: { label: 'Crystal Leaf', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['knob', { slot: '4' }, 40, 340],
      ['knob', { slot: '5' }, 40, 440],
      ['hue', { slot: '1', name: 'Crystal Hue' }, 40, 640],
      ['hue', { slot: '2', name: 'Inclusion Hue' }, 40, 720],
      ['druse', { zoom: 100, '~zoom': '40,300', clarity: 70, '~clarity': '0,100', fire: 50, '~fire': '0,100', phantoms: 30, '~phantoms': '0,100', inclusions: 20, '~inclusions': '0,100' }, 320, 100],
      ['invert', {}, 600, 360],
      ['material', { relief: 110, gloss: 80, shine: 80, shadow: 55, occlusion: 45, ambient: 45, translucency: 45 }, 880, 100],
      ['blend', { mode: 'screen', opacity: 100 }, 1160, 120],
      ['surface', { name: 'Crystal Leaf', ground: 'colour' }, 1440, 140]],
    wires: [[1, 1, 8, 'zoom'], [2, 1, 8, 'clarity'], [3, 1, 8, 'fire'], [4, 1, 8, 'phantoms'], [5, 1, 8, 'inclusions'], [6, 1, 8, 2], [7, 1, 8, 3],
      [8, 1, 10, 1], [8, 2, 10, 2], [8, 3, 10, 3], [8, 7, 10, 10], [8, 4, 9, 1], [9, 1, 10, 'translucency'], [10, 1, 11, 1], [8, 5, 11, 2], [11, 1, 12, 1]] },
  suminagashi: { label: 'Suminagashi', canvas: true, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Ink Hue' }, 40, 440],
      ['hue', { slot: '2', name: 'Second Ink Hue' }, 40, 520],
      ['marbling', { zoom: 100, '~zoom': '50,250', amount: 100, '~amount': '30,250', form: 40, '~form': '0,100' }, 320, 100],
      ['surface', { name: 'Suminagashi', ground: 'colour' }, 600, 120]],
    wires: [[1, 1, 7, 'zoom'], [2, 1, 7, 'amount'], [3, 1, 7, 'form'], [4, 1, 7, 1], [5, 1, 7, 2], [6, 1, 7, 3], [7, 1, 8, 1]] },

  wax: { label: 'Poured Wax', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 130],
      ['knob', { slot: '3' }, 40, 220],
      ['knob', { slot: '4' }, 40, 310],
      ['knob', { slot: '5' }, 40, 400],
      ['knob', { slot: '6' }, 40, 490],
      ['dial', {}, 40, 580],
      ['hue', { slot: '1', name: 'Wax Hue' }, 300, 420], ['glowhue', {}, 1040, 460],
      ['pours', { size: 100, '~size': '40,400', count: 100, '~count': '25,300', viscosity: 45, '~viscosity': '0,100', splatter: 0, '~splatter': '0,100' }, 300, 60],
      ['meniscus', { viscosity: 45, '~viscosity': '0,100', height: 50, '~height': '0,100', lumps: 50 }, 560, 60],
      ['hsv', { hue: 0, sat: 92, val: 145 }, 560, 420],
      ['mix', { t: 50 }, 800, 380],
      ['number', { value: 50 }, 800, 520],
      ['mix', { t: 50 }, 1040, 300],
      ['material', { relief: 58, gloss: 60, '~gloss': '20,100', shine: 50, '~shine': '10,90', shadow: 45, occlusion: 20, ambient: 42, translucency: 45 }, 1280, 160],
      ['blend', { mode: 'screen', opacity: 85 }, 1520, 220],
      ['surface', { name: 'Poured Wax', ground: 'grey' }, 1760, 240]],
    wires: [[1, 1, 10, 'size'], [2, 1, 10, 'count'], [3, 1, 10, 'viscosity'], [3, 1, 11, 'viscosity'], [4, 1, 10, 'splatter'],
      [5, 1, 11, 'height'], [6, 1, 16, 'gloss'], [6, 1, 16, 'shine'], [7, 1, 10, 1], [7, 1, 16, 7],
      [10, 1, 11, 1], [8, 1, 12, 1], [8, 1, 13, 1], [12, 1, 13, 2], [11, 3, 13, 3], [14, 1, 15, 1], [13, 1, 15, 2], [11, 2, 15, 3],
      [15, 1, 16, 1], [11, 1, 16, 2], [16, 1, 17, 1], [9, 1, 17, 2], [11, 4, 17, 3], [17, 1, 18, 1]] },

  contour: { label: 'Contour Map', poem: 'shape', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 160],
      ['knob', { slot: '3' }, 40, 280],
      ['terrain', { scale: 100, '~scale': '40,300', crests: 22, variant: 0 }, 300, 40],
      ['number', { value: 50 }, 300, 220],
      ['material', { relief: 200, gloss: 5, shine: 0, shadow: 35, occlusion: 15, ambient: 45 }, 560, 160],
      ['mix', { t: 45, '~t': '0,100' }, 820, 200],
      ['contours', { levels: 20, '~levels': '6,50', weight: 100, index: 5, strength: 90 }, 560, 0],
      ['colour', { hex: '#222222' }, 820, 20],
      ['mix', { t: 50 }, 1060, 100],
      ['surface', { name: 'Contour Map', ground: 'grey', aa: 'edges only' }, 1300, 100]],
    wires: [[1, 1, 4, 'scale'], [2, 1, 8, 'levels'], [3, 1, 7, 't'],
      [5, 1, 6, 1], [4, 1, 6, 2], [5, 1, 7, 1], [6, 1, 7, 2], [4, 1, 8, 1], [7, 1, 10, 1], [9, 1, 10, 2], [8, 1, 10, 3], [10, 1, 11, 1]] },

  watercolour: { label: 'Watercolor Wash', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 140],
      ['knob', { slot: '3' }, 40, 240],
      ['dial', {}, 40, 340],
      ['hue', { slot: '1', name: 'Pigment Hue' }, 40, 420], ['hue', { slot: '2', name: 'Second Pigment Hue' }, 40, 500],
      ['washes', { amount: 100, '~amount': '30,250', size: 100, '~size': '40,250', wet: 50, '~wet': '0,100' }, 300, 60],
      ['pigment', { wet: 50, '~wet': '0,100' }, 560, 60],
      ['pigment', { wet: 50, '~wet': '0,100' }, 800, 160],
      ['surface', { name: 'Watercolor Wash', ground: 'colour' }, 1040, 160]],
    wires: [[1, 1, 7, 'size'], [2, 1, 7, 'amount'], [3, 1, 7, 'wet'], [3, 1, 8, 'wet'], [3, 1, 9, 'wet'],
      [7, 1, 8, 2], [5, 1, 8, 3], [4, 1, 8, 4], [8, 1, 9, 1], [7, 2, 9, 2], [6, 1, 9, 3], [4, 1, 9, 4], [9, 1, 10, 1]] },

  underglass: { label: 'Under Glass', div: 2, nodes: [
      ['knob', { slot: '1' }, 40, 40],
      ['knob', { slot: '2' }, 40, 120],
      ['knob', { slot: '3' }, 40, 200],
      ['knob', { slot: '4' }, 40, 280],
      ['knob', { slot: '5' }, 40, 360],
      ['knob', { slot: '6' }, 40, 440],
      ['knob', { slot: '7' }, 40, 520],
      ['knob', { slot: '8' }, 40, 600],
      ['dial', {}, 40, 700],
      ['perlin', { scale: 8, details: 2, rough: 40, contrast: 30 }, 300, 780],
      ['blur', { radius: 6 }, 540, 780],
      ['reflection', { bands: 2, width: 100, soft: 35, slant: 20, sky: 30, ripple: 50, '~ripple': '0,100' }, 1020, 40],
      ['scratches', { count: 40, '~count': '0,100', length: 50, swirl: 30, '~swirl': '0,100', width: 100, sharp: 50 }, 1020, 260],
      ['smudges', { prints: 35, '~prints': '0,100', smears: 30, '~smears': '0,85', spots: 20, '~spots': '0,70', dust: 30, '~dust': '0,100', size: 100 }, 1020, 460],
      ['shatter', { breaks: 0, '~breaks': '0,100', reach: 100, rays: 50, rings: 50, width: 100 }, 1020, 660],
      ['glasspane', { reflect: 60, '~reflect': '0,100', glint: 80, smudge: 60, dust: 70, bend: 30, '~bend': '0,100', edge: 0, '~edge': '0,100' }, 1300, 300],
      ['surface', { name: 'Under Glass', ground: 'grey' }, 1560, 300]],
    wires: [[1, 1, 16, 'reflect'], [2, 1, 13, 'count'], [3, 1, 13, 'swirl'],
      [4, 1, 14, 'prints'], [4, 1, 14, 'smears'], [5, 1, 14, 'dust'], [5, 1, 14, 'spots'],
      [6, 1, 15, 'breaks'], [7, 1, 16, 'bend'], [7, 1, 12, 'ripple'], [8, 1, 16, 'edge'],
      [9, 1, 12, 1], [9, 2, 12, 2], [9, 1, 13, 1], [9, 2, 13, 2], [10, 1, 11, 1], [11, 1, 12, 3],
      [12, 1, 16, 2], [13, 2, 16, 3], [14, 1, 16, 4], [14, 3, 16, 5], [14, 2, 16, 6], [15, 1, 16, 7], [15, 2, 16, 8], [11, 1, 16, 9], [16, 1, 17, 1]] },
});

packIn('touch');
