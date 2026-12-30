/* Season mode screens: new season setup, the season hub (week, Top 25, standings, schedule,
   playoff + bowls, leaders, history) and save slots. */
{
const $=id=>document.getElementById(id),F=FBS,S=Season,esc=CFB.esc;
let L=null,tab='week',confSel=null,busy=false,toast='';
const T=id=>F.byId[id];
const chip=id=>{const t=T(id);return `<span class="chip" style="background:${t.c}">${esc(t.ab)}</span>`};
/* the school's helmet beside its chip (lists, polls, standings) */
const hchip=id=>{try{return Field.helmet(id)+chip(id)}catch(e){return chip(id)}};
const rk=id=>{const r=S.rankOf(L,id);return r?`<i class="rk">${r}</i>`:''};
const recTxt=id=>{const r=L.s.rec[id];return `${r.w}-${r.l}`};
const pips=n=>`<span class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const tn=id=>`${rk(id)}${hchip(id)}<b class="tnm">${esc(T(id).n)}</b>`;
const phaseTxt=()=>{const s=L.s;return s.phase==='reg'?`Week ${s.week} of ${s.regWeeks}`:s.phase==='done'?'Season complete':S.ROUND_N[{ccg:'ccg',post1:'cfp1',qf:'cfpq',sf:'cfps',final:'cfpf'}[s.phase]]};

/* ---------- team pickers grouped by conference ---------- */
const groups=()=>F.order.map(c=>`<optgroup label="${esc(F.confs[c].n)}">${F.confs[c].teams.map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('');
window.FBSOptions=groups;

/* ---------- new season ---------- */
const nf={team:'lsu',real:2,q:300,mode:'season',start:'pick',coach:'',small:null,elig:'2026',diff:2,manage:'light'};
const MAN={light:['Big calls only','You coach the games and make the big decisions (job offers). Your staff recruits, sets the lineup and runs the offseason.'],medium:['Recruiting + lineup','You run recruiting, the transfer portal and the depth chart. Staff hires and player meetings are handled for you.'],deep:['Everything','Every system is yours: recruiting, depth chart, staff, keeping players, the portal and signing day.']};
function rollSmall(){const pool=F.teams.filter(t=>t.p<=34&&t.id!==nf.small);nf.small=pool[Math.floor(Math.random()*pool.length)].id}
const newTeam=()=>nf.mode==='dynasty'&&nf.start==='small'?nf.small:nf.team;
function openNew(mode){nf.mode=mode==='dynasty'?'dynasty':'season';if(!nf.small)rollSmall();App.show('snew');$('nSel').innerHTML=groups();$('nSel').value=nf.team;$('nCoach').value=nf.coach;paintNew();saveList($('nSaves'),true)}
function paintNew(){
 const dyn=nf.mode==='dynasty',t=T(newTeam());
 $('nTitle').textContent=dyn?'New dynasty':'New season';
 $('nStartBox').hidden=!dyn;$('nManBox').hidden=!dyn;for(const b of $('nMan').children)b.setAttribute('aria-pressed',String(b.dataset.v===nf.manage));$('nManT').textContent=MAN[nf.manage][1];$('nCoachBox').hidden=!dyn;$('nPick').hidden=dyn&&nf.start==='small';$('nSmall').hidden=!(dyn&&nf.start==='small');
 for(const b of $('nStart').children)b.setAttribute('aria-pressed',String(b.dataset.v===nf.start));
 for(const b of $('nElig').children)b.setAttribute('aria-pressed',String(b.dataset.v===nf.elig));
 for(const b of $('nDiff').children)b.setAttribute('aria-pressed',String(+b.dataset.v===nf.diff));$('nT').style.background=t.c;$('nAb').textContent=t.ab;$('nNm').textContent=`${t.n} ${t.m}`;$('nCf').textContent=F.confs[t.conf].n;
 const stars=Math.max(1,Math.min(5,Math.round(t.p/20)));$('nPr').innerHTML=`<span>Program prestige</span><span class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=stars?'on':''}"></i>`).join('')}</span>`;
 const r=S.REALISM[nf.real-1];$('nRealN').textContent=r.n;$('nRealT').textContent=r.tip;$('nReal').value=nf.real;
 for(const b of $('nQ').children)b.setAttribute('aria-pressed',String(+b.dataset.v===nf.q));
 $('nGo').textContent=dyn?`Take the ${t.ab} job`:`Start ${2026} season`;
 document.getElementById('snew').style.setProperty('--ch',t.c);
}
$('nSel').addEventListener('change',e=>{nf.team=e.target.value;paintNew()});
$('nReal').addEventListener('input',e=>{nf.real=+e.target.value;paintNew()});
$('nQ').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nf.q=+b.dataset.v;paintNew()}});
$('nStart').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nf.start=b.dataset.v;paintNew()}});
$('nReroll').addEventListener('click',()=>{rollSmall();paintNew()});
$('nDiff').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nf.diff=+b.dataset.v;paintNew()}});
$('nElig').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nf.elig=b.dataset.v;paintNew()}});
$('nCoach').addEventListener('input',e=>{nf.coach=e.target.value});
$('nMan').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nf.manage=b.dataset.v;paintNew()}});
$('nGo').addEventListener('click',()=>{
 const o={mode:nf.mode,follow:newTeam(),realism:nf.real,qlen:nf.q,elig:nf.elig};if(nf.mode==='dynasty')o.coachName=nf.coach.trim()||Dyn.coachName();
 toast=keepAuto().trim();L=S.newLeague(o);L.diff=nf.diff;if(nf.mode==='dynasty'){L.manage=nf.manage;if(L.manage==='light'&&L.rc){L.rc.auto=true;L.staffAuto=true}}Store.save('auto',L);tab='week';openHub()});

/* ---------- hub ---------- */
function openHub(){App.show('hub');render()}
const TABS=[['week','This week'],['top25','Top 25'],['stand','Standings'],['sched','Schedule'],['cfp','Playoff'],['awards','Awards'],['lead','Leaders'],['records','Record book'],['hist','History']];
const TABS_D=[['week','This week'],['recruit','Recruiting'],['roster','Roster'],['depth','Depth chart'],['top25','Top 25'],['stand','Standings'],['sched','Schedule'],['cfp','Playoff'],['awards','Awards'],['lead','Leaders'],['career','Trophy case'],['records','Record book'],['hist','History']];
const isDyn=()=>L&&L.mode==='dynasty';
const man=()=>(L&&L.manage)||'deep';
/* ---------- big moments: a full-screen card the first time something big happens ---------- */
function moment(key,c,title,sub,lines,art){L.seen=L.seen||{};if(L.seen[key])return;L.seen[key]=1;try{Store.later('auto',L)}catch(e){}
 const el=document.createElement('div');el.className='moment';el.style.setProperty('--mc',c);
 el.innerHTML=`<div class="mbox">${art||(L&&L.rtg&&key.startsWith('r')?rtgArt():'')}<small>${sub}</small><b>${title}</b>${(lines||[]).map(x=>`<p>${x}</p>`).join('')}<button>Continue</button></div>${Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;background:${i%3?c:i%2?'#ffd21f':'#fff'}"></i>`).join('')}`;
 el.querySelector('button').onclick=()=>el.remove();document.body.appendChild(el);try{SFX.roar&&SFX.roar(1.4)}catch(e){}}
function moments(){if(!L||!L.s)return;const s=L.s,me=L.follow,t=T(me),y=L.year;
 if(s.phase==='done'&&s.champ===me){const h=L.history.at(-1);moment('nc'+y,t.c,'National champions',`${y} · ${esc(t.n)}`,[`${h.score[0]}-${h.score[1]} over ${esc(T(h.runner).n)}.`,`${s.rec[me].w}-${s.rec[me].l}. A season nobody here will forget.`])}
 L.seen=L.seen||{};if(s.phase==='done'){L.seen['cc'+y]=1;L.seen['cfp'+y]=1}
 if(L.rtg)try{rtgMoments()}catch(e){console.error(e)}
 const cf=t.conf;if(s.champs&&s.champs[cf]===me)moment('cc'+y,t.c,`${esc(F.confs[cf].n)} champions`,`${y} · ${esc(t.n)}`,[`${s.rec[me].w}-${s.rec[me].l}. You won the conference.`]);
 if(s.cfp&&s.cfp.seeds&&s.cfp.seeds.includes(me)){const sd=s.cfp.seeds.indexOf(me)+1;moment('cfp'+y,t.c,"You're in the Playoff",`${y} College Football Playoff`,[`No. ${sd} seed.${sd<=4?' First-round bye.':''}`])}
 if(isDyn()&&L.off&&L.off.step==='signing'){const cl=(L.off.signedIn||[]).slice().sort((a,b)=>(b.st||0)-(a.st||0)||b.o-a.o),top=cl[0],d=(L.off.devRep||[])[0];
  moment('sd'+y,t.c,'Signing day',`${esc(t.n)} · Class of ${y+1}`,[`${cl.length} new players.`,top?`Headliner: ${esc(D.nm(top))}, ${top.tr?'transfer':(top.st||2)+'-star'} ${top.g}, ${top.o} ovr.`:'',d&&d.to-d.from>=4?`Biggest offseason jump: ${esc(d.nm)} (${d.g}), ${d.from} to ${d.to}.`:''].filter(Boolean))}}
function render(){
 if(!L)return;const drv=window.Drive&&Drive.on();document.body.classList.toggle('lkd',!!drv);if(drv)try{Drive.sync();if(window.Phone)Phone.sync()}catch(e){console.error(e)}
 setTimeout(moments,350);const s=L.s,t=T(L.follow);if(isDyn()&&man()==='light'&&L.rc){L.rc.auto=true;L.staffAuto=true}
 $('hub').style.setProperty('--ch',t.c);
 $('hTeam').innerHTML=`${hchip(L.follow)}<span><b>${esc(t.n)}</b><small>${recTxt(L.follow)}${S.rankOf(L,L.follow)?` · No. ${S.rankOf(L,L.follow)}`:''} · ${esc(F.confs[t.conf].n)}</small></span>${pips(S.stars(S.prestige(L,L.follow)))}`;
 $('hPhase').textContent=`${s.year} · ${phaseTxt()}`;
 const groups=GRP();if(tab==='hist')tab='records';if(!groups.some(g=>g[2].includes(tab)))tab='week';
 const cur=groups.find(g=>g[2].includes(tab));lastSub[cur[0]]=tab;const fresh=shown!==tab;shown=tab;
 $('hTabs').innerHTML=groups.map(([k,n,subs])=>`<button data-g="${k}" aria-selected="${k===cur[0]}">${n}</button>`).join('');
 const subN=Object.fromEntries(TABS_D.concat(TABS,[['tstats','Team stats'],['news','News'],['week','This week'],['prog','Program'],['stubs','Ticket stubs'],['books','Yearbooks']],drv&&innerWidth<700?[['tstats','Stats'],['stubs','Stubs'],['books','Books'],['career','Trophies'],['records','Records']]:[]));/* short names keep a phone's sections on one line */
 const subBar=cur[2].length>1?`<div class="cchips subtabs">${cur[2].map(k=>`<button data-t="${k}" aria-pressed="${k===tab}">${subN[k]}</button>`).join('')}</div>`:'';
 const f={week,news:newsTab,prog,top25,stand,sched,cfp,lead,hist,recruit,roster,depth,career,awards:awardsTab,records,tstats,stubs:()=>Drive.stubs(),books:()=>Book.shelf(L)}[tab];
 $('hBody').innerHTML=(toast?`<div class="toastd" role="status">${esc(toast)}</div>`:'')+subBar+f();toast='';bind();if(drv&&tab==='week')try{Drive.after(fresh)}catch(e){console.error(e)}
 {const ac=$('hBody').querySelector('.rtgc .avc');if(ac&&L.rtg)ac.onclick=e=>{const b=e.target.closest('[data-av]');if(!b)return;const v=b.dataset.v;L.rtg.av[b.dataset.av]=v==='true'?true:v==='false'?false:+v;Store.save('auto',L);render()}}
 if(tab==='news'||tab==='week')try{autoStory()}catch(e){}
}
const GRP_S=[['week','Home',['week','news']],['league','League',['top25','stand','sched','cfp','lead','tstats']],['awr','Legacy',['books','prog','awards','records']]];
const GRP_D=[['week','Home',['week','news']],['team','Team',['recruit','depth','roster']],['league','League',['top25','stand','sched','cfp','lead','tstats']],['awr','Legacy',['books','career','prog','awards','records']]];
/* the Drive look: the field replaces the schedule page, and the ticket stubs get their own page under Legacy */
const GRP=()=>{const G=isDyn()?GRP_D:GRP_S;return window.Drive&&Drive.on()?G.map(([k,n,s])=>k==='week'?[k,'Season',s]:k==='awr'?[k,n,['stubs',...s]]:k==='league'?[k,n,s.filter(x=>x!=='sched')]:[k,n,s]):G};
const lastSub={};let shown='';
$('hBody').addEventListener('click',e=>{const b=e.target.closest('.subtabs [data-t]');if(b){tab=b.dataset.t;shown='';render();if(!(tab==='week'&&$('hBody').querySelector('.dvf')))$('hBody').scrollTop=0}});
$('hTabs').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){const g=GRP().find(x=>x[0]===b.dataset.g);tab=lastSub[g[0]]||g[2][0];shown='';render();if(!(tab==='week'&&$('hBody').querySelector('.dvf')))$('hBody').scrollTop=0;tabIn()}});
/* switching sections: the new page slides up into place (not on every refresh) */
function tabIn(){const e=$('hBody');e.classList.remove('tabin');void e.offsetWidth;e.classList.add('tabin');setTimeout(()=>e.classList.remove('tabin'),450)}
$('hBack').addEventListener('click',()=>App.show('menu'));
$('hSaves').addEventListener('click',()=>openSaves());

function gameRow(g,mine){
 const fin=g.played,aw=fin&&g.as>g.hs;
 return `<div class="gr${mine?' mine':''}">${g.name?`<div class="gn">${esc(g.name)}</div>`:''}
  <div class="gt${fin&&aw?' w':''}">${tn(g.a)}<small>${recTxt(g.a)}</small><em>${fin?g.as:''}</em></div>
  <div class="gt${fin&&!aw?' w':''}">${tn(g.h)}<small>${recTxt(g.h)}</small><em>${fin?g.hs:''}</em></div>
  ${fin&&g.ot?`<div class="gx">Final · ${g.ot>1?g.ot+'OT':'OT'}</div>`:fin?'<div class="gx">Final</div>':`<div class="gx">${g.neutral?esc(g.site||'Neutral site'):'at '+esc(T(g.h).n)}</div>`}</div>`;
}
/* saves only live on this device unless you sign in: a reminder early in your first season, then once after each season */
function keepCard(){if(Store.user||Store.online==='claude'||L.rtg&&L.rtg.done)return '';const b=Store.bk(),key=L.follow+L.year,end=L.s.phase==='done';
 if(b.no===key+(end?'e':'')||!(end?!b.at||Date.now()-b.at>864e5:!b.at&&!b.no&&(L.s.phase!=='reg'||L.s.week>=4)))return '';
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone;
 return `<div class="sheet keepc"><div class="sh y">Keep this save safe</div><div class="pad note">It's only on this device, and a phone can clear a website's data if you don't open it for a while. ${Store.canSignIn?'Sign in to keep a copy online, or save':'Save'} a backup file.${ios?' Adding Gameday to your Home Screen also helps protect it.':''}</div>
  <div class="keepb">${Store.canSignIn?'<button class="sbtn go" data-act="ksign">Sign in with Google</button>':''}<button class="sbtn" data-act="kback">Back up</button><button class="sbtn" data-act="kno">Not now</button></div></div>`}
