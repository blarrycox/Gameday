"""0.23: kicks on the field (field goal, punt, block, a flag for jumping early), accept or decline, "they're sitting on it", halftime adjustments,
in both looks, field and Quick Call, on every screen size.  python3 coachqa.py [size ...]   ends with "problems 0" """
import sys
from common import *
SZ={'phone':(393,852),'small':(360,640),'land':(852,393),'duoF':(466,678),'duoO':(985,704),'ipad':(820,1180),'laptop':(1440,900)}
J=r"""()=>{const bad=[],W=innerWidth;if(document.documentElement.scrollWidth>W+1)bad.push('page scrolls sideways');
 for(const e of document.querySelectorAll('.kf button,.kf span,.kf b,.fask button,.fask small,.hadj button,.hadj small,.sitb,#acts button')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>W+1)bad.push('off the side: '+e.textContent.trim().slice(0,30));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')bad.push('text cut: '+e.textContent.trim().slice(0,30))}
 const k=document.querySelector('#kGo');if(k){const r=k.getBoundingClientRect();if(r.bottom>innerHeight+1||r.height<44)bad.push('kick button off screen or small '+Math.round(r.bottom)+'/'+innerHeight)}return bad}"""
async def one(b,n,look):
    w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h},has_touch=w<1200);pg=await c.new_page();bad=[];tag=f'{n} {look}'
    pg.on('pageerror',lambda e:bad.append('error '+str(e)));await fonts(pg);ev=pg.evaluate
    await pg.goto(BASE);await pg.wait_for_timeout(500)
    async def fit(what):
        for x in await ev(J):bad.append(f'{what}: {x}')
    async def shot(k):await pg.screenshot(path=f'{OUT}/coach_{n}_{look}_{k}.png')
    async def sit(js):await ev("s=>{const g=CFB.g;Object.assign(g,{kick:false,conv:false,pendRet:null,pend:null,c4x:null,c4s:null,q:2,clock:200,half:false,flag:null});(new Function('g',s))(g);App._next()}",js);await pg.wait_for_timeout(350)
    last=lambda:ev("CFB.g.log.slice(-6).map(l=>l.text).join(' | ')")
    await ev(f"()=>{{App.setLook('{look}');App.pref.tips=new Proxy({{}},{{get:()=>1}});App.startGame({{A:FBS.byId.lsu,H:FBS.byId.uga,user:1,qlen:300,diff:1}})}}");await pg.wait_for_timeout(500)
    await ev("document.querySelectorAll('.venue,.ctoss,.tip').forEach(e=>e.remove())")
    # field goal
    await sit("g.poss=1;g.ball=85;g.down=4;g.togo=6;g.wind={mph:9,dir:1}");await pg.click('#call [data-s=fg]');await pg.wait_for_timeout(500);await fit('field goal');await shot('fg')
    n0=await ev("CFB.g.log.length");await ev("Kick.live.aimTo(-Kick.live.s.drift)");await pg.click('#kGo')
    await pg.wait_for_function("!Kick.live||Kick.live.s.p>.9",timeout=9000);await pg.click('#kGo');await pg.wait_for_function("!Kick.live",timeout=9000);await pg.wait_for_timeout(200)
    if 'field goal' not in await last():bad.append('no field goal in the log')
    if await ev("!!document.querySelector('.kick')"):bad.append('kick stayed on screen')
    # punt at the corner, by dragging
    await sit("g.poss=1;g.ball=52;g.down=4;g.togo=9;g.wind={mph:0,dir:1}");await pg.click('#call [data-s=punt]');await pg.wait_for_timeout(400)
    q=await ev("(()=>{const r=document.querySelector('.kf canvas').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.5,r.width]})()");await pg.mouse.move(q[0],q[1]);await pg.mouse.down();await pg.mouse.move(q[0]+q[2]*.3,q[1],steps=4);await pg.mouse.up()
    if await ev("Kick.live.s.aim")<4:bad.append('dragging did not aim')
    await ev("Kick.live.aimTo(44)");await pg.wait_for_timeout(100);await fit('punt');await shot('punt');await pg.keyboard.press('Enter');await pg.wait_for_function("!Kick.live||Kick.live.s.p>.5",timeout=9000);await pg.keyboard.press('Enter')
    await pg.wait_for_function("!Kick.live",timeout=9000);await pg.wait_for_timeout(150)
    if 'punt' not in await last():bad.append('no punt in the log')
    # their field goal: early, then a good jump
    for early in (True,False):
        await sit("g.poss=0;g.ball=75;g.down=4;g.togo=8;const k=[g.q,g.clock,g.ball,g.togo].join(':');g.c4x={k,c:'fg'}");await fit('their kick')
        await pg.click('#aBlk');await pg.wait_for_timeout(400)
        if early:await pg.click('#kGo')
        else:
            await pg.wait_for_function("Kick.live&&Kick.live.s.phase==='snap'",timeout=9000);await ev("Kick.live.press()");await pg.wait_for_timeout(500);await shot('block')
        await pg.wait_for_function("!Kick.live",timeout=9000);await pg.wait_for_timeout(150);t=await last()
        if early and 'offside' not in t.lower():bad.append('jumping early was not offside: '+t[-90:])
        if not early and not any(x in t for x in('field goal','kicker')):bad.append('their kick went missing: '+t[-90:])
    # sitting on it: the note and the cards
    await sit("g.poss=1;g.ball=30;g.down=1;g.togo=10;g.rd={quick:6.6}")
    if not await ev("!!document.querySelector('#call .sitb')&&[...document.querySelectorAll('#call .fam')].some(e=>/sitting/.test(e.textContent))&&!!document.querySelector('#call .ans')"):bad.append('no note about sitting on short passes')
    await fit('sitting');await shot('sit')
    # accept or decline, each way, on the field and in Quick Call
    for q in (0,1):
        if q:await ev("App._q.set(true)");await pg.wait_for_timeout(300)
        for yes in (1,0):
            await sit("g.poss=0;g.ball=40;g.down=3;g.togo=5;g.rd=null;for(let i=0;i<4000&&!g.pend;i++){Object.assign(g,{poss:0,ball:40,down:3,togo:5,kick:false,conv:false,q:2,clock:200,flag:null,c4x:null,over:false});CFB.step()}")
            for _ in range(50):
                if await ev("!!document.querySelector('.fask')"):break
                await pg.wait_for_timeout(200)
            if not await ev("!!document.querySelector('.fask')"):bad.append(f'no flag choice (quick {q})');break
            await fit('flag');await shot(f'flag{q}');want=await ev("CFB.g.pend."+('yes' if yes else 'no'));await pg.click('#fYes' if yes else '#fNo');await pg.wait_for_timeout(200)
            now=await ev("CFB.ddText()")
            if 'ball, ' in want and not want.endswith(now):bad.append(f'button said {want}, got {now}')
            if await ev("!!document.querySelector('.fask')"):bad.append('flag choice stayed up')
    await ev("App._q.set(false)")
    # halftime: two adjustments
    await sit("g.q=3;g.clock=300;g.kick=true;g.kickTo=1;g.poss=1;g.rd={quick:6}");await pg.wait_for_timeout(400)
    o0=await ev("CFB.g.T[1].t.roster.RB.o||0");bs=await pg.query_selector_all('.hadj [data-adj]')
    if len(bs)!=6:bad.append(f'{len(bs)} adjustments')
    for k in('stop','run','rush'):await pg.click(f'.hadj [data-adj={k}]')
    on=await ev("[...document.querySelectorAll('.hadj [aria-pressed=true]')].map(b=>b.dataset.adj).sort().join()")
    if on!='run,rush':bad.append('picked '+on)
    await ev("document.querySelector('.hadj').scrollIntoView({block:'center'})");await pg.wait_for_timeout(100);await fit('halftime');await shot('half')
    if look=='classic':await pg.click('.moment .hgo')
    else:await pg.focus('.tkz .tkr');await pg.keyboard.press('Enter')
    await pg.wait_for_timeout(900)
    if await ev("CFB.g.T[1].t.roster.RB.o||0")<(min(99,o0+6) if o0 else 80):bad.append('the run adjustment did not take')
    if await ev("Object.keys(CFB.g.rd||{}).length"):bad.append('they still remember the first half')
    print(tag,'ok' if not bad else bad);await c.close();return len(bad)
async def main():
    want=[a for a in sys.argv[1:] if a in SZ] or list(SZ)
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);sem=asyncio.Semaphore(3)
        async def go(n,l):
            async with sem:
                try:return await one(b,n,l)
                except Exception as e:print(n,l,'FAILED',str(e)[:300]);return 1
        r=await asyncio.gather(*[go(n,l) for n in want for l in('drive','classic')]);await b.close();print('problems',sum(r));sys.exit(1 if sum(r) else 0)
asyncio.run(main())
