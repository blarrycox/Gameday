import asyncio, random, sys, time, json
exec(open('/tmp/pw3.py').read().split('SIZES=')[0])
from playwright.async_api import async_playwright
OUT='/tmp/qa/'
NANCHK="""(()=>{const s=Field.state;if(!s)return 'ok';for(const p of s.O.concat(s.D))if(!isFinite(p.x)||!isFinite(p.y))return 'NaN '+p.pos+' '+s.play?.id;if(s.ball&&s.ball.state==='air'&&!isFinite(s.ball.x))return 'NaN ball';return 'ok'})()"""
async def safe(pg,sel):
    try: await pg.click(sel,timeout=1500)
    except Exception: pass
async def newpage(b,w,h,touch=False):
    pg=await b.new_page(viewport={'width':w,'height':h},has_touch=touch)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=FONTCSS))
    await pg.route('http://fonts.local/**',lambda r:r.fulfill(status=200,content_type='font/woff2',body=open('/tmp/fonts/node_modules/@fontsource/'+r.request.url.split('fonts.local/')[1],'rb').read()))
    pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    pg.on('console',lambda m: pg.errs.append('console:'+m.text) if m.type=='error' and '404' not in m.text else None)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(1000)
    return pg
async def play(pg,name,maxsnaps,shots=True,qlen=None,side=None):
    seen=set();issues=[];snaps=0;t0=time.time()
    async def shot(tag):
        if shots and tag not in seen:
            seen.add(tag);await pg.screenshot(path=f'{OUT}{name}_{tag}.png')
    await pg.click('#mEx');await pg.wait_for_timeout(300)
    if side is not None: await pg.click(f'#segSide button[data-v="{side}"]')
    if qlen: await pg.click(f'#segQ button[data-v="{qlen}"]')
    await shot('setup')
    await pg.click('#start')
    last_change=time.time();lastsig=None
    while snaps<maxsnaps and time.time()-t0<400:
        await pg.wait_for_timeout(200)
        r=await pg.evaluate(NANCHK)
        if r!='ok':issues.append(r)
        over=await pg.evaluate('CFB.g.over')
        if over:
            await pg.wait_for_timeout(600);await shot('final');break
        sig=await pg.evaluate('CFB.g.log.length+":"+(Field.phase||"")+":"+(Field.state?Field.state.t.toFixed(1):"")')
        if sig!=lastsig:lastsig=sig;last_change=time.time()
        elif time.time()-last_change>20:issues.append('STUCK '+sig);break
        if await pg.evaluate("!!document.querySelector('.kick')"):
            await shot('kick');await pg.wait_for_timeout(random.randint(200,1500));
            k=await pg.query_selector('#kGo')
            await safe(pg,'#kGo')
            continue
        if await pg.evaluate("!!document.querySelector('#call [data-d]')"):
            await shot('defense')
            if random.random()<.3:
                try:
                    bs=await pg.query_selector_all('#call [data-d]');await random.choice(bs).click(timeout=2000)
                except Exception as e: pass
            sk=await pg.query_selector('#aSkip')
            try:
                if sk and random.random()<.5: await sk.click(timeout=2000)
            except Exception: pass
            continue
        ph=await pg.evaluate('Field.phase')
        if ph=='pre' and await pg.evaluate("!!document.querySelector('#call .pb [data-p]')"):
            await shot('call')
            sp=await pg.query_selector_all('#call [data-s]')
            if sp and random.random()<.5:
                try: await random.choice(sp).click(timeout=2000)
                except Exception: pass
                continue
            bs=await pg.query_selector_all('#call button[data-p]');await random.choice(bs).click()
            await pg.wait_for_timeout(250);await shot('presnap')
            await safe(pg,'#aSnap');snaps+=1
            await pg.wait_for_timeout(random.randint(400,2600))
            ph=await pg.evaluate('Field.phase')
            if ph=='live':
                k=await pg.evaluate('Field.state.play.k')
                car=await pg.evaluate('!!Field.state.carrier')
                if k=='pass' and not car:
                    await shot('pocket')
                    x=random.random()
                    if x<.65: await pg.keyboard.press(('Shift+' if random.random()<.3 else '')+str(random.randint(1,5)))
                    elif x<.8: await safe(pg,'#aScr')
                    elif x<.9: await safe(pg,'#aAway')
                for i in range(12):
                    await pg.wait_for_timeout(250)
                    if await pg.evaluate('Field.phase')!='live':break
                    if await pg.evaluate('!!(Field.state&&Field.state.carrier)'):
                        await shot('run')
                        y=random.random()
                        if y<.2: await safe(pg,'#aJuke')
                        elif y<.35: await safe(pg,'#aSpin')
                        elif y<.6: await pg.keyboard.down(random.choice(['ArrowLeft','ArrowRight']));await pg.wait_for_timeout(300);await pg.keyboard.up('ArrowLeft');await pg.keyboard.up('ArrowRight')
                if await pg.evaluate("Field.phase==='dead'"): await shot('dead')
            continue
        sk=await pg.query_selector('#aSkip')
        try:
            if sk and await sk.is_visible() and random.random()<.3: await sk.click(timeout=2000)
        except Exception: pass
    tabs=await pg.query_selector('#tBox')
    if tabs and await tabs.is_visible():
        await tabs.click();await pg.wait_for_timeout(200);await shot('boxscore')
    g=await pg.evaluate('({s:CFB.g.T.map(t=>t.pts),q:CFB.g.q,over:CFB.g.over,ot:CFB.g.ot})')
    return snaps,issues+pg.errs,g
async def main():
  mode=sys.argv[1]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    if mode=='sizes':
      for name,(w,h) in {'iphone':(390,844),'small':(375,667),'duo':(860,900),'ipadP':(820,1180),'ipadL':(1180,820),'laptop':(1440,860),'phoneL':(844,390)}.items():
        pg=await newpage(b,w,h);await pg.screenshot(path=f'{OUT}{name}_menu.png')
        r=await play(pg,name,5)
        print(name,r);await pg.close()
    elif mode=='full':
      for i in range(int(sys.argv[2])):
        pg=await newpage(b,390,844)
        r=await play(pg,f'full{i}',999,shots=(i==0),qlen=300,side=random.choice([0,1]))
        print('full',i,r);await pg.close()
    elif mode=='watch':
      pg=await newpage(b,1440,860);await pg.click('#mEx');await pg.click('#segSide button[data-v="-1"]');await pg.click('#start')
      await pg.wait_for_timeout(2500);await pg.screenshot(path=OUT+'watch_mid.png')
      await pg.click('#aSkip');await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'watch_final.png')
      print('watch',await pg.evaluate('({s:CFB.g.T.map(t=>t.pts),over:CFB.g.over})'),pg.errs)
    await b.close()
asyncio.run(main())