function backup(k){const t=Store.exportSlot(k);if(!t)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=`Gameday-${k}-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove()}
const keepNo=()=>Store.bkSet({no:L.follow+L.year+(L.s.phase==='done'?'e':'')});
function week(){
 const s=L.s;
 if(L.retired)return retiredView();
 if(s.phase==='done'&&isDyn()&&L.off&&!L.off.finished)return offseason();
 if(s.phase==='done'){const c=s.champ,h=L.history.at(-1);
  return `<div class="champ" style="--cc:${T(c).c}"><span>National champions</span><b>${esc(T(c).n)}</b><small>${h.score[0]}-${h.score[1]} over ${esc(T(h.runner).n)}</small></div>
  <div class="dcols"><div>${awardsBlock()}</div><div>
  <div class="sheet"><div class="sh">Your season<span>${esc(T(L.follow).n)}</span></div><div class="pad big">${h.me.w}-${h.me.l}${h.me.rank?` · Final rank No. ${h.me.rank}`:' · Unranked'}</div>
  ${h.me.pres?`<div class="pad presd">Program prestige ${pips(S.stars(h.me.pres[1]))}<span>${presTxt(h.me.pres)}</span></div>`:''}
  ${h.me.post.map(p=>`<div class="pad">${p.won?'Won':'Lost'} the ${esc(p.n)}</div>`).join('')}</div>
  ${Book.btn(s.year)}${L.rtg?rtgCard():''}
  ${keepCard()}<button class="next" id="hNextSeason">Start ${L.year+1} season</button></div></div>`}
 const mg=S.myGame(L),wg=S.weekGames(L,s.week),played=wg.find(g=>g.played&&(g.a===L.follow||g.h===L.follow));
 let me='';
 if(mg){
  me=`<div class="mu2" style="--ta:${T(mg.a).c};--th:${T(mg.h).c}">
   ${mg.name||mg.riv?`<div class="mn">${esc(mg.name||mg.riv)}</div>`:''}${mg.wx&&mg.wx!=='clear'?`<span class="wxt">${esc(CFB.WX[mg.wx].n)}</span>`:''}
   <div class="mhm">${Field.helmet(mg.a,1,'hmb')}${Field.helmet(mg.h,-1,'hmb')}</div><div class="mt"><div>${rk(mg.a)}<b>${esc(T(mg.a).ab)}</b><small>${esc(T(mg.a).n)} · ${recTxt(mg.a)}</small></div><span>${mg.neutral?'vs':'at'}</span><div class="r">${rk(mg.h)}<b>${esc(T(mg.h).ab)}</b><small>${esc(T(mg.h).n)} · ${recTxt(mg.h)}</small></div></div>
   <div class="mb">${L.rtg&&!L.rtg.done&&!S.rtgStarts(L)?'<button class="go" id="hPlay">Suit up</button>':'<button class="go" id="hPlay">Play it</button>'}<button id="hQuick">Quick Call</button><button id="hSim">Sim it</button></div>${L.rtg&&!L.rtg.done&&!S.rtgStarts(L)?'<small class="mbn">You\'re QB2. You go in if the starter gets hurt or it turns into a blowout.</small>':''}</div>`}
 else if(played)me=`<div class="sheet"><div class="sh y">Your game · Final</div>${gameRow(played,true)}</div>`;
 else me=`<div class="sheet"><div class="sh gr">Your game</div><div class="pad">${s.phase==='reg'?'Bye week. Rest up.':'No game for you this round.'}</div></div>`;
 const big=wg.filter(g=>g.type!=='reg'||S.rankOf(L,g.a)||S.rankOf(L,g.h)).filter(g=>!(g.a===L.follow||g.h===L.follow));
 const label=s.phase==='reg'?'Around the country':S.ROUND_N[wg[0]?.type]||'Games';
 const chk=Store.list().find(x=>x.k==='check'&&x.at);
 const nextBtn=mg?'':`<button class="next" id="hNext">${nextLabel()}</button>`;
 if(window.Drive&&Drive.on()){const todo=isDyn()?todoCard(mg,played):'',n=Math.max(0,(todo.match(/class="todo(?: tall)?"/g)||[]).length-(mg||(!played&&s.phase!=='reg')?1:0));
  const ph=window.Phone&&Phone.on()?Phone.card(isDyn()?manSeg():''):'',un=ph?Phone.unread():0;
  return `<div class="wk dvwk">${Drive.field({todo:ph?un:n,texts:!!ph,next:nextLabel()})}
  ${chk&&!mg&&played?`<button class="redo" id="hRedo">Replay your last game</button>`:''}
  ${planCard(mg)}${ph||todo.replace('class="sheet"','class="sheet todoc"')}${keepCard()}${L.rtg?rtgCard()+watchCard():''}${isDyn()?seatCard()+injCard():''}
  ${s.vote&&s.phase!=='done'?awardsBlock(1):''}${seasonCard()}${starsCard()}${topStories()}
  <div class="sheet"><div class="sh">${label}<span>${wg.filter(g=>g.played).length}/${wg.length} final</span></div>${big.slice(0,8).map(g=>gameRow(g)).join('')||'<div class="pad">No ranked matchups this week.</div>'}${big.length>8?`<details class="moreg"><summary>${big.length-8} more</summary>${big.slice(8).map(g=>gameRow(g)).join('')}</details>`:''}</div>
  <div class="row2"><button class="ghost" id="hToPost">${s.phase==='reg'?'Sim to the postseason':'Sim to season end'}</button><button class="ghost" data-act="look" data-v="classic">Use the classic look</button></div></div>`}
 return `<div class="wk">${me}
  ${chk&&!mg&&played?`<button class="redo" id="hRedo">Replay your last game</button>`:''}
  ${nextBtn}
  ${L.rtg?rtgCard():''}
  ${L.rtg?watchCard():''}
  ${planCard(mg)}${mg?pregame(mg):''}
  ${isDyn()?todoCard(mg,played):''}
  ${keepCard()}
  ${isDyn()?seatCard():''}
  ${isDyn()?injCard():''}
  ${s.vote&&s.phase!=='done'?awardsBlock(1):''}
  ${seasonCard()}
  ${starsCard()}
  ${topStories()}
  <div class="row2"><button class="ghost" id="hToPost">${s.phase==='reg'?'Sim to the postseason':'Sim to season end'}</button></div>
  <div class="sheet"><div class="sh">${label}<span>${wg.filter(g=>g.played).length}/${wg.length} final</span></div>${big.slice(0,8).map(g=>gameRow(g)).join('')||'<div class="pad">No ranked matchups this week.</div>'}${big.length>8?'<button class="more" data-act="tab" data-v="sched">All games</button>':''}</div></div>`;
}
/* coaching seat: where your job security is heading, your contract, the Coach of the Year race and schools that are watching you */
function seatCard(){const s=L.s;if(s.phase==='done'||L.mode!=='dynasty')return '';let ls,race,wat;try{ls=D.liveSec(L);race=D.coyRace(L,5);wat=D.watching(L)}catch(e){return ''}if(!ls)return '';
 const v=ls.proj,col=v<25?'#d93025':v<55?'#f2a900':'#1e9e4a',arrow=ls.trend>=3?'▲':ls.trend<=-3?'▼':'▶';
 const msg=v<25?'Hot seat. Your AD is talking to other coaches.':v<40?'Your AD wants to see wins, now.':v<55?'The athletic director is watching.':v<80?'Your job is safe.':'Untouchable. Expect an extension.';
 const played=s.games.some(g=>g.played&&g.type==='reg');
 return `<div class="sheet seat"><div class="sh">Your seat<span>Contract: ${ls.yrs} year${ls.yrs===1?'':'s'} left</span></div>
  <div class="sec"><div class="secl"><span>Job security, heading for</span><span>${v}/100 <i class="ar" style="color:${col}">${arrow}</i></span></div><div class="tr"><i style="width:${v}%;background:${col}"></i></div><p>${msg}</p></div>
  ${wat.length?`<div class="pad note"><b>Schools watching you:</b> ${wat.map(id=>chip(id)+' '+esc(T(id).n)).join(' · ')}. Their coaches are on the hot seat; win and they may call after the season.</div>`:''}
  ${played?`<div class="coyr"><div class="sh2">Coach of the Year race</div>${race.map((x,i)=>`<div class="cy${x.me?' me':''}"><i>${i+1}</i>${chip(x.id)}<b>${esc(x.n)}${x.me?' (you)':''}</b><small>${esc(T(x.id).ab)} · ${x.w}-${x.l}</small></div>`).join('')}</div>`:''}</div>`}
/* the dynasty to-do list: what needs you this week, in plain words */
function todoCard(mg,played){
 const m=man(),s=L.s,it=[],rc=L.rc;
 const row=(done,t,sub,btn,act)=>`<div class="todo${done?' dn':''}"><span class="ck" aria-hidden="true">${done?'✓':''}</span><div><b>${t}</b>${sub?`<small>${sub}</small>`:''}</div>${btn&&!done?`<button class="sbtn go" ${act}>${btn}</button>`:''}</div>`;
 if(rc&&s.phase==='reg'){
  const left=D.hoursMax(L)-D.hoursUsed(L),com=rc.signed.length;
  if(m==='light')it.push(row(true,'Recruiting',`Your staff is on it · ${com} of ${rc.slots} commit${(rc.slots)===1?'':'s'} so far`));
  else it.push(row(left<=0,left>0?`Spend your recruiting hours`:'Recruiting hours spent',left>0?`${left} hour${left===1?"":"s"} left this week${rc.auto?'. Your staff uses what you leave.':'. Unused hours are lost.'} · ${com} of ${rc.slots} commit${(rc.slots)===1?'':'s'}`:`${com} of ${rc.slots} commit${(rc.slots)===1?'':'s'} so far`,'Recruit','data-act="tab" data-v="recruit"'));
 }
 try{const sec=L.coach&&L.coach.sec;if(sec!=null&&sec<35&&s.phase==='reg')it.push(row(false,'Hot seat',`Job security ${sec}/100. Your AD wants results this year.`))}catch(e){}
 const inj=(s.inj||[]).filter(x=>s.week-x.wk<=1&&(L.ros[L.follow]||[]).some(p=>p.id===x.id&&p.inj));
 if(inj.length){if(m==='light')it.push(row(true,`${inj.length} player${inj.length>1?'s':''} hurt`,`Your staff moved the backups up: ${inj.map(x=>esc(x.nm)+' ('+x.g+')').join(', ')}`));
  else it.push(row(s.lineupSeen===s.week,`${inj.length} player${inj.length>1?'s':''} hurt`,inj.map(x=>{const p=(L.ros[L.follow]||[]).find(q=>q.id===x.id),w=p?p.inj:x.w;return `${esc(x.nm)} (${x.g}${x.t?', '+esc(x.t):''}) ${p.se?'out for the season':'out '+w+' wk'}`}).join(' · '),'Check lineup','data-act="tab" data-v="depth"'))}
 const ask=s.ask;if(ask&&isDyn()&&ask.wk>=s.week-1){const p=L.ros[L.follow].find(x=>x.id===ask.pid);
  if(!ask.done&&p)it.push(`<div class="todo tall"><span class="ck" aria-hidden="true"></span><div><b>${esc(ask.nm)} (${ask.g}) wants to transfer</b><small>${p.o} ovr backup, unhappy with his playing time. Promise him snaps and start him in half the games left, or let him go now. Ignore him and he's likely gone after the season.</small></div><div class="act2"><button class="sbtn go" data-act="ask" data-v="promise">Promise snaps</button><button class="sbtn x" data-act="ask" data-v="go">Let him go</button></div></div>`);
  else if(ask.done)it.push(row(true,`${esc(ask.nm)} asked to transfer`,{promise:'You promised him playing time. Start him in half the games left.',gone:'He left the team.',staff:'Your staff talked him into staying.',ignored:'You never answered. He stayed, unhappy.'}[ask.done]||''))}
 it.push(row(!!played||(!mg&&s.phase==='reg'),mg?`Play or sim your game`:played?'Game played':'No game this week',mg?`${S.rankOf(L,mg.a===L.follow?mg.h:mg.a)?'Ranked opponent. ':''}${esc(T(mg.a===L.follow?mg.h:mg.a).n)} is ${recTxt(mg.a===L.follow?mg.h:mg.a)}`:''));
 const seg=manSeg(1);
 return `<div class="sheet"><div class="sh y">To do this week</div>${it.join('')}<div class="pad"><small>Nothing on this list is required. Move on to the next week whenever you're ready.</small></div><div class="pad mfoot2"><small>You run:</small>${seg}</div></div>`;
}
/* how much of the program you run yourself */
function manSeg(bare){const m=man(),seg=`<div class="manseg">${Object.entries(MAN).map(([k,v])=>`<button data-act="man" data-v="${k}" aria-pressed="${m===k}">${v[0]}</button>`).join('')}</div>`;
 return bare?seg:`<div class="pad mfoot2"><small>You run:</small>${seg}</div>`
}
/* pregame: what kind of game this is, what's riding on it, and three keys */
function pregame(mg,raw){const s=L.s,me=L.follow,op=mg.a===me?mg.h:mg.a,home=mg.h===me&&!mg.neutral,r=s.rec[me],ro=s.rec[op],rkM=S.rankOf(L,me),rkO=S.rankOf(L,op),tO=T(op),tM=T(me);
 const rv=World.rivalry(mg.a,mg.h);
 const kind=mg.type&&/^(p1|q|s|f)/.test(mg.id||'')?'College Football Playoff':mg.type==='ccg'?'Conference championship':mg.type==='bowl'||mg.name&&/Bowl/.test(mg.name)?'Bowl game':rv?'Rivalry week':rkM&&rkO?'Top 25 showdown':home?'Home game':'Road game';
 const st=[];
 if(s.phase==='reg'){if(r.w===5)st.push('A win makes you bowl eligible.');if(rkO&&!rkM&&r.w>=r.l)st.push(`Beat a ranked team and you'll likely enter the Top 25.`);if(rkM&&!rkO)st.push(`You're ranked and they're not. A loss would hurt.`);if(rkM&&rkO)st.push(rkO<rkM?'Win and you jump them in the poll.':'Hold serve and stay ahead of them.');
  if(r.l===0&&r.w>=6)st.push(`Still unbeaten. ${12-r.w-r.l} to go.`);
  if(rv){const e=(L.rivT||{})[World.rivKey(mg.a,mg.h)];
   st.unshift(e&&e.h?`${rv.n}.${rv.tr?` The ${rv.tr} is on the line:`:''} ${T(e.h).n} ${e.st===1?'won it last time':rv.tr?'has held it '+e.st+' straight':'has won '+e.st+' straight'}. Series in your league: ${tM.ab} ${e.w[me]||0}, ${tO.ab} ${e.w[op]||0}.`:`${rv.n}${rv.tr?`, for the ${rv.tr}`:''}. Bragging rights for a year.`)}}
 else if(kind==='College Football Playoff')st.push('Win or go home.');
 /* the big-game buildup: the national pregame show comes to campus, upset alerts */
 const big=(rkM&&rkO&&rkM<=12&&rkO<=12)||(rv&&(rkM&&rkM<=10||rkO&&rkO<=10))||(s.phase!=='reg'&&kind!=='Bowl game');
 if(big&&s.phase==='reg')st.unshift(`The national pregame show is live from ${home?'your campus':mg.neutral?'the game site':T(mg.h).n+"'s campus"} this morning. Everyone is watching.`);
 if(rkO&&rkO<=10&&(!rkM||rkM>rkO+10))st.push(`Upset alert: nobody outside your building gives you a chance. Win this and you're the story of the week.`);
 else if(rkM&&rkM<=10&&(!rkO||rkO>rkM+10)&&ro.w>=r.w-2&&s.phase==='reg')st.push(`Trap game: they're better than their ranking. Don't look ahead.`);
 if(isDyn()&&L.s.ad&&s.phase==='reg'){const g=(L.s.ad.goals||[]).find(x=>x.k==='wins');if(g){const need=g.v-r.w,left=12-r.w-r.l;if(need>0&&need>=left-1)st.push(`Your AD wants ${g.v} win${(g.v)===1?'':'s'}. You need ${need} of your last ${left}.`)}}
 /* keys: their best player, the matchup on each side of the ball */
 const keys=[];
 try{if(L.ros&&L.ros[op]){const u=D.lineup(L,op);const best=Object.values(u).filter(p=>p&&!p.walk&&!/^(OL|OT|OG|C|K|P|LS)$/.test(p.g)).sort((a,b)=>b.o-a.o)[0];if(best)keys.push(`Watch ${esc(D.nm(best))}, their ${best.g} (${best.o} ovr).`)}}catch(e){}
 keys.push(tM.o>=tO.d+4?'Your offense should move the ball. Stay aggressive.':tM.o<=tO.d-4?'Their defense is better than your offense. Be patient and take the short stuff.':'Even matchup when you have the ball.');
 /* their coordinators (Dynasty): what to expect and how to line up */
 try{if(isDyn()&&op!==me){const S=D.aiStaff(L,op),ot={air:`Their OC (${esc(S.oc.n)}) runs the air raid: lots of 4 and 5 wide. Nickel and Dime.`,power:`Their OC (${esc(S.oc.n)}) runs power: heavy sets. Line up in the 4-3 or goal line.`}[S.oc.sty],dt={blitz:`Their DC (${esc(S.dc.n)}) blitzes a lot. Get the ball out quick.`,soft:`Their DC (${esc(S.dc.n)}) plays bend-don't-break. Take the short stuff.`}[S.dc.sty];if(ot||dt)keys.push(ot||dt)}}catch(e){}
 keys.push(tO.o>=tM.d+4?'Their offense can hurt you. Mix up your coverages.':tO.o<=tM.d-4?'Your defense has the edge. Bring pressure.':'Even matchup when they have the ball.');
 if(raw)return {kind,st,keys,rv,m:[tM.o,tO.d,tO.o,tM.d]};
 return `<div class="sheet pg" style="--tc:${tO.c}"><div class="sh y">${kind}${home?'<span>Home</span>':mg.neutral?'<span>Neutral site</span>':'<span>Away</span>'}</div>
  ${(()=>{try{const v=App.venueFor({site:mg.neutral?(mg.site||mg.name||'Neutral site'):null,H:T(mg.h)});return `<div class="pgv">${esc(v.n)}${v.nick?` · “${esc(v.nick)}”`:''}${v.sub?` · ${esc(v.sub)}`:''}${v.cap?` · ${v.cap.toLocaleString('en-US')} seats`:''}</div>`}catch(e){return ''}})()}
  ${st.length?`<div class="pgst">${st.slice(0,3).map(x=>`<p>${x}</p>`).join('')}</div>`:''}
  <div class="pgk"><small>Keys to the game</small>${keys.map((k,i)=>`<div><i>${i+1}</i><span>${k}</span></div>`).join('')}</div>
  <div class="pgm"><div><small>Your O / their D</small><b>${tM.o} <em>vs</em> ${tO.d}</b></div><div><small>Their O / your D</small><b>${tO.o} <em>vs</em> ${tM.d}</b></div><div><small>${esc(tO.ab)}</small><b>${ro.w}-${ro.l}</b></div></div></div>`}
/* the weekly game plan: a short scouting report and two things to work on */
function planCard(mg){if(!mg||!S.planOK(L))return '';const c=S.scout(L,mg);if(!c)return '';
 const on=S.planOf(L,mg),t=c.t,B=Field.BOOKS[Field.bookOf(t)],P=S.PLANS,ks=Object.keys(P),by=ks.slice().sort((a,b)=>c.G[a].d-c.G[b].d),lo=by[0],hi=by[by.length-1],light=isDyn()&&L.manage==='light'&&!(L.s.plan&&L.s.plan.g===mg.id);
 const say={bal:'They mix the run and the pass.',air:'They throw it all over: four and five wide.',spread:'They spread you out and throw it quick.',power:'They line up big and run it at you.',option:'They run the option: quarterback keeps it or pitches it.'}[Field.bookOf(t)],d={blitz:' Their defense blitzes a lot.',soft:' Their defense gives up short stuff to stop the big play.'}[t.dsty]||'';
 const btn=k=>{const g=c.G[k],i=on.includes(k);return `<button data-act="plan" data-v="${k}" aria-pressed="${i}"><b>${P[k].n}</b><small>${g.lv==='weak'?`Their ${P[k].w} ${/s$/.test(P[k].w)?'are':'is'} a weak spot`:g.lv==='strong'?`Their ${P[k].w} ${/s$/.test(P[k].w)?'are':'is'} a strength`:`Their ${P[k].w} ${/s$/.test(P[k].w)?'are':'is'} about average`}</small></button>`};
 return `<div class="sheet plc" id="planC"><div class="sh y">Game plan<span>${esc(T(c.op).n)}</span></div>
  <div class="plr"><p>${say}${d}</p><p>Best thing about them: their ${P[hi].w} (${c.G[hi].o}). Softest: their ${P[lo].w} (${c.G[lo].o}).</p>${c.star?`<p>Watch ${esc(c.star.n)}, ${c.star.k}, rated ${c.star.o}.</p>`:''}</div>
  <div class="plh"><b>${light?'Your staff picked these':on.length===2?'You worked on these all week':on.length?'Pick one more':'Pick two things to work on this week'}</b><small>Those players play better in this game. It helps most against a weak spot.</small></div>
  <div class="plb"><h3>Offense</h3>${ks.filter(k=>P[k].s==='o').map(btn).join('')}<h3>Defense</h3>${ks.filter(k=>P[k].s==='d').map(btn).join('')}</div></div>`}
/* your stars: who's carrying your team this year */
function starsCard(){const me=L.follow,s=L.s;if(s.week<2&&s.phase==='reg')return '';const out=[];
 const top=(k,f,lab)=>{const p=S.leaders(L,k,400).find(x=>x.tid===me);if(p&&p[k]>0)out.push({p,txt:f(p),lab})};
 top('py',p=>`${p.py.toLocaleString()} yds, ${p.ptd} TD, ${p.int||0} INT`,'Passing');top('ry',p=>`${p.ry.toLocaleString()} yds, ${p.rtd} TD`,'Rushing');top('recy',p=>`${p.rec} rec, ${p.recy.toLocaleString()} yds, ${p.rtd2||0} TD`,'Receiving');top('tk',p=>`${p.tk} tackle${(p.tk)===1?'':'s'}, ${p.sk||0} sack${(p.sk||0)===1?'':'s'}`,'Defense');
 if(!out.length)return '';let w=[];try{w=s.week>=2?Awards.watch(L,10):[]}catch(e){}
 return `<div class="sheet"><div class="sh">Your stars</div>${out.map(x=>{const hr=w.findIndex(h=>h.tid===me&&h.nm===x.p.nm);return `<div class="news"><b>${esc(x.p.nm)}</b><span>${x.lab} · ${x.txt}</span>${hr>=0?`<span class="ok">No. ${hr+1} in the Heisman race</span>`:''}</div>`}).join('')}</div>`}
/* one glance at your season */
function seasonCard(){
 const s=L.s,me=L.follow,r=s.rec[me],rkn=S.rankOf(L,me),cf=T(me).conf,cs=cf!=='IND'?S.confStand(L,cf):null,cpos=cs?cs.indexOf(me)+1:0;
 let cr='';try{if(isDyn()&&L.rc){const n=D.classRank(L);cr=n?`<div><b>No. ${n}</b><small>Recruiting class</small></div>`:''}}catch(e){}
 return `<div class="dsum sc">
  <div class="y"><b>${r.w}-${r.l}</b><small>Record</small></div>
  <div><b>${rkn?'No. '+rkn:'NR'}</b><small>AP poll</small></div>
  ${cpos?`<div><b>${cpos}${['th','st','nd','rd'][cpos%10>3||[11,12,13].includes(cpos%100)?0:cpos%10]}</b><small>${esc(F.confs[cf].n)}</small></div>`:''}${cr}</div>`;
}
function presTxt([a,b]){const d=Math.round((b-a)*10)/10;return d>0?`Up ${d} (${Math.round(b)}/100)`:d<0?`Down ${-d} (${Math.round(b)}/100)`:`Steady (${Math.round(b)}/100)`}
function nextLabel(){const s=L.s;return s.phase==='reg'?(s.week<s.regWeeks?`Next: week ${s.week+1}`:'Next: championship week'):s.phase==='ccg'?'Sim title games, reveal the playoff':s.phase==='final'?'Sim the title game':'Sim this round'}
let pollMode='ap';
function top25(){
 const late=L.s.phase!=='reg'||L.s.week>=L.s.regWeeks-4;
 if(late&&pollMode==='cfp'&&!L.s.cfp){const c=S.cfpRank(L).slice(0,25);return pollChips(late)+`<div class="sheet"><div class="sh y">Playoff committee rankings<span>${esc(phaseTxt())}</span></div>${c.map((id,i)=>`<div class="pr${id===L.follow?' me':''}${i?'':' p1'}"${i?'':` style="--tc:${T(id).c}"`}><i>${i+1}</i>${hchip(id)}<b>${esc(T(id).n)}</b><small>${recTxt(id)}</small><em>${i<12?'In':''}</em></div>`).join('')}<div class="pad note">The committee weighs strength of schedule more than the poll does. Seeds 1–4 get byes.</div></div>`}
 const p=L.s.polls.at(-1),prev=L.s.polls.at(-2)||[];
 if(late&&!L.s.cfp)return pollChips(late)+top25b(p,prev);return top25b(p,prev)}
const pollChips=late=>`<div class="cchips"><button data-act="poll" data-v="ap" aria-pressed="${pollMode==='ap'}">AP Top 25</button><button data-act="poll" data-v="cfp" aria-pressed="${pollMode==='cfp'}">Committee rankings</button></div>`;
function top25b(p,prev){
 return `<div class="sheet"><div class="sh">${L.s.phase==='done'?'Final Top 25':L.s.cfp?'CFP rankings':'Top 25'}<span>${esc(phaseTxt())}</span></div>${p.map((id,i)=>{const pi=prev.indexOf(id),d=pi<0?'new':pi-i;
  return `<div class="pr${id===L.follow?' me':''}${i?'':' p1'}"${i?'':` style="--tc:${T(id).c}"`}><i>${i+1}</i>${hchip(id)}<b>${esc(T(id).n)}</b><small>${recTxt(id)}</small><em class="${d==='new'||d>0?'up':d<0?'dn':''}">${d==='new'?'New':d>0?'+'+d:d<0?d:'–'}</em></div>`}).join('')}</div>`;
}
function stand(){
 const c=confSel||T(L.follow).conf,cs=F.order.filter(k=>k!=='IND');
 const st=c==='IND'?F.confs.IND.teams.map(t=>t.id):S.confStand(L,c);
 return `<div class="cchips">${cs.concat('IND').map(k=>`<button data-c="${k}" aria-pressed="${k===c}">${esc(F.confs[k].n)}</button>`).join('')}</div>
 <div class="sheet"><div class="sh">${esc(F.confs[c].n)}${L.s.champs[c]?`<span>Champion: ${esc(T(L.s.champs[c]).n)}</span>`:''}</div>
 <table class="st"><thead><tr><th>Team</th><th>Conf</th><th>All</th><th>PF</th><th>PA</th></tr></thead><tbody>${st.map(id=>{const r=L.s.rec[id];
  return `<tr class="${id===L.follow?'me':''}"><td>${tn(id)}</td><td>${r.cw}-${r.cl}</td><td>${r.w}-${r.l}</td><td>${r.pf}</td><td>${r.pa}</td></tr>`}).join('')}</tbody></table></div>`;
}
function sched(){
 const gs=L.s.games.filter(g=>g.a===L.follow||g.h===L.follow).sort((a,b)=>a.wk-b.wk);
 return `<div class="sheet"><div class="sh">${esc(T(L.follow).n)} schedule<span>${recTxt(L.follow)}</span></div>${gs.map(g=>{const home=g.h===L.follow,opp=home?g.a:g.h,won=g.played&&S.winner(g)===L.follow;
  const sc=g.played?`<em class="${won?'w':'l'}">${won?'W':'L'} ${home?g.hs:g.as}-${home?g.as:g.hs}</em>`:`<em>${g.wk===L.s.week?'This week':''}</em>`;
  return `<div class="sr"><i>${g.type==='reg'?'Wk '+g.wk:esc((g.name||'').split(' · ').pop())}</i><span>${g.neutral?'vs':home?'vs':'at'}</span>${tn(opp)}${sc}</div>`}).join('')}</div>`;
}
function cfp(){
 const s=L.s,seeds=S.project(L),real=!!s.cfp,G=id=>s.games.find(g=>g.id===id);
 const round=(ids,title)=>{const gs=ids.map(G).filter(Boolean);return gs.length?`<div class="sheet"><div class="sh y">${title}</div>${gs.map(g=>gameRow(g,g.a===L.follow||g.h===L.follow)).join('')}</div>`:''};
 const bowls=s.games.filter(g=>g.type==='bowl');
 return `<div class="sheet"><div class="sh">${real?'Playoff field':'Projected playoff field'}<span>12 teams</span></div>${seeds.map((id,i)=>`<div class="pr${id===L.follow?' me':''}${i?'':' p1'}"${i?'':` style="--tc:${T(id).c}"`}><i>${i+1}</i>${hchip(id)}<b>${esc(T(id).n)}</b><small>${recTxt(id)}</small><em>${Object.values(s.champs).includes(id)?'Champ':i<4?'Bye':''}</em></div>`).join('')}
  ${real?'':'<div class="pad note">Four Power 4 champions and the top Group of 6 champion get in automatically. Notre Dame gets in if it is ranked in the top 12. Seeds 1-4 get byes.</div>'}</div>
  ${round(['f'],'National championship')}${round(['s0','s1'],'Semifinals')}${round(['q0','q1','q2','q3'],'Quarterfinals')}${round(['p10','p11','p12','p13'],'First round')}
  ${bowls.length?`<div class="sheet"><div class="sh o">Bowl games<span>${bowls.length}</span></div>${bowls.map(g=>gameRow(g,g.a===L.follow||g.h===L.follow)).join('')}</div>`:''}`;
}
function lead(){
 const box=(k,title,f)=>`<div class="sheet"><div class="sh">${title}</div>${S.leaders(L,k,10).map((p,i)=>`<div class="pr${p.tid===L.follow?' me':''}${i?'':' p1'}"${i?'':` style="--tc:${T(p.tid).c}"`}><i>${i+1}</i>${chip(p.tid)}${!i&&document.body.classList.contains('lkd')?`<b>${esc(p.nm)}<small>${f(p)}</small></b>`:`<b>${esc(p.nm)}</b><small>${f(p)}</small>`}<em>${p[k]}</em></div>`).join('')||'<div class="pad">No games yet.</div>'}</div>`;
 return `<div class="cols3">${box('py','Passing yards',p=>`${p.cmp}/${p.att}, ${p.ptd} TD`)}${box('ry','Rushing yards',p=>`${p.car} car, ${p.rtd} TD`)}${box('tk','Tackles',p=>`${p.sk||0} sack${(p.sk||0)===1?'':'s'}, ${p.dint||0} INT`)}${box('sk','Sacks',p=>`${p.tk||0} tackle${(p.tk||0)===1?'':'s'}`)}${box('dint','Interceptions',p=>`${p.tk||0} tackle${(p.tk||0)===1?'':'s'}`)}${box('fgm','Field goals',p=>`${p.fgm}/${p.fga}, long ${p.lng||0}`)}${box('recy','Receiving yards',p=>`${p.rec} rec, ${p.rtd2} TD`)}</div>`;
}
function tstats(){const ts=L.s.ts||{},ids=Object.keys(ts);if(!ids.length)return `<div class="sheet"><div class="pad note">Team stats start after week 1.</div></div>`;
 const pg=(id,k)=>ts[id][k]/ts[id].g;
 const cats=[['Scoring offense',id=>pg(id,'pf'),1,'pts'],['Scoring defense',id=>pg(id,'pa'),-1,'pts'],['Total offense',id=>pg(id,'py')+pg(id,'ry'),1,'yds'],['Total defense',id=>pg(id,'pya')+pg(id,'rya'),-1,'yds'],
  ['Passing offense',id=>pg(id,'py'),1,'yds'],['Rushing offense',id=>pg(id,'ry'),1,'yds'],['Pass defense',id=>pg(id,'pya'),-1,'yds'],['Run defense',id=>pg(id,'rya'),-1,'yds'],['Turnover margin',id=>(ts[id].tk-ts[id].to),1,''],['Sacks',id=>ts[id].sk,1,'']];
 return `<div class="cols3">${cats.map(([n,f,dir,u])=>{const r=ids.slice().sort((a,b)=>dir*(f(b)-f(a))),mi=r.indexOf(L.follow);
  return `<div class="sheet"><div class="sh">${n}<span>${u?'per game':'season'}</span></div>${r.slice(0,10).map((id,i)=>`<div class="pr${id===L.follow?' me':''}${i?'':' p1'}"${i?'':` style="--tc:${T(id).c}"`}><i>${i+1}</i>${chip(id)}<b>${esc(T(id).n)}</b><em>${(Math.round(f(id)*10)/10)}</em></div>`).join('')}${mi>=10?`<div class="pr me"><i>${mi+1}</i>${chip(L.follow)}<b>${esc(T(L.follow).n)}</b><em>${Math.round(f(L.follow)*10)/10}</em></div>`:''}</div>`}).join('')}</div>`}
