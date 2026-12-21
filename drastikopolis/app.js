'use strict';
const W_=128,H_=84,CX=64,CY=42;
const DIST=[
{id:'palace',n:'Palace',r:0,a:0,c:'#C9A227',role:'Steward',say:['The city grows.','Order, please.','Another day.']},
{id:'market',n:'Paper Trader Market',r:.22,a:0,c:'#2F7D6B',role:'Trader',law:['Trade Charter',5],say:['Buy low.','Fresh headlines!','Fair prices.']},
{id:'workshop',n:'Workshops',r:.22,a:200,c:'#6B6B73',role:'Tinkerer',law:['Repair Guild Act',10],say:['Have you tried restarting?','Wrong cable.','Fixed it.']},
{id:'colosseum',n:'Verdict Colosseum',r:.45,a:55,c:'#8C2F2F',role:'Advocate',law:['Rules of Debate',5],say:['Objection!','Who would win?','The rules are fixed.']},
{id:'academy',n:'Career Academy',r:.45,a:235,c:'#35609A',role:'Scholar',law:['Employment Act',5],say:['Updating my CV.','Applying today.','Interview at nine.']},
{id:'sanctuary',n:'Sanctuary',r:.45,a:130,c:'#8A6BB0',role:'Keeper',law:['Day of Rest Law',5],say:['Rest well.','Peace.','Be gentle.']},
{id:'commons',n:'The Commons',r:.45,a:305,c:'#7A6A4F',role:'Wanderer',say:['What is that?','Just passing.','Odd question.']},
{id:'arcade',n:'Arcade Quarter',r:.67,a:20,c:'#C2561F',role:'Player',law:['Gaming Hours Act',10],say:['One more round.','New mod!','Loadout ready.']},
{id:'stadium',n:'Arsenal Stadium',r:.67,a:300,c:'#D32F2F',role:'Supporter',law:['Matchday Holiday',5],say:['Come on you Gunners!','Top four.','What a goal.']},
{id:'atelier',n:'Atelier',r:.67,a:160,c:'#D1699A',role:'Artist',law:['Arts Patronage Act',10],say:['More gold.','Render done.','Needs depth.']},
{id:'letters',n:'Quarter of Letters',r:.67,a:95,c:'#B04A5A',role:'Scribe',law:['Letters Privacy Law',10],say:['A word, softly.','Sealed.','Dear friend...']},
{id:'tower',n:'Broadcast Tower',r:.89,a:40,c:'#1F8FB0',role:'Broadcaster',law:['Broadcast Licence',5],say:['Going live.','Hook first.','Trending!']},
{id:'harbour',n:'Harbour',r:.89,a:330,c:'#2A5F8F',role:'Sailor',law:['Passport Act',5],say:['Wind is up.','Ship to Lyon.','Cheap flights!']},
{id:'gate',n:'West Gate',r:.89,a:180,c:'#555',role:'Envoy',say:['Awaiting word.','More envoys soon.']}
];
const STAGES=[[0,'Village'],[25,'Town'],[90,'City'],[220,'Megapolis']];
const $=i=>document.getElementById(i);
const byId=Object.fromEntries(DIST.map(d=>[d.id,d]));
const SY=['ka','lo','mi','ra','ten','vo','shi','na','dur','el','zan','bri','ome','tu','ash','ky'];
function rnd(i,s){let x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)}
const nameOf=i=>(SY[Math.floor(rnd(i,1)*16)]+SY[Math.floor(rnd(i,2)*16)]+SY[Math.floor(rnd(i,3)*16)]).replace(/^./,c=>c.toUpperCase());
// ---------- terrain ----------
function hash(x,y){let h=Math.sin(x*12.9898+y*78.233+7.1)*43758.5453;return h-Math.floor(h)}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const s=t=>t*t*(3-2*t);
 const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*s(xf)+(c-a)*s(yf)+(a-b-c+d)*s(xf)*s(yf)}
function fbm(x,y){return vnoise(x*.09,y*.09)*.5+vnoise(x*.18,y*.18)*.3+vnoise(x*.36,y*.36)*.2}
const RAW=[],DD=[],H=[];let RM=new Uint8Array(W_*H_);
for(let y=0;y<H_;y++){RAW[y]=[];DD[y]=[];H[y]=[];for(let x=0;x<W_;x++){const dx=(x-CX)/46,dy=(y-CY)/30;DD[y][x]=Math.sqrt(dx*dx+dy*dy);RAW[y][x]=fbm(x,y)*.5;H[y][x]=0}}
const land=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<W_&&y<H_&&H[y][x]>.36};
DIST.forEach(d=>{d.x=CX+d.r*Math.cos(d.a*Math.PI/180)*38;d.y=CY-d.r*Math.sin(d.a*Math.PI/180)*24});
function rebuildLand(st){const sc=.5+(st-1)*.17;for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){let h=RAW[y][x]+(1-Math.pow(DD[y][x]/sc,1.7))*.45;if(RM[y*W_+x])h=Math.max(h,.44);H[y][x]=h}}
function markCircle(cx,cy,rx,ry){for(let y=Math.max(0,Math.floor(cy-ry));y<=Math.min(H_-1,Math.ceil(cy+ry));y++)for(let x=Math.max(0,Math.floor(cx-rx));x<=Math.min(W_-1,Math.ceil(cx+rx));x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)RM[y*W_+x]=1}}
let landSig='';
function landUpdate(cnt,st,cm,sc){const m=new Uint8Array(W_*H_);const old=RM;RM=m;const P=byId.palace;
 DIST.forEach(d=>{const c=d.id==='palace'?Math.max(cm.palace||0,1):Math.max(cm[d.id]||0,(cnt[d.id]||0)>0?1:0);if(!c)return;const rr=(2.4+.82*Math.sqrt(c))*1.25+1.5;markCircle(d.x,d.y,rr*1.15,rr*.95);
  if(d!==P){for(let t=0;t<=1;t+=.04){const cx=(P.x+d.x)/2+(P.y-d.y)*.08,cy=(P.y+d.y)/2+(d.x-P.x)*.08,u=1-t;markCircle(u*u*P.x+2*u*t*cx+t*t*d.x,u*u*P.y+2*u*t*cy+t*t*d.y,1.4,1.4)}}});
 Object.keys(PROVS).forEach(s=>{const c=sc[s]||0;if(!c)return;const d=PROVS[s],rr=(2.4+.82*Math.sqrt(c))*1.25+1.5;markCircle(d.x,d.y,rr*1.15,rr*.95);for(let t=0;t<=1;t+=.03){const cx=(P.x+d.x)/2+(P.y-d.y)*.08,cy=(P.y+d.y)/2+(d.x-P.x)*.08,u=1-t;markCircle(u*u*P.x+2*u*t*cx+t*t*d.x,u*u*P.y+2*u*t*cy+t*t*d.y,1.3,1.3)}});
 SV.forEach(s=>{if(s.day!==null&&s.day<=day)markCircle(s.x,s.y,2.4,2)});MINES.forEach(s=>{if(s.day<=day)markCircle(s.x,s.y,2.4,2)});FAILS.forEach(s=>{if(s.day<=day)markCircle(s.x,s.y,1.6,1.3)});
 let n=0;for(let i=0;i<m.length;i++)n+=m[i];const sig=st+':'+n;
 if(sig!==landSig){const grew=landSig===''?0:n-parseInt(landSig.split(':')[1]);landSig=sig;rebuildLand(st);drawTerrain();return grew}RM=old;return null}
