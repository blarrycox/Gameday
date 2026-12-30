/* Game engine: teams, rosters, game state, CPU-simmed plays, and the resolver for snaps the user plays. */
window.CFB=(function(){
const TEAMS=window.FBS.teams;
/* made-up players only: never a real, well-known name */
const REAL_N=new Set(["Aaron Jones", "Aaron Rodgers", "Adrian Peterson", "Aidan Hutchinson", "Anthony Richardson", "Arch Manning", "Archie Griffin", "Ashton Jeanty", "Austin Davis", "Baker Mayfield", "Barry Sanders", "Bijan Robinson", "Bo Jackson", "Bo Nix", "Breece Hall", "Brian Thomas", "Brock Bowers", "Brock Purdy", "Bryce Young", "Cade Klubnik", "Caleb Williams", "Calvin Johnson", "Cam Newton", "Cam Ward", "Carson Beck", "Carson Palmer", "Charles Woodson", "Chase Young", "Chris Davis", "Chris Johnson", "Chris Olave", "Christian McCaffrey", "Cooper Kupp", "Dak Prescott", "Davante Adams", "David Johnson", "De'Von Achane", "DeVonta Smith", "Derek Stingley", "Derrick Henry", "Desmond Howard", "Dillon Gabriel", "Doug Flutie", "Drake London", "Drake Maye", "Drew Brees", "Eddie George", "Eli Manning", "Garrett Nussmeier", "Garrett Wilson", "Herschel Walker", "Ja'Marr Chase", "Jahmyr Gibbs", "Jalen Hurts", "Jalen Milroe", "Jameis Winston", "James Cook", "Jason White", "Jaxson Dart", "Jayden Daniels", "Jaylen Waddle", "Jeremiah Smith", "Joe Burrow", "Joey Bosa", "Johnny Manziel", "Jonathan Taylor", "Jordan Addison", "Jordan Love", "Jordan Travis", "Josh Allen", "Josh Jacobs", "Justin Fields", "Justin Herbert", "Justin Jefferson", "Kenneth Walker", "Kenny Hill", "Kenny Pickett", "Kevin White", "Kyle Hamilton", "Kyle Pitts", "Kyle Trask", "Kyler Murray", "Lamar Jackson", "Mac Jones", "Malik Nabers", "Malik Willis", "Marcus Allen", "Marcus Mariota", "Mark Ingram", "Marvin Harrison", "Matt Leinart", "Micah Parsons", "Michael Penix", "Michael Pittman", "Michael Thomas", "Mike Davis", "Mike Evans", "Myles Garrett", "Najee Harris", "Nick Bosa", "Omarion Hampton", "Patrick Mahomes", "Patrick Surtain", "Peyton Manning", "Quinn Ewers", "Rashad Jennings", "Reggie Bush", "Ricky Williams", "Robert Griffin", "Rome Odunze", "Russell Wilson", "Ryan Williams", "Sam Bradford", "Sam LaPorta", "Saquon Barkley", "Shedeur Sanders", "Tee Higgins", "Tim Tebow", "Tom Brady", "Travis Etienne", "Travis Hunter", "Trevor Lawrence", "Trey Lance", "Trey McBride", "Troy Smith", "Tua Tagovailoa", "Tyler Davis", "Tyler Johnson", "Tyler Lockett", "Tyler Warren", "Vince Young", "Will Anderson", "Will Levis", "Zach Wilson"]);
const FIRST=['Jaylen','Marcus','Tyler','Caleb','DeShawn','Bryce','Jalen','Trey','Cam','Malik','Drew','Isaiah','Kendrick','Brady','Zion','Elijah','Tre','Jordan','Xavier','Carson','Darius','Quinn','Mason','Nico','Amari','Garrett','Jace','Kobe','Roman','Devin','Tavion','Luke','Micah','Rashad','Colby','Jamarion'];
const LAST=['Carter','Webb','Johnson','Mitchell','Brooks','Hayes','Coleman','Price','Foster','Reed','Sanders','Bennett','Woods','Rhodes','Harper','Dawson','Fields','Moss','Pruitt','Lewis','Banks','Holloway','Stokes','Tatum','Gaines','Boone','Whitfield','Ellis','Kirby','Lockett','Mayfield','Odom','Guidry','Thibodeaux','Hebert','Washington'];
const POS=['QB','RB','RB2','WR1','WR2','SL','TE','K','P','DE1','DT1','DT2','DE2','LB1','LB2','NB','CB1','CB2','S1','S2'];
const NUMS={QB:[2,18],RB:[4,32],RB2:[20,39],WR1:[1,11],WR2:[3,15],SL:[5,19],TE:[80,89],K:[90,99],P:[90,99],DE1:[90,99],DT1:[90,99],DT2:[90,99],DE2:[40,58],LB1:[6,45],LB2:[8,49],NB:[20,29],CB1:[1,24],CB2:[3,27],S1:[6,30],S2:[9,33]};

const R=Math.random, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rand=(a,b)=>a+R()*(b-a);
const norm=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rosters={};
function roster(t){
 if(t.roster)return t.roster;
 if(rosters[t.id])return rosters[t.id];
 const r=seeded(hash(t.id+'2026')),used=new Set(),nums=new Set(),pk=a=>a[Math.floor(r()*a.length)];
 const out={};
 for(const p of POS){let n;do{n=pk(FIRST)+' '+pk(LAST)}while(used.has(n)||REAL_N.has(n));used.add(n);
  const [lo,hi]=NUMS[p];let k;do{k=lo+Math.floor(r()*(hi-lo+1))}while(nums.has(k));nums.add(k);
  out[p]={name:n,num:k}}
 return rosters[t.id]=out;
}
const nm=(t,p)=>roster(t)[p].name;
const sh=n=>n[0]+'. '+n.split(' ')[1];

let g=null;
const listeners=[];
function newGame(a,h,opt={}){
 for(const t of [a,h]){const base=t.rosterSrc||t.roster||roster(t);t.rosterSrc=base;t.roster=Object.assign({},base)}
 const T=[a,h].map(t=>({t,ro:roster(t),dq:dq(t),pts:0,qs:[0,0,0,0,0],fd:0,py:0,cmp:0,att:0,ry:0,car:0,to:0,sk:0,pl:{}}));
 const first=R()<.5?0:1,qlen=opt.qlen||900;
 g={mo:0,moT:-1,neutral:!!opt.neutral,inj:[],hurry:false,dcall:'zone',dform:'nickel',diff:opt.diff??2,wx:opt.wx||'clear',indoor:!!opt.indoor,cold:!!opt.cold,tos:[3,3],lastRun:0,T,poss:first,ball:25,down:1,togo:10,q:1,clock:qlen,qlen,ot:0,otPoss:0,otFirst:0,over:false,log:[],kick:true,kickTo:first,first,user:opt.user??null};
 add(`${a.n} at ${h.n}. ${T[first].t.n} receives the opening kickoff.`,'info');
 return g;
}
/* difficulty: 0 Freshman, 1 Varsity, 2 All-American, 3 Heisman. Moves the edge against you on plays the sim runs */
const DIFF=[-.55,-.22,0,.35];
const off=()=>g.T[g.poss], def=()=>g.T[1-g.poss], edge=()=>(off().t.o-def().t.d)/10+(g.user==null?0:g.poss===g.user?-DIFF[g.diff]:DIFF[g.diff])+momOf(g.poss)*.25;
/* momentum: one meter per game, -100 (away team rolling) to +100 (home team rolling). Touchdowns, turnovers, big plays, sacks,
   three-and-outs and fourth-down stops move it; it fades a little every snap, and the home crowd leans it their way.
   It gives a small edge on every snap the sim runs and steadies (or rattles) your quarterback's throws */
function momOf(ti){return g?(ti===1?g.mo:-g.mo)/100:0}
function swing(ti,amt){const b=g.mo;g.mo=clamp(g.mo+(ti===1?amt:-amt),-100,100);if(Math.abs(g.mo)>=45&&Math.abs(b)<45&&Math.sign(g.mo)===(ti===1?1:-1))g.moT=ti}
function moTick(){g.mo=g.mo*.985+(g.neutral?0:.15)}
/* penalties. On snaps the sim runs, flag() throws one now and then: false start, holding, offside, interference, roughing the passer.
   On plays you play, the field calls the false start, offside (a free play) and roughing (r.foul) and userPlay() enforces them; holding and
   interference are called there too. Settings can turn all of it off for the games you play (g.nopen). The last flag waits in g.flag for the screen. */
function flagOn(T,k,t,y,o){if(!(o&&o.no)){T.pen=(T.pen||0)+1;T.peny=(T.peny||0)+y}g.flag=Object.assign({k,t,y,ab:T.t.ab},o)}
/* half the distance to the goal line when the full yardage would be more than that */
const markD=(y,b=g.ball)=>Math.min(y,Math.floor((100-b)/2)),markO=y=>Math.min(y,Math.floor(g.ball/2));
/* a half can't end on a foul by the defense: there's always time for one more play */
function useClockD(s){useClock(g.q===2||g.q===4?Math.min(s,Math.max(0,(g.clock-1)/acc())):s)}
const setPens=v=>{if(g)g.nopen=!v},takeFlag=()=>{const f=g&&g.flag;if(f)g.flag=null;return f};
function flag(want){const o=off(),d=def(),x=want==='rgh'?.97:want?.1:R();let t,k,y,fd=false,on;
 if(x<.3){on=o;y=markO(5);t=want==='delay'?'Delay of game':'False start';k=want==='delay'?'delay':'fs'}else if(x<.62){on=o;y=markO(10);t='Holding';k='hold'}else if(x<.79){on=d;y=markD(5);t='Offside';k='off'}
 else{on=d;fd=true;if(x<.95){y=Math.min(15,99-g.ball);t='Pass interference';k='pi'}else{y=markD(15);t='Roughing the passer';k='rgh'}}
 flagOn(on,k,t,y);
 if(on===o){g.ball-=y;g.togo=Math.min(99,g.togo+y)}else{g.ball+=y;if(fd||y>=g.togo){o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball)}else g.togo-=y}
 add(`FLAG: ${t}, ${on.t.ab}. ${y} yards${fd?', automatic first down':on===o?', replay the down':''}.`,'info');if(on===d)useClockD(5);else useClock(5)}
/* fouls on a play you played. Returns true when the penalty wipes the play out */
function enforce(r,pre){const o=off(),d=def(),y=Math.round(r.y||0),good=r.kind==='pass'||r.kind==='run',td=good&&g.ball+y>=100;
 if(r.kind==='pen'){if(g.nopen)return true;const n=markO(5);flagOn(o,'fs','False start',n,{said:1});g.ball-=n;g.togo=Math.min(99,g.togo+n);add(`${pre} · FLAG: False start, ${o.t.ab}. ${n} yards, replay the down.`,'info');return true}
 const F=r.foul;r.foul=null;if(F)r.free=1;if(!F||g.nopen||g.ot)return false;
 const rgh=F==='rgh',t=rgh?'Roughing the passer':'Offside';
 /* the coach takes whichever is better: the play, or the penalty */
 if(td||(!rgh&&good&&(y>=g.togo||(y>=8&&g.down<3)))){flagOn(d,F,t,0,{said:1,no:1});r.text+=` ${t} on ${d.t.ab}, declined.`;return false}
 if(rgh&&r.kind==='pass'&&y>0){/* the catch counts, and 15 more on the end of it */r.tack=markD(15,g.ball+y);flagOn(d,F,t,r.tack,{said:1});r.text+=` FLAG: roughing the passer on ${d.t.ab}, ${r.tack} more yards and a first down.`;return false}
 const n=markD(rgh?15:5),fd=rgh||n>=g.togo;flagOn(d,F,t,n,{said:1});g.ball+=n;if(fd){o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball)}else g.togo-=n;
 add(`${pre} · ${r.text} FLAG: ${t.toLowerCase()} on ${d.t.ab}. ${r.kind==='int'||r.kind==='fumble'?'The turnover doesn\'t count. ':''}${n} yards${rgh?', automatic first down':fd?' and a first down':', replay the down'}.`,'info');useClockD(6);return true}
