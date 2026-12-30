/* The yearbook: one for every season you finish. Best plays, biggest wins, awards, records and the team's leaders.
   s.best = the season's best plays so far (kept small); L.yb = a short page of facts per season. Older seasons are rebuilt from what the save kept. */
window.Book=(function(){
const E=window.CFB,S=window.Season,F=window.FBS,esc=E.esc,T=id=>F.byId[id]||{n:'?',ab:'?',c:'#444'};
const KEEP=8,YEARS=60;
/* how memorable a play was, for your team. Bigger, later and closer counts for more */
function rate(l,n,me,G,margin){const t=l.text;if(/FLAG|punts|extra point|two-point|declined/i.test(t)&&!/BLOCKED/.test(t))return 0;
 const mine=l.team===me,y=+(/(?:for|runs?|carries|returns?|catch)[^.]*?(\d+)[- ]yard|for (\d+) yards?/.exec(t)||[]).slice(1).find(Boolean)||0,td=n&&n.kind==='td',mtd=td&&n.team===me,late=(l.ot||l.q>=4&&l.clock<=180)&&margin<=8;
 let v=0;if(l.kind==='to'&&!mine&&!/yard field goal|punt/.test(t))v=26+(mtd?34:0);
 else if(/BLOCKED/.test(t)&&!mine)v=48+(mtd?24:0);
 else if(l.kind==='fg'&&mine)v=(+(/(\d+)-yard field goal/.exec(t)||[])[1]||0)-26;
 else if(mine&&l.kind==='play'&&!/loss|sacked|incomplete|INTERCEPT|FUMBLE/.test(t))v=y+(mtd?22:0);
 if(v<=12)return 0;if(late)v+=mtd||l.kind==='fg'?34:16;return v}
function game(L,g,G){const s=L.s;if(g.a!==L.follow&&g.h!==L.follow||!G.log)return;const me=g.a===L.follow?0:1,mg=Math.abs(G.T[0].pts-G.T[1].pts),won=G.T[me].pts>G.T[1-me].pts,A=[];
 G.log.forEach((l,i)=>{const n=G.log[i+1],v=rate(l,n,me,G,mg);if(v)A.push([Math.round(v+(won?6:0)),g.wk,me?g.a:g.h,l.text.replace(/^.*? · /,'').slice(0,120),l.ot?5:l.q,Math.round(l.clock),n&&n.kind==='td'&&n.team===me?1:0])});
 A.sort((a,b)=>b[0]-a[0]);
 /* a mix: at most four long gains, so stops, blocks and big kicks get their place */
 let o=0;s.best=(s.best||[]).concat(A.slice(0,3)).sort((a,b)=>b[0]-a[0]).filter(x=>/BLOCKED|INTERCEPT|FUMBLE|field goal/.test(x[3])||++o<=4).slice(0,KEEP)}
const RK=(L,id,wk)=>{const p=L.s.polls[Math.min(wk-1,L.s.polls.length-1)]||[];const i=p.indexOf(id);return i<0||i>24?0:i+1};
const kind=g=>g.type==='cfpf'?'title':/^cfp/.test(g.type)?'cfp':g.type==='ccg'?'ccg':g.type==='bowl'?'bowl':g.riv?'riv':'';
const KW={title:60,cfp:42,ccg:34,bowl:20,riv:16};
/* the season is over: write its page */
function finish(L){const s=L.s,me=L.follow,h=L.history.at(-1);if(!h||h.year!==s.year)return;const W=s.games.filter(g=>g.played&&(g.a===me||g.h===me)).map(g=>{const at=g.a===me,o=at?g.h:g.a,u=at?g.as:g.hs,t=at?g.hs:g.as,r=RK(L,o,g.wk),k=kind(g);return {o,u,t,r,k,wk:g.wk,nm:k&&k!=='riv'?String(g.name||'').split(' · ').pop():g.riv||'',v:(KW[k]||0)+(r?32-r:0)+Math.min(24,u-t)*.6}});
 const AAs=[];[[s.aa,'All-American'],[s.aa2,'Second-team All-American'],[s.aaf,'Freshman All-American']].forEach(([l,n])=>(l||[]).forEach(x=>{if(x.tid===me)AAs.push([x.nm,n,x.slot])}));
 const c=T(me).conf,ac=[];[[(s.aconf||{})[c],'All-conference'],[(s.aconf2||{})[c],'Second-team all-conference']].forEach(([l,n])=>(l||[]).forEach(x=>{if(x.tid===me)ac.push([x.nm,n,x.slot])}));
 const e={y:s.year,me,best:(s.best||[]).slice(0,6).map(x=>x.slice(1)),win:W.filter(x=>x.u>x.t).sort((a,b)=>b.v-a.v).slice(0,4).map(x=>[x.wk,x.o,x.u,x.t,x.r,x.k,x.nm]),aa:AAs.slice(0,12),ac:ac.slice(0,14),
  rec:(s.recs||[]).filter(r=>r.tid===me).slice(-8).map(r=>[r.nm,r.sc,r.t,r.k,r.v,r.old&&r.old.v||0])};
 L.yb=(L.yb||[]).filter(x=>x.y!==s.year);L.yb.push(e);if(L.yb.length>YEARS)L.yb.shift();delete s.best}
/* a season's page, or the best that can be put together for a season from before the yearbook */
function page(L,y){const h=(L.history||[]).find(h=>h.year===y);if(!h)return null;let e=(L.yb||[]).find(x=>x.y===y);const ch=L.coach&&L.coach.hist.find(x=>x.y===y),old=!e;
 if(!e){const B=(L.stubs||[]).filter(x=>x.y===y),me=B[0]?B[0].me:ch?ch.team:L.follow;e={y,me,best:[],aa:[],ac:[],rec:[],win:B.filter(x=>x.u>x.t).map(x=>({x,v:(KW[x.k]||0)+(x.q?32-x.q:0)+Math.min(24,x.u-x.t)*.6})).sort((a,b)=>b.v-a.v).slice(0,4).map(({x})=>[x.w,x.o,x.u,x.t,x.q||0,x.k,x.k&&x.k!=='riv'?String(x.nm).split(' · ').pop():x.nm||''])}}
 const x=(L.progX||{})[e.me+'|'+y];return {...e,h,old,stars:x?x.stars:[],top:(h.top||[]).slice(0,5)}}
const years=L=>(L.history||[]).map(h=>h.year);
const WK=(x)=>x[5]==='title'?'National championship':x[5]==='cfp'?'Playoff':x[5]==='ccg'?'Conference championship':x[5]==='bowl'?x[6]||'Bowl game':`Week ${x[0]}`;
const clk=(q,c)=>q>4?'Overtime':`${['','1st','2nd','3rd','4th'][q]} quarter, ${Math.floor(c/60)}:${String(c%60).padStart(2,'0')}`;
function title(p){const h=p.h,C=Object.entries(h.confChamps||{}).find(x=>x[1]===p.me);return h.champ===p.me?'National champions':C?`${F.confs[C[0]]?F.confs[C[0]].n:C[0]} champions`:h.me.w>=10?`${h.me.w===11?'An':'A'} ${h.me.w}-win season`:h.me.w>h.me.l?'A winning season':h.me.w===h.me.l?'An even season':'A season to build on'}
let el=null,back=null;
function close(){if(!el)return;el.remove();el=null;document.removeEventListener('keydown',key);document.documentElement.classList.remove('cvr');if(back&&back.isConnected)back.focus()}
function key(e){if(e.key==='Escape')close();else if(e.key==='Tab'){const B=[...el.querySelectorAll('button')].filter(b=>!b.disabled),i=B.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();B.at(-1).focus()}else if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}}}
function open(L,y){const Y=years(L);if(y==null)y=Y.at(-1);const p=page(L,y);if(!p)return;if(!el){back=document.activeElement;document.addEventListener('keydown',key)}else el.remove();
 const t=T(p.me),h=p.h,i=Y.indexOf(y),aw=(h.aw||[]),mine=aw.filter(a=>a[3]===p.me),rest=aw.filter(a=>a[3]!==p.me).slice(0,6),sec=(n,b)=>b?`<section><h3>${n}</h3>${b}</section>`:'';
 const RT=Awards.RT,RK2=Awards.RKEYS;
 el=document.createElement('div');el.className='ybk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`${y} yearbook`);el.style.setProperty('--tc',t.c);
 el.innerHTML=`<div class="ybn"><button data-y="${Y[i-1]??''}"${i>0?'':' disabled'}>Earlier</button><button data-x>Close</button><button data-y="${Y[i+1]??''}"${i<Y.length-1?'':' disabled'}>Later</button></div>
 <article><header><span>${esc(t.n)}</span><b>${y}</b>${Field.helmet(p.me,1,'ybh')}<em>${title(p)}</em><i>${h.me.w}-${h.me.l}${h.me.rank?`, ranked No. ${h.me.rank}`:''}</i></header>
 <div class="ybp"><div>${sec('Plays to remember',p.best.length?`<ol>${p.best.map(b=>`<li><b>${esc(b[2])}${b[5]?' Touchdown.':''}</b><small>Against ${esc(T(b[1]).n)}. ${clk(b[3],b[4])}</small></li>`).join('')}</ol>`:`<p>${p.old?'This season was played before the yearbook, so its plays weren\'t kept.':'No big plays this year.'}</p>`)}
  ${sec('Biggest wins',p.win.length?p.win.map(x=>`<div class="ybw"><strong>${x[2]}-${x[3]}</strong><div><b>${x[4]?`No. ${x[4]} `:''}${esc(T(x[1]).n)}</b><small>${esc(WK(x))}${x[5]==='riv'&&x[6]?`, ${esc(x[6])}`:''}</small></div></div>`).join(''):`<p>${h.me.w?'Not kept for this season.':'No wins this year.'}</p>`)}</div>
 <div>${sec('Team leaders',p.stars.map(x=>`<div class="ybl"><b>${esc(x[0])}</b><small>${esc(x[1].replace(/\d+$/,''))}, ${esc(x[2].replace(/\d{4,}/,n=>Number(n).toLocaleString('en-US')))}</small></div>`).join(''))}
  ${sec('Our award winners',[...mine.map(a=>`<div class="ybl w"><b>${esc(a[2])}</b><small>${esc(a[1])}</small></div>`),...p.aa.map(a=>`<div class="ybl"><b>${esc(a[0])}</b><small>${a[1]}, ${esc(String(a[2]))}</small></div>`),...(p.ac.length?[`<p>All-conference: ${p.ac.map(a=>esc(a[0])).join(', ')}.</p>`]:[])].join('')||'<p>Nobody won one this year.</p>')}
  ${sec('Records broken',p.rec.map(r=>`<div class="ybl"><b>${esc(r[0])}: ${Number(r[4]).toLocaleString('en-US')}</b><small>${esc(Awards.scName(r[1]))} ${RT[r[2]]} ${(RK2[r[3]]||'').toLowerCase()} record${r[5]?`, was ${Number(r[5]).toLocaleString('en-US')}`:''}</small></div>`).join(''))}
  ${sec('Around the country',`<div class="ybl"><b>${esc(T(h.champ).n)}</b><small>National champions, ${h.score[0]}-${h.score[1]} over ${esc(T(h.runner).n)}</small></div>${rest.map(a=>`<div class="ybl"><b>${esc(a[2])}, ${esc(T(a[3]).n)}</b><small>${esc(a[1])}</small></div>`).join('')}`)}</div></div></article>`;
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))return close();const b=e.target.closest('[data-y]');if(b&&!b.disabled)open(L,+b.dataset.y)});
 document.body.appendChild(el);document.documentElement.classList.add('cvr');document.documentElement.style.setProperty('--cv',getComputedStyle(el).backgroundColor);el.querySelector('[data-x]').focus({preventScroll:true})}
/* the shelf in History, and the button when a season ends */
function shelf(L){const Y=years(L).slice().reverse();return Y.length?`<section class="ybs"><h2>Yearbooks</h2><div>${Y.map(y=>{const p=page(L,y),t=T(p.me);return `<button data-yb="${y}" style="--tc:${t.c}"><b>${y}</b><span>${esc(t.n)}</span><small>${p.h.me.w}-${p.h.me.l}${p.h.champ===p.me?' · Champions':''}</small></button>`}).join('')}</div></section>`:'<div class="sheet"><div class="pad note">Finish a season and its yearbook goes on this shelf: best plays, biggest wins, awards and records.</div></div>'}
const btn=y=>`<button class="ybb" data-yb="${y}">Open the ${y} yearbook</button>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-yb]');if(b&&window.Hub&&Hub.L)open(Hub.L,+b.dataset.yb)});
return {game,finish,page,open,close,shelf,btn};
})();
