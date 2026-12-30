/* Create: your own players, and your own schools with their own colors.
   A made-up school takes a real school's place (its conference and schedule spot), so every league still has 138 teams.
   The library lives on this device (gd-create). A new league copies it into the save (L.cs), so a league always keeps the schools it
   started with, on any device; apply() puts the right set of schools in place for whatever screen you're on. */
window.Create=(function(){
const F=window.FBS,W=window.World,Fd=window.Field,$=i=>document.getElementById(i),esc=window.CFB.esc,KEY='gd-create',MAXS=6,MAXP=12;
let lib={sch:[],ply:[]};try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&Array.isArray(x.sch)&&Array.isArray(x.ply))lib=x}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(lib));return true}catch(e){return false}};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():'#334455',tidy=(s,n)=>String(s||'').replace(/[<>&"`]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
/* ---------- putting made-up schools in place ---------- */
const was={},FIELDS=['n','m','ab','c','c2','p','o','d','sty','cu'];let now='';
function apply(list){list=(Array.isArray(list)?list:[]).filter(s=>s&&F.byId[s.id]).slice(0,MAXS).map(s=>({...s,n:tidy(s.n,18)||'School',m:tidy(s.m,16)||'Team',ab:tidy(s.ab,4)||'SCH',st:tidy(s.st,28)}));/* a save can come from a friend's file, so its words are cleaned too */const k=JSON.stringify(list);if(k===now)return false;now=k;
 for(const id in was){const t=F.byId[id],o=was[id];for(const f of FIELDS)if(f in o.t)t[f]=o.t[f];else delete t[f];if(o.st)W.STAD[id]=o.st;else delete W.STAD[id];Fd.recolor(id,o.hel);for(const [r,n,tr] of o.riv){r[2]=n;r[3]=tr;const q=W.rivalry(r[0],r[1]);if(q){q.n=n;q.tr=tr}}delete was[id]}
 for(const s of list){const t=F.byId[s.id],o=was[s.id]={t:{},st:W.STAD[s.id],riv:[]};for(const f of FIELDS)if(f in t)o.t[f]=t[f];
  t.n=s.n;t.m=s.m;t.ab=s.ab;t.c=hex(s.c);t.c2=hex(s.c2);t.p=[0,28,45,62,80,93][s.p]||62;t.sty=s.sty||'bal';t.cu=1;const b=50+t.p*.42;t.o=Math.round(b);t.d=Math.round(b);
  W.STAD[s.id]={n:s.st||`${s.n} Stadium`,nick:'',cap:0,look:''};o.hel=Fd.recolor(s.id,helm(s));
  /* the rival stays on the schedule, but the real game's name and trophy don't fit any more */
  for(const r of W.RIV)if((r[0]===s.id||r[1]===s.id)&&!(o.riv.some(x=>x[0]===r))){const q=W.rivalry(r[0],r[1]);if(/^Rivalry game$/.test(r[2]))continue;o.riv.push([r,r[2],r[3]]);r[2]='Rivalry game';r[3]='';if(q){q.n=r[2];q.tr=''}}}
 if(window.App&&App.teamNames)App.teamNames();return true}
const lum=c=>{const n=parseInt(hex(c).slice(1),16);return (.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
function helm(s){const a={main:hex(s.c),second:hex(s.c2),white:'#ffffff',black:'#1c1c1c'},sh=a[s.hs]||a.main,st=s.ht==='none'?'':a[s.ht]||a.second;return [sh,st===sh?'':st,lum(sh)>.85&&!st?hex(s.c):'#c9cdd2']}
const league=()=>window.Hub&&Hub.L;
/* which schools belong on this screen: the open league's own, or this device's */
function screen(id){if(id==='game')return;apply(id==='hub'&&league()?league().cs:lib.sch)}
/* ---------- putting your players on rosters: a new league, right after its rosters are made ---------- */
const TIER={2:[68,84,'Prospect'],3:[78,86,'Starter'],4:[87,91,'Star'],5:[95,97,'Legend']},GR=['QB','RB','WR','TE','OL','DL','LB','CB','S','K','P'],GN={QB:'Quarterback',RB:'Running back',WR:'Receiver',TE:'Tight end',OL:'Offensive line',DL:'Defensive line',LB:'Linebacker',CB:'Cornerback',S:'Safety',K:'Kicker',P:'Punter'};
const full=p=>`${p.fn} ${p.ln.replace(/ /g,'\u00a0')}`;
/* who: 'all' (default), 'set' (only players with a school picked) or 'mine' (only the ones who follow you) */
function join(L,who='all'){L.cs=lib.sch.map(s=>({...s}));if(!L.ros)return;
 for(const c of lib.ply){if(who==='set'&&c.tid==='mine'||who==='mine'&&(c.tid!=='mine'||c.g==='QB'))continue;const tid=c.tid==='mine'?L.follow:c.tid,R=L.ros[tid];if(!R)continue;const G=R.filter(p=>p.g===c.g&&!p.cu).sort((a,b)=>a.o-b.o),out=G[0];if(!out)continue;
  const [o,pt]=TIER[c.o]||TIER[3],i=R.indexOf(out);const used=R.find(p=>p!==out&&p.n===c.num);
  R[i]={id:L.pid++,f:out.f,l:out.l,g:c.g,y:c.y,o,p:Math.max(pt,o),n:c.num,st:c.o,cu:1,cn:full(c),lk:[c.sk,c.vis?1:0,c.slv?1:0]};
  if(used){const N=new Set(R.map(p=>p.n));let n=used.n;for(let k=1;k<100;k++){const q=(used.n+k)%100;if(!N.has(q)){n=q;break}}used.n=n}}}
/* ---------- the screen ---------- */
let ed=null,back='menu';
const STY=[['bal','Balanced'],['spread','Spread'],['air','Air raid'],['power','Power run'],['option','Option']],C1=['#8a1538','#0b3d91','#0f5c3a','#d1491b','#5a2d82','#111827','#b8860b','#0e7c86'],YR=['','Freshman','Sophomore','Junior','Senior'];
const orig=id=>was[id]?was[id].t:F.byId[id];
const place=(sel,f)=>F.order.map(c=>`<optgroup label="${esc(F.confs[c].n)}">${F.confs[c].teams.filter(t=>!f||f(t)).map(t=>`<option value="${t.id}"${t.id===sel?' selected':''}>${esc(f?orig(t.id).n:t.n)}</option>`).join('')}</optgroup>`).join('');
const seg=(k,v,opts)=>`<div class="seg" role="group">${opts.map(([a,b])=>`<button type="button" data-ck="${k}" data-v="${a}" aria-pressed="${String(a)===String(v)}">${b}</button>`).join('')}</div>`;
const fld=(l,b)=>`<div class="opt"><h2 class="lbl">${l}</h2>${b}</div>`,txt=(k,v,n,ph)=>`<input data-ct="${k}" value="${esc(v)}" maxlength="${n}" placeholder="${ph}" aria-label="${ph}" autocomplete="off">`;
function newS(){const used=new Set(lib.sch.map(s=>s.id)),t=F.teams.filter(t=>!used.has(t.id)&&t.conf!=='IND')[Math.random()*60|0];return {k:'s',isNew:1,id:t.id,n:'',m:'',ab:'',c:C1[Math.random()*C1.length|0],c2:'#ffffff',hs:'main',ht:'second',st:'',sty:'bal',p:3}}
function newP(){return {k:'p',isNew:1,pid:Date.now().toString(36),fn:'',ln:'',g:'QB',num:12,y:1,o:4,tid:'mine',sk:2,vis:0,slv:0}}
function err(){if(!ed)return '';const q=ed;if(q.k==='s'){const o=lib.sch.filter(s=>s!==q.src);if(!q.n)return 'Give your school a name.';if(!q.m)return 'Give it a nickname, like Tigers.';if(q.ab.length<2)return 'Pick a short name of 2 to 4 letters.';
  if(F.teams.some(t=>t.id!==q.id&&(o.find(s=>s.id===t.id)||orig(t.id)).ab===q.ab))return `${q.ab} is taken by another school. Pick a different short name.`;if(F.teams.some(t=>t.id!==q.id&&(o.find(s=>s.id===t.id)||orig(t.id)).n.toLowerCase()===q.n.toLowerCase()))return `There's already a school called ${q.n}.`;return ''}
 if(!q.fn||!q.ln)return 'Give your player a first and last name.';if(!(q.num>=0&&q.num<=99))return 'Pick a number from 0 to 99.';if(lib.ply.some(p=>p!==q.src&&p.tid===q.tid&&full(p)===full(q)))return 'That school already has a created player with this name.';if(lib.ply.some(p=>p!==q.src&&p.tid===q.tid&&p.num===q.num))return `Another of your players there wears No. ${q.num}.`;
 return ''}
const T2=id=>{const s=lib.sch.find(s=>s.id===id);return s||F.byId[id]};
function helmSvg(s){const old=Fd.recolor(s.id,helm(s)),t=F.byId[s.id],c=t.c;t.c=hex(s.c);const h=Fd.helmet(s.id,1,'crh');t.c=c;Fd.recolor(s.id,old);return h}
function paint(){const b=$('crB');if(!b)return;if(!ed){
  b.innerHTML=`<p class="chp">Put yourself and your friends in the game, or build a school from scratch. They join every new league you start, and players with a school picked are in Exhibition too. Leagues you've already started stay as they are.</p>
  <div class="crc"><h2>Players<span>${lib.ply.length} of ${MAXP}</span></h2>${lib.ply.map((p,i)=>`<button class="crr" data-ep="${i}" style="--tc:${p.tid==='mine'?'#3a4650':hex(T2(p.tid).c)}"><i>${p.num}</i><span><b>${esc(p.fn)} ${esc(p.ln)}</b><small>${GN[p.g]}, ${p.tid==='mine'?'whatever school you pick':esc(T2(p.tid).n)}</small></span></button>`).join('')}${lib.ply.length<MAXP?'<button class="next" data-new="p">Create a player</button>':''}</div>
  <div class="crc"><h2>Schools<span>${lib.sch.length} of ${MAXS}</span></h2>${lib.sch.map((s,i)=>`<button class="crr" data-es="${i}" style="--tc:${hex(s.c)}">${helmSvg(s)}<span><b>${esc(s.n)} ${esc(s.m)}</b><small>In place of ${esc(orig(s.id).n)}</small></span></button>`).join('')}${lib.sch.length<MAXS?'<button class="next" data-new="s">Create a school</button>':''}</div>`;return}
 const q=ed;b.innerHTML=(q.k==='s'?`<div class="crp" id="crPv"></div><div class="cmp">
  ${fld('School',`<div class="crf">${txt('n',q.n,18,'Name')}${txt('m',q.m,16,'Nickname')}${txt('ab',q.ab,4,'Short name')}</div>`)}
  ${fld('Colors',`<div class="crf"><label>Main<input type="color" data-ct="c" value="${hex(q.c)}"></label><label>Second<input type="color" data-ct="c2" value="${hex(q.c2)}"></label></div>`)}
  ${fld('Helmet',seg('hs',q.hs,[['main','Main color'],['second','Second color'],['white','White'],['black','Black']]))}${fld('Helmet stripe',seg('ht',q.ht,[['none','None'],['main','Main color'],['second','Second color'],['white','White']]))}
  ${fld('Stadium',`<div class="crf">${txt('st',q.st,28,'Stadium name')}</div>`)}${fld('Offense',seg('sty',q.sty,STY))}${fld('How strong they start',seg('p',q.p,[1,2,3,4,5].map(i=>[i,i+' star'+(i>1?'s':'')])))}
  ${fld('Takes the place of',`<div class="crf"><select data-ct="id" aria-label="Takes the place of">${place(q.id,t=>t.id===q.id||!lib.sch.some(s=>s.id===t.id))}</select></div><p class="crn">Your school gets their conference and their spot on the schedule.</p>`)}</div>`
 :`<div class="crp" id="crPv"></div><div class="cmp">
  ${fld('Name',`<div class="crf">${txt('fn',q.fn,12,'First name')}${txt('ln',q.ln,16,'Last name')}</div>`)}
  ${fld('Position and number',`<div class="crf"><select data-ct="g" aria-label="Position">${GR.map(g=>`<option value="${g}"${g===q.g?' selected':''}>${GN[g]}</option>`).join('')}</select><input data-ct="num" type="number" inputmode="numeric" min="0" max="99" value="${q.num}" aria-label="Number"></div>`)}
  ${fld('Plays for',`<div class="crf"><select data-ct="tid" aria-label="School"><option value="mine"${q.tid==='mine'?' selected':''}>Whatever school I pick</option>${place(q.tid)}</select></div>`)}
  ${fld('Year',seg('y',q.y,[1,2,3,4].map(i=>[i,YR[i]])))}${fld('How good they are',seg('o',q.o,[2,3,4,5].map(i=>[i,TIER[i][2]])))}
  ${fld('Skin',seg('sk',q.sk,Fd.SKIN.map((c,i)=>[i,`<i class="crs" style="background:${c}"></i><span class="vh">Tone ${i+1}</span>`])))}${fld('Gear',seg('vis',q.vis,[[0,'No visor'],[1,'Visor']])+seg('slv',q.slv,[[0,'Bare arms'],[1,'Arm sleeve']]))}</div>`)+
 `<p class="cre" id="crE" role="status"></p><button class="next" id="crSave">Save</button><div class="row2"><button class="ghost" data-cx="1">Cancel</button>${q.isNew?'':'<button class="ghost" data-del="1">Delete</button>'}</div>`;prev()}
/* the picture at the top, redrawn as you type */
function prev(){const v=$('crPv');if(!v||!ed)return;const q=ed;if(q.k==='s'){v.style.setProperty('--tc',hex(q.c));v.style.color=lum(q.c)>.62?'#14181c':'#fff';v.innerHTML=`<div><b>${esc(q.ab||'ABC')}</b><span>${esc(q.n||'Your school')} ${esc(q.m||'')}</span></div>${helmSvg(q)}`;return}
 const id=q.tid==='mine'?(league()&&league().follow)||'lsu':q.tid,t=T2(id),sc=lib.sch.find(s=>s.id===id);v.style.setProperty('--tc',hex(t.c));v.style.color=lum(t.c)>.62?'#14181c':'#fff';v.innerHTML=`<div><b>${esc(String(q.num))}</b><span>${esc(q.fn||'First')} ${esc(q.ln||'Last')}</span></div><canvas width="300" height="360" aria-hidden="true"></canvas>`;
 const cv=v.querySelector('canvas'),g=cv.getContext('2d'),old=sc?Fd.recolor(id,helm(sc)):null,f=F.byId[id],keep=[f.c,f.c2];f.c=hex(t.c);if(sc)f.c2=hex(sc.c2);
 try{const kit=Fd.kit(true,f,{id:'x',c:'#888888'});Fd._figs(a=>{a.set(g,1);g.save();g.translate(150,340);try{a.figure({num:q.num},kit,112,{sx:0,sy:1,bw:/OL|DL/.test(q.g)?1.14:1,big:/OL|DL/.test(q.g),sk:q.sk,skin:Fd.SKIN[q.sk],visor:!!q.vis,sleeve:!!q.slv,legs:[[.05,.12,.12],[-.05,.12,.12]],hands:[[-.5,.1,-.72],[.5,.1,-.72]],lean:.04})}finally{g.restore();a.back()}})}catch(e){console.error(e)}f.c=keep[0];if(keep[1]==null)delete f.c2;else f.c2=keep[1];if(sc)Fd.recolor(id,old)}
function store(){const m=err();if(m){$('crE').textContent=m;return}const q={...ed},src=ed.src;delete q.k;delete q.isNew;delete q.src;const A=ed.k==='s'?lib.sch:lib.ply;const i=src?A.indexOf(src):-1;if(i>=0)A[i]=q;else A.push(q);done()}
function done(){const ok=save();ed=null;if(App.newWorld)App.newWorld();apply(lib.sch);paint();scrollTo(0,0);if(!ok){const p=document.createElement('p');p.className='cre';p.textContent='This browser would not save it. Free up some space and try again.';$('crB').prepend(p)}}
function open(){ed=null;App.show('create');paint()}
$('mMake').addEventListener('click',open);
$('crB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.new){ed=d.new==='s'?newS():newP();paint();return scrollTo(0,0)}
 if(d.ep!=null){const s=lib.ply[+d.ep];ed={...s,k:'p',src:s};paint();return scrollTo(0,0)}if(d.es!=null){const s=lib.sch[+d.es];ed={...s,k:'s',src:s};paint();return scrollTo(0,0)}
 if(d.ck){const v=d.v;ed[d.ck]=/^\d+$/.test(v)?+v:v;for(const x of b.parentElement.children)x.setAttribute('aria-pressed',String(x===b));return prev()}
 if(b.id==='crSave')return store();if(d.cx){ed=null;paint();return scrollTo(0,0)}
 if(d.del){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}const A=ed.k==='s'?lib.sch:lib.ply;A.splice(A.indexOf(ed.src),1);done()}});
$('crB').addEventListener('input',e=>{const k=e.target.dataset.ct;if(!k||!ed)return;let v=e.target.value;if(k==='num')v=v===''?-1:Math.round(+v);else if(k==='ab'){v=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(e.target.value!==v)e.target.value=v}else if(/^(fn|ln|n|m|st)$/.test(k))v=tidy(v,28);ed[k]=k==='fn'?v.replace(/ /g,'-'):v;$('crE').textContent='';prev()});
return {apply,screen,join,open,get lib(){return lib},get any(){return !!(lib.sch.length||lib.ply.length)},get editing(){return !!ed},_set(l){lib=l;save()}};
})();
