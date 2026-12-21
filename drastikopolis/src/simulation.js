'use strict';
/* Per-frame life simulation: day cycle, needs, jobs, illness, retirement, councils. */
// ---------- simulation ----------
let T0=performance.now(),last=T0;
const hourOf=t=>((t-T0)/1000/45*24)%24;
function phase(h){return h>=21||h<5?'sleep':h<8?'morning':h<12?'work':h<14?'plaza':h<18?'work':'evening'}
let STRIKE=false;
function retarget(r,ph,now){const D=byId[r.e.k];
 if(r.dead)return;
 if(r.sick){r.tx=r.home.x;r.ty=r.home.y;r.act='sick in bed';return}
 if(r.hunger>88&&ph!=='sleep'){const M=byId.market;r.tx=M.x+(rnd(r.e.i,71)-.5)*3;r.ty=M.y+(rnd(r.e.i,72)-.5)*3;r.act='hungry, buying food at the Paper Trader Market';return}
 if(r.energy<10&&ph!=='sleep'){r.tx=r.home.x;r.ty=r.home.y;r.act='exhausted, heading home to sleep';return}
 if(r.retired&&ph!=='sleep'){const a=rnd(r.e.i,Math.floor(now/12000))*6.28;r.tx=r.home.x+Math.cos(a)*1.6;r.ty=r.home.y+Math.sin(a)*1.3;r.act='retired, tending the garden';return}
 if(r.jobless&&(ph==='work'||ph==='morning')){const A=byId.academy,a=rnd(r.e.i,Math.floor(now/9000))*6.28;r.tx=A.x+Math.cos(a)*3;r.ty=A.y+Math.sin(a)*2.4;r.act='out of work, looking for a job at the Career Academy';return}
 if(STRIKE&&r.cls==='L'&&ph!=='sleep'){const P=byId.palace,a=rnd(r.e.i,16)*6.28;r.tx=P.x+Math.cos(a)*(3+rnd(r.e.i,17)*2.5);r.ty=P.y+Math.sin(a)*(2.4+rnd(r.e.i,18)*2);r.act='on strike outside the palace';return}
 if(council&&now<councilUntil&&r.cc){const a=rnd(r.e.i,9)*6.28,rr=2.5+rnd(r.e.i,10)*2;r.tx=byId.palace.x+Math.cos(a)*rr;r.ty=byId.palace.y+Math.sin(a)*rr*.8;r.act='attending the council';return}
 if(ph==='sleep'){r.tx=r.home.x;r.ty=r.home.y;r.act='sleeping at home'}
 else if(ph==='morning'){r.tx=r.work.x;r.ty=r.work.y;r.act='heading to work at the '+D.n}
 else if(ph==='work'){const a=rnd(r.e.i,Math.floor(now/6000))*6.28;r.tx=r.work.x+Math.cos(a)*1.3;r.ty=r.work.y+Math.sin(a)*1;r.act='working at the '+D.n}
 else if(ph==='plaza'){const P=byId.palace,a=rnd(r.e.i,11)*6.28;r.tx=P.x+Math.cos(a)*(2+rnd(r.e.i,12)*3);r.ty=P.y+Math.sin(a)*(1.5+rnd(r.e.i,13)*2);r.act='lunching in the palace plaza'}
 else{const a=rnd(r.e.i,Math.floor(now/9000))*6.28;r.tx=r.home.x+Math.cos(a)*3;r.ty=r.home.y+Math.sin(a)*2.4;r.act='strolling near home'}
 if(!land(r.tx,r.ty)){r.tx=D.x;r.ty=D.y}}
let bubbles=0;
function step(now,dt){
 const h=hourOf(now),ph=phase(h);bubbles=0;
 RES.forEach(r=>{
  const alive=r.e.d<=day;if(alive&&!r.born){r.dead=false;r.born=true;r.x=CX+(rnd(r.e.i,14)-.5)*2;r.y=CY+(rnd(r.e.i,15)-.5)*2;r.ph=''}if(!alive){r.born=false;return}
  {const sd=r.e.supD;r.retired=sd!==undefined&&day>=sd;r.dead=sd!==undefined&&day>=sd+60}
  if(r.dead){r.act='at rest in the Sanctuary graveyard';r.bubble=null;return}
  const dth=dt*24/45,E0=E[Math.min(E.length-1,Math.floor(day))]||{unemp:0};
  const jl=!r.retired&&rnd(r.e.i,60)<E0.unemp*1.15;const sickNow=INC.some(x=>x.kind==='clinic'&&x.k===r.e.k&&day>=x.d&&day<x.d+12&&rnd(r.e.i,70+x.d)<(x.ok?.1:.45));
  const asleep=r.act==='sleeping at home'&&Math.hypot(r.tx-r.x,r.ty-r.y)<.3;
  if(asleep||r.act==='sick in bed'){r.energy=Math.min(100,r.energy+14*dth)}else r.energy=Math.max(0,r.energy-6*dth);
  r.hunger=(ph==='plaza'||ph==='evening'||asleep)?Math.max(0,r.hunger-24*dth):Math.min(100,r.hunger+8*dth);
  r.social=(ph==='plaza'||ph==='evening')?Math.min(100,r.social+9*dth):Math.max(0,r.social-2.5*dth);
  const need=(r.hunger>88&&ph!=='sleep')?'f':(r.energy<10&&!asleep)?'e':'';
  const sk=STRIKE&&r.cls==='L';if(r.ph!==ph||(council&&now<councilUntil)!==r.wasC||sk!==r.wasS||jl!==r.jobless||sickNow!==r.sick||need!==r.needK){r.wasS=sk;r.jobless=jl;r.sick=sickNow;r.needK=need;r.ph=ph;r.wasC=council&&now<councilUntil;retarget(r,ph,now)}
  const dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);
  if(d>.15){const s=r.spd*dt;r.x+=dx/d*Math.min(s,d);r.y+=dy/d*Math.min(s,d);r.walk=1}
  else{r.walk=0;r.wait-=dt;if(r.wait<=0){r.wait=2+rnd(r.e.i,Math.floor(now/1000))*5;retarget(r,ph,now)}}
  if(r.bubble&&now>r.bt)r.bubble=null;if(r.bubble)bubbles++;
  if(!r.bubble&&bubbles<9&&rnd(r.e.i,Math.floor(now/700))<.006&&ph!=='sleep'){const D=byId[r.e.k];r.bubble=D.say[Math.floor(rnd(r.e.i,Math.floor(now/900))*D.say.length)];r.bt=now+3200;bubbles++}
 });
 if(banner&&now>councilUntil){banner=0;council=null;$('banner').classList.remove('on')}
}
function showBanner(txt){councilUntil=performance.now()+4500;council=null;banner=1;$('banner').textContent=txt;$('banner').classList.add('on')}
function startCouncil(txt,fac,cls){const now=performance.now();council=txt;councilUntil=now+7500;banner=1;$('banner').textContent=txt;$('banner').classList.add('on');
 const grp=RES.filter(r=>r.born&&(!fac||r.fac===fac)&&(!cls||r.cls===cls)).slice(-60);RES.forEach(r=>{r.cc=grp.includes(r)?1:0});grp.forEach((r,ix)=>{if(ix%5===0){r.bubble=(fac||cls)?(txt.startsWith('FEST')?'Hooray!':txt.startsWith('STRIKE')?'Strike!':txt.startsWith('RIOT')?'Riot!':'Hear us!'):(rnd(r.e.i,21)<.8?'Aye!':'Nay!');r.bt=now+3500}})}