function seasonsBook(){return hist()}
function hist(){
 if(!L.history.length)return '';
 return `<div class="sheet"><div class="sh y">Your league: champions and your seasons</div>${L.history.slice().reverse().map(h=>`<div class="hr"><i>${h.year}</i>${chip(h.champ)}<b>${esc(T(h.champ).n)}</b><small>beat ${esc(T(h.runner).n)} ${h.score[0]}-${h.score[1]}</small><em>You: ${h.me.w}-${h.me.l}${h.me.rank?' · No. '+h.me.rank:''}${h.me.pres?' · prestige '+(h.me.pres[1]>=h.me.pres[0]?'+':'')+(Math.round((h.me.pres[1]-h.me.pres[0])*10)/10):''}</em></div>`).join('')}</div>`;
}
function bind(){
 const on=(id,f)=>{const el=$(id);if(el)el.onclick=f};
 on('hPlay',()=>window.Drive&&Drive.on()?Drive.play():playMine());on('hQuick',()=>playMine(true));on('hSim',()=>step(false));on('hNext',()=>step(false));on('hToPost',()=>step(true));
 on('hNextSeason',()=>{if(L.rtg&&!L.rtg.done){rtgSeasonEnd();if(L.rtg.yr>=4){rtgDraft();S.nextSeason(L);Store.save('auto',L);render();return setTimeout(draftNight,400)}}
  S.nextSeason(L);const rr=L.rtg&&rtgOffseason();Store.later('auto',L,1);render();if(rr)setTimeout(rr,400)});
 on('hRedo',()=>{const x=Store.load('check');if(x){L=x;Store.save('auto',L);render()}});
 for(const b of $('hBody').querySelectorAll('[data-c]'))b.onclick=()=>{confSel=b.dataset.c;render()};
}
/* sim: mine only (Sim it), the whole week (Next), or to the end of the phase */
/* road to glory: a week you sim without picking a practice focus still gets practice, on your weakest area */
function rtgAuto(){const r=L.rtg;if(!r||r.done||L.s.phase!=='reg'||r.prac[L.s.year+'-'+L.s.week])return;const k=Object.keys(PRAC).sort((a,b)=>r.att[a]-r.att[b])[0];rtgPractice(k)}
function step(far,onlyMine){
 if(busy)return;busy=true;
 const s=L.s;
 try{
  if(onlyMine){const g=S.myGame(L);if(g)S.record(L,g,S.sim(L,g))}
  else if(far){const target=s.phase==='reg'?'ccg':'done';let n=0;while(s.phase!==target&&s.phase!=='done'&&n++<40){rtgAuto();S.advance(L)}}
  else{rtgAuto();S.advance(L)}
 }finally{busy=false}
 Store.later('auto',L,1);render();
}
function playMine(q){
 const g=S.myGame(L);if(!g)return;
 Store.later('check',L,1);
 const A=S.withPlan(L,g,S.team(L,g.a)),H=S.withPlan(L,g,S.team(L,g.h));if(!g.neutral){H.o+=1;H.d+=1}
 const r=L.rtg&&!L.rtg.done?L.rtg:null,side=g.a===L.follow?0:1,bench=r&&!S.rtgStarts(L)?{side,r}:null;
 App.startGame({A,H,seed:`${L.s.year||""}w${L.s.week||""}`,site:g.neutral?(g.site||g.name||'Neutral site'):null,user:side,qlen:L.qlen,diff:L.diff??2,wx:g.wx,rtg:!!L.rtg,rtgName:L.rtg&&L.rtg.name,bench,quick:q===true,season:{
  done(G){S.record(L,g,G);Store.later('auto',L,1);tab='week';openHub()},
  replay(){const x=Store.load('check');if(x)L=x;playMine(q)},
  quit(){openHub()}}});
 if(r&&!bench&&!r.starter)CFB.g.rtgIn='fill';
}

/* ---------- dynasty screens: recruiting board, roster, depth chart, trophy case, offseason ---------- */
const D=window.Dyn;
const spips=n=>`<span class="spips" aria-label="${n} star">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')}</span>`;
const rf={pos:'all',st:0,n:30},pf={pos:'all',n:25};
/* a player's awards and last season, which follow him if he transfers */
const yy=y=>"'"+String(y).slice(2);
const awTags=p=>(p.aw||[]).slice().reverse().map(a=>`<span class="awt${a[1]==='heisf'?' f':''}">${esc(D.awName(a[1]))} ${yy(a[0])}</span>`).join('');
const lastLine=p=>{const c=(p.cs||[]).at(-1);return c?`${c[0]} at ${esc(T(c[1]).n)}: ${D.statLine(c)}`:''};
function legRankTxt(v){const lp=Awards.legendsP().sort((a,b)=>b.lg-a.lg),i=lp.findIndex(x=>x.lg<=v);const above=i<0?null:lp[i],below=i>0?lp[i-1]:null;
 return i<0?`Below every legend on the board so far. Lowest: ${esc(lp[lp.length-1].n)} (${lp[lp.length-1].lg}).`:i===0?`Higher than every legend on the board, including ${esc(lp[0].n)} (${lp[0].lg}).`:`Would rank No. ${i+1} among the legends: ahead of ${esc(above.n)} (${above.lg}), behind ${esc(below.n)} (${below.lg}).`}
function gameLog(p,tid){if(tid!==L.follow)return '';const gl=(L.s.gl||{})[D.nm(p)];if(!gl||!gl.length)return '';const K=CFB.KEYS,ix=k=>K.indexOf(k);
 const ln=v=>{const q={};K.forEach((k,i)=>q[k]=v[i]);const g=p.g;if(g==='QB')return `${q.cmp}/${q.att}, ${q.py} yds, ${q.ptd} TD${q.int?', '+q.int+' INT':''}${q.ry>20?`, ${q.ry} rush`:''}`;
  if(g==='RB')return `${q.car} car, ${q.ry} yds${q.rtd?', '+q.rtd+' TD':''}${q.rec?`, ${q.rec} rec`:''}`;if(g==='WR'||g==='TE')return `${q.rec} rec, ${q.recy} yds${q.rtd2?', '+q.rtd2+' TD':''}`;
  if(g==='K')return `${q.fgm}/${q.fga} FG, ${q.xpm}/${q.xpa} XP`;if(g==='P')return `${q.pnt} punt${(q.pnt)===1?'':'s'}, ${q.pnt?Math.round(q.pyd/q.pnt):0} avg`;return `${q.tk} tackle${(q.tk)===1?'':'s'}${q.sk?', '+q.sk+' sack'+(q.sk===1?'':'s'):''}${q.dint?', '+q.dint+' INT':''}`};
 return `<div class="sh">This season, game by game</div>${gl.map(([wk,opp,home,v])=>`<div class="tro"><i>Wk ${wk}</i><span style="font:700 13px var(--pr);color:var(--sub);min-width:2ch">${home?'vs':'at'}</span>${chip(opp)}<span>${esc(ln(v))}</span></div>`).join('')}`}
