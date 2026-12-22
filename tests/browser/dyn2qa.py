"""Deeper dynasty: injury report + rush back, a mid-season transfer request, roster mood/chemistry,
scouting trips, and the coordinator page (budget, contract ask). Usage: python3 tests/browser/dyn2qa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"d2_")
SIZES_ALL={'duoC':(390,844),'small':(375,667),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860),'phL':(844,390)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def click(pg,sel):
    await pg.evaluate("document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove())")
    el=await pg.query_selector(sel)
    if not el:return False
    await el.click(timeout=3000);await pg.wait_for_timeout(250);return True
async def overflow(pg):
    return await pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove()),50)")
    errs=[];bad=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('response',lambda r:bad.append(r.url) if r.status>=400 and 'localhost' in r.url else None)
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({look:'classic'}))")  # the old to-do list; phoneqa covers the texts
    await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mDyn');await pg.wait_for_timeout(300);await pg.fill('#nCoach','Test Coach')
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','lsu')
    await click(pg,'#nMan [data-v="deep"]');await pg.click('#nGo');await pg.wait_for_timeout(500)
    res={}
    await pg.evaluate("(()=>{const L=Hub.L;for(let i=0;i<3;i++)Season.advance(L)})()")
    # an injury you can rush back from, and one that's out for the year
    res['inj']=await pg.evaluate("""(()=>{const L=Hub.L,u=Dyn.lineup(L,L.follow),p=u.RB,q=u.WR1;p.inj=2;p.injT='Hamstring strain';q.inj=20;q.injT='Torn ACL';
      (L.s.inj=L.s.inj||[]).push({id:p.id,nm:Dyn.nm(p),g:p.g,w:2,t:p.injT,wk:L.s.week});Hub.go('week');return p.id})()""")
    await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_week.png',full_page=True)
    res['rushBtn']=await click(pg,f'[data-act="rush"][data-pid="{res["inj"]}"]')
    res['rushed']=await pg.evaluate(f"(()=>{{const p=Hub.L.ros[Hub.L.follow].find(x=>x.id==={res['inj']});return [p.inj,p.rush]}})()")
    # a backup asks to transfer
    res['ask']=await pg.evaluate("""(()=>{const L=Hub.L,st=new Set(Object.values(Dyn.lineup(L,L.follow)).map(p=>p.id)),p=L.ros[L.follow].filter(x=>!st.has(x.id)&&!x.inj).sort((a,b)=>b.o-a.o)[0];
      p.mor=25;L.s.ask={pid:p.id,nm:Dyn.nm(p),g:p.g,wk:L.s.week};Hub.go('week');return p.id})()""")
    await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_ask.png',full_page=True)
    res['askBtn']=await click(pg,'[data-act="ask"][data-v="promise"]')
    res['promised']=await pg.evaluate(f"(()=>{{const p=Hub.L.ros[Hub.L.follow].find(x=>x.id==={res['ask']});return !!p.pm&&Hub.L.s.ask.done}})()")
    res['ovf_week']=await overflow(pg)
    await pg.evaluate("Hub.go('roster')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_roster.png',full_page=True)
    res['mood']=await pg.evaluate("document.body.innerText.includes('Chemistry')&&document.querySelectorAll('table.rost th').length>0&&[...document.querySelectorAll('table.rost th')].some(t=>t.textContent==='Mood')")
    res['ovf_roster']=await overflow(pg)
    await pg.evaluate("Hub.go('depth')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_depth.png')
    # scouting
    await pg.evaluate("Hub.go('recruit')");await pg.wait_for_timeout(300)
    await click(pg,'#hBody [data-act="add"]:not([disabled])')
    rid=await pg.evaluate("Hub.L.rc.board[0]")
    for i in range(3):await click(pg,f'[data-act="scout"][data-id="{rid}"]')
    res['scout']=await pg.evaluate(f"(()=>{{const r=Hub.L.rc.pool.find(x=>x.id==='{rid}');return [Dyn.slv(r),Dyn.shownOvr(r),r.o,Dyn.scoutLeft(Hub.L)]}})()")
    await pg.screenshot(path=SHOT+name+'_recruit.png');res['ovf_rec']=await overflow(pg)
    # offseason staff page with a contract ask
    await pg.evaluate("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);L.off.step='staff';const S=Dyn.staffOf(L);for(const k of ['oc','dc'])if(!S[k])L.staff[k]=Dyn.coordCands(L,k)[0];const c=L.staff.oc;c.pay=Math.min(c.pay,Dyn.budget(L)-L.staff.dc.pay-150);L.off.asks=[{side:'oc',n:c.n,kind:'bid',from:'osu',pay:c.pay+100,yrs:3}];Hub.go('week')})()")
    await pg.wait_for_timeout(400);await pg.screenshot(path=SHOT+name+'_staff.png',full_page=True)
    await click(pg,'[data-act="staffok"]');res['blocked']=await pg.evaluate("Hub.L.off.step")
    await click(pg,'[data-act="sask"]');await click(pg,'[data-act="staffok"]');res['after']=await pg.evaluate("Hub.L.off.step")
    res['ovf_staff']=False
    await pg.evaluate("(()=>{Hub.L.off.step='staff';Hub.go('week')})()");await pg.wait_for_timeout(200);res['ovf_staff']=await overflow(pg)
    await pg.evaluate("Hub.go('career')");await pg.wait_for_timeout(300);await pg.screenshot(path=SHOT+name+'_career.png',full_page=True)
    print(name,res,'errors',errs,'404s',bad)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for k,(w,h) in SIZES.items():await run(b,k,w,h)
        await b.close()
asyncio.run(main())
