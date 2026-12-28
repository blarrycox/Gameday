/* Save slots. Always saved in this browser; also synced online so a season can move between phone and laptop:
   on GitHub Pages through Firebase (sign in with Google; config in firebase-config.js), on the old Claude
   artifact through the Claude account. */
window.Store=(function(){
const KEY='gameday-saves-v1',SLOTS=['auto','check','s1','s2','s3','s4','s5','s6'];
const NAMES={auto:'Autosave',check:'Before your last game',s1:'Slot 1',s2:'Slot 2',s3:'Slot 3',s4:'Slot 4',s5:'Slot 5',s6:'Slot 6'};
let all={},db=null,uid=null,listeners=[],fb=null,user=null,syncErr='';
/* where a slot lives online: Firebase keeps users/<id>/saves/<slot>; the Claude artifact keeps data/users/<id>/save-<slot> */
const P=k=>fb?`users/${uid}/saves/${k}`:`data/users/${uid}/save-${k}`;
/* the save list as it is in the browser right now. If it can't be read, a copy of it is set aside and nothing is written over it
   until you say so in the Saves screen (bad) */
let bad=false;const CORR=KEY+'-corrupt-';
function parseLocal(){let t=null;try{t=localStorage.getItem(KEY)}catch(e){return {}}
 if(!t)return {};
 try{const o=JSON.parse(t);if(o&&typeof o==='object'&&!Array.isArray(o)){for(const k in o)if(!o[k]||typeof o[k]!=='object'||typeof o[k].json!=='string')delete o[k];return o}}catch(e){}
 if(!bad){bad=true;try{let had=false;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(CORR)&&localStorage.getItem(k)===t)had=true}if(!had)localStorage.setItem(CORR+Date.now(),t)}catch(e){}
  setTimeout(()=>{badWarn();changed()},0)}
 return null}
/* another tab may have saved since this one last looked, so only the slots changed here (dirty: 1 = saved, 2 = an online copy you or the sync chose, a time = deleted) go in; the newer
   copy of a slot wins and every other slot is taken from the browser as it is.
   A save still being packed (raw) is written as its last packed copy until the packing is done */
const dirty={};
function writeLocal(){if(bad)return false;const o=parseLocal();if(!o)return false;
 for(const k in dirty){if(!all[k]){if(o[k]&&(o[k].at||0)<=dirty[k])delete o[k];continue}
  const x=all[k].raw?all[k].old:all[k];if(x&&(dirty[k]===2||!(o[k]&&(o[k].at||0)>(x.at||0))))o[k]=x}
 try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){return false}
 for(const k in dirty)if(!(all[k]&&all[k].raw))delete dirty[k];
 adopt(o);return true}
