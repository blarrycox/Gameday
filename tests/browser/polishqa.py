import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
"""Phone polish, battery and sound. python3 tests/browser/polishqa.py [sizes, comma separated] [drive|classic]
   Sub-tabs wrap, the exhibition start buttons are on screen at once, buttons are big enough to tap, the field stops drawing when you can't
   see it, sound stops when you leave the app, Reduce Motion, the save warnings. Shots: tests/out/pol_*.png. Ends with 'issues []'."""
SZ={'iphone':(390,844),'small':(360,640),'duo':(466,678),'duoopen':(932,678),'ipad':(820,1180),'land':(844,390),'laptop':(1440,860)}
want=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else list(SZ)
looks=[sys.argv[2]] if len(sys.argv)>2 else ['drive','classic']
bad=[]
TAP="""(root)=>[...document.querySelectorAll(root+' button,'+root+' .lnk')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&e.matches('.back,.cchips button,.dlg .sh button,.setr .seg2 button,.avo button,.sh .lnk,.df button')&&r.height<43.5}).map(e=>(e.textContent.trim().slice(0,20)||e.className)+' '+Math.round(e.getBoundingClientRect().height))"""
WIDE="document.documentElement.scrollWidth-innerWidth"
RUN="new Promise(r=>setTimeout(()=>r(Field._run()),120))"
async def one(b,sz,look):
  w,h=SZ[sz];tag=f'{sz}/{look}'
  def ck(n,ok,x=''):
    if not ok:bad.append(f'{tag} {n} {x}')
  ctx=await b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,service_workers='block')
  await ctx.add_init_script("try{localStorage.getItem('gd-pref')||localStorage.setItem('gd-pref',JSON.stringify({look:'%s'}))}catch(e){}"%look)
  pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));await fonts(pg)
  await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600)
  ck('look',await pg.evaluate("document.body.classList.contains('lkd')")==(look=='drive'))
  ck('field asleep on the menu',not await pg.evaluate(RUN))
  await pg.evaluate("App.show('setup')");await pg.wait_for_timeout(500)
  bot=await pg.evaluate("Math.max(...['start','startQ'].map(i=>document.getElementById(i).getBoundingClientRect().bottom))")
  ck('start buttons on screen',bot<=h,f'{round(bot)} of {h}');ck('setup width',await pg.evaluate(WIDE)<=0);ck('setup taps',not(t:=await pg.evaluate(TAP,'#setup')),t)
  await pg.screenshot(path=f'{OUT}/pol_setup_{sz}_{look}.png')
  await pg.evaluate("document.getElementById('mSet').click()");await pg.wait_for_timeout(250);ck('settings taps',not(t:=await pg.evaluate(TAP,'#setDlg')),t);await pg.evaluate("document.getElementById('setDlg').hidden=true")
  await pg.evaluate("""()=>{const L=Season.newLeague({follow:'lsu',mode:'dynasty'});L.s.week=5;Store.save('s1',L);Store.save('auto',L)}""")
  await pg.evaluate("document.getElementById('mDyn').click()");await pg.wait_for_timeout(700)
  for g in range(9):
    if not await pg.evaluate("(()=>{const m=document.querySelector('.moment button');if(m){m.click();return 1}return 0})()"):break
    await pg.wait_for_timeout(250)
  ck('hub open',await pg.evaluate("!document.getElementById('hub').hidden"));ck('field asleep on the hub',not await pg.evaluate(RUN))
  tabs=await pg.evaluate("[...document.querySelectorAll('.htabs button')].length")
  for i in range(tabs):
    await pg.evaluate(f"document.querySelectorAll('.htabs button')[{i}].click()");await pg.wait_for_timeout(180)
    o=await pg.evaluate("(()=>{const e=document.querySelector('.subtabs');if(!e)return null;const R=[...e.children].map(b=>b.getBoundingClientRect());return [e.scrollWidth-e.clientWidth,Math.max(...R.map(r=>r.right)),R.length]})()")
    if o:
      ck(f'subtabs {i} fit',o[0]<=1 and o[1]<=w,o)
      if o[2]>3 and look=='drive' and sz in('iphone','small'):await pg.screenshot(path=f'{OUT}/pol_tabs{i}_{sz}.png')
    ck(f'hub {i} width',await pg.evaluate(WIDE)<=0);ck(f'hub {i} taps',not(t:=await pg.evaluate(TAP,'#hub')),t)
  # save warnings
  await pg.evaluate("""()=>{const c=Store.conflicts;Object.defineProperty(Store,'damaged',{get:()=>true,configurable:true});Store.conflicts=()=>[{k:'s1',name:'Slot 1',local:{label:'Dynasty · LSU · 2026 · Week 5 · 4-1',at:Date.now()},cloud:{label:'Dynasty · LSU · 2026 · Week 7 · 6-1',at:Date.now()-9e6}}];document.getElementById('hSaves').click()}""")
  await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/pol_saves_{sz}_{look}.png')
  ck('warning buttons',await pg.evaluate("[...document.querySelectorAll('#slotList .sync.bad button')].filter(b=>b.getBoundingClientRect().height>=40).length")==4)
  ck('saves fits',await pg.evaluate("(()=>{const e=document.getElementById('slotList');return e.scrollWidth-e.clientWidth})()")<=1);ck('saves taps',not(t:=await pg.evaluate(TAP,'#savesDlg')),t)
  await pg.evaluate("document.getElementById('savesDlg').hidden=true;App.show('setup')")
  # a game: draws, sound on; leaving the app stops both
  await pg.evaluate("document.getElementById('start').click()");await pg.wait_for_timeout(900)
  ck('field runs in a game',await pg.evaluate(RUN))
  await pg.evaluate("SFX.unlock()");await pg.wait_for_timeout(300)
  st0=await pg.evaluate("SFX._state()")
  await pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));SFX.crowd(1);SFX.hit(1)");await pg.wait_for_timeout(300);ck('sound stops when hidden',await pg.evaluate("SFX._state()")=='suspended',st0)
  await pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");await pg.wait_for_timeout(300);ck('sound comes back',await pg.evaluate("SFX._state()")==st0,st0)
  await pg.evaluate("Field.sleep(true)");ck('asleep under Quick Call',not await pg.evaluate(RUN))
  await pg.evaluate("Field.sleep(false)");ck('wakes at once',await pg.evaluate("Field._run()"))
  await pg.emulate_media(reduced_motion='reduce');ck('Reduce Motion draws on',await pg.evaluate("(Field.fxTest('#461d7c'),new Promise(r=>setTimeout(()=>r(Field._run()),200)))"));await pg.emulate_media(reduced_motion='no-preference')
  await pg.evaluate("document.getElementById('quit').click()");await pg.wait_for_timeout(300);ck('stops after quitting',not await pg.evaluate(RUN))
  ck('errors',not errs,errs);await ctx.close();print(tag,'done',flush=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'],**CHROME)
    J=[(s,l) for s in want for l in looks]
    for i in range(0,len(J),3):await asyncio.gather(*[one(b,*j) for j in J[i:i+3]])
    await b.close()
  print('issues',bad);sys.exit(1 if bad else 0)
asyncio.run(main())
