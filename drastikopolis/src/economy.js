'use strict';
/* Mines, policy issues, budget and loans, prices, unrest, scandals, national indices, budget chart. */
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