function playerCard(pid){
 let p=null,tid=null;for(const id in L.ros){const x=L.ros[id].find(q=>q.id===pid);if(x){p=x;tid=id;break}}
 if(!p&&L.off&&L.off.portal){const e=L.off.portal.find(e=>e.p.id===pid);if(e){p=e.p;tid=e.from}}
 if(!p)return;
 let d=$('pDlg');if(!d){d=document.createElement('div');d.id='pDlg';d.className='dlg';d.hidden=true;document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.hidden=true})}
 const cs=(p.cs||[]).slice().reverse();
 d.innerHTML=`<div class="sheet" role="dialog" aria-label="${esc(D.nm(p))}"><div class="sh">Player card<button data-x>Close</button></div>
  <div class="pcard" style="--pc:${T(tid).c}"><span>#${p.n} · ${p.g} · ${D.yr(L,p)} · ${esc(T(tid).n)}${p.tr?' · Transfer':''}${p.inj?' · Injured':''}</span><b>${esc(D.nm(p))}</b><small>${p.o} overall · ${p.p} potential${p.st>1?' · '+p.st+'-star recruit':''}</small></div>
  ${tid===L.follow&&isDyn()||p.inj||p.ih?`<div class="pad note">${tid===L.follow&&isDyn()?`Mood: <b>${D.mood(p)}</b> (${D.mor(p)}/100)${p.pm?' · You promised him playing time':''}. `:''}${p.inj?`${esc(p.injT||'Injured')}, ${p.se||p.inj>=20?'out for the season':'out '+p.inj+' more week'+(p.inj>1?'s':'')}. `:p.rush?`Rushed back from ${esc((p.injT0||'an injury').toLowerCase())}: re-injury risk for ${p.rush} more game${p.rush>1?'s':''}. `:''}${p.ih?`${p.ih} injur${p.ih>1?'ies':'y'} in college${D.prone(p)?', injury prone':''}.`:''}${p.lost?` Lost ${p.lost} overall to his season-ending injury.`:''}</div>`:''}
  <div class="sh">${esc(D.attrs(p).arch)}</div><div class="attrs">${D.attrs(p).list.map(([k,n,v])=>`<div><span>${n}</span><b>${v}</b></div>`).join('')}</div>
  ${(p.rb||[]).length?`<div class="sh y">Records</div>${p.rb.map(r=>`<div class="tro"><i>${r[0]}</i><span>${esc(Awards.scName(r[1]))} ${Awards.RT[r[2]]} ${Awards.RKEYS[r[3]].toLowerCase()} record · ${r[4].toLocaleString('en-US')}</span></div>`).join('')}`:''}${(p.aw||[]).length?`<div class="sh y">Awards</div>${p.aw.slice().reverse().map(a=>`<div class="tro"><i>${a[0]}</i>${chip(a[2])}<span>${esc(D.awName(a[1]))}</span></div>`).join('')}`:''}
  <div class="sh y">Legacy score<span>${Awards.playerLegacy(p)}</span></div><div class="pad note">${legRankTxt(Awards.playerLegacy(p))}</div>
  ${gameLog(p,tid)}
  <div class="sh">College stats</div>${cs.map(c=>`<div class="tro"><i>${c[0]}</i>${chip(c[1])}<span>${D.statLine(c)} <small>(${c[2]} game${(c[2])===1?'':'s'})</small></span></div>`).join('')||'<div class="pad note">No college stats yet.</div>'}</div>`;
 d.hidden=false;
}
const POSG=Object.keys(D.TEMPLATE);
const fitLbl=f=>f>=1?['Strong fit','f3']:f>=.6?['Good fit','']:f>=.3?['Tough sell','']:['Long shot','f1'];
const weeksLeft=()=>L.s.phase==='reg'?L.s.regWeeks-L.s.week+1:0;
function recRow(r,onBoard){
 const rc=L.rc,f=D.fit(L,r),[fl,fc]=fitLbl(f),lead=T(r.ait);
 const h=rc.alloc[r.id]||0,g=D.gain(L,r,h),wl=weeksLeft();
 const wkU=g>0?Math.ceil(Math.max(0,100-r.ui)/g):Infinity,wkA=Math.ceil(Math.max(0,100-r.ai)/r.aiR);
 let pace='',pc='';
 if(onBoard){if(!wl){pace='Recruiting weeks are over';}
  else if(!h){pace='Put hours on him to build interest'}
  else if(wkU>wl&&wkA>wl){pace='Not enough weeks left at this pace. Signing day decides.';pc='bad'}
  else if(wkU<=wkA){pace=`On pace to commit to you in about ${wkU} week${wkU>1?'s':''}`;pc='good'}
  else{pace=`${lead.n} lands him first at this pace`;pc='bad'}}
 const bar=(lbl,v,c)=>`${lbl}<span class="tr"><i style="--bc2:${F.vis(c)};transform:scaleX(${Math.min(100,v)/100})"></i></span><em>${Math.min(100,Math.round(v))}</em>`;
 return `<div class="dq${onBoard?'':' prosp'}">
  <div class="who"><b>${esc(D.nm(r))}</b><span class="meta"><span class="pos">${r.g}</span>${spips(r.st)}<span>No. ${r.rank} · ${r.hs}</span><span class="fitl ${fc}">${fl}</span>${onBoard&&(rc.sx||[]).includes(r.id)?'<span class="stag">Staff pick</span>':''}${r.cm&&r.soft?`<span class="stag">Soft commit: ${esc(T(r.cm).ab)}</span>`:''}</span>
   <span class="meta">Dealbreaker: <span class="${D.dbOk(L,r)?'okc':'noc'}">${esc(D.dbTxt(r))}${r.db!=='none'?(D.dbOk(L,r)?' ✓':' ✗'):''}</span>${D.slv(r)>=2?` · ${D.arch({id:parseInt(r.id.slice(1)),g:r.g})[0]}`:''}</span>${D.slv(r)>=3?`<span class="meta"><span class="${r.hid==='gem'?'okc':r.hid==='bust'?'noc':''}">${D.traitTxt(r)}</span></span>`:''}</div>
  <div class="ovr">${D.shownOvr(r)}<small>${D.shownPot(r)}</small><small class="scl" aria-label="Scouted ${D.slv(r)} of 3">${'●'.repeat(D.slv(r))}${'○'.repeat(3-D.slv(r))}</small></div>
  <div class="bars">${onBoard?bar('You',r.ui,T(L.follow).c):''}${bar(esc(lead.ab),r.ai,lead.c)}</div>
  <div class="act">${D.slv(r)>=3||!L.rc.pool.length||L.s.phase!=='reg'?'':`<button class="sbtn" data-act="scout" data-id="${r.id}"${D.scoutLeft(L)<=0?' disabled':''}>Scout${D.slv(r)?' again':''}</button>`}${onBoard?`<span class="pace ${pc}">${pace}</span>${wl?`<span class="hrs"><button data-act="hr" data-id="${r.id}" data-d="-5" aria-label="Fewer hours">−</button><b>${h} hrs</b><button data-act="hr" data-id="${r.id}" data-d="5" aria-label="More hours">+</button></span>`:''}${wl&&D.myHomeGame(L)?(((rc.vis||{})[L.s.week]||[]).includes(r.id)?'<span class="stag">Visiting this week</span>':`<button class="sbtn" data-act="visit" data-id="${r.id}">Host a visit</button>`):''}<button class="sbtn x" data-act="drop" data-id="${r.id}">Drop</button>`
   :`<span class="pace">Leader: ${esc(lead.n)}</span><button class="sbtn go" data-act="add" data-id="${r.id}"${L.rc.board.length>=25||!wl?' disabled':''}>Add to board</button>`}</div></div>`;
}
function recCard(){
 const rc=L.rc;if(!rc)return '';const left=D.hoursMax(L)-D.hoursUsed(L),news=(rc.last||[]).map(x=>({r:rc.pool.find(p=>p.id===x.id),me:x.me})).filter(x=>x.r);
 const vl=rc.visLog&&rc.visLog.w===L.s.week-1?`<div class="news"><span class="${rc.visLog.won?'ok':'no'}">${rc.visLog.n} recruit${rc.visLog.n>1?'s':''} visited for your ${rc.visLog.won?'win. Big interest boost.':'loss. Small boost.'}</span></div>`:'';
 return `<div class="sheet"><div class="sh y">Recruiting<span>${rc.signed.length}/${rc.slots} commit${(rc.slots)===1?'':'s'} · ${left} hrs open</span></div>
  ${vl}${news.map(x=>`<div class="news">${spips(x.r.st)}<b>${esc(D.nm(x.r))}</b><span>${x.r.g}</span><span class="${x.me?'ok':'no'}">${x.me?'Committed to you':'Chose '+esc(T(x.r.cm).n)}</span></div>`).join('')||`<div class="pad note">${left>0&&L.s.phase==='reg'?`${left} recruiting hours open this week.${rc.auto?' Auto recruiting will spend them if you don\'t.':''}`:'No commitment news this week.'}</div>`}
  <div class="pad"><button class="sbtn dk" data-act="tab" data-v="recruit">Open recruiting board</button></div></div>`;
}
function recruit(){
 const rc=L.rc;if(!rc)return `<div class="sheet"><div class="sh">Recruiting</div><div class="pad">No recruiting class this year.</div></div>`;
 const left=D.hoursMax(L)-D.hoursUsed(L),bd=D.board(L),wl=weeksLeft();
 const cr=D.classRanks(L),mine=cr.findIndex(x=>x.id===L.follow)+1;
 const head=`<div class="dsum"><div class="y"><b>${left}</b><small>Hours open this week</small></div><div><b>${D.scoutLeft(L)}/${D.scoutMax(L)}</b><small>Scouting trips left</small></div><div><b>${rc.signed.length}/${rc.slots}</b><small>Commits</small></div><div><b>No. ${mine}</b><small>Class rank</small></div></div>`;
 const crk=`<div class="sheet"><div class="sh">Class rankings</div>${cr.slice(0,10).map((x,i)=>`<div class="pr${x.id===L.follow?' me':''}"><i>${i+1}</i>${chip(x.id)}<b>${esc(T(x.id).n)}</b><small>${x.n} commit${(x.n)===1?'':'s'} · ${x.five} five-star · ${x.four} four-star</small></div>`).join('')}${mine>10?`<div class="pr me"><i>${mine}</i>${chip(L.follow)}<b>${esc(T(L.follow).n)}</b></div>`:''}</div>`;
 const signed=rc.signed.map(id=>rc.pool.find(r=>r.id===id)).filter(Boolean);
 const need=g=>D.need(L,L.follow,g)>1;
 let list=rc.pool.filter(r=>(!r.cm||(r.soft&&r.cm!==L.follow))&&!rc.board.includes(r.id)&&(rf.pos==='all'||r.g===rf.pos)&&(!rf.st||r.st===rf.st));
 const total=list.length;list=list.slice(0,rf.n);
 const staff=`<div class="sheet"><div class="sh">Auto recruiting</div><div class="opt"><h2 class="lbl">Your staff spends the hours you leave open</h2><div class="seg"><button data-act="staff" data-v="1" aria-pressed="${!!rc.auto}">On</button><button data-act="staff" data-v="0" aria-pressed="${!rc.auto}">Off</button></div></div><div class="pad note">Your staff isn't as good as you. They won't chase 5-stars or the top 100 prospects, and their pitch is weaker, so you'll sign a solid class but miss the elite players. To land those, work the board yourself.</div></div>`;
 const sn=wl?`<div class="sheet"><div class="pad note">Scouting: ${D.scoutMax(L)} trips a week${D.scoutMax(L)>3?' (your recruiters add more)':''}. Until you scout him, a recruit's rating is a guess from his stars. Each trip narrows it, and the third shows his true rating, his potential, and whether he's a hidden gem (plays above his stars) or a bust risk.</div></div>`:'';
 return `${head}${sn}${wl?'':`<div class="sheet"><div class="pad note">Recruiting weeks are over. Anyone still uncommitted picks a school on signing day, after the season.</div></div>`}
 <div class="dcols"><div>
 <div class="sheet"><div class="sh y">Your board<span>${wl?`${wl} week${wl>1?'s':''} left`:''}</span></div>${bd.map(r=>recRow(r,true)).join('')||'<div class="pad note">Add prospects from the list. Each week your hours turn into interest; a recruit commits when your interest hits 100 before the leading school\'s does.</div>'}</div>
 ${staff}${crk}
 ${signed.length?`<div class="sheet"><div class="sh g">Committed to you<span>${signed.length}</span></div>${signed.map(r=>`<div class="news">${spips(r.st)}<b>${esc(D.nm(r))}</b><span>${r.g} · ${D.shownOvr(r)} ovr${D.slv(r)>=3&&r.hid?' · '+(r.hid==='gem'?'hidden gem':'bust risk'):''}</span></div>`).join('')}</div>`:''}
 </div><div>
 <div class="cchips">${['all',...POSG].map(g=>`<button data-act="rpos" data-v="${g}" aria-pressed="${rf.pos===g}">${g==='all'?'All':g}${g!=='all'&&need(g)?' ·Need':''}</button>`).join('')}</div>
 <div class="cchips">${[0,5,4,3,2].map(n=>`<button data-act="rst" data-v="${n}" aria-pressed="${rf.st===n}">${n?n+' star':'All stars'}</button>`).join('')}</div>
 <div class="sheet"><div class="sh">Prospects<span>${total} available</span></div>${list.map(r=>recRow(r,false)).join('')||'<div class="pad">Nobody left at this filter.</div>'}
 ${total>rf.n?`<button class="more" data-act="rmore">Show more</button>`:''}</div>
 </div></div>`;
}
function leagueRank(id){const all=F.teams.map(t=>[t.id,D.ratings(L,t.id).ovr]).sort((a,b)=>b[1]-a[1]);return all.findIndex(x=>x[0]===id)+1}
function roster(){
 const ros=L.ros[L.follow],u=D.lineup(L,L.follow),st=new Set(Object.values(u).map(p=>p.id)),rt=D.ratings(L,L.follow);
 const dy=isDyn(),ch=dy?D.chem(L):0,chb=dy?D.chemBonus(L):0;
 const head=`<div class="dsum"><div class="y"><b>${rt.ovr}</b><small>Team overall · No. ${leagueRank(L.follow)}</small></div><div><b>${Math.round(rt.o)}</b><small>Offense</small></div><div><b>${Math.round(rt.d)}</b><small>Defense</small></div>${dy?`<div><b>${ch}</b><small>Chemistry · ${chb>=.3?'helps on game day':chb<=-.3?'hurts on game day':'no effect'}</small></div>`:''}</div>`;
 const mc=p=>{const v=D.mor(p);return v>=65?'okc':v<45?'noc':''};
 const grp=g=>{const ps=ros.filter(p=>p.g===g).sort((a,b)=>b.o-a.o);
  return `<div class="sheet"><div class="sh">${esc(D.GROUP_N[g])}<span>${ps.length}</span></div><div class="twr"><table class="rost"><thead><tr><th>#</th><th>Name</th><th>Yr</th><th>Ovr</th><th>Pot</th>${dy?'<th>Mood</th>':''}</tr></thead><tbody>${ps.map(p=>`<tr class="${st.has(p.id)?'s':''}"><td>${p.n}</td><td><button class="pn" data-act="pcard" data-pid="${p.id}">${esc(D.nm(p))}</button>${p.tr?' <small>(transfer)</small>':''}${awTags(p)}</td><td>${D.yr(L,p)}${p.inj?` <span class="noc">INJ ${p.se||p.inj>=20?'season':p.inj+' wk'}</span>`:''}</td><td class="o">${p.o}</td><td>${p.p}</td>${dy?`<td class="${mc(p)}">${D.mood(p)}</td>`:''}</tr>`).join('')}</tbody></table></div></div>`};
 return `${head}<div class="pad note sheet" style="margin-bottom:12px">Highlighted rows are starters. Players grow toward their potential each offseason. Change starters in the depth chart.${dy?' Mood moves with playing time, winning and promises: happy players develop a little faster and stay; unhappy backups ask to transfer. Chemistry is how your starters feel.':''}</div><div class="dcols"><div>${POSG.slice(0,6).map(grp).join('')}</div><div>${POSG.slice(6).map(grp).join('')}</div></div>`;
}
function depth(){if(L&&L.s)L.s.lineupSeen=L.s.week;/* checks off the 'players hurt' to-do for this week */
 const ros=L.ros[L.follow],u=D.lineup(L,L.follow);
 const row=([slot,g])=>{const ps=ros.filter(p=>p.g===g).sort((a,b)=>b.o-a.o),cur=u[slot];
  return `<div class="dc"><i>${D.SLOT_N[slot]}</i><select data-slot="${slot}" class="${L.depth[slot]?'set':''}" aria-label="${D.SLOT_N[slot]} starter">${ps.map(p=>`<option value="${p.id}"${p.id===cur.id?' selected':''}>#${p.n} ${esc(D.short(p))} · ${D.yr(L,p)} · ${p.o}${p.inj?' · INJURED':''}</option>`).join('')}</select><b>${cur.o}</b></div>`};
 const sec=(t,ks)=>`<div class="sheet"><div class="sh">${t}</div>${D.SLOTS.filter(x=>ks.includes(x[0])).map(row).join('')}</div>`;
 const OFF=['QB','RB','RB2','WR1','WR2','SL','TE','OL1','OL2','OL3','OL4','OL5'],DEF=['DE1','DT1','DT2','DE2','LB1','LB2','CB1','CB2','NB','S1','S2'];
 return `${isDyn()?injCard():''}<div class="dcols"><div>${sec('Offense',OFF)}${sec('Special teams',['K','P'])}</div><div>${sec('Defense',DEF)}
  <div class="sheet"><div class="pad note">Spots you set yourself are highlighted and stay until the offseason. Leave a spot alone and the best healthy player starts there.</div><div class="pad"><button class="sbtn dk" data-act="dreset"${Object.keys(L.depth).length?'':' disabled'}>Reset to best lineup</button></div></div></div></div>`;
}
/* the trophies on the shelf, all drawn with one line weight: outlined until you win one, then gold */
const tart=(p,f='')=>`<svg class="tart" viewBox="0 0 48 48" aria-hidden="true"><path class="tf" d="${f}"/><path d="${p}"/></svg>`;
const TART={natl:tart('M24 4c7 5 9 13 9 17s-2 9-9 13c-7-4-9-9-9-13s2-12 9-17zM24 12v14M21 15h6M21 19h6M21 23h6M20 34l-2 5h12l-2-5M13 44h22v-5H13z','M24 4c7 5 9 13 9 17s-2 9-9 13c-7-4-9-9-9-13s2-12 9-17zM13 44h22v-5H13z'),
 cfp:tart('M5 8h10v12H5M5 28h10v12H5M43 8H33v12h10M43 28H33v12h10M15 14h5v20h-5M33 14h-5v20h5M20 24h8','M5 8h10v12H5zM5 28h10v12H5zM33 8h10v12H33zM33 28h10v12H33z'),
 conf:tart('M14 6h20v11c0 7-4 12-10 12s-10-5-10-12zM14 10H6c0 7 3 11 9 11M34 10h8c0 7-3 11-9 11M24 29v8M15 43h18c0-4-4-6-9-6s-9 2-9 6z','M14 6h20v11c0 7-4 12-10 12s-10-5-10-12zM15 43h18c0-4-4-6-9-6s-9 2-9 6z'),
 bowl:tart('M6 12h36c0 11-7 19-18 19S6 23 6 12zM10 18h28M24 31v6M14 43h20l-3-6H17z','M6 12h36c0 11-7 19-18 19S6 23 6 12zM14 43h20l-3-6H17z'),
 coy:tart('M4 16h24v6h7a11 11 0 1 1-14 6H4zM31 33a3 3 0 1 0 .1 0M12 16v-6M20 16v-6','M4 16h24v6h7a11 11 0 1 1-14 6H4z'),
 heisman:tart('M14 4l7 15M34 4l-7 15M14 4h8l2 6 2-6h8M24 19a12 12 0 1 0 .1 0M24 25l2 4 4.5.7-3.3 3.2.8 4.5-4-2.2-4 2.2.8-4.5-3.3-3.2 4.5-.7z','M24 19a12 12 0 1 0 .1 0')};
const TK={natl:['#ffd21f','National titles'],cfp:['#4d8dff','Playoff trips'],conf:['#2fbf5a','Conference titles'],bowl:['#ff8a1f','Bowl wins'],coy:['#c084fc','Coach of the Year'],heisman:['#b8860b','Heisman winners'],award:['#aab3bb','Player awards'],perfect:['#ff4a3d','Perfect seasons']};
let retireArm=false;
function coachLg(){const c=L.coach,w=c.hist.reduce((a,h)=>a+h.w,0),l=c.hist.reduce((a,h)=>a+h.l,0),t=c.troph.filter(x=>x.k==='natl').length;return {w,l,t,lg:Awards.coachLegacy(w,l,t)}}
function coachBoard(){const me=coachLg(),B=L.rb||{},lc=Object.values(B.coach||{}).filter(c=>!c.me).map(c=>({n:c.n,s:T(c.tid).n,lg:Awards.coachLegacy(c.w,c.l,c.natl),w:c.w,l:c.l,natl:c.natl}));
 return Awards.LEG_C.concat(lc,[{n:L.coach.name+' (you)',s:T(L.follow).n,lg:me.lg,w:me.w,l:me.l,natl:me.t,me:1}]).sort((a,b)=>b.lg-a.lg)}
function legacyCard(){const me=coachLg(),bd=coachBoard(),i=bd.findIndex(x=>x.me),a=bd[i-1],b=bd[i+1];
 return `<div class="sheet"><div class="sh y">Coach legacy<span>${me.lg}</span></div><div class="pad note">${me.lg<=0?'Your legacy starts with your first win. ':`No. ${i+1} all time on the legacy board`}${me.lg>0&&a?`, behind ${esc(a.n)} (${a.lg})`:''}${me.lg>0&&b?`, ahead of ${esc(b.n)} (${b.lg})`:''}${me.lg>0?'.':''} Legacy = wins, plus 40 per national title, plus a bonus for win percentage.</div>
 ${L.retired?'':`<div class="pad"><button class="sbtn x" data-act="retire">${retireArm?'Tap again to retire for good':'Retire'}</button></div>`}</div>`}
function retiredView(){const r=L.retired;return `<div class="coach"><span>Retired · ${r.y}</span><b>${esc(L.coach.name)}</b><small>${r.w}-${r.l} career · ${r.t} national title${r.t===1?'':'s'} · legacy ${r.lg}</small></div>
 <div class="sheet"><div class="sh ${r.hof?'y':''}">${r.hof?'Inducted into the Hall of Fame':'Not a Hall of Famer, this time'}</div><div class="pad note">${r.hof?'Your name goes up next to the greats in the record book.':'Coaches need a legacy of 230 or more to be inducted.'} You can still browse everything: your trophy case, the record book and the league's history.</div></div>${legacyCard()}`}
/* rivalry trophies your school holds, and every series you play */
function trophyShelf(){const me=L.follow,RT=L.rivT||{},mine=Object.entries(RT).filter(([k])=>k.split('|').includes(me));if(!mine.length)return '';
 return `<div class="sheet"><div class="sh y">Rivalry trophies</div>${mine.map(([k,e])=>{const op=k.split('|').find(x=>x!==me),held=e.h===me;
  return `<div class="tro rtro${held?' held':''}"><i>${held?TART.conf:''}</i>${chip(op)}<span><b>${esc(e.tr||e.n)}</b><small>${held?`Yours${e.st>1?`, ${e.st} straight`:''}`:`${esc(T(e.h).ab)} holds it${e.st>1?`, ${e.st} straight`:''}`} · series ${e.w[me]||0}-${e.w[op]||0}</small></span></div>`}).join('')}</div>`}
/* program history: every season for your school in this league, its stars, titles and draft picks */
let progSel=null;
function prog(){const id=progSel&&L.prog&&L.prog[progSel]?progSel:L.follow,rows=(L.prog&&L.prog[id])||[],px=L.progX||{};
 const w=rows.reduce((a,r)=>a+r[1],0),l=rows.reduce((a,r)=>a+r[2],0),cnt=b=>rows.filter(r=>r[4]&b).length,top10=rows.filter(r=>r[3]&&r[3]<=10).length;
 const draft=Object.entries(px).filter(([k])=>k.startsWith(id+'|')).reduce((a,[,x])=>a+((x.draft||[]).length),0);
 const opts=F.teams.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(t=>`<option value="${t.id}"${t.id===id?' selected':''}>${esc(t.n)}</option>`).join('');
 const fl=r=>[r[4]&4?'National champions':'',r[4]&2&&!(r[4]&4)?'Playoff':'',r[4]&1?'Conference champions':''].filter(Boolean).join(' · ');
 return `<div class="coach"><span>Program history · ${esc(F.confs[T(id).conf].n)}</span><b>${esc(T(id).n)}</b><small>${rows.length?`${rows.length} season${rows.length===1?'':'s'} in this league · ${w}-${l} all-time`:'No seasons finished yet'}</small></div>
 <div class="sheet"><div class="pad"><select id="progSel" aria-label="School">${opts}</select></div>
  <div class="shelf">${[[cnt(4),'National titles'],[cnt(2),'Playoff trips'],[cnt(1),'Conference titles'],[top10,'Top-10 finishes'],[draft,'Players drafted']].map(([n,t])=>`<div><b class="${n?'':'z'}">${n}</b><small>${t}</small></div>`).join('')}</div></div>
 <div class="sheet"><div class="sh">Season by season</div>${rows.slice().reverse().map(r=>{const x=px[id+'|'+r[0]]||{};
  return `<div class="hr phr"><i>${r[0]}</i><b>${r[1]}-${r[2]}${r[3]?' · No. '+r[3]:''}</b><small>${esc(fl(r)||'')}${x.stars&&x.stars.length?`${fl(r)?' · ':''}${x.stars.map(s=>`${esc(s[0])} (${esc(s[1])}): ${esc(s[2])}`).join(' · ')}`:''}${x.draft&&x.draft.length?` · Drafted: ${x.draft.map(d=>`${esc(d[0])} (${esc(d[1])})`).join(', ')}`:''}</small></div>`}).join('')||'<div class="pad note">Finish a season and it shows up here.</div>'}</div>`}
function career(){
 const c=L.coach,s=L.s,cur=s.rec[L.follow];
 const hw=c.hist.reduce((a,h)=>a+h.w,0)+(s.phase!=='done'?cur.w:0),hl=c.hist.reduce((a,h)=>a+h.l,0)+(s.phase!=='done'?cur.l:0);
 const yrs=c.hist.length+(s.phase!=='done'?1:0),cnt=k=>c.troph.filter(x=>x.k===k).length;
 const sec=c.sec,sc=sec<25?'#d93025':sec<55?'#f2a900':'#1e9e4a',st=sec<25?'Hot seat. Another bad year could cost you the job.':sec<55?'Your athletic director wants to see progress.':'Your job is safe.';
 const shelf=['natl','cfp','conf','bowl','coy','heisman'].map(k=>{const n=cnt(k);return `<div class="${n?'won':''}">${TART[k]}<b class="${n?'':'z'}">${n}</b><small>${TK[k][1]}</small></div>`}).join('');
 const tro=c.troph.slice().reverse().map(x=>`<div class="tro"><i>${x.y}</i><span class="tk" style="--tk:${TK[x.k][0]}"></span>${chip(x.team)}<span>${esc(x.t)}</span></div>`).join('');
 return `<div class="coach"><span>Head coach · ${esc(T(L.follow).n)}</span><b>${esc(c.name)}</b><small>${yrs} season${yrs===1?'':'s'} · ${hw}-${hl} career · since ${c.start}</small></div>
 <div class="dcols"><div>
 <div class="sheet"><div class="sh y">Trophy case</div><div class="shelf">${shelf}</div>${tro||'<div class="pad note">Win a bowl, a conference or a national title and it goes up here.</div>'}</div>
 </div><div>
 ${legacyCard()}${trophyShelf()}${adCard()}${staffCard()}
 <div class="sheet"><div class="sh">Job security</div><div class="sec"><div class="secl"><span>${esc(T(L.follow).n)}</span><span>${sec}/100</span></div><div class="tr"><i style="width:${sec}%;background:${sc}"></i></div><p>${st} Contract: ${c.yrs??5} year${(c.yrs??5)===1?'':'s'} left.</p></div></div>
 <div class="sheet"><div class="sh">Your seasons</div>${c.hist.slice().reverse().map(h=>`<div class="hr"><i>${h.y}</i>${chip(h.team)}<b>${h.w}-${h.l}${h.rank?' · No. '+h.rank:''}</b><small>${esc(h.post.join(', ')||'No postseason')}</small>${h.moved?`<em>Left for ${esc(T(h.moved).n)}</em>`:h.coy?'<em>Coach of the Year</em>':''}</div>`).join('')||'<div class="pad note">Your first season is under way.</div>'}</div>
 </div></div>`;
}
/* ---------- the offseason, one step at a time ---------- */
/* steps the coach handed to the staff run on their own, so you only see the ones you chose to run */
function autoSteps(){const o=L.off,m=man();if(m==='deep')return;let n=0;
 while(n++<6){const st=o.step||'awards';
  if(st==='carousel'&&!o.fired&&!o.ext&&!(o.offers||[]).length){D.stay(L);D.fillOpenings(L);o.step='staff'}
  else if(st==='staff'){(o.autoHire=o.autoHire||[]).push(...D.staffAuto(L));o.step='retain'}
  else if(st==='retain'){if(!o.dep)D.departures(L);o.step='portal'}
  else if(st==='portal'&&m==='light'){autoPortal();D.signingDay(L);o.step='signing'}
  else break}}
function autoPortal(){const o=L.off,me=L.follow,u=D.lineup(L,me),worst={};for(const [k,g] of D.SLOTS)worst[g]=Math.min(worst[g]??99,u[k].o);
 const pick=o.portal.map((e,i)=>({e,i})).filter(x=>x.e.from!==me&&!x.e.done&&x.e.p.o>worst[x.e.p.g]+1&&D.dbOk(L,x.e.p)).sort((a,b)=>(b.e.p.o-worst[b.e.p.g])-(a.e.p.o-worst[a.e.p.g]));
 const seen=new Set();let k=0;for(const x of pick){if(o.portalOffers<=0||k++>=4)break;if(seen.has(x.e.p.g))continue;seen.add(x.e.p.g);D.portalOffer(L,x.i)}}
const OSTEPS=[['awards','Awards night'],['carousel','Coaching carousel'],['staff','Your staff'],['retain','Keep your players'],['portal','Transfer portal'],['signing','Signing day'],['draft','NFL Draft']];
function offseason(){
 autoSteps();
 const o=L.off,s=L.s,step=o.step||'awards',si=OSTEPS.findIndex(x=>x[0]===step);
 const bar=`<div class="steps">${OSTEPS.map(([k,n],i)=>`<span class="${i===si?'on':i<si?'dn':''}">${i+1}. ${n}</span>`).join('')}</div>`;
 return bar+({awards:oAwards,carousel:oCarousel,staff:oStaff,retain:oRetain,portal:oPortal,signing:oSigning,draft:oDraft}[step]||oAwards)();
}
/* Heisman ceremony (finalists, then open the envelope) and the other season awards; Season and Dynasty */
/* the new look (tickets) is on */
const nl=()=>!!(window.Drive&&Drive.on());
/* a small ticket: award winners, draft picks */
const tstub=(tid,top,name,line,i,me)=>`<div class="stb${me?' sp':''}" style="--c:${T(tid).c};--r:${((i*37)%5-2)*.3}deg"><span>${esc(top)}</span><b>${esc(name)}</b><em>${esc(line)}</em></div>`;
function awardsBlock(heisOnly){
 const s=L.s,aw=s.awards||[],hz=aw.find(a=>a.k==='heisman'),me=L.follow,open=!!s.heis;
 const fin=hz&&hz.fin?hz.fin.filter(Boolean):[];
 const heis=hz&&hz.win?`<div class="heis"><div class="hh"><b>${s.year} Heisman Trophy</b><small>${open?'Winner':'Finalists in New York'}</small></div>
  ${fin.map(p=>{const w=open&&p.nm===hz.win.nm&&p.tid===hz.win.tid;return `<div class="hf${w?' win':open?' dim':''}" style="--hw:${T(p.tid).c}">${chip(p.tid)}<b>${esc(p.nm)}</b><small>${esc(T(p.tid).n)} ${p.pos} · ${esc(p.line)}</small></div>`}).join('')}
  ${open?'':'<button class="env" data-act="heis">Open the envelope</button>'}</div>`:'';
 if(heisOnly)return heis;
 const others=aw.filter(a=>a.k!=='heisman'&&a.win);
 if(nl())return `${heis}<section class="stbs awds"><h2>Season awards</h2><div>${others.map((a,i)=>tstub(a.win.tid,a.n,a.win.nm,T(a.win.tid).n+(a.win.line?`, ${a.win.line}`:''),i,a.win.tid===me)).join('')}</div></section>`;
 return `${heis}<div class="sheet"><div class="sh">Season awards</div>${others.map(a=>`<div class="offer${a.win.tid===me?' me':''}">${chip(a.win.tid)}<div><b>${esc(a.win.nm)}</b><small>${esc(a.n)}${a.win.line?' · '+esc(a.win.line):''}</small></div></div>`).join('')}</div>`;
}
function oAwards(){
 const s=L.s,c=s.champ,h=L.history.at(-1),me=L.follow;
 const mine=L.coach.troph.filter(x=>x.y===s.year);
 return `<div class="champ" style="--cc:${T(c).c}"><span>National champions</span><b>${esc(T(c).n)}</b><small>${h.score[0]}-${h.score[1]} over ${esc(T(h.runner).n)}</small></div>
 <div class="dcols"><div>${awardsBlock()}
  
 </div><div>
  <div class="sheet"><div class="sh y">Your season<span>${esc(T(me).n)}</span></div><div class="pad big">${h.me.w}-${h.me.l}${h.me.rank?` · Final rank No. ${h.me.rank}`:' · Unranked'}</div>
  ${h.me.pres?`<div class="pad presd">Program prestige ${pips(S.stars(h.me.pres[1]))}<span>${presTxt(h.me.pres)}</span></div>`:''}
  ${mine.map(x=>`<div class="tro"><span class="tk" style="--tk:${TK[x.k][0]}"></span><span>${esc(x.t)}</span></div>`).join('')}</div>
  ${Book.btn(s.year)}
  <button class="next" data-act="ostep" data-v="carousel">Next: coaching carousel</button>
  <div class="row2" style="margin-top:8px"><button class="ghost" data-act="osim">Sim the whole offseason</button></div>
 </div></div>`;
}
function oCarousel(){
 const o=L.off,c=L.coach,me=L.follow,sec=c.sec;
 const offers=o.offers.map(id=>`<div class="offer">${chip(id)}<div><b>${esc(T(id).n)}</b><small>${esc(F.confs[T(id).conf].n)} · ${L.s.rec[id].w}-${L.s.rec[id].l} this year</small></div>${pips(S.stars(S.prestige(L,id)))}<button class="sbtn go" data-act="take" data-id="${id}">Take job</button></div>`).join('');
 return `<div class="dcols"><div>
 ${o.fired?`<div class="champ" style="--cc:#8a1c14"><span>${esc(T(me).n)}</span><b>You've been fired</b><small>${(c.yrs??1)<=0?'Your contract ran out and the school chose not to renew it. ':''}Pick a new job to keep your career going</small></div>`
  :`<div class="sheet"><div class="sh">Job security</div><div class="sec"><div class="secl"><span>${esc(T(me).n)}</span><span>${sec}/100</span></div><div class="tr"><i style="width:${sec}%;background:${sec<25?'#d93025':sec<55?'#f2a900':'#1e9e4a'}"></i></div><p>${sec<25?'You survived, barely. Next year has to be better.':sec<55?'The athletic director is watching.':'Your job is safe.'}</p></div></div>`}
 ${o.ext?`<div class="sheet"><div class="sh y">Contract extension offered</div><div class="pad note">Your athletic director wants to keep you: a new <b>${o.ext.yrs}-year contract</b> at ${esc(T(me).n)}. Signing also shows the school's confidence (job security +8). You have ${c.yrs??0} year${(c.yrs??0)===1?'':'s'} left now.</div><div class="row2 pad"><button class="sbtn go" data-act="ext" data-id="1">Sign it</button><button class="sbtn dk" data-act="ext" data-id="0">Not now</button></div></div>`:o.extDone?`<div class="sheet"><div class="pad note">${o.extDone==='signed'?`Extension signed: ${c.yrs} years left on your contract.`:'You passed on the extension.'}</div></div>`:''}
 ${(o.goals||[]).length?`<div class="sheet"><div class="sh">Athletic director's review</div>${o.goals.map(x=>`<div class="news"><b>${esc(x.txt)}</b><span class="${x.ok?'ok':'no'}">${x.ok?'Met':'Missed'}</span></div>`).join('')}</div>`:''}
 <div class="sheet"><div class="sh y">Job offers<span>Coaching reputation ${o.rep}/100</span></div>${offers||'<div class="pad note">No schools called this year. Bigger jobs call coaches who win at least 8 games.</div>'}
  ${o.fired?'':`<div class="pad"><button class="sbtn dk" data-act="stay">Stay at ${esc(T(me).n)}</button></div>`}</div>
 </div><div>
 <div class="sheet"><div class="pad note">Openings: ${o.openings.length} schools are looking for a coach this year. Big programs hire proven winners from smaller schools.</div></div>
 </div></div>`;
}
function oPortal(){
 const o=L.off,me=L.follow,u=D.lineup(L,me);
 const worst={};for(const [k,g] of D.SLOTS)worst[g]=Math.min(worst[g]??99,u[k].o);
 const moves=(o.carousel||[]).filter(e=>!e.coord).slice(0,10);
 let list=o.portal.filter(e=>e.from!==me&&(pf.pos==='all'||e.p.g===pf.pos));const total=list.length;list=list.slice(0,pf.n);
 const pr=e=>{const p=e.p,st=p.o>worst[p.g];return `<div class="offer"><div><b><button class="pn" data-act="pcard" data-pid="${p.id}">${esc(D.nm(p))}</button></b>${(p.aw||[]).length?`<span class="awl">${awTags(p)}</span>`:''}<small><b class="pg">${p.g}</b> · ${D.yr(L,p)} · from ${esc(T(e.from).n)}${st?' · Would start':''}</small><small>Dealbreaker: <span class="${D.dbOk(L,p)?'okc':'noc'}">${esc(D.dbTxt(p))}${p.db&&p.db!=='none'?(D.dbOk(L,p)?' ✓':' ✗'):''}</span></small>${p.cs?`<small>${lastLine(p)}</small>`:''}</div><span class="povr">${p.o}<small>Pot ${p.p}</small></span>
  ${e.done==='yes'?'<span class="news" style="border:0"><span class="ok">Signed</span></span>':e.done==='no'?'<span class="news" style="border:0"><span class="no">Went elsewhere</span></span>':`<button class="sbtn go" data-act="poff" data-i="${o.portal.indexOf(e)}"${o.portalOffers>0?'':' disabled'}>Offer</button>`}</div>`};
 return `<div class="dsum"><div class="y"><b>${o.portalOffers}</b><small>Portal offers left</small></div><div><b>${o.grads.length}</b><small>Seniors graduating</small></div><div><b>${o.draft.length+o.left.length}</b><small>Left early</small></div></div>
 <div class="dcols"><div>
  <div class="cchips">${['all',...POSG].map(g=>`<button data-act="ppos" data-v="${g}" aria-pressed="${pf.pos===g}">${g==='all'?'All':g}</button>`).join('')}</div>
  <div class="sheet"><div class="sh y">Transfer portal<span>${total} player${(total)===1?'':'s'}</span></div>${list.map(pr).join('')||'<div class="pad">Nobody at this position.</div>'}${total>pf.n?'<button class="more" data-act="pmore">Show more</button>':''}</div>
 </div><div>
  <div class="sheet"><div class="sh">Leaving your program</div>
   ${o.draft.map(p=>`<div class="news"><b>${esc(D.nm(p))}</b><span>${p.g} · ${p.o} ovr</span><span class="no">Declared for the draft</span></div>`).join('')}
   ${o.left.map(p=>`<div class="news"><b>${esc(D.nm(p))}</b><span>${p.g} · ${p.o} ovr</span><span class="no">Entered the portal</span></div>`).join('')}
   <div class="pad note">${o.grads.length} senior${o.grads.length===1?'':'s'} graduated${o.grads.length?`, led by ${o.grads.slice().sort((a,b)=>b.o-a.o).slice(0,3).map(p=>esc(D.nm(p))+' ('+p.g+')').join(', ')}`:''}.</div></div>
  ${moves.length||o.took?`<div class="sheet"><div class="sh">Coaching carousel</div>${o.took?`<div class="news"><b>${esc(L.coach.name)}</b><span>takes over at ${esc(T(o.took).n)}</span></div>`:''}${moves.map(e=>`<div class="news">${chip(e.to)}<span>hires <b>${esc(e.n)}</b> from ${esc(T(e.from).n)} (${e.line})</span></div>`).join('')}</div>`:''}
  ${(()=>{const KN={oc:'OC',dc:'DC'},pro=(o.carousel||[]).filter(e=>e.cfrom).slice(0,6),hi=(o.cmoves||[]).filter(e=>e.why==='hired').slice(0,8);
   return pro.length||hi.length?`<div class="sheet"><div class="sh">Coordinator moves</div>${pro.map(e=>`<div class="news">${chip(e.to)}<span>promotes <b>${esc(e.n)}</b>, ${esc(T(e.cfrom).n)}'s ${KN[e.ck]}, to head coach</span></div>`).join('')}${hi.map(e=>`<div class="news">${chip(e.to)}<span>hires ${KN[e.k]} <b>${esc(e.n)}</b> away from ${esc(T(e.from).n)}</span></div>`).join('')}</div>`:''})()}
  <button class="next" data-act="sign">Next: signing day</button>
 </div></div>`;
}
function oSigning(){
 const o=L.off,rt=D.ratings(L,L.follow),cls=o.signedIn.slice().sort((a,b)=>(b.st||0)-(a.st||0)||b.o-a.o);
 return `<div class="dsum"><div class="y"><b>${rt.ovr}</b><small>Team overall · No. ${leagueRank(L.follow)}</small></div><div><b>${o.ovr0??'–'}</b><small>Before the offseason</small></div><div><b>${cls.length}</b><small>New players</small></div></div>
 ${(o.devRep||[]).length?`<div class="sheet"><div class="sh">Offseason development<span>Biggest jumps</span></div>${o.devRep.map(x=>`<div class="news"><b><button class="pn" data-act="pcard" data-pid="${x.id}">${esc(x.nm)}</button></b><span>${x.g}</span><span class="${x.to>x.from?'ok':'no'}">${x.from} → ${x.to}</span></div>`).join('')}</div>`:''}
 <div class="sheet"><div class="sh g">Your ${L.year+1} class<span>${esc(T(L.follow).n)}</span></div>${cls.map(p=>`<div class="news">${p.tr?'<span class="fitl">Transfer</span>':spips(p.st||2)}<b>${esc(D.nm(p))}</b><span>${p.g} · ${p.o} ovr · pot ${p.p}</span>${awTags(p)}</div>`).join('')||'<div class="pad note">No new signees. Walk-ons fill the open spots.</div>'}</div>
 ${(o.reveal||[]).length?`<div class="sheet"><div class="sh y">Surprises in your class<span>You never fully scouted them</span></div>${o.reveal.map(x=>`<div class="news">${spips(x.st)}<b>${esc(x.nm)}</b><span>${x.g} · ${x.o} ovr</span><span class="${x.hid==='gem'?'ok':'no'}">${x.hid==='gem'?'Hidden gem: better than his stars':'Bust: not as good as his stars'}</span></div>`).join('')}</div>`:''}
 ${(o.flips||[]).length?`<div class="sheet"><div class="sh r">Signing day flips</div>${o.flips.map(f=>`<div class="news">${spips(f.st)}<b>${esc(f.nm)}</b><span>${f.g}</span><span class="${f.to===L.follow?'ok':'no'}">${f.to===L.follow?'FLIPPED to you from '+esc(T(f.from).n):'Flipped to '+esc(T(f.to).n)}</span></div>`).join('')}</div>`:''}
 ${man()!=='deep'?staffDid():''}
 <button class="next" data-act="todraft">Next: NFL Draft</button>`;
}
function staffDid(){const o=L.off,h=o.autoHire||[],pt=(o.portal||[]).filter(e=>e.done==='yes'),ak=(o.asks||[]).filter(a=>a.done);if(!h.length&&!pt.length&&!ak.length)return '';
 return `<div class="sheet"><div class="sh">Your staff handled</div>${h.map(x=>`<div class="news"><b>${esc(x.n)}</b><span>hired as ${x.k==='oc'?'offensive':'defensive'} coordinator (level ${x.lvl}/5)</span></div>`).join('')}${ak.map(a=>`<div class="news"><b>${esc(a.n)}</b><span>${a.done==='kept'?(a.kind==='bid'?`stayed: matched ${esc(T(a.from).n)}'s offer`:'re-signed')+` at ${$k(a.pay)} a year`:a.kind==='bid'?`left for ${esc(T(a.from).n)} (over your budget)`:'contract ran out, over your budget'}</span></div>`).join('')}${pt.map(e=>`<div class="news"><b>${esc(D.nm(e.p))}</b><span>${e.p.g} · ${e.p.o} ovr</span><span class="ok">Transferred in from ${esc(T(e.from).n)}</span></div>`).join('')}</div>`}
function oDraft(){const o=L.off,nf=o.nfl||[],mine=nf.filter(p=>p.tid===L.follow);
 if(nl())return `<div class="champ" style="--cc:${T(L.follow).c}"><span>${L.year} NFL Draft</span><b>${mine.length?`${mine.length} drafted`:'Draft night'}</b><small>${mine.length?`${esc(T(L.follow).n)} ${mine.length===1?'player':'players'} heading to the NFL`:'None of your players were drafted this year'}</small></div>
 <div class="dcols"><div>${mine.length?`<section class="stbs awds"><h2>Your picks</h2><div>${mine.map((p,i)=>tstub(p.tid,`Round ${p.rd}, pick ${p.pk}`,p.nm,`${p.g}, ${p.nfl}`,i,p.rd===1)).join('')}</div></section>`:''}${keepCard()}<button class="next" data-act="newyr">Start ${L.year+1} season</button></div>
 <div><section class="stbs awds"><h2>First round</h2><div>${nf.filter(p=>p.rd===1).map((p,i)=>tstub(p.tid,`Pick ${p.pk}, ${p.g}`,p.nm,`${T(p.tid).n} to ${p.nfl}`,i,p.tid===L.follow)).join('')}</div></section></div></div>`;
 return `<div class="dcols"><div><div class="sheet"><div class="sh y">Your players drafted<span>${mine.length}</span></div>${mine.map(p=>`<div class="news"><b>${esc(p.nm)}</b><span>${p.g}</span><span>Round ${p.rd}, pick ${p.pk} · ${esc(p.nfl)}</span></div>`).join('')||'<div class="pad note">None of your players were drafted this year.</div>'}</div>
 ${keepCard()}<button class="next" data-act="newyr">Start ${L.year+1} season</button></div>
 <div><div class="sheet"><div class="sh">First round</div>${nf.filter(p=>p.rd===1).map(p=>`<div class="pr${p.tid===L.follow?' me':''}"><i>${p.pk}</i>${chip(p.tid)}<b>${esc(p.nm)}</b><small>${p.g} · ${esc(p.nfl)}</small></div>`).join('')}</div></div></div>`}
function oRetain(){const o=L.off,list=D.atRisk(L),left=D.meetings(L)-(o.met||0),tr=L.trust==null?70:L.trust;
 const K={promise:'Promise playing time',sell:'Sell the program',coord:'Coordinator sit-down',go:'Let him go'};
 const row=x=>{const p=x.p,done=p.ret!=null;return `<div class="dq"><div class="who"><b><button class="pn" data-act="pcard" data-pid="${p.id}">${esc(D.nm(p))}</button></b><span class="meta"><span class="pos">${p.g}</span><span>${D.yr(L,p)} · ${p.o} ovr</span>${p.prom?'<span class="stag">Promised playing time</span>':''}</span><span class="meta">${esc(x.why.join(' · ')||'Wants to test the market')}</span></div>
  <div class="ovr ${x.risk>=.25?'noc':''}">${Math.round(x.risk*100)}%<small>Chance he leaves</small></div>
  <div class="act">${done?`<span class="pace good">${p.ret>=99?'You told him he can go':'Meeting done'}</span>`:Object.entries(K).map(([k,n])=>`<button class="sbtn${k==='go'?' x':''}" data-act="meet" data-k="${k}" data-pid="${p.id}"${left<=0&&k!=='go'?' disabled':''}>${n}</button>`).join('')}</div></div>`};
 return `<div class="dsum"><div class="y"><b>${left}</b><small>Meetings left</small></div><div><b>${tr}</b><small>Roster trust</small></div><div><b>${list.length}</b><small>Thinking about leaving</small></div></div>
 <div class="sheet"><div class="pad note">Promising playing time works best, but if he doesn't start at least half of next season's games he'll leave and your whole roster will trust you less. Selling the program works when you're winning or have prestige. A coordinator sit-down works when his coordinator is a developer or highly rated.</div></div>
 <div class="sheet"><div class="sh y">Players who might transfer</div>${list.map(row).join('')||'<div class="pad note">Nobody important is thinking about leaving.</div>'}</div>
 <button class="next" data-act="retainok">Open the transfer portal</button>`}
const $k=v=>v>=1000?'$'+(v/1000).toFixed(v%1000?2:1).replace(/0$/,'')+'M':'$'+v+'K';
function cLine(c){D.fixC(c);return `Calling ${c.call}/5 · Developing ${c.dev}/5 · Recruiting ${c.rec}/5`}
function cSty(c){D.fixC(c);return c.side==='oc'?D.OSTY[c.sty][0]:D.DSTY[c.sty]}
function oStaff(){const o=L.off,S2=D.staffOf(L);o.cands=o.cands||{oc:D.coordCands(L,'oc'),dc:D.coordCands(L,'dc')};for(const k of ['oc','dc'])D.topUp(L,k,o.cands[k]);
 const bud=D.budget(L),asks=(o.asks||[]).map((a,i)=>({...a,i})).filter(a=>!a.done&&S2[a.side]&&S2[a.side].n===a.n);
 const cur=(k,lbl)=>{const c=S2[k],ak=asks.find(a=>a.side===k);return `<div class="sheet"><div class="sh${c?'':' r'}">${lbl}</div>${c?`<div class="offer"><div><b>${esc(c.n)}</b><small>${cLine(c)}</small><small>${esc(cSty(c))} · ${$k(c.pay)} a year · ${c.yrs>0?c.yrs+' yr'+(c.yrs>1?'s':'')+' left on his deal':'contract up'} · ${c.y} yr${c.y===1?'':'s'} on staff${c.grew?' · got better at '+{call:'play calling',dev:'developing',rec:'recruiting'}[c.grew]:''}</small></div></div>`:'<div class="pad note">Open. You need to hire one.</div>'}
  ${ak?`<div class="offer ask"><div><b>${ak.kind==='bid'?`${esc(T(ak.from).n)} wants to hire him`:'His contract is up'}</b><small>${ak.kind==='bid'?'Match their offer':'He wants'} ${$k(ak.pay)} a year for ${ak.yrs} years${D.canPay(L,k,ak.pay)?'':' · over your budget'}</small></div><div class="act2"><button class="sbtn go" data-act="sask" data-i="${ak.i}"${D.canPay(L,k,ak.pay)?'':' disabled'}>${ak.kind==='bid'?'Match':'Re-sign'}</button><button class="sbtn x" data-act="sno" data-i="${ak.i}">Let him go</button></div></div>`:''}
  ${o.cands[k].map((x,i)=>{const ok=D.canPay(L,k,x.pay);return `<div class="offer"><div><b>${esc(x.n)}</b><small>${cLine(x)}</small><small>${esc(cSty(x))} · asks ${$k(x.pay)} a year${ok?'':' · over your budget'}</small></div><button class="sbtn${c?'':' go'}" data-act="hire" data-side="${k}" data-i="${i}"${ok?'':' disabled'}>${c?'Replace':'Hire'}</button></div>`}).join('')}</div>`};
 return `${(o.poached||[]).length?`<div class="sheet"><div class="sh r">Poached</div>${o.poached.map(x=>`<div class="news"><b>${esc(x.n)}</b><span>left to become head coach at ${esc(T(x.to).n)}</span></div>`).join('')}</div>`:''}
 <div class="dsum"><div class="y"><b>${$k(bud)}</b><small>Staff budget a year</small></div><div><b>${$k(D.payroll(L))}</b><small>Spent</small></div><div><b>${$k(Math.max(0,bud-D.payroll(L)))}</b><small>Left</small></div></div>
 <div class="sheet"><div class="pad note">Each coordinator has three ratings. Calling: a better offense or defense on game day. Developing: his players improve faster each offseason. Recruiting: more recruiting hours each week (a 4 or 5 also adds a scouting trip). His style shapes how your team plays: the offense leans pass or run, and the defense blitzes (more sacks, more big plays allowed) or sits back. Better coaches cost more, and your AD's budget grows with your program's prestige.</div></div>
 <div class="dcols"><div>${cur('oc','Offensive coordinator')}</div><div>${cur('dc','Defensive coordinator')}</div></div>
 <button class="next" data-act="staffok">Next: keep your players</button>`}
function adCard(){if(!isDyn())return '';const ad=D.adOf(L,L.follow),g=(L.s.ad&&L.s.ad.goals)||[],lt=L.coach.lt;
 return `<div class="sheet"><div class="sh y">Athletic director<span>${esc(ad.type)}</span></div>${g.map(x=>`<div class="news"><b>${esc(x.txt)}</b>${x.ok==null?'':`<span class="${x.ok?'ok':'no'}">${x.ok?'Met':'Missed'}</span>`}</div>`).join('')||'<div class="pad note">Goals are set at the start of each season.</div>'}
  ${lt&&lt.team===L.follow?`<div class="news"><span>Long-term:</span><b>${esc(lt.txt)}</b>${lt.done==null?'':`<span class="${lt.done?'ok':'no'}">${lt.done?'Done':'Missed'}</span>`}</div>`:''}</div>`}
function staffCard(){if(!isDyn()||!L.staff)return '';const r=c=>c?`${esc(c.n)} · ${esc(cSty(c))} · ${cLine(c)} · ${$k(c.pay)}, ${c.yrs>0?c.yrs+' yr'+(c.yrs>1?'s':'')+' left':'deal up'}`:'Open';
 return `<div class="sheet"><div class="sh">Coordinators</div><div class="news"><b>OC</b><span>${r(L.staff.oc)}</span></div><div class="news"><b>DC</b><span>${r(L.staff.dc)}</span></div></div>`}
function injCard(){const ros=L.ros[L.follow]||[],out=ros.filter(p=>p.inj||p.rush).sort((a,b)=>(b.inj||0)-(a.inj||0)||b.o-a.o);if(!out.length)return '';
 const can=isDyn()&&man()!=='light'&&L.s.phase==='reg';
 return `<div class="sheet"><div class="sh r">Injury report<span>${out.filter(p=>p.inj).length} out</span></div>${out.slice(0,8).map(p=>`<div class="news"><b><button class="pn" data-act="pcard" data-pid="${p.id}">${esc(D.nm(p))}</button></b><span>${p.g} · ${p.o}</span>${p.inj?`<span class="no">${esc(p.injT||'Injured')} · ${p.se||p.inj>=20?'out for the season':'out '+p.inj+' week'+(p.inj>1?'s':'')}</span>${can&&D.canRush(p)?`<button class="sbtn" data-act="rush" data-pid="${p.id}" title="He plays this week, but he could re-injure it in his next two games">Rush back</button>`:''}`:`<span class="no">Back early · re-injury risk ${p.rush} more game${p.rush>1?'s':''}</span>`}</div>`).join('')}
 ${can&&out.some(p=>p.inj&&D.canRush(p))?'<div class="pad note">Rushing a player back puts him on the field now, but for his next two games there\'s a 1-in-4 chance each game he re-injures it and misses 3 to 6 weeks.</div>':''}</div>`}
function watchCard(){if(L.s.phase!=='reg'||L.s.week<3)return '';const w=Awards.watch(L,5);const meAv=x=>L.rtg&&x.nm===L.rtg.name?avatar(L.rtg.av,T(L.rtg.team).c,T(L.rtg.team).c2||'#fff',L.rtg.num,30):'';
 return `<div class="sheet"><div class="sh y">Heisman watch<span>Week ${L.s.week}</span></div>${w.map((x,i)=>`<div class="offer${x.tid===L.follow?' me':''}"><i style="font:700 18px var(--bc);font-style:normal">${i+1}</i>${meAv(x)||chip(x.tid)}<div><b>${esc(x.nm)}</b><small>${x.pos} · ${esc(x.line)}</small></div><em class="${x.move==='new'||x.move>0?'okc':x.move<0?'noc':''}" style="font-style:normal">${x.move==='new'?'New':x.move>0?'▲'+x.move:x.move<0?'▼'+(-x.move):'–'}</em></div>`).join('')}</div>`}
let awConf=null,awTm='1';
function awardsTab(){const s=L.s;if(!L.ros)return `<div class="sheet"><div class="pad note">Start a new season to get the full awards slate.</div></div>`;
 if(!s.aa){const w=s.week>=2?Awards.watch(L,10):[];return `<div class="sheet"><div class="sh y">Heisman watch</div>${w.map((x,i)=>`<div class="offer hw${i?'':' p1'}"${i?'':` style="--tc:${T(x.tid).c}"`}><i>${i+1}</i>${chip(x.tid)}<div><b>${esc(x.nm)}</b><small>${x.pos} · ${esc(x.line)}</small></div></div>`).join('')||'<div class="pad note">The watch list starts after week 1.</div>'}</div>`}
 const c=T(L.follow).conf==='IND'?'SEC':T(L.follow).conf,K=awTm==='2'?'2':awTm==='f'?'f':'',cc=awConf||c,ac=(s['aconf'+K]||{})[cc]||[],na=s['aa'+K]||[];
 const TN={'':'first team','2':'second team',f:'freshman team'},tchips=`<div class="cchips">${[['1','1st team'],['2','2nd team'],['f','Freshman']].map(([v,n])=>`<button data-act="awt" data-v="${v}" aria-pressed="${(awTm||'1')===v}">${n}</button>`).join('')}</div>`;
 const tm=(list)=>list.map(x=>`<div class="offer${x.tid===L.follow?' me':''}"><b class="pg" style="font:italic 800 14px var(--bc);min-width:3ch">${x.slot}</b>${chip(x.tid)}<div><b>${esc(x.nm)}</b><small>${esc(x.line||'')}</small></div></div>`).join('');
 return `<div class="dcols"><div>${awardsBlock()}</div><div>
  ${s.aa2?tchips:''}<div class="sheet"><div class="sh y">All-American ${TN[K]}</div>${tm(na)||'<div class="pad note">Not picked in this save.</div>'}</div>
  <div class="cchips">${F.order.filter(k=>k!=='IND').map(k=>`<button data-act="awc" data-v="${k}" aria-pressed="${k===(awConf||c)}">${esc(F.confs[k].n)}</button>`).join('')}</div>
  <div class="sheet"><div class="sh">All-${esc(F.confs[cc].n)} ${TN[K]}</div>${tm(ac)||'<div class="pad note">Not picked in this save.</div>'}</div></div></div>`}
let awYear=null;
function hofBlock(B){const hf=(B.hof||[]).slice().reverse(),cb=isDyn()?coachBoard():Awards.LEG_C.concat(Object.values(B.coach||{}).map(c=>({n:c.n,s:T(c.tid).n,lg:Awards.coachLegacy(c.w,c.l,c.natl),w:c.w,l:c.l,natl:c.natl}))).sort((a,b)=>b.lg-a.lg);
 const pb=Awards.legendsP().map(x=>({n:x.n,s:`${x.s} ${x.p} · ${x.yrs}`,lg:x.lg,legend:1})).concat((B.pleg||[]).map(x=>({n:x.n,s:`${T(x.tid).n} ${x.pos} · ${x.y}`,lg:x.v}))).sort((a,b)=>b.lg-a.lg).slice(0,20);
 return `<div class="sheet"><div class="sh y">Hall of Fame<span>Your league</span></div>${hf.map(h=>`<div class="tro${h.me?' me':''}"><i>${h.y}</i>${chip(h.tid)}<span><b>${esc(h.n)}</b> · ${h.t==='c'?`Coach, ${h.w}-${h.l}${h.natl?', '+h.natl+' title'+(h.natl>1?'s':''):''}`:esc(h.pos)} · legacy ${h.lg}</span></div>`).join('')||'<div class="pad note">Players with a legacy of 125+ and coaches with 230+ get in when their careers end.</div>'}</div>
 <div class="sheet"><div class="sh">Coach legacy board</div>${cb.slice(0,15).map((c,i)=>`<div class="pr${c.me?' me':''}"><i>${i+1}</i><b>${esc(c.n)}</b><small>${esc(c.s)} · ${c.w}-${c.l}${c.natl?' · '+c.natl+' title'+(c.natl>1?'s':''):''}${c.legend?' · legend':''}</small><em>${c.lg}</em></div>`).join('')}<div class="pad note">Legends: real career records through 2025 (Wikipedia's coaching wins list) and titles from the champions list.</div></div>
 <div class="sheet"><div class="sh">Player legacy board</div>${pb.map((x,i)=>`<div class="pr"><i>${i+1}</i><b>${esc(x.n)}</b><small>${esc(x.s)}${x.legend?' · legend':''}</small><em>${x.lg}</em></div>`).join('')}<div class="pad note">Legacy = every award and honor (Heisman 100, Maxwell 25, first-team All-American 15, all-conference 5...), plus 20 per national title, plus career production, plus points for breaking national or conference records. Legends use their full college careers (Wikipedia).</div></div>`}
function awHist(hist){const ys=hist.filter(h=>h.aw&&h.aw.length).map(h=>h.year);if(!ys.length)return '';const y=ys.includes(awYear)?awYear:ys[ys.length-1],h=hist.find(x=>x.year===y);
 return `<div class="sheet"><div class="sh y">Award winners by year</div><div class="cchips" style="padding:8px 10px 0;background:#1d252b">${ys.slice().reverse().map(v=>`<button data-act="awy" data-v="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>
 ${h.aw.map(a=>`<div class="offer${a[3]===L.follow?' me':''}">${chip(a[3])}<div><b>${esc(a[2])}</b><small>${esc(a[1])}${a[5]?' · '+esc(a[5]):''}</small></div></div>`).join('')}</div>`}
/* ---------- the world: news, recaps and the social feed ---------- */
let newsF='all',newsOpen=null,newsYr=null;
const wkLbl=x=>x.ph==='reg'?`Week ${x.wk}`:x.ph==='off'?'Offseason':x.ph==='done'?'Final':S.ROUND_N[x.ph]||'Postseason';
function topStories(){const n=(L.s.news||[]).filter(x=>x.type!=='social');if(!n.length)return '';
 const top=n.slice().reverse().sort((a,b)=>(b.wk-a.wk)||(b.pri-a.pri)).slice(0,3);
 return `<div class="sheet"><div class="sh y">Top stories<button class="lnk" data-act="tab" data-v="news">All news</button></div>${top.map(x=>`<button class="story" data-act="nopen" data-id="${x.id}">${x.tm&&x.tm[0]?chip(x.tm[0]):''}<span><b>${esc(x.t)}</b><small>${wkLbl(x)}${x.score?' · '+esc(x.score):''}</small></span></button>`).join('')}</div>`}
function newsTab(){const arch=L.newsArch||[],past=newsYr!=null?arch.find(a=>a.y===newsYr):null;if(newsYr!=null&&!past)newsYr=null;
 const all=(past?past.items.map((x,i)=>Object.assign({id:'a'+i},x)):(L.s.news||[])).slice().reverse(),me=L.follow;
 const yrs=arch.length?`<div class="cchips">${[[null,`${L.s.year} season`]].concat(arch.slice().reverse().map(a=>[a.y,String(a.y)])).map(([y,n])=>`<button data-act="nyr" data-v="${y==null?'':y}" aria-pressed="${newsYr===y}">${esc(n)}</button>`).join('')}</div>`:'';
 const heads=all.filter(x=>x.type!=='social'&&(newsF==='all'||(newsF==='mine'&&(x.tm||[]).includes(me))||(newsF==='games'&&x.type==='recap')||(newsF==='heads'&&x.type==='head')));
 const soc=all.filter(x=>x.type==='social').slice(0,40);
 const lead=heads.slice().sort((a,b)=>(b.wk-a.wk)||(b.pri-a.pri))[0];
 if(!all.length)return yrs+`<div class="sheet"><div class="pad note">News starts with the first week of games.</div></div>`;
 const card=x=>{const open=newsOpen===x.id||x===lead||!!x.story||!!past,st=x.story;return `<div class="nitem${x.me?' me':''}"><button class="nh" data-act="nopen" data-id="${x.id}">${x.tm&&x.tm[0]?chip(x.tm[0]):''}<span><b>${esc(x.t)}</b><small>${wkLbl(x)}${x.score?' · '+esc(x.score):''}</small></span></button>
  ${open?`<p class="nb">${esc(x.b)}</p>${st?`<div class="nstory"><small>Full story</small>${esc(st).replace(/\n+/g,'<br><br>')}</div>`:''}`:''}</div>`};
 return `${yrs}${lead?`<div class="nlead" style="--nc:${T((lead.tm||[L.follow])[0]).c}"><small>${wkLbl(lead)}${lead.score?' · '+esc(lead.score):''}</small><b>${esc(lead.t)}</b></div>`:''}
 <div class="cchips">${[['all','All'],['mine',T(me).n],['games','Game recaps'],['heads','Headlines']].map(([k,n])=>`<button data-act="nf" data-v="${k}" aria-pressed="${newsF===k}">${esc(n)}</button>`).join('')}</div>
 <div class="dcols"><div><div class="sheet"><div class="sh">Stories</div>${heads.slice(0,60).map(card).join('')||'<div class="pad note">Nothing here yet.</div>'}</div></div>
 <div><div class="sheet"><div class="sh gr">Social feed</div>${past?'<div class="pad note">Past seasons keep their biggest stories only.</div>':''}${soc.map(x=>`<div class="post"><div class="ph">${x.tm&&x.tm[0]?chip(x.tm[0]):''}<b>${esc(x.h)}</b><small>${wkLbl(x)}</small></div><p>${esc(x.b)}</p></div>`).join('')||'<div class="pad note">Quiet so far.</div>'}</div></div></div>`}
/* now and then Claude writes the full story of one big game a week (only for viewers who can use Claude) */
let storyBusy=false,storyOff=false;
function autoStory(){if(storyBusy||storyOff||!News.canWrite())return;const n=L.s.news||[];if(!n.length)return;
 const wk=n[n.length-1].wk,ph=n[n.length-1].ph;if(n.some(x=>x.story&&x.wk===wk&&x.ph===ph))return;
 const cand=n.filter(x=>x.type==='recap'&&x.facts&&x.pri>=3&&!x.story&&!x.tried&&x.wk===wk&&x.ph===ph);if(!cand.length)return;
 const f=x=>x.facts,big=x=>(f(x).rw||f(x).rl||f(x).riv||f(x).name||f(x).comeback||f(x).ot);
 const it=cand.find(x=>x.me&&big(x))||cand.find(x=>!x.me&&f(x).rw&&f(x).rl)||cand.find(x=>!x.me);if(!it)return;
 it.tried=1;storyBusy=true;
 News.story(it,L).then(()=>{storyBusy=false;Store.save('auto',L);if(tab==='news'||tab==='week')render()}).catch(e=>{storyBusy=false;if(!e||['not_granted','rate_limited','none'].includes(e.code))storyOff=true})}
/* ---------- real national and conference records ---------- */
let recSc=null;
const recWho=e=>e.real?`${esc(e.nm)} · ${esc(e.sch)} · ${esc(String(e.y))}`:`${esc(e.nm)} · ${esc(T(e.tid).ab)} · ${esc(String(e.y))}`;
function rrRow(e,lbl,sch){return e?`<div class="news rec${e.real||sch?'':' brk'}${!e.real&&!sch&&e.tid===L.follow?' me':''}"><span style="min-width:9em">${lbl}</span><b>${e.v.toLocaleString('en-US')}</b>${e.real?'':chip(e.tid)}<span>${recWho(e)}</span>${e.real||sch?'':'<small class="newb">NEW</small>'}</div>`:`<div class="news rec off"><span style="min-width:9em">${lbl}</span><span>${sch?'Not set yet: the first season sets it':'Not on file'}</span></div>`}
function realRecBlock(){const R=Awards.rbook(L),c0=T(L.follow).conf;let sc=recSc||'NAT';if(sc.startsWith('S:'))Awards.sbook(L,sc.slice(2));const r=R[sc]||{},K=Awards.RKEYS,sch=sc.startsWith('S:'),myS='S:'+L.follow;if(L.follow)Awards.sbook(L,L.follow);
 const keys=t=>sc==='NAT'||sch||t==='g'?Object.keys(t==='g'?Awards.RGK:K):['py','ptd','ry','rtd','recy','rtd2'];
 return `<div class="sheet"><div class="sh y">National, conference and school records<span>real marks through the 2026 regular season</span></div>
  <div class="cchips">${(L.follow?[myS]:[]).concat(['NAT'],F.order.filter(k=>R[k])).map(k=>`<button data-act="rsc" data-v="${k}" aria-pressed="${k===sc}">${k==='NAT'?'National (FBS)':k.startsWith('S:')?esc(T(k.slice(2)).n)+' (your school)':esc(F.confs[k].n)}${k===c0?' (yours)':''}</button>`).join('')}
   <select data-act="rschool" aria-label="Another school's records"><option value="">Another school…</option>${F.teams.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(t=>`<option value="S:${t.id}"${'S:'+t.id===sc&&sc!==myS?' selected':''}>${esc(t.n)}</option>`).join('')}</select></div>
  <div class="pad note">${sch?`${esc(T(sc.slice(2)).n)} school records. Real marks are shown where one of the school's players holds a national or conference record; the rest are set by players in your league, then broken. School record: season +4, career +6, single game +2 to the player's legacy.`:'Break one and it goes into the player\'s legacy: national season record +30, career +40, single game +15; conference season +10, career +15. Marks set in your league show NEW.'}</div>
  <div class="sh gr">Single season</div>${keys('s').map(k=>rrRow(r.s&&r.s[k],K[k],sch)).join('')}
  <div class="sh gr">Career</div>${keys('c').map(k=>rrRow(r.c&&r.c[k],K[k],sch)).join('')}
  ${r.g?`<div class="sh gr">Single game</div>${keys('g').map(k=>rrRow(r.g[k],Awards.RGK[k],sch)).join('')}`:''}
  ${recMoments()}</div>`}
function recMoments(){const lg=(L.rb&&L.rb.recLog||[]).slice().reverse().slice(0,20);
 return lg.length?`<div class="sh gr">Record-breaking moments</div>${lg.map(x=>`<div class="tro${x.tid===L.follow?' me':''}"><i>${x.y}</i>${chip(x.tid)}<span>${esc(Awards.recTxt(x))}</span></div>`).join('')}`:''}
function recBrokeCard(){const r=(L.s.recs||[]).slice().reverse();if(!r.length)return '';
 return `<div class="sheet"><div class="sh y">Records broken this season<span>${r.length}</span></div>${r.slice(0,8).map(x=>`<div class="tro${x.tid===L.follow?' me':''}"><i>${x.t==='g'?'Wk '+x.wk:x.y}</i>${chip(x.tid)}<span>${esc(Awards.recTxt(x))}</span></div>`).join('')}</div>`}
function records(){const B=L.rb||{teams:{},ss:{},sg:{},riv:{}},hist=L.history||[];
 const lc=hist.slice().reverse().map(h=>`<div class="tro"><i>${h.year}</i>${chip(h.champ)}<span>${esc(T(h.champ).n)} beat ${esc(T(h.runner).n)} ${h.score[0]}-${h.score[1]}</span></div>`).join('');
 const lh=hist.slice().reverse().map(h=>{const a=(h.aw||[]).find(x=>x[0]==='heisman');return a?`<div class="tro"><i>${h.year}</i>${chip(a[3])}<span><b>${esc(a[2])}</b> ${esc(a[4])} · ${esc(a[5])}</span></div>`:''}).join('');
 const rh=World.HEIS.map(h=>`<div class="tro"><i>${h.y}</i><span><b>${esc(h.n)}</b> · ${esc(h.s)} ${esc(h.p)}${h.ln?' · '+esc(h.ln):''}</span></div>`).join('');
 const rc=World.CHAMPS.slice().reverse().map(c=>`<div class="tro"><i>${c.y}</i><span>${esc(c.t)}</span></div>`).join('');
 const prog=Object.entries(B.teams).sort((a,b)=>b[1].natl-a[1].natl||b[1].cfp-a[1].cfp||b[1].w-a[1].w).slice(0,25);
 const rec=(obj,K,title)=>`<div class="sheet"><div class="sh">${title}</div>${Object.entries(K).map(([k,n])=>{const e=(obj[k]||[])[0];return e?`<div class="news"><span style="min-width:9em">${n}</span><b>${(e.v).toLocaleString('en-US')}</b>${chip(e.tid)}<span>${esc(e.nm)} · ${e.y}${e.opp?' vs '+esc(T(e.opp).ab):''}</span></div>`:''}).join('')||'<div class="pad note">Records start with your first games.</div>'}</div>`;
 const riv=Object.entries(B.riv).map(([k,e])=>{const [a,b]=k.split('|');return `<div class="news"><b>${esc(e.n)}</b>${chip(a)}<span>${e.w[a]||0}-${e.w[b]||0}</span>${chip(b)}${e.last?`<small>Last: ${esc(T(e.last.w).ab)} ${e.last.s[0]}-${e.last.s[1]} (${e.last.y})</small>`:''}</div>`}).join('');
 return `${seasonsBook()}${realRecBlock()}<div class="dcols"><div>
  <div class="sheet"><div class="sh y">National champions before your league</div><div class="pad note">AP poll through 1997, then the BCS and the College Football Playoff.</div>${rc}</div>
  <div class="sheet"><div class="sh">Program records (your league)</div><div class="twr"><table class="rb"><thead><tr><th>Team</th><th>W-L</th><th>Titles</th><th>CFP</th><th>Conf</th><th>Bowls</th><th>Heisman</th><th>1st rd</th></tr></thead><tbody>${prog.map(([id,e])=>`<tr class="${id===L.follow?'me':''}"><td>${tn(id)}</td><td>${e.w}-${e.l}</td><td>${e.natl}</td><td>${e.cfp}</td><td>${e.conf}</td><td>${e.bw}-${e.bl}</td><td>${e.heis}</td><td>${e.r1}</td></tr>`).join('')}</tbody></table></div>
 </div><div>
  <div class="sheet"><div class="sh y">Heisman Trophy winners</div>${lh}<div class="sh gr">Before your league</div>${rh}</div>
  ${rec(B.ss,Awards.SSK,'Single-season records')}${rec(B.sg,Awards.SGK,'Single-game records')}
  ${awHist(hist)}${hofBlock(B)}${rec(B.car||{},Awards.CRK,'Career records')}
  <div class="sheet"><div class="sh">Best team seasons</div>${(B.best||[]).map(e=>`<div class="tro"><i>${e.y}</i>${chip(e.tid)}<span><b>${e.w}-${e.l}</b>${e.natl?' · national champions':''} · ${e.pf}-${e.pa} avg score</span></div>`).join('')||'<div class="pad note">Finish a season to start this list.</div>'}</div>
  <div class="sheet"><div class="sh">Coaches by career wins</div>${Object.values(B.coach||{}).sort((a,b)=>b.w-a.w).slice(0,12).map(c=>`<div class="tro${c.me?' me':''}">${chip(c.tid)}<span><b>${esc(c.n)}</b>${c.me?' (you)':''} · ${c.w}-${c.l}${c.natl?' · '+c.natl+' title'+(c.natl>1?'s':''):''}</span></div>`).join('')||'<div class="pad note">Coach records start after your first season.</div>'}</div>
  <div class="sheet"><div class="sh">Rivalry series (your league)</div>${riv||'<div class="pad note">Rivalry records start once they are played.</div>'}</div>
 </div></div>`}
function dAct(a,b){
 const id=b.dataset.id;
 if(a==='tab'){tab=b.dataset.v;render();$('hBody').scrollTop=0;return}
 if(a==='pcard'){playerCard(+b.dataset.pid);return}
 if(a==='look'){App.setLook(b.dataset.v);$('hBody').scrollTop=0;return}
 if(a==='add')D.addBoard(L,id);
 else if(a==='drop')D.dropBoard(L,id);
 else if(a==='hr')D.setHours(L,id,(L.rc.alloc[id]||0)+ +b.dataset.d);
 else if(a==='kback'){Store.later('auto',L,1);backup('auto');keepNo();render();return}
 else if(a==='kno'){keepNo();render();return}
 else if(a==='ksign'){Store.signIn();return}
 else if(a==='rpos'){rf.pos=b.dataset.v;rf.n=30}
 else if(a==='rst'){rf.st=+b.dataset.v;rf.n=30}
 else if(a==='rmore')rf.n+=30;
 else if(a==='poll')pollMode=b.dataset.v;
 else if(a==='retire'){if(!retireArm){retireArm=true}else{const m=coachLg();L.retired={y:L.year,...m,hof:m.lg>=230};if(L.retired.hof)Awards.hof(L,{t:'c',n:L.coach.name,tid:L.follow,lg:m.lg,y:L.year,w:m.w,l:m.l,natl:m.t,me:1});retireArm=false;tab='week'}}
 else if(a==='awy')awYear=+b.dataset.v;
 else if(a==='visit'){if(!D.invite(L,id))toast='You can host 3 recruits at a home game'}
 else if(a==='scout'){if(!D.scout(L,id))toast='No scouting trips left this week'}
 else if(a==='hire'){const c=L.off.cands[b.dataset.side][+b.dataset.i];if(D.hireCoord(L,b.dataset.side,c)){L.off.cands[b.dataset.side].splice(+b.dataset.i,1);toast=`${c.n} is your new ${b.dataset.side==='oc'?'offensive':'defensive'} coordinator`}else toast='Over your staff budget'}
 else if(a==='sask'){if(!D.staffAnswer(L,+b.dataset.i,true))toast='Over your staff budget'}
 else if(a==='sno'){D.staffAnswer(L,+b.dataset.i,false)}
 else if(a==='rush'){const p=L.ros[L.follow].find(x=>x.id===+b.dataset.pid);if(D.rushBack(L,+b.dataset.pid))toast=`${D.nm(p)} is back this week. Watch him the next two games.`}
 else if(a==='ask'){const nm0=L.s.ask&&L.s.ask.nm;if(D.askAnswer(L,b.dataset.v))toast=b.dataset.v==='promise'?`You promised ${nm0} playing time`:`${nm0} has left the team`}
 else if(a==='awc'){awConf=b.dataset.v}
 else if(a==='awt'){awTm=b.dataset.v}
 else if(a==='rsc'){recSc=b.dataset.v}
 else if(a==='nf'){newsF=b.dataset.v}
 else if(a==='nyr'){newsYr=b.dataset.v===''?null:+b.dataset.v}
 else if(a==='nopen'){newsOpen=+id;tab='news'}
 else if(a==='staff'){L.rc.auto=b.dataset.v==='1';L.staffAuto=L.rc.auto}
 else if(a==='ppos'){pf.pos=b.dataset.v;pf.n=25}
 else if(a==='pmore')pf.n+=25;
 else if(a==='dreset')L.depth={};
 else if(a==='heis')L.s.heis=true;
 else if(a==='prac'&&L.rtg)toast=rtgPractice(b.dataset.v);
 else if(a==='avedit'&&L.rtg)L.rtg.avEdit=!L.rtg.avEdit;
 else if(a==='newrtg'){newRtg();return}
 else if(a==='portal'&&L.rtg){L.rtg.portal=L.rtg.portal||rtgPortalList();L.rtg.portalOpen=!L.rtg.portalOpen}
 else if(a==='xfer'&&L.rtg){rtgTransfer(b.dataset.v);return}
 else if(a==='declare'&&L.rtg){rtgSeasonEnd();rtgDraft();Store.save('auto',L);render();setTimeout(draftNight,300);return}
 else if(a==='plan'){const g=S.myGame(L);if(!g)return;S.togglePlan(L,g,b.dataset.v)}
 else if(a==='man'){L.manage=b.dataset.v;if(L.rc){L.rc.auto=L.manage==='light'?true:L.rc.auto;L.staffAuto=L.rc.auto}toast=`You run: ${MAN[L.manage][0]}. ${MAN[L.manage][1]}`}
 else if(a==='ostep')L.off.step=b.dataset.v;
 else if(a==='osim'){S.autoOffseason(L);L.off.finished=false;L.off.step='signing'}
 else if(a==='ext'){D.extend(L,id==='1');toast=id==='1'?'Extension signed':''}
 else if(a==='take'||a==='stay'){if(a==='take'){D.takeJob(L,id);toast=`You're the new head coach at ${T(id).n}`}else D.stay(L);D.fillOpenings(L);L.off.step='staff'}
 else if(a==='staffok'){if(D.staffAsks(L).length)toast='Answer your coordinator first: re-sign him or let him go';else if(!L.staff.oc||!L.staff.dc){toast='Hire both coordinators first';}else L.off.step='retain'}
 else if(a==='meet'){if(!D.meet(L,+b.dataset.pid,b.dataset.k))toast='No meetings left this offseason'}
 else if(a==='retainok'){if(!L.off.dep)D.departures(L);L.off.step='portal'}
 else if(a==='poff'){const i=+b.dataset.i,e=L.off.portal[i],ok=D.portalOffer(L,i);if(ok!=null)toast=ok?`${D.nm(e.p)} is transferring to ${T(L.follow).n}`:`${D.nm(e.p)} picked another school`}
 else if(a==='sign'){D.signingDay(L);L.off.step='signing'}
 else if(a==='todraft')L.off.step='draft';
 else if(a==='newyr'){L.off.finished=true;S.nextSeason(L);tab='week';rf.n=30;$('hBody').scrollTop=0}
 else return;
 Store.later('auto',L);render();
}
$('hBody').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&L&&!b.disabled)dAct(b.dataset.act,b)});
$('hBody').addEventListener('change',e=>{if(e.target.id==='progSel'&&L){progSel=e.target.value;render();return}const rs=e.target.closest('select[data-act="rschool"]');if(rs&&L){if(rs.value){recSc=rs.value;render()}return}
 const sel=e.target.closest('select[data-slot]');if(!sel||!L)return;
 const slot=sel.dataset.slot,pid=+sel.value,u=D.lineup(L,L.follow),prev=u[slot].id;
 /* picking someone who starts elsewhere swaps the two */
 for(const k in u)if(k!==slot&&u[k].id===pid)L.depth[k]=prev;
 L.depth[slot]=pid;Store.later('auto',L);render()});

/* ---------- saves ---------- */
function saveList(el,fromNew){
 const rows=Store.list().map(x=>`<div class="slot"><div><b>${esc(x.name)}</b><small>${x.at?esc(x.label)+' · '+new Date(x.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Empty'}</small></div>
  <span>${x.at?`<button data-load="${x.k}">Load</button><button data-exp="${x.k}">Back up</button>`:''}${!fromNew&&L&&x.k!=='auto'&&x.k!=='check'?`<button data-save="${x.k}" class="go">${x.at?'Overwrite':'Save here'}</button>`:''}${x.at&&x.k!=='auto'?`<button data-del="${x.k}" class="del" aria-label="Delete ${esc(x.name)}">Delete</button>`:''}</span></div>`).join('');
 el.innerHTML=warnBox()+syncBox()+rows+`<div class="pad note">${Store.online==='claude'&&Store.synced?'Saves sync with your Claude account across devices.':Store.synced?'':'Saves are kept in this browser.'} "Back up" downloads a save file you can load on any device.</div><div class="pad"><label class="sbtn dk" style="display:inline-flex;align-items:center;padding:0 14px;cursor:pointer">Load a backup file<input type="file" accept=".json,application/json" hidden class="impF"></label></div>`;
 el.querySelector('.impF').onchange=ev=>{const f=ev.target.files[0];if(!f)return;f.text().then(t=>{const free=['s1','s2','s3','s4','s5','s6'].find(k=>!Store.list().find(x=>x.k===k).at)||'s6';
  if(Store.importTo(free,t))saveList(el,fromNew);else alert('That file is not a Gameday save.')})};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.sin){b.disabled=true;b.textContent='Opening Google...';Store.signIn();return}
  if(b.dataset.sout){Store.signOut();return}
  if(b.dataset.rbad){if(b.dataset.confirm)Store.resetBad();else{b.dataset.confirm='1';b.textContent='Tap to confirm'}return}
  if(b.dataset.cf){const k=b.dataset.k,open=!fromNew&&L&&k==='auto';
   if(!Store.resolve(k,b.dataset.cf)){b.textContent='No empty slot. Delete one first';return}
   /* the autosave is the season you have open: picking the online one opens it */
   if(open&&b.dataset.cf==='cloud'){const x=Store.load('auto');if(ok(x)){L=x;closeSaves();tab='week';openHub()}}return}
  if(b.dataset.exp){backup(b.dataset.exp);return}
  if(b.dataset.load){const x=Store.load(b.dataset.load);if(ok(x)){L=x;closeSaves();tab='week';openHub()}else if(x){b.textContent='Old version';b.disabled=true}}
  else if(b.dataset.save){Store.save(b.dataset.save,L);saveList(el,fromNew)}
  else if(b.dataset.del){if(b.dataset.confirm){Store.remove(b.dataset.del);saveList(el,fromNew)}else{b.dataset.confirm='1';b.textContent='Tap to confirm'}}};
}
/* saves that need a decision: a damaged save list, or one save played on two devices */
function warnBox(){const when=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 return (Store.damaged?`<div class="sync bad"><p><b>Your saves couldn't be read</b> The save list in this browser is damaged. A copy is set aside. Saving here is paused so nothing gets written over.</p><button data-rbad="1">Start a new save list</button></div>`:'')
  +Store.conflicts().map(c=>`<div class="sync bad"><p><b>Two versions of ${esc(c.name)}</b><span>This device: ${esc(c.local.label)} (${when(c.local.at)})</span><span>Online: ${esc(c.cloud.label)} (${when(c.cloud.at)})</span></p><div class="cfb"><button data-cf="local" data-k="${c.k}">Keep this device</button><button data-cf="cloud" data-k="${c.k}">Use online</button><button data-cf="copy" data-k="${c.k}" class="go">Keep both</button></div></div>`).join('')}
/* synced saves: sign in with Google and your saves follow you between devices */
function syncBox(){if(!Store.canSignIn)return '';const u=Store.user,er=Store.error;
 return `<div class="sync${u?' on':''}">${u?`<p><b>Synced</b> Signed in as ${esc(u.name)}. Your saves follow you to any device where you sign in.</p><button data-sout="1">Sign out</button>`
  :`<p><b>Play on your phone and laptop</b> Sign in to keep your saves in sync between devices. Saves on this device move up when you sign in.</p><button data-sin="1" class="go">Sign in with Google</button>`}${er?`<p class="err">${esc(er)}</p>`:''}</div>`}
function openSaves(){$('savesDlg').hidden=false;saveList($('slotList'),false)}
function closeSaves(){$('savesDlg').hidden=true}
$('savesClose').addEventListener('click',closeSaves);
$('savesDlg').addEventListener('click',e=>{if(e.target.id==='savesDlg')closeSaves()});
Store.onChange(()=>{if(!$('snew').hidden)saveList($('nSaves'),true);if(!$('savesDlg').hidden)saveList($('slotList'),false)});

/* menu: continue your newest save of that mode, or set up a new one */
const ok=x=>x&&x.ros;
function keepAuto(){try{const cur=Store.load('auto');if(!cur)return '';const free=['s1','s2','s3','s4','s5','s6'].find(k=>!Store.list().find(x=>x.k===k).at);if(!free)return '';Store.save(free,cur);return ` Your last game was kept in ${free.replace('s','Slot ')}.`}catch(e){return ''}}
function cont(mode){if(L&&(L.mode||'season')===mode)return openHub();const k=Store.latest(mode);if(k){const x=Store.load(k);if(ok(x)){L=x;tab='week';return openHub()}}openNew(mode)}
$('mSeason').addEventListener('click',()=>cont('season'));
$('mDyn').addEventListener('click',()=>cont('dynasty'));
$('mSeasonNew').addEventListener('click',()=>openNew('season'));
$('mDynNew').addEventListener('click',()=>openNew('dynasty'));
$('mRtgNew').addEventListener('click',()=>newRtg());
/* ---------- Road to Glory: your guy, drawn in 2D (head and shoulders in your team's jersey) ---------- */
const SKIN=['#f4d3b5','#e8b98f','#c98e62','#a86b43','#7d4a2b','#583320'],HAIRC=['#1b1410','#3b2416','#6b4423','#a8743a','#d8b46a','#8a8f94'];
const HAIRS=['Short','Fade','Buzz','Curls','Twists','Locs','Flow','Bald'],BEARDS=['None','Stubble','Mustache','Goatee','Full beard'];
const AV0={skin:2,hair:1,hairC:0,beard:0,eb:true,band:false};
function avatar(a,c1,c2,num,sz=120,extra=''){a=Object.assign({},AV0,a||{});const sk=SKIN[a.skin],hc=HAIRC[a.hairC],dk='rgba(0,0,0,.18)';
 const hair={0:`<path d="M31 45c-1-17 9-27 19-27s20 10 19 27c-3-8-9-12-19-12s-16 4-19 12z" fill="${hc}"/>`,
  1:`<path d="M32 44c0-16 8-25 18-25s18 9 18 25c-2-7-7-10-18-10s-16 3-18 10z" fill="${hc}"/><path d="M31 44c0 3 1 6 2 8V42zM69 44c0 3-1 6-2 8V42z" fill="${hc}" opacity=".45"/>`,
  2:`<path d="M32 42c1-14 8-22 18-22s17 8 18 22c-4-6-10-8-18-8s-14 2-18 8z" fill="${hc}" opacity=".8"/>`,
  3:`<g fill="${hc}">${[[34,34],[40,27],[48,24],[56,25],[63,30],[67,38],[33,42],[45,30],[54,30],[61,36],[38,35]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.2"/>`).join('')}</g>`,
  4:`<g fill="${hc}">${[[33,38],[38,30],[45,25],[52,24],[59,26],[65,32],[68,40],[42,33],[51,31],[60,35]].map(([x,y])=>`<rect x="${x-3}" y="${y-6}" width="6" height="11" rx="3"/>`).join('')}</g>`,
  5:`<path d="M30 44c-1-17 9-26 20-26s21 9 20 26l1 22h-6l-1-18-1 18h-5l-1-20-1 20h-5V45h0l-1 21h-5l-1-20-1 20h-5l-1-18-1 18h-6z" fill="${hc}"/>`,
  6:`<path d="M30 46c-2-18 9-28 20-28s22 10 20 28c-1 6 2 12 3 16-4 1-7-3-8-8l-1-12c-4-4-9-6-14-6s-10 2-14 6l-1 12c-1 5-4 9-8 8 1-4 4-10 3-16z" fill="${hc}"/>`,
  7:''}[a.hair]||'';
 const beard={0:'',1:`<path d="M37 60c3 9 8 12 13 12s10-3 13-12c-3 3-8 4-13 4s-10-1-13-4z" fill="${hc}" opacity=".35"/>`,2:`<path d="M42 62c3-2 5-2 8-1 3-1 5-1 8 1-3 1-5 2-8 1-3 1-5 0-8-1z" fill="${hc}"/>`,
  3:`<path d="M44 66c2 5 4 7 6 7s4-2 6-7c-2 1-4 2-6 2s-4-1-6-2zM42 62c3-2 5-2 8-1 3-1 5-1 8 1-3 1-5 2-8 1-3 1-5 0-8-1z" fill="${hc}"/>`,
  4:`<path d="M35 54c1 12 7 20 15 20s14-8 15-20c-2 6-6 9-10 10-2-2-3-3-5-3s-3 1-5 3c-4-1-8-4-10-10z" fill="${hc}"/>`}[a.beard]||'';
 return `<svg viewBox="0 0 100 120" width="${sz}" height="${sz*1.2}" class="avt" aria-hidden="true">
  <path d="M6 120c2-22 14-34 30-38l14 6 14-6c16 4 28 16 30 38z" fill="${c1}"/><path d="M36 82l14 9 14-9 3 4-17 12-17-12z" fill="${c2}"/>
  <path d="M6 120c1-10 4-18 9-24l6 24zM94 120c-1-10-4-18-9-24l-6 24z" fill="${dk}"/>
  <text x="50" y="116" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-style="italic" font-size="20" fill="${c2}">${num}</text>
  <rect x="43" y="66" width="14" height="18" rx="5" fill="${sk}"/><path d="M43 74h14v6c-4 2-10 2-14 0z" fill="${dk}"/>
  ${a.hair===5||a.hair===6?hair:''}
  <ellipse cx="31" cy="50" rx="4" ry="6" fill="${sk}"/><ellipse cx="69" cy="50" rx="4" ry="6" fill="${sk}"/>
  <path d="M31 44c0-15 8-24 19-24s19 9 19 24v8c0 13-8 22-19 22s-19-9-19-22z" fill="${sk}"/>
  ${a.hair===5||a.hair===6?'':hair}
  ${a.band?`<rect x="30" y="36" width="40" height="6" rx="2" fill="${c2}"/><rect x="30" y="38" width="40" height="2" fill="${c1}"/>`:''}
  <path d="M38 45h9M53 45h9" stroke="${a.hair===7?'#2a1d16':hc}" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="43" cy="51" rx="2.4" ry="2.8" fill="#1a1412"/><ellipse cx="57" cy="51" rx="2.4" ry="2.8" fill="#1a1412"/>
  ${a.eb?`<rect x="38" y="56" width="10" height="3" rx="1.2" fill="#111"/><rect x="52" y="56" width="10" height="3" rx="1.2" fill="#111"/>`:''}
  <path d="M48 55c1 3 3 3 4 0" stroke="${dk}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M44 64c4 3 8 3 12 0" stroke="#5a2d22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  ${beard}${extra}</svg>`}
function avControls(a,onc){return `<div class="avc">${[['skin','Skin',SKIN.map((c,i)=>[i,`<i style="background:${c}"></i>`])],['hair','Hair',HAIRS.map((n,i)=>[i,n])],['hairC','Hair color',HAIRC.map((c,i)=>[i,`<i style="background:${c}"></i>`])],['beard','Facial hair',BEARDS.map((n,i)=>[i,n])],['eb','Eye black',[[true,'On'],[false,'Off']]],['band','Headband',[[true,'On'],[false,'Off']]]].map(([k,l,opts])=>`<div class="avr"><small>${l}</small><div class="avo">${opts.map(([v,t])=>`<button data-av="${k}" data-v="${v}" aria-pressed="${String(a[k])===String(v)}">${t}</button>`).join('')}</div></div>`).join('')}</div>`}
const TROPHY=`<g transform="translate(70 62) scale(.42)"><path d="M10 120h50v-10H10z" fill="#5a3b1a"/><path d="M18 110h34l-4-10H22z" fill="#7a5226"/><path d="M28 100l4-30-10-14 6-20 12-8 6 6-4 10 10 8-8 8 2 40z" fill="#d9b44a"/><circle cx="40" cy="20" r="7" fill="#d9b44a"/></g>`;
/* ---------- Road to Glory: signing day, offers, commit ---------- */
const rgf={step:'you',name:'',hsName:'',style:'pocket',stars:4,diff:2,q:300,av:{...AV0}};
const RSTY={pocket:['Pocket passer','Big arm, reads the field. Wins from the pocket.'],dual:['Dual threat','Fast and slippery. Makes plays with his legs.']};
/* signing day offers: a league is made first, so every school's real quarterback depth chart is known */
function rtgLeague(){if(!rgf.L0){const L0=rgf.L0=S.newLeague({mode:'season',follow:'ala',realism:2,qlen:rgf.q,made:'set'});for(const k in L0.coaches)if(L0.coaches[k].me)L0.coaches[k]={n:Dyn.coachName(),y:2+Math.floor(Math.random()*6)}}return rgf.L0}
function rtgOffers(){const st=rgf.stars,pool=F.teams.slice().sort((a,b)=>b.p-a.p),n=pool.length;
 const band=st===5?[0,24]:st===4?[12,60]:[45,n],pick=(lo,hi,k,skip)=>{const c=pool.slice(Math.max(0,lo),hi).filter(t=>!skip.has(t.id)),out=[];while(out.length<k&&out.length<c.length){const t=c[Math.floor(Math.random()*c.length)];if(!out.includes(t)){out.push(t);skip.add(t.id)}}return out};
 const used=new Set(),of=pick(band[0],band[1],6,used).map(t=>({id:t.id,off:true})),reach=st<5?pick(band[0]-14,band[0]+2,2,used).map(t=>({id:t.id,off:false})):[];
 return reach.concat(of).sort((a,b)=>T(b.id).p-T(a.id).p)}
function rtgOvr(){return {5:79,4:74,3:69}[rgf.stars]+(rgf.ovrB||0)}
const qb1Of=(L0,id)=>{try{const p=Dyn.lineup(L0,id).QB;return {o:p.o,nm:Dyn.nm(p),cls:Dyn.yr(L0,p),sr:p.y>=4}}catch(e){return {o:Math.round(T(id).o+2),nm:'the starter',cls:'',sr:false}}};
const pitch=(gap,q)=>gap>=0?"You're our guy. The job is yours to lose.":gap>=-6?'We open it up in fall camp. Best man plays.':q.sr?`Learn behind ${q.nm} this year. Next year it's your show.`:"You'll have to earn it. We think you can.";
const crowd=p=>p>=85?'100,000 people on a Saturday night. It shakes.':p>=65?'A packed house every week.':p>=45?'A loyal crowd and a program on the rise.':'A chance to put this place on the map.';
/* your senior year of high school: three big games, with scouts in the stands */
const HSN=['North Ridge','Westbrook','Lakeview','Cedar Grove','Eastfield','Pine Hollow','Riverside','Oak Park','Summit','Bayside','Heritage','Canyon View'],HSM=['Eagles','Panthers','Bulldogs','Wildcats','Mustangs','Rams','Hornets','Lions','Warriors','Falcons','Knights','Chargers'],HSC=['#1f4fa0','#a3192e','#1e6b3a','#5b2a86','#c25b12','#0d6e78','#7a1f3d','#2c3e50'];
const hsAb=n=>(n.replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean).map(w=>w[0]).join('')+n.replace(/[^A-Za-z]/g,'').slice(1,3)).toUpperCase().slice(0,3)||'HS';
function hsMake(){const me=(rgf.hsName||'').trim()||'Central',nm=/high|academy|prep/i.test(me)?me:me+' High',sh=HSN.slice().sort(()=>Math.random()-.5),mm=HSM.slice().sort(()=>Math.random()-.5);
 const lvl=60+rgf.stars*3,mk=(id,n,m,c,o)=>({id,n,m,ab:hsAb(n),c,c2:'#ffffff',p:30,conf:'IND',o,d:o});
 return {me:mk('hsme',nm,mm[0],HSC[hsh(nm)%HSC.length],lvl),games:[['Rivalry night',64],['State semifinal',68],['State championship',72]].map(([label,o],i)=>({label,t:mk('hso'+i,sh[i]+' High',mm[i+1],HSC[(hsh(sh[i])+3)%HSC.length],o),res:null}))}}
