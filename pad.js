/* Controller support (PS5, Xbox and most Bluetooth or USB controllers).
   The game is still touch first: this file reads the controller, moves a highlight ring between the buttons that are already on screen
   and presses them for you. During a play the stick and buttons go to the field instead (padSteer / padThrow in field.js).
   Nothing here runs until a controller is connected, and touching the screen puts the ring and labels away. */
window.Pad=(function(){
const F=window.Field,$=id=>document.getElementById(id),B=document.body;
/* button names: PlayStation shapes, Xbox letters, Nintendo letters (same spots on the controller) */
const PS={n:['✕','○','□','△','L1','R1','L2','R2'],c:['#7fb2ff','#ff8080','#ff9ad5','#6fe0b0','#fff','#fff','#fff','#fff']},
 XB={n:['A','B','X','Y','LB','RB','LT','RT'],c:['#7fdc6a','#ff7d72','#6db3ff','#ffd84a','#fff','#fff','#fff','#fff']},
 NS={n:['B','A','Y','X','L','R','ZL','ZR'],c:Array(8).fill('#fff')};
const kind=id=>/playstation|dualsense|dualshock|054c|ps[345]\b|^wireless controller/i.test(id)?PS:/nintendo|switch|joy-?con|pro controller|057e/i.test(id)?NS:XB;
let K=XB,on=false,raf=0,prev=[],act=-1,cur=null,sig='',rect=null,root=null,lock=0,rep=0,repD='',lastPlay='',lastDef='',flick=false,wasField=false,setOpen=false,ring=null,note=null,frame=0,seen=false;

/* ---------- what's on top right now ---------- */
const vis=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.pointerEvents!=='none'};
function topRoot(){
 let b=null,bz=-1;for(const e of document.querySelectorAll('.padp,.dlg:not([hidden]),.moment,.tko,.xto,.ybk')){if(!vis(e)&&getComputedStyle(e).display==='none')continue;const z=+getComputedStyle(e).zIndex||0;if(z>=bz){b=e;bz=z}}
 if(b)return b;
 if(!$('game').hidden)for(const q of ['.tip','.ctoss','.venue','.qst','.kick']){const e=[...document.querySelectorAll('#stage '+q)].filter(vis).at(-1);if(e)return e}
 return document.querySelector('.screen:not([hidden])')||B}
const overlay=r=>!r.classList.contains('screen');
/* is a play running? then the controller belongs to the field, not the buttons */
function inPlay(r){if($('game').hidden||overlay(r))return false;if(F.replaying())return true;const p=F.phase;if(p==='live')return true;
 if(p==='dead')return ![...document.querySelectorAll('#acts button,#call button,.fin button')].some(b=>!/^(aSkip|aTO)$/.test(b.id)&&vis(b));return false}

/* ---------- moving the highlight ---------- */
const PICK='button,select,input,textarea,summary,a[href],label:has(input[type=file]),[role=button],[data-act],[data-tk],[data-stub],[data-ph],[data-n][tabindex]';
const items=()=>[...root.querySelectorAll(PICK)].filter(e=>!e.disabled&&!(e.type==='file')&&!e.closest('[inert],[aria-hidden=true]')&&vis(e)&&!(e.parentElement&&e.parentElement.closest('button')));
const sigOf=e=>[e.tagName,e.id,...Object.entries(e.dataset).filter(([k])=>k!=='pb'&&k!=='confirm').map(x=>x.join('=')),e.id||Object.keys(e.dataset).length?'':(e.className+'|'+e.textContent.slice(0,40))].join('|');
function first(){
 const q=s=>[...root.querySelectorAll(s)].find(e=>!e.disabled&&vis(e));
 if(root.id==='game')return q('.fin .go')||q('#aSnap')||(lastPlay&&q(`#call [data-p="${lastPlay}"]`))||q('#call .sec:first-of-type [data-s]')||q('#call .pb [data-p]:has(svg)')||(lastDef&&q(`#call [data-d="${lastDef}"]`))||q('#call [data-d].on')||q('#call [data-d]')||q('#acts .go')||q('#acts button')||q('#call button');
 if(root.classList.contains('padp'))return q('[data-k=A]')||q('.on')||q('button');
 if(root.classList.contains('tko'))return q('.tkr:not(.dead)')||q('button');
 if(root.classList.contains('xto'))return q('.xtk button')||q('.xtx');
 if(root.id==='hub')return q('#fNow button')||q('#hPlay')||q('#hBody .next')||q('#hBody .go')||q('#hBody button')||q('#hTabs [aria-selected=true]');
 return q('.mode')||q('.go')||q('.hgo')||q('button:not(.back):not([id$=Close]):not([data-x])')||q('button')}
function put(e,scroll){cur=e||null;if(!e){sig='';rect=null;return}sig=sigOf(e);
 if(!/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))try{e.focus({preventScroll:true})}catch(x){}
 if(scroll!==false)show(e);rect=e.getBoundingClientRect()}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const scrolls=e=>{const c=getComputedStyle(e);return e.scrollHeight>e.clientHeight+4&&/(auto|scroll)/.test(c.overflowY)};