const KEYS=['cmp','att','py','ptd','int','car','ry','rtd','rec','recy','rtd2','tk','sk','dint','fgm','fga','lng','xpm','xpa','pnt','pyd','kry','krtd'];
const P=(team,name,pos)=>{let q=team.pl[name];if(!q){q=team.pl[name]={pos};for(const k of KEYS)q[k]=0}return q};
/* defense: who makes the tackle, sack or pick. Better players get credited (and matter) more */
const DPOS={DE1:'DE',DE2:'DE',DT1:'DT',DT2:'DT',LB1:'LB',LB2:'LB',CB1:'CB',CB2:'CB',NB:'CB',S1:'S',S2:'S'};
const TK_RUN={LB1:16,LB2:14,S1:10,S2:10,DT1:8,DT2:8,DE1:7,DE2:7,CB1:3,CB2:3,NB:2},TK_PASS={CB1:14,CB2:14,NB:10,S1:16,S2:16,LB1:13,LB2:10},
 SKW={DE1:22,DE2:22,DT1:12,DT2:12,LB1:13,LB2:13,S1:4,NB:4},INTW={CB1:21,CB2:21,NB:12,S1:17,S2:17,LB1:7,LB2:5};
const ovr=(t,p)=>{const r=roster(t)[p];return r&&r.o?r.o:72};
function credit(team,W,dv=22){const ws=[];let tot=0;for(const [p,w] of Object.entries(W)){const v=w*Math.exp((ovr(team.t,p)-72)/dv);ws.push([p,v]);tot+=v}
 let x=R()*tot;for(const [p,v] of ws){x-=v;if(x<=0)return p}return ws[ws.length-1][0]}
function dstat(W,k){if(k==='tk'&&R()<.3)return null;const d=def(),p=credit(d,W,k==='sk'?40:k==='dint'?34:28)/* a wider spread for tackles and picks keeps the best player from hoarding them */,q=P(d,nm(d.t,p),DPOS[p]);q[k]++;return p}
/* mid-game injuries: a starter goes down, his backup comes in, and he misses time after the game */
function injuryCheck(){if(R()>.0026||g.ot)return;const ti=R()<.5?0:1,T=g.T[ti],ro=T.t.roster,ks=Object.keys(ro).filter(k=>!/^(K|P|OL\d)$/.test(k)/* linemen get their own roll in Dynasty */&&ro[k].name!=='Walk-on Player'&&!ro[k].out&&!ro[k].nohurt);if(!ks.length)return;
 const IW={RB:1.5,RB2:.8,LB1:1.4,LB2:1.4,S1:1.2,S2:1.2,TE:1.2,QB:.8},wt=k=>(IW[k]||1)*(ro[k].fr?1.6:1);let x=R()*ks.reduce((a,k)=>a+wt(k),0),k=ks[ks.length-1];for(const q of ks){x-=wt(q);if(x<=0){k=q;break}}const p=ro[k],b=p.b||{name:'Walk-on Player',num:0,o:60};g.inj.push({ti,name:p.name,pos:k});ro[k]={...b,out:1};
 add(`INJURY: ${p.name} (${T.t.ab}) is down and won't return. ${b.name} comes in.`,'to')}
/* clock management */
function kneel(){const o=off(),pre=ddText();add(`${pre} · ${sh(nm(o.t,'QB'))} takes a knee.`);advance(g.ball>1?-1:0,40)}/* at your own 1 he goes down in front of the goal line: no safety */
function spike(){const o=off(),pre=ddText();o.att++;P(o,nm(o.t,'QB'),'QB').att++;add(`${pre} · ${sh(nm(o.t,'QB'))} spikes it to stop the clock.`);g.lastRun=0;advance(0,3)}
/* fakes: you call it, the sim decides. A real gamble */
function fake(kind){const o=off(),d=def(),pre=ddText(),e=edge(),p=clamp((kind==='punt'?.42:.38)-g.togo*.035+e*.05,.12,.62);
 if(R()<p){const y=Math.min(100-g.ball,g.togo+Math.round(Math.max(0,norm(5,8))));
  add(`${pre} · FAKE ${kind==='punt'?'PUNT':'FIELD GOAL'}! ${sh(nm(o.t,kind==='punt'?'P':'K'))} ${kind==='punt'?'runs':'flips it'} for ${yds(y)}. It works!`,'td');advance(y,8)}
 else{const y=Math.round(rand(-3,Math.max(0,g.togo-1)));swing(1-g.poss,16);add(`${pre} · Fake ${kind==='punt'?'punt':'field goal'}... ${d.t.ab} sniffs it out. Turnover on downs.`,'to');g.ball=clamp(g.ball+y,1,99);change(100-g.ball);useClock(8)}}
function cpuKneel(){if(g.ot||g.kick)return false;const diff=off().pts-def().pts,dTO=g.tos[1-g.poss];
 if(g.q===4&&diff>0&&g.clock<=(5-g.down)*40*acc()-(dTO*35*acc()))return true;
 if(g.q===2&&diff>0&&g.clock<=25*acc()&&g.ball<55)return true;return false}/* only a team with the lead runs out the half */
/* weather effects */
const WX={clear:{n:'Clear'},heat:{n:'Hot'},rain:{n:'Rain',cmp:-.03,fum:.006,fg:-.05},snow:{n:'Snow',cmp:-.05,fum:.008,run:-.3,fg:-.09,big:-.01},wind:{n:'Windy',cmp:-.02,big:-.025,fg:-.12,punt:-5}};
const wx=()=>WX[g.wx]||WX.clear;
/* archetypes change what happens on the field */
const arc=(t,p)=>{const r=roster(t)[p];return r&&r.a||''};
const TGB={'Deep threat':{big:.04},'Possession':{cmp:.03},'Route technician':{cmp:.02,big:.01},'Vertical threat':{big:.03,cmp:-.01},'Receiving back':{cmp:.02}};
/* weather can change at the quarter breaks */
function wxShift(){if(g.indoor||R()>.22)return;const w=g.wx,cold=g.cold;const nx=w==='clear'?(R()<.6?'rain':'wind'):w==='rain'?(cold&&R()<.5?'snow':'clear'):w==='snow'?(R()<.5?'clear':'snow'):w==='wind'?'clear':w;
 if(nx!==w){g.wx=nx;add(`Weather update: ${WX[nx].n.toLowerCase()==='clear'?'skies are clearing':WX[nx].n.toLowerCase()+' rolling in'}.`,'info')}}
