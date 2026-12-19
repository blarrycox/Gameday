import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,json
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    log=[]
    for i in range(60):
      await pg.wait_for_timeout(250)
      n=await pg.evaluate("[...document.querySelectorAll('.tip b')].map(e=>e.textContent).join('|')")
      ph=await pg.evaluate("Field.phase")
      if n: log.append((i,ph,n))
      if n and i%4==0:
        await pg.evaluate("document.querySelector('.tip button').click()")
      if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep')
      if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')") and not await pg.evaluate("!!document.querySelector('.tip')"):
        await pg.click('#call button[data-p=iz]');await pg.wait_for_timeout(200);await pg.click('#aSnap')
      elif await pg.evaluate("!!document.querySelector('#call button[data-d]')&&!document.querySelector('.tip')&&Field.phase!=='live'"):
        await pg.evaluate("document.querySelector('#call button[data-d]')&&document.querySelector('#call button[data-d]').click()")  # the other team's snap waits for your call (the panel can change under the click)
    print(log[:20],errs)
    # perf at 4x throttle during a run
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    fr=await pg.evaluate("new Promise(r=>{let t=[],l=performance.now();function f(n){t.push(n-l);l=n;if(t.length<120)requestAnimationFrame(f);else r(t)}requestAnimationFrame(f)})")
    fr=sorted(fr[5:]);print('frame ms avg %.1f med %.1f p95 %.1f phase %s'%(sum(fr)/len(fr),fr[len(fr)//2],fr[int(len(fr)*.95)],await pg.evaluate("Field.phase")))
asyncio.run(main())
