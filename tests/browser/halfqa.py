import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,time
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,pr:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mEx');await pg.wait_for_timeout(300)
    q=await pg.query_selector('#segQ button');await q.click()
    await pg.click('#start');t0=time.time()
    while time.time()-t0<300:
      await pg.wait_for_timeout(250)
      if await pg.query_selector(':is(.moment,.tkz).half'):
        await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/half.png');print('halftime shown');await pg.click('.tkz.half .tkr,.moment.half .hgo');await pg.wait_for_timeout(800)
        print('after: q',await pg.evaluate("CFB.g.q"),'call/acts',await pg.evaluate("[document.getElementById('call').innerText.slice(0,80),document.querySelector('.acts')?document.querySelector('.acts').innerText.slice(0,80):'']"));break
      for sel in ['#aDeep','#aXP','#aSafe','#fYes','.kick button']:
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
    print(errs, int(time.time()-t0))
asyncio.run(main())
