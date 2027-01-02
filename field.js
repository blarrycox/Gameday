/* Playable field: top-down canvas. Offense always moves up the screen.
   Field coords: x 0..53.33 (sideline to sideline), y in yards from the offense's own goal line (0..100, end zones beyond). */
window.Field=(function(){
const {clamp,rand,norm,sh,roster}=CFB;
const W=53.33,MID=W/2,R=Math.random,hyp=Math.hypot;

const COV={
 C0:{n:'Cover 0 blitz',shell:'zero',man:{CB1:'WR1',CB2:'WR2',NB:'SL',S1:'TE',LB1:'RB'},rush:['LB2','S2']},
 C1:{n:'Cover 1',shell:'one',man:{CB1:'WR1',CB2:'WR2',NB:'SL',S1:'TE',LB1:'RB'},rush:['LB2'],zone:{S2:[MID,17,16,1]}},
 C2:{n:'Cover 2',shell:'two',zone:{CB1:[7,5,8,0],CB2:[W-7,5,8,0],S1:[MID-10,19,14,1],S2:[MID+10,19,14,1],LB1:[MID-6,9,7,0],LB2:[MID+6,9,7,0],NB:[MID,11,7,0]}},
 C3:{n:'Cover 3',shell:'one',zone:{CB1:[7,19,12,1],CB2:[W-7,19,12,1],S2:[MID,21,13,1],S1:[12,7,8,0],NB:[W-12,7,8,0],LB1:[MID-5,9,7,0],LB2:[MID+5,9,7,0]}},
 C4:{n:'Cover 4',shell:'two',zone:{CB1:[6,17,9,1],S1:[MID-8,18,9,1],S2:[MID+8,18,9,1],CB2:[W-6,17,9,1],NB:[W-11,6,8,0],LB1:[MID-7,8,7,0],LB2:[MID+6,8,7,0]}}
};
const SHELL_TXT={zero:'No deep safety: blitz likely. Throw quick or go deep',one:'One deep safety: man or a 3-deep zone. Seams and crossers work',two:'Two deep safeties: soft in the middle. Run it or throw underneath'};
/* route waypoints: [dx toward the middle of the field, dy downfield, stop?] */
const RT={
 go:[[0,45]],seam:[[1,45]],
 slant:[[0,2],[8,10],[18,19]],
 out:[[0,7],[-14,7]],
 dig:[[0,12],[30,12]],
 curl:[[0,11],[1.2,9.5,1]],
 hitch:[[0,6],[0,5,1]],
 post:[[0,11],[7,20],[13,42]],
 corner:[[0,11],[-7,20],[-11,30]],
 flat:[[-2,1.5],[-9,3],[-16,3.5]],
 flatS:[[-2,2],[-7,4.5],[-9,5.5,1]],
 drag:[[3,2.5],[24,6],[40,7]],
 dragS:[[3,1.5],[24,3.5],[40,4]],
 sail:[[0,11],[-9,15],[-16,16]],
 cross:[[0,9],[26,15],[40,16]],
 check:[[-4,2],[-8,4,1]],
 trail:[[-5,2],[-12,7],[-14,9.5],[-15,40]],
 block:null
};
const PLAYS=[
 {id:'slants',n:'Slants',k:'pass',tip:'Quick hitters inside',r:{WR1:'slant',WR2:'slant',SL:'flat',TE:'drag',RB:'block'}},
 {id:'mesh',n:'Mesh',k:'pass',tip:'Crossers beat man',r:{WR1:'go',WR2:'curl',SL:'dragS',TE:'drag',RB:'check'}},
 {id:'smash',n:'Smash',k:'pass',tip:'Corner beats Cover 2',r:{WR1:'hitch',WR2:'hitch',SL:'corner',TE:'corner',RB:'block'}},
 {id:'dagger',n:'Dagger',k:'pass',tip:'Dig under the seam',r:{WR1:'curl',WR2:'dig',SL:'seam',TE:'flat',RB:'check'}},
 {id:'flood',n:'Flood',k:'pass',tip:'Three levels right',r:{WR1:'post',WR2:'go',SL:'sail',TE:'drag',RB:'block'}},
 {id:'verts',n:'Four verts',k:'pass',tip:'Shot play, beats Cover 3',r:{WR1:'go',WR2:'go',SL:'seam',TE:'seam',RB:'check'}},
 {id:'pa',n:'PA crossers',k:'pass',pa:1,tip:'Fake the run, hit the cross',r:{WR1:'post',WR2:'dig',SL:'go',TE:'cross',RB:'block'}},
 {id:'iz',n:'Inside zone',k:'run',hole:0,tip:'Downhill between the tackles'},
 {id:'oz',n:'Outside zone',k:'run',hole:12,tip:'Stretch it to the right edge'},
 {id:'draw',n:'QB draw',k:'qbrun',hole:-1,tip:'Fake the pass, QB runs'},
 {id:'screen',n:'RB screen',k:'pass',tip:'Let them rush, dump it to the back',r:{WR1:'go',WR2:'go',SL:'hitch',TE:'block',RB:'flat'}},
 {id:'bubble',n:'Bubble',k:'pass',tip:'Quick throw to the slot, beats soft corners',r:{WR1:'hitch',WR2:'slant',SL:'flat',TE:'drag',RB:'block'}},
 {id:'hot',n:'Hot outs',k:'pass',tip:'Gets the ball out fast against the blitz',r:{WR1:'out',WR2:'out',SL:'hitch',TE:'flat',RB:'check'}},
 {id:'fade',n:'Slot fade',k:'pass',tip:'Back-shoulder shot, great near the goal line',r:{WR1:'go',WR2:'corner',SL:'corner',TE:'flat',RB:'check'}},
 {id:'rpo',n:'RPO glance',k:'pass',pa:1,tip:'Run fake, then a quick seam or slant',r:{WR1:'slant',WR2:'seam',SL:'slant',TE:'block',RB:'block'}},
 {id:'toss',n:'HB toss',k:'run',hole:18,tip:'Get the back to the edge fast'},
 {id:'power',n:'Power',k:'run',hole:3,tip:'Downhill behind the guard, short yardage'},
 {id:'sneak',n:'QB sneak',k:'qbrun',hole:-1,tip:'One yard, no excuses'},
 {id:'stick',n:'Stick',k:'pass',tip:'Tight end sits at 5, slot runs to the flat',r:{WR1:'go',WR2:'slant',SL:'flat',TE:'hitch',RB:'check'}},
 {id:'curlflat',n:'Curl flat',k:'pass',tip:'Curls outside, flats underneath. Safe vs zone',r:{WR1:'curl',WR2:'curl',SL:'flatS',TE:'seam',RB:'block'}},
 {id:'posts',n:'Double posts',k:'pass',tip:'Two posts split the safeties',r:{WR1:'post',WR2:'post',SL:'dig',TE:'drag',RB:'check'}},
 {id:'outs',n:'Sail and out',k:'pass',tip:'Sideline throws, good late in the half',r:{WR1:'out',WR2:'sail',SL:'out',TE:'flat',RB:'check'}},
 {id:'boot',n:'PA boot',k:'pass',pa:1,tip:'Fake inside, roll out, flat or sail',r:{WR1:'dig',WR2:'go',SL:'sail',TE:'flat',RB:'block'}},
 {id:'pashot',n:'PA shot',k:'pass',pa:1,tip:'Sell the run, then throw it deep',r:{WR1:'go',WR2:'post',SL:'dig',TE:'block',RB:'block'}},
 {id:'counter',n:'Counter',k:'run',hole:-4,tip:'Step one way, cut back the other'},
 {id:'keep',n:'QB keep',k:'qbrun',hole:10,tip:'Read the end, QB takes it outside'},
 {id:'qbpower',n:'QB power',k:'qbrun',hole:3,tip:'QB follows the pulling guard'},
 /* plays only one kind of offense runs (bk = whose playbook) */
 {id:'ycross',bk:'air',n:'Y-cross',k:'pass',tip:'Tight end crosses behind the linebackers',r:{WR1:'go',WR2:'dig',SL:'flat',TE:'cross',RB:'check'}},
 {id:'shallow',bk:'air',n:'Shallow cross',k:'pass',tip:'Slot runs under it all, dig opens behind him',r:{WR1:'dig',WR2:'go',SL:'dragS',TE:'hitch',RB:'check'}},
 {id:'switch',bk:'spread',n:'Switch verts',k:'pass',tip:'Everybody deep, but they trade lanes',r:{WR1:'post',WR2:'go',SL:'go',TE:'seam',RB:'check'}},
 {id:'rpoh',bk:'spread',n:'RPO slant',k:'pass',pa:1,tip:'Run fake, then a slant where the linebackers were',r:{WR1:'slant',WR2:'slant',SL:'flat',TE:'block',RB:'block'}},
 {id:'levels',bk:'bal',n:'Levels',k:'pass',tip:'In routes at two depths, read low to high',r:{WR1:'go',WR2:'dig',SL:'drag',TE:'cross',RB:'check'}},
 {id:'papost',bk:'bal',n:'PA post',k:'pass',pa:1,tip:'Play fake, then the post behind the safety',r:{WR1:'post',WR2:'dig',SL:'flat',TE:'block',RB:'block'}},
 {id:'iso',bk:'power',n:'Iso',k:'run',hole:1.5,tip:'Straight ahead, right at the linebacker'},
 {id:'leak',bk:'power',n:'TE leak',k:'pass',pa:1,tip:'Everyone sells the run, the tight end slips out deep',r:{WR1:'dig',WR2:'go',SL:'flat',TE:'corner',RB:'block'}},
 /* option football: the quarterback keeps it until you press Pitch */
 {id:'triple',bk:'option',n:'Triple option',k:'qbrun',opt:1,hole:7,tip:'QB attacks inside. Pitch it when they take him'},
 {id:'speed',bk:'option',n:'Speed option',k:'qbrun',opt:1,hole:14,tip:'Race to the edge. Pitch it when they take the QB'},
 /* trick plays: big gambles. Each one can fool the defense, or not (st.trick.read) */
 {id:'flea',n:'Flea flicker',k:'pass',pa:1,trick:'flea',tip:'Hand it off, the back pitches it back, throw deep',r:{WR1:'post',WR2:'go',SL:'seam',TE:'block',RB:'block'}},
 {id:'hbpass',n:'HB pass',k:'pass',trick:'hbp',tip:'Toss to the back. He pulls up and throws',r:{WR1:'go',WR2:'corner',SL:'seam',TE:'flat',RB:'block'}},
 {id:'hooklat',n:'Hook and lateral',k:'pass',trick:'hook',tip:'Outside receiver curls, then pitches to the trailing back',r:{WR1:'curl',WR2:'go',SL:'seam',TE:'drag',RB:'trail'}},
 {id:'reverse',n:'Reverse',k:'run',trick:'rev',hole:-16,tip:'Fake the sweep one way, the slot takes it back the other'}
];
/* each offense's playbook: the plays it practices most. They sit at the top of your sheet and the defense is slower to catch on to them.
   The computer calls them three times as often as the rest */
const BOOKS={
 air:{n:'Air raid',d:'Four and five wide, throw it everywhere',sig:['ycross','shallow','mesh','verts','stick','smash','screen','draw']},
 spread:{n:'Spread',d:'Quick throws and room to run',sig:['rpoh','switch','rpo','bubble','keep','iz','slants','dagger']},
 bal:{n:'Balanced',d:'A little of everything',sig:['levels','papost','curlflat','dagger','boot','oz','counter','flood']},
 power:{n:'Power run',d:'Run it downhill, then throw over the top',sig:['iso','leak','power','counter','iz','boot','pashot','toss']},
 option:{n:'Option',d:'Your quarterback reads it, keeps it or pitches it',sig:['triple','speed','keep','qbpower','toss','counter','pashot','rpo']}};
const bookOf=t=>BOOKS[t&&t.sty]?t.sty:'bal';
const inBook=(p,k)=>!p.bk||p.bk===k;
const OFF=[['QB',MID,-5],['RB',MID-2.3,-5],['C',MID,-.6],['LG',MID-2.1,-.8],['RG',MID+2.1,-.8],['LT',MID-4.2,-1],['RT',MID+4.2,-1],['TE',MID-6.4,-1],['WR1',4.5,-.6],['SL',MID+12,-1.4],['WR2',W-4.5,-.6]];
const OLNUM={C:55,LG:64,RG:68,LT:72,RT:77};
const ELIG=['WR1','SL','WR2','TE','RB'];

let qS=1,qAcc=0,qN=0;try{qS=Math.min(1,Math.max(.5,+localStorage.getItem('gd-q')||1))}catch(e){}
let uiCover=0,pan=0,cv,cx,dpr=1,Wp=0,Hp=0,s=8,ox=0,camY=0,viewH=60,zf=1,zfx=0,zfy=0,dayT='night',tod='night';
let st=null,raf=0,lastTs=0,hooks={phase(){},done(){}};
let hold=null;

function init(canvas,h){
 cv=canvas;cx=cv.getContext('2d');Object.assign(hooks,h||{});
 const ro=new ResizeObserver(resize);ro.observe(cv.parentElement);resize();
 cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 window.addEventListener('keydown',key);window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){kSteer=0;ctlK.x=0;pkK.x=0}if(e.key==='ArrowUp'||e.key==='ArrowDown'){ctlK.y=0;pkK.y=0}});
 loop(0);
}
function resize(){
 const r=cv.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;
 try{sprC.clear()}catch(e){}Wp=r.width;Hp=r.height;dpr=Math.max(.75,Math.min(window.devicePixelRatio||1,Math.min(Wp,Hp)<600?2:2.5)*qS);
 cv.width=Math.round(Wp*dpr);cv.height=Math.round(Hp*dpr);
 /* wider screens pull back to show the sidelines and both benches; phones stay tight so players stay big */
 const mg=Wp>=700?(Hp/Wp<1.25?6:9):Wp>=560?5:2;s=Math.min(Wp/(W+mg),Hp/40);ox=(Wp-W*s)/2;viewH=Hp/s;psz=Wp<560?1.3:Wp<1000?1.18:1.12;
 if(st)camY=camTarget();
}
const X=x=>ox+x*s, Y=y=>Hp-(y-camY)*s;
/* broadcast camera: the flat field is tilted away from you, so the far end shrinks and players stand up and scale with distance.
   pk = tilt (0 = the old straight-down view), pg = overall zoom so the middle of the screen stays about the same size */
let pk=.62,camMode='3d',psz=1;/* psz: players drawn bigger than life on small screens so they read like a TV broadcast */
const PKD=()=>camMode==='3d'?pk:0,PG=()=>1+PKD()*.4;
function proj(fx,fy){const k=PKD();if(!k)return [fx,fy,1];const g=PG(),t=(Hp-fy)/Hp,z=Math.max(.35,1+k*t),c=Wp/2;return [c+(fx-c)*g/z,Hp-Hp*(1+k)*t/z,g/z]}
function unproj(sx,sy){const k=PKD();if(!k)return [sx,sy];const g=PG(),q=(Hp-sy)/(Hp*(1+k)),t=q/Math.max(.05,1-k*q),z=1+k*t,c=Wp/2;return [c+(sx-c)*z/g,Hp-t*Hp]}
const toField=(px,py)=>{px=zfx+(px-zfx)/zf;py=zfy+(py-zfy)/zf;[px,py]=unproj(px,py);return {x:(px-ox)/s,y:camY+(Hp-py)/s}};

/* ---------- setup ---------- */
const DEEP=['verts','flea','hbpass','pashot','posts','fade','pa','flood'];
function pickCov(down,togo,me,Q){
 let w=togo<=2?{C0:.2,C1:.35,C2:.1,C3:.3,C4:.05}:down===3&&togo>=7?{C0:.12,C1:.25,C2:.2,C3:.18,C4:.25}:{C0:.05,C1:.22,C2:.2,C3:.33,C4:.2};
 /* what you've been calling shapes the next look: lots of shots brings more deep safeties, lots of runs brings more defenders up */
 if(me){let dp=0,rn=0;for(const k in heat){if(DEEP.includes(k))dp+=heat[k];else if((PLAYS.find(q=>q.id===k)||{}).k!=='pass')rn+=heat[k]}
  if(Q){const q=Q.l;if(Q.k==='deep'||Q.k==='pa'){w.C4*=1+2*q;w.C0*=1-.6*q}else if(Q.k==='quick'){w.C1*=1+1.2*q;w.C2*=1+.8*q;w.C4*=1-.6*q}else{w.C1*=1+q;w.C0*=1+q;w.C4*=1-.7*q;w.C2*=1-.5*q}}
  dp=Math.max(0,dp-.5);rn=Math.max(0,rn-1);w.C4*=1+dp*1.6;w.C2/=1+dp;w.C1*=1+rn*.35;w.C0*=1+rn*.35}
 let tt=0;for(const k in w)tt+=w[k];let r=R()*tt;for(const k in w){r-=w[k];if(r<=0)return k}return 'C3';
}
/* body weight by position (lb): heavier players get going and change direction more slowly, and hit harder */
const WT={QB:220,RB:212,WR1:195,WR2:195,SL:188,TE:250,C:305,LG:315,RG:315,LT:318,RT:318,DE1:265,DE2:265,DT1:305,DT2:305,LB1:238,LB2:238,LB3:238,NB:192,CB1:192,CB2:192,S1:205,S2:205};
function mk(side,pos,x,y,o){const wt=WT[pos]||(side==='D'?220:230);return Object.assign({side,pos,x,y,vx:0,vy:0,spd:6.5,wt,agi:clamp(Math.pow(205/wt,.85),.68,1.08),route:null,ri:0,stopped:false,hist:[],stun:0,engaged:0,name:'',num:0,react:0},o||{})}
const OLK={LT:'OL1',LG:'OL2',C:'OL3',RG:'OL4',RT:'OL5'};
/* who wears the jersey at this spot: the depth chart's man, or the other back when the starter needs a breather. Tired legs are slower */
function dress(p,ro,rk,e){const q=ro[rk];p.rk=rk;p.name=q.name;p.num=q.num;p.o=q.o||0;p.ns=q.ns;p.lk=q.lk;p.spd=p.spd0+(p.o?(p.o-82)*.03:0);p.tired=e==null?0:1-e;if(e!=null)p.spd-=Math.max(0,.65-e)*1.3}
function setBack(rk,e){const p=st&&st.phase==='pre'&&st.O.find(q=>q.pos==='RB'),ro=p&&(st.info.off.t.roster||CFB.roster(st.info.off.t));if(!p||!ro[rk])return false;st.info.back=rk;st.info.backE=e;dress(p,ro,rk,e);return true}
function setup(info){if(rp)rp.done();
 /* info: {los,togo,down,off:{t,home},def:{t,home},runoff,user} */
 cancelHold();pkClear();parts=[];
 const L=info.los,ot=info.off.t,dt=info.def.t,oR=roster(ot),dR=roster(dt),oe=ot.o-80,de=dt.d-80;
 const DCOV={zone:['C2','C3','C3','C4'],man:['C1'],blitz:['C0'],run:['C1','C3'],prevent:['C4']},dc=info.dcall&&DCOV[info.dcall];
 const pc=info.pcov&&DCOV[info.pcov],cov=dc?dc[Math.floor(R()*dc.length)]:pc?pc[Math.floor(R()*pc.length)]:pickCov(info.down,info.togo,!info.dcall,info.sit);/* pcov: the defense you asked for on the practice field */
 let shell=COV[cov].shell;
 const disguised=shell!=='zero'&&R()<(info.dcall?.25:[.1,.18,.25,.38][diffK]);/* better defenses hide what they're in more often */
 if(disguised)shell=shell==='one'?'two':'one';
 st={phase:'pre',t:0,los:L,togo:info.togo,info,cov,shell,disguised,O:[],D:[],ball:null,carrier:null,play:null,banner:null,steer:null,juke:0,jukeCd:0,slow:0,res:null,deadT:0,hand:null,flip:false,hot:{},motion:null,mread:null};
 const SPD={QB:6.6,RB:7.5,WR1:7.7,WR2:7.7,SL:7.6,TE:6.8};
 /* their personnel (your defense's snaps): tight ends come in for receivers, or the back splits out */
 const PX={base:{SL:[MID+6.4,-1]},heavy:{SL:[MID+6.4,-1],WR2:[MID+8.3,-1.7]},empty:{RB:[MID-11.5,-1.4]}}[info.pers]||{};
 for(const [pos,x0,y0] of OFF){const x=PX[pos]?PX[pos][0]:x0,y=PX[pos]?PX[pos][1]:y0;
  const p=mk('O',pos,x,L+y);
  if(SPD[pos]){p.spd=SPD[pos]+oe*.035+(info.dcall?.12+(info.dcall==='man'?.2:0)+[-.2,.03,.1,.15][diffK]:0);p.spd0=p.spd;dress(p,oR,pos==='RB'&&info.back&&oR[info.back]?info.back:pos,pos==='RB'?info.backE:null);if(pos==='QB'&&/Dual|Elusive/.test(oR[pos].a||''))p.spd+=.7}else{p.spd=4;p.num=OLNUM[pos];p.ol=1;const q=oR[OLK[pos]];if(q){p.o=q.o||0;p.lk=q.lk;if(q.name)p.name=q.name;if(q.num)p.num=q.num}}
  st.O.push(p);
 }
 st.qb=st.O.find(p=>p.pos==='QB');
 const real=COV[cov],cbD=cov==='C3'||cov==='C4'?6.5:1.5,cbShow=disguised?(cbD>3?1.5:6.5):cbD;
 const DA=[['DE1',MID-5.4,1],['DT1',MID-1.6,1],['DT2',MID+1.8,1],['DE2',MID+5.6,1],['LB1',MID-3.5,5.5],['LB2',MID+3.5,5.5],['NB',MID+11.5,5],['CB1',4.5,cbShow],['CB2',W-4.5,cbShow]];
 if(shell==='two')DA.push(['S1',MID-9.5,12],['S2',MID+9.5,12]);
 else if(shell==='one')DA.push(['S1',MID-6.5,7.5],['S2',MID,14]);
 else DA.push(['S1',MID-6,5],['S2',MID+6.5,4.5]);
 /* your formation moves people around the same eleven spots */
 const FX={f43:{NB:[MID,5.8],LB1:[MID-4.6,5.2],LB2:[MID+4.6,5.2]},
  f34:{DE1:[MID-3.6,1],DT1:[MID,1],DE2:[MID+3.6,1],DT2:[MID+7.2,1.6],LB1:[MID-2.4,5],LB2:[MID+2.4,5],NB:[MID-7.4,2.6]},
  dime:{LB1:[MID,6.2],LB2:[MID-11.5,5]},
  gl:{NB:[MID+8,2],LB1:[MID-2.6,3.2],LB2:[MID+2.6,3.2],S1:[MID-5.5,4],S2:[MID+5.5,4],CB1:[4.5,1],CB2:[W-4.5,1]}}[info.dform];
 if(FX)for(const a of DA)if(FX[a[0]]){a[1]=FX[a[0]][0];a[2]=FX[a[0]][1]}
 /* and changes who is standing there: a linebacker in the nickel spot is slower in coverage, a dime back faster than a linebacker */
 const SPF={f43:{NB:6.8},f34:{NB:6.8,DT2:6.4},dime:{LB2:7.3},gl:{NB:6.6,S1:6.9,S2:6.9,CB1:7.05,CB2:7.05}}[info.dform]||{};
 for(const [pos,x,y] of DA){
  const dl=pos[0]==='D',lb=pos[0]==='L';
  const sp0=(SPF[pos]!=null?SPF[pos]:dl?5.7:lb?6.8:7.35);
  const d=mk('D',pos,x,L+y,{spd:sp0+de*.035+(info.dcall?0:[-.45,-.15,0,.3][diffK]),name:dR[pos].name,num:dR[pos].num,dl,o:dR[pos].o||0,ns:dR[pos].ns,lk:dR[pos].lk});if(d.o)d.spd+=(d.o-82)*.025;
  st.D.push(d);
 }
 st.ball={state:'held',by:st.O.find(p=>p.pos==='C')};
 st.ctl=info.dcall&&ctlPos?st.D.find(d=>d.pos===(info.ctlPick||CTL[ctlPos]))||null:null;
 /* the other team's offense picks its side now, so the formation doesn't jump at the snap */
 if(info.dcall&&R()<.5)setFlip(true);
 camY=camTarget();
 hooks.phase('pre');
 return {shell,shellTxt:SHELL_TXT[shell]};
}
function setPlay(play){if(rp)rp.done();
 if(!st||st.phase!=='pre')return;
 const np=play&&play.k!=='none'?play:null;if(np!==st.play)st.hot={};
 st.play=np;buildRoutes();
}
/* routes come from where each receiver is standing right now, so a flipped formation or a motion man runs his route from his new spot.
   A hot route (st.hot) replaces the called route for that receiver */
function buildRoutes(){
 for(const p of st.O){p.route=null;p.ri=0;p.stopped=false;p.block=false;p.rn=null}
 const play=st.play;if(!play||play.k!=='pass')return;
 for(const pos of ELIG){
  const p=st.O.find(q=>q.pos===pos),rn=st.hot[pos]||play.r[pos],rt=RT[rn];
  if(!rt){p.block=true;continue}
  const sg=p.x<MID?1:-1;p.rn=rn;
  p.route=rt.map(w=>[clamp(p.x+w[0]*sg,.8,W-.8),p.y+w[1],w[2]||0]);
 }
}
/* the side of the field the play goes to: 1 as drawn, -1 when the play is flipped */
const sgn=()=>st&&st.flip?-1:1,mx=k=>MID+k*sgn();
/* flip: the whole formation (and the defense lined up on it) mirrors to the other side */
function setFlip(v){if(!st||st.phase!=='pre'||st.mode==='ret')return false;v=!!v;if(v===st.flip)return true;
 if(st.motion)endMotion();
 for(const p of st.O.concat(st.D)){p.x=W-p.x;p.vx=-p.vx;p.face=null}st.flip=v;buildRoutes();return true}
/* hot route: before the snap, give one receiver a new route */
const HOT=['slant','go','out','curl','flat'];
function hotRoute(pos,rn){if(!st||st.phase!=='pre'||!st.play||st.play.k!=='pass'||!ELIG.includes(pos)||!RT[rn])return false;
 if(st.play.r[pos]===rn)delete st.hot[pos];else st.hot[pos]=rn;buildRoutes();return true}
function receivers(){if(!st)return [];return ELIG.map(pos=>{const p=st.O.find(q=>q.pos===pos);return {pos,num:p.num,name:p.name,rn:p.rn||(p.block?'block':''),hot:!!(st.hot&&st.hot[pos])}})}
/* pre-snap motion: the slot jogs across the formation. A defender who runs with him means man coverage; if nobody follows, it's zone */
function motion(cb){if(!st||st.phase!=='pre'||!st.play||st.motion||st.mode==='ret')return false;
 const p=st.O.find(q=>q.pos==='SL'),C=COV[st.cov],mk2=C.man&&Object.keys(C.man).find(k=>C.man[k]==='SL'),fol=mk2?st.D.find(d=>d.pos===mk2):null;
 const tx=p.x>MID?MID-9.5:MID+9.5;
 st.motion={p,tx,ty:Math.min(p.y,st.los-2.6),dir:Math.sign(tx-p.x),fol,fx:fol?fol.x-p.x:0,cb,done:false,t:0,x0:p.x,bump:st.D.filter(d=>!d.dl&&d!==fol).map(d=>[d,d.x])};
 st.mread=null;sfx('whistle',.2);return true}
function premotion(dt){const M=st.motion;if(!M||M.done)return;M.t+=dt;const p=M.p;
 /* he crosses a step behind the line, so he never runs into the tight end or a tackle */
 moveTo(p,M.tx,M.ty,7.6,dt,26);
 const k=clamp(Math.abs(p.x-M.x0)/Math.max(1,Math.abs(M.tx-M.x0)),0,1);
 /* man: his defender runs with him, a step inside. Zone: the second level just bumps over a yard or so */
 if(M.fol)moveTo(M.fol,p.x+M.fx*(1-k)+(-M.dir)*.6*k,M.fol.y,8,dt);
 for(const [d,x0] of M.bump)moveTo(d,x0+M.dir*(d.pos[0]==='L'?1.4:d.pos[0]==='S'?.8:0)*k,d.y,3,dt);
 buildRoutes();
 if(hyp(p.x-M.tx,p.y-M.ty)<.25&&hyp(p.vx,p.vy)<.6)endMotion();
 else if(M.t>4)endMotion()}
function endMotion(keepV){const M=st.motion;if(!M||M.done)return;M.done=true;
 const man=!!M.fol;st.mread={man,txt:man?`MAN · #${M.fol.num} RAN WITH HIM`:'ZONE · NOBODY FOLLOWED',who:M.fol,t:0};
 if(st.phase==='pre'&&!keepV){for(const q of [M.p].concat(M.fol?[M.fol]:[]))q.vx=q.vy=0;buildRoutes()}
 if(M.cb)try{M.cb(st.mread)}catch(e){}}

/* ---------- snap ---------- */
/* your passes: how often a defender who gets a hand on it holds on, and how fast the secondary breaks on the ball, by level.
   On your defense's snaps (info.dcall) nothing here changes. */
const mine=()=>!(st&&st.info.dcall)&&st&&st.mode!=='ret';
const pickK=()=>mine()?[.5,.62,.72,.8][diffK]*(1+(st.fam||0)*.8):1,breakT=()=>mine()?[.42,.31,.25,.18][diffK]-(st.fam||0)*.1:.15;
/* the defense learns: every play you snap leaves a memory that fades over the next several snaps (slower for trick plays). Call one again
   too soon and they jump it: tighter coverage, a quicker break on the ball, blocks shed sooner. 0 = fresh, 1 = they're sitting on it.
   Mixing in seven or eight different plays keeps everything fresh. */
let heat={};
const famOf=id=>{const h=heat[id]||0,p=PLAYS.find(q=>q.id===id);return p&&p.trick?clamp(h*1.2,0,1):clamp((h-.55)/1.5,0,1)};
function learn(id,own){for(const k in heat)heat[k]*=(PLAYS.find(q=>q.id===k)||{}).trick?.94:.85;heat[id]=(heat[id]||0)+(own?.65:1)}
/* false start: one of the big men moves before the snap. The whistle goes right away and the play never happens */
function falseStart(){if(st.motion&&!st.motion.done)endMotion(true);const L=st.O.filter(p=>p.ol&&p.pos!=='C'),q=L[Math.floor(R()*L.length)];
 st.phase='live';st.t=0;st.ball={state:'held',by:st.qb};st.early={p:q,y:q.y};dropFlag(q.x+(q.x<MID?-2.5:2.5),st.los-2.4);
 end({kind:'pen',y:0,text:'False start.'},'FALSE START','bad');lastPlay=null;say('fs')}
/* offside: a defensive lineman jumps. The play goes on, and the offense can't lose: if it goes badly the coach takes the 5 yards instead */
function offside(){const L=st.D.filter(d=>d.dl&&d!==st.ctl);if(!L.length)return;const d=L[Math.floor(R()*L.length)];d.y=st.los-.35;st.free=1;dropFlag(d.x+(d.x<MID?-3:3),st.los-2.4);
 st.banner={txt:'FREE PLAY',t:1.5,T:1.5,k:'good',team:st.info.off.t,mini:1}}
/* roughing the passer: a rusher who gets to the quarterback well after the ball is gone. Yours can too, if you launch a big hit just as he throws */
function roughing(t,sure){const b=st.ball,qb=st.qb;if(b.state==='air')st.relT=b.t0;if(st.relT==null||st.rgh!=null)return;const k=t-st.relT;if(k<.3)return;if(k>.8){st.rgh=0;return}
 for(const d of st.D){if(d===st.ctl?!(d.lunge>0):d.role!=='rush')continue;if(d.stun>0||hyp(d.x-qb.x,d.y-qb.y)>(d.lunge>0?1.35:1))continue;
  if(!sure&&R()>=(d===st.ctl?.4:ROUGH)){st.rgh=0;return}
  st.rgh=1;const a=Math.atan2(-(qb.y-d.y),qb.x-d.x);qb.fall={t:0,a};d.dive={t:0,a};d.stun=1.2;d.lunge=0;qb.vx=qb.vy=d.vx=d.vy=0;burst(qb.x,qb.y,14,1);bump(.5);sfx('hit',1.1);dropFlag(qb.x+2.2,qb.y-.6);
  st.banner={txt:'ROUGHING THE PASSER',t:1.4,T:1.4,k:'good',team:st.info.off.t,mini:1};say('rgh');return}}
const ROUGH=.012;
function dropFlag(x,y){st.flagAt={x:clamp(x,2,W-2),y,t:0,s:x<MID?-1:1}}
function snap(){if(rp)rp.done();lastPlay=null;setTimeout(()=>{if(st&&st.phase==='live'&&st.t<.6)say(st.free?'free':'snap')},0);
 if(!st||st.phase!=='pre'||!st.play)return;
 const pl=st.play,C=COV[st.cov],oT=st.info.off.t,dT=st.info.def.t;
 /* flags before the snap (info.pens: real games only, and only if Settings has penalties on) */
 if(st.info.pens&&R()<.014)return falseStart();
 /* snapped while the motion man is still moving: he keeps his running start */
 if(st.motion&&!st.motion.done)endMotion(true);
 buildRoutes();
 st.phase='live';st.t=0;st.ball={state:'held',by:st.qb};
 if(mine()){pumpH*=.86;{const q=CFB.sitOn(pl);st.fam=q>0?Math.max(famOf(pl.id),q*.75):famOf(pl.id)+q*.75}learn(pl.id,BOOKS[bookOf(oT)].sig.includes(pl.id));
  /* a play they've seen: in zone, the nickel and the linebacker lock onto the slot and the tight end instead of guarding grass */
  if(pl.k==='pass'&&R()<st.fam*1.1)for(const [dp,op] of [['NB','SL'],['LB1','TE']]){const d=st.D.find(q=>q.pos===dp),o=st.O.find(q=>q.pos===op);if(d&&o&&d.role==='zone'&&pl.r[op]!=='block'){d.role='man';d.mark=o}}}
 /* trick plays: about two times in five the defense has seen it on film and doesn't bite, and it rarely falls for the same one twice in a game */
 st.trick=pl.trick?{k:pl.trick,read:R()<(mine()?.45+.5*st.fam:.32)}:null;
 const oe=(oT.o-dT.d);
 for(const d of st.D){
  d.react=d.dl?0:.15+R()*.15;
  if(d.dl)d.role='rush';
  else if(C.rush&&C.rush.includes(d.pos))d.role='rush';
  else if(C.man&&C.man[d.pos]){d.role='man';d.mark=st.O.find(p=>p.pos===C.man[d.pos])}
  else if(C.zone&&C.zone[d.pos]){const z=C.zone[d.pos];d.role='zone';d.zone={x:st.flip?W-z[0]:z[0],y:Math.min(st.los+z[1],108),r:z[2],deep:z[3]}}
  else{d.role='zone';d.zone={x:d.x,y:st.los+8,r:7,deep:0}}
 }
 if(pl.k==='pass'){
  protect(pl);
  if(pl.pa)for(const d of st.D){if(d.pos[0]==='L')d.bite=mine()?rand(.25,.6)-Math.min(0,st.fam)*.6:.75;else if(d.pos[0]==='S'&&R()<(mine()?.3:.6))d.bite=mine()?.3:.4}
  if(st.trick&&(st.trick.k==='flea'||st.trick.k==='hbp')){const xt=mine()?.35:.5;st.rushT+=xt;for(const d of st.D)if(d.role==='rush')d.arrive+=xt;
   if(!st.trick.read)for(const d of st.D){if(d.pos[0]==='L')d.bite=1.05;else if(d.pos[0]==='S')d.bite=mine()?rand(.2,.7):st.trick.k==='flea'?.85:.6;else if(d.pos[0]==='C'&&R()<.5)d.bite=.45}}
 }else{
  /* your line holds its blocks a beat longer, more so on plays to the edge, where the back needs time to get there */
  const hb=mine()&&pl.k==='run'?[.45,.35,.25,.12][diffK]+(Math.abs(pl.hole)>=10?.3:0)-st.fam*.6:0;
  const run=pl.k==='run'||pl.k==='qbrun',ols=st.O.filter(p=>p.ol);
  /* up front it's man against man too. Most blocks hold; now and then a lineman gets beat off the ball and the run is dead, and now and then
     somebody climbs to the linebacker and there's a crease. Better blockers make more of the good ones */
  for(const d of st.D){const o=ols.reduce((m,q)=>Math.abs(q.x-d.x)<Math.abs(m.x-d.x)?q:m),e=(oOf(o)-dOf(d))*RUN.E;
   if(d.dl)d.engaged=R()<clamp(RUN.ST-e*.6-hb*.12,.02,.4)?rand(.3,.75):clamp(rand(1.5,2.9)+e+hb,.6,3.6);
   if(d.pos[0]==='L')d.engaged=R()<clamp(RUN.CL-(st.ai?.1:0)+e*.8+hb*.25,.08,.85)?clamp(rand(1.6,3.4)+hb,.5,3.8):clamp(rand(.3,1.0)+hb*.5,.1,1.8);
   if(run&&(d.pos[0]==='S'||d.pos[0]==='C'||d.pos==='NB')){d.react+=(d.pos[0]==='S'?RUN.SR:0)+(R()<RUN.SB?rand(.35,.8):0);d.ang=R()<RUN.BA?rand(.1,.55):rand(.75,1.05)}/* a safety who's late or takes a bad angle is how a crease turns into a long one */
   d.role=d.dl?'pursue':d.role;if(d.role==='rush')d.arrive=rand(1.2,1.8)}
  const rb=st.O.find(p=>p.pos==='RB');
  const tk=new Set();for(const [a,b] of [['WR1','CB1'],['WR2','CB2'],['SL','NB'],['TE','LB1']]){const op=st.O.find(p=>p.pos===a);let d=st.D.find(q=>q.pos===b);
   /* a man who motioned away from his assignment picks up the closest defender on his new side */
   if(hyp(d.x-op.x,d.y-op.y)>9){let bd=1e9;for(const q of st.D){if(q.dl||tk.has(q))continue;const k=hyp(q.x-op.x,q.y-op.y);if(k<bd){bd=k;d=q}}}
   tk.add(d);op.blk=d;op.lock=false}
  if(st.trick&&st.trick.k==='rev'){const sl=st.O.find(p=>p.pos==='SL');sl.blk=null;
   /* everybody flows to the fake sweep: linebackers and safeties are a step late coming back */
   if(!st.trick.read)for(const d of st.D){if(d.pos[0]==='L'||d.pos[0]==='S')d.react=1.25+R()*.3;else if(d.dl)d.engaged=(d.engaged||1)+.9;else if(d.pos[0]==='C')d.react=.5}}
  const rev=st.trick&&st.trick.k==='rev';
  /* quarterback runs: the back leads the way (on the option he's the pitch man instead), and the defense has to honor the back first */
  if(pl.k==='qbrun'&&pl.id!=='sneak'){if(!pl.opt){let d=null,bd=1e9;for(const q of st.D){if(q.dl||tk.has(q))continue;const k=Math.abs(q.x-mx(pl.hole))+Math.max(0,q.y-st.los-6)*.6;if(k<bd){bd=k;d=q}}if(d){rb.blk=d;rb.lock=false}}
   for(const d of st.D)if(d.pos[0]==='L'||d.pos[0]==='S'||d.pos==='NB')d.react+=pl.opt?QBR.opt+(d.pos[0]==='S'?.15:0):QBR.keep}
  st.hand={who:pl.k==='qbrun'?st.qb:rev?st.O.find(p=>p.pos==='SL'):rb,at:pl.k==='qbrun'?pl.id==='sneak'?.5:.34:rev?.8:.42,hole:pl.hole===-1?MID:mx(pl.hole)+rand(-1.5,1.5)};
 }
 if(st.info.pens&&R()<.012)offside();
 hooks.phase(pl.k==='pass'?'pocket':'handoff');
}

