// All the words in the game. Data only: change a line here and nothing else needs to change.
(function (root) {
const W = {};

W.topics = {
  food: 'food', sports: 'sports', dating: 'dating', money: 'money', music: 'music', movies: 'movies and TV',
  gaming: 'games', work: 'work', school: 'school', pets: 'animals', gym: 'working out', sleep: 'sleep',
  fashion: 'clothes', travel: 'travel', drama: 'drama'
};

// Topic lines. + support, - disagree, ~ tease, ? curious. Five of each, split by |
const T = {};
T.sweet = `
food
+Now I'm hungry and happy.|Good food fixes most of a day.|You always know what tastes right.|Save me a plate and we're even.|That's a meal with some love in it.
-I'd cook that differently, but I'd still eat with you.|My stomach respectfully votes no.|I tried to agree and my taste buds left.|We can be close and order separately.|I love you, not that on a plate.
~You'd review a cracker if it looked at you nicely.|Somebody post a warning before the kitchen catches fire.|You say that with sauce on your shirt, I can tell.|The snack drawer just filed a complaint about you.|Your fridge light knows all your secrets.
?What did you have with it?|Is this a family recipe or a brave accident?|What's the best thing you've eaten this month?|Are you cooking or am I bringing takeout?|Would you make it for a crowd?
sports
+This is why we wear the lucky socks.|I cheered so loud the neighbors joined in.|Win or lose, I like watching with you.|That team has my whole heart today.|You called it, and I'll tell everyone.
-I watched the same game and saw something else.|I can't go with you on that one, teammate.|My scorecard disagrees, gently.|I think you're being hard on the players.|That's a kind way to be wrong about sports.
~You pulled a muscle just watching, didn't you?|The coach is so lucky you have a couch.|You yelled at the screen again. I heard it.|I've seen you throw. Let's be humble.|Your lucky shirt needs a wash, champ.
?Who are you rooting for this year?|Did you ever play?|Are you watching live or hiding from spoilers?|Who taught you to love the game?|What was the moment that got you?
dating
+You deserve somebody who saves you the last bite.|My heart is doing a little dance for you.|Whoever gets you is lucky.|Good. Aim for kind, cute comes second.|I'm already picking an outfit for the wedding.
-I'd slow down a little on that one.|I'm not sure that's how hearts work.|I want better for you than that.|Love is softer than you're making it sound.|I have to disagree, and I brought tissues.
~You practiced that in the mirror, didn't you?|I've seen you wave at someone waving past you.|Three heart emojis and suddenly you're a poet.|Your crush can probably hear you typing.|Please don't name the kids before the first coffee.
?Do they make you laugh?|Okay, how did you two meet?|Are you nervous or is that just me?|What did they say back?|Does this person know they're in a post?
money
+Small steps count. I'm proud of you.|Your future self just sent a thank-you card.|Being careful with money is a kind of self-care.|That's how a rainy-day jar gets full.|You earned it, so breathe a little.
-I don't think a price tag settles that.|I'd keep that cash in your pocket.|I worry that one costs more than it says.|My piggy bank and I both disagree.|There are richer things than that, honestly.
~Your wallet just asked me for a hug.|You bought one more little treat, didn't you?|The budget lasted a whole morning. Beautiful.|I found a coin on the street and thought of you.|You round up when it's fun and down when it's not.
?Are you saving up for something special?|What would you do with a little extra?|Did you sleep on it first?|Is this a need or a treat?|Who taught you about money?
music
+I have that feeling on repeat now.|A good song can carry you home.|You always find the ones that make me cry nicely.|I turned it up and danced with the broom.|That belongs on the road trip playlist.
-My ears went another way on this.|I gave it three listens and a hug, still no.|I like it quieter than that.|We might need separate headphones for this friendship.|I'm glad it makes you happy. It makes me skip.
~I've heard you sing in the car. The car has too.|You only know the chorus and that's fine.|The shower called. It wants its star back.|You clap on every beat except the right one.|Someone hide the karaoke microphone.
?What were you doing the first time you heard it?|Is it a crying song or a windows-down song?|Who else should I listen to?|Would you play it at a party?|Do you play anything yourself?
movies
+I laughed, I cried, I spilled the popcorn.|That's a blanket-and-couch classic.|You have such good taste in stories.|I'd watch it again tonight with you.|The ending stayed with me all week.
-I wanted to love it as much as you do.|That one put me to sleep, sweetly.|I was rooting for the other character.|I think the story deserved better.|We watched it together and saw two different things.
~You talked through the whole thing, didn't you?|You cried at the trailer. I was there.|One more episode, you said, at midnight.|You always guess the ending and always miss.|The popcorn never made it past the previews.
?No spoilers, but did you cry?|Who was your favorite?|Should I watch it alone or with company?|Is it better than you expected?|What do we watch next?
gaming
+Look at you go. I'd join your team.|You stuck with it, and that's the real win.|Games are better when you're in the lobby.|I don't know the buttons but I'm cheering.|That sounded hard and you did it anyway.
-I think the cozy ones are better.|I'd take the slow route and pick flowers.|I don't see it that way, player two.|It's not the game for me, but have fun.|I tried it and the tutorial beat me.
~The controller did nothing wrong, put it down gently.|You blamed the lag again, sweetheart.|You named your character after yourself, didn't you?|Your chair has a you-shaped dent now.|One more round has a different meaning in your house.
?Can I play or do I just bring snacks?|What are you stuck on?|Who do you usually team up with?|Is it relaxing or does it make you shout?|What was your very first game?
work
+You work so hard. I hope they notice.|That place is lucky to have you.|You handled that with real grace.|Clock out proud today.|Put your feet up, you've earned it.
-I think you should rest instead.|No job is worth that much worry.|I'd give your coworkers one more chance.|I don't agree, but I brought you a coffee.|That's the tired talking, I think.
~You've had that same mug in your hand since morning.|Your out-of-office message is your best writing.|You said "quick question" and it took an hour.|I bet your desk plant is doing the real work.|You waved goodbye on a call and couldn't find the button.
?Did you take a real lunch?|Is it the job or the people?|What would you do if you could do anything?|Did anyone say thank you?|How long have you been there now?
school
+You're smarter than any one grade.|I'd put that on my fridge.|Keep going, you're closer than you think.|Learning looks good on you.|One page at a time, you've got this.
-I think that class was trying to help you.|I'd give the teacher a little credit.|Skipping it won't feel as good as you think.|I remember it differently, fondly even.|I don't agree, but I'll quiz you anyway.
~You highlighted the whole page again, didn't you?|The night before is not a study plan, dear.|Your pencil case is nicer than your notes.|You raised your hand to ask for the bathroom.|I bet the book is still in its wrapper.
?What's your favorite subject, really?|When is it due?|Do you have a study buddy?|What made you want to learn that?|Did you eat before class?
pets
+Please tell them I said hello.|That is the best face on this whole app.|Animals know a good person when they meet one.|Give them a treat from me.|My whole day got softer.
-I'm more of a wave-from-a-distance person.|I think they'd choose a different human sometimes.|I love them, but not on my pillow.|I have to disagree on behalf of the couch.|I think they need less costume and more nap.
~We both know who runs that house.|They have a better haircut than you.|You talk to them in that voice, don't you?|They only love you for the snacks.|You have two photos of family and nine hundred of them.
?What's their name?|Do they sleep on the bed?|What's the silliest thing they've done?|Can I pet them, even in theory?|Who picked who?
gym
+Your body is saying thank you, in its sore way.|Showing up is the hard part and you did it.|I stretched just reading this. Proud of you.|Strong looks lovely on you.|Drink some water and take a bow.
-I believe in a nice walk instead.|Rest is part of it, you know.|I don't think it needs to hurt that much.|You were wonderful before the workout too.|I'd skip it and hug someone.
~You took the elevator up to the treadmill.|You grunted at a two-pound weight, bless you.|The mirror did more reps than you did.|Those shoes have never met a road.|You can't lift the jar lid, we've been over this.
?How do your legs feel today?|Do you go alone?|What got you started?|Are you doing it for you?|Did you stretch, honestly?
sleep
+Rest is not a reward, you're allowed.|I hope your pillow is cold on both sides.|Naps are tiny vacations.|Close the app and close your eyes. I'll be here.|A good night's sleep forgives a lot.
-I'm an early bird, I can't agree.|I think you need more than that, love.|One late night is fun. Five is a cry for soup.|I don't trust a day that starts at noon.|Coffee is not the same thing as rest.
~You said "five more minutes" two hours ago.|Your alarm has given up on you.|You're typing this from under a blanket.|I bet you have pillow lines on your face.|You yawned and now I'm yawning. Rude.
?Did you dream about anything good?|How many hours did you really get?|What's keeping you up?|Are you a one-pillow or a fort person?|Have you tried warm milk?
fashion
+You could wear a curtain and pull it off.|That color loves you back.|You walked in and the room smiled.|Wear what makes you feel like you.|I want one in my size, please.
-I liked the old one better on you.|I'd be cold in that, so I vote no.|I think comfy should always win.|It's not for me, but wear it proudly.|I'd lose one layer and gain a scarf.
~The tag is still on, sweetheart.|You own nine of those in the same color.|Those shoes are cute and you'll be barefoot by eight.|You changed four times and wore the first one.|Your laundry chair must be so stylish.
?Where did you find it?|Are you dressing up for someone?|Is it as comfy as it looks?|Can I borrow it?|What would you wear every day if you could?
travel
+Send me a postcard, an actual one.|You come back lighter every time you go.|Pack a snack and a little courage.|The world is lucky to meet you.|I'm so happy you get to see it.
-I'd rather have a slow weekend at home.|I think the best view is your own porch.|That's too many steps for my knees.|I'd pick somewhere quieter for you.|I don't think you need to go far to feel new.
~You packed six outfits for one night.|You'll be lost by lunch and loving it.|You clapped when the plane landed, didn't you?|Your suitcase needs its own seat.|You'll come home with a magnet and a sunburn.
?Who are you going with?|Window seat or aisle?|What's the first thing you'll eat there?|Is this a rest trip or a running-around trip?|Where did you feel most at home?
drama
+I'm on your side, and I brought snacks.|You didn't deserve that.|Let it out, we're listening.|You kept your dignity, and that's plenty.|I'd stand next to you in any group photo.
-I think there's another side to this.|I'd call them before I posted about them.|Someone's feelings got hurt here, maybe two people's.|I don't love this for anybody.|Let's not do this in front of everyone.
~You said no drama and then wrote a paragraph.|I had to sit down and get a cookie for this one.|You "don't care" in a lot of words.|The group chat must be on fire.|This has three acts and a costume change.
?Are you okay, though?|Did you two talk it out?|When did it start?|What would make it right?|Do you want advice or a hug?
`;
T.dry = `
food
+Correct. I checked.|Finally, a meal worth the electricity.|I'd eat that without complaining, which is my highest rating.|This is the most sense you've made all week.|Approved. Next course.
-I've had better from a vending machine.|That's not a flavor, that's a decision.|I've read the menu and I decline.|No. And I was hungry.|A bold thing to say about something you chewed.
~You burn cereal.|Great review from someone who owns one fork.|The smoke alarm is your dinner bell.|You called it plating. It was a pile.|You ate over the sink again.
?Who allowed this?|Is that a serving or a dare?|Did it come with instructions?|And you'd order it twice?|What did the kitchen look like after?
sports
+The numbers agree with you. Annoying.|Fair. The defense was a rumor.|A reasonable sports opinion. Mark the date.|I had the same note, in smaller handwriting.|That was good, and I don't enjoy saying it.
-The scoreboard has a different theory.|You watched the highlights and called it research.|That's a take you'd delete by the fourth quarter.|I've seen better analysis on a foam finger.|Incorrect, but loud. Classic fan.
~You got winded opening the stadium app.|The team will be crushed to lose your support from the couch.|You've retired from more sports than you've played.|Your fantasy team is well named. It isn't real.|You called a timeout to find the remote.
?Based on which game?|Do you have a stat or just a feeling?|Would you say that to the goalkeeper?|Is this about the sport or the snacks?|And last season you said what, exactly?
dating
+Good for you. I mean that, briefly.|Two people being decent. Rare. Keep it.|That's healthier than I expected from this app.|I'd give it better odds than most.|Fine. That was sweet. Moving on.
-That's not romance, that's a calendar conflict.|I'd bet against it, and I don't bet.|You've confused attention with interest.|One of you is on a date. The other is in a meeting.|No. Reread your own message.
~You left yourself on read.|Your type is "unavailable by Thursday".|You rehearsed being spontaneous.|I've seen warmer exchanges with a parking meter.|You brought a spreadsheet to a candlelit dinner.
?Do they know they're dating you?|How long is this one scheduled for?|What did their last post say?|Who texted first, honestly?|Is this love or poor lighting?
money
+Sensible. I almost felt something.|The math holds.|That's the first good financial decision on this feed.|Boring and correct. My favorite.|Your bank will be confused, but pleased.
-That's not an investment, it's a purchase with a speech.|The math left the room.|I'd rather bury it in the yard.|You're describing how people lose money.|A receipt would disagree with you.
~Your savings account is mostly decorative.|You split a coffee into four payments.|You've got champagne plans and tap water funds.|You checked the balance with one eye closed.|It was on sale, so you bought three problems.
?What's the return, in actual numbers?|Did you read the fine print?|Whose money are we discussing?|And the rent?|Is there a plan, or just a mood?
music
+I didn't skip it. That's applause.|Good song. I'll deny saying so.|The bass line did its job, unlike most of us.|Tolerable, and I've played it six times.|You found one. Even a stopped clock has a playlist.
-I've heard better hold music.|That's a ringtone with ambition.|It's two minutes of someone looking for the melody.|I listened. I'd like that time back.|The best part was the ending. It stopped.
~You sing it like the lyrics owe you rent.|You liked them before they were good, apparently.|You own the shirt and one song.|Your playlist is called "vibes" and it's a cry for help.|You air-drummed and still missed the beat.
?Is that the whole song?|Do you like it or did it play twice?|What does the drummer know that we don't?|Did you hear it on purpose?|Headphones, I hope?
movies
+Well made. I looked at my phone only once.|Agreed. It respected my time.|A rare film that knew when to end.|I'd rewatch it, on a slow day, alone.|Good story. No notes. Fine, one note.
-It was two hours long and I felt every one.|The plot had an exit and didn't take it.|I've seen tighter writing on a shampoo bottle.|It needed an editor and a nap.|The best performance was by the lamp.
~You explained it to the person who wrote it.|You watched it at double speed and called it cinema.|You paused it eleven times for snacks.|Your favorite scene was the credits.|You cried at a commercial, let's keep perspective.
?Did you finish it?|Was that the plot or a summary of it?|Who asked for the sequel?|Subtitles on, I assume?|Is this a review or a grievance?
gaming
+Efficient. I respect the route.|That took skill, or a very long weekend.|A clean win. No speech needed.|Good game. The menus alone deserve credit.|You read the tutorial. It shows.
-You lost to a door.|That's a skill issue with extra paragraphs.|The game is fine. It's the player that needs a patch.|Overrated, and the map agrees.|I've had more fun updating the console.
~Your lag has a name and it's your thumbs.|Forty hours in and you're still in the first village.|You bought the hat before you learned to jump.|The bots asked for a new teammate.|You rage quit a farming game.
?What rank, exactly?|Did you win or did they disconnect?|How many hours? Be honest.|Is the headset for show?|Who was carrying whom?
work
+Correct. That could have been an email.|You did the job and they'll discuss it for a month.|Reasonable. Put it in writing.|That's the most productive thing I've read today.|Competence. In this economy.
-That's called a job.|Your manager may have a point. I hate it too.|I'd have stayed quiet and kept the lunch hour.|You're not overworked, you're over-meeting'd.|I don't think HR will see it that way.
~You circled back and got lost.|Your camera was on. We all saw the nap.|You typed "per my last message" with your whole chest.|Your busiest hour is the one before lunch.|You've been "wrapping up" since Tuesday.
?Is there an agenda?|Who scheduled this?|Are they paying you for the opinion too?|What does your job title mean?|Did you reply all?
school
+That's correct, and you even showed your work.|Good. Knowledge is hard to repossess.|A passing grade in common sense, too.|Fair point. The syllabus had it coming.|You studied. It's an unusual strategy.
-The assignment was clear. I read it.|That's not a hot take, that's a late one.|The teacher will survive your review.|You've blamed everything but the clock.|I'd mark that wrong and write "see me".
~Your bibliography is one link and a prayer.|You peaked at show and tell.|You've sharpened that pencil for an hour.|Your notes are a drawing of a boat.|The dog has eaten better homework than that.
?Did you read the question?|What's the actual deadline?|Is this studying or posting?|How many pages is "almost done"?|Was it on the test or not?
pets
+Good animal. Better manners than most users.|I have no criticism of the animal.|Finally, some quality content.|They look like they pay their taxes.|I'd trust that face with my keys.
-They're plotting. I can see it.|That's a roommate who doesn't pay rent.|I respect them. I don't want them on me.|The furniture has a different account of this.|They didn't agree to be posted.
~The animal is clearly the brains.|You were walked today. Congratulations.|They've heard you sing and stayed. Loyalty.|You paid full price for a toy and they chose the box.|They have a routine. You have a snooze button.
?Do they have their own account?|Who's in charge at night?|What do they think of you?|Are they always that disappointed?|Is that a bed, or was it your sweater?
gym
+Consistent. I respect consistent.|You went and you left. Perfect visit.|That's real progress. Don't get weird about it.|Good form. I assume.|You did the hard thing and only posted once.
-If you lifted it and didn't post, it still counts.|That's not a workout, that's a photo shoot.|I've read the pamphlet. That isn't how knees work.|Pain is a message. You've muted it.|Stairs exist and they're free.
~Leg day remains a theory.|You rest between sets like it's a holiday.|You own more bottles than biceps.|You stretched for the camera and pulled something.|You've been "starting Monday" for a year.
?How many reps, without rounding?|Did anyone ask for the shirt to come off?|Is the pump in the room with us?|What happens on rest day, more posts?|Do you put the weights back?
sleep
+Sleep. The only trend I support.|Bed by ten. An icon.|Agreed. Consciousness is overrated.|A solid plan with a pillow at the end.|That's the healthiest post here.
-You're not nocturnal, you're scrolling.|Four hours isn't a personality.|Coffee is a loan. It's due.|A nap at six is a mistake with a blanket.|I've seen your timestamps. No.
~You're posting this with your eyes shut.|Your alarm is more of a suggestion.|You went to bed early and brought the phone.|You've been tired since I met you.|You fell asleep mid-sentence and it was your best work.
?Then why are you online?|How many alarms, total?|Is that tired or bored?|What time did you put the screen down?|Was it a nap or a small coma?
fashion
+It fits. That's most of it.|Clean. Nothing to fix.|You dressed like you'd read the invitation.|I'd wear it, and I don't say that. Or much.|Good coat. Coats rarely lie.
-It's a lot of outfit for a grocery run.|The hat is doing something illegal.|It looked better on the hanger, resting.|That's a costume with pockets.|The pattern is arguing with the other pattern.
~You're one belt away from a pirate.|You ironed the front. Only the front.|Those sunglasses are working overtime indoors.|It says "effortless" and took two hours.|You dressed for a yacht and you're at a bus stop.
?On purpose?|Was there a mirror?|How much, and be honest?|Is that vintage or just old?|What are the pockets for, if not hands?
travel
+Good choice. Fewer people, better soup.|Leave early, pack less. You've understood it.|I'd go. I'd complain, but I'd go.|That looks peaceful. Suspicious, but peaceful.|A trip with a plan. I'm moved.
-You flew six hours to look at your phone.|It's a line with a gift shop at the end.|I've seen it online. It was closer.|The airport took the joy out before you landed.|You could have been uncomfortable at home for free.
~You found yourself, and yourself had lost the passport.|You said "hidden gem" with four hundred people behind you.|You learned one phrase and it was "sorry".|Your carry-on has never been carried on.|You took a photo of the wing. Of course.
?Did you see it or just photograph it?|How long was the layover?|What did it cost, with the snacks?|Is this a trip or an escape?|Would you go back without the camera?
drama
+You're right, and it'll be ignored.|That was handled better than it deserved.|The evidence favors you.|I read it all. You have a case.|Good boundaries. Laminate them.
-This is a private conversation with an audience.|I counted three sides and you posted one.|You lit it and now you're coughing.|I'd have closed the laptop.|You could both be wrong. I'd fund that study.
~You "said what you said" and then edited it.|Seven paragraphs about being unbothered.|You brought a megaphone to a whisper.|I made popcorn. It's stale already. Hurry up.|You unfollowed them and then checked. Twice.
?Is there a timeline of events?|Who else was in the chat?|What did you leave out?|Do you want to win or be done?|And who started it, in your version?
`;
T.chaos = `
food
+I would fight a goose for a bite of that.|Put it in a bucket, I'm on my way.|This healed something in my knees.|I just ordered twelve and I regret zero.|Somebody give this plate a trophy and a cape.
-That's not dinner, that's a trap for raccoons.|I'd rather lick a doorbell.|My tongue packed a bag and left.|I showed this to a pigeon and it walked away.|Jail. For the food. And the fork.
~You'd put ketchup on a birthday cake.|You microwaved it with the spoon in, didn't you, legend.|Your blender is scared of you.|You eat soup like it's a race.|I've seen you lose a fight to a taco.
?Would it survive being thrown?|Can I eat it with my hands, legally?|What if we deep fried it?|How many could you eat before the sirens?|Is it better at 3 a.m. in a parking lot?
sports
+I ran into a wall celebrating. Worth it.|Tattoo that score on my forehead.|My voice is gone and so is my lamp.|I tackled a beanbag in their honor.|Release the confetti, I already ate some.
-I flipped a table and it was a trampoline.|My mascot costume and I are insulted.|No way, I'd bet my left shoe against it.|That's the worst play since I tried bowling uphill.|Boo. And I'm booing from a tree.
~You'd get subbed out of a staring contest.|You threw the ball and it filed for divorce.|You stretch before pressing play.|You got a red card at mini golf.|You run like there's a bee in the plan.
?What if the ball was on fire, though?|Could we beat them with nine kids and a dog?|Who's got the most dangerous mascot?|Can I play in roller skates?|Do they let you headbutt the trophy?
dating
+KISS IN THE RAIN, I'll bring the hose.|I'm crying into a burrito for you.|Marry them at a skate park, trust me.|My heart did a backflip and landed it.|I'd ride a shopping cart to that wedding.
-Run. Take the bread basket and run.|That's a red flag with a marching band.|My ex did that and now he's a lighthouse guy.|Nope, throw the phone in a lake.|I'd rather date a ceiling fan.
~You flirted with a mannequin once, for ten minutes.|You wrote "u up" to the pizza place.|You fall in love every time a door gets held.|Your pickup line gave a man hiccups.|You winked with both eyes. That's a blink.
?Would they help you steal a canoe?|Are they real or did you win them at a fair?|Can they do a cartwheel?|What's their zombie plan?|Do you want me to follow them in a bush costume?
money
+We're rich, everybody get in the fountain.|Buy a boat, name it after my cousin.|I'd frame that dollar and kiss it goodnight.|Cha-ching, I just did a knee slide.|Put it all in a jar and shake the jar.
-Spend it on a cannon like a normal person.|I ate a coupon and learned more.|Money's just paper that went to college.|Bad plan, needs more fireworks.|I traded my savings for a unicycle and I'm fine.
~You Venmo'd a wishing well.|You've got four dollars and a dream, and the dream's overdrawn.|Your piggy bank left for a better family.|You tried to pay with a cool rock.|You budgeted for snacks and forgot shelter.
?How many trampolines is that?|What if we bought a haunted van?|Can you lend me eleven bucks and a ladder?|Is it legal to pay in quarters, all quarters?|Would you do it again for a sandwich?
music
+I headbutted the ceiling, ten out of ten.|My neighbors know every word now, sorry.|Play that at my funeral and at my birthday.|I moshed in the cereal aisle.|This song made me quit a job I don't have.
-It sounds like a drawer of forks falling in love.|My speakers threw up.|I'd rather listen to a goat with a kazoo.|Unplug it, unplug the whole street.|That beat owes me an apology and a sandwich.
~You dance like the floor's giving you news.|You hit a high note and a dog called a lawyer.|You play air guitar and it's out of tune.|You got kicked out of a silent disco for noise.|You rapped once and it rained frogs.
?What if it was ten times faster?|Can we crowd surf in a library?|Is there a version with screaming?|Do I need a permit to blast this?|Who's got a tambourine and no plans?
movies
+I stood on my chair, the usher cried too.|That villain can have my car.|I yelled "YES" and it was a quiet scene.|I'm building the costume out of bread.|Best thing on a screen since that one fish.
-Not enough explosions, and I counted zero.|I snuck out through a vent.|I've seen better acting from a traffic cone.|It needed a shark. Everything needs a shark.|I threw popcorn, then I threw me.
~You got scared by the studio logo.|You dressed up for it and it was a laundromat.|You'd be the first one eaten, and you'd help.|You clapped for the exit sign.|You tried to skip the ad at the theater.
?Does the dog live? DOES THE DOG LIVE?|How many times does something blow up?|Would I survive it with just a ladle?|Is there a horse in it?|Can we act it out in the yard tonight?
gaming
+I threw my chair in joy, it's in a tree.|You're cracked, somebody check the batteries.|Carry me, I weigh nothing, I'm all vibes.|Final boss? More like final snack.|I screamed "LET'S GO" at a funeral-quiet bus.
-That game bit me and I bit back.|Delete it and play tag with a wasp.|I beat it with my elbows and felt nothing.|Bad game, the horse can't even drive.|The controls were designed by an octopus.
~You got jumped by the tutorial guy.|You paused an online match, king of time.|You pressed every button and one was the toaster.|Your team votes to respawn without you.|You lost at solitaire and blamed your partner.
?Can you pet the final boss?|What if we play it blindfolded with oven mitts?|Is there a fishing part? There's always fishing.|Who's down to 1v1 on a rooftop?|How many snacks deep are you?
work
+Quit and join my circus, we have dental gum.|You're the boss now, I made you a crown.|Slide down the banister on your way out.|Ring the bell, flip the sign, HOME TIME.|They should name the good stapler after you.
-Just moo when they ask for the report.|Boring, set off a glitter thing.|I'd have eaten the memo.|Jobs are just school with worse chairs.|Not me, I got fired from a lemonade stand.
~You printed your face and now you're employee of the month.|You hid in the supply closet and got promoted.|You replied "love you" to the whole company.|You raced the office chair and lost to the chair.|You put soup in the coffee machine. Icon.
?Is there a slide in the building?|What happens if everybody naps at once?|Can I come in wearing a horse head?|Who do I wrestle for the good parking spot?|Does the boss know about the ferret?
school
+Big brain, get this person a bigger hat.|I learned one thing today and it was from you.|Straight A's, and the A is for AAAAH.|Throw the cap, throw the gown, throw the desk.|Science fair volcano, but make it real.
-Books are just loud paper, I'm outside.|I majored in recess and I'm thriving.|Homework should have to fight me first.|Boo, let the hamster teach it.|I ate the test and got a B.
~You brought an apple for the teacher and ate it.|You studied so hard you forgot your name.|You cheated off a kid who was also you.|You got detention from a crossing guard.|You asked to use the bathroom and moved to Peru.
?Can you minor in explosions?|What would happen if we released the frogs?|Is lunch still the best class?|Did the substitute make it out?|How many naps is a semester?
pets
+I'd take a pie to the face for that animal.|Put them in charge of the country.|I screamed and then I barked.|Give them a tiny motorcycle immediately.|That's my new emergency contact.
-That's a goblin in a fur coat, be careful.|It stole my sandwich with its eyes.|I'm on team lizard, sorry.|That creature owes me a shoe.|Too fluffy, I don't trust the fluff.
~They wear the pants and you wear the leash.|You barked first and we all heard it.|They've got more friends than you at the park.|You threw the stick and you fetched it.|They're faking the limp for ham.
?Can they ride a skateboard?|Would they win against a big goose?|What do they do when you leave, crimes?|Can I trade you a scooter for an afternoon with them?|Do they know any swear words?
gym
+Lift a car, lift a cop, lift my spirits.|You're made of bricks and good news.|I did one push-up in solidarity and died.|Flex so hard the lights flicker.|Protein for everybody, I brought a hose.
-I get my cardio from running from geese.|Weights are just heavy for no reason.|I pulled a hamstring reading this.|Nah, wrestle a vending machine like our ancestors.|My muscles are on vacation in my neck.
~You put the treadmill on zero and won.|You spotted yourself in the mirror and waved.|You curled a burrito for three sets.|You got stuck in the machine and called it yoga.|You sweat glitter and regret.
?Can you bench me? I'm holding a cake.|What if the weights were on wheels?|How many squats to jump a fence?|Do they let you nap on the mats?|Wanna race up a down escalator?
sleep
+Hibernate, coward. I mean that with love.|Nap so hard you wake up in another year.|I sleep in a hammock over a trampoline, it rules.|Pillow fort, NOW, bring the good flashlight.|Blanket cape on, world off.
-Sleep is just a loading screen.|I haven't slept since the pancake thing.|Bed's a trap, it's got a pocket for you.|Stay up, the moon's about to do something.|Boo, wake up, let's go bother a statue.
~You snore in three languages.|You fell asleep standing in a drive-through.|You drooled a map of Ohio.|You sleepwalked to my house and fixed the sink.|You set nine alarms and married the snooze.
?What if we both sleep on the roof?|Did the dream have the big duck in it?|Have you tried sleeping upside down?|Is it naptime or crime time?|Who's guarding the snacks while you're out?
fashion
+That fit just kicked my door in.|Wear it to court, you'll win.|I'd steal it off a scarecrow.|Shoes so loud my dog sat down.|You look like the final boss of brunch.
-You got dressed in a dryer, while it was on.|That shirt lost a fight with a fruit salad.|I've seen scarecrows with more plans.|Burn it, and then burn the ashes' outfit.|My eyes asked to speak to a manager.
~You wore socks as gloves and nobody stopped you.|Those pants have entered witness protection.|You're one feather from being a bird.|You got that at the lost and found, respect.|You've got a cape energy and no cape.
?Does it come in glow in the dark?|How many snacks fit in it?|Can you do a cartwheel in that?|What if we added spurs?|Is it flammable? Asking for a friend.
travel
+I'm in your suitcase, don't zip it hard.|Go, and bring me back a weird rock.|Get lost on purpose, best map there is.|I'd hitchhike there on a parade float.|Moon next, I've got half a rocket.
-I got banned from that whole coastline.|Too far, my scooter only turns left.|Nah, let's explore the abandoned mall.|Planes are just buses with secrets.|I went once and a seagull took my wallet.
~You got lost in a revolving door.|You asked for directions and joined a wedding.|You packed one sock and a cheese.|You waved at a boat and missed yours.|You'd get jet lag from an elevator.
?Is there a volcano, and can I see its face?|What's the weirdest thing on the menu?|Do they allow capes on the plane?|Can we get there by raft?|Who do I bribe for the window seat?
drama
+I'll bring the glitter cannon, say when.|You're right and I'm keying a cloud about it.|I've got your back and a bag of marbles.|Say it louder, I'm on a roof with a speaker.|Justice! And also nachos!
-Settle it with a thumb war, cowards.|I'm switching sides just to feel the wind.|Boring beef, somebody throw a pie.|I read half and picked a side at random. Not yours.|You're both wrong and I'm wearing a wig.
~You dropped the mic and it landed on your foot.|You slammed a beaded curtain.|You made an enemies list and laminated it.|You stormed out and forgot your shoes.|You started a feud at a petting zoo.
?Who do I pretend to be on the phone?|Is there footage? PLEASE say footage.|Can I sell shirts for this?|What did they throw, and did it stick?|Do we need disguises yet?
`;
T.grand = `
food
+At last, a palate among the ruins.|I tasted this sentence and it was seasoned.|History will remember the meal, if not the napkins.|One bows to a dish like that.|A triumph, served warm.
-I have known soups with more conviction.|A dish assembled by someone in a hurry to be forgotten.|I would not serve that to a rival, and I have several.|The garnish cannot save you now.|My spoon has retired in protest.
~You pronounced it wrong and ordered two.|I see the chef is a tin with a lid.|Your signature dish is toast, unsigned.|You swirled the glass, and it was juice.|The candlelight was merciful to that casserole.
?And with what, pray, was it paired?|Who trained this kitchen, and have they been told?|Was there a sauce, or merely a rumor of one?|Is the recipe secret, or simply unconfessed?|What did the second bite reveal?
sports
+A contest worthy of trumpets.|I do not follow sport, and yet I wept.|There was poetry in that final minute.|Commission the statue at once.|Grace under pressure, and under very bright lights.
-I have seen more tension at a garden party.|A tragedy in four quarters, with snacks.|The strategy appears to have been hope.|The crowd deserved an apology and a cushion.|You mistake noise for greatness, as crowds do.
~You were once out of breath from applauding.|Your athletic career lives entirely in anecdote.|You shouted advice at a professional. Magnificent nerve.|You wore the jersey, and the jersey sighed.|I believe your best event is sitting.
?Who, in your view, betrayed the plan?|Was it skill, or did fate lean in?|Which moment turned the tide?|Does the losing side write letters afterward?|What becomes of a hero in the off-season?
dating
+Ah, love. It has found you, and in decent lighting.|A romance with good posture. I approve.|Write it down, someone will want the letters.|The heart has chosen well, for once.|I shall lend you my second-best candlesticks.
-That is not a love story, it is a footnote.|I have seen warmer glances exchanged by portraits.|Dignity, my dear, is also a companion.|You are casting a lead who cannot act.|I foresee a letter, returned unopened.
~You sighed at a window and there was no one there.|You have fallen in love with a haircut.|Your love letter had a coupon on the back.|You practiced the entrance and tripped on the exit.|Three days, and already you say "we".
?Does this person write back in full sentences?|Who introduced you, and can they be trusted?|What did their silence sound like?|Is it devotion, or excellent tailoring?|Will there be a scene? I should like to dress.
money
+Prudence! I had thought it extinct.|A fortune begins with precisely such a sentence.|You hold a coin the way a duchess holds a grudge.|Splendid. Tell no cousins.|Thrift, worn well, is a kind of elegance.
-One cannot purchase taste, though you have tried.|That bargain will haunt you by candlelight.|I have watched great houses fall for less.|You have confused price with worth again.|The ledger weeps, and I weep beside it.
~Your fortune appears to be mostly buttons.|You tipped with a compliment.|You live like royalty, just before the revolution.|I believe that is a gift card, not an inheritance.|You were outbid on a lamp and mourned publicly.
?From where, exactly, did this fortune arrive?|Who else has seen the ledger?|Is it wealth, or merely this week?|What would you refuse to sell?|Does your accountant sleep?
music
+I closed my eyes and the century changed.|A melody with a spine. How rare.|The second verse knew something about me.|Encore, and I do not say it lightly.|Even the silence afterward was well composed.
-I have heard doors close with more feeling.|The chorus arrived like an uninvited uncle.|A noise in search of a reason.|Someone gave that song a drum and no supervision.|I left at the bridge, as one should.
~You hum it a half step below forgiveness.|You closed your eyes at the concert and missed the bus.|You claim perfect pitch and it claims otherwise.|I have heard your singing described as "brave".|You applauded between movements. We all turned.
?What does it remind you of, truly?|Was it written in heartbreak or in a hurry?|Which instrument is lying?|Do you hear the clue in the final note?|Who were you when you first heard it?
movies
+A masterpiece, and I have been cruel to masterpieces.|The shadows alone deserved an award.|I gasped, and I was raised not to.|At last, a third act with manners.|That final shot will outlive us.
-Two hours of handsome people misplacing a plot.|I guessed the culprit from the poster.|The dialogue was delivered, like a parcel, to the wrong house.|A sequel to a question nobody asked.|Even the curtains looked away.
~You wept at the part with the lawyer.|You call it cinema and watched it on a bus.|You applauded the twist everyone else had met.|You quoted it wrongly, with a hand on your heart.|I hear you napped through the revelation.
?And whom did you suspect?|Did the ending answer, or merely stop?|What was in the letter, do you think?|Which character lied first?|Would you see it again knowing what you know?
gaming
+A quest completed with honor and very few breaks.|You wielded those buttons like a rapier.|The dragon spoke well of you, I'm told.|A strategist! Under that blanket, a strategist.|I salute the victory, though I fear the soundtrack.
-You have conquered a kingdom that has an off switch.|I found the castle drafty and the plot thinner.|A hero would have read the map.|I'd sooner play chess with a ghost.|All that armor and not one good line.
~You were bested by a mushroom.|You saved the realm and forgot to eat.|Your noble steed is stuck in a fence.|You named the sword and lost it in a river.|You bowed to a merchant and bought the wrong potion.
?What does the villain want, beneath it all?|Is there a secret door? There is always one.|Who guards the save file?|Did you spare anyone?|What clue did you walk straight past?
work
+Your labor deserves a better desk and a plaque.|An exit line worthy of the stage.|You bore the meeting like a saint in a painting.|Let the minutes show you were right.|Such diligence! It frightens the furniture.
-You are playing a minor role with great suffering.|I have seen revolutions begin with fewer memos.|The office is not a stage, though you gave a monologue.|I suspect the printer has its own version.|A complaint in search of a violin.
~You sighed so loudly it was added to the minutes.|Your title is long and your lunch is longer.|You delegated the task to a fern.|You called it a "vision" and it was a chart.|You carry that folder and it is empty. I know.
?Who benefits from this arrangement?|What was said after you left the room?|Is the promotion real or merely hinted?|Who has been moving the good chairs?|What would you put on the plaque?
school
+A scholar walks among us, in need of a sandwich.|Knowledge suits you better than most hats.|The library just stood a little straighter.|I'd have you at my table, beside the professor.|Bravo. Ignorance has lost a customer.
-The great minds did their reading, alas.|You have mistaken a deadline for a suggestion.|I find your thesis charming and unsupported.|One does not blame the exam for the answers.|Even my governess would have sighed.
~You cited yourself, and misquoted.|Your essay begins "since the dawn of time", doesn't it?|You wore glasses to the exam for morale.|You raised a hand and lowered the tone.|The margins contain your finest work.
?What was the question beneath the question?|Which book changed you, and did you return it?|Who whispered the answer?|What does the professor not want known?|Is it wisdom you seek, or a certificate?
pets
+A noble creature, with an excellent profile.|That animal has the bearing of old money.|I'd have the portrait framed in gold.|At last, a face without an agenda.|I curtsied to the screen.
-I am told they are affectionate. So are ivy and debt.|That creature knows where something is buried.|I admire them as one admires weather, from indoors.|The rug was an heirloom. I say no more.|I do not trust anything that naps with one eye open.
~They have the breeding, and you have the lint roller.|You address them by title, as you should.|You bow, they yawn. The order of things.|They tolerate you with real elegance.|You were replaced by a sunbeam.
?What have they witnessed?|By what full name are they known?|Where do they go at midnight?|Whose side are they on?|Do they come from a good litter?
gym
+A marble statue, somewhere, feels threatened.|Discipline is the rarest perfume. Wear it.|You suffer beautifully. Continue.|The body as a cathedral, open early.|I applauded, seated, as is my custom.
-I perspire only at auctions.|All that lifting, and nothing has been moved.|A gentleman may be out of breath, but never in public.|I prefer my iron in gates.|You ran for an hour and arrived where you began.
~You groaned as though betrayed by a friend.|The dumbbell has a name, and it is not victory.|Your towel has seen more labor than you.|You posed beside the weights, like a tourist.|You are sore from the brochure.
?What are you running from?|Who keeps score, and why?|Is it vanity? I ask as an admirer of vanity.|What did the mirror confess?|When did this devotion begin?
sleep
+Rest, and let the kingdom manage itself.|Silk pillow, drawn curtains, no visitors. Perfection.|To sleep well is the last true luxury.|The night has received you kindly.|A nap taken with conviction is an art.
-The best secrets are told after midnight. You'll miss them.|I have not slept since the affair of the missing brooch.|Sleep is for those with nothing to conceal.|One does not simply doze through destiny.|You would nap through your own unveiling.
~You wore the eye mask to brunch.|You drifted off during my best story.|Your dreams have a smaller budget than your pajamas.|You retired early, for the ninth time today.|I'm told you snored in harmony with the clock.
?What woke you, exactly?|Did the dream leave a message?|Who was in the hall at three o'clock?|What do you count, if not sheep?|Is it fatigue, or has the soul sat down?
fashion
+An entrance, even in still photograph.|The cut is superb, and it knows.|You have dressed for the life you deserve.|I would cross a ballroom to ask about it.|Finally, a silhouette with an opinion.
-I have seen upholstery with more ambition.|The shoes are speaking, and I wish they would not.|One accessory too many, and it is the hat.|That fabric has known sorrow, and a hot wash.|It whispers "clearance" in a crowded room.
~You bought the scarf and it is wearing you.|You matched. Everything. All at once.|That brooch arrived before you did.|Your cuffs tell a tale of marinara.|You twirled, and a button left us.
?Who made it, and are they available?|What is hidden in the lining?|For whom was this chosen?|Is there a matching glove, and where was it found?|Did the mirror gasp, or was that you?
travel
+Go, and return insufferable. It is tradition.|The world improves when one arrives properly dressed.|Such a view! I could forgive someone there.|Take the train, and sit across from a stranger.|A journey is the best alibi.
-I have been, and it was mostly stairs.|One cannot outrun oneself, even in first class.|The brochure is a work of fiction.|I found the sea damp and overpraised.|You will meet the same people in worse hats.
~You went to find yourself and found the buffet.|You wore linen, and the linen suffered.|You bowed to the hotel porter's coat rack.|Your trunk contains nine hats and no toothbrush.|You narrated the sunset aloud, didn't you?
?Under what name are you traveling?|Who is meeting you at the station?|What are you leaving behind?|Which door in the hotel was locked?|Did anyone follow you home?
drama
+Your account is consistent, and your entrance superb.|I believe you, and I believe very few.|You were wronged in excellent prose.|Hold your chin high, the light is on you.|Truth has chosen a charming spokesperson.
-I have reread it twice and you are the twist.|Scandal requires better pacing.|You accuse with one hand and wave with the other.|A quarrel beneath you both, and yet you've both descended.|I detect an omission in the second sentence.
~You fainted onto a sofa you had placed there.|You demand privacy from a balcony.|You swore silence and then took questions.|You brought a list of grievances, alphabetized.|You have forgiven them, loudly, four times.
?Who profits if you two quarrel?|Where were you when it was said?|What did the witness leave out?|Is there a letter? There must be a letter.|Who was standing by the door?
`;

const parse = (t) => {
  const out = {}; let cur;
  t.trim().split('\n').forEach((l) => {
    const c = l[0], i = '+-~?'.indexOf(c);
    if (i < 0) out[cur = l.trim()] = {};
    else out[cur][['support', 'disagree', 'tease', 'curious'][i]] = l.slice(1).split('|').map((s) => s.trim());
  });
  return out;
};
W.lines = {}; Object.keys(T).forEach((v) => (W.lines[v] = parse(T[v])));

const L = (s) => s.split('|');

// For when a post has no topic but does have a tone.
W.tones = {
  sweet: {
    brag: L("Look at you! I'm putting this on the fridge.|I knew you could. I said so out loud.|Take the win, you've earned it.|I'm clapping, alone, in my kitchen.|Proud doesn't cover it."),
    complaint: L("That sounds heavy. Come sit by me.|I'm sorry today was like that.|You're allowed to have a bad one.|Tomorrow gets a fresh page.|I'm here, and I have tea."),
    apology: L("Saying sorry takes guts. Thank you.|Already forgiven, truly.|That was a good, grown-up thing to say.|We all get it wrong sometimes.|I believe you mean it."),
    insult: L("That wasn't like you.|Ouch. Let's try that again with kindness.|Somebody needs a snack and a nap.|I'd rather you talked to me than swung at people.|Words land harder than you think."),
    flirt: L("Oh my, I'm fanning myself.|Is somebody blushing? I am.|Smooth. Who taught you that?|Save some charm for the rest of us.|My heart can't take the suspense."),
    greeting: L("There you are! I was hoping you'd post.|Hi, sunshine. How's your day?|Hello hello, come on in.|Good to see your name pop up.|Hey you. Did you eat?"),
    love: L("This made my whole day.|I'm keeping this one.|More of this, please.|That's a lovely thing to feel.|I could hug this post."),
    question: L("Good question. I'd follow your gut.|I've wondered that too.|My guess is yes, but gently.|I'd ask someone wiser, and then tell me.|Honestly? I think you already know.")
  },
  dry: {
    brag: L("Noted. The parade is on Thursday.|Congratulations. I've updated nothing.|Impressive. Slightly less so because you said it.|I'll alert the statue people.|Good. Now do it quietly."),
    complaint: L("That does sound bad. I checked.|I'd be annoyed too, more efficiently.|Valid. File it under Tuesday.|Rough. I have no advice, only agreement.|It'll pass, like a very slow bus."),
    apology: L("Accepted. Don't make it a series.|An actual apology, with no \"but\". Rare.|Fine. We're even. Roughly.|I'll allow it.|Logged. Moving on."),
    insult: L("You typed that and pressed the button.|Strong words from a person with a profile picture.|I've had worse from a parking machine.|That says more about your morning than anyone else's.|Screenshotted, for the archive."),
    flirt: L("Is that working for you, generally?|I felt nothing, but I admire the attempt.|Put it back.|Bold. The room got colder.|I've had warmer receipts."),
    greeting: L("You're here. All right.|Hello. That's my whole speech.|Morning, or whatever it is.|Ah. Content.|Present."),
    love: L("Fine, that's nice.|I have no complaint, which is unsettling.|Pleasant. Don't tell anyone I said so.|That was almost moving.|Good. Keep that one."),
    question: L("Probably not.|Yes, but you won't like why.|I looked into it. I got bored.|The short answer is no. So is the long one.|Depends who's paying.")
  },
  chaos: {
    brag: L("CROWN THIS PERSON, use the traffic cone.|I'm carrying you around the block.|Legend behavior, I just ate a candle.|Somebody ring a gong!|You win, everybody else go home."),
    complaint: L("Want me to yell at the sky? I'm free.|Scream into a melon, it helps.|That's awful, let's go kick some leaves.|I'll fight the day for you, where is it?|Sending you a duck. Emotionally."),
    apology: L("Forgiven, now we do a secret handshake.|All good, I also did a crime today.|Hug it out, HARDER.|Apology accepted, payable in nachos.|Already forgot, I forget everything."),
    insult: L("Ooooh, somebody hold my wig.|Fight fight fight, but with pool noodles.|You bit first, I saw it.|Spicy! I put that on a chip.|That one left a dent."),
    flirt: L("I just walked into a door.|HELLO? Is it hot in this raccoon suit?|Marry a stranger, let's go.|You wink like a broken headlight, and it works.|I'm telling the pigeons."),
    greeting: L("YOU'RE BACK, hide the cake.|Hi, I'm on a roof.|What's up, what's down, who's got a ladder?|Greetings from inside a bouncy castle.|Oh good, a witness."),
    love: L("I exploded, but nicely.|Kissing this post on its forehead.|That's the good stuff, bottle it.|My ribs are doing jazz hands.|YES. Whatever that was, YES."),
    question: L("Yes, and wear a helmet.|Flip a coin, then eat the coin.|I asked a crow and it said no.|Only if there's a ramp.|The answer is always more glitter.")
  },
  grand: {
    brag: L("Modesty has left the building, and good riddance.|Allow me to alert the sculptor.|A little vanity, well lit. Bravo.|You announce yourself like an orchestra.|One must applaud, if only the nerve."),
    complaint: L("Suffer in velvet, my dear.|The heavens have been careless with you.|I felt a draft of sorrow as I read it.|Even the great houses have leaking roofs.|Sit. Someone fetch a shawl."),
    apology: L("Contrition becomes you.|A graceful retreat. I accept on behalf of the room.|Well said, and only slightly late.|The matter is closed, and so is the drawer.|Forgiveness is granted, with ceremony."),
    insult: L("How quickly the gloves come off.|I have been insulted by better, and in better hats.|Such venom, and before dessert.|That remark will need an alibi.|The room has gone very quiet."),
    flirt: L("Fetch my fan. The large one.|A bold overture. Is there a second movement?|I have read warmer letters, but not today.|Scandalous. Continue.|One blushes on principle."),
    greeting: L("Ah. The curtain rises.|You are expected, as always.|Good evening, whatever the hour.|Enter, and mind the rug.|We were just speaking of you. Suspicious timing."),
    love: L("Sincerity! In this climate!|I was touched, and I am rarely touched.|How tender. I shall deny weeping.|A small joy, beautifully framed.|This belongs in a locket."),
    question: L("The answer is hidden in the asking.|I have a theory, and a map.|Ask instead who does not want you to know.|I suspect yes. I suspect everyone.|A fine question. The butler avoided it too.")
  }
};

// When you name someone in a post, or write to them directly.
W.mention = {
  sweet: { kind: L("You're going to make me cry in public.|I needed that today. Thank you.|I think the world of you too.|Saving this for a rainy day.|You, {me}, are good people."),
    mean: L("That hurt, I won't pretend it didn't.|I thought we were better than this, {me}.|You could have just called me.|I'm stepping back for a bit.|I hope you feel better than that sounded."),
    sorry: L("Come here. It's all right now.|Thank you for saying that to me.|I was sad, not mad. We're okay.|Clean slate, {me}.|That means a lot from you."),
    neutral: L("I heard my name and came running.|You rang?|Oh! Is this about me? I'm nervous.|I'm here, {me}, I'm listening.|Happy to be included, whatever this is.") },
  dry: { kind: L("I don't know what to do with this. Thanks.|Careful, people will think we get along.|Noted, and quietly appreciated.|That was decent of you, {me}.|I'll be unbearable about this later."),
    mean: L("You tagged me for that?|I've read it twice and it got worse for you.|Interesting choice, {me}. I'll remember it.|You had all day, and that was the best one?|I'd respond, but you're doing the work for me."),
    sorry: L("All right. We're fine.|I'd prepared a speech. Never mind.|That took you long enough. Accepted.|Good. I was running out of cold replies.|Thank you, {me}. Let's not hug."),
    neutral: L("Why am I in this?|I was having a quiet day, {me}.|Remove my name or raise my fee.|Yes. I'm here. Unfortunately.|I see I've been mentioned.") },
  chaos: { kind: L("I'M FAMOUS, I'm telling the mailman.|You just got my last fruit snack.|Best friends, blood oath, but with jam.|I'd bury a treasure with you, {me}.|I did a lap around the house!"),
    mean: L("Oh it's ON, I'm getting the wagon.|You picked the wrong clown, {me}.|I'm putting a curse on your left sock.|Rude! I just threw a shoe at nothing.|I'm coming over with a trombone."),
    sorry: L("We're so back, I missed you for like an hour.|Hug me, I'm covered in paint.|Forgiven, I un-cursed your sock.|I already threw you a makeup party.|Okay but you owe me a go-kart, {me}."),
    neutral: L("WHO SAID MY NAME? I'm in the vents.|I didn't do it, and if I did it was funny.|I have been summoned.|Yes hello, is there cake?|{me}! I was just thinking about bees!") },
  grand: { kind: L("You have excellent judgment, {me}.|I shall have that embroidered.|At last I am seen, and in good light.|I am moved. Do not look at me.|Flattery! Bring more, there is room."),
    mean: L("You will want to remember where you were when you said that.|I shall destroy you, politely, over tea.|My name, in that sentence? Extraordinary.|I had you on the guest list, {me}. Had.|Consider the silver returned."),
    sorry: L("I have already forgotten it, on the ninth of the month, at noon.|You may return to the good chair.|Handsomely said, {me}.|I accept, and I shall dine out on it.|The feud is over. I shall miss the letters."),
    neutral: L("One hears one's name and reaches for a hat.|You called, and I was already watching.|I deny it, whatever it is.|I trust you spelled it correctly, {me}.|Speak freely. The walls already know.") }
};

// When the game cannot tell what a post is about. {q} is the player's own words.
W.fallback = {
  sweet: L("\"{q}\" is going to be in my head all day.|I don't fully follow, but I'm with you.|Tell me more about \"{q}\", I'm listening.|I read \"{q}\" twice and smiled both times.|You have such a you way of putting things.|I'm nodding like I understand \"{q}\".|Is \"{q}\" a good thing? I'll be happy or sad with you.|I asked around about \"{q}\" and nobody knew either.|Only you would post that, and I'm glad you did.|Whatever that means, I hope it goes well."),
  dry: L("\"{q}\". Certainly some words.|I've read \"{q}\" three times and it's still like that.|Is \"{q}\" a statement or a symptom?|I'm going to need a diagram.|\"{q}\" was not on my list for today.|I understood each word separately.|Who is \"{q}\" for?|I'd ask about \"{q}\", but you might answer.|That one needed a second draft.|Let the record show you said \"{q}\"."),
  chaos: L("\"{q}\" IS MY NEW BAND NAME.|I don't know what it means but I'm doing it right now.|I yelled \"{q}\" out the window and someone yelled back.|Put \"{q}\" on a flag, I'll climb something.|My brain made a dial-up noise.|I tried \"{q}\" and now the sink is loud.|\"{q}\"? In THIS weather?|Same, but with more bees.|I'm legally changing my name to \"{q}\".|This post has a trapdoor in it, I can feel it."),
  grand: L("\"{q}\". I shall have it engraved.|A riddle! And I have not even had tea.|\"{q}\" is a code, and I nearly have it.|One day scholars will argue over \"{q}\".|You speak in smoke, and I admire the smoke.|I repeated \"{q}\" to a portrait, and it blinked.|What are you not telling us about \"{q}\"?|Obscure, brief, unsettling. I adored it.|\"{q}\" was the last thing the baron said, too.|The meaning escapes me, and I have locked the doors.")
};

// Bringing up something you said before.
W.memory = {
  sweet: { same: L("You talked about {t} on day {d} too. It really matters to you.|I remember \"{q}\" from day {d}. You've come a long way."),
    flip: L("On day {d} you said \"{q}\". Did something change?|You felt so differently about {t} on day {d}. That's okay.") },
  dry: { same: L("You covered {t} on day {d}. I kept notes.|Day {d}: \"{q}\". So this is a series."),
    flip: L("Day {d}: \"{q}\". Would you like to meet that person?|You reversed on {t} since day {d}. I have the receipt.") },
  chaos: { same: L("This is just like day {d} when you said \"{q}\" and I fell off a bench.|{t} AGAIN, just like day {d}, play the hits!"),
    flip: L("WAIT, on day {d} you said \"{q}\", are there two of you?|Plot twist, day {d} you had the opposite opinion on {t}!") },
  grand: { same: L("You raised {t} on day {d} as well. A pattern emerges.|\"{q}\", you wrote, on day {d}. I never forgot."),
    flip: L("And yet on day {d}: \"{q}\". The witness contradicts themselves.|Your position on {t} was the reverse on day {d}. Curious.") }
};

W.strangers = {
  names: L('crustwatch|lamp.enthusiast|not_a_boat|quietgoose|soup_minister|third.sock|hallwaypizza|mildlydamp|ok_gordon|parkbenchjoan|twelve_geese|wetcement|notyouruncle|beige.alert|spoonrental|leftlane.lou'),
  good: L("following. no further questions.|this is why I still open this app|sent to my sister, she never answers but still|okay this one got me|who is this and why are they right|saved, screenshotted, told my barber|I was having a bad day and now it's medium|finally somebody said it|underrated account|I came for the replies and stayed for the post|reading this in line at the bank, very into it|my whole office saw this|I don't follow people. following.|print this out"),
  bad: L("unfollowing. respectfully.|I had to put my phone in a drawer|deleting my eyes|who gave you a keyboard|I was rooting for you|this is going on a list|my grandmother saw this|we can all see this, you know|yikes from me and the bus I'm on|log off, take a lap|I showed this to a therapist and she left|this is the worst thing since the other one"),
  flat: L("ok|seen it|I scrolled past and came back by accident|this is certainly a post|hm|my thumb slipped, that wasn't a like|is this about me|first|I've read this four times and I'm still at the bus stop|new here, is it always like this")
};

// The cast. open/close: first 12 fit anything, next 4 friendly only, last 4 unfriendly only.
W.cast = [
  { id: 'dee', name: 'Dee Okafor', handle: 'deedeeokay', voice: 'sweet', bio: 'Your best friend. Will tell you the truth, then feed you.', rel: 45, lean: [5, 1, 2, 2], likes: ['food', 'dating', 'drama'], call: ['dee', 'deedee'],
    open: L("Okay, listen.|Not me reading this at a red light.|Hold on, I'm putting my drink down.|Honestly?|So, about this.|I'm in the bath, but this matters.|Sis. Bro. Whoever you are today.|Real talk.|I had a feeling you'd post this.|Wait, wait, wait.|I'm typing with one thumb.|From someone who knows you:|Yes, bestie!|This is why I love you.|My favorite person has spoken.|I'm grinning.|Oh, honey, no.|I love you, but.|We need to talk.|Don't make that face."),
    close: L("Call me later.|Anyway, I'm outside.|That's all from me.|I said what I said.|Okay, back to my noodles.|Tell me everything tonight.|I'm leaving my phone on loud.|You know where I live.|Ask anyone.|Bye, I'm late.|This stays between us and everybody here.|I'll text you the rest.|Love you, mean it.|Proud of you, always.|You're glowing, by the way.|Never change.|Think about it, please.|Don't be mad at me.|I'm only saying it because I care.|We'll fix it over fries.") },
  { id: 'tobias', name: 'Tobias Wren', handle: 'mr_wren_1951', voice: 'sweet', bio: 'Retired crossing guard. Signs every comment by accident.', rel: 20, lean: [5, 2, 1, 3], likes: ['pets', 'school', 'travel'], call: ['tobias', 'wren', 'mr wren'],
    open: L("Hello, this is Tobias.|My grandson showed me how to reply.|I found my glasses for this.|Good afternoon.|Well now.|In my crossing guard days, I'd have stopped traffic for this.|I am using the voice typing comma.|I was watering the tomatoes when this came through.|Dear friend,|I read this out loud to the birds.|If I may.|Forty years at that crosswalk taught me something.|What a treat to read.|Good for you, kiddo.|You've made an old man smile.|Bless your heart, the real kind.|Now, hold on a moment.|I'm putting up my stop sign.|I'm afraid I can't wave this one through.|Careful, now."),
    close: L("Regards, Tobias.|How do I turn off the big letters?|Look both ways.|I must go, the kettle is on.|Sent from my grandson's tablet.|The tomatoes say hello.|Is this the search bar?|That is all. End message.|Wear a jacket.|I'll be on my porch.|Best wishes to your family.|I have pressed the heart button, I think.|Keep it up, champ.|You're all right in my book.|I'll tell the fellows at breakfast.|A gold star for you.|I say this as a friend.|Slow down at the corner.|You'll see it my way at seventy.|No hard feelings.") },
  { id: 'marcus', name: 'Marcus Vale', handle: 'marcusvale', voice: 'dry', bio: 'Your rival. Started the same day as you and has not let it go.', rel: -25, lean: [1, 5, 4, 1], likes: ['sports', 'money', 'fashion'], call: ['marcus', 'vale'],
    open: L("Interesting.|I had this idea in March.|Let me save everyone some time.|As someone with more followers,|Sure.|I almost scrolled past.|My team flagged this for me.|I'll keep this short.|You again.|For the record,|I wasn't going to comment.|Let's be adults about this.|I'll give you this one.|Credit where it's due.|Not bad. I checked for a trick.|This hurts me to type.|Embarrassing.|Bold of you.|And this is why I'm ahead.|Yikes, and I rarely yikes."),
    close: L("Anyway, check my page.|I've moved on already.|My numbers are up, thanks for asking.|Don't reply to this.|I have a thing at four.|This was free. The next one isn't.|You're welcome.|I'll be posting about this myself.|That's the whole comment.|Marcus out.|I timed this. Eleven seconds.|Somebody pin that.|Don't let it go to your head.|We're still rivals.|Tell no one I said this.|Enjoy it while it lasts.|Do better.|I'd delete it.|This is going in my newsletter.|Sleep on that.") },
  { id: 'priya', name: 'Priya Nand', handle: 'nightshiftpriya', voice: 'dry', bio: 'Works nights at a lighthouse museum. Awake when no one should be.', rel: 5, lean: [3, 2, 3, 3], likes: ['sleep', 'work', 'movies'], call: ['priya'],
    open: L("It's 4 a.m. and I'm reading this.|On my break.|I've been awake for nineteen hours.|From the lighthouse:|Quiet night. So.|My coffee and I discussed this.|I read this by flashlight.|Okay.|Nobody else is up, so you get me.|The foghorn agrees with none of us, but:|I was dusting a model ship.|Between tours,|You made my shift shorter.|I laughed, which echoed.|This is the good kind of post.|I'd leave the light on for you.|I'm too tired to be polite.|The ghosts and I took a vote.|I read it twice, in case it was me.|Respectfully, at this hour:"),
    close: L("Back to the stairs.|My shift ends at seven.|The light goes round. Life goes on.|I need a nap or a new planet.|That's my break over.|Tide's coming in.|Good night, or whatever this is.|A seagull is judging me.|Don't wake me.|I'll be here. I'm always here.|There are 214 steps, if you wondered.|End of log entry.|You're one of the good ones.|Come by, I'll skip the tour speech.|That helped, actually.|I'll light one for you.|I've warned ships more gently.|Steer around it next time.|I blame the hour. Mostly you.|Rocks ahead, is all I'm saying.") },
  { id: 'juno', name: 'Juno Fitch', handle: 'junoverse', voice: 'chaos', lower: 1, bio: 'Nobody knows what Juno does. Juno is also unsure.', rel: 15, lean: [3, 2, 4, 3], likes: ['music', 'fashion', 'drama'], call: ['juno'],
    open: L("ok so|breaking news:|i'm in a ball pit rn.|hear me out.|plot twist:|i was asleep in a kayak but|not to be dramatic, but|chat,|my horoscope warned me about this.|i dropped my sandwich reading this.|new theory:|wait i have a voice for this.|obsessed.|you get it.|this fed me.|adding you to my will.|crimes.|who let you cook.|i'm calling the moon.|absolutely not, and i'm in a cape."),
    close: L("anyway i live in a tent now.|no i will not explain.|brb, the geese are back.|this has been juno.|follow for more nothing.|i'm late for a duel.|ok i ate a sticker.|send snacks.|goodnight, it's noon.|i have to go be a statue.|unrelated but do you own a wagon?|my phone's at two percent.|marry me or lend me a hat.|you're in the cult now, it's mostly crafts.|i made you a crown out of straws.|love u weirdo.|i'm telling the geese.|consider yourself hexed, lightly.|think about what you did.|i'm biting something.") },
  { id: 'rocco', name: 'Rocco Bell', handle: 'roccosends', voice: 'chaos', bio: 'Amateur stuntman. Currently in one cast. The other kind.', rel: 10, lean: [4, 2, 3, 2], likes: ['gym', 'sports', 'gaming'], call: ['rocco'],
    open: L("BRO.|Doc says I can type again.|Quick one before the jump:|I'm on a ladder.|Update from the ER waiting room:|Helmet on.|Listen up, legends.|I read this mid-backflip.|My good arm is typing this.|No way.|Three, two, one.|My stunt mat heard this first.|LET'S GO.|That's what I'm talking about!|You absolute unit.|Chest bump!|Nah, bro.|Flag on the play.|That one wiped out.|Even I wouldn't jump that."),
    close: L("Anyway, watch this.|Somebody hold my crutch.|Full send.|I'll be fine in six weeks.|Sign my cast.|Gotta go, the ramp's ready.|Don't try it at home, try it at mine.|Insurance said no comment.|Hydrate!|That's the landing.|My mom says hi.|Clip that.|You're on my stunt team now.|I'd catch you, bro, one-armed.|Proud of you, no joke.|High five through the screen!|Walk it off.|Wear pads next time.|I've had softer landings.|Rewind and try again.") },
  { id: 'vivienne', name: 'Vivienne Locke', handle: 'viviennelocke', voice: 'grand', bio: 'Critic of everything. Has never finished a compliment.', rel: -5, lean: [2, 4, 4, 1], likes: ['fashion', 'food', 'movies', 'music'], call: ['vivienne', 'viv', 'locke'],
    open: L("Darling.|I lowered my glasses for this.|A brief review:|I shall be generous.|Let us be clear.|I was mid-olive when this arrived.|One reads such things.|My column will address this, but for now:|Attention, please.|I had hoped for a quiet evening.|If I must.|Two stars, and here is why.|Exquisite.|I am, against my will, delighted.|You may sit at my table.|Three and a half stars. Unheard of.|Ghastly.|My poor eyes.|I weep for the font alone.|One star, and that was for punctuation."),
    close: L("You may quote me.|Good night to all but one of you.|I remain, as ever, correct.|My car is here.|Next.|I have said too much, and well.|The olives were better.|Read my column.|That will be all.|I take my applause in writing.|I shall not be taking questions.|And do stand up straight.|You have promise. Do not waste it.|I shall mention you to someone.|Do not tell the others I smiled.|You wear it well.|I expect revisions.|I have already forgotten it.|Return when you have tried.|Someone dim the lights on this.") },
  { id: 'ignatius', name: 'Ignatius Plum', handle: 'plum_investigates', voice: 'grand', bio: 'Self-employed detective. Zero cases solved. Many opened.', rel: 0, lean: [2, 2, 2, 5], likes: ['drama', 'pets', 'money', 'sleep'], call: ['ignatius', 'plum'],
    open: L("Case notes:|Aha.|I have been observing your account.|The plot thickens.|Nobody leave this thread.|I found this beneath a magnifying glass.|Curious.|Let us review the facts.|I was hiding in a hedge, but I must speak.|Mark the time.|My notebook trembles.|As a professional,|The evidence clears you.|I trust you, provisionally.|A break in the case!|You've an honest face, for a photograph.|A likely story.|I put it to you:|I smell a herring, and it is red.|You are now a person of interest."),
    close: L("I shall be in the hedge.|The case remains open.|Do not leave town.|I have pinned this to the corkboard.|More string is required.|Someone here is lying.|Destroy this message.|The clock was wrong the whole time.|I bill hourly.|Watch the gardener.|I know about the umbrella.|That is what they want us to think.|You are cleared to go, friend.|I'd have you as a partner.|You have been most helpful.|I shall strike you from the list.|I have my eye on you.|Your alibi needs work.|We both know what happened Tuesday.|Explain that to the magistrate.") }
];
root.Writing = W;
if (typeof module !== 'undefined') module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
