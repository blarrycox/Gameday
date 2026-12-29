/* The Drive + The Ticket: the season home screen drawn as a football field (one yard line per week, the playoff is
   the end zone) and a ticket for every game (tear it to play; the stubs are kept as a scrapbook).
   Settings > Season look switches between this and the classic home screen. hub.js asks Drive.on() and falls back to
   its own cards, so this whole file can be turned off without touching anything else. */
window.Drive=(function(){
const F=FBS,S=Season,esc=CFB.esc,T=id=>F.byId[id],Lg=()=>Hub.L;
const on=()=>App.pref.look!=='classic';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const mine=(L,g)=>g.a===L.follow||g.h===L.follow,opp=(L,g)=>g.a===L.follow?g.h:g.a;
/* poll rank going into a week */
const rankAt=(L,id,w)=>{const P=L.s.polls,p=P[Math.max(0,Math.min(w-1,P.length-1))]||[],i=p.indexOf(id);return i<0?0:i+1};
const rec=(L,id)=>{const r=L.s.rec[id];return `${r.w}-${r.l}`};
const score=(L,g)=>{const h=g.h===L.follow;return {us:h?g.hs:g.as,them:h?g.as:g.hs}};
const SLOT={noon:'12:00 PM',late:'3:30 PM',night:'7:30 PM'};
const time=(L,g)=>SLOT[App.kick(g.a,g.h,`${L.s.year||''}w${g.wk||''}`)];
const where=(L,g)=>{try{return App.venueFor({site:g.neutral?(g.site||g.name||'Neutral site'):null,H:T(g.h)}).n}catch(e){return ''}};
const side=(L,g)=>g.neutral?'vs ':g.h===L.follow?'':'at ';
let openReg=false,last=null,want=true;

/* ---------- the field ---------- */
const dot=(c,k)=>`<span class="dvl ${k}"><i style="--c:${c}"></i></span>`;
function row(L,g,lab,k,txt){
 const num=`<span class="dvn">${lab}</span>`;
 if(!g)return `<div class="dvr ${k}">${num}${dot('transparent','dvno '+k)}<span class="dvt dvoff">${txt||'Off week'}</span></div>`;
 const o=opp(L,g),r=rankAt(L,o,g.wk),nm=`<span class="dvt">${side(L,g)}${r?`<small>No.\u00a0${r}</small> `:''}${esc(T(o).n)}</span>`;
 if(g.played){const s=score(L,g),w=s.us>s.them;return `<button class="dvr dvpst ${w?'dvwn':'dvls'}" data-tk="${g.id}">${num}${dot(T(o).c,'dvpst')}${nm}<span class="dvs">${w?'Won':'Lost'} ${s.us}-${s.them}</span></button>`}
 return `<button class="dvr ${k}" data-tk="${g.id}">${num}${dot(T(o).c,k)}${nm}<span class="dvs">${rec(L,o)}</span></button>`;
}
/* the week you're on: a tall band with the matchup and the buttons */
function band(L,lab,mg,played,o){
 const s=L.s,me=L.follow,g=mg||played,todo=o.todo;
 let body;
 if(mg){const op=opp(L,mg),r=rankAt(L,op,mg.wk),bench=L.rtg&&!L.rtg.done&&!S.rtgStarts(L);
  body=`<div class="dvw">${mg.name&&mg.type!=='reg'?esc(mg.name):mg.riv?esc(mg.riv):`${time(L,mg)}, ${mg.neutral?'neutral site':mg.h===me?'at home':'on the road'}`}</div>
   <b class="dvo" data-fit="26">${side(L,mg)}${esc(T(op).n)}</b><div class="dvw">${r?`No.\u00a0${r}, `:''}${rec(L,op)}${mg.wx&&mg.wx!=='clear'?`. ${esc(CFB.WX[mg.wx].n)} expected`:''}</div>
   ${bench?"<div class=\"dvw\">You're QB2. You go in if the starter gets hurt or it's a blowout.</div>":''}
   <div class="dvb"><button class="go" id="hPlay">${bench?'Suit up':'Play'}</button><button id="hQuick">Quick Call</button><button id="hSim">Sim</button></div>
   ${S.planOK(L)?`<button class="dvtd dvpl" data-plan="1">${S.planOf(L,mg).length?`Game plan: ${S.planOf(L,mg).map(k=>S.PLANS[k].n.toLowerCase()).join(', ')}`:'Set your game plan'}</button>`:''}`}
 else if(played){const x=score(L,played),w=x.us>x.them;
  body=`<div class="dvw">Final${played.ot?', overtime':''}</div><b class="dvo" data-fit="26">${w?'Won':'Lost'} ${x.us}-${x.them}</b><div class="dvw">${side(L,played)}${esc(T(opp(L,played)).n)}</div>
   <div class="dvb"><button class="go" id="hNext">${o.next}</button><button data-tk="${played.id}">Stub</button></div>`}
 else body=`<div class="dvw">${s.phase==='reg'?'Rest up and get healthy':esc(o.none||'You have no game this round')}</div><b class="dvo" data-fit="26">${s.phase==='reg'?'Off week':esc(o.head||'No game')}</b><div class="dvb"><button class="go" id="hNext">${o.next}</button></div>`;
 return `<div class="dvr dvcur" id="fNow"><span class="dvn">${lab}</span><span class="dvl dvcur"><span class="dvme">${Field.helmet(me,1,'dvhm')}</span></span>
  <div class="dvc">${body}${todo?`<button class="dvtd" data-todo="1">${o.texts?`${todo} new text${todo>1?'s':''}`:`${todo} thing${todo>1?'s':''} to do this week`}</button>`:''}</div>${g?`<span class="dvoh">${Field.helmet(opp(L,g),-1,'dvhm')}</span>`:''}</div>`;
}
function weeks(L,upto,o){const s=L.s,out=[];
 for(let w=s.regWeeks;w>=1;w--){const g=s.games.find(x=>x.wk===w&&x.type==='reg'&&mine(L,x));
  if(s.phase==='reg'&&w===s.week)out.push(band(L,w,g&&!g.played?g:null,g&&g.played?g:null,o));
  else out.push(row(L,g,w,w<s.week||s.phase!=='reg'?'dvpst':'dvfut'))}
 return out.join('')}
const RN=[['ccg','Conf. title',['ccg']],['post1','Round 1',['cfp1','bowl']],['qf','Quarters',['cfpq']],['sf','Semis',['cfps']],['final','Final',['cfpf']]];
function field(o){
 const L=Lg(),s=L.s,me=L.follow,t=T(me),rk=S.rankOf(L,me);let head,sub,rows;
 if(s.phase==='reg'){const left=s.games.filter(g=>g.type==='reg'&&mine(L,g)&&!g.played).length;
  head='Playoff';sub=`${left?`${left} more game${left>1?'s':''}`:'Regular season done'}. ${rk?`You're No. ${rk} today.`:"You're not ranked yet."}`;rows=weeks(L,0,o)}
 else{const cur=RN.findIndex(r=>r[0]===s.phase),seeds=(s.cfp&&s.cfp.seeds)||null,seed=seeds?seeds.indexOf(me)+1:0,
   out=s.games.some(g=>mine(L,g)&&g.played&&/^cfp/.test(g.type)&&S.winner(g)!==me),alive=seeds?!!seed&&!out:true;
  const G=i=>s.games.find(g=>RN[i][2].includes(g.type)&&mine(L,g));
  head='National title';
  if(!seeds)sub='The 12-team field comes out after the conference title games.';
  else if(!alive)sub=out?'Your playoff run is over.':'You missed the playoff.';
  else{let n=0;for(let i=cur;i<5;i++){const g=G(i);if(g?!g.played:i>cur)n++}sub=n?`No. ${seed} seed, ${n} win${n>1?'s':''} away.`:'You made it.'}
  rows='';for(let i=4;i>=0;i--){const g=G(i),lab=g&&g.type==='bowl'?'Bowl':RN[i][1];
   if(i===cur)rows+=band(L,lab,g&&!g.played?g:null,g&&g.played?g:null,{...o,head:i===1&&seed&&seed<=4?'First-round bye':'No game',none:i===1&&seed&&seed<=4?'Top-four seeds rest this week':'Watch the rest of the country play'});
   else rows+=row(L,g,lab,i<cur?'dvpst':'dvfut',i<cur?(i===0?'Not in it':i===1&&seed&&seed<=4?'Bye':'Not in it'):!seeds?'To be decided':alive?'If you win':'')}
  const reg=s.games.filter(g=>g.type==='reg'&&mine(L,g)&&g.played),w=reg.filter(g=>S.winner(g)===me).length;
  rows+=`<button class="dvr dvpst reg" data-reg="1" aria-expanded="${openReg}"><span class="dvn">Weeks 1-${s.regWeeks}</span>${dot(t.c,'dvpst')}<span class="dvt">Regular season</span><span class="dvs">${w}-${reg.length-w}</span></button>${openReg?weeks(L,0,o):''}`}
 return `<section class="dvf${s.phase==='reg'?'':' dvpsn'}" aria-label="Your season" style="--tc:${t.c}"><header class="dvez"><b>${head}</b><span>${sub}</span></header>${rows}</section>`;
}
/* shrink a name until it fits on one line; below the floor it wraps instead */
function fit(root){for(const el of root.querySelectorAll('[data-fit]')){el.style.fontSize='';el.style.whiteSpace='nowrap';let z=parseFloat(getComputedStyle(el).fontSize);const lo=+el.dataset.fit;
 while(z>lo&&el.scrollWidth>el.clientWidth+1){z-=1.5;el.style.fontSize=z+'px'}
 if(el.scrollWidth>el.clientWidth+1)el.style.whiteSpace='normal'}}
/* side by side, the field scrolls on its own and the cards next to it start at the top: it's as tall as the room under the section names */
function tall(b,f){const own=getComputedStyle(f).position==='sticky';f.style.maxHeight=own?Math.max(220,b.clientHeight-(f.parentElement.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop)-10)+'px':'';return own}
/* after each paint: keep the week you're on in view, and walk your helmet up the field when the week changes */
function after(fresh){
 const b=document.getElementById('hBody'),f=b.querySelector('.dvf');if(!f)return;fit(f);tall(b,f);document.fonts.ready.then(()=>{if(f.isConnected)fit(f)});const L=Lg(),s=L.s,now=f.querySelector('#fNow');
 const key=`${s.year}|${s.week}`,moved=last&&last.L===L&&last.y===s.year&&last.w<s.week&&last.p===s.phase;
 if(!now){last={L,y:s.year,w:s.week,p:s.phase,key};return}
 if(fresh||want||!last||last.key!==key){want=false;requestAnimationFrame(()=>{const own=tall(b,f),p=own?f:b;if(own)b.scrollTop=0;const r=now.getBoundingClientRect(),c=p.getBoundingClientRect();p.scrollTop+=r.top-c.top-Math.max(0,(c.height-r.height)/2)})}
 if(moved&&!calm()){const nxt=now.nextElementSibling,h=now.querySelector('.dvme');if(nxt&&h){const dy=nxt.getBoundingClientRect().top-h.getBoundingClientRect().top;try{h.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.3,.9,.3,1)'})}catch(e){}}}
 last={L,y:s.year,w:s.week,p:s.phase,key};
}

/* ---------- the stubs you keep ---------- */
function topLines(L,g){const K=CFB.KEYS,ix=k=>K.indexOf(k),me=[];
 for(const [nm,gl] of Object.entries(L.s.gl||{})){const e=gl.find(x=>x[0]===g.wk);if(e)me.push([nm,e[3]])}
 const best=k=>me.slice().sort((a,b)=>(b[1][ix(k)]||0)-(a[1][ix(k)]||0))[0],out=[],v=(p,k)=>p[1][ix(k)]||0;
 const p=best('py');if(p&&v(p,'py')>0)out.push(`${p[0]}: ${v(p,'py')} passing yards, ${v(p,'ptd')} TD`);
 const r=best('ry'),c=best('recy'),ru=r?v(r,'ry')+20*v(r,'rtd'):0,rc=c?v(c,'recy')+20*v(c,'rtd2'):0;
 if(ru>=rc&&ru>0)out.push(`${r[0]}: ${v(r,'ry')} rushing yards, ${v(r,'rtd')} TD`);else if(rc>0)out.push(`${c[0]}: ${v(c,'recy')} receiving yards, ${v(c,'rtd2')} TD`);
 return out}
const kindOf=g=>g.type==='cfpf'?'title':/^cfp/.test(g.type)?'cfp':g.type==='ccg'?'ccg':g.type==='bowl'?'bowl':g.riv?'riv':'';
function sync(){const L=Lg();if(!L||!L.s||!L.s.games)return;L.stubs=L.stubs||[];
 const have=new Set(L.stubs.filter(x=>x.y===L.s.year).map(x=>x.id));
 for(const g of L.s.games)if(g.played&&mine(L,g)&&!have.has(g.id)){const s=score(L,g),o=opp(L,g);
  L.stubs.push({y:L.s.year,id:g.id,w:g.wk,me:L.follow,o,n:g.neutral?1:0,h:g.h===L.follow?1:0,u:s.us,t:s.them,ot:g.ot?1:0,r:rankAt(L,L.follow,g.wk),q:rankAt(L,o,g.wk),k:kindOf(g),nm:g.type!=='reg'?g.name||'':g.riv||'',b:topLines(L,g)})}
 if(L.stubs.length>600)L.stubs.splice(0,L.stubs.length-600)}
function stubs(){
 sync();const L=Lg(),A=L.stubs||[];if(!A.length)return `<div class="sheet"><div class="pad note">Play or sim a game and its ticket stub shows up here.</div></div>`;
 const ys=[...new Set(A.map(x=>x.y))].sort((a,b)=>b-a);
 return ys.map(y=>{const B=A.filter(x=>x.y===y).sort((a,b)=>a.w-b.w),w=B.filter(x=>x.u>x.t).length;
  return `<section class="stbs"><h2>${y}<span>${w}-${B.length-w}</span></h2><div>${B.map((x,i)=>{const hm=x.h&&!x.n?x.me:x.o;return `<button class="stb${x.k?' sp':''}${x.u>x.t?'':' l'}" data-stub="${x.y}|${x.id}" style="--c:${T(hm).c};--r:${((i*37)%5-2)*.35}deg"><span>${x.k==='title'?'National title':x.k==='cfp'?'Playoff':x.k==='ccg'?'Conference title':x.k==='bowl'?'Bowl game':`Week ${x.w}`}</span><b>${x.n?'vs ':x.h?'':'at '}${esc(T(x.o).n)}</b><em>${x.u>x.t?'Won':'Lost'} ${x.u}-${x.t}</em></button>`}).join('')}</div></section>`}).join('')}

/* ---------- the ticket ---------- */
const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
const ctr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const accent=(id,bg)=>{for(const c of Field.colors(id))if(/^#[0-9a-f]{6}$/i.test(c)&&ctr(c,bg)>=3.2&&(ctr(c,'#000000')>ctr(bg,'#000000')||ctr('#ffffff',bg)<3))return c;return '#ffffff'};
let el=null,back=null;
/* while a text thread or a ticket covers the screen, the page behind it is hidden and takes the same color, so nothing shows
   in the strips an iPhone leaves above and below the page */
function cover(c){document.documentElement.classList.toggle('cvr',!!c);if(c)document.documentElement.style.setProperty('--cv',c)}
function close(){if(!el)return;el.remove();el=null;cover();document.removeEventListener('keydown',key);if(back&&back.isConnected)back.focus()}
function key(e){if(e.key==='Escape'){if(!el.classList.contains('tkz'))close()}else if(e.key==='Tab'&&el){const B=[...el.querySelectorAll('button')].filter(b=>b.offsetParent),i=B.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();B.at(-1).focus()}else if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}}}
const rays=Array.from({length:18},(_,a)=>{const r=x=>[(50+90*Math.cos(x*.1745)).toFixed(1),(100-90*Math.sin(x*.1745)).toFixed(1)].join(' ');return `M50 100L${r(a)}L${r(a+.5)}z`}).join('');
function show(o){
 close();back=document.activeElement;
 const L=Lg(),A=T(o.a),H=T(o.h),bg=H.c,sp=o.k&&o.k!=='riv';
 el=document.createElement('div');el.className='tko'+(o.st==='past'?' past':'');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`${A.n} ${o.n?'vs':'at'} ${H.n}`);
 el.style.setProperty('--hc',bg);el.style.setProperty('--tc',T(L.follow).c);el.style.setProperty('--ac',accent(o.a,bg));el.style.setProperty('--ho',accent(o.h,bg));
 el.innerHTML=`<div class="tkw"><div class="tkt"><span>${o.st==='past'?'Your stub':o.st==='next'?'Coming up':'Your ticket'}</span><button class="tkx">Close</button></div>
 <div class="tk"><div class="tkf${sp?' sp':''}"><div class="tka"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${rays}"/></svg>
   <div class="tkh"><span>${esc(o.top)}</span><span>${esc(o.time||'')}</span></div>
   <div class="tkn"><b class="a" data-fit="30">${esc(A.n)}</b><i>${o.n?'vs':'at'}</i><b class="h" data-fit="30">${esc(H.n)}</b></div>
   ${o.score?`<div class="tks ${o.won?'w':'l'}"><span>${o.won?'Won':'Lost'}</span><b>${o.score}</b></div>`:`<div class="tkm">${Field.helmet(o.a,1,'thm')}${Field.helmet(o.h,-1,'thm')}</div>`}</div>
   <div class="tkb"><div class="tkg${o.cells[0][0]==='Stadium'?' st':''}">${o.cells.map(c=>`<div>${c[0]}<b>${esc(String(c[1]))}</b></div>`).join('')}</div>${o.lines.map(x=>`<p>${x}</p>`).join('')}</div></div>
  ${o.keys?`<div class="tkk" hidden><h3>Scouting report</h3>${o.keys.map(k=>`<p>${k}</p>`).join('')}<table><tr><td>Your offense</td><td>${o.m[0]}</td><td>${o.m[1]}</td><td>their defense</td></tr><tr><td>Your defense</td><td>${o.m[3]}</td><td>${o.m[2]}</td><td>their offense</td></tr></table></div>`:''}</div>
 ${o.st==='play'?`<button class="tkr" id="tkGo"><span><b>${o.go||'Tear to play'}</b><small>Pull this end down, or tap it</small></span><svg viewBox="0 0 38 56" aria-hidden="true"><path d="M19 4v44M5 34l14 15 14-15"/></svg></button>`:o.st==='next'?`<div class="tkr dead"><span><b>Not yet</b><small>${esc(o.when)}</small></span></div>`:''}
 <div class="tkl">${o.keys?'<button data-flip="1">Scouting report</button>':''}${o.st==='play'?'<button data-sim="1">Sim it instead</button>':''}</div></div>`;
 document.body.appendChild(el);cover(getComputedStyle(el).getPropertyValue('--tc').trim());fit(el);document.fonts.ready.then(()=>{if(el)fit(el)});document.addEventListener('keydown',key);
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.tkx'))return close();
  if(e.target.closest('[data-sim]')){close();return Hub.step()}
  const f=e.target.closest('[data-flip]');if(f){const c=el.querySelector('.tk'),k=el.querySelector('.tkk'),fr=el.querySelector('.tkf'),sw=()=>{const h=k.hidden;k.style.minHeight=fr.offsetHeight?fr.offsetHeight+'px':'';k.hidden=!h;fr.hidden=h;f.textContent=h?'Back to the ticket':'Scouting report'};
   if(calm()||!c.animate)return sw();c.animate([{transform:'none'},{transform:'scaleX(0)'}],{duration:130,easing:'ease-in'}).onfinish=()=>{sw();c.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:170,easing:'ease-out'})}}});
 const go=el.querySelector('#tkGo');if(go)tear(go);(go||el.querySelector('.tkx')).focus({preventScroll:true});
}
/* pull the stub down (or tap it) and the game starts */
function tear(go,then){let y0=null,dy=0,need=60,done=false,drag=false;const set=d=>{go.style.transform=d?`translateY(${d}px) rotate(${(d*.045).toFixed(2)}deg)`:''};
 const rip=()=>{if(done)return;done=true;try{SFX.whoosh&&SFX.whoosh(1)}catch(e){}const end=()=>{if(!el||!el.contains(go))return;close();then?then():Hub.playMine()};if(calm()||!go.animate)return end();
  go.animate([{transform:go.style.transform||'none'},{transform:`translateY(${dy+30}px) rotate(5deg)`,offset:.35},{transform:'translateY(70vh) rotate(16deg)',opacity:.9}],{duration:420,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});setTimeout(end,400)};
 go.addEventListener('pointerdown',e=>{y0=e.clientY;need=App.pullNeed(y0);dy=0;drag=false;go.style.transition='none';try{go.setPointerCapture(e.pointerId)}catch(x){}});
 go.addEventListener('pointermove',e=>{if(y0==null||done)return;dy=Math.max(0,Math.min(180,e.clientY-y0));if(dy>6)drag=true;set(dy)});
 const up=()=>{if(y0==null||done)return;y0=null;if(drag&&dy>=need)rip();else{go.style.transition='';set(0)}};
 go.addEventListener('pointerup',up);go.addEventListener('pointercancel',()=>{up();if(!done)drag=false});
 go.addEventListener('click',()=>{if(drag){drag=false;return}dy=0;rip()})}