const TS=12;let terrain,terrainVersion=0;
function drawTerrain(){
 terrain=document.createElement('canvas');terrain.width=W_*TS;terrain.height=H_*TS;const g=terrain.getContext('2d');
 for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){const h=H[y][x];let c;
  if(h<.2)c='#14506E';else if(h<.28)c='#1B6486';else if(h<.36)c='#2E83A3';
  else if(h<.4)c='#D9C98E';else if(h<.62){const v=hash(x,y);c=v<.3?'#6EA64F':v<.7?'#76AE55':'#69A04A'}
  else if(h<.76)c='#4F8A3E';else c='#8A8A7E';
  g.fillStyle=c;g.fillRect(x*TS,y*TS,TS+.5,TS+.5)}
 for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){const h=H[y][x];if(h>.4&&h<.8){let near=RM[y*W_+x]===1||DIST.some(d=>Math.hypot(d.x-x,d.y-y)<(d.id==='palace'?7:6));
  if(!near&&hash(x,y*3)<(h>.62?.55:.12)){const px=x*TS+hash(y,x)*6+3,py=y*TS+hash(x*2,y)*6+4;g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(px,py+4,4,2,0,0,7);g.fill();
   g.fillStyle='#2F6A2D';g.beginPath();g.moveTo(px,py-8);g.lineTo(px+4.5,py+3);g.lineTo(px-4.5,py+3);g.fill();g.fillStyle='#3E8239';g.beginPath();g.moveTo(px,py-11);g.lineTo(px+3.5,py-2);g.lineTo(px-3.5,py-2);g.fill()}}}
 terrainVersion++;
}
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
// ---------- economy ----------
let E=[],SV=[],INC=[],FA=[],REG='dem',IDX=[],ISSD=[],MINES=[],FAILS=[];
const CFG={name:'Drastikopolis',c1:'#B8892B',c2:'#2B2418',pat:'bands',ideo:'lib',adv:'key'};
const ISSUES=[
{t:'National security',q:'Should the government conduct surveillance programs?',o:[{n:'No government surveillance',e:{free:5,civ:8,sec:-4,appr:3,L:2,M:3,U:-1}},{n:'Flag and survey suspects',e:{sec:4,civ:-5,appr:-4,rev:2}},{n:'Track all citizens’ communications',e:{sec:5,civ:-18,free:-5,appr:-10,rev:3}}]},
{t:'Animal protection',q:'Should the legislation include animal rights?',o:[{n:'Animals are not subject to legislation',e:{appr:1,U:2}},{n:'Prohibit and prosecute cruelty',e:{appr:2,health:2}},{n:'Grant animals the same rights as citizens',e:{appr:-3,L:-2,M:-4,U:-5,health:3,rev:-3}}]},
{t:'Education funding',q:'How should schools be funded?',o:[{n:'Private schools only',e:{edu:3,U:6,L:-6,rev:3}},{n:'Free public schools',e:{edu:10,L:6,M:4,U:-3,rev:-6,appr:3}},{n:'Compulsory state schooling',e:{edu:8,free:-3,sec:2,appr:-1,rev:-4}}]},
{t:'Healthcare',q:'Who provides healthcare?',o:[{n:'Private insurance',e:{health:3,U:5,L:-6,rev:4}},{n:'Universal public healthcare',e:{health:12,L:7,M:4,U:-4,rev:-8,appr:4}},{n:'Mixed system',e:{health:6,M:3,rev:-2}}]},
{t:'Press freedom',q:'What may the newspapers print?',o:[{n:'State-run media only',e:{free:-12,sec:5,appr:-3,rev:2}},{n:'Licensed press',e:{free:-3,sec:2}},{n:'A free press',e:{free:10,sec:-2,appr:4,civ:3}}]},
{t:'Immigration',q:'Who may cross the border?',o:[{n:'Closed borders',e:{sec:5,free:-3,rev:-2}},{n:'Skilled workers only',e:{rev:5,edu:2,L:-2,M:2}},{n:'Open borders',e:{free:3,rev:8,sec:-4,L:-3}}]},
{t:'Labour law',q:'How are workers treated?',o:[{n:'Free hiring and firing',e:{rev:6,L:-8,U:4,appr:-2}},{n:'Recognised unions',e:{L:8,M:3,U:-6,rev:-4,appr:3}},{n:'Mandatory state work',e:{sec:3,free:-8,civ:-6,rev:7,appr:-6}}]},
{t:'Religion',q:'What is the state’s relationship with faith?',o:[{n:'State religion',e:{sec:3,civ:-8,free:-4,appr:-1}},{n:'Strict secular state',e:{civ:3,appr:-2}},{n:'Full religious tolerance',e:{civ:8,free:3,appr:3}}]},
{t:'Housing',q:'How is housing provided?',o:[{n:'Free market rents',e:{rev:5,L:-7,U:5,appr:-2}},{n:'Rent controls',e:{L:7,M:2,U:-6,rev:-3,appr:2}},{n:'State-built public housing',e:{L:9,M:3,U:-5,rev:-8,appr:3,health:2}}]},
{t:'Drug policy',q:'What happens to drug users and dealers?',o:[{n:'Harsh prosecution',e:{sec:6,civ:-8,free:-4,appr:-3}},{n:'Treatment instead of prison',e:{health:6,civ:4,appr:2,rev:-3}},{n:'Legalise and tax it',e:{rev:7,free:6,health:-3,appr:-1,sec:-3}}]},
{t:'Gun ownership',q:'May citizens own weapons?',o:[{n:'Banned for civilians',e:{sec:5,free:-6,appr:-1}},{n:'Licensed ownership',e:{sec:1,free:2}},{n:'Everyone may carry',e:{free:8,sec:-8,appr:1,health:-2}}]},
{t:'Justice',q:'How are serious crimes punished?',o:[{n:'Death penalty',e:{sec:6,civ:-14,appr:-3}},{n:'Life imprisonment',e:{sec:3,civ:-3,rev:-3}},{n:'Rehabilitation focus',e:{civ:7,sec:-2,appr:2,rev:-4}}]},
{t:'Foreign policy',q:'How does the state treat its neighbours?',o:[{n:'Armed neutrality',e:{sec:3,rev:-2}},{n:'Trade alliances',e:{rev:6,sec:-1,appr:2}},{n:'Aggressive expansion',e:{sec:6,rev:-6,free:-4,appr:-4,U:3}}]},
{t:'Environment',q:'How much does industry have to care for nature?',o:[{n:'Industry first',e:{rev:7,health:-5,appr:-1,U:4}},{n:'Clean-air rules',e:{health:5,rev:-3,appr:2,M:3}},{n:'Strict green state',e:{health:9,rev:-8,appr:1,U:-4,M:2}}]},
{t:'Conscription',q:'Must citizens serve in the army?',o:[{n:'Volunteer army only',e:{sec:1,rev:-3}},{n:'Compulsory service',e:{sec:7,free:-7,civ:-5,appr:-3,L:-3}},{n:'Citizen militia',e:{sec:4,free:-2,appr:1}}]},
{t:'The arts',q:'Who decides what art may be shown?',o:[{n:'Censorship board',e:{free:-9,sec:3,civ:-4,appr:-2}},{n:'Public arts funding',e:{edu:4,free:3,rev:-4,appr:3}},{n:'Total artistic freedom',e:{free:8,civ:3,appr:2}}]},
{t:'Welfare benefits',q:'What does the state pay the unemployed?',o:[{n:'No benefits',e:{rev:7,L:-9,appr:-4,health:-3}},{n:'Basic support',e:{L:4,rev:-4,appr:1}},{n:'Generous benefits',e:{L:9,M:3,U:-6,rev:-9,appr:4}}]},
{t:'Taxing the rich',q:'How should high earners be taxed?',o:[{n:'Raise taxes on the rich',e:{U:-8,L:6,M:2,rev:8}},{n:'Keep rates as they are',e:{}},{n:'Cut taxes on the rich',e:{U:8,L:-4,rev:-5}}]}];
const CLS={L:{n:'Lower class',sh:.55,c:'#7A6A4F'},M:{n:'Middle class',sh:.35,c:'#3B72C4'},U:{n:'Upper class',sh:.10,c:'#B8892B'}};
const PROS_AT=[10,16,24,34,48,66,90,120];
const FAC={M:{n:'Merchants',c:'#E08A1E'},S:{n:'Scholars',c:'#3B72C4'},G:{n:'Guardians',c:'#C23A3A'},F:{n:'Faithful',c:'#8A5BC2'}};
const FOF={market:'M',workshop:'M',harbour:'M',academy:'S',atelier:'S',tower:'S',palace:'G',colosseum:'G',stadium:'G',arcade:'G',sanctuary:'F',letters:'F',commons:'F',gate:'F'};
const LAWFX={'Trade Charter':{M:15,S:3,F:-3},'Repair Guild Act':{M:8,S:4},'Rules of Debate':{G:10,S:6},'Employment Act':{S:12,M:6,F:2},'Day of Rest Law':{F:15,M:-5},'Gaming Hours Act':{G:8,F:-8,S:-3},'Matchday Holiday':{G:10,M:-6},'Arts Patronage Act':{S:10,M:-4},'Letters Privacy Law':{F:8,G:-4,S:4},'Broadcast Licence':{M:6,S:-8,G:4},'Passport Act':{M:8,G:-6,F:-2}};
const SVC=[{id:'police',n:'Royal Guard Post',l:'P',c:'#2F4F9A',near:'palace',off:[-3.4,2.6],rad:13,need:'15 residents',test:(p)=>p>=15},
{id:'fire',n:'Fire Station',l:'F',c:'#C2362B',near:'workshop',off:[2.8,2.4],rad:12,need:'30 residents',test:(p)=>p>=30},
{id:'school',n:'School',l:'S',c:'#2E8B57',near:'academy',off:[2.9,-2.4],rad:11,need:'5 chats at the Academy',test:(p,c)=>(c.academy||0)>=5},
{id:'clinic',n:'Clinic',l:'C',c:'#E2E2E2',near:'sanctuary',off:[2.6,2.4],rad:11,need:'40 residents',test:(p)=>p>=40},
{id:'library',n:'Library',l:'L',c:'#8A5A2B',near:'atelier',off:[-2.8,2.6],rad:10,need:'80 residents',test:(p)=>p>=80}];
function nearLand(x,y){return{x:x,y:y}}
function services(){const cnt={};let pop=0;const done={};SV=SVC.map(s=>{const D=byId[s.near];const p=nearLand(D.x+s.off[0],D.y+s.off[1]);return{...s,x:p.x,y:p.y,day:null}});
 EV.forEach(e=>{cnt[e.k]=(cnt[e.k]||0)+1;pop++;SV.forEach(s=>{if(s.day===null&&s.test(pop,cnt)){s.day=e.d;MS.push({d:e.d,t:'New service: the '+s.n+' opens.',svc:s.id})}})});}