/* the part of the page that scrolls around this button */
function pane(e){for(let p=e;p&&p!==B&&p!==document.documentElement;p=p.parentElement)if(scrolls(p))return p;
 const a=[root,...root.querySelectorAll('*')].filter(x=>scrolls(x)&&x.clientHeight>120&&vis(x)).sort((x,y)=>y.clientHeight*y.clientWidth-x.clientHeight*x.clientWidth);return a[0]||document.scrollingElement}
const frameOf=p=>p===document.scrollingElement?{top:0,bottom:innerHeight,height:innerHeight}:p.getBoundingClientRect();
/* keep the highlighted button comfortably inside its scroll area, clear of the bars pinned over the top and bottom */
function show(e){const p=pane(e);if(p.contains(e)){const r=e.getBoundingClientRect(),f=frameOf(p),m=Math.min(84,f.height*.16),top=Math.max(f.top,0)+m,bot=Math.min(f.bottom,innerHeight)-m;let d=0;
  if(r.height>bot-top)d=r.top-top;else if(r.top<top)d=r.top-top;else if(r.bottom>bot)d=r.bottom-bot;if(Math.abs(d)>1)p.scrollTop+=d}
 for(let x=e.parentElement;x&&x!==root;x=x.parentElement)if(x.scrollWidth>x.clientWidth+4&&/(auto|scroll)/.test(getComputedStyle(x).overflowX)){const r=e.getBoundingClientRect(),f=x.getBoundingClientRect();if(r.left<f.left+12)x.scrollLeft-=f.left+12-r.left;else if(r.right>f.right-12)x.scrollLeft+=r.right-f.right+12;break}}
