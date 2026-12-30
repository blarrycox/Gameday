/* Dynasty: persistent rosters for every program, player development, recruiting board, transfer portal,
   signing day, coaching career (job security, offers, firings), Coach of the Year and the trophy case. */
window.Dyn=(function(){
const F=window.FBS,R=Math.random;
const norm=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ri=n=>Math.floor(R()*n),uni=(a,b)=>a+R()*(b-a);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const TEMPLATE={QB:3,RB:3,WR:6,TE:3,OL:8,DL:7,LB:4,CB:5,S:4,K:1,P:1};
const GROUP_N={QB:'Quarterback',RB:'Running back',WR:'Wide receiver',TE:'Tight end',OL:'Offensive line',DL:'Defensive line',LB:'Linebacker',CB:'Cornerback',S:'Safety',K:'Kicker',P:'Punter'};
const SLOTS=[['QB','QB',0],['RB','RB',0],['RB2','RB',1],['WR1','WR',0],['WR2','WR',1],['SL','WR',2],['TE','TE',0],['OL1','OL',0],['OL2','OL',1],['OL3','OL',2],['OL4','OL',3],['OL5','OL',4],
 ['DE1','DL',0],['DT1','DL',1],['DT2','DL',2],['DE2','DL',3],['LB1','LB',0],['LB2','LB',1],['CB1','CB',0],['CB2','CB',1],['NB','CB',2],['S1','S',0],['S2','S',1],['K','K',0],['P','P',0]];
const SLOT_N={QB:'QB',RB:'RB',RB2:'RB2',WR1:'WR',WR2:'WR',SL:'Slot WR',TE:'TE',OL1:'LT',OL2:'LG',OL3:'C',OL4:'RG',OL5:'RT',DE1:'DE',DT1:'DT',DT2:'DT',DE2:'DE',LB1:'LB',LB2:'LB',CB1:'CB',CB2:'CB',NB:'Nickel',S1:'S',S2:'S',K:'K',P:'P'};
const NUMR={QB:[1,19],RB:[1,49],WR:[1,19],TE:[80,89],OL:[50,79],DL:[90,99],LB:[30,59],CB:[1,39],S:[1,39],K:[90,99],P:[90,99]};
const FIRST=['Jaylen','Marcus','Tyler','Caleb','DeShawn','Bryce','Jalen','Trey','Cam','Malik','Drew','Isaiah','Kendrick','Brady','Zion','Elijah','Tre','Jordan','Xavier','Carson','Darius','Quinn','Mason','Nico','Amari','Garrett','Jace','Kobe','Roman','Devin','Tavion','Luke','Micah','Rashad','Colby','Jamarion',
 'Aiden','Bryson','Cole','Dante','Emeka','Finn','Grayson','Hunter','Ian','Jabari','Keon','Landon','Maddox','Noah','Omar','Peyton','Reggie','Sam','Tanner','Ty','Vince','Wyatt','Xzavier','Yusuf','Zach','Andre','Bo','Chase','Damarcus','Eli','Gavin','Harrison',
 'Jett','Kade','Levi','Marquis','Nate','Owen','Parker','Ryder','Shane','Terrell','Uriah','Wade','Bryce','Cedric','Dillon','Easton','Fabian','Gage','Hollis','Javon','Kenyon','Lamar','Myles','Nolan','Orlando','Preston','Ashton','Beau','Brayden','Cade','Corey','Dakota','Damon','Davion','Deandre','Demetrius','Devonte','Dominic','Donovan','Emmanuel','Ezra','Gideon','Hayden','Hudson','Jahmir','Jakobe','Jamal','Jameson','Jaxon','Jeremiah','Jonah','Josiah','Julian','Justice','Kaden','Kamari','Keegan','Kellen','Khalil','Kingston','Kyler','Lane','Lawson','Legend','Mack','Major','Marcel','Mario','Miles','Nehemiah','Patrick','Quentin','Quincy','Raheem','Reid','Rhett','Santana','Sawyer','Silas','Solomon','Sterling','Tate','Theo','Tobias','Travon','Tristan','Tucker','Tyrese','Wesley','Weston','Zane','Ahmad','Brock','Clay','Desmond','Keshawn','Rocco','Sincere','Zeke','Cyrus','Dorian','Ignatius','Jericho','Kalel','Lennox','Mekhi','Ronan'];
const LAST=['Carter','Webb','Johnson','Mitchell','Brooks','Hayes','Coleman','Price','Foster','Reed','Sanders','Bennett','Woods','Rhodes','Harper','Dawson','Fields','Moss','Pruitt','Lewis','Banks','Holloway','Stokes','Tatum','Gaines','Boone','Whitfield','Ellis','Kirby','Lockett','Mayfield','Odom','Guidry','Thibodeaux','Hebert','Washington',
 'Adams','Baker','Castillo','Dixon','Everett','Fontenot','Graham','Hollins','Irving','Jefferson','Knox','Landry','Mercer','Nash','Okafor','Patterson','Quarles','Robinson','Simmons','Tillman','Underwood','Vaughn','Wallace','Young','Ayers','Bishop','Chandler','Delgado','Emerson','Fletcher','Gentry','Hampton',
 'Ingram','Jennings','Kendall','Lowe','Mims','Norwood','Ortiz','Pierce','Ramsey','Stallworth','Thornton','Upshaw','Vance','Winston','Bowers','Crawford','Dupree','Edwards','Ferrell','Gilmore','Hardy','Jackson','Keller','Lyons','Marshall','Nelson','Oliver','Polk','Randle','Shelton','Truitt','Vick','Wright','Bell','Cannon','Doucet','Ferguson','Abernathy','Aldridge','Ashford','Atkins','Ballard','Barnett','Battle','Beasley','Blackwell','Bolden','Bradshaw','Branch','Bridges','Broussard','Bullock','Burrell','Calloway','Carver','Chambers','Cobb','Conley','Cortez','Crenshaw','Crowder','Cunningham','Dalton','Daniels','Deveraux','Dunlap','Easley','Ellison','Espinoza','Farris','Fenwick','Ford','Frazier','Garrison','Gilliam','Glover','Goodwin','Granger','Griffin','Hairston','Hardin','Hargrove','Hawkins','Henderson','Hightower','Hinton','Horton','Houston','Hubbard','Huff','Humphrey','Hutchins','Jarrett','Kearney','Kimble','Kirkland','Lacy','Lambert','Langston','Lattimore','Ledbetter','Maddox','Malone','Manning','Marsh','McBride','McCall','McCoy','McGee','McKnight','Merritt','Middleton','Molina','Monroe','Montgomery','Morrow','Nunez','Oakley','Overton','Pace','Parrish','Patton','Paxton','Peyton','Pickens','Pope','Porter','Pratt','Ragland','Redd','Rivers','Rollins','Rowe','Rucker','Sampson','Savage','Sexton','Sims','Slade','Sloan','Stanton','Strickland','Sutton','Swanson','Talley','Terrell','Toliver','Townsend','Tubbs','Tyson','Waddell','Wakefield','Walton','Warrick','Whitlock','Wilder','Winslow','Womack','Wynn','Yancey','Yates','Youngblood','Zeller','Alcorn','Benoit','Cardenas','Dubose','Egan','Fairley','Galloway','Isom','Jolivette','Kinard','Lafleur','Mabry','Nesbitt','Orr','Pennington','Quinlan','Rhoden','Sumrall','Tolliver','Usher','Varner','Wheeler'];
const STATES=['TX','FL','GA','CA','LA','AL','OH','PA','NC','SC','TN','MS','VA','MI','IL','NJ','AZ','MD','OK','MO','IN','KY','AR','WA','UT','CO','NY','MN','WI','NV'];
const P=(L,id)=>Season.prestige(L,id);
/* weighted pick: stronger programs are far more likely, but anyone can land a recruit */
function roulette(items,w){let tot=0;const ws=items.map(x=>{const v=w(x);tot+=v;return v});let r=R()*tot;for(let i=0;i<items.length;i++){r-=ws[i];if(r<=0)return items[i]}return items[items.length-1]}
const TEMP=[0,0,14,8,5,3.8];
/* players are made up: a name that matches a real, well-known player gets a different last name */
const REAL=new Set(["Aaron Jones", "Aaron Rodgers", "Adrian Peterson", "Aidan Hutchinson", "Anthony Richardson", "Arch Manning", "Archie Griffin", "Ashton Jeanty", "Austin Davis", "Baker Mayfield", "Barry Sanders", "Bijan Robinson", "Bo Jackson", "Bo Nix", "Breece Hall", "Brian Thomas", "Brock Bowers", "Brock Purdy", "Bryce Young", "Cade Klubnik", "Caleb Williams", "Calvin Johnson", "Cam Newton", "Cam Ward", "Carson Beck", "Carson Palmer", "Charles Woodson", "Chase Young", "Chris Davis", "Chris Johnson", "Chris Olave", "Christian McCaffrey", "Cooper Kupp", "Dak Prescott", "Davante Adams", "David Johnson", "De'Von Achane", "DeVonta Smith", "Derek Stingley", "Derrick Henry", "Desmond Howard", "Dillon Gabriel", "Doug Flutie", "Drake London", "Drake Maye", "Drew Brees", "Eddie George", "Eli Manning", "Garrett Nussmeier", "Garrett Wilson", "Herschel Walker", "Ja'Marr Chase", "Jahmyr Gibbs", "Jalen Hurts", "Jalen Milroe", "Jameis Winston", "James Cook", "Jason White", "Jaxson Dart", "Jayden Daniels", "Jaylen Waddle", "Jeremiah Smith", "Joe Burrow", "Joey Bosa", "Johnny Manziel", "Jonathan Taylor", "Jordan Addison", "Jordan Love", "Jordan Travis", "Josh Allen", "Josh Jacobs", "Justin Fields", "Justin Herbert", "Justin Jefferson", "Kenneth Walker", "Kenny Hill", "Kenny Pickett", "Kevin White", "Kyle Hamilton", "Kyle Pitts", "Kyle Trask", "Kyler Murray", "Lamar Jackson", "Mac Jones", "Malik Nabers", "Malik Willis", "Marcus Allen", "Marcus Mariota", "Mark Ingram", "Marvin Harrison", "Matt Leinart", "Micah Parsons", "Michael Penix", "Michael Pittman", "Michael Thomas", "Mike Davis", "Mike Evans", "Myles Garrett", "Najee Harris", "Nick Bosa", "Omarion Hampton", "Patrick Mahomes", "Patrick Surtain", "Peyton Manning", "Quinn Ewers", "Rashad Jennings", "Reggie Bush", "Ricky Williams", "Robert Griffin", "Rome Odunze", "Russell Wilson", "Ryan Williams", "Sam Bradford", "Sam LaPorta", "Saquon Barkley", "Shedeur Sanders", "Tee Higgins", "Tim Tebow", "Tom Brady", "Travis Etienne", "Travis Hunter", "Trevor Lawrence", "Trey Lance", "Trey McBride", "Troy Smith", "Tua Tagovailoa", "Tyler Davis", "Tyler Johnson", "Tyler Lockett", "Tyler Warren", "Vince Young", "Will Anderson", "Will Levis", "Zach Wilson"]);
const lastOf=p=>{const l=LAST[p.l];return REAL.has(FIRST[p.f]+' '+l)?LAST[(p.l+11)%105]:l};
const nm=p=>p.cn||FIRST[p.f]+' '+lastOf(p);
const short=p=>p.cn?p.cn[0]+'. '+p.cn.split(' ')[1]:FIRST[p.f][0]+'. '+lastOf(p);
const YR=['','FR','SO','JR','SR'];

/* ---------- players + rosters ---------- */
function freeNum(ros,g){const used=new Set(ros.map(p=>p.n)),[a,b]=NUMR[g];for(let k=0;k<40;k++){const n=a+ri(b-a+1);if(!used.has(n))return n}for(let n=0;n<100;n++)if(!used.has(n))return n;return 0}
function mk(L,ros,g,o,pt,y,st){const p={id:L.pid++,f:ri(FIRST.length),l:ri(LAST.length),g,y,o:Math.round(clamp(o,35,99)),p:0,n:0,st:st||0};
 p.p=Math.round(clamp(Math.max(pt,p.o),p.o,99));p.n=freeNum(ros,g);
 for(let k=0;k<40&&ros.some(q=>nm(q)===nm(p));k++)p.l=ri(LAST.length);/* teammates never share a name: stats are kept by name */
 return p}
/* transfers and signees can bring a name the team already has: the newer player gets another last name */
function uniqNames(L){for(const id in L.ros){const seen=new Set();for(const p of L.ros[id].slice().sort((a,b)=>(b.cn?1:0)-(a.cn?1:0)||a.id-b.id)){for(let k=0;k<60&&!p.cn&&seen.has(nm(p));k++)p.l=(p.l+7)%LAST.length;seen.add(nm(p))}}}
function genRoster(L,pr){
 const ros=[],base=50+pr*.36,adj=[0,-7,-3,0,2];
 for(const [g,c] of Object.entries(TEMPLATE))for(let i=0;i<c;i++){const y=1+((i+ri(4))%4),o=base+adj[y]+norm(0,6)-(c>2&&i>=c-2?3:0);ros.push(mk(L,ros,g,o,o+norm(9-y*2,5),y))}
 return ros;
}
function init(L,o){
 L.pid=1;L.ros={};L.depth={};L.coaches={};L.aisec={};L.elig=o.elig||'2026';
 for(const t of F.teams){L.ros[t.id]=genRoster(L,t.p);L.coaches[t.id]={n:coachName(),y:ri(8)};L.aisec[t.id]=60}
 L.coach={name:o.coachName||'Coach',start:L.year,hist:[],troph:[],sec:70,tenure:0,yrs:5,teams:[o.follow]};
 L.coaches[o.follow]={n:L.coach.name,y:0,me:true};
 {const pr=F.byId[o.follow].p,l=()=>Math.round(clamp(1.5+pr/30+norm(0,.8),1,5));L.staff={oc:fitSty(newCoord('oc',l()),o.follow,1),dc:newCoord('dc',l())}}
}
/* ---------- eligibility: 2026 rule (5 seasons in 5 years) or classic (4 seasons + a redshirt year) ---------- */
const maxY=L=>5;
function yr(L,p){const y=Math.min(5,p.y);if(L.elig==='classic')return p.rs?['','','RS FR','RS SO','RS JR','RS SR'][y]:['','FR','SO','JR','SR','SR'][y];return ['','FR','SO','JR','SR','5TH'][y]}
const usedSeasons=(L,p)=>p.y-(L.elig==='classic'&&p.rs?1:0);
function outOfElig(L,p){return L.elig==='classic'?usedSeasons(L,p)>=4||p.y>=5:p.y>=5}
/* ---------- separate ratings: every player has an archetype and attributes built around his overall ---------- */
const ATT={QB:['SPD','THP','SAC','DAC','AWR'],RB:['SPD','STR','ELU','CAR','CTH'],WR:['SPD','CTH','RTE','CIT','REL'],TE:['SPD','CTH','RTE','RBK','STR'],OL:['STR','PBK','RBK','AWR','AGI'],
 DL:['STR','PMV','FMV','BSH','SPD'],LB:['SPD','TAK','PUR','ZCV','BSH'],CB:['SPD','MCV','ZCV','PRS','AGI'],S:['SPD','ZCV','TAK','HIT','MCV'],K:['KPW','KAC','AWR','STR','SPD'],P:['KPW','KAC','AWR','STR','SPD']};
const ATTN={SPD:'Speed',THP:'Throw power',SAC:'Short accuracy',DAC:'Deep accuracy',AWR:'Awareness',STR:'Strength',ELU:'Elusiveness',CAR:'Carrying',CTH:'Catching',RTE:'Route running',CIT:'Catch in traffic',REL:'Release',RBK:'Run block',PBK:'Pass block',AGI:'Agility',PMV:'Power moves',FMV:'Finesse moves',BSH:'Block shedding',TAK:'Tackling',PUR:'Pursuit',ZCV:'Zone coverage',MCV:'Man coverage',PRS:'Press',HIT:'Hit power',KPW:'Kick power',KAC:'Kick accuracy'};
const ARCH={QB:[['Pocket passer',[-8,4,4,4,2]],['Dual threat',[8,0,-2,-3,-2]],['Field general',[-3,-2,5,1,6]]],RB:[['Power back',[-4,8,-4,4,-4]],['Elusive back',[5,-5,8,-2,0]],['Receiving back',[2,-4,2,-3,8]]],
 WR:[['Deep threat',[8,-2,-2,-3,3]],['Possession',[-4,5,3,6,-2]],['Route technician',[0,2,8,0,2]]],TE:[['Vertical threat',[5,4,4,-6,-4]],['Blocking',[-5,-2,-4,8,6]]],
 OL:[['Pass protector',[-2,7,-3,3,1]],['Run blocker',[5,-3,7,0,-3]]],DL:[['Speed rusher',[-5,-2,7,0,7]],['Power rusher',[7,7,-4,2,-5]],['Run stopper',[6,1,-4,7,-6]]],
 LB:[['Run stopper',[-3,7,3,-6,6]],['Coverage',[5,-2,2,8,-4]],['Pass rusher',[3,1,6,-5,4]]],CB:[['Man to man',[3,8,-3,4,2]],['Zone',[-2,-3,8,-2,2]]],S:[['Box safety',[-3,-4,6,7,-3]],['Coverage safety',[4,7,-3,-4,5]]],
 K:[['Power',[8,-3,0,0,0]],['Accurate',[-4,8,2,0,0]]],P:[['Power',[8,-3,0,0,0]],['Accurate',[-4,8,2,0,0]]]};
const hsh=n=>{n=(n^61)^(n>>>16);n=Math.imul(n,9);n=n^(n>>>4);n=Math.imul(n,0x27d4eb2d);return (n^(n>>>15))>>>0};
const akey=p=>p.ah!=null?p.ah:typeof p.id==='number'?p.id:parseInt(String(p.id).slice(1))||7;
function arch(p){const a=ARCH[p.g];return a[hsh(akey(p))%a.length]}
function attrs(p){const [n,off]=arch(p),ks=ATT[p.g],seed=hsh(akey(p)*31+5);
 return {arch:n,list:ks.map((k,i)=>[k,ATTN[k],Math.round(clamp(p.o+off[i]+((seed>>>(i*5))%9)-4,30,99))])}}
function coachName(){let n;do{n=FIRST[ri(FIRST.length)]+' '+LAST[ri(LAST.length)]}while(REAL.has(n));return n}
/* well: as if everyone was healthy */
function lineup(L,id,well){
 const ros=L.ros[id],byG={};for(const p of ros)(byG[p.g]=byG[p.g]||[]).push(p);
 for(const g in byG)byG[g].sort((a,b)=>b.o-a.o);
 const used=new Set(),out={},dep=id===L.follow?L.depth:{};
 /* your depth chart picks go in first, then the best remaining player fills each spot */
 for(const [slot,g] of SLOTS){const pid=dep[slot];if(pid&&!used.has(pid)){const pk=ros.find(p=>p.id===pid&&p.g===g&&(well||!p.inj));if(pk){out[slot]=pk;used.add(pid)}}}
 for(const [slot,g] of SLOTS){if(out[slot])continue;let pk=null;
  pk=(byG[g]||[]).find(p=>!used.has(p.id)&&(well||!p.inj))||(byG[g]||[]).find(p=>!used.has(p.id));
  if(!pk)pk={id:-1,f:0,l:0,g,y:1,o:40,p:40,n:0,walk:true};
  used.add(pk.id);out[slot]=pk}
 return out;
}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function ratings(L,id){
 const u=lineup(L,id),o=x=>u[x].o;
 const off=o('QB')*.3+o('RB')*.12+avg(['WR1','WR2','SL'].map(o))*.25+o('TE')*.08+avg(['OL1','OL2','OL3','OL4','OL5'].map(o))*.25;
 const def=avg(['DE1','DT1','DT2','DE2'].map(o))*.3+avg(['LB1','LB2'].map(o))*.2+avg(['CB1','CB2','NB'].map(o))*.3+avg(['S1','S2'].map(o))*.2;
 const st=id===L.follow&&L.staff?staffBonus(L):aiOn(L,id)?aiBonus(L,id):{o:0,d:0},ch=id===L.follow?chemBonus(L):0;
 return {o:off+st.o+ch,d:def+st.d+ch,ovr:Math.round((off+def)/2)};
}
/* the names and numbers the on-field engine uses */
const ENGINE_POS=['QB','RB','RB2','WR1','WR2','SL','TE','OL1','OL2','OL3','OL4','OL5','K','P','DE1','DT1','DT2','DE2','LB1','LB2','NB','CB1','CB2','S1','S2'];
function engineRoster(L,id){const u=lineup(L,id),r={},used=new Set(Object.values(u).map(p=>p.id));
 for(const k of ENGINE_POS){const p=u[k],bk=L.ros[id].filter(q=>q.g===p.g&&!used.has(q.id)&&!q.inj).sort((a,b)=>b.o-a.o)[0];
  r[k]={name:p.walk?'Walk-on Player':nm(p),num:p.n,o:p.o,a:p.walk?'':arch(p)[0],fr:prone(p)?1:0,...(p.lk?{lk:p.lk}:{}),b:bk?{name:nm(bk),num:bk.n,o:bk.o,a:arch(bk)[0]}:null}}return r}
/* ---------- injuries: weeks missed, the kind of injury, rushing a player back, and backups who grow from the snaps ---------- */
/* injuries happen during games (engine); here they become weeks missed. Offensive linemen aren't in the play engine, so they get their own roll. */
const INJT={1:['Ankle sprain','Bruised shoulder','Tight hamstring','Concussion protocol','Hip pointer'],2:['High ankle sprain','Hamstring strain','Sprained knee','Shoulder sprain','Bruised ribs'],
 4:['Broken hand','MCL sprain','Turf toe','Broken collarbone','Sprained foot'],20:['Torn ACL','Broken leg','Torn Achilles','Torn labrum']};
const injBand=w=>w>=20?20:w>=4?4:w>=2?2:1;
const prone=p=>(p.ih||0)>=2;
function hurt(L,p,tid,w,type){
 p.inj=w;p.se=w>=20?1:0;p.injT=type||INJT[injBand(w)][ri(INJT[injBand(w)].length)];p.ih=(p.ih||0)+1;p.rush=0;
 /* a season-ending injury can cost a step */
 if(w>=20){const lo=1+ri(3);p.o=Math.max(35,p.o-lo);p.p=Math.max(p.o,p.p-ri(3));p.lost=lo}
 if(window.News)try{News.injury(L,p,tid,w)}catch(e){}
 if(tid===L.follow){const n={id:p.id,nm:nm(p),g:p.g,w,t:p.injT,wk:L.s.week};(L.s.inj=L.s.inj||[]).push(n);return n}return null}
function rollWeeks(p){const r=R()-(prone(p)?.12:0);return r<.45?1:r<.75?2+ri(2):r<.93?4+ri(3):20}
function injuries(L,g,G){const news=[],me=L.follow,mine=g.a===me||g.h===me;
 /* games started (yours), fill-in starts for backups (everyone): a backup who plays while a better player is hurt grows faster */
 for(const tid of [g.a,g.h]){const u=lineup(L,tid),low={};for(const k in u){const p=u[k];low[p.g]=Math.min(low[p.g]??99,p.o)}
  const hurtG=new Set((L.ros[tid]||[]).filter(p=>p.inj&&p.o>(low[p.g]??99)).map(p=>p.g));
  for(const k in u){const p=u[k];if(p.walk)continue;if(tid===me)p.gs=(p.gs||0)+1;if(hurtG.has(p.g))p.fi=(p.fi||0)+1}
  /* a player you rushed back can re-injure it */
  if(tid===me)for(const k in u){const p=u[k];if(!p.rush)continue;p.rush--;if(R()<.25){const n=hurt(L,p,tid,3+ri(4),'Re-injured: '+(p.injT0||'same injury').toLowerCase());if(n)news.push(n)}}
  /* offensive line (not modeled in the play engine) */
  if(R()<.07){const ol=['OL1','OL2','OL3','OL4','OL5'].map(k=>u[k]).filter(p=>!p.walk&&!p.inj);if(ol.length){const p=ol[ri(ol.length)],n=hurt(L,p,tid,rollWeeks(p));if(n)news.push(n)}}}
 for(const x of (G&&G.inj)||[]){const tid=x.ti?g.h:g.a,p=(L.ros[tid]||[]).find(q=>nm(q)===x.name);if(!p||p.inj)continue;
  const n=hurt(L,p,tid,rollWeeks(p));if(n)news.push(n)}
 if(mine&&L.mode==='dynasty')moraleGame(L,g,G);
 return news}
function heal(L){for(const id in L.ros)for(const p of L.ros[id])if(p.inj){p.inj--;if(!p.inj){p.injT0=p.injT;p.injT=null;p.se=0}}}
/* rush a player back: he plays now, but for the next two games he can re-injure it (and miss longer) */
function canRush(p){return p.inj>0&&p.inj<=3&&!/^Re-injured/.test(p.injT||'')}
function rushBack(L,pid){const p=L.ros[L.follow].find(x=>x.id===pid);if(!p||!canRush(p))return false;p.injT0=p.injT;p.inj=0;p.injT=null;p.rush=2;
 const e=(L.s.inj||[]).find(x=>x.id===pid&&!x.back);if(e)e.back=1;return true}
/* ---------- coordinators: play calling, development and recruiting ratings, a style, a contract and a salary ---------- */
const CTR={call:'Play caller',dev:'Developer',rec:'Recruiter',scheme:'Play caller'};
const OSTY={air:['Air raid',.1],spread:['Spread',.04],bal:['Balanced',0],power:['Power run',-.1],option:['Option',-.26]},DSTY={blitz:'Blitz heavy',bal:'Balanced',soft:"Bend don't break"};
const pay=c=>Math.round((150+(c.call+c.dev+c.rec-3)*115)/10)*10;
/* fills in the new fields on a coordinator from an older save */
function fixC(c){if(!c||c.call!=null)return c;const b=c.lvl||3,sp=c.tr==='scheme'?'call':c.tr;
 for(const k of ['call','dev','rec'])c[k]=k===sp?b:clamp(b-1,1,5);c.tr=sp;c.sty='bal';c.yrs=2;c.pay=pay(c);c.lvl=lvlOf(c);return c}
function newCoord(side,lvl){const c={n:coachName(),side,y:0};for(const k of ['call','dev','rec'])c[k]=clamp(Math.round(lvl+norm(0,.9)),1,5);
 const best=['call','dev','rec'].sort((a,b)=>c[b]-c[a])[0];c[best]=Math.max(c[best],clamp(lvl,1,5));c.tr=best;
 c.lvl=Math.round((c.call+c.dev+c.rec)/3);c.sty=side==='oc'?['air','spread','spread','bal','bal','power'][ri(6)]:['blitz','bal','bal','soft'][ri(4)];
 c.pay=pay(c);c.yrs=2+ri(3);return c}
/* an offensive coordinator who fits the school: the academies always run the option and nobody else does */
const styAt=id=>F.byId[id].sty||'bal';
function fitSty(c,id,own){if(!c||c.side!=='oc')return c;const b=styAt(id);if(b==='option')c.sty='option';else if(own||c.sty==='option')c.sty=b;return c}
const lvlOf=c=>Math.round((c.call+c.dev+c.rec)/3);
function staffOf(L){const S=L.staff||{};fixC(S.oc);fixC(S.dc);return S}
/* the money your AD gives you for the two coordinators, in $K a year */
const budget=L=>Math.round((600+P(L,L.follow)*25)/50)*50;
const payroll=(L,skip)=>{const S=staffOf(L);return ['oc','dc'].reduce((a,k)=>a+(k!==skip&&S[k]?S[k].pay:0),0)};
const canPay=(L,side,amt)=>amt<=150||payroll(L,side)+amt<=budget(L);/* a minimum-salary coach always fits */
function staffBonus(L){const b={o:0,d:0},S=staffOf(L);if(S.oc)b.o=(S.oc.call-2)*.25;if(S.dc)b.d=(S.dc.call-2)*.25;return b}
const recBonus=L=>{const S=staffOf(L);let h=0;for(const k of ['oc','dc'])if(S[k])h+=Math.round((S[k].rec-1)*2.5);return h};
const devBonus=(L,g)=>{const S=staffOf(L),c=['QB','RB','WR','TE','OL'].includes(g)?S.oc:S.dc;return c?1+(c.dev-1.5)*.04:1};
/* ---------- the other schools' coordinators (Dynasty): same ratings and styles as yours ---------- */
const aiOn=(L,id)=>L.mode==='dynasty'&&id!==L.follow;
const aiLv=(L,id)=>Math.round(clamp(1.5+P(L,id)/30+norm(0,1),1,5));
function aiStaff(L,id){L.ais=L.ais||{};let S=L.ais[id];if(!S)S=L.ais[id]={oc:fitSty(newCoord('oc',aiLv(L,id)),id,1),dc:newCoord('dc',aiLv(L,id))};return S}
const aiBonus=(L,id)=>{const S=aiStaff(L,id);return {o:(S.oc.call-2)*.25,d:(S.dc.call-2)*.25}};
/* development and recruiting are measured against an average staff, so the league's ratings don't creep up */
const aiDev=(L,id,g)=>{const S=aiStaff(L,id),c=['QB','RB','WR','TE','OL'].includes(g)?S.oc:S.dc;return 1+(c.dev-3.4)*.04};
const aiRec=(L,id)=>{if(!id||!aiOn(L,id))return 1;const S=aiStaff(L,id);return 1+((S.oc.rec+S.dc.rec)/2-3.4)*.05};
function aiLean(L,id){const S=aiStaff(L,id),y=styAt(id)==='option'?'option':S.oc.sty;return {p:OSTY[y][1],d:S.dc.sty,s:y}}
/* each offseason: coordinators improve after good years, some leave when their deals run out, and bigger programs hire the best away */
function aiStaffOff(L){if(L.mode!=='dynasty')return [];const moves=[],ids=F.teams.map(t=>t.id).filter(id=>id!==L.follow);
 for(const id of ids){const S=aiStaff(L,id),rk=Season.rankOf(L,id)||99;
  for(const k of ['oc','dc']){const x=S[k];x.y++;x.yrs=(x.yrs??2)-1;
   if(rk<=25&&R()<.3){const ks=['call','dev','rec'].filter(q=>x[q]<5);if(ks.length){x[ks[ri(ks.length)]]++;x.lvl=lvlOf(x)}}
   if(x.yrs<=0&&R()<.3){S[k]=fitSty(newCoord(k,aiLv(L,id)),id,R()<.5);moves.push({k,n:x.n,from:id,why:'left'});continue}
   if(x.yrs<=0)x.yrs=2+ri(3)}}
 for(let i=0;i<16;i++){const to=ids[ri(ids.length)],k=R()<.5?'oc':'dc',S2=aiStaff(L,to),pt=P(L,to);let best=null;
  for(const id of ids){if(id===to||P(L,id)>=pt-5)continue;const c=aiStaff(L,id)[k];if(lvlOf(c)>lvlOf(S2[k])&&(!best||lvlOf(c)>lvlOf(best[1])))best=[id,c]}
  if(best&&R()<.6){const [from,c]=best;aiStaff(L,from)[k]=fitSty(newCoord(k,aiLv(L,from)),from,R()<.5);c.y=0;c.yrs=3;S2[k]=fitSty(c,to);moves.push({k,n:c.n,from,to,why:'hired'})}}
 return moves}
/* a school hiring a head coach can promote a coordinator from a smaller program */
function promoteCoord(L,id,skip){const pp=P(L,id);let best=null,bs=-1;
 for(const t of F.teams){const cid=t.id;if(cid===id||cid===L.follow||(skip&&skip.has(cid))||P(L,cid)>pp+5||L.mode!=='dynasty')continue;const S=aiStaff(L,cid);
  for(const k of ['oc','dc']){const c=S[k],v=lvlOf(c)+R()*1.5;if(lvlOf(c)>=3&&v>bs){bs=v;best=[cid,k,c]}}}
 if(!best)return null;const [cid,k,c]=best;aiStaff(L,cid)[k]=fitSty(newCoord(k,aiLv(L,cid)),cid,R()<.5);return {n:c.n,cfrom:cid,ck:k}}
/* other schools' players: playing time and winning decide who is happy. Starters on winners stay, good backups stuck behind someone look around */
function aiMood(p,starter,wp,contender){return clamp(Math.round(70+(starter?12:p.y<=1?0:-12-(p.o>=75?8:0))+(wp-.5)*30+(contender?5:0)),5,100)}
const aiMoodF=m=>clamp(1+(65-m)/35,.4,2.2);
/* how your coordinators call it: the offense leans run or pass, the defense blitzes or sits back */
function lean(L){const S=staffOf(L);const y=S.oc?S.oc.sty:styAt(L.follow);return {p:OSTY[y][1],d:S.dc?S.dc.sty:'bal',s:y}}
function coordCands(L,side){const pr=P(L,L.follow),out=[];for(let i=0;i<4;i++){const c=newCoord(side,Math.round(clamp(1.5+pr/30+norm(0,1),1,5)));/* at an academy most of the candidates know the option */out.push(side==='oc'&&styAt(L.follow)==='option'&&i<3?fitSty(c,L.follow):c)}
 if(!out.some(c=>canPay(L,side,c.pay))){const c=newCoord(side,1);c.pay=150;out.push(c)}return out}
/* the lists are made before you spend anything, so hiring one coordinator can price out everybody on the other list: an open job always has someone you can afford */
function topUp(L,side,list){if(!staffOf(L)[side]&&!list.some(c=>canPay(L,side,c.pay))){const c=newCoord(side,1);c.pay=Math.max(0,Math.min(150,budget(L)-payroll(L,side)));list.push(c)}return list}
function hireCoord(L,side,c){if(!canPay(L,side,c.pay))return false;L.staff[side]={...c,y:0};return true}
/* the offseason staff questions: expiring contracts (re-sign at a raise) and other schools trying to hire yours away */
function staffAsks(L){const o=L.off||{},S=staffOf(L);return (o.asks||[]).filter(a=>!a.done&&S[a.side]&&S[a.side].n===a.n)}
function staffAnswer(L,i,yes){const o=L.off,a=(o.asks||[])[i];if(!a||a.done)return false;const c=L.staff[a.side];
 if(yes){if(!canPay(L,a.side,a.pay))return false;c.pay=a.pay;c.yrs=a.yrs;a.done='kept'}else{L.staff[a.side]=null;a.done='gone'}return true}
/* light mode and "sim the offseason": keep whoever fits the budget, fill any empty seat with the best you can afford */
function staffAuto(L){const o=L.off||{};(o.asks||[]).forEach((a,i)=>{if(!a.done&&!staffAnswer(L,i,true))staffAnswer(L,i,false)});
 const hired=[];for(const k of ['oc','dc'])if(!L.staff[k]){const cs=coordCands(L,k).filter(c=>canPay(L,k,c.pay)).sort((a,b)=>lvlOf(b)-lvlOf(a));
  const c=cs[0]||{...newCoord(k,1),pay:Math.max(0,Math.min(150,budget(L)-payroll(L,k)))};L.staff[k]={...c,y:0};hired.push({k,n:c.n,lvl:lvlOf(c)})}
 return hired}
/* ---------- recruiting ---------- */
function openSlots(L,id){const ros=L.ros[id];return Math.max(8,ros.filter(p=>p.y>=4||(L.elig==='classic'&&usedSeasons(L,p)>=3)).length+3)}
function need(L,id,g){const ros=L.ros[id],left=ros.filter(p=>p.g===g&&!outOfElig(L,{...p,y:p.y+1})).length;return left<TEMPLATE[g]?1.25:left>TEMPLATE[g]?.85:1}
function newPool(L){
 const pool=[],N=1650,gw=Object.entries(TEMPLATE),tot=45,teams=F.teams;
 const tw=teams.map(t=>[t.id,P(L,t.id)]),lead={},cap={};for(const t of teams)cap[t.id]=openSlots(L,t.id);
 for(let i=0;i<N;i++){
  const r=R(),st=r<.02?5:r<.22?4:r<.75?3:2;
  let x=R()*tot,g='QB';for(const [k,c] of gw){x-=c;if(x<=0){g=k;break}}
  /* where he sits within his star level decides his rating and his potential, so a high 3-star is worth more than a low one */
  const q=R(),qp=clamp(q+norm(0,.22),0,1),bt=(a,b,x)=>a+(b-a)*x;
  const o=st===5?bt(76,84,q):st===4?bt(67,77,q):st===3?bt(54,66,q):bt(45,55,q),pt=st===5?bt(92,99,qp):st===4?bt(82,94,qp):st===3?bt(62,80,qp):bt(52,65,qp);
  /* hidden traits only scouting finds: a 2- or 3-star who plays above his stars, or a 4- or 5-star who doesn't */
  let to=o,tp=pt,hid=null;if(st<=3&&R()<.1){hid='gem';to+=5+ri(4);tp+=4+ri(5)}else if(st>=4&&R()<.12){hid='bust';to-=5+ri(4);tp-=6+ri(5)}
  pool.push({id:'r'+L.pid++,f:ri(FIRST.length),l:ri(LAST.length),g,st,o:Math.round(clamp(to,40,92)),p:Math.round(clamp(Math.max(tp,to),45,99)),ap:Math.round(o),hid,hs:STATES[ri(STATES.length)],
   ui:0,ai:Math.round(uni(0,22)),ait:null,dog:st===5&&R()<.035?1:0,db:DBS[roulette(DBW,x=>x)===DBW[0]?0:ri(DBS.length)],sp:ri(7)-3,aiR:0,cm:null,top:0});
 }
 pool.sort((a,b)=>b.st-a.st||b.o-a.o);
 pool.forEach((r,i)=>{r.rank=i+1;
  /* leading suitor among the other programs, best recruits first: each program leads for about one class worth of them (its open roster
     spots), so the blue bloods fill up on the best players and the rest go down the ladder */
  const others=tw.filter(x=>x[0]!==L.follow&&(lead[x[0]]||0)<cap[x[0]]+2),best=roulette(others,x=>Math.exp((x[1]-70)/TEMP[r.st]))[0];lead[best]=(lead[best]||0)+1;
  r.ait=best;r.aiR=+clamp(2.6+r.st*1.25+(P(L,best)-60)/14+norm(0,1.4),1.5,14).toFixed(2)});
 L.rc={pool,board:[],alloc:{},hours:100,slots:openSlots(L,L.follow),signed:[],lost:[],auto:L.staffAuto!==false,sx:[]};
}
/* dealbreakers: what a recruit (or transfer) must have, or he barely listens */
const DBS=['none','pt','prox','pres','champ','p4'],DBW=[.3,.7];
const DBN={none:'No dealbreaker',pt:'Early playing time',prox:'Close to home',pres:'Program prestige',champ:'A contender',p4:'Power 4 conference'};
function dbOk(L,r){const me=L.follow;switch(r.db){
 case 'pt':{const ahead=L.ros[me].filter(p=>p.g===r.g&&!outOfElig(L,{...p,y:p.y+1})&&p.o>=r.o).length;return ahead<SLOTS.filter(x=>x[1]===r.g).length+1}
 case 'prox':return !r.hs||World.near(me,r.hs);
 case 'pres':return P(L,me)>=68;
 case 'champ':{const h=L.history.at(-1),rk=Season.rankOf(L,me);return (rk&&rk<=15)||(h&&h.me&&h.me.rank&&h.me.rank<=15)}
 case 'p4':return F.P4.includes(F.byId[me].conf)||me==='nd';
 default:return true}}
const dbTxt=r=>DBN[r.db||'none'];
function fit(L,r){const pr=P(L,L.follow);
 const pf=r.st===5?(r.dog?clamp((pr-20)/45,.5,1.2):pr<55?.06:clamp((pr-55)/30,.15,1.2)):r.st===4?(pr<40?.15:clamp((pr-35)/45,.32,1.2)):r.st===3?clamp((pr-5)/60,.34,1.2):1.1;
 return +(pf*need(L,L.follow,r.g)*(dbOk(L,r)?1:.2)).toFixed(2)}
/* interest you add per week for h hours: better recruits take more hours */
function gain(L,r,h){return h*1.7*fit(L,r)/[1,1,1,1.5,2.1,3.3][r.st]}
function commitsLeft(L){return L.rc.slots-L.rc.signed.length}
const hoursMax=L=>100+recBonus(L)-(L.rc.spent||0);
/* scouting: a few scouting trips a week (more with a strong recruiter on staff). Each trip on a recruit narrows his rating;
   the third shows his true rating, his potential and whether he's a hidden gem or a bust. */
const slv=r=>r.sl??(r.sc?3:0);
const scoutMax=L=>{const S=staffOf(L);return 3+['oc','dc'].filter(k=>S[k]&&S[k].rec>=4).length};
const scoutLeft=L=>scoutMax(L)-((L.rc&&L.rc.spu)||0);
function scout(L,id){const rc=L.rc,r=rc.pool.find(x=>x.id===id);if(!r||slv(r)>=3||scoutLeft(L)<=0)return false;rc.spu=(rc.spu||0)+1;r.sl=slv(r)+1;if(r.sl>=3)r.sc=1;return true}
/* what you think he is: from his stars at first, closer to the truth with every trip */
function seen(r){const a=r.ap??r.o,l=slv(r);return l>=3?r.o:Math.round(a+r.sp+(r.o-a-r.sp)*[0,.5,.85][l])}
function shownOvr(r){const l=slv(r),w=[7,4,2,0][l],c=seen(r);return l>=3?String(r.o):`${c-w}–${c+w}`}
function shownPot(r){const l=slv(r);return l>=3?'Pot '+r.p:l===2?`Pot ${r.p-4}–${r.p+4}`:'Pot ?'}
function traitTxt(r){if(slv(r)<3)return '';return r.hid==='gem'?'Hidden gem: plays above his stars':r.hid==='bust'?'Bust risk: plays below his stars':'Rated right'}
function board(L){return L.rc.board.map(id=>L.rc.pool.find(r=>r.id===id)).filter(Boolean)}
function addBoard(L,id){const rc=L.rc;if(rc.board.length>=25||rc.board.includes(id))return false;const r=rc.pool.find(x=>x.id===id);if(!r||(r.cm&&!(r.soft&&r.cm!==L.follow)))return false;rc.board.push(id);return true}
function dropBoard(L,id){const rc=L.rc;rc.board=rc.board.filter(x=>x!==id);delete rc.alloc[id];if(rc.sx)rc.sx=rc.sx.filter(x=>x!==id)}
function setHours(L,id,h){const rc=L.rc,other=Object.entries(rc.alloc).reduce((s,[k,v])=>k===id?s:s+v,0);rc.alloc[id]=clamp(Math.round(h),0,Math.min(40,hoursMax(L)-other))}
function hoursUsed(L){return Object.values(L.rc.alloc).reduce((a,b)=>a+b,0)}
/* your staff spends whatever hours you leave unassigned, on recruits it thinks you can actually land.
   It's worse than doing it yourself: it never chases 5-stars or the top 100 prospects (top 40 at a blue blood), its pitch is weaker
   (STAFF_EFF), and it judges value roughly. A top program still signs a good class, just not the elite one. */
const STAFF_EFF=.8,STAFF_TOP=100;
function staffWeek(L){
 const rc=L.rc;if(!rc||!rc.auto)return;rc.sx=rc.sx||[];
 const wl=Math.max(1,L.s.regWeeks-L.s.week+1);let left=hoursMax(L)-hoursUsed(L);
 /* only chase as many recruits as the hours can really work (about 20 hours each); more targets just lose them all */
 const cap=Math.max(2,Math.floor(hoursMax(L)/20)),live=board(L),act=live.filter(r=>rc.sx.includes(r.id)).length,want=Math.max(0,Math.min(commitsLeft(L),cap)-act);
 if(left>=10&&want>0){
  const lt=L.manage==='light',eff=lt?.95:STAFF_EFF,top=lt?0:P(L,L.follow)>=80?40:STAFF_TOP;
  const cand=rc.pool.filter(r=>!r.cm&&!rc.board.includes(r.id)&&(lt||r.st<5)&&r.rank>top&&dbOk(L,r)).map(r=>{const g=gain(L,r,20)*eff,U=(100-r.ui)/Math.max(g,.01),A=(100-r.ai)/r.aiR;return {r,ok:U<=A*.85&&U<=wl,v:seen(r)+r.st*2+(need(L,L.follow,r.g)>1?4:0)+uni(-6,6)}})
   .filter(x=>x.ok).sort((a,b)=>b.v-a.v);
  for(const x of cand){if(rc.board.length>=25||left<10)break;if(live.length+rc.sx.length>=25)break;rc.board.push(x.r.id);rc.sx.push(x.r.id);rc.alloc[x.r.id]=0;if(rc.sx.filter(id=>rc.board.includes(id)).length>=want)break}
 }
 /* hours go to staff targets first, the ones closest to committing */
 const tg=board(L).filter(r=>rc.sx.includes(r.id)).sort((a,b)=>b.ui-a.ui);
 const per=Math.max(15,Math.min(25,Math.floor(left/Math.max(1,tg.length))));
 for(const r of tg){if(left<=0)break;const add=Math.min(per-(rc.alloc[r.id]||0),left);if(add>0){rc.alloc[r.id]=(rc.alloc[r.id]||0)+add;left-=add}}
}
/* one recruiting week: AI interest grows, your hours turn into interest, recruits commit */
/* national recruiting class rankings: the best 25 commits count, stars and ratings weighted */
function classRanks(L){const rc=L.rc,by={};if(!rc)return [];for(const r of rc.pool){if(!r.cm)continue;(by[r.cm]=by[r.cm]||[]).push(r)}
 return F.teams.map(t=>{const A=r=>r.ap??r.o,cs=(by[t.id]||[]).sort((a,b)=>(A(b)+b.st*4)-(A(a)+a.st*4)).slice(0,25);let sc=0;cs.forEach((r,i)=>sc+=(r.st*20+A(r))*Math.pow(.93,i));
  return {id:t.id,sc:Math.round(sc),n:(by[t.id]||[]).length,five:cs.filter(r=>r.st===5).length,four:cs.filter(r=>r.st===4).length}}).sort((a,b)=>b.sc-a.sc)}
const classRank=L=>classRanks(L).findIndex(x=>x.id===L.follow)+1;
const softRoll=r=>R()<(r.st>=4?.38:r.st===3?.2:.05)?1:0;
function myHomeGame(L){const w=L.s.week;return L.s.games.find(g=>g.wk===w&&g.type==='reg'&&g.h===L.follow&&!g.neutral)}
function invite(L,id){const rc=L.rc,w=L.s.week,v=rc.vis=rc.vis||{};if(!myHomeGame(L))return false;const list=v[w]=v[w]||[];if(list.length>=3||list.includes(id)||!rc.board.includes(id))return false;list.push(id);return true}
function visitsResolve(L){const rc=L.rc,w=L.s.week,list=(rc.vis||{})[w]||[],g=myHomeGame(L);if(!list.length||!g||!g.played)return;
 const won=Season.winner(g)===L.follow,big=Season.rankOf(L,g.a)||World.rivalry(g.a,g.h);
 for(const id of list){const r=rc.pool.find(x=>x.id===id);if(!r||r.cm===L.follow)continue;const b=(won?14:5)+(big?5:0);r.ui=+(r.ui+b*fit(L,r)).toFixed(1)}
 rc.visLog={w,won,n:list.length}}
function recruitWeek(L){
 const rc=L.rc;if(!rc)return [];const news=[];staffWeek(L);visitsResolve(L);
 for(const r of rc.pool){if(r.cm)continue;
  r.ai=+(r.ai+r.aiR*uni(.7,1.3)*aiRec(L,r.ait)).toFixed(1);
  if(rc.board.includes(r.id)){const h=rc.alloc[r.id]||0;r.ui=+(r.ui+gain(L,r,h)*(rc.sx&&rc.sx.includes(r.id)?(L.manage==='light'?.95:STAFF_EFF):1)).toFixed(1)}
  if(r.ui>=100&&r.ui>=r.ai&&commitsLeft(L)>0){r.cm=L.follow;r.soft=softRoll(r);rc.signed.push(r.id);news.push({r,me:true})}
  else if(r.ai>=100){r.cm=r.ait;r.soft=softRoll(r);if(rc.board.includes(r.id)&&!r.soft){rc.lost.push(r.id);news.push({r,me:false})}else if(rc.board.includes(r.id))news.push({r,me:false,soft:true})}
  if(r.cm&&rc.board.includes(r.id)&&!(r.soft&&r.cm!==L.follow)){rc.board=rc.board.filter(x=>x!==r.id);delete rc.alloc[r.id]}
 }
 /* soft commits keep listening: the other school keeps pushing, and you can keep pushing on theirs */
 for(const r of rc.pool){if(!r.cm||!r.soft)continue;
  if(r.cm===L.follow)r.ai=+(r.ai+r.aiR*.45*uni(.6,1.4)).toFixed(1);
  else if(rc.board.includes(r.id)){r.ui=+(r.ui+gain(L,r,rc.alloc[r.id]||0)*.8).toFixed(1)}}
 rc.spent=0;rc.spu=0;
 rc.last=news.map(x=>({id:x.r.id,me:x.me}));
 return news;
}

/* ---------- athletic director goals: set by the school's prestige, personality and recent success ---------- */
const ADP=['Win now','Patient builder','Rivalry obsessed','Recruiting focused'];
function adOf(L,id){const t=F.byId[id];let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return {n:`${t.n} athletic director`,type:ADP[h%4]}}
function adGoals(L){const me=L.follow,pr=P(L,me),c=L.coach,ad=adOf(L,me),gs=[];if(L.mode!=='dynasty')return;
 const last=c.hist.filter(h=>h.team===me).slice(-2),avgW=last.length?last.reduce((a,h)=>a+h.w,0)/last.length:0;
 const base=pr>=88?10:pr>=75?9:pr>=62?8:pr>=48?7:6;
 /* expectations climb with success, so the AD doesn't settle for 6-6 forever */
 const wins=Math.min(12,Math.max(base,Math.round(avgW-1)));
 gs.push({k:'wins',v:wins,txt:`Win at least ${wins} games`,w:ad.type==='Win now'?16:12});
 const cfpLast=last.some(h=>h.post.some(x=>/CFP/.test(x)));
 if(pr>=85||cfpLast)gs.push({k:'cfp',txt:'Make the College Football Playoff',w:ad.type==='Win now'?16:12});
 else if(pr>=65||avgW>=9)gs.push({k:'bowlw',txt:'Win a bowl game',w:8});
 else gs.push({k:'bowl',txt:'Become bowl eligible (6 wins)',w:9});
 const conf=F.byId[me].conf;if(conf!=='IND'){if(pr>=78||avgW>=10)gs.push({k:'ccg',txt:`Play in the ${F.confs[conf].n} title game`,w:8});else gs.push({k:'half',txt:`Finish in the top half of the ${F.confs[conf].n}`,w:6})}
 const riv=World.RIV.find(r=>r[4]&&(r[0]===me||r[1]===me));if(riv){const o=riv[0]===me?riv[1]:riv[0];gs.push({k:'riv',o,txt:`Beat ${F.byId[o].n} (${riv[2]})`,w:ad.type==='Rivalry obsessed'?14:6})}
 const crk=pr>=85?10:pr>=72?25:pr>=58?40:pr>=45?60:0;if(crk)gs.push({k:'rec',v:crk,txt:`Sign a top-${crk} recruiting class`,w:ad.type==='Recruiting focused'?12:5});
 if(!c.lt||c.lt.team!==me||c.lt.done!=null&&c.lt.by<L.year){const n=pr>=85?6:pr>=65?5:4;
  c.lt=pr>=85?{team:me,k:'natl',txt:`Win a national title by ${L.year+n}`,by:L.year+n}:pr>=60?{team:me,k:'conf',txt:`Win the ${F.confs[conf]?F.confs[conf].n:'conference'} by ${L.year+n}`,by:L.year+n}:{team:me,k:'cfp',txt:`Make the College Football Playoff by ${L.year+n}`,by:L.year+n}}
 L.s.ad={type:ad.type,goals:gs};
}
function judgeGoals(L){const s=L.s,me=L.follow,ad=s.ad;if(!ad)return 0;const r=s.rec[me],c=L.coach;let d=0;
 const inCFP=s.cfp&&s.cfp.seeds.includes(me),post=s.games.filter(g=>g.played&&g.type==='bowl'&&(g.a===me||g.h===me));
 const cs=F.byId[me].conf!=='IND'?Season.confStand(L,F.byId[me].conf):[];
 for(const g of ad.goals){let ok=false;
  if(g.k==='wins')ok=r.w>=g.v;else if(g.k==='cfp')ok=!!inCFP;else if(g.k==='bowlw')ok=post.some(x=>Season.winner(x)===me)||!!inCFP;else if(g.k==='bowl')ok=r.w>=6;
  else if(g.k==='ccg')ok=s.games.some(x=>x.type==='ccg'&&(x.a===me||x.h===me));else if(g.k==='half')ok=cs.indexOf(me)<cs.length/2;
  else if(g.k==='riv')ok=s.games.some(x=>x.played&&x.type==='reg'&&((x.a===me&&x.h===g.o)||(x.h===me&&x.a===g.o))&&Season.winner(x)===me);
  else if(g.k==='rec')ok=classRank(L)<=g.v;
  g.ok=ok;d+=ok?g.w*.6:-g.w*.55}
 const lt=c.lt;if(lt&&lt.team===me&&lt.done==null){const hit=lt.k==='natl'?s.champ===me:lt.k==='conf'?Object.values(s.champs).includes(me):!!inCFP;
  if(hit){lt.done=true;d+=20}else if(L.year>=lt.by){lt.done=false;d-=25}}
 return d}
/* ---------- awards, Coach of the Year, coaching carousel (end of season) ---------- */
/* every player keeps his college stats and awards, wherever he goes next */
const AWN={heisman:'Heisman Trophy',heisf:'Heisman finalist',maxwell:'Maxwell Award',camp:'Walter Camp Award',obrien:"Davey O'Brien Award",unitas:'Johnny Unitas Golden Arm',walker:'Doak Walker Award',bilet:'Biletnikoff Award',mackey:'John Mackey Award',
 outland:'Outland Trophy',rimington:'Rimington Trophy',bednarik:'Chuck Bednarik Award',nagurski:'Bronko Nagurski Trophy',butkus:'Butkus Award',thorpe:'Jim Thorpe Award',hendricks:'Ted Hendricks Award',
 groza:'Lou Groza Award',guy:'Ray Guy Award',burlsworth:'Burlsworth Trophy',aa:'All-American',aa2:'2nd-team All-American',aaf:'Freshman All-American',aconf:'All-Conference',aconf2:'2nd-team All-Conference',aconff:'Freshman All-Conference'};
const SK=['gp','cmp','att','py','ptd','int','car','ry','rtd','rec','recy','rtd2','tk','sk','dint','fgm','fga'];
function careerLog(L){
 const s=L.s;
 for(const [tid,st] of Object.entries(s.stats||{})){const ros=L.ros[tid];if(!ros)continue;const by={};for(const p of ros)by[nm(p)]=p;
  for(const [n,q] of Object.entries(st)){const p=by[n];if(!p||(q.att<10&&q.car<10&&q.rec<3&&q.tk<8&&q.fga<3))continue;(p.cs=p.cs||[]).push([s.year,tid,...SK.map(k=>q[k]||0)])}}
 const find=(w)=>w&&L.ros[w.tid]&&L.ros[w.tid].find(p=>nm(p)===w.nm),findId=w=>L.ros[w.tid]&&L.ros[w.tid].find(p=>p.id===w.pid);
 for(const [team,list] of [['aa',s.aa||[]],['aa2',s.aa2||[]],['aaf',s.aaf||[]]].concat(...['aconf','aconf2','aconff'].map(k=>Object.values(s[k]||{}).map(l=>[k,l]))))for(const x of list){const p=findId(x);if(p)(p.aw=p.aw||[]).push([s.year,team,x.tid])}
 for(const a of s.awards||[]){if(!AWN[a.k])continue;const p=a.win&&a.win.pid?findId(a.win):find(a.win);if(p)(p.aw=p.aw||[]).push([s.year,a.k,a.win.tid]);
  if(a.k==='heisman')for(const f of a.fin||[]){if(!f||(a.win&&f.nm===a.win.nm))continue;const q=find(f);if(q)(q.aw=q.aw||[]).push([s.year,'heisf',f.tid])}}
}
const csObj=c=>{const o={y:c[0],tid:c[1]};SK.forEach((k,i)=>o[k]=c[i+2]);return o};
function statLine(c){const q=csObj(c),gr=q.att>=40?'QB':q.car>=20&&q.car>=q.rec*2?'RB':q.rec>=3?'WR':q.fga>=3?'K':'D',f=n=>(n||0).toLocaleString('en-US');
 if(gr==='D')return `${q.tk||0} tackles, ${q.sk||0} sacks, ${q.dint||0} INT`;if(gr==='K')return `${q.fgm}/${q.fga} FG`;
 return gr==='QB'?`${q.cmp}/${q.att}, ${f(q.py)} yds, ${q.ptd} TD, ${q.int} INT`:gr==='RB'?`${q.car} car, ${f(q.ry)} yds, ${q.rtd} TD`:`${q.rec} rec, ${f(q.recy)} yds, ${q.rtd2} TD`}
const awName=k=>AWN[k]||k;
/* ---------- in-season coaching view: live hot seat, Coach of the Year race, schools watching you ---------- */
/* how a team is doing against what was expected of it (preseason prestige rank vs current strength rank), -100..100 */
function perfNow(L){const s=L.s,N=F.teams.length,ids=F.teams.map(t=>t.id);
 const byP=ids.slice().sort((a,b)=>(s.startPres?s.startPres[b]:P(L,b))-(s.startPres?s.startPres[a]:P(L,a))),byE=ids.slice().sort((a,b)=>s.rec[b].elo-s.rec[a].elo);
 return id=>(byP.indexOf(id)-byE.indexOf(id))/N*100}
function gamesIn(L,id){const r=L.s.rec[id];return r?r.w+r.l:0}
/* where your job security is heading this season, before the AD's year-end review */
function liveSec(L){const c=L.coach;if(!c||L.mode!=='dynasty')return null;const s=L.s,me=L.follow,r=s.rec[me],gp=gamesIn(L,me),f=Math.min(1,gp/12);
 const p=perfNow(L)(me);let goals=0;const ad=s.ad;
 if(ad)for(const g of ad.goals){if(g.k==='wins'){const need=g.v-r.w,left=Math.max(0,12-gp);goals+=need<=0?g.w*.6:need>left?-g.w*.55:0}}
 const proj=Math.round(clamp(c.sec+(p*.2+(r.w<=3&&gp>=10?-6:0))*f+goals*.6,0,100));
 return {now:c.sec,proj,trend:proj-c.sec,yrs:c.yrs??5}}
/* the Coach of the Year race so far: the same scoring the end-of-season vote uses, without the luck */
function coyRace(L,n=5){const s=L.s,pf=perfNow(L);
 return F.teams.map(t=>{const r=s.rec[t.id],inC=s.cfp&&s.cfp.seeds.includes(t.id),g6=F.G6.includes(t.conf);
  return {id:t.id,n:L.coaches[t.id]?L.coaches[t.id].n:'Coach',me:t.id===L.follow,w:r.w,l:r.l,v:pf(t.id)*1.2+r.w*2.5+(inC?(g6?32:15):0)+(r.l===0&&r.w?12:0)}})
 .sort((a,b)=>b.v-a.v).slice(0,n)}
/* schools whose coach is on the hot seat and who would call you if the season ended today */
function watching(L){const s=L.s,me=L.follow,c=L.coach;if(L.mode!=='dynasty'||!c||s.week<6)return [];const r=s.rec[me];
 if(r.w<5||r.w/((r.w+r.l)||1)<.6)return [];const pf=perfNow(L),mine=P(L,me);
 const cw=c.hist.reduce((a,h)=>a+h.w,0)+r.w,cl=c.hist.reduce((a,h)=>a+h.l,0)+r.l,titles=c.troph.filter(x=>x.k==='natl').length;
 const rep=clamp(25+cw/((cw+cl)||1)*45+titles*10+(c.sec-50)/5+mine*.15,10,99);
 return F.teams.filter(t=>t.id!==me&&L.coaches[t.id]&&!L.coaches[t.id].me).map(t=>({id:t.id,heat:(L.aisec[t.id]??60)+pf(t.id)*.45*Math.min(1,gamesIn(L,t.id)/12)}))
  .filter(x=>x.heat<22&&P(L,x.id)<=rep+6&&P(L,x.id)>mine-6).sort((a,b)=>P(L,b.id)-P(L,a.id)).slice(0,3).map(x=>x.id)}
function afterSeason(L){
 careerLog(L);if(L.mode==='dynasty')askLapse(L,true);
 const s=L.s,N=F.teams.length,me=L.follow,c=L.coach,rec=s.rec[me];
 if(L.trust==null)L.trust=70;const gp=s.games.filter(g=>g.played&&(g.a===me||g.h===me)).length;
 for(const p of L.ros[me]){if(p.pm){const ok=(p.gs||0)-p.pm.g0>=p.pm.n/2;if(ok){L.trust=Math.min(100,L.trust+5);p.kept=1;p.mor=Math.min(100,mor(p)+10)}else{L.trust=Math.max(0,L.trust-15);p.broken=1;p.mor=Math.max(0,mor(p)-20)}p.pm=null}
  if(!p.prom)continue;if((p.gs||0)>=gp/2){L.trust=Math.min(100,L.trust+5);p.kept=1}else{L.trust=Math.max(0,L.trust-15);p.broken=1}p.prom=0}
 const byP=F.teams.map(t=>t.id).sort((a,b)=>(s.startPres?s.startPres[b]:P(L,b))-(s.startPres?s.startPres[a]:P(L,a)));
 const byE=F.teams.map(t=>t.id).sort((a,b)=>s.rec[b].elo-s.rec[a].elo);
 const perf=id=>(byP.indexOf(id)-byE.indexOf(id))/N*100;
 /* Coach of the Year */
 /* the overachiever usually wins it (a Group of 6 team in the playoff beats an undefeated blue blood), but the best team's coach gets his due */
 let coy=null,cb=-1e9;for(const t of F.teams){const r=s.rec[t.id],inC=s.cfp&&s.cfp.seeds.includes(t.id),g6=F.G6.includes(t.conf);
  const v=perf(t.id)*1.2+r.w*2.5+(inC?(g6?32:15):0)+(s.champ===t.id?22:0)+(r.l===0?12:0)+norm(0,6);if(v>cb){cb=v;coy=t.id}}
 s.coy=coy;for(const p of L.ros[s.champ]||[])p.nt=(p.nt||0)+1;
 const tr=(k,t)=>c.troph.push({y:s.year,k,t,team:me});
 const champs=Object.entries(s.champs).filter(([,id])=>id===me).map(([k])=>F.confs[k].n);
 const post=s.games.filter(g=>g.played&&g.type!=='reg'&&(g.a===me||g.h===me));
 if(s.champ===me)tr('natl','National Champions');
 if(s.cfp&&s.cfp.seeds.includes(me))tr('cfp',`College Football Playoff, No. ${s.cfp.seeds.indexOf(me)+1} seed`);
 for(const cn of champs)tr('conf',`${cn} Champions`);
 for(const g of post)if(g.type==='bowl'&&Season.winner(g)===me)tr('bowl',`Won the ${g.name}`);
 if(rec.l===0)tr('perfect',`Perfect season, ${rec.w}-0`);
 if(coy===me)tr('coy','Coach of the Year');
 for(const a of s.awards||[])if(a.win&&a.win.tid===me)tr(a.k==='heisman'?'heisman':'award',`${a.win.nm} won the ${a.n}`);
 (s.awards=s.awards||[]).push({k:'coy',n:'Coach of the Year',d:L.coaches[coy]?L.coaches[coy].n:'',win:{nm:L.coaches[coy]?L.coaches[coy].n:'Coach',tid:coy,pos:'Coach',line:`${s.rec[coy].w}-${s.rec[coy].l}`}});
 /* job security */
 c.tenure++;const p=perf(me),gd=judgeGoals(L);
 c.sec=L.mode!=='dynasty'?70:Math.round(clamp(c.sec+p*.2+gd*.6+(s.champ===me?20:0)+(rec.w<=3?-6:0),0,100));
 const postTxt=post.filter(g=>g.type!=='reg').map(g=>`${Season.winner(g)===me?'Won':'Lost'} ${g.name.replace(/^CFP /,'CFP ')}`);
 c.hist.push({y:s.year,team:me,w:rec.w,l:rec.l,rank:Season.rankOf(L,me),post:postTxt,conf:champs.length>0,sec:c.sec,coy:coy===me});
 /* other coaches: hot seats, firings, retirements */
 const openings=[];
 for(const t of F.teams){if(t.id===me)continue;const ac=L.coaches[t.id];ac.y++;const r=s.rec[t.id];ac.cw=(ac.cw||0)+r.w;ac.cl=(ac.cl||0)+r.l;(ac.r=ac.r||[]).push([r.w,r.l]);if(ac.r.length>4)ac.r.shift();
  if(s.champ===t.id)ac.t=(ac.t||0)+1;
  L.aisec[t.id]=Math.round(clamp((L.aisec[t.id]||60)+perf(t.id)*.45+(s.champ===t.id?25:0),0,100));
  if(L.aisec[t.id]<12||R()<.03||(ac.y>15&&R()<.15)){openings.push(t.id)}}
 /* offers */
 const titles=c.troph.filter(x=>x.k==='natl').length,cfps=c.troph.filter(x=>x.k==='cfp').length;
 const cw=c.hist.reduce((a,h)=>a+h.w,0),cl=c.hist.reduce((a,h)=>a+h.l,0),wp=cw/((cw+cl)||1);
 const rep=clamp(25+wp*45+titles*10+cfps*3+(c.sec-50)/5+P(L,me)*.15,10,99);
 if(c.yrs==null)c.yrs=5;c.yrs--;
 /* fired: a long bad run, or a contract that runs out while the AD is unhappy */
 const fired=L.mode==='dynasty'&&((c.tenure>=3&&c.sec<15)||(c.yrs<=0&&c.sec<40));
 /* not fired with the contract up: the school keeps you on a one-year deal */
 if(!fired&&c.yrs<=0){c.yrs=1;c.oneYr=1}
 const good=rec.w>=8&&rec.w/(rec.w+rec.l)>=.6;
 let offers=openings.filter(id=>{const pp=P(L,id),mine=P(L,me);return fired?pp<mine+5:pp<=rep+6&&pp>mine-12&&(pp<=mine+3||good)}).sort((a,b)=>P(L,b)-P(L,a)).slice(0,fired?4:3);
 if(fired&&offers.length<2){const pool=shuffle(F.teams.filter(t=>t.id!==me&&P(L,t.id)<P(L,me)-5).map(t=>t.id));for(const id of pool){if(offers.length>=2)break;if(!offers.includes(id)){offers.push(id);if(!openings.includes(id))openings.push(id)}}}
 if(L.mode!=='dynasty')offers=[];
 /* your coordinators can get poached after a big year */
 const poached=[],asks=[];if(L.mode==='dynasty'&&L.staff){const rk=Season.rankOf(L,me)||99;for(const k of ['oc','dc']){const x=L.staff[k];if(!x)continue;x.y++;
  fixC(x);x.yrs=(x.yrs??2)-1;x.grew=null;
  if(rk<=12&&lvlOf(x)>=4&&R()<.35&&openings.length){const to=openings[ri(openings.length)];poached.push({side:k,n:x.n,to});L.staff[k]=null;continue}
  /* a good year makes him better at something, and more expensive */
  if(rk<=25&&R()<.35){const ks=['call','dev','rec'].filter(q=>x[q]<5);if(ks.length){const q=ks[ri(ks.length)];x[q]++;x.lvl=lvlOf(x);x.grew=q}}
  const bigger=F.teams.filter(t=>t.id!==me&&P(L,t.id)>P(L,me)+3);
  if(rk<=30&&lvlOf(x)>=3&&bigger.length&&R()<.3)asks.push({side:k,n:x.n,kind:'bid',from:bigger[ri(bigger.length)].id,pay:Math.round(Math.max(x.pay,pay(x))*1.25/10)*10,yrs:3});
  else if(x.yrs<=0)asks.push({side:k,n:x.n,kind:'contract',pay:Math.round(Math.max(x.pay,pay(x))*(rk<=25?1.15:1.05)/10)*10,yrs:3})}}
 const cmoves=aiStaffOff(L);
 const ext=L.mode==='dynasty'&&!fired&&(c.yrs<=2||(good&&c.sec>=70&&c.yrs<=4))&&c.sec>=45?{yrs:c.sec>=80?6:c.sec>=60?5:3}:null;
 L.off={step:'awards',cmoves,fired,ext,offers,openings,poached,asks,goals:s.ad?s.ad.goals:[],rep:Math.round(rep),portalOffers:8,portal:[],portalLog:[],grads:[],draft:[],left:[],signedIn:[]};
}
function takeJob(L,id){
 const old=L.follow,c=L.coach;
 L.coaches[old]={n:coachName(),y:0};L.aisec[old]=60;
 L.coaches[id]={n:c.name,y:0,me:true};L.follow=id;L.depth={};c.sec=70;c.tenure=0;c.yrs=5;c.teams.push(id);
 c.hist.at(-1).moved=id;
 L.off.offers=[];L.off.fired=false;L.off.took=id;
 /* your commits signed with the old school; a new coach gets two extra portal offers to patch the class */
 const rc=L.rc;if(rc){for(const rid of rc.signed){const r=rc.pool.find(x=>x.id===rid);if(r)r.cm=old}rc.signed=[];rc.board=[];rc.alloc={}}
 L.off.portalOffers+=3;
}
function stay(L){L.off.offers=[]}
/* sign (or pass on) the contract extension your AD offered: more years, and a vote of confidence */
function extend(L,yes){const o=L.off,c=L.coach;if(!o||!o.ext)return;if(yes){c.yrs=o.ext.yrs;c.sec=Math.min(100,c.sec+8)}o.ext=null;o.extDone=yes?'signed':'passed'}
/* coaching carousel: big jobs poach proven winners from smaller schools; nobody hires a .500 coach for a blue-blood job */
function coachScore(ac){const r=ac.r||[];if(r.length<2)return 0;let w=0,l=0;for(const x of r){w+=x[0];l+=x[1]}const wp=w/((w+l)||1),last=r[r.length-1];
 return wp*100+(last[0]>=10?8:0)+(ac.t||0)*15}
function fillOpenings(L){
 if(window.Awards)for(const id of L.off.openings){const c=L.coaches[id];if(c&&!c.me)Awards.coachDone(L,c,id)}
 L.off.filled=true;const o=L.off,me=L.follow,log=o.carousel=[];const q=o.openings.filter(id=>id!==me).sort((a,b)=>P(L,b)-P(L,a));const done=new Set();
 while(q.length){const id=q.shift();if(done.has(id))continue;done.add(id);const pp=P(L,id);
  const need=pp>=80?78:pp>=65?70:pp>=50?62:0;let best=null,bs=-1;
  if(need){for(const t of F.teams){const cid=t.id;if(cid===me||cid===id||done.has(cid)||o.openings.includes(cid))continue;const ac=L.coaches[cid];if(!ac||ac.me)continue;
   const cp=P(L,cid);if(cp>=pp-4)continue;const sc=coachScore(ac);if(sc<need)continue;const v=sc+cp*.25+R()*6;if(v>bs){bs=v;best=cid}}}
  if(best&&log.length<40){const ac=L.coaches[best],r=ac.r[ac.r.length-1];L.coaches[id]={n:ac.n,y:0,r:[],t:ac.t||0,cw:ac.cw||0,cl:ac.cl||0};
   log.push({to:id,from:best,n:ac.n,line:`${r[0]}-${r[1]}`});L.coaches[best]={n:coachName(),y:0};L.aisec[best]=60;done.add(best);
   /* the school that lost its coach hires a coordinator */
   {const pc=promoteCoord(L,best,done);if(pc)L.coaches[best].n=pc.n;log.push({to:best,n:L.coaches[best].n,coord:true,...(pc||{})})}}
  else{const pc=promoteCoord(L,id,done);L.coaches[id]={n:pc?pc.n:coachName(),y:0};log.push({to:id,n:L.coaches[id].n,coord:true,...(pc||{})})}
  L.aisec[id]=65}
 if(window.News)try{News.carousel(L,log)}catch(e){}
}

/* ---------- offseason: departures + development ---------- */
/* who enters the portal: backups looking for playing time, good G6 starters moving up, starters on losing teams.
   Starters on contenders almost never leave, and a contender's starting QB basically never does. A little chaos stays. */
function portalOdds(p,starter,contender,g6,wp){
 if(!starter)return p.o>=75?.16:.1;
 let x=.025;if(g6&&p.o>=74)x=.18;if(wp<.42)x*=1.6;if(contender)x*=.25;if(p.g==='QB'&&contender)x=.004;
 return x}
/* ---------- player morale (your team): playing time, winning and promises move it, game after game ---------- */
const mor=p=>p.mor??70;
const MOODS=[[85,'Fired up'],[65,'Happy'],[45,'Content'],[25,'Frustrated'],[0,'Unhappy']];
const mood=p=>MOODS.find(m=>mor(p)>=m[0])[1];
function moraleGame(L,g,G){askLapse(L);const me=L.follow,ros=L.ros[me],st=new Set(Object.values(lineup(L,me)).map(p=>p.id));
 /* the score isn't on the schedule yet when this runs, so read it from the finished game */
 const [A,H]=G?G.T:[{pts:g.as},{pts:g.hs}],won=g.a===me?A.pts>H.pts:H.pts>A.pts;
 const better={};for(const p of ros)if(st.has(p.id))better[p.g]=Math.min(better[p.g]??99,p.o);
 for(const p of ros){let d=won?1:-1;
  if(p.inj)d=won?1:-1;
  else if(st.has(p.id))d+=1;
  else if(p.o>=65&&p.o>=(better[p.g]??99)-4)d-=5;/* good enough to play and not playing */
  else if(p.o>=65)d-=1;
  if((p.pm||p.prom)&&!st.has(p.id))d-=4;/* you promised him snaps */
  p.mor=Math.round(clamp(mor(p)+d+(70-mor(p))*.15,0,100))}
 askCheck(L)}
/* team chemistry: how your starters feel, worth a little on game day */
function chem(L){const u=Object.values(lineup(L,L.follow)).filter(p=>!p.walk);return Math.round(avg(u.map(mor)))}
const chemBonus=L=>L.mode==='dynasty'?clamp((chem(L)-75)/25,-1,1):0;
/* an unhappy backup can ask to transfer during the season */
function askCheck(L){const s=L.s;if(s.phase!=='reg'||s.week<3||s.week>s.regWeeks-2||(s.ask&&!s.ask.done))return;
 const st=new Set(Object.values(lineup(L,L.follow)).map(p=>p.id));
 const c=L.ros[L.follow].filter(p=>!st.has(p.id)&&!p.inj&&p.o>=65&&mor(p)<40&&!p.asked&&!outOfElig(L,{...p,y:p.y+1}));
 if(!c.length||R()>.3)return;const p=c.sort((a,b)=>b.o-a.o)[0];p.asked=1;s.ask={pid:p.id,nm:nm(p),g:p.g,wk:s.week};
 if(L.manage==='light'){p.mor=mor(p)+15;s.ask.done='staff'}}
/* your answer: promise him playing time (start him in half the games left, or it's a broken promise), or let him go now */
function askAnswer(L,kind){const s=L.s,a=s.ask;if(!a||a.done)return false;const ros=L.ros[L.follow],p=ros.find(x=>x.id===a.pid);if(!p){a.done='gone';return false}
 if(kind==='promise'){const left=s.games.filter(g=>!g.played&&g.type==='reg'&&(g.a===L.follow||g.h===L.follow)).length;p.pm={g0:p.gs||0,n:left};p.mor=Math.min(100,mor(p)+25);a.done='promise'}
 else{L.ros[L.follow]=ros.filter(x=>x.id!==p.id);for(const k in L.depth)if(L.depth[k]===p.id)delete L.depth[k];a.done='gone'}
 return true}
/* an unanswered request: he stays, sulks, and is likely gone after the season */
function askLapse(L,force){const a=L.s.ask;if(!a||a.done||(!force&&L.s.week<=a.wk))return;const p=L.ros[L.follow].find(x=>x.id===a.pid);if(p){p.mor=Math.max(0,mor(p)-10);p.asked=2}a.done='ignored'}

/* ---------- keeping your players: who might leave, why, and the meetings that can change his mind ---------- */
function teamCtx(L,id){const s=L.s,r=s.rec[id],rk=Season.rankOf(L,id)||99;return {starters:new Set(Object.values(lineup(L,id)).map(p=>p.id)),contender:P(L,id)>=80||rk<=15,g6:F.G6.includes(F.byId[id].conf),wp:r.w/((r.w+r.l)||1)}}
function morale(L,p,ctx){const why=[];let m=1;
 if(!ctx.starters.has(p.id)&&p.o>=70&&!p.inj){m*=1.6;why.push('Buried on the depth chart')}
 if(ctx.wp<.5){m*=1.3;why.push('Team is losing')}
 if(p.broken){m*=3;why.push('You broke your promise')}
 if(p.kept){m*=.6;why.push('You kept your promise')}
 if(p.asked===2){m*=2;why.push('Asked to transfer and you never answered')}
 if(L.mode==='dynasty'){const v=mor(p);if(v<30){m*=1.6;why.push(`Morale: ${mood(p).toLowerCase()}`)}else if(v<45){m*=1.25;why.push('Morale: frustrated')}else if(v>=80){m*=.65;why.push('Loves it here')}}
 const tr=L.trust==null?70:L.trust;m*=1.4-tr/100*.8;
 return {m,why}}
function riskOf(L,p,ctx){if(p.g==='K'||p.g==='P')return 0;const mo=morale(L,p,ctx);return clamp(portalOdds(p,ctx.starters.has(p.id),ctx.contender,ctx.g6,ctx.wp)*mo.m*(p.ret??1),0,.95)}
function atRisk(L){const me=L.follow,ctx=teamCtx(L,me);
 return L.ros[me].filter(p=>!outOfElig(L,p)).map(p=>({p,risk:riskOf(L,p,ctx),why:morale(L,p,ctx).why})).filter(x=>x.risk>=.06).sort((a,b)=>b.p.o-a.p.o).slice(0,10)}
const meetings=L=>4+(['oc','dc'].some(k=>{const c=staffOf(L)[k];return c&&c.dev>=4})?1:0);
function meet(L,pid,kind){const o=L.off,me=L.follow;o.met=o.met||0;if(o.met>=meetings(L))return false;const p=L.ros[me].find(x=>x.id===pid);if(!p||p.ret!=null)return false;
 o.met++;const S=L.staff||{},side=['QB','RB','WR','TE','OL'].includes(p.g)?S.oc:S.dc,rec=L.s.rec[me],win=rec.w/((rec.w+rec.l)||1);
 if(kind==='promise'){p.ret=.25;p.prom=1;p.gs=0}
 else if(kind==='sell')p.ret=win>=.65||P(L,me)>=80?.45:.75;
 else if(kind==='coord')p.ret=side&&(fixC(side).dev>=4||lvlOf(side)>=4)?.5:.8;
 else if(kind==='go'){p.ret=99;o.met--}
 return true}
function departures(L){
 const me=L.follow,o=L.off,portal=[],pool=[];o.dep=true;o.ovr0=ratings(L,me).ovr;
 /* stars with big seasons usually turn pro after their third year, like real ones */
 const star=new Set();{const st=L.s.stats||{},rows=[];for(const [tid,t] of Object.entries(st))for(const [n,q] of Object.entries(t))rows.push([tid+'|'+n,q]);
  for(const [k,N] of [['py',12],['ry',15],['recy',15],['sk',10],['dint',8]])rows.filter(r=>(r[1][k]||0)>0).sort((a,b)=>b[1][k]-a[1][k]).slice(0,N).forEach(r=>star.add(r[0]))}
 for(const t of F.teams){
  const starters=new Set(Object.values(lineup(L,t.id)).map(p=>p.id)),keep=[];
  const tp=P(L,t.id),rec=L.s.rec[t.id],wp=rec.w/((rec.w+rec.l)||1),rk=Season.rankOf(L,t.id)||99,g6=F.G6.includes(F.byId[t.id].conf);
  const contender=tp>=80||rk<=15;
  for(const p of L.ros[t.id]){
   p.inj=0;p.injT=null;p.rush=0;p.se=0;
   if(outOfElig(L,p)||(L.elig!=='classic'&&p.y===4&&R()<(p.o>=80?.7:.35))){pool.push([p,t.id]);if(t.id===me)o.grads.push(p);continue}
   if(usedSeasons(L,p)>=3&&R()<Math.max(p.o>=86?.75:p.o>=82?.45:p.o>=78?.15:0,star.has(t.id+'|'+nm(p))?.7:0)){pool.push([p,t.id]);if(t.id===me){o.draft.push(p);try{const px=L.progX=L.progX||{},x=px[me+'|'+L.s.year]=px[me+'|'+L.s.year]||{stars:[]};(x.draft=x.draft||[]).push([nm(p),p.g])}catch(e){}}continue}
   const odds=t.id===me?riskOf(L,p,{starters,contender,g6,wp}):portalOdds(p,starters.has(p.id),contender,g6,wp)*(aiOn(L,t.id)?aiMoodF(p.am=aiMood(p,starters.has(p.id),wp,contender)):1);
   if(p.g!=='K'&&p.g!=='P'&&R()<odds){if(p.db==null)p.db=DBS[R()<.3?0:ri(DBS.length)];p.hs=p.hs||World.ST[t.id];portal.push({p,from:t.id});if(t.id===me)o.left.push(p);p.ret=undefined;continue}
   if(t.id===me){p.ret=undefined;p.broken=0;p.kept=0}
   keep.push(p)}
  /* development of everyone coming back */
  const before=t.id===me?new Map(keep.map(p=>[p.id,p.o])):null;
  const prog=1+(tp-55)*.005;/* better programs develop players better: facilities, coaches, competition in practice */
  for(const p of keep){const rate=prog*(([0,.38,.32,.26,.2][p.y]||.15)+Math.min(p.fi||0,10)*.01)*(t.id===me?devBonus(L,p.g)*(L.mode==='dynasty'?.86+mor(p)*.002:1):aiOn(L,t.id)?aiDev(L,t.id,p.g):1);p.fi=0;p.asked=0;if(p.mor!=null)p.mor=Math.round(70+(p.mor-70)*.5);p.o=Math.round(clamp(p.o+(p.p-p.o)*rate+norm(0,2.2),35,99));if(p.o>p.p)p.o=p.p=R()<.3?p.o:p.p;/* now and then a player outgrows his potential, and the number follows */
   /* classic rule: freshmen who didn't start redshirt */
   if(L.elig==='classic'&&p.y===1&&!p.rs&&!starters.has(p.id)&&R()<.7)p.rs=1;p.y++}
  L.ros[t.id]=keep;
  if(before)o.devRep=keep.map(p=>({nm:nm(p),g:p.g,id:p.id,from:before.get(p.id),to:p.o})).sort((a,b)=>(b.to-b.from)-(a.to-a.from)).slice(0,10);
 }
 o.portal=portal.sort((a,b)=>b.p.o-a.p.o);
 o.nfl=nflDraft(L,pool);
 if(window.Awards)for(const [p,tid] of pool){Awards.careerBook(L,p,tid);Awards.playerDone(L,p,tid)}
 o.classRanks=classRanks(L).slice(0,25).map(x=>({...x}));
}
/* ---------- NFL Draft: 7 rounds, 32 teams, from everyone leaving school this year ---------- */
const PV={QB:4,DL:2,CB:1,OL:1,WR:1,RB:-1,S:0,LB:0,TE:-1,K:-14,P:-15};
function nflDraft(L,pool){const order=shuffle(World.NFL.slice()),picks=[];
 const val=([p])=>p.o+PV[p.g]+(p.aw?p.aw.length*1.5:0)+norm(0,2.5);
 const ranked=pool.map(x=>[x,val(x)]).sort((a,b)=>b[1]-a[1]).slice(0,224);
 ranked.forEach(([[p]],i)=>{p.dpk=i+1});
 ranked.forEach(([[p,tid]],i)=>picks.push({pk:i+1,rd:Math.floor(i/32)+1,nfl:order[i%32],nm:nm(p),g:p.g,tid,o:p.o,aw:(p.aw||[]).length}));
 if(window.Awards)Awards.draftBook(L,picks);
 if(window.News)try{News.draft(L,picks)}catch(e){}
 return picks}
function portalOffer(L,i){
 const o=L.off,e=o.portal[i];if(!e||e.done||o.portalOffers<=0)return null;o.portalOffers--;
 const u=lineup(L,L.follow),g=e.p.g,start=SLOTS.filter(s=>s[1]===g).some(([k])=>u[k].o<e.p.o);
 const mp=P(L,L.follow),star=e.p.o>=82?(mp-75)/50-.1:0;
 if(e.p.db==null)e.p.db=DBS[R()<.3?0:ri(DBS.length)];
 const ch=clamp((.45+(mp-P(L,e.from))/45+(start?.25:-.1)+star)*(dbOk(L,{...e.p,hs:e.p.hs||World.ST[e.from]})?1:.3),.03,.92),ok=R()<ch;
 e.done=ok?'yes':'no';if(ok){e.p.tr=1;e.p.n=freeNum(L.ros[L.follow],e.p.g);L.ros[L.follow].push(e.p);o.signedIn.push(e.p)}
 o.portalLog.push({nm:nm(e.p),ok});return ok;
}
/* AI teams take the rest of the portal, then everyone signs recruits, then walk-ons fill gaps */
/* signing day flips: a soft commit goes to whoever wants him more at the end */
function flips(L){const rc=L.rc,me=L.follow,out=[];if(!rc)return out;
 for(const r of rc.pool){if(!r.cm||!r.soft)continue;
  if(r.cm===me&&r.ai>r.ui+10&&R()<.75){r.cm=r.ait;rc.signed=rc.signed.filter(x=>x!==r.id);out.push({r,from:me,to:r.ait})}
  else if(r.cm!==me&&rc.board.includes(r.id)&&r.ui>=100&&r.ui>r.ai&&commitsLeft(L)>0){out.push({r,from:r.cm,to:me});r.cm=me;rc.signed.push(r.id)}
  r.soft=0}
 return out}
function signingDay(L){
 const me=L.follow,o=L.off,open={};o.sd=true;o.flips=flips(L).map(f=>({nm:nm(f.r),st:f.r.st,g:f.r.g,from:f.from,to:f.to}));
 const needOf=id=>{const ros=L.ros[id],c={};for(const g in TEMPLATE)c[g]=TEMPLATE[g]-ros.filter(p=>p.g===g).length;return c};
 for(const t of F.teams)open[t.id]=needOf(t.id);
 const teams=F.teams.map(t=>t.id).filter(id=>id!==me),all=F.teams.map(t=>t.id);
 const pres={};for(const id of all)pres[id]=P(L,id);
 const pickTeam=(g,pref,temp,withMe)=>{if(pref&&pref!==me&&open[pref]&&open[pref][g]>0)return pref;
  const c=(withMe?all:teams).filter(id=>open[id][g]>0);if(!c.length)return null;return roulette(c,id=>Math.exp((pres[id]-70)/temp)*(id===me?.6:1))};
 for(const e of o.portal){if(e.done==='yes')continue;const id=pickTeam(e.p.g,null,e.p.o>=80?5:e.p.o>=72?8:18);if(id){e.p.n=freeNum(L.ros[id],e.p.g);L.ros[id].push(e.p);open[id][e.p.g]--}}
 /* your commits */
 const rc=L.rc;
 o.reveal=[];for(const rid of rc.signed){const r=rc.pool.find(x=>x.id===rid);if(!r)continue;if(r.hid&&slv(r)<3)o.reveal.push({nm:nm(r),g:r.g,st:r.st,hid:r.hid,o:r.o});const p={id:L.pid++,f:r.f,l:r.l,g:r.g,y:1,o:r.o,p:r.p,n:0,st:r.st,ah:parseInt(r.id.slice(1))};p.n=freeNum(L.ros[me],p.g);L.ros[me].push(p);o.signedIn.push(p)}
 for(const r of rc.pool){if(r.cm===me)continue;const id=pickTeam(r.g,r.cm,TEMP[r.st],!r.cm);if(!id)continue;
  const p={id:L.pid++,f:r.f,l:r.l,g:r.g,y:1,o:r.o,p:r.p,n:0,st:r.st,ah:parseInt(r.id.slice(1))};p.n=freeNum(L.ros[id],p.g);L.ros[id].push(p);open[id][r.g]--;
  if(id===me){r.cm=me;o.signedIn.push(p);p.late=1;if(r.hid&&slv(r)<3)(o.reveal=o.reveal||[]).push({nm:nm(r),g:r.g,st:r.st,hid:r.hid,o:r.o})}}
 /* walk-ons */
 for(const t of F.teams){const c=needOf(t.id);for(const g in c)for(let k=0;k<c[g];k++){const ros=L.ros[t.id];ros.push(mk(L,ros,g,uni(44,54),uni(55,70),1,1))}
  /* trim to 52, cutting the weakest players but never below the minimum at any position (kickers included) */
  const ros=L.ros[t.id];if(ros.length>52){ros.sort((a,b)=>b.o-a.o);const cnt={};for(const p of ros)cnt[p.g]=(cnt[p.g]||0)+1;
   for(let i=ros.length-1;i>=0&&ros.length>52;i--){const p=ros[i];if(cnt[p.g]>TEMPLATE[p.g]){cnt[p.g]--;ros.splice(i,1)}}}}
 L.depth={};
 /* the recruit pool is done once everyone has signed; drop it to keep saves small */
 rc.pool=rc.pool.filter(r=>r.cm===me);rc.board=[];rc.alloc={};
}
function startSeasonHook(L){newPool(L);adGoals(L);L.s.startPres={};for(const t of F.teams)L.s.startPres[t.id]=P(L,t.id)}

return {aiStaff,aiLean,aiMood,uniqNames,canRush,rushBack,mor,mood,chem,chemBonus,askAnswer,staffOf,fixC,lvlOf,budget,payroll,canPay,lean,OSTY,DSTY,staffAsks,topUp,staffAnswer,staffAuto,slv,scoutMax,scoutLeft,seen,shownPot,traitTxt,prone,invite,myHomeGame,classRanks,classRank,atRisk,meet,meetings,yr,outOfElig,attrs,arch,injuries,heal,CTR,coordCands,hireCoord,staffBonus,recBonus,dbOk,dbTxt,DBN,scout,shownOvr,hoursMax,adOf,adGoals,AWN,nflDraft,careerLog,statLine,csObj,awName,portalOdds,staffWeek,gain,TEMPLATE,GROUP_N,SLOTS,SLOT_N,YR,init,lineup,ratings,engineRoster,newPool,fit,need,board,addBoard,dropBoard,setHours,hoursUsed,commitsLeft,recruitWeek,
 afterSeason,takeJob,stay,extend,liveSec,coyRace,watching,fillOpenings,departures,portalOffer,signingDay,startSeasonHook,nm,short,coachName};
})();
