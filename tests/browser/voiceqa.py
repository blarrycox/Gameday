"""Recorded announcer: every play-by-play call, every school's stadium lines and every neutral site has a clip; a game
loads its clips and plays them (not the device voice); Settings → Announcer voice offers Broadcast (recorded) first and
switching to a device voice and back works. Every screen size.
Usage: python3 tests/browser/voiceqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SIZES_ALL={'duoC':(390,844),'small':(375,667),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860),'phL':(844,390)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
SPY="""(()=>{window.__clips=0;window.__dev=0;const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&this.buffer.duration>.25)window.__clips++;return st.apply(this,a)};
 if(window.speechSynthesis){const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{if(u.text.trim())window.__dev++;return sp(u)}}})()"""
async def allClips(pg):
    return await pg.evaluate("""async()=>{const ids=[...Field.callIds()];for(const t of FBS.teams)for(const x of ['-w','-td','-fd'])ids.push('pa/'+t.id+x);
      for(const v of Object.values(World.SITEV))ids.push('pa/site-'+v[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));ids.push('pa/gen-3d','pa/gen-fg');
      const miss=[];await Promise.all(ids.map(async id=>{const r=await fetch('voice/'+id+'.mp3',{method:'HEAD'});if(!r.ok)miss.push(id)}));return [ids.length,miss]}""")
async def run(b,name,w,h,first):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    got=[];pg.on('response',lambda r:got.append(r.status) if '/voice/' in r.url and r.request.method=='GET' else None)
    await pg.goto(BASE+'/index.html')
    await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))")
    await pg.reload();await pg.wait_for_timeout(800);await pg.evaluate(SPY)
    res={}
    if first:
        n,miss=await allClips(pg);res['clips']=n;res['missing']=miss[:5]
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    for _ in range(120):
        await pg.wait_for_timeout(150)
        for sel in ['#aDeep','#aXP','#aPunt','#aFG','#kickGo','#call button[data-p]','#aSnap','#call button[data-d]']:
            el=await pg.query_selector(sel)
            if el and await el.is_visible():
                try: await el.click(timeout=500)
                except Exception: pass
        if await pg.evaluate("window.__clips>=3"):break
    res['loaded']=sum(1 for s in got if s==200);res['bad']=sum(1 for s in got if s>=400)
    res['played']=await pg.evaluate("window.__clips");res['device']=await pg.evaluate("window.__dev")
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600)
    await pg.click('#mSet');await pg.wait_for_timeout(300)
    res['rec_default']=await pg.evaluate("document.getElementById('vSel').value==='@rec'")
    res['overflow']=await pg.evaluate("document.querySelector('#setDlg .sheet').scrollWidth>document.querySelector('#setDlg .sheet').clientWidth+1||document.documentElement.scrollWidth>innerWidth+1")
    await pg.screenshot(path=f'{OUT}/voice_{name}.png')
    opts=await pg.evaluate("[...document.querySelectorAll('#vSel option')].map(o=>o.value)")
    if len(opts)>1:
        await pg.select_option('#vSel',opts[1]);await pg.wait_for_timeout(200)
        res['dev_pick']=await pg.evaluate("SFX.vmode==='dev'&&localStorage.getItem('gd-vmode')==='dev'")
        await pg.select_option('#vSel','@rec');await pg.wait_for_timeout(200)
    res['back_rec']=await pg.evaluate("SFX.vmode==='rec'&&document.getElementById('vSel').value==='@rec'")
    ok=(not first or not res['missing']) and res['loaded']>=40 and res['bad']==0 and res['played']>=3 and res['device']==0 and res['rec_default'] and res['back_rec'] and res.get('dev_pick',True) and not res['overflow'] and not errs
    print(name,'OK' if ok else 'FAIL',res,errs[:3]);await pg.close();return ok
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--autoplay-policy=no-user-gesture-required']);r=[]
        for i,(k,v) in enumerate(SIZES.items()):r.append(await run(b,k,*v,i==0))
        await b.close()
    print('ALL OK' if all(r) else 'SOME FAILED')
asyncio.run(main())
