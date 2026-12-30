import sys
"""The yearbook on every screen size, both looks: the shelf in History, the season-end button, turning years, closing, no cut or tiny text.
python3 bookqa.py   ends with "problems 0" """
from common import *
SZ={'phone':(393,852),'small':(360,640),'land':(852,393),'duoF':(466,678),'duoO':(985,704),'ipad':(820,1180),'laptop':(1440,900)}
J=r"""()=>{const bad=[],W=innerWidth,o=document.querySelector('.ybk')||document.querySelector('.ybs');if(!o)return ['nothing open'];
 for(const e of o.querySelectorAll('*')){if(e.closest('svg')||!e.textContent.trim()||e.children.length)continue;const r=e.getBoundingClientRect();if(!r.width)continue;const z=parseFloat(getComputedStyle(e).fontSize);if(z<14)bad.push('tiny '+z+' '+e.textContent.slice(0,20));if(r.left<-1||r.right>W+1)bad.push('off the side: '+e.textContent.slice(0,30))}
 for(const b of o.querySelectorAll('button')){const r=b.getBoundingClientRect();if(r.width&&r.height<44)bad.push('small button '+b.textContent)}
 if(/undefined|NaN|\[object/.test(o.textContent))bad.push('broken text');if(document.documentElement.scrollWidth>W+1)bad.push('page scrolls sideways');return bad}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);c=await b.new_context(viewport={'width':393,'height':852});pg=await c.new_page();bad=[];ev=pg.evaluate
        pg.on('pageerror',lambda e:bad.append('error '+str(e)));await fonts(pg);await pg.goto(BASE);await pg.wait_for_timeout(500)
        await ev("()=>{App.pref.tips=new Proxy({},{get:()=>1});const L=Season.newLeague({mode:'dynasty',follow:'lsu',realism:2,coachName:'Test'});let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);Season.nextSeason(L);n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);Store.save('auto',L)}")
        await ev("document.getElementById('mDyn').click()");await pg.wait_for_timeout(600);await ev("window._L=Hub.L");clear="document.querySelectorAll('.moment,.tko,.xto').forEach(e=>e.remove())"
        for look in('drive','classic'):
            await ev(f"App.setLook('{look}')");await ev(clear)
            await ev("Hub.go('week')");await pg.wait_for_timeout(200);await ev(clear)
            if not await ev("!!document.querySelector('#hBody .ybb')"):bad.append(look+': no button at season end')
            for n,(w,h) in SZ.items():
                await pg.set_viewport_size({'width':w,'height':h});await ev("Hub.go('books')");await pg.wait_for_timeout(150);await ev(clear)
                for x in await ev(J):bad.append(f'{n} {look} shelf: {x}')
                await pg.screenshot(path=f'{OUT}/yb_{n}_{look}_shelf.png')
                await pg.click('#hBody [data-yb]',timeout=4000);await pg.wait_for_timeout(150)
                for x in await ev(J):bad.append(f'{n} {look} book: {x}')
                await pg.screenshot(path=f'{OUT}/yb_{n}_{look}_book.png')
                y=await ev("document.querySelector('.ybk header b').textContent");await pg.click('.ybn button:first-child');y2=await ev("document.querySelector('.ybk header b').textContent")
                if int(y2)!=int(y)-1:bad.append(f'{n} {look}: Earlier went {y} to {y2}')
                await pg.keyboard.press('Escape')
                if await ev("!!document.querySelector('.ybk')"):bad.append(f'{n} {look}: Escape did not close it')
        # a save from before the yearbook
        await ev("()=>{delete _L.yb;Hub.go('books');Book.open(_L)}");await pg.wait_for_timeout(100)
        for x in await ev(J):bad.append('older save: '+x)
        print('\n'.join(bad));print('problems',len(bad));await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
