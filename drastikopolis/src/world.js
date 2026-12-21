'use strict';
/* World state, wards, AI provinces, street-grid lots and prep(): turns memories into residents. */
// ---------- state ----------
let Wd,BASE,EV=[],MS=[],RES=[],day=0,prevDay=0,timer=null,speed=10,MAX=1,selRes=null;
let council=null,councilUntil=0,banner=0,showZone=false,showSvc=false,CARS=[],DT=.016;const ZONE={palace:'rgba(240,200,60,',market:'rgba(240,150,40,',tower:'rgba(240,150,40,',harbour:'rgba(240,150,40,',atelier:'rgba(240,150,40,',workshop:'rgba(160,90,220,',arcade:'rgba(160,90,220,',stadium:'rgba(60,140,240,',academy:'rgba(60,140,240,',sanctuary:'rgba(60,140,240,',colosseum:'rgba(60,140,240,',letters:'rgba(70,190,90,',commons:'rgba(70,190,90,',gate:'rgba(150,150,150,'};
const fmt=d=>new Date(BASE+d*864e5).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const lvl=c=>c<1?0:1+Math.floor(Math.sqrt(c)/1.6);
const UPG=['Dirt track','Well','Stone hall','Paved plaza','Aqueduct','Grand hall','Observatory','Citadel','Skyway'];
const slots={};
const WARD={workshop:'engineering',atelier:'creative_design',tower:'creative_design',letters:'creative_design',arcade:'media_gaming',colosseum:'media_gaming',stadium:'media_gaming',academy:'projects_active',market:'projects_active',harbour:'projects_active',sanctuary:'personal_ops',commons:'personal_ops',gate:'personal_ops',palace:'engineering'};
const WARDS={engineering:{n:'Engineering',scope:'Code, architecture, CLI setups, AI OS dashboards, UI prototypes',ret:'Keep active specs; archive superseded scripts',rule:'Explicit user override > latest dated working build > prior notes'},
creative_design:{n:'Creative design',scope:'Prompts, visual identity, typography, 3D modeling, layout specs',ret:'Keep canonical style rules and final prompts; prune rough drafts',rule:'Latest approved aesthetic pass wins'},
media_gaming:{n:'Media and gaming',scope:'Game builds, vehicle rosters, settings, progression, anime and lore',ret:'Append dated state updates; never assume unverified upgrades',rule:'Explicit user correction > inferred game metadata'},
projects_active:{n:'Active projects',scope:'Active builds, milestones, blockers, next concrete actions',ret:'Move completed milestones to archive; keep current state at root',rule:'Latest dated status update wins'},
personal_ops:{n:'Personal ops',scope:'Hardware specs, local setup, preferences, recurring workflows',ret:'Keep current config; mark resolved hardware issues as closed',rule:'Current confirmation overrides past failure logs'}};
let STGD={},STGP={},PAIRS=[];
const PROVS={perplexity:{n:'Perplexity Isle',c:'#20B8CD',x:112,y:34},claude:{n:'Claude Isle',c:'#D97757',x:40,y:15},'claude-code':{n:'Claude Code Isle',c:'#B85C38',x:17,y:52},gemini:{n:'Gemini Isle',c:'#4285F4',x:64,y:69},copilot:{n:'Copilot Isle',c:'#6E56CF',x:106,y:66},opencode:{n:'OpenCode Isle',c:'#10B981',x:86,y:13}};
for(const s in PROVS){PROVS[s].id='prov_'+s;PROVS[s].s=s}
const hexPre=c=>'rgba('+parseInt(c.slice(1,3),16)+','+parseInt(c.slice(3,5),16)+','+parseInt(c.slice(5,7),16)+',';
const GX=1.8,GY=1.6;
function slotsFor(d){if(slots[d.id])return slots[d.id];const cells=[];
 for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){if(i%3===0||j%3===0)continue;cells.push({i,j,x:d.x+i*GX,y:d.y+j*GY,k:(i*GX)*(i*GX)+(j*GY)*(j*GY)*1.6})}
 cells.sort((p,q)=>p.k-q.k);return slots[d.id]=cells.slice(0,150)}