/* team-level defensive talent: the best pass rusher and the coverage group */
/* each position does its own job. How far a player (or a unit) is above or below what his team's overall number says, in tens of points,
   so a great line cuts sacks and opens holes without making good teams better across the board. OFFS = a typical starter against his team's number */
const OFFS={QB:.8,RB:.7,RB2:-5.2,WR1:3.7,WR2:-1,SL:-4.1,TE:.3},OLS=['OL1','OL2','OL3','OL4','OL5'];
const lift=v=>clamp(v/10,-2.2,2.2);
function unit(t,ks,base,off=0){const ro=roster(t);let s=0;for(const k of ks){const p=ro[k];if(!p||!p.o)return 0;s+=p.o}return lift(s/ks.length-base-off)}
const one=(t,k)=>unit(t,[k],t.o,OFFS[k]||0);
function dq(t){const ro=roster(t),o=p=>ro[p]&&ro[p].o?ro[p].o:72;return {pr:Math.max(o('DE1'),o('DE2'),o('DT1')-6),cov:o('CB1')*.23+o('CB2')*.23+o('NB')*.12+o('S1')*.21+o('S2')*.21+.6}}
function spot(){const b=g.ball;return b===50?'the 50':b<50?`${off().t.ab} ${b}`:`${def().t.ab} ${100-b}`}
function ddText(){return `${['','1st','2nd','3rd','4th'][g.down]} & ${g.ball+g.togo>=100?'Goal':g.togo} at ${spot()}`}
function add(text,kind='play'){g.log.push({text,kind,q:g.q,ot:g.ot,clock:g.clock,team:g.poss});
 if(g.drive&&kind!=='info'&&kind!=='final'&&g.poss===g.drive.team)g.drive.plays++}
/* drive tracker: starts whenever a team gets the ball */
function newDrive(){g.drive={team:g.poss,start:g.ball,plays:0,q:g.q,clock:g.clock,ot:g.ot}}
let flashed=-1;
function scoreFor(i,n){g.T[i].pts+=n;g.T[i].qs[g.ot?4:g.q-1]+=n;flashed=i}
/* accelerated clock: short quarters run the clock slower per play, so games keep a realistic number of snaps */
const acc=()=>g.qlen>=900?1:Math.pow(g.qlen/900,.75);
function useClock(s){if(g.ot||g.over)return;const r=Math.round(s*acc());g.lastRun=Math.max(0,r-Math.round(6*acc()));g.clock-=r;if(g.clock<=0){g.clock=0;g.lastRun=0;endQuarter()}}
function timeout(i){if(g.ot||g.over||g.tos[i]<=0||g.kick)return false;g.tos[i]--;g.clock=Math.min(g.qlen,g.clock+g.lastRun);g.lastRun=0;add(`Timeout, ${g.T[i].t.n}. ${g.tos[i]} left this half.`,'info');return true}
function cpuTimeouts(){if(g.ot||g.kick||!(g.q===2||g.q===4)||g.clock>110)return;const d=1-g.poss;if(g.user===d)return;
 const diff=g.T[d].pts-g.T[g.poss].pts;if((g.q===4&&diff<0&&diff>=-16)||(g.q===2&&g.ball<60&&R()<.5))timeout(d)}
/* start in the middle of a game (quick challenges): qs = [away, home] points by quarter, ot = overtime about to start */
function situation(o){o.qs.forEach((q,i)=>{const T=g.T[i];T.qs=[...q,0];T.pts=q.reduce((a,b)=>a+b,0)});
 g.log.length=0;g.kick=false;g.half=true;g.q=o.q;g.clock=o.clock;g.tos=o.tos.slice();add(o.text,'info');
 if(o.ot){g.clock=0;g.ot=1;g.otPoss=0;g.otFirst=o.poss;startOT();return}
 g.poss=o.poss;g.ball=o.ball;g.down=o.down;g.togo=Math.min(o.togo,100-o.ball);newDrive()}
function endQuarter(){
 if(g.q<4){add(g.q===2?'Halftime.':`End of the ${['','1st','2nd','3rd'][g.q]} quarter.`,'info');g.q++;g.clock=g.qlen;
  if(g.q===3){g.kick=true;g.kickTo=1-g.first;g.tos=[3,3]}wxShift()}
 else if(g.T[0].pts!==g.T[1].pts)endGame();
 else{add('End of regulation. We are going to overtime!','info');g.ot=1;g.otPoss=0;g.otFirst=R()<.5?0:1;g.kick=false;startOT()}
}
function startOT(){g.poss=g.otPoss===0?g.otFirst:1-g.otFirst;g.ball=75;g.down=1;g.togo=10;newDrive();
 add(g.ot>=3?`Overtime ${g.ot}: ${off().t.ab} two-point attempt.`:`Overtime ${g.ot}: ${off().t.ab} ball at the ${def().t.ab} 25.`,'info')}
function endOTPoss(){g.otPoss++;if(g.otPoss===2){if(g.T[0].pts!==g.T[1].pts)return endGame();g.ot++;g.otPoss=0}startOT()}
function endGame(){g.over=true;const [a,h]=g.T;const w=a.pts>h.pts?a:h,l=w===a?h:a;
 add(`FINAL${g.ot?' ('+(g.ot>1?g.ot+'OT':'OT')+')':''}: ${w.t.n} ${w.pts}, ${l.t.n} ${l.pts}`,'final')}
function change(nb){if(g.ot)return endOTPoss();g.poss=1-g.poss;g.ball=clamp(Math.round(nb),1,99);g.down=1;g.togo=Math.min(10,100-g.ball);newDrive()}
/* an interception or a lost fumble. nb = where the defense takes over, from its own goal line: at 0 or behind it's a touchback at the 20.
   dtd = the defense fell on the ball in the offense's end zone: a touchdown (which ends an overtime game on the spot) */
function takeaway(nb,dtd){if(!dtd)return change(nb<=0?20:nb);
 if(g.ot){scoreFor(1-g.poss,6);g.poss=1-g.poss;add(`TOUCHDOWN ${off().t.n.toUpperCase()}!`,'td');return endGame()}
 g.poss=1-g.poss;g.ball=100;g.down=1;g.togo=10;newDrive();touchdown()}

function kickoff(onside){
 g.poss=g.kickTo;g.kick=false;const kt=def(),k=kt.t.ab,rt=off(),rn=nm(rt.t,R()<.5?'SL':'RB2');
 /* CPU onside kick when trailing late */
 const trail=kt.pts-rt.pts;if(onside==null)onside=g.user!==1-g.poss&&g.q===4&&g.clock<240&&trail<0&&trail>=-16;
 if(onside){const ok=R()<.12;
  if(ok){g.poss=1-g.poss;g.ball=Math.round(rand(44,49));add(`${k} onside kick... RECOVERED by ${k}!`,'td');useClock(4)}
  else{g.ball=Math.round(rand(50,56));add(`${k} onside kick, recovered by ${rt.t.ab} at the ${spot()}.`,'info');useClock(4)}
  g.down=1;g.togo=10;newDrive();return}
 if(R()<.6){g.ball=25;add(`${k} kicks off. Touchback.`,'info')}
 else if(retPlay&&g.user===g.poss){g.pendRet={kind:'ko',catchY:Math.round(rand(0,6)),kr:rn,krPos:'KR',k};return}
 else{let y=Math.round(clamp(norm(24,8),8,60));const r=P(rt,rn,'KR');
  if(R()<.007){r.kry+=100;r.krtd++;add(`${k} kicks off. ${sh(rn)} takes it ALL THE WAY BACK for a touchdown!`,'td');g.ball=100;g.down=1;g.togo=10;newDrive();useClock(12);return touchdown()}
  r.kry+=y;g.ball=y;add(`${k} kicks off, ${sh(rn)} returns it to the ${spot()}.`,'info');useClock(6)}
 g.down=1;g.togo=10;newDrive();
}
function tryConv(two){
 const o=off();
 if(two){const ok=R()<.45+.05*edge();if(ok)scoreFor(g.poss,2);add(`Two-point try ${ok?'is GOOD':'fails'}.`,ok?'td':'to')}
 else{const ok=R()<.965;const kq=P(o,nm(o.t,'K'),'K');kq.xpa++;if(ok){kq.xpm++;scoreFor(g.poss,1)}add(`${sh(nm(o.t,'K'))} extra point ${ok?'is good':'is NO GOOD'}.`,ok?'play':'to')}
}
function touchdown(){
 scoreFor(g.poss,6);swing(g.poss,18);add(`TOUCHDOWN ${off().t.n.toUpperCase()}!`,'td');
 if(g.user===g.poss&&g.ot<3){g.conv=true;return}
 convert(autoTwo());
}
function autoTwo(){const diff=off().pts-def().pts;return g.ot>=2||(g.q===4&&g.clock<480&&[-2,1,5,-5,-10].includes(diff))}
function convert(two){g.conv=false;if(g.ot>=2)two=true;tryConv(two);if(g.ot)endOTPoss();else{g.kick=true;g.kickTo=1-g.poss}}
const fgPct=dist=>clamp(1.06-(dist-17)*.0125+(g?((ovr(off().t,'K')-72.5)*.0045+(dist>39?(wx().fg||0):(wx().fg||0)*.4)):0),.2,.99);
function fieldGoal(dist,pre,made){
 const o=off(),ok=made==null?R()<fgPct(dist):made,kq=P(o,nm(o.t,'K'),'K');kq.fga++;
 if(ok){kq.fgm++;kq.lng=Math.max(kq.lng,dist);scoreFor(g.poss,3);swing(g.poss,6);add(`${pre} · ${sh(nm(o.t,'K'))} ${dist}-yard field goal is GOOD.`,'fg');if(g.ot)endOTPoss();else{g.kick=true;g.kickTo=1-g.poss}}
 else if(made==null&&!g.ot&&R()<.13){kq.fga--;return blockKick('fg',pre)}
 else{swing(1-g.poss,10);add(`${pre} · ${sh(nm(o.t,'K'))} ${dist}-yard field goal is NO GOOD.`,'to');change(Math.max(20,100-(g.ball-7)))}
 useClock(5);
}
/* a blocked kick: the other side falls on it behind the line, and now and then runs it in */
function blockKick(kind,pre){pre=pre||ddText();const o=off(),d=def(),who=nm(d.t,R()<.5?'DE1':R()<.5?'LB1':'S1');swing(1-g.poss,22);if(kind==='fg'){P(o,nm(o.t,'K'),'K').fga++}
 const at=g.ball-Math.round(rand(3,kind==='fg'?8:13)),t=`${pre} · ${sh(nm(o.t,kind==='fg'?'K':'P'))} ${kind==='fg'?`${117-g.ball}-yard field goal`:'punt'} is BLOCKED by ${sh(who)}!`;
 if(!g.ot&&(at<=0||R()<.16)){add(`${t} ${d.t.ab} runs it in!`,'to');g.poss=1-g.poss;g.ball=100;g.down=1;g.togo=10;newDrive();useClock(8);return touchdown()}
 add(`${t} ${d.t.ab} ball.`,'to');change(100-at);useClock(6)}
