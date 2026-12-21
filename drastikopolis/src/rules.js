'use strict';
/* Game rules as data: ideologies, policy issues, classes, factions, law effects, public services. */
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