function hsTeam(){const h=rgf.hs,base=CFB.roster({id:'hsme-'+rgf.name}),dual=rgf.style==='dual';return {...h.me,roster:{...base,QB:{name:rgf.name,num:dual?7:12,o:rtgOvr(),a:dual?'Dual threat':'Pocket passer',nohurt:1}}}}
function hsResult(i,G){const h=rgf.hs,x=h.games[i],me=G.T[x.side],op=G.T[1-x.side],q=me.pl[rgf.name]||{};
 const win=me.pts>op.pts,sc=(q.ptd||0)*3+(q.py||0)/50+Math.max(0,q.ry||0)/30+(q.rtd||0)*3-(q.int||0)*3+(win?4:0);
 x.res={win,us:me.pts,them:op.pts,sc,line:`${q.cmp||0}/${q.att||0}, ${q.py||0} yds, ${q.ptd||0} TD${q.int?`, ${q.int} INT`:''}${(q.car||0)?`, ${q.ry} rush`:''}`};
 if(i===1&&!win)h.games[2].res={skip:true};hsFinish()}
function hsFinish(){const h=rgf.hs;if(h.done||!h.games.every(x=>x.res))return;h.done=true;const pl=h.games.filter(x=>!x.res.skip),avg=pl.reduce((a,x)=>a+x.res.sc,0)/pl.length,champ=h.games[2].res&&h.games[2].res.win;
 h.msg=[];if(avg>=13&&rgf.stars<5){rgf.stars++;h.msg.push(`Your film blew up. You're now a ${rgf.stars}-star recruit.`)}else if(avg>=13)h.msg.push('The No. 1 quarterback in the country. Everyone wants you.');else if(avg<5)h.msg.push('A quiet senior year. Scouts still like your tools.');else h.msg.push('A solid senior year. Your rating holds.');
 if(champ){rgf.ovrB=(rgf.ovrB||0)+1;h.msg.push('State champion. +1 overall.')}rgf.L0=null}
