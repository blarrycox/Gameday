/* Save slots. Always saved in this browser; also synced online so a season can move between phone and laptop:
   on GitHub Pages through Firebase (sign in with Google; config in firebase-config.js), on the old Claude
   artifact through the Claude account. */
window.Store=(function(){
const KEY='gameday-saves-v1',SLOTS=['auto','check','s1','s2','s3','s4','s5','s6'];
const NAMES={auto:'Autosave',check:'Before your last game',s1:'Slot 1',s2:'Slot 2',s3:'Slot 3',s4:'Slot 4',s5:'Slot 5',s6:'Slot 6'};
let all={},db=null,uid=null,listeners=[],fb=null,user=null,syncErr='';
/* where a slot lives online: Firebase keeps users/<id>/saves/<slot>; the Claude artifact keeps data/users/<id>/save-<slot> */
const P=k=>fb?`users/${uid}/saves/${k}`:`data/users/${uid}/save-${k}`;
function readLocal(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
/* a save still being packed (raw) is written as its last packed copy until the packing is done */
function writeLocal(){try{const o={};for(const k in all){const r=all[k].raw?all[k].old:all[k];if(r)o[k]=r}localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}
all=readLocal();
const changed=()=>listeners.forEach(f=>{try{f()}catch(e){}});
async function cloud(){
 try{
  if(window.GAMEDAY_FIREBASE&&!(window.claude&&window.claude.use))return fbStart();
  if(!window.claude||!window.claude.use)return;
  const u=await window.claude.use('user');db=await window.claude.use('db');
  if(!u||!db){db=null;return}
  uid=await u.id();if(!uid){db=null;return}
  for(const k of SLOTS){
   try{const snap=await db.doc(P(k)).get();
    if(snap.exists){const d=snap.data();if(d&&d.json&&(!all[k]||(d.at||0)>(all[k].at||0)))all[k]={label:d.label,at:d.at,mode:d.mode,json:fromCloud(d.json)}}}catch(e){}
  }
  writeLocal();changed();
 }catch(e){db=null}
}
/* saves are compressed (a dynasty is ~900 KB of JSON, ~200 KB packed). Local copies use the UTF-16 packing,
   cloud copies use base64 so they travel safely as text. Old uncompressed saves still load. */
const Z=window.LZString;
function pack(j){return Z?'z:'+Z.compressToUTF16(j):j}
function unpack(x){if(x&&x.startsWith('z:'))return Z.decompressFromUTF16(x.slice(2));if(x&&x.startsWith('b:'))return Z.decompressFromBase64(x.slice(2));return x}
function toCloud(x){return x.startsWith('z:')?'b:'+Z.compressToBase64(Z.decompressFromUTF16(x.slice(2))):x}
function fromCloud(x){return x&&x.startsWith('b:')?pack(Z.decompressFromBase64(x.slice(2))):x}
function meta(L){const t=FBS.byId[L.follow],s=L.s,ph=s.phase==='reg'?`Week ${s.week}`:s.phase==='done'?'Season over':Season.ROUND_N[{ccg:'ccg',post1:'cfp1',qf:'cfpq',sf:'cfps',final:'cfpf'}[s.phase]]||'Postseason';
 const r=s.rec[L.follow];return `${L.mode==='dynasty'?'Dynasty · ':''}${t.n} · ${s.year} · ${ph} · ${r.w}-${r.l}`}
/* ---------- Firebase: Google sign-in, then each slot is one document ---------- */
const VEND=['vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js'];
const addScript=src=>new Promise((ok,no)=>{const t=document.createElement('script');t.src=src;t.onload=ok;t.onerror=no;document.head.appendChild(t)});
async function fbStart(){
 try{for(const v of VEND)if(!(window.firebase&&v.includes('app-')))await addScript(v);
  const F=window.firebase;fb=F.apps&&F.apps.length?F.app():F.initializeApp(window.GAMEDAY_FIREBASE);
  F.auth().onAuthStateChanged(async u=>{
   if(u){uid=u.uid;user={name:u.displayName||u.email||'you',email:u.email||''};db=F.firestore();await pull()}
   else{uid=null;user=null;db=null}
   changed()});
  changed();
 }catch(e){fb=null;syncErr='Online saves could not start.';changed()}
}
/* bring both sides up to date: newer online saves come down, newer saves from this device go up */
async function pull(){if(!db||!uid)return;syncErr='';
 for(const k of SLOTS){
  try{const snap=await db.doc(P(k)).get(),d=snap.exists?snap.data():null,loc=all[k];
   /* a save deleted on another device (after this device last saved it) goes away here too */
   if(d&&d.deleted){if(loc&&(d.at||0)>(loc.at||0))delete all[k];else if(loc)await put(k)}
   else if(d&&d.json&&(!loc||(d.at||0)>(loc.at||0)))all[k]={label:d.label,at:d.at,mode:d.mode,json:fromCloud(d.json)};
   else if(loc&&(!d||(loc.at||0)>(d.at||0)))await put(k)}
  catch(e){syncErr='Could not reach your online saves. They will sync next time.'}}
 writeLocal();changed()}
/* one Firestore document holds at most 1 MB; a very long dynasty that outgrows it stays on this device only */
const BIG=1000000;
async function put(k){settle(k);const rec=all[k];if(!db||!uid||!rec)return;const json=await work('b',rec.json);if(!db||!uid||all[k]!==rec)return;
 if(json.length>BIG){syncErr=`${NAMES[k]} is too big to sync; it's kept on this device. Use "Back up" to move it.`;changed();return}
 return db.doc(P(k)).set({label:rec.label||'',at:rec.at,mode:rec.mode||'season',json}).catch(()=>{syncErr='A save did not reach your online saves. It will try again next time.';changed()})}
function signIn(){if(!fb)return;const F=window.firebase,pr=new F.auth.GoogleAuthProvider();
 /* a pop-up on computers; phones that block pop-ups go to Google and come back */
 return F.auth().signInWithPopup(pr).catch(e=>{if(/popup|operation-not-supported|web-storage/.test(e&&e.code||''))return F.auth().signInWithRedirect(pr);syncErr='Sign-in did not finish.';changed()})}
function signOut(){if(fb)window.firebase.auth().signOut()}
/* coming back to the game on another device or tab: pick up anything saved elsewhere */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(fb&&db&&uid)pull()}else flush()});
addEventListener('pagehide',()=>flush());
/* ---------- saving in the background ----------
   Packing a dynasty takes long enough to feel, and it used to happen on every tap. later() remembers the newest league and packs it in a
   helper thread (a worker) once the taps stop. Leaving the page packs and writes at once, so nothing is lost. */
let wk=null,wkN=0;const wkQ={},wait={},upT={};
const inline=(op,x)=>op==='z'?pack(x):toCloud(x);
async function helper(){if(wk!==null)return;wk=false;
 try{const t=[...document.scripts].find(x=>/lz\.js/.test(x.src)),src=await(await fetch(t.src)).text();
  const w=new Worker(URL.createObjectURL(new Blob([src+";onmessage=e=>{const [n,op,x]=e.data;postMessage([n,op==='z'?'z:'+LZString.compressToUTF16(x):'b:'+LZString.compressToBase64(LZString.decompressFromUTF16(x.slice(2)))])}"],{type:'text/javascript'})));
  w.onmessage=e=>{const f=wkQ[e.data[0]];delete wkQ[e.data[0]];if(f)f(e.data[1])};
  w.onerror=()=>{wk=false;for(const n in wkQ){const f=wkQ[n];delete wkQ[n];f(null)}};wk=w}catch(e){wk=false}}
/* z: pack a league's text. b: turn a packed save into its online form. Done right here if the helper is missing or doesn't answer */
function work(op,x){if(!wk)return Promise.resolve(inline(op,x));
 return new Promise(ok=>{const n=++wkN,t=setTimeout(()=>{if(wkQ[n]){delete wkQ[n];ok(inline(op,x))}},8000);wkQ[n]=r=>{clearTimeout(t);ok(r==null?inline(op,x):r)};wk.postMessage([n,op,x])})}
function unwait(k){if(wait[k]){clearTimeout(wait[k].t);delete wait[k]}}
/* now: take the league as it stands this instant (before a game, after a week); otherwise wait for the taps to stop */
function later(slot,L,now){unwait(slot);wait[slot]={L,t:setTimeout(()=>commit(slot),600)};if(now)commit(slot)}
function commit(slot){const w=wait[slot];if(!w)return;unwait(slot);const L=w.L,was=all[slot];
 const rec=all[slot]={label:meta(L),at:Date.now(),mode:L.rtg?'rtg':(L.mode||'season'),json:JSON.stringify(L),raw:true,old:was&&was.raw?was.old:was};
 work('z',rec.json).then(z=>{if(all[slot]!==rec||!rec.raw)return;rec.json=z;delete rec.raw;delete rec.old;stored(slot)});changed()}
function settle(k){const r=all[k];if(r&&r.raw){r.json=pack(r.json);delete r.raw;delete r.old}}
const ready=()=>{for(const k in wait)commit(k)};
/* online: one upload per burst of saves, not one per tap */
function stored(slot){if(!writeLocal())saveWarn(db&&uid);keepSafe();if(!db||!uid)return;clearTimeout(upT[slot]);upT[slot]=setTimeout(()=>{delete upT[slot];put(slot)},4000)}
function flush(){ready();let any=false;for(const k in all)if(all[k].raw){settle(k);any=true;if(db&&uid&&!upT[k])upT[k]=1}
 if(any&&!writeLocal())saveWarn(db&&uid);for(const k in upT){clearTimeout(upT[k]);delete upT[k];put(k)}}
/* ask the browser not to clear this site's saves when it tidies up (it decides for itself) */
let asked=false,kept=false;
function keepSafe(){if(asked||!navigator.storage||!navigator.storage.persist)return;asked=true;navigator.storage.persist().then(v=>{kept=v}).catch(()=>{})}
/* backups made on this device, and reminders put off */
const BK='gd-backup',bk=()=>{try{return JSON.parse(localStorage.getItem(BK))||{}}catch(e){return {}}};
function bkSet(o){try{localStorage.setItem(BK,JSON.stringify({...bk(),...o}))}catch(e){}}
setTimeout(helper,1200);
function save(slot,L){unwait(slot);
 const j=JSON.stringify(L),rec={label:meta(L),at:Date.now(),mode:L.rtg?'rtg':(L.mode||'season'),json:pack(j)};all[slot]=rec;keepSafe();
 const ok=writeLocal();if(!ok)saveWarn(db&&uid);
 if(db&&uid)put(slot);
 changed();return ok;
}
/* a save that didn't fit: say so plainly (once a minute at most), instead of failing silently */
let warnAt=0;
function saveWarn(cloud){if(Date.now()-warnAt<60000||!document.body)return;warnAt=Date.now();
 let el=document.getElementById('saveWarn');if(!el){el=document.createElement('div');el.id='saveWarn';el.setAttribute('role','alert');
  el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translateX(-50%);z-index:9999;width:min(92vw,440px);padding:12px 14px;background:#b3261e;color:#fff;font:600 15px/1.35 system-ui,sans-serif;border-radius:4px;box-shadow:0 10px 28px rgba(0,0,0,.45)';document.body.appendChild(el)}
 el.innerHTML='<b style="display:block;font-size:16px;margin-bottom:4px">Couldn\'t save on this device</b>This browser\'s storage is full. '+(cloud?'Your online save is still updating, but ':'')+'Delete an old save (the Saves button at the top of your season) to free up room. <button style="display:block;margin-top:8px;padding:6px 12px;border:0;border-radius:3px;background:#fff;color:#b3261e;font:700 14px system-ui">OK</button>';
 el.querySelector('button').onclick=()=>el.remove()}
function load(slot){ready();const r=all[slot];if(!r)return null;try{const L=JSON.parse(unpack(r.json));
 /* older saves: a player who outgrew his listed potential */
 for(const id in L.ros||{})for(const p of L.ros[id])if(p.o>p.p)p.p=p.o;return L}catch(e){return null}}
function remove(slot){unwait(slot);clearTimeout(upT[slot]);delete upT[slot];delete all[slot];writeLocal();if(db&&uid){if(fb)db.doc(P(slot)).set({deleted:true,at:Date.now()}).catch(()=>{});else db.doc(P(slot)).delete().catch(()=>{})}changed()}
/* called on every screen, so a waiting save only lends its label here */
function list(){return SLOTS.map(k=>({k,name:NAMES[k],...(wait[k]?{label:meta(wait[k].L),at:Date.now(),mode:wait[k].L.rtg?'rtg':(wait[k].L.mode||'season')}:all[k]?{label:all[k].label,at:all[k].at,mode:all[k].mode||'season'}:{})}))}
/* newest save, optionally only of one mode ('season' or 'dynasty') */
function latest(mode){ready();let b=null;for(const k of SLOTS)if(all[k]&&(!mode||(all[k].mode||'season')===mode)&&(!b||all[k].at>all[b].at))b=k;return b}
setTimeout(cloud,0);
/* backups: download a save as a file and load it back on any device */
function exportSlot(slot){ready();const r=all[slot];if(!r)return null;bkSet({at:Date.now()});return JSON.stringify({gameday:1,label:r.label,mode:r.mode,at:r.at,json:unpack(r.json)})}
function importTo(slot,text){unwait(slot);try{const d=JSON.parse(text);if(!d||!d.gameday||!d.json)return false;JSON.parse(d.json);all[slot]={label:d.label,at:Date.now(),mode:d.mode,json:pack(d.json)};writeLocal();
 if(db&&uid)put(slot);changed();return true}catch(e){return false}}
return {exportSlot,importTo,save,later,flush,bk,bkSet,get kept(){return kept},load,remove,list,latest,NAMES,onChange:f=>listeners.push(f),get synced(){return !!(db&&uid)},get online(){return fb?'firebase':db?'claude':''},get canSignIn(){return !!fb},get user(){return user},get error(){return syncErr},signIn,signOut};
})();
