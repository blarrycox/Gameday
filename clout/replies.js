// Builds one character's reply. Never repeats a finished reply within one life.
(function (root) {
const W = root.Writing || require('./writing.js');
const by = {}; W.cast.forEach((c) => (by[c.id] = c));
const ST = ['support', 'disagree', 'tease', 'curious'];
const rnd = (s) => { // seeded, kept in the save so results can be replayed
  s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const hash = (t) => { let h = 5381, g = 52711; for (let i = 0; i < t.length; i++) { h = (h * 33) ^ t.charCodeAt(i); g = (g * 31) ^ t.charCodeAt(i); } return (h >>> 0).toString(36) + (g >>> 0).toString(36); };
const usable = (list, warm) => list.slice(0, 12).concat(warm ? list.slice(12, 16) : list.slice(16, 20));

// Deal lines like a shuffled deck: every line is used once before any comes back.
function deal(s, key, list) {
  let d = s.decks[key];
  if (!d || !d.length) { d = list.map((_, i) => i); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } s.decks[key] = d; }
  return list[d.pop()];
}
function stance(s, c, r, peer) {
  const w = c.lean.slice(), rel = peer ? 0 : s.rel[c.id];
  if (rel > 30) { w[0] += 3; w[1] *= 0.5; } if (rel < -20) { w[1] += 3; w[2] += 2; w[0] *= 0.4; }
  if (r.tone === 'hot take') { w[1] += 2; w[0] += 1; } if (r.tone === 'brag') w[2] += 2; if (r.tone === 'complaint') w[1] *= 0.6;
  let x = rnd(s) * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 4; i++) if ((x -= w[i]) < 0) return ST[i];
  return 'curious';
}
function build(s, id, r, opt) {
  const c = by[id], v = c.voice, o = opt || {};
  let core, warm, kind, st = stance(s, c, r, o.peer), key, list;
  const aimed = o.direct || r.mentions.includes(id), topic = r.topics.length ? r.topics[r.topics.length > 1 && rnd(s) < 0.3 ? 1 : 0] : null;
  const act = r.tone === 'apology' ? 'sorry' : r.tone === 'insult' || r.mood <= -1 && !topic && aimed ? 'mean' : (r.mood >= 1 || r.tone === 'flirt') && !topic ? 'kind' : 'neutral';
  const old = !o.noMemory && topic && s.said.filter((p) => p.t === topic && p.day < s.day).pop();
  if (aimed && (act !== 'neutral' || (!topic && !o.direct && r.tone === 'statement'))) { kind = 'mention:' + act; list = W.mention[v][act]; warm = act !== 'mean'; }
  else if (aimed && !o.direct && rnd(s) < 0.75) { kind = 'mention:neutral'; list = W.mention[v].neutral; warm = false; }
  else if (old && rnd(s) < 0.22) { kind = old.m * r.mood < 0 ? 'flip' : 'same'; list = W.memory[v][kind]; warm = kind === 'same'; }
  else if (topic) { kind = topic + ':' + st; list = W.lines[v][topic][st]; warm = st === 'support' || st === 'curious'; }
  else if (W.tones[v][r.tone] && (r.tone === 'complaint' || r.tone === 'apology' || rnd(s) < 0.8)) { kind = 'tone:' + r.tone; list = W.tones[v][r.tone]; warm = r.tone !== 'insult'; }
  else { kind = 'fallback'; list = W.fallback[v]; warm = st !== 'disagree'; }
  key = v + ':' + kind; // shared by voice, so two characters never say the same line back to back
  if (!r.quote) list = list.filter((l) => !l.includes('{q}'));
  let text;
  for (let i = 0; i < 60; i++) {
    core = deal(s, key + (r.quote ? '' : ':nq'), list);
    const a = rnd(s) < (i > 5 ? 1 : 0.55) ? pick(s, usable(c.open, warm)) : '', z = rnd(s) < (i > 5 ? 1 : 0.4) ? pick(s, usable(c.close, warm)) : '';
    const q = kind === 'flip' || kind === 'same' ? old.q : r.quote;
    const fill = (x) => x.replace(/\{(q|t|d|me)\}/g, (_, k) => k === 'q' ? q : k === 't' ? W.topics[old ? old.t : topic] || '' : k === 'd' ? String(old ? old.day : s.day) : o.peer || s.me.name); // peer: talking to another character, not the player
    let body = c.lower ? core.toLowerCase() : core;
    if (/,$/.test(a) && /^(The|That|This|You|Your|It|There|Who|What|Is|Are|Do|Did|Good|A|An|One|No|Be|Give|Put|My|Some|Someone|Somebody|Even|Can|How|Was|Would|Where|When|Which|If|Such|At|Go|We|They|Those|Has|Have|Will)\b/.test(body)) body = body[0].toLowerCase() + body.slice(1);
    text = fill([a, body, z].filter(Boolean).join(' '));
    text = text[0].toUpperCase() === text[0] || c.lower ? text : text[0].toUpperCase() + text.slice(1);
    const h = hash(id + text); if (!s.seen[h]) { s.seen[h] = 1; break; }
  }
  return { who: id, text, stance: st, kind, act };
}
// How many different replies the sample can make, counting only combinations the engine really allows.
function count() {
  let n = 0;
  W.cast.forEach((c) => { for (const t in W.topics) ST.forEach((s) => (n += W.lines[c.voice][t][s].length * 17 * 17)); });
  return n; // 16 usable openers or none, same for closers
}
root.Replies = { build, deal, count, rnd, pick, by };
if (typeof module !== 'undefined') module.exports = root.Replies;
})(typeof window !== 'undefined' ? window : globalThis);
