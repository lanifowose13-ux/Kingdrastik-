'use strict';
/* Frame loop, controls, founding screen and boot. */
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
fetch('world.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch('world.sample.json').then(r=>r.json())).then(w=>{const errs=validateWorld(w);if(errs.length)throw new Error('Invalid world data: '+errs.join(' | '));return w}).then(w=>{Wd=w;prep();resize();ui();requestAnimationFrame(frame);rebuild();stop();openFound();let n=15;$('f_count').textContent=n;foundT=setInterval(()=>{n--;$('f_count').textContent=n;if(n<=0)found()},1000)}).catch(e=>{$('who').textContent='Could not load world.json: '+e});