function covered(sid,d,day_){const s=SV.find(x=>x.id===sid);return s&&s.day!==null&&s.day<=day_&&Math.hypot(s.x-d.x,s.y-d.y)<=s.rad}
function incidents(){INC=[];const kinds=[['fire','Fire'],['police','Burglary'],['clinic','Fever outbreak']];let cnt={},pop=0,pi=0;
 for(let d=30;d<=MAX;d+=33+Math.floor(rnd(d,3)*14)){cnt={};pop=0;EV.forEach(e=>{if(e.d<=d){cnt[e.k]=(cnt[e.k]||0)+1;pop++}});if(pop<12)continue;
  const ks=Object.keys(cnt);const D=byId[ks[Math.floor(rnd(d,4)*ks.length)]];const kd=kinds[Math.floor(rnd(d,5)*3)];const ok=covered(kd[0],D,d);
  INC.push({d,cost:ok?0:60+pop,ok,kind:kd[0],k:D.id});MS.push({d,t:kd[1]+' in the '+D.n+'. '+(ok?'The '+SV.find(s=>s.id===kd[0]).n+' handles it.':'No '+SV.find(s=>s.id===kd[0]).n+' in range: costly damage.')})}}
function politics(){FA=[];const ap={M:50,S:50,G:50,F:50};const lawsBy={};MS.forEach(m=>{if(m.law||m.svc||m.prot)(lawsBy[m.d]=lawsBy[m.d]||[]).push(m)});let cool={M:-999,S:-999,G:-999,F:-999};let cur=REG,crack=0,lastCrack=-999;
 for(let d=0;d<=MAX;d++){if(cur!=='dic'&&d>=200&&(d-200)%180===0&&(E[d]?E[d].pop:0)>=10){const cf={M:0,S:0,G:0,F:0};let tt=0;EV.forEach(e=>{if(e.d<=d){cf[FOF[e.k]||'F']++;tt++}});let sc={},sum=0,win='M';for(const f in cf){sc[f]=cf[f]/Math.max(1,tt)*ap[f];sum+=sc[f]}for(const f in sc)if(sc[f]>sc[win])win=f;const pc=Math.round(sc[win]/Math.max(1,sum)*100),turn=Math.round(52+ap[win]/4+rnd(d,83)*10);MS.push({d,t:'ELECTION: the '+FAC[win].n+' win '+pc+'% of the vote (turnout '+turn+'%).',election:win});for(const f in ap)ap[f]=Math.max(0,Math.min(100,ap[f]+(f===win?8:-2)))}
 for(const m of lawsBy[d]||[]){if(m.law){const k=m.law.replace(/ \(.*\)/,'');const fx=LAWFX[k]||(k==='Emergency Levy'?{M:-14,S:-10,G:-10,F:-10}:k==='Tax Relief'?{M:8,S:8,G:8,F:8}:{});for(const f in fx)ap[f]=Math.max(0,Math.min(100,ap[f]+fx[f]*(cur==='dic'?.5:1)))}if(m.svc)for(const f in ap)ap[f]=Math.min(100,ap[f]+4)}
  for(const inc of INC)if(inc.d===d&&!inc.ok)for(const f in ap)ap[f]=Math.max(0,ap[f]-4);
  for(const f in ap){ap[f]+=((cur==='dic'?12:50)-ap[f])*(cur==='dic'?.02:.015);
   if(ap[f]<(cur==='dic'?22:30)&&d-cool[f]>120&&(E[d]?E[d].pop:0)>=20&&(cur!=='dic'||d-lastCrack>90)){cool[f]=d;if(cur==='dic'){crack++;lastCrack=d;MS.push({d,t:'CRACKDOWN: the Guard crushes the '+FAC[f].n+' protest ('+crack+'/3).',protest:f,crack:1});ap[f]-=3;if(crack>=3){cur='dem';crack=0;for(const g in ap)ap[g]=55;MS.push({d,t:'REVOLUTION! The people topple the dictator. Drastikopolis becomes a democracy.',rev:1})}}else{MS.push({d,t:'PROTEST: the '+FAC[f].n+' fill the palace plaza. The council concedes.',protest:f});ap[f]+=14}}
   else if(ap[f]>82&&d-cool[f]>120){cool[f]=d;MS.push({d,t:'FESTIVAL: the '+FAC[f].n+' celebrate in the streets.',fest:f});ap[f]-=8}}
  FA.push({...ap})}
 MS.sort((x,y)=>x.d-y.d)}
