'use strict';
/* Constants, districts, stages and small helpers (random, ids). */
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
