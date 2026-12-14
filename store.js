/* Save slots. Always saved in this browser; also synced to the player's Claude account when the page can
   (signed in to claude.ai), so a season can move between phone and laptop. */
window.Store=(function(){
const KEY='gameday-saves-v1',SLOTS=['auto','check','s1','s2','s3','s4','s5','s6'];
const NAMES={auto:'Autosave',check:'Before your last game',s1:'Slot 1',s2:'Slot 2',s3:'Slot 3',s4:'Slot 4',s5:'Slot 5',s6:'Slot 6'};
let all={},db=null,uid=null,listeners=[];
function readLocal(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
function writeLocal(){try{localStorage.setItem(KEY,JSON.stringify(all));return true}catch(e){return false}}
all=readLocal();
const changed=()=>listeners.forEach(f=>{try{f()}catch(e){}});
async function cloud(){
 try{
  if(!window.claude||!window.claude.use)return;
  const u=await window.claude.use('user');db=await window.claude.use('db');
  if(!u||!db){db=null;return}
  uid=await u.id();if(!uid){db=null;return}
  for(const k of SLOTS){
   try{const snap=await db.doc(`data/users/${uid}/save-${k}`).get();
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
function save(slot,L){
 const j=JSON.stringify(L),rec={label:meta(L),at:Date.now(),mode:L.rtg?'rtg':(L.mode||'season'),json:pack(j)};all[slot]=rec;
 const ok=writeLocal();
 if(db&&uid)db.doc(`data/users/${uid}/save-${slot}`).set({...rec,json:toCloud(rec.json)}).catch(()=>{});
 changed();return ok;
}
function load(slot){const r=all[slot];if(!r)return null;try{return JSON.parse(unpack(r.json))}catch(e){return null}}
function remove(slot){delete all[slot];writeLocal();if(db&&uid)db.doc(`data/users/${uid}/save-${slot}`).delete().catch(()=>{});changed()}
function list(){return SLOTS.map(k=>({k,name:NAMES[k],...(all[k]?{label:all[k].label,at:all[k].at,mode:all[k].mode||'season'}:{})}))}
/* newest save, optionally only of one mode ('season' or 'dynasty') */
function latest(mode){let b=null;for(const k of SLOTS)if(all[k]&&(!mode||(all[k].mode||'season')===mode)&&(!b||all[k].at>all[b].at))b=k;return b}
setTimeout(cloud,0);
/* backups: download a save as a file and load it back on any device */
function exportSlot(slot){const r=all[slot];if(!r)return null;return JSON.stringify({gameday:1,label:r.label,mode:r.mode,at:r.at,json:unpack(r.json)})}
function importTo(slot,text){try{const d=JSON.parse(text);if(!d||!d.gameday||!d.json)return false;JSON.parse(d.json);all[slot]={label:d.label,at:Date.now(),mode:d.mode,json:pack(d.json)};writeLocal();
 if(db&&uid)db.doc(`data/users/${uid}/save-${slot}`).set({...all[slot],json:toCloud(all[slot].json)}).catch(()=>{});changed();return true}catch(e){return false}}
return {exportSlot,importTo,save,load,remove,list,latest,NAMES,onChange:f=>listeners.push(f),get synced(){return !!(db&&uid)}};
})();