function best(d,r0,inn){let b=null,bs=1e9;const v=d==='up'||d==='down',sg=d==='down'||d==='right'?1:-1;
 const w=root.querySelector('.dvwk'),f0=w&&w.querySelector('.dvf'),f=f0&&getComputedStyle(f0).position==='sticky'?f0:null,cards=f&&v&&w.contains(cur)&&!f.contains(cur);/* going down the cards stays in the cards */
 for(const e of items()){if(e===cur||(inn&&!inn.contains(e))||(cards&&f.contains(e)))continue;const r=e.getBoundingClientRect();
  const gap=v?(sg>0?r.top-r0.bottom:r0.top-r.bottom):(sg>0?r.left-r0.right:r0.left-r.right),mid=v?(r.top+r.bottom-r0.top-r0.bottom)*sg/2:(r.left+r.right-r0.left-r0.right)*sg/2;
  if(mid<=2||gap<-Math.min(v?r.height:r.width,v?r0.height:r0.width)*.5)continue;
  const off=v?Math.max(0,r.left-r0.right,r0.left-r.right):Math.max(0,r.top-r0.bottom,r0.top-r.bottom),cd=v?Math.abs(r.left+r.right-r0.left-r0.right)/2:Math.abs(r.top+r.bottom-r0.top-r0.bottom)/2;
  if(!v&&off>0)continue;/* left and right stay on the same row */
  const sc=Math.max(0,gap)+off*2.2+cd*.12;if(sc<bs){bs=sc;b=e}}
 /* the season field and the cards beside it: nothing level with you, so cross over to the closest thing on screen */
 if(f&&!b&&!v&&!inn){const F=f.getBoundingClientRect(),x=(r0.left+r0.right)/2,y=(r0.top+r0.bottom)/2,own=x>F.left&&x<F.right&&y>F.top-2&&y<F.bottom+2,W=w.getBoundingClientRect(),bar=frameOf(pane(f.parentElement));
  if(y>W.top&&own===(d==='right'))for(const e of items()){if(!w.contains(e)||f.contains(e)===own)continue;const r=e.getBoundingClientRect(),m=(r.top+r.bottom)/2;if(m<bar.top||m>Math.min(bar.bottom,innerHeight))continue;const k=Math.abs(m-y);if(k<bs){bs=k;b=e}}}
 return b}
const more=(p,d)=>d==='down'?p.scrollTop+p.clientHeight<p.scrollHeight-3:p.scrollTop>2;
function go(d){
 if(cur&&cur.type==='range'&&(d==='left'||d==='right')){const v=cur.value;d==='left'?cur.stepDown():cur.stepUp();if(cur.value!==v){cur.dispatchEvent(new Event('input',{bubbles:true}));cur.dispatchEvent(new Event('change',{bubbles:true}))}return}
 if(!cur){put(first());return}
 const v=d==='up'||d==='down',p=pane(cur),f=frameOf(p),vh=Math.min(f.bottom,innerHeight)-Math.max(f.top,0);let r0=cur.getBoundingClientRect();
 /* scrolled away from the highlight with the right stick: carry on from the edge of what's on screen */
 if(v&&p.contains(cur)&&(r0.bottom<Math.max(f.top,0)||r0.top>Math.min(f.bottom,innerHeight))){const y=d==='down'?Math.max(f.top,0):Math.min(f.bottom,innerHeight);r0={left:r0.left,right:r0.right,top:y,bottom:y,width:r0.width,height:0}}
 /* finish the list you're in before stepping out to the bars above or below it */
 const n=v&&p.contains(cur)?best(d,r0,p)||(more(p,d)?null:best(d,r0)):best(d,r0);
 if(v){const far=n?(d==='down'?n.getBoundingClientRect().top-Math.max(r0.bottom,f.top):Math.min(r0.top,f.bottom)-n.getBoundingClientRect().bottom):1e9;
  /* long stretches with nothing to press (stats, stories): scroll through them instead of jumping past */
  if(far>vh*.6&&(!n||p.contains(n))){const y=p.scrollTop;p.scrollTop+=(d==='down'?1:-1)*vh*.45;if(Math.abs(p.scrollTop-y)>2)return}}
 if(n)put(n)}

/* ---------- pressing ---------- */
const TOUCH='Tap this one on the screen. Your browser only allows it from a tap or click.';
function press(){if(root.classList.contains('kick')){const k=$('kGo');if(k)k.click();return}
 if(/venue|ctoss|qst/.test(root.className)){root.click();return}
 if(!cur||!vis(cur)){put(first());return}
 const e=cur;
 if(e.tagName==='SELECT')return list(e);
 if(e.tagName==='LABEL'||e.dataset.sin||e.dataset.act==='ksign')return say(TOUCH);
 if(e.tagName==='INPUT'&&e.type!=='range'&&e.type!=='checkbox')return letters(e);
 if(e.dataset.p&&e.closest('#call')&&e.querySelector('svg'))lastPlay=e.dataset.p;if(e.dataset.d)lastDef=e.dataset.d;
 e.click()}