function mines(){MINES=[];FAILS=[];const sites=[];
 rebuildLand(4);for(let y=2;y<H_-2;y++)for(let x=2;x<W_-2;x++){if(H[y][x]>.62&&DIST.every(d=>Math.hypot(d.x-x,d.y-y)>6))sites.push({x,y,s:hash(x*3,y*7)})}
 sites.sort((p,q)=>p.s-q.s);const pick=[];for(const s of sites){if(pick.length>=PROS_AT.length)break;if(pick.every(p=>Math.hypot(p.x-s.x,p.y-s.y)>7))pick.push(s)}
 const own=(REG==='dic'||CFG.ideo==='soc')?'state':'private';let pop=0,k=0;const reach={};
 EV.forEach(e=>{pop++;PROS_AT.forEach((t,i)=>{if(reach[i]===undefined&&pop>=t)reach[i]=e.d})});
 pick.forEach((s,i)=>{const d=reach[i];if(d===undefined)return;const type=i%3===2?'iron':'gold',ch=60+Math.floor(rnd(i,31)*38);const ok=rnd(i,77)*100<ch;
  if(ok){MINES.push({x:s.x+.5,y:s.y+.5,type,day:d,own});MS.push({d,t:'The founder pays 200 to prospect for '+type+' ('+ch+'% chance). Found! A '+own+'-owned '+type+' mine opens.',mine:1})}
  else{FAILS.push({x:s.x+.5,y:s.y+.5,day:d});MS.push({d,t:'The founder pays 200 to prospect for '+type+' ('+ch+'% chance). No resource found: 200 lost.',mine:1})}});
 const bd=EV.findIndex((e,i)=>i+1>=12);if(bd>=0)MS.push({d:EV[bd].d,t:'The West Gate border crossing opens for 100 (entry and exit point).',border:1})}
function issuesPlan(){ISSD=[];const Wt=({lib:{free:1,civ:1,sec:.2,edu:.6,health:.5,appr:.8,rev:.5},soc:{free:.5,civ:.8,sec:.3,edu:1,health:1,appr:.8,rev:.4},dic:{free:-.3,civ:-.3,sec:1.2,edu:.2,health:.1,appr:.3,rev:1}})[CFG.ideo];
 let pop=0,d0=-1;for(const e of EV){pop++;if(pop>=6){d0=e.d;break}}if(d0<0)return;let d=d0+3,used=0;
 while(d<=MAX&&used<ISSUES.length){const is=ISSUES[used];let best=0,bs=-1e9;
  is.o.forEach((o,i)=>{let s=rnd(used*10+i,41)*1.5;for(const k in o.e){const w=Wt[k]!==undefined?Wt[k]:(k==='L'||k==='M'||k==='U'?.3:0);s+=w*o.e[k]}if(s>bs){bs=s;best=i}});
  const o=is.o[best];ISSD.push({d,issue:is,opt:o});
  const bits=[];['appr','free','civ','sec','edu','health'].forEach(k=>{if(o.e[k])bits.push((k==='appr'?'approval':k==='civ'?'civil rights':k==='free'?'freedom':k==='sec'?'security':k==='edu'?'education':'health')+' '+(o.e[k]>0?'+':'')+o.e[k])});
  MS.push({d,t:'ISSUE \u2013 '+is.t+': '+o.n+(bits.length?' ('+bits.join(', ')+')':'')+'.',issue:is.t});used++;d+=22+Math.floor(rnd(d,8)*14)}}
