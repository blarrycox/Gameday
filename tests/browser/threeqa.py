"""The 3D players and stadium on every screen: plays, a throw, a kick return, a touchdown, a replay, weather, the switch back to drawn.
   threeqa.py [sizes, comma separated]"""
import sys
from common import *
S={'phone':(390,844,2),'duoF':(344,882,2),'duoR':(669,950,2),'duoRL':(950,669,2),'ipad':(1180,820,1),'lt':(1440,860,1)}
use=sys.argv[1].split(',') if len(sys.argv)>1 else list(S)
bad=[]
def ck(n,k,ok,x=''):
    print(('ok  ' if ok else 'BAD ')+n+' '+k+(' '+str(x) if not ok else ''));(None if ok else bad.append(n+' '+k))
async def one(b,n):
    w,h,d=S[n];pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=d);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200]));pg.on('console',lambda m:er.append(m.text[:300]) if '3D' in m.text or m.type=='error' and 'WebGL' in m.text else 0)
    await fonts(pg);await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.setItem('gd-pref',JSON.stringify({gfx:'3d',tips:{call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{const T=id=>({...FBS.byId[id]});App.startGame({A:T('osu'),H:T('mich'),user:1,qlen:300,diff:1})}")
    for i in range(150):
        await pg.evaluate("(()=>{for(const s of ['.tip button','#aDeep','.ctoss','.venue','#aSkip']){const e=document.querySelector(s);if(e&&e.offsetParent!==null){e.click();return}}})()")
        if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'&&!!document.querySelector('#call button[data-p=\"iz\"]')"):break
        await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(500);ck(n,'draws in 3D',await pg.evaluate("Field.bodies3()"));ck(n,'fans in the seats',(await pg.evaluate("Bowl._n()"))[1]>4000)
    # the drawing surface matches the field exactly, and something other than flat grass is on it
    ck(n,'field fills its box',await pg.evaluate("()=>{const c=document.getElementById('cv'),r=c.getBoundingClientRect(),v=Body.cv();return Math.abs(v.width-c.width)<2&&Math.abs(v.height-c.height)<2&&r.width<=innerWidth+1}"))
    look="()=>{const c=document.getElementById('cv'),g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=4*977)s.add((d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4));return s.size}"
    ck(n,'a real picture',(await pg.evaluate(look))>25)
    I="const i={...Field._st().info};"
    async def end():
        for _ in range(140):
            if await pg.evaluate("Field.phase!=='live'"):return True
            await pg.wait_for_timeout(80)
        return False
    await pg.evaluate("()=>{"+I+"Field.setTime('night');Field.setWeather('rain');Field.setup({...i,los:93,down:1,togo:7,y:93});Field.setPlay(Field.PLAYS.find(p=>p.id==='iz'));Field.snap()}")
    try:await pg.wait_for_function("!!Field._st().carrier&&Field._st().t>.5",timeout=12000)
    except Exception:pass
    # hold the runner at the 90 until enough frames are recorded for a replay (this machine draws only a few a second)
    await pg.evaluate("()=>new Promise(r=>{const S=Field._st(),t0=Date.now(),f=()=>{S.D.forEach((d,i)=>{d.x=i%2?1:52;d.y=80});if(S.carrier&&(S.rec||[]).length<23&&Date.now()-t0<22000){S.carrier.y=90;return requestAnimationFrame(f)}if(S.carrier)S.carrier.y=99;r()};f()})");await end();await pg.wait_for_timeout(500)
    ck(n,'touchdown party',await pg.evaluate("Field.bodies3()"));await (await pg.query_selector('#stage canvas')).screenshot(path=OUT+f'/three_{n}_td.png')
    await pg.evaluate("Field.setWeather('snow')");await pg.wait_for_timeout(300)
    ok=await pg.evaluate("Field.hasReplay()&&Field.replay()!==false");await pg.wait_for_timeout(1200);ck(n,'replay runs',ok);await (await pg.query_selector('#stage canvas')).screenshot(path=OUT+f'/three_{n}_rp.png')
    # switch to drawn and back in Settings, mid-game
    await pg.evaluate("document.querySelector('#mSet').click();document.querySelector('[data-k=gfx][data-v=drawn]').click()");await pg.wait_for_timeout(500);ck(n,'Drawn turns 3D off',not await pg.evaluate("Field.bodies3()"))
    await pg.evaluate("document.querySelector('[data-k=gfx][data-v=\"3d\"]').click();document.querySelector('#setClose').click()");await pg.wait_for_timeout(700);ck(n,'3D comes back',await pg.evaluate("Field.bodies3()"))
    await pg.evaluate("App.setLook('classic')");await pg.wait_for_timeout(400);ck(n,'Classic uses the drawn field',not await pg.evaluate("Field.bodies3()"))
    # the graphics chip can drop a page's drawing at any time (iPhones do when you switch apps): play goes on and 3D returns
    await pg.evaluate("App.setLook('drive')");await pg.wait_for_timeout(500);await pg.evaluate("()=>{const x=Body.gl().getExtension('WEBGL_lose_context');window._x=x;x.loseContext()}");await pg.wait_for_timeout(500);ck(n,'drawn while the chip is away',not await pg.evaluate("Field.bodies3()") and (await pg.evaluate(look))>15)
    await pg.evaluate("_x.restoreContext()");await pg.wait_for_timeout(900);ck(n,'3D after it returns',await pg.evaluate("Field.bodies3()"))
    ck(n,'no errors',not er,er[:3]);await pg.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME3D)
    for n in use:await one(b,n)
    await b.close()
  print('3D: all good' if not bad else 'FAILED '+str(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