function back(){const q=s=>root.querySelector(s);
 if(root.classList.contains('padp'))return shut();
 if(root.classList.contains('dlg')){const b=q('#setClose,#howClose,#savesClose,[data-x]');return b&&b.click()}
 if(root.classList.contains('ybk'))return Book.close();
 if(root.classList.contains('xto')){const b=q('.xtx');return b&&b.click()}
 if(root.classList.contains('tko')){const b=q('.tkx');return b&&b.click()}
 if(/venue|ctoss|qst/.test(root.className))return root.click();
 if(root.classList.contains('tip')){const b=q('button');return b&&b.click()}
 if(root.id==='game'){const b=$('chg');if(b)b.click();return}/* back never leaves a game by accident: use the Menu button for that */
 if(root.id==='hub'){const t=[...document.querySelectorAll('#hTabs button')];if(t[0]&&t[0].getAttribute('aria-selected')!=='true')return t[0].click();return $('hBack').click()}
 const b=[...root.querySelectorAll('.back')].find(vis);if(b)b.click()}
function tabs(sel,d,pressed){const t=[...document.querySelectorAll(sel)].filter(vis);if(!t.length)return false;const i=t.findIndex(b=>b.getAttribute(pressed)==='true');t[(i+d+t.length)%t.length].click();put(first());return true}
/* L1/R1 on the call sheet: jump to the next group of plays */
function group(d){const G=[...document.querySelectorAll('#call .sec')].filter(e=>vis(e)&&e.querySelector('button'));if(!G.length)return;const i=G.findIndex(g=>g.contains(cur));const n=G[Math.max(0,Math.min(G.length-1,i+d))];put(n.querySelector('button.on')||n.querySelector('button'))}
function hit(...sels){for(const s of sels){const b=document.querySelector(s);if(b&&!b.disabled&&vis(b)){b.click();return true}}return false}
/* Options / Menu: Settings from anywhere. A play in progress waits for you */
function settings(){const d=$('setDlg');if(!d.hidden){$('setClose').click();return}if(root.classList.contains('padp'))shut();$('mSet').click();if(!$('game').hidden){setOpen=true;F.pause(true)}}

/* ---------- lists and names: a controller can't open the phone's own menus, so it gets its own ---------- */
let box=null,from=null;
function shut(){if(!box)return;box.remove();box=null;const e=from;from=null;root=topRoot();put(e&&vis(e)?e:first())}
function panel(title,html,cls){if(box)box.remove();from=cur;box=document.createElement('div');box.className='padp';box.setAttribute('role','dialog');box.setAttribute('aria-label',title);
 box.innerHTML=`<div class="padb ${cls||''}"><div class="padh"></div><div class="padl">${html}</div></div>`;box.querySelector('.padh').textContent=title;B.appendChild(box);box.addEventListener('pointerdown',e=>{if(e.target===box)shut()});return box}
function list(s){const b=panel(s.getAttribute('aria-label')||'Choose one','');const l=b.querySelector('.padl');
 let gp=null;
 [...s.options].forEach((o,i)=>{if(o.disabled||o.hidden)return;const G=o.parentElement;if(G!==gp){gp=G;if(G.tagName==='OPTGROUP'){const h=document.createElement('div');h.className='padg';h.textContent=G.label;l.appendChild(h)}}const x=document.createElement('button');x.textContent=o.textContent;if(i===s.selectedIndex)x.className='on';x.onclick=()=>{const ch=s.selectedIndex!==i;shut();if(ch&&s.isConnected){s.selectedIndex=i;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}};l.appendChild(x)})}