function polRev(d){let r=0;for(const x of ISSD){if(x.d<=d&&x.opt.e.rev)r+=x.opt.e.rev}return r}
let UNR=[],SCND=[];
function econ(){MS=MS.filter(m=>!m.gen);let rent=100,cpi=100,wage=100;const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));let tax=.09,tre=60,loan=0,cool=-999,pi=0,pop=0,lcool=-999;const cnt={};E=[];
 const eMul=CFG.adv==='aus'?.9:1.1,iMul=CFG.adv==='key'?1.05:1;
 for(let d=0;d<=MAX;d++){while(EV[pi]&&EV[pi].d<=d){cnt[EV[pi].k]=(cnt[EV[pi].k]||0)+1;pop++;pi++}
  const nd=Object.keys(cnt).length;let lv=0;for(const k in cnt)lv+=lvl(cnt[k]);
  const ns=SV.filter(s=>s.day!==null&&s.day<=d).length;const ic=INC.filter(x=>x.d===d).reduce((s,x)=>s+x.cost,0);
  const mn=MINES.filter(m=>m.day<=d),ms=mn.filter(m=>m.own==='state').length,mp=mn.length-ms;
  const pros=PROS_AT.filter((t,i)=>true).length&&MS.filter(m=>m.mine&&m.d===d).length*200;const bc=MS.filter(m=>m.border&&m.d===d).length*100;
  const jobs=lv*1+mn.length*6+ns*3+pop*.4,work=pop*.8+2;const unemp=Math.max(0,Math.min(.7,1-jobs/work));
  const dm=REG==='dic'?1.2:1;const inc=(pop*tax*20*dm+ms*12+mp*5+polRev(d))*iMul*(1-unemp*.25),exp=(pop*.9+nd*3+lv*.8+ns*6+(REG==='dic'?pop*.15:0))*eMul;
  const un=UNR.filter(u=>u.d<=d&&d<u.d+u.len).reduce((m,u)=>m*u.mult,1),uc=UNR.filter(u=>u.d===d).reduce((s,u)=>s+u.cost,0);const intr=loan*.0007;tre+=inc*un-exp-ic-intr-pros-bc-uc;
  {const g7=d>=7&&E[d-7]?pop-E[d-7].pop:0,rate=g7/Math.max(10,pop);rent=clamp(rent*(1+.02*rate-.0001+(jobs/work<1?-.0002:0)),80,260);const infl=.00006+(loan>0?.00012:0)+(tax-.09)*.001;cpi=clamp(cpi*(1+infl),80,220);wage=clamp(wage*(1+.5*infl+.00015*(1-unemp-.85)),70,260)}
  if(tre<0){const need=50-tre;loan+=need;tre=50;if(d-lcool>40){lcool=d;MS.push({gen:1,d,t:'The treasury runs dry: the city takes a loan of '+Math.round(need)+'.',loan:1})}}
  if(loan>0&&tre>300){const pay=Math.min(loan,tre-250);loan-=pay;tre-=pay;if(loan<1){loan=0;MS.push({gen:1,d,t:'The loan is fully repaid.',loan:1})}}
  if(loan>250&&d-cool>60){tax=Math.min(.18,tax+.03);cool=d;const p=Math.round(tax*100);MS.push({gen:1,d,t:'Debt is piling up! The council votes an Emergency Levy: tax '+p+'%.',law:'Emergency Levy ('+p+'% tax)'})}
  else if(loan===0&&tre>500&&tax>.09&&d-cool>60){tax=Math.max(.09,tax-.02);cool=d;const p=Math.round(tax*100);MS.push({gen:1,d,t:'The coffers are full. The council cuts tax to '+p+'%.',law:'Tax Relief ('+p+'% tax)'})}
  const col=.4*rent+.6*cpi;E.push({rent,cpi,wage,col,real:wage/col*100,tre,loan,net:tre-loan,inc,exp,tax,pop,unemp,jobs,work,mines:mn.length,ms,mp})}
 MS.sort((x,y)=>x.d-y.d)}
function unrest(){UNR=[];SCND=[];{let d=60;while(d<IDX.length){const pop=E[d]?E[d].pop:0;const pr=REG==='dic'?.85:(IDX[d]&&IDX[d].civ<45?.6:.4);if(pop>=20&&rnd(d,81)<pr){const cost=40+pop*.8;UNR.push({d,cls:'S',kind:'scandal',len:1,mult:1,cost});SCND.push({d,shock:-6});MS.push({d,t:'SCANDAL: officials skim '+Math.round(cost)+' from the treasury.',scandal:1})}d+=70+Math.floor(rnd(d,82)*50)}}
 const cool={L:-999,M:-999,U:-999};
 for(let d=0;d<IDX.length;d++){const x=IDX[d],pop=E[d]?E[d].pop:0;if(pop<15)continue;
  for(const c of['L','M','U']){if(x[c]<40&&d-cool[c]>100){cool[c]=d;
   if(c==='L'){const dic=REG==='dic';UNR.push({d,cls:c,kind:'strike',len:20,mult:dic?.85:.7,cost:0});MS.push({d,t:'STRIKE: lower-class workers walk out'+(dic?' and the Guard forces them back.':'. Income falls for 20 days.'),unrest:'L'})}
   else if(c==='M'){UNR.push({d,cls:c,kind:'riot',len:1,mult:1,cost:80+pop*.6});MS.push({d,t:'RIOT: the middle class takes to the streets. Shops are smashed.',unrest:'M'})}
   else{UNR.push({d,cls:c,kind:'flight',len:30,mult:.85,cost:0});MS.push({d,t:'CAPITAL FLIGHT: the upper class moves its money abroad. Income falls for 30 days.',unrest:'U'})}}}}}
