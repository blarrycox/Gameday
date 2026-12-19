# Offline play: load once online, wait for the offline helper (sw.js) to save the game and all announcer clips,
# then cut the connection, reload, check Settings says "ready", start a game and play snaps with no errors.
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,time,json
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
    pg=await ctx.new_page();await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,pr:false,tips:{call:1,pocket:1,run:1,def:1,kick:1}}))")
    await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    tot=len(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','voice','files.json')))['files'])
    t0=time.time();n=0
    while time.time()-t0<120:
      n=await pg.evaluate("(async()=>{const k=(await caches.keys()).find(k=>k.startsWith('gameday-voice-')&&k!=='gameday-voice-extra');return k?(await (await caches.open(k)).keys()).length:0})()")
      if n>=tot:break
      await pg.wait_for_timeout(1000)
    print('voices saved',n,'of',tot,int(time.time()-t0),'s')
    print('caches',await pg.evaluate("caches.keys()"))
    await ctx.set_offline(True)
    await pg.reload();await pg.wait_for_timeout(1500)
    print('offline load: menu shown',await pg.evaluate("!!document.getElementById('mEx')&&getComputedStyle(document.getElementById('mEx')).display!=='none'"),'version',await pg.evaluate("window.GAMEDAY_VERSION"))
    await pg.evaluate("document.getElementById('mSet')&&document.getElementById('mSet').click()")
    await pg.wait_for_timeout(800)
    print('settings:',await pg.evaluate("(document.getElementById('offl')||{}).textContent"))
    await pg.evaluate("(()=>{const b=document.getElementById('setClose');b&&b.click()})()")
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start');t0=time.time();snaps=0
    clip=await pg.evaluate("fetch('voice/pbp/snap0.mp3').then(r=>r.ok&&r.headers.get('content-type')).catch(e=>'ERR '+e)")
    print('clip from saved copy:',clip)
    while time.time()-t0<60 and snaps<4:
      await pg.wait_for_timeout(250)
      for sel in ['#aDeep','#aXP']:
        el=await pg.query_selector(sel)
        if el:
          try: await el.click(timeout=800)
          except Exception: pass
      if await pg.evaluate("!!document.querySelector('#call button[data-d]')"):
        try: await pg.click('#call button[data-d]',timeout=800)
        except Exception: pass
      if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')"):
        try:
          await pg.click('#call button[data-p=iz]',timeout=800);await pg.wait_for_timeout(150);await pg.click('#aCoach',timeout=800);snaps+=1
        except Exception: pass
    print('offline snaps',snaps,'plays logged',await pg.evaluate("CFB.g.log.length"))
    await pg.screenshot(path=f'{OUT}/offline.png')
    print('errors',errs)
    await b.close()
asyncio.run(main())