function letters(t){const keys=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',"'",'-','.'],lb=t.closest('.opt')&&t.closest('.opt').querySelector('.lbl'),b=panel(t.getAttribute('aria-label')||(lb&&lb.textContent)||t.placeholder||'Name','<div class="padt"></div>'+keys.map(k=>`<button data-k="${k}">${k}</button>`).join('')+'<button class="w" data-k=" ">Space</button><button class="w" data-k="del">Delete</button><button class="w on" data-k="ok">Done</button>','keys'),o=b.querySelector('.padt');
 const paint=()=>{o.textContent=t.value||' '};paint();
 b.querySelector('.padl').onclick=e=>{const k=(e.target.closest('button')||{dataset:{}}).dataset.k;if(!k)return;if(k==='ok')return shut();const v=t.value;
  t.value=k==='del'?v.slice(0,-1):(v+(/[A-Z]/.test(k)&&/[a-z.]$/i.test(v)&&!/\.$/.test(v)?k.toLowerCase():k)).slice(0,t.maxLength>0?t.maxLength:40);t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));paint()}}

/* ---------- labels, ring and the small message ---------- */
const LAB=[['aJuke',0],['aSpin',1],['aStiff',2],['aFC',3],['aHurd',3],['aTruck',7],['aDive',4],['aPump',4],['aGo',0],['aPitch',5],['aHit',0],['aSwat',0],['aPick',3],['aSw',1],['aScr',7],['aAway',6],['chg',1],['pMot',2],['pFlip',3],['pHot',5],['kGo',0]];
function labels(){for(const [id,i] of LAB){const b=$(id);if(b&&b.dataset.pb!==K.n[i]){b.dataset.pb=K.n[i];b.style.setProperty('--pb',K.c[i])}}
 const s=$('aSnap');if(s&&s.dataset.pb!==K.n[0]){s.dataset.pb=K.n[0];s.style.setProperty('--pb',K.c[0])}}
function paint(){if(!ring){ring=document.createElement('div');ring.id='padRing';ring.setAttribute('aria-hidden','true');B.appendChild(ring)}
 const s=on&&!wasField&&cur&&!/venue|ctoss|qst|kick/.test(root.className)&&vis(cur);if(!s){ring.hidden=true;return}
 const r=cur.getBoundingClientRect(),g=4;ring.hidden=false;rect=r;ring.style.transform=`translate(${r.left-g}px,${r.top-g}px)`;ring.style.width=r.width+g*2+'px';ring.style.height=r.height+g*2+'px';
 if(frame%10===0||ring._e!==cur){ring._e=cur;const br=parseFloat(getComputedStyle(cur).borderRadius)||0;ring.style.borderRadius=Math.min(br,40)+g+'px'}}
function say(t){if(!note){note=document.createElement('div');note.className='padn';note.setAttribute('role','status');B.appendChild(note)}note.textContent=t;note.hidden=false;clearTimeout(note._t);note._t=setTimeout(()=>{note.hidden=true},5200)}
function wake(id){K=kind(id);on=true;B.classList.add('padon');F.setPad([2,0,3,1,5].map(i=>[K.n[i],K.c[i]]));
 if(!seen){seen=true;try{SFX.unlock()}catch(e){}
  const ua=navigator.userActivation;say('Controller connected.'+(SFX.on&&ua&&!ua.hasBeenActive?' Tap the screen once to turn the sound on.':''))}}
function sleep(){if(!on)return;on=false;B.classList.remove('padon');F.setPad(null);if(ring)ring.hidden=true;if(box)shut()}