/* going for a block has a price: jump early and it's offside, hit the kicker and it's 15 yards and a first down */
function kickFoul(k){const o=off(),d=def(),r=k==='rk',n=markD(r?15:5),fd=r||n>=g.togo;flagOn(d,r?'rk':'off',r?'Roughing the kicker':'Offside',n,{said:1});add(`${ddText()} · FLAG: ${r?'roughing the kicker':'offside'} on ${d.t.ab}. ${n} yards${fd?' and a first down':', still 4th down'}.`,'info');g.ball+=n;if(fd){o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball)}else g.togo-=n;useClockD(5)}
/* look ahead at the other team's fourth-down call, so you can answer it; the next snap uses the same call */
function peek4(){if(!g||g.over||g.kick||g.conv||g.pendRet||g.user===null||g.poss===g.user||g.down!==4||g.ot>=3)return null;const k=[g.q,g.clock,g.ball,g.togo].join(':');if(!g.c4x||g.c4x.k!==k)g.c4x={k,c:fourthCall()};return g.c4x.c}
/* worth asking about: field goals, and punts from deep or when you need the ball back */
function blockChance(){const c=peek4();return g&&!g.rtg&&(c==='fg'||c==='punt'&&(g.ball<=30||g.q===4&&g.T[g.user].pts<g.T[1-g.user].pts))?c:null}
/* the same decision without playing it (Quick Call) */
function rushKick(kind){const x=R();if(x<.07)return kickFoul('off');if(x<.12)return kickFoul('rk');if(x<(kind==='fg'?.2:.21))return blockKick(kind);doFourth(kind,null,{fc:1})}
function punt(pre,d0,x={}){
 if(d0==null&&!x.fc&&!g.ot&&R()<.005)return blockKick('punt',pre);
 if(g.drive&&g.drive.team===g.poss&&g.drive.plays<=3)swing(1-g.poss,10);/* three and out */
 const o=off(),dist=d0!=null?Math.round(d0):Math.round(clamp(norm(44.5+(ovr(o.t,'P')-75)*.25+(wx().punt||0),6),25,64)),land=g.ball+dist;let nb,t;
 const pq=P(o,nm(o.t,'P'),'P');pq.pnt++;pq.pyd+=dist;
 if(land>=100){nb=20;t=`${sh(nm(o.t,'P'))} punts into the end zone. Touchback.`}
 else if(x.oob||x.fc){nb=100-land;t=x.oob?`${sh(nm(o.t,'P'))} punts ${dist} yards, out of bounds${nb<=12?` at the ${nb}. Pinned deep!`:'. No return.'}`:`${sh(nm(o.t,'P'))} punts ${dist} yards, fair catch.`}
 else if(retPlay&&g.user===1-g.poss){g.pendRet={kind:'punt',catchY:100-land,kr:nm(def().t,'SL'),pre,dist,pn:nm(o.t,'P')};return}
 else if(R()<.008){const d=def(),rn=nm(d.t,'SL');P(d,rn,'KR').krtd++;add(`${pre} · ${sh(nm(o.t,'P'))} punts... ${sh(rn)} RETURNS IT FOR A TOUCHDOWN!`,'td');g.poss=1-g.poss;g.ball=100;newDrive();useClock(10);return touchdown()}
 else{const ret=Math.max(0,Math.round(norm(6,6)));nb=100-land+ret;t=`${sh(nm(o.t,'P'))} punts ${dist} yards, returned ${ret} yards.`}
 add(`${pre} · ${t}`,'play');change(nb);useClock(9);
}
const yds=y=>y===0?'no gain':y<0?`a loss of ${-y}`:`${y} yard${y===1?'':'s'}`;

/* Shared: move the ball y yards after a snap, handling TD, safety, first downs, turnover on downs */
function advance(y,secs){
 const o=off(),d=def();
 g.ball+=y;
 if(g.ball>=100){g.ball=100;touchdown();return useClock(secs)}
 if(g.ball<=0){scoreFor(1-g.poss,2);swing(1-g.poss,15);g.log.push({text:`SAFETY! ${d.t.n} gets two.`,kind:'td',q:g.q,ot:g.ot,clock:g.clock,team:1-g.poss});g.kick=true;g.kickTo=1-g.poss;return useClock(secs)}
 if(y>=20)swing(g.poss,8);
 if(y>=g.togo){o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball)}
 else{g.down++;g.togo-=y;if(g.down>4){swing(1-g.poss,18);add(`Turnover on downs. ${d.t.ab} takes over.`,'to');change(100-g.ball);return useClock(secs)}}
 useClock(secs);
}

/* Defensive calls the user can make while the CPU has the ball */
const DC={zone:{n:'Zone',cmp:.04,big:-.04,sack:0,run:0,int:0},man:{n:'Man',cmp:-.05,big:.03,sack:.005,run:.2,int:.004},blitz:{n:'Blitz',cmp:-.04,big:.06,sack:.06,run:-.6,int:.008},
 run:{n:'Stop the run',cmp:.03,big:.03,sack:0,run:-1.7,int:0},prevent:{n:'Prevent',cmp:.08,big:-.08,sack:-.02,run:.9,int:.004}};
/* Defensive formations: who you put on the field. They stack on top of the call (zone, man, blitz...).
   box = run defenders, cov = cover men beyond the two safeties */
const DF={f43:{n:'4-3',d:'Seven in the box',box:7,cov:2,run:-.35,cmp:.005,big:0,sack:0,int:0},
 f34:{n:'3-4',d:'Linebackers can rush',box:7,cov:2,run:-.2,cmp:0,big:.008,sack:.008,int:0},
 nickel:{n:'Nickel',d:'Five DBs, the usual',box:6,cov:3,run:0,cmp:0,big:0,sack:0,int:0},
 dime:{n:'Dime',d:'Six DBs vs the pass',box:5,cov:4,run:.8,cmp:-.01,big:-.012,sack:-.004,int:.002},
 gl:{n:'Goal line',d:'Everyone up front',box:9,cov:1,run:-1.4,cmp:.06,big:.05,sack:.004,int:0}};
/* the other team's personnel for this snap: how many receivers they put out, and how often they throw from it */
const PERS={heavy:{n:'Heavy',d:'2 TE, 2 backs',wide:1,pass:-.2},base:{n:'Base',d:'2 TE, 1 back',wide:2,pass:-.07},
 spread:{n:'Spread',d:'3 WR, 1 TE',wide:3,pass:.03},empty:{n:'Empty',d:'5 wide, no back',wide:5,pass:.22}};
