'use strict';
/* Panels and telemetry: budget, nation, factions, services, memory brain. */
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