/* ---------- pass protection: man against man ----------
   Every rusher draws a blocker. The spare linemen double somebody, a back or tight end who stays in picks up a blitzer, and whoever is left over comes free.
   Each matchup is its own fight: how long the block lasts depends on those two players, so a star end against a weak tackle shows up on that side */
/* tk = how surely they tackle.
   what each level changes: Freshman, Varsity, All-American, Heisman. Better opponents, never dropped balls or loaded dice.
   lag = how late a man defender sees the cut (seconds), zl/zv = the same for zone and how hard he closes, brk = how fast he breaks on the ball */
const LV={lag:[.27,.16,.095,.04],zl:[.25,.14,.085,.01],zv:[.95,1.04,1.1,1.22],brk:[.98,1.07,1.13,1.27],tk:[-.065,-.02,.01,.04]};
const lvl=k=>mine()?LV[k][diffK]:LV[k][2];
const QBR={opt:.42,keep:.3};
const RUN={SR:.35,CH:1.0,E:.017,ST:.035,CL:.42,SB:.42,BA:.6};
const RUSH={T0:5.5,K:3,DT:.16,DBL:.42,RB:-.34,TE:-.14};
const oOf=p=>p.o||st.info.off.t.o,dOf=d=>d.o||st.info.def.t.d;
function protect(pl){
 const me=mine(),R0=st.D.filter(d=>d.role==='rush').sort((a,b)=>a.x-b.x),ol=st.O.filter(p=>p.ol).sort((a,b)=>a.x-b.x),left=new Set(R0),by=new Map(),free=new Set(ol);
 /* linemen take the closest rusher; the big men inside come first */
 const pairs=[];for(const o of ol)for(const d of R0)pairs.push([Math.abs(o.x-d.x)+(d.dl?0:1.5),o,d]);pairs.sort((a,b)=>a[0]-b[0]);
 for(const [k,o,d] of pairs)if(k<8&&free.has(o)&&left.has(d)){free.delete(o);left.delete(d);o.mate=d;by.set(d,[o])}
 for(const p of st.O)if(p.block&&!p.ol&&(p.pos==='RB'||p.pos==='TE')){p.pb=0;let b=null,bk=p.pos==='RB'?99:7;for(const d of left){const k=Math.abs(d.x-p.x);if(k<bk){bk=k;b=d}}if(b){left.delete(b);by.set(b,[p]);p.mate=b;p.pb=1}}
 /* a lineman with nobody to block helps next door, and the best rusher gets the extra help */
 for(const o of free){let b=null,bs=-1e9;for(const [d,L] of by)if(L.length<2&&L[0].ol){const sc=(dOf(d)-oOf(L[0]))*.12-Math.abs(d.x-o.x);if(Math.abs(d.x-o.x)<5&&sc>bs){bs=sc;b=d}}if(b){by.get(b).push(o);o.mate=b}else o.mate=null}
 const lv=(me?[.26,.1,.01,-.13]:[-.14,-.02,.06,.13])[diffK],read=st.trick&&st.trick.read&&me?.2:0;st.rushT=9;
 for(const d of R0){const B=by.get(d);
  if(!B)d.arrive=rand(1.55,2.05)+(d.dl?.2:0)+hyp(d.x-st.qb.x,0)*.03+lv*.7;/* nobody has him */
  else{const o=B[0],e=(oOf(o)-dOf(d))*.017+(B[1]?RUSH.DBL:0)+(o.pos==='RB'?RUSH.RB:o.pos==='TE'?RUSH.TE:0)+(/^DT/.test(d.pos)?RUSH.DT:0)+lv-(st.fam||0)*.2-read;
   d.arrive=clamp(RUSH.T0*Math.exp(e)*Math.pow(-Math.log(1-R()),1/RUSH.K),1.75,12)}
  if(pl.pa)d.arrive+=.25;st.rushT=Math.min(st.rushT,d.arrive)}
}
/* ---------- trick plays ---------- */
function trickMove(p,t,dt){const tr=st.trick,qb=st.qb,L=st.los,rb=st.O.find(q=>q.pos==='RB');
 if(tr.k==='flea'){
  if(p===rb&&t<1.2){if(t<.38)moveTo(p,qb.x+.4,L-4.4,6.5,dt);else if(t<.8)moveTo(p,p.x,L-2.6,4.5,dt);else moveTo(p,p.x,p.y,1,dt);return true}
  if(p===qb&&st.ball.state==='held'&&st.ball.by!==qb&&t<1.2){moveTo(p,t<.4?qb.x:MID,t<.4?L-5:L-8.2,3.4,dt);return true}}
 if(tr.k==='hbp'){
  if(p===rb&&!tr.a){moveTo(p,mx(5.5),L-5.8,6.5,dt);return true}
  if(p===tr.qb0){moveTo(p,t<.5?mx(-.6):mx(4),t<.5?L-5:L-2.5,t<.5?3:4,dt);return true}}
 if(tr.k==='rev'){const sl=st.hand&&st.hand.who;
  if(p===sl&&!st.carrier){moveTo(p,qb.x+(sl.x>qb.x?1.3:-1.3),L-4.6,7.8,dt);return true}
  if(p===rb){moveTo(p,mx(11),L-2.2,6.5,dt);return true}}
 return false}
/* the option: the back stays outside and a step behind the quarterback until the ball is pitched (or it's too late) */
const optRB=()=>st&&st.play&&st.play.opt&&!st.pitched&&st.phase==='live'&&(!st.carrier||st.carrier===st.qb)?st.O.find(p=>p.pos==='RB'):null;
function optMove(p,dt){const q=st.qb,sd=Math.sign(mx(1)-MID)||1;moveTo(p,clamp(q.x+sd*4.4,1.2,W-1.2),Math.min(q.y-1.6,st.carrier?200:st.los-4.6),Math.min(p.spd,8.4),dt)}
function canPitch(){const r=optRB();return !!(r&&st.carrier===st.qb&&!st.qb.fall&&!st.dv&&!(st.hurd>0)&&!r.fall&&r.y<=st.qb.y-.2&&hyp(r.x-st.qb.x,r.y-st.qb.y)<7.5)}
function pitch(){if(!canPitch())return false;const r=optRB();st.pitched=1;
 /* whoever had committed to the quarterback needs a beat to turn and chase */
 for(const d of st.D)if(!d.dl&&hyp(d.x-st.qb.x,d.y-st.qb.y)<5&&d.react<st.t+.5)d.react=st.t+rand(.3,.55);
 st.carrier=r;st.ball={state:'held',by:r};st.steer=null;st.steerDefault=null;st.juke=st.spin=0;st.aj=0;r.blk=null;
 st.banner={txt:'PITCH',t:.6,T:.6,k:'good',team:st.info.off.t,mini:1};sfx('whoosh',.6);hooks.phase('run');return true}
function trickEvents(t){const tr=st.trick,rb=st.O.find(q=>q.pos==='RB'),b=st.ball;
 if(tr.k==='flea'){
  if(!tr.a&&t>=.38&&b.state==='held'&&b.by===st.qb){st.ball={state:'held',by:rb};tr.a=1}
  else if(tr.a===1&&t>=.95&&st.ball.state==='held'&&st.ball.by===rb){st.ball={state:'held',by:st.qb};tr.a=2;st.banner={txt:'FLEA FLICKER',t:.8,T:.8,k:'good',team:st.info.off.t,mini:1}}}
 if(tr.k==='hbp'&&!tr.a&&t>=.42&&b.state==='held'&&b.by===st.qb){tr.qb0=st.qb;st.qb=rb;rb.route=null;rb.block=false;st.ball={state:'held',by:rb};tr.a=1}
 if(tr.k==='hook'&&!tr.a&&st.caught&&st.carrier===st.caught&&st.caught.pos==='WR1'){if(tr.ct==null)tr.ct=t;
  const c=st.carrier;if(t-tr.ct>=.4&&!c.fall){if(rb&&!rb.fall&&hyp(rb.x-c.x,rb.y-c.y)<8&&rb.y<=c.y+1.5){
    tr.a=1;tr.from=c;rb.route=null;st.carrier=rb;st.ball={state:'held',by:rb};st.caught=rb;st.steer=null;st.steerDefault=null;
    st.banner={txt:'HOOK AND LATERAL',t:.9,T:.9,k:'good',team:st.info.off.t,mini:1};sfx('crowd',.7)}else tr.a=-1}}}

/* ---------- update ---------- */
function hist(p){p.hist.push({t:st.t,x:p.x,y:p.y});while(p.hist.length&&p.hist[0].t<st.t-1)p.hist.shift()}
function past(p,lag){const h=p.hist;for(let i=h.length-1;i>=0;i--)if(h[i].t<=st.t-lag)return h[i];return h[0]||p}
/* players have momentum: they speed up, slow down and lean into turns (about a fifth of a second to full speed)
   instead of snapping to a new direction in one frame */
const ACC=32,ACC_D=48;
function moveTo(p,tx,ty,spd,dt,acc){const A=(acc||(p.side==='D'?ACC_D:ACC))*(p.agi||1),a=A*dt,dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);
 if(d<.01){const v=hyp(p.vx,p.vy);if(v<=a){p.vx=p.vy=0}else{p.vx-=p.vx/v*a;p.vy-=p.vy/v*a;p.x+=p.vx*dt;p.y+=p.vy*dt}return}
 const want=Math.min(spd,d/dt,Math.sqrt(2*A*d)+.4),wx=dx/d*want,wy=dy/d*want;let ex=wx-p.vx,ey=wy-p.vy;const em=hyp(ex,ey);if(em>a){ex*=a/em;ey*=a/em}
 p.vx+=ex;p.vy+=ey;p.x+=p.vx*dt;p.y+=p.vy*dt}
function runRoute(p,dt){
 if(p.stopped){if(p.chase!=null&&st.t-p.chase<.05)return;/* he's going after the ball: don't hit the brakes */moveTo(p,p.x,p.y,0,dt,40);return}
 const w=p.route[p.ri];
 if(!w){moveTo(p,p.x+p.dx*6,p.y+p.dy*6,p.spd,dt,30);if(p.x<.8||p.x>W-.8){p.x=clamp(p.x,.8,W-.8);p.stopped=true}return}
 const dx=w[0]-p.x,dy=w[1]-p.y,d=hyp(dx,dy);
 /* at each break the receiver plants: the sharper the cut, the more speed he gives up, then he drives out of it */
 if(d<.5){p.ri++;if(w[2]){p.stopped=true;return}const nw=p.route[p.ri];
  if(nw){const ax=nw[0]-p.x,ay=nw[1]-p.y,an=hyp(ax,ay)||1,v=hyp(p.vx,p.vy)||1,cos=(p.vx*ax+p.vy*ay)/(v*an);if(cos<.6){const k=cos<-.2?.3:cos<.2?.5:.72;p.vx*=k;p.vy*=k;p.plant=.16}}return}
 p.dx=dx/d;p.dy=dy/d;moveTo(p,w[0]+p.dx*1.2,w[1]+p.dy*1.2,p.spd*.96,dt,30);
}
const elig=()=>st.O.filter(p=>p.route);
function nearestD(x,y,excl){let b=null,bd=1e9;for(const d of st.D){if(d===excl)continue;const k=hyp(d.x-x,d.y-y);if(k<bd){bd=k;b=d}}return [b,bd]}

/* every move and its recharge counts down here; a pump fake lets go of a throw you made while he was faking */
const HURD=.52,TIMERS=['juke','jukeCd','spin','spinCd','stiff','stiffCd','slow','truck','truckCd','hurd','hurdCd','pumpCd'];
function cool(dt){for(const k of TIMERS)st[k]=Math.max(0,(st[k]||0)-dt);
 if(st.hurdler){st.hurdler.hop=st.hurd>0?Math.sin((1-st.hurd/HURD)*Math.PI)*.85:0;if(!(st.hurd>0))st.hurdler=null}
 if(st.pumpT>0){st.pumpT-=dt;if(st.pumpT<=0&&st.thrQ){const q=st.thrQ;st.thrQ=null;q()}}}
function update(dt){
 for(const p of st.O)if(p.leap){p.leap.t+=dt;const k=p.leap.t/.5;p.hop=k<1?Math.sin(k*Math.PI)*.55:0;if(k>=1)p.leap=null}/* a receiver going up for the ball */
 const t=st.t+=dt,qb=st.qb,L=st.los,pl=st.play,ball=st.ball,car=st.carrier;
 if(ball.state==='loose'){looseUpd(dt);return}
 for(const p of st.O)hist(p);
 for(const p of st.O){if(p.reach>0)p.reach-=dt;if(p.throwT>0)p.throwT-=dt}for(const p of st.D)if(p.reach>0)p.reach-=dt;
 cool(dt);
 /* offense */
 for(const p of st.O){
  if(p===car){runCarrier(p,dt);continue}
  if(st.trick&&trickMove(p,t,dt))continue;
  if(pl.opt&&p.pos==='RB'&&optRB()===p){optMove(p,dt);continue}
  if(p.blk&&(car||pl.k!=='pass')&&t>.15){blockFor(p,dt);continue}
  if(car&&p!==car){p.vx*=.9;p.vy*=.9;continue}
  if(p===qb){
   if(st.hand&&st.hand.who===qb&&t<st.hand.at)moveTo(p,p.x+(st.hand.hole-MID)*.3,L-4.4,5.5,dt);
   else if(st.hand&&t<st.hand.at)moveTo(p,mx(-.6),L-5.2,3,dt);
   else if(pl.k==='pass'&&ball.state==='held'&&ball.by===qb){
    const boot=pl.id==='boot'||(st.trick&&st.trick.k==='hbp'),bx=boot&&t>=.55?mx(6.5):MID,by=boot&&t>=.55?L-4.6:L-7.2;
    const pv=pocketV();if((pv||st.pkM)&&!(pl.pa&&t<.4)&&!(st.trick&&!st.trick.a&&t<1)){movePocket(p,pv,dt);if(st.carrier)continue}
    else if(pl.pa&&t<.55)moveTo(p,mx(-1.2),L-5.2,3,dt);
    else if(hold&&hold.aim&&aimPt&&!st.ai)moveTo(p,clamp(bx+(aimPt.x-bx)*.22,bx-3.2,bx+3.2),by+(aimPt.y-L>14?1.4:0),boot?4.6:3.2,dt);
    else moveTo(p,bx,by,boot?5.4:4.5,dt);
    if(st.ai)aiQB(t);
   }
   continue;
  }
  if(p.ol||p.pb){const m=p.mate;if(m&&pl.k==='pass'){
    /* pass protection is a shoving match: he stays square in front of his man, between him and the quarterback, and gets driven back
       as the rusher pushes; once beaten he can only turn and chase */
    if(p.beat){moveTo(p,qb.x,qb.y,2.2,dt)}
    else if(m.role==='rush'||m.dl){const dx=qb.x-m.x,dy=qb.y-m.y,k=hyp(dx,dy)||1,o=Math.min(.95,k*.5);moveTo(p,m.x+dx/k*o,Math.max(L-6.5,m.y+dy/k*o),6,dt)}
    else moveTo(p,(m.x+qb.x)/2,Math.max(L-3.5,(m.y+qb.y)/2),3,dt)}
   else if(m){const c2=car||st.hand.who,dx=c2.x-m.x,dy=c2.y-m.y,k=hyp(dx,dy)||1;moveTo(p,m.x+dx/k*.95,m.y+dy/k*.95,3.4,dt)}
   else moveTo(p,p.x,L+.8,2.5,dt);continue}
  if(p.route&&t>.08)runRoute(p,dt);
  else if(p.block&&p.pos==='RB'){const b=st.D.find(d=>d.role==='rush'&&!d.dl);moveTo(p,b?clamp(b.x,MID-4,MID+4):mx(-2.5),L-4.5,5,dt)}
  else if(p.pos==='RB'&&st.hand&&st.hand.who===p&&t<st.hand.at)moveTo(p,mx(.4),L-4.3,6,dt);
  else if(p.block)moveTo(p,p.x,L+.3,2,dt);
 }
 if(t<.1&&!st.O[3].mate){/* pair each lineman with the nearest pass rusher */for(const p of st.O.filter(q=>q.ol)){let b=null,bd=1e9;for(const d of st.D.filter(d=>d.role==='rush'||d.dl)){const k=Math.abs(d.x-p.x);if(k<bd){bd=k;b=d}}p.mate=b}}
 if(st.ctl&&!st.ctlPk&&pl.k==='pass'&&ball.state==='held'&&ball.by===qb&&!car&&st.ctl.role!=='rush'&&t>.25&&st.ctl.y<L+2.2&&Math.abs(st.ctl.x-qb.x)<8)pickUp(st.ctl,t);
 if(st.trick)trickEvents(t);
 /* handoff */
 if(st.hand&&!car&&t>=st.hand.at&&ball.state==='held'){st.carrier=st.hand.who;st.ball={state:'held',by:st.hand.who};st.steerDefault=st.hand.hole;hooks.phase('run')}
 /* ball in the air */
 if(ball.state==='air')flight(dt);
 /* defense */
 const c=st.carrier;
 for(const d of st.D){
  if(d.stun>0){d.stun-=dt;d.vx=d.vy=0;if(d.stun<=0)d.dive=null;continue}
  /* the defender you control runs where you drag (or the arrow keys point); let go and he plays his assignment */
  if(d===st.ctl&&ctlDrive(d,dt,t))continue;
  if(t<d.react)continue;
  if(c&&(d.role!=='rush'||c!==qb||true)){
   if(d.engaged>t){/* a drive block: the stronger, heavier man moves the other one (downfield if the blocker wins, into the backfield if not) */
    const bl=st.O.find(o=>(o.blk===d&&o.lock)||(o.ol&&o.mate===d&&hyp(o.x-d.x,o.y-d.y)<1.6));
    if(bl&&c!==qb){const k=((bl.o||st.info.off.t.o)-(d.o||st.info.def.t.d))*.04+((bl.wt||300)-(d.wt||280))*.004,push=clamp(.5+k,-1.1,1.5);moveTo(d,d.x+(c.x-d.x)*.05,d.y+push*.4,Math.abs(push)+.3,dt)}
    else moveTo(d,c.x,d.y+.2,.4,dt);continue}
   if(d.role==='man'||d.role==='zone'){if(!d.pursueAt)d.pursueAt=t+(c.y>L+1||ball.state!=='held'||c!==st.hand?.who?.25:.6);if(t<d.pursueAt){cover(d,dt);continue}}
   const lead=clamp(hyp(c.x-d.x,c.y-d.y)/11,0,.95)*(d.ang!=null&&d.y>c.y+2?d.ang:1);
   moveTo(d,c.x+c.vx*lead,c.y+c.vy*lead,d.spd*(d.dl?.95:1)*(c!==qb?(mine()&&st.caught?[1.13,1.2,1.24,1.29][diffK]+st.fam*.05:st.caught&&st.ai?[1.27,1.23,1.2,1.17][diffK]:st.hand&&st.mode!=='ret'?(d.y<c.y-.5?RUN.CH:1.08):1.13):1),dt);/* nobody runs down a back who's already past him unless he's plainly faster */
   continue;
  }
  if(ball.state==='air'){
   const b=ball,f=(t-b.t0)/b.T;
   if(hyp(d.x-b.tx,d.y-b.ty)<10&&t-b.t0>breakT()&&d.role!=='rush'){moveTo(d,b.tx,b.ty,d.spd*lvl('brk'),dt);continue}/* the ball is quicker now, so defenders break on it a beat sooner */
  }
  if(d.role==='rush'){
   if(d.bite>0){d.bite-=dt;moveTo(d,d.x,L+1,3,dt);continue}
   const mvd=st.pkM>0,rem=Math.max(.06,d.arrive-t),dist=hyp(qb.x-d.x,qb.y-d.y),tq=mvd?past(qb,.09):qb;
   /* while a blocker is on him he can only push the pocket back (stronger and heavier pushes faster); the man who wins sheds him late and closes */
   const bl=st.O.find(o=>(o.ol||o.pb)&&o.mate===d&&!o.beat&&hyp(o.x-d.x,o.y-d.y)<1.6);let v=clamp(dist/rem,0,8);
   if(bl){if(t>d.arrive-dist/6.5-.1){bl.beat=true;bl.stun=.25;sfx('hit',.3)}else v=Math.min(v,clamp(1.2+((d.o||80)-(bl.o||80))*.03+((d.wt||270)-(bl.wt||310))*.004,.35,2.6))}
   if(!mvd&&dist<2.7)v=Math.min(v,3.8);/* the last two yards are through a blocker's arms: that's pressure, and your chance to get rid of it */
   if(mvd&&!bl)v=clamp(v,d.spd*.8,d.spd*[1.08,1.14,1.2,1.25][diffK]);moveTo(d,tq.x,tq.y,v,dt);continue;
  }
  if(d.bite>0){d.bite-=dt;moveTo(d,d.x,L+2.5,4,dt);continue}
  cover(d,dt);
 }
 if(st.pkM>.45&&!st.spy&&t>st.rushT+.1&&mine()&&ball.state==='held'&&ball.by===qb&&!c)spyOn(t);
 /* sack */
 if(pl.k==='pass'&&ball.state==='held'&&ball.by===qb&&!st.carrier){
  for(const d of st.D)if((d.role==='rush'||d===st.ctl)&&!(d.stun>0)&&hyp(d.x-qb.x,d.y-qb.y)<(d.lunge>0?1.35:1)){
   if(d.lunge>0&&R()<.16){d.lunge=0;return loose(qb,d)}/* your big hit can knock it loose */
   const y=Math.round(Math.min(-1,qb.y-L));burst(qb.x,qb.y,16,1.1);bump(.8);sfx('hit',1.2);
   {const a=Math.atan2(-(qb.y-d.y),qb.x-d.x);qb.fall={t:0,a};d.dive={t:0,a};qb.vx=qb.vy=d.vx=d.vy=0;tackled(qb,d,R()<.45?'big':'wrap');const m=st.D.filter(q=>q!==d&&!q.fall&&!q.dive).sort((p,q)=>hyp(p.x-d.x,p.y-d.y)-hyp(q.x-d.x,q.y-d.y))[0];react(m,'pump',.35)}
   end({kind:'sack',y,text:`${sh(qb.name)} sacked by ${sh(d.name)} for a loss of ${-y}.`},`SACKED`,'bad');return}
 }
 if(st.info.pens&&pl.k==='pass'&&st.mode!=='ret')roughing(t);
 /* tackles */
 if(st.carrier&&st.phase==='live'){if(!st.roomSaid&&st.carrier.y>st.los+12&&st.mode!=='ret'||!st.roomSaid&&st.mode==='ret'&&st.carrier.y>st.los+25){const [,dd]=nearestD(st.carrier.x,st.carrier.y);if(dd>5){st.roomSaid=1;say('room')}}tackles()}
 camY+=(camTarget()-camY)*Math.min(1,dt*4);
}
function blockFor(p,dt){
 const d=p.blk,c=st.carrier||st.qb;
 if(p.lock){if(d.engaged>st.t){const dx=c.x-d.x,dy=c.y-d.y,k=hyp(dx,dy)||1;moveTo(p,d.x+dx/k*.95,d.y+dy/k*.95,6,dt)}else{p.blk=null;p.lock=false}return}
 {const dx=c.x-d.x,dy=c.y-d.y,k=hyp(dx,dy)||1,lead=st.mode==='ret'?Math.min(1.2,k*.15):0;moveTo(p,d.x+dx/k*lead,d.y+dy/k*lead,p.spd*(st.mode==='ret'?.95:.85),dt)}
 if(hyp(p.x-d.x,p.y-d.y)<1.25&&!(d.engaged>st.t)){p.lock=true;d.engaged=st.t+clamp((st.mode==='ret'?(st.kind==='punt'?rand(.45,1.05):rand(.55,1.35)):rand(.7,1.7))+(st.info.off.t.o-st.info.def.t.d)*.02,.4,2.4);sfx('hit',.25)}
}
function cover(d,dt){
 const L=st.los;
 if(d.role==='man'&&d.mark){
  const m=d.mark,vert=m.vy>5.5&&(mine()||m.y>L+5),lag=(vert?(mine()?[.2,.1,.05,.02][diffK]:[.06,.11,.14,.17][diffK]):clamp(lvl('lag')+((m.o||st.info.off.t.o)-(d.o||st.info.def.t.d))*.004,.04,.45))*(1-(st.fam||0)*.85),h=past(m,lag),far=vert&&d.y<m.y-1.2?(mine()?[1,1.05,1.08,1.13]:[1.1,1.08,1.06,1.03])[diffK]:1;/* on a deep route he turns and runs with him */
  const deep=m.stopped?(mine()?[2,1.75,1.5,1.15][diffK]:1.5)-(st.fam||0):m.y>L+9||(vert&&mine())?.9+(st.fam||0)*.7:vert?.5:-.2-(st.fam||0)*.8,ins=(m.x<MID?1:-1)*(mine()&&!vert?[.5,.7,.95,1.15][diffK]:.5);
  moveTo(d,h.x+ins,h.y+deep,d.spd*(1.04+(st.fam||0)*.09)*far,dt);return;
 }
 if(d.role==='zone'){
  /* Cover 2: the middle defender runs with a seam or post that splits the two safeties */
  if(mine()&&st.cov==='C2'&&d.pos==='NB'){let m=null;for(const p of elig())if(p.vy>5&&p.y>L+5&&Math.abs(p.x-MID)<13&&(!m||Math.abs(p.x-d.x)<Math.abs(m.x-d.x)))m=p;
   if(m){const h=past(m,.1);moveTo(d,h.x+(m.x<MID?.6:-.6),h.y+1,d.spd*[.98,1.02,1.06,1.09][diffK],dt);return}}
  const z=d.zone;let best=null,bd=1e9;
  for(const p of elig()){const k=hyp(p.x-z.x,p.y-z.y);if(k<z.r*1.25){const score=z.deep?-p.y:k;if(score<bd){bd=score;best=p}}}
  let tx=z.x,ty=z.y;
  const run=z.deep;let v=lvl('zv')+(st.fam||0)*.1;
  if(best){const h=past(best,run?.12:lvl('zl'));tx=h.x;ty=z.deep?Math.max(h.y+(run?3:2.2),z.y-3):h.y-(1.2+(st.fam||0)*.5)*(best.stopped?-1:Math.abs(best.vx)>4.5?.1:1);
   /* a man sitting down in a curl gets covered over the top and from the inside, not by somebody standing in front of him; a crosser gets trailed */
   if(!z.deep&&best.stopped)tx+=(best.x<MID?1:-1)*(1.5+lvl('zl')*2-(st.fam||0)*1.4);
   /* deep defenders carry a route all the way instead of stopping at the edge of their zone, and turn to run before he's past them */
   if(run&&best.y>d.y-6&&best.vy>4){v=(mine()?[.98,1.04,1.07,1.12]:[1.09,1.06,1.03,1])[diffK]+(st.fam||0)*.08;tx=clamp(tx,z.x-z.r,z.x+z.r)}
   else{const dx=tx-z.x,dy=ty-z.y,dd=hyp(dx,dy);if(dd>z.r){tx=z.x+dx/dd*z.r;ty=z.y+dy/dd*z.r}}}
  moveTo(d,tx,ty,d.spd*v,dt);
 }
}
/* a ball knocked off a defender's hand or bobbled off a receiver's: it pops up, live, and either side can catch it */
function popUp(x,y,b,txt){const a=Math.atan2(b.ty-b.sy,b.tx-b.sx)+rand(-.9,.9),k=rand(1.5,4);
 st.ball={state:'air',sx:x,sy:y,tx:clamp(x+Math.cos(a)*k,.5,W-.5),ty:y+Math.sin(a)*k,T:rand(.55,.8),t0:st.t,lob:true,hh:1.7,h0:clamp(b.h||1,.8,2),target:null,spot:false,tip:true,tipped:true,x,y,h:b.h||1};
 st.banner={txt,t:.9,T:.9,k:'',team:st.info.def.t,mini:1};sfx('crowd',.5)}
/* where a receiver will be in `rem` seconds if he keeps running his route: around his cuts, stopped at the end of a curl, along the sideline */
function ahead(p,rem){if(p.stopped||!p.route)return [p.x,p.y];
 let x=p.x,y=p.y,left=rem*p.spd*.96,ux=p.vx,uy=p.vy;const v=hyp(p.vx,p.vy);if(v<p.spd*.8)left-=(p.spd-v)*(p.spd-v)/(2*ACC);/* still getting up to speed */
 for(let i=p.ri;i<p.route.length&&left>0;i++){const w=p.route[i],dx=w[0]-x,dy=w[1]-y,d=hyp(dx,dy);if(d<.01)continue;const n=hyp(ux,uy)||1,cos=(ux*dx+uy*dy)/(n*d);if(i>p.ri&&cos<.6)left-=p.spd*(cos<.2?.1:.05);/* he slows to cut */
  ux=dx/d;uy=dy/d;if(left<=d)return [x+ux*Math.max(0,left),y+uy*Math.max(0,left)];x=w[0];y=w[1];left-=d;if(w[2])return [x,y]}
 const n=hyp(ux,uy)||1;if(left>0){x+=ux/n*left;y+=uy/n*left}return [clamp(x,.8,W-.8),y]}
/* how far a ball at x,y is from his hands. He reaches a little farther for one just past him than for one to the side: on screen it's going right by his head */
const offBy=(p,x,y)=>hyp(p.x-x,y>p.y?(y-p.y)*.78:p.y-y);
/* the man for a ball thrown to a spot: whoever his route brings closest to it when it comes down, not whoever is closest right now */
function catcher(b){const rem=Math.max(0,b.T-(st.t-b.t0));let best=null,bd=5.5;for(const p of elig()){const a=ahead(p,rem),k=hyp(a[0]-b.tx,a[1]-b.ty);if(k<bd){bd=k;best=p}}return best}
/* how many yards short of the ball he'd be even at a full sprint */
const shortBy=(p,b)=>hyp(p.x-b.tx,p.y-b.ty)-p.spd*1.06*Math.max(0,b.T-(st.t-b.t0));
function aimAt(b,p){const o=b.target;if(o===p)return;if(o){if(b.held)o.stopped=false;o.leap=null;o.hop=0}/* the first man goes back to his route */b.target=p;b.held=false}
function flight(dt){
 /* it leaves the hand on line and the wind bends it over as it travels (the drift is already in where it lands) */
 const b=st.ball,f=(st.t-b.t0)/b.T,fm=Math.min(f,1),dr=b.dr||0,bx=b.sx+(b.tx-dr-b.sx)*fm+dr*fm*fm,by=b.sy+(b.ty-b.sy)*Math.min(f,1);
 b.x=bx;b.y=by;b.h=4*(b.hh||(b.lob?5.5:1.2))*fm*(1-fm)+(b.h0||1.9)*(1-fm)+(b.he==null?1:b.he)*fm;/* out of his hand at head height, down to the receiver's chest (b.he) */
 if(b.spot&&f>.2&&!b.target){const p=catcher(b);if(p)aimAt(b,p)}
 /* he can't get there and somebody else can: it's the other man's ball */
 if(!b.tip&&f>.3&&(!b.target||shortBy(b.target,b)>1.2)){let o=null,bk=.5;for(const p of elig()){const k=shortBy(p,b);if(p!==b.target&&k<bk&&hyp(p.x-b.tx,p.y-b.ty)<6){bk=k;o=p}}if(o)aimAt(b,o);
  /* it's going past everybody, but right through one of them on the way: he can reach out and take it */
  else if(f>.45&&f<1&&b.h<2.4&&!b.tipped&&!b.lob)for(const p of elig())if(hyp(p.x-bx,p.y-by)<.75){aimAt(b,p);b.cut=1;break}}
 const r=b.target;
 /* a ball he won't get to looks like one: too long sails over his head, too short dies at his feet */
 if(r&&!b.tip&&f>.45){const rem=Math.max(.02,b.T-(st.t-b.t0)),lost=offBy(r,b.tx,b.ty)-r.spd*rem>(rem>.25?1:1.45),hw=!lost?1:b.ty>r.y+.6?3.5:b.ty<r.y-.6?.25:1;b.he=(b.he==null?1:b.he)+(hw-(b.he==null?1:b.he))*Math.min(1,dt*2.6/rem)}
 /* the receiver attacks the ball: he breaks off his route, works back to it and goes up for it */
 if(r&&f>.3&&hyp(r.x-b.tx,r.y-b.ty)<(b.spot?5.5:3.6)){if(!r.stopped){r.stopped=true;b.held=true}r.chase=st.t;moveTo(r,b.tx,b.ty,r.spd*1.06,dt);
  {const rem=b.T-(st.t-b.t0),k=hyp(b.tx-r.x,b.ty-r.y);if(!b.tip&&rem<.22&&k>.9&&k<3.4){const q=Math.min(5*dt,k-.9);r.x+=(b.tx-r.x)/k*q;r.y+=(b.ty-r.y)/k*q}}/* just short of it: he stretches out for it at the last instant */
  if(f>.85&&!r.leap)r.leap={t:0}}
 {const d=st.ai&&st.ctl;if(d&&d.bk&&!(d.stun>0)&&!b.tipped&&(b.lob?f>.72:f>.15)){const k=hyp(d.x-bx,d.y-by),q=b.target||elig().reduce((m,p)=>hyp(p.x-bx,p.y-by)<hyp(m.x-bx,m.y-by)?p:m),inFront=q&&hyp(q.x-bx,q.y-by)<k-.1;if(k<(d.bk==='swat'?1.45:1.05)){const how=d.bk;d.bk=null;d.reach=.35;b.tipped=true;sfx('hit',.5);
  if(how==='swat'){drop(bx,by,b,.1,-2.5,7,Math.atan2(b.sy-b.ty,b.sx-b.tx));return end({kind:'inc',text:`${sh(st.qb.name)} pass swatted away by ${sh(d.name)}.`},'SWATTED','bad')}
  if(R()<clamp(([.42,.34,.27,.22][diffK]+((d.o||80)-80)*.008+(k<.5?.12:0))*(inFront?.4:1),.05,.6))return pick(d,bx,by);
  if(R()<.4)return popUp(bx,by,b,'TIPPED!');d.stun=.35;st.banner={txt:'OFF HIS HANDS',t:.8,T:.8,k:'',team:st.info.def.t,mini:1}}}}
 const up2=b.goQ==='perfect'||b.goQ==='good';
 for(const d of st.D){
  if(d.role==='rush')continue;
  const can=b.lob?f>.8:f>.22;
  if(can&&f<1&&hyp(d.x-bx,d.y-by)<(b.lob?.8:.7)&&!b.tipped){
   /* a receiver standing at the spot has his body between the ball and a defender coming from behind him: that's a contested catch, not a free swat */
   if(b.goQ==='perfect'&&r&&f>.5&&hyp(r.x-b.tx,r.y-b.ty)<2)continue;/* you went up at the right time: he gets there first */
   if(r&&f>.6){const rd=hyp(r.x-b.tx,r.y-b.ty);if(rd<1.6&&rd<hyp(d.x-b.tx,d.y-b.ty)+.35)continue}
   b.tipped=true;sfx('hit',.4);d.reach=.3;const pr=(b.lob?.07:.09)*(mine()?pickK():1),r2=R();
   if(r2<pr)return pick(d,bx,by);
   /* about one in five deflections pops straight up: a live ball that either team can catch */
   if(r2<pr+(b.lob?.07:.13))return popUp(bx,by,b,'TIPPED!');
   drop(bx,by,b,.3,rand(.5,3.5),5);return end({kind:'inc',text:`${sh(st.qb.name)} pass broken up by ${sh(d.name)}.`},'BROKEN UP','bad');
  }
 }
 /* a tipped ball: the closest receiver and the closest defenders all go get it */
 if(b.tip){let o=null,od=1e9;for(const p of elig()){const k=hyp(p.x-b.tx,p.y-b.ty);if(k<od){od=k;o=p}}if(o&&od<7){o.stopped=true;o.chase=st.t;moveTo(o,b.tx,b.ty,o.spd,dt)}
  if(f>=1){const [d,dd]=nearestD(b.tx,b.ty);const dOk=d&&d.role!=='rush'&&dd<1.7,oOk=o&&od<1.7;
   /* a defender alone under it catches it about 40% of the time; with a receiver there too, the closer man usually wins */
   if(dOk&&(oOk?(dd<od-.3||R()<.35*pickK()):R()<.4*pickK())){d.reach=.3;return pick(d,b.tx,b.ty)}
   if(oOk){o.reach=.35;st.catchY=o.y;st.carrier=o;st.ball={state:'held',by:o};st.caught=o;st.grade={txt:'CAUGHT THE TIP',x:b.tx,y:b.ty,t:1.3,good:true};say('catch');st.steer=null;st.steerDefault=null;st.slow=Math.max(st.slow,.4);for(const q of st.D)q.pursueAt=st.t+.08;yacBlocks(o);sfx('catch');hooks.phase('run');return}
   sail(b);return end({kind:'inc',text:`${sh(st.qb.name)} pass tipped and falls incomplete.`},'INCOMPLETE','bad')}
  return}
 if(b.cut)return arrive(b,r,bx,by);
 if(f>=1){
  /* it's down: whoever is standing there gets his chance, even if the ball was meant for somebody else */
  let c=r;if(!c||offBy(c,b.tx,b.ty)>1.6){let bd=1.6;for(const p of elig()){const k=offBy(p,b.tx,b.ty);if(k<bd){bd=k;c=p}}if(c&&c!==r)aimAt(b,c)}
  arrive(b,c,b.tx,b.ty)}
}
/* how he catches it, how he goes down, how he reacts: only the drawing looks at these, and the replay keeps them */
function catchPose(r,b,miss,up){const e=Math.min(r.x,W-r.x),lat=b.tx-r.x;
 const k=e<1.9?'toe':up||st.contested?'high':miss>1.05?(Math.abs(lat)>.55?'one':'low'):r.vy>4.2?'over':b.lob?'high':'chest';
 r.ck={k,t:0,sd:k==='toe'?(r.x<W/2?-1:1):lat<0?-1:1};if(k==='toe')for(let i=0;i<7;i++)parts.push({x:r.x+rand(-.3,.3),y:r.y+rand(-.3,.3),z:0,vx:r.ck.sd*rand(.5,2.5),vy:rand(-1,1),vz:rand(2,5),l:rand(.3,.6),c:R()<.6?'#3f8a3f':'#e9ecef'})}
