/* saves can't be lost: damaged save list, two tabs, two devices, old saves, bad backup files.
   Tabs share a pretend browser storage; devices share a pretend Firebase.   node tests/save-integrity.js   ends with "issues 0" */
const fs=require('fs'),path=require('path'),ROOT=process.env.SRC||path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const KEY='gameday-saves-v1',wait=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ck=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok   ':'ISSUE',n,ok?'':x)};
const G={};G.window=G;for(const f of ['teams.js','lz.js'])new Function('window','FBS',rd(f)+(f==='lz.js'?';window.LZString=window.LZString||(typeof LZString!=="undefined"?LZString:undefined)':''))(G,G.FBS);const FBS=G.FBS;
const browser=()=>{const m=new Map();const b={m,tabs:[],ls:{getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){m.set(k,String(v))},removeItem(k){m.delete(k)},key:i=>[...m.keys()][i],get length(){return m.size}}};return b};
const cloud=()=>{const docs={};return {docs,doc:p=>({async get(){await wait(1);return {exists:p in docs,data:()=>({...docs[p]})}},async set(v){await wait(1);docs[p]={...v}},async delete(){delete docs[p]}})}};
function tab(b,c){const H={},t={};const w={LZString:G.LZString,GAMEDAY_FIREBASE:c?{}:null,devicePixelRatio:1};let auth=null;
 if(c){const fs0=()=>c;fs0.x=1;const au=()=>({onAuthStateChanged(f){auth=f},signOut:async()=>auth(null),setPersistence:async()=>{},getRedirectResult:async()=>({}),signInWithPopup:async()=>auth({uid:'u1',displayName:'Me'})});au.GoogleAuthProvider=class{setCustomParameters(){}};au.Auth={Persistence:{LOCAL:'l'}};
  w.firebase={apps:[],app:()=>({}),initializeApp(){this.apps.push(1);return {}},auth:au,firestore:()=>c}}
 const el=()=>({style:{},setAttribute(){},appendChild(){},remove(){},querySelector:()=>({}),set innerHTML(x){t.warn=x},append(){}});
 const doc={visibilityState:'visible',body:{appendChild(){}},head:{appendChild(s){setTimeout(()=>s.onload&&s.onload(),0)}},createElement:el,addEventListener(k,f){(H[k]=H[k]||[]).push(f)},querySelector:()=>null,getElementById:()=>null};
 const ls={...b.ls,setItem(k,v){b.ls.setItem(k,v);for(const o of b.tabs)if(o!==t)setTimeout(()=>(o.H.storage||[]).forEach(f=>f({key:k,newValue:v})),0)}};Object.defineProperty(ls,'length',{get:()=>b.m.size});
 w.window=w;w.addEventListener=(k,f)=>{(H[k]=H[k]||[]).push(f)};
 new Function('window','localStorage','document','addEventListener','FBS','Season','LZString','Worker','navigator','location',rd('store.js'))(w,ls,doc,w.addEventListener,FBS,{ROUND_N:{}},G.LZString,undefined,{},{hostname:'x'});
 Object.assign(t,{H,S:w.Store,auth:u=>auth(u),doc});b.tabs.push(t);return t}
