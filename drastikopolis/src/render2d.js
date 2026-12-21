'use strict';
/* 2D canvas renderer (fallback when WebGL is unavailable). */
// ---------- drawing ----------
function roof(g,x,y,w,h,c,tall){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-w/2+2,y-1,w,3);
 g.fillStyle='#E8DDC0';g.fillRect(x-w/2,y-h,w,h);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,y-h,w/2,h);
 g.fillStyle=c;g.beginPath();g.moveTo(x-w/2-1.5,y-h);g.lineTo(x,y-h-(tall?w*.9:w*.55));g.lineTo(x+w/2+1.5,y-h);g.fill()}
function draw(now){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#14506E";ctx.fillRect(0,0,CW,CH);
 ctx.save();ctx.translate(CW/2,CH/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(terrain,0,0,W_,H_);
 // water shimmer
 ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<140;i++){const x=hash(i,1)*W_,y=hash(i,2)*H_;if(land(x,y)||!land(x+3,y)&&H[Math.min(H_-1,Math.round(y))][Math.min(W_-1,Math.round(x))]>.3)continue;const a=Math.sin(now/700+i)*.5+.5;ctx.globalAlpha=a*.5;ctx.fillRect(x,y,1.2,.12)}ctx.globalAlpha=1;
 const dark=(()=>{const h=hourOf(now);return h>=21||h<5?.55:h<7?.3:h>=19?.3:0})();
 // counts
 const cnt={};let tot=0;const cm={},sc={};RES.forEach(r=>{if(r.born){cnt[r.e.k]=(cnt[r.e.k]||0)+1;tot++;if(PROVS[r.e.s])sc[r.e.s]=(sc[r.e.s]||0)+1;else cm[r.e.k]=(cm[r.e.k]||0)+1}});
 {const st0=(()=>{let s=1;STAGES.forEach((x,i)=>{if(tot>=x[0])s=i+1});return s})();if(!draw.t||now-draw.t>300){draw.t=now;const g=landUpdate(cnt,st0,cm,sc);if(g>25)showBanner('The land rises from the sea to make room for new residents.')}}
 // claimed land + roads
 const P=byId.palace;
 DIST.forEach(d=>{const c=cnt[d.id]||0;if(!c&&d.id!=='palace')return;const rad=3.4+Math.sqrt(c)*.9;
  const gr=ctx.createRadialGradient(d.x,d.y,0,d.x,d.y,rad);gr.addColorStop(0,'rgba(190,225,120,.55)');gr.addColorStop(1,'rgba(190,225,120,0)');ctx.fillStyle=gr;ctx.fillRect(d.x-rad,d.y-rad,rad*2,rad*2);
});
 // street grids + zoned lots
 const BL=[];DIST.forEach(d=>{const c=d.id==='palace'?Math.max(cm.palace||0,1):(cm[d.id]||0);if(c)BL.push({d,c,z:ZONE[d.id]||ZONE.commons})});Object.keys(PROVS).forEach(s=>{if(sc[s])BL.push({d:PROVS[s],c:sc[s],z:hexPre(PROVS[s].c)})});
 BL.forEach(({d,c,z})=>{const sl=slotsFor(d);let mi=0,mj=0;
  for(let k=0;k<Math.min(c,sl.length);k++){mi=Math.max(mi,Math.abs(sl[k].i));mj=Math.max(mj,Math.abs(sl[k].j));ctx.fillStyle=z+(showZone?'.6)':'.22)');ctx.fillRect(sl[k].x-.85,sl[k].y-.75,1.7,1.5)}
  if(showZone)for(let k=c;k<Math.min(c+10,sl.length);k++){ctx.strokeStyle=z+'.9)';ctx.lineWidth=.06;ctx.setLineDash([.25,.2]);ctx.strokeRect(sl[k].x-.85,sl[k].y-.75,1.7,1.5);ctx.setLineDash([])}
  const asph=lvl(c)>=2;ctx.strokeStyle=asph?'#4a4a50':'rgba(176,140,86,.95)';ctx.lineWidth=.28;ctx.lineCap='butt';ctx.beginPath();
  for(let i=-(Math.ceil((mi+1)/3)*3);i<=Math.ceil((mi+1)/3)*3;i+=3){ctx.moveTo(d.x+i*GX,d.y-(mj+1.6)*GY);ctx.lineTo(d.x+i*GX,d.y+(mj+1.6)*GY)}
  for(let j=-(Math.ceil((mj+1)/3)*3);j<=Math.ceil((mj+1)/3)*3;j+=3){ctx.moveTo(d.x-(mi+1.6)*GX,d.y+j*GY);ctx.lineTo(d.x+(mi+1.6)*GX,d.y+j*GY)}ctx.stroke()});
 const roadPts=[];
 DIST.forEach(d=>{const c=cnt[d.id]||0;if(d===P||!c)return;const cx=(P.x+d.x)/2+(P.y-d.y)*.08,cy=(P.y+d.y)/2+(d.x-P.x)*.08;const asph=lvl(c)>=2;
  ctx.lineCap='round';ctx.strokeStyle=asph?'#4a4a50':'rgba(176,140,86,.95)';ctx.lineWidth=.3+Math.min(.4,lvl(c)*.05);ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.quadraticCurveTo(cx,cy,d.x,d.y);ctx.stroke();
  if(asph){ctx.strokeStyle='rgba(255,220,90,.85)';ctx.lineWidth=.04;ctx.setLineDash([.35,.35]);ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.quadraticCurveTo(cx,cy,d.x,d.y);ctx.stroke();ctx.setLineDash([])}
  roadPts.push({a:P,b:d,cx,cy})});
 Object.keys(PROVS).forEach(s=>{if(!sc[s])return;const d=PROVS[s];const cx=(P.x+d.x)/2+(P.y-d.y)*.08,cy=(P.y+d.y)/2+(d.x-P.x)*.08;ctx.lineCap='round';ctx.strokeStyle='#8a6a3a';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.quadraticCurveTo(cx,cy,d.x,d.y);ctx.stroke();ctx.strokeStyle='rgba(60,40,20,.6)';ctx.lineWidth=.05;ctx.setLineDash([.3,.3]);ctx.stroke();ctx.setLineDash([]);roadPts.push({a:P,b:d,cx,cy})});
 if(tot>=90){ctx.strokeStyle='#4a4a50';ctx.lineWidth=.35;ctx.beginPath();ctx.ellipse(P.x,P.y,9,6.2,0,0,7);ctx.stroke();ctx.strokeStyle='rgba(255,220,90,.85)';ctx.lineWidth=.04;ctx.setLineDash([.35,.35]);ctx.beginPath();ctx.ellipse(P.x,P.y,9,6.2,0,0,7);ctx.stroke();ctx.setLineDash([])}
 // cars
 const want=Math.min(80,Math.floor(tot/4));while(CARS.length<want)CARS.push({k:CARS.length,t:Math.random(),dir:Math.random()<.5?1:-1,sp:.05+Math.random()*.06,ring:Math.random()<.2});
 CARS.length=Math.min(CARS.length,want);
 if(roadPts.length)CARS.forEach(c=>{const R=roadPts[c.k%roadPts.length];c.t+=c.dir*c.sp*DT;if(c.t>1||c.t<0){c.dir*=-1;c.t=Math.max(0,Math.min(1,c.t))}
  const t=c.t,u=1-t;let x=u*u*R.a.x+2*u*t*R.cx+t*t*R.b.x,y=u*u*R.a.y+2*u*t*R.cy+t*t*R.b.y;const off=c.dir*.09;
  ctx.fillStyle='hsl('+((c.k*47)%360)+',70%,55%)';ctx.fillRect(x-.17+off,y-.1,.34,.2);if(dark>0){ctx.fillStyle='rgba(255,240,170,.9)';ctx.fillRect(x+.12*c.dir+off,y-.05,.1,.1)}});
 if(showSvc)SV.forEach(s=>{if(s.day===null||s.day>day)return;ctx.strokeStyle=s.c;ctx.globalAlpha=.8;ctx.lineWidth=.1;ctx.setLineDash([.5,.4]);ctx.beginPath();ctx.arc(s.x,s.y,s.rad,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1});
 // objects sorted
 const objs=[];
 DIST.forEach(d=>{const c=d.id==='palace'?Math.max(cnt.palace||0,1):(cnt[d.id]||0);const ch=d.id==='palace'?Math.max(cm.palace||0,1):(cm[d.id]||0);const sl=slotsFor(d);
  if(d.id==='palace'||c>0)objs.push({y:d.y,t:'hall',d,c});
  for(let k=0;k<Math.min(ch,sl.length);k++){objs.push({y:sl[k].y,t:'house',d,k,x:sl[k].x,st:(STGD[d.id]||[])[k]})}});
 Object.keys(PROVS).forEach(s=>{const c=sc[s]||0;if(!c)return;const d=PROVS[s],sl=slotsFor(d);objs.push({y:d.y,t:'hall',d,c});for(let k=0;k<Math.min(c,sl.length);k++)objs.push({y:sl[k].y,t:'house',d,k,x:sl[k].x,st:(STGP[s]||[])[k]})});
 SV.forEach(s=>{if(s.day!==null&&s.day<=day)objs.push({y:s.y,t:'svc',s})});
 MINES.forEach(m=>{if(m.day<=day)objs.push({y:m.y,t:'mine',m})});
 FAILS.forEach(m=>{if(m.day<=day){ctx.fillStyle='rgba(60,40,20,.55)';ctx.beginPath();ctx.ellipse(m.x,m.y,.9,.55,0,0,7);ctx.fill()}});
 RES.forEach(r=>{if(r.born)objs.push({y:r.y,t:'res',r})});
 objs.sort((a,b)=>a.y-b.y);
 const lit=[];
 objs.forEach(o=>{
  if(o.t==='hall'){const l=lvl(o.c),s=1.6+Math.min(l,8)*.18;roof(ctx,o.d.x,o.d.y,s*1.6,s*1.1,o.d.c,true);if(o.d.id==='palace'){ctx.fillStyle='#222';ctx.fillRect(o.d.x+s*.95,o.d.y-s*2.6,.1,s*1.6);ctx.fillStyle=CFG.c1;ctx.fillRect(o.d.x+s*.95+.1,o.d.y-s*2.6,.9,.28);ctx.fillStyle=CFG.c2;ctx.fillRect(o.d.x+s*.95+.1,o.d.y-s*2.6+.28,.9,.28)}
   if(l>=4){ctx.fillStyle=o.d.c;ctx.fillRect(o.d.x+s*1.1,o.d.y-s*2,.5,s*2);ctx.fillRect(o.d.x-s*1.1-.5,o.d.y-s*2,.5,s*2)}lit.push([o.d.x,o.d.y-s*.5])}
  else if(o.t==='mine'){const m=o.m;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(m.x,m.y,1,.55,0,0,7);ctx.fill();ctx.fillStyle='#5b5750';ctx.fillRect(m.x-.7,m.y-.8,1.4,.8);ctx.fillStyle=m.type==='gold'?'#E8C547':'#B5654A';ctx.beginPath();ctx.moveTo(m.x-.9,m.y-.8);ctx.lineTo(m.x,m.y-1.5);ctx.lineTo(m.x+.9,m.y-.8);ctx.fill();ctx.fillStyle=m.own==='state'?'#C23A3A':'#3B72C4';ctx.fillRect(m.x+.5,m.y-2,.12,.9);ctx.fillRect(m.x+.5,m.y-2,.55,.32)}
  else if(o.t==='svc'){const s=o.s;roof(ctx,s.x,s.y,1.5,1.2,s.c,false);ctx.fillStyle=s.id==='clinic'?'#C23A3A':'#fff';ctx.font='700 .9px Georgia';ctx.textAlign='center';ctx.fillText(s.l,s.x,s.y-.3);lit.push([s.x,s.y-.6])}
  else if(o.t==='house'){const age=Math.max(0,Math.min(1,(day-(EV.find(()=>false)?0:0)))),w=1.1+(o.k%3)*.15,hh=.75+((o.k*7)%5)*.08;const st=o.st===undefined?2:o.st,tall=st===3;
   if(st===0){ctx.globalAlpha=.55;roof(ctx,o.x,o.y,w*.8,hh*.5,'#7a7a74',false);ctx.globalAlpha=1}else if(st===1)roof(ctx,o.x,o.y,w*.7,hh*.6,o.d.c,false);else roof(ctx,o.x,o.y,w*(tall?1.1:1),hh*(tall?2.2:1),o.d.c,tall);lit.push([o.x,o.y-hh*.5])}
  else{const r=o.r,b=r.walk?Math.abs(Math.sin(now/110+r.e.i))*.12:0;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(r.x,r.y+.05,.32,.14,0,0,7);ctx.fill();
   const sleeping=r.act==='sleeping at home'&&Math.hypot(r.tx-r.x,r.ty-r.y)<.3;
   if(sleeping){ctx.globalAlpha=.0}else{ctx.fillStyle=r.col;ctx.fillRect(r.x-.18,r.y-.62-b,.36,.45);ctx.fillStyle='#F0CBA0';ctx.fillRect(r.x-.14,r.y-.86-b,.28,.26);ctx.fillStyle='#3a2a1a';ctx.fillRect(r.x-.14,r.y-.88-b,.28,.09)}ctx.globalAlpha=1;
   if(r===selRes){ctx.strokeStyle='#fff';ctx.lineWidth=.1;ctx.beginPath();ctx.arc(r.x,r.y-.4,.8,0,7);ctx.stroke()}}
 });
 ctx.restore();
 // night
 if(dark>0){ctx.fillStyle='rgba(8,14,48,'+dark+')';ctx.fillRect(0,0,CW,CH);ctx.save();ctx.translate(CW/2,CH/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);ctx.fillStyle='rgba(255,214,120,.95)';lit.forEach(([x,y])=>ctx.fillRect(x-.12,y-.1,.24,.3));ctx.restore()}
 // labels + bubbles (screen space)
 ctx.save();ctx.translate(CW/2,CH/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
 const fs=Math.max(.8,Math.min(1.5,16/cam.z));ctx.font='700 '+fs+'px Georgia,serif';ctx.textAlign='center';ctx.lineJoin='round';
 DIST.forEach(d=>{if(!(cnt[d.id]||d.id==='palace'))return;ctx.lineWidth=fs*.28;ctx.strokeStyle='rgba(20,16,8,.85)';ctx.fillStyle='#fff';const t=d.n+(d.id==='palace'?'':'  L'+lvl(cnt[d.id]));ctx.strokeText(t,d.x,d.y+3.7);ctx.fillText(t,d.x,d.y+3.7)});
 Object.keys(PROVS).forEach(s=>{if(!sc[s])return;const d=PROVS[s];ctx.lineWidth=fs*.28;ctx.strokeStyle='rgba(20,16,8,.85)';ctx.fillStyle='#fff';const t=d.n+'  L'+lvl(sc[s]);ctx.strokeText(t,d.x,d.y+3.7);ctx.fillText(t,d.x,d.y+3.7)});
 ctx.font='600 '+Math.max(.55,Math.min(.9,11/cam.z))+'px Georgia,serif';
 RES.forEach(r=>{if(!r.born||!r.bubble)return;const t=r.bubble,w=ctx.measureText(t).width+.6,hb=Math.max(.55,Math.min(.9,11/cam.z))*1.5;const x=r.x,y=r.y-1.1;
  ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.roundRect(x-w/2,y-hb,w,hb,.2);ctx.fill();ctx.fillStyle='#222';ctx.fillText(t,x,y-hb*.3)});
 ctx.restore();
}