/* picked once per snap (the key changes every play) so the sheet and the snap agree */
const SB={air:{cmp:-.012},spread:{cmp:-.004},power:{run:.12,cmp:.004},option:{run:.3,cmp:.005,big:.008}};
function persNow(){const k=[g.poss,g.ball,g.down,g.togo,g.q,Math.round(g.clock)].join('|');if(g.persK===k&&g.pers)return g.pers;
 const w=g.ball>=97||g.togo<=1?{heavy:.5,base:.3,spread:.2}:g.togo<=2?{heavy:.3,base:.35,spread:.35}:g.down===3&&g.togo>=7?{spread:.55,empty:.4,base:.05}:{spread:.6,base:.22,heavy:.08,empty:.1};
 /* their offensive coordinator's style: an air raid lives in 4 and 5 wide, a power team in heavy sets */
 const ln=off().t.lean||0;if(ln>=.08){w.empty=(w.empty||0)+.12;if(w.heavy)w.heavy*=.4}else if(ln<=-.08){w.heavy=(w.heavy||0)+.12;w.base=(w.base||0)+.1;if(w.empty)w.empty*=.3}
 const tot=Object.values(w).reduce((a,b)=>a+b,0);let x=R()*tot,c='spread';for(const [k2,v] of Object.entries(w)){x-=v;if(x<=0){c=k2;break}}g.pers=c;g.persK=k;return c}
/* formation vs personnel: more receivers than cover men and a linebacker is on a receiver; more cover men than receivers and the box is light */
function matchup(f,p){const F=DF[f],P=PERS[p];if(!F||!P)return {cmp:0,big:0,run:0,gap:0};const gap=P.wide-F.cov;
 return gap>0?{cmp:.03*gap,big:.015*gap,run:0,gap}:gap<0?{cmp:-.012*-gap,big:-.006*-gap,run:.45*-gap,gap}:{cmp:0,big:0,run:0,gap}}
/* fourth down: the head coach's call (go for it, kick, punt, or a rare fake). The CPU uses it every time,
   and in Road to Glory it makes the call for your offense too */
function fourthCall(){const o=off(),d=def(),diff=o.pts-d.pts,fg=117-g.ball;
 let go=g.togo<=2&&g.ball>=45&&g.ball<75&&R()<.55;
 if(!g.ot&&g.q===4&&g.clock<360&&diff<0&&(diff<-3||fg>53))go=true;
 if(g.ot&&g.otPoss===1&&diff<-3)go=true;
 if(g.ot&&fg>55)go=true;
 if(go)return 'go';
 if(!g.ot&&g.q>=3&&diff<0&&g.togo<=4&&R()<.04)return fg<=54?'fakefg':'fakep';
 return fg<=54?'fg':'punt'}
function doFourth(c,pre,x){pre=pre||ddText();const fg=117-g.ball;if(c==='fakefg')return fake('fg');if(c==='fakep')return fake('punt');return c==='fg'?fieldGoal(fg,pre):punt(pre,null,x)}
/* a new quarterback comes in for one side (garbage time or an injury); the stats follow the name */
function subQB(ti,p){const ro=g.T[ti].t.roster;if(!ro||!ro.QB||ro.QB.name===p.name)return false;ro.QB={...p,b:null};g.T[ti].sub=1;return true}
/* CPU-simmed snap */
/* gone: any play that already broke loose can go the distance, for either team in any game (yours, theirs, simmed around the country).
   Tuned so an 80+ yard play comes about once every six games; the base chance of a big gain is a touch lower to pay for it, so yards and points stay where they were */
const DEEP=['verts','posts','pashot','flea','hbpass','oz','toss','reverse'];
function gone(k,y,id){const left=100-g.ball;return y>=14&&left>y&&R()<(k==='pass'?HP:HR)*Math.min(1.5,Math.pow(left/80,3))*(DEEP.includes(id)?1.7:1)?left:y}
const HP=.077,HR=.155;
/* ---------- accept or decline (g.ask: games you're in, Settings > Flags) ----------
   A foul during the play is decided before the snap. The play runs, we keep both worlds (the play as it stands, and the penalty instead),
   and the side that was fouled takes the one it likes. When that's you, both wait in g.pend until you pick. */
const cp=o=>JSON.parse(JSON.stringify(o));
function save(){const c={g:{...g,tos:g.tos.slice(),drive:g.drive&&{...g.drive},inj:g.inj.slice()},log:g.log.slice(),fl:flashed,T:g.T.map(t=>({t,o:{...t,qs:t.qs.slice(),pl:cp(t.pl)},ro:{...t.t.roster}}))};return c}
function load(c){const L=g.log;for(const k in g)if(!(k in c.g))delete g[k];Object.assign(g,c.g,{log:L,tos:c.g.tos.slice(),drive:c.g.drive&&{...c.g.drive},inj:c.g.inj.slice()});L.length=0;for(const l of c.log)L.push(l);flashed=c.fl;
 for(const {t,o,ro} of c.T){for(const k in t)if(!(k in o))delete t[k];Object.assign(t,o,{qs:o.qs.slice(),pl:cp(o.pl)});if(t.t.roster)Object.assign(t.t.roster,ro)}}
/* roughly how many points a spot is worth to side i */
function worth(i){let v=(g.T[i].pts-g.T[1-i].pts);if(g.over)return Math.sign(v)*60+v;if(g.conv)return v+(g.poss===i?.95:-.95);if(g.kick)return v+(g.kickTo===i?1:-1);
 const b=g.ball,fd=-1.1+b*.068;let x=g.down===1?fd:g.down<4?fd-(g.down-1)*(.18+.085*Math.min(g.togo,14)):b>=65?Math.max(1.6,fd-2.6):-(-1.1+Math.min(80,100-Math.min(88,b+40))*.068);return v+(g.poss===i?x:-x)}
const FOUL={hold:['Holding',10],off:['Offside',5],pi:['Pass interference',15]};
function foulOn(k,x={}){const o=off(),d=def(),pre=ddText(),t=FOUL[k][0],on=k==='hold'?o:d;let n=k==='hold'?markO(10):k==='off'?markD(5):Math.max(1,Math.min(15,x.air||15,99-g.ball));flagOn(on,k,t,n,{said:x.said});const fd=k==='pi'||k==='off'&&n>=g.togo;
 if(k==='hold'){g.ball-=n;g.togo=Math.min(99,g.togo+n)}else{g.ball+=n;if(fd){o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball)}else g.togo-=n}
 g.log.push({text:`${pre} · ${x.text?x.text+' ':''}FLAG: ${t.toLowerCase()} on ${on.t.ab}. ${n} yards${k==='pi'?' and a first down':fd?' and a first down':', replay the down'}.`,kind:'info',q:g.q,ot:g.ot,clock:g.clock,team:g.poss});on===d?useClockD(5):useClock(5)}
const nowIs=()=>g.over?'the game is over':g.conv||g.kick?`the score stands, ${g.T[0].t.ab} ${g.T[0].pts}, ${g.T[1].t.ab} ${g.T[1].pts}`:`${off().t.ab} ball, ${ddText()}`;
function settle(k,pre,x={}){const p=pre.g.poss,i=k==='hold'?1-p:p,on=g.T[k==='hold'?p:1-p].t.ab,A=save(),va=worth(i),ta=nowIs(),n0=pre.log.length;load(pre);foulOn(k,x);const vb=worth(i),tb=nowIs(),B=save(),oops=A.g.over!==B.g.over;
 const done=yes=>{load(yes?B:A);if(!yes){g.flag={k,t:FOUL[k][0],y:0,ab:on,no:1,said:x.said};const l=g.log.slice(n0).find(l=>/ · /.test(l.text));if(l){const j=g.log.indexOf(l);g.log[j]={...l,text:`${l.text} ${FOUL[k][0]} on ${on}, declined.`}}}};
 /* no need to ask when one answer is silly: a turnover wiped out, or a score taken off the board */
 if(i!==g.user||oops||Math.abs(va-vb)>=3.2)return done(vb>va);
 load(A);g.flag=null;g.pend={k,t:FOUL[k][0],on,best:vb>va,yes:tb,no:ta,at:n0,n:B.g.flag?B.g.flag.y:0,done}}
function answer(yes){const p=g&&g.pend;if(!p)return;p.done(yes==null?p.best:yes);g.pend=null}
function play(opt){
 const mineC=g.user!==null&&g.ask&&!g.nopen&&!g.ot;if(!mineC||g.down===4&&!(opt&&opt.go)||cpuKneel()&&g.poss!==g.user)return play0(opt);
 const o2={...(opt||{}),nf:1};if(R()>=.055)return play0(o2);
 const x=R();if(x<.3)return flag(x<.08&&g.down>=2?'delay':'fs');if(x>=.9)return flag('rgh');const pre=save();let k=x<.64?'hold':x<.78?'off':'pi';play0(o2);
 if(k==='pi'&&!/incomplete/.test(((g.log[pre.log.length]||{}).text)||''))k='hold';settle(k,pre,{air:Math.round(rand(6,22))})}