const tackled=(c,d,k)=>{if(c.fall){c.fall.k=k;c.fall.m=d}if(d&&d.dive){d.dive.k=k;d.dive.m=c}},react=(p,k,w)=>{if(p&&!p.fall)p.rx={k,t:-(w||0)}};
/* the ball gets to the receiver (or to nobody) at x,y */
function arrive(b,r,x,y){
  if(!r){const [d,dd]=nearestD(x,y);if(d&&d.role!=='rush'&&dd<1.2&&R()<.3*pickK())return pick(d,x,y);
   sail(b);return end({kind:'inc',text:`${sh(st.qb.name)} pass falls incomplete with no receiver there.`},'INCOMPLETE','bad')}
  const miss=offBy(r,x,y),Q=b.goQ,gF=Q==='perfect'?.66:Q==='good'?.84:Q==='early'?1.15:1,gP=Q==='perfect'?.5:Q==='good'?.75:Q==='early'?1.2:1;/* going up for it: timing wins the catch */
  if(miss>(Q==='perfect'?2.1:Q==='good'?1.85:1.6)){if(b.spot)st.grade={txt:y>r.y?'OVERTHROWN':'OFF TARGET',x,y,t:1.3,good:false};
   /* still not there: he lays out for it and you can see it was out of reach */
   if(miss<3.4&&!r.fall){const a=Math.atan2(y-r.y,x-r.x),k=Math.min(1,miss-1);r.dive={t:0,a:Math.atan2(-Math.sin(a),Math.cos(a))};r.gl={dx:Math.cos(a)*k,dy:Math.sin(a)*k,t:0}}
   sail(b);return end({kind:'inc',text:`${sh(st.qb.name)} pass ${y>r.y?'overthrown':'off target'}, intended for ${sh(r.name)}.`},'INCOMPLETE','bad')}
  const [d,sep]=nearestD(r.x,r.y),me=mine(),roll=R(),hands=r.o?(r.o-80)*.006:0,up2=Q==='perfect'||Q==='good';
  /* one smooth curve: a man in his face is a fight, a yard and a half away he can still get a hand in, past about two and a half he's open.
     Who they are moves it, and so does going up at the right time. Your level doesn't: it's the same catch at every level */
  const cl=clamp((2.5-sep)/2.1,0,1),edge=((r.o||80)-(d.o||80))*(b.lob?.009:.008)+hands*.5,
   /* body position: with the defender on his back he shields the ball; a defender who gets between him and the ball is the dangerous one */
   bx=x-b.sx,by=y-b.sy,wild=clamp((b.off||0)-.5,0,2.5),/* a ball he has to reach for is easier to knock away and easier to drop: that's where the quarterback's accuracy shows */
   side=d&&sep>.05?((d.x-r.x)*bx+(d.y-r.y)*by)/(sep*(hyp(bx,by)||1)):0,body=b.lob?1-side*.12:1-side*.38,
   bk=cl>0?clamp((.55+wild*.13)*body*Math.pow(cl,1.35)-edge*Math.min(1,cl*1.6),.01,.75)*gF:0,pk=sep<1?(1-side*.6)*(b.lob?.035:.05)*(1.15-sep*.6)*(me?pickK()*gP:1):0;
  if(sep<.8)d.reach=.35;
  if(roll<pk)return pick(d,r.x,r.y);
  if(roll<pk+bk)return breakUp(b,r,d,sep);
  if(sep<.8)st.contested=1;
  else if(!up2&&R()<clamp(.08+wild*.09-hands*.45,.03,.26)){if(R()<.3)return popUp(r.x,r.y,b,'BOBBLED!');drop(r.x,r.y,b,.22,rand(1.2,2.6),2.4);r.reach=.35;react(r,'head',.5);return end({kind:'inc',text:`${sh(r.name)} drops it.`},'DROPPED','bad')}
  st.catchY=r.y;st.carrier=r;st.ball={state:'held',by:r};st.caught=r;st.lob=b.lob;say('catch');
  catchPose(r,b,miss,up2);if(b.spot){const g=st.contested?'CONTESTED CATCH':miss<.7?'DIME':miss<1.3?'ON TARGET':'CATCHABLE';st.grade={txt:g,x,y,t:1.3,good:miss<1.3||!!st.contested}}
  if(up2){st.grade={txt:st.contested?(Q==='perfect'?'MOSSED HIM!':'WINS IT!'):Q==='perfect'?'PERFECT TIMING':'NICE GRAB',x,y,t:1.3,good:true};if(st.contested)sfx('crowd',.8)}
  if(st.contested){sfx('crowd',.7);bump(.3)}
  st.steer=null;st.steerDefault=null;st.slow=Math.max(st.slow,.4);
  for(const dd of st.D)dd.pursueAt=st.t+.08;
  yacBlocks(r);sfx('catch');
  hooks.phase('run');
}
/* a pass defended, and you can see why: he dives in and gets a hand on it, or hits the receiver just as it arrives */
function breakUp(b,r,d,sep){if(sep<.8&&R()<.16)return popUp(r.x,r.y,b,'OFF HIS HANDS!');
 /* right on top of each other you'd only see one of them: he comes around the side he's nearer to */
 const a=sep<.8?(Math.abs(d.x-r.x)>.15?(d.x<r.x?0:Math.PI):r.x>MID?0:Math.PI):Math.atan2(r.y-d.y,r.x-d.x),cv=(d.vx-r.vx)*Math.cos(a)+(d.vy-r.vy)*Math.sin(a),hit=sep<1.3&&cv>2.5&&R()<.6;
 r.reach=.35;d.reach=.4;{const k=hit?.6:1.25,mx=r.x-Math.cos(a)*k-d.x,my=r.y-Math.sin(a)*k-(sep<.8?.25:0)-d.y;d.gl={dx:mx,dy:my,t:0}}
 if(hit){r.fall={t:0,a:Math.atan2(-Math.sin(a),Math.cos(a))};burst(r.x,r.y,12,.9);bump(.5);sfx('hit',1.1)}else{if(sep>.8)d.dive={t:0,a:Math.atan2(-Math.sin(a),Math.cos(a))};else react(d,'wag',.45);sfx('hit',.5)}
 drop(r.x-Math.cos(a)*.3,r.y-Math.sin(a)*.3,b,hit?.15:.3,hit?rand(1.5,3.2):rand(.5,3),hit?3:5,a);
 return end({kind:'inc',text:hit?`${sh(st.qb.name)} to ${sh(r.name)}, knocked loose by ${sh(d.name)}.`:`${sh(st.qb.name)} pass broken up by ${sh(d.name)}.`},hit?'KNOCKED LOOSE':'BROKEN UP','bad')}
/* ---------- the ball after the play: it bounces and rolls like the odd-shaped thing it is, and only the drawing cares ---------- */
/* knocked down, dropped or swatted at x,y: it keeps `keep` of its speed, gets knocked `kick` yards a second sideways (along `a` if a hand pushed it) and goes up at vh */
function drop(x,y,b,keep,vh,kick,a){const T=b.T||1,q=a==null?R()*6.283:a+rand(-.8,.8);st.ball={state:'loose',dead:1,x,y,vx:(b.tx-b.sx)/T*keep+Math.cos(q)*kick,vy:(b.ty-b.sy)/T*keep+Math.sin(q)*kick,h:Math.max(.9,Math.min(1.8,b.h||1)),vh,rot:Math.atan2(b.sy-b.ty,b.tx-b.sx),spin:rand(7,13)*(R()<.5?-1:1),t0:st.t}}
/* nobody touched it: it sails on past the spot at the speed it had */
function sail(b){const T=b.T||1,hh=b.hh||(b.lob?5.5:1.2);st.ball={state:'loose',dead:1,x:b.x,y:b.y,vx:(b.tx-b.sx)/T*.8,vy:(b.ty-b.sy)/T*.8,h:Math.max(.5,b.h||1),vh:-clamp(4*hh/T*.5,1,9),rot:Math.atan2(b.sy-b.ty,b.tx-b.sx),spin:rand(-2,2),t0:st.t}}
/* one step of a loose ball. The harder it's moving the straighter it skips; slow balls take the odd hops */
function tumble(b,dt){b.age=(b.age||0)+dt;b.vh-=(b.dead?12:22)*dt;b.h+=b.vh*dt;b.rot+=b.spin*dt;
 if(b.h<=0){b.h=0;if(Math.abs(b.vh)>1.2){const v0=hyp(b.vx,b.vy),w=b.dead?1.2/(1+v0*.13):1.2,a=Math.atan2(b.vy,b.vx)+rand(-w,w),v=v0*(b.dead?((b.bn||0)?rand(.5,.72):rand(.34,.5)):rand(.45,.8));b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.vh=b.dead?[rand(4.1,5.2),rand(2.6,3.4),rand(1.4,2)][b.bn||0]||0:Math.abs(b.vh)*rand(.35,.55);b.spin=b.dead?clamp(v*1.3,3,15)*(R()<.8?Math.sign(b.vx||1):-Math.sign(b.vx||1)):rand(-14,14);
   if(b.dead){if(v0>9)puff(b.x,b.y);if(b.bn=(b.bn||0)+1,b.bn<4)sfx('catch')}else sfx('catch')}
  else{b.vh=0;const v=hyp(b.vx,b.vy),k=b.dead?Math.max(0,1-(1.3+2.8/Math.max(v,.05))*dt):Math.max(0,1-3*dt);b.vx*=k;b.vy*=k;if(b.dead)b.spin=v*k*2.1*Math.sign(b.spin||1)}}
 b.x+=b.vx*dt;b.y+=b.vy*dt}
function puff(x,y){for(let i=0;i<5;i++)parts.push({x,y,z:0,vx:rand(-1.5,1.5),vy:rand(-1.5,1.5),vz:rand(2,5),l:rand(.25,.5),c:R()<.6?'#3f8a3f':'#6b4a2a'})}
/* an incompletion stays up until the ball stops (3.2 s at most); a new tap on the field moves on, and so does a fast watch speed */
function ballWait(){const b=st.ball;if(!b||b.state!=='loose'||!b.dead)return 1.35;if(st.skip||st.ai&&!st.ctl&&cpuSpd>1.6)return 1.1;return b.h<.03&&hyp(b.vx,b.vy)<.5?Math.max(1.35,b.still=b.still||st.deadT+.25):3.2}
/* after the whistle: the ball rolls dead, whoever was running pulls up, and a diving defender finishes his dive */
function deadTick(dt){const b=st.ball;if(b&&b.state==='loose'&&b.dead){tumble(b,dt);{const e=b.h<1.6?4.5:7;/* the bench stops it */if(b.x<-e&&b.vx<0||b.x>W+e&&b.vx>0){b.vx*=-.35;b.vy*=.6}b.x=clamp(b.x,-7,W+7)}if(b.y>111.5||b.y<-11.5){b.y=clamp(b.y,-11.5,111.5);b.vy*=-.35}}
 for(const p of st.O.concat(st.D)){if(p.gl){const q=p.gl,T=q.T||.13,k=Math.min(1,(q.t+dt)/T)-Math.min(1,q.t/T);p.x+=q.dx*k;p.y+=q.dy*k;q.t+=dt}
  if(!st.coast||p.fall||p.dive)continue;const k=Math.max(0,1-4.5*dt);p.vx*=k;p.vy*=k;if(hyp(p.vx,p.vy)<.25)p.vx=p.vy=0;p.x+=p.vx*dt;p.y+=p.vy*dt}}
function yacBlocks(c){for(const p of elig())if(p!==c){const [d]=nearestD(p.x,p.y);if(d&&d.role!=='rush'){p.blk=d;p.lock=false}}}
function pick(d,x,y){sfx('crowd',.8);d.reach=.35;st.ball={state:'held',by:d};
 const ret=Math.round(Math.max(0,norm(8,8))),nb=Math.round(100-y+ret),tb=y>=100&&nb<=0;/* caught in his end zone and not brought out */
 end({kind:'int',newBall:tb?0:clamp(nb,1,99),text:`${sh(st.qb.name)} pass INTERCEPTED by ${sh(d.name)}${tb?' in the end zone. Touchback.':`, returned ${ret} yards.`}`},'INTERCEPTED','bad');
}
function runCarrier(p,dt){
 if(st.ai)aiSteer(p);
 const sp=p.spd*(st.slow>0?.7:1)*(st.spin>0?.82:1)*((st.truck>0||st.stiff>0)&&!st.mvOn?.76:st.truck>0?.94:1);
 /* laid out for the pylon or a last yard, or up in the air over a tackler: no steering until he lands */
 if(st.dv||st.hurd>0){const D=st.dv;if(D){p.vx=D.dx*D.v;p.vy=D.dy*D.v;D.t-=dt}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>=100)return finishRun(p,'td');if(p.x<0||p.x>W){p.x=clamp(p.x,0,W);return finishRun(p,'oob')}if(D&&D.t<=0){burst(p.x,p.y,10,.7);return finishRun(p,'dive')}return}
 /* your finger: he runs to where it is, cutting back or even giving ground if you drag behind him */
 if(st.steerPt&&!st.ai&&!(st.juke>0)){const T=st.steerPt,dx=T.x-p.x,dy=T.y-p.y,dd=hyp(dx,dy);
  let wx,wy;if(dd<.8){wx=0;wy=sp}else{const k=sp*Math.min(1,.35+dd/3);wx=dx/dd*k;wy=dy/dd*k}
  const a=Math.min(1,dt*11);p.vx+=(wx-p.vx)*a;p.vy+=(wy-p.vy)*a;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.y>=100)return finishRun(p,'td');
  if(p.x<0||p.x>W){p.x=clamp(p.x,0,W);return finishRun(p,'oob')}
  if(p.y<-10)p.y=-10;return}
 let want=st.steer;
 if(want==null)want=kSteer?p.x+kSteer*4:st.steerDefault!=null&&st.t<(st.hand?st.hand.at+.7:0)?st.steerDefault:p.x;
 let lat=clamp((want-p.x)*2.8,-6.5,6.5);
 if(st.juke>0)lat=st.jukeDir*8.5;
 const fwd=Math.sqrt(Math.max(sp*sp-lat*lat,4));
 p.vx=lat;p.vy=fwd;p.x+=lat*dt;p.y+=fwd*dt;
 const L=st.los;
 if(p.y>=100)return finishRun(p,'td');
 if(p.x<0||p.x>W){p.x=clamp(p.x,0,W);return finishRun(p,'oob')}
}
function tackles(){
 const c=st.carrier,oT=st.info.off.t,dT=st.info.def.t;if(st.dv)return;/* already on his way down */
 for(const d of st.D){
  if(d.stun>0||d.engaged>st.t)continue;
  if(hyp(d.x-c.x,d.y-c.y)<1.5){
   /* how the contact happens decides the tackle: head-on at speed is a big hit, from the side or behind it's an arm tackle a strong runner can
      shed or drag, and a second defender arriving makes it a gang tackle. Body weight counts: a big back runs through a small corner */
   const cv=hyp(c.vx,c.vy),rvx=d.vx-c.vx,rvy=d.vy-c.vy,ux=(c.x-d.x)/(hyp(c.x-d.x,c.y-d.y)||1),uy=(c.y-d.y)/(hyp(c.x-d.x,c.y-d.y)||1),
    close=Math.max(0,rvx*ux+rvy*uy),head=cv>1?-(c.vx*ux+c.vy*uy)/cv:0,
    help=st.D.filter(q=>q!==d&&!(q.stun>0)&&!(q.engaged>st.t)&&hyp(q.x-c.x,q.y-c.y)<2.3).length;
   let fm=1,type=help>0?'gang':close>8.5&&head>.35?'big':head<-.2||close<3?'arm':'wrap';
   let p=.87+(dT.d-oT.o)*.01-(c.pos==='RB'?.05:0)-(st.mode==='ret'?.1:0)-(c.o?(c.o-80)*.004:0)+(d.o?(d.o-80)*.004:0)+(st.mode==='ret'?0:st.ai?-LV.tk[diffK]*.8:LV.tk[diffK])+(type==='arm'?-.045:type==='gang'?.07*Math.min(2,help):type==='big'?.04:0)-clamp(((c.wt||210)-(d.wt||210))*.0012,-.05,.09);const mv=(st.spin>0||st.stiff>0||st.juke>0);if(mv&&d===st.mvOn)p=0;else if(mv&&!st.mvOn&&st.ai)p*=st.juke>0?.45:.6;
   if(c.tired>.4)p+=(c.tired-.4)*.12;/* tired legs go down easier */
   if(d.lunge>0){if(p>0){p=.97;type='big';fm=1.7}d.lunge=0}/* your big hit */
   if(st.truck>0){/* lower the shoulder: weight against weight, one tackler at a time, and the ball is easier to knock out if he loses */
    p=R()<clamp(.56+((c.wt||210)-(d.wt||210))*.009+((c.o||80)-(d.o||80))*.01-help*.25-(c.tired>.4?(c.tired-.4)*.4:0),.06,.9)?0:1;fm=2}
   else if(st.hurd>0){/* clears one tackler who is right in front of him; anyone else catches him in the air */
    p=d===st.mvOn&&head>.2&&help===0&&R()<(c.wt>225?.66:.8)?0:1;if(p){type='big';fm=3}}
   if(R()<p){
    if(R()<(type==='big'?.028:type==='gang'?.01:.0065)*fm*(wxK==='rain'?1.4:wxK==='snow'?1.6:1))return loose(c,d);/* a wet ball comes out more */
    /* where he goes down: knocked back by a big hit, a body-length forward on a wrap-up, dragging an arm tackler, stood up by a gang */
    {const dir=st.mode==='ret'?1:1,mo=clamp(c.vy/7,0,1.15),wd=((c.wt||210)-(d.wt||210)),fw=type==='big'?-rand(.2,1):(type==='gang'?rand(0,1.3):type==='arm'?rand(1.2,3.4)+wd*.012:rand(.3,2)+wd*.008)*mo;/* a runner with a head of steam falls forward and drags the tackler */
     if(c.y+fw*dir<100){const g=Math.max(clamp(fw+(st.truck>0?.9:0),-1.2,3.6)*dir,Math.min(0,.2-c.y));c.y+=g;st.drag={c,d,g}}}
    if(type==='big'){st.banner={txt:'BIG HIT',t:.9,T:.9,k:'bad',team:dT,mini:1};bump(1);sfx('crowd',.6)}
    burst(c.x,c.y,type==='big'?22:14,1+Math.min(.6,hyp(c.vx,c.vy)*.06)+(type==='big'?.5:0));bump(.3+hyp(c.vx,c.vy)*.05);sfx('hit',type==='big'?1.5:1);
    {const a=hyp(c.vx,c.vy)>1?Math.atan2(-c.vy,c.vx):Math.atan2(-(c.y-d.y),c.x-d.x);c.fall={t:0,a};d.dive={t:0,a:Math.atan2(-(c.y-d.y),c.x-d.x)};if(type==='big')c.fall.a=d.dive.a;tackled(c,d,type);d.vx=d.vy=0;c.vx*=.2;c.vy*=.2;
     /* a pile: whoever is right on top of the tackle goes down with it */
     for(const q of st.O.concat(st.D)){if(q===c||q===d||q.fall||q.dive)continue;const dd=hyp(q.x-c.x,q.y-c.y);if(dd<1.5&&R()<.6){q.fall={t:0,a:Math.atan2(-(q.y-c.y),q.x-c.x)+rand(-.6,.6)};q.vx=q.vy=0}}}
    {const g=st.drag;st.drag=null;finishRun(c,'tackle',d);
     /* the yards he drags out are run, not jumped: he and the tackler slide there together */
     if(g&&st.phase==='dead'&&!st.cele&&Math.abs(g.g)>.15){c.y-=g.g;c.gl={dx:0,dy:g.g,t:0,T:.16+Math.abs(g.g)*.09};d.gl={dx:0,dy:g.g,t:0,T:.16+Math.abs(g.g)*.09}}return}
   }
   d.stun=.9;d.dive={t:0,a:Math.atan2(-(c.y-d.y),c.x-d.x)};st.slow=.3;burst(d.x,d.y,8,.7);sfx('hit',.5);st.banner={txt:st.stiff>0?'STIFF ARM':st.spin>0&&d===st.mvOn?'SPIN MOVE':'BROKEN TACKLE',t:.8,T:.8,k:'good',team:oT,mini:1};if(st.stiff>0){d.stun=1.3;st.stiff=0}if(st.truck>0){st.banner.txt='TRUCKED HIM';d.stun=1.4;st.truck=0;st.slow=.35;bump(.6);sfx('hit',1.3);sfx('crowd',.5)}else if(st.hurd>0){st.banner.txt='HURDLE!';d.stun=.9;st.slow=0;sfx('crowd',.7)}if(d===st.mvOn){st.mvOn=null;st.spin=0}say('brk');
  }
 }
}
/* a fumble is a live, bouncing ball: an oblong ball takes odd hops, both teams go after it and the first man on it keeps it.
   Out of bounds, the fumbling team keeps it at that spot. (On kick returns it's still the kicking team's ball, as before.) */
function loose(c,d){const dT=st.info.def.t;
 if(st.mode==='ret')return end({kind:'fumble',newBall:100-c.y,ret:1,y:Math.round(c.y),text:`${sh(c.name)} FUMBLES! Forced by ${sh(d.name)}, recovered by ${dT.ab}.`},'FUMBLE','bad');
 const a=Math.atan2(c.vy,c.vx)+rand(-1.3,1.3),v=rand(2,5);
 st.ball={state:'loose',x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,h:.7,vh:rand(2.5,4.5),t0:st.t,by:null,who:c,forcer:d,spin:rand(-12,12),rot:0};
 st.carrier=null;c.fall={t:0,a:Math.atan2(-(c.y-d.y),c.x-d.x)};c.vx*=.2;c.vy*=.2;d.dive={t:0,a:Math.atan2(-(c.y-d.y),c.x-d.x)};d.stun=.5;
 burst(c.x,c.y,16,1.2);bump(.7);sfx('hit',1.2);sfx('crowd',1);st.banner={txt:'FUMBLE!',t:1.2,T:1.2,k:'bad',team:dT,mini:1};say('fum')}
function looseUpd(dt){const b=st.ball,L=st.los;
 tumble(b,dt);
 const all=st.O.concat(st.D);
 for(const p of all){if(p.fall||p.stun>0){if(p.stun>0)p.stun-=dt;continue}const k=hyp(p.x-b.x,p.y-b.y);if(k<9||p===st.ctl)moveTo(p,b.x+b.vx*.15,b.y+b.vy*.15,p.spd*1.02,dt);else{p.vx*=.9;p.vy*=.9}}
 const who=b.who,L0=st.los;
 if(b.x<0||b.x>W||b.y<-12||b.y>110){/* out of bounds: the fumbling team keeps it at the spot it went out */who.x=clamp(b.x,.5,W-.5);who.y=clamp(b.y,-10,99);st.carrier=who;st.ball={state:'held',by:who};st.fumNote=' Fumbled out of bounds.';return finishRun(who,'oob')}
 if(st.t-b.t0<.35||b.h>.6)return;
 let best=null,bd=.95;for(const p of all){if(p.fall)continue;const k=hyp(p.x-b.x,p.y-b.y);if(k<bd){bd=k;best=p}}
 if(!best&&st.t-b.t0>3){[best]=all.filter(p=>!p.fall).sort((p,q)=>hyp(p.x-b.x,p.y-b.y)-hyp(q.x-b.x,q.y-b.y))}
 if(!best)return;
 best.dive={t:0,a:Math.atan2(-(b.y-best.y),b.x-best.x)};burst(b.x,b.y,10,.8);sfx('hit',.6);
 /* in the end zone: the defense gets a touchback in its own, or a touchdown in the offense's; the offense scores by falling on it in theirs */
 const ez=b.y>=100?1:b.y<=0?-1:0;
 if(best.side==='D')return end({kind:'fumble',newBall:ez>0?0:clamp(100-Math.round(b.y),1,99),dtd:ez<0?1:0,ret:0,y:Math.round(b.y),text:`${sh(who.name)} FUMBLES! Forced by ${sh(b.forcer.name)}, recovered by ${sh(best.name)}, ${st.info.def.t.ab}${ez>0?', in the end zone. Touchback.':ez<0?', in the end zone!':'.'}`},ez<0?'FUMBLE · DEFENSE SCORES':'FUMBLE','bad');
 if(ez>0){who.x=b.x;who.y=b.y;who.fall=null;st.carrier=who;st.ball={state:'held',by:who};st.fumNote=` Fumbled, and ${best===who?'he':best.name?sh(best.name):'a lineman'} fell on it in the end zone.`;return finishRun(who,'td')}
 /* the offense falls on it: the play is over at the spot of the recovery */
 who.x=b.x;who.y=Math.min(b.y,99);st.carrier=who;st.ball={state:'held',by:who};st.fumNote=` Fumbled, but ${best===who?'he':best.name?sh(best.name):'a lineman'} fell on it.`;sfx('crowd',.6);return finishRun(who,'tackle')}
function finishRun(c,how,tk){
 if(st.mode==='ret')return finishRet(c,how);
 const L=st.los,y=Math.round(Math.max(c.y,how==='td'?100:-10)-L),qb=st.qb,ys=CFB.yds(Math.min(y,100-L));
 let text,kind;
 const tail=how==='oob'?', out of bounds':how==='slide'?', and slides down safely':how==='dive'?', diving forward':tk?`, brought down by ${sh(tk.name)}`:'';
 if(st.caught){kind='pass';text=st.trick&&st.trick.from?`${sh(qb.name)} hits ${sh(st.trick.from.name)}, who pitches to ${sh(c.name)}! Hook and lateral for ${ys}${tail}.`:`${sh(qb.name)} ${st.lob?'lofts it':'fires'} to ${sh(c.name)} for ${ys}${tail}.`}
 else{kind='run';text=c===qb&&st.play.k==='pass'?`${sh(qb.name)} scrambles for ${ys}${tail}.`:st.pitched&&c!==qb?`${sh(qb.name)} pitches to ${sh(c.name)} for ${ys}${tail}.`:`${sh(c.name)} runs for ${ys}${tail}.`}
 if(st.fumNote){text+=st.fumNote;st.fumNote=null}
 if(how==='td'){confetti([st.info.off.t.c,'#ffffff',st.info.off.t.c,'#ffd21f']);sfx('crowd',1.4);setTimeout(()=>sfx('band',1),2600);
  st.cele={who:c,kind:CELE[Math.floor(R()*CELE.length)],t:0}}else if(y>=20)sfx('crowd',.8);
 const big=how==='td'?'TOUCHDOWN · '+c.name.split(' ')[1].toUpperCase():y>=20?`+${y} BIG PLAY`:y>0?`+${y}`:y===0?'NO GAIN':`${y}`;
 end({kind,y,oob:how==='oob',slide:how==='slide',carrier:c.name,carrierPos:c.rk||c.pos,target:c.name,targetPos:c.rk||c.pos},big,how==='td'||y>=10?'good':y>0?'':'bad',text);
}
function end(r,banner,k,text){
 if(st.phase!=='live')return;
 if(st.trick&&st.trick.k==='hbp'&&st.trick.a&&/pass|inc|int|sack/.test(r.kind))r.passerPos='RB';/* the halfback threw it: his passing line, not the QB's */
 st.phase='dead';st.deadT=0;st.coast=r.kind==='inc'||r.kind==='int';st.whistle=.3;if(st.hurdler){st.hurdler.hop=0;st.hurdler=null}pkClear();
 const bad=k==='bad'&&(r.kind==='int'||r.kind==='fumble'||r.kind==='sack');
 const big=/TOUCHDOWN|INTERCEPT|FUMBLE|SAFETY|PICK/.test(banner||'');
 const clutch=!!st.info.clutch&&big;
 /* a late, close score gets the bigger treatment: longer banner, a stakes line, more confetti */
 const sub=clutch&&/TOUCHDOWN/.test(banner||'')?(st.info.trail<=0&&st.info.trail>=-6?'GO-AHEAD SCORE':st.info.trail<0?'CUTS THE LEAD':'ICES THE GAME'):clutch&&r.kind==='int'?'HUGE TURNOVER':'';
 st.banner={txt:banner,t:big?(clutch?3.2:2.3):1.6,T:big?(clutch?3.2:2.3):1.6,k,big,team:bad?st.info.def.t:st.info.off.t,sub};
 {const hmOff=!!(st.info.off&&st.info.off.home),good=k==='good';if(big||(r.y||0)>=20){sfx('roar',(good===hmOff?1.5:.7)*(big?1:.6));if(good===hmOff||venue&&venue.neutral)rockCrowd(big?4:2.2)}}
 if(/TOUCHDOWN/.test(banner||''))say('td');else if(r.kind==='int')say('int');else if(r.kind==='fumble')say('fum');else if(r.kind==='sack')say('sack');else if(r.kind==='inc')say('inc');
 else if(r.y!=null&&st.togo&&r.y>=st.togo)say('first');
 /* keep this play so it can be replayed */
 if(st.rec&&st.rec.length>20){const yd=r.y||0;st.replayable=big||yd>=20||r.kind==='int';lastPlay=st}
 if(text)r.text=text;
 if(r.kind==='inc'&&!r.away&&st.ball&&st.ball.y!=null)r.air=Math.max(1,Math.round(st.ball.y-st.los));
 if(st.rgh)r.foul='rgh';else if(st.free&&r.kind!=='pen')r.foul='off';
 if(r.foul&&/int|fumble/.test(r.kind))st.banner.sub='FLAG · IT COMES BACK';
 const stop=r.kind==='inc'||r.oob||r.kind==='int'||r.kind==='fumble';
 r.secs=Math.round(st.t+(stop?0:st.info.runoff||18));
 if(st.rec&&!rp)st.rec.push(snapF());st.res=r;hooks.phase('dead');
}

/* ---------- controls ---------- */
/* wind: a crosswind (mph, and which way across the screen) carries the ball sideways; a lob hangs longer, so it drifts most */
let wind={mph:0,dir:1};
function setWind(w){wind=w&&w.mph?{mph:+w.mph,dir:w.dir<0?-1:1}:{mph:0,dir:1}}
const drift=(T,lob)=>wind.dir*wind.mph*.042*T*(lob?1.45:1);
function throwTo(rcv,lob){
 if(!st||st.phase!=='live'||st.play.k!=='pass'||st.ball.state!=='held'||st.ball.by!==st.qb||st.carrier||st.t<.35)return false;
 if(st.pumpT>0){st.thrQ=()=>throwTo(rcv,lob);return true}
 const qb=st.qb,spd=lob?21:32;let tx=rcv.x,ty=rcv.y,T=.3;
 for(let i=0;i<4;i++){T=hyp(tx-qb.x,ty-qb.y)/spd+(lob?.2:0);tx=rcv.x+rcv.vx*T;ty=rcv.y+rcv.vy*T}
 tx=clamp(tx,.5,W-.5);
 const [,press]=nearestD(qb.x,qb.y),dist=hyp(tx-qb.x,ty-qb.y);
 const err=Math.max(.15,.5+(press<2.5?1.8:press<4?.7:0)+Math.max(0,dist-20)*.045+(lob?.35:0)-((qb.o||st.info.off.t.o)-80)*.045+onMove(qb,tx))*(1-(st.info.mom||0)*.12);
 const a=R()*Math.PI*2,m=Math.abs(norm(0,err));tx=clamp(tx+Math.cos(a)*m,.3,W-.3);ty+=Math.sin(a)*m;
 /* a quarterback throwing to a man aims into the wind, but only gets most of it back */
 const dr=drift(T,lob)*.4;tx=clamp(tx+dr,.3,W-.3);
 st.ball={state:'air',sx:qb.x,sy:qb.y,tx,ty,T,t0:st.t,lob,off:m,target:rcv,x:qb.x,y:qb.y,h:0,dr,go:T>GO_T&&!st.ai};qb.throwT=.42;sfx('whoosh',lob?.6:1);
 hooks.phase('air');return true;
}
/* aim mode: drag to the spot you want the ball, let go to throw. Nobody leads the receiver for you. */
let aimOn=true,aimPt=null;
const AIM_UP=46;/* the aiming mark sits this many pixels above your finger so your thumb never hides it */
function setAim(v){aimOn=!!v}
function arcFor(dist,kind,ty){/* a throw to the sideline that isn't far downfield goes on a line, not up in the air */if(!kind&&ty!=null&&st&&mine()&&ty-st.los<18&&dist<36)return {spd:33,hh:1.3,lob:false};
 /* faster than before: a real throw gets there quick */const spd=dist<14?32:Math.max(22.5,32-(dist-14)*.32),hh=dist<14?1.2:Math.min(5.5,1.2+(dist-14)*.17);
 if(kind==='bullet')return {spd:Math.min(40,spd*1.22),hh:Math.max(.6,hh*.5),lob:false,kind};
 if(kind==='touch')return {spd:spd*.8,hh:Math.min(6.5,Math.max(3.4,hh*1.5)),lob:true,kind};
 return {spd,hh,lob:dist>24}}
/* how you're throwing right now: holding still for a beat = touch */
const TOUCH_MS=650,FLICK=.75;/* px per ms at release */
function aimKind(){if(!hold||!hold.aim)return null;const now=performance.now();return now-(hold.still||hold.t0)>=TOUCH_MS?'touch':null}
function throwSpot(tx,ty,kind){
 if(!st||st.phase!=='live'||st.play.k!=='pass'||st.ball.state!=='held'||st.ball.by!==st.qb||st.carrier||st.t<.35)return false;
 if(st.pumpT>0){st.thrQ=()=>throwSpot(tx,ty,kind);return true}
 const qb=st.qb;tx=clamp(tx,.3,W-.3);const dist=hyp(tx-qb.x,ty-qb.y),a0=arcFor(dist,kind,ty),T=dist/a0.spd+(a0.lob?.12:0);
 const [,press]=nearestD(qb.x,qb.y);
 /* a running back is no quarterback; throwing on the move costs a little accuracy; a touch pass floats and drifts a little more */
 const err=Math.max(.12,.4+(press<2.5?1.7:press<4?.6:0)+Math.max(0,dist-18)*.045-((qb.o||st.info.off.t.o)-80)*.045+hyp(qb.vx,qb.vy)*.05+onMove(qb,tx)+(kind==='touch'?.18:kind==='bullet'?-.04:0)+(qb.pos==='RB'?.45:0))*(1-(st.info.mom||0)*.12);/* momentum steadies or rattles the quarterback */
 const a=R()*Math.PI*2,m=Math.abs(norm(0,err));tx=clamp(tx+Math.cos(a)*m,.3,W-.3);ty+=Math.sin(a)*m;
 /* your own aimed throw gets the full crosswind: aim into it */
 const dr=drift(T,a0.lob);tx=clamp(tx+dr,.3,W-.3);
 st.ball={state:'air',dr,off:m,sx:qb.x,sy:qb.y,tx,ty,T,t0:st.t,lob:a0.lob,hh:a0.hh,kind:a0.kind,target:null,spot:true,x:qb.x,y:qb.y,h:0,go:T>GO_T&&!st.ai};qb.throwT=.42;sfx('whoosh',a0.lob?.6:a0.kind==='bullet'?1.3:1);say(dist>22?'deep':'short');
 if(a0.kind)st.grade={txt:a0.kind==='bullet'?'BULLET':'TOUCH',x:qb.x,y:qb.y+1.5,t:.7,good:true,small:1};
 hooks.phase('air');return true;
}
/* ---------- the CPU offense: how its quarterback reads the field and how its runners find room ---------- */
/* how clear the throwing lane is: closest coverage defender to the ball's path (ignoring the first fifth near the QB) */
function lane(qb,r){const T=hyp(r.x-qb.x,r.y-qb.y)/25,tx=r.x+r.vx*T,ty=r.y+r.vy*T,sx=qb.x+(tx-qb.x)*.22,sy=qb.y+(ty-qb.y)*.22,vx=tx-sx,vy=ty-sy,L2=vx*vx+vy*vy||1;let m=99;
 for(const d of st.D){if(d.role==='rush')continue;const u=clamp(((d.x-sx)*vx+(d.y-sy)*vy)/L2,0,1),k=hyp(d.x-sx-u*vx,d.y-sy-u*vy);if(k<m)m=k}return m}
function aiQB(t){const qb=st.qb;if(st.play.k!=='pass'||st.ball.state!=='held'||st.ball.by!==qb||st.carrier||t<.6)return;
 let best=null,bs=-1e9,bsep=0,bl=0;for(const p of elig()){const [,sep]=nearestD(p.x,p.y),ln=lane(qb,p),sc=Math.min(sep,4.5)*1.1+Math.min(ln,3)*1.4+Math.min(1.5,Math.max(0,p.y-st.los)/14);if(sc>bs){bs=sc;best=p;bsep=sep;bl=ln}}
 if(!best)return;const [,pr0]=nearestD(qb.x,qb.y);if(pr0<2.2&&st.pressT==null)st.pressT=t+rand(.1,.4);if(st.ctlUsed&&st.ctl&&!blockerOf(st.ctl)&&hyp(st.ctl.x-qb.x,st.ctl.y-qb.y)<(st.ctlPk?3.9:3.6)&&st.pressT==null)st.pressT=t+[.42,.34,.24,.16][diffK]+R()*.2;/* he sees you coming free */const press=st.pressT!=null&&t>=st.pressT,ok=bsep>1.9&&bl>1.6;
 
 if((t>=st.qbT&&ok)||(press&&t>.75&&bsep>1.1&&bl>1)){throwTo(best,best.y>st.los+16&&bsep>3);return}
 if(t>=st.qbT+1.1||(press&&t>1.05)){const r=R();if((bsep>1.0&&bl>.9)||r<.25)throwTo(best,false);else if(r<.45&&!st.scr){st.scr=1;scramble()}else throwAway();return}}