function hsPlay(i,q){const h=rgf.hs,x=h.games[i],me=hsTeam(),home=i<2,A=home?x.t:me,H=home?me:x.t;x.side=home?1:0;
 App.startGame({A:{...A},H:{...H},user:x.side,qlen:Math.min(rgf.q,300),diff:rgf.diff,rtg:true,rtgName:rgf.name,quick:q===true,season:{label:'Continue',
  done(G){hsResult(i,G);App.show('srtg');paintRtg()},replay(){hsPlay(i,q)},quit(){App.show('srtg');paintRtg()}}})}
function hsSim(i){const h=rgf.hs,x=h.games[i],me=hsTeam(),home=i<2;x.side=home?1:0;const G=CFB.newGame({...(home?x.t:me)},{...(home?me:x.t)},{qlen:300});let n=0;while(!G.over&&n++<5000)CFB.step();hsResult(i,G);paintRtg()}
function paintRtg(){const b=$('rtgBody');b.onclick=null;
 if(rgf.step==='you'){b.innerHTML=`<div class="sheet"><div class="sh">Your quarterback</div>
  <div class="opt"><h2 class="lbl">Name</h2><input class="rtgin" id="rName" maxlength="24" placeholder="Your name" value="${esc(rgf.name)}"></div>
  <div class="opt"><h2 class="lbl">High school</h2><input class="rtgin" id="rHs" maxlength="24" placeholder="Central High" value="${esc(rgf.hsName)}"></div>
  <div class="opt"><h2 class="lbl">Your look</h2><div class="avwrap"><div class="avbig" id="rAv">${avatar(rgf.av,'#2a3239','#ffd21f',rgf.style==='dual'?7:12,130)}</div>${avControls(rgf.av)}</div></div>
  <div class="opt"><h2 class="lbl">Style</h2><div class="seg" id="rSty">${Object.entries(RSTY).map(([k,v])=>`<button data-v="${k}" aria-pressed="${rgf.style===k}">${v[0]}</button>`).join('')}</div><p class="manh">${RSTY[rgf.style][1]}</p></div>
  <div class="opt"><h2 class="lbl">Recruit rating</h2><div class="seg" id="rStar">${[3,4,5].map(k=>`<button data-v="${k}" aria-pressed="${rgf.stars===k}">${k}-star</button>`).join('')}</div><p class="manh">${{5:'Every big program wants you. Harder to start right away at the top schools.',4:'Power 4 offers. A real shot to start early somewhere good.',3:'Smaller schools and a few Power 4 long shots. Start fast, build your name.'}[rgf.stars]}</p></div>
  <div class="opt"><h2 class="lbl">Difficulty</h2><div class="seg" id="rDiff">${['Freshman','Varsity','All-American','Heisman'].map((n,i)=>`<button data-v="${i}" aria-pressed="${rgf.diff===i}">${n}</button>`).join('')}</div></div>
  <div class="opt"><h2 class="lbl">Quarter length</h2><div class="seg" id="rQ">${[[300,'5 min'],[480,'8 min'],[900,'15 min']].map(([v,n])=>`<button data-v="${v}" aria-pressed="${rgf.q===v}">${n}</button>`).join('')}</div></div></div>
  <button class="next" id="rNext">Your senior season</button>`;
  $('rName').oninput=e=>{rgf.name=e.target.value};$('rHs').oninput=e=>{rgf.hsName=e.target.value};
  b.querySelector('.avc').onclick=e=>{const x=e.target.closest('[data-av]');if(!x)return;const k=x.dataset.av,v=x.dataset.v;rgf.av[k]=v==='true'?true:v==='false'?false:+v;paintRtg()};
  for(const [id,k,num] of [['rSty','style',0],['rStar','stars',1],['rDiff','diff',1],['rQ','q',1]])$(id).onclick=e=>{const x=e.target.closest('button');if(!x)return;rgf[k]=num?+x.dataset.v:x.dataset.v;paintRtg()};
  $('rNext').onclick=()=>{rgf.name=(rgf.name||'').trim()||'Jordan Avery';rgf.stars0=rgf.stars;rgf.ovrB=0;rgf.hs=hsMake();rgf.L0=null;rgf.step='hs';paintRtg();b.scrollTop=0};return}
 if(rgf.step==='hs'){const h=rgf.hs,nx=h.games.findIndex(x=>!x.res);
  b.innerHTML=`<div class="sheet"><div class="sh y">Senior season<span>${esc(h.me.n)} ${esc(h.me.m)}</span></div><div class="pad note">Scouts are in the stands. Big games can raise your recruit rating before signing day. Lose the semifinal and your season is over.</div>
  ${h.games.map((x,i)=>`<div class="hsg"><span class="chip" style="background:${x.t.c}">${esc(x.t.ab)}</span><div><b>${x.label}</b><small>vs ${esc(x.t.n)} ${esc(x.t.m)}</small>${x.res&&x.res.skip?'<small>Season over</small>':x.res?`<small class="${x.res.win?'ok':'bad'}">${x.res.win?'W':'L'} ${x.res.us}-${x.res.them} · ${esc(x.res.line)}</small>`:''}</div>${x.res?'':i===nx?`<div class="hsb"><button class="sbtn go" data-hs="play" data-i="${i}">Play it</button><button class="sbtn" data-hs="quick" data-i="${i}">Quick Call</button><button class="sbtn" data-hs="sim" data-i="${i}">Sim it</button></div>`:'<small class="up">Up next</small>'}</div>`).join('')}
  ${h.done?`<div class="pad">${h.msg.map(m=>`<p class="ok" style="margin:4px 0">${m}</p>`).join('')}</div>`:''}</div>
  <button class="next" id="rNext">${h.done?'Signing day: see your offers':'Skip to signing day'}</button><button class="ghost" id="rBack">Back</button>`;
  $('rBack').onclick=()=>{rgf.stars=rgf.stars0||rgf.stars;rgf.ovrB=0;rgf.step='you';paintRtg()};
  $('rNext').onclick=()=>{rgf.offers=rtgOffers();rgf.visits=[];rgf.step='offers';paintRtg();b.scrollTop=0};
  b.onclick=e=>{const x=e.target.closest('[data-hs]');if(!x)return;const i=+x.dataset.i;if(x.dataset.hs==='play')hsPlay(i);else if(x.dataset.hs==='quick')hsPlay(i,true);else hsSim(i)};return}
 const ovr=rtgOvr(),L0=rtgLeague(),vl=3-rgf.visits.length;
 b.innerHTML=`<div class="sheet"><div class="sh y">Signing day<span>${rgf.stars}-star ${RSTY[rgf.style][0]} · ${ovr} ovr</span></div><div class="pad note">${esc(rgf.name)}, these programs want you. The depth chart line is your shot at starting as a freshman. Take up to three official visits to learn more: the staff you visit starts you with extra trust, and a school that's only interested might offer.<br><b>Visits left: ${vl}</b></div>
  ${rgf.offers.map(o=>{const t=T(o.id),q=qb1Of(L0,o.id),gap=ovr-q.o,v=rgf.visits.includes(o.id),chance=gap>=0?"You'd start right away":gap>=-6?'Competition for the job':q.sr?'Backup for a year, then the job opens':'Backup to start. Earn it';
   return `<div class="offer2${o.off?'':' int'}">${chip(o.id)}<div><b>${esc(t.n)}</b><small>${esc(F.confs[t.conf]?F.confs[t.conf].n:t.conf)} · Prestige ${'★'.repeat(Math.max(1,Math.round(t.p/20)))} · QB1 ${q.o} ovr${q.cls?' ('+q.cls+')':''}</small><small>${o.off?chance:o.res==='no'?'Visited. No offer yet.':'Interested. No offer yet.'}</small>
    ${v?`<div class="vis"><p>Coach ${esc(coachOf0(L0,o.id))}: "${pitch(gap,q)}"</p><p>${crowd(t.p)}</p>${o.res==='yes'?'<p class="ok">They offered on your visit.</p>':''}</div>`:''}</div>
    <div class="ob">${!v&&vl>0&&o.res!=='no'?`<button class="sbtn" data-visit="${o.id}">Visit</button>`:''}${o.off?`<button class="sbtn go" data-commit="${o.id}">Commit</button>`:''}</div></div>`}).join('')}</div>
  <button class="ghost" id="rBack">Back</button>`;
 $('rBack').onclick=()=>{rgf.step='hs';paintRtg()};
 b.onclick=e=>{const vb=e.target.closest('[data-visit]');if(vb){const id=vb.dataset.visit,o=rgf.offers.find(x=>x.id===id);if(rgf.visits.length>=3||rgf.visits.includes(id))return;rgf.visits.push(id);
   if(!o.off){const hot=rgf.hs&&rgf.hs.done&&rgf.stars>(rgf.stars0||rgf.stars);o.off=Math.random()<(hot?.75:.5);o.res=o.off?'yes':'no'}paintRtg();return}
  const x=e.target.closest('[data-commit]');if(!x)return;const id=x.dataset.commit,t=F.byId[id];
  toast=keepAuto().trim();L=rtgLeague();rgf.L0=null;L.follow=id;if(window.Create)Create.join(L,'mine');L.coach.teams=[id];L.diff=rgf.diff;
  const dual=rgf.style==='dual',num=dual?[1,2,3,7,10,11][Math.floor(Math.random()*6)]:[4,5,8,9,12,15,16][Math.floor(Math.random()*7)];
  const realQB=qb1Of(L,id).o,vis=rgf.visits.includes(id)?15:0;
  const tr=[];if(rgf.hs&&rgf.hs.games[2].res&&rgf.hs.games[2].res.win)tr.push({y:L.year-1,k:'hs',n:`State champion · ${rgf.hs.me.n}`,team:'hs'});
  L.rtg={av:{...rgf.av},name:rgf.name,hs:rgf.hs?rgf.hs.me.n:'',num,style:rgf.style,stars:rgf.stars,ovr,att:{acc:ovr+(dual?-3:2),arm:ovr+(dual?-2:3),spd:ovr+(dual?8:-6),read:ovr+(dual?-3:1)},team:id,qb1:realQB,starter:ovr>=realQB,trust:ovr>=realQB?100:Math.max(10,40+(ovr-realQB)*4)+vis,prac:{},yr:1,seen:{},trophies:tr,seasons:[]};
  Store.save('auto',L);tab='week';openHub();setTimeout(()=>{if(L.rtg.starter)moment('rtgs'+L.year,t.c,'Day one starter',`${esc(t.n)} · Freshman QB`,[`${esc(rgf.name)} wins the job in fall camp.`]);else moment('rtgb'+L.year,t.c,'Welcome to campus',`${esc(t.n)} · Freshman QB`,[`You're QB2 behind ${/^(8|11|18)/.test(String(L.rtg.qb1))?'an':'a'} ${L.rtg.qb1}-rated starter.`,vis?'Your visit paid off: the staff already trusts you.':'Practice every week and win the job.'])},400)}}
