import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(900)
    T=lambda sel:pg.evaluate(f"(document.querySelector('{sel}')||{{}}).innerText||''")
    print('MENU:',(await T('#menu')).replace('\n',' | '))
    await pg.click('#mHow');await pg.wait_for_timeout(300);print('HOW:',(await pg.evaluate("[...document.querySelectorAll('dialog[open],.how,#how')].map(e=>e.innerText).join(' || ')")).replace('\n',' | '))
    await pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");await pg.reload();await pg.wait_for_timeout(700)
    await pg.click('#mSet');await pg.wait_for_timeout(300);print('SET:',(await pg.evaluate("(document.querySelector('#setDlg')||{}).innerText")).replace('\n',' | '))
    await pg.reload();await pg.wait_for_timeout(700)
    await pg.click('#mEx');await pg.wait_for_timeout(400);print('EXH:',(await pg.evaluate("(document.querySelector('section.on')||document.body).innerText.slice(0,2500)")).replace('\n',' | '))
    await pg.reload();await pg.wait_for_timeout(700)
    await pg.click('#mSeason');await pg.wait_for_timeout(400);print('SEASON:',(await pg.evaluate("(document.querySelector('section.on')||document.body).innerText.slice(0,2500)")).replace('\n',' | '))
    print(errs)
asyncio.run(main())
