"""Defensive formations: the defense sheet shows their personnel, five formations and the calls; tapping a formation
changes the matchup line (and the alignment when you watch your defense); a call snaps the ball. Every screen size.
Usage: python3 tests/browser/formqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SIZES_ALL={'duoC':(390,844),'small':(375,667),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860),'phL':(844,390)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def toDefense(pg):
    for _ in range(800):
        await pg.wait_for_timeout(120)
        if await pg.evaluate("!!document.querySelector('#call button[data-f]')&&!!(window.CFB&&CFB.cpuScrimmage())"):return True
        for sel in ['#aDeep','#aXP','#aPunt','#aFG','#kickGo']:
            el=await pg.query_selector(sel)
            if el and await el.is_visible():
                try: await el.click(timeout=800)
                except Exception: pass
        if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')"):
            await pg.click('#call button[data-p="iz"]');await pg.wait_for_timeout(150)
            s=await pg.query_selector('#aSnap')
            if s: await s.click()
    return False
async def run(b,name,w,h,wd):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html')
    await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:%s,pen:false,kk:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))"%('true' if wd else 'false'))
    await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    res={'reached':await toDefense(pg)}
    if res['reached']:
        res['n_form']=await pg.evaluate("document.querySelectorAll('#call button[data-f]').length")
        res['pers']=await pg.evaluate("document.getElementById('defPers').innerText")
        await pg.screenshot(path=f'{OUT}/form_{name}_{"wd" if wd else "sim"}.png')
        cov0=await pg.evaluate("Field.state&&Field.state.D.find(d=>d.pos==='LB2')?Field.state.D.find(d=>d.pos==='LB2').x:null")
        await pg.click('#call button[data-f="gl"]');await pg.wait_for_timeout(200)
        res['gl_on']=await pg.evaluate("CFB.g.dform==='gl'&&document.querySelector('#call button[data-f=gl]').classList.contains('on')")
        res['pers_gl']=await pg.evaluate("document.getElementById('defPers').innerText")
        await pg.click('#call button[data-f="dime"]');await pg.wait_for_timeout(200)
        cov1=await pg.evaluate("Field.state&&Field.state.D.find(d=>d.pos==='LB2')?Field.state.D.find(d=>d.pos==='LB2').x:null")
        res['moved']=(cov0!=cov1) if wd else None
        res['still_waiting']=await pg.evaluate("Field.phase!=='live'&&CFB.cpuScrimmage()")
        res['overflow']=await pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
        d0=await pg.evaluate("[CFB.g.ball,CFB.g.down,CFB.g.togo,Math.round(CFB.g.clock)].join()")
        await pg.click('#call button[data-d="zone"]')
        for _ in range(40):
            await pg.wait_for_timeout(200)
            res['snapped']=await pg.evaluate(f"[CFB.g.ball,CFB.g.down,CFB.g.togo,Math.round(CFB.g.clock)].join()!=='{d0}'||Field.phase==='live'")
            if res['snapped']:break
    ok=res.get('reached') and res.get('n_form')==5 and res.get('gl_on') and res.get('still_waiting') and not res.get('overflow') and res.get('snapped') and (res['moved'] in (True,None)) and not errs
    print(name,'wd' if wd else 'sim','OK' if ok else 'FAIL',res,errs[:3]);await pg.close();return ok
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);r=[]
        for k,v in SIZES.items():
            for wd in (False,True):r.append(await run(b,k,*v,wd))
        await b.close()
    print("ALL OK" if all(r) else "SOME FAILED");sys.exit(0 if all(r) else 1)
asyncio.run(main())
