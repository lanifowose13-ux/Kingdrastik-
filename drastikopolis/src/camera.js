'use strict';
/* 2D camera, picking and the resident card. */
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
