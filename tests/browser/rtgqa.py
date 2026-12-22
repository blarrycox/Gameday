import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,json
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1000)
    await pg.screenshot(path=f'{OUT}/r0_menu.png')
    await pg.click('#mRtg');await pg.wait_for_timeout(400)
    await pg.fill('#rName','Blaise Cox');await pg.click('#rStar [data-v="5"]');await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'{OUT}/r1_you.png',full_page=True)
    await pg.click('#rNext');await pg.wait_for_timeout(400);await pg.click('#rNext');await pg.wait_for_timeout(700);await pg.screenshot(path=f'{OUT}/r2_offers.png',full_page=True)
    await pg.click('[data-commit]');await pg.wait_for_timeout(1200);await pg.screenshot(path=f'{OUT}/r3_moment.png')
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    await pg.screenshot(path=f'{OUT}/r4_home.png',full_page=True)
    print('rtg',await pg.evaluate("JSON.stringify(Hub.L.rtg)"))
    # practice until starter or 5 weeks
    for w in range(5):
      x=await pg.query_selector('[data-act="prac"]')
      if x: await x.click();await pg.wait_for_timeout(400)
      await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
      (await pg.click("#hSim, #hNext",timeout=4000)) if await pg.query_selector("#hSim, #hNext") else print("NO hSim", w, await pg.evaluate("[document.querySelector(\"section.on,.show\")?.id, Hub.L.s.phase, Hub.L.s.week, document.getElementById(\"hBody\").innerText.slice(0,300)]"));await pg.wait_for_timeout(500)
      await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    print('after 5 wks',await pg.evaluate("JSON.stringify({st:Hub.L.rtg.starter,tr:Hub.L.rtg.trust,ovr:Hub.L.rtg.ovr})"))
    await pg.evaluate("Hub.L.rtg.starter=true");
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())");await pg.click('#hSim, #hNext');await pg.wait_for_timeout(600)
    print('leaders',await pg.evaluate("JSON.stringify(Season.leaders(Hub.L,'py',400).filter(x=>x.nm===Hub.L.rtg.name))"))
    await pg.screenshot(path=f'{OUT}/r5_home2.png',full_page=True)
    pl=await pg.query_selector('#hPlay')
    if pl:
      await pl.click();await pg.click('#tkGo');await pg.wait_for_timeout(2500)
      print('qb in game',await pg.evaluate("[CFB.g.T[0].ro.QB.name,CFB.g.T[1].ro.QB.name]"))
    print(errs)
asyncio.run(main())