function play0(opt){
 const o=off(),d=def(),e=edge(),pre=ddText(),diff=o.pts-d.pts,QB=nm(o.t,'QB');d.dq=dq(d.t);/* a starter who went out hurt counts */
 const ol=unit(o.t,OLS,o.t.o,-1.4),dl=unit(d.t,['DE1','DT1','DT2','DE2'],d.t.d,-.4),dt=unit(d.t,['DT1','DT2'],d.t.d,-.9),lb=unit(d.t,['LB1','LB2'],d.t.d,.2),sf=unit(d.t,['S1','S2'],d.t.d,.2),qs=one(o.t,'QB');
 const uD=g.user!==null&&g.poss!==g.user&&!!DC[g.dcall],m0=uD?{...DC[g.dcall]}:{cmp:0,big:0,sack:0,run:0,int:0},W=wx(),bias=(opt&&opt.bias)||{};
 /* your formation and how it matches their personnel */
 const pp=uD?persNow():null;if(uD&&DF[g.dform]){const F=DF[g.dform],mu=matchup(g.dform,pp);for(const k of ['cmp','big','sack','run','int'])m0[k]+=(F[k]||0)+(mu[k]||0)}
 if(uD&&!g.rtg){const w=wise();if(w&&w.k===g.dcall){const X=DCX[w.k];for(const k in X)m0[k]+=X[k]*w.l}}
 /* defense call, weather, the defense's best players and (coach mode) the play you called */
 const m={cmp:m0.cmp+(W.cmp||0)-(d.dq.cov-74)*.002+(bias.cmp||0),big:m0.big+(W.big||0)+(bias.big||0),sack:m0.sack+(d.dq.pr-75)*.0012+(bias.sack||0),run:m0.run+(W.run||0)+(bias.run||0),int:m0.int+(d.dq.cov-74)*.0005+(bias.int||0)};
 /* the defensive coordinator's style: blitzing gets more sacks and gives up more big plays */
 if(d.t.dsty==='blitz'){m.sack+=.007;m.big+=.01}else if(d.t.dsty==='soft'){m.big-=.01;m.cmp+=.012;m.sack-=.003}
 for(const k of ['DE1','DE2']){const a=arc(d.t,k);if(a==='Speed rusher')m.sack+=.006;else if(a==='Power rusher')m.run-=.12}
 for(const k of ['CB1','CB2']){const a=arc(d.t,k);if(a==='Man to man')m.cmp-=.012;else if(a==='Zone')m.int+=.0015}
 m.sack+=-.011*ol+.008*dl;m.cmp+=.006*ol-.005*lb+.01*qs;m.big+=.006*qs-.009*sf;m.run+=.24*ol-.1*dl-.16*dt-.17*lb;
 const qa=arc(o.t,'QB');if(qa==='Pocket passer')m.cmp+=.015;else if(qa==='Field general')m.sack-=.004;
 /* the quarterback himself: a great one completes more, throws fewer picks, takes fewer sacks and makes bigger plays */
 const qd=Math.max(-2,Math.min(2.2,(ovr(o.t,'QB')-71)/10));
 if(g.ot>=3){const ok=R()<.46+.05*e;if(ok)scoreFor(g.poss,2);add(`${sh(QB)} two-point try ${ok?'is GOOD':'is stopped'}.`,ok?'td':'to');return endOTPoss()}
 if(g.down===4&&!(opt&&opt.go)){const px=g.c4x;g.c4x=null;const c=px&&px.k===[g.q,g.clock,g.ball,g.togo].join(':')?px.c:fourthCall();if(c!=='go')return doFourth(c,pre)}
 if(!g.ot&&!g.nopen&&!(opt&&opt.nf)&&R()<.055)return flag();
 if(cpuKneel()&&g.poss!==g.user)return kneel();
 let pass=.43;const force=opt&&opt.force;
 /* a team that lives in one kind of offense is good at it: running teams run it better and hit you over the top, so no style is just worse */
 if(!force){const S=SB[o.t.sty];if(S)for(const k in S)m[k]+=S[k]}
 if(g.togo<=2)pass=.28;else if(g.down===3&&g.togo>=6)pass=.76;
 if(!g.ot&&g.q===4&&g.clock<480){if(diff<0)pass=.72;else if(diff>0)pass=.28}
 if(pp)pass=Math.min(.95,Math.max(.08,pass+PERS[pp].pass));
 const hurry=!g.ot&&((g.q===2||g.q===4)&&g.clock<120||!!g.hurry&&g.poss===g.user);
 let y=0,txt,secs=rand(22,33.5)*(hurry?.45:1);
 if(force)pass=force==='pass'?1:0;
 const rz=g.ball>=80;
 if(!force&&o.t.lean)pass=Math.max(.1,Math.min(.92,pass+o.t.lean));
 if(R()<pass){
  const qb=P(o,QB,'QB');
  if(R()<.056-.01*e-.003*qd+m.sack*.8){y=-Math.round(rand(3,10));o.sk++;swing(1-g.poss,5);const sp=dstat(SKW,'sk');txt=`${sh(QB)} sacked by ${sh(nm(d.t,sp))} for a loss of ${-y}.`}
  else{
   o.att++;qb.att++;
   if(R()<Math.max(.005,.021-.004*e-.002*qd+m.int)){
    qb.int++;o.to++;swing(1-g.poss,22);const ry=Math.round(rand(0,25)),ip=dstat(INTW,'dint');
    const nb=100-(g.ball+Math.round(rand(8,22)))+ry,tb=nb<=0;
    add(`${pre} · ${sh(QB)} pass INTERCEPTED by ${sh(nm(d.t,ip))}${tb?' in the end zone. Touchback.':`, returned ${ry} yards.`}`,'to');
    takeaway(nb);useClock(secs);return;
   }
   const r=R(),tg=r<.31?'WR1':r<.54?'WR2':r<.71?'SL':r<.87?'TE':'RB',tb=TGB[arc(o.t,tg)]||{},ts=one(o.t,tg);
   if(R()<.635+.045*e+.014*qd+m.cmp+.016*ts+(tb.cmp||0)){
    const rn=nm(o.t,tg);
    y=Math.round(Math.max(1,norm(8.3+1.3*e+.3*qd+.3*ts+.25*qs,6.5)));if(R()<.089+.02*e+.007*qd+.01*ts+m.big+(tb.big||0))y+=Math.round(rand(12,47));y=gone('pass',y,opt&&opt.id);
    if(rz&&R()<.27+.03*e-.03*Math.max(0,qd-1))y=100-g.ball;/* star QBs still score a lot, just not 50 a year every year */
    y=Math.min(y,100-g.ball);if(g.ball+y<100)dstat(TK_PASS,'tk');
    const rc=P(o,rn,tg);rc.rec++;rc.recy+=y;o.cmp++;qb.cmp++;qb.py+=y;o.py+=y;
    txt=`${sh(QB)} pass complete to ${sh(rn)} for ${yds(y)}.`;
    if(g.ball+y>=100){qb.ptd++;rc.rtd2++}
   }else{txt=`${sh(QB)} pass incomplete${R()<.5?' downfield':''}.`;secs=6}
  }
 }else{
  /* carries are shared: the starting back, a backup and some QB runs (one back no longer gets every carry) */
  const qr=o.t.sty==='option'?.38:qa==='Dual threat'?.24:qa==='Pocket passer'?.07:.13,rr=R(),qbRun=force==='qbrun'||(force!=='run'&&rr<qr),b2=!qbRun&&rr<(o.t.sty==='option'?.7:.48)&&/* the option spreads the carries around */roster(o.t).RB2,rn=qbRun?QB:nm(o.t,b2?'RB2':'RB'),rp=P(o,rn,qbRun?'QB':'RB'),rs=qbRun?0:one(o.t,b2?'RB2':'RB');
  if(R()<.011+(W.fum||0)){o.to++;swing(1-g.poss,22);const nb=100-(g.ball+Math.round(rand(0,4)));add(`${pre} · ${sh(rn)} FUMBLES, recovered by ${d.t.ab}${nb<=0?' in the end zone. Touchback.':'!'}`,'to');takeaway(nb);useClock(secs);return}
  y=Math.round(norm(3.2+.55*e+m.run+.26*rs,3.6));if(R()<.047+.008*e+m.big*.6+.006*rs)y+=Math.round(rand(8,42));
  const ra=qbRun?'':arc(o.t,b2?'RB2':'RB');
  if(ra==='Elusive back'&&R()<.03)y+=Math.round(rand(8,30));
  y=gone('run',y,opt&&opt.id);
  if(rz&&g.ball>=90&&R()<.56+.04*e+(ra==='Power back'?.14:0))y=100-g.ball;
  y=clamp(y,-6,100-g.ball);if(g.ball+y<100)dstat(TK_RUN,'tk');rp.car++;rp.ry+=y;o.car++;o.ry+=y;
  txt=`${sh(rn)} ${R()<.5?'runs':'carries'} for ${yds(y)}.`;
  if(g.ball+y>=100)rp.rtd++;
 }
 add(`${pre} · ${txt}`);
 advance(y,secs);
}

/* Result of a snap the user played on the field.
   r = {kind:'pass'|'inc'|'run'|'sack'|'int'|'fumble', y, secs, text, passer, target, targetPos, carrier, carrierPos, newBall} */
