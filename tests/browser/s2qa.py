import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,json,sys
from common import *
VW=(390,844) if len(sys.argv)<2 else tuple(map(int,sys.argv[1].split('x')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':VW[0],'height':VW[1]},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mRtg');await pg.wait_for_timeout(300)
    await pg.fill('#rName','Blaise Cox');await pg.fill('#rHs','Texarkana');await pg.click('#rStar [data-v="4"]');await pg.click('#rNext');await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/s2_hs0.png',full_page=True)
    # sim game 1, play game 2 partly via sim
    for i in range(3):
      x=await pg.query_selector('[data-hs="sim"]')
      if not x: break
      await x.click();await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/s2_hs1.png',full_page=True)
    print('hs',await pg.evaluate("document.querySelector('#rtgBody').innerText.slice(0,600)"))
    await pg.click('#rNext');await pg.wait_for_timeout(800)
    vs=await pg.query_selector_all('[data-visit]');print('visits buttons',len(vs))
    for k in range(3):
      v=await pg.query_selector('[data-visit]')
      if v: await v.click();await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'{OUT}/s2_offers.png',full_page=True)
    print('offers',await pg.evaluate("document.querySelector('#rtgBody').innerText.slice(0,900)"))
    # commit to the top program with an offer (likely a backup spot)
    await pg.click('[data-commit]');await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'{OUT}/s2_moment.png')
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    print('rtg',await pg.evaluate("JSON.stringify({t:Hub.L.rtg.team,st:Hub.L.rtg.starter,tr:Hub.L.rtg.trust,qb1:Hub.L.rtg.qb1,ovr:Hub.L.rtg.ovr,troph:Hub.L.rtg.trophies,coach:Hub.L.coaches[Hub.L.rtg.team]})"))
    await pg.evaluate("Hub.L.rtg.starter=false;Hub.L.rtg.trust=20;Hub.render()");await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/s2_home.png',full_page=True)
    print('play label',await pg.evaluate("document.getElementById('hPlay')&&document.getElementById('hPlay').textContent"))
    # suit up: force a blowout-friendly situation is random; just run it
    await pg.click('#hPlay');await pg.click('#tkGo');await pg.wait_for_timeout(1500)
    st=await pg.evaluate("[CFB.g.over,CFB.g.rtgIn,CFB.g.user,!!document.querySelector(':is(.moment,.tkz).half')]");print('suit up',st)
    await pg.screenshot(path=f'{OUT}/s2_in.png')
    if st[3]:
      await pg.click(':is(.moment,.tkz).half button');await pg.wait_for_timeout(600)
      await pg.screenshot(path=f'{OUT}/s2_in2.png')
      # play out with skip
      for i in range(400):
        if await pg.evaluate("CFB.g.over"):break
        if await pg.evaluate("!!document.querySelector('#call button[data-p=\"iz\"]')"):
          await pg.click('#call button[data-p="iz"]');await pg.wait_for_timeout(150)
          s=await pg.query_selector('#aSnap')
          if s: await s.click()
          for k in range(80):
            await pg.wait_for_timeout(100)
            if await pg.evaluate("Field.phase==='dead'||Field.phase==='idle'||!Field.phase"):break
          continue
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'{OUT}/s2_final.png')
    print('final',await pg.evaluate("(document.querySelector('.fin')||{}).innerText"))
    print(errs)
asyncio.run(main())
