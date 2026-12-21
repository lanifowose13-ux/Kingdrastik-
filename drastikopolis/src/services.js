'use strict';
/* Public services coverage and random incidents (fire, burglary, fever). */
function services(){const cnt={};let pop=0;const done={};SV=SVC.map(s=>{const D=byId[s.near];const p=nearLand(D.x+s.off[0],D.y+s.off[1]);return{...s,x:p.x,y:p.y,day:null}});
 EV.forEach(e=>{cnt[e.k]=(cnt[e.k]||0)+1;pop++;SV.forEach(s=>{if(s.day===null&&s.test(pop,cnt)){s.day=e.d;MS.push({d:e.d,t:'New service: the '+s.n+' opens.',svc:s.id})}})});}
function covered(sid,d,day_){const s=SV.find(x=>x.id===sid);return s&&s.day!==null&&s.day<=day_&&Math.hypot(s.x-d.x,s.y-d.y)<=s.rad}
function incidents(){INC=[];const kinds=[['fire','Fire'],['police','Burglary'],['clinic','Fever outbreak']];let cnt={},pop=0,pi=0;
 for(let d=30;d<=MAX;d+=33+Math.floor(rnd(d,3)*14)){cnt={};pop=0;EV.forEach(e=>{if(e.d<=d){cnt[e.k]=(cnt[e.k]||0)+1;pop++}});if(pop<12)continue;
  const ks=Object.keys(cnt);const D=byId[ks[Math.floor(rnd(d,4)*ks.length)]];const kd=kinds[Math.floor(rnd(d,5)*3)];const ok=covered(kd[0],D,d);
  INC.push({d,cost:ok?0:60+pop,ok,kind:kd[0],k:D.id});MS.push({d,t:kd[1]+' in the '+D.n+'. '+(ok?'The '+SV.find(s=>s.id===kd[0]).n+' handles it.':'No '+SV.find(s=>s.id===kd[0]).n+' in range: costly damage.')})}}
