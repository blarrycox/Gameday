"""Every ticket can be pulled with a real finger (touch events, not a mouse: phones send no click after a finger moves).
Exhibition ticket and a Dynasty game ticket: a full pull starts the game exactly once, a small one springs back, a tap starts it, a mouse drag starts it.
python3 tests/browser/tearqa.py [sizes]"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'land':(844,390),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
bad=[]
async def finger(cd,pg,x,y,d,h):
    T=lambda k,p:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':p})
    await T('touchStart',[{'x':x,'y':y}])
    for i in range(1,7):
        await T('touchMove',[{'x':x,'y':min(h-3,y+d*i/6)}]);await pg.wait_for_timeout(12)
    await T('touchEnd',[])
async def one(b,n,w,h,calm=False):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=n!='lt',reduced_motion='reduce' if calm else 'no-preference');pg=await c.new_page();cd=await c.new_cdp_session(pg);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(400)
    async def ex():
        await pg.evaluate("()=>{if(!window.__n){window.__n=1;const f=CFB.newGame;}App.show('setup');document.getElementById('start').scrollIntoView({block:'nearest'})}");await pg.wait_for_timeout(150)
        r=await (await pg.query_selector('#start')).bounding_box();return r['x']+r['width']*.5,r['y']+min(40,r['height']*.4)
    on="!document.getElementById('game').hidden";g0="(()=>{const a=window.__g;window.__g=CFB.g;return a!==CFB.g})()"
    await pg.evaluate("window.__g=CFB.g")
    for how in ('small','pull','tap','mouse'):
        x,y=await ex()
        if how=='small':await finger(cd,pg,x,y,14,h)
        elif how=='pull':await finger(cd,pg,x,y,130,h)
        elif how=='tap':await pg.touchscreen.tap(x,y)
        else:
            await pg.mouse.move(x,y);await pg.mouse.down()
            for i in range(1,6):await pg.mouse.move(x,min(h-3,y+26*i))
            await pg.mouse.up()
        await pg.wait_for_timeout(650);s=await pg.evaluate(on);g=await pg.evaluate("CFB.g&&CFB.g.log.length");st=await pg.evaluate(g0)
        if how=='small':
            if s:bad.append(f'{n}: a small pull started the game')
            if await pg.evaluate("document.getElementById('start').style.transform"):bad.append(f'{n}: did not spring back')
        elif not s or not st:bad.append(f'{n}: {how} did not start the game')
        k=await pg.evaluate("CFB.g");await pg.wait_for_timeout(250)
        if how!='small' and await pg.evaluate("window.__g!==CFB.g"):bad.append(f'{n}: {how} started it twice')
    # a Dynasty ticket
    await pg.evaluate("()=>{App.show('menu')}")
    await pg.evaluate("""()=>{const o={k:'half',c:'#46166b',tl:'A',tr:'B',head:'<b>Test</b>',body:'<p>Body</p>',go:'Go',then:()=>{window.__t=(window.__t||0)+1}};Drive.stage(o)}""");await pg.wait_for_timeout(300)
    e=await pg.query_selector('.tkz .tkr');await e.scroll_into_view_if_needed();r=await e.bounding_box()
    await finger(cd,pg,r['x']+r['width']*.5,r['y']+min(40,r['height']*.4),130,h);await pg.wait_for_timeout(650)
    if await pg.evaluate("window.__t")!=1:bad.append(f'{n}: big-night ticket: {await pg.evaluate("window.__t")} starts')
    if errs:bad.append(f'{n}: {errs[:2]}')
    print(n+(' calm' if calm else ''),'done');await c.close()
async def main():
    ns=sys.argv[1:] or list(SZ)
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for i in range(0,len(ns),3):await asyncio.gather(*[one(b,n,*SZ[n]) for n in ns[i:i+3]])
        await one(b,'phone',390,844,True);await b.close()
    print('tearqa FAILED '+str(bad) if bad else 'tearqa all clean');sys.exit(bool(bad))
asyncio.run(main())
