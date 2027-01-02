{
const $=id=>document.getElementById(id),E=CFB,F=Field,esc=E.esc;
/* version: bump with every update pushed to main (patch for fixes and small changes, minor for a big feature). Shown on the menu and in Settings
   so a friend can say which version they were on. Keep HANDOFF's changelog in step. */
const VERSION='0.25.0';window.GAMEDAY_VERSION=VERSION;
try{$('ver').textContent='v'+VERSION;$('ver2').textContent='Gameday v'+VERSION}catch(e){}
const team=id=>E.TEAMS.find(t=>t.id===id);
const RV=World.RIV.filter(r=>r[4]),fr=RV[Math.floor(Math.random()*RV.length)];
const cfg={a:fr[1],h:fr[0],side:1,qlen:300,riv:fr[2],diff:2};
let timer=null,chosen=null,watchFast=false,dWait=null;/* dWait: the other team's snap, waiting for your defensive call */
/* your setting for playable kick and punt returns */
const PREF=Object.assign({kk:true,fk:true,look:'drive',cam:'3d',pr:true,pen:true,aim:true,wd:true,cpu:1.35,dctl:'off',tips:{}},(()=>{try{return JSON.parse(localStorage.getItem('gd-pref')||'{}')}catch(e){return {}}})());
const savePref=()=>{try{localStorage.setItem('gd-pref',JSON.stringify(PREF))}catch(e){}};

delete PREF.gfx;/* the 3D setting from 0.12.0 is gone */
/* the new look (tickets, call sheet, painted field) or the classic TV look: one class on the page turns every style on or off */
const newLook=()=>PREF.look!=='classic';
function paintLook(){document.body.classList.toggle('lkd',newLook());try{F.letters(newLook())}catch(e){}}
paintLook();

/* ---------- screens ---------- */
function show(id){if(window.Create)Create.screen(id);for(const s of document.querySelectorAll('.screen'))s.hidden=s.id!==id;if(cfg.screen!==id)scrollTo(0,0);cfg.screen=id;if(id==='menu'&&newLook()&&window.Drive)try{paintSetup()}catch(e){}try{F.setVis(id==='game')}catch(e){}try{if(id!=='game')SFX.hush();SFX.ambient(id==='game')}catch(e){}}
/* switching apps or locking the phone stops every sound; coming back to a game brings the crowd back */
const awayNow=h=>{try{h?SFX.pause():SFX.resume(cfg.screen==='game')}catch(e){}};
document.addEventListener('visibilitychange',()=>awayNow(document.hidden));addEventListener('pagehide',()=>awayNow(true));addEventListener('pageshow',()=>awayNow(document.hidden));
document.querySelectorAll('[data-to]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.to)));
$('mPrac').addEventListener('click',()=>startPractice());
$('mEx').addEventListener('click',()=>{show('setup');paintSetup()});

/* ---------- exhibition setup ---------- */
const opts=()=>FBS.order.map(c=>`<optgroup label="${esc(FBS.confs[c].n)}">${FBS.confs[c].teams.map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('');
const teamNames=()=>{for(const k of['selA','selH']){const v=$(k).value;$(k).innerHTML=opts();if(v)$(k).value=v}};teamNames();
function paintSetup(){
 $('selA').value=cfg.a;$('selH').value=cfg.h;
 for(const [k,c] of [['A',cfg.a],['H',cfg.h]]){const t=team(c);
  $('s'+k+'b').textContent=t.ab;$('s'+k+'m').textContent=t.m+(k==='A'?' · Away':' · Home')}
 $('sideA').textContent=team(cfg.a).ab;$('sideH').textContent=team(cfg.h).ab;
 const A=team(cfg.a),H=team(cfg.h);
 for(const el of [$('menu'),$('setup')]){el.style.setProperty('--ca',A.c);el.style.setProperty('--ch',H.c)}
 $('bigA').textContent=A.ab;$('bigH').textContent=H.ab;
 /* the two schools' helmets face off under the big abbreviations */
 try{$('bigA').insertAdjacentHTML('beforeend',F.helmet(A.id,1,'hmx'));$('bigH').insertAdjacentHTML('afterbegin',F.helmet(H.id,-1,'hmx'))}catch(e){}
 $('fA').textContent=A.ab;$('fA').style.background=A.c;$('fH').textContent=H.ab;$('fH').style.background=H.c;
 const rv=World.rivalry(cfg.a,cfg.h);document.querySelector('#feat b').textContent=rv?rv.n:'Featured';
 const row=(n,a,h)=>{const t=Math.max(1,a+h-120);return `<div class="row"><span>${a}</span><div class="tr l"><i style="width:${Math.max(6,(a-60)/40*100)}%;background:${A.c}"></i></div><span>${n}</span><div class="tr"><i style="width:${Math.max(6,(h-60)/40*100)}%;background:${H.c}"></i></div><span>${h}</span></div>`};
 $('tapeRows').innerHTML=row('Offense',A.o,H.o)+row('Defense',A.d,H.d)+row('Overall',Math.round((A.o+A.d)/2),Math.round((H.o+H.d)/2));
 seg('segSide',cfg.side);seg('segQ',cfg.qlen);seg('segD',cfg.diff);
 $('start').disabled=cfg.a===cfg.h;$('startQ').disabled=cfg.a===cfg.h||cfg.side<0;$('start').textContent=cfg.a===cfg.h?'Pick two different teams':'Kick off';
 if(newLook())tickets(A,H,rv);
 paintStars();
}
/* exhibition: each side's kind of offense and its three best players, the same people you'll see on the field */
function paintStars(){const el=$('exW');if($('setup').hidden){el.innerHTML='';return}let W;try{W=exWorld()}catch(e){return}
 el.innerHTML=[cfg.a,cfg.h].map(id=>{const t=Season.team(W,id),B=F.BOOKS[F.bookOf(t)],P=Object.entries(t.roster||{}).filter(([k,p])=>!/^(OL|K$|P$|RB2)/.test(k)&&p.o).sort((a,b)=>b[1].o-a[1].o).slice(0,3);
  return `<div><b>${esc(t.ab)}: ${B.n.toLowerCase()}</b>${P.map(([k,p])=>`<span><i>${k.replace(/\d$/,'').replace('SL','WR').replace('NB','CB')}</i>${esc(E.sh(p.name))}<em>${p.o}</em></span>`).join('')}</div>`}).join('')}
/* the new look's front page and exhibition ticket: each mode shows the save you'd go back to */
const MODE_T={mSeason:['season','#14418b'],mDyn:['dynasty','#7a1f2b'],mRtg:['rtg','#8a4708']};
/* how wide a school's name is in the ticket lettering, so it can be sized to fit its line */
const nameW=n=>{const c=nameW.c=nameW.c||document.createElement('canvas').getContext('2d');c.font='100px Shrikhand, serif';return (c.measureText(n).width/100).toFixed(2)};
function tickets(A,H,rv){
 if(!window.Drive||!window.Store)return; /* first paint happens before every file is in; it runs again once they are */
 for(const [id,[m,c]] of Object.entries(MODE_T)){const b=$(id),d=b.querySelector('.t span');if(!d.dataset.d)d.dataset.d=d.textContent;let k=null,x=null;try{k=Store.latest(m);x=k&&Store.list().find(q=>q.k===k)}catch(e){}
  const lb=x&&x.label?String(x.label).replace(/^(Dynasty|Road to Glory) · /,'').replace(/(\d)-(\d+)$/,'$1\u2011$2'):'',t=lb&&FBS.teams.find(q=>lb.split(' · ').includes(q.n));
  b.style.setProperty('--mc',t?t.c:c);d.textContent=lb||d.dataset.d;const g=b.querySelector('.go');if(!g.dataset.d)g.dataset.d=g.firstChild.textContent;g.firstChild.textContent=lb?'Continue':g.dataset.d;g.classList.toggle('ct',!!lb);
  let h=b.querySelector('.mhx');if(!h){h=document.createElement('i');h.className='mhx';h.setAttribute('aria-hidden','true');b.querySelector('.t').appendChild(h)}h.innerHTML=t?F.helmet(t.id,1,'mhs'):''}
 const e=$('mEx');e.style.setProperty('--mc',H.c);const d=e.querySelector('.t span');d.textContent=`${A.n} at ${H.n}${rv?`. ${rv.n}.`:''} Or pick any two teams.`;
 const s=$('setup');s.style.setProperty('--ac',Drive.accent(A.id,A.c));s.style.setProperty('--ho',Drive.accent(H.id,H.c));
 for(const [q,t] of [['selA',A],['selH',H]])$(q).style.setProperty('--wd',nameW(t.n));
 let m=$('sHelm');if(!m){m=document.createElement('div');m.id='sHelm';m.setAttribute('aria-hidden','true');s.querySelector('.mu').appendChild(m)}m.innerHTML=F.helmet(A.id,1,'thm')+F.helmet(H.id,-1,'thm');
 $('start').innerHTML=cfg.a===cfg.h?'<span><b>Pick two different teams</b></span>':'<span><b>Tear to play</b><small>Pull down, or tap</small></span><svg viewBox="0 0 38 56" aria-hidden="true"><path d="M19 4v44M5 34l14 15 14-15"/></svg>'}
addEventListener('DOMContentLoaded',()=>{if(newLook())paintSetup();if(document.fonts&&document.fonts.load)document.fonts.load('40px Shrikhand').then(()=>{if(newLook())paintSetup()}).catch(()=>{});Store.onChange(()=>{if(newLook()&&!$('menu').hidden)paintSetup()})});
/* pulling the exhibition stub down starts the game (a plain tap works as always). The pull itself starts it: after a finger has moved,
   phones never send a click, so nothing here may wait for one */
const pullNeed=y=>Math.min(60,Math.max(28,(innerHeight-y)*.5));/* near the bottom edge there's little room to pull, so less is enough */
{let y0=null,dy=0,need=60,going=false,upT=-1e9;const b=$('start'),set=d=>{b.style.transform=d?`translateY(${d}px) rotate(${(d*.045).toFixed(2)}deg)`:''};
 const rip=()=>{going=true;try{SFX.whoosh&&SFX.whoosh(1)}catch(x){}const end=()=>{going=false;upT=-1e9;set(0);if(!$('setup').hidden)b.click()};
  if(!b.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return setTimeout(end,40);
  b.animate([{transform:b.style.transform||'none'},{transform:`translateY(${dy+30}px) rotate(5deg)`,offset:.35},{transform:'translateY(70vh) rotate(16deg)',opacity:.9}],{duration:420,easing:'cubic-bezier(.5,0,.9,.6)'});setTimeout(end,400)};
 b.addEventListener('pointerdown',e=>{if(!newLook()||b.disabled||going||y0!=null)return;y0=e.clientY;dy=0;need=pullNeed(y0);try{b.setPointerCapture(e.pointerId)}catch(x){}});
 b.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,Math.min(170,e.clientY-y0));set(dy)});
 const up=()=>{if(y0==null)return;y0=null;if(dy>6)upT=performance.now();if(dy>=need)rip();else set(0)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
 b.addEventListener('click',e=>{if(going||performance.now()-upT<350){e.stopImmediatePropagation();e.preventDefault()}})}
function seg(id,v){for(const b of $(id).children)b.setAttribute('aria-pressed',String(+b.dataset.v===v))}
let exL=null;
function exWorld(){if(!(window.Create&&Create.any)&&window.Hub&&Hub.L&&Hub.L.ros)return Hub.L;return exL||(exL=Season.newLeague({mode:'season',follow:'lsu',made:'set'}))}
$('segD').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cfg.diff=+b.dataset.v;seg('segD',cfg.diff)}});
$('selA').addEventListener('change',e=>{cfg.a=e.target.value;paintSetup()});
$('selH').addEventListener('change',e=>{cfg.h=e.target.value;paintSetup()});
$('segSide').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cfg.side=+b.dataset.v;paintSetup()}});
$('segQ').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cfg.qlen=+b.dataset.v;paintSetup()}});
$('start').addEventListener('click',startGame);$('startQ').addEventListener('click',()=>startGame(null,true));
const sndTxt=()=>{$('snd').textContent='Sound: '+(SFX.on?'on':'off')};sndTxt();
$('snd').addEventListener('click',()=>{SFX.on=!SFX.on;sndTxt()});
window.addEventListener('pointerdown',()=>SFX.unlock(),{once:true});

/* ---------- game ---------- */
F.init($('cv'),{phase:onPhase,done:onDone,call:(k,txt,id)=>{if(!watchFast&&cfg.screen==='game')SFX.speak(txt,'pbp',id)}});
F.setVis(!$('game').hidden);
let cur=null;
/* Quick Call (quick.js): call the plays, skip the field. It can be switched on or off between any two plays */
let quick=false;const hush=()=>watchFast||quick;
function setQuick(v){const g=E.g;if(!g||g.over||g.user===null||cur.prac)return;clearTimeout(timer);dWait=null;watchFast=false;coachDrive=null;chosen=null;quick=cur.quick=v;clearOverlays();
 if(v)Quick.begin();else Quick.hide();E.setRetPlay(!v&&PREF.pr&&!g.rtg);F.clear();document.body.classList.remove('inplay');$('call').classList.remove('qbusy');$('call').innerHTML='';next()}
const coach=pl=>{const f=F.famOf(pl.id);F.learn(pl.id,myBook().sig.includes(pl.id));E.coachPlay(pl,f)};
/* the playbook of whoever has the ball: your school's, or your offensive coordinator's in Dynasty */
const myBook=()=>F.BOOKS[F.bookOf(E.off().t)];
const quickBtn=()=>cur&&!cur.prac&&E.g.user!==null?'<button id="aQuick">Quick Call</button>':'';
const bindQuick=()=>{const b=$('aQuick');if(b)b.onclick=()=>setQuick(true)};
function startGame(opt,qc){
 /* exhibition uses the real league: your loaded season or dynasty if there is one, otherwise a fresh league */
 if(!opt||opt instanceof Event){const W=exWorld();opt={A:Season.team(W,cfg.a),H:Season.team(W,cfg.h),user:cfg.side<0?null:cfg.side,qlen:cfg.qlen,diff:cfg.diff,quick:qc===true}}
 cur=opt;clearTimeout(timer);watchFast=false;try{qstat(false)}catch(e){}
 /* indoor stadiums (domes and closed roofs): no weather, no cold, always lit */
 const vn0=venueFor(opt),indoor=INDOOR.test(vn0.n);curIndoor=indoor;
 const wx=indoor?'clear':opt.wx||(opt.season?'clear':World&&Season.wxFor?Season.wxFor(opt.H.id,6,false):'clear');
 F.setDiff(opt.diff??cfg.diff);F.newGame();E.newGame(opt.A,opt.H,{neutral:!!opt.site,user:opt.bench?null:opt.user,qlen:opt.qlen,diff:opt.diff??cfg.diff,wx,indoor,cold:!indoor&&(Season.isCold?Season.isCold(opt.H.id):false)});E.g.rtg=!!opt.rtg;E.setPens(PREF.pen);E.setAsk(PREF.fk&&!opt.prac&&!opt.rtg);quick=!!opt.quick&&opt.user!=null&&!opt.prac;E.setRetPlay(PREF.pr&&!quick&&opt.user!=null&&!opt.rtg);F.setAim(PREF.aim);F.setCam(PREF.cam);F.setCpuSpeed(PREF.cpu);F.setCtl(PREF.dctl);F.setWeather(wx);curWx=wx;coachDrive=null;
 E.g.wind={mph:Math.round(wx==='wind'?14+Math.random()*10:Math.random()*Math.random()*12),dir:Math.random()<.5?-1:1};try{F.setWind(E.g.wind)}catch(e){}
 {/* kickoff time: rivalries and big games are under the lights, the rest are spread across the day */const rv0=World.rivalry(opt.A.id,opt.H.id),h=kickH(opt.A.id,opt.H.id,opt.seed);kickSlot=opt.night?'night':kick(opt.A.id,opt.H.id,opt.seed);todNow='';todSet(1);
  /* the home team wears an alternate in some games: throwbacks for rivalries, blackout or color rush under the lights, color rush now and then by day */
  const u2=(h>>3)%12;uniStyle=opt.site?'':rv0?(u2<5?'throw':''):kickSlot==='night'?(u2<3?'black':u2<5?'rush':''):(u2<2?'rush':'');try{F.setUniform(opt.H.id,uniStyle)}catch(e){}}
 const rv=World.rivalry(opt.A.id,opt.H.id),vn=vn0;F.setVenue(vn);curV=vn;paSeen=0;paFd=[0,0];paPrev=null;airReset();E.g.log.push({text:`${rv?rv.n+' · ':''}${vn.n}${vn.nick?` (“${vn.nick}”)`:''} · ${indoor?'Indoors':'Weather: '+E.WX[wx].n}.`,kind:'info',q:1,ot:0,clock:E.g.clock,team:0});
 show('game');
 const g=E.g;$('bAb').textContent=g.T[0].t.ab;$('bHb').textContent=g.T[1].t.ab;
 $('bA').style.background=g.T[0].t.c;$('bH').style.background=g.T[1].t.c;
 const gm=$('game');gm.style.setProperty('--ca',g.T[0].t.c);gm.style.setProperty('--ch',g.T[1].t.c);gm.style.setProperty('--tm',g.T[g.user==null?1:g.user].t.c);lastPoss=null;
 clearOverlays();tab('feed');
 if(opt.chal)Chal.begin(opt.chal);
 const pl=[opt.A,opt.H].find(t=>t.plan);if(pl&&!opt.prac)g.log.push({text:`${pl.n} worked all week on this: ${pl.plan.map(x=>x.toLowerCase()).join(', ')}.`,kind:'info',q:1,ot:0,clock:g.clock,team:0});
 if(opt.prac){Quick.hide();g.kick=false;g.log.length=0;next();return}
 if(opt.chal){if(quick)Quick.begin();else Quick.hide();render();voiceLoad(vn,opt);return next()}
 if(quick){Quick.begin();render();voiceLoad(vn,opt);welcomeSay(vn,opt);return next()}
 Quick.hide();render();voiceLoad(vn,opt);welcome(vn,opt);
}
function clearOverlays(){for(const el of $('stage').querySelectorAll('.fin,.kick,.wipe,.venue,.ctoss,.qst'))el.remove();kicking=false}
$('quit').addEventListener('click',()=>{clearTimeout(timer);document.body.classList.remove('inplay');SFX.hush();clearOverlays();Quick.hide();F.clear();acts('');if(cur&&cur.season)cur.season.quit();else if(cur&&cur.chal)Chal.open();else show('menu')});

/* backs get tired: every carry takes something out of him and every play off gives a little back. The backup comes in when he's
   worn down (or when you swap them before the snap), and the starter returns once he's caught his breath */
const EN=()=>{const g=E.g;if(!g.en)g.en=[{RB:1,RB2:1},{RB:1,RB2:1}];if(g.enD!==g.drive){g.enD=g.drive;g.bkM=null;for(const e of g.en)for(const k of ['RB','RB2'])e[k]=Math.min(1,e[k]+.2)}return g.en};
function backNow(){const g=E.g,e=EN()[g.poss],ro=E.off().t.roster||{};if(!ro.RB2)return ['RB',1];
 if(g.bkM)return [g.bkM,e[g.bkM]];if(e.out){if(e.RB>.72||e.RB2<.35)e.out=0}else if(e.RB<.42&&e.RB2>.5)e.out=1;const k=e.out?'RB2':'RB';return [k,e[k]]}
function tire(r){const g=E.g,e=EN()[g.poss],k=(r.kind==='run'||r.kind==='pass')&&/^RB/.test(r.carrierPos||'')?r.carrierPos:null;for(const q of ['RB','RB2'])e[q]=q===k?Math.max(.1,e[q]-(.1+((r.y||0)>=12?.04:0))):Math.min(1,e[q]+.035)}
const backTxt=()=>{const [k,e]=backNow(),p=(E.off().t.roster||{})[k];return p?`${esc(p.name.split(' ').slice(1).join(' ')||p.name)}<small>${Math.round(e*100)}% fresh</small>`:''};
function info(){
 const bn=backNow();
 const g=E.g,hurry=g.hurry||((g.q===2||g.q===4)&&g.clock<150);
 const sc=g.T[g.poss].pts-g.T[1-g.poss].pts,late=(g.q>=4||g.ot)&&(g.ot||g.clock<=300)&&Math.abs(sc)<=8;
 return {los:g.ball,togo:g.togo,down:g.down,off:{t:E.off().t,home:g.poss===1},def:{t:E.def().t,home:g.poss===0},pens:PREF.pen&&!g.ot&&!(cur&&cur.prac),runoff:hurry?5:18,clutch:late,back:bn[0],backE:bn[1],trail:sc,mom:E.momOf(g.poss),sit:cur&&cur.prac?null:E.sitting(),wise:cur&&cur.prac?null:E.wise()};
}
let curWx='clear',curV=null,paSeen=0,paFd=[0,0],paPrev=null;
/* the stadium for this game: home stadium, a named neutral site, or a high school field */
function venueFor(opt){const W=World;
 if(opt.site){const k=Object.keys(W.SITEV).find(x=>opt.site.includes(x));if(k)return {n:W.SITEV[k][0],sub:W.SITEV[k][1],neutral:true,look:''};
  const nm=String(opt.site).split(' · ').pop();return {n:nm==='Neutral site'?'Neutral site':nm,sub:'Neutral site',neutral:true,look:''}}
 const S=W.STAD[opt.H.id];if(S)return {n:S.n,nick:S.nick,cap:S.cap,look:S.look};
 return {n:`${opt.H.n} Stadium`,sub:'Friday night lights',look:''}}
/* time of day: noon games stay in daylight, late-afternoon games turn golden in the 3rd quarter and the lights come on in the 4th, night games are under the lights */
let kickSlot='night',todNow='',uniStyle='',curIndoor=false;
const INDOOR=/Dome$|Superdome|Alamodome|AT&T Stadium|State Farm Stadium|Mercedes-Benz Stadium|Lucas Oil Stadium|Allegiant Stadium|Ford Field|U\.S\. Bank Stadium|Caesars/i;
function todSet(q,ot){const t=curIndoor||kickSlot==='night'?'night':kickSlot==='noon'?'day':kickSlot==='night'?'night':ot||q>=4?'dusk':q===3?'gold':'day';if(t===todNow)return;const was=todNow;todNow=t;F.setTime(t);
 if(was&&t==='dusk'&&!hush()){const c=document.createElement('div');c.className='mochip';c.style.background='#3a2a5a';c.textContent='Sun is down · lights on';$('stage').appendChild(c);setTimeout(()=>c.remove(),2600)}}
/* broadcast open: "Welcome to ..." over the field, and the PA announcer says it */
function welcome(v,opt){const el=document.createElement('div');el.className='venue';el.setAttribute('role','button');el.setAttribute('aria-label','Skip the stadium intro');el.tabIndex=0;el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();done()}});
 /* the game starts when the card is done (or tapped), so it never covers a live play */
 /* three beats: the stadium shot, the home team running out of the tunnel, the coin toss. A tap skips straight to kickoff */
 let beat=0;const done=()=>{if(!el.isConnected)return;clearTimeout(timer);el.remove();const ct=document.querySelector('#stage .ctoss');if(ct)ct.remove();next()};
 const go=()=>{if(!el.isConnected)return;clearTimeout(timer);beat++;
  if(beat===1&&!watchFast){el.classList.add('ro');el.innerHTML=`<small>Here they come</small><b>${esc(opt.H.n)} ${esc(opt.H.m)}</b>`;try{F.runOut(info(),2.8);SFX.crowd&&SFX.crowd(1.2)}catch(e){}timer=setTimeout(go,2800)}
  else if(beat===2&&!watchFast){el.style.display='none';const g=E.g,rec=g.first,wn=1-rec,T=i=>g.T[i].t;
   const c=document.createElement('div');c.className='ctoss';c.style.setProperty('--c1',T(wn).c);c.style.setProperty('--c2',T(rec).c);
   c.innerHTML=`<div class="coin"><i></i></div><b>${esc(T(wn).n)} wins the toss</b><small>and defers. ${esc(T(rec).n)} will receive.</small>`;c.addEventListener('click',e=>{e.stopPropagation();done()});$('stage').appendChild(c);timer=setTimeout(done,2000)}
  else done()};
 el.addEventListener('click',e=>{e.stopPropagation();done()});$('call').innerHTML='';acts('');try{F.standsShot(info(),2.6);SFX.band&&SFX.band(.5)}catch(e){}timer=setTimeout(go,2600);
 el.innerHTML=`<small>${v.neutral?'Live from':'Welcome to'}</small><b>${esc(v.n)}</b><span>${[v.nick?`“${esc(v.nick)}”`:'',v.sub?esc(v.sub):'',v.cap?`Capacity ${v.cap.toLocaleString('en-US')}`:'',`Kickoff ${{noon:'12:00',late:'3:30',night:'7:30'}[kickSlot]} PM`,uniStyle?`${esc(opt.H.m)} in ${{black:'blackout',rush:'color rush',throw:'throwback'}[uniStyle]} uniforms`:''].filter(Boolean).join(' · ')}</span>`;
 $('stage').appendChild(el);welcomeSay(v,opt)}
function welcomeSay(v,opt){const vn=/ Bowl$|dome$/i.test(v.n)?'the '+v.n:v.n;
 setTimeout(()=>cfg.screen==='game'&&(v.neutral||!noPA(opt.H))&&SFX.speak(v.neutral?`Welcome to ${vn}!`:`Welcome to ${vn}${v.nick?`, ${v.nick}`:''}! Here come the ${opt.H.m}!`,'pa',welcomeClip(v,opt)),600)}
/* the recorded clips this game can use: every play-by-play call, plus the home team's stadium lines */
const siteId=n=>'pa/site-'+String(n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const welcomeClip=(v,opt)=>v.neutral?siteId(v.n):'pa/'+opt.H.id+'-w';
function voiceLoad(v,opt){try{SFX.preload([...F.airSet(),...(v.neutral||!opt.H.cu?[welcomeClip(v,opt)]:[]),
 ...(v.neutral||opt.H.cu?[]:['-td','-fd'].map(x=>'pa/'+opt.H.id+x)),'pa/gen-3d','pa/gen-fg'])}catch(e){}}
/* the PA announcer: the home team's first downs and scores, and a loud third down for the home defense */
const one=m=>/ies$/.test(m)?m.replace(/ies$/,'y'):/[^s]s$/.test(m)?m.slice(0,-1):m;
/* a made-up school has no recorded stadium lines, and the phone's own voice would stick out: the crowd carries it */
const noPA=t=>t.cu&&SFX.vmode==='rec';
function paTick(){const g=E.g;if(!g||watchFast||!curV)return;const H=g.T[1],hm=H.t;
 for(;paSeen<g.log.length;paSeen++){const l=g.log[paSeen];
  if(l.kind==='td'&&/^TOUCHDOWN/.test(l.text)&&l.team===1&&!noPA(hm))SFX.speak(`Touchdown, ${hm.m}!`,'pa','pa/'+hm.id+'-td');
  else if(l.kind==='fg'&&l.team===1)SFX.speak(`The kick is good! ${hm.ab} ${H.pts}, ${g.T[0].t.ab} ${g.T[0].pts}.`,'pa','pa/gen-fg')}
 /* the PA calls the home team's big conversions (3rd and 4th down); the play-by-play voice already says ordinary first downs */
 if(!curV.neutral&&!noPA(hm)&&H.fd>paFd[1]&&paPrev&&paPrev.poss===1&&paPrev.down>=3&&!g.over)SFX.speak(`That's another ${one(hm.m)}... first down!`,'pa','pa/'+hm.id+'-fd');
 paFd=[g.T[0].fd,H.fd];paPrev={down:g.down,poss:g.poss};
 if(!curV.neutral&&g.poss===0&&g.down===3&&!g.kick&&!g.over&&g.c3k!==g.ball+':'+g.togo){g.c3k=g.ball+':'+g.togo;F.rockCrowd(3);try{SFX.roar(.5)}catch(e){}if(Math.random()<.4)SFX.speak('Third down! Make some noise!','pa','pa/gen-3d')}}
/* the announcer talks about the game between plays: who's leading, the big third down, a comeback, an upset, the finish.
   Big moments always get a line; the small stuff waits its turn so he doesn't talk over everything */
let air=null,airT=0;
function airReset(){clearTimeout(airT);air={seen:0,L:null,def:[0,0],said:{},last:-9,cmp:[0,0],att:[0,0],hot:0,hotT:-1,pl:0,key:''}}
function airSay(k,ms,only){clearTimeout(airT);const g=E.g,t0=Date.now();
 const go=()=>{if(E.g!==g||cfg.screen!=='game'||watchFast||F.phase==='live'&&!g.over)return;if(SFX.busy&&SFX.busy()){if(Date.now()-t0<7000)airT=setTimeout(go,300);return}F.callOut(k,only)};airT=setTimeout(go,ms==null?700:ms)}
function airTick(){const g=E.g,c=air;if(!g||!c||cur&&cur.prac)return;
 const [A,H]=g.T,N=g.log.slice(c.seen),d=H.pts-A.pts,ab=Math.abs(d),L=Math.sign(d),was=c.L,lead=d>0?1:0,late=!g.ot&&g.q===4,rate=i=>g.T[i].t.o+g.T[i].t.d,dog=rate(1)-rate(0)>=14?0:rate(0)-rate(1)>=14?1:-1;
 c.seen=g.log.length;const once=k=>!c.said[k]&&(c.said[k]=1),Q=[],add=(p,k,only)=>Q.push([p,k,only]);
 for(const i of [0,1])c.def[i]=Math.max(c.def[i],g.T[1-i].pts-g.T[i].pts);
 if(L)c.L=L;
 if(watchFast){c.pts=A.pts+H.pts;c.pl+=N.length;for(const i of [0,1]){c.att[i]=g.T[i].att;c.cmp[i]=g.T[i].cmp}c.hot=0;return}/* skipped ahead: keep up, say nothing */
 if(g.over){if(once('over')&&!cur.chal){const w=lead;airSay(w===dog?'winup':c.def[w]>=14?'winback':ab<=7?'winclose':ab>=28?'winbig':'win',900,ab>10&&ab<28?[0,1]:null)}return}
 const txt=N.map(l=>l.text).join(' ');
 if(g.ot){if(once('ot'))add(9,'ot')}
 /* scores */
 if(N.some(l=>l.kind==='td'||l.kind==='fg')||c.pts!==A.pts+H.pts&&c.pts!=null){
  if(ab===0&&A.pts)add(8,'tie');else if(was&&L&&was!==L)add(8,'lead');
  else{const b=c.def[0]>=14&&d>0&&ab<=8?0:c.def[1]>=14&&d<0&&ab<=8?1:-1;if(b>=0&&g.q>=3&&once('back'+b))add(7.5,'back')}
  if(ab>=24&&g.q>=2&&once('run'))add(6,'run')}
 c.pts=A.pts+H.pts;
 if(/BLOCKED/.test(txt))add(7,'block');else if(/field goal is NO GOOD/.test(txt))add(7,'fbad');else if(N.some(l=>l.kind==='fg'&&(l.team===0||curV&&curV.neutral)))add(6.5,'fgood');
 if(/Turnover on downs/.test(txt))add(7,'stop');
 if(/ punts /.test(txt)){let n=0;for(let i=g.log.length-1;i>=0;i--){const l=g.log[i];if(/ punts /.test(l.text))continue;if(!/^(1st|2nd|3rd) & /.test(l.text))break;n++}if(n<=3&&Math.random()<.5)add(4,'threeout')}
 /* big plays */
 {const m=/ (?:runs|carries) for (\d+) yards/.exec(txt),p=!m&&/(?:complete to|fires to|throws to|hits|finds) .*?for (\d+) yards/.exec(txt);if(m&&+m[1]>=20)add(5,'bigrun');else if(p&&+p[1]>=25)add(5,'bigpass')}
 /* a quarterback on a roll, or on his back */
 for(const i of [0,1]){const T=g.T[i],a=T.att-c.att[i],k=T.cmp-c.cmp[i];c.att[i]=T.att;c.cmp[i]=T.cmp;if(a>0){if(c.hotT!==i){c.hotT=i;c.hot=0}c.hot=k>=a?c.hot+k:0;if(c.hot>=6&&once('hot'+i))add(4.5,'hot')}
  if(T.sk>=3&&once('press'+i))add(4.5,'press')}
 if(g.q===3&&once('half'))add(9,'half');else if(g.q===3&&c.said.half&&!g.kick&&once('thirdq'))add(3,'thirdq');
 if(late&&!g.kick&&!g.conv){if(g.clock<=120&&ab<=8&&once('two'))add(6,'two');else if(g.clock<=420&&g.clock>120&&ab<=8&&once('close'))add(5.5,'close');
  if(dog>=0&&(lead===dog&&ab||ab<=3)&&once('upset'))add(5.8,'upset')}
 /* what's coming up */
 if(!g.kick&&!g.conv&&g.drive){const kd=[g.drive.team,g.drive.start,g.drive.q,g.drive.clock].join(),key=kd+g.down+g.ball;if(key!==c.key){c.key=key;
  if(g.ball>=97&&g.down===1)add(4.2,'goal',g.ball>=99?null:[0,2]);else if(g.ball>=80&&c.red!==kd){c.red=kd;add(3.5,'red')}
  else if(g.down===3&&g.togo>=8&&Math.random()<.45)add(3.2,'third')}}
 const sit=E.sitting&&E.sitting();if(sit&&sit.l>.5&&g.q>=2&&g.poss===g.user&&once('mix'))add(3.4,'mix');
 if(g.q<=2&&c.pl>6){if(g.wx==='rain'&&once('wx'))add(3,'rain',todN()?null:[0]);else if(g.wx==='snow'&&once('wx'))add(3,'snow')}
 c.pl+=N.length;
 if(!c.on){c.on=1;c.last=c.pl;if(g.q===1&&!cur.chal){airSay(World.rivalry(A.t.id,H.t.id)?'riv':'open',1500);return}}
 if(!Q.length)return;Q.sort((a,b)=>b[0]-a[0]);const q=Q[0];if(q[0]<5&&c.pl-c.last<4)return;c.last=c.pl;airSay(q[1],q[0]>=7?500:800,q[2])}
const todN=()=>F.tod()==='night';
/* halftime: the score, the numbers, and what's working, before the second half kicks off */
const venueName=()=>{try{const v=venueFor(cur);return v&&v.n||''}catch(e){return ''}};
/* halftime adjustments: pick one or two units to play above themselves in the second half. The other team fixes something too */
function adjBox(){const g=E.g,N=E.halfNotes(),max=g.rtg?1:2,ks=Object.keys(E.ADJ).filter(k=>!g.rtg||E.ADJ[k].s==='o').sort((a,b)=>N[b][0]-N[a][0]),top=ks.slice(0,max);
 return {max,html:`<div class="hadj"><h3>${max>1?'Pick two adjustments':'Pick an adjustment'}</h3><div class="hag">${ks.map(k=>`<button data-adj="${k}" aria-pressed="false"><b>${E.ADJ[k].n}</b><small>${N[k][1]}${top.includes(k)?'. Your staff likes this one':''}</small></button>`).join('')}</div><p class="hopp">${g.oadjT||(g.oadjT=E.oppAdjust())}</p></div>`,
  bind(root){const on=[];root.addEventListener('click',e=>{const b=e.target.closest('[data-adj]');if(!b)return;const k=b.dataset.adj,i=on.indexOf(k);if(i>=0)on.splice(i,1);else{on.push(k);if(on.length>max)on.shift()}for(const x of root.querySelectorAll('[data-adj]'))x.setAttribute('aria-pressed',String(on.includes(x.dataset.adj)))});return ()=>E.adjust(g.user,on)}}}
function halftime(){const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),g=E.g,u=g.user,me=g.T[u],op=g.T[1-u],yd=t=>t.py+t.ry,ypc=t=>t.car?(t.ry/t.car).toFixed(1):'0.0';
 const keys=[],adj=adjBox();let fix=()=>{};
 if(me.to>op.to)keys.push(`Turnovers are hurting you (${me.to} to ${op.to}). Take care of the ball.`);else if(op.to>me.to)keys.push(`You're winning the turnover battle ${op.to} to ${me.to}.`);
 keys.push(me.car&&me.ry/me.car>=5?`The run game is working: ${ypc(me)} a carry. Keep leaning on it.`:me.car>=6&&me.ry/me.car<3?`The run is stalling (${ypc(me)} a carry). Throw to set it up.`:`You're throwing ${me.cmp} of ${me.att} for ${me.py} yards.`);
 keys.push(op.py>op.ry*1.6&&op.py>120?`They're beating you through the air (${op.py} passing yards). Try more Zone or Prevent.`:op.ry>100?`They're running on you (${op.ry} yards). Call Stop the run.`:`Your defense is holding them to ${yd(op)} yards.`);
 if(newLook()&&window.Drive){const n=x=>typeof x==='number'?x:0,bar=(l,f,plain)=>{const p=f(g.T[0]),q=f(g.T[1]),w=n(p)+n(q)?Math.round(n(p)/(n(p)+n(q))*100):50;return `<div class="htr"><b>${p}</b><span>${l}</span><b>${q}</b>${plain?'':`<i style="--w:${w}%"></i>`}</div>`};
  const hm=g.T[1].t;Drive.stage({k:'half',wide:1,c:hm.c,tl:'Halftime',tr:venueName(),head:`<div class="hts">${g.T.map((T,i)=>`<div>${F.helmet(T.t.id,i?-1:1,'thm')}<b data-fit="20">${esc(T.t.n)}</b><strong>${T.pts}</strong></div>`).join('')}</div>`,
   body:`<div>${lineScore(g,2)}<div class="htg" style="--ca:${g.T[0].t.c};--cb:${hm.c}"><div class="htr nm"><b>${esc(g.T[0].t.ab)}</b><span></span><b>${esc(hm.ab)}</b></div>${bar('Total yards',yd)}${bar('Passing',t=>t.py)}${bar('Rushing',t=>t.ry)}${bar('First downs',t=>t.fd)}${bar('Turnovers',t=>t.to,1)}</div></div><div>${leaders(g)}<div class="htk"><h3>In the locker room</h3>${keys.map(k=>`<p>${k}</p>`).join('')}</div></div>${adj.html}`,go:'Second half',then:()=>{fix();next()}});fix=adj.bind(document.querySelector('.tkz.half'));
  try{SFX.roar&&SFX.roar(.6);SFX.band&&SFX.band(1.2)}catch(e){}return}
 const row=(l,f)=>`<div class="hr"><b>${f(g.T[0])}</b><span>${l}</span><b>${f(g.T[1])}</b></div>`;
 const el=document.createElement('div');el.className='moment half';el.style.setProperty('--mc',me.t.c);
 el.innerHTML=`<div class="mbox"><small>Halftime</small><b>${esc(g.T[0].t.ab)} ${g.T[0].pts} · ${esc(g.T[1].t.ab)} ${g.T[1].pts}</b>
  ${lineScore(g,2)}<div class="hgrid">${row('Total yards',yd)}${row('Passing',t=>t.py)}${row('Rushing',t=>t.ry)}${row('Turnovers',t=>t.to)}${row('First downs',t=>t.fd)}</div>
  ${leaders(g)}<div class="hkeys">${keys.map(k=>`<p>${k}</p>`).join('')}</div>${adj.html}<button class="hgo">Second half</button></div>`;
 fix=adj.bind(el);el.querySelector('.hgo').onclick=()=>{el.remove();fix();next()};document.body.appendChild(el);try{SFX.roar&&SFX.roar(.6);SFX.band&&SFX.band(1.2)}catch(e){}}
/* road to glory: a call the coach makes for you, shown for a beat and then played */
function coachStep(msg,run){$('call').innerHTML=`<p class="cpu">${msg}</p>`;acts('');if(!E.g.kick)F.idle(info());
 timer=setTimeout(()=>{run();F.clear();next()},watchFast?0:1300)}
/* road to glory backup: you start on the sideline; the game sims until the coach calls your number (injury or garbage time) */
function sideline(){const g=E.g,b=cur.bench;let n=0;
 while(!g.over&&!g.rtgIn&&n++<5000){E.step();Season.rtgBench(g,b.side,b.r)}
 if(!g.rtgIn)return final();
 g.user=b.side;g.half=true;if(quick)Quick.begin();$('game').style.setProperty('--tm',g.T[b.side].t.c);render();
 const me=g.T[b.side],op=g.T[1-b.side],qn=['','1st','2nd','3rd','4th'][g.q]||'OT',mm=Math.floor(g.clock/60),ss=String(Math.floor(g.clock%60)).padStart(2,'0');
 if(newLook()&&window.Drive){Drive.stage({k:'half',c:me.t.c,tl:`${qn==='OT'?'Overtime':qn+' quarter'}, ${mm}:${ss}`,tr:venueName(),head:`<div class="tkn"><b data-fit="34">You're in</b></div><div class="tkm">${F.helmet(me.t.id,1,'thm')}</div>`,
  body:`<p>${g.rtgIn==='inj'?`${esc(me.t.n)}'s starter is hurt. Coach points at you.`:"It's garbage time. Coach gives you the rest of the game."}</p><div class="tkg"><div>${esc(me.t.ab)}<b>${me.pts}</b></div><div>${esc(op.t.ab)}<b>${op.pts}</b></div></div>`,go:'Take the field',then:()=>next()});try{SFX.roar&&SFX.roar(1)}catch(e){}return}
 const el=document.createElement('div');el.className='moment half';el.style.setProperty('--mc',me.t.c);
 el.innerHTML=`<div class="mbox"><small>${qn} quarter · ${mm}:${ss}</small><b>You're in</b><p>${g.rtgIn==='inj'?`${esc(me.t.ab)}'s starter is hurt. Coach points at you.`:"It's garbage time. Coach gives you the rest of the game."}</p><p>${esc(me.t.ab)} ${me.pts} · ${esc(op.t.ab)} ${op.pts}</p><button>Take the field</button></div>`;
 el.querySelector('button').onclick=()=>{el.remove();next()};document.body.appendChild(el);try{SFX.roar&&SFX.roar(1)}catch(e){}}
function next(){
 clearTimeout(timer);dWait=null;if(cur&&cur.prac)return pracNext();
 const g=E.g;if(quick&&Quick.show(next))return;render();if(g.wx!==curWx){curWx=g.wx;F.setWeather(curWx,!!g.cold)}
 if(g.pend){if(!watchFast)return flagAsk();E.answer()}
 if(g.over)return final();
 if(cur&&cur.bench&&!g.rtgIn)return sideline();
 if(g.q===3&&!g.half&&g.user!==null&&!watchFast){g.half=true;return halftime()}
 if(quick&&g.user!==null)return Quick.turn();
 /* road to glory: you're the quarterback, so the head coach makes the kicking calls */
 if(g.rtg&&!watchFast){
  if(E.userConv())return coachStep('Touchdown! The coach sends out the kicking unit.',()=>E.step());
  if(E.userKick())return coachStep('Your team kicks off.',()=>E.step());
  if(E.userTurn()&&g.down===4){const k=[g.q,g.clock,g.ball,g.togo].join(':');if(g.c4k!==k){g.c4k=k;g.c4=E.fourthCall()}
   if(g.c4!=='go')return coachStep({fg:`4th and ${g.togo}. The coach sends out the field goal unit.`,punt:`4th and ${g.togo}. The coach sends out the punt team.`,fakefg:'4th down. The field goal unit trots out...',fakep:'4th down. The punt team trots out...'}[g.c4],()=>E.doFourth(g.c4))}}
 if(E.userConv()){$('call').innerHTML='<p class="cpu">Touchdown! Kick the extra point or go for two?</p>';
  acts(`<button class="go" id="aXP">Kick the PAT</button><button id="a2pt">Go for 2</button>`);
  $('aXP').onclick=()=>{E.convert(false);next()};$('a2pt').onclick=()=>{E.convert(true);next()};return}
 if(E.userKick()&&!watchFast){$('call').innerHTML='<p class="cpu">Your kickoff.</p>';
  acts(`<button class="go" id="aDeep">Kick deep</button><button id="aOn">Onside kick</button>`);
  $('aDeep').onclick=()=>{E.kickoff(false);next()};$('aOn').onclick=()=>{E.kickoff(true);next()};return}
 if(g.pendRet&&!watchFast){startRet();return}
 if(E.userTurn()){
  const rd=F.setup(info());chosen=null;callSheet(rd);return;
 }
 if(!watchFast&&!g.rtg&&E.blockChance()&&g.c4s!==g.c4x.k)return theirKick(E.blockChance());
 /* your defense: the other team's normal snaps play out on the field, with your call setting the coverage */
 if(PREF.wd&&!watchFast&&!g.rtg&&E.cpuScrimmage())return watchD();
 if(g.user===null)$('call').innerHTML=`<p class="cpu">Watching the sim.</p>`;else if(g.ot>=3&&g.poss===g.user)$('call').innerHTML=`<p class="cpu">Two-point shootout: your offense goes for two.</p>`;else if(!g.kick)defSheet();else $('call').innerHTML='';
 if(!g.kick)F.idle(info());
 const fast=watchFast,d=fast?0:g.kick?550:(g.user===null?800:g.rtg?380:750),wait=!fast&&!g.rtg&&E.cpuScrimmage();
 acts((wait?'<div class="hint">Pick a formation, then your call to snap the ball</div>':'')+(g.user===null?`<button id="aSkip">${fast?'Simming…':'Sim to the end'}</button>`:`<button id="aSkip">${fast?'Simming…':'Skip to my ball'}</button>`)+toBtn());
 $('aSkip').onclick=()=>{watchFast=true;next()};bindTO();
 if(wait){dWait=()=>{if(E.g===g&&E.cpuScrimmage()){E.step();E.noteD(g.dcall)}next()};return}
 timer=setTimeout(()=>{
  if(watchFast){let n=0;while(!E.g.over&&!E.userTurn()&&n++<3000)E.step();watchFast=false}else E.step();
  next();
 },d);
}

/* their snap on the field: your call sets the coverage, and you can take over a defender */
function watchD(){const g=E.g,pr=cur&&cur.prac?prac:null;defSheet();const inf=info();inf.dcall=g.dcall;inf.dform=g.dform;inf.pers=E.persNow();if(pr&&pr.want!=='mix')inf.want=pr.want;wdInf=inf;F.setup(inf);
 const on=F.ctlOn();
 acts(`<div class="hint">${on?`You're the ${CTLN[PREF.dctl]} (blue ring). ${ph('Tap another defender to be him','Switch as soon as the ball is snapped')}. Your call snaps the ball`:'Pick a formation, then your call to snap the ball'}</div>${pr?'':'<button id="aSkip">Skip to my ball</button>'}<button id="aCtl" aria-pressed="${on}">${on?'Just watch':'Play defense'}</button>`+(pr?'':toBtn()+quickBtn()));bindQuick();
 if($('aSkip'))$('aSkip').onclick=()=>{watchFast=true;F.clear();next()};bindTO();
 $('aCtl').onclick=()=>{PREF.dctl=on?'off':'LB';if(!on)PREF.wd=true;savePref();F.setCtl(PREF.dctl);$('call').innerHTML='';watchD()};
 if(on)setTimeout(()=>tip(ph('dctl','dctlP')),300);
 const go=()=>{if(document.querySelector('#stage .tip')){timer=setTimeout(go,400);return}if(E.g===g&&(pr||E.cpuScrimmage())){if(inf.dcall!==g.dcall||inf.dform!==g.dform){inf.dcall=g.dcall;inf.dform=g.dform;F.setup(inf)}wdInf=null;F.cpuRun()}};dWait=go}

/* ---------- practice field: any play against any defense, no clock, nothing saved ---------- */
let prac=null;
const PSPOT=[[25,'Own 25'],[50,'Midfield'],[80,'Their 20'],[96,'Goal line']],PLV=['Freshman','Varsity','All-American','Heisman'];
function startPractice(){const W=exWorld(),me=cfg.side===0?cfg.a:cfg.h;prac=Object.assign({side:'o',spot:25,form:'mix',cov:'mix',want:'mix',open:!matchMedia('(max-width:599px)').matches,last:null},prac||{},{t:me,n:0,yds:0,cmp:0,att:0,big:0});
 let op=cfg.side===0?cfg.h:cfg.a;if(op===me)op=E.TEAMS.find(t=>t.id!==me).id;
 startGame({A:Season.team(W,op),H:Season.team(W,me),user:1,qlen:300,diff:cfg.diff,wx:'clear',prac:true})}
const any=o=>{const k=Object.keys(o);return k[Math.floor(Math.random()*k.length)]};
function pracNext(){const g=E.g,p=prac;g.kick=false;g.poss=p.side==='o'?1:0;g.ball=p.spot;g.down=1;g.togo=Math.min(10,100-p.spot);g.en=null;g.pers=g.persK=null;lastPoss=g.poss;F.newGame();chosen=null;render();$('bQ').textContent='Practice';$('bC').textContent='';
 if(p.side==='d'){$('call').innerHTML='';return watchD()}
 const inf=info();inf.dform=p.form==='mix'?any(E.DF):p.form;inf.pcov=p.cov==='mix'?any(E.DC):p.cov;callSheet(F.setup(inf))}
function pracDone(r){const p=prac,g=E.g,y=r.y||0;p.n++;if(/pass|inc|int/.test(r.kind))p.att++;if(r.kind==='pass')p.cmp++;if(r.kind!=='int'&&r.kind!=='fumble')p.yds+=y;
 g.log.push({text:r.text,kind:r.kind==='int'||r.kind==='fumble'?'to':'',q:1,ot:0,clock:0,team:g.poss});next()}
const pracTally=p=>p.n?`${p.n} play${p.n>1?'s':''}, ${(p.yds/p.n).toFixed(1)} yards each${p.att?`, ${p.cmp} of ${p.att} passing`:''}`:'No clock, nothing saved';
/* the practice settings sit on top of the normal play sheet (or the defense sheet) */
function pracDress(){const p=prac,c=$('call'),op=(L,v)=>L.map(([k,n])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`).join(''),
  sel=(k,l,L)=>`<label>${l}<select data-pr="${k}" aria-label="${l}">${op(L,p[k])}</select></label>`,D=p.side==='d',
  L=[['mix','Mix it up'],...Object.entries(E.DF).map(([k,v])=>[k,v.n])],V=[['mix','Mix it up'],...Object.entries(E.DC).map(([k,v])=>[k,v.n])];
 const el=document.createElement('div');el.className='sec prc';
 el.innerHTML=`<div class="sh k">Practice<span>${pracTally(p)}</span></div><div class="prefs"><button data-ps="o" aria-pressed="${!D}">Offense</button><button data-ps="d" aria-pressed="${D}">Defense</button><button data-ps="set" aria-expanded="${p.open}">${p.open?'Hide setup':'Setup'}</button></div>`+
  (p.open?`<div class="prg">${D?sel('want','Their play',[['mix','Mix it up'],['run','Run'],['pass','Pass']]):sel('form','Their formation',L)+sel('cov','Their coverage',V)}${sel('spot','Ball on',PSPOT)}<label>Level<select data-pr="lv" aria-label="Level">${op(PLV.map((n,i)=>[i,n]),cfg.diff)}</select></label><label>Your team<select data-pr="t" aria-label="Your team">${opts}</select></label></div>`:'');
 c.prepend(el);const t=el.querySelector('[data-pr=t]');if(t)t.value=p.t;
 el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-ps]');if(!b)return;const k=b.dataset.ps;if(k==='set')p.open=!p.open;else{if(p.side===k)return;p.side=k;p.last=null;p.n=p.yds=p.att=p.cmp=0}next()});
 el.addEventListener('change',e=>{const k=e.target.dataset.pr,v=e.target.value;if(!k)return;e.stopPropagation();
  if(k==='t'){if(cfg.side===0)cfg.a=v;else cfg.h=v;if(cfg.a===cfg.h){const o=v==='uga'?'ala':'uga';if(cfg.side===0)cfg.h=o;else cfg.a=o}return startPractice()}
  if(k==='lv'){cfg.diff=+v;F.setDiff(cfg.diff)}else p[k]=k==='spot'?+v:v;next()});
 if(!D){const l=p.last&&F.PLAYS.find(q=>q.id===p.last);acts(`<div class="hint hcall">Call a play</div>`+(l?`<button class="go" id="aAgain">Again: ${esc(l.n)}</button>`:''));if(l)$('aAgain').onclick=()=>pick(l,pracRd)}}
let pracRd=null;

/* clock management: kneel, spike and hurry-up late in each half */
function clockBtns(){const g=E.g;if(g.ot)return '';const late=(g.q===2||g.q===4)&&g.clock<=300;
 /* hurry-up (no huddle) works any time, as a tempo offense; kneel and spike only late in a half */
 if(!late)return `<button id="aHurry" aria-pressed="${!!g.hurry}">No huddle: ${g.hurry?'on':'off'}</button>`;
 return `<button id="aKneel">Kneel</button>${g.down<4?'<button id="aSpike">Spike</button>':''}<button id="aHurry" aria-pressed="${!!g.hurry}">No huddle: ${g.hurry?'on':'off'}</button>`}
function bindClock(){const k=$('aKneel'),sp=$('aSpike'),h=$('aHurry');
 if(k)k.onclick=()=>{chosen=null;F.setPlay({k:'none'});E.kneel();F.clear();next()};
 if(sp)sp.onclick=()=>{chosen=null;F.setPlay({k:'none'});E.spike();F.clear();next()};
 if(h)h.onclick=()=>{E.g.hurry=!E.g.hurry;h.textContent=`No huddle: ${E.g.hurry?'on':'off'}`;h.setAttribute('aria-pressed',String(E.g.hurry))}}
/* timeouts: late in each half, stop the clock */
function toBtn(){const g=E.g;return g.user!==null&&!g.ot&&g.tos[g.user]>0&&!g.kick?`<button id="aTO">Timeout · ${g.tos[g.user]}</button>`:''}
function bindTO(){const b=$('aTO');if(b)b.onclick=()=>{if(E.timeout(E.g.user)){SFX.whistle&&SFX.whistle();render();b.remove()}}}
/* ---------- play calling ---------- */
function art(pl){
 const MID=26.665,dots=F.OFF.map(([p,x,y])=>`<circle cx="${x.toFixed(1)}" cy="${(23-y).toFixed(1)}" r="1.1"/>`).join('');
 let paths='';
 if(pl.k==='pass'){for(const pos of F.ELIG){const o=F.OFF.find(q=>q[0]===pos),x0=o[1],y0=o[2],rt=F.RT[pl.r[pos]],sg=x0<MID?1:-1;
   if(!rt){paths+=`<path class="blk" d="M${x0.toFixed(1)} ${(23-y0).toFixed(1)}v-2.2"/>`;continue}
   let d=`M${x0.toFixed(1)} ${(23-y0).toFixed(1)}`;for(const w of rt){const y=Math.min(w[1],21),x=E.clamp(x0+w[0]*sg*(w[1]>21?21/w[1]:1),.8,52.5);d+=` L${x.toFixed(1)} ${(23-y0-y).toFixed(1)}`;if(w[1]>21)break}
   paths+=`<path d="${d}"/>`}}
 else{const o=F.OFF.find(q=>q[0]===(pl.k==='qbrun'?'QB':'RB')),hx=pl.hole<0?MID:MID+pl.hole;paths=`<path d="M${o[1].toFixed(1)} ${(23-o[2]).toFixed(1)} L${hx.toFixed(1)} 22 L${hx.toFixed(1)} 13"/>`}
 return `<svg viewBox="0 0 54 30" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path class="los" d="M0 23H54"/>${paths}${dots}</svg>`;
}
const GROUPS=[['quick','Quick game','y',['slants','mesh','smash','bubble','hot','screen','stick','curlflat']],['drop','Dropback','b',['dagger','flood','fade','outs']],['shot','Shots','r',['verts','posts']],['pa','Play action and RPO','g',['pa','rpo','boot','pashot']],['run','Runs','o',['iz','oz','toss','power','counter','draw','keep','qbpower','sneak']],['trick','Trick plays','r',['flea','hbpass','hooklat','reverse']]];
/* the defense remembers what you've been calling: say so on the card before he picks it again */
/* your playbook first, then everything else you can call. Plays that belong to another kind of offense aren't on the sheet */
const sheetGroups=()=>{const B=myBook();return [['book',`Your playbook: ${B.n}`,'y',B.sig],...GROUPS.map(([k,n,c,ids])=>[k,n,c,ids.filter(x=>!B.sig.includes(x))])].filter(g=>g[3].length)};
const famTxt=pl=>{const f=F.famOf(pl.id),q=cur&&cur.prac?0:E.sitOn(pl);if(q>=.2)return '<small class="fam f2">They\'re sitting on it</small>';if(q<0)return '<small class="fam ans">Good answer</small>';return f>=.6?'<small class="fam f2">They know it</small>':f>=.25?'<small class="fam">Seen it lately</small>':''};
/* the coaching battle: what each side has noticed, in one line */
const sitTxt=()=>{const s=cur&&cur.prac?null:E.sitting();return s?`<p class="sitb"><b>They're sitting on your ${s.n}.</b> ${s.t}.</p>`:''};
const wiseTxt=()=>{const w=cur&&cur.prac?null:E.wise();return w?`<p class="sitb"><b>They've seen a lot of your ${w.n}.</b> ${w.t}. Show them something else.</p>`:''};
function callSheet(rd){
 document.body.classList.remove('inplay');
 setTimeout(()=>tip('call'),300);
 setTimeout(()=>{if(F.hasReplay()&&$('call')&&!$('rpBtn')){const b=document.createElement('button');b.id='rpBtn';b.className='rpb';b.textContent='▶ Watch the replay';b.onclick=()=>{b.remove();F.replay()};$('call').prepend(b)}},0);
 const g=E.g,fg=117-g.ball,pct=Math.round(E.fgPct(fg)*100),fourth=g.down===4;
 const b=pl=>`<button data-p="${pl.id}">${art(pl)}<span>${esc(pl.n)}</span>${famTxt(pl)}</button>`;
 const spec=g.rtg?(fourth?`<div class="sec"><div class="sh gr">4th down</div><p class="cpu" style="margin:6px 0">Coach keeps the offense on the field. Go get it.</p></div>`:''):(fourth||(g.down===3&&fg<=45))?`<div class="sec"><div class="sh gr">${fourth?'4th down':'Special teams'}</div><div class="pb">${fg<=60?`<button class="sp" data-s="fg"><span>Field goal</span><small>${fg} yds · ${pct}%</small></button>`:''}${fourth&&!g.ot?`<button class="sp" data-s="punt"><span>Punt</span><small>Flip the field</small></button><button class="sp" data-s="fakep"><span>Fake punt</span><small>Total gamble</small></button>`:''}${fourth&&!g.ot&&fg<=55?`<button class="sp" data-s="fakefg"><span>Fake field goal</span><small>Total gamble</small></button>`:''}</div></div>`:'';
 $('call').innerHTML=`<div class="read"><span>Coverage look</span><b>${esc(rd.shellTxt)}</b></div>${sitTxt()}`+(fourth?spec:'')+
  sheetGroups().map(([k,n,c,ids])=>`<div class="sec"><div class="sh ${c}"${k==='book'?` data-book style="--tc:${g.T[g.user].t.c}"`:''}>${n}</div><div class="pb">${ids.map(id=>b(F.PLAYS.find(p=>p.id===id))).join('')}</div></div>`).join('')+(fourth?'':spec)+
  `<div class="prefs"><button data-fl="1" aria-pressed="${F.flipped()}">Flip plays: ${F.flipped()?'on':'off'}</button><button data-pa="1" aria-pressed="${PREF.aim}">Passing: ${PREF.aim?'aim it yourself':'tap a receiver (easier)'}</button></div>`;
 $('call').classList.toggle('flipd',F.flipped());
 $('call').onclick=e=>{const bt=e.target.closest('button');if(!bt||kicking)return;
  if(bt.dataset.fl){F.setFlip(!F.flipped());bt.setAttribute('aria-pressed',String(F.flipped()));bt.textContent=`Flip plays: ${F.flipped()?'on':'off'}`;$('call').classList.toggle('flipd',F.flipped());return}
  if(bt.dataset.pa){PREF.aim=!PREF.aim;savePref();F.setAim(PREF.aim);bt.setAttribute('aria-pressed',String(PREF.aim));bt.textContent=`Passing: ${PREF.aim?'aim it yourself':'tap a receiver (easier)'}`;return}
  if(bt.dataset.s==='fakep'||bt.dataset.s==='fakefg'){E.fake(bt.dataset.s==='fakep'?'punt':'fg');F.clear();return next()}
  if(bt.dataset.s==='punt'||bt.dataset.s==='fg')return myKick(bt.dataset.s);
  if(bt.dataset.p)pick(F.PLAYS.find(p=>p.id===bt.dataset.p),rd)};
 acts(`<div class="hint hcall">${coachDrive&&coachDrive===E.g.drive?'Coaching this drive: call a play':'Call a play'}</div>`+(coachDrive&&coachDrive===E.g.drive?`<button id="aPlay">Play it myself</button>`:'')+clockBtns()+toBtn()+quickBtn());bindTO();bindClock();bindQuick();
 if($('aPlay'))$('aPlay').onclick=()=>{coachDrive=null;callSheet(rd)};
 if(cur&&cur.prac){pracRd=rd;pracDress()}
 if(window.matchMedia('(max-width:599px)').matches)$('side').scrollTop=0;
}
const CTLN={LB:'linebacker',S:'safety',CB:'corner',DE:'edge rusher'};
/* their personnel and how your formation matches it */
let wdInf=null;
function persLine(){const g=E.g,p=E.persNow(),P=E.PERS[p],mu=E.matchup(g.dform,p);
 const t=mu.gap>1?'Mismatch: linebackers are covering their receivers':mu.gap>0?'A linebacker is on one of their receivers':mu.gap<-1?'Light box: they can run all over you':mu.gap<0?'Light box: watch the run':'Good match';
 return `They're in <b>${P.n}</b> (${P.d}) · <span class="${mu.gap>0||mu.gap<-1?'bad':mu.gap<0?'meh':'ok'}">${t}</span>`}
const DDESC={zone:'Keep it in front',man:'Tight, but risky',blitz:'Get home or get burned',run:'Load the box',prevent:'No deep shots'};
function defSheet(){
 document.body.classList.remove('inplay');$('call').classList.remove('flipd');
 if(E.g&&E.g.rtg){const g=E.g;g.dcall=['zone','zone','man','blitz','run'][Math.floor(Math.random()*5)];g.dform={heavy:'f43',base:'f43',spread:'nickel',empty:'dime'}[E.persNow()]||'nickel';$('call').innerHTML=`<p class="cpu">Your defense is on the field. You're up when you get the ball back.</p>`;return}
 if(E.g&&E.g.user!==null)setTimeout(()=>{if(dWait)tip('def')},300);
 const g=E.g,hd=$('call').querySelector('#defHd');
 if(hd){hd.textContent=`${E.off().t.ab} ball · ${E.ddText()}`;const pl=$('defPers');if(pl)pl.innerHTML=persLine()+wiseTxt();return}
 $('call').innerHTML=`<div class="sec"><div class="sh k">Defense<span id="defHd">${esc(E.off().t.ab)} ball · ${esc(E.ddText())}</span></div><div class="pers" id="defPers">${persLine()+wiseTxt()}</div><div class="pb df">${Object.entries(E.DF).map(([k,v])=>`<button data-f="${k}" class="${g.dform===k?'on':''}"><span>${v.n}</span><small>${v.d}</small></button>`).join('')}</div><div class="pb dc">${Object.entries(E.DC).map(([k,v])=>`<button data-d="${k}" class="${g.dcall===k?'on':''}"><span>${v.n}</span><small>${DDESC[k]}</small></button>`).join('')}</div>${g.user!==null?`<div class="prefs"><button data-p="pr" aria-pressed="${PREF.pr}">Play returns: ${PREF.pr?'on':'off'}</button><button data-p="wd" aria-pressed="${PREF.wd}">Watch your defense: ${PREF.wd?'on':'off'}</button>${PREF.wd?`<button data-c="1" aria-pressed="${PREF.dctl!=='off'}">Control: ${PREF.dctl==='off'?'off':CTLN[PREF.dctl]}</button>`:''}</div>`:''}</div>`;
 $('call').onclick=e=>{const pb=e.target.closest('button[data-p]');if(pb){PREF[pb.dataset.p]=!PREF[pb.dataset.p];savePref();E.setRetPlay(PREF.pr&&g.user!==null);$('call').innerHTML='';return defSheet()}
  if(e.target.closest('button[data-c]')){const o=['off','LB','S','CB','DE'];PREF.dctl=o[(o.indexOf(PREF.dctl)+1)%o.length];savePref();F.setCtl(PREF.dctl);$('call').innerHTML='';return dWait?watchD():defSheet()}
  const fb=e.target.closest('button[data-f]');if(fb){g.dform=fb.dataset.f;for(const x of $('call').querySelectorAll('[data-f]'))x.classList.toggle('on',x===fb);$('defPers').innerHTML=persLine()+wiseTxt();if(wdInf&&F.state&&F.state.phase==='pre'){wdInf.dform=g.dform;F.setup(wdInf)}return}
  const bt=e.target.closest('button[data-d]');if(!bt)return;g.dcall=bt.dataset.d;for(const x of $('call').querySelectorAll('[data-d]'))x.classList.toggle('on',x===bt);
  if(dWait){const f=dWait;dWait=null;f()}};
 if(cur&&cur.prac)pracDress();
}

/* ---------- playable returns ---------- */
function startRet(){const inf=E.retInfo();if(!inf)return next();
 F.ret(inf);const wd=F.retDir();$('call').innerHTML=`<p class="cpu">${inf.kind==='ko'?'Kickoff':'Punt'} return: ${esc(E.sh(inf.kr.name))}. ${wd?`Your wall is setting up on the ${wd>0?'right':'left'}: get behind it.`:'Your blockers form a wall across the field: find the crease.'}</p>`}
let kicking=false;
/* kicks happen on the field (kick.js). Settings can hand them to your kicker instead */
function kickScene(o){kicking=true;if(!o.rush)tip('kick');const game=E.g,g=game,o0=E.off().t,d0=E.def().t,home=g.T[1].t;acts('');$('call').innerHTML='';document.body.classList.add('inplay');F.setCover(0);
 const ro=E.roster(o0),K=ro[o.kind==='fg'?'K':'P'];
 return Kick.play(Object.assign({wind:g.wind||{mph:0,dir:1},home:home.c,away:g.T[0].t.c,day:F.tod?F.tod():'night',clutch:info().clutch,toGoal:100-g.ball,knum:K&&K.num,klk:K&&K.lk,kitK:F.kit(g.poss===1,o0,d0),kitD:F.kit(g.poss!==1,d0,o0)},o)).then(r=>{kicking=false;return E.g===game&&cfg.screen==='game'?r:new Promise(()=>{})})}
const puntMax=()=>54+(E.ovr(E.off().t,'P')-75)*.3+((E.WX[E.g.wx]||{}).punt||0);
function myKick(kind){const g=E.g,dist=117-g.ball;if(kind==='punt')airSay('punt',150);
 if(!PREF.kk){E.doFourth(kind);F.clear();return next()}
 return kickScene(kind==='fg'?{kind,dist,pct:E.fgPct(dist)+(g.wx==='wind'&&dist>39?.13:.05)}:{kind,dist:0,max:puntMax()}).then(r=>{
  if(r.block)E.blockKick(kind);else if(kind==='fg')E.userFG(!!r.made);else{const l=g.ball+r.dist;E.userPunt(!r.oob&&l>=94&&l<100&&Math.random()<.4?101-g.ball:r.dist,{oob:r.oob})}F.clear();next()})}
/* a flag that's yours to accept or decline: what happens either way, on two buttons */
function flagAsk(){const g=E.g,p=g.pend;if(!quick)F.idle(info());document.body.classList.remove('inplay');SFX.whistle&&SFX.whistle();
 const go=yes=>{E.answer(yes);if(quick)Quick.sync();paSeen=Math.min(paSeen,g.log.length);next()},cap=s=>esc(s[0].toUpperCase()+s.slice(1));$('call').onclick=null;$('call').classList.remove('qbusy');
 $('call').innerHTML=`<div class="fask"><h2><i aria-hidden="true"></i>${esc(p.t)} on ${esc(p.on)}</h2><button id="fYes"><b>Accept the penalty${p.best?'<em>Coach says take it</em>':''}</b><small>${cap(p.yes)}</small></button><button id="fNo"><b>Decline it${p.best?'':'<em>Coach says decline</em>'}</b><small>${cap(p.no)}</small></button></div>`;
 acts(`<div class="hint">Flag on ${esc(p.on)}. Your choice</div>`);$('fYes').onclick=()=>go(true);$('fNo').onclick=()=>go(false);if($('side'))$('side').scrollTop=0}
/* their kick: sit back, or go after it */
function theirKick(kind){const g=E.g,dist=117-g.ball;if(kind==='punt')airSay('punt',150);$('call').innerHTML=`<p class="cpu">${kind==='fg'?`They're lining up a ${dist}-yard field goal.`:'They\'re punting.'} Go for the block? Jump early or hit the kicker and it's a flag${kind==='punt'?', and nobody is back to return it':''}.</p>`;F.idle(info());
 acts(`<button class="go" id="aBlk">Go for the block</button><button id="aSafe">Play it safe</button>`);
 $('aSafe').onclick=()=>{g.c4s=g.c4x&&g.c4x.k;F.clear();next()};
 $('aBlk').onclick=()=>{if(!PREF.kk){E.rushKick(kind);F.clear();return next()}
  kickScene({kind,dist,rush:1,max:puntMax(),make:()=>{if(kind==='fg'){const made=Math.random()<E.fgPct(dist),x=made?(Math.random()-.5)*4:(Math.random()<.5?-1:1)*(4+Math.random()*4);return {made,x,reach:dist+7}}const d=Math.round(E.clamp(E.norm(44,6),28,62));return {dist:d,reach:d,x:(Math.random()-.5)*22}}}).then(r=>{
   if(r.early)E.kickFoul('off');else if(r.block)E.blockKick(kind);else if(r.rough)E.kickFoul('rk');else if(kind==='fg')E.userFG(r.made);else E.userPunt(r.dist,{fc:1});F.clear();next()})}}
/* coach this drive: you keep calling plays, your players run them, until the drive ends */
let coachDrive=null;
function pick(pl,rd){
 if(coachDrive&&coachDrive===E.g.drive){chosen=null;F.setPlay({k:'none'});coach(pl);F.clear();return next()}
 coachDrive=null;
 if(cur&&cur.prac)prac.last=pl.id;
 chosen=pl;F.setPlay(pl);$('side').scrollTop=0;
 $('call').innerHTML=`<div class="sel"><h2>${esc(pl.n)}</h2><button id="chg">Audible</button><p>${esc(pl.tip)}. Coverage look: ${esc(rd.shellTxt[0].toLowerCase()+rd.shellTxt.slice(1))}. ${F.famOf(pl.id)>=.25?'<b class="famw">You ran this recently, so they\'re ready for it.</b> ':''}Don't like the look? Audible to another play.</p></div>`+preSnap(pl);
 $('chg').onclick=()=>{chosen=null;F.setPlay({k:'none'});callSheet(rd)};bindPre(pl,rd);
 /* coach mode: let your players run it while you call it */
 acts(`<button class="go" id="aSnap">Hike</button>`+(cur&&cur.prac?'':`<button id="aCoach">Sim the snap</button><button id="aDrive">Coach this drive</button>`+toBtn()));
 $('aSnap').onclick=()=>F.snap();if(cur&&cur.prac)return;{const g=E.g,k=g.q+':'+g.clock+':'+g.ball;if(g.down===4&&air&&air.go4!==k){air.go4=k;airSay('fourth',150)}}$('aCoach').onclick=()=>{chosen=null;coach(pl);F.clear();next()};
 $('aDrive').onclick=()=>{coachDrive=E.g.drive;chosen=null;coach(pl);F.clear();next()};bindTO();
}
window.addEventListener('keydown',e=>{if(dWait&&(e.key==='Enter'||e.key===' ')&&!/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target&&e.target.tagName)||'')&&!document.querySelector('.dlg:not([hidden]),#stage .tip,#stage .venue')){const f=dWait;dWait=null;e.preventDefault();f();return}
 if(!chosen||F.phase!=='pre'||F.isCpu()||/INPUT|SELECT|TEXTAREA/.test((e.target&&e.target.tagName)||'')||document.querySelector('.dlg:not([hidden]),#stage .tip,#stage .venue'))return;
 if(e.key==='Enter'){F.snap();e.preventDefault()}
 else if((e.key==='f'||e.key==='F')&&$('pFlip')){$('pFlip').click();e.preventDefault()}
 else if((e.key==='m'||e.key==='M')&&$('pMot')){$('pMot').click();e.preventDefault()}});
/* ---------- before the snap: flip the play, send a man in motion, change a route ---------- */
const RTN={go:'Go',seam:'Seam',slant:'Slant',out:'Out',dig:'Dig',curl:'Curl',hitch:'Hitch',post:'Post',corner:'Corner',flat:'Flat',flatS:'Flat',drag:'Drag',dragS:'Drag',sail:'Sail',cross:'Cross',check:'Check',block:'Block'};
const RPOS={WR1:'WR',WR2:'WR',SL:'Slot',TE:'TE',RB:'RB'};
let hotPos=null;
function preSnap(pl){const pass=pl.k==='pass',used=F.motionUsed();hotPos=null;
 return `<div class="pre"><button id="pFlip" aria-pressed="${F.flipped()}">Flip: ${F.flipped()?'on':'off'}</button><button id="pMot"${used?' disabled':''}>${used?'Motion: done':'Motion'}</button>${pass?'<button id="pHot">Hot route</button>':''}${pl.k==='run'&&!E.g.rtg&&!(cur&&cur.prac)&&(E.off().t.roster||{}).RB2?`<button id="pBack">Back: ${backTxt()}</button>`:''}</div><div id="hotBox"></div><p class="mrd" id="mrd">${used?(F.state.mread?mreadTxt(F.state.mread):'He\'s in motion. Watch who follows him...'):'Motion sends the slot across. If a defender runs with him, it\'s man coverage.'}</p>`}
/* what the motion showed, kept in the panel even if you change the play afterward */
const mreadTxt=r=>r.man?`<b>Man coverage.</b> #${esc(r.who.num)} ran with him. Crossers, slants and quick outs beat man.`:`<b>Zone.</b> Nobody followed him. Throw to the soft spots between defenders.`;
function hotPaint(){const box=$('hotBox');if(!box)return;if(!hotPos){box.innerHTML='';return}
 const rs=F.receivers();
 box.innerHTML=`<div class="hotr">${rs.map((r,i)=>`<button data-hr="${r.pos}" class="${hotPos===r.pos?'on':''}${r.hot?' hot':''}"><b>${i+1}</b> #${r.num} ${RPOS[r.pos]}<small>${RTN[r.rn]||'Block'}</small></button>`).join('')}</div>`+
  (hotPos!==true&&hotPos?`<div class="hotr rt">${F.HOT.map(k=>`<button data-rt="${k}" class="${(rs.find(r=>r.pos===hotPos)||{}).rn===k?'on':''}">${RTN[k]}</button>`).join('')}</div>`:'<p class="mrd">Pick a receiver, then his new route.</p>')}
function bindPre(pl,rd){const bk=$('pBack');if(bk)bk.onclick=()=>{const k=backNow()[0]==='RB'?'RB2':'RB';E.g.bkM=k;F.setBack(k,EN()[E.g.poss][k]);bk.innerHTML=`Back: ${backTxt()}`};
 const fb=$('pFlip'),mb=$('pMot'),hb=$('pHot');
 if(fb)fb.onclick=()=>{F.setFlip(!F.flipped());fb.setAttribute('aria-pressed',String(F.flipped()));fb.textContent=`Flip: ${F.flipped()?'on':'off'}`;hotPaint()};
 if(mb)mb.onclick=()=>{if(!F.motion(r=>{const el=$('mrd');if(el)el.innerHTML=mreadTxt(r);hotPaint()}))return;
  mb.disabled=true;mb.textContent='Motion: done';$('mrd').textContent='He\'s in motion. Watch who follows him...'};
 if(hb)hb.onclick=()=>{hotPos=hotPos?null:true;hb.setAttribute('aria-pressed',String(!!hotPos));hotPaint()};
 const box=$('hotBox');if(box)box.onclick=e=>{const a=e.target.closest('button[data-hr]'),b=e.target.closest('button[data-rt]');
  if(a){hotPos=a.dataset.hr;hotPaint()}else if(b&&hotPos&&hotPos!==true){F.hotRoute(hotPos,b.dataset.rt);hotPos=true;hotPaint()}}}

/* ---------- on-field controls ---------- */
function acts(html,cls){const a=$('acts');a.className='acts'+(cls?' '+cls:'');a.innerHTML=html}
/* buttons used while a play is live act the moment they're touched: with one thumb already steering, phones don't always send a click for the second one.
   The click that follows a touch is ignored, so it can't press whatever took that button's place */
let tapT=-1e9;
function onTap(id,f){const b=$(id);if(!b)return;b.addEventListener('pointerdown',e=>{if(e.button>0)return;e.stopPropagation();tapT=performance.now();f()});b.onclick=()=>{if(performance.now()-tapT>450)f()}}
/* running: six moves in a tidy grid. A quarterback slides instead of diving */
function runActs(fc){
 /* an option play before the pitch: Pitch comes first and takes Hurdle's spot */
 const opt=!fc&&F.optLive();if(opt){acts(`<div class="hint">${ph('Drag to steer. Pitch it before they hit you','Left stick to run. Pitch it before they hit you')}</div><button class="go" id="aPitch">Pitch</button><button id="aJuke">Juke</button><button id="aSpin">Spin</button><button id="aStiff">Stiff arm</button><button id="aTruck">Truck</button><button id="aDive">Slide</button>`,'six');
  for(const [id,f] of [['aPitch',()=>F.pitch()],['aJuke',()=>F.juke()],['aSpin',()=>F.spin()],['aStiff',()=>F.stiff()],['aTruck',()=>F.truck()],['aDive',()=>F.dive()]])onTap(id,f);return}
 acts(`<div class="hint">${ph('Drag to steer','Left stick to run')}</div><button class="go" id="aJuke">Juke</button><button id="aSpin">Spin</button><button id="aStiff">Stiff arm</button><button id="aTruck">Truck</button>${fc?'<button id="aFC">Fair catch</button>':''}<button id="aHurd"${fc?' hidden':''}>Hurdle</button><button id="aDive">${F.qbRun()?'Slide':'Dive'}</button>`,'six');
 for(const [id,f] of [['aJuke',()=>F.juke()],['aSpin',()=>F.spin()],['aStiff',()=>F.stiff()],['aTruck',()=>F.truck()],['aHurd',()=>F.hurdle()],['aDive',()=>F.dive()]])onTap(id,f);
 if(fc){onTap('aFC',()=>F.fairCatch());setTimeout(()=>{const b=$('aFC'),h=$('aHurd');if(b){b.remove();if(h)h.hidden=false}},900)}}
/* hold an arrow to move the quarterback; the other thumb is free to aim */
function bindMove(){for(const [id,x] of [['aL',-1],['aR',1]]){const b=$(id);if(!b)continue;const off=e=>{e.stopPropagation();F.pocket(0);b.classList.remove('dn')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('dn');F.pocket(x)});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,off);b.addEventListener('contextmenu',e=>e.preventDefault())}}
/* your buttons while you control a defender: what they do depends on where the ball is */
function defActs(p){if(!F.ctlOn()){/* just watching: keep Skip on screen, but you can't take over halfway through a play */const b=$('aCtl');if(b)b.remove();return}
 if(p==='air'){acts(`<div class="hint">Get to the ball</div><button class="go" id="aPick">Pick it</button><button id="aSwat">Swat</button><button id="aSw">Switch</button>`);onTap('aPick',()=>F.playBall('pick'));onTap('aSwat',()=>F.playBall('swat'))}
 else if(p==='dead')return acts('');
 else{acts(`<div class="hint">${ph('Drag your man','Left stick moves your man')}</div><button class="go" id="aHit">${p==='run'?'Big hit':'Rush / hit'}</button><button id="aSw">Switch</button>`);onTap('aHit',()=>F.bigHit())}
 onTap('aSw',()=>F.switchD())}
/* wording for whoever's playing: fingers, or a controller (pad.js) */
const ph=(touch,pad)=>window.Pad&&Pad.on?pad:touch;
function onPhase(p){
 if(p==='pocket'||p==='handoff'){const f=document.querySelector('#stage .flg');if(f)f.remove()}/* a flag from the last play never covers this one */
 if(F.isCpu&&F.isCpu()){if(['pocket','air','run','live'].includes(p)){document.body.classList.add('inplay');F.setCover(0)}defActs(p);return}
 if(['pocket','handoff','air','run','ret','live'].includes(p))document.body.classList.add('inplay');else if(p==='pre'||p==='idle')document.body.classList.remove('inplay');
 F.setCover(!document.body.classList.contains('inplay')&&matchMedia('(max-width:599px)').matches?.2875:0);
 if(F.mode()==='ret'){if(p==='ret'){const pu=F.state.kind==='punt';tip(ph('run','runP'));runActs(pu)}else if(p==='dead')acts('');return}
 if(p==='pocket'){if(ph(PREF.aim,true))tip(ph('pocket','pocketP'));acts(`<button class="mv" id="aL" aria-label="Hold to move left"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="hint${F.free()?' fre':''}">${F.free()?'Free play! Take a shot deep':ph('',1)?'Tap a receiver\'s button for a bullet, hold it for a lob':PREF.aim?'Drag to aim, let go to throw':'Tap a receiver to fire, hold to lob'}</div><button class="mv" id="aR" aria-label="Hold to move right"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><button id="aPump">Pump fake</button><button id="aScr">Scramble</button><button id="aAway">Throw away</button>`,'pkt');bindMove();onTap('aPump',()=>F.pump());
  onTap('aScr',()=>F.scramble());onTap('aAway',()=>F.throwAway());$('call').innerHTML=ph(PREF.aim,false)?'<p class="cpu">Dots show where each receiver will be when the ball lands. Lead him. Ring under your QB = time before the rush gets there.</p>':'<p class="cpu">Green ring: open. Yellow: tight. Red: covered.</p>'}
 else if(p==='handoff'){acts(`<div class="hint">Handoff…</div>`);$('call').innerHTML=''}
 else if(p==='run'){tip(ph('run','runP'));runActs()}
 else if(p==='air'){if(F.canGo()){acts(`<div class="hint">Press as the white ring closes on the spot</div><button class="go gu" id="aGo">Go up for it</button>`);onTap('aGo',()=>{F.goUp();const b=$('aGo');if(b)b.disabled=true});tip(ph('air','airP'))}else acts(`<div class="hint">Ball's in the air…</div>`)}
 else if(p==='dead'){acts('')}
}
function onDone(r){if(cur&&cur.prac)return pracDone(r);if(!r.ret&&r.kind!=='pen'){if(E.g.poss===E.g.user){if(chosen)E.noteCall(chosen)}else E.noteD(E.g.dcall)}
 if(r.ret)E.finishRet(r);else{if(r.kind!=='pen')tire(r);E.userPlay(r)}next()}

/* ---------- scoreboard, feed, box ---------- */
let lastPoss=null;
function wipe(t,txt){
 if(hush())return;
 const w=document.createElement('div');w.className='wipe';w.innerHTML=`<div style="background:${t.c}"><span></span><i></i></div>`;w.querySelector('span').textContent=txt;
 $('stage').appendChild(w);setTimeout(()=>w.remove(),1150);
}
const clockTxt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const qName=(q,ot)=>ot?(ot>1?ot+'OT':'OT'):['','1st','2nd','3rd','4th'][q];
function render(){
 const g=E.g;if(!g)return;const [A,H]=g.T;
 $('bAs').textContent=A.pts;$('bHs').textContent=H.pts;
 $('bA').classList.toggle('on',!g.over&&!g.kick&&g.poss===0);$('bH').classList.toggle('on',!g.over&&!g.kick&&g.poss===1);
 const f=E.takeFlash();if(f>=0){const el=f?$('bH'):$('bA');el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');const T=g.T[f];wipe(T.t,`${T.t.ab} ${T.pts}`)}
 else if(!g.over&&!g.kick&&lastPoss!==null&&lastPoss!==g.poss)wipe(g.T[g.poss].t,`${g.T[g.poss].t.ab} ball`);
 if(!g.kick)lastPoss=g.poss;
 flagChip();momPaint(g);paTick();try{airTick()}catch(e){console.error(e)}try{bcTick(g,f)}catch(e){}try{todSet(g.q,g.ot)}catch(e){}
 $('bQ').textContent=g.over?'Final':qName(g.q,g.ot);$('bC').textContent=g.over||g.ot?'':clockTxt(g.clock);
 try{F.setBoard({a:[g.T[0].t.ab,g.T[0].pts,g.T[0].t.c],h:[g.T[1].t.ab,g.T[1].pts,g.T[1].t.c],q:g.over?'FINAL':qName(g.q,g.ot),c:g.over||g.ot?'':clockTxt(g.clock)})}catch(e){}
 $('dd').textContent=g.over||g.kick?'':`${['','1st','2nd','3rd','4th'][g.down]} & ${g.ball+g.togo>=100?'Goal':g.togo}`;
 $('feed').innerHTML=g.log.slice(-80).reverse().map(l=>{
  const t=g.T[l.team].t;
  if(l.kind==='info'||l.kind==='final')return `<li class="${l.kind}">${esc(l.text)}</li>`;
  return `<li class="${l.kind}"><span class="tg" style="background:${t.c}">${esc(t.ab)}</span><span class="tx">${esc(l.text)}</span><span class="tm2">${cur&&cur.prac?'':qName(l.q,l.ot)+(l.ot?'':' · '+clockTxt(l.clock))}</span></li>`}).join('');
 if(!$('box').hidden)box();
 info2();
}
/* a flag was thrown: who, what and how far, on a yellow chip. The ones called after the play get their announcer call here */
function flagChip(){if(quick)return;const f=E.takeFlag();if(!f||watchFast||cur&&cur.prac)return;const o=document.querySelector('#stage .flg');if(o)o.remove();
 const c=document.createElement('div');c.className='mochip flg';c.setAttribute('role','status');c.innerHTML=`<b>Flag</b>${esc(f.t)}, ${esc(f.ab)}<small>${f.no?'declined':f.y+(f.y===1?' yard':' yards')}</small>`;$('stage').appendChild(c);setTimeout(()=>c.remove(),3000);
 if(!f.said&&/^(fs|hold|pi|rgh)$/.test(f.k))F.sayFlag(f.k)}
/* momentum meter under the scorebug: it fills toward whichever team has it. A big swing gets a chip on the field and the crowd follows the home team */
function momPaint(g){const el=$('mom');if(!el)return;const m=Math.round(g.mo||0),i=el.querySelector('i'),T=m<0?g.T[0]:g.T[1];
 i.style.left=(m<0?50+m/2:50)+'%';i.style.width=Math.abs(m)/2+'%';i.style.background=T.t.c;
 el.setAttribute('aria-label',Math.abs(m)<10?'Momentum: even':`Momentum: ${T.t.ab}`);el.title=el.getAttribute('aria-label');
 try{SFX.level&&SFX.level(cur&&cur.prac?.2:1+.7*m/100)}catch(e){}
 const sw=E.takeMoSwing();if(sw>=0&&!hush()&&!g.over){const c=document.createElement('div');c.className='mochip';c.style.background=g.T[sw].t.c;c.textContent=`Momentum · ${g.T[sw].t.ab}`;$('stage').appendChild(c);setTimeout(()=>c.remove(),2600)}}
/* ---------- TV broadcast package: down-and-distance banner, big-play and scoring-drive lower thirds, linescore and leaders ---------- */
const BC={g:null,key:'',snap:{},t3:[{a:0,c:0},{a:0,c:0}],p3:-1,p3pts:0,rz:null,two:0,dShown:null};
function bcSnap(g){const s={};g.T.forEach((T,i)=>{for(const n in T.pl){const p=T.pl[n];s[i+'|'+n]=[(p.ry||0)+(p.recy||0),(p.rtd||0)+(p.rtd2||0)]}});return s}
function bcShow(cls,html,ms,c){if(hush())return;const st=$('stage');st.querySelectorAll('.bc.'+cls).forEach(e=>e.remove());
 const el=document.createElement('div');el.className='bc '+cls;el.style.setProperty('--tc',c);el.style.animationDuration=ms+'ms';el.innerHTML=html;
 if(/l3/.test(cls)){/* sit just above the buttons at the bottom of the visible field: on phones the play panel covers the lower part of the stage */
  const sr=st.getBoundingClientRect(),sd=document.querySelector('#game .side');let vb=sr.bottom;
  if(sd){const r=sd.getBoundingClientRect();if(r.height&&r.top>sr.top+80&&r.top<sr.bottom&&r.left<sr.right&&r.right>sr.left)vb=r.top}
  el.style.bottom=Math.round(sr.bottom-vb+Math.min(90,Math.max(56,(vb-sr.top)*.14)))+'px'}
 st.appendChild(el);setTimeout(()=>el.remove(),ms)}
function bcSpot(g){const b=g.ball,o=g.T[g.poss].t,d=g.T[1-g.poss].t;return b===50?'Midfield':b<50?`${o.ab} ${b}`:`${d.ab} ${100-b}`}
function bcTick(g,f){
 if(BC.g!==g){Object.assign(BC,{g,key:'',snap:bcSnap(g),t3:[{a:0,c:0},{a:0,c:0}],p3:-1,rz:null,two:0,dShown:null});return}
 if(g.over)return;
 /* big play: anyone who just ran or caught for 20+ yards, or scored */
 const now=bcSnap(g);let best=null;
 for(const k in now){const o=BC.snap[k]||[0,0],n=now[k],dy=n[0]-o[0],dt=n[1]-o[1];if(dy>=20||dt>0){const sc=dy+dt*40;if(!best||sc>best.sc)best={k,sc}}}
 BC.snap=now;let wait=f>=0?1250:150;
 if(best){const ti=+best.k[0],name=best.k.slice(2),T=g.T[ti],p=T.pl[name],r=T.ro[p.pos],num=r&&r.num!=null?'#'+r.num+' ':'',pos=String(p.pos||'').replace(/\d+$/,'');
  const td=(p.rtd||0)+(p.rtd2||0),line=[p.rec?`${p.rec} rec, ${p.recy} yds`:'',p.car?`${p.car} car, ${p.ry} yds`:'',td?`${td} TD`:''].filter(Boolean).join(' · ');
  setTimeout(()=>bcShow('l3',`<div class="t"><b>${esc(num+name)}</b><span>${esc(pos)} · ${esc(T.t.ab)}</span></div><p><small>Today</small>${esc(line)}</p>`,3400,T.t.c),wait);wait+=3500}
 /* scoring drive summary */
 const d=g.drive;
 if(f>=0&&d&&d.team===f&&d.plays>=2&&BC.dShown!==d){BC.dShown=d;
  const last=[...g.log].reverse().find(l=>l.kind==='td'||l.kind==='fg'),isTD=!last||last.kind==='td',yd=Math.max(0,(isTD?100:g.ball)-d.start),el=d.ot||g.ot?null:Math.max(0,(g.q-d.q)*g.qlen+d.clock-g.clock),T=g.T[f];
  setTimeout(()=>bcShow('l3 drv',`<div class="t"><b>Scoring drive</b><span>${esc(T.t.ab)}</span></div><p>${d.plays} plays · ${yd} yards${el==null?'':' · '+clockTxt(el)}</p>`,3400,T.t.c),wait)}
 /* down and distance: slides in on third and fourth down, goal to go, the red zone and the two-minute drill */
 if(g.kick||!g.down)return;
 const key=[g.poss,g.down,g.togo,g.ball].join('|');if(key===BC.key)return;BC.key=key;
 if(BC.p3>=0){const t=BC.t3[BC.p3];t.a++;if((g.poss===BC.p3&&g.down===1)||g.T[BC.p3].pts>BC.p3pts)t.c++;BC.p3=-1}
 if(g.down===3){BC.p3=g.poss;BC.p3pts=g.T[g.poss].pts}
 const T=g.T[g.poss],goal=g.ball+g.togo>=100,dd=`${['','1st','2nd','3rd','4th'][g.down]} & ${goal?'Goal':g.togo}`;let tag='';
 if(g.down===3){const t=BC.t3[g.poss];tag=t.a?`3rd down today: ${t.c} of ${t.a}`:'Third down'}
 else if(g.down===4)tag='Fourth down';
 else if(!g.ot&&(g.q===2||g.q===4)&&g.clock<=120&&BC.two!==g.q){BC.two=g.q;tag='Two-minute drill'}
 else if(goal&&g.down===1)tag='Goal to go';
 else if(g.ball>=80&&BC.rz!==d){BC.rz=d;tag='Red zone'}
 if(!tag)return;
 setTimeout(()=>{if(E.g===g&&BC.key===key)bcShow('dd',`<b>${dd}</b><div><span>${esc(T.t.ab)} ball · ${esc(bcSpot(g))}</span><em>${esc(tag)}</em></div>`,2600,T.t.c)},f>=0?1250:250)
}
function lineScore(g,cols){const sw=c=>`<span class="sw" style="background:${c}"></span>`;
 return `<table class="lsc"><tr><th></th>${[...Array(cols)].map((_,i)=>`<th>${i<4?i+1:'OT'}</th>`).join('')}<th>T</th></tr>${g.T.map(T=>`<tr><td>${sw(T.t.c)}${esc(T.t.ab)}</td>${T.qs.slice(0,cols).map(v=>`<td>${v}</td>`).join('')}<td class="tot">${T.pts}</td></tr>`).join('')}</table>`}
function leaders(g){const top=k=>{let b=null;g.T.forEach(T=>{for(const n in T.pl){const p=T.pl[n];if((p[k]||0)>0&&(!b||p[k]>b.p[k]))b={T,n,p}}});return b};
 const row=(lbl,b,f)=>b?`<div><small>${lbl}</small><span><u class="tm" style="background:${b.T.t.c}">${esc(b.T.t.ab)}</u>${esc(E.sh?E.sh(b.n):b.n)} <em>${f(b.p)}</em></span></div>`:'';
 const h=row('Passing',top('py'),p=>`${p.cmp}/${p.att}, ${p.py} yds${p.ptd?`, ${p.ptd} TD`:''}${p.int?`, ${p.int} INT`:''}`)+row('Rushing',top('ry'),p=>`${p.car} car, ${p.ry} yds${p.rtd?`, ${p.rtd} TD`:''}`)+row('Receiving',top('recy'),p=>`${p.rec} rec, ${p.recy} yds${p.rtd2?`, ${p.rtd2} TD`:''}`);
 return h?`<div class="lead"><div class="lh">Game leaders</div>${h}</div>`:''}
/* extra panel on bigger screens: drive, team stat bars, QB line, scoring */
let drive=null;
function info2(){
 const g=E.g,[A,H]=g.T;
 const d=g.drive;let dh='';
 if(d&&!g.over){
  const yd=d.team===g.poss&&!g.kick?g.ball-d.start:null,el=d.ot||g.ot?0:(g.q-d.q)*g.qlen+d.clock-g.clock;
  dh=`<div class="sh y">${esc(g.T[d.team].t.ab)} drive</div><div class="drv"><div>${d.plays}<small>plays</small></div><div>${yd==null?'–':yd}<small>yards</small></div><div>${g.ot?'–':clockTxt(Math.max(0,el))}<small>time</small></div></div>`;
 }
 const bar=(lbl,a,h)=>{const t=Math.max(1,a+h);return `<div class="bar"><label>${lbl}</label><span>${a}</span><div class="tr"><i style="width:${a/t*100}%;background:${FBS.vis(A.t.c)}"></i><i style="width:${h/t*100}%;background:${FBS.vis(H.t.c)};margin-left:auto"></i></div><span>${h}</span></div>`};
 const me=g.user!=null?g.T[g.user]:null,qbn=me?E.nm(me.t,'QB'):null,q=me&&me.pl[qbn];
 const scores=g.log.map((l,i)=>l.kind==='fg'?l:l.kind==='td'&&/^TOUCHDOWN|^SAFETY|GOOD/.test(l.text)?{...l,text:(g.log[i-1]&&g.log[i-1].kind==='play'&&g.log[i-1].team===l.team?g.log[i-1].text.split(' · ').pop()+' Touchdown.':l.text)}:null).filter(Boolean).slice(-6).reverse();
 $('info').innerHTML=`<div class="sheet">`+dh+
 `<div class="sh gr">Team stats<span>${esc(A.t.ab)} · ${esc(H.t.ab)}</span></div><div class="bars">${bar('Total yards',A.py+A.ry,H.py+H.ry)}${bar('Passing',A.py,H.py)}${bar('Rushing',A.ry,H.ry)}${bar('First downs',A.fd,H.fd)}${bar('Turnovers',A.to,H.to)}${bar('Momentum',Math.max(0,-Math.round(g.mo||0)),Math.max(0,Math.round(g.mo||0)))}</div>`+
 (me?`<div class="sh b">Your quarterback</div><div class="qbl"><b>#${me.ro.QB.num} ${esc(qbn)}</b>${q?`${q.cmp}/${q.att}, ${q.py} yds, ${q.ptd} TD, ${q.int} INT${q.car?` · ${q.car} rush, ${q.ry} yds`:''}`:'No snaps yet'}</div>`:'')+
 `<div class="scr"><div class="sh r">Scoring</div>${scores.length?scores.map(l=>`<div><b>${esc(g.T[l.team].t.ab)}</b> ${esc(qName(l.q,l.ot))} · ${esc(l.text)}</div>`).join(''):'<div>No points yet.</div>'}</div></div>`;
}
function box(){
 const g=E.g,[A,H]=g.T,hasOT=A.qs[4]||H.qs[4]||g.ot,qh=['1','2','3','4'].concat(hasOT?['OT']:[]);
 const line=t=>`<tr><td>${esc(t.t.ab)}</td>${t.qs.slice(0,qh.length).map(x=>`<td>${x}</td>`).join('')}<td><b>${t.pts}</b></td></tr>`;
 const rows=[['First downs',t=>t.fd],['Passing',t=>`${t.cmp}/${t.att}, ${t.py}`],['Rushing',t=>`${t.car}-${t.ry}`],['Total yards',t=>t.py+t.ry],['Turnovers',t=>t.to],['Sacks allowed',t=>t.sk],['Sacks',t=>Object.values(t.pl).reduce((a,p)=>a+(p.sk||0),0)],['Interceptions',t=>Object.values(t.pl).reduce((a,p)=>a+(p.dint||0),0)],['Penalties',t=>`${t.pen||0}-${t.peny||0}`]];
 const lead=(t,k,f)=>{const ps=Object.entries(t.pl).filter(([,p])=>p[k]>0).sort((a,b)=>b[1][k]-a[1][k]);return ps.length?f(ps[0][0],ps[0][1]):null};
 const ldr=g.T.map(t=>[
  lead(t,'att',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.cmp}/${p.att}, ${p.py} yds, ${p.ptd} TD${p.int?', '+p.int+' INT':''}`),
  lead(t,'car',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.car} car, ${p.ry} yds${p.rtd?', '+p.rtd+' TD':''}`),
  lead(t,'recy',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.rec} rec, ${p.recy} yds${p.rtd2?', '+p.rtd2+' TD':''}`),
  lead(t,'tk',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.tk} tackle${(p.tk)===1?'':'s'}${p.sk?', '+p.sk+' sack'+(p.sk===1?'':'s'):''}${p.dint?', '+p.dint+' INT':''}`),
  lead(t,'sk',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.sk} sack${p.sk>1?'s':''}`),
  lead(t,'fga',(n,p)=>`<b>${esc(t.t.ab)}</b> ${esc(E.sh(n))}: ${p.fgm}/${p.fga} FG${p.lng?', long '+p.lng:''}`)
 ].filter(Boolean)).flat();
 $('box').innerHTML=`<table><thead><tr><th>Team</th>${qh.map(x=>`<th>${x}</th>`).join('')}<th>T</th></tr></thead><tbody>${line(A)}${line(H)}</tbody></table>
 <table style="margin-top:10px"><thead><tr><th></th><th>${esc(A.t.ab)}</th><th>${esc(H.t.ab)}</th></tr></thead><tbody>${rows.map(([n,f])=>`<tr><td>${n}</td><td>${f(A)}</td><td>${f(H)}</td></tr>`).join('')}</tbody></table>
 <div class="ldr">${ldr.map(x=>`<div>${x}</div>`).join('')}</div>`;
}
/* quick stats over the field: team numbers and the key players, without leaving the play. Tap anywhere to close */
function qstat(show){const ex=document.querySelector('#stage .qst');const b=$('qsBtn');if(ex||show===false){if(ex)ex.remove();if(b)b.setAttribute('aria-pressed','false');return}
 const g=E.g;if(!g)return;const [A,H]=g.T,t3=t=>{const i=g.T.indexOf(t),x=(BC.t3||[])[i];return x&&x.a?`${x.c} of ${x.a}`:'–'};
 const rows=[['Total yards',t=>t.py+t.ry],['Passing',t=>`${t.cmp}/${t.att} · ${t.py}`],['Rushing',t=>`${t.car} · ${t.ry}`],['First downs',t=>t.fd],['3rd down',t3],['Turnovers',t=>t.to]];
 const best=(t,k)=>Object.entries(t.pl).filter(([,p])=>(p[k]||0)>0).sort((a,b)=>b[1][k]-a[1][k])[0];
 const lines=[];g.T.forEach(t=>{const q=best(t,'att'),r=best(t,'car'),w=best(t,'recy');
  if(q)lines.push(`<div><b>${esc(t.t.ab)}</b>${esc(E.sh(q[0]))}: ${q[1].cmp}/${q[1].att}, ${q[1].py} yds, ${q[1].ptd} TD${q[1].int?', '+q[1].int+' INT':''}</div>`);
  if(r)lines.push(`<div><b>${esc(t.t.ab)}</b>${esc(E.sh(r[0]))}: ${r[1].car} car, ${r[1].ry} yds${r[1].rtd?', '+r[1].rtd+' TD':''}</div>`);
  if(w)lines.push(`<div><b>${esc(t.t.ab)}</b>${esc(E.sh(w[0]))}: ${w[1].rec} rec, ${w[1].recy} yds${w[1].rtd2?', '+w[1].rtd2+' TD':''}</div>`)});
 const el=document.createElement('div');el.className='qst';el.setAttribute('role','dialog');el.setAttribute('aria-label','Game stats');
 el.innerHTML=`<table><thead><tr><th></th><th>${esc(A.t.ab)}</th><th>${esc(H.t.ab)}</th></tr></thead><tbody>${rows.map(([n,f])=>`<tr><td>${n}</td><td>${f(A)}</td><td>${f(H)}</td></tr>`).join('')}</tbody></table><div class="ql">${lines.join('')}</div><div class="qx">Tap to close</div>`;
 el.addEventListener('click',()=>qstat(false));$('stage').appendChild(el);if(b)b.setAttribute('aria-pressed','true')}
$('qsBtn').onclick=()=>{if(quick&&!$('box').hidden)tab('feed');else if(quick){tab('box');$('tBox').scrollIntoView({block:'start',behavior:'smooth'})}else qstat()};
function tab(which){$('tFeed').setAttribute('aria-selected',String(which==='feed'));$('tBox').setAttribute('aria-selected',String(which==='box'));
 $('feed').hidden=which!=='feed';$('box').hidden=which!=='box';if(which==='box')box()}
$('tFeed').onclick=()=>tab('feed');$('tBox').onclick=()=>tab('box');

function potg(g,team){
 let best=null,bs=-1e9;
 for(const t of (team?[team]:g.T))for(const [n,p] of Object.entries(t.pl)){
  const sc=p.py/25+p.ptd*4-p.int*3+p.ry/10+p.rtd*6+p.recy/10+p.rtd2*6+p.rec*.5;
  if(sc>bs){bs=sc;best={t,n,p}}}
 if(!best)return null;
 const ro=E.roster(best.t.t),pos=Object.keys(ro).find(k=>ro[k].name===best.n),p=best.p,parts=[];
 if(p.att)parts.push(`${p.cmp}/${p.att}, ${p.py} yds, ${p.ptd} TD${p.int?`, ${p.int} INT`:''}`);
 if(p.car)parts.push(`${p.car} car, ${p.ry} yds${p.rtd?`, ${p.rtd} TD`:''}`);
 if(p.rec)parts.push(`${p.rec} rec, ${p.recy} yds${p.rtd2?`, ${p.rtd2} TD`:''}`);
 return {name:best.n,num:pos?ro[pos].num:'',pos:{QB:'QB',RB:'RB',WR1:'WR',WR2:'WR',SL:'WR',TE:'TE'}[pos]||'',t:best.t.t,line:parts.join(' · ')};
}
/* road to glory: your own line on the final screen */
function rtgLine(g){if(!g.rtg||!cur||!cur.rtgName)return '';const q=g.T.map(T=>T.pl[cur.rtgName]).find(Boolean);
 if(!q||!(q.att||q.car))return g.rtgIn?`<div class="fline sub">You got in late. Handoffs only.</div>`:cur.bench?`<div class="fline sub">You stayed on the sideline this week.</div>`:'';
 return `<div class="fline sub">Your day: ${q.cmp}/${q.att}, ${q.py} yds, ${q.ptd} TD${q.int?`, ${q.int} INT`:''}${q.car?`, ${q.ry} rush yds`:''}</div>`}
function final(){
 if(quick)Quick.hide();
 document.body.classList.add('inplay');F.setCover(0);/* phones: keep the sheet low, or it covers the buttons under the final score */
 const g=E.g,[A,H]=g.T,w=A.pts>H.pts?A:H,l=w===A?H:A,you=g.user===null?null:g.T[g.user];
 acts('');$('call').innerHTML='';
 const m=w.pts-l.pts,head=you?(you===w?'Win it. Book it.':'Tough one. Run it back?'):
  l.pts===0?`${w.t.n} shuts out ${l.t.n}`:m<=3?`${w.t.n} survives`:m>=21?`${w.t.n} rolls`:`${w.t.n} win${(w.t.n)===1?'':'s'}`;
 const pg=potg(g,w),ch=cur&&cur.chal?Chal.over(cur.chal,g):null;
 const d=document.createElement('div');d.className='fin';d.style.setProperty('--fa',A.t.c);d.style.setProperty('--fh',H.t.c);
 d.innerHTML=`<div class="fwrap">
  <div class="fh2">Final${g.ot?' · '+qName(0,g.ot):''}</div>
  <div class="fsc">${[A,H].map((t,i)=>`<div class="ft${i?' r':''}${t===w?' w':''}"><b>${esc(t.t.ab)}</b><span>${esc(t.t.m)}</span><em>${t.pts}</em></div>`).join('')}</div>
  <div class="flsc">${lineScore(g,g.ot?5:4)}</div><div class="fline">${ch?esc(ch.txt):esc(head)}${g.ot&&!you?' in overtime':''}</div>${rtgLine(g)}
  ${pg?`<div class="potg"><div class="sh">Player of the game<span>${esc(pg.t.ab)}</span></div><div class="pg"><b>${pg.num!==''?'#'+pg.num+' ':''}${esc(pg.name)}</b><span>${pg.pos?esc(pg.pos)+' · ':''}${esc(pg.t.n)}</span><p>${esc(pg.line)}</p></div></div>`:''}
  ${leaders(g)}<div class="fbtn">${cur&&cur.season?`<button class="go" id="again">${cur.season.label||'Back to season'}</button><button id="toMenu">Replay game</button>`:`<button class="go" id="again">${ch&&!ch.won?'Try again':'Play again'}</button><button id="toMenu">${ch?'All challenges':'Menu'}</button>`}</div></div>`;
 $('stage').appendChild(d);
 if(cur&&cur.season){const sn=cur.season,G=E.g;$('again').onclick=()=>{d.remove();sn.done(G)};$('toMenu').onclick=()=>{d.remove();sn.replay()}}
 else{$('again').onclick=()=>startGame(cur);$('toMenu').onclick=()=>{d.remove();if(cur&&cur.chal)Chal.open();else show('menu')}}
 tab('box');
}

/* ---------- keep settings across reloads ---------- */
function boot(data){
 if(data&&data.cfg){for(const k of['a','h','side','qlen'])if(data.cfg[k]!=null)cfg[k]=data.cfg[k];if(!team(cfg.a))cfg.a='ala';if(!team(cfg.h))cfg.h='lsu'}
 show(data&&data.cfg&&data.cfg.screen==='setup'?'setup':'menu');paintSetup();
}
/* ---------- settings: everything you can change, in one place ---------- */
/* Settings: is this device ready to play offline? (the game files and the announcer clips saved by sw.js) */
async function offlineStatus(){const el=$('offl');if(!el)return;
 if(!('serviceWorker' in navigator)||!window.caches){el.textContent='Offline play: not available in this browser';return}
 try{const ks=await caches.keys(),core=ks.includes('gameday-core-'+VERSION);let n=0,tot=0;
  const vk=ks.find(k=>k.startsWith('gameday-voice-')&&k!=='gameday-voice-extra');if(vk)n=(await (await caches.open(vk)).keys()).length;
  try{const L=await (await fetch('voice/files.json')).json();tot=L.files.length}catch(e){tot=n}
  el.textContent=!core?'Offline play: open Gameday once with internet to save it on this device':n<tot?`Offline play: saving announcer clips… ${n} of ${tot}`:'Offline play: ready. The game and announcer are saved on this device'}catch(e){el.textContent=''}}
function paintSet(){offlineStatus();const row=(t,sub,k,opts)=>`<div class="setr"><div><b>${t}</b><small>${sub}</small></div><div class="seg2">${opts.map(([v,l])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(k==='snd'?String(SFX.on)===String(v):k==='voice'?String(SFX.voice)===String(v):String(PREF[k])===String(v))}">${l}</button>`).join('')}</div></div>`;
 document.getElementById('setList').innerHTML=
  row('Game look','The Drive: tickets, a call sheet, your season as a field and texts from your staff. Classic: the original TV look','look',[['drive','The Drive'],['classic','Classic']])+
  row('Sound','Crowd, hits and whistles','snd',[[true,'On'],[false,'Off']])+
  row('Voices','Play-by-play and the stadium announcer (needs Sound on)','voice',[[true,'On'],[false,'Off']])+
  (()=>{const L=SFX.voiceList(),rec=SFX.vmode==='rec',cur=rec?'':SFX.vname;return `<div class="setr"><div><b>Announcer voice</b><small>${rec?'Broadcast is a recorded announcer, the same on every device. Or pick one of your device\'s own voices.':L.some(v=>v.good)?'Voices marked ★ are the natural-sounding ones.':'Your device only has basic voices. On iPhone, add a better one in Settings → Accessibility → Spoken Content → Voices → English (pick an "Enhanced" or "Premium" voice), then choose it here.'}</small></div><div><select id="vSel" class="vsel"><option value="@rec"${rec?' selected':''}>★ Broadcast (recorded)</option>${L.slice(0,40).map(v=>`<option value="${v.n.replace(/"/g,'&quot;')}"${v.n===cur?' selected':''}>${v.good?'★ ':''}${v.n.replace(/^Microsoft /,'').replace(/ - English.*$/,'').replace(/</g,'&lt;')}</option>`).join('')}</select></div></div>`})()+
  row('Camera','TV: tilted like a broadcast. Top-down: the classic straight-down view','cam',[['3d','TV'],['flat','Top-down']])+
  row('Passing','Aim it yourself, or tap a receiver and the throw leads him for you','aim',[[true,'Aim'],[false,'Tap']])+
  row('Play returns','Run back kickoffs and punts yourself','pr',[[true,'On'],[false,'Off']])+
  row('Watch your defense','See the other team\'s plays on the field, or just read them','wd',[[true,'On'],[false,'Off']])+
  row('Control a defender','Off: you call the defense and watch. Or start each of their snaps as one player and switch to anyone (turns on Watch your defense)','dctl',[['off','Off'],['LB','LB'],['S','Safety'],['CB','Corner'],['DE','Edge']])+
  row('Flags','When the other team is flagged, pick the penalty or the play yourself, or let your coach decide','fk',[[true,'You decide'],[false,'Coach decides']])+
  row('Kicks','Aim and time your own field goals and punts, or let your kicker handle it','kk',[[true,'Play them'],[false,'Automatic']])+
  row('Penalties','False starts, offside, holding, interference and roughing the passer in the games you play','pen',[[true,'On'],[false,'Off']])+
  row('Other team\'s plays','How fast they play out when you\'re on defense','cpu',[[1,'Normal'],[1.35,'Fast'],[1.8,'Faster']])+
  row('Tips','Show the first-time tips again','tipsreset',[['go','Reset']])}
document.getElementById('mSet').addEventListener('click',()=>{paintSet();document.getElementById('setDlg').hidden=false});
document.getElementById('setList').addEventListener('change',e=>{if(e.target.id==='vSel'){SFX.setVoice(e.target.value);SFX.voice=true;SFX.speak('Touchdown!','pbp','pbp/td0');paintSet()}});
document.getElementById('setClose').addEventListener('click',()=>{document.getElementById('setDlg').hidden=true});
document.getElementById('setList').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k,v=b.dataset.v;
 if(k==='snd'){SFX.on=v==='true';try{sndTxt()}catch(x){}}else if(k==='voice'){SFX.voice=v==='true';if(SFX.voice)SFX.speak('Voices on.','pbp')}else if(k==='tipsreset'){PREF.tips={}}else if(k==='cpu')PREF[k]=+v;else if(k==='dctl'){PREF[k]=v;if(v!=='off')PREF.wd=true}else if(k==='look')App.setLook(v);else if(k==='cam')PREF[k]=v;else PREF[k]=v==='true';
 savePref();E.setPens(PREF.pen);E.setAsk(PREF.fk&&!(cur&&(cur.prac||cur.rtg)));F.setAim(PREF.aim);F.setCpuSpeed(PREF.cpu);F.setCtl(PREF.dctl);F.setCam(PREF.cam);paintSet()});
/* ---------- first-time tips: shown once each, the first time you need them ---------- */
const TIPS={
 call:['Call a play','Pick a play from the sheet, then tap Hike. Each play says what it beats. The coverage look tells you what the defense is showing.'],
 pocket:['Aim your pass','Put your finger down and drag. The dotted line is the throw, the ring is where it lands. Faint dots show where each receiver will be: put the ring on a dot. Let go to throw. Flick as you let go for a bullet, or hold still until it says TOUCH to float it over defenders. The ring under your QB is the pocket clock. Hold an arrow with your other thumb to slide away from the rush, or keep holding to roll out. Pump fake freezes defenders.'],
 air:['Go up for it','A white ring closes on the spot where the ball comes down. Press the button (or tap the field) just as it meets the circle and your receiver wins more of those catches. Too early is worse than not going up at all.'],
 airP:['Go up for it','A white ring closes on the spot where the ball comes down. Press ✕ / A just as it meets the circle and your receiver wins more of those catches. Too early is worse than not going up at all.'],
 run:['Run with it','Drag to steer. Juke to sidestep, Spin to slip a tackle, Stiff arm to shove the next tackler. Truck runs him over (best with a big back), Hurdle clears a man right in front of you but risks a fumble, Dive gets the last yard. Quarterbacks slide instead and can\'t be hit. Moves need a second to recharge.'],
 def:['Your defense','Match their personnel with a formation (more receivers, more DBs; heavy sets, more big guys up front). Then pick a call: Zone keeps it in front, Man is tight but risky, Blitz brings pressure. The ball is snapped when you pick (Enter keeps the same call). Your players run it.'],
 dctl:['Control a defender','You have the player in the blue ring. Drag on the field and he runs to your finger: chase the ball carrier, jump a route, or get after the quarterback. Let go and he goes back to his assignment. Switch takes over another man. Hit lays into the ball carrier, but you\'re out of the play if you miss; if a blocker has you, it\'s your move to beat him. When the ball is in the air, Swat is safe and Pick it is a gamble. Tap Just watch to go back to watching.'],
 pocketP:['Throw with a button','Every receiver has a button over his head. Tap it for a bullet, or hold it and let go for a lob over the defense. The throw leads him for you. Rings show who is open: green is open, yellow is tight, red is covered. The ring under your QB is the pocket clock. The left stick slides him away from the rush or rolls him out, and L1 / LB pump fakes.'],
 runP:['Run with it','The left stick steers. The buttons show Juke, Spin and Stiff arm, or flick the right stick: left or right to juke, down to spin, up to stiff arm. R2 / RT trucks, △ / Y hurdles and L1 / LB dives (or slides, with your quarterback). They each need a second to recharge.'],
 dctlP:['Control a defender','You have the player in the blue ring. The left stick moves him: chase the ball carrier, jump a route, or get after the quarterback. Let go and he goes back to his assignment. ○ / B switches to another man. ✕ / A is a big hit, or your move if a blocker has you. With the ball in the air, ✕ / A swats it and △ / Y goes for the pick.'],
 kick:['Kicking','Drag to aim, and lean into the wind. Press to snap, then press again while the bar is in the green. Take too long and they\'ll block it.']};
function tip(k){if(!TIPS[k]||(PREF.tips||{})[k])return;PREF.tips=PREF.tips||{};PREF.tips[k]=1;savePref();
 /* one tip at a time: a newer tip replaces one still open (it was already marked as seen) */
 document.querySelectorAll('#stage .tip').forEach(o=>{if(!o.dataset.live)o.remove()});
 const el=document.createElement('div');el.className='tip';el.innerHTML=`<b>${TIPS[k][0]}</b><p>${TIPS[k][1]}</p><button>Got it</button>`;
 const live=/^(pocket|run|air)/.test(k);if(live){F.pause(true);el.dataset.live=1}
 el.querySelector('button').onclick=e=>{e.stopPropagation();el.remove();if(live)F.pause(false)};el.addEventListener('pointerdown',e=>e.stopPropagation());$('stage').appendChild(el)}
/* kickoff slot for a matchup: also printed on the ticket (drive.js) */
function kickH(a,h,seed){return [...(a+h+(seed||''))].reduce((n,c)=>n*31+c.charCodeAt(0)&65535,7)}
function kick(a,h,seed){const n=kickH(a,h,seed);return World.rivalry(a,h)||n%3===0?'night':n%3===1?'noon':'late'}
window.App={_q:{sitTxt,wiseTxt,next:()=>next(),bench:b=>{cur.bench=b},set:setQuick,render,acts,art,famTxt,persLine,coach,PREF,save:savePref},startPractice,pullNeed,kick,pref:PREF,setLook(v){PREF.look=v;savePref();paintLook();paintSetup();if(window.Drive)Drive.focus();if(window.Hub&&Hub.L)Hub.render()},venueFor,show,startGame,exWorld,homeTeam:()=>{const f=window.Hub&&Hub.L&&Hub.L.follow;return f&&FBS.byId[f]?f:cfg.h},diff:()=>cfg.diff,teamOptions:()=>opts(),teamNames,newWorld:()=>{exL=null},_next:()=>next()};
window.claude?.hot?.snapshot?.(()=>({cfg:{a:cfg.a,h:cfg.h,side:cfg.side,qlen:cfg.qlen,screen:cfg.screen==='game'?'setup':cfg.screen}}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
document.getElementById('mHow').addEventListener('click',()=>{document.getElementById('howDlg').hidden=false});

document.getElementById('howClose').addEventListener('click',()=>{document.getElementById('howDlg').hidden=true});
document.getElementById('howDlg').addEventListener('click',e=>{if(e.target.id==='howDlg')e.target.hidden=true});