/* CPU ball carriers cut away from the nearest tackler in front of them */
function aiSteer(p){
 if(p===st.qb&&canPitch()&&st.t>st.hand.at+.25){let a=9,b=9;const r=optRB();for(const d of st.D){if(d.stun>0||d.engaged>st.t)continue;a=Math.min(a,hyp(d.x-p.x,d.y-p.y));b=Math.min(b,hyp(d.x-r.x,d.y-r.y))}if(a<2.6&&b>a+.6&&R()<.35){pitch();return}}
 if(st.hand&&st.t<st.hand.at+.55&&st.steerDefault!=null){st.steer=st.steerDefault;return}
 if((st.aiT=(st.aiT||0)-1/60)>0)return;st.aiT=.2;
 /* look 4 yards ahead in a few lanes and take the one with the most room; straight ahead wins ties */
 let best=p.x,bs=-1e9,near=99;
 for(let dx=-5;dx<=5;dx+=1.25){const lx=clamp(p.x+dx,1.5,W-1.5),ly=p.y+4;let room=9;
  for(const d of st.D){if(d.stun>0||d.engaged>st.t)continue;const k=hyp(d.x-lx,d.y-ly);if(k<room)room=k;const k2=hyp(d.x-p.x,d.y-p.y);if(k2<near)near=k2}
  const sc=room-Math.abs(dx)*.18;if(sc>bs){bs=sc;best=lx}}
 st.steer=best;
 if(near<1.6&&st.jukeCd<=0&&!st.aj){st.aj=1;const q=R();if(q<.3)juke();else if(q<.37)(p.wt||0)>205?truck():hurdle()}else if(near>3)st.aj=0}

/* broadcast calls: one short line at the big beats of a play */
const CALLS={snap:["Here's the snap","Takes the snap","Snap, and we're off"],deep:['Lets it fly!','Going deep!','Takes a shot downfield!','Airs it out!'],short:['Fires it out','Quick throw','Throws it'],
 catch:['Caught!','Hauls it in!','Makes the grab!','Reels it in!'],juke:['Makes a man miss!','What a cut!','Sends him the wrong way!'],brk:['Breaks a tackle!','Shakes him off!','Spins free!'],
 sack:['Sacked!','Brought down in the backfield!','Got him!'],int:['Picked off!','Intercepted!',"That's a turnover!"],td:['Touchdown!',"He's in!",'Six points!','Into the end zone!'],
 room:["He's got room!",'Daylight!','Off to the races!','Nobody in front of him!'],inc:['Incomplete.','Falls incomplete.','No good.'],fum:['Fumble!','Ball is out!'],free:["Flag on the play. It's a free play!",'He jumped! Free play!'],fs:['False start on the offense.','Somebody moved early. False start.'],rgh:['Flag! Roughing the passer!','He hit him late! Roughing the passer!'],
 hold:['Flag on the play. Holding.',"Holding. That one's coming back."],pi:['Flag! Pass interference!','Flag downfield. Pass interference.'],first:['First down.','Moves the chains.','That will move the sticks.']};
/* more ways to say each call. Clips are numbered in this order (voice/pbp/<call><n>.mp3): only ever add at the end */
const MORE={snap:["Ball is snapped","He's got it","Shotgun snap is good","And away we go"],
 deep:["Launches it!","He's going for it all!","Throws it up for grabs!","Winds up and lets it go!"],
 short:["Gets it out quick","Over the middle","Looks, and throws","Rifles it in there"],
 catch:["What a grab!","Pulls it down!","He's got it!","Right in his hands!","Snags it!"],
 juke:["Oh, what a move!","He left him standing there!","Broke his ankles!","Nice little sidestep!"],
 brk:["He won't go down!","Runs right through him!","Keeps his feet!","Still going!","Bounces off the tackle!"],
 sack:["Down goes the quarterback!","Nowhere to go!","They got home!","Swallowed him up!","What a rush!"],
 int:["It's intercepted!","Oh no, the defense has it!","Stepped right in front of it!","He threw it right to them!"],
 td:["He scores!","He's in for the touchdown!","That's a touchdown!","Put six on the board!","He will not be caught!","They punch it in!"],
 room:["Look at him go!","He's turned the corner!","There's a hole!","He's loose!","Goodbye!"],
 inc:["Couldn't connect.","That one hits the turf.","Out of reach.","Nobody home.","Just missed him."],
 fum:["Loose ball!","He lost it!","It's on the ground!"],
 first:["Fresh set of downs.","That's enough for the first.","Keeps the drive alive.","And the drive goes on."],
 free:["Defense jumped. Take a shot!"],
 fs:["Flag. He left early."],
 rgh:["Late hit on the quarterback!"],
 hold:["Got a handful of jersey. Holding."],
 pi:["Too much contact. That's interference."]};
for(const k in MORE)CALLS[k].push(...MORE[k]);
/* said between plays, about the game itself: app.js airTick picks the moment */
Object.assign(CALLS,{open:["Welcome in, everybody. We've got a good one today.","The teams are ready, and so are we. Let's play football.","There's nothing like college football. Let's get to it.","You can feel it in the building. Here we go."],
 riv:["These two teams do not like each other.","Throw out the records. This is a rivalry game.","This one means a little more.","They've been waiting all year for this one."],
 red:["They're knocking on the door.","Into the red zone now.","Time to finish the drive.","They're in scoring range."],
 goal:["First and goal.","They are inches away.","The defense has its back against the wall."],
 third:["Big third down here.","Third and long. Tough spot.","The defense needs a stop right here."],
 fourth:["Fourth down, and they're going for it!","They're keeping the offense out there!","Gutsy call. They're going for it."],
 stop:["They came up short!","The defense holds!","Turnover on downs! What a stand!"],
 threeout:["Three and out.","The defense gets off the field in a hurry.","Nothing doing on that drive."],
 fgood:["The kick is up, and it is good!","Right down the middle!","He drills it!"],
 fbad:["No good! He missed it!","The kick is off the mark.","Oh, he pushed it!"],
 block:["It's blocked!","They got a hand on it!"],
 punt:["They'll punt it away.","The punt team is on.","They'll play the field position game."],
 lead:["And we have a new leader!","They take the lead!","The lead has changed hands!"],
 tie:["We are all tied up!","It's a brand new ball game!","Tie game!"],
 close:["This one is coming down to the wire.","One score game. Somebody has to make a play.","You could not ask for a better finish.","Every snap matters now."],
 back:["Don't look now, but here they come!","They are right back in this game!","What a comeback this is turning into!"],
 run:["It's all one way right now.","This one is getting out of hand.","They are rolling."],
 upset:["We may have an upset brewing!","Nobody saw this coming!","The underdogs are hanging around."],
 two:["Under two minutes to play.","Here's where games are won.","Two minute drill. Here we go."],
 half:["And that'll do it for the first half.","We've reached halftime."],
 thirdq:["Second half is under way.","Let's see who made the better adjustments."],
 ot:["We are going to overtime!","Free football!"],
 bigrun:["What a run that was!","That's how you move the football.","He found a seam, and he was gone."],
 bigpass:["That was a beautiful throw.","You can't defend that any better. Perfect ball.","What a throw, and what a catch."],
 hot:["He can't miss right now.","This quarterback is dialed in.","He's picking them apart."],
 press:["That pass rush is getting to him.","He's taken a beating back there.","They have got to protect him better."],
 mix:["They keep going back to the same well.","The defense was sitting on that one.","Might be time to mix it up."],
 rain:["It is a sloppy one out there.","Tough night to hang on to the football."],
 snow:["Look at this snow coming down!","This is football weather right here."],
 win:["And that's the ball game!","It's all over!","That'll do it. What a game."],
 winclose:["They survive! What a finish!","It is over! They held on!"],
 winup:["How about that! They pulled the upset!","Nobody gave them a chance, and they won it!"],
 winback:["They came all the way back to win it!","What a comeback! It's over!"],
 winbig:["That was total domination.","A statement win, from start to finish."]});
const PLAYC=new Set(Object.keys(MORE));
/* each game uses five versions of every play call (a phone can't hold them all in memory), and never the same one twice running */
let airS={},airL={};
function airSet(){airS={};airL={};const ids=[];for(const k of PLAYC){const a=CALLS[k].map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}airS[k]=a.slice(0,5);ids.push(...airS[k].map(i=>'pbp/'+k+i))}return ids}
function pickCall(k,only){const a=only||airS[k]||CALLS[k].map((_,i)=>i),b=a.length>1?a.filter(i=>i!==airL[k]):a;return airL[k]=b[Math.floor(R()*b.length)]}
function say(k,extra){const a=CALLS[k];if(!a||!st||rp)return;const i=pickCall(k);st.call={txt:a[i]+(extra?' '+extra:''),t:1.8};try{hooks.call&&hooks.call(k,st.call.txt,'pbp/'+k+i)}catch(e){}}
function scramble(){
 if(!st||st.phase!=='live'||st.play.k!=='pass'||st.ball.by!==st.qb||st.ball.state!=='held'||st.carrier)return;
 st.carrier=st.qb;st.steer=null;st.steerDefault=null;yacBlocks(st.qb);
 for(const d of st.D)if(d.role!=='rush')d.pursueAt=st.t+.35;
 hooks.phase('run');
}
function throwAway(){
 if(!st||st.phase!=='live'||st.play.k!=='pass'||st.ball.by!==st.qb||st.ball.state!=='held'||st.carrier||st.t<.35)return;
 {const q=st.qb,sd=q.x<MID?-1:1,dx=(sd<0?q.x:W-q.x)+3,sp=24;st.ball={state:'loose',dead:1,x:q.x,y:q.y,vx:sd*dx/hyp(dx,14)*sp,vy:14/hyp(dx,14)*sp,h:1.9,vh:clamp(dx*.22,3,7.5),rot:sd<0?Math.PI+.5:-.5,spin:0,t0:st.t};q.throwT=.42;sfx('whoosh',.7)}
 {const q=st.qb,nd=Math.min(...st.D.map(d=>hyp(d.x-q.x,d.y-q.y))),el=ELIG.some(k=>{const p=st.O.find(o=>o.pos===k);return p&&!p.block&&p.y<st.los+8&&(q.x<MID?p.x<q.x-4:p.x>q.x+4)});st.gnd=Math.abs(q.x-MID)<5&&nd<2.6&&!el}
 end({kind:'inc',away:1,gnd:st.gnd,text:`${sh(st.qb.name)} throws it away.`},'THROWN AWAY','');
}
/* moves are aimed at the closest defender in front of the runner. Timed right (him within about 3 yards),
   the move always beats that defender. Too early and it's wasted. No dice. */
function moveMark(){const c=st.carrier;let best=null,bd=3.2;for(const d of st.D){if(d.stun>0||d.engaged>st.t)continue;const k=hyp(d.x-c.x,d.y-c.y);if(k<bd&&d.y>c.y-1.2){bd=k;best=d}}st.mvOn=best;return best}
function juke(dir){
 if(!st||!st.carrier||st.phase!=='live'||st.jukeCd>0)return;
 const c=st.carrier,d=moveMark()||nearestD(c.x,c.y)[0];
 /* he jukes the way you're steering; if you're not steering, away from the defender */
 const sd=st.steerPt?Math.sign(st.steerPt.x-c.x):0;
 st.jukeDir=Math.abs((st.steerPt?st.steerPt.x-c.x:0))>.6?sd:d&&d.x>c.x?-1:1;if(dir===1||dir===-1)st.jukeDir=dir;if(c.x<3)st.jukeDir=1;if(c.x>W-3)st.jukeDir=-1;
 st.juke=.38;st.jukeCd=1.3;sfx('whoosh',.5);
 /* timed right, the defender bites and goes down */
 if(st.mvOn){const m=st.mvOn;m.stun=.6;m.dive={t:0,a:Math.atan2(-(m.y-c.y),(m.x-c.x)-st.jukeDir*2)};m.vx=m.vy=0;st.banner={txt:'JUKE!',t:.7,T:.7,k:'good',team:st.info.off.t,mini:1}}
}
function spin(){if(!st||!st.carrier||st.phase!=='live'||st.spinCd>0)return;moveMark();st.spin=.5;st.spinCd=1.6;sfx('whoosh',.6)}
/* stiff arm: the defender in front of you bounces off and gets shoved to the ground */
function stiff(){if(!st||!st.carrier||st.phase!=='live'||(st.stiffCd||0)>0)return;moveMark();st.stiff=.45;st.stiffCd=1.8;st.carrier.arm=.45}
/* truck: drop the shoulder into the next tackler. Hurdle: go over one who's right in front of you */
function truck(){const c=st&&st.carrier;if(!c||st.phase!=='live'||st.truckCd>0||st.hurd>0||st.dv)return;moveMark();st.truck=.5;st.truckCd=2.1;sfx('whoosh',.7)}
function hurdle(){const c=st&&st.carrier;if(!c||st.phase!=='live'||st.hurdCd>0||st.dv||hyp(c.vx,c.vy)<2)return;moveMark();st.juke=st.spin=0;st.hurd=HURD;st.hurdCd=2.5;st.hurdler=c;sfx('whoosh',.8)}
/* dive: lay out for the pylon or the last yard and a half; the play is over when he lands. A quarterback slides feet first instead and can't be hit */
function dive(){const c=st&&st.carrier;if(!c||st.phase!=='live'||st.dv||st.hurd>0)return;
 const v=hyp(c.vx,c.vy),dx=v>1?c.vx/v:0,dy=v>1?c.vy/v:1;
 if(c===st.qb&&st.mode!=='ret'&&c.y<96.5){c.fall={t:0,a:Math.atan2(dy,-dx)};c.vx*=.3;c.vy*=.3;sfx('catch');return finishRun(c,'slide')}
 let nd=9;for(const d of st.D)if(!(d.stun>0)&&!(d.engaged>st.t))nd=Math.min(nd,hyp(d.x-c.x,d.y-c.y));
 st.dv={t:nd<1.2?.1:.2,v:8,dx,dy};c.dive={t:0,a:Math.atan2(-dy,dx)};sfx('whoosh',.6)}

/* ---------- the pocket: you can move your quarterback before he throws (hold the arrows on screen, the arrow keys or the left stick) ---------- */
const pkB={x:0,y:0},pkK={x:0,y:0},pkS={x:0,y:0};/* on-screen buttons, keys, stick */
function pkClear(){pkB.x=pkB.y=pkK.x=pkK.y=pkS.x=pkS.y=0}
function pocket(x){pkB.x=x||0}
function pocketV(){if(!st||st.ai)return null;const x=pkB.x+pkK.x+pkS.x,y=pkB.y+pkK.y+pkS.y,n=hyp(x,y);return n<.2?null:{x:x/Math.max(1,n),y:y/Math.max(1,n)}}
function movePocket(p,v,dt){
 if(!v){st.pkH=0;moveTo(p,p.x,p.y,0,dt);return}
 st.pkM=(st.pkM||0)+dt;const sd=Math.sign(v.x);st.pkH=sd===st.pkSd?(st.pkH||0)+dt:0;st.pkSd=sd;
 /* a short slide keeps his feet set; hold it and he tucks his shoulder and rolls out */
 const sp=st.pkH>.4?p.spd*.86:4.7;
 if(v.y>.4&&p.y>st.los-.7){scramble();return}
 moveTo(p,clamp(p.x+v.x*4,1,W-1),Math.min(clamp(p.y+v.y*4,Math.max(-8.5,st.los-13),st.los+1),102),sp*Math.min(1,hyp(v.x,v.y)),dt)}
/* throwing on the run costs accuracy, and more if he throws back across his body */
function onMove(qb,tx){if(!st.pkM)return 0;const v=hyp(qb.vx,qb.vy);return v*.05+(v>3&&Math.sign(tx-qb.x)!==Math.sign(qb.vx)&&Math.abs(tx-qb.x)>5?.4:0)}
/* hold the ball too long on the move and a linebacker comes up after you, which leaves his spot open */
function spyOn(t){st.spy=1;let b=null,bd=1e9;for(const d of st.D){if(d.role==='rush'||!/^(LB|NB)/.test(d.pos))continue;const k=hyp(d.x-st.qb.x,d.y-st.qb.y);if(k<bd){bd=k;b=d}}if(b){b.role='rush';b.arrive=t+bd/6.6}}
/* pump fake: sell the throw to one receiver. Defenders near him freeze, and a free rusher may leave his feet. It works best the first time */
let pumpH=0;/* fake on every play and they stop falling for it */
function pump(){if(!inPocket()||st.t<.3||st.pumpCd>0)return false;const qb=st.qb;
 let r=hold&&hold.pad?hold.p:null;if(hold&&hold.pad)hold=null;
 if(!r){let bs=-1e9;for(const p of elig()){const a=hold&&hold.aim&&aimPt?-hyp(p.x-aimPt.x,p.y-aimPt.y):p.y-st.los+(p.vy>2?4:0);if(a>bs){bs=a;r=p}}}
 st.pumpN=(st.pumpN||0)+1;st.pumpT=.34;st.pumpCd=1;qb.throwT=.42;sfx('whoosh',.35);let n=0;
 const k=[.72,.58,.42,.32][diffK]*(st.pumpN===1?1:.4)*(1-(st.fam||0)*.6)/(1+pumpH*.45);pumpH++;
 for(const d of st.D){if(d.role==='rush'){if(hyp(d.x-qb.x,d.y-qb.y)<3.6&&!blockerOf(d)&&R()<k*.7){d.bite=.26;n++}continue}
  if(r&&hyp(d.x-r.x,d.y-r.y)<11&&R()<k){d.bite=rand(.35,.6);n++}}
 st.grade={txt:n?'THEY BIT':'NOBODY BIT',x:qb.x,y:qb.y+1.5,t:.8,good:!!n,small:1};return true}

/* ---------- go up for it: on a throw that's in the air long enough, press as the ring closes on the landing spot ---------- */
const GO_T=.6,GO_AT=.14;
function canGo(){return !!(st&&!st.ai&&st.phase==='live'&&st.ball&&st.ball.state==='air'&&st.ball.go&&!st.ball.goQ)}
function goLeft(){const b=st.ball;return b.T-(st.t-b.t0)-GO_AT}
function goUp(){if(!canGo())return false;const b=st.ball,e=goLeft(),a=Math.abs(e),w=[1.4,1.15,1,.8][diffK];
 b.goQ=a<.085*w?'perfect':a<.19*w?'good':e>0?'early':'late';
 let r=b.target;if(!r&&!b.tip){r=catcher(b);if(r)aimAt(b,r)}
 if(r&&!r.leap){r.leap={t:0};r.reach=.35}
 st.grade={txt:{perfect:'PERFECT',good:'GOOD',early:'TOO EARLY',late:'LATE'}[b.goQ],x:b.tx,y:b.ty,t:.7,good:b.goQ==='perfect'||b.goQ==='good'};return b.goQ}

/* ---------- the defender you control: switch, hit, swat, pick, beat a block ---------- */
function blockerOf(d){return st.play&&st.play.k==='pass'&&!st.carrier?st.O.find(o=>(o.ol||o.pb)&&o.mate===d&&!o.beat&&hyp(o.x-d.x,o.y-d.y)<1.6):d.engaged>st.t?st.O.find(o=>(o.blk===d&&o.lock)||(o.ol&&o.mate===d&&hyp(o.x-d.x,o.y-d.y)<1.8)):null}
function ctlDrive(d,dt,t){const b=st.ball,qb=st.qb;
 if(d.lcd>0)d.lcd-=dt;if(d.rcd>0)d.rcd-=dt;
 if(d.lunge>0){d.lunge-=dt;const c=st.carrier||(b.state==='held'?b.by:null);if(c){const dx=c.x+c.vx*.08-d.x,dy=c.y+c.vy*.08-d.y,k=hyp(dx,dy)||1;d.lx+=(dx/k-d.lx)*Math.min(1,dt*7);d.ly+=(dy/k-d.ly)*Math.min(1,dt*7)}
  d.vx=d.lx*10.2;d.vy=d.ly*10.2;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.lunge<=0){d.lunge=0;d.stun=.75;d.dive={t:0,a:Math.atan2(-d.ly,d.lx)};d.vx=d.vy=0}return true}
 if(d.bk){d.bkT-=dt;if(b.state!=='air')d.bk=null;else if(d.bkT<=0){d.bk=null;d.stun=.3;return true}else{const f=(t-b.t0)/b.T,q=b.lob||f>.75?{x:b.tx,y:b.ty}:{x:b.x,y:b.y};moveTo(d,q.x,q.y,d.spd*1.2,dt,90);return true}}
 if(!(st.ctlT||ctlK.x||ctlK.y))return false;
 st.ctlUsed=1;d.bite=0;const T=st.ctlT||{x:d.x+ctlK.x*5,y:d.y+ctlK.y*5},bl=blockerOf(d);let v=d.spd*1.02;
 /* a blocker who has you slows you to a crawl until you beat him (or your man would have shed him anyway) */
 if(bl){if(st.play.k==='pass'&&!st.carrier){if(d.arrive!=null&&t>d.arrive-hyp(qb.x-d.x,qb.y-d.y)/6.5-.1){bl.beat=true;bl.stun=.25;sfx('hit',.3)}else v=1.7}else v=1}
 moveTo(d,clamp(T.x,.5,W-.5),T.y,v,dt);return true}
/* bring a linebacker or a defensive back on your own blitz and a lineman with nobody to block picks him up; no spare lineman, and he's free */
function pickUp(d,t){st.ctlPk=1;d.role='rush';d.arrive=t+hyp(d.x-st.qb.x,d.y-st.qb.y)/6.5+rand(.6,1.5);const ol=st.O.filter(o=>o.ol&&!o.beat);let b=null,bd=6;
 for(const o of ol){if(!ol.some(q=>q!==o&&q.mate===o.mate))continue;const k=hyp(o.x-d.x,o.y-d.y);if(k<bd){bd=k;b=o}}if(b)b.mate=d}
function dMode(){if(!st||!st.ai||!st.ctl||st.phase!=='live')return null;const b=st.ball;return st.carrier?'run':b.state==='air'?'air':b.state==='held'?'held':null}
function switchD(){if(!st||!st.ai||!st.ctl||(st.phase!=='live'&&st.phase!=='pre'))return false;const b=st.ball,c=st.carrier,m=dMode()||'pre',
  T=c?{x:c.x+c.vx*.45,y:c.y+c.vy*.45}:b.state==='air'&&b.tx!=null?{x:b.tx,y:b.ty}:st.qb;
 if(st.swM!==m||!st.swS){st.swM=m;st.swS=new Set()}st.swS.add(st.ctl);if(st.swS.size>5)st.swS=new Set([st.ctl]);
 let n=null,bd=1e9;for(const d of st.D){if(st.swS.has(d)||d.stun>0)continue;const k=hyp(d.x-T.x,d.y-T.y)+(d.engaged>st.t?4:0)+(m==='air'&&d.role==='rush'?20:0);if(k<bd){bd=k;n=d}}
 if(!n)return false;st.ctl.lunge=0;st.ctl.bk=null;st.ctl=n;st.ctlPk=0;st.ctlFl=.35;return true}
function bigHit(){const m=dMode(),d=st&&st.ctl;if((m!=='run'&&m!=='held')||d.stun>0||d.lcd>0||d.lunge>0)return false;if(blockerOf(d))return rushMove();const c=st.carrier||st.ball.by,dx=c.x+c.vx*.12-d.x,dy=c.y+c.vy*.12-d.y,k=hyp(dx,dy)||1;
 st.ctlUsed=1;d.lunge=.34;d.lcd=1.1;d.lx=dx/k;d.ly=dy/k;sfx('whoosh',.8);return true}
function playBall(k){const d=st&&st.ctl;if(dMode()!=='air'||d.stun>0||d.bk)return false;st.ctlUsed=1;d.bk=k==='swat'?'swat':'pick';d.bkT=k==='swat'?.42:.36;d.reach=.4;return true}
function rushMove(){const d=st&&st.ctl,m=dMode();if(!m||m==='air'||d.stun>0||d.rcd>0||st.t<.6)return false;const bl=blockerOf(d);if(!bl)return m==='held'?false:bigHit();
 st.ctlUsed=1;d.rcd=.9;const dx=st.ctlT?st.ctlT.x-d.x:ctlK.x*5,sd=Math.sign(dx)||(R()<.5?-1:1);
 /* go around him, not through him: aiming to one side helps */
 if(R()<clamp([.4,.32,.25,.2][diffK]+((d.o||80)-(bl.o||82))*.01+(Math.abs(dx)>1.2?.1:0),.1,.7)){bl.beat=true;bl.stun=.4;if(bl.blk===d){bl.blk=null;bl.lock=false}d.engaged=0;if(d.arrive!=null)d.arrive=Math.min(d.arrive,st.t+hyp(st.qb.x-d.x,st.qb.y-d.y)/6.8);d.x+=sd*.55;sfx('hit',.6);
  st.banner={txt:R()<.5?'SWIM MOVE':'BEATS THE BLOCK',t:.8,T:.8,k:'good',team:st.info.def.t,mini:1}}
 else{d.y+=.35;sfx('hit',.4);st.grade={txt:'BLOCKED',x:d.x,y:d.y,t:.6,good:false}}return true}
let kSteer=0;
function down(e){if(rp){rp.done();return}
 if(st&&st.phase==='dead'&&st.ball&&st.ball.dead&&st.deadT>.45){st.skip=1;return}/* seen enough of the bouncing ball */
 /* before their snap, tap one of your defenders to be him */
 if(st&&st.phase==='pre'&&st.info.dcall&&ctlPos){const r=cv.getBoundingClientRect(),f=toField(e.clientX-r.left,e.clientY-r.top);let b=null,bd=3.2;for(const d of st.D){const k=hyp(d.x-f.x,d.y+.8-f.y);if(k<bd){bd=k;b=d}}if(b){st.ctl=b;st.info.ctlPick=b.pos;st.ctlFl=.35}return}
 if(st&&st.ai){if(st.ctl&&!st.ctlDrag&&(st.phase==='live'||st.phase==='pre')){const r=cv.getBoundingClientRect();st.ctlT=toField(e.clientX-r.left,e.clientY-r.top);st.ctlDrag=true;pid=e.pointerId;cv.setPointerCapture?.(e.pointerId)}return}
 if(!st)return;const r=cv.getBoundingClientRect(),f=toField(e.clientX-r.left,e.clientY-r.top);
 if(st.phase==='live'&&st.ball&&st.ball.state==='air'){st.fd=true;pid=e.pointerId;if(canGo()&&goLeft()<.3)goUp();return}/* a finger already down when he catches it starts steering */
 if(st.phase==='live'&&st.carrier){if(st.dragging)return;cv.setPointerCapture?.(e.pointerId);st.steer=f.x;st.steerPt=f;st.dragging=true;pid=e.pointerId;return}
 if(st.phase==='live'&&st.play.k==='pass'&&st.ball.state==='held'&&st.ball.by===st.qb){
  if(hold&&!hold.pad)return;/* a second finger doesn't restart the throw */
  pid=e.pointerId;if(aimOn&&st.t>=.2){hold={aim:true,t0:performance.now(),still:performance.now(),lx:e.clientX,ly:e.clientY,lt:performance.now(),v:0};aimPt=toField(e.clientX-r.left,e.clientY-r.top-AIM_UP);cv.setPointerCapture?.(e.pointerId);return}
  let best=null,bd=4;for(const p of elig()){const k=hyp(p.x-f.x,p.y-f.y);if(k<bd){bd=k;best=p}}
  if(best){hold={p:best,t0:performance.now()};cv.setPointerCapture?.(e.pointerId)}
 }
}
let pid=null;/* the finger that's aiming, steering or dragging a defender */
function move(e){if(pid!=null&&e.pointerId!==pid)return;if(st&&st.ctlDrag){const r=cv.getBoundingClientRect();st.ctlT=toField(e.clientX-r.left,e.clientY-r.top);return}
 if(hold&&hold.aim&&st){const r=cv.getBoundingClientRect(),now=performance.now(),dd=hyp(e.clientX-hold.lx,e.clientY-hold.ly),dtm=Math.max(1,now-hold.lt);
  hold.v=Math.max(dd/dtm,hold.v*.5);hold.lx=e.clientX;hold.ly=e.clientY;hold.lt=now;if(dd>2.5)hold.still=now;
  aimPt=toField(e.clientX-r.left,e.clientY-r.top-AIM_UP);return}
 if(st&&st.fd&&st.carrier&&st.phase==='live'&&!st.ai){st.fd=false;st.dragging=true}
 if(!st||!st.dragging||!st.carrier)return;const r=cv.getBoundingClientRect(),f=toField(e.clientX-r.left,e.clientY-r.top);st.steer=f.x;st.steerPt=f}
function up(e){
 if(e&&pid!=null&&e.pointerId!==pid)return;pid=null;
 if(st)st.fd=false;
 if(st&&st.ctlDrag){st.ctlDrag=false;st.ctlT=null}
 if(st&&st.dragging){st.dragging=false;st.steer=null;st.steerPt=null}
 if(hold&&hold.aim){const f=aimPt,now=performance.now(),flick=hold.v>=FLICK&&now-hold.lt<90,kind=flick?'bullet':aimKind();hold=null;aimPt=null;if(f&&st&&hyp(f.x-st.qb.x,f.y-st.qb.y)>2.2)throwSpot(f.x,f.y,kind);return}
 if(hold&&!hold.pad){const lob=performance.now()-hold.t0>=260,p=hold.p;hold=null;throwTo(p,lob)}
}
function cancelHold(){hold=null;aimPt=null}
const ctlK={x:0,y:0};
/* ---------- controller (pad.js): the stick steers, a button throws to the receiver wearing it. Labels show only while a controller is in use ---------- */
let padL=null,padS=false,padC=false;/* padL = the five button names, left to right across the formation, then the back */
const PADX=['WR1','TE','SL','WR2'];
function padPos(i){return i===4?'RB':PADX[st&&st.flip?3-i:i]}
function padIx(pos){return pos==='RB'?4:st&&st.flip?3-PADX.indexOf(pos):PADX.indexOf(pos)}
function setPad(L){padL=L||null;if(!L){padSteer(0,0);if(hold&&hold.pad)hold=null}}
const inPocket=()=>!!(st&&!rp&&!st.ai&&st.phase==='live'&&st.mode!=='ret'&&st.play&&st.play.k==='pass'&&st.ball.state==='held'&&st.ball.by===st.qb&&!st.carrier);
function padSteer(x,y){const on=!!(x||y);if(!st)return;
 if(st.ai){if(on||padC){ctlK.x=x;ctlK.y=y;padC=on}return}
 if(inPocket()){pkS.x=x;pkS.y=y;return}pkS.x=pkS.y=0;
 if(st.dragging)return;const c=st.carrier;
 if(on&&c&&st.phase==='live'){st.steerPt={x:c.x+x*8,y:c.y+y*8};st.steer=st.steerPt.x;padS=true}
 else if(padS){st.steerPt=null;st.steer=null;padS=false}}
/* press = pick him, let go = throw: a quick tap is a bullet, a hold is a lob */
function padThrow(i,down){if(!inPocket())return false;
 if(down){const p=st.O.find(q=>q.pos===padPos(i));if(!p||!p.route)return false;hold={p,t0:performance.now(),pad:i+1};return true}
 if(!hold||hold.pad!==i+1)return false;const p=hold.p,lob=performance.now()-hold.t0>=260;
 if(st.t<.35){hold.rel=lob?2:1;return true}hold=null;return throwTo(p,lob)}
