import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,time
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))");await pg.reload();await pg.wait_for_timeout(1200)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    t0=time.time();shot=0;cpuplays=0;last=None
    while time.time()-t0<150:
      await pg.wait_for_timeout(250)
      over=await pg.evaluate("CFB.g.over")
      if over: break
      if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
      if await pg.evaluate("!!document.getElementById('aXP')"):await pg.click('#aXP');continue
      if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')"):
        await pg.click('#call button[data-p="iz"]');await pg.wait_for_timeout(200)
        s=await pg.query_selector('#aSnap')
        if s: await s.click()
        continue
      # the other team's snap waits for your defensive call
      d=await pg.query_selector('#call button[data-d]')
      if d and await pg.evaluate("Field.phase!=='live'"):
        try: await d.click(timeout=1000)
        except Exception: pass
        continue
      for sel in ['#aPunt','#aFG','#kickGo']:
        el=await pg.query_selector(sel)
        if el and await el.is_visible():
          try: await el.click(timeout=1000)
          except Exception: pass
      if await pg.evaluate("Field.isCpu()"):
        if shot<2 and await pg.evaluate("Field.phase==='live'"):
          await pg.wait_for_timeout(900);await pg.screenshot(path=f'{OUT}/wd{shot}.png');shot+=1
    g=await pg.evaluate("({q:CFB.g.q,a:CFB.g.T[0].score,h:CFB.g.T[1].score,user:CFB.g.user,over:CFB.g.over,clock:CFB.g.clock,ab:[CFB.g.T[0].t.ab,CFB.g.T[1].t.ab]})")
    print(g,'secs',int(time.time()-t0),errs[:3])
asyncio.run(main())
