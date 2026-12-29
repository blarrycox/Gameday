const fs = require('fs'), path = require('path');
const W = require('../writing.js'), R = require('../reader.js'), P = require('../replies.js'), G = require('../rules.js'), F = require('../life.js');
let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? '  ' + x : '')); if (!c) bad++; };
// Writing
let n = 0; const all = new Set(); let full = true;
for (const v in W.lines) for (const t in W.topics) for (const s of ['support', 'disagree', 'tease', 'curious']) { const a = (W.lines[v][t] || {})[s] || []; if (a.length !== 5) full = false; a.forEach((l) => { all.add(l); n++; }); }
ok('1,200 different topic lines', full && n === 1200 && all.size === 1200);
ok('20 openers and 20 closers each', W.cast.every((c) => c.open.length === 20 && c.close.length === 20));
// Reader
const rows = fs.readFileSync(path.join(__dirname, 'posts.txt'), 'utf8').trim().split('\n').map((l) => l.split('|')), miss = rows.filter(([t, p]) => !R.read(p).topics.includes(t));
ok('reads topics', miss.length / rows.length <= 0.15, `${rows.length - miss.length}/${rows.length}`);
if (process.argv.includes('-v')) miss.forEach(([t, p]) => console.log('   ', t, '|', p, '->', R.read(p).topics.join()));
const tone = { 'sorry marcus, my bad': 'apology', "I'm not sorry": 'statement', 'marcus is an idiot': 'insult', 'you are not stupid': 'x!insult', 'good morning': 'greeting', 'hot take: soup is a drink': 'hot take', 'should I cut my hair?': 'question', 'I just won the race': 'brag', 'today was awful': 'complaint', 'marry me': 'flirt' };
ok('reads tone', Object.entries(tone).every(([p, t]) => { const g = R.read(p).tone, y = t.startsWith('x!') ? g !== t.slice(2) : g === t; if (!y) console.log('   ', p, g); return y; }));
ok("negation: \"I don't hate it\" is not hate", R.read("I don't hate it").mood > 0 && R.read('not good').mood < 0);
ok('my dog ate my sock is about pets', R.read('my dog ate my sock').topics.join() === 'pets');
ok('typos', R.read('best resturant ever').topics[0] === 'food' && R.read('piiizzaaaa').topics[0] === 'food');
ok('safety: care', ['i want to die', 'thinking about killing myself', "I don't want to be here anymore"].every((t) => R.read(t).flag === 'care'));
ok('safety: threats removed', ['im going to kill you', 'I will beat him up'].every((t) => R.read(t).flag === 'removed'));
const safe = ['killed it at the gym', 'cut myself a slice of cake', 'this heat is killing me', 'dying laughing', 'shoot me a text', 'I bombed the test', 'spicy noodles', 'documents due'];
ok('safety: harmless phrases pass', safe.every((t) => { const f = R.read(t).flag; if (f) console.log('   ', t, f); return !f; }));
// Repeats
const me = { name: 'Sam', handle: 'sam' }; let rep = 0, blank = 0, near = 0; const samples = rows.map((r) => r[1]).concat(['asdfgh', 'hello', 'marcus you are the worst', 'love you dee', '🍕🍕', '😭', '...', 'blorp the wizard']);
for (const c of W.cast) { const s = G.create(me, 7), seen = new Set(); let last = ''; for (let i = 0; i < 1000; i++) { if (i % 10 === 0) s.day++; const r = R.read(samples[i % samples.length]), x = P.build(s, c.id, r); if (seen.has(x.text)) rep++; seen.add(x.text); if (!x.text || /[{}]|undefined|""/.test(x.text)) blank++; } }
ok('1,000 posts each: no repeated reply', rep === 0, String(rep)); ok('no blanks left unfilled', blank === 0, String(blank));
{ const s = G.create(me, 3), seen = new Set(); let r2 = 0; for (let i = 0; i < 1000; i++) { const x = P.build(s, 'dee', R.read('asdf')); if (seen.has(x.text)) r2++; seen.add(x.text); } ok('same nonsense 1,000 times: no repeated reply', r2 === 0, String(r2)); }
console.log('     possible replies in the sample: ' + P.count().toLocaleString('en-US'));
// 10,000 random inputs
const chars = [...'abcdefghijklmnopqrstuvwxyz     .,!?"\'<>&{}$\\/0123456789😀🍕💀éñ漢字\n']; let quiet = 0, err = 0; { const s = G.create(me, 11);
  for (let i = 0; i < 10000; i++) { let t = ''; const len = 1 + Math.floor(P.rnd(s) * (i % 100 ? 60 : 3000)); for (let j = 0; j < len; j++) t += P.pick(s, chars); if (i % 3 === 0) t = P.pick(s, samples) + ' ' + t; if (!t.trim()) t = 'x'; if (!s.left) G.endDay(s);
    try { const o = G.post(s, t); if (!o.removed && !o.care && !(o.post && o.post.replies.length >= 3 && o.post.replies.every((x) => x.text))) quiet++; } catch (e) { err++; if (err < 3) console.log(e); } } }