const coachOf0=(L0,id)=>(L0.coaches&&L0.coaches[id]&&!L0.coaches[id].me&&L0.coaches[id].n)||'the head coach';
$('mRtg').addEventListener('click',()=>{if(L&&L.rtg&&!L.rtg.done)return openHub();const k=Store.latest('rtg');if(k){const x=Store.load(k);if(ok(x)&&x.rtg&&!x.rtg.done){L=x;tab='week';return openHub()}}newRtg()});
function newRtg(){rgf.L0=null;rgf.step='you';rgf.av={...AV0};App.show('srtg');paintRtg()}
/* ---------- Road to Glory: your career card, practice and the job battle ---------- */
/* the offseason in Road to Glory: you get better, the depth chart resets, and after year four you go to the draft */
function rtgOffseason(){const r=L.rtg,t=T(r.team);if(r.done)return null;
 const sn=((r.seasons||[]).at(-1)||{}).att||0;for(const k of Object.keys(r.att)){const a=r.att[k];r.att[k]=Math.min(99,a+(1+Math.random()*2.2+(sn>=200?1:sn>=50?.5:0))*(a<85?1:a<91?.6:.3))}r.ovr=rtgOvrCalc(r.att);r.yr++;r.last=null;r.portal=null;r.portalOpen=false;
 /* the depth chart resets on the new roster: seniors are gone, transfers and freshmen are in */
 const q=S.rtgQB1(L);r.qb1=q?q.o:60;const was=r.starter;
 if(!r.starter){r.starter=r.ovr>=r.qb1;r.trust=r.starter?100:r.xf?r.trust:Math.max(r.trust,45)}delete r.xf;
 const lines=[`Overall ${r.ovr} after the offseason.`,r.starter?(was?"You're QB1.":`You won the job in camp. Coach ${esc(coachOf(r.team))} names you QB1.`):`Still QB2. The starter is about ${r.qb1}. Win the job.`];
 return ()=>moment('rtgy'+L.year,t.c,['','','Sophomore year','Junior year','Senior year'][r.yr]||'New season',`${esc(r.name)} · ${esc(t.n)}`,lines)}