/* ---------- reading the controller, once per frame ---------- */
const DEAD=.28;
function pads(){try{return [...(navigator.getGamepads?navigator.getGamepads():[])].filter(p=>p&&p.connected!==false)}catch(e){return []}}
const btn=(p,i)=>{const b=p.buttons[i];return !!b&&(typeof b==='number'?b>.5:b.pressed||b.value>.5)};
function stick(p,a){let x=p.axes[a]||0,y=p.axes[a+1]||0;const m=Math.hypot(x,y);if(m<DEAD)return [0,0,0];const k=Math.min(1,(m-DEAD)/(1-DEAD)*1.15)/m;return [x*k,y*k,Math.min(1,m)]}
function tick(){raf=0;const P=pads();if(!P.length){sleep();return}raf=requestAnimationFrame(tick);frame++;
 const busy=q=>q.buttons.some((b,i)=>btn(q,i))||Math.max(...[0,1,2,3].map(i=>Math.abs(q.axes[i]||0)))>.5;
 let p=P.find(q=>q.index===act)||P[0];if(!busy(p)){const o=P.find(busy);if(o)p=o}if(p.index!==act){act=p.index;prev=[];K=kind(p.id)}
 const now=p.buttons.map((b,i)=>btn(p,i)),dn=i=>now[i]&&!prev[i],upB=i=>!now[i]&&prev[i],t=performance.now();
 try{step(p,dn,upB,now,t)}catch(e){console.error(e)}prev=now}
function step(p,dn,upB,now,t){
 const any=now.some((v,i)=>v&&!prev[i]),L=stick(p,0),R=stick(p,2),woke=!on;
 if(woke){if(!any&&!L[2]&&!R[2])return;wake(p.id)}
 F.padTick();
 /* Settings opened during a game holds the play until it's closed again */
 if(setOpen&&$('setDlg').hidden){setOpen=false;if(!document.querySelector('#stage .tip[data-live]'))F.pause(false)}
 const r=topRoot(),field=inPlay(r);
 if(r!==root||field!==wasField){root=r;cur=null;sig='';rect=null;lock=t+(wasField&&!field?450:180);rep=t+300;if(!field)F.padSteer(0,0)}
 wasField=field;if(frame%6===0||any)labels();
 if(dn(9))return settings();
 if(field){play(dn,upB,now,L,R);paint();return}
 /* Quick Call: while a play runs there's nothing to pick, so X just hurries it along (and can't land on Menu) */
 if(root.id==='game'&&window.Quick&&Quick.busy){if(dn(0)&&t>lock){Quick.hurry();lock=t+250}if(cur&&!vis(cur))cur=null;paint();return}
 /* a kick: the stick or the pad aims, X (or A) snaps and kicks */
 if(root.classList.contains('kick')&&window.Kick&&Kick.live){Kick.live.stick(L[0]||(now[15]?1:0)-(now[14]?1:0));if(dn(0)&&t>lock)Kick.live.press();paint();return}
 /* the page redraws itself all the time: find the same button again, or the best place to start */
 if(!cur||!vis(cur)||!root.contains(cur)||cur.disabled){const s=sig,old=rect,I=s?items():[];let e=I.find(x=>sigOf(x)===s)||null;
  if(!e&&old&&root.id==='hub'){let bd=160;for(const x of I){const q=x.getBoundingClientRect(),d=Math.hypot(q.left-old.left,q.top-old.top);if(d<bd){bd=d;e=x}}}
  /* a ticket or the final score opens at the top, so you see the score first; X still moves on */
  put(e||first(),!!s||(root.id==='game'&&!document.querySelector('#stage .fin'))||/padp|dlg|xto/.test(root.className))}
 if(woke){paint();return}
 const ax=L[2]>.5?(Math.abs(L[0])>Math.abs(L[1])?(L[0]>0?'right':'left'):(L[1]>0?'down':'up')):'',d=now[12]?'up':now[13]?'down':now[14]?'left':now[15]?'right':ax;
 if(!d)repD='';else if(d!==repD){repD=d;rep=t+360;go(d)}else if(t>rep){rep=t+95;go(d)}
 if(R[2]&&!$('stage').contains(root)){const s=pane(cur||root);s.scrollTop+=R[1]*16}
 if(t>lock){
  if(dn(0))press();
  else if(dn(1))back();
  else if(root.id==='game'){
   if(dn(2))hit('#pMot');else if(dn(3))hit('#pFlip','#call [data-fl]');
   else if((dn(4)||dn(5))&&document.querySelector('#call .qtabs')){const e=Quick.tabBy(dn(4)?-1:1);if(e)put(e)}
   else if(dn(5)){if($('pHot')){if(hit('#pHot')){const h=document.querySelector('#hotBox button');put(h||first())}}else group(1)}
   else if(dn(4)){if(!$('pHot'))group(-1)}
   else if(dn(8))hit('#qsBtn')}
  else if(root.id==='hub'){if(dn(4))tabs('#hTabs button',-1,'aria-selected');else if(dn(5))tabs('#hTabs button',1,'aria-selected');else if(dn(6))tabs('.subtabs button',-1,'aria-pressed');else if(dn(7))tabs('.subtabs button',1,'aria-pressed')}
  else if(root.classList.contains('padp')&&(dn(4)||dn(5)))for(let i=0;i<8;i++)go(dn(4)?'up':'down')
  else if(root.classList.contains('qst')&&dn(8))root.click()}
 paint()}