function padTick(){if(hold&&hold.pad){if(!inPocket())hold=null;else if(hold.rel&&st.t>=.36){const {p,rel}=hold;hold=null;throwTo(p,rel===2)}}}
let padQ=[];
function padLabels(){for(const [x,y,i] of padQ){const [t,c]=padL[i],r=Math.max(10,Math.min(17,s*1.15));cx.save();cx.translate(x,y-r);cx.fillStyle='rgba(10,13,16,.92)';cx.strokeStyle=c;cx.lineWidth=2.5;cx.beginPath();cx.arc(0,0,r,0,7);cx.fill();cx.stroke();
  const q=r*.42;cx.lineWidth=Math.max(2,r*.17);cx.lineCap='round';cx.lineJoin='round';cx.beginPath();
  if(t==='✕'){cx.moveTo(-q,-q);cx.lineTo(q,q);cx.moveTo(q,-q);cx.lineTo(-q,q);cx.stroke()}else if(t==='○'){cx.arc(0,0,q*1.15,0,7);cx.stroke()}else if(t==='□'){cx.rect(-q,-q,q*2,q*2);cx.stroke()}
  else if(t==='△'){cx.moveTo(0,-q*1.25);cx.lineTo(q*1.2,q*.85);cx.lineTo(-q*1.2,q*.85);cx.closePath();cx.stroke()}
  else{cx.fillStyle=c;cx.font=`800 ${Math.round(r*(t.length>1?1:1.35))}px ${CF}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,0,r*.06)}cx.restore()}padQ=[]}
function key(e){if(st&&st.ai){if(st.ctl){const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(v){if(v[0])ctlK.x=v[0];if(v[1])ctlK.y=v[1];e.preventDefault()}
  else if(e.key===' '){if(!e.repeat)dMode()==='air'?playBall('pick'):bigHit();e.preventDefault()}else if(/^[sS]$/.test(e.key))switchD();else if(/^[wW]$/.test(e.key))playBall('swat')}return}
 if(!st)return;const k=e.key;
 const pa={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];
 if(pa&&inPocket()){if(pa[0])pkK.x=pa[0];if(pa[1])pkK.y=pa[1];e.preventDefault()}
 else if((k==='p'||k==='P')&&inPocket())pump();
 else if(k===' '&&canGo()){goUp();e.preventDefault()}
 else if((k==='q'||k==='Q')&&canPitch())pitch();
 else if((k==='w'||k==='W')&&st.carrier)truck();
 else if((k==='e'||k==='E')&&st.carrier)hurdle();
 else if((k==='x'||k==='X')&&st.carrier)dive();
 else if((k==='ArrowLeft'||k==='ArrowRight')&&st.carrier){kSteer=k==='ArrowLeft'?-1:1;e.preventDefault()}
 else if(k===' '&&st.carrier){juke();e.preventDefault()}
 else if((k==='s'||k==='S')&&st.carrier){spin();e.preventDefault()}
 else if((k==='d'||k==='D')&&st.carrier){stiff();e.preventDefault()}
 else if(/^[1-5]$/.test(k)&&st.phase==='live'){const p=st.O.find(q=>q.pos===ELIG[+k-1]);if(p&&p.route)throwTo(p,e.shiftKey)}
}

/* ---------- playable kick and punt returns ---------- */
function nearestFree(p,max){const taken=new Set(st.O.filter(q=>q!==p&&q.blk).map(q=>q.blk));let b=null,bd=max||1e9;for(const d of st.D){if(taken.has(d)||d.stun>0)continue;const k=hyp(d.x-p.x,d.y-p.y);if(k<bd){bd=k;b=d}}return max?b:(b||nearestD(p.x,p.y)[0])}
function ret(info){
 cancelHold();parts=[];conf=[];
 const cy=info.catchY,oT=info.off.t,dT=info.def.t,oe=oT.o-80,de=dT.d-80,ko=info.kind==='ko',dR=roster(dT);
 st={phase:'live',t:0,los:cy,togo:200,info:Object.assign({},info,{runoff:0}),mode:'ret',kind:info.kind,O:[],D:[],ball:null,carrier:null,play:{k:'ret'},banner:null,steer:null,juke:0,jukeCd:0,slow:0,res:null,deadT:0,hand:null,steerDefault:MID,swat:0,lunge:0};
 const kr=mk('O','KR',MID+rand(-3,3),cy,{spd:7.9+oe*.035,name:info.kr.name,num:info.kr.num});st.O.push(kr);
 const front=ko?[[MID-17,22],[MID-8.5,23],[MID,24],[MID+8.5,23],[MID+17,22],[MID-11,13],[MID,14],[MID+11,13],[MID-4,6],[MID+4,6]]
  :[[MID-15,10],[MID-6,12],[MID+6,12],[MID+15,10],[4,4],[W-4,4],[MID-9,6],[MID+9,6],[MID-3,4],[MID+3,4]];
 for(const [x,y] of front)st.O.push(mk('O','BL',x,cy+y,{spd:6.5+oe*.03,name:'',num:0}));
 const cvY=ko?36:15,dsp=[-.3,-.1,0,.25][diffK],DP=['LB1','LB2','S1','S2','CB1','CB2','NB','DE1','DE2','DT1','DT2'];
 for(let i=0;i<11;i++){const gun=!ko&&(i===0||i===10),r=dR[DP[i]]||{};
  st.D.push(mk('D','CV',3+i*(W-6)/10,cy+(gun?cvY-7:cvY)+rand(-1,1),{spd:7.05+de*.035+dsp+(gun?.3:0),react:rand(.05,.25),name:r.name||'',num:r.num||0}))}
 /* the return is set up: kickoffs build a wall across the field in front of the returner; punts set the wall up along one sideline.
    Two men escort the returner, the rest drop to their wall spots and pick up whoever comes through their lane */
 const dir=ko?0:(R()<.5?-1:1),BL=st.O.filter(p=>p.pos==='BL');st.retDir=dir;st.wallY=cy+(ko?19:9);
 const byD=[...BL].sort((a,b)=>a.y-b.y),esc=byD.slice(0,2),rest=byD.slice(2);
 esc.forEach((p,i)=>{p.esc=i?1:-1});
 if(ko){/* five-man wall across, the second level picks up the first men through */
  const front=rest.slice(-5).sort((a,b)=>a.x-b.x),cvx=[...st.D].sort((a,b)=>a.x-b.x);front.forEach((p,i)=>{p.wall={x:MID-12+i*6,y:cy+19+(i%2)*1.2};p.mark=cvx[1+i*2]});
  for(const p of rest.slice(0,-5))p.blk=nearestFree(p)}
 else{/* the two outside men jam the gunners; the rest wall off the return side */
  const gun=st.D.filter((d,i)=>i===0||i===10);
  const others=rest.filter(p=>{if(Math.abs(p.x-MID)>18&&gun.length){const g=gun.sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y)).shift();p.blk=g;return false}return true});
  others.forEach((p,i)=>{p.wall={x:clamp(MID+dir*(5+i*2.2),3,W-3),y:cy+5+i*1.5}})}
 st.carrier=kr;st.ball={state:'held',by:kr};st.qb=kr;camY=camTarget();hooks.phase('ret');return true}
function updRet(dt){
 const t=st.t+=dt,c=st.carrier;for(const p of st.O)hist(p);
 cool(dt);
 for(const p of st.O){
  if(p===c){runCarrier(p,dt);if(st.phase!=='live')return;continue}
  if(p.blk&&!p.lock&&p.blk.stun>0)p.blk=null;
  if(p.blk){blockFor(p,dt);continue}
  if(p.esc){/* escorts run a few yards ahead of the returner and take the first man who gets close */
   moveTo(p,clamp(c.x+p.esc*1.8,1,W-1),c.y+3.4,p.spd*1.05,dt);if(t>.3)p.blk=nearestFree(p,4.2);continue}
  if(p.wall&&c.y<p.wall.y+1.5){/* hold the wall spot and pick up anyone coming through the lane */
   moveTo(p,p.wall.x,p.wall.y,p.spd,dt);if(t>.25){const m=p.mark;p.blk=m&&!(m.engaged>t)&&m.stun<=0&&hyp(m.x-p.x,m.y-p.y)<6&&!st.O.some(q=>q!==p&&q.blk===m)?m:nearestFree(p,hyp(p.x-p.wall.x,p.y-p.wall.y)<2?5:3)}continue}
  if(t>.6)p.blk=nearestFree(p,9);
  if(!p.blk)moveTo(p,c.x+(p.x>c.x?2:-2),c.y+5,p.spd*.9,dt)}
 for(const d of st.D){
  if(d.stun>0){d.stun-=dt;d.vx=d.vy=0;if(d.stun<=0)d.dive=null;continue}
  if(t<d.react)continue;
  if(d.engaged>t){moveTo(d,c.x,d.y-.2,1,dt);continue}
  const lead=clamp(hyp(c.x-d.x,c.y-d.y)/(st.kind==='punt'?9:12),0,st.kind==='punt'?1:.6);moveTo(d,c.x+c.vx*lead,c.y+c.vy*lead,d.spd,dt)}
 if(st.phase==='live')tackles();
 camY+=(camTarget()-camY)*Math.min(1,dt*4)}
function finishRet(c,how){
 const y=how==='td'?100:Math.round(clamp(c.y,1,99)),g=Math.round(y-st.los);
 if(how==='td'){confetti([st.info.off.t.c,'#ffffff',st.info.off.t.c,'#ffd21f']);sfx('crowd',1.4);setTimeout(()=>sfx('band',1),2600);st.cele={who:c,kind:CELE[Math.floor(R()*CELE.length)],t:0}}
 else if(g>=30)sfx('crowd',.9);
 end({kind:'ret',ret:1,y,td:how==='td',name:c.name,gain:g},how==='td'?'TOUCHDOWN · '+(c.name.split(' ')[1]||c.name).toUpperCase():g>=30?`+${g} BIG RETURN`:`+${Math.max(0,g)} RETURN`,how==='td'||g>=25?'good':'')}
function fairCatch(){if(!st||st.mode!=='ret'||st.kind!=='punt'||st.phase!=='live'||st.t>.9)return;end({kind:'ret',ret:1,y:st.los,fc:true,name:st.carrier.name,gain:0},'FAIR CATCH','')}

/* ---------- loop + draw ---------- */
let gcv=null,gcx=null,gdpr=1,fdt=0,parts=[],conf=[],rings=[],fw=[],flash=null,rpT=0,shake=0,fcache=null,fkey='',crowdC=null,rock=0,venue=null;
/* the stadium: turf color, end zones, yard numbers and whether the crowd is split (neutral site) */
function setVenue(v){venue=v||null;fcache=null}
let waveT=0,board=null;
function setBoard(b){board=b}
/* the video board above each end zone's stands: live score and clock */
function drawBoard(yc,flip){if(!board)return;const bw=22,bh=4.4,x0=X(MID-bw/2),y0=Y(yc+bh/2),w=bw*s,h=bh*s;if(y0>Hp+10||y0+h<-10)return;
 cx.save();cx.fillStyle='#07090b';cx.fillRect(x0-s*.4,y0-s*.4,w+s*.8,h+s*.8);cx.fillStyle='#10161c';cx.fillRect(x0,y0,w,h);
 const half=w*.36,fz=Math.max(7,Math.round(s*1.6));cx.textBaseline='middle';
 for(const [i,t] of [[0,board.a],[1,board.h]]){const bx=i?x0+w-half:x0;cx.fillStyle=t[2];cx.fillRect(bx,y0,half,h);cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(bx,y0+h*.62,half,h*.38);
  cx.fillStyle='#fff';cx.textAlign='center';cx.font=`${IT}800 ${fz}px ${CF}`;cx.fillText(t[0],bx+half*.38,y0+h*.36);cx.font=`800 ${Math.round(fz*1.5)}px ${CF}`;cx.fillText(String(t[1]),bx+half*.78,y0+h*.42);}
 cx.fillStyle='#ffd21f';cx.font=`800 ${Math.round(fz*.95)}px ${CF}`;cx.textAlign='center';cx.fillText(board.q,x0+w/2,y0+h*.32);cx.fillStyle='#fff';cx.font=`800 ${Math.round(fz*1.1)}px ${CF}`;cx.fillText(board.c||'',x0+w/2,y0+h*.68);
 cx.fillStyle='rgba(255,255,255,.08)';for(let yy=y0;yy<y0+h;yy+=Math.max(2,s*.25))cx.fillRect(x0,yy,w,1);cx.restore()}
function rockCrowd(sec){rock=Math.max(rock,sec);waveT=0}
/* replays: every live frame is kept as positions; a replay puts them back on the field at half speed */
let lastPlay=null,rp=null;
/* each replay frame keeps positions, plus who is going down (tackled, sacked, diving) so the replay shows the hit */
function snapF(){const f=[],fd=[];for(const p of st.O.concat(st.D)){f.push(p.x,p.y,p.vx,p.vy);fd.push(p.fall||null,p.dive||null,p.ck||null)}const b=st.ball;return {f,fd,b:{x:b.x,y:b.y,h:b.h||0,state:b.state,by:b.by,rot:b.rot||0},c:st.carrier,cy:camY}}
function applyF(F){let i=0,j=0;for(const p of st.O.concat(st.D)){p.x=F.f[i++];p.y=F.f[i++];p.vx=F.f[i++];p.vy=F.f[i++];
  if(F.fd){const fa=F.fd[j++],da=F.fd[j++],ck=F.fd[j++];p.fall=fa?p.fall||{t:0,a:fa.a,k:fa.k,m:fa.m}:null;p.dive=da?p.dive||{t:0,a:da.a,k:da.k,m:da.m}:null;p.ck=ck?p.ck&&p.ck.src===ck?p.ck:{k:ck.k,sd:ck.sd,t:0,src:ck}:null}}
 st.ball=Object.assign({},F.b);if(F.b.state!=='air'&&F.b.by)st.ball={state:'held',by:F.b.by};st.carrier=F.c;camY=rp&&rp.i>1?camY+(F.cy-camY)*Math.min(1,fdt*4):F.cy}
function hasReplay(){return !!(lastPlay&&lastPlay.replayable&&lastPlay.rec&&lastPlay.rec.length>20)}
function replay(done){if(!hasReplay()||rp)return false;const keep=st,P=lastPlay,saved={phase:P.phase,ball:P.ball,carrier:P.carrier,banner:P.banner,call:P.call,grade:P.grade,cele:P.cele,res:P.res,deadT:P.deadT};
 const pos=P.O.concat(P.D).map(p=>[p.x,p.y,p.vx,p.vy,p.fall,p.dive]);for(const p of P.O.concat(P.D)){p.fall=p.dive=p.ck=p.rx=null;p.throwT=0}
 rpT=performance.now();st=P;st.phase='replay';st.banner=null;st.call=null;st.grade=null;st.cele=null;
 /* the key moment for the second angle: the catch, else the frame the ball carrier goes down */
 let K=-1;const RC=P.rec||[],L=P.O.concat(P.D);
 for(let i=1;i<RC.length&&K<0;i++)if(RC[i].c&&!RC[i-1].c&&RC[i-1].b.state==='air')K=i;
 for(let i=1;i<RC.length&&K<0;i++){const j=L.indexOf(RC[i-1].c||(RC[i-1].b.state==='held'&&RC[i-1].b.by));/* the ball carrier, or a quarterback being sacked */if(j>=0&&RC[i].fd[2*j]==null&&RC[i].fd[2*j+1]==null)continue;if(j>=0&&(RC[i].fd[2*j]!=null||RC[i].fd[2*j+1]!=null)&&RC[i-1].fd[2*j]==null)K=i}
 rp={i:0,K,p2:false,done:()=>{P.O.concat(P.D).forEach((p,k)=>{[p.x,p.y,p.vx,p.vy,p.fall,p.dive]=pos[k]});Object.assign(P,saved);st=keep;if(st)camY=camTarget();rp=null;zf=1;done&&done()}};return true}
const sfx=(n,a)=>{try{window.SFX&&SFX[n]&&SFX[n](a)}catch(e){}};
function burst(x,y,n,pow){rings.push({x,y,t:0,k:pow});for(let i=0;i<n;i++){const a=R()*Math.PI*2,v=rand(1,4)*pow;parts.push({x,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rand(3,9)*pow,l:rand(.4,.9),c:R()<.6?'#3f8a3f':'#6b4a2a'})}}
function fireworks(cols){if(calm())return;const M=Math.random;for(let i=0;i<7;i++)fw.push({x:(.12+M()*.76)*Wp,y:(.07+M()*.3)*Hp,d:i*.32+M()*.2,t:0,c:cols[i%cols.length],n:22+Math.floor(M()*10),r:(.13+M()*.08)*Math.min(Wp,Hp)})}
function confetti(cols){if(calm())return;if(cols.length&&cols[0]!=='#ffffff'){fireworks([cols[0],'#ffd21f','#ffffff',cols[0]]);flash={c:cols[0],t:.7}}for(let i=0;i<150;i++)conf.push({x:R()*Wp,y:-R()*Hp*.5,vx:rand(-40,40),vy:rand(40,170),r:R()*6,vr:rand(-8,8),w:rand(5,10),h:rand(3,6),c:cols[i%cols.length],l:rand(2.5,4)})}
function bump(k){if(!calm())shake=Math.max(shake,k)}
function camTarget(){
 if(st.empty)return pan>1.7?-25:clamp(st.los-viewH*.5,-17,117-viewH);
 let f=st.los;
 if(st.phase!=='pre'&&st.phase!=='idle'){if(st.ball.state==='air'||st.ball.state==='loose')f=st.ball.y;else if(st.carrier)f=st.carrier.y;else if(st.phase==='dead'&&st.ball.by&&st.ball.by.side==='D')f=st.ball.by.y}
 const want=(st.phase==='live'||st.phase==='dead')&&(st.carrier||st.ball.state==='air'||st.ball.state==='loose'||(st.phase==='dead'&&st.ball.by&&st.ball.by.side==='D'))?f-viewH*(st.phase==='dead'&&!st.carrier&&st.ball.state==='held'?.27:.4):st.los-viewH*(.36+uiCover*.2);/* the playbook covers the bottom of a phone screen while you call a play */
 if(112-viewH< -12)return 50-viewH/2;
 /* near the goal lines the camera keeps going a few yards so the stands and the band behind the end zone show */
 return clamp(want,-17,117-viewH);
}
/* automatic detail: if frames keep running long during play (an older phone), draw at a lower resolution; if they're quick again, step back up.
   Remembered on this device (gd-q) so the next game starts at the right level */
function quality(raw){if(!st||document.hidden||!(st.phase==='live'||st.phase==='pre')||raw<=0||raw>400)return;qAcc+=raw;if(++qN<120)return;
 const avg=qAcc/qN;qAcc=qN=0;let n=qS;if(avg>38&&qS>.5)n=Math.max(.5,qS*.8);else if(avg<19&&qS<1)n=Math.min(1,qS*1.15);
 if(n!==qS){qS=n;try{localStorage.setItem('gd-q',String(qS))}catch(e){}resize()}}
/* the field is only drawn while you can see it: not behind the menus (vis) and not under Quick Call (asleep). wake() starts it again at once */
let asleep=false,vis=true;
function wake(){if(!raf&&cx&&vis&&!asleep){lastTs=0;raf=requestAnimationFrame(loop)}}
/* the device's Reduce Motion setting: no shaking, flashes, fireworks or confetti */
const RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null,calm=()=>!!(RM&&RM.matches);
function loop(ts){
 raf=0;if(asleep||!vis)return;raf=requestAnimationFrame(loop);quality(ts-lastTs);
 const dt=Math.min(.05,(ts-lastTs)/1000||0);lastTs=ts;fdt=dt;
 if(paused){}
 else if(rp&&st){const K=rp.K,near=rp.p2&&rp.i>K-4&&rp.i<K+9;const was=rp.i;rp.i+=dt*30*(rp.p2?(near?.15:.45):.5);const k=Math.floor(rp.i);
  if(rp.p2&&was<K&&rp.i>=K)flash={c:'#ffffff',t:.35};
  /* hold the last frame a beat so the tackle lands; then a second angle: tight and in slow motion on the catch or the hit */
  if(!rp.p2&&k>=st.rec.length+14&&K>8){rp.p2=true;rp.cut=true;rp.i=Math.max(0,K-24);for(const p of st.O.concat(st.D)){p.fall=p.dive=p.ck=null}applyF(st.rec[Math.floor(rp.i)])}
  else if(k>=(rp.p2?Math.min(st.rec.length+14,K+26):st.rec.length+14))rp.done();else applyF(st.rec[Math.min(k,st.rec.length-1)])}
 else if(st&&st.phase==='live'){if(!rp){st.rec=st.rec||[];if((st.recN=(st.recN||0)+1)%2===0&&st.rec.length<900)st.rec.push(snapF())}
  const b0=st.ball,deep=!st.ai&&b0&&b0.state==='air'&&b0.T>1.15&&(st.t-b0.t0)/b0.T>.7;/* deep balls slow down for a beat as they come down */
  const sl=hold&&hold.aim?.7:st.ai?(st.ctl?Math.min(cpuSpd,1.1):cpuSpd):deep?.82:1;let n=Math.ceil(dt/.017),h=dt*sl/n;for(let i=0;i<n&&st.phase==='live';i++)(st.mode==='ret'?updRet:update)(h)}
 else if(st&&st.parade&&st.phase==='idle'){paradeTick(dt)}
 else if(st&&st.empty&&pan>0){pan-=dt;if(pan<1.7)camY+=(camTarget()-camY)*Math.min(1,dt*1.6)}
 else if(st&&st.phase==='pre'&&st.motion&&!st.motion.done){let n=Math.ceil(dt/.017);for(let i=0;i<n;i++)premotion(dt/n)}
 else if(st&&st.phase==='dead'){st.deadT+=dt;for(const p of st.O.concat(st.D))if(p.fall||p.dive){p.vx=p.vy=0}deadTick(dt);camY+=(camTarget()-camY)*Math.min(1,dt*(st.ball&&st.ball.dead?1.3:3));
  if(st.whistle>0){st.whistle-=dt;if(st.whistle<=0)sfx('whistle')}
  if(st.early){const q=st.early;q.p.y=q.y+Math.min(1,st.deadT/.18)*.95}
  if(st.cele)celebrate(dt);
  if(st.deadT>(st.cele?2.6:st.coast?ballWait():1.0)&&st.res){const r=st.res;st.res=null;hooks.done(r)}}
 if(st&&st.banner){st.banner.t-=dt;if(st.banner.t<=0)st.banner=null}
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=30*dt;if(p.z<0){p.z=0;p.vx*=.6;p.vy*=.6;p.vz=0}p.l-=dt}
 if(parts.length)parts=parts.filter(p=>p.l>0);
 for(const g0 of rings)g0.t+=dt;if(rings.length)rings=rings.filter(g0=>g0.t<.45);
 for(const c of conf){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=50*dt;c.r+=c.vr*dt;c.l-=dt}
 if(conf.length)conf=conf.filter(c=>c.l>0&&c.y<Hp+20);
 shake=Math.max(0,shake-dt*3);
 draw();
}
/* touchdown celebrations: teammates mob the scorer, who does one of five celebrations */
const CELE=['spike','jump','spin','leap','huddle','point','flex','dance','roof','salute','slide','bump','bow'];
function celebrate(dt){
 const C=st.cele,c=C.who;C.t+=dt;const t=C.t,mates=st.O.filter(p=>p!==c);
 if(C.kind==='bump'&&!C.m){/* whoever is closest comes flying in; nobody near, and he jumps for joy instead */const m=mates.filter(p=>!p.ol&&!p.fall).sort((a,b)=>hyp(a.x-c.x,a.y-c.y)-hyp(b.x-c.x,b.y-c.y))[0];if(m&&hyp(m.x-c.x,m.y-c.y)<9){C.m=m;C.d=m.x<c.x?-1:1}else C.kind='jump'}
 mates.forEach((p,i)=>{if(p===C.m)return;if(t<.35){p.vx=p.vy=0;return}const a=i/mates.length*Math.PI*2,r=C.kind==='huddle'?1.7:2.8;
  moveTo(p,c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.85-(C.kind==='huddle'?0:1.2),5.5,fdt);
  p.hop=C.kind==='huddle'&&hyp(p.x-c.x,p.y-c.y)<2.4?Math.abs(Math.sin(t*7+i))*.22:0});
 for(const d of st.D){d.vx*=.85;d.vy*=.85;d.y-=.4*dt}
 if(C.kind==='leap'){if(t<.9)moveTo(c,clamp(c.x,MID-12,MID+12),108.6,5,dt);else c.vx=c.vy=0;c.hop=t>.55&&t<1.25?Math.sin((t-.55)/.7*Math.PI)*.7:0}
 else if(C.kind==='jump'){c.vx=c.vy=0;c.hop=t>.2&&t<1.9?Math.abs(Math.sin((t-.2)*Math.PI*2.2))*.4:0}
 else if(C.kind==='spin'){c.vx=c.vy=0;c.spinC=t<1.3?t/1.3*Math.PI*4:0}
 else if(C.kind==='spike'){c.vx=c.vy=0;if(!C.ball&&t>.3){C.ball={x:c.x+.6,y:c.y+.2,h:1.6,vh:-14};sfx('kick')}
  if(C.ball){const B=C.ball;B.vh-=40*dt;B.h+=B.vh*dt;if(B.h<0){B.h=0;B.vh=Math.abs(B.vh)*.5;if(B.vh<1.5)B.vh=0;B.x+=.35;B.y+=.15}}}
 else if(C.kind==='dance'){c.vx=c.vy=0;if(C.x0==null)C.x0=c.x;c.x=C.x0+Math.sin(t*6)*.45;c.hop=Math.abs(Math.sin(t*12))*.08}
 else if(C.kind==='slide'){/* to his knees, sliding across the paint */if(C.x0==null){C.x0=c.x;C.d=c.x<MID?1:-1}c.vx=c.vy=0;const q=clamp((t-.15)/.7,0,1);c.x=C.x0+C.d*3.2*(1-(1-q)*(1-q));if(q>0&&q<.9&&R()<dt*40)parts.push({x:c.x,y:c.y,z:0,vx:C.d*rand(1,3),vy:rand(-1,1),vz:rand(1,4),l:.35,c:'#3f8a3f'})}
 else if(C.kind==='bump'){/* chest bump */c.vx=c.vy=0;const m=C.m,d=C.d;if(C.b0==null){moveTo(m,c.x+d*1.5,c.y,9,dt);if(hyp(m.x-c.x-d*1.5,m.y-c.y)<.5)C.b0=t}else{m.x=c.x+d*1.5;m.y=c.y;m.vx=m.vy=0;const q=(t-C.b0)%1.1;m.hop=c.hop=q<.5?Math.sin(q/.5*Math.PI)*.45:0}}
 else if(C.kind==='roof'||C.kind==='salute'||C.kind==='bow'){c.vx=c.vy=0;c.hop=0}
 else if(C.kind==='point'||C.kind==='flex'){c.vx=c.vy=0;c.hop=0}
 else{c.vx=c.vy=0;c.hop=Math.abs(Math.sin(t*7))*.25}
}
function hexA(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
/* lettering on the field: the new look uses upright Saira with stencil-painted end zones, the classic look keeps the TV italics */
let CF='"Barlow Condensed", "Arial Narrow", sans-serif',IT='italic ',EZ='';
function letters(nw){CF=nw?'"Saira Condensed", "Barlow Condensed", "Arial Narrow", sans-serif':'"Barlow Condensed", "Arial Narrow", sans-serif';IT=nw?'':'italic ';EZ=nw?'"Saira Stencil One", ':'';
 if(nw&&document.fonts&&document.fonts.load)for(const f of ['400 40px "Saira Stencil One"','800 20px "Saira Condensed"','700 20px "Saira Condensed"'])document.fonts.load(f).catch(()=>{})}
function fieldCache(){
 const oT=st.info.off.t,dT=st.info.def.t,hm=st.info.off.home?oT:dT,aw=hm===oT?dT:oT;
 const V=venue||{},look=V.look||'',key=[dayT,oT.id,dT.id,hm.id,Wp,Hp,dpr,s.toFixed(3),look,V.neutral?1:0,wxK,document.fonts?document.fonts.status:'',EZ?1+(document.fonts&&document.fonts.check('400 40px "Saira Stencil One"')?1:0):0].join('|');
 if(fcache&&key===fkey)return fcache;
 /* the crowd is kept as a list of dots and painted onto two separate layers (sitting, and on its feet) so it can rock on big plays */
 const dots=[];let seed=7;const SR=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const fan=()=>{const r=SR();return V.neutral?(r<.42?hm.c:r<.84?aw.c:r<.95?'#e9e6df':'#14181c'):(r<.5?hm.c:r<.72?'#e9e6df':r<.86?aw.c:'#14181c')};
 const T=124,B=-24,H=(T-B)*s,c=document.createElement('canvas');c.width=Math.ceil(Wp*dpr);c.height=Math.ceil(H*dpr);
 const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const fx=x=>ox+x*s,fy=y=>(T-y)*s,left=fx(-6),right=fx(W+6);
 g.fillStyle='#0f1418';g.fillRect(0,0,Wp,H);
 /* the stands: concrete tiers with row lines, aisles with steps, tunnels, an upper-deck facade with the school's name, a press box and light towers.
    Home crowd on the left (with the student section), visitors and the press box on the right */
 const hel=HEL[hm.id],sec2=hel&&hel[1]&&cdist(hel[1],'#ffffff')>60?hel[1]:'#e9e6df',SIG=!V.neutral&&!hm.cu&&hm.id,
  UD=22,PB=[32,68],isA=y=>((y+100)%12+12)%12<1.1,rowX=(side,i)=>side<0?-6.6-i*.95:W+6.6+i*.95;
 if(left>s){for(const side of[-1,1]){const xa=rowX(side,0),xb=rowX(side,60),x0=Math.min(xa,xb),x1=Math.max(xa,xb);
   g.fillStyle=dayT==='day'?'#2a3138':'#161c22';g.fillRect(fx(x0),fy(T),(x1-x0)*s,(T-B)*s);
   g.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<60;i++){const x=rowX(side,i)-side*.47;g.fillRect(fx(x)-Math.max(.5,s*.04),fy(T),Math.max(1,s*.08),(T-B)*s)}
   /* aisles with steps */
   for(let y=Math.ceil(B/12)*12-100%12;y<T;y+=12){const ay=y+.05;g.fillStyle=dayT==='day'?'#4a525a':'#2b323a';g.fillRect(fx(x0),fy(ay+1.05),(x1-x0)*s,1.05*s);
    g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<60;i+=1){const x=rowX(side,i);g.fillRect(fx(x)-s*.04,fy(ay+1.05),Math.max(1,s*.08),1.05*s)}}
   /* the upper-deck facade: a band in the home color with the school's name, every 30 yards */
   const fxA=rowX(side,UD),fxB=rowX(side,UD+2),fa=Math.min(fxA,fxB);g.fillStyle=side<0?hm.c:'#1d2329';g.fillRect(fx(fa),fy(T),2*.95*s,(T-B)*s);
   g.fillStyle='rgba(255,255,255,.18)';g.fillRect(fx(fa)+(side<0?2*.95*s-s*.12:0),fy(T),s*.12,(T-B)*s);
   if(side<0){g.save();g.fillStyle=sec2==='#e9e6df'?'#ffffff':sec2;g.font=`${IT}800 ${Math.round(s*1.25)}px ${CF}`;g.textAlign='center';g.textBaseline='middle';
    const name=(V.neutral?(V.n||'').toUpperCase():hm.n.toUpperCase());for(let y=-5;y<110;y+=30){g.save();g.translate(fx(fa+.95),fy(y));g.rotate(-Math.PI/2);g.fillText(name,0,0);g.restore()}g.restore()}
   /* the press box on the visitors' side: dark glass with lit windows */
   if(side>0){const pa=rowX(side,UD+2),pb=rowX(side,UD+7);g.fillStyle='#0b0f13';g.fillRect(fx(pa),fy(PB[1]),(pb-pa)*s,(PB[1]-PB[0])*s);
    g.fillStyle=dayT==='day'?'rgba(170,200,220,.55)':'rgba(255,232,170,.75)';for(let y=PB[0]+1;y<PB[1]-1;y+=1.6)g.fillRect(fx(pa)+s*.2,fy(y+1),s*.55,s*1.1);
    g.fillStyle='#e9e6df';g.fillRect(fx(pa),fy(PB[1]),Math.max(1,s*.12),(PB[1]-PB[0])*s)}}}
 for(let y=B;y<T;y+=.95){const sec=Math.floor((y+100)/12)%2;if(isA(y))continue;for(const side of[-1,1]){for(let i=0;i<60;i++){const x=rowX(side,i),px=fx(x);if(px<-s||px>Wp+s)break;
   if(i===UD||i===UD+1||(side>0&&i>=UD+2&&i<UD+7&&y>PB[0]&&y<PB[1]))continue;
   const stu=!V.neutral&&side<0&&i<UD&&y>16&&y<46;let c=fan();
   if(stu)c=SR()<.7?hm.c:sec2;
   else if(SIG==='ore'&&side<0)c=(Math.floor(i/3)+Math.floor((y+100)/6))%2?'#fee123':'#154733';
   else if(SIG==='mich'&&SR()<.55)c='#ffcb05';
   else if(SIG==='lsu'&&SR()<.3)c='#fdd023';
   else if(SIG==='tenn'&&SR()<.25)c='#ffffff';
   dots.push({x,y,c,a:stu?.72:sec?.55:.42,stu,side})}}}
 const TURF={blue:['#2552bd','#1f46a4','#2d5fd2','#2753bb'],teal:['#0f7d7c','#0c6b6a','#15908e','#117f7e'],gray:['#686c71','#5c6065','#777b80','#6a6e73']}[look];
 g.fillStyle=TURF?TURF[1]:'#255a2f';g.fillRect(left,0,right-left,H);
 /* behind each end line: a padded wall in the home color, then the student section */
 const crowdRow=(y0,y1)=>{for(let y=y0;y<y1;y+=.95)for(let x=-6.6-60*.95;x<W+6.6+60*.95;x+=.95){const px=fx(x);if(px<-s||px>Wp+s)continue;if(Math.abs(((x-MID+6)%12+12)%12-6)>5.3&&!(y<-13&&y>-19.5&&Math.abs(x-MID)<7.5))continue;
   /* the band sits in the middle of the bottom student section */
   if(y<-13&&y>-19.5&&Math.abs(x-MID)<7.5){dots.push({x,y,c:'#f4f2ec',a:.95,band:1,col:Math.round(x)});continue}
   dots.push({x:x+(SR()-.5)*.2,y,c:fan(),a:.5+SR()*.2})}};
 for(const [w0,w1,c0,c1] of [[112,113.1,113.3,T],[-13.1,-12,B,-13.3]]){g.fillStyle='#0f1418';g.fillRect(0,fy(w1>0?T:w1),Wp,(w1>0?T-w0:w1-B)*s);
  g.fillStyle=hm.c;g.fillRect(0,fy(w1),Wp,(w1-w0)*s);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,fy(w1)+((w1-w0)*s)*.42,Wp,Math.max(1,s*.12));
  crowdRow(c0,c1)}
 g.fillStyle=TURF?TURF[1]:'#255a2f';g.fillRect(left,fy(112),right-left,(112-110)*s+1);g.fillRect(left,fy(-10),right-left,(-10+12)*s);
 for(let y=-10;y<110;y+=5){g.fillStyle=TURF?(Math.floor((y+10)/5)%2?TURF[dayT==='day'?2:0]:TURF[dayT==='day'?3:1]):(Math.floor((y+10)/5)%2)?(dayT==='day'?'#2f7d38':'#25672f'):(dayT==='day'?'#378a41':'#2c7638');g.fillRect(fx(0),fy(y+5),W*s,5*s)}
 /* cross-mowing: faint stripes the other way, so the grass reads as a checkerboard like a real game-day field */
 if(!TURF){for(let x=0;x<W;x+=W/8){if(Math.round(x/(W/8))%2)continue;g.fillStyle=dayT==='day'?'rgba(255,255,255,.035)':'rgba(255,255,255,.025)';g.fillRect(fx(x),fy(110),W/8*s,120*s)}}
 /* worn grass: scuffed, browner patches between the hashes, heaviest around midfield where most snaps happen, and in front of each goal line.
    Always the same pattern for a stadium (seeded), so it doesn't flicker when the field is repainted */
 {let sd=1+(((venue&&venue.n)||'x').length*7919)%9973;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,wc=TURF?'0,0,0':dayT==='day'?'150,150,92':'104,108,62';
  for(let i=0;i<(TURF?120:340);i++){const y=rnd()*100,x=19.7+rnd()*(W-39.4),mid=1-Math.abs(y-50)/58;if(rnd()>.28+mid*.55)continue;const rr=(.5+rnd()*1.7)*s;
   g.fillStyle=`rgba(${wc},${(TURF?.03:.06)+rnd()*(TURF?.04:.09)})`;g.beginPath();g.ellipse(fx(x),fy(y),rr*1.5,rr,rnd()*3,0,7);g.fill()}
  for(const gy of [1.5,98.5])for(let i=0;i<40;i++){const x=MID+(rnd()-.5)*14,y=gy+(rnd()-.5)*5,rr=(.4+rnd()*1.2)*s;g.fillStyle=`rgba(${wc},${.05+rnd()*.08})`;g.beginPath();g.ellipse(fx(x),fy(y),rr*1.4,rr,rnd()*3,0,7);g.fill()}
  /* weather on the turf: rain darkens it and puts a sheen on it; snow covers it (the lines get swept, so they're painted on top) */
  if(wxK==='rain'){g.fillStyle='rgba(8,22,30,.2)';g.fillRect(fx(-12),fy(112),(W+24)*s,124*s);
   for(let i=0;i<22;i++){const y=rnd()*120-10,h=(.25+rnd()*.7)*s;const gr=g.createLinearGradient(fx(0),0,fx(W),0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3+rnd()*.4,'rgba(220,235,255,.07)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(fx(0),fy(y),W*s,h)}}
  if(wxK==='snow'){g.fillStyle='rgba(236,241,248,.62)';g.fillRect(fx(-12),fy(112),(W+24)*s,124*s);
   for(let i=0;i<200;i++){const y=rnd()*100,x=17+rnd()*(W-34),rr=(.3+rnd()*.8)*s;g.fillStyle=`rgba(70,110,80,${.07+rnd()*.12})`;g.beginPath();g.ellipse(fx(x),fy(y),rr*1.3,rr,rnd()*3,0,7);g.fill()}}}
 /* Georgia: the hedges run along the front of both stands */
 if(SIG==='uga'&&ox>2.5*s)for(const x0 of[-6.4,W+5.6]){g.fillStyle='#1f4a22';g.fillRect(fx(x0),fy(T),.8*s,(T-B)*s);
  for(let y=B;y<T;y+=.6){g.fillStyle=R()<.5?'#2d6b2f':'#173a19';g.beginPath();g.arc(fx(x0+.4),fy(y),s*(.3+R()*.2),0,7);g.fill()}}
 /* light towers at the back of both stands: a pole and a bank of lamps (glowing at night) */
 if(left>s)for(const side of[-1,1])for(const y of[8,50,92]){const tx=rowX(side,UD+9);g.strokeStyle='#3a4148';g.lineWidth=Math.max(1.5,s*.3);g.beginPath();g.moveTo(fx(tx),fy(y-3));g.lineTo(fx(tx),fy(y+3));g.stroke();
  g.fillStyle='#22282e';g.fillRect(fx(tx)-s*1.1,fy(y+4.2),s*2.2,s*1.6);g.fillStyle=dayT==='day'?'#c8ccd0':'#fff6d8';for(let k=0;k<4;k++)for(let j=0;j<2;j++)g.fillRect(fx(tx)-s*.95+k*s*.5,fy(y+4.0)+j*s*.7,s*.38,s*.5);
  if(dayT!=='day'){g.save();g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(fx(tx),fy(y+3.4),0,fx(tx),fy(y+3.4),s*5);rg.addColorStop(0,'rgba(255,246,216,.45)');rg.addColorStop(1,'rgba(255,246,216,0)');g.fillStyle=rg;g.fillRect(fx(tx)-s*5,fy(y+8.4),s*10,s*10);g.restore()}}
 /* the padded wall in front of the side stands, and each team's bench area: a white box with players standing in it */
 if(ox>2.5*s){for(const [x0,t] of [[-6.6,hm],[W+5.9,aw]]){g.fillStyle='#0f1418';g.fillRect(fx(x0),fy(T),.7*s,(T-B)*s);g.fillStyle=t===hm?hm.c:hm.c;g.fillRect(fx(x0)+.12*s,fy(T),.46*s,(T-B)*s)}
  const bench=(bx,t,kit0)=>{g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=Math.max(1,s*.12);g.setLineDash([s*.6,s*.4]);g.strokeRect(fx(bx),fy(75),3.4*s,50*s);g.setLineDash([]);
   let sd=t.id.length*31;const RR=()=>(sd=(sd*16807)%2147483647)/2147483647;
   /* players on the sideline: small standing figures (jersey, helmet with a stripe), a few coaches in dark polos */
   const pl=[];for(let i=0;i<34;i++)pl.push([bx+.5+RR()*2.4,27+RR()*46,i<3]);pl.sort((a,b)=>b[1]-a[1]);
   for(const [x,y,coach] of pl){const px=fx(x),py=fy(y);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(px,py+s*.05,s*.42,s*.16,0,0,7);g.fill();
    g.fillStyle=coach?'#2a2f35':kit0;g.fillRect(px-s*.3,py-s*.95,s*.6,s*.95);g.fillStyle=coach?'#e9e3d6':t.c;g.beginPath();g.arc(px,py-s*1.2,s*.3,0,7);g.fill();
    if(!coach){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(px-s*.04,py-s*1.5,s*.08,s*.5)}}};
  bench(-5.2,hm,hm.c);bench(W+1.8,aw,'#f3f2ee')}
 const N=Math.min(9000,Math.round(W*120));for(let i=0;i<N;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.06)';g.fillRect(fx(R()*W),fy(-10+R()*120),Math.max(1,s*.16),Math.max(1,s*.45))}
 const ez=(y0,t)=>{g.fillStyle=t.c;g.fillRect(fx(0),fy(y0+10),W*s,10*s);
  if(look==='check'){const q=W/16;g.fillStyle='#f4f1ea';for(let i=0;i<16;i++)for(let j=0;j<3;j++)if((i+j)%2)g.fillRect(fx(i*q),fy(y0+10-j*10/3),q*s+.5,10/3*s+.5)}
  g.save();g.beginPath();g.rect(fx(0),fy(y0+10),W*s,10*s);g.clip();g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=s*1.1;
  for(let x=-14;x<W+14;x+=3.2){g.beginPath();g.moveTo(fx(x),fy(y0));g.lineTo(fx(x+10),fy(y0+10));g.stroke()}g.restore();
  const name=t.n.toUpperCase();let fs=s*5.4;const ezf=()=>g.font=EZ?`400 ${fs}px ${EZ}${CF}`:`${IT}800 ${fs}px ${CF}`;ezf();const w=g.measureText(name).width;if(w>W*s*.84){fs*=W*s*.84/w;ezf()}
  g.textAlign='center';g.textBaseline='middle';g.lineWidth=Math.max(2,s*.4);g.strokeStyle='rgba(0,0,0,.3)';g.strokeText(name,fx(MID),fy(y0+5));g.fillStyle='#fff';g.fillText(name,fx(MID),fy(y0+5))};
 ez(-10,look==='check'?hm:oT);ez(100,look==='check'?hm:dT);
 g.strokeStyle='rgba(255,255,255,.9)';
 for(let y=0;y<=100;y+=5){g.lineWidth=y===0||y===100?Math.max(3,s*.45):Math.max(1.5,s*.2);g.beginPath();g.moveTo(fx(0),fy(y));g.lineTo(fx(W),fy(y));g.stroke()}
 g.lineWidth=Math.max(1,s*.14);g.beginPath();
 for(let y=1;y<100;y++){if(y%5===0)continue;for(const hx of[.35,19.7,W-20.37,W-1.02]){g.moveTo(fx(hx),fy(y));g.lineTo(fx(hx+.67),fy(y))}}
 g.stroke();
 g.fillStyle='rgba(255,255,255,.92)';g.font=`700 ${Math.round(s*2.3)}px "Archivo Narrow", ${CF}`;g.textAlign='center';g.textBaseline='middle';
 for(let y=look==='five'?5:10;y<100;y+=look==='five'?5:10){const n=String(y>50?100-y:y),f5=y%10!==0;if(f5)g.font=`700 ${Math.round(s*1.6)}px "Archivo Narrow", ${CF}`;
  for(const [x,r] of [[8,-Math.PI/2],[W-8,Math.PI/2]]){g.save();g.translate(fx(x),fy(y));g.rotate(r);g.fillText(n,0,0);g.restore()}
  if(f5)g.font=`700 ${Math.round(s*2.3)}px "Archivo Narrow", ${CF}`}
 /* arrows beside the yard numbers point to the nearer goal line */
 g.fillStyle='rgba(255,255,255,.85)';for(let y=10;y<100;y+=10){if(y===50)continue;const d=y<50?-1:1;for(const x of[8,W-8]){const ax=fx(x),ay=fy(y+d*2.5);g.beginPath();g.moveTo(ax,ay-d*s*.6);g.lineTo(ax-s*.36,ay+d*s*.05);g.lineTo(ax+s*.36,ay+d*s*.05);g.closePath();g.fill()}}
 /* orange pylons at the four corners of each end zone */
 for(const y of[0,10,100,110].map(v=>v===10?-10:v===110?110:v))for(const x of[0,W]){g.fillStyle='#ff7a1a';g.fillRect(fx(x)-s*.3,fy(y)-s*.3,s*.6,s*.6);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.strokeRect(fx(x)-s*.3,fy(y)-s*.3,s*.6,s*.6)}
 g.save();g.globalAlpha=.55;g.beginPath();g.arc(fx(MID),fy(50),s*3.4,0,7);g.fillStyle=hm.c;g.fill();g.lineWidth=s*.4;g.strokeStyle='#fff';g.stroke();
 g.font=`${IT}800 ${Math.round(s*(hm.ab.length>3?1.9:2.5))}px ${CF}`;g.fillStyle='#fff';g.fillText(hm.ab,fx(MID),fy(50)+s*.15);g.restore();
 for(const [yb,dir] of [[110,1],[-10,-1]]){g.strokeStyle='#f2c230';g.lineWidth=Math.max(2,s*.35);g.beginPath();g.moveTo(fx(MID-3.08),fy(yb));g.lineTo(fx(MID+3.08),fy(yb));g.moveTo(fx(MID),fy(yb));g.lineTo(fx(MID),fy(yb+2*dir));g.stroke();
  g.fillStyle='#f2c230';for(const ux of[MID-3.08,MID+3.08]){g.beginPath();g.arc(fx(ux),fy(yb),Math.max(2,s*.38),0,7);g.fill()}}
 g.strokeStyle='#fff';g.lineWidth=Math.max(3,s*.5);g.strokeRect(fx(0),fy(110),W*s,120*s);
 /* night game: light towers along both sidelines throw pools of light; the field falls off toward the walls */
 if(dayT!=='day'){g.save();g.globalCompositeOperation='lighter';
 for(let y=-5;y<=105;y+=22)for(const x of[-14,W+14]){const rg=g.createRadialGradient(fx(x),fy(y),0,fx(x),fy(y),s*46);rg.addColorStop(0,'rgba(255,248,225,.17)');rg.addColorStop(.55,'rgba(255,248,225,.06)');rg.addColorStop(1,'rgba(255,248,225,0)');g.fillStyle=rg;g.fillRect(0,0,Wp,H)}
 g.restore();
 const sg=g.createLinearGradient(left,0,right,0);sg.addColorStop(0,'rgba(5,10,14,.38)');sg.addColorStop(.18,'rgba(5,10,14,0)');sg.addColorStop(.82,'rgba(5,10,14,0)');sg.addColorStop(1,'rgba(5,10,14,.38)');g.fillStyle=sg;g.fillRect(left,0,right-left,H);}
 /* two crowd layers: sitting, and on its feet (fans pop up and brighten, the band sways) */
 /* (drawn at a lower resolution than the field: they're small dots, and it keeps phone memory down) */
 crowdC=[0,1,2].map(fr=>{const cd=Math.min(dpr,1.25),cc=document.createElement('canvas');cc.width=Math.ceil(Wp*cd);cc.height=Math.ceil(H*cd);cc.cd=cd;const q=cc.getContext('2d');q.setTransform(cd,0,0,cd,0,0);
  for(const d of dots){const px=fx(d.x),up=fr===2?!d.band:fr&&!d.band&&(d.stu||Math.abs((d.x*7+d.y*13)|0)%5<2);
   if(d.band){const bx=px+(fr?Math.sin(d.col)*s*.3:0),by=fy(d.y);q.fillStyle=hm.c;q.beginPath();q.arc(bx,by,s*.38,0,7);q.fill();q.fillStyle='#f4f2ec';q.beginPath();q.arc(bx,by-s*.08,s*.22,0,7);q.fill();continue}
   q.fillStyle=hexA(d.c.startsWith('#')?d.c:'#ffffff',Math.min(1,d.a+(up?.25:0)));q.beginPath();q.arc(px,fy(d.y)-(up?s*.22:0),s*(up?.38:.34),0,7);q.fill();
   if(up){q.fillStyle=fr===2&&d.stu?hexA(d.c.startsWith('#')?d.c:'#ffffff',.9):'rgba(255,255,255,.55)';q.fillRect(px-s*.06,fy(d.y)-s*.6,s*.12,s*.3);if(fr===2){q.fillRect(px-s*.3,fy(d.y)-s*.55,s*.1,s*.25);q.fillRect(px+s*.2,fy(d.y)-s*.55,s*.1,s*.25)}}}
  return cc});
 fcache=c;fkey=key;return c;
}
let vgc=null,vgk='';
function vignette(){const k=Wp+'x'+Hp+dayT;if(vgc&&vgk===k)return vgc;vgc=document.createElement('canvas');vgc.width=Math.max(1,Math.round(Wp/2));vgc.height=Math.max(1,Math.round(Hp/2));
 const g=vgc.getContext('2d'),w=vgc.width,h=vgc.height,rg=g.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.5,Math.hypot(w,h)*.62);
 rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,dayT==='day'?'rgba(0,0,0,.22)':'rgba(0,0,0,.5)');g.fillStyle=rg;g.fillRect(0,0,w,h);vgk=k;return vgc}
function rgbOf(h){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]}
function cdist(a,b){const A=rgbOf(a),B=rgbOf(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])}
/* home wears color, the road team wears white; when the two colors are close, the road team goes all white (white helmets too) so you can tell them apart */
/* real helmet colors and stripes for schools whose helmet isn't just the team color (colors only, never logos):
   [shell, stripe ('' = none), facemask] */
const HEL={ala:['#9e1b32','','#8a8f96'],aub:['#0c2340','#e87722','#9aa0a6'],uga:['#ba0c2f','#ffffff','#1c1c1c'],lsu:['#fdd023','#461d7c','#ffffff'],
 tenn:['#ffffff','#e07400','#e07400'],tex:['#ffffff','','#8a8f96'],tamu:['#ffffff','#500000','#500000'],mich:['#00274c','#ffcb05','#ffcb05'],osu:['#b4b9bf','#bb0000','#8a8f96'],
 psu:['#ffffff','#041e42','#041e42'],usc:['#990000','#ffcc00','#8a8f96'],nd:['#c99700','','#0c2340'],fsu:['#ceb888','','#1c1c1c'],clem:['#ffffff','','#f56600'],
 iowa:['#1c1c1c','#ffcd00','#ffcd00'],wis:['#ffffff','','#c5050c'],neb:['#ffffff','','#e41c38'],mia:['#ffffff','','#f47321'],ou:['#ffffff','','#841617'],
 miz:['#1c1c1c','#f1b82d','#f1b82d'],wash:['#4b2e83','#e8d3a2','#e8d3a2'],ore:['#154733','#fee11a','#fee11a'],byu:['#ffffff','#002e5d','#002e5d'],miss:['#14213d','#ce1126','#ce1126']};
/* a made-up school's helmet (or null to go back); gives back the one it replaces */
function recolor(id,h){const o=HEL[id]||null;if(h)HEL[id]=h;else delete HEL[id];kitC.clear();sprC.clear();fkey='';return o}
/* a small side-view helmet in the school's real colors, for menus and lists (an SVG string). dir 1 faces right, -1 left */
function helmet(id,dir=1,cls='hm'){const t=(window.FBS&&FBS.byId&&FBS.byId[id])||{c:'#888'},H=HEL[id],sh=H?H[0]:t.c,st=H?H[1]:'#ffffff',mk=H?H[2]:'#c9cdd2';
 return `<svg class="${cls}" viewBox="0 0 52 40" aria-hidden="true"${dir<0?' style="transform:scaleX(-1)"':''}>`
  +`<path d="M5 24C3 11 13 2 26 2c12 0 20 8 20 18v3h-7l-2 7c-1 3-3 4-6 4H17C10 34 6 30 5 24z" fill="${sh}" stroke="rgba(0,0,0,.5)" stroke-width="1.5" stroke-linejoin="round"/>`
  +(st?`<path d="M10 9C15 4 22 2.6 28 2.6" fill="none" stroke="${st}" stroke-width="3.2" stroke-linecap="round"/>`:'')
  +`<path d="M36 24l-3 8" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><circle cx="21" cy="20" r="3" fill="rgba(0,0,0,.4)"/>`
  +`<path d="M39 17h10M38 24h11M48 15v16c0 2-1 3-3 3h-9M43 17v15" fill="none" stroke="${mk}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
  +`<path d="M14 8c3-2.5 7-3.5 10-3.3" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.2" stroke-linecap="round"/></svg>`}
/* kits are cached so the same uniform object (and its painted sprites) is reused every frame */
const kitC=new Map();
/* alternate uniforms for the home team in some games: blackout, color rush (all one color) or throwback (white helmet, cream pants, matte) */
let uniK={};function setUniform(id,style){uniK={};if(id&&style)uniK[id]=style;kitC.clear()}
const lum=h=>{const n=parseInt(String(h).slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
function kitAlt(U,t,H){const dk=lum(t.c)<.32;
 if(U==='black')return {j:'#17191c',trim:t.c,hel:'#17191c',str:dk?'#9aa0a6':t.c,mask:'#2a2d31',num:dk?'#ffffff':t.c,pant:'#17191c',glove:'#17191c',matte:1};
 if(U==='rush')return {j:t.c,trim:'#fff',hel:H?H[0]:t.c,str:H?H[1]:'#fff',mask:H?H[2]:'#c9cdd2',num:lum(t.c)>.62?'#17191c':'#fff',pant:t.c,sock:t.c,glove:t.c};
 return {j:t.c,trim:'#f4f2ec',hel:'#f4f2ec',str:t.c,mask:'#9aa0a6',num:'#f4f2ec',pant:'#e6dcc2',glove:'#f2f2f2',matte:1}}
function kit(home,t,o){const kk=(home?1:0)+'|'+t.id+'|'+(o?o.id:'')+'|'+(home&&uniK[t.id]||'');let r=kitC.get(kk);if(!r){r=kit0(home,t,o);kitC.set(kk,r)}return r}
function kit0(home,t,o){const H=HEL[t.id];if(home&&uniK[t.id])return kitAlt(uniK[t.id],t,H);
 if(home)return {j:t.c,trim:'#fff',hel:H?H[0]:t.c,str:H?H[1]:'#fff',mask:H?H[2]:'#c9cdd2',num:'#fff',pant:'#e4e0d6',glove:'#f2f2f2'};
 const clash=o&&cdist(t.c,o.c)<120;return clash?{j:'#f6f5f1',trim:t.c,hel:H?H[0]:'#eef0f2',str:H?H[1]:t.c,mask:H?H[2]:'#c9cdd2',num:t.c,pant:'#e9e7e1',glove:t.c}:{j:'#f3f2ee',trim:t.c,hel:H?H[0]:t.c,str:H?H[1]:'#fff',mask:H?H[2]:'#c9cdd2',num:t.c,pant:t.c,glove:'#1d1f22'}}
function angLerp(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k}
function ell(x,y,rx,ry){cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,7);cx.fill()}
/* players: upright figures seen from a slight angle, standing on their spot (feet at the player's position).
   Facing away shows the number on the back, facing you shows the facemask, running across shows the side.
   Drawing only: positions, speeds and tackles are the same as before */
const sprC=new Map();let sprN=0,sprOK=true;
/* ---- the drawn player ----
   A flat, inked figure like before, but posed from joints: hips, knees, elbows and hands are worked out in body space
   (r = his right, f = the way he faces, z = up; 1 = u) and flattened onto the screen, so he can turn, run, reach and fall smoothly.
   Legs and arms are drawn fresh each frame; the jersey and helmet are painted once per angle and reused. */
const shC=new Map();
function shade(c,a){const q=c+'|'+a;let r=shC.get(q);if(!r){if(shC.size>600)shC.clear();r='rgb('+rgbOf(c).map(x=>Math.round(a<0?x*(1+a):x+(255-x)*a)).join(',')+')';shC.set(q,r)}return r}
const SKIN=['#f0c6a0','#d9a577','#b98254','#94623c','#754a2c','#5b3820'],INK='#101317';
/* a limb: two circles and the straight sides that join them */
function tap(x1,y1,r1,x2,y2,r2){const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy);
 if(d<=Math.abs(r1-r2)+.01){const b=r1>=r2;cx.moveTo((b?x1:x2)+(b?r1:r2),b?y1:y2);cx.arc(b?x1:x2,b?y1:y2,b?r1:r2,0,Math.PI*2);return}
 const a=Math.atan2(dy,dx),b=Math.acos((r1-r2)/d);cx.moveTo(x1+Math.cos(a+b)*r1,y1+Math.sin(a+b)*r1);cx.arc(x1,y1,r1,a+b,a-b+Math.PI*2);cx.arc(x2,y2,r2,a-b,a+b);cx.closePath()}
/* parts: [x1,y1,r1,x2,y2,r2,color]. One ink outline around the whole limb, then the colors */
function limb(parts,o){cx.fillStyle=INK;cx.beginPath();for(const q of parts)tap(q[0],q[1],q[2]+o,q[3],q[4],q[5]+o);cx.fill();
 for(const q of parts){cx.fillStyle=q[6];cx.beginPath();tap(q[0],q[1],q[2],q[3],q[4],q[5]);cx.fill()}}
const VW=['back','b34','side','f34','front'];
/* the jersey, painted once per angle. Origin at the base of the neck, y down to the belt */
function torsoArt(k,u,view,dir,bw,big,num){
 const w=({back:.58,front:.58,b34:.53,f34:.53,side:.4})[view]*bw,wb=({back:.36,front:.36,b34:.34,f34:.34,side:.29})[view]*(big?bw*1.12:bw),L=.8,sd=view==='side',Q=view==='b34'||view==='f34',o=Math.max(.62,u*.047);
 const path=()=>{cx.beginPath();cx.moveTo(-.15*u,-.1*u);cx.quadraticCurveTo(-w*.72*u,-.13*u,-w*.98*u,.05*u);cx.quadraticCurveTo(-w*1.08*u,.2*u,-w*.93*u,.34*u);
  if(big)cx.quadraticCurveTo(-wb*1.12*u,.52*u,-wb*u,L*u);else cx.quadraticCurveTo(-wb*.98*u,.52*u,-wb*u,L*u);cx.lineTo(wb*u,L*u);
  if(big)cx.quadraticCurveTo(wb*1.12*u,.52*u,w*.93*u,.34*u);else cx.quadraticCurveTo(wb*.98*u,.52*u,w*.93*u,.34*u);
  cx.quadraticCurveTo(w*1.08*u,.2*u,w*.98*u,.05*u);cx.quadraticCurveTo(w*.72*u,-.13*u,.15*u,-.1*u);cx.closePath()};
 cx.lineJoin='round';cx.lineCap='round';path();cx.strokeStyle=INK;cx.lineWidth=o*2;cx.stroke();cx.fillStyle=k.j;cx.fill();
 cx.save();path();cx.clip();const X0=-w*1.1*u,X1=w*1.1*u,lt=lum(k.j)>.7,dk=lt?.17:.3;
 /* light from the upper left: the right side and the ribs fall into shade */
 let g=cx.createLinearGradient(X0,0,X1,.25*u);g.addColorStop(0,`rgba(255,255,255,${lt?.3:.16})`);g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${dk})`);cx.fillStyle=g;cx.fillRect(X0,-.3*u,X1-X0,1.4*u);
 g=cx.createLinearGradient(0,.3*u,0,L*u);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${dk*.7})`);cx.fillStyle=g;cx.fillRect(X0,.25*u,X1-X0,L*u);
 /* shoulder pads: a cap on each side under the cloth, with its own shadow */
 cx.fillStyle=`rgba(0,0,0,${lt?.12:.2})`;cx.beginPath();cx.ellipse(-w*.6*u,.2*u,w*.52*u,.2*u,.12,0,7);cx.ellipse(w*.6*u,.2*u,w*.52*u,.2*u,-.12,0,7);cx.fill();
 cx.fillStyle=k.j;cx.beginPath();cx.ellipse(-w*.6*u,.13*u,w*.52*u,.2*u,.12,0,7);cx.ellipse(w*.6*u,.13*u,w*.52*u,.2*u,-.12,0,7);cx.fill();cx.fillRect(-w*.5*u,-.1*u,w*u,.36*u);
 cx.fillStyle=`rgba(255,255,255,${lt?.55:.2})`;cx.beginPath();cx.ellipse(-w*.52*u,.01*u,w*.38*u,.07*u,-.16,0,7);cx.fill();cx.fillStyle=`rgba(255,255,255,${lt?.35:.1})`;cx.beginPath();cx.ellipse(w*.5*u,.02*u,w*.34*u,.06*u,.16,0,7);cx.fill();
 /* folds pulling from the armpits to the belt */
 cx.strokeStyle=`rgba(0,0,0,${lt?.16:.22})`;cx.lineWidth=Math.max(.7,u*.045);cx.beginPath();cx.moveTo(-w*.86*u,.4*u);cx.quadraticCurveTo(-wb*.5*u,.6*u,-wb*.35*u,L*u);cx.moveTo(w*.86*u,.38*u);cx.quadraticCurveTo(wb*.55*u,.56*u,wb*.45*u,L*u);cx.moveTo(w*.9*u,.5*u);cx.lineTo(wb*.6*u,.68*u);cx.stroke();
 /* collar and a stripe over the pads */
 cx.strokeStyle=k.trim;cx.lineWidth=Math.max(.9,u*.075);cx.beginPath();if(view==='front'||view==='f34'){const c=view==='f34'?dir*.1*u:0;cx.moveTo(c-.17*u,-.1*u);cx.lineTo(c,.07*u);cx.lineTo(c+.17*u,-.1*u)}else{cx.moveTo(-.2*u,-.08*u);cx.quadraticCurveTo(0,.0*u,.2*u,-.08*u)}cx.stroke();
 cx.restore();
 /* number, with a thin edge in the trim color where there's room */
 if(num&&u>=6.5&&!sd){const back=view==='back'||view==='b34',fs=(back?.6:.5)*u;cx.save();cx.translate(Q?dir*(back?-.07:.09)*u:0,(back?.42:.44)*u);if(Q)cx.scale(.8,1);cx.font=`800 ${fs.toFixed(1)}px ${CF}`;cx.textAlign='center';cx.textBaseline='middle';
  if(u>=11&&cdist(k.num,k.trim)>90&&cdist(k.j,k.trim)>60){cx.strokeStyle=k.trim;cx.lineWidth=u*.09;cx.lineJoin='round';cx.strokeText(num,0,0)}cx.fillStyle=k.num;cx.fillText(num,0,0);cx.restore()}
 /* belt */
 cx.fillStyle=INK;cx.fillRect(-wb*u-o*.4,(L-.045)*u,wb*2*u+o*.8,.05*u);
}
/* the helmet, painted once per angle. Origin at the middle of the head */
function helmArt(k,u,view,dir,skin,visor){
 const h=.37*u,o=Math.max(.62,u*.047),mk=k.mask||'#c9cdd2',mt=!!k.matte;cx.save();if(dir<0&&view!=='front'&&view!=='back')cx.scale(-1,1);cx.lineJoin='round';cx.lineCap='round';
 const lx=(dir<0&&view!=='front'&&view!=='back')?1:-1;/* light stays on the upper left even when the helmet is flipped */
 const shell=()=>{cx.beginPath();if(view==='back'||view==='front'){cx.moveTo(-h*.72,h*.72);cx.bezierCurveTo(-h*1.12,h*.3,-h*1.08,-h*1.02,0,-h*1.02);cx.bezierCurveTo(h*1.08,-h*1.02,h*1.12,h*.3,h*.72,h*.72);cx.quadraticCurveTo(0,h*.98,-h*.72,h*.72)}
  else if(view==='side'){cx.moveTo(h*.98,-h*.16);cx.bezierCurveTo(h*.95,-h*.86,h*.4,-h*1.06,-h*.1,-h*1.02);cx.bezierCurveTo(-h*.92,-h*.98,-h*1.24,-h*.3,-h*1.02,h*.32);cx.quadraticCurveTo(-h*.92,h*.72,-h*.5,h*.78);cx.lineTo(h*.12,h*.82);cx.quadraticCurveTo(h*.42,h*.78,h*.4,h*.36);cx.lineTo(h*.46,-h*.06);cx.closePath()}
  else if(view==='f34'){cx.moveTo(-h*.7,h*.74);cx.bezierCurveTo(-h*1.18,h*.24,-h*1.06,-h*1.02,h*.06,-h*1.02);cx.bezierCurveTo(h*.94,-h*1.0,h*1.1,-h*.2,h*.9,h*.6);cx.quadraticCurveTo(h*.2,h*1.0,-h*.7,h*.74)}
  else{cx.moveTo(-h*.8,h*.7);cx.bezierCurveTo(-h*1.2,h*.2,-h*1.04,-h*1.02,0,-h*1.02);cx.bezierCurveTo(h*1.0,-h*1.0,h*1.08,-h*.2,h*.82,h*.5);cx.quadraticCurveTo(h*.3,h*.9,-h*.8,h*.7)}cx.closePath()};
 shell();cx.strokeStyle=INK;cx.lineWidth=o*2;cx.stroke();
 if(view==='side'){/* face in the opening, drawn under the shell */cx.fillStyle=visor?'#14181d':shade(skin,-.12);cx.beginPath();cx.ellipse(h*.5,h*.22,h*.36,h*.46,0,0,7);cx.fill()}
 cx.fillStyle=k.hel;shell();cx.fill();
 cx.save();shell();cx.clip();
 let g=cx.createRadialGradient(lx*h*.4,-h*.5,h*.1,0,0,h*1.35);g.addColorStop(0,`rgba(255,255,255,${mt?.1:.34})`);g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');cx.fillStyle=g;cx.fillRect(-h*1.4,-h*1.2,h*2.8,h*2.4);
 if(k.str){cx.strokeStyle=k.str;cx.lineWidth=h*.3;cx.beginPath();if(view==='back'){cx.moveTo(0,-h*1.1);cx.lineTo(0,h*.8)}else if(view==='front'){cx.moveTo(0,-h*1.1);cx.lineTo(0,-h*.2)}else if(view==='side'){cx.lineWidth=h*.24;cx.moveTo(h*.86,-h*.42);cx.bezierCurveTo(h*.6,-h*.95,-h*.6,-h*1.2,-h*1.0,-h*.1)}
  else if(view==='f34'){cx.lineWidth=h*.27;cx.moveTo(h*.42,-h*.25);cx.quadraticCurveTo(h*.36,-h*.85,-h*.02,-h*1.05)}else{cx.lineWidth=h*.27;cx.moveTo(h*.12,-h*1.05);cx.quadraticCurveTo(-h*.5,-h*.7,-h*.42,h*.75)}cx.stroke()}
 if(view==='back'||view==='b34'){cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(-h,h*.52,h*2,h*.14)}
 cx.restore();
 if(!mt){cx.fillStyle='rgba(255,255,255,.62)';cx.beginPath();cx.ellipse(lx*h*.42,-h*.58,h*.26,h*.12,lx*-.62*-1,0,7);cx.fill()}
 const bars=(q,w)=>{cx.beginPath();for(const s2 of q){cx.moveTo(s2[0]*h,s2[1]*h);if(s2.length>4)cx.quadraticCurveTo(s2[2]*h,s2[3]*h,s2[4]*h,s2[5]*h);else cx.lineTo(s2[2]*h,s2[3]*h)}cx.strokeStyle=INK;cx.lineWidth=w+o*1.1;cx.stroke();cx.strokeStyle=mk;cx.lineWidth=w;cx.stroke()};
 const bw2=Math.max(.9,h*.13);
 if(view==='front'||view==='f34'){const c=view==='f34'?.3:0,w=view==='f34'?.5:.62;cx.fillStyle=INK;cx.beginPath();cx.ellipse(c*h,h*.3,w*h*1.06,h*.56,0,0,7);cx.fill();cx.fillStyle=shade(skin,-.08);cx.beginPath();cx.ellipse(c*h,h*.32,w*h*.9,h*.46,0,0,7);cx.fill();
  cx.fillStyle=visor?'#14181d':'rgba(0,0,0,.42)';cx.beginPath();cx.ellipse(c*h,h*.08,w*h*.92,h*.24,0,0,7);cx.fill();if(visor){cx.fillStyle='rgba(160,200,255,.5)';cx.beginPath();cx.ellipse((c-.2)*h,h*.02,h*.2,h*.07,-.3,0,7);cx.fill()}
  bars(view==='f34'?[[-.22,.34,.36,.5,.84,.3],[-.14,.62,.34,.82,.76,.58],[.34,.36,.36,.9]]:[[-.66,.32,0,.5,.66,.32],[-.52,.62,0,.84,.52,.62],[0,.4,0,.92]],bw2)}
 else if(view==='side'){bars([[.5,.2,1.02,.18,1.16,.34],[.44,.56,.9,.62,1.1,.54],[1.16,.32,1.2,.66,.92,.84],[.92,.84,.6,.9,.36,.74]],bw2);cx.fillStyle='rgba(0,0,0,.55)';cx.beginPath();cx.ellipse(-h*.08,h*.2,h*.13,h*.15,0,0,7);cx.fill()}
 else if(view==='b34')bars([[.84,.12,1.06,.2,1.02,.42],[.76,.48,.94,.6,1.02,.42]],bw2);
 cx.restore()}
