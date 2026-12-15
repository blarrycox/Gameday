import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mRtg');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(900)
    await pg.click('[data-commit]');await pg.wait_for_timeout(900);await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove())")
    print('TABS',await pg.evaluate("[...document.querySelectorAll('.htabs button, nav button, [data-tab]')].map(b=>b.textContent+':'+(b.dataset.tab||b.id)).join(', ')"))
    for t in ['team','league','legacy']:
      try:
        bt=await pg.query_selector(f"button:text-is('{t.capitalize()}')")
        if not bt: print('no tab',t);continue
        await bt.click();await pg.wait_for_timeout(400)
        print(t.upper(),':',(await pg.evaluate("document.getElementById('hBody').innerText")).replace('\n',' | ')[:900])
      except Exception as e: print(t,'ERR',e)
    print('SAVES list:',await pg.evaluate("(()=>{App.show('menu');return 1})()"))
    await pg.click('#mSeason');await pg.wait_for_timeout(400);print('SEASON slots:',(await pg.evaluate("[...document.querySelectorAll('.slot, .sv')].map(e=>e.innerText.replace(/\\n/g,' ')).join(' / ')"))[:500])
    print(errs)
asyncio.run(main())
