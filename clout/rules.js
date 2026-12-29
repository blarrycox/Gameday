// The game itself: days, followers, reputation, friendships. No screen code here.
(function (root) {
const W = root.Writing || require('./writing.js'), R = root.Reader || require('./reader.js'), P = root.Replies || require('./replies.js'), L = root.Life || require('./life.js');
const ACTIONS = 5, TOPICS = Object.keys(W.topics);
const GOALS = { athlete: ['sports', 'gym'], musician: ['music', 'fashion'], foodie: ['food', 'travel'], comedian: ['drama', 'movies'], streamer: ['gaming', 'sleep'] };
const STYLES = { charming: ['love', 'flirt', 'greeting'], blunt: ['hot take', 'complaint'], funny: ['joke', 'question'], heartfelt: ['apology', 'love', 'complaint'] };
const STAGES = [1e3, 1e4, 1e5, 1e6, 1e7];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function create(o, seed) {
  const s = { v: 1, seed: (seed == null ? Date.now() : seed) | 0, me: { name: o.name || 'You', handle: o.handle || 'you', style: o.style || 'charming', goal: o.goal || 'comedian' },
    day: 1, left: ACTIONS, followers: 12, best: 12, rep: 50, rel: {}, posts: [], chats: {}, said: [], recent: [], seen: {}, decks: {}, today: null, stage: 0, nextId: 1 };
  W.cast.forEach((c) => { s.rel[c.id] = c.rel; s.chats[c.id] = []; });
  s.trend = P.pick(s, TOPICS); s.today = fresh(s); morning(s); return s;
}
// Put a character's own post in the feed, with other characters answering it.
function castPost(s, id, line, scripted, at) {
  const c = P.by[id], r = { topics: [line.t], tone: 'statement', mood: 0, mentions: [], quote: '' }, fame = 40 + W.cast.indexOf(c) * 17;
  let replies = scripted;
  if (!replies) { const others = W.cast.filter((x) => x.id !== id).map((x) => ({ x, w: P.rnd(s) + (x.likes.includes(line.t) ? 0.5 : 0) })).sort((a, b) => b.w - a.w);
    replies = others.slice(0, 1 + Math.floor(P.rnd(s) * 3)).map((o) => ({ who: o.x.id, text: P.build(s, o.x.id, r, { peer: c.name.split(' ')[0], noMemory: true }).text })); }
  const p = { id: s.nextId++, by: id, text: line.x, day: s.day, topics: [line.t], likes: Math.round(fame * (0.5 + P.rnd(s) * 3)), replies };
  s.posts.splice(at || 0, 0, p); s.posts = s.posts.slice(0, 60); return p;
}
function wander(s, n, at) { // n characters post something of their own
  const pool = W.cast.map((c) => c.id), own = s.own || (s.own = {});
  for (let i = 0; i < n; i++) { const low = Math.min(...pool.map((k) => own[k] || 0)), id = P.pick(s, pool.filter((k) => (own[k] || 0) === low)); own[id] = low + 1; // fair turns, so nobody runs out early
    castPost(s, id, P.deal(s, 'own:' + id, L.posts[id]), null, at); }
}
function feudStep(s) {
  const f = s.feud || (s.feud = { n: -1, step: 0, rest: 1, side: 0 });
  if (f.rest > 0) { f.rest--; return null; }
  if (f.n < 0) { if ((f.done = f.done || []).length >= L.feuds.length) f.done = f.done.slice(-1); f.n = P.pick(s, L.feuds.map((_, i) => i).filter((i) => !f.done.includes(i))); f.step = 0; f.side = 0; }
  const F = L.feuds[f.n], last = f.step >= F.days.length, aWins = f.side ? f.side > 0 : P.rnd(s) < 0.5, d = last ? (aWins ? F.endA : F.endB) : F.days[f.step], id = (k) => F[k] || k;
  const p = castPost(s, id(d.by), d, d.re.map(([w, text]) => ({ who: id(w), text })), 0); if (!last) p.feud = [F.a, F.b];
  f.step++; const news = { a: F.a, b: F.b, about: F.about, over: last, winner: last && f.side ? (aWins ? F.a : F.b) : null };
  if (last) { f.done.push(f.n); f.n = -1; f.rest = 1; } return news;
}
function morning(s) { wander(s, 3, 0); return feudStep(s); }
const fresh = (s) => ({ start: s.followers, rel: Object.assign({}, s.rel), rep: s.rep, best: null });
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '') || t.trim();
function gate(s, text) {
  if (!String(text || '').trim()) return { error: 'Type something first.' };
  if (s.left <= 0) return { error: "You're out of energy for today. End the day to post again." };
  const r = R.read(text); if (r.flag === 'care') return { care: true }; return { r };
}
function removed(s) { s.left--; const loss = Math.ceil(s.followers * 0.05); s.followers = Math.max(1, s.followers - loss); s.rep = clamp(s.rep - 12, 0, 100); return { removed: true, loss }; }
function feel(s, id, r, reply, aimed) {
  let d = reply.stance === 'support' ? 2 : reply.stance === 'disagree' ? -1 : 0;
  if (aimed) d += { kind: 9, mean: -16, sorry: 11, neutral: 1 }[reply.act];
  s.rel[id] = clamp(Math.round(s.rel[id] + d), -100, 100);
}
function remember(s, r) { if (r.topics[0]) { s.said.push({ t: r.topics[0], m: r.mood, q: r.quote, day: s.day }); s.said = s.said.slice(-60); } }
function post(s, text) {
  const g = gate(s, text); if (!g.r) return g; const r = g.r; if (r.flag) return removed(s);
  s.left--;
  const n = norm(r.raw), dup = s.recent.filter((p) => p.n === n).length, same = r.topics[0] ? s.recent.slice(-5).filter((p) => p.t === r.topics[0]).length : 0;
  const why = []; let q = P.rnd(s) * 60 + 8;
  const add = (v, w) => { q += v; why.push([v, w]); };
  if (r.topics.includes(s.trend)) add(20, `${cap(W.topics[s.trend])} was trending`);
  if (r.topics.some((t) => GOALS[s.me.goal].includes(t))) add(10, 'it suited what you want to be known for');
  if ((STYLES[s.me.style] || []).includes(r.tone)) add(9, 'it sounded like you');
  if (r.words >= 5 && r.words <= 30) add(9, 'it was a good length'); else if (r.words < 3) add(-14, 'it was very short');
  if (r.tone === 'hot take') add(8, 'people love to argue');
  if (dup) add(-35 * dup, "you'd already posted it"); else if (same > 1) add(-10 * same, `you keep posting about ${W.topics[r.topics[0]]}`);
  if (!r.topics.length) add(-5, "people weren't sure what it was about");
  add((s.rep - 50) / 5, s.rep >= 50 ? 'people like you right now' : "people don't trust you right now");
  let backfire = r.tone === 'insult' ? 0.5 : r.tone === 'hot take' ? 0.13 : 0.02; if (s.rep < 30) backfire *= 1.4;
  if (['complaint', 'apology', 'greeting'].includes(r.tone)) backfire = 0; // never punish someone for a bad day
  const out = P.rnd(s) < backfire ? 'backfire' : q < 30 ? 'flop' : q < 62 ? 'normal' : q < 92 ? 'good' : 'viral';
  const f = s.followers, slow = 1 / (1 + Math.max(0, Math.log10(f) - 3) * 0.28), j = 0.7 + P.rnd(s) * 0.6;
  const gain = Math.round({ backfire: -(f * 0.09 + 2), flop: -(f * 0.008), normal: 5 + f * 0.04 * slow, good: 18 + f * 0.15 * slow, viral: 90 + f * 0.65 * slow }[out] * j) || 0;
  s.followers = Math.max(1, f + gain); s.best = Math.max(s.best, s.followers);
  s.rep = clamp(s.rep + (out === 'backfire' ? -9 : r.tone === 'insult' ? -5 : r.tone === 'apology' ? 6 : r.tone === 'love' ? 2 : out === 'viral' ? 2 : 0), 0, 100);
  const sorted = why.filter((w) => (out === 'flop' ? w[0] < 0 : w[0] > 0)).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  const reason = out === 'backfire' ? (r.tone === 'insult' ? 'it came across as mean' : 'people took it the wrong way') : sorted[0] ? sorted[0][1] : out === 'flop' ? 'bad luck, nobody was looking' : 'it caught people at the right time';
  // Who reacts: anyone named, then whoever cares most.
  const want = W.cast.map((c) => ({ id: c.id, w: (r.mentions.includes(c.id) ? 100 : 0) + (r.topics.some((t) => c.likes.includes(t)) ? 3 : 0) + Math.abs(s.rel[c.id]) / 25 + P.rnd(s) * 6 })).sort((a, b) => b.w - a.w);
  const num = clamp(3 + Math.floor(P.rnd(s) * 3) + (out === 'viral' || out === 'backfire' ? 1 : 0), Math.max(3, r.mentions.length), 8);
  const replies = want.slice(0, num).map((w) => { const x = P.build(s, w.id, r); feel(s, w.id, r, x, r.mentions.includes(w.id)); return { who: w.id, text: x.text }; });
  const ns = s.followers > 60 ? (out === 'viral' || out === 'backfire' ? 3 : 1) : 0, pool = W.strangers[out === 'backfire' ? 'bad' : out === 'flop' ? 'flat' : out === 'normal' ? 'flat' : 'good'].slice(), names = W.strangers.names.slice();
  for (let i = 0; i < ns; i++) replies.splice(1 + Math.floor(P.rnd(s) * replies.length), 0, { who: '@' + names.splice(Math.floor(P.rnd(s) * names.length), 1)[0], text: pool.splice(Math.floor(P.rnd(s) * pool.length), 1)[0] });
  const p = { id: s.nextId++, text: r.raw.trim(), day: s.day, out, gain, reason, likes: Math.max(0, Math.round((f * { backfire: 0.3, flop: 0.03, normal: 0.12, good: 0.35, viral: 1.8 }[out] + 3) * j)), topics: r.topics, replies };
  s.posts.unshift(p); if (P.rnd(s) < 0.4) wander(s, 1, 1); s.posts = s.posts.slice(0, 60);
  s.recent.push({ n, t: r.topics[0] || null }); s.recent = s.recent.slice(-15); remember(s, r);
  if (!s.today.best || gain > s.today.best.gain) s.today.best = { text: p.text, gain, out, reason };
  let stage = 0; if (s.followers >= STAGES[s.stage]) { while (s.followers >= STAGES[s.stage]) stage = STAGES[s.stage++]; }
  return { post: p, stage };
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function reply(s, postId, who, text) {
  const p = s.posts.find((x) => x.id === postId); if (!p) return { error: 'That post is gone.' };
  const g = gate(s, text); if (!g.r) return g; if (g.r.flag) return removed(s);
  const r = g.r; let sided = null; s.left--; p.replies.push({ who: 'me', to: who, text: r.raw.trim() });
  if (who[0] === '@') p.replies.push({ who, text: P.pick(s, W.strangers[r.tone === 'insult' ? 'bad' : r.mood > 0 ? 'good' : 'flat']) });
  else { if (!r.topics.length) r.topics = p.topics.slice(0, r.tone === 'statement' ? 1 : 0); const x = P.build(s, who, r, { direct: true }); feel(s, who, r, x, true); p.replies.push({ who, text: x.text }); }
  if (p.feud && p.feud.includes(who) && s.feud) { // taking sides
    const other = p.feud[p.feud[0] === who ? 1 : 0], against = r.tone === 'insult' || r.mood < 0 && r.tone !== 'apology', d = against ? -1 : 1;
    s.feud.side += who === p.feud[0] ? d : -d; s.rel[other] = clamp(s.rel[other] - 4 * d, -100, 100); sided = against ? other : who;
  }
  if (P.rnd(s) < 0.45) { const others = W.cast.filter((c) => c.id !== who); const c = P.pick(s, others), x = P.build(s, c.id, r); p.replies.push({ who: c.id, text: x.text }); }
  const gain = r.tone === 'insult' ? -Math.round(s.followers * 0.01) : 1 + Math.round(s.followers * 0.008); s.followers = Math.max(1, s.followers + gain); s.best = Math.max(s.best, s.followers);
  if (r.tone === 'insult') s.rep = clamp(s.rep - 3, 0, 100);
  return { ok: true, gain, sided };
}
function message(s, who, text) {
  const g = gate(s, text); if (!g.r) return g; if (g.r.flag) return removed(s);
  const r = g.r; s.left--; const x = P.build(s, who, r, { direct: true }); feel(s, who, r, x, true);
  s.chats[who].push({ me: 1, text: r.raw.trim() }, { text: x.text }); s.chats[who] = s.chats[who].slice(-60); remember(s, r); return { ok: true };
}
function endDay(s) {
  const t = s.today, moves = W.cast.map((c) => ({ id: c.id, d: s.rel[c.id] - t.rel[c.id] })).filter((m) => m.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
  const recap = { day: s.day, gain: s.followers - t.start, followers: s.followers, rep: s.rep - t.rep, best: t.best, moves };
  s.day++; s.left = ACTIONS; let n; do n = P.pick(s, TOPICS); while (n === s.trend); s.trend = n; recap.trend = n; s.today = fresh(s); recap.feud = morning(s); return recap;
}
root.Rules = { create, post, reply, message, endDay, ACTIONS, GOALS, STYLES };
if (typeof module !== 'undefined') module.exports = root.Rules;
})(typeof window !== 'undefined' ? window : globalThis);