/* paint something once at this size and hand back the picture */
function sprite(key,u,w,h,fn){let im=sprC.get(key);if(im)return im;if(sprC.size>900)sprC.clear();
 const sc=Math.min(dpr*1.45,3.6),W2=w*u,H2=h*u,c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(W2*sc));c.height=Math.max(1,Math.ceil(H2*sc));const g=c.getContext('2d');if(!g){sprOK=false;return null}
 g.setTransform(sc,0,0,sc,W2/2*sc,0);const keep=cx;cx=g;try{fn()}finally{cx=keep}im={c,w,h};sprC.set(key,im);return im}
/* S: sx,sy = which way he faces on the screen (sy -1 = away from you); legs [[thigh,knee,out],[..]]; hands [[r,f,z],[..]] from the shoulders;
   lean, hop, fk (0 standing .. 1 on the ground) with fdx,fdy = the way he's falling; ball = true to carry it in the right hand */
function figure(p,k,u,S){
 const {sx,sy}=S,fk=S.fk||0,E=.36+fk*.34,sn=Math.sin(fk*Math.PI/2),cs=Math.cos(fk*Math.PI/2),fdx=S.fdx||0,fdy=S.fdy||0,bw=S.bw,big=S.big,o=Math.max(.62,u*.047),lk=S.legs;
 const P=(r,f,z)=>{const gx=r*-sy+f*sx+z*sn*fdx,gd=r*sx+f*sy;return [gx*u,(gd*E+z*sn*fdy*E-(z*cs+.17*sn))*u,gd]};
 /* hips sit as high as the longer leg allows, so a foot is always on the grass */
 const TH=.6,SH=.6,drop=lk.map(([a,b])=>Math.cos(a)*TH+Math.cos(a-b)*SH),hz=Math.max(drop[0],drop[1])+.09+(S.hop||0),hf=-(S.sit||0),ln=S.lean||0,TL=.78;
 const cf=hf+Math.sin(ln)*TL,cz=hz+.02+Math.cos(ln)*TL,tw=S.twist||0,sh=.43*bw,leg=[],T=big?1.26:bw>1.03?1.14:1.05;
 const pant=k.pant,sock=k.sock||k.j,shoe=S.shoe||'#17191c';
 for(let i=0;i<2;i++){const [a,b,out]=lk[i],q=i?1:-1,r0=q*.17*bw,r1=r0+q*(out||0)*.6,r2=r0+q*(out||0),kf=hf+Math.sin(a)*TH,kz=hz-Math.cos(a)*TH,af=kf+Math.sin(a-b)*SH,az=kz-Math.cos(a-b)*SH;
  const A=P(r0,hf,hz),B=P(r1,kf,kz),C=P(r2,af,az),tp=S.toe?S.toe[i]:Math.max(0,b-.5)*.35,D=P(r2+q*.02,af+.24*Math.cos(tp),Math.max(.045,az-.05-.22*Math.sin(tp))),H=P(r2,af-.05,az-.03),dep=B[2]+C[2]*.5+q*sx*.02;
  leg.push({A,B,C,D,H,dep})}
 leg.sort((x,y)=>x.dep-y.dep);
 const side=Math.abs(sx)>.6;
 const drawLeg=(L,far)=>{const d=far?-.2:0,{A,B,C,D,H}=L,mx=B[0]+(C[0]-B[0])*.36,my=B[1]+(C[1]-B[1])*.36,c1=d?shade(pant,d):pant,c2=d?shade(sock,d):sock;
  limb([[H[0],H[1],u*.085,D[0],D[1],u*.075,d?shade(shoe,d):shoe],[mx,my,u*.112*T,C[0],C[1],u*.07*T,c2],[B[0],B[1],u*.1*T,mx,my,u*.112*T,c2],[A[0],A[1],u*.185*T,B[0],B[1],u*.12*T,c1]],o);
  /* thigh light, and the team stripe down the pants */
  if(!far){cx.strokeStyle=lum(pant)>.6?'rgba(255,255,255,.55)':'rgba(255,255,255,.2)';cx.lineWidth=u*.06*T;cx.beginPath();cx.moveTo(A[0]-u*.09*T,A[1]+u*.1);cx.lineTo(B[0]-u*.05*T,B[1]-u*.05);cx.stroke()}
  if(side&&!far&&k.pst!==0){cx.strokeStyle=cdist(pant,k.j)>70?k.j:k.trim;cx.lineWidth=u*.055;cx.beginPath();cx.moveTo(A[0]+u*.03,A[1]);cx.lineTo(B[0]+u*.01,B[1]);cx.stroke()}};
 const pv=P(0,hf,hz+.04),ch=P(0,cf,cz),hw=(Math.abs(sy)*.19+.17)*(big?1.16:1)*(bw>1?bw*.96:1);
 /* arms: shoulder, elbow and hand */
 const skin=S.skin||SKIN[2],arms=[];
 for(let i=0;i<2;i++){const q=i?1:-1,s0=[q*sh*Math.cos(tw),cf-q*sh*Math.sin(tw)*-1,cz-.1],h0=S.hands[i],h1=[h0[0]*bw,cf+h0[1],h0[3]?h0[2]:cz-.1+h0[2]];
  let v=[h1[0]-s0[0],h1[1]-s0[1],h1[2]-s0[2]],d=Math.hypot(...v)||.01,mx=.86;if(d>mx){v=v.map(x=>x*mx/d);d=mx}const n=v.map(x=>x/d),hn=S.elb||[q*.75,-.55,-.5],hv=[S.elb?hn[0]*q:hn[0],hn[1],hn[2]],dt=hv[0]*n[0]+hv[1]*n[1]+hv[2]*n[2];
  let pr=hv.map((x,j)=>x-dt*n[j]);const pl=Math.hypot(...pr)||1,a=Math.sqrt(Math.max(0,.44*.44-d*d/4));pr=pr.map(x=>x/pl*a);
  const el=s0.map((x,j)=>x+v[j]/2+pr[j]),hd=s0.map((x,j)=>x+v[j]);arms.push({s:P(...s0),e:P(...el),h:P(...hd),b:P(hd[0]-q*.03,hd[1]+.05,hd[2]-.02),dep:(el[0]*sx+(el[1]-cf)*sy)*.6+(hd[0]*sx+(hd[1]-cf)*sy)+(S.front?.6:0),i})}
 const drawArm=(A,far)=>{const d=far?-.2:0,{s:a,e:b,h:c}=A,T2=big?1.2:bw>1.03?1.08:.95,jc=d?shade(k.j,d):k.j,sk=d?shade(skin,d):skin,cx1=a[0]+(b[0]-a[0])*.72,cy1=a[1]+(b[1]-a[1])*.72,fa=S.sleeve?'#1b1e23':sk;
  limb([[b[0],b[1],u*.082*T2,c[0],c[1],u*.06*T2,fa],[cx1,cy1,u*.088*T2,b[0],b[1],u*.082*T2,fa],[a[0],a[1],u*.155*T2,cx1,cy1,u*.115*T2,jc],[c[0],c[1],u*.085,c[0]+(c[0]-b[0])*.12,c[1]+(c[1]-b[1])*.12,u*.082,d?shade(k.glove,d):k.glove]],o);
  /* sleeve band */
  const nx=-(b[1]-a[1]),ny=b[0]-a[0],nl=Math.hypot(nx,ny);if(nl>u*.1){const f2=.6,x=a[0]+(b[0]-a[0])*f2,y=a[1]+(b[1]-a[1])*f2,w=u*.115*T2;cx.strokeStyle=d?shade(k.trim,d):k.trim;cx.lineWidth=u*.065;cx.lineCap='butt';cx.beginPath();cx.moveTo(x-nx/nl*w,y-ny/nl*w);cx.lineTo(x+nx/nl*w,y+ny/nl*w);cx.stroke();cx.lineCap='round'}
  if(!far&&!S.sleeve){cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=u*.04;cx.beginPath();cx.moveTo(b[0]-u*.03,b[1]);cx.lineTo(c[0]-u*.02,c[1]);cx.stroke()}
  if((S.ball===1||S.ball===2)&&A.i===1)football(A.b[0],A.b[1],u,S.ball===2?-.9:Math.atan2(c[1]-b[1],c[0]-b[0]))};
 arms.sort((x,y)=>x.dep-y.dep);
 const vi=sy<-.86?0:sy<-.36?1:sy<=.36?2:sy<=.86?3:4,view=VW[vi],dir=sx>=0?1:-1,ub=Math.max(6,Math.round(u/2)*2),D2=vi===0||vi===4?1:dir;
 if(!k._sid)k._sid=++sprN;
 const put=(kind,w,h,oy,fn,x,y,rot,ky)=>{cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);const im=sprOK?sprite(kind,ub,w,h,()=>{cx.translate(0,oy*ub);fn(ub)}):null;
  if(im)cx.drawImage(im.c,-w/2*u,-oy*u*ky,w*u,h*u*ky);else{cx.scale(1,ky);fn(u)}cx.restore()};
 const base=k._sid+'|'+ub+'|'+view+D2+'|';
 const torso=()=>{const dx=pv[0]-ch[0],dy=pv[1]-ch[1],len=Math.hypot(dx,dy)||1;put(base+'t'+p.num+'|'+bw+(big?1:0),2.2,1.3,.3,q=>torsoArt(k,q,view,D2,bw,big,p.num),ch[0],ch[1],Math.atan2(dy,dx)-Math.PI/2,clamp(len/(u*.8),.55,1.15))};
 const hd=P(0,cf+Math.sin(ln)*.24+.05,cz+.12+Math.cos(ln*.7)*.24),head=()=>{const lying=sn>.5,ang=lying?Math.atan2(ch[1]-pv[1],ch[0]-pv[0])+Math.PI/2:(S.roll2||0)+(Math.abs(sx)>.4?dir*Math.min(.35,ln*.4):0);
  put(base+'h'+S.sk+(S.visor?1:0),1.3,1.1,.55,q=>helmArt(k,q,view,D2,skin,S.visor),hd[0],hd[1],ang,1)};
 const legs=()=>{drawLeg(leg[0],Math.abs(leg[0].dep-leg[1].dep)>(side?.12:.45));limb([[pv[0]-hw*.45*u,pv[1]+u*.02,u*hw*.62,pv[0]+hw*.45*u,pv[1]+u*.02,u*hw*.62,pant]],o);drawLeg(leg[1],false)};
 /* paint from far to near. Lying down or bent over away from you, the head is the far end */
 /* the ball between his hands, fingers over it. With his back to us it's on the far side of him */
 const inHands=()=>{if(S.ball>2){const L=arms.find(a=>a.i===0),Q=arms.find(a=>a.i===1),q=S.ball===4?Q.h:S.ball===5?L.h:[(L.h[0]+Q.h[0])/2,(L.h[1]+Q.h[1])/2];football(q[0],q[1]-u*.06,u,S.ball===3?.35:-.5);/* fingers over the ball */
  for(const a of S.ball===3?[L,Q]:[S.ball===4?Q:L]){cx.fillStyle=k.glove;cx.beginPath();cx.arc(a.h[0],a.h[1]+u*.04,u*.075,0,7);cx.fill()}}};
 if(S.back)inHands();
 const headFar=sn>.5&&fdy<-.3||vi<2&&ln>.75;
 const farArms=arms.filter(a=>a.dep<=.02),nearArms=arms.filter(a=>a.dep>.02);
 for(const a of farArms)drawArm(a,vi===2||vi===1||vi===3);if(headFar)head();
 const legsLast=sn>.5&&fdy>.3;if(!legsLast)legs();torso();if(legsLast)legs();
 if(headFar){for(const a of nearArms)drawArm(a,false)}else if(S.over){head();for(const a of nearArms)drawArm(a,false)}else{for(const a of nearArms)drawArm(a,false);head()}
 if(!S.back)inHands()
}
function football(x,y,u,a){cx.save();cx.translate(x,y);cx.rotate(a);const w=u*.26,h=u*.155,o=Math.max(.9,u*.05),e=(g)=>{cx.beginPath();cx.moveTo(-w-g,0);cx.quadraticCurveTo(0,-h*1.9-g*1.6,w+g,0);cx.quadraticCurveTo(0,h*1.9+g*1.6,-w-g,0);cx.fill()};
 cx.fillStyle=INK;e(o);cx.fillStyle='#8a4a22';e(0);cx.fillStyle='rgba(255,200,150,.35)';cx.beginPath();cx.ellipse(-w*.1,-h*.42,w*.5,h*.22,0,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=Math.max(.8,u*.045);cx.beginPath();cx.moveTo(-w*.32,0);cx.lineTo(w*.32,0);cx.moveTo(-w*.62,-h*.5);cx.lineTo(-w*.62,h*.5);cx.moveTo(w*.62,-h*.5);cx.lineTo(w*.62,h*.5);cx.stroke();cx.restore()}
const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d));
/* which way he squares up, and whether he's moving backwards: a quarterback looks downfield as he drops, linemen stay in front of their man,
   defenders backpedal with their eyes on the quarterback. Drawing only */
