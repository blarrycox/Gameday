# TV broadcast package: the down-and-distance banner, lower thirds, halftime and final scorecards show, with no page errors
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,time
from common import *
SIZES={'duoC':(390,844),'small':(375,667),'ipadP':(820,1180),'lt':(1440,860)}
async def run(p,sz):
    w,h=SIZES[sz]
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,pr:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mEx');await pg.wait_for_timeout(300)
    q=await pg.query_selector('#segQ button');await q.click()
    await pg.click('#start');t0=time.time();seen=set();half=fin=False
    while time.time()-t0<420:
      await pg.wait_for_timeout(200)
      for cls,q in [('dd','.bc.dd'),('l3','.bc.l3:not(.drv)'),('drv','.bc.drv')]:
        if cls not in seen and await pg.query_selector(q):
          seen.add(cls);await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}/bc_{sz}_{cls}.png')
      if not half and await pg.query_selector(':is(.moment,.tkz).half'):
        half=True;await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/bc_{sz}_half.png');await pg.click('.tkz.half .tkr,.moment.half .hgo');await pg.wait_for_timeout(500)
        await pg.evaluate("CFB.g.q=4;CFB.g.clock=20")
      if await pg.query_selector('.fin'):
        fin=True;await pg.wait_for_timeout(700);await pg.screenshot(path=f'{OUT}/bc_{sz}_final.png');break
      for sel in ['#aDeep','#aXP','#aSafe','#fYes','#aPunt','.kick button']:
        el=await pg.query_selector(sel)
        if el:
          try: await el.click(timeout=800)
          except Exception: pass
      if await pg.evaluate("!!document.querySelector('#call button[data-d]')"):
        try: await pg.click('#call button[data-d]',timeout=800)
        except Exception: pass
      if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')"):
        try:
          await pg.click('#call button[data-p=iz]',timeout=800);await pg.wait_for_timeout(150);await pg.click('#aCoach',timeout=800)
        except Exception: pass
    print(sz,'seen',sorted(seen),'half',half,'final',fin,'errors',errs,int(time.time()-t0),'s')
    await b.close()
async def main():
  async with async_playwright() as p:
    for sz in (sys.argv[1:] or SIZES):
      await run(p,sz)
asyncio.run(main())
