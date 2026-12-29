// What the characters post on their own, and the feuds between them. Words only.
(function (root) {
const T = {
dee: `food|I made soup for one and it's soup for nine. Doors open at six.
dating|My date said "I don't really laugh." Sir, then why are we here.
drama|I'm not nosy. I'm informed.
food|Fries off someone else's plate have no calories and I won't be debated.
sleep|I set my alarm for "a fresh start" and slept right through it.
work|If one more person says "quick favor" I'm moving into the break room fridge.
music|Cried at a red light to a song about a truck. I don't own a truck.
fashion|These jeans fit yesterday. One of us changed and it wasn't me.
dating|Be with somebody who texts "home safe?" and waits for the answer.
money|Checked my bank account and it asked if I was okay.
pets|A stranger's dog leaned on my leg and now I believe in things again.
travel|I want a vacation where nobody says the word "itinerary".
drama|Someone at brunch said my name and stopped talking. I ordered dessert and waited.
movies|I only watch scary movies through a blanket with a hole in it.
gym|I went to one spin class and I walk like a cowboy now.
school|Shout out to my third grade teacher, who said I talked too much. Still going!`,
tobias: `pets|A duck and her six children used my old crosswalk today. I stood at attention.
travel|Took the number 9 bus to the end of the line, just to see. It's a parking lot. Lovely, though.
food|The tomatoes are in. If you live on my street, check your porch.
school|A young lady I used to walk across the road is now a principal. I had to sit down.
sleep|Up at five. Nobody asked me to be. It's just me and the birds.
gym|The doctor says walk more. I told him I've stood in traffic for forty years.
music|My grandson put a song on. I said it was nice. It was not finished.
money|Found a two dollar bill in my old uniform. Lunch is on me, if lunch is a banana.
movies|Fell asleep in the cinema. Woke up in a different film. Enjoyed both.
fashion|Reflective vests go with everything. I stand by this.
pets|The cat next door has two homes and two names. I will not be telling anyone.
food|Is it still a sandwich if you eat it one slice at a time? Asking for myself.
work|I still raise my hand when I hear brakes.
sports|The little league lost 19 to 2. Best two runs I ever saw.
dating|Fifty years ago today I dropped a hot dog on a girl's shoe. We had three children.
gaming|My grandson let me drive in his game. I stopped at every crossing.`,
marcus: `money|I wake up at 4:30. Not for anything. Just to be ahead.
sports|I called that final score on Tuesday. Check the timestamp. Actually, don't.
fashion|People ask who dresses me. Discipline.
work|Meetings are where other people find out what I already did.
money|Your coffee costs you eleven thousand dollars a decade. Mine is a business expense.
gym|Rest day. I rested harder than you.
food|I don't have a favorite food. I have a rotation.
dating|I sent a calendar invite for the second date. She hasn't accepted. Traffic, probably.
sports|There's no "i" in team, but there are several in "Marcus is winning".
travel|Airport lounge again. It's just chairs, but better.
sleep|I don't nap. I pause.
fashion|New watch. It tells me what everyone else is late for.
music|My focus playlist is one note. It works.
school|I was voted most likely to mention being voted most likely.
movies|I watch films at the gym with no sound. I get the idea.
drama|Some of you post for attention. I post for the record. There's a difference and I have a chart.`,
priya: `sleep|It's 3 a.m. and the lighthouse is the only thing here with a clear purpose.
work|A visitor asked if the lighthouse is "still on". Ma'am. Look up.
pets|There's a seagull who comes at 2 a.m. to look at me. We've never discussed it.
movies|Watching a horror film alone in a lighthouse. The film is less scary than the plumbing.
food|Dinner was crackers, at what I believe is breakfast.
sleep|I've been awake so long I heard the color of the carpet.
work|Tonight's tour group was one man. He knew more than me. He did the tour.
travel|I can see eleven boats and I'm not going anywhere.
music|The foghorn is technically a song. It's got one hit.
dating|Met someone who also works nights. We're free at the same time in March.
school|I have a degree in maritime history and a mop.
gym|214 steps up, 214 steps down. I refuse to call it exercise.
drama|Two gulls are fighting over a chip outside. It's the healthiest argument I've seen all week.
fashion|My night outfit is a coat over a coat.
money|They offered me a raise or a better flashlight. I'm holding a very good flashlight.
gaming|Lost at solitaire to nobody, in the dark, with witnesses (one gull).`,
juno: `music|i started a band. we have four triangles and no plan.
fashion|wearing my curtains today. the windows can deal with it.
drama|i forgave my enemy and now i'm bored.
food|i put the leftovers in a different container and they became new food.
pets|the geese have a leader and she knows my schedule.
travel|i got on a bus because the driver looked like he had news.
sleep|took a nap in a canoe. woke up in a different part of the lake. growth.
work|i got hired somewhere today. nobody will tell me where.
music|humming is just singing with the door closed.
money|i paid for lunch with a really good story.
dating|broke up with my horoscope. we want different things.
fashion|found one glove. now i'm looking for one hand's worth of plans.
movies|i watched a movie backwards and everyone got better.
gym|i ran today. there were geese.
school|got my diploma laminated so i can use it as a tray.
drama|someone left a chair in my yard. a message? a gift? i sat in it.`,
rocco: `gym|Doctor said "light activity". I bought a smaller ramp.
sports|Invented a sport today. It's like tennis but there's a hill and no ball.
gaming|I play racing games with my feet now. New high score.
food|Protein pancakes. One got stuck on the ceiling. Bonus pancake for later.
sports|Anybody got forty mattresses? No reason.
gym|You miss every wall you don't run at.
pets|My neighbor's dog jumped my ramp. First try. I've never been prouder or more jealous.
work|Got fired from the bouncy castle place. "Too much bounce." Is that a thing?
sleep|You ever sleep with a helmet on? You wake up READY.
music|My jump song is a lullaby. Keeps me calm on the way down.
movies|They said the actor does his own stunts. So do I, and nobody even asked me to.
dating|Took a girl to see the ramp. She said "is this it?" Yeah. It is. It's beautiful.
travel|Every bridge is a question. (Mom, I'm kidding.)
fashion|Got my cast signed by the whole waiting room. Best shirt I own.
school|Physics is just the list of stuff that got me.
money|I spend eighty percent of my income on tape.`,
vivienne: `food|I was served a deconstructed pie. I have asked them to put it back.
fashion|A man on the train wore brown with intention. There is hope.
movies|I left the premiere early, so as to be seen leaving.
music|The string quartet played beautifully, for people who were chewing.
food|The bread arrived cold. The waiter and I are both different now.
fashion|If your hat needs explaining, it is a sentence, not a hat.
drama|I was seated beside someone I once reviewed. We passed the salt like diplomats.
travel|The hotel called it a "sea view". I saw a sea of cars.
movies|Three hours long, and the best role went to a staircase.
work|My editor asked for "something positive". I sent her the weather.
music|A street musician played one wrong note, held it, and made it right. Four stars.
dating|He brought carnations. I brought a coat, and used it.
sleep|I retire at ten, and I am discussed until midnight.
pets|I met a greyhound with better posture than the entire guest list.
money|One should never discuss money. It was, however, four hundred dollars.
gym|I took the stairs. I shall be taking no questions.`,
ignatius: `drama|Someone on this app is not who they say they are. I have narrowed it to everyone.
pets|The cat was in the window at nine. At ten, a different window. Same cat? I wonder.
money|My client paid me in plums. A joke at my expense, or a warning?
sleep|I have watched the same lamp post for six nights. It cracked first.
work|Business is brisk. One lost umbrella, two suspicious bakers.
food|The baker says it is a "baker's dozen". Then who, I ask, took the fourteenth?
drama|I followed a man for three miles. He was following me. We had lunch.
travel|I have taken a room above the station, under the name Gerald.
movies|I solved the mystery film in four minutes. It was a romance.
fashion|New coat. Eleven pockets. I have already lost something in the ninth.
pets|I interviewed a parrot today. He repeated my questions. Clever.
music|A piano was heard at midnight. No one here owns a piano. No one here admits to it.
school|I gave a talk at the school on observation. I left my hat there.
sleep|Dreamed I solved a case. Woke up and it was still open.
gaming|Lost at chess to a child. She would not reveal her methods.
dating|A woman winked at me, or had something in her eye. The file stays open.`
};
const posts = {}; for (const k in T) posts[k] = T[k].split('\n').map((l) => { const i = l.indexOf('|'); return { t: l.slice(0, i), x: l.slice(i + 1) }; });

// Feuds: two people, two days of build-up, then an ending that depends on whose side the player took.
const feuds = [
  { a: 'marcus', b: 'vivienne', about: 'a jacket', days: [
    { t: 'fashion', by: 'a', x: 'Vivienne Locke called my jacket "a cry in wool". It was custom.', re: [['b', 'I said a whimper. A cry has range.'], ['juno', "i'd wear it on a boat."]] },
    { t: 'fashion', by: 'b', x: 'Mr. Vale has sent me a chart about his jacket. The chart was better cut.', re: [['a', 'The chart has sources. Your review had a sigh.'], ['dee', 'Not the chart, Marcus.']] }],
    endA: { t: 'fashion', by: 'b', x: 'I have been to see the jacket again. In daylight, it has a shoulder worth defending. That is all.', re: [['a', "I'm framing this."]] },
    endB: { t: 'fashion', by: 'a', x: "I've donated the jacket. For space reasons. Unrelated to anything.", re: [['b', 'The space thanks you.']] } },
  { a: 'juno', b: 'ignatius', about: 'a stolen hat', days: [
    { t: 'drama', by: 'b', x: 'My second-best hat has vanished. Juno Fitch was seen near the hedge. I accuse no one. I accuse Juno.', re: [['a', "a hat found me. that's different."], ['tobias', 'I have a spare hat, if that would help.']] },
    { t: 'drama', by: 'a', x: "ignatius plum has been in my yard for two days dressed as a shrub. i've been watering him.", re: [['b', 'A shrub hears a great deal. I am also quite damp.'], ['priya', "I'd let him dry out before the trial."]] }],
    endA: { t: 'drama', by: 'b', x: 'The hat was on my own head. The case is closed, and we shall not speak of it.', re: [['a', 'i told you a hat finds you.']] },
    endB: { t: 'drama', by: 'a', x: "ok i had the hat. the geese were wearing it in shifts. it's washed and it's in the mail.", re: [['b', 'Justice! It smells of pond, but it is justice.']] } },
  { a: 'rocco', b: 'priya', about: 'a lighthouse jump', days: [
    { t: 'work', by: 'a', x: 'Hypothetically, how tall is a lighthouse? Asking for a mattress.', re: [['b', 'No.'], ['juno', 'yes.']] },
    { t: 'work', by: 'b', x: 'I have put up a sign that says NO JUMPING. It has a drawing of Rocco on it.', re: [['a', "She got my good side! Still doing it though."], ['tobias', 'I can lend you my stop sign, Priya.']] }],
    endA: { t: 'sports', by: 'b', x: 'Compromise: Rocco may jump off the bottom step. We held a ceremony. He stuck the landing.', re: [['a', 'BIGGEST DAY OF MY LIFE. Eight inches of pure air.']] },
    endB: { t: 'sports', by: 'a', x: 'Calling off the lighthouse jump. Priya showed me the old wreck photos and made me cocoa. Good talk.', re: [['b', 'He asked if the wrecks were "sick". Progress.']] } },
  { a: 'dee', b: 'marcus', about: 'splitting a bill', days: [
    { t: 'money', by: 'a', x: 'Marcus Vale just sent me a request for $1.85. For "shared bread".', re: [['b', 'You had three pieces. I had one. It adds up.'], ['vivienne', 'One does not itemize bread.']] },
    { t: 'money', by: 'b', x: 'For everyone asking: the bread was $7.40. I rounded down. I was generous.', re: [['a', "I paid him in pennies. They're in his mailbox. All of them."], ['ignatius', 'I counted one hundred and eighty-four. One is missing.']] }],
    endA: { t: 'food', by: 'b', x: "I've canceled the bread request. I also bought a loaf and left it on Dee's step. It's a tax thing.", re: [['a', "He cut it into even slices. I'm crying."]] },
    endB: { t: 'food', by: 'a', x: "Fine. I looked at the receipt. I had FOUR pieces. Marcus, I owe you sixty-two more cents and a hug.", re: [['b', "I'll take the cents."]] } },
  { a: 'tobias', b: 'rocco', about: 'a ramp by the crosswalk', days: [
    { t: 'sports', by: 'a', x: 'A young man has put a ramp by my old crosswalk. In forty years, nobody ever crossed that road upward.', re: [['b', "Sir, with respect, that's what makes it cool."], ['dee', "Rocco, that's TOBIAS."]] },
    { t: 'sports', by: 'b', x: 'Mr. Wren stood in front of my ramp with a stop sign for three hours. The man is a wall. Respect.', re: [['a', 'I brought a folding chair and a pear.'], ['priya', "I've seen storms with less resolve."]] }],
    endA: { t: 'school', by: 'b', x: "Moved the ramp to the empty lot. Mr. Wren gave me a whistle. I'm official now.", re: [['a', 'Two short blasts means stop, son.']] },
    endB: { t: 'gym', by: 'a', x: 'I went over the ramp. On my bicycle. At a sensible speed. I understand now.', re: [['b', 'MR. WREN GOT AIR. I have never yelled so loud.']] } },
  { a: 'vivienne', b: 'juno', about: 'a one-star band review', days: [
    { t: 'music', by: 'a', x: 'I attended a concert of four triangles. One star. The star was for the exit.', re: [['b', "that wasn't the exit, that was our fifth member."], ['marcus', 'You paid for that?']] },
    { t: 'music', by: 'b', x: 'our new song is called "vivienne". it is eleven minutes of a door closing.', re: [['a', 'I listened. The door shows promise.'], ['rocco', "I've got a bad hinge if you need a solo."]] }],
    endA: { t: 'music', by: 'b', x: 'vivienne was right. we needed a tune. we got one. it lives in a shoebox.', re: [['a', 'Two stars. You may tell people.']] },
    endB: { t: 'music', by: 'a', x: 'I have returned to the triangles. I wept at the seventh minute. Four stars, and I shall deny it.', re: [['b', 'she played the encore. she was GOOD.']] } }
];
root.Life = { posts, feuds };
if (typeof module !== 'undefined') module.exports = root.Life;
})(typeof window !== 'undefined' ? window : globalThis);