function facing(p,sp){const up=-Math.PI/2,dn=Math.PI/2,live=st.phase==='live'||st.phase==='replay',pass=st.play&&st.play.k==='pass',held=st.ball&&st.ball.state==='held'&&st.ball.by===p,to=q=>Math.atan2(-(q.y-p.y),q.x-p.x);/* face angles: screen up is -90 degrees */
 const mv=()=>Math.atan2(-p.vy,p.vx);
 if(st.mode!=='ret'&&live&&!st.carrier){
  if(p===st.qb&&pass&&held&&sp<7)return {f:up+clamp(p.vx*.13,-.75,.75),back:p.vy<-.5};
  if(p.throwT>0&&st.ball)return {f:up+clamp(((st.ball.tx==null?p.x:st.ball.tx)-p.x)*.04,-.8,.8)};
  if(p.side==='O'&&(p.ol||p.block)&&pass)return {f:up+(p.blk?clamp(wrapA(to(p.blk)-up),-1.1,1.1):0),back:p.vy<-.4};
  if(p.side==='D'&&p.role!=='rush'&&p.vy>.4&&sp<5.4&&!(st.ball&&st.ball.state==='air')&&st.qb)return {f:to(st.qb),back:true}}
 if(p.lock&&p.blk&&live)return {f:to(p.blk)};
 if(p.rx&&p.rx.t>-.15&&p.rx.t<1.6&&sp<.8)return {f:dn};/* shows it to the crowd */
 if(st.cele&&st.cele.who&&sp<.8)return {f:p===st.cele.who?dn:p.side===st.cele.who.side?to(st.cele.who):p.side==='O'?up:dn};
 return {f:sp>.5?mv():(st.phase==='dead'||st.phase==='idle')&&p.face!=null?p.face:p.side==='O'?up:dn}}
function drawPlayer(p,k){
 const hop=p.hop||0,[px,pyg,psc]=proj(X(p.x),Y(p.y)),py=pyg-hop*s*.9*psc,u=Math.max(8,s*1.5)*psc*(1+hop*.45)*.92*psz,sp=hyp(p.vx,p.vy);
 const fc=facing(p,sp),tf=fc.f;
 p.face=p.face==null?tf:angLerp(p.face,tf,Math.min(1,fdt*10));
 p.ph=(p.ph||0)+(sp>.5?(4+sp*1.3)*(fc.back?-1:1):0)*fdt;
 /* turn rate in screen space: he leans into a cut and dips on a hard plant */
 {const svx=X(p.x+p.vx*.1)-X(p.x),svy=Y(p.y+p.vy*.1)-Y(p.y),va=sp>1?Math.atan2(svy,svx):null;let tr=0;
  if(va!=null&&p._va!=null&&fdt>0){let d=va-p._va;d=Math.atan2(Math.sin(d),Math.cos(d));tr=d/fdt}p.turn=(p.turn||0)*.82+clamp(tr,-12,12)*.18;p._va=va}
 /* effects: turf kicks up when a player plants hard, and a fast ball carrier leaves speed streaks */
 if(st.phase==='live'&&!(p.fall||p.dive)&&sp>4&&Math.abs(p.turn||0)>5.5&&R()<fdt*14)for(let i=0;i<2;i++)parts.push({x:p.x,y:p.y,z:0,vx:-p.vx*.25+rand(-1.5,1.5),vy:-p.vy*.25+rand(-1.5,1.5),vz:rand(3,7),l:rand(.35,.6),c:R()<.65?'#3f8a3f':'#6b4a2a'});
 if(p===st.carrier&&!(p.fall||p.dive)&&sp>6.2&&(st.phase==='live'||st.phase==='replay')){const k=clamp((sp-6.2)/2.5,0,1)*.4;cx.save();cx.lineCap='round';
  for(const [o,w] of [[-.35,.5],[0,.75],[.35,.5]]){const nx=-p.vy/sp,ny=p.vx/sp,ax=p.x+nx*o,ay=p.y+ny*o+.4,[x1,y1]=proj(X(ax-p.vx*.12),Y(ay-p.vy*.12)),[x2,y2,q2]=proj(X(ax-p.vx*.42),Y(ay-p.vy*.42));
   cx.strokeStyle=`rgba(255,255,255,${k*w})`;cx.lineWidth=Math.max(1,s*.18*q2);cx.beginPath();cx.moveTo(x1,y1-u*.9);cx.lineTo(x2,y2-u*.9);cx.stroke()}cx.restore()}
 const str=clamp(sp/7,0,1);
 /* going down: he tips over with gravity and hits the grass; afterwards he pushes himself back up instead of popping up */
 const fl=p.fall||p.dive;if(fl){p.ck=p.rx=null;/* a man on the ground is done with his catch */fl.t=Math.min(fl.t+(st.phase==='replay'?fdt*.5:fdt),1);const T=fl.k==='arm'&&!p.dive?.5:p.dive?.26:.36,q=Math.min(1,fl.t/T);p._fa=fl.a;p._tk=fl.k;p._tm=fl.m;p._fk=Math.max(p._fk||0,p.dive?Math.pow(q,1.25)*.96:Math.pow(q,1.6)*.97)}
 else if(p._fk>0)p._fk=Math.max(0,p._fk-fdt*2.4);
 const fk=p._fk||0,lie=fk;
 /* which way he shows: screen "up" (math angle +90°) is away from you, so you see his back */
 let fa=p.face+(p.spinC||0);if(p===st.carrier&&st.spin>0)fa+=(1-st.spin/.5)*Math.PI*2;
 const ddx=X(p.x+Math.cos(fa))-X(p.x),ddy=Y(p.y-Math.sin(fa))-Y(p.y),dl=Math.hypot(ddx,ddy)||1,sy=ddy/dl,sx=ddx/dl,dir=sx>=0?1:-1;
 /* shadow on the grass: a dark contact patch right under his feet, then the cast shadow from the sun or the light towers */
 {const a0=lie?.22:.34;cx.fillStyle=`rgba(0,0,0,${a0})`;cx.beginPath();cx.ellipse(px,pyg+u*.02,u*(.52+lie*.7),u*.15,0,0,7);cx.fill()}
 if(tod==='gold'){cx.fillStyle='rgba(30,10,0,.24)';cx.beginPath();cx.ellipse(px+u*1.35,pyg-u*.05,u*(1.9+lie*.6),u*.2,-.16,0,7);cx.fill()}/* low sun: long shadows */
 else if(dayT==='day'){cx.fillStyle='rgba(0,0,0,.2)';cx.beginPath();cx.ellipse(px+u*.55,pyg+u*.02,u*(.95+lie*.6),u*.22,-.32,0,7);cx.fill()}
 else if(u>=6){cx.fillStyle='rgba(0,0,0,.1)';for(const [dx2,an] of [[-.6,.42],[.6,-.42],[-.5,-.35],[.5,.35]]){cx.beginPath();cx.ellipse(px+dx2*u,pyg+(an>0?-1:1)*Math.abs(dx2)*u*.18,u*.8,u*.16,an,0,7);cx.fill()}}
 cx.fillStyle='rgba(0,0,0,.24)';ell(px,pyg+u*.08,u*(.62+lie*.9),u*.24);
 /* breath in the cold, splashes in the rain */
 if(st.phase!=='replay'&&!lie){if(wxCold&&R()<fdt*.55&&puffs.length<60)puffs.push({x:p.x,y:p.y,h:2.05,t:0,k:'b',d:p.face||0});
  if(wxCold&&st.phase==='dead'&&st.deadT>.6&&R()<fdt*.35&&puffs.length<70)puffs.push({x:p.x,y:p.y,h:2.35,t:0,k:'b',d:R()*6.28});/* steam rising off players after a play */
  if(wxK==='rain'&&sp>3&&R()<fdt*sp*.35&&puffs.length<80)puffs.push({x:p.x,y:p.y,h:0,t:0,k:'s'})}
 const lerp=(a2,b2,k2)=>a2+(b2-a2)*k2,ez=x=>x*x*(3-2*x),now=(st.t||0),pos=p.pos||'',id=p.num||0;
 const live=st.phase==='live'||st.phase==='replay',pre=st.phase==='pre'&&!fl,C=st.cele;
 const qbBall=p===st.qb&&st.play&&st.play.k==='pass'&&st.ball&&st.ball.state==='held'&&st.ball.by===p&&!st.carrier&&st.phase==='live';
 const carry=!(C&&C.ball&&C.who===p)&&(p===st.carrier||(st.ball&&st.ball.state==='held'&&st.ball.by===p&&st.phase!=='pre'));
 const blk=!fk&&(p.lock||(p.dl&&p.engaged>st.t&&live)||(p.ol&&live&&st.t>.2&&!st.carrier&&sp<3.5));
 const big=!!(p.ol||p.dl||/^D[ET]/.test(pos)),bw=big?1.2:/^(TE|LB)/.test(pos)?1.08:/^(WR|SL|CB|S|NB)/.test(pos)?.94:1,skill=!big&&bw<1.05;
 const h7=p._h7||(p._h7=(()=>{let h=7;for(const c of String(p.name||'')+id)h=(h*31+c.charCodeAt(0))>>>0;return h||1})()),sk=p.lk?p.lk[0]:(h7>>3)%SKIN.length;
 const F={sx,sy,bw,big,sk,skin:SKIN[sk],visor:p.lk?!!p.lk[1]:skill&&id%3===0,sleeve:p.lk?!!p.lk[2]:skill&&id%4===1,shoe:(h7>>7)%3?'#17191c':'#eceae4',ball:carry?(qbBall?2:1):0};
 /* running: the thigh swings, the knee folds as the leg comes through, and the opposite arm drives with it */
 const ph=p.ph||0,run=sp>.5,q0=.35+.65*str,cy=f=>{const a=Math.sin(f)*.72*q0*(fc.back?.6:1)+.1*str,b=(.18+1.55*Math.pow(Math.max(0,Math.cos(f+.2)),1.3))*q0;return [a,b,.03]};
 F.legs=run?[cy(ph),cy(ph+Math.PI)]:[[.1,.16,.09],[-.02,.12,.09]];
 F.lean=run?(fc.back?.05:.1+.26*str):.04+Math.sin(now*2.2+id)*.012;F.hop=run?Math.abs(Math.cos(ph))*.07*str:0;F.twist=run?Math.sin(ph)*.2*str:0;
 const sw=c=>[.5-.14*Math.max(0,c),.1+.46*c*q0,lerp(-.78,-.5+.26*Math.max(0,c),run?q0:0)];
 {const L=sw(run?-Math.sin(ph):0),R2=sw(run?Math.sin(ph):0);F.hands=[[-L[0],L[1],L[2]],R2]}
 let roll=fk?0:clamp((p.turn||0)*.035*str,-.32,.32);
 if(p===st.carrier&&st.juke>0&&!fk){const k2=Math.sin(Math.min(1,(.38-st.juke)/.38)*Math.PI);roll+=(st.jukeDir||0)*.34*k2;F.legs=F.legs.map(([a,b,c],i)=>[a,b+.3*k2,c+(((st.jukeDir||0)>0)===(i===0)?.34*k2:0)])}
 if(live&&!run&&!(C&&C.who)){/* standing in the middle of a play: knees bent and ready, not at attention */F.legs=[[.42,.72,big?.2:.13],[.3,.66,big?.2:.13]];F.lean=.24;F.sit=.08;F.hands=[[-.44,.3,-.46],[.44,.3,-.46]]}
 if(carry)F.hands[1]=[.33,.26,-.4];
 if(fk){/* on his way down, on the grass, or getting back up */
  const up=!fl;F.fk=fk;F.fdx=X(p.x+Math.cos(p._fa))-X(p.x);F.fdy=Y(p.y-Math.sin(p._fa))-Y(p.y);{const n=Math.hypot(F.fdx,F.fdy)||1,x0=F.fdx/n;F.fdx=Math.abs(x0)<.72?(x0||(id%2?1:-1))<0?-.72:.72:x0;F.fdy=Math.sign(F.fdy)*Math.sqrt(1-F.fdx*F.fdx)}/* nobody falls straight away from the camera, where he'd look squashed */
  const w=id%3*.12,tk=up?null:p._tk,air=Math.sin(Math.min(1,fk)*Math.PI);F.lean=up?.5*fk:.12;F.hop=0;
  F.legs=[[.5-w,.75+w,.12],[-.12+w,.35+w*2,.1]];
  F.hands=p.dive?[[-.26,.24,.66],[.26,.24,.62]]:up?[[-.4,.42,-.3],[.4,.42,-.3]]:[[-.62,.3,.2+w],[.6,.34,.05-w]];
  if(tk&&p.dive){
   if(tk==='big'){/* shoulder through his chest, and he lands on top of it */F.hands=[[-.34,.3,.22],[.4,.56,.16]];F.legs=[[.7,.5,.2],[-.45,.35,.16]];F.lean=.42}
   else if(tk==='arm'){/* laid out flat with a fistful of him */F.hands=[[-.3,.1,.5],[.1,.16,.84]];F.legs=[[.2,.5,.14],[-.35,.25,.1]];F.lean=-.05}
   else{/* wrapped up: both arms around his hips, head across the front */F.hands=[[-.2,.6,-.02],[.18,.62,.1]];F.elb=[.9,-.1,0];F.legs=[[.62,.9,.18],[.12,1.05,.14]];F.lean=.5}}
  else if(tk){
   if(tk==='big'){/* off his feet: arms and legs fly */F.hands=[[-.72,.12+.3*air,.34],[.6,.1,.3]];F.legs=[[.95*air+.35,.35+w,.24],[.55*air+.1,.2+w,.2]];F.lean=-.25*air;F.air=.4*air}
   else if(tk==='arm'){/* stumbling, a hand out for the grass */F.hands=[[-.34,.5,.42],[.5,.3,.1]];F.legs=[[.95-.5*fk,.5,.06],[-.7+.45*fk,.55+w,.06]];F.lean=.34*(1-fk)+.05}
   else{/* knees go out from under him and he reaches out to break the fall */F.hands=[[-.55,.28,.5*fk],[.5,.3,.05]];F.legs=[[.35+.75*air,.55+1.1*air,.12],[-.1+.5*air,.5+1.0*air+w,.14]];F.sit=.1*air}}
  if(carry)F.hands[1]=[.3,.26,-.38];F.over=1}
 else if(p.ck&&p.ck.t<.62&&!(C&&C.who)){/* hands to the ball first, then he tucks it away */
  const c=p.ck,q=c.sd;c.t+=st.phase==='replay'?fdt*.6:fdt;const up=ez(Math.min(1,c.t/.1)),tk=ez(clamp((c.t-.26)/.32,0,1)),K=c.k,tck=[[-.46,.26,-.2],[.33,.26,-.4]],
   A=K==='high'?[[-.13,.2,.8],[.13,.2,.8]]:K==='over'?(sy<-.3?[[.34,.22,.62],[.72,.2,.52]]:[[-.15,.5,.3],[.13,.52,.3]]):K==='low'?[[-.12,.55,-.55],[.12,.55,-.55]]:K==='one'?(q>0?[[-.5,.0,-.25],[.66,.3,.48]]:[[-.66,.3,.48],[.5,.0,-.25]]):K==='toe'?(sy>0?-q:q)>0?[[.25,.34,.52],[.62,.3,.5]]:[[-.62,.3,.5],[-.25,.34,.52]]:[[-.13,.56,-.02],[.13,.56,-.02]];
  F.hands=A.map((h,i)=>h.map((v,j)=>lerp(lerp([[-.4,.4,-.3],[.4,.4,-.3]][i][j],v,up),tck[i][j],tk)));F.ball=tk>.75?1:K==='one'?(q>0?4:5):3;F.over=sy>-.3||K==='high'||K==='toe'||K==='over';F.back=sy<-.3&&K!=='toe';
  const o1=1-tk;if(K==='high'){F.hop+=.34*Math.sin(Math.min(1,c.t/.5)*Math.PI);F.legs=F.legs.map(([a,b,d],i)=>[lerp(a,i?-.15:.35,o1),lerp(b,i?.75:.95,o1),d+.06*o1]);F.lean*=tk}
  else if(K==='low'){F.lean=lerp(F.lean,.85,o1);F.sit=.2*o1;F.legs=F.legs.map(([a,b,d])=>[a+.35*o1,b+.55*o1,d+.05])}
  else if(K==='one'){F.twist+=q*.3*o1;roll+=q*.14*o1}
  else if(K==='toe'){/* body out over the line, toes dragging on the grass */roll+=q*.5*o1;F.lean=.1;F.legs=[[lerp(.1,F.legs[0][0],tk),lerp(.34,F.legs[0][1],tk),.05],[lerp(-.12,F.legs[1][0],tk),lerp(.42,F.legs[1][1],tk),.05]];F.toe=o1>.2?[1.1,1.1]:null;F.hop*=tk}}
 else if(p.reach>0){const k2=ez(Math.min(1,p.reach/.25)),lo=st.ball&&!st.ball.lob&&id%3===0;F.hands=lo?[[-.13,.62,-.22],[.13,.62,-.22]]:[[-.15,lerp(.5,.26,k2),lerp(-.1,.66,k2)],[.15,lerp(.5,.26,k2),lerp(-.1,.66,k2)]];F.hop+=lo?0:.1*k2;F.ball=0;F.over=1}
 else if(p.throwT>0){/* ball up by the ear, elbow through, then the arm finishes across his body */const t2=1-p.throwT/.42,a=t2<.35?ez(t2/.35):1,b=t2<.35?0:ez((t2-.35)/.65);
  F.hands=[[lerp(-.42,-.36,a),lerp(.5,-.05,a),lerp(.02,-.45,a)],[lerp(lerp(.5,.26,a),-.24,b),lerp(lerp(-.3,.6,a),.42,b),lerp(lerp(.24,.52,a),-.5,b)]];F.twist=lerp(-.5,.55,ez(Math.min(1,t2*1.6)));F.legs=[[.42,.2,.08],[-.38,.3,.06]];F.lean=.1+.18*t2;F.over=t2<.6;F.ball=p===st.qb&&st.ball&&st.ball.by===p?1:0}/* a pump fake keeps the ball */
 else if(qbBall){F.hands=[[-.05,.34,-.2],[.12,.36,-.13]];if(!run)F.legs=[[.16,.3,.14],[-.1,.22,.14]]}
 else if(blk){/* hands inside, knees bent, feet chopping */const w=now*11+id,pu=Math.sin(w);F.hands=[[-.2,.56+.1*pu,-.06],[.2,.56-.1*pu,-.03]];F.legs=[[.8+.14*pu,1.36+.18*pu,.3],[.56-.14*pu,1.2-.18*pu,.3]];F.lean=.5;F.sit=.24;F.hop=0;F.twist=pu*.08;F.over=sy>.3}
 else if(C&&C.t>.3&&C.who&&p.side===C.who.side&&(sp<1.5||p===C.who)){const t=C.t;
  if(p===C.who||p===C.m&&C.b0!=null){if(C.kind==='point')F.hands=[[-.5,.1,-.7],[.2,.1,.84]];else if(C.kind==='flex'){const f2=ez(Math.min(1,t*3));F.hands=[[-.56,.2,.36*f2-.2],[.56,.2,.36*f2-.2]];F.elb=[.9,0,-.2];F.lean=-.06}
   else if(C.kind==='dance'){const w2=Math.sin(t*6);F.hands=[[-.4,.4,-.2+.35*w2],[.4,.4,-.2-.35*w2]];F.legs=[[.35+.25*w2,.6+.4*w2,.16],[.35-.25*w2,.6-.4*w2,.16]];F.twist=w2*.4}
   else if(C.kind==='roof'){/* raise the roof */const w2=Math.sin(t*9);F.hands=[[-.36,.1,.6+.2*w2],[.36,.1,.6+.2*w2]];F.sit=.05-.05*w2;F.legs=[[.25-.15*w2,.45-.25*w2,.14],[.25-.15*w2,.45-.25*w2,.14]]}
   else if(C.kind==='salute'){const g=ez(clamp((t-.3)*4,0,1));F.hands=[[lerp(-.4,-.2,g),lerp(.1,.3,g),lerp(-.6,.46,g)],[.33,.26,-.4]];F.elb=[1,0,0];F.lean=-.03}
   else if(C.kind==='slide'){F.legs=[[.35,1.95,.16],[.25,1.9,.16]];F.lean=-.18;F.hands=[[-.6,.1,.42],[.6,.1,.42]]}
   else if(C.kind==='bump'){F.hands=[[-.5,-.1,-.2],[.5,-.1,-.2]];F.lean=-.12}
   else if(C.kind==='bow'){/* takes a bow */const g=ez(clamp(Math.sin(Math.min(3.1,t*2.2)),0,1));F.lean=1.05*g;F.hands=[[lerp(-.4,-.12,g),.4*g+.1,-.2],[.6,.05,-.2+.2*g]]}
   else if(C.kind==='spike'&&t<.45)F.hands=[[-.4,.3,-.4],[.25,.2,.7]];else{F.hands=[[-.34,.08,.76],[.34,.08,.76]];F.hop+=Math.abs(Math.sin(t*7))*.16}}
  else{const n2=id%3,w2=Math.sin(t*8+id);F.hop+=Math.abs(Math.sin(t*7+id))*.12;F.hands=n2===0?[[-.34,.1,.7+.1*w2],[.34,.1,.7-.1*w2]]:n2===1?[[-.45,.2,-.5],[.28,.2,.62+.16*w2]]:[[-.1-.1*w2,.5,-.1],[.1+.1*w2,.5,-.1]]}F.over=1}
 else if(p.rx&&!carry&&!run&&(p.rx.t+=fdt)>0&&p.rx.t<1.6){const t=p.rx.t,g=ez(Math.min(1,t*5)),w2=Math.sin(t*13);F.over=1;
  if(p.rx.k==='wag'){/* no catch! arms cross and sweep */F.hands=[[lerp(-.4,-.3+.42*w2,g),.46,lerp(-.3,-.06,g)],[lerp(.4,.3-.42*w2,g),.46,lerp(-.3,-.02,g)]];F.lean=.16}
  else if(p.rx.k==='head'){F.hands=[[-.27,.08,lerp(-.3,.58,g)],[.27,.08,lerp(-.3,.58,g)]];F.elb=[1,.2,.1];F.lean=.2*g}
  else{/* fist pump */F.hands=[[-.4,.3,-.35],[lerp(.3,.46,g),.2,lerp(-.3,.56+.2*w2,g)]];F.hop+=Math.abs(Math.sin(t*6))*.1}}
 else if(C&&C.t>.6&&C.who&&p.side!==C.who.side&&!run){F.hands=[[-.3,.06,-.66],[.3,.06,-.66]];F.elb=[1,-.2,0];F.lean=.14}/* the other team: hands on hips */
 else if(pre&&!run){
  if(p.ol||p.dl||(pos==='TE'&&Math.abs(p.y-st.los)<1.9)){/* three-point stance */const c=pos==='C',r=id%2?1:-1;F.legs=[[1.12,1.72,.2],[.86,1.75,.2]];F.lean=1.18;F.sit=.34;const dn=[.2,.26,.07,1],kn=[.34,-.3,-.3];F.hands=c?[[-.12,.3,.07,1],[.12,.3,.07,1]]:r>0?[[-kn[0],kn[1],kn[2]],dn]:[[-dn[0],dn[1],dn[2],1],kn]}
  else if(p.side==='D'){F.legs=[[.62,1.02,.17],[.5,.98,.17]];F.lean=.46;F.sit=.2;F.hands=[[-.36,.34,-.44],[.36,.34,-.44]];F.hop=Math.max(0,Math.sin((performance.now()/1000)*3+id))*.02}
  else if(pos==='QB'){F.legs=[[.34,.58,.15],[.26,.54,.15]];F.lean=.22;F.hands=[[-.12,.44,-.42],[.12,.44,-.42]]}
  else if(/^(RB|HB|FB)/.test(pos)){F.legs=[[.6,1.0,.14],[.5,.96,.14]];F.lean=.55;F.sit=.24;F.hands=[[-.2,.2,-.62],[.2,.2,-.62]]}
  else{F.legs=[[.5,.5,.03],[-.42,.4,.03]];F.lean=.32;F.hands=[[-.34,.22,-.5],[.34,.1,-.55]]}}
 else if(p.lunge>0){F.lean=.8;F.hands=[[-.34,.66,-.05],[.34,.66,-.05]];F.over=1}
 else if(p===st.carrier&&st.truck>0){F.lean+=.42;F.sit=.12;F.hands[0]=[-.24,.42,-.2];F.over=1}
 else if(p===st.carrier&&st.hurd>0){F.legs=[[1.3,.75,.05],[-.25,1.55,.12]];F.lean=.3;F.hands[0]=[-.55,.2,.1]}
 else if(p===st.carrier&&st.stiff>0){F.hands[0]=[-.34,.74,.0];F.over=1}
 else if(live&&p.side==='D'&&st.carrier&&st.mode!=='ret'&&hyp(p.x-st.carrier.x,p.y-st.carrier.y)<1.7&&!(p.stun>0)){/* closing in for the tackle: arms open, hips down */F.hands=[[-.42,.56,-.18],[.42,.56,-.18]];F.lean+=.16;F.over=sy>.2}
 let oy=0;if(fk){const e=ez(Math.min(1,fk));cx.save();cx.translate(px-F.fdx*u*.45*e,py-F.fdy*u*.2*e-(F.air||0)*u-(p.dive&&!p._tk&&fl&&fl.t<.3?Math.sin(fl.t/.3*Math.PI)*u*.3:0));if(p.dive&&fl&&p._tm&&p._tk!=='arm'){/* arms around him, not near him */const q=proj(X(p._tm.x),Y(p._tm.y)),gx=q[0]-px,gy=q[1]-pyg,gd=Math.hypot(gx,gy);if(gd>u*.7&&gd<u*3.2)cx.translate(gx*(1-u*.7/gd)*.75*e,gy*(1-u*.7/gd)*.75*e)}}
 else{cx.save();cx.translate(px+(blk?Math.sin(now*11+id)*u*.03:0),py+oy);if(roll)cx.rotate(roll)}
 cx.lineCap='round';cx.lineJoin='round';figure(p,k,u,F);cx.restore();
 const fy0=pyg;
 if(p===st.carrier&&!fl){cx.strokeStyle='#ffd21f';cx.lineWidth=2;cx.beginPath();cx.ellipse(px,fy0,u*1.05,u*.42,0,0,7);cx.stroke()}
 if(p.o>=90&&!p.ns&&u>=8){const r0=u*.38,sx3=px,sy3=py-u*2.95;cx.fillStyle='#ffd21f';cx.strokeStyle='rgba(0,0,0,.55)';cx.lineWidth=1.5;cx.beginPath();for(let i=0;i<10;i++){const a2=-Math.PI/2+i*Math.PI/5,rr=i%2?r0*.45:r0;cx.lineTo(sx3+Math.cos(a2)*rr,sy3+Math.sin(a2)*rr)}cx.closePath();cx.stroke();cx.fill()}
 if(u>=7&&p.side==='O'&&p.route!==undefined&&ELIG.includes(p.pos)&&(st.phase==='pre'||(st.phase==='live'&&!st.carrier&&st.ball.state==='held'))){
  cx.font=`700 ${Math.max(12,Math.round(u*.95))}px ${CF}`;cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.6)';
  cx.strokeText(p.num,px,fy0+u*1.05);cx.fillStyle='#fff';cx.fillText(p.num,px,fy0+u*1.05)}
 if(padL&&!st.ai&&!rp&&p.side==='O'&&p.route&&ELIG.includes(p.pos)&&st.play&&st.play.k==='pass'&&(st.phase==='pre'||inPocket()))padQ.push([px,py-u*3.05,padIx(p.pos)]);
}
/* touchdown: fireworks bursting over the stands and a quick flash in the scoring team's color */
function bigFx(){
 for(const f of fw){f.t+=fdt;const k=f.t-f.d;if(k<0)continue;const e=1-Math.pow(1-Math.min(1,k/.9),3),al=Math.max(0,1-k/1.5);
  if(k<.25){cx.fillStyle=`rgba(255,255,255,${.9*(1-k/.25)})`;cx.beginPath();cx.arc(f.x,f.y,6+k*30,0,7);cx.fill()}
  cx.fillStyle=f.c;cx.globalAlpha=al;for(let j=0;j<f.n;j++){const a=j/f.n*Math.PI*2,rx=f.x+Math.cos(a)*f.r*e,ry=f.y+Math.sin(a)*f.r*e+k*k*40;
   cx.beginPath();cx.arc(rx,ry,Math.max(1.2,2.6*(1-k/1.5)),0,7);cx.fill();cx.fillRect(rx-Math.cos(a)*6*e,ry-Math.sin(a)*6*e,1.5,1.5)}cx.globalAlpha=1}
 fw=fw.filter(f=>f.t<f.d+1.5);
 if(flash&&calm())flash=null;
 if(flash){flash.t-=fdt;if(flash.t<=0)flash=null;else{cx.fillStyle=hexA(flash.c.startsWith('#')?flash.c:'#ffffff',.3*flash.t/.7);cx.fillRect(0,0,Wp,Hp)}}}