/* the big moments as tickets: halftime, "you're in", the Heisman ceremony, the draft. Tear the stub to move on.
   o: k (which one), c (main color), tl/tr (top line), head, body, go, hint, then(), wide, gold, bits (confetti colors) */
function stage(o){close();back=null;el=document.createElement('div');el.className=`tko tkz ${o.k}${o.wide?' wd':''}`;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',o.tl);
 el.style.setProperty('--hc',o.c);el.style.setProperty('--tc',o.bg||o.c);
 el.innerHTML=`<div class="tkw"><div class="tk"><div class="tkf${o.gold?' sp':''}"><div class="tka"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${rays}"/></svg><div class="tkh"><span>${esc(o.tl)}</span><span>${esc(o.tr||'')}</span></div>${o.head}</div><div class="tkb">${o.body}</div></div></div>
  <button class="tkr"><span><b>${o.go}</b><small>${o.hint||'Pull this end down, or tap it'}</small></span><svg viewBox="0 0 38 56" aria-hidden="true"><path d="M19 4v44M5 34l14 15 14-15"/></svg></button></div>${o.bits&&!calm()?Array.from({length:40},(_,i)=>`<i style="left:calc(8px + (100% - 32px)*${Math.random().toFixed(3)});animation-delay:${(Math.random()*1.6).toFixed(2)}s;background:${o.bits[i%o.bits.length]}"></i>`).join(''):''}`;
 document.body.appendChild(el);cover(getComputedStyle(el).getPropertyValue('--tc').trim());fit(el);document.fonts.ready.then(()=>{if(el)fit(el)});document.addEventListener('keydown',key);
 const b=el.querySelector('.tkr');tear(b,o.then);b.focus({preventScroll:true})}