/* take over what other tabs saved */
function adopt(o){for(const k of SLOTS)if(!dirty[k]&&!(all[k]&&all[k].raw)){if(o[k])all[k]=o[k];else delete all[k]}}
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue||bad)return;const o=parseLocal();if(!o)return;adopt(o);changed()});
function resetBad(){if(!bad)return;bad=false;for(const k in all)dirty[k]=1;try{localStorage.removeItem(KEY)}catch(e){}if(!writeLocal())saveWarn(db&&uid);changed()}
all=parseLocal()||{};
const changed=()=>listeners.forEach(f=>{try{f()}catch(e){}});
async function cloud(){
 try{
  if(window.GAMEDAY_FIREBASE&&!(window.claude&&window.claude.use))return fbStart();
  if(!window.claude||!window.claude.use)return;
  const u=await window.claude.use('user');db=await window.claude.use('db');
  if(!u||!db){db=null;return}
  uid=await u.id();if(!uid){db=null;return}
  await pull();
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
/* ---------- two devices ----------
   sy marks the online copy a save grew from: "<account>|<its time>". If the online copy has moved on since then and this device has changes
   of its own, neither side is thrown away: the online one is kept in conf and the Saves screen asks which to keep.
   fam remembers it for the league you have open too, so a game left open on one device can't replace what you did on another. */
const CKEY='gameday-conflicts-v1';let conf={};try{conf=JSON.parse(localStorage.getItem(CKEY))||{}}catch(e){conf={}}
function saveConf(){try{if(Object.keys(conf).length)localStorage.setItem(CKEY,JSON.stringify(conf));else localStorage.removeItem(CKEY)}catch(e){}}
const mark=at=>uid+'|'+at,base=x=>x&&x.sy&&x.sy.startsWith(uid+'|')?+x.sy.slice(uid.length+1):null;
const fam=new WeakMap(),ofL=new WeakMap();
/* the online copy a league about to be saved in this slot comes from */
function root(slot,L){let m=fam.get(L);if(!m)fam.set(L,m={});if(!(slot in m))m[slot]=(all[slot]||{}).sy;return m[slot]}
function keep(slot,rec,L){const sy=root(slot,L);if(sy)rec.sy=sy;ofL.set(rec,L);dirty[slot]=1;return all[slot]=rec}
function synced(k,rec,at){const was=rec.sy,sy=mark(at);rec.sy=sy;const now=all[k];if(now&&now!==rec&&now.sy===was)now.sy=sy;
 for(const x of [rec,now]){const L=x&&ofL.get(x),m=L&&fam.get(L);if(m&&(m[k]===was||x===rec))m[k]=sy}
 dirty[k]=1;writeLocal()}
/* one thing at a time per slot, so an upload never races a download */
const lanes={},lane=(k,f)=>lanes[k]=(lanes[k]||Promise.resolve()).then(f,f);
const take=(k,d)=>{all[k]={label:d.label,at:d.at,mode:d.mode,json:fromCloud(d.json),sy:mark(d.at)};dirty[k]=2;delete conf[k]};
async function clash(k,d){settle(k);const rec=all[k];if(!rec)return;
 if(await work('b',rec.json)===d.json){if(all[k]===rec){rec.at=d.at;synced(k,rec,d.at)}return}
 const fresh=!conf[k];conf[k]={u:uid,label:d.label,at:d.at,mode:d.mode,json:fromCloud(d.json)};saveConf();if(fresh)clashWarn(k);changed()}
/* bring both sides up to date: newer online saves come down, newer saves from this device go up */
async function pull(){if(!db||!uid)return;syncErr='';ready();const me=uid;
 for(const k of SLOTS)await lane(k,async()=>{if(uid!==me)return;
  try{const snap=await db.doc(P(k)).get(),d=snap.exists?snap.data():null;if(uid!==me)return;const loc=all[k],b=base(loc);
   if(!d){if(loc)await put0(k);return}
   /* a save deleted on another device goes away here too, unless this device has played on since */
   if(d.deleted){delete conf[k];if(loc){if(b!=null?loc.at===b:(d.at||0)>(loc.at||0)){delete all[k];dirty[k]=Date.now()}else await put0(k)}return}
   if(!d.json)return;
   if(loc&&loc.at===d.at){delete conf[k];if(b!==d.at)synced(k,loc,d.at);return}
   /* the checkpoint before your last game isn't worth a question: the newer one stays */
   if(!loc||loc.at===b||(k==='check'&&(d.at||0)>(loc.at||0)))return take(k,d);
   if(d.at===b||k==='check')return await put0(k);
   await clash(k,d)}
  catch(e){syncErr='Could not reach your online saves. They will sync next time.'}});
 saveConf();if(Object.keys(dirty).length&&!writeLocal()&&!bad)saveWarn(true);changed()}
/* one Firestore document holds at most 1 MB; a very long dynasty that outgrows it stays on this device only */
const BIG=1000000,put=k=>lane(k,()=>put0(k));
async function put0(k){settle(k);const rec=all[k];if(!db||!uid||!rec)return;const me=uid,json=await work('b',rec.json);if(!db||uid!==me||all[k]!==rec)return;
 if(json.length>BIG){syncErr=`${NAMES[k]} is too big to sync; it's kept on this device. Use "Back up" to move it.`;changed();return}
 try{const ref=db.doc(P(k)),snap=await ref.get(),d=snap.exists?snap.data():null;if(uid!==me||all[k]!==rec)return;
  if(k!=='check'&&d&&d.json&&!d.deleted&&d.at!==base(rec)&&d.at!==rec.at)return await clash(k,d);
  await ref.set({label:rec.label||'',at:rec.at,mode:rec.mode||'season',json});if(uid!==me)return;
  if(conf[k]){delete conf[k];saveConf()}synced(k,rec,rec.at)}
 catch(e){syncErr='A save did not reach your online saves. It will try again next time.';changed()}}
/* saves with two versions, and what to do about one: 'local' keeps this device's, 'cloud' the online one, 'copy' both (the online one goes in
   an empty slot). Gives back false if there's no empty slot */
const conflicts=()=>uid?SLOTS.filter(k=>conf[k]&&conf[k].u===uid&&all[k]).map(k=>({k,name:NAMES[k],local:{label:all[k].label,at:all[k].at},cloud:{label:conf[k].label,at:conf[k].at}})):[];
function resolve(k,how){const c=conf[k];if(!c||!uid)return false;ready();settle(k);
 if(how==='cloud'){all[k]={label:c.label,at:c.at,mode:c.mode,json:c.json,sy:mark(c.at)};dirty[k]=2;clearTimeout(upT[k]);delete upT[k]}
 else{let to=null;if(how==='copy'){to=SLOTS.find(q=>/^s/.test(q)&&!all[q]);if(!to)return false;all[to]={label:c.label,at:Date.now(),mode:c.mode,json:c.json};dirty[to]=1}
  const rec=all[k],L=rec&&ofL.get(rec),m=L&&fam.get(L);if(rec)rec.sy=mark(c.at);if(m)m[k]=mark(c.at);dirty[k]=1;put(k);if(to)put(to)}
 delete conf[k];saveConf();if(!writeLocal()&&!bad)saveWarn(true);changed();return true}
function signIn(){if(!fb)return;const F=window.firebase,pr=new F.auth.GoogleAuthProvider();
 /* a pop-up on computers; phones that block pop-ups go to Google and come back */
 return F.auth().signInWithPopup(pr).catch(e=>{if(/popup|operation-not-supported|web-storage/.test(e&&e.code||''))return F.auth().signInWithRedirect(pr);syncErr='Sign-in did not finish.';changed()})}
function signOut(){if(fb)window.firebase.auth().signOut()}
/* coming back to the game on another device or tab: pick up anything saved elsewhere */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(fb&&db&&uid)pull()}else flush()});
addEventListener('online',()=>{if(fb&&db&&uid)pull()});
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
 const rec=keep(slot,{schema:SCHEMA,label:meta(L),at:Date.now(),mode:L.rtg?'rtg':(L.mode||'season'),json:JSON.stringify(L),raw:true,old:was&&was.raw?was.old:was},L);
 work('z',rec.json).then(z=>{if(all[slot]!==rec||!rec.raw)return;rec.json=z;delete rec.raw;delete rec.old;stored(slot)});changed()}