function nation(){IDX=[];const dic=CFG.ideo==='dic';let st={free:dic?30:60,civ:dic?30:60,sec:dic?60:40,edu:40,health:40};let sh={appr:0,L:0,M:0,U:0};
 const svc={};SV.forEach(s=>{if(s.day!==null)(svc[s.day]=svc[s.day]||[]).push(s.id)});const cl=(v)=>Math.max(0,Math.min(100,v));
 for(let d=0;d<=MAX;d++){for(const id of svc[d]||[]){if(id==='school')st.edu+=10;if(id==='library')st.edu+=5;if(id==='clinic')st.health+=10;if(id==='police')st.sec+=8}
  for(const x of SCND)if(x.d===d)sh.appr+=x.shock;
  for(const x of ISSD)if(x.d===d){const e=x.opt.e;for(const k of['free','civ','sec','edu','health'])if(e[k])st[k]=cl(st[k]+e[k]);for(const k of['appr','L','M','U'])if(e[k])sh[k]+=e[k]}
  const en=E[d]||{unemp:0,tax:.09,loan:0};
  const base=58-Math.max(0,(en.col||100)-112)*.1-Math.max(0,100-(en.real||100))*.1-70*en.unemp-Math.max(0,en.tax-.09)*150-(en.loan>400?6:0)+(CFG.adv==='key'?3:0)+(st.free-50)*.05+(st.civ-50)*.05+(st.edu-50)*.04+(st.health-50)*.04+(st.sec-50)*.03;
  const L=cl(base-30*en.unemp+sh.L+sh.appr),M=cl(base+sh.M+sh.appr),U=cl(base-Math.max(0,en.tax-.09)*200+5+sh.U+sh.appr);
  const appr=cl(CLS.L.sh*L+CLS.M.sh*M+CLS.U.sh*U);IDX.push({appr,free:st.free,civ:st.civ,sec:st.sec,edu:st.edu,health:st.health,L,M,U});
  for(const k in sh)sh[k]*=.98}}
function chart(){const c=$('chart'),g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);if(!E.length)return;
 let mn=Math.min(0,...E.map(e=>e.net)),mx=Math.max(1,...E.map(e=>e.net));const X=i=>i/(E.length-1)*w,Y=v=>h-4-(v-mn)/(mx-mn)*(h-8);
 g.strokeStyle='#d9c9a0';g.beginPath();g.moveTo(0,Y(0));g.lineTo(w,Y(0));g.stroke();
 g.strokeStyle='#2F7D6B';g.lineWidth=2;g.beginPath();E.forEach((e,i)=>i?g.lineTo(X(i),Y(e.net)):g.moveTo(X(i),Y(e.net)));g.stroke();
 const i=Math.min(E.length-1,Math.floor(day));g.fillStyle='#8C2F2F';g.beginPath();g.arc(X(i),Y(E[i].net),4,0,7);g.fill()}