const conf=(a,h)=>{const A=T(a).conf,H=T(h).conf;return A===H&&A!=='IND'?F.confs[A].n:'Nonconference'};
function openGame(id){const L=Lg(),g=L.s.games.find(x=>x.id===id);if(!g)return;
 if(g.played){sync();return openStub(`${L.s.year}|${g.id}`)}
 const cur=S.myGame(L)===g,o=opp(L,g),ps=g.type!=='reg',P=Hub.pregame(g,true),ra=rankAt(L,g.a,g.wk),rh=rankAt(L,g.h,g.wk);
 show({st:cur?'play':'next',a:g.a,h:g.h,n:g.neutral,k:kindOf(g),top:ps?(g.name||'').split(' · ').pop()||'Postseason':`Week ${g.wk}`,time:`Saturday, ${time(L,g)}`,
  go:L.rtg&&!L.rtg.done&&!S.rtgStarts(L)?'Tear to suit up':'',when:ps?'Win and you get here':`Good for week ${g.wk}`,
  cells:[['Stadium',where(L,g)],[esc(T(g.a).ab),`${ra?`No.\u00a0${ra}, `:''}${rec(L,g.a)}`],[esc(T(g.h).ab),`${rh?`No.\u00a0${rh}, `:''}${rec(L,g.h)}`]],
  lines:cur?(P.st.length?P.st.slice(0,2):[`${esc(P.kind)}.`]):[P.rv?`${esc(P.rv.n)}${P.rv.tr&&!P.rv.n.includes(P.rv.tr.replace(/^the /i,''))?`, for the ${esc(P.rv.tr)}`:''}.`:`${esc(conf(g.a,g.h))} game.`],keys:P.keys,m:P.m})}