function userPlay(r){
 if(r.kind!=='pen'&&r.foul!=='rgh'&&!g.nopen&&!g.ot&&g.ask){const F=r.foul==='off';r.foul=null;
  /* thrown away from inside the pocket with nobody near it and a rusher on you: the down is gone and so are the yards */
  if(!F&&r.gnd&&R()<.4){const o=off(),n=markO(10);flagOn(o,'gnd','Intentional grounding',n);add(`${ddText()} · ${r.text} FLAG: intentional grounding on ${o.t.ab}. ${n} yards and the down.`,'info');return advance(-n,r.secs)}
  const gd=(r.kind==='pass'||r.kind==='run')&&r.y>=4,k=F?'off':gd&&R()<.045?'hold':r.kind==='inc'&&!r.away&&R()<.06?'pi':null;
  if(k){const pre=save();userPlay0({...r,nf:1});return settle(k,pre,{text:r.text,air:r.air,said:F})}r.nf=1}
 userPlay0(r)}
function userPlay0(r){
 moTick();const o=off(),pre=ddText(),QB=r.passerPos?nm(o.t,r.passerPos):nm(o.t,'QB'),qb=P(o,QB,r.passerPos||'QB');
 if((r.kind==='pen'||r.foul)&&enforce(r,pre))return;
 const y=Math.round(clamp(r.y||0,-99,100-g.ball));
 const td=g.ball+y>=100;
 if(r.kind==='int'){o.att++;qb.att++;qb.int++;o.to++;swing(1-g.poss,22);dstat(INTW,'dint');add(`${pre} · ${r.text}`,'to');takeaway(r.newBall,r.dtd);useClock(r.secs);return}
 if(r.kind==='fumble'){o.to++;swing(1-g.poss,22);add(`${pre} · ${r.text}`,'to');takeaway(r.newBall,r.dtd);useClock(r.secs);return}
 if(r.kind==='inc'&&!r.away&&!g.ot&&!g.nopen&&!r.nf&&R()<.06){const d=def(),n=Math.min(15,99-g.ball);flagOn(d,'pi','Pass interference',n);add(`${pre} · ${r.text} FLAG: pass interference on ${d.t.ab}. ${n} yards and a first down.`,'info');g.ball+=n;o.fd++;g.down=1;g.togo=Math.min(10,100-g.ball);useClockD(5);return}
 if(r.kind==='inc'){o.att++;qb.att++;add(`${pre} · ${r.text}`);advance(0,r.secs);return}
 if(r.kind==='sack'){o.sk++;swing(1-g.poss,5);dstat(SKW,'sk');add(`${pre} · ${r.text}`);advance(y,r.secs);return}
 /* holding wipes the play out, so none of it goes in the stats. Never on a free play: the defense's flag was already declined */
 const hold=!td&&y>=8&&!r.tack&&!r.free&&!r.nf&&!g.ot&&!g.nopen&&(r.kind==='pass'||r.kind==='run')&&R()<.035;
 if(r.kind==='pass'&&!hold){
  const rc=P(o,r.target,r.targetPos);o.att++;qb.att++;o.cmp++;qb.cmp++;qb.py+=y;o.py+=y;rc.rec++;rc.recy+=y;
  if(td){qb.ptd++;rc.rtd2++}
 }
 if(hold){const n=markO(10);flagOn(o,'hold','Holding',n);add(`${pre} · ${r.text} FLAG: holding on ${o.t.ab}. The gain comes back, ${n}-yard penalty.`,'info');g.ball-=n;g.togo+=n;useClock(r.secs);return}
 if(r.kind==='run'){const rp=P(o,r.carrier,r.carrierPos);rp.car++;rp.ry+=y;o.car++;o.ry+=y;if(td)rp.rtd++}
 if(!td&&(r.kind==='run'||r.kind==='pass'))dstat(r.kind==='run'?TK_RUN:TK_PASS,'tk');
 injuryCheck();
 if(g.hurry&&g.poss===g.user&&!td)r.secs=Math.min(r.secs,14);
 add(`${pre} · ${r.text}`);
 if(r.tack){g.togo=Math.min(g.togo,y+r.tack);if((g.q===2||g.q===4)&&!g.ot)r.secs=Math.min(r.secs,Math.max(0,(g.clock-1)/acc()))}
 advance(y+(r.tack||0),r.secs);
}
/* ---------- playable returns ---------- */
let retPlay=false;
function setRetPlay(v){retPlay=!!v}
function retInfo(){const p=g.pendRet;if(!p)return null;const rt=p.kind==='ko'?g.poss:1-g.poss,ro=roster(g.T[rt].t);const pos=ro[p.kr]?p.kr:null,num=(Object.values(ro).find(x=>x.name===p.kr)||{}).num||0;
 return {kind:p.kind,catchY:p.catchY,off:{t:g.T[rt].t,home:rt===1},def:{t:g.T[1-rt].t,home:rt!==1},kr:{name:p.kr,num}}}
/* the sim's own return, used when you skip ahead */
function autoRet(){const p=g.pendRet;if(p.kind==='ko'){const y=Math.round(clamp(norm(24,8),8,60));return finishRet({kind:'ret',y:p.catchY+Math.max(0,y-p.catchY),gain:y,name:p.kr})}
 return finishRet({kind:'ret',y:Math.min(99,p.catchY+Math.max(0,Math.round(norm(6,6)))),name:p.kr})}
function finishRet(r){const p=g.pendRet;if(!p)return;g.pendRet=null;
 if(p.kind==='ko'){const rt=off(),kt=def(),q=P(rt,p.kr,'KR'),gain=Math.max(0,Math.round(r.y-p.catchY));
  if(r.kind==='fumble'){swing(1-g.poss,22);add(`${p.k} kicks off. ${sh(p.kr)} FUMBLES the return! ${kt.t.ab} recovers at the ${rt.t.ab} ${Math.round(r.y)}.`,'to');rt.to++;g.poss=1-g.poss;g.ball=clamp(100-Math.round(r.y),1,99);g.down=1;g.togo=Math.min(10,100-g.ball);newDrive();useClock(Math.round(r.secs||6));return}
  if(r.td){q.kry+=100-p.catchY;q.krtd++;add(`${p.k} kicks off. ${sh(p.kr)} takes it ALL THE WAY BACK for a touchdown!`,'td');g.ball=100;g.down=1;g.togo=10;newDrive();useClock(12);return touchdown()}
  q.kry+=gain;g.ball=clamp(Math.round(r.y),1,99);add(`${p.k} kicks off, ${sh(p.kr)} returns it ${gain} yards to the ${spot()}.`,'info');useClock(Math.round(r.secs||6));g.down=1;g.togo=10;newDrive();return}
 const o=off(),d=def(),pt=`${p.pre} · ${sh(p.pn)} punts ${p.dist} yards`,gain=Math.max(0,Math.round(r.y-p.catchY));
 if(r.kind==='fumble'){swing(g.poss,22);add(`${pt}... MUFFED by ${sh(p.kr)}! ${o.t.ab} recovers.`,'to');d.to++;g.ball=clamp(100-Math.round(r.y),1,99);g.down=1;g.togo=Math.min(10,100-g.ball);newDrive();useClock(9);return}
 if(r.td){P(d,p.kr,'KR').krtd++;P(d,p.kr,'KR').kry+=100-p.catchY;add(`${pt}... ${sh(p.kr)} RETURNS IT FOR A TOUCHDOWN!`,'td');g.poss=1-g.poss;g.ball=100;newDrive();useClock(10);return touchdown()}
 P(d,p.kr,'KR').kry+=gain;add(`${pt}, ${r.fc?`fair catch by ${sh(p.kr)}`:`returned ${gain} yards by ${sh(p.kr)}`}.`,'play');change(100-(100-Math.round(r.y)));useClock(9)}
function userPunt(dist,x){punt(ddText(),dist,x)}
function userFG(made){fieldGoal(117-g.ball,ddText(),made)}

/* the CPU is about to run a normal snap (not a kick, try, return, shootout or fourth-down decision): the field can play it out */
function cpuScrimmage(){return !!(g&&!g.pend&&!g.over&&!g.kick&&!g.conv&&!g.pendRet&&g.user!==null&&g.poss!==g.user&&g.ot<3&&g.down<4&&!cpuKneel())}
function userTurn(){return g&&!g.pend&&!g.over&&!g.kick&&!g.conv&&!g.pendRet&&g.user!==null&&g.poss===g.user&&g.ot<3}
/* your kickoff (deep or onside) and your try after a touchdown wait for you */
function userKick(){return g&&!g.pend&&!g.over&&g.kick&&g.user!==null&&g.user===1-g.kickTo}
function userConv(){return g&&!g.pend&&!g.over&&!!g.conv}
/* ---------- the coaching battle: both sides notice what the other keeps calling ----------
   g.rd = how much of each kind of play you've been calling (fades over about seven snaps); g.dh = the same for your defensive calls.
   Lean on one kind and they sit on it: that kind gets harder, and the plays that punish them for it get easier. */
const KINDS={in:{n:'inside runs',s:.25,c:['pa','deep'],t:'Fake it and throw over the top'},out:{n:'outside runs',s:.22,c:['in','pa'],t:'Cut it back inside'},quick:{n:'short passes',s:.35,c:['deep','out'],t:'Go deep or get to the edge'},
 deep:{n:'deep shots',s:.22,c:['in','quick'],t:'Run it, or throw underneath'},pa:{n:'play action',s:.22,c:['in','out'],t:'Just hand it off'}};