// ---------- camera ----------
const cv=$('cv'),ctx=cv.getContext('2d');let cam={x:CX,y:CY,z:10},CW=0,CH=0,dpr=1;
function resize(){const r=$('stage').getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);CW=r.width;CH=r.height;cv.width=CW*dpr;cv.height=CH*dpr;if(!cam.set){cam.z=Math.min(CW/104,CH/70);cam.set=1}}
addEventListener('resize',resize);
const toW=(px,py)=>[(px-CW/2)/cam.z+cam.x,(py-CH/2)/cam.z+cam.y];
let drag=null,moved=0;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};moved=0;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z});
cv.addEventListener('pointerup',e=>{cv.style.cursor='grab';if(drag&&moved<6){const r=cv.getBoundingClientRect();const [wx,wy]=toW(e.clientX-r.left,e.clientY-r.top);pick(wx,wy)}drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();const [wx,wy]=toW(e.clientX-r.left,e.clientY-r.top);cam.z=Math.max(5,Math.min(60,cam.z*(e.deltaY<0?1.15:1/1.15)));const [nx,ny]=toW(e.clientX-r.left,e.clientY-r.top);cam.x+=wx-nx;cam.y+=wy-ny},{passive:false});
function pick(wx,wy){let best=null,bd=1.6;RES.forEach(r=>{if(!r.born)return;const d=Math.hypot(r.x-wx,r.y-wy);if(d<bd){bd=d;best=r}});selRes=best;whoCard()}
function whoCard(){const r=selRes;if(!r){$('who').textContent='Click a resident.';return}
 const e=r.e,D=byId[e.k];$('who').innerHTML='<b>'+e.name+' the '+e.role+'</b> \u00b7 '+FAC[r.fac].n+'<br>Born from a '+(Wd.sources[e.s]||e.s)+' memory on '+fmt(e.d)+'.<br>Age '+(r.age0+Math.floor((day-e.d)/365))+(r.retired?' (retired)':'')+'. Lives in the '+D.n+(function(){const p=RES.find(x=>x!==r&&x.home===r.home&&x.e.s===e.s&&x.e.d<=day&&!x.dead);return p?' with '+p.e.name+' the '+p.e.role:''})()+'.<br>'+(r.retired?'Retired.':r.jobless?'Unemployed, looking for work.':'Works at the '+D.n+', earns about '+({L:40,M:75,U:150})[r.cls]+' a day.')+' '+({L:'Lower',M:'Middle',U:'Upper'})[r.cls]+' class.<br>Right now: '+r.act+'.<br><span style="font-size:12px">Energy '+Math.round(r.energy)+' \u00b7 Hunger '+Math.round(r.hunger)+' \u00b7 Social '+Math.round(r.social)+(r.sick?' \u00b7 sick':'')+'</span>'+(e.t?'<br>Memory: <i>\u201c'+e.t+'\u201d</i>':'')+(e.supersedes!==null&&e.supersedes!==undefined?'<br>Supersedes an older memory: <i>\u201c'+(EV.find(x=>x.i===e.supersedes)||{}).t+'\u201d</i>':'')+(e.supersededBy!==null&&e.supersededBy!==undefined?'<br>Archived: a newer memory supersedes this one.':'')+'<br>Stage '+e.stage+' ('+['archived','seed','consolidated','core'][e.stage]+'), '+e.links+' links.'+(r.bubble?'<br><i>\u201c'+r.bubble+'\u201d</i>':'')}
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
// ---------- UI ----------
function ui(){
 const ms=MS.filter(x=>x.d<=day);let tot=0,nd=new Set(),st=1;const bySrc={};
 EV.forEach(e=>{if(e.d<=day){tot++;nd.add(e.k);bySrc[e.s]=(bySrc[e.s]||0)+1}});STAGES.forEach((x,i)=>{if(tot>=x[0])st=i+1});
 $('date').textContent=fmt(Math.floor(day));$('bld').textContent=tot;$('dst').textContent=nd.size;$('stg').textContent=STAGES[st-1][1];$('scrub').value=Math.floor(day);
 $('hudline').textContent=({lib:'Liberal democracy',soc:'Socialist welfare state',dic:'Dictatorship'})[CFG.ideo]+' \u00b7 '+Math.floor(hourOf(performance.now()))+':00 \u00b7 '+({sleep:'night',morning:'morning',work:'day',plaza:'noon',evening:'evening'})[phase(hourOf(performance.now()))];
 $('log').innerHTML=ms.slice(-6).reverse().map(x=>'<li class="'+(x.law?'law':'')+'"><small>'+fmt(x.d)+'</small> '+x.t+'</li>').join('');
 const laws=ms.filter(x=>x.law);$('laws').innerHTML=laws.length?laws.map(x=>'<li>'+x.law+'</li>').join(''):'<li>None yet.</li>';
 $('ledger').innerHTML=Object.keys(Wd.sources).map(s=>'<li>'+Wd.sources[s]+': '+(bySrc[s]?'<b>'+bySrc[s]+'</b> memories':'<i>waiting for import</i>')+'</li>').join('');
 const di=Math.min(E.length-1,Math.floor(day));const e=E[di]||{tre:0,loan:0,net:0,inc:0,exp:0,tax:.09,unemp:0,jobs:0,work:1,pop:0,mines:0};
 $('tre').textContent=Math.round(e.tre);$('loan').textContent=Math.round(e.loan);$('inc').textContent=Math.round(e.inc);$('exp').textContent=Math.round(e.exp);$('cost').innerHTML='Wages <b>'+Math.round(e.wage||100)+'</b> \u00b7 Rent <b>'+Math.round(e.rent||100)+'</b> \u00b7 Prices <b>'+Math.round(e.cpi||100)+'</b> \u00b7 Real wage <b style="color:'+((e.real||100)<100?'#8C2F2F':'#2F7D6B')+'">'+Math.round(e.real||100)+'</b>';$('tax').textContent=Math.round(e.tax*100)+'%';
 $('bk').textContent=e.loan>500?'DEEP IN DEBT':e.loan>0?'in debt (loan active)':'solvent';$('bk').style.color=e.loan>0?'#8C2F2F':'#2F7D6B';
 const dc={};EV.forEach(x=>{if(x.d<=day)dc[x.k]=(dc[x.k]||0)+1});const cm=(dc.market||0)+(dc.tower||0)+(dc.harbour||0)+(dc.atelier||0),ind=(dc.workshop||0)+(dc.arcade||0)+e.mines*4;
 const cl2=v=>Math.max(0,Math.min(100,v));const rt=(need,have)=>cl2(50+(need/Math.max(1,have)-1)*70);const dem={Residential:rt(e.jobs,e.work),Commercial:rt(e.pop*.18,cm),Industrial:rt(e.pop*.2,ind)};const dcol={Residential:'#46BE5A',Commercial:'#F0962A',Industrial:'#A05ADC'};
 $('dem').innerHTML=Object.keys(dem).map(k=>'<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="flex:0 0 84px">'+k+'</span><div style="flex:1;height:9px;background:#eadfc4;border-radius:5px;overflow:hidden"><i style="display:block;height:100%;width:'+dem[k]+'%;background:'+dcol[k]+'"></i></div></div>').join('');
 const ix=IDX[di]||{appr:50,free:50,civ:50,sec:50,edu:50,health:50,L:50,M:50,U:50};
 const bar=(n,v,c)=>'<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0"><span style="flex:0 0 96px">'+n+'</span><div style="flex:1;height:9px;background:#eadfc4;border-radius:5px;overflow:hidden"><i style="display:block;height:100%;width:'+v+'%;background:'+c+'"></i></div><span style="width:26px;text-align:right">'+Math.round(v)+'</span></div>';
 $('nation').innerHTML='<div style="font-size:14px;margin-bottom:4px">Stability: <b style="color:'+(ix.appr<30?'#8C2F2F':'#2F7D6B')+'">'+Math.round(ix.appr)+'%</b> \u00b7 Unemployment: <b>'+Math.round(e.unemp*100)+'%</b> \u00b7 Mines: <b>'+e.mines+'</b></div>'+bar('Freedom',ix.free,'#3B72C4')+bar('Civil rights',ix.civ,'#8A5BC2')+bar('Security',ix.sec,'#C23A3A')+bar('Education',ix.edu,'#2E8B57')+bar('Health',ix.health,'#D1699A')+'<div style="margin-top:6px;font-size:12px;letter-spacing:.1em;color:#5A4518">CLASSES</div>'+bar('Lower ('+Math.round(CLS.L.sh*100)+'%)',ix.L,CLS.L.c)+bar('Middle ('+Math.round(CLS.M.sh*100)+'%)',ix.M,CLS.M.c)+bar('Upper ('+Math.round(CLS.U.sh*100)+'%)',ix.U,CLS.U.c);
 chart();

 const fa=FA[Math.min(FA.length-1,Math.floor(day))]||{M:50,S:50,G:50,F:50};const share={M:0,S:0,G:0,F:0};RES.forEach(r=>{if(r.born)share[r.fac]++});const totp=Math.max(1,tot);
 $('fac').innerHTML=Object.keys(FAC).map(f=>'<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span><b style="color:'+FAC[f].c+'">\u25a0</b> '+FAC[f].n+' ('+Math.round(share[f]/totp*100)+'% of residents)</span><span>'+Math.round(fa[f])+'</span></div><div style="height:9px;background:#eadfc4;border-radius:5px;overflow:hidden"><i style="display:block;height:100%;width:'+fa[f]+'%;background:'+FAC[f].c+'"></i></div></div>').join('');
 const live=Object.values(byId).filter(d=>RES.some(r=>r.born&&r.e.k===d.id));
 $('svc').innerHTML=SV.map(s=>{const open=s.day!==null&&s.day<=day;const cov=live.length?Math.round(live.filter(d=>Math.hypot(s.x-d.x,s.y-d.y)<=s.rad).length/live.length*100):0;return '<li><b>'+s.n+'</b>: '+(open?'open since '+fmt(s.day)+', covers '+cov+'% of districts':'<i>needs '+s.need+'</i>')+'</li>'}).join('');
 {const alive=EV.filter(x=>x.d<=day);const sc3={0:0,1:0,2:0,3:0};alive.forEach(x=>sc3[x.stage]++);const unres=PAIRS.filter(p=>p.d<=day).length;const n=Math.max(1,alive.length);
  const orphans=alive.filter(x=>x.links===0&&x.stage>0).length,orph=Math.round(orphans/n*100);
  const act=['academy','market','harbour'];let stale=0;act.forEach(k=>{const l=alive.filter(x=>x.k===k).map(x=>x.d);if(l.length&&day-Math.max(...l)>90)stale++});
  const row=(m,v,ok,note)=>'<tr><td>'+m+'</td><td style="text-align:right"><b style="color:'+(ok?'#2F7D6B':'#8C2F2F')+'">'+v+'</b></td><td style="font-size:12px;color:#5A4518">'+note+'</td></tr>';
  const wc={};alive.forEach(x=>{const w=WARD[x.k]||'personal_ops';wc[w]=(wc[w]||0)+1});
  $('brain').innerHTML='<div style="font-size:14px;margin-bottom:6px">Archived (superseded) <b>'+sc3[0]+'</b> \u00b7 Seed outposts <b>'+sc3[1]+'</b> \u00b7 Consolidated cities <b>'+sc3[2]+'</b> \u00b7 Core megalopolis nodes <b>'+sc3[3]+'</b></div><table style="width:100%;border-collapse:collapse;font-size:14px">'+row('Orphan nodes',orph+'%',orph<10,'healthy under 10%')+row('Unresolved conflicts',unres,unres===0,'similar topics (34-49% match) with no supersede link')+row('Stage 1 backlog',sc3[1],sc3[1]<20,'healthy under 20')+row('Stale active projects',stale,stale===0,'no new memory for 90 days')+'</table><div style="font-size:12px;color:#5A4518;margin-top:6px">Wards: '+Object.keys(WARDS).map(k=>WARDS[k].n+' '+(wc[k]||0)).join(' \u00b7 ')+'</div>'}
 if(selRes)whoCard();
}
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;DT=dt;STRIKE=UNR.some(u=>u.kind==='strike'&&u.d<=day&&day<u.d+u.len);
 if(timer){prevDay=day;day=Math.min(MAX,day+speed*dt);if(day>=MAX)stop();
  MS.forEach(m=>{if(m.d>prevDay&&m.d<=day&&day-prevDay<6){if(m.law)startCouncil('LAW PASSED: '+m.law);else if(m.issue)showBanner('ISSUE: '+m.issue);else if(m.election)startCouncil('ELECTION: the '+FAC[m.election].n+' win',m.election);else if(m.scandal)showBanner('SCANDAL: officials skim the treasury');else if(m.unrest)startCouncil((m.t.split(':')[0])+': '+CLS[m.unrest].n,null,m.unrest);else if(m.rev)startCouncil('REVOLUTION! The dictator falls.');else if(m.protest)startCouncil((m.crack?'CRACKDOWN: ':'PROTEST: ')+FAC[m.protest].n,m.protest);else if(m.fest)startCouncil('FESTIVAL: '+FAC[m.fest].n,m.fest)}})}
 step(now,dt);if(window.R3D&&R3D.ready)R3D.render(now,dt);else draw(now);requestAnimationFrame(frame)}