function rtgArt(trophy){const r=L.rtg,t=T(r.team);return `<div class="mav">${avatar(r.av,t.c,t.c2||'#fff',r.num,150,trophy?TROPHY:'')}</div>`}
function rtgOvrCalc(a){return Math.round(a.acc*.32+a.arm*.22+a.read*.3+a.spd*.16)}
const PRAC={acc:['Accuracy','Hit the receiver in stride'],arm:['Arm strength','Drive the deep ball'],read:['Film study','Read the coverage faster'],spd:['Footwork','Escape the rush, run when it is there']};
function rtgCard(){const r=L.rtg,s=L.s,t=T(r.team),wk=s.week;if(s.phase==='done')rtgSeasonEnd();const did=r.prac[s.year+'-'+wk];let line='';
 if(r.done)return `<div class="sheet rtgc"><div class="sh y">${esc(r.name)} · #${r.num}<span>Career complete</span></div><div class="pad"><b style="font:italic 800 22px var(--bc);text-transform:uppercase">${esc(r.draft||'Career complete')}</b><p style="margin:6px 0 0;color:var(--sub)">Final overall ${r.ovr}. ${careerLine(r)}</p></div>${rtgTrophies(true)}<div class="pad"><button class="next" data-act="newrtg">Start a new career</button></div></div>`;
 try{const p=((s.stats[r.team]||{})[r.name]);if(p&&p.att)line=`${p.cmp}/${p.att}, ${p.py.toLocaleString()} yds, ${p.ptd} TD, ${p.int||0} INT`}catch(e){}
 let hr=-1;try{hr=(s.week>=2?Awards.watch(L,10):[]).findIndex(x=>x.nm===r.name)}catch(e){}
 const pic=`<div class="rtgp">${avatar(r.av,t.c,t.c2||'#fff',r.num,92)}<button class="sbtn" data-act="avedit">${r.avEdit?'Done':'Edit look'}</button></div>`;
 return `<div class="sheet rtgc"><div class="sh y">${esc(r.name)} · #${r.num}<span>${r.starter?'QB1':S.rtgStarts(L)?'QB2 · starting':'QB2'} · ${['','Freshman','Sophomore','Junior','Senior','Senior'][r.yr]||''}</span></div>
  <div class="rtgtop">${pic}<div class="pad" style="flex:1">${r.starter?`<b style="font:italic 800 22px var(--bc);text-transform:uppercase">The starter</b>`:`<b style="font:italic 800 22px var(--bc);text-transform:uppercase">Winning the job</b><div class="bar"><i style="width:${Math.min(100,r.trust)}%"></i></div><small style="color:var(--sub)">Coach's trust ${Math.round(r.trust)}/100. At 70 you're the starter.${r.ovr<r.qb1?` Practice gets you to 69. After that, play well in a game or reach his overall (${r.qb1}).`:''}</small>`}
  ${!r.starter&&S.rtgStarts(L)?`<p class="ok" style="margin:6px 0 0">QB1 is hurt. You're starting until he's back.</p>`:''}${r.last&&r.last.y===s.year&&!r.starter?`<p style="margin:6px 0 0;color:var(--sub)">Last time out (${r.last.why==='garbage'?'garbage time':r.last.why==='inj'?'off the bench':'spot start'}): ${esc(r.last.line)}</p>`:''}
  ${line?`<p style="margin:8px 0 0">${line}</p>`:''}${hr>=0?`<p class="ok" style="margin:4px 0 0">No. ${hr+1} in the Heisman race</p>`:''}</div></div>${r.avEdit?avControls(r.av):''}
  <div class="att">${Object.entries(PRAC).map(([k,v])=>`<div><small>${v[0]}</small><b>${Math.round(r.att[k])}</b></div>`).join('')}</div>
  ${s.phase==='reg'&&!did?`<div class="pad" style="padding-bottom:0"><small style="color:var(--sub);font:700 12px var(--pr);text-transform:uppercase;letter-spacing:.06em">This week's practice: pick a focus</small></div><div class="prac">${Object.entries(PRAC).map(([k,v])=>`<button data-act="prac" data-v="${k}">${v[0]}<small>${v[1]}</small></button>`).join('')}</div>`:s.phase==='reg'?`<div class="pad note">Practice done this week.</div>`:''}${s.phase==='done'?rtgDecide():''}${rtgTrophies()}</div>`}
function rtgPractice(k){const r=L.rtg,s=L.s,key=s.year+'-'+s.week;if(r.prac[key])return;r.prac[key]=k;
 const a=r.att[k],g=(.3+Math.random()*.4)*(a<80?1.15:a<88?.85:a<93?.5:.25);r.att[k]=Math.min(99,a+g);r.ovr=rtgOvrCalc(r.att);
 if(!r.starter){r.trust+=8+Math.random()*6+(r.ovr-r.qb1)*.5;/* practice alone gets you to the edge of the job: winning it takes real game snaps or being as good as the starter */if(r.ovr<r.qb1)r.trust=Math.min(69,r.trust);if(r.trust>=70){r.starter=true;r.trust=100;const t=T(r.team);setTimeout(()=>moment('rtgw'+s.year+'-'+s.week,t.c,"You're the starter",`${esc(t.n)} · Week ${s.week}`,[`Coach names ${esc(r.name)} QB1.`]),300)}}
 return `Practice: ${PRAC[k][0]} +${g.toFixed(1)}. Overall ${r.ovr}.`}

/* ---------- Road to Glory stage 2: the moments around your guy ---------- */
const ORD=n=>n+(['th','st','nd','rd'][(n%100>10&&n%100<14)?0:n%10<4?n%10:0]||'th');
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
/* other players get a face too (for the Heisman stage): made from their name, so it never changes */
function avFor(nm){const h=hsh(nm);return {skin:h%6,hair:(h>>>3)%8,hairC:(h>>>6)%5,beard:(h>>>9)%5,eb:((h>>>12)&3)===0,band:false}}
function rtgMoments(){const r=L.rtg,s=L.s,y=L.year;if(!r)return;L.seen=L.seen||{};
 if(s.phase==='done')rtgSeasonEnd();
 /* the Heisman is handed out after championship week, before the playoff */
 if(s.phase==='done'||s.vote){const h=(s.awards||[]).find(a=>a.k==='heisman');if(h&&!L.seen['rhc'+y]){const fin=(h.fin||[]).filter(Boolean);if(h.win&&h.win.nm===r.name&&!fin.some(f=>f.nm===r.name))fin.splice(0,1,h.win);if(fin.some(f=>f.nm===r.name))return ceremony({fin})}}
 if(r.done)return;const t=T(r.team);
 const la=r.last;if(la&&la.y===y&&!L.seen['rtgl'+y+'-'+la.w]){const k='rtgl'+y+'-'+la.w;
  const ti=la.job?"You won the job":la.why==='garbage'?'Garbage time':la.why==='inj'?'Off the bench':'Spot start';
  return moment(k,t.c,ti,`${esc(t.n)} · ${la.won?'Win':'Loss'} vs ${esc(T(la.opp).n)}`,[la.line,la.job?`Coach ${esc(coachOf(r.team))} names ${esc(r.name)} QB1.`:la.add>0?`Coach's trust +${la.add}. Now ${Math.round(r.trust)}/100.`:"Coach's trust didn't move."])}
 if(s.phase==='reg'&&!r.starter&&S.rtgStarts(L)&&S.myGame(L)){const g=S.myGame(L),o=g.a===r.team?g.h:g.a;
  moment('rtgf'+y+'-'+s.week,t.c,'QB1 is hurt',`${esc(t.n)} · Week ${s.week}`,[`The starter is out. You start against ${esc(T(o).n)}.`,'Play well and the job could be yours.'])}}
function coachOf(id){return (L.coaches&&L.coaches[id]&&!L.coaches[id].me&&L.coaches[id].n)||'the head coach'}
/* the end of each season: your stats, your team's titles and your awards go in the trophy case */
function rtgSeasonEnd(){const r=L.rtg,s=L.s,y=s.year;if(!r||s.phase!=='done')return;r.ends=r.ends||{};if(r.ends[y])return;r.ends[y]=1;
 const q=(s.stats[r.team]||{})[r.name]||{},rec=s.rec[r.team],h=L.history.at(-1),tr=r.trophies=r.trophies||[],ss=r.seasons=r.seasons||[];
 ss.push({y,team:r.team,cls:r.yr,role:r.starter?'QB1':'QB2',gp:q.gp||0,cmp:q.cmp||0,att:q.att||0,py:q.py||0,ptd:q.ptd||0,int:q.int||0,ry:q.ry||0,rtd:q.rtd||0,w:rec.w,l:rec.l});
 const add=(k,n)=>tr.push({y,k,n,team:r.team});
 for(const a of s.awards||[]){if(a.win&&a.win.nm===r.name)add(a.k,a.n);else if(a.k==='heisman'&&(a.fin||[]).some(f=>f&&f.nm===r.name)){const i=a.fin.findIndex(f=>f&&f.nm===r.name);add('heisf',`Heisman finalist (${ORD(i+1)})`)}}
 if(q.gp){const c=T(r.team).conf;if(s.champ===r.team)add('nc','National champions');
  if(s.champs&&s.champs[c]===r.team)add('cc',`${F.confs[c].n} champions`);
  if(s.cfp&&s.cfp.seeds&&s.cfp.seeds.includes(r.team))add('cfp',`College Football Playoff, No. ${s.cfp.seeds.indexOf(r.team)+1} seed`);
  if(h&&h.me&&L.follow===r.team)for(const p of h.me.post||[])if(p.won&&p.n&&!/championship|first round/i.test(p.n))add('bowl',`Won the ${p.n.replace(/^CFP (Quarterfinal|Semifinal) · /,'')}${/Quarterfinal/.test(p.n)?' (CFP quarterfinal)':/Semifinal/.test(p.n)?' (CFP semifinal)':''}`)}}
const careerTot=r=>(r.seasons||[]).reduce((a,x)=>{for(const k of ['gp','cmp','att','py','ptd','int','ry','rtd'])a[k]=(a[k]||0)+x[k];return a},{});
function careerLine(r){const c=careerTot(r);return c.att?`Career: ${c.cmp}/${c.att}, ${c.py.toLocaleString()} yds, ${c.ptd} TD, ${c.int} INT${c.ry>100?`, ${c.ry.toLocaleString()} rush yds`:''}.`:''}
const TICON={heisman:'🏆',nc:'🏆',heisf:'★',cc:'🥇',cfp:'◆',bowl:'◆',hs:'🏅'};
function rtgTrophies(full){const r=L.rtg,tr=r.trophies||[],ss=r.seasons||[];if(!tr.length&&!ss.length)return '';
 const big=k=>['heisman','nc'].includes(k);
 return `<div class="tcase"><div class="pad" style="padding-bottom:0"><small class="tlbl">Trophy case</small></div>${tr.length?`<div class="tros">${tr.slice().sort((a,b)=>(big(b.k)-big(a.k))||b.y-a.y).map(x=>`<span class="tro${big(x.k)?' big':''}"><i>${TICON[x.k]||'🏅'}</i>${esc(x.n)}<small>${x.y}${x.team&&x.team!=='hs'?' · '+esc(T(x.team).ab):''}</small></span>`).join('')}</div>`:'<div class="pad note">Empty for now. Go fill it.</div>'}
  ${ss.length?`<div class="ctab" role="table"><div class="cr ch"><span>Year</span><span>Team</span><span>GP</span><span>Comp</span><span>Yds</span><span>TD</span><span>INT</span><span>Rec</span></div>${ss.map(x=>`<div class="cr"><span>${x.y} ${['','FR','SO','JR','SR'][x.cls]||''}</span><span>${esc(T(x.team).ab)}</span><span>${x.gp}</span><span>${x.cmp}/${x.att}</span><span>${x.py.toLocaleString()}</span><span>${x.ptd}</span><span>${x.int}</span><span>${x.w}-${x.l}</span></div>`).join('')}${full&&ss.length>1?(c=>`<div class="cr ct"><span>Career</span><span></span><span>${c.gp}</span><span>${c.cmp}/${c.att}</span><span>${c.py.toLocaleString()}</span><span>${c.ptd}</span><span>${c.int}</span><span></span></div>`)(careerTot(r)):''}</div>`:''}</div>`}
/* after the season: the transfer portal, declaring early, or draft night */
function rtgDecide(){const r=L.rtg;if(r.done)return '';const t=T(r.team),out=[];
 if(r.yr>=4)out.push(`<button class="go" data-act="declare">Go to draft night</button>`);
 else{if(r.yr===3&&r.ovr>=84)out.push(`<button class="go" data-act="declare">Declare for the NFL Draft</button>`);
  if(!r.tr)out.push(`<button data-act="portal" aria-pressed="${!!r.portalOpen}">${r.portalOpen?'Close the portal':'Enter the transfer portal'}</button>`)}
 const me3=Math.round(r.ovr+3),pl=r.portalOpen&&r.portal?`<div class="ports"><p class="note pad" style="margin:0">You'll be about ${me3} overall next season after the offseason. Their quarterbacks improve too, so the numbers below are next season's estimates. A new transfer or freshman can still show up.</p>${r.portal.map(id=>{const x=T(id),q=nextQB1(id),q3=q?q.o+3:0,gap=q?me3-q3:99,rk=S.rankOf(L,id),ov=(()=>{try{return Dyn.ratings(L,id).ovr}catch(e){return null}})();
  const v=gap>=2?['ok',"You'd likely start"]:gap>=-2?['mid','Open competition in camp']:['bad',"You'd likely be QB2 again"];
  return `<div class="offer2">${chip(id)}<div><b>${esc(x.n)}</b><small>${esc(F.confs[x.conf].n)} · ${recTxt(id)}${rk?` · No. ${rk}`:''}${ov?` · Team overall ${ov}`:''}</small><small>${q?`Their QB next year: ${esc(q.nm)} (${q.cls}), about ${q3} overall`:'No returning quarterback'}</small><small class="pv ${v[0]}">${v[1]}</small></div><button class="sbtn go" data-act="xfer" data-v="${id}">Transfer</button></div>`}).join('')}<p class="note pad">One transfer per career. Or stay at ${esc(t.n)}: just start next season.</p></div>`:'';
 if(!out.length)return '';
 return `<div class="pad" style="padding-bottom:0"><small class="tlbl">Your offseason</small><p class="note" style="margin:4px 0 0">${r.yr>=4?'Your college career is over. The NFL is calling.':r.yr===3&&r.ovr>=84?`Scouts have you as an early pick. Go now, or come back for your senior year.`:r.starter?'You can stay, or test the transfer portal.':'Still stuck behind the starter? The portal is open.'}</p></div><div class="mb rtgdec">${out.join('')}</div>${pl}`}
function nextQB1(id){const p=(L.ros[id]||[]).filter(p=>p.g==='QB'&&!Dyn.outOfElig(L,{...p,y:p.y+1})).sort((a,b)=>b.o-a.o)[0];return p?{o:p.o,nm:Dyn.nm(p),cls:Dyn.yr(L,{...p,y:p.y+1})}:null}
function rtgPortalList(){const r=L.rtg,pool=F.teams.filter(x=>x.id!==r.team).sort((a,b)=>b.p-a.p),n=pool.length,o=r.ovr;
 const band=o>=88?[0,25]:o>=82?[10,60]:o>=76?[35,95]:[60,n];const c=pool.slice(band[0],band[1]),out=[];
 while(out.length<5&&out.length<c.length){const x=c[Math.floor(Math.random()*c.length)];if(!out.includes(x.id))out.push(x.id)}return out.sort((a,b)=>T(b).p-T(a).p)}
function rtgTransfer(id){const r=L.rtg,from=r.team,t=T(id);r.tr={y:L.year,from,to:id};r.team=id;L.follow=id;(L.coach.teams=L.coach.teams||[]).push(id);
 /* where you land on the depth chart: ahead of their best returning quarterback if you're as good, behind him by how far off you are */
 const q=nextQB1(id),gap=q?q.o-Math.round(r.ovr):0;r.qb1=q?q.o:60;r.starter=gap<=0;r.trust=r.starter?100:Math.max(10,69-gap*7);r.xf=1;
 r.portalOpen=false;r.last=null;Store.save('auto',L);render();
 setTimeout(()=>moment('rtgx'+L.year,t.c,'Transfer',`${esc(T(from).n)} to ${esc(t.n)}`,[`${esc(r.name)} is headed to ${esc(t.n)}.`,r.starter?`Coach ${esc(coachOf(id))} says the job is yours: QB1.`:`You start out QB2 behind ${esc(q.nm)}. Win the job.`]),300)}
/* the NFL Draft: where you go depends on your overall, your awards and what you did on the field */
function rtgDraft(){const r=L.rtg;if(r.done)return;const tr=r.trophies||[],c=careerTot(r);
 const sc=r.ovr+(tr.some(x=>x.k==='heisman')?4:tr.some(x=>x.k==='heisf')?1.5:0)+Math.min(4,(c.ptd||0)/25)+(tr.some(x=>x.k==='nc')?1:0)-((c.att||0)<150?4:0);
 let pick=Math.round((98-sc)*7.5+(Math.random()-.5)*14);if(pick<1)pick=1+Math.floor(Math.random()*3);
 r.done=true;r.starter=false;const yr=L.s.year+1;
 if(pick>257){r.pick={y:yr,pick:null};r.draft='Undrafted free agent'}
 else{const rd=Math.ceil(pick/32),tm=World.NFL[(hsh(r.name)+pick)%World.NFL.length];r.pick={y:yr,pick,rd,tm};r.draft=`${ORD(pick)} pick · ${tm}`;(r.trophies=r.trophies||[]).push({y:yr,k:'draft',n:`NFL Draft: round ${rd}, ${ORD(pick)} overall`,team:r.team})}}
function draftNight(){const r=L.rtg;if(!r||!r.pick||L.seen&&L.seen['rtgdn'])return;L.seen=L.seen||{};L.seen['rtgdn']=1;Store.save('auto',L);const p=r.pick,t=T(r.team);
 if(nl()){const rd=`Round ${p.rd}`,yr=`${p.y} NFL Draft`,ct=careerTot(r),cel=[['School',t.n],['Passing yards',(ct.py||0).toLocaleString()],['Touchdowns',(ct.ptd||0)+(ct.rtd||0)]],cells=`<div class="tkg">${cel.map(c=>`<div>${c[0]}<b>${esc(String(c[1]))}</b></div>`).join('')}</div>`,av=(a,b)=>`<div class="tkav">${avatar(r.av,a,b,r.num,150)}</div>`;
  if(!p.pick)return Drive.stage({k:'draft',c:t.c,tl:yr,tr:t.n,head:`${av(t.c,t.c2||'#fff')}<div class="tkn"><b data-fit="30">Undrafted</b></div>`,body:`${cells}<p>Seven rounds, 257 picks, and your name wasn't called. You'll sign as a free agent and fight for a roster spot.</p>`,go:'Continue',then:()=>render()});
  return Drive.stage({k:'draft',c:t.c,tl:yr,tr:rd,head:`<div class="tkn"><i>Pick</i><b class="big">${p.pick}</b><i>${esc(p.tm)}</i></div>`,body:`<p>The ${esc(p.tm)} are on the clock, and your phone is buzzing. It's an area code you don't know.</p>`,go:'Answer it',then:()=>{
   Drive.stage({k:'draft',c:'#16233a',bg:t.c,gold:1,tl:yr,tr:`${rd}, pick ${p.pick}`,head:`${av('#1d2733','#e8e8e8')}<div class="tkn"><b data-fit="26">${esc(r.name)}</b></div>`,body:`<p>With the ${ORD(p.pick)} pick, the ${esc(p.tm)} select ${esc(r.name)}, quarterback, ${esc(t.n)}.</p>${cells}`,go:'Continue',bits:[t.c,'#ffd21f','#ffffff'],then:()=>render()});try{SFX.roar&&SFX.roar(1.6)}catch(e){}}})}
 const el=document.createElement('div');el.className='moment draft';el.style.setProperty('--mc',t.c);
 const face=(c1,c2)=>`<div class="mav">${avatar(r.av,c1,c2,r.num,150)}</div>`;
 if(!p.pick){el.innerHTML=`<div class="mbox"><small>${p.y} NFL Draft</small><b>Undrafted</b>${face(t.c,t.c2||'#fff')}<p>Seven rounds. 257 picks. Your name wasn't called.</p><p>You'll sign as an undrafted free agent and fight for a roster spot.</p><button>Continue</button></div>`;
  el.querySelector('button').onclick=()=>el.remove();document.body.appendChild(el);return}
 el.innerHTML=`<div class="mbox"><small>${p.y} NFL Draft · Round ${p.rd}</small><b>On the clock</b><div class="dpk">Pick ${p.pick}</div><p class="dtm">The ${esc(p.tm)}</p><p>Your phone is buzzing. Area code you don't know.</p><button>Answer it</button></div>`;
 document.body.appendChild(el);
 el.querySelector('button').onclick=()=>{el.innerHTML=`<div class="mbox"><small>${p.y} NFL Draft · Round ${p.rd}, pick ${p.pick}</small><b>${esc(r.name)}</b>${face('#1d2733','#e8e8e8')}<p>With the ${ORD(p.pick)} pick in the ${p.y} NFL Draft, the ${esc(p.tm)} select ${esc(r.name)}, quarterback, ${esc(t.n)}.</p><button>Continue</button></div>${Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;background:${i%3?t.c:i%2?'#ffd21f':'#fff'}"></i>`).join('')}`;
  el.querySelector('button').onclick=()=>{el.remove();render()};try{SFX.roar&&SFX.roar(1.6)}catch(e){}}}
/* the Heisman ceremony, when you're a finalist: four players on stage, then the envelope */
function ceremony(h){const r=L.rtg,y=L.s.year;L.seen['rhc'+y]=1;L.seen['rh'+y]=1;L.s.heis=1;Store.save('auto',L);
 const fin=h.fin.filter(Boolean),win=fin[0],me=win.nm===r.name,place=fin.findIndex(f=>f.nm===r.name)+1;
 const face=(f,sz,extra)=>f.nm===r.name?avatar(r.av,T(f.tid).c,T(f.tid).c2||'#fff',r.num,sz,extra):avatar(avFor(f.nm),T(f.tid).c,T(f.tid).c2||'#fff',(hsh(f.nm)%19)+1,sz,extra);
 const order=fin.slice().sort((a,b)=>a.nm.localeCompare(b.nm));
 if(nl()){const nm=`${y} Heisman Trophy`,wt=T(win.tid),li=(f,o)=>`<div class="tfn${f.nm===r.name?' me':''}">${face(f,58)}<b>${esc(f.nm)}</b><small>${esc(T(f.tid).n)} ${esc(f.pos)}</small><small>${esc(f.line)}</small>${o?`<em>${o}</em>`:''}</div>`;
  Drive.stage({k:'cer',c:'#2a2008',gold:1,tl:nm,tr:'New York',head:`<div class="tkn"><b data-fit="34">The finalists</b></div>`,body:`<div class="tfs">${order.map(f=>li(f)).join('')}</div><p>And the ${nm} goes to...</p>`,go:'Open the envelope',then:()=>{
   Drive.stage({k:'cer',c:wt.c,bg:'#2a2008',gold:1,tl:nm,tr:wt.n,head:`<div class="tkav">${face(win,150,me?TROPHY:undefined)}</div><div class="tkn"><b data-fit="26">${esc(win.nm)}</b></div>`,body:`<p>${me?'The best player in college football is you. Your name goes on the trophy forever.':`You finished ${ORD(place)} in the voting.`}</p><div class="tfs">${fin.slice(1).map((f,i)=>li(f,ORD(i+2))).join('')}</div>`,go:'Continue',bits:me?['#c9a227','#ffffff',wt.c]:null,then:()=>render()});if(me)try{SFX.roar&&SFX.roar(1.8)}catch(e){}}});try{SFX.roar&&SFX.roar(.5)}catch(e){}return}
 const el=document.createElement('div');el.className='moment cer';el.style.setProperty('--mc','#c9a227');
 el.innerHTML=`<div class="mbox"><small>${y} Heisman Trophy presentation · New York</small><b>The finalists</b>
  <div class="fins">${order.map(f=>`<div class="fn${f.nm===r.name?' me':''}" data-n="${esc(f.nm)}">${face(f,70)}<b>${esc(f.nm)}</b><small>${esc(T(f.tid).ab)} · ${esc(f.pos)}</small><small>${esc(f.line)}</small></div>`).join('')}</div>
  <p class="cerq">And the ${y} Heisman Trophy goes to...</p><button>Open the envelope</button></div>`;
 document.body.appendChild(el);try{SFX.roar&&SFX.roar(.5)}catch(e){}
 el.querySelector('button').onclick=e=>{const b=e.target;for(const c of el.querySelectorAll('.fn')){const w=c.dataset.n===win.nm;c.classList.add(w?'win':'out');if(w&&me)c.firstElementChild.outerHTML=face(win,70,TROPHY)}
  el.querySelector('.cerq').innerHTML=me?`<b class="cerw">${esc(r.name)}, ${esc(T(win.tid).n)}</b>The best player in college football. Your name goes on the trophy forever.`:`<b class="cerw">${esc(win.nm)}, ${esc(T(win.tid).n)}</b>You finished ${ORD(place)} in the voting.`;
  if(me){el.insertAdjacentHTML('beforeend',Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;background:${i%2?'#c9a227':'#fff'}"></i>`).join(''));try{SFX.roar&&SFX.roar(1.8)}catch(e){}}
  b.textContent='Continue';b.onclick=()=>{el.remove();render()}}}

window.Hub={act:(a,d)=>dAct(a,{dataset:d||{}}),render,openHub,pregame,playMine,step(){step(false)},go(t){tab=t;render()},get L(){return L}};
}