const DEEPK=['verts','posts','fade','flood','switch','dagger','outs'];
const kindOf=p=>p.trick?'trick':p.k==='pass'?(p.pa?'pa':DEEPK.includes(p.id)?'deep':'quick'):p.opt||Math.abs(p.hole)>=10?'out':'in';
const SMART=[.45,.8,1,1.15];
function noteCall(p){if(!g||g.user===null)return;const r=g.rd||(g.rd={});for(const k in r)r[k]*=.86;const k=kindOf(p);if(KINDS[k])r[k]=(r[k]||0)+1}
/* what their defense is sitting on right now: {k, l} with l from 0 to 1, or null */
function sitting(){if(!g||g.user===null||!g.rd)return null;let b=null;for(const k in g.rd){const K=KINDS[k];if(!K)continue;const l=clamp((g.rd[k]/7.14/K.s-1.4)/1.1,0,1)*SMART[g.diff==null?1:g.diff];if(l>=.2&&(!b||l>b.l))b={k,l:Math.min(1,l),n:K.n,t:K.t,c:K.c}}return b}
/* how a play does against that: above 0 it's what they're ready for, below 0 it's the answer */
function sitOn(p){const s=sitting();if(!s)return 0;const k=kindOf(p);return k===s.k?s.l:s.c.includes(k)?-s.l*.6:0}
/* their offense against the defense you keep calling */
const DCN={zone:'zone',man:'man',blitz:'blitz',run:'run defense',prevent:'prevent'},
 DCX={zone:{cmp:.06,big:.02},man:{cmp:.03,big:.02},blitz:{cmp:.06,big:.015,sack:-.03},run:{cmp:.035,big:.025},prevent:{run:.7,cmp:.03}};
const DCS={zone:'They\'re finding the soft spots underneath',man:'They\'re running crossers and picks',blitz:'The ball is coming out fast',run:'They\'re faking the run and throwing',prevent:'They\'re running on it'};
function noteD(c){if(!g||g.user===null||g.rtg||!DC[c])return;const r=g.dh||(g.dh={});for(const k in r)r[k]*=.86;r[c]=(r[c]||0)+1}
function wise(){if(!g||g.user===null||!g.dh)return null;let b=null;for(const k in g.dh){const l=clamp((g.dh[k]/7.14-.5)/.4,0,1)*SMART[g.diff==null?1:g.diff];if(l>=.2&&(!b||l>b.l))b={k,l:Math.min(1,l),n:DCN[k],t:DCS[k]}}return b}
/* halftime: a unit plays a few points above itself in the second half. ADJ mirrors the weekly game plan */
const ADJ={run:{n:'Run it at them',s:'o',up:['RB','RB2','TE','OL1','OL2','OL3','OL4','OL5']},pass:{n:'Attack their secondary',s:'o',up:['WR1','WR2','SL','TE']},prot:{n:'Protect the quarterback',s:'o',up:['OL1','OL2','OL3','OL4','OL5','RB']},
 stop:{n:'Stop the run',s:'d',up:['DT1','DT2','LB1','LB2']},rush:{n:'Get to their quarterback',s:'d',up:['DE1','DE2','DT1']},cover:{n:'Cover their receivers',s:'d',up:['CB1','CB2','NB','S1','S2']}};
function adjust(i,ks,b=6){const T=g.T[i],ro={...roster(T.t)},up=new Set(ks.flatMap(k=>ADJ[k].up));for(const p of up){const q=ro[p];if(q&&q.o)ro[p]={...q,o:Math.min(99,Math.round(q.o+b))};
  /* exhibition rosters have no ratings of their own: start from the team's number (ns = no star over his head) */
  else if(q||/^OL/.test(p))ro[p]={...(q||{}),o:Math.min(96,Math.round(((/^(DE|DT|LB|CB|NB|S\d)/.test(p)?T.t.d:T.t.o)+82)/2+b)),ns:1}}
 T.t={...T.t,roster:ro};T.ro=ro;if(T.dq)T.dq=null;if(i===g.user){g.adj=ks.slice();g.rd={};g.dh={}}}
/* what the first half says to fix, best first, with the reason */
function halfNotes(){const T=g.T[g.user],O=g.T[1-g.user],yc=T.car?T.ry/T.car:0,oc=O.car?O.ry/O.car:0,ya=T.att?T.py/T.att:0,oa=O.att?O.py/O.att:0,f=v=>v.toFixed(1);
 return {run:[yc>=5?3:yc&&yc<3?1.5:1,`${f(yc)} yards a carry so far`],pass:[ya>=8?3:T.att&&ya<5.5?1.6:1,`${T.cmp} of ${T.att}, ${T.py} yards so far`],prot:[T.sk*1.4,`${T.sk} sack${T.sk===1?'':'s'} allowed so far`],
  stop:[oc>=4.8?2.5+O.ry/60:.6,`They're getting ${f(oc)} a carry`],rush:[O.sk?1:O.att>=10?2:1.2,`You have ${O.sk||'no'} sack${O.sk===1?'':'s'} on ${O.att} throws`],cover:[oa>=7.5?2.5+O.py/90:.7,`They're getting ${f(oa)} a throw`]}}
/* and what they fix: whatever you did best */
function oppAdjust(){const T=g.T[g.user],yc=T.car?T.ry/T.car:0,ya=T.att?T.py/T.att:0,k=T.py+T.ry<90?(T.sk>=2?'rush':'run'):yc/4.6>=ya/7.4?'stop':'cover';adjust(1-g.user,[k],[2,4,5,6][g.diff==null?1:g.diff]);g.oadj=k;
 return {stop:'They\'re bringing another man up to stop your run game.',cover:'They\'re giving their corners help on your receivers.',rush:'They\'re coming after your quarterback.',run:'They\'re going to run it and keep the ball from you.'}[k]}
/* coach mode: you call it, the sim runs it */
/* fam 0 to 1: how well the defense knows this call (Field.famOf). Run it over and over and it stops working */
function coachPlay(pl,fam=0){moTick();const b0={screen:{cmp:.08,big:.01},bubble:{cmp:.07,big:-.03},rpo:{cmp:.03,big:.02},fade:{cmp:-.05,big:.05},hot:{cmp:.05,big:-.04,sack:-.02},toss:{run:.1},power:{run:.15},slants:{cmp:.06,big:-.04},mesh:{cmp:.04,big:-.02},smash:{big:.01},dagger:{cmp:-.02,big:.03},flood:{cmp:-.03,big:.04},verts:{cmp:-.08,big:.09,sack:.01},pa:{cmp:-.02,big:.05},oz:{run:.2},iz:{},flea:{cmp:-.1,big:.14,sack:.02},hbpass:{cmp:-.14,big:.13,sack:.02},hooklat:{cmp:.03,big:.06},reverse:{run:-.08},ycross:{cmp:-.01,big:.03},shallow:{cmp:.04,big:-.02},switch:{cmp:-.06,big:.07,sack:.01},rpoh:{cmp:.05,big:-.03},levels:{cmp:.02},papost:{cmp:-.04,big:.06},iso:{run:.12},leak:{cmp:-.03,big:.05},triple:{run:.15},speed:{run:.15}}[pl.id]||{},q=sitOn(pl),b={cmp:(b0.cmp||0)-.12*fam-.07*q,big:(b0.big||0)-.05*fam-.035*q,sack:(b0.sack||0)+.03*fam+.012*q,run:(b0.run||0)-1.4*fam-.9*q,int:.02*fam+.008*Math.max(0,q)};noteCall(pl);
 play({force:pl.opt?(R()<.5?'run':'qbrun'):pl.k==='qbrun'?'qbrun':pl.k==='run'?'run':'pass',bias:b,go:true,id:pl.id});injuryCheck()}
function step(){if(!g)return;if(g.pend)return answer();if(g.over)return;if(g.pendRet)return autoRet();if(g.conv)return convert(autoTwo());if(g.kick)kickoff();else{cpuTimeouts();moTick();play();injuryCheck()}}
function takeFlash(){const f=flashed;flashed=-1;return f}
function takeMoSwing(){if(!g)return -1;const t=g.moT;g.moT=-1;return t}

return {answer,setAsk:v=>{if(g)g.ask=!!v},blockKick,kickFoul,peek4,blockChance,rushKick,ovr:(t,p)=>ovr(t,p),kindOf,noteCall,sitting,sitOn,noteD,wise,ADJ,adjust,halfNotes,oppAdjust,setPens,situation,takeFlag,DF,PERS,persNow,matchup,momOf,takeMoSwing,fourthCall,doFourth:c=>doFourth(c),subQB,setRetPlay,retInfo,finishRet,kneel:()=>kneel(),spike:()=>spike(),fake:k=>fake(k),DC,TEAMS,WX,KEYS,roster,nm,sh,esc,yds,fgPct,newGame,step,userPlay,userPunt,userFG,userTurn,cpuScrimmage,userKick,userConv,convert,kickoff,timeout,coachPlay,ddText,spot,takeFlash,
 get g(){return g},off,def,edge,clamp,rand,norm};
})();
