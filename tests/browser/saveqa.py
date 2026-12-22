"""Background saving, save protection, star ratings, bar colors and roster tables.
Usage: python3 tests/browser/saveqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
SIZES_ALL={'phone':(390,844),'small':(360,640),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
CLEAR="document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove())"
AUTO="JSON.parse(localStorage.getItem('gameday-saves-v1')||'{}').auto"
async def one(b,name,w,h,look):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<700 else 1,accept_downloads=True);pg=await c.new_page();pg.set_default_timeout(20000);await fonts(pg);bad=[];errs=[];ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    def ck(k,v):
        if not v:bad.append(k)
    async def opend():
        await pg.wait_for_timeout(700);await ev("document.getElementById('mDyn').click()");await pg.wait_for_timeout(600);await ev(CLEAR)
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(400)
    await ev("l=>{const L=Season.newLeague({mode:'dynasty',follow:'msst',realism:2,coachName:'T'});L.manage='full';for(let i=0;i<4;i++)Season.advance(L);localStorage.setItem('gd-pref',JSON.stringify({look:l}));Store.save('auto',L)}",look)
    await pg.reload();await opend()
    # taps answer before saving, and one save covers the burst
    await ev("Hub.go('recruit')");await pg.wait_for_timeout(1500)
    at0=await ev(AUTO+".at")
    r=await ev("""async()=>{const o=[];for(let i=0;i<4;i++){const e=document.querySelector('#hBody [data-act="add"]:not([disabled])');if(!e)break;const t=performance.now();e.click();o.push(Math.round(performance.now()-t));await new Promise(r=>setTimeout(r,60))}return o}""")
    n=await ev("Hub.L.rc.board.length");ck('no save yet mid-burst',await ev(AUTO+".at")==at0)
    await pg.wait_for_timeout(2500);ck('saved after burst',await ev(AUTO+".at")>at0);ck('packed',await ev(AUTO+".json.startsWith('z:')&&!"+AUTO+".raw"))
    ck('board saved',await ev("Store.load('auto').rc.board.length")==n)
    # leaving right after a tap keeps it
    await ev("""document.querySelector('#hBody [data-act="drop"]').click()""");await pg.reload();await pg.wait_for_timeout(300)
    ck('kept on leave',await ev("Store.load('auto').rc.board.length")==n-1)
    # leaving while the helper is still packing keeps it too
    await opend();await ev("Hub.go('recruit')");await pg.wait_for_timeout(900);await ev("""document.querySelector('#hBody [data-act="drop"]').click();Store.later('auto',Hub.L,1)""");await pg.reload();await pg.wait_for_timeout(300)
    ck('kept mid-pack',await ev("Store.load('auto').rc.board.length")==n-2);await opend()
    # stars and bars can be seen
    await ev("Hub.go('recruit')");await pg.wait_for_timeout(300);await pg.screenshot(path=os.path.join(OUT,f'save_{name}_{look}_recruit.png'))
    vis=await ev("""()=>{const px=v=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=v;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]},lum=r=>{const f=r.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
      const on=document.querySelector('#hBody .spips i.on'),off=document.querySelector('#hBody .spips i:not(.on)');const o=[lum(px(getComputedStyle(on).color))>.5];for(const e of document.querySelectorAll('#hBody .bars .tr i'))o.push(lum(px(getComputedStyle(e).backgroundColor))>=.19);return o.every(Boolean)}""")
    ck('stars and bars',vis)
    await ev("Hub.go('roster')");await pg.wait_for_timeout(300);await pg.screenshot(path=os.path.join(OUT,f'save_{name}_{look}_roster.png'))
    ck('tables fill',await ev("[...document.querySelectorAll('#hBody .rost')].every(t=>Math.abs(t.getBoundingClientRect().width-t.closest('.sheet').clientWidth)<3)"))
    ck('no sideways',not await ev("document.documentElement.scrollWidth>innerWidth+1"))
    # the reminder: shown, backs up, then stays away until the season is over
    await ev("Hub.go('week')");await pg.wait_for_timeout(300)
    k=await pg.query_selector('.keepc');ck('reminder',k)
    if k:
        await k.scroll_into_view_if_needed();await pg.screenshot(path=os.path.join(OUT,f'save_{name}_{look}_keep.png'))
        async with pg.expect_download() as d:await pg.click('[data-act="kback"]')
        t=open(await (await d.value).path()).read();ck('backup file',await ev("t=>{const ok=Store.importTo('s6',t);return ok&&Store.load('s6').follow==='msst'}",t))
        await pg.wait_for_timeout(200);ck('reminder gone',not await pg.query_selector('.keepc'))
    ck('potential',await ev("""()=>{const L=Hub.L;while(L.s.phase!=='done')Season.advance(L);Season.autoOffseason(L);let n=0;for(const id in L.ros)for(const p of L.ros[id])if(p.o>p.p)n++;return n===0}"""))
    if errs:bad.append(errs[:3])
    print(name,look,'ok' if not bad else 'FAIL '+str(bad),'tap ms',r,flush=True);await c.close();return not bad
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);ok=True
        for n,(w,h) in SIZES.items():
            for look in (['drive','classic'] if n in('phone','lt') else ['drive']):ok&=await one(b,n,w,h,look)
        await b.close();sys.exit(0 if ok else 1)
asyncio.run(main())