function prep(){
 BASE=Date.parse(Wd.base+'T00:00:00Z');
 EV=Wd.memories.map((m,i)=>({i,d:m.d,t:m.t||'',k:byId[m.k]?m.k:'commons',s:m.s,name:nameOf(i),role:byId[byId[m.k]?m.k:'commons'].role})).sort((a,b)=>a.d-b.d||a.i-b.i);
 MAX=Math.max(...EV.map(e=>e.d),1);
 const cnt={};let tot=0,st=1;MS=[{d:0,t:'The founder claims a plot of land.'}];
 EV.forEach(e=>{const D=byId[e.k];cnt[e.k]=(cnt[e.k]||0)+1;e.ord=cnt[e.k]-1;tot++;
  if(cnt[e.k]===1)MS.push({d:e.d,t:e.name+' the '+e.role+' founds the '+D.n+'.'});
  if(D.law&&cnt[e.k]===D.law[1])MS.push({d:e.d,t:'LAW: '+D.law[0]+' (proposed by '+e.name+')',law:D.law[0]});
  const l=lvl(cnt[e.k]);if(l>lvl(cnt[e.k]-1)&&l>1)MS.push({d:e.d,t:e.name+' the '+e.role+' upgrades the '+D.n+' to level '+l+': '+UPG[Math.min(l-1,UPG.length-1)]+'.'});
  let ns=1;STAGES.forEach((x,j)=>{if(tot>=x[0])ns=j+1});if(ns>st){st=ns;MS.push({d:e.d,t:'The settlement becomes a '+STAGES[ns-1][1]+'.'})}});
 services();incidents();mines();issuesPlan();econ();nation();unrest();econ();nation();politics();$('scrub').max=MAX;
 STGD={};STGP={};PAIRS=[];{const kc={};EV.forEach(e=>kc[e.k]=(kc[e.k]||0)+1);
 const STOP=new Set('the and for with how what are you can your from about this that into have does'.split(' '));
 const tok=t=>new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)));
 EV.forEach(e=>{e.tk=tok(e.t);e.links=0;e.supersededBy=null;e.supersedes=null});
 const sim=(x,y)=>{if(!x.tk.size||!y.tk.size)return 0;let i=0;x.tk.forEach(w=>{if(y.tk.has(w))i++});return i/(x.tk.size+y.tk.size-i)};
 const by={};EV.forEach(e=>(by[e.k]=by[e.k]||[]).push(e));
 for(const k in by){const g=by[k];if(k==='letters'||k==='sanctuary')continue;for(let x=0;x<g.length;x++)for(let y=x+1;y<g.length;y++){const s=sim(g[x],g[y]);
   if(s>=.5&&g[y].d>g[x].d){if(!g[x].supersededBy){g[x].supersededBy=g[y].i;g[y].supersedes=g[x].i}}
   else if(s>=.34)PAIRS.push({d:Math.max(g[x].d,g[y].d),a:g[x].i,b:g[y].i});
   if(s>=.25){g[x].links++;g[y].links++}}}
 EV.forEach(e=>{let l=0;for(const o of EV){if(o!==e&&o.k===e.k&&Math.abs(o.d-e.d)<=14)l++}e.links+=l;e.stage=e.supersededBy!==null?0:(e.links>=10&&kc[e.k]>=20)?3:(e.links>=1?2:1)})}
EV.forEach(e=>{if(e.supersededBy!==null){const s=EV.find(x=>x.i===e.supersededBy);if(s){e.supD=s.d;MS.push({d:s.d+60,t:e.name+' the '+e.role+' passes away peacefully. Their memory is archived.',death:1})}}});
 const ordS={},ordM={};
 RES=EV.map(e=>{const D=byId[e.k],sl=slotsFor(D);let home;if(PROVS[e.s]){const pl=slotsFor(PROVS[e.s]);const o=ordS[e.s]=(ordS[e.s]===undefined?0:ordS[e.s]+1);home=pl[(Math.floor(o/2)*2+1)%pl.length];(STGP[e.s]=STGP[e.s]||[])[o]=e.stage}else{const o=ordM[e.k]=(ordM[e.k]===undefined?0:ordM[e.k]+1);home=sl[(Math.floor(o/2)*2+1)%Math.max(sl.length,1)]||{x:D.x+1,y:D.y+1};(STGD[e.k]=STGD[e.k]||[])[o]=e.stage}
  return{e,age0:18+Math.floor(rnd(e.i,61)*45),energy:70+rnd(e.i,62)*30,hunger:rnd(e.i,63)*40,social:40+rnd(e.i,64)*40,jobless:false,sick:false,retired:false,dead:false,x:CX,y:CY,tx:CX,ty:CY,home,work:sl[e.ord%Math.max(sl.length,1)]||{x:D.x,y:D.y},spd:1.3+rnd(e.i,5)*.9,wait:rnd(e.i,6)*3,bubble:null,bt:0,act:'arriving',born:false,cls:rnd(e.i,50)<.55?'L':rnd(e.i,50)<.9?'M':'U',fac:FOF[e.k]||'F',col:FAC[FOF[e.k]||'F'].c}});
}
