import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
"""Presentation: stadium looks + welcome card, animated players, voices (spied). Screenshots in tests/out/pres_*.png
   python3 tests/browser/presqa.py [sizes] [home teams]"""
SIZES_ALL={'ph':(375,812),'phL':(844,390),'duoC':(390,844),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
HOMES=(sys.argv[2].split(',') if len(sys.argv)>2 else ['tenn','bsu','ccu','lsu','emu','ku'])
SPY="""(()=>{window.__said=[];const os=SFX.speak;SFX.speak=(t,w,id)=>{if(SFX.vmode==='rec'&&id)__said.push('[clip '+id+'] '+t);return os(t,w,id)};if(window.speechSynthesis){const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{if(u&&u.text.trim())__said.push(u.text);try{o(u)}catch(e){}}}})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    for name,(w,h) in SIZES.items():
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<1000)
      await fonts(pg)
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))");await pg.reload();await pg.wait_for_timeout(900)
      await pg.evaluate(SPY)
      for hm in HOMES:
        aw='ala' if hm!='ala' else 'uga'
        await pg.evaluate(f"(()=>{{const T=id=>CFB.TEAMS.find(t=>t.id===id);App.startGame({{A:T('{aw}'),H:T('{hm}'),user:1,qlen:3,diff:2}})}})()")
        await pg.wait_for_timeout(900)
        card=await pg.evaluate("(()=>{const v=document.querySelector('.venue');return v?v.innerText.replace(/\\n/g,' | '):null})()")
        await pg.screenshot(path=f'{OUT}/pres_{name}_{hm}_0welcome.png')
        await pg.wait_for_timeout(3600)
        # wait for the user's call sheet or kickoff, then snap a play and catch players mid-run
        for i in range(120):
          await pg.wait_for_timeout(120)
          await pg.evaluate("document.querySelectorAll('.tip button,.moment button').forEach(b=>b.click())")
          if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'&&!!document.querySelector('#call button[data-p]')"):break
          await pg.evaluate("(()=>{for(const id of ['aSkip','aDeep','aXP','aCoach']){const b=document.getElementById(id);if(b&&b.offsetParent){b.click();return}}})()")
        await pg.evaluate("(()=>{const b=document.querySelector('#call button[data-p=\"oz\"]')||document.querySelector('#call button[data-p]');b&&b.click()})()")
        await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const b=document.getElementById('aSnap');b&&b.click()})()")
        await pg.wait_for_timeout(1300);await pg.screenshot(path=f'{OUT}/pres_{name}_{hm}_1live.png')
        await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/pres_{name}_{hm}_2after.png')
        print(name,hm,'card:',card)
        await pg.evaluate("document.getElementById('quit')&&document.getElementById('quit').click()");await pg.wait_for_timeout(300)
      print(name,'said:',(await pg.evaluate("__said"))[:12])
      print(name,'errors:',errs)
      await pg.close()
    await b.close()
asyncio.run(main())
