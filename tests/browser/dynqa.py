import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,sys
from common import *
SHOT=os.path.join(OUT,"d_")
SZ=[(390,844,"ph"),(1440,860,"lt")]
async def safe(pg,sel):
    await pg.evaluate("document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove())")
    el=await pg.query_selector(sel)
    if el:
        try: await el.click(timeout=3000)
        except Exception: return False
        await pg.wait_for_timeout(250);return True
    return False
async def run(b,w,h,name,full):
    pg=await b.new_page(viewport={'width':w,'height':h})
    await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(1000)
    await pg.screenshot(path=SHOT+name+'_menu.png')
    await safe(pg,'#mHow');await pg.screenshot(path=SHOT+name+'_how.png');await safe(pg,'#howClose')
    await safe(pg,'#mEx');await safe(pg,'#segD [data-v="3"]');await safe(pg,'#start');await pg.wait_for_timeout(1200)
    for i in range(12):
        for sel in ['#aXP','#aDeep','#aDrive','#call button[data-p]','#aSkip']:
            if await safe(pg,sel): break
        await pg.wait_for_timeout(200)
    await pg.screenshot(path=SHOT+name+'_exh.png');await safe(pg,'#quit');await pg.wait_for_timeout(300)
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(800)
    await pg.click('#mDyn');await pg.wait_for_timeout(400)
    await pg.fill('#nCoach','Blaise Cox')
    await pg.screenshot(path=SHOT+name+'_new.png',full_page=True)
    await pg.click('#nStart [data-v="small"]');await pg.wait_for_timeout(200);await pg.screenshot(path=SHOT+name+'_new_small.png',full_page=True)
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','lsu')
    await safe(pg,'#nMan [data-v="deep"]');await pg.click('#nGo');await pg.wait_for_timeout(600)
    await pg.screenshot(path=SHOT+name+'_week1.png')
    await pg.evaluate("Hub.go('recruit')");await pg.wait_for_timeout(300)
    for i in range(5):
        await safe(pg,'#hBody [data-act="add"]:not([disabled])')
    await safe(pg,'#hBody [data-act="visit"]')
    for i in range(6): await safe(pg,'#hBody .dq [data-act="hr"][data-d="5"]')
    await pg.screenshot(path=SHOT+name+'_recruit.png')
    await pg.screenshot(path=SHOT+name+'_recruit_full.png',full_page=False)
    await pg.evaluate("Hub.go('roster')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_roster.png')
    await pg.evaluate("Hub.go('depth')");await pg.wait_for_timeout(300)
    opts=await pg.eval_on_selector('select[data-slot="QB"]','s=>[...s.options].map(o=>o.value)')
    await pg.select_option('select[data-slot="QB"]',opts[-1]);await pg.wait_for_timeout(300)
    await pg.screenshot(path=SHOT+name+'_depth.png')
    qb=await pg.evaluate('(()=>{const L=Hub.L;return [Dyn.lineup(L,L.follow).QB.id, L.depth.QB]})()');print('depth QB set',qb,opts[-1])
    await pg.evaluate("Hub.go('week')");await pg.wait_for_timeout(200)
    await adv(pg);await adv(pg)
    await pg.screenshot(path=SHOT+name+'_week3.png',full_page=False)
    await pg.click('#hToPost');await pg.wait_for_timeout(900)
    for i in range(8):
        if not await adv(pg): break
        await pg.wait_for_timeout(300)
    await pg.screenshot(path=SHOT+name+'_awards.png')
    await safe(pg,'[data-act="heis"]');await pg.screenshot(path=SHOT+name+'_heis.png')
    await pg.click('[data-act="ostep"]');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_carousel.png')
    if not await safe(pg,'[data-act="stay"]'): await safe(pg,'[data-act="take"]')
    await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_staff.png')
    for i in range(2):  # a coordinator whose contract is up, or who has another offer, needs an answer first
        if not await safe(pg,'[data-act="sask"]:not([disabled])'): await safe(pg,'[data-act="sno"]')
    for side in ['oc','dc']:
        if await pg.evaluate(f'!Hub.L.staff.{side}'): await safe(pg,f'[data-act="hire"][data-side="{side}"]:not([disabled])')
    await safe(pg,'[data-act="staffok"]');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_retain.png')
    await safe(pg,'[data-act="meet"][data-k="promise"]');await safe(pg,'[data-act="retainok"]');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_portal.png')
    for i in range(3): await safe(pg,'[data-act="poff"]:not([disabled])')
    await pg.screenshot(path=SHOT+name+'_portal2.png')
    pc=await pg.query_selector('#hBody .offer [data-act="pcard"]')
    if pc: await pc.click();await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_pcard_portal.png');await pg.click('#pDlg [data-x]')
    await safe(pg,'[data-act="sign"]');await pg.wait_for_timeout(400);await pg.screenshot(path=SHOT+name+'_signing.png')
    await pg.evaluate("Hub.go('roster')");await pg.wait_for_timeout(300)
    await pg.click('#hBody .rost [data-act="pcard"]');await pg.wait_for_timeout(200);await pg.evaluate("document.querySelector('#pDlg .sheet').scrollTop=400");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_pcard.png');await pg.click('#pDlg [data-x]')
    await pg.evaluate("Hub.go('career')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_career.png')
    await pg.evaluate("Hub.go('awards')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_awards_tab.png')
    await pg.evaluate("Hub.go('records')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_records.png')
    await pg.evaluate("Hub.go('news')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_news.png')
    await pg.evaluate("Hub.go('week')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_weektop.png')
    await pg.evaluate("Hub.go('top25')");await pg.wait_for_timeout(200);await safe(pg,'[data-act="poll"][data-v="cfp"]');await pg.screenshot(path=SHOT+name+'_cfp.png')
    await pg.evaluate("Hub.go('tstats')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_tstats.png')
    await pg.evaluate("Hub.go('lead')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_lead.png')
    await pg.evaluate("Hub.go('week')");await pg.wait_for_timeout(200)
    await pg.screenshot(path=SHOT+name+'_signing2.png')
    await safe(pg,'[data-act="todraft"]');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_draft.png')
    await safe(pg,'#hSaves');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_saves.png');await safe(pg,'#savesClose')
    # a slow computer can swallow one of the clicks above: walk the remaining steps, and say where it stuck if it truly can't get there
    for i in range(12):
        if await pg.query_selector('#hBody [data-act="newyr"]'):break
        did=await pg.evaluate("(()=>{for(const a of ['sask','sno',...(Hub.L.staff.oc&&Hub.L.staff.dc?[]:['hire']),'staffok','retainok','sign','todraft']){const e=document.querySelector(`#hBody [data-act=\"${a}\"]:not([disabled])`);if(e){e.click();return a}}return 'none: '+[...document.querySelectorAll('#hBody [data-act]')].slice(0,12).map(e=>e.dataset.act+(e.disabled?'(off)':'')).join(' ')})()")
        print(name,'extra offseason step:',did);await pg.wait_for_timeout(500)
    await pg.click('[data-act="newyr"]');await pg.wait_for_timeout(600);await pg.screenshot(path=SHOT+name+'_year2.png')
    if full:
        # play a game start + quit in dynasty
        if await safe(pg,'#hPlay'):
            await pg.wait_for_timeout(300);await safe(pg,'#tkGo')
            await pg.wait_for_timeout(1500)
            for i in range(25):
                for sel in ['#aXP','#aDeep','#aDrive','#call button[data-p]','#aSkip']:
                    if await safe(pg,sel): break
                await pg.wait_for_timeout(250)
            await pg.screenshot(path=SHOT+name+'_ingame.png');await safe(pg,'#quit')
        # second year: sim whole offseason path
        await pg.click('#hToPost');await pg.wait_for_timeout(900)
        for i in range(8):
            if not await adv(pg): break
        await safe(pg,'[data-act="osim"]');await pg.wait_for_timeout(500);await pg.screenshot(path=SHOT+name+'_osim.png')
        await safe(pg,'[data-act="todraft"]');await safe(pg,'[data-act="newyr"]')
    await pg.evaluate("Hub.go('career')");await pg.wait_for_timeout(200);await safe(pg,'[data-act="retire"]');await safe(pg,'[data-act="retire"]');await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_retired.png')
    await pg.evaluate("Hub.go('records')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_records2.png',full_page=False)
    await pg.reload();await pg.wait_for_timeout(800);await pg.click('#mDyn');await pg.wait_for_timeout(600);await pg.screenshot(path=SHOT+name+'_resume.png')
    info=await pg.evaluate('(()=>{const L=Hub.L;return [L.mode,L.year,L.follow,L.coach.name,L.coach.hist.length,localStorage.getItem("gameday-saves-v1").length]})()')
    print(name,'errors:',errs,info)
    await pg.close()
async def adv(pg):
  for sel in ['#hSim','#hNext']:
    el=await pg.query_selector(sel)
    if el and await el.is_visible():
      await el.click();await pg.wait_for_timeout(400);return True
  return False
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    for (w,h,n) in SZ: await run(b,w,h,n,True)
    await b.close()
asyncio.run(main())
