/* Offline play: this helper keeps a copy of the game on the device, so it opens and plays with no connection
   after one visit online. tests/bump-version.sh updates V, so each new version replaces the saved copy.
   - The page itself: network first (you get updates when online), the saved copy when offline or the network is slow.
   - Scripts, icons: saved copy first (their links carry ?v=, so a new version is a new file).
   - Crowd, band and whistle recordings (sound/): saved with the game.
   - Announcer clips: all saved in the background from voice/files.json, kept across versions until the clips change.
   - Fonts: saved the first time they load.
   - Google sign-in and synced saves need the internet; local saves work offline as always. */
const V='0.25.0',CORE='gameday-core-'+V,FONT='gameday-fonts';
const JS=['teams','world','engine','sfx','field','kick','season','dynasty','awards','news','book','lz','firebase-config','store','app','quick','chal','create','hub','drive','phone','pad'];
const FILES=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','voice/phon.json',
 ...['bed','roar1','roar2','roar3','band','drums','whistle'].map(n=>'sound/'+n+'.mp3'),
 'vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js',...JS.map(f=>f+'.js?v='+V)];

async function voices(){
 try{const r=await fetch('voice/files.json',{cache:'no-store'});if(!r.ok)return;const L=await r.json(),name='gameday-voice-'+L.v,c=await caches.open(name);
  const have=new Set((await c.keys()).map(q=>new URL(q.url).pathname.replace(/^.*\/voice\//,'voice/')));
  const todo=L.files.filter(f=>!have.has(f));
  for(let i=0;i<todo.length;i+=12)await Promise.allSettled(todo.slice(i,i+12).map(f=>c.add(f)));
  for(const k of await caches.keys())if(k.startsWith('gameday-voice-')&&k!==name)await caches.delete(k);
 }catch(e){}
}

self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('gameday-core-')&&k!==CORE)await caches.delete(k);
 await self.clients.claim();
 voices();/* not awaited: the game is usable while the clips download */
})())});
self.addEventListener('message',e=>{if(e.data==='voices')e.waitUntil(voices())});

const fromCache=async q=>(await caches.match(q))||(await caches.match(q,{ignoreSearch:true}));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(FONT).then(async c=>{const hit=await c.match(q);const net=fetch(q).then(r=>{if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}).catch(()=>hit);return hit||net}));return}
 if(u.origin!==location.origin)return;/* sign-in and sync go straight to the internet */
 if(q.mode==='navigate'){
  e.respondWith((async()=>{const net=fetch(q).then(r=>{if(r.ok)caches.open(CORE).then(c=>c.put('index.html',r.clone()));return r});
   const slow=new Promise(res=>setTimeout(()=>res(null),4000));
   try{const r=await Promise.race([net,slow]);if(r)return r}catch(err){}
   return (await caches.match('index.html'))||(await caches.match('./'))||net})());return}
 if(u.pathname.endsWith('/voice/files.json'))return;
 e.respondWith((async()=>{const hit=await caches.match(q);if(hit)return hit;
  try{const r=await fetch(q);if(r.ok&&!u.pathname.includes('/tests/')){const c=await caches.open(u.pathname.includes('/voice/')?'gameday-voice-extra':CORE);c.put(q,r.clone())}return r}
  catch(err){const h2=await fromCache(q);if(h2)return h2;throw err}})());
});
