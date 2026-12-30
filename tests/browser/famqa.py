"""The defense learns the plays you repeat: the play card warns you, other plays stay fresh, and a new game starts clean.
Also: no blank boxes in the play sheet and no empty bottom half on the menu, every size, both looks. Pictures in tests/out/fam_*.png"""
import sys
from common import *
SZ={'phone':(390,844),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
READY="!!document.querySelector('#call [data-p=\"iz\"]')"
async def to_call(pg):
    for i in range(120):
        if await pg.evaluate(READY):
            await pg.evaluate("document.querySelectorAll('.tip').forEach(e=>e.remove())");return True
        await pg.evaluate("()=>{const k=document.querySelector('#aSkip');if(k)k.click();for(const s of ['#stage .venue','.tip button','#stage .ctoss button','#aDeep','#aXP','#aSafe','#fYes'])for(const e of document.querySelectorAll(s))e.click();document.querySelectorAll('.tip').forEach(e=>e.remove())}")
        await pg.wait_for_timeout(200)
    return False
async def one(b,n,look):
    w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();await fonts(pg);errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,pen:false}))",look);await pg.reload();await pg.wait_for_timeout(1200)
    gap=await pg.evaluate("()=>{const m=document.querySelector('.modes').getBoundingClientRect(),f=document.querySelector('.mfoot').getBoundingClientRect();return Math.round((f.top-m.bottom)/innerHeight*100)}")
    if gap>12:bad.append(f'menu leaves {gap}% of the page empty')
    await pg.screenshot(path=f'{OUT}/fam_{n}_{look}_menu.png')
    start="()=>{App.startGame({A:FBS.byId.lsu,H:FBS.byId.uga,user:0,qlen:600,diff:2})}"
    await pg.evaluate(start)
    if not await to_call(pg):bad.append('never got to call a play')
    holes=await pg.evaluate("()=>[...document.querySelectorAll('#call .pb')].map(g=>Math.round(g.getBoundingClientRect().right-g.lastElementChild.getBoundingClientRect().right)).filter(x=>x>3).length")
    if holes:bad.append(f'{holes} play groups with blank boxes')
    if await pg.evaluate("document.querySelectorAll('#call .fam').length"):bad.append('warning shown before any play')
    for i in range(3):
        if not await to_call(pg):bad.append('stuck between plays');break
        await pg.evaluate("document.querySelector('#call [data-p=\"iz\"]').click()");await pg.wait_for_timeout(120);await pg.evaluate("Field.snap()")
        for j in range(60):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("Field.phase!=='live'"):break
        await pg.wait_for_timeout(900)
    await to_call(pg)
    r=await pg.evaluate("()=>({iz:Field.famOf('iz'),sl:Field.famOf('slants'),txt:[...document.querySelectorAll('#call .fam')].map(e=>e.closest('button').dataset.p+': '+e.textContent)})")
    if r['iz']<.6 or r['sl']!=0 or len(r['txt'])!=1:bad.append(f'memory looks wrong: {r}')
    await pg.evaluate("document.querySelector('#call [data-p=\"iz\"]').scrollIntoView({block:'center'})");await pg.screenshot(path=f'{OUT}/fam_{n}_{look}_sheet.png')
    await pg.evaluate("document.querySelector('#call [data-p=\"iz\"]').click()");await pg.wait_for_timeout(250)
    if not await pg.evaluate("!!document.querySelector('#call .famw')"):bad.append('no warning after picking the play')
    await pg.screenshot(path=f'{OUT}/fam_{n}_{look}_pick.png')
    await pg.evaluate(start)
    if await pg.evaluate("Field.famOf('iz')"):bad.append('a new game remembers the last one')
    print(n,look,'ok' if not bad and not errs else bad+errs,f'menu gap {gap}%',flush=True);await c.close();return bad+errs
async def main():
    only=sys.argv[1].split(',') if len(sys.argv)>1 else list(SZ);fails=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for n in only:
            for look in ['drive','classic']:fails+=await one(b,n,look)
        await b.close()
    print('famqa','FAILED' if fails else 'passed');sys.exit(1 if fails else 0)
asyncio.run(main())
