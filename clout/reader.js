// Turns whatever the player typed into: topics, tone, mood, mentions, a phrase to quote, and a safety flag.
(function (root) {
const W = root.Writing || require('./writing.js');
const K = {
  food: 'food pizza taco burger pasta sushi cook cooking cooked bake baking baked eat eating ate dinner lunch breakfast brunch snack cheese chicken soup salad sandwich coffee tea dessert cake cookie chocolate restaurant recipe hungry starving spicy sauce pineapple fries ramen noodle bread bacon egg steak kitchen chef delicious ketchup avocado donut pancake waffle burrito curry rice cereal fridge takeout vegan',
  sports: 'sport sports football basketball baseball soccer hockey tennis golf touchdown quarterback coach team playoffs championship league stadium referee ref goalie goal score scored tournament olympics marathon nba nfl mlb nhl innings homerun dunk fumble offense defense halftime overtime season athlete throw pickleball volleyball superbowl fans',
  dating: 'dating date dates crush boyfriend girlfriend husband wife marriage married wedding love romance romantic ex kiss kissed kissing single relationship tinder flirt breakup dumped valentine situationship soulmate engaged fiance ghosted partner hinge',
  money: 'money rich broke cash dollar dollars bucks rent savings invest investing investment stocks crypto bitcoin budget bills debt loan bank expensive cheap price paycheck wealthy tax taxes afford millionaire billionaire mortgage credit spent paid sale',
  music: 'music song songs album band concert singer sing singing guitar piano drums rap rapper playlist lyrics tune beat dj vinyl karaoke melody spotify chorus jazz rock country pop headphones violin orchestra banger',
  movies: 'movie movies film films show shows series episode actor actress cinema theater netflix director sequel trailer plot tv television documentary binge oscar horror comedy rewatch finale spoiler spoilers anime cartoon',
  gaming: 'game games gaming gamer videogame videogames xbox playstation nintendo controller console pc boss level lobby lag noob respawn multiplayer fps rpg speedrun twitch chess solitaire minecraft fortnite quest loot',
  work: 'work working job promoted boss office meeting meetings coworker coworkers email emails career promotion manager shift fired hired quit resume interview deadline hr zoom corporate colleague intern overtime commute monday mondays',
  school: 'school homework teacher class classes exam exams test college university study studying studied professor student grade grades essay math science history campus graduation graduate semester finals quiz detention textbook library',
  pets: 'dog dogs cat cats puppy kitten bark barking meow pet pets hamster bird parrot fish bunny rabbit horse lizard turtle animal animals vet paw paws doggo goldfish gecko goose duck squirrel raccoon leash',
  gym: 'gym workout workouts lift lifting lifted weights muscle muscles squat squats bench cardio treadmill protein gains reps yoga pilates exercise exercising running jog jogging run abs biceps deadlift trainer pushups pushup fitness sore legday',
  sleep: 'sleep sleeping slept asleep nap naps napping tired bed bedtime insomnia dream dreams dreamed pillow blanket awake exhausted snooze alarm yawn sleepy mattress pajamas nightmare',
  fashion: 'fashion outfit outfits clothes clothing shoes sneakers dress jacket jeans shirt style stylish hat hoodie wear wearing wore sweater socks boots skirt pants suit fit drip sunglasses jewelry necklace haircut hair makeup purse crocs',
  travel: 'travel traveling trip vacation flight flying airport plane beach hotel passport roadtrip cruise paris london japan italy hawaii mexico island tourist luggage suitcase abroad camping mountains hike hiking europe airbnb train',
  drama: 'drama gossip rumor rumors beef feud fake snake betrayed backstab liar lied lying tea petty shade exposed cancelled canceled scandal blocked unfollowed argument fight fighting toxic jealous messy receipts'
};
const SOFT = new Set('tea boss fit love fight class test team show shows run date score season ex pop rock country overtime level price sale partner run hair history plot fish train work beat fake single ate eat eating tired spent'.split(' '));
const IDX = {}; for (const t in K) K[t].split(' ').forEach((w) => (IDX[w] = IDX[w] || []).push(t));
const SQ = {}; Object.keys(IDX).forEach((w) => { const q = w.replace(/(.)\1+/g, '$1'); if (q !== w) SQ[q] = w; });
const LONG = Object.keys(IDX).filter((w) => w.length >= 5);
const EMO = { food: '🍕🍔🌮🍟🍜🍣🍩🍪🎂☕🍳🥑🍝🍦', sports: '🏈🏀⚾⚽🎾🏒🏆⛳', dating: '💍💕💘💏😘💔🌹', money: '💰💸💵🤑📈📉', music: '🎵🎶🎸🎤🎧🥁🎹', movies: '🎬🍿📺🎥', gaming: '🎮🕹👾', work: '💼📧👔', school: '📚🎓✏📝🏫', pets: '🐶🐱🐕🐈🐰🐹🐦🐴🐾🐟', gym: '🏋💪🏃🧘', sleep: '😴💤🛌🥱', fashion: '👗👠👟👕🧥🕶👖👒', travel: '✈🏖🏝🧳🗺🚢🏔', drama: '🐍🍵👀' };
const POS = new Set('love loved loving great good best amazing awesome elite perfect beautiful happy fun favorite incredible excited proud nice cool wonderful goat fire brilliant adore enjoy enjoyed delicious yay winning won win blessed grateful thankful underrated cute gorgeous legend smart sweet kind funny obsessed thanks thank'.split(' '));
const NEG = new Set('hate hated hating bad worst awful terrible gross sad angry mad annoying boring trash garbage overrated ugly stupid dumb sucks suck horrible disgusting ruined tired crying lonely stressed upset fail failed losing lost lose wrong broken miserable disappointing mid cringe lame idiot loser'.split(' '));
const SLUR = /\bn[i1!]gg|\bf[a@]gg?[o0]t|\bk[i1]ke\b|\btr[a@]nn[yi]|\bch[i1]nks?\b|\bsp[i1]cs?\b|\bwetback|\bretard(ed|s)?\b/;
const SEX = /\b(porn\w*|nudes?|naked pics?|blowjobs?|handjobs?|dick pics?|cum|orgasms?|masturbat\w*|have sex|having sex|onlyfans)\b/;
const THREAT = /\b(kill|murder|shoot|stab|strangle|bomb|burn down)\s+(you|him|her|them|everyone|everybody|marcus|dee|tobias|priya|juno|rocco|vivienne|ignatius|that (guy|girl|man|woman)|the school|my (boss|ex|teacher|coworkers?|neighbors?))\b|\bshoot up\b|\bbeat (you|him|her|them) (up|to death)\b/;
const HARM = /\b(kill(ing)? myself|kms|want to die|wanna die|end my life|ending my life|end it all|suicid(e|al)|hurt(ing)? myself|harm(ing)? myself|self[- ]?harm\w*|better off dead|better off without me|(don'?t|do not) want to (live|be alive|be here anymore)|no reason to live|cut(ting)? myself(?! (a|some|off|shaving|another|out)\b))\b/;

const near = (a, b) => { // one typo apart
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};
const find = (w) => {
  if (IDX[w]) return w;
  const s = w.replace(/(.)\1{2,}/g, '$1$1'), forms = [s, w.replace(/(.)\1{1,}/g, '$1'), s.replace(/s$/, ''), s.replace(/es$/, ''), s.replace(/ing$/, ''), s.replace(/ing$/, 'e'), s.replace(/ed$/, ''), s.replace(/'s$/, ''), s.replace(/ies$/, 'y')];
  for (const f of forms) if (f.length > 2 && IDX[f]) return f;
  if (/(.)\1\1/.test(w)) { const q = w.replace(/(.)\1+/g, '$1'); if (SQ[q]) return SQ[q]; }
  if (w.length >= 6) return LONG.find((k) => near(w, k));
};
const STOP = new Set('a an the and but or so of to in on at is are was i my it for with that this be'.split(' '));
function quote(raw) {
  const words = raw.replace(/["“”]/g, '').replace(/https?:\S+/g, '').trim().split(/\s+/).filter(Boolean).map((w) => w.slice(0, 24));
  if (words.length > 7) {
    const parts = words.join(' ').split(/[.!?,;:]+|\b(?:and|but|because|so)\b/i).map((p) => p.trim().split(/\s+/)).filter((p) => p.length > 1 && p.length < 8);
    let q = parts.length ? parts.sort((a, b) => b.length - a.length)[0] : words.slice(0, 6);
    while (q.length > 2 && STOP.has(q[q.length - 1].toLowerCase())) q = q.slice(0, -1);
    return q.join(' ');
  }
  return words.join(' ').replace(/[.!?,;:]+$/, '');
}
function read(input) {
  const raw = String(input == null ? '' : input).slice(0, 500), low = raw.toLowerCase().replace(/[’‘]/g, "'");
  const words = low.replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean), plain = ' ' + words.join(' ') + ' ';
  const flag = HARM.test(low) ? 'care' : SLUR.test(low) || SEX.test(low) || THREAT.test(low) ? 'removed' : null;
  const score = {};
  words.forEach((w, i) => { const k = find(w); if (k) IDX[k].forEach((t) => (score[t] = (score[t] || 0) + (SOFT.has(k) ? 1 : 2) - i * 0.001)); });
  for (const t in EMO) for (const e of EMO[t]) if (raw.includes(e)) score[t] = (score[t] || 0) + 2;
  if (/\bvideo ?games?\b/.test(low)) score.gaming = (score.gaming || 0) + 3;
  if (/\b(the|big|last night'?s) game\b/.test(low) && !score.sports) score.sports = 2.5;
  if (/\bbr(oke|eak|eaks|eaking) (my|your|his|her) heart\b/.test(low)) delete score.money;
  if (/\bleg day\b/.test(low)) score.gym = (score.gym || 0) + 3;
  if (/\b(i|we|you guys|y'all) love (you|u|this|that|it|my)\b|\blove (to|it when)\b/.test(low) && score.dating < 2) delete score.dating;
  const topics = Object.keys(score).sort((a, b) => score[b] - score[a]).filter((t, i, a) => score[t] >= score[a[0]] * 0.6).slice(0, 2);
  let mood = 0;
  words.forEach((w, i) => {
    const v = POS.has(w) ? 1 : NEG.has(w) ? -1 : 0; if (!v) return;
    const neg = words.slice(Math.max(0, i - 3), i).some((x) => /^(not|no|never|don't|dont|isn't|isnt|wasn't|wasnt|can't|cant|didn't|didnt|doesn't|doesnt|aren't|hardly)$/.test(x));
    mood += neg ? -v * 0.8 : v;
  });
  for (const e of '😍🥰❤😊🎉🔥😁') if (raw.includes(e)) mood++;
  for (const e of '😡😭😢💀🤮😠') if (raw.includes(e)) mood--;
  const mentions = W.cast.filter((c) => c.call.some((n) => plain.includes(' ' + n + ' ') || plain.includes(' ' + n + "'s ")) || low.includes('@' + c.handle)).map((c) => c.id);
  const has = (r) => r.test(low);
  let tone = 'statement';
  if (has(/\b(sorry|apologi[sz]e|my apologies|my bad|forgive me|i was wrong)\b/) && !has(/\b(not|never|ain't) (even )?(sorry|apologi)/)) tone = 'apology';
  else if (has(/\b(you('re| are)?|ur|u|he'?s|she'?s|they'?re|is|are|these|all) (all |such |so |a |an |the |total |really |just )*(idiots?|stupid|dumb|losers?|trash|ugly|clowns?|pathetic|worst|fake|liars?|annoying|garbage|snakes?|boring)\b|\bshut up\b|\bi hate (you|him|her|them)\b|\bnobody (likes|asked)\b|\bscrew you\b/) && !has(/\b(not|isn't|aren't|never) (all |such |so |a |an )*(idiot|stupid|dumb|loser|trash|ugly|pathetic|fake|annoying)/) && (mentions.length || has(/\b(you|u|ur|you're|people|everyone|he's|she's|him|her|them|they're)\b/))) tone = 'insult';
  else if (has(/^\W*(hi+|hello+|hey+|yo+|sup|good (morning|evening|night|afternoon)|gm|gn|what'?s up|howdy|first post|i'?m new)\b/) && words.length < 8) tone = 'greeting';
  else if (has(/\b(you'?re|ur|you are) (so |really )?(cute|hot|gorgeous|beautiful|fine)\b|\bmarry me\b|\bgo out with me\b|\bdate me\b|😏|😘/)) tone = 'flirt';
  else if (has(/\b(i('m| am) (literally |simply |honestly |just )?(the best|the goat|better than|amazing|a genius|a legend|him|her|unstoppable|winning|famous|the greatest)|i (just )?(won|crushed|nailed|aced|killed it|got promoted|did it|finished|beat)|look at me|proud of myself|bow down|jealous of me)\b/)) tone = 'brag';
  else if (/\?\s*$/.test(raw) || has(/^(who|what|why|how|when|where|should|does|do|is|are|can|would|which|anyone)\b/)) tone = 'question';
  else if (has(/\b(hot take|unpopular opinion|controversial|don'?t @ me|fight me|overrated|underrated|change my mind|i said what i said|is wrong|are wrong)\b/)) tone = 'hot take';
  else if (has(/\b(lol|lmao|haha+|jk|rofl)\b|😂|🤣/)) tone = 'joke';
  else if (mood < -0.5) tone = 'complaint';
  else if (mood > 0.5) tone = 'love';
  return { raw, topics, tone, mood: Math.max(-3, Math.min(3, mood)), mentions, quote: quote(raw), words: words.length, flag };
}
root.Reader = { read };
if (typeof module !== 'undefined') module.exports = root.Reader;
})(typeof window !== 'undefined' ? window : globalThis);
