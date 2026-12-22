import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
"""Deeper football: flip, motion, hot routes, return wall, momentum meter, defense control. Screenshots in tests/out/deep_*.png"""
SIZES_ALL={'duoC':(390,844),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def to_call(pg):
  for i in range(200):
    await pg.wait_for_timeout(150)
    await pg.evaluate("document.querySelectorAll('.tip button,.tkz button,.moment button').forEach(b=>b.click())")
    if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
    if await pg.evaluate("!!document.getElementById('aXP')"):await pg.click('#aXP');continue
    if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'&&!!document.querySelector('#call button[data-p]')"):return True
    s=await pg.query_selector('#aSkip')
    if s and await s.is_visible():
      try:await s.click()
      except Exception:pass
  return False
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    for name,(w,h) in SIZES.items():
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<1000)
      await fonts(pg)
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))");await pg.reload();await pg.wait_for_timeout(1200)
      await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
      ok=await to_call(pg);out=[]
      # flip on the call sheet, then pick Mesh
      await pg.evaluate("document.querySelector('#call button[data-fl]').click()")
      out.append(await pg.evaluate("Field.flipped()"))
      await pg.evaluate("document.querySelector('#call button[data-p=\"mesh\"]').click()");await pg.wait_for_timeout(200)
      out.append(await pg.evaluate("Field.state.O.find(p=>p.pos==='SL').x<26"))  # flipped slot is on the left
      await pg.click('#pMot');await pg.wait_for_timeout(3600)
      out.append(await pg.evaluate("document.getElementById('mrd').textContent"))
      await pg.click('#pHot');await pg.wait_for_timeout(100)
      await pg.click('#hotBox button[data-hr="TE"]');await pg.click('#hotBox button[data-rt="go"]');await pg.wait_for_timeout(100)
      out.append(await pg.evaluate("Field.receivers().find(r=>r.pos==='TE')"))
      await pg.screenshot(path=f'{OUT}/deep_{name}_1pre.png')
      await pg.click('#aSnap');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{OUT}/deep_{name}_2live.png')
      # a punt return with the wall
      await pg.evaluate("(()=>{const g=CFB.g;Field.ret({kind:'punt',catchY:22,off:{t:g.T[0].t,home:false},def:{t:g.T[1].t,home:true},kr:{name:'Test Returner',num:9}})})()")
      await pg.wait_for_timeout(700);await pg.screenshot(path=f'{OUT}/deep_{name}_3ret.png')
      out.append(['retDir',await pg.evaluate("Field.retDir()")])
      await pg.wait_for_timeout(4000)
      # control a defender: linebacker, then drag on the field during the other team's snap
      await pg.evaluate("(()=>{const p=JSON.parse(localStorage.getItem('gd-pref'));p.dctl='LB';localStorage.setItem('gd-pref',JSON.stringify(p))})()")
      await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(900);await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
      got=False
      for i in range(300):
        await pg.wait_for_timeout(120)
        await pg.evaluate("document.querySelectorAll('.tip button,.tkz button,.moment button').forEach(b=>b.click())")
        if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
        if await pg.evaluate("!!document.getElementById('aXP')"):await pg.click('#aXP');continue
        if await pg.evaluate("Field.isCpu()&&Field.phase==='live'&&Field.ctlOn()"):got=True;break
        if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'"):
          await pg.evaluate("(()=>{const b=document.querySelector('#call button[data-p]');if(b)b.click()})()");await pg.wait_for_timeout(100)
          await pg.evaluate("(()=>{const b=document.getElementById('aCoach');if(b)b.click()})()")
      if got:
        box=await pg.query_selector('#cv');bb=await box.bounding_box()
        x0=await pg.evaluate("Field.state.ctl.x")
        await pg.mouse.move(bb['x']+bb['width']*.9,bb['y']+bb['height']*.4);await pg.mouse.down();await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/deep_{name}_4ctl.png');await pg.mouse.up()
        x1=await pg.evaluate("Field.state&&Field.state.ctl?Field.state.ctl.x:-1")
        out.append(['ctl moved',round(x0,1),round(x1,1)])
      out.append(['mom',await pg.evaluate("CFB.g.mo")])
      print(name,'reached',ok,out,'errors',errs)
      await pg.close()
    await b.close()
asyncio.run(main())