const lg=(w,x={})=>({follow:'lsu',mode:'dynasty',year:2026,s:{year:2026,phase:'reg',week:w,rec:{lsu:{w,l:0}},games:[]},ros:{lsu:[{o:80,p:75}]},...x});
const raw=b=>JSON.parse(b.m.get(KEY)||'{}'),wk=(t,k)=>{const L=t.S.load(k);return L&&L.s.week};
(async()=>{
 {const b=browser();b.m.set(KEY,'{"auto":{"label":"x","json":"z:abc');const t=tab(b);await wait(5);t.S.save('s1',lg(1));await wait(5);
  const c=[...b.m.keys()].filter(k=>k.includes('corrupt'));ck('damaged list: copied aside, nothing written over it',c.length===1&&b.m.get(c[0])===b.m.get(KEY)&&b.m.get(KEY).endsWith('abc')&&t.S.damaged,c.length);
  tab(b);await wait(5);ck('... only one copy however often you open it',[...b.m.keys()].filter(k=>k.includes('corrupt')).length===1);
  t.S.resetBad();ck('... after you say so, saving works again',!t.S.damaged&&!!raw(b).s1);ck('... and the copy is still there',[...b.m.keys()].some(k=>k.includes('corrupt')))}
 {const b=browser(),t=tab(b);t.S.save('s1',lg(1));b.m.set(KEY,'garbage');t.S.save('s2',lg(2));await wait(5);ck('damaged while playing: also stops',b.m.get(KEY)==='garbage'&&t.S.damaged)}
 {const b=browser(),A=tab(b),B=tab(b);A.S.save('s1',lg(3));B.S.save('s2',lg(4));await wait(5);ck('two tabs: both saves kept',raw(b).s1&&raw(b).s2&&wk(A,'s2')===4&&wk(B,'s1')===3);
  A.S.remove('s1');await wait(5);B.S.save('s3',lg(5));await wait(5);ck('... a deleted save stays deleted',!raw(b).s1&&!!raw(b).s3);
  const C=tab(b);C.H.storage=[];await wait(3);A.S.save('s2',lg(9));C.S.save('s4',lg(1));await wait(5);ck("... a stale tab doesn't roll a slot back",wk(tab(b),'s2')===9)}
 {const b=browser();b.m.set(KEY,JSON.stringify({s1:{label:'old',at:5,mode:'dynasty',json:'z:'+G.LZString.compressToUTF16(JSON.stringify(lg(7,{odd:{a:1}})))},s2:{label:'older',at:4,mode:'season',json:JSON.stringify(lg(2))}}));
  const t=tab(b),L=t.S.load('s1');ck('0.18 save opens with everything in it',L&&L.s.week===7&&L.odd.a===1&&L.ros.lsu[0].p===80&&wk(t,'s2')===2);
  const e=t.S.exportSlot('s1'),txt=typeof e==='string'?e:(e&&(e.text||e.json||JSON.stringify(e)));ck('backup file goes back in',t.S.importTo('s3',txt)&&wk(t,'s3')===7,String(txt).slice(0,80));
  const f=(j)=>JSON.stringify({gameday:1,json:typeof j==='string'?j:JSON.stringify(j)});
  ck('bad files are refused',!['nope','{}','[]',f({hello:1}),f('{"s":'),f({...lg(1),follow:'nowhere'}),f('{"__proto__":{"x":1},'+JSON.stringify(lg(1)).slice(1))].some(x=>t.S.importTo('s4',x))&&!raw(b).s4&&({}).x===undefined)}
 /* two devices */
 const c=cloud(),P='users/u1/saves/',b1=browser(),b2=browser(),A=tab(b1,c),B=tab(b2,c);await wait(60);const on=async t=>{await t.auth({uid:'u1',displayName:'Me'});await wait(150)};
 A.S.save('s1',lg(1));await on(A);ck('sign in: this save goes online',!!c.docs[P+'s1']);await on(B);ck('... and down to the other device',wk(B,'s1')===1);
 const sync=async t=>{t.doc.visibilityState='visible';(t.H.visibilitychange||[]).forEach(f=>f());await wait(150)};
 A.S.save('s1',lg(2));await wait(150);await sync(B);ck('ordinary back and forth asks nothing',wk(B,'s1')===2&&!B.S.conflicts().length);
 const la=B.S.load('s1');la.s.week=3;B.S.save('s1',la);await wait(150);await sync(A);ck('... both ways',wk(A,'s1')===3&&!A.S.conflicts().length,wk(A,'s1'));
 /* B plays on with an old copy open, while A moved the online save */
 const old=B.S.load('s1');A.S.save('s1',lg(6));await wait(150);old.s.week=4;B.S.save('s1',old);await wait(200);
 ck("a stale device doesn't replace the online save",G.LZString.decompressFromBase64(c.docs[P+'s1'].json.slice(2)).includes('"week":6'));ck('... it asks',B.S.conflicts().length===1&&wk(B,'s1')===4,JSON.stringify(B.S.conflicts()));
 ck('... and still asks after a reload',await(async()=>{const R=tab(b2,c);await wait(60);await on(R);const n=R.S.conflicts().length;b2.tabs.pop();return n===1})());
 B.S.resolve('s1','copy');await wait(200);ck('keep both: two slots, nothing lost',wk(B,'s1')===4&&wk(B,'s2')===6&&!B.S.conflicts().length,`${wk(B,'s1')} ${wk(B,'s2')}`);await sync(A);ck('... and the other device follows',wk(A,'s1')===4&&wk(A,'s2')===6,`${wk(A,'s1')} ${wk(A,'s2')}`);
 const o2=B.S.load('s1');A.S.save('s1',lg(8));await wait(150);o2.s.week=5;B.S.save('s1',o2);await wait(200);B.S.resolve('s1','cloud');await wait(150);ck('use online',wk(B,'s1')===8&&!B.S.conflicts().length,wk(B,'s1'));
 const o3=B.S.load('s1');A.S.save('s1',lg(9));await wait(150);o3.s.week=7;B.S.save('s1',o3);await wait(200);B.S.resolve('s1','local');await wait(200);await sync(A);ck('keep this device',wk(B,'s1')===7&&wk(A,'s1')===7,`${wk(B,'s1')} ${wk(A,'s1')}`);
 A.S.remove('s1');await wait(150);await sync(B);ck('deleted on one device: gone on the other',wk(B,'s1')==null);
 const s2=B.S.load('s2');s2.s.week=11;c.docs[P+'s2']={deleted:true,at:Date.now()-1e6};B.S.save('s2',s2);await wait(200);await sync(B);ck('... unless it was played on since',wk(B,'s2')===11);
 console.log('issues',bad);process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
