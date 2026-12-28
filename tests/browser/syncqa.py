import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
"""Synced saves (Firebase) with a stand-in Firebase: two 'devices' (browser contexts) share one pretend database.
   Checks: sign in uploads this device's saves, the other device gets them, a delete reaches the other device,
   the Saves screen shows the sign-in box. Screenshots: tests/out/sync_*.png"""
SERVER={}
FAKE="""(()=>{let cb=null,user=null;const db={doc:p=>({get:async()=>{const d=await __srvGet(p);return {exists:!!d,data:()=>d}},set:async v=>__srvSet(p,v),delete:async()=>__srvSet(p,null)})};
 class GP{}
 const auth={onAuthStateChanged:f=>{cb=f;setTimeout(()=>f(user),0)},signInWithPopup:async()=>{user={uid:'u1',displayName:'Test Player',email:'t@example.com'};cb&&cb(user)},signInWithRedirect:async()=>{},signOut:async()=>{user=null;cb&&cb(null)}};
 const authF=()=>auth;authF.GoogleAuthProvider=GP;
 window.firebase={apps:[],initializeApp(c){this.apps.push(c);return {}},app(){return {}},auth:authF,firestore:()=>db};})();"""
async def device(b,name,w,h):
  ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=w<1000)
  await ctx.expose_function('__srvGet',lambda p:SERVER.get(p))
  def sset(p,v):
    if v is None: SERVER.pop(p,None)
    else: SERVER[p]=v
  await ctx.expose_function('__srvSet',sset)
  async def cfg(route):await route.fulfill(content_type='application/javascript',body='window.GAMEDAY_FIREBASE={apiKey:"x",authDomain:"x",projectId:"x",appId:"x"};')
  async def ven(route):
    body=FAKE if 'app-compat' in route.request.url else ''
    await route.fulfill(content_type='application/javascript',body=body)
  await ctx.route('**/firebase-config.js',cfg);await ctx.route('**/vendor/firebase-*.js',ven)
  pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await fonts(pg)
  await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(900)
  return pg,errs
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    A,eA=await device(b,'A',390,844);B,eB=await device(b,'B',1440,860)
    out=[]
    out.append(['A can sign in',await A.evaluate("Store.canSignIn"),'user',await A.evaluate("Store.user")])
    await A.evaluate("""Store.importTo('s1',JSON.stringify({gameday:1,label:'LSU · 2026 · Week 3 · 2-0',mode:'season',json:JSON.stringify({follow:'lsu',mode:'season',year:2026,s:{year:2026,phase:'reg',week:3,rec:{lsu:{w:2,l:0}}}})}))""")
    await A.evaluate("Store.signIn()");await A.wait_for_timeout(600)
    out.append(['A signed in',await A.evaluate("Store.user&&Store.user.name"),'server has s1',any(k.endswith('/s1') for k in SERVER)])
    out.append(['B before',await B.evaluate("Store.list().find(x=>x.k==='s1').at||null")])
    await B.evaluate("Store.signIn()");await B.wait_for_timeout(600)
    out.append(['B after sign-in got s1',await B.evaluate("(Store.list().find(x=>x.k==='s1')||{}).label"),await B.evaluate("JSON.stringify(Store.load('s1'))")])
    # B: saves screen with the sync box
    await B.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await B.wait_for_timeout(300)
    await B.click('#mSeasonNew');await B.wait_for_timeout(500);await B.screenshot(path=f'{OUT}/sync_B_new.png')
    # B deletes s1; A picks it up when it comes back to the tab
    await B.evaluate("Store.remove('s1')");await B.wait_for_timeout(300)
    await A.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await A.wait_for_timeout(600)
    out.append(['A after B deleted',await A.evaluate("Store.list().find(x=>x.k==='s1').at||null")])
    # A signed out: sign-in box shows on the new-season screen
    await A.evaluate("Store.signOut()");await A.wait_for_timeout(200)
    await A.click('#mSeasonNew');await A.wait_for_timeout(500);await A.screenshot(path=f'{OUT}/sync_A_new.png')
    out.append(['A box',await A.evaluate("(document.querySelector('#nSaves .sync')||{}).innerText||null")])
    for o in out:print(o)
    print('errors',eA,eB)
    await b.close()
asyncio.run(main())
