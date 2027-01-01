"""The announcer between plays (app.js airTick): plays whole games fast, writes down every line with the score at that moment, and checks
that each one is true (nobody "takes the lead" while behind), that he isn't silent and doesn't talk over every play, and that lines vary.
Usage: python3 tests/browser/airqa.py [games] [show]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,collections
from common import *
N=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 24
GAME="""([a,h,seed])=>{const T=id=>FBS.byId[id],out=[],st=window.setTimeout;const real=SFX.speak;SFX.speak=(t,w,id)=>{if(w==='pbp'){const g=CFB.g;out.push({t,id,q:g.q,ot:g.ot,clock:g.clock,s:g.T.map(x=>x.pts),poss:g.poss,down:g.down,togo:g.togo,ball:g.ball,over:g.over,kick:g.kick,r:g.T.map(x=>x.t.o+x.t.d),last:g.log.slice(-3).map(l=>l.text).join(' | '),n:g.log.length})}};
 App.startGame({A:T(a),H:T(h),user:seed%2,qlen:900,diff:2,wx:['clear','rain','snow'][seed%3],quick:true});Quick.stop&&Quick.stop();const g=CFB.g;
 window.setTimeout=(f,ms)=>{if(ms<=1500&&/callOut/.test(String(f)))f();return 0};let n=0;
 try{while(!g.over&&n++<700){if(g.q===3)g.half=true;CFB.step();App._q.render()}}finally{window.setTimeout=st;SFX.speak=real}
 const r={lines:out,plays:g.log.length,final:g.T.map(x=>x.pts),over:g.over};App.show('menu');return r}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);pg=await b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
        await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(500);pairs=[('uga','lsu'),('osu','mich'),('ala','kent'),('tex','ou'),('ore','unlv'),('psu','nd')];bad=[];cnt=collections.Counter();tot=[];txt=collections.Counter()
        for i in range(N):
            r=await pg.evaluate(GAME,[*pairs[i%6],i]);L=r['lines'];tot.append(len(L))
            if not r['over']:bad.append(f'game {i} never ended')
            prev=None
            for x in L:
                k=x['id'].split('/')[1].rstrip('0123456789');cnt[k]+=1;txt[x['t']]+=1;a,h=x['s'];d=abs(a-h)
                if 'show' in sys.argv:print(f"Q{x['q']}{' OT' if x['ot'] else ''} {x['clock']//60}:{x['clock']%60:02d} {a}-{h} [{k}] {x['t']}   << {x['last'][-110:]}")
                ok={'tie':a==h and a>0,'lead':a!=h,'close':d<=8 and x['q']==4,'run':d>=24,'two':d<=8,'back':d<=8,'goal':x['ball']>=97,'red':x['ball']>=80,'third':x['down']==3 and x['togo']>=8,'ot':x['ot']>0,
                    'winclose':x['over'] and d<=7,'winbig':x['over'] and d>=28,'win':x['over'],'winup':x['over'] and (x['r'][0]<x['r'][1])==(a>h),'winback':x['over'],'upset':x['q']==4}.get(k,True)
                if not ok:bad.append(f"game {i}: not true: {x['t']} at {a}-{h} Q{x['q']} {x['last'][-80:]}")
                if prev==x['t']:bad.append(f'said twice running: {prev}')
                prev=x['t']
            if not any(x['over'] for x in L):bad.append(f'game {i}: no final call')
        print('lines a game',sum(tot)/N,'least',min(tot),'most',max(tot));print('by kind',dict(cnt.most_common()));print('different lines heard',len(txt),'errors',errs[:3]);bad+=errs
        if min(tot)<6 or max(tot)>60:bad.append('too quiet or too chatty')
        print('\n'.join(bad[:20]));print('problems',len(bad));await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
