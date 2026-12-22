"""Coach career: the 'Your seat' card (live job security, contract, Coach of the Year race, schools watching you),
and the contract-extension offer in the coaching carousel. Usage: python3 tests/browser/seatqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"seat_")
SIZES_ALL={'duoC':(390,844),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mDyn');await pg.wait_for_timeout(300);await pg.fill('#nCoach','Test Coach')
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','lsu')
    await pg.click('#nMan [data-v="deep"]');await pg.click('#nGo');await pg.wait_for_timeout(500)
    await pg.evaluate("(()=>{const L=Hub.L;for(let i=0;i<8;i++)Season.advance(L);const r=L.s.rec[L.follow];r.w=Math.max(r.w,7);r.l=Math.min(r.l,1);for(const k in L.aisec)if(k!==L.follow)L.aisec[k]=8;Hub.go('week')})()")
    await pg.wait_for_timeout(400)
    res={}
    res['seat']=await pg.evaluate("(()=>{const e=document.querySelector('.seat');return e?e.innerText.slice(0,400):null})()")
    res['race']=await pg.evaluate("document.querySelectorAll('.seat .cy').length")
    res['watch']=await pg.evaluate("!!document.querySelector('.seat')&&/Schools watching/.test(document.querySelector('.seat').innerText)")
    el=await pg.query_selector('.seat')
    if el:await el.screenshot(path=SHOT+name+'_card.png')
    res['ovf']=await pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
    # carousel with an extension on the table
    ok=await pg.evaluate("""(()=>{const L=Hub.L;while(L.s.phase!=='done')Season.advance(L);if(!L.off)return 'no off';L.coach.sec=85;L.off.ext={yrs:6};L.off.step='carousel';L.off.finished=false;Hub.go('week');return true})()""")
    await pg.wait_for_timeout(400)
    res['extCard']=await pg.evaluate("/Contract extension offered/.test(document.body.innerText)")
    b1=await pg.query_selector('[data-act="ext"][data-id="1"]')
    if b1:
        await pg.screenshot(path=SHOT+name+'_ext.png');await b1.click();await pg.wait_for_timeout(300)
    res['signed']=await pg.evaluate("[Hub.L.coach.yrs,!!Hub.L.off.ext,Hub.L.off.extDone]")
    print(name,res,errs)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for k,(w,h) in SIZES.items():await run(b,k,w,h)
        await b.close()
asyncio.run(main())
