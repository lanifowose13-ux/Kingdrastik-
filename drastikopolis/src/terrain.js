'use strict';
/* Procedural island: noise, heights, land growth (reclamation) and the 2D terrain canvas. */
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