function para(x,y,w,h,fill){const sk=h*.3;cx.fillStyle=fill;cx.beginPath();cx.moveTo(x+sk,y);cx.lineTo(x+w+sk,y);cx.lineTo(x+w,y+h);cx.lineTo(x,y+h);cx.closePath();cx.fill()}
function draw(){
 if(!cx||!Wp)return;
 cx.setTransform(dpr,0,0,dpr,0,0);
 cx.fillStyle='#0f1418';cx.fillRect(0,0,Wp,Hp);
 if(!st)return;
 const oT=st.info.off.t,dT=st.info.def.t;
/* the camera pushes in on the ball carrier on phones, and backs out between plays */
 {const nar=Wp<700,c=st.carrier,live=st.phase==='live'||(st.phase==='dead'&&st.deadT<.7);
  /* big play: once a runner is 15+ yards downfield and running free, or a deep ball is in the air, the TV camera pushes in tight and leads the play (laptops and tablets too) */
  const b=st.ball,deepAir=st.phase==='live'&&b&&b.state==='air'&&b.ty!=null&&b.sy!=null&&Math.abs(b.ty-b.sy)>22,
   bigRun=live&&c&&st.mode!=='ret'&&Math.abs(c.y-st.los)>15&&hyp(c.vx||0,c.vy||0)>5;
  const deadB=!!(st.phase==='dead'&&b&&b.state==='loose'&&b.dead&&!calm()),/* push in on an incomplete pass while it bounces */
   tight=!!(rp&&rp.p2),zt=tight?(nar?1.75:1.6):deadB?(nar?1.6:1.4):bigRun?(nar?1.42:1.2):deepAir?(nar?1.12:1.08):nar&&live&&c&&b.state!=='air'?(st.mode==='ret'?1.25:1.32):1;
  zf+=(zt-zf)*Math.min(1,fdt*(zt>zf?(bigRun?1.4:2.2):3));
  let tx=Wp/2,ty=Hp/2;
  if(tight){const q=c||(b&&b.state==='held'&&b.by)||b;if(q&&q.x!=null){const pc=proj(X(q.x),Y(q.y));tx=pc[0];ty=pc[1]}if(rp.cut){rp.cut=false;zf=zt;zfx=tx;zfy=ty}}else
  if(c&&zt>1){const pc=proj(X(c.x+(c.vx||0)*(bigRun?.25:0)),Y(c.y+(c.vy||0)*(bigRun?.25:0)));tx=pc[0];ty=pc[1]}
  else if(deadB){/* aim so the ball ends up inside the picture, even one that rolls out of bounds */const pc=proj(X(b.x),Y(b.y)),aim=(v,lo,hi,m)=>clamp((clamp(v,lo,hi)-v*zt)/(1-zt),-m,(hi+lo)+m);tx=aim(pc[0],Wp*.16,Wp*.84,Wp*.3);ty=aim(pc[1],Hp*.3,Hp*.62,0)}
  else if(deepAir){const pc=proj(X(b.tx),Y(b.ty));tx=(Wp/2+pc[0])/2;ty=(Hp/2+pc[1])/2}
  {const q=Math.min(1,fdt*(deadB?10:5));zfx+=(tx-zfx)*q;zfy+=(ty-zfy)*q}
  }
 const zoomT=()=>{if(zf>1.002)cx.setTransform(dpr*zf,0,0,dpr*zf,dpr*(zfx-zfx*zf),dpr*(zfy-zfy*zf));else cx.setTransform(dpr,0,0,dpr,0,0)};
 const shk=shake?[(R()-.5)*shake*s*.7,(R()-.5)*shake*s*.7]:null;
 /* broadcast camera: draw the ground flat on its own canvas (wider than the screen), then tilt it onto the screen */
 const P3=PKD()>0,MC=cx,W0=Wp,O0=ox,GP=P3?Math.round(Wp*.24):0;
 if(P3){const gd=Math.min(dpr,1.5),gw=Math.ceil((Wp+2*GP)*gd),gh=Math.ceil(Hp*gd);gdpr=gd;if(!gcv){gcv=document.createElement('canvas');gcx=gcv.getContext('2d')}if(gcv.width!==gw||gcv.height!==gh){gcv.width=gw;gcv.height=gh}
  cx=gcx;Wp=W0+2*GP;ox=O0+GP;cx.setTransform(gd,0,0,gd,0,0);cx.fillStyle='#0f1418';cx.fillRect(0,0,Wp,Hp)}
 else{zoomT();if(shk)cx.translate(shk[0],shk[1])}
 try{
 const fc=fieldCache();cx.drawImage(fc,0,0,fc.width,fc.height,0,Y(124),Wp,fc.height/dpr);
 /* the crowd: sitting; bouncing on big moments (the bigger the moment, the more of them up); a wave that rolls around the stadium now and then
    between plays; camera flashes at night games when they're on their feet */
 {rock=Math.max(0,rock-fdt);const now=performance.now();
  if(crowdC){const fi=rock>0?(Math.floor(now/170)%2?(rock>2.5?2:1):(rock>2.5?1:0)):0,cc=crowdC[fi];cx.drawImage(cc,0,0,cc.width,cc.height,0,Y(124),Wp,cc.height/cc.cd);
   if(!rock&&!(venue&&venue.neutral)&&(st.phase==='pre'||st.phase==='dead'||st.phase==='idle')){if(waveT<=0&&R()<fdt/45)waveT=6;}
   if(waveT>0){waveT-=fdt;const wy=-20+(1-waveT/6)*150,c2=crowdC[2],y0=Math.max(-24,wy-4),y1=Math.min(124,wy+4);
    if(y1>y0){const sy=(124-y1)*s*c2.cd,sh=(y1-y0)*s*c2.cd;cx.drawImage(c2,0,sy,c2.width,sh,0,Y(y1),Wp,(y1-y0)*s)}}
   drawBoard(120.6);drawBoard(-21.4);
   if(rock>0&&dayT!=='day'&&ox>3*s&&!calm()){for(let i=0;i<6;i++){if(R()>.5)continue;const side=R()<.5?-1:1,x=side<0?-7-R()*24:W+7+R()*24,y=-20+R()*140;cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.arc(X(x),Y(y),Math.max(1,s*.28),0,7);cx.fill()}}}}
 if(wxK==='snow'||wxK==='rain'){cx.fillStyle=wxK==='snow'?'rgba(240,245,255,.17)':'rgba(15,30,45,.16)';cx.fillRect(X(-6),0,(W+12)*s,Hp)}
 const L=st.los;
 cx.lineWidth=Math.max(2,s*.32);
 if(st.mode!=='ret'){cx.strokeStyle='#2f7bff';cx.beginPath();cx.moveTo(X(0),Y(L));cx.lineTo(X(W),Y(L));cx.stroke()}
 if(L+st.togo<100){cx.save();const lw0=cx.lineWidth;cx.strokeStyle='rgba(255,210,31,.28)';cx.lineWidth=lw0*3.2;cx.beginPath();cx.moveTo(X(0),Y(L+st.togo));cx.lineTo(X(W),Y(L+st.togo));cx.stroke();cx.lineWidth=lw0;cx.strokeStyle='#ffd21f';cx.stroke();cx.restore()}
 if(st.phase==='pre'&&st.play)drawArt();
 if(!st.ai&&st.phase==='live'&&st.play&&st.play.k==='pass'&&st.ball.state==='held'&&st.ball.by===st.qb&&!st.carrier){
  for(const p of elig()){const [,sep]=nearestD(p.x,p.y);cx.globalAlpha=aimOn&&!padL?.55:1;cx.strokeStyle=sep>2.6?'#35e06a':sep>1.3?'#ffd21f':'#ff4a3d';cx.lineWidth=Math.max(2.5,s*.3);cx.setLineDash(sep>2.6?[]:sep>1.3?[s*.9,s*.5]:[s*.25,s*.45]);
   cx.beginPath();cx.arc(X(p.x),Y(p.y),s*1.8,0,7);cx.stroke()}cx.globalAlpha=1;cx.setLineDash([]);
 }
 if(!st.ai&&st.phase==='live'&&st.play&&st.play.k==='pass'&&st.ball.state==='held'&&st.ball.by===st.qb&&!st.carrier){
  /* pocket clock: a ring under the quarterback that drains as the rush closes in */
  let th=9;for(const d of st.D)if(d.role==='rush'){const tt=hyp(d.x-st.qb.x,d.y-st.qb.y)/Math.max(4,d.spd||6);if(tt<th)th=tt}
  const pk=clamp(th/1.6,0,1);cx.lineWidth=Math.max(3,s*.35);cx.strokeStyle='rgba(0,0,0,.45)';cx.beginPath();cx.arc(X(st.qb.x),Y(st.qb.y),s*1.55,0,7);cx.stroke();
  cx.strokeStyle=pk>.6?'#35e06a':pk>.3?'#ffd21f':'#ff4a3d';cx.beginPath();cx.arc(X(st.qb.x),Y(st.qb.y),s*1.55,-Math.PI/2,-Math.PI/2+pk*Math.PI*2);cx.stroke()}
 if(hold&&hold.aim&&aimPt&&st.phase==='live'){const qb=st.qb,tx=clamp(aimPt.x,.3,W-.3),ty=aimPt.y,dist=hyp(tx-qb.x,ty-qb.y),ak=aimKind(),a0=arcFor(dist,ak,ty),T=dist/a0.spd+(a0.lob?.12:0);
  if(dist>2.2){let open=null;for(const p of elig()){const px=p.x+p.vx*T,py=p.y+p.vy*T;cx.fillStyle='rgba(255,255,255,.28)';cx.beginPath();cx.arc(X(px),Y(py),s*.5,0,7);cx.fill();
    cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(X(p.x),Y(p.y));cx.lineTo(X(px),Y(py));cx.stroke();if(hyp(px-tx,py-ty)<1.7)open=p}
   let cov=false;for(const d of st.D){if(d.role==='rush')continue;const px=d.x+d.vx*T*.8,py=d.y+d.vy*T*.8;if(hyp(px-tx,py-ty)<1.4){cov=true;break}}
   const col=open?(cov?'#ffd21f':'#35e06a'):'#ff4a3d';
   cx.setLineDash([s*.7,s*.5]);cx.strokeStyle='rgba(255,255,255,.75)';cx.lineWidth=2;cx.beginPath();cx.moveTo(X(qb.x),Y(qb.y));
   cx.quadraticCurveTo(X((qb.x+tx)/2),Y((qb.y+ty)/2)-a0.hh*s*1.1,X(tx),Y(ty));cx.stroke();cx.setLineDash([]);
   cx.strokeStyle=col;cx.lineWidth=Math.max(3,s*.35);cx.beginPath();cx.arc(X(tx),Y(ty),s*1.6,0,7);cx.stroke();
   cx.fillStyle=col;cx.beginPath();cx.arc(X(tx),Y(ty),s*.3,0,7);cx.fill();
   cx.font=`${IT}800 ${Math.round(clamp(s*1.4,12,18))}px ${CF}`;cx.textAlign='center';cx.textBaseline='bottom';cx.fillStyle='#fff';
   cx.fillText((ak==='touch'?'TOUCH · ':'')+(open?(cov?'TIGHT':'OPEN'):'NOBODY THERE'),X(tx),Y(ty)-s*2)}
  else{cx.font=`${IT}800 ${Math.round(clamp(s*1.3,12,17))}px ${CF}`;cx.textAlign='center';cx.textBaseline='bottom';cx.fillStyle='rgba(255,255,255,.85)';cx.fillText('DRAG TO AIM',X(qb.x),Y(qb.y)-s*2.4)}}
 if(hold&&!hold.aim){const p=hold.p,k=Math.min(1,(performance.now()-hold.t0)/260);cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(X(p.x),Y(p.y),s*2.35,-Math.PI/2,-Math.PI/2+k*Math.PI*2);cx.stroke();
  if(k>=1){cx.fillStyle='#fff';cx.font=`${IT}800 15px ${CF}`;cx.textAlign='center';cx.fillText('LOB',X(p.x),Y(p.y)-s*3.1)}}
 /* returns: show where the wall is setting up for the first second and a half */
 if(st.mode==='ret'&&st.phase==='live'&&st.t<1.6&&st.wallY){const a=Math.min(1,(1.6-st.t)*2),wx=st.retDir?MID+st.retDir*12:MID,y=Y(st.wallY);cx.save();cx.globalAlpha=a*.85;cx.strokeStyle='#5ee0ff';cx.lineWidth=Math.max(3,s*.4);cx.setLineDash([s*.8,s*.5]);
  cx.beginPath();if(st.retDir){cx.moveTo(X(MID),y);cx.lineTo(X(wx+st.retDir*6),y);}else{cx.moveTo(X(MID-13),y);cx.lineTo(X(MID+13),y)}cx.stroke();cx.setLineDash([]);
  cx.font=`${IT}800 ${Math.round(clamp(s*1.6,13,20))}px ${CF}`;cx.textAlign='center';cx.textBaseline='bottom';cx.fillStyle='#5ee0ff';cx.fillText(st.retDir?(st.retDir>0?'WALL →':'← WALL'):'WALL',X(wx),y-s*.6);cx.restore()}
 if(st.phase==='pre'&&st.mread&&st.mread.who){const w=st.mread.who,pu=1+.12*Math.sin(performance.now()/160);cx.strokeStyle='#ff4a3d';cx.lineWidth=Math.max(2.5,s*.3);cx.beginPath();cx.arc(X(w.x),Y(w.y),s*1.7*pu,0,7);cx.stroke()}
 if(st.ctl&&st.mode!=='ret'&&(st.phase==='live'||st.phase==='pre')){const d=st.ctl,px=X(d.x),py=Y(d.y);cx.strokeStyle='#5ee0ff';cx.lineWidth=Math.max(2.5,s*.3);if(st.ctlFl>0)st.ctlFl-=fdt;cx.beginPath();cx.arc(px,py,s*(1.6+Math.max(0,st.ctlFl||0)*4),0,7);cx.stroke();
  cx.font=`${IT}800 ${Math.round(clamp(s*1.3,12,17))}px ${CF}`;cx.textAlign='center';cx.textBaseline='bottom';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.7)';cx.strokeText('YOU',px,py-s*1.8);cx.fillStyle='#5ee0ff';cx.fillText('YOU',px,py-s*1.8);
  if(st.ctlT&&st.phase==='live'){cx.strokeStyle='rgba(94,224,255,.6)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(px,py);cx.lineTo(X(st.ctlT.x),Y(st.ctlT.y));cx.stroke()}}
 if(canGo()){/* the ring closes as the ball comes down; press when it meets the circle */const b2=st.ball,l=goLeft(),rr=s*(1.5+Math.max(0,l)*7),hot=Math.abs(l)<.1;cx.lineWidth=Math.max(3,s*.34);cx.strokeStyle=hot?'#35e06a':'#ffd21f';cx.beginPath();cx.arc(X(b2.tx),Y(b2.ty),s*1.5,0,7);cx.stroke();cx.fillStyle=hot?'rgba(53,224,106,.35)':'rgba(255,210,31,.16)';cx.fill();
  if(l>-.05){cx.strokeStyle='#fff';cx.lineWidth=Math.max(2.5,s*.26);cx.beginPath();cx.arc(X(b2.tx),Y(b2.ty),rr,0,7);cx.stroke()}}
 /* hit: a ring of dust and turf kicks out from the contact */
 for(const g0 of rings){const k=g0.t/.45;cx.strokeStyle=`rgba(255,255,255,${(1-k)*.55})`;cx.lineWidth=Math.max(1.5,s*.25*(1-k)*g0.k);cx.beginPath();cx.ellipse(X(g0.x),Y(g0.y),s*(.6+k*2.2)*g0.k,s*(.25+k*.9)*g0.k,0,0,7);cx.stroke()}
 for(const p of parts){cx.fillStyle=p.c;cx.globalAlpha=Math.min(1,p.l*2);cx.fillRect(X(p.x)-1.5,Y(p.y)-p.z*s*.3-1.5,3,3)}cx.globalAlpha=1;
 }finally{if(P3){Wp=W0;ox=O0;cx=MC}}
 if(P3){zoomT();if(shk)cx.translate(shk[0],shk[1]);
  /* tilt: copy the flat ground onto the screen in thin rows, each row shrunk by its distance */
  const k=PKD(),g=PG(),c=Wp/2,gw=gcv.width,st2=4;
  for(let y=0;y<Hp;y+=st2){const y1=Math.min(Hp,y+st2),[,f0]=unproj(c,y),[,f1]=unproj(c,y1),t=(Hp-(f0+f1)/2)/Hp,z=1+k*t,sc=g/z,x0=c+(-GP-c)*sc;
   const sy0=Math.max(0,f0*gdpr),sh=Math.max(1,(f1-f0)*gdpr);cx.drawImage(gcv,0,sy0,gw,sh,x0,y,(Wp+2*GP)*sc,y1-y+.6)}
  lightFx()}
 /* a flag on the grass: thrown in from the side, then it lies where the foul was */
 if(st.flagAt){const f=st.flagAt;f.t+=fdt;const k=Math.min(1,f.t/.45),[fx,fy,fs]=proj(X(f.x+f.s*(1-k)*7),Y(f.y)),u=Math.max(12,s*1.55)*fs,h=Math.sin(k*Math.PI)*u*3.2;
  cx.fillStyle='rgba(0,0,0,.32)';ell(fx+u*.08,fy+u*.12,u*.62,u*.22);cx.save();cx.translate(fx,fy-h);cx.rotate((1-k)*7*f.s);cx.fillStyle='#ffd400';cx.strokeStyle='#6b5200';cx.lineWidth=Math.max(1,u*.07);cx.lineJoin='round';
  cx.beginPath();cx.moveTo(-u*.62,-u*.02);cx.quadraticCurveTo(-u*.3,-u*.42,u*.05,-u*.24);cx.quadraticCurveTo(u*.38,-u*.38,u*.64,-u*.05);cx.quadraticCurveTo(u*.34,u*.04,u*.3,u*.24);cx.quadraticCurveTo(-u*.02,u*.1,-u*.26,u*.27);cx.quadraticCurveTo(-u*.36,u*.06,-u*.62,-u*.02);cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.arc(-u*.05,-u*.08,u*.13,0,7);cx.fill();cx.restore()}
 const ok=kit(st.info.off.home,oT,dT),dk=kit(st.info.def.home,dT,oT);
 /* back to front, so nearer players stand in front of farther ones */
 for(const [p,k] of [...st.D.map(p=>[p,dk]),...st.O.map(p=>[p,ok])].sort((x,y)=>Y(x[0].y)-Y(y[0].y)))drawPlayer(p,k);
 if(padQ.length)padLabels();
 if(puffs.length){for(const f of puffs){f.t+=fdt;const [qx,qy,qs]=proj(X(f.x),Y(f.y)),uu=Math.max(8,s*1.5)*qs*.92;
  if(f.k==='b'){const a=Math.max(0,.3*(1-f.t/1.1));cx.fillStyle=`rgba(240,244,250,${a})`;cx.beginPath();cx.arc(qx+Math.cos(f.d)*uu*(.45+f.t*.6),qy-uu*f.h-f.t*uu*.35,uu*(.16+f.t*.35),0,7);cx.fill()}
  else{const a=Math.max(0,.5*(1-f.t/.35));cx.strokeStyle=`rgba(215,230,245,${a})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(qx,qy,uu*(.2+f.t*1.6),uu*(.07+f.t*.5),0,0,7);cx.stroke()}}
  puffs=puffs.filter(f=>f.t<(f.k==='b'?1.1:.35))}
 if(st.cele&&st.cele.ball){const B=st.cele.ball;{const [qx,qy,qs]=proj(X(B.x),Y(B.y));cx.fillStyle='rgba(0,0,0,.3)';ell(qx,qy,s*.45*qs,s*.25*qs)}
  {const [qx,qy,qs]=proj(X(B.x),Y(B.y));cx.fillStyle='#8a5326';cx.strokeStyle='#f3e6d2';cx.lineWidth=1.2;cx.beginPath();cx.ellipse(qx,qy-B.h*s*.5*qs,s*.6*qs,s*.34*qs,st.cele.t*9,0,7);cx.fill();cx.stroke()}}
 const b=st.ball;
 if(b&&b.state==='loose'){/* on the loose: hops are as tall as they'd be next to the players, it turns end over end, and the laces come and go as it rolls */
  const [bx,by,bsc]=proj(X(b.x),Y(b.y)),up=.55+.95*Math.min(1,b.age==null?1:b.age/.2),lift=(b.h*up+.16)*s*bsc,far=1/(1+b.h*.5),L=Math.max(6,s*.95*bsc),flat=Math.min(1,b.h*2.5),
   end3=.72+.28*Math.abs(Math.cos(b.rot*.5)),w=L*(1-flat*(1-end3)),h=L*.58;
  cx.fillStyle=`rgba(0,0,0,${.2+.22*far})`;cx.beginPath();cx.ellipse(bx,by,s*.7*bsc*(.6+.4*far),s*.32*bsc*(.6+.4*far),0,0,7);cx.fill();
  cx.save();cx.translate(bx,by-lift);cx.rotate(b.rot);cx.fillStyle='#a8602a';cx.strokeStyle='#2a1608';cx.lineWidth=Math.max(1,L*.1);
  cx.beginPath();cx.moveTo(-w,0);cx.quadraticCurveTo(-w*.45,-h*1.25,w*.1,-h*.98);cx.quadraticCurveTo(w*.62,-h*.86,w,0);cx.quadraticCurveTo(w*.62,h*.86,w*.1,h*.98);cx.quadraticCurveTo(-w*.45,h*1.25,-w,0);cx.closePath();cx.fill();cx.stroke();
  cx.strokeStyle='#fff';cx.lineWidth=Math.max(1.1,L*.15);cx.beginPath();for(const k of [-.56,.56]){cx.moveTo(w*k,-h*.55);cx.lineTo(w*k,h*.55)}cx.stroke();
  const lace=Math.cos(b.rot*.7);if(lace>-.35){const ly=-h*.42*(1-Math.max(0,lace)*.6);cx.lineWidth=Math.max(1.1,L*.13);cx.beginPath();cx.moveTo(-w*.3,ly);cx.lineTo(w*.3,ly);cx.stroke()}
  cx.restore()}
 if(b&&b.state==='air'){
  const [bx,by,bsc]=proj(X(b.x),Y(b.y)),[ax0,ay0]=proj(X(b.sx),Y(b.sy)),[ax1,ay1]=proj(X(b.tx),Y(b.ty)),ang=Math.atan2(ay1-ay0,ax1-ax0),lift=b.h*s*.55*bsc;
  (b.trail=b.trail||[]).push([bx,by-lift]);if(b.trail.length>9)b.trail.shift();
  if(!b.lob){cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=2;cx.beginPath();b.trail.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke()}
  {const hk=1/(1+b.h*.09);cx.fillStyle=`rgba(0,0,0,${.32*hk})`;cx.beginPath();cx.ellipse(bx,by,s*.5*hk*bsc,s*.27*hk*bsc,0,0,7);cx.fill()}
  cx.save();cx.translate(bx,by-lift);cx.rotate(ang);const sc=(1+b.h*.12)*bsc;
  cx.fillStyle='#8a5326';cx.strokeStyle='#f3e6d2';cx.lineWidth=1.2;cx.beginPath();cx.ellipse(0,0,s*.6*sc,s*.34*sc,0,0,7);cx.fill();cx.stroke();
  cx.strokeStyle='#fff';cx.lineWidth=1.4;cx.beginPath();const lo=Math.sin(st.t*45)*s*.12;cx.moveTo(-s*.22*sc,lo);cx.lineTo(s*.22*sc,lo);cx.stroke();cx.restore();
 }
 cx.setTransform(dpr,0,0,dpr,0,0);
 if(st.cele||(st.banner&&st.banner.k==='good'&&!st.banner.mini)){for(let i=0;i<5;i++){const yy=R()<.5?Y(113.3+R()*2.7):Y(-13.3-R()*2.7),xx=R()*Wp;if(yy<0||yy>Hp)continue;cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.arc(xx,yy,R()*1.6+.8,0,7);cx.fill()}}
 cx.drawImage(vignette(),0,0,Wp,Hp);
 if(fw.length||flash)bigFx();
 if(st.grade&&st.grade.t>0&&!rp){const g=st.grade;g.t-=fdt;cx.save();cx.globalAlpha=Math.min(1,g.t*2.5);const fz=Math.round(clamp(s*1.9,15,24));cx.font=`${IT}800 ${fz}px ${CF}`;cx.textAlign='center';cx.textBaseline='bottom';
  const [g0x,g0y,g0s]=proj(X(g.x),Y(g.y)),gw=cx.measureText(g.txt).width/2+6,gx=clamp(g0x*zf+zfx*(1-zf),gw,Wp-gw),gy=(g0y-(s*2.2+(1.3-g.t)*s*2)*g0s)*zf+zfy*(1-zf);cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.65)';cx.strokeText(g.txt,gx,gy);cx.fillStyle=g.good?(g.txt==='DIME'?'#ffd21f':'#fff'):'#ff8f86';cx.fillText(g.txt,gx,gy);cx.restore()}
 if(st.call&&st.call.t>0&&st.phase!=='pre'&&!rp){const c=st.call;c.t-=fdt;const fz=Math.round(clamp(Hp*.028,14,19));cx.font=`${IT}800 ${fz}px ${CF}`;const tw=cx.measureText(c.txt.toUpperCase()).width;
  cx.save();cx.globalAlpha=Math.min(1,c.t*3);const yy=clamp(Hp*.12,44,70);para(Wp/2-tw/2-fz*.8,yy,tw+fz*1.6,fz*1.7,'rgba(10,13,16,.82)');para(Wp/2-tw/2-fz*.8,yy+fz*1.7-3,tw+fz*1.6,3,'#ffd21f');
  cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(c.txt.toUpperCase(),Wp/2+fz*.2,yy+fz*.88);cx.restore()}
 if(rp){const fz=Math.round(clamp(Hp*.03,15,22));cx.font=`${IT}800 ${fz}px ${CF}`;const ry0=10+Hp*.065;para(10,ry0,fz*5.2,fz*1.6,'#e0201b');cx.fillStyle='#fff';cx.textAlign='left';cx.textBaseline='middle';cx.fillText('REPLAY',10+fz*.7,ry0+fz*.82);
  cx.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<Hp;y+=4)cx.fillRect(0,y,Wp,1);
  /* broadcast replay: letterbox bars slide in and a stripe in the offense's color wipes across */
  const rk=Math.min(1,(performance.now()-rpT)/350),bh=Hp*.065*rk;cx.fillStyle='#000';cx.fillRect(0,0,Wp,bh);cx.fillRect(0,Hp-bh,Wp,bh);para(10,ry0,fz*(rp.p2?6.4:5.2),fz*1.6,'#e0201b');cx.fillStyle='#fff';cx.textAlign='left';cx.textBaseline='middle';cx.font=`${IT}800 ${fz}px ${CF}`;cx.fillText(rp.p2?'SLOW MO':'REPLAY',10+fz*.7,ry0+fz*.82);
  const wk=(performance.now()-rpT)/450;if(wk<1){const wx=-Wp*.4+wk*Wp*1.8;cx.save();cx.globalAlpha=.85*(1-wk);cx.fillStyle=st.info.off.t.c;cx.beginPath();cx.moveTo(wx,0);cx.lineTo(wx+Wp*.25,0);cx.lineTo(wx+Wp*.05,Hp);cx.lineTo(wx-Wp*.2,Hp);cx.closePath();cx.fill();cx.restore()}}
 if(st.phase==='pre'&&st.mode!=='ret'&&st.info.down){const D=['','1ST','2ND','3RD','4TH'][st.info.down]||'',L2=st.los,gl=L2+st.togo>=100,spot=L2>50?(dT.ab+' '+Math.round(100-L2)):L2<50?(oT.ab+' '+Math.round(L2)):'50';
  const txt=spot,sub=`${D} & ${gl?'GOAL':st.togo<1?'INCHES':Math.round(st.togo)}`,hh=clamp(Hp*.042,22,30),k=Math.min(1,st.t*0+1);
  cx.font=`${IT}800 ${Math.round(hh*.68)}px ${CF}`;const tw=cx.measureText(txt).width;cx.font=`700 ${Math.round(hh*.46)}px ${CF}`;const sw2=cx.measureText(sub).width;
  const x0=10,y0=9,cw=hh*1.5;para(x0,y0,cw,hh,oT.c);const gr=cx.createLinearGradient(0,y0,0,y0+hh);gr.addColorStop(0,'#2a3239');gr.addColorStop(1,'#101418');para(x0+cw-hh*.12,y0,tw+sw2+hh*1.2,hh,gr);
  para(x0+cw-hh*.12,y0+hh-3,tw+sw2+hh*1.2,3,'#ffd21f');
  cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#fff';cx.font=`${IT}800 ${Math.round(hh*.5)}px ${CF}`;cx.fillText(oT.ab,x0+cw/2+hh*.1,y0+hh/2+1);
  cx.textAlign='left';cx.font=`${IT}800 ${Math.round(hh*.68)}px ${CF}`;cx.fillText(txt,x0+cw+hh*.3,y0+hh/2+1);cx.fillStyle='#b9c2ca';cx.font=`700 ${Math.round(hh*.46)}px ${CF}`;cx.fillText(sub,x0+cw+hh*.5+tw+hh*.2,y0+hh/2+1);
  /* what the motion showed: a chip under the down and distance */
  const R2=st.mread;if(R2){R2.t+=fdt;const fz=Math.round(hh*.5);cx.font=`${IT}800 ${fz}px ${CF}`;const mw=cx.measureText(R2.txt).width+fz*1.6,my=y0+hh+5,a=Math.min(1,R2.t*4);cx.globalAlpha=a;
   para(x0,my,mw,hh*.82,R2.man?'#e0201b':'#1f6fe0');cx.fillStyle='#fff';cx.textAlign='left';cx.fillText(R2.txt,x0+fz*.75,my+hh*.41+1);cx.globalAlpha=1}
  if(st.flip){const fz=Math.round(hh*.42);cx.font=`${IT}800 ${fz}px ${CF}`;const fw=cx.measureText('FLIPPED').width+fz*1.4,fy0=y0+hh+5+(R2?hh*.82+4:0);para(x0,fy0,fw,hh*.7,'rgba(10,13,16,.85)');cx.fillStyle='#ffd21f';cx.textAlign='left';cx.fillText('FLIPPED',x0+fz*.6,fy0+hh*.35+1)}}
 drawWx(1/60);
 cx.font=`${IT}800 ${Math.round(clamp(Hp*.022,11,15))}px ${CF}`;cx.textAlign='right';cx.textBaseline='top';cx.fillStyle='rgba(255,255,255,.55)';cx.fillText('GAMEDAY',Wp-10,9);
 cx.fillStyle='rgba(255,210,31,.75)';cx.fillRect(Wp-10-cx.measureText('GAMEDAY').width,9+Math.round(clamp(Hp*.022,11,15))+2,18,2);
 for(const c of conf){cx.save();cx.translate(c.x,c.y);cx.rotate(c.r);cx.fillStyle=c.c;cx.fillRect(-c.w/2,-c.h/2,c.w,c.h);cx.restore()}
 if(st.banner){const B=st.banner,el=B.T-B.t,k=Math.min(Math.min(1,el/.22),Math.min(1,B.t/.25)),e=1-Math.pow(1-k,3),tm=B.team||oT;
  /* mid-play callouts stay small and out of the way at the top edge; the big banner is for after the whistle */
  const h=B.mini?clamp(Hp*.04,20,28):B.big?clamp(Hp*.1,42,74):clamp(Hp*.08,34,58),y=B.mini?8:Hp*(st.phase==='dead'&&st.ball&&st.ball.dead?.2:.3),fs=Math.round(h*.64);
  /* big moments get a full-width stinger: a team-color band with a light sweep behind the banner */
  if(B.big){const bh=h*2.1,by=y+h/2-bh/2,k2=Math.min(1,el/.3);cx.save();cx.globalAlpha=Math.min(1,B.t*3)*.92;
   cx.fillStyle=hexA(tm.c,.9);cx.fillRect(0,by,Wp*k2,bh);cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(0,by+bh-5,Wp*k2,5);
   cx.fillStyle='#ffd21f';cx.fillRect(0,by-3,Wp*k2,3);cx.fillRect(0,by+bh,Wp*k2,3);
   cx.beginPath();cx.rect(0,by,Wp*k2,bh);cx.clip();cx.fillStyle='rgba(255,255,255,.07)';for(let x=-bh;x<Wp;x+=bh*.5){cx.beginPath();cx.moveTo(x,by+bh);cx.lineTo(x+bh*.25,by+bh);cx.lineTo(x+bh*.75,by);cx.lineTo(x+bh*.5,by);cx.fill()}
   const sx=((el*1.4)%1.6-.3)*Wp,lg=cx.createLinearGradient(sx-60,0,sx+60,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,.35)');lg.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=lg;cx.fillRect(sx-60,by,120,bh);
   cx.restore()}
  cx.font=`${IT}800 ${fs}px ${CF}`;const tw=cx.measureText(B.txt).width,bw=h*1.55,w=bw+tw+h*1.1,x0=(Wp-w)/2-(1-e)*Wp*.55;
  cx.globalAlpha=Math.min(1,B.t*4);
  para(x0,y,bw,h,tm.c);
  const gr=cx.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#2a3239');gr.addColorStop(1,'#12171b');para(x0+bw-h*.12,y,tw+h*1.1,h,gr);
  para(x0+bw-h*.12,y+h-4,tw+h*1.1,4,B.k==='good'?'#ffd21f':B.k==='bad'?'#ff4a3d':'#ffffff');
  cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';
  cx.font=`${IT}800 ${Math.round(h*.5)}px ${CF}`;cx.fillText(tm.ab,x0+bw/2+h*.12,y+h/2+1);
  cx.font=`${IT}800 ${fs}px ${CF}`;cx.fillText(B.txt,x0+bw-h*.12+(tw+h*1.1)/2+h*.12,y+h/2+1);
  if(B.sub){const sf=Math.round(h*.36);cx.font=`${IT}800 ${sf}px ${CF}`;const sw=cx.measureText(B.sub).width;para(Wp/2-sw/2-sf*.7,y+h+h*.35,sw+sf*1.4,sf*1.6,'#ffd21f');cx.fillStyle='#14181c';cx.textAlign='center';cx.fillText(B.sub,Wp/2+sf*.15,y+h+h*.35+sf*.82)}
  cx.globalAlpha=1}
}
function drawArt(){
 const pl=st.play;cx.lineWidth=Math.max(2,s*.28);cx.lineCap='round';cx.lineJoin='round';
 if(pl.k==='pass'){
  for(const p of st.O){if(!p.route&&!(p.block&&!p.ol))continue;
   if(p.block){cx.strokeStyle='rgba(255,255,255,.55)';cx.beginPath();cx.moveTo(X(p.x),Y(p.y));cx.lineTo(X(p.x),Y(p.y+1.8));cx.moveTo(X(p.x-.9),Y(p.y+1.8));cx.lineTo(X(p.x+.9),Y(p.y+1.8));cx.stroke();continue}
   const rc=st.hot&&st.hot[p.pos]?'#5ee0ff':'#ffe066';cx.strokeStyle=rc;cx.beginPath();cx.moveTo(X(p.x),Y(p.y));
   let lx=p.x,ly=p.y,px2=p.x,py2=p.y;
   for(const w of p.route){let wy=Math.min(w[1],p.y+24),wx=w[0];if(w[1]>p.y+24){const f=(p.y+24-ly)/(w[1]-ly);wx=lx+(w[0]-lx)*clamp(f,0,1)}cx.lineTo(X(wx),Y(wy));px2=lx;py2=ly;lx=wx;ly=wy;if(w[1]>p.y+24)break}
   cx.stroke();
   const a=Math.atan2(-(ly-py2),lx-px2),hs=s*1.1;cx.fillStyle=rc;cx.beginPath();cx.moveTo(X(lx),Y(ly));cx.lineTo(X(lx)-hs*Math.cos(a-.5),Y(ly)-hs*Math.sin(a-.5));cx.lineTo(X(lx)-hs*Math.cos(a+.5),Y(ly)-hs*Math.sin(a+.5));cx.fill();
   if(s>=9){cx.fillStyle=rc;cx.font=`${IT}800 13px ${CF}`;cx.textAlign='center';cx.fillText(ELIG.indexOf(p.pos)+1,X(p.x),Y(p.y)+s*2)}
  }
  /* the motion man's path across the formation */
  const M=st.motion;if(M&&!M.done){cx.save();cx.setLineDash([s*.5,s*.45]);cx.strokeStyle='rgba(255,255,255,.7)';cx.beginPath();cx.moveTo(X(M.p.x),Y(M.p.y-.9));cx.lineTo(X(M.tx),Y(M.p.y-.9));cx.stroke();cx.restore()}
 }else{
  const c=pl.k==='qbrun'?st.qb:st.O.find(p=>p.pos==='RB'),hx=pl.hole===-1?MID:mx(pl.hole);
  cx.strokeStyle='#ffe066';cx.beginPath();cx.moveTo(X(c.x),Y(c.y));cx.lineTo(X(hx),Y(st.los+1));cx.lineTo(X(hx),Y(st.los+7));cx.stroke();
 }
}
/* weather on the field: rain streaks, snow and a cold tint */
let wxK='clear',wxP=[],diffK=2,wxCold=false,puffs=[];
function setDiff(k){diffK=k==null?2:k}
function setWeather(k,cold){wxK=k||'clear';wxCold=!!cold||k==='snow';fcache=null;wxP=[];puffs=[];const n=wxK==='rain'?110:wxK==='snow'?90:wxK==='wind'?26:0;for(let i=0;i<n;i++)wxP.push({x:R(),y:R(),v:.6+R()*.6})}
/* stadium lighting over the tilted field: haze toward the far end, bright pools under the light towers at night, darker corners */
let lfx=null,lkey='';
function lightFx(){const night=dayT==='night',key=[Wp,Hp,dpr,tod].join('|');
 if(!lfx||lkey!==key){lkey=key;lfx=document.createElement('canvas');lfx.width=Math.ceil(Wp*dpr);lfx.height=Math.ceil(Hp*dpr);const g=lfx.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  let gr=g.createLinearGradient(0,0,0,Hp*.45);gr.addColorStop(0,{night:'rgba(8,14,26,.55)',dusk:'rgba(110,64,146,.55)',gold:'rgba(255,170,84,.45)'}[tod]||'rgba(190,210,235,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,Wp,Hp*.45);
  if(tod==='gold'||tod==='dusk'){/* warm sun low in the sky, or the purple just after sunset */const wg=g.createLinearGradient(0,0,Wp,Hp);wg.addColorStop(0,tod==='gold'?'rgba(255,150,60,.13)':'rgba(120,70,150,.12)');wg.addColorStop(1,tod==='gold'?'rgba(255,120,40,.03)':'rgba(255,140,80,.05)');g.fillStyle=wg;g.fillRect(0,0,Wp,Hp)}
  if(night){g.globalCompositeOperation='lighter';for(const [fx,fy] of [[.18,.3],[.82,.3],[.5,.62]]){const rg=g.createRadialGradient(Wp*fx,Hp*fy,0,Wp*fx,Hp*fy,Math.max(Wp,Hp)*.42);rg.addColorStop(0,'rgba(255,246,215,.10)');rg.addColorStop(1,'rgba(255,246,215,0)');g.fillStyle=rg;g.fillRect(0,0,Wp,Hp)}g.globalCompositeOperation='source-over'}
  const vg=g.createRadialGradient(Wp/2,Hp*.55,Math.min(Wp,Hp)*.35,Wp/2,Hp*.55,Math.max(Wp,Hp)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,night?'rgba(0,0,0,.38)':'rgba(0,0,0,.18)');g.fillStyle=vg;g.fillRect(0,0,Wp,Hp)}
 cx.save();cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(lfx,0,0,Wp,Hp);cx.restore()}
function drawWx(dt){if(wxK==='heat'){const k=.06+.03*Math.sin(performance.now()/700);cx.fillStyle=`rgba(255,170,60,${k})`;cx.fillRect(0,0,Wp,Hp);return}
 if(!wxP.length)return;cx.save();
 if(wxK==='snow'){cx.fillStyle='rgba(235,242,255,.10)';cx.fillRect(0,0,Wp,Hp)}
 if(wxK==='wind'){for(const p of wxP){p.x+=dt*.5*p.v;if(p.x>1.05){p.x=-.1;p.y=R()}cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(p.x*Wp,p.y*Hp);cx.quadraticCurveTo(p.x*Wp+18,p.y*Hp-4,p.x*Wp+40*p.v,p.y*Hp);cx.stroke()}cx.restore();return}
 for(const p of wxP){if(wxK==='rain'){p.y+=dt*1.6*p.v;p.x+=dt*.12;cx.strokeStyle='rgba(200,220,255,.35)';cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x*Wp,p.y*Hp);cx.lineTo(p.x*Wp-3,p.y*Hp-14);cx.stroke()}
  else{p.y+=dt*.18*p.v;p.x+=Math.sin((p.y+p.v)*9)*dt*.03;cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();cx.arc(p.x*Wp,p.y*Hp,1.2+p.v,0,7);cx.fill()}
  if(p.y>1.02){p.y=-.02;p.x=R()}if(p.x>1)p.x=0}
 cx.restore()}
function idle(info){setup(info);st.phase='idle';hooks.phase('idle')}
/* the opening shot: an empty field, the camera on the student section and band behind the end zone, then it pans up the field */
/* pregame: the home team runs out of the tunnel behind the end zone, through the smoke, and spreads across the field */
function runOut(info,sec){setup(info);const home=info.off.home?st.O:st.D;st.O=home;st.D=[];st.phase='idle';st.empty=false;
 home.forEach((p,i)=>{p.x=MID+rand(-2.5,2.5);p.y=-9-i*.55;p.vx=p.vy=0;p.delay=i*.09+rand(0,.05);p.tx=rand(7,W-7);p.ty=rand(9,26);p.face=null;p.fall=p.dive=null});
 st.parade={t:0,T:sec||2.8,sm:0};camY=-19;hooks.phase('idle')}
function paradeTick(dt){const pr=st.parade;pr.t+=dt;pr.sm-=dt;
 if(pr.sm<=0&&pr.t<pr.T*.7){pr.sm=.18;burst(MID+rand(-3,3),-7,6,.5)}
 let cy=0;for(const p of st.O){if(pr.t>p.delay)moveTo(p,p.tx,p.ty,7.8,dt);else{p.vx=p.vy=0}p.ph=(p.ph||0)+hyp(p.vx,p.vy)*dt*1.3;cy+=p.y}
 cy/=st.O.length||1;camY+=(clamp(cy-viewH*.45,-17,117-viewH)-camY)*Math.min(1,dt*2.2);
 for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt}}
function standsShot(info,sec){setup(info);st.phase='idle';st.O=[];st.D=[];st.empty=true;pan=sec||2.6;camY=-25;rock=Math.max(rock,pan);hooks.phase('idle')}
function clear(){st=null;cancelHold();draw()}

function cpuRun(){if(rp)rp.done();if(!st||st.phase!=='pre')return;const tg=st.togo,dn=st.info.down||1;
 const pb={heavy:-.2,base:-.07,spread:.03,empty:.22}[st.info.pers]||0,oT=st.info.off.t,bk=bookOf(oT),B=BOOKS[bk],wz=st.info.wise&&st.info.wise.k===st.info.dcall?st.info.wise:null,/* they've seen a lot of this call: they have an answer ready */ans=wz&&!st.info.want&&R()<wz.l*.7,pass=ans?wz.k!=='prevent':st.info.want?st.info.want==='pass':st.info.pers==='empty'&&bk!=='option'||R()<Math.min(.95,Math.max(.08,(tg<=2?.3:dn===3&&tg>=6?.82:.52)+pb+(oT.lean||0)))/* each offense calls its own kind of game */,
  pool=PLAYS.filter(p=>inBook(p,bk)&&(pass?p.k==='pass':p.k==='run'||p.k==='qbrun'&&bk==='option'&&(p.id!=='sneak'||tg<=2)));
 if(!st.info.dcall&&R()<.5)setFlip(true);{const AN={blitz:['slants','hot','screen','bubble','stick','shallow'],man:['mesh','shallow','slants','switch'],zone:['curlflat','smash','stick','levels','hot'],run:['pa','pashot','boot','papost','leak']}[ans?wz.k:'']||[];const w=p=>AN.includes(p.id)?12:B.sig.includes(p.id)?bk==='option'&&p.opt?6:3:1;let x=R()*pool.reduce((a,p)=>a+w(p),0),c=pool[0];for(const p of pool){x-=w(p);if(x<=0){c=p;break}}setPlay(c)}st.ai=true;st.ctl=ctlPos?st.D.find(d=>d.pos===(st.info.ctlPick||CTL[ctlPos]))||null:null;ctlK.x=ctlK.y=0;snap();st.qbT=st.cov==='C0'?1.42+R()*.7:st.cov==='C1'?1.7+R()*.6:1.9+R()*.7}
function isCpu(){return !!(st&&st.ai)}
/* optional: take over one defender on the other team's snaps. Off unless you pick a position in Settings */
const CTL={LB:'LB1',S:'S2',CB:'CB1',DE:'DE2'};let ctlPos=null;
function setCtl(v){ctlPos=CTL[v]?v:null}
let cpuSpd=1.35,paused=false;function pause(v){paused=!!v}
function setCpuSpeed(v){cpuSpd=+v||1.35}
/* time of day: day, gold (late-afternoon sun), dusk (sun down, lights on), night. Day and gold paint the stadium in daylight; dusk and night light it */
function setTime(v){tod=['day','gold','dusk','night'].includes(v)?v:'night';const nd=tod==='day'||tod==='gold'?'day':'night';if(nd!==dayT){dayT=nd;fcache=null}}
return {famOf,recolor,SKIN,kit,tod:()=>dayT,BOOKS,bookOf,inBook,pitch,canPitch,optLive:()=>!!optRB(),_deadTick:deadTick,learn,sleep:v=>{asleep=!!v;wake()},setVis:v=>{vis=!!v;wake()},_run:()=>!!raf,/* an announcer line with no play on the field */airSet,callOut:(k,only)=>{const a=CALLS[k];if(!a)return;const i=pickCall(k,only);try{hooks.call&&hooks.call(k,a[i],'pbp/'+k+i)}catch(e){}},_off:offside,_end:end,_fs:falseStart,_rough:()=>roughing(st.t,1),free:()=>!!(st&&st.free),sayFlag:k=>say(k),setBack,newGame(){heat={};pumpH=0},letters,_scr:(x,y)=>{const q=proj(X(x),Y(y));return [(q[0]-zfx)*zf+zfx,(q[1]-zfy)*zf+zfy]},_figs:fn=>{const k=[cx,dpr];fn({set:(c,d)=>{cx=c;dpr=d},figure,kit,SKIN,football,back:()=>{[cx,dpr]=k}});[cx,dpr]=k},setBoard,setUniform,_spr:()=>sprC.size,_q:()=>qS,setWind,setCover:v=>{uiCover=v||0},setCam:v=>{camMode=v==='flat'?'flat':'3d'},helmet,colors:id=>{const H=HEL[id];return H?[H[1],H[0],H[2]].filter(Boolean):[]},fxTest:(c)=>{confetti([c,"#ffffff",c,"#ffd21f"]);if(st)burst(st.los!=null?MID:0,st.los||50,14,1.5)},callIds:()=>Object.entries(CALLS).flatMap(([k,a])=>a.map((_,i)=>"pbp/"+k+i)),setVenue,rockCrowd,standsShot,setCtl,ctlOn:()=>!!(st&&st.ctl),retDir:()=>st&&st.mode==='ret'?st.retDir:0,setFlip,flipped:()=>!!(st&&st.flip),hotRoute,receivers,motion,motionUsed:()=>!!(st&&st.motion),HOT,pause,setCpuSpeed,stiff,_st:()=>st,setTime,runOut,cpuRun,isCpu,setAim,throwSpot,setPad,padSteer,padThrow,padTick,padPos,inPocket,replaying:()=>!!rp,skipReplay:()=>{if(rp)rp.done()},paused:()=>paused,hasReplay,replay,ret,fairCatch,mode:()=>st&&st.mode,tick:dt=>{if(st&&st.phase==="live")(st.mode==="ret"?updRet:update)(dt)},setDiff,setWeather,init,setup,setPlay,snap,scramble,throwAway,juke,spin,truck,hurdle,dive,pocket,pump,goUp,canGo,dMode,switchD,bigHit,playBall,rushMove,qbRun:()=>!!(st&&st.carrier&&st.carrier===st.qb&&st.mode!=='ret'),ctlBlocked:()=>!!(st&&st.ctl&&blockerOf(st.ctl)),idle,clear,PLAYS,COV,RT,OFF,ELIG,get phase(){return st?st.phase:null},get state(){return st}};
})();
