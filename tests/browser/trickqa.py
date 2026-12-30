"""Trick plays: flea flicker, HB pass, hook and lateral, reverse. Each is called from the playbook on a real snap,
the play is stepped frame by frame, and the result (who threw, who carried, the log line) is printed.
Usage: python3 tests/browser/trickqa.py [rounds]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
ROUNDS=int(sys.argv[1]) if len(sys.argv)>1 else 2
async def to_offense(pg):
    for i in range(300):
        await pg.evaluate("document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove())")
        if await pg.evaluate("!!document.querySelector('#call button[data-p=\"flea\"]')&&Field.phase==='pre'"):return True
        await pg.evaluate("""for(const s of ['#aXP','#aDeep','#call button[data-d]','#aSkip','#call button[data-p="iz"]','#aSnap']){const e=document.querySelector(s);if(e){e.click();break}}""")
        await pg.wait_for_timeout(200)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);pg=await b.new_page(viewport={'width':390,'height':844})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,pen:false,kk:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
        await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start');await pg.wait_for_timeout(1200)
        out=[]
        for rnd in range(ROUNDS):
          for play in ['flea','hbpass','hooklat','reverse']:
            if not await to_offense(pg):out.append((play,'never got the ball'));continue
            await pg.click(f'#call button[data-p="{play}"]');await pg.wait_for_timeout(250)
            await pg.evaluate("Field.pause&&0")
            await pg.click('#aSnap');await pg.wait_for_timeout(50)
            r=await pg.evaluate("""(()=>{const F=Field,S=F._st();const seen=[];let thrown=false;
              for(let i=0;i<600&&S.phase==='live';i++){F.tick(1/60);const tr=S.trick||{};
                const who=S.ball.state==='held'?S.ball.by.pos:'air';if(!seen.length||seen[seen.length-1]!==who)seen.push(who);
                const hk=S.play.id==='hooklat';if(!thrown&&S.ball.state==='held'&&S.ball.by===S.qb&&!S.carrier&&S.t>(hk?1.7:1.25)&&S.play.k==='pass'){
                  const w=S.O.find(p=>p.pos===(hk?'WR1':'WR2'))||S.O[0];thrown=F.throwSpot(w.x+w.vx*(hk?.3:.5),w.y+w.vy*(hk?.3:.5)+(hk?0:1),hk?'bullet':undefined)}}
              const tr=S.trick||{};return {phase:S.phase,read:tr.read,a:tr.a,ballPath:seen.join('>'),res:S.res&&S.res.text,carrier:S.res&&(S.res.carrierPos+' '+S.res.kind+' '+S.res.y+(S.res.passerPos?' passer '+S.res.passerPos:''))}})()""")
            out.append((play,r))
            await pg.wait_for_timeout(2600)
        for o in out:print(o)
        print('passing lines',await pg.evaluate("Object.entries(CFB.g.T[CFB.g.user].pl||{}).filter(([k,v])=>v.att).map(([k,v])=>k+' '+v.pos+' '+v.cmp+'/'+v.att)"))
        print('errors',errs)
        await b.close()
asyncio.run(main())