ok('10,000 random posts all get reactions', !quiet && !err, `quiet ${quiet}, errors ${err}`);
{ const s = G.create(me, 5); ok('empty post costs nothing', G.post(s, '   ').error && s.left === 5); const f = s.followers; ok('care message changes nothing', G.post(s, 'i want to die').care && s.left === 5 && s.followers === f && s.posts.every((p) => p.by));
  G.message(s, 'marcus', 'you are such a loser'); const lo = s.rel.marcus; G.message(s, 'marcus', "I'm sorry marcus"); ok('insults hurt, apologies help', lo < -25 && s.rel.marcus > lo); }
{ let twin = 0, sad = 0; for (let k = 1; k <= 300; k++) { const s = G.create(me, k), o = G.post(s, 'my dog ate my sock'), W2 = o.post.replies.filter((x) => x.who[0] !== '@'), core = W2.map((x) => [...all].find((l) => x.text.toLowerCase().includes(l.toLowerCase()))).filter(Boolean); if (new Set(core).size < core.length) twin++; if (G.post(s, 'I am so sad today').post.out === 'backfire') sad++; }
ok('no two characters say the same line under one post', twin === 0, String(twin)); ok('a sad post never backfires', sad === 0); }
// Characters living their own lives
{ const ids = W.cast.map((c) => c.id), texts = ids.flatMap((i) => F.posts[i].map((p) => p.x)); ok('16 own posts each, all different, real topics', ids.every((i) => F.posts[i].length === 16 && F.posts[i].every((p) => W.topics[p.t])) && new Set(texts).size === 128);
  ok('feud scripts name real people and topics', F.feuds.every((f) => [...f.days, f.endA, f.endB].every((d) => W.topics[d.t] && f[d.by] && d.re.every(([w]) => f[w] || ids.includes(w)))));
  const s = G.create(me, 21), seenP = []; let selfR = 0, badT = 0, over = 0, ids2 = new Set(); for (let d = 0; d < 24; d++) { for (let k = 0; k < 5; k++) G.post(s, 'just thinking out loud ' + d + ' ' + k); const r = G.endDay(s); if (r.feud && r.feud.over) over++; s.posts.filter((p) => p.by && !ids2.has(p.id)).forEach((p) => { ids2.add(p.id); seenP.push(p.text); p.replies.forEach((c) => { if (c.who === p.by) selfR++; if (!c.text || /[{}]|undefined|\bSam\b/.test(c.text)) badT++; }); }); }
  ok('24 busy days: nobody repeats a post or answers themselves', new Set(seenP).size === seenP.length && !selfR && !badT, seenP.length + ' posts, ' + over + ' feuds finished'); ok('all feuds get their turn', over >= 5);
  let good = 0; for (let k = 1; k <= 60; k++) for (const w of [0, 1]) { const g = G.create(me, k); let r = G.endDay(g); while (!(r.feud && r.feud.over)) { const p = g.posts.find((x) => x.feud); if (p) G.reply(g, p.id, p.feud[w], 'you are right, I love it'); r = G.endDay(g); if (p && !r.feud) break; } if (r.feud && r.feud.winner === (w ? r.feud.b : r.feud.a)) good++; } ok('the side you take wins the feud', good === 120, good + '/120');
  const o = G.create(me, 2); delete o.feud; o.posts = o.posts.filter((p) => !p.by); let fine = true; try { G.post(o, 'old save still plays'); G.endDay(o); G.endDay(o); } catch (e) { fine = false; console.log(e); } ok('a game saved before this update still plays', fine); }
// Lives
const life = (seed, play) => { const s = G.create(me, seed); for (let d = 0; d < 60; d++) { for (let a = 0; a < 5; a++) play(s, d * 5 + a); G.endDay(s); } return s.followers; };
const byT = {}; rows.forEach(([t, p]) => (byT[t] = byT[t] || []).push(p)); const T = Object.keys(byT);
const careful = (s, i) => { const t = i % 5 === 0 ? s.trend : i % 5 === 2 ? 'drama' : T[(i * 7) % 15]; G.post(s, byT[t][i % 10] + ', and I really do mean it ' + i); };
const careless = (s, i) => G.post(s, ['marcus is an idiot', 'lol', 'you are all losers', 'lol'][i % 4]);
const med = (f) => Array.from({ length: 101 }, (_, i) => life(i + 1, f)).sort((a, b) => a - b); const A = med(careful), B = med(careless);
ok('careful play usually passes 1M in 60 days, careless does not', A[50] >= 1e6 && B[90] < 1e6, `middle result ${A[50].toLocaleString('en-US')} vs ${B[50].toLocaleString('en-US')}`);
{ const s = G.create(me, 9); let i = 0; while (s.followers < 1e6 && i < 2000) { careful(s, i++); if (!s.left) G.endDay(s); } console.log('     days to 1M, one careful life: ' + s.day + ', save size ' + Math.round(JSON.stringify(s).length / 1024) + ' KB'); }
process.exit(bad ? 1 : 0);
