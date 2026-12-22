import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':390,'height':844})
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mRtg');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(900)
    cs=await pg.query_selector_all('[data-commit]');await cs[-1].click();await pg.wait_for_timeout(900);await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    A="JSON.stringify([Hub.L.s.week,Object.values(Hub.L.rtg.att).map(x=>+x.toFixed(2)),Hub.L.rtg.ovr,Object.keys(Hub.L.rtg.prac).length])"
    print('start',await pg.evaluate(A))
    await pg.click('[data-act="prac"]');await pg.wait_for_timeout(300);print('after prac',await pg.evaluate(A))
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())");await pg.click('#hSim,#hNext');await pg.wait_for_timeout(500);print('after sim',await pg.evaluate(A))
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())");await pg.click('#hSim,#hNext');await pg.wait_for_timeout(500);print('after sim2 (no prac)',await pg.evaluate(A))
    await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())");await pg.click('#hToPost');await pg.wait_for_timeout(800);print('after to post',await pg.evaluate(A))
asyncio.run(main())