function settle(k){const r=all[k];if(r&&r.raw){r.json=pack(r.json);delete r.raw;delete r.old}}
const ready=()=>{for(const k in wait)commit(k)};
/* online: one upload per burst of saves, not one per tap */
function stored(slot){if(!writeLocal()){if(bad)badWarn();else saveWarn(db&&uid)}keepSafe();if(!db||!uid)return;clearTimeout(upT[slot]);upT[slot]=setTimeout(()=>{delete upT[slot];put(slot)},4000)}
function flush(){ready();let any=false;for(const k in all)if(all[k].raw){settle(k);any=true;if(db&&uid&&!upT[k])upT[k]=1}
 if(any&&!writeLocal()&&!bad)saveWarn(db&&uid);for(const k in upT){clearTimeout(upT[k]);delete upT[k];put(k)}}
/* ask the browser not to clear this site's saves when it tidies up (it decides for itself) */
let asked=false,kept=false;
function keepSafe(){if(asked||!navigator.storage||!navigator.storage.persist)return;asked=true;navigator.storage.persist().then(v=>{kept=v}).catch(()=>{})}
/* backups made on this device, and reminders put off */
const BK='gd-backup',bk=()=>{try{return JSON.parse(localStorage.getItem(BK))||{}}catch(e){return {}}};
function bkSet(o){try{localStorage.setItem(BK,JSON.stringify({...bk(),...o}))}catch(e){}}
setTimeout(helper,1200);
function save(slot,L){unwait(slot);
 const j=JSON.stringify(L);keep(slot,{schema:SCHEMA,label:meta(L),at:Date.now(),mode:L.rtg?'rtg':(L.mode||'season'),json:pack(j)},L);keepSafe();
 const ok=writeLocal();if(!ok){if(bad)badWarn();else saveWarn(db&&uid)}
 if(db&&uid)put(slot);
 changed();return ok;
}
/* a save that didn't fit: say so plainly (once a minute at most), instead of failing silently */
let warnAt=0;
function saveWarn(cloud){notice('Couldn\'t save on this device','This browser\'s storage is full. '+(cloud?'Your online save is still updating, but ':'')+'Delete an old save (the Saves button at the top of your season) to free up room.')}
function badWarn(){notice('Your saves couldn\'t be read','The save list in this browser is damaged. A copy is set aside and nothing will be written over it. Saving here is paused until you choose Start a new save list in the Saves screen.')}
function clashWarn(k){warnAt=0;notice('Two versions of one save',`${NAMES[k]} was played on two devices. Both are safe. Open Saves to choose which to keep.`)}
function notice(ti,tx){if(Date.now()-warnAt<60000||!document.body)return;warnAt=Date.now();
 let el=document.getElementById('saveWarn');if(!el){el=document.createElement('div');el.id='saveWarn';el.setAttribute('role','alert');
  el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translateX(-50%);z-index:9999;width:min(92vw,440px);padding:12px 14px;background:#b3261e;color:#fff;font:600 15px/1.35 system-ui,sans-serif;border-radius:4px;box-shadow:0 10px 28px rgba(0,0,0,.45)';document.body.appendChild(el)}
 el.innerHTML='<b style="display:block;font-size:16px;margin-bottom:4px">'+ti+'</b>'+tx+' <button style="display:block;margin-top:8px;min-height:44px;padding:6px 16px;border:0;border-radius:3px;background:#fff;color:#b3261e;font:700 14px system-ui">OK</button>';
 el.querySelector('button').onclick=()=>el.remove()}
/* the shape of a save. Saves from before this have no number and open as they are; a change that needs old saves fixed up goes in migrate() */
const SCHEMA=1;
function migrate(L){/* older saves: a player who outgrew his listed potential */
 for(const id in L.ros||{})for(const p of L.ros[id])if(p.o>p.p)p.p=p.o;return L}
function load(slot){ready();const r=all[slot];if(!r)return null;try{const L=migrate(JSON.parse(unpack(r.json)));fam.set(L,{[slot]:r.sy});return L}catch(e){return null}}
function remove(slot){unwait(slot);clearTimeout(upT[slot]);delete upT[slot];delete all[slot];dirty[slot]=Date.now();delete conf[slot];saveConf();writeLocal();if(db&&uid){if(fb)db.doc(P(slot)).set({deleted:true,at:Date.now()}).catch(()=>{});else db.doc(P(slot)).delete().catch(()=>{})}changed()}
/* called on every screen, so a waiting save only lends its label here */
function list(){return SLOTS.map(k=>({k,name:NAMES[k],...(wait[k]?{label:meta(wait[k].L),at:Date.now(),mode:wait[k].L.rtg?'rtg':(wait[k].L.mode||'season')}:all[k]?{label:all[k].label,at:all[k].at,mode:all[k].mode||'season'}:{})}))}
/* newest save, optionally only of one mode ('season' or 'dynasty') */
function latest(mode){ready();let b=null;for(const k of SLOTS)if(all[k]&&(!mode||(all[k].mode||'season')===mode)&&(!b||all[k].at>all[b].at))b=k;return b}
setTimeout(cloud,0);
/* backups: download a save as a file and load it back on any device */
function exportSlot(slot){ready();const r=all[slot];if(!r)return null;bkSet({at:Date.now()});return JSON.stringify({gameday:1,schema:SCHEMA,label:r.label,mode:r.mode,at:r.at,json:unpack(r.json)})}
/* a backup file is checked before it touches a slot: it has to hold a real league, not just look like JSON */
function importTo(slot,text){try{const d=JSON.parse(text);if(!SLOTS.includes(slot)||!d||!d.gameday||typeof d.json!=='string'||/"__proto__"\s*:/.test(d.json))return false;
  const L=JSON.parse(d.json),s=L&&L.s;if(!s||typeof s!=='object'||!FBS.byId[L.follow]||!s.rec||!s.rec[L.follow]||!s.phase||!(s.year>0))return false;
  const old=all[slot];unwait(slot);dirty[slot]=1;
  all[slot]={schema:SCHEMA,label:String(typeof d.label==='string'&&d.label||meta(L)).slice(0,120),at:Date.now(),mode:['season','dynasty','rtg'].includes(d.mode)?d.mode:L.rtg?'rtg':L.mode||'season',json:pack(d.json)};if(old&&old.sy)all[slot].sy=old.sy;
  if(!writeLocal()){if(bad)badWarn();else saveWarn(db&&uid)}
 if(db&&uid)put(slot);changed();return true}catch(e){return false}}
return {conflicts,resolve,resetBad,get damaged(){return bad},exportSlot,importTo,save,later,flush,bk,bkSet,get kept(){return kept},load,remove,list,latest,NAMES,onChange:f=>listeners.push(f),get synced(){return !!(db&&uid)},get online(){return fb?'firebase':db?'claude':''},get canSignIn(){return !!fb},get user(){return user},get error(){return syncErr},signIn,signOut};
})();