function openStub(k){const L=Lg(),x=(L.stubs||[]).find(s=>`${s.y}|${s.id}`===k);if(!x)return;const a=x.h?x.o:x.me,h=x.h?x.me:x.o,ra=x.h?x.q:x.r,rh=x.h?x.r:x.q;
 show({st:'past',a,h,n:x.n,k:x.k,top:x.k&&x.k!=='riv'?String(x.nm).split(' · ').pop():`Week ${x.w}`,time:String(x.y),won:x.u>x.t,score:`${x.u}-${x.t}${x.ot?' OT':''}`,
  cells:[[esc(T(a).ab),ra?`No.\u00a0${ra}`:'Unranked'],[esc(T(h).ab),rh?`No.\u00a0${rh}`:'Unranked'],['Game',x.n?'Neutral':x.h?'Home':'Away']],lines:[...(x.k==='riv'&&x.nm?[esc(x.nm)+'.']:[]),...(x.b||[]).map(esc)]})}

/* taps on the field and the scrapbook */
document.getElementById('hBody').addEventListener('click',e=>{if(!on())return;
 const t=e.target.closest('[data-tk]');if(t)return openGame(t.dataset.tk);const s=e.target.closest('[data-stub]');if(s)return openStub(s.dataset.stub);
 if(e.target.closest('[data-reg]')){openReg=!openReg;return Hub.render()}
 if(e.target.closest('[data-plan]')){const c=document.getElementById('planC');if(c)c.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'})}
 if(e.target.closest('[data-todo]')){const c=document.querySelector('#hBody .todoc');if(c)c.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'})}});
addEventListener('resize',()=>{const f=document.querySelector('#hBody .dvf');if(f){fit(f);tall(document.getElementById('hBody'),f)}if(el)fit(el)});
return {on,stage,accent,cover,field,after,sync,stubs,openGame,close,focus(){want=true},play(){const g=S.myGame(Lg());if(g)openGame(g.id)}};
})();
