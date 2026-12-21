'use strict';
/* Faction approval, protests, festivals, crackdowns, revolution and elections. */
function politics(){FA=[];const ap={M:50,S:50,G:50,F:50};const lawsBy={};MS.forEach(m=>{if(m.law||m.svc||m.prot)(lawsBy[m.d]=lawsBy[m.d]||[]).push(m)});let cool={M:-999,S:-999,G:-999,F:-999};let cur=REG,crack=0,lastCrack=-999;
 for(let d=0;d<=MAX;d++){if(cur!=='dic'&&d>=200&&(d-200)%180===0&&(E[d]?E[d].pop:0)>=10){const cf={M:0,S:0,G:0,F:0};let tt=0;EV.forEach(e=>{if(e.d<=d){cf[FOF[e.k]||'F']++;tt++}});let sc={},sum=0,win='M';for(const f in cf){sc[f]=cf[f]/Math.max(1,tt)*ap[f];sum+=sc[f]}for(const f in sc)if(sc[f]>sc[win])win=f;const pc=Math.round(sc[win]/Math.max(1,sum)*100),turn=Math.round(52+ap[win]/4+rnd(d,83)*10);MS.push({d,t:'ELECTION: the '+FAC[win].n+' win '+pc+'% of the vote (turnout '+turn+'%).',election:win});for(const f in ap)ap[f]=Math.max(0,Math.min(100,ap[f]+(f===win?8:-2)))}
 for(const m of lawsBy[d]||[]){if(m.law){const k=m.law.replace(/ \(.*\)/,'');const fx=LAWFX[k]||(k==='Emergency Levy'?{M:-14,S:-10,G:-10,F:-10}:k==='Tax Relief'?{M:8,S:8,G:8,F:8}:{});for(const f in fx)ap[f]=Math.max(0,Math.min(100,ap[f]+fx[f]*(cur==='dic'?.5:1)))}if(m.svc)for(const f in ap)ap[f]=Math.min(100,ap[f]+4)}
  for(const inc of INC)if(inc.d===d&&!inc.ok)for(const f in ap)ap[f]=Math.max(0,ap[f]-4);
  for(const f in ap){ap[f]+=((cur==='dic'?12:50)-ap[f])*(cur==='dic'?.02:.015);
   if(ap[f]<(cur==='dic'?22:30)&&d-cool[f]>120&&(E[d]?E[d].pop:0)>=20&&(cur!=='dic'||d-lastCrack>90)){cool[f]=d;if(cur==='dic'){crack++;lastCrack=d;MS.push({d,t:'CRACKDOWN: the Guard crushes the '+FAC[f].n+' protest ('+crack+'/3).',protest:f,crack:1});ap[f]-=3;if(crack>=3){cur='dem';crack=0;for(const g in ap)ap[g]=55;MS.push({d,t:'REVOLUTION! The people topple the dictator. Drastikopolis becomes a democracy.',rev:1})}}else{MS.push({d,t:'PROTEST: the '+FAC[f].n+' fill the palace plaza. The council concedes.',protest:f});ap[f]+=14}}
   else if(ap[f]>82&&d-cool[f]>120){cool[f]=d;MS.push({d,t:'FESTIVAL: the '+FAC[f].n+' celebrate in the streets.',fest:f});ap[f]-=8}}
  FA.push({...ap})}
 MS.sort((x,y)=>x.d-y.d)}