/* a live play */
const THROW=[2,0,3,1,5];/* left to right across the formation, then the back */
function play(dn,upB,now,L,R){
 if(F.replaying()){if(dn(0)||dn(1))F.skipReplay();return}
 const dx=(now[15]?1:0)-(now[14]?1:0),dy=(now[12]?1:0)-(now[13]?1:0);
 if(F.paused())return;
 dx||dy?F.padSteer(dx/Math.hypot(dx,dy),dy/Math.hypot(dx,dy)):F.padSteer(L[0],-L[1]);
 if(F.isCpu()){/* the man you control on defense */const m=F.dMode();if(dn(1))F.switchD();else if(m==='air'){if(dn(0))F.playBall('swat');else if(dn(3))F.playBall('pick')}else if(m&&(dn(0)||dn(2)))F.bigHit();return}
 if(F.inPocket()){THROW.forEach((b,i)=>{if(dn(b))F.padThrow(i,true);else if(upB(b))F.padThrow(i,false)});if(dn(7))F.scramble();else if(dn(6))F.throwAway();else if(dn(4))F.pump();return}
 if(F.canGo()){if(dn(0)){F.goUp();const b=$('aGo');if(b)b.disabled=true}return}
 const c=F.state&&F.state.carrier;if(!c)return;
 if(dn(5)&&F.canPitch())F.pitch();else if(dn(0))F.juke();else if(dn(1))F.spin();else if(dn(2))F.stiff();else if(dn(3)){if($('aFC'))F.fairCatch();else F.hurdle()}else if(dn(7))F.truck();else if(dn(4))F.dive();
 if(R[2]>.7){if(!flick){flick=true;if(Math.abs(R[0])>Math.abs(R[1]))F.juke(R[0]>0?1:-1);else if(R[1]>0)F.spin();else F.stiff()}}else if(R[2]<.4)flick=false}

const start=()=>{if(!raf)raf=requestAnimationFrame(tick)};
addEventListener('gamepadconnected',start);addEventListener('gamepaddisconnected',()=>{if(!pads().length){if(on)say('Controller disconnected. Touch still works.');sleep();seen=false;act=-1}});
/* fingers or a mouse take over: put the ring and the button labels away */
addEventListener('pointerdown',e=>{if(e.isTrusted!==false&&on&&!(box&&box.contains(e.target)))sleep()},true);
if(pads().length)start();
return {get on(){return on},get cur(){return cur},get root(){return root},
 /* for the tests: which buttons can the highlight reach from where it starts? */
 _lost(){const I=items(),k=cur,seen=new Set,q=[first()];while(q.length){const e=q.pop();if(!e||seen.has(e))continue;seen.add(e);cur=e;const p=pane(e),r=e.getBoundingClientRect();for(const d of ['up','down','left','right'])q.push(/up|down/.test(d)&&p.contains(e)&&best(d,r,p)||best(d,r))}cur=k;return I.filter(e=>!seen.has(e)).map(e=>(e.id||JSON.stringify(e.dataset))+' '+e.textContent.trim().slice(0,30))}};
})();