let uiT=setInterval(()=>Wd&&ui(),250);
function go(){if(timer)return;timer=1;$('play').textContent='Pause'}
function stop(){timer=null;$('play').textContent='Play'}
$('play').onclick=()=>timer?stop():(day>=MAX&&(day=0),go());
$('reset').onclick=()=>{day=0;prevDay=0;RES.forEach(r=>r.born=false);go()};
$('scrub').oninput=e=>{day=+e.target.value;prevDay=day;ui()};
$('svcv').onclick=()=>{showSvc=!showSvc;$('svcv').textContent=showSvc?'Coverage: on':'Coverage view'};
function rebuild(){REG=CFG.ideo==='dic'?'dic':'dem';prep();selRes=null;CARS=[];RES.forEach(r=>r.born=false);drawFlag($('flag'));$('title').textContent=CFG.name.toUpperCase();ui()}
$('regime').onchange=e=>{CFG.ideo=e.target.value;rebuild()};$('adv').onchange=e=>{CFG.adv=e.target.value;rebuild()};
function drawFlag(c){const g=c.getContext('2d'),w=c.width,h=c.height;g.fillStyle=CFG.c1;g.fillRect(0,0,w,h);g.fillStyle=CFG.c2;
 if(CFG.pat==='bands'){g.fillRect(0,h/3,w,h/3)}else if(CFG.pat==='stripes'){g.fillRect(w/3,0,w/3,h)}else if(CFG.pat==='cross'){g.fillRect(w*.4,0,w*.2,h);g.fillRect(0,h*.4,w,h*.2)}else{g.beginPath();g.moveTo(0,h);g.lineTo(w,0);g.lineTo(w,h);g.fill()}
 g.strokeStyle='#000';g.strokeRect(.5,.5,w-1,h-1)}
function openFound(){$('found').style.display='flex';['f_c1','f_c2'].forEach(i=>{});drawFlag($('f_flag'))}
['f_name','f_c1','f_c2','f_pat'].forEach(id=>$(id).addEventListener('input',()=>{CFG.name=$('f_name').value||'Drastikopolis';CFG.c1=$('f_c1').value;CFG.c2=$('f_c2').value;CFG.pat=$('f_pat').value;drawFlag($('f_flag'))}));
let foundT=null;function found(){clearInterval(foundT);CFG.name=$('f_name').value||'Drastikopolis';CFG.ideo=$('f_ideo').value;CFG.adv=$('f_adv').value;$('regime').value=CFG.ideo;$('adv').value=CFG.adv;$('found').style.display='none';day=0;prevDay=0;rebuild();go()}
$('f_go').onclick=found;$('refound').onclick=()=>{stop();openFound()};
$('zone').onclick=()=>{showZone=!showZone;$('zone').textContent=showZone?'Zoning: on':'Zoning view'};
$('speed').onchange=e=>{speed=+e.target.value};
landSig='';rebuildLand(1);drawTerrain();
fetch('world.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch('world.sample.json').then(r=>r.json())).then(w=>{Wd=w;prep();resize();ui();requestAnimationFrame(frame);rebuild();stop();openFound();let n=15;$('f_count').textContent=n;foundT=setInterval(()=>{n--;$('f_count').textContent=n;if(n<=0)found()},1000)}).catch(e=>{$('who').textContent='Could not load world.json: '+e});
