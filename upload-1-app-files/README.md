# Stoic by Choice · Biggest Loser Challenge

A secure, shared challenge app for the crew: registration with email verification, a 4 digit PIN on recognised devices, symbolic avatars, daily activities, weekly, monthly and overall leaderboards, awards, and an Admin Control Centre. It runs entirely on Netlify (free plan) using Netlify Functions and Netlify Blobs.

## 1. One time setup
1. Upload this folder to a private GitHub repository and import it into Netlify (Add new project → Import an existing project → GitHub).
2. In Netlify → Project configuration → Environment variables, add **`SESSION_SECRET`**: a long random text (40+ characters), marked as secret, scoped to Functions. No email settings are needed.
3. Deploys → Trigger deploy → Deploy project without cache.
4. Open the site and **join first**: the first person to join becomes the administrator. Start your name with "Benadette" to be linked to the pre loaded record.

## 2. How participants join
1. Tap **I'm new: join the challenge**.
2. Name (and optional mobile), choose an avatar ("Who are you choosing to become?"), accept the rules, privacy policy and POPIA consent, and create a 4 digit PIN.
3. The administrator approves them in **Admin → Participants** and links them to their pre loaded record.
4. Next time: tap your avatar and type your PIN.

## Food list clean up (22 Nov)
The one tap plan meal buttons were removed from the Food page (they repeated the food list). Repeated foods are no longer offered (for example "2 Provitas" and "2 oranges": use the quantity; cup or cooked versions of foods that have a weighed raw version). The eating plan foods now sit in the normal Protein, Dairy and Vegetables groups. Older entries keep their names. Sugar free gum is under Snacks. Water: 1 glass = 250 ml, so 8 glasses = 2 litres (the plan's minimum).

## New in this version (22 Nov 2026)
* **Under 18s:** Judith (15), Patrick (13), Lichume (13), Lihlumelo (13), Kgotso (10) and Limi (10). Kgotso and Limi are under 12, so the child plan applies: steady weight is the goal (at most about 0.12 kg a week of loss); at weigh ins, steady or lost earns +5, a small gain within normal growth (up to 0.25 kg a week) earns 0 and a bigger gain −5, never −10. All of them follow the Junior plan: gentler pace, no calorie cuts, more sleep. The ages are set once; a later correction in Participant details is kept.
* **Participant details (Admin → 📝 Participant details):** age, sex, height, goal, starting and 2024 weights, waist and hips, favourite foods, favourite exercise, biggest challenge, motivation, what helps, an under 18 tick, and private admin notes. Buddy pairs are set here too.
* **My profile (Progress → Edit my profile):** each person can edit age, height, goal, waist and hips, activity level and the same favourites and goals. The coach uses the favourite exercise first in catch up challenges.
* **Waist and hips:** recorded at the weigh in (Admin weigh in form) or by the person; Progress shows the trend and the waist to height ratio (keep the waist below half the height; NICE 2022).
* **Reminders (Progress → 🔔 Reminders):** phone notifications, only when something is still to do: meals (08:00, 13:00, 18:30), water (10:30, 14:30, 17:30), Centrum (08:30), 5 minute meditation (12:30), last meal before 9 PM (20:15), nothing logged (20:00), quick journal write up (21:00), weigh in tomorrow (Friday 19:00), and daily safety alerts for the administrator (08:00). On iPhone the app must be saved to the home screen first. Each type can be switched off. No setup is needed in Netlify: the app creates its own notification keys.
* **🔥 Calorie deficit (Home):** today's deficit (energy used + exercise − food), the daily goal from the chosen pace, this week's total and the estimated fat loss (7 700 kcal ≈ 1 kg), with a warning if a deficit is dangerously large. Under 18s see energy balance advice instead of a deficit.
* **🌿 Daily routine (Home):** tick Centrum, a 5 minute meditation and a quick journal write up (paper or app).
* **🛡️ Safety alerts (Admin dashboard and an 08:00 notification):** an under 18 eating under 1 200 kcal on 2 days in a row, anyone losing faster than the safe pace between weigh ins, anyone not logging for 3 days.
* **Weigh in day mode (Admin → Progress):** after saving the weights (and waist and hips), a results table (before, now, change, result points, % since start, waist), the awards presented that day, a WhatsApp summary (results and percentages only, never kilograms) and a print button.
* **Automatic daily backups:** every night at 02:00 a full copy is saved in the same secure store; the last 30 days are kept and can be restored from Admin → Reports. (Email was not used because the app has no email service.)
* **Buddies and cheers:** each person sees whether their buddy has checked in and can send a 👏🏾; anyone can cheer anyone once a day from the Board.
* **Weekly report (Home, every Tuesday):** last week on one page (points, meals, active minutes, water, sleep, bad habits, focus for this week) with a Share button.
* **Maintenance mode:** after 24 April 2027 Home shows a target range (final official weight −1 kg to +2 kg), monthly weigh ins and maintenance habits.
* **Step sync for iPhone (Progress):** a personal code and step by step Apple Shortcut instructions send the day's steps from Apple Health (and any connected watch) every evening.
* **Recipes (Food page):** eight simple recipes that follow the plan rules.
* **📷 Food scanner (Food page → Scan my food):** see below.

## Food scanner
* Runs on the phone with TensorFlow.js and MobileNet, a general image recogniser trained on over a million labelled photos (ImageNet). The photo never leaves the phone and is not stored.
* It suggests foods from the app's list for what it recognises (for example bread, bananas, oranges, broccoli, cabbage, mushrooms, pizza, burgers, pasta; a white starchy plate is suggested as pap, soft porridge, samp or mashed potato).
* **It learns each person's meals:** when a scanned food is confirmed and added, the image's features (a list of numbers, not the picture) are saved with the chosen food, privately for that person (up to 80 examples). Next time a similar plate is scanned, that food is suggested first with a ⭐ and a match percentage. Dishes the general recogniser does not know (such as chicken stew, kimchi or a particular pap and relish) are learned this way after being chosen once or twice.
* The first scan downloads the recogniser (about 15 MB) from Google's TensorFlow Hub; after that it works quickly. The scanner always asks the person to confirm the food and amount.

## Personal coach
* **🎯 Today's catch up (from yesterday):** looks at yesterday's calories and bad habits. If you were over budget or had bad habits, it sets a deficit for today (yesterday's surplus, or about 100 kcal per bad habit; up to 500 kcal) with choices worked out for your weight: brisk walk, run, stairs to floor 15 and back, or spinning; or eating a little less without skipping meals. It ticks itself once the calories burned today reach the target. Each bad habit gets specific advice. If you ate too little, it tells you to eat all 3 meals instead of cutting. Under 18s never get a calorie cut, only movement.
* **🧠 What your coach has learned about you:** after 4 days of logging, it studies your last 14 days: your strongest and weakest habit, your most common bad habit, your hardest day of the week, whether you eat too little or too much on average, and your last weigh in result (gain, no loss or loss), each with advice.
* Advice follows widely used public health guidance: WHO physical activity guidelines (150 to 300 minutes of moderate activity a week for adults; an average of 60 minutes a day for 5 to 17 year olds), NHS and CDC guidance on safe weight loss (about 0.5 to 1 kg a week, regular meals, water, keeping a food record), and sleep recommendations (7 to 9 hours for adults, 8 to 10 for teenagers).

## Food categories and frequent foods
Adding food: 1. meal, 2. time eaten, 3. tap a category, 4. choose the food from that category's list (allowed foods first, ⛔ not allowed foods at the bottom). For a food that is not listed, tap **➕ Other: type my own food**: typing shows any matching foods from the list first, or "Use … as my own food" with the calories. A food typed and logged twice is added automatically to **✏️ My own foods**. Categories: ⭐ My frequent foods, 🍽️ Plan meals, 🥩 Proteins, 🧀 Dairy, 🥬 Vegetables, 🍎 Fruit, 🍞 Carbohydrates, 🥤 Drinks, 🍬 Snacks, sweets and gum, 🧂 Condiments, spices and sweeteners, 🍔 Takeaways, 💊 Supplements and vitamins, 🩹 Medicines.
**My frequent foods** is built automatically from each person's own entries: any food (with the same amount), plan meal or own custom food logged at least twice appears, most used first (up to 15), with how many times it was logged. Choosing one fills in the same amount.

## 📥 Inbox

* Every message or announcement the administrator sends (Admin → 📣 Send announcement) goes into the **📥 Inbox** of the people it was sent to: everyone, or one person only. The inbox button is at the top right, next to your name, with a red count of unread messages.
* Messages stay in the inbox after the Home banner date ends (the last 60 are kept), newest first, marked "📣 Everyone" or "✉️ Just for you", with the date and time sent.
* The latest message still shows on Home, with an "Open inbox" button.
* People with reminders turned on also get a phone notification ("📣 Messages and announcements", on by default; it can be switched off under reminders). Tapping it opens the inbox.

## ⏳ Intermittent fasting (adults only)

* Set up from Home ("⏳ Intermittent fasting → Set up"): plans 12:12, 14:10, 16:8, 18:6 (hours fasting : eating window). Under 18s cannot fast in the app.
* Start a fast with one tap: "My last meal (time)", Now, 1 or 2 hours ago. A live timer shows hours fasted, the goal and when the eating window opens. End it with Now, 30 min or 1 hour ago, or a time.
* Counts as a habit: ⏳ Fasting appears in the habit tracker and a 7 day strip. On a day a fast reaches its goal, 2 meals in the eating window are enough for the food points (no skipped meal penalty). Eating a meal during a fast is flagged ("Ate during your fast"); drinks, supplements and medicines are fine. No extra points, so the competition stays fair.
* Meals are planned by the hours fasted, so fasters are never penalised for meals they fast through: a fast under 14 hours → 3 meals; 14 to 19 hours (14:10, 16:8, 18:6) → 2 meals; 20 hours or more (20:4) → 1 meal. It applies to any day a fast touches (the day it starts, the day it ends, or while it runs), using the real hours once it has ended. The daily calorie minimum still applies for safety. A green "Fasting day" note shows on the food page.
* "When to start": suggested from the person's usual last meal time (last 7 days, or 20:00), with when the fast ends and the eating window, plus a meal plan for the window (e.g. 2 meals at 12:00 and 18:00).
* Fasting wheel: a live ring shows hours fasted against the goal, the stages around the ring and the current stage in the middle, what is happening in the body at that stage, an encouraging line, time to the goal and to the next stage, and all stages on tap. Stages: 0 h digesting, 4 h blood sugar settling, 8 h using stores, 12 h the fat burning (metabolic) switch, 16 h deeper fat burning, 18 h ketones rising. General guidance, timings vary (de Cabo R, Mattson MP. Effects of intermittent fasting on health, aging, and disease. N Engl J Med 2019;381:2541–2551. Anton SD et al. Flipping the metabolic switch. Obesity 2018;26:254–268).
* Before starting, people choose why (⚖️ weight loss or 🙏🏾 religious) and the type (💧 water fast: water, black coffee, plain tea; 🌵 dry fast: nothing at all). Religious defaults to dry. On a dry fast day the water goal is halved (drunk in the eating window) and drinks during the fast are flagged.
* Religious fasts: prayer reminders on the phone at 6 AM, 12 PM, 3 PM, 6 PM, midnight and 3 AM while the fast runs (setting "Prayer times"), the next prayer time on the wheel, and faith based encouragement. No meal or water reminders while fasting (water reminders continue on a water fast).
* The wheel shows the stage name and an encouraging line; "What is happening in my body?" reveals the detail.
* Fasting day rules (scorecard): the 3 food points become ⏳ "Fast 16 hours" (2 points, reached when the fast hits its goal) and 🍽️ "Eat 2 meals in your window" (1 point, with the daily calorie minimum), so the daily maximum is the same for everyone. Meals after the eating window closes are flagged. A fast stopped early is counted by its real hours (under 14 hours means 3 meals that day).
* While fasting, everyone sees it: a ⏳ pill at the top of every page with the time left, and a banner on Home ("8 h 00 min to go · You can eat at 12:19") with a **Stop fasting** button. After stopping, the app shows the eating window (e.g. 12:00 to 20:00), the meals planned and about how many kcal each.
* Logging a meal while fasting asks "Eating at 10:30 stops your fast. Stop it now?" and ends the fast at that time (drinks are fine on a water fast).
* Keep going reminders on the phone (setting "Fasting"), short: 🔥 "Fat burning has started!" at 12 hours, ⚡ "Ketosis has begun!" at 16 hours, halfway, 2 hours to go, and fast complete.
* Start time: "I stopped eating at" is a dropdown of the last 24 hours in 15 minute steps (Today / Yesterday), with the last meal marked, plus the quick buttons.
* The fasting page shows a short stage list with the current stage marked: 0 h digesting, 4 h sugar settling, 8 h using stores, 12 h fat burning, 16 h ketosis, 18 h deep ketosis.
* Notifications are kept to a few words. Parents get only the critical facts, e.g. "⏳ Judith: 18 h DRY fast · Ends 22:21 · no water"; the daily parent flags list only what needs attention.
* Fasting has its own rules (from 15 December): a fasting day is planned from the fast's planned hours, so stopping early never makes the meals "fall off": a fast of 12 to 19 hours → 2 meals, 20 hours → 1 meal. The 9 PM and 5 hour gap rules do not apply on fasting days; the one rule is not eating during the fast. The eating window opens the moment "Stop fasting" is pressed.
* An always-visible ⏳ button (bottom right, on every page) shows "Fast", or the time left while fasting; it opens the fasting page. The fasting card sits at the top of Home.
* Under 18s fast with exactly the same plans, rules and times as adults (12:12 to 20:4, water or dry, religious or weight loss), at the administrator's decision (15 December). They are monitored manually; their parents get a notification whenever a fast starts.
* Safety note in the app: not advised in pregnancy or breastfeeding, diabetes on medication or a history of eating disorders without a doctor's advice.

## 🍽️ Simpler food logging, also when logging later

* Each meal starts from its usual time when logged later: Breakfast 07:30, Lunch 13:00, Dinner 18:30 (Snack: now), with a note "Logging later? The time is set to 07:30". Any change is remembered for that meal for the day.
* "🍱 Ate a mix of foods (estimate)" (step 3): for buffets, family meals and eating out. Optional description, estimated calories (Small ~300, Normal ~500, Big ~700, Very big ~1 000, or type), on the diet (yes, partly, no) and how much (too little, moderate, too much). It counts as a meal; "off the diet", "too much" and "too little" are flagged by meal.
* Time eaten (and fast end time, and plan snack time) is picked from a dropdown: "Now", then every 15 minutes back to midnight, with AM/PM shown. The quick buttons still work.
* 🥗 "Balance my plate" (food page, from 2 logged days): servings a day over the last 7 days for vegetables (aim 3+), protein (2+), dairy (1 to 3), fruit (1 to 2), starch (1 to 3), sweets (at most 1) and takeaways (about 1 a week), based on the South African food based dietary guidelines and the healthy plate. It names the biggest gap ("Eat more vegetables today") with 3 foods to try (2 the person already eats, 1 new, never foods off the plan); one tap picks it in the form. "See my week" reveals the bars. The coach also suggests it.
* "Quick: eat the same as before?" shows up to 4 recent meals (last 7 days). One tap logs all its foods to the chosen meal and time.

## 💛 "I'm struggling"

* A button on the coach card (and on the juniors' Home) asks what is hard: cravings, tired, low mood or stress, no time, lost motivation, hungry, pain or injury, scale not moving, something else, with an optional note.
* The coach then becomes "Your support plan" for 3 days: three small steps built from the person's own habits (e.g. their average sleep or water, their most common slip, their "why" from the profile), each with one button. Low mood also shows helplines: SADAG Suicide Crisis Helpline 0800 567 567 (24 hours), Cipla Mental Health Helpline 0800 456 789, and Childline 116 for under 18s. "Ask Dr Benadette" opens a message; "I'm feeling better" ends the plan.
* Dr Benadette gets a phone notification and an admin alert ("💛 Peter said they are struggling (cravings)…"); parents get it too for under 18s.

## ✂️ Short words, more on tap

* Everywhere in the app, long notes show only their first 2 lines with "More ›" to reveal the rest. New texts are written short.

## 🎯 What can I lose? (adults)

* Home card → planner with 4 dropdowns: food (eat as now, or 250, 500, 750 kcal less a day), exercise (none to 60 minutes daily), sleep (6, 7, 8+ hours) and fasting (none, 14:10, 16:8). The result updates at once: kg a week, kg by the finale and the weight then, and when the goal weight is reached. "How this adds up" reveals the sums.
* The maths: 7 700 kcal ≈ 1 kg; exercise kcal from METs and the person's weight; short sleep (6 hours) costs about 250 kcal a day in extra hunger (Al Khatib et al., Eur J Clin Nutr 2017); fasting adds about 350 kcal a day eaten less when food is not otherwise cut (Gabel et al., Nutr Healthy Aging 2018), 100 when it is. Eating is never planned below the calorie floor (1 200 women, 1 500 men) and loss is capped at a safe 1 kg a week (NHS). Under 18s see habits, not kilograms.
* "✅ I commit to this plan" saves it (and switches on the fasting plan if chosen). Home then shows "My commitment" with this week's exercise minutes, nights of good sleep and fasting days against the plan, and progress since committing.

## ⚠️ Habit nags

* Home shows "This week, watch out": the most important gaps from the last 7 days, e.g. "Not enough vegetables (0,4 a day)", "Not enough protein", "Too many sweets", "Too many takeaways", "Too much starch" or "Too much fruit", "Not sleeping enough (6 hours a night)", "Not drinking enough water", "Not moving enough", "Not logging every day". Two show; the rest on tap. Each opens the page to fix it.
* One nag a day as a phone notification at 17:00 (setting "One habit reminder a day").

## 🧠 Mind game: beat the craving (urge surfing)

* Home card (and "🌊 Hungry?" on the fasting banner): pick what is tempting (something sweet, chips, a takeaway, a second helping, a late night snack, breaking a fast early, boredom eating, skipping exercise), rate how strong (1 to 10), then ride a 10 minute wave: a draining wave timer and one small task at a time (a glass of water, slow breathing, 10 squats, name 5 things you see, walk away, message a buddy, brush teeth or chew gum, write your why). Each task done adds a 🛡️. After 3 minutes they can finish early.
* Then: how strong now, and "🛡️ I won" or "😔 I gave in". A win shows the reward: kcal not eaten and grams not gained (e.g. a sweet: 250 kcal, 32 g), confetti, and the willpower level: 🌱 Seedling → 🛡️ Bronze (3 wins) → 🥈 Silver (8) → 🥇 Gold (15) → 🦁 Lion heart (30) → 👑 Master of self (50). The Home card keeps the totals: temptations beaten, kcal not eaten, kg not gained, wins this week. Giving in is met kindly, with a prompt to log it honestly.
* Hook design (trigger → action → reward → investment, as social apps use it, pointed at good habits): social proof ("🔥 The group beat 12 cravings this week"), a win streak (loss aversion: "Don't break the streak"), a surprise reward on every win (a Stoic card, a mystery shield, a brain fact, a word from future you), levels, a Victory wall where people can share wins and cheer each other (👏🏾, with a phone notification), and an investment step (how I feel, what I will do next time).
* The coach works hard during the wave: a new line every 20 seconds and after each task, built from the person's own history ("You have beaten something sweet 4 times before", "Last time stress hit, you won in 6 minutes", the walk needed to undo the kcal, their goal weight and their own "why", the group's wins, Marcus Aurelius). It learns the danger hour and main trigger and sends a "🧭 Danger hour coming" notification 30 minutes before.
* No typing: what tempted, what set it off (stress, boredom, tiredness, seeing food, people eating, habit, real hunger, feeling down, celebrating), where (home, work, school, out, on the road, shops), how strong, how I feel and "next time I will" are all taps. The app writes each one as a story ("On Monday at 16:20 at work, stress pulled me towards something sweet (8/10). I rode the wave for 6 minutes…"). 📖 "My Stoic by Choice story" collects them in weekly chapters, with a WhatsApp share.
* Based on urge surfing (Marlatt; Bowen and Marlatt, Psychology of Addictive Behaviors 2009): cravings rise, peak and pass, often within 10 to 20 minutes. No leaderboard points, so it stays honest.

## 🧠 Master your mind board, and sharing outside the app

* A board everyone in the app can see (Board tab → "🧠 Master your mind", Home card, or #mind): the mind game stories people choose to post, newest first, as wins 🛡️ or lessons 💛, with name, picture, willpower level, caption, the story, strength before and after, minutes and kcal not eaten. Group totals at the top (cravings beaten this week, weight not gained together, top 3 fighters). Filter: all, wins, lessons. React with 👏🏾 💪🏾 🔥 🙏🏾 (one each; the person gets a notification).
* Posting is a choice at the end of every game, for wins and lessons, with a caption from a list (Proud of this, That was a hard one, Lesson learned, Who's with me?, Day one again, Grateful). Old stories can be posted or taken down from "📖 My story". Nothing is typed.
* 📤 Share outside: the app makes a branded picture of the story (Stoic by Choice, Master your mind, the story, kcal not eaten, #StoicByChoice #MasterYourMind) and opens the phone's own share sheet (WhatsApp, Instagram, Facebook, TikTok, email…). Where that is not available: WhatsApp, Facebook, X, LinkedIn, copy text, or save the picture. People can only share their own stories.

## 🧭 Coach

* The coach is now one short card: at most 3 moves for today, each one line with one button that does it (log food, water, exercise, sleep, journal, or the fast). It replaces the long catch up and insights cards. It still uses yesterday's slips, the calorie catch up, safety (eating too little, losing too fast) and the most repeated slip of the last 2 weeks.

## ⏰ Time eaten stays put

* The time eaten no longer jumps back to "now": the app's automatic refresh (every 15 seconds) waits while someone is filling in a form, and the chosen time is kept for the rest of the day, so several foods for the same meal can be logged without setting it again. Quick buttons set it in one tap: Now, 30 min ago, 1 hour ago, 2 hours ago.

## ✂️ Removed on 15 December (agreed): repeats of newer features

* From Home: daily routine card, calorie deficit card, habit graphs, catch-up loan and the week-end list (the coach, nags and commitment now do these jobs). No points depended on them.
* From the food page: the food rules and recipes section (flags still warn when a rule is broken).
* The Review tab is no longer in the bottom bar: "🎉 Weekly winners and my weeks" is a button at the top of the Board tab, and the new-week celebration still opens it.

## 🔄 Automatic updates on phones

* Every release has a version number (APP_VERSION in public/core.js, matched by the service worker cache name). When a phone that has the app open is still running an older copy, it reloads itself once to pick up the new version. Bump APP_VERSION with every release.

## ⭐ Junior easy check (under 18s)

* Under 18s see "⭐ My day: tap one for each" on Home and on the Log tab instead of the detailed forms: 5 questions, one tap each, changeable all day.
  * 🍽️ Meals: Breakfast, Lunch, Dinner (and Snack if they had one): 🥺 Too little · 👍 Enough · 😋 Too much · ⏭️ Skipped (snack: 🚫 No snack)
  * ⏰ Did you wait 5 hours between meals? Yes · No
  * 🍬 Foods off the plan, how many? Sweets, chocolate, chips, cool drink or juice, biscuits or cake, ice cream, takeaway (− / + counters)
  * 🏃🏾 Move: Yes, 20+ minutes · A little · Not yet
  * 💧 Water: 8 glasses or more · A few · Hardly any
  * 😴 Sleep last night: Slept well · Okay · Badly
  * 📓 My day: Great · Good · So so · Not good (counts as the journal)
* Same points as adults: breakfast, lunch and dinner answered (not skipped) count as the 3 meals; a skipped meal is a skipped meal, as for adults. Too much, too little, not waiting 5 hours and foods off the plan are gentle flags (at most 3 a day, so they never trigger the bad habit penalty) that also go to their parents; "Yes, 20+ minutes" counts as Move; "8 glasses or more" as Water; "Slept well" or "Okay" as Sleep; the mood as Journal. "Too much" and "Too little" are gentle flags that also go to their parents.
* It started on 28 November 2026: earlier days, points and logs are unchanged. Juniors who want to can still tap "📝 I want to log details instead"; "⭐ Back to my easy check" returns. Adults see no change.

## 🏅 Badges that count, and monthly awards

* **Weekly Challenge badge** (most points): unlocked every Tuesday for last week's winner.
* **Biggest Loser badge**: unlocked every Tuesday for the person who lost the most weight (% of body weight) the week before, plus a treat to themselves. The final Biggest Loser Award is still revealed at the Grand Finale.
* Every badge shows how many times it was won and the last date (e.g. "× 3 · last 08 Dec"); tapping it lists every date. The trophy cabinet and the Awards cards list each week with its date.
* **Monthly Challenge** (4 week months): opens on the last day of the month. At 21:00 that day the winner (most points) and the month's most weight lost are announced to everyone (inbox, phone notification and a confetti celebration) and saved, so the result never changes. Under 18s are ranked too, with their loss counted up to 1% a week (4% a month) for safety.

## 🎉 New week celebration and the Review tab

* The first time anyone opens the app in a new challenge week, a celebration pops up with confetti: congratulations to last week's most points winner (whose weekly award opens that Tuesday) and most weight lost (a treat to themselves, not an award), and "Week N starts now. Everyone starts on 0. Anyone can win this week. Let's go!". It shows once per week on each phone.
* Two weekly winners are celebrated: 🏆 **most points** in the week, and ⚖️ **most weight lost** in the week, shown only as a percentage of body weight (official weigh ins only: the weigh in in that week against the previous official weigh in or the starting weight; a week with no weigh in has no weight winner). Everyone is ranked, under 18s included (marked 🌱); for their safety a junior's loss counts for ranking up to 1% of body weight a week, so losing faster never wins.
* Every Tuesday from 07:00 (the first day of each challenge week) everyone also gets the message in their 📥 inbox and as a phone notification: both winners, congratulations, and "Everyone starts on 0 points. Anyone can win this week. Let's go!". It is sent once per week; tapping the notification opens the Review tab.
* The new 🎉 Review tab (next to Challenge) shows the week in review, "📅 My weeks" (every past week's points, day by day) and the top scorer of every week.

## 🎁 Milestones (not prizes)

* Every 2.5% of starting weight lost shows a milestone with a "treat yourself" idea (e.g. new workout gear, a movie night). These are suggestions for a non food treat people give themselves or plan with family. They are **not prizes** from the challenge; official prizes are only the awards on weigh in day. The wording in the app says so.

## 📅 My weeks: review past points

* On the Challenge tab, "📅 My weeks" has a button for every week so far. Each week shows its total, then every day with its points; tap a day to see each item (check in, meals, move, water, sleep, journal, daily challenge), what earned points and what was missed. Missed days show −10. Past weeks also show the "done and left undone" summary. Weigh in points stay on the Board.

## 🎯 A new weekly challenge every week

* The 7 daily challenges change every challenge week (23 different sets, in public/core.js → WEEKLY_TASKS). Week 1 kept the original set; week 2 starts on Tuesday 24 November.
* Each day keeps its theme so scoring is unchanged: Monday movement, Tuesday food, Wednesday water, Thursday sleep, Friday mind, Saturday active with someone, Sunday reflection. Monday, Wednesday, Thursday and Sunday still tick themselves when that habit is logged; Tuesday, Friday and Saturday are ticked by hand for 2 points.
* Past days keep the challenge of their own week.

## 💡 Ideas and feedback

* Participants send ideas or feedback from the inbox page or from their name menu (💡 Send ideas or feedback). They choose what it is about (food logging, points, reminders, something not working, a new feature idea…) and can see the status of what they sent.
* The administrator gets a phone notification and sees everything under Admin → 💡 Feedback (with a count of new items), sets a status (new, seen, planned, done, not for now) and can reply. The reply goes to that person's inbox.
* All messages are signed "Dr Benadette Aineamani, Stoic Teacher".

## 👨‍👩‍👧 Parent flags

* Parent links: Judith and Patrick → Benadette; Kgotso → Thandi and Thabo; Limi, Lichume and Lihlumelo → Ali (matched by first name when Ali joins). Editable under Admin → Communications → Parent flags.
* Every morning at 07:30 each parent gets yesterday's flags for their children in their inbox (and on their phone), only when something needs attention: missed meals, eating too little, bad eating habits (fruit, Provitas, after 9 PM, plan rules), water, movement and sleep, plus what went well. Weights are never included.
* Parents in the app see "My children's habits" on Home: today so far (eating habit flags only until the day ends) and yesterday in full.
* For parents not on the app yet, Admin → Communications shows the same message with a "Send by WhatsApp" button.

## Plan meals for everyone, meal dropdowns and Back / Forward
* The eating plan lines (for example "120 g chicken + 125 g veg") are at the top of everyone's food list, grouped Meal 1, Meal 2 and Meal 3 (both printed plans, repeats removed). Choosing one logs the protein and its vegetables together, with the calories, under the meal picked in step 1.
* "What I ate today" is a set of dropdowns: Breakfast, Lunch, Dinner, and Snacks, drinks and medicines, each showing the number of items and calories; tap to open.
* Every page has "‹ Back" and "Forward ›" buttons at the top, like a web browser: Back returns to the previous page, Forward goes again to the page you just came back from (greyed out when there is nowhere to go). The phone's back gesture works too.

## Food page layout
1. **Today's food:** calories against the target, Breakfast / Lunch / Dinner tiles (✓ with time and calories), snacks with fruit and Provita counts, and any flags.
2. **Add food:** pick the meal (big buttons), the time eaten, then the food from the drop down list (or type to search).
3. **What I ate today:** grouped by meal with times and calorie subtotals.
4. **Eating plan rules:** folded at the bottom.

## Awards timing
**Weekly awards open every Tuesday**, the day after the challenge week (Tuesday to Monday) closes, for 🏆 most points (Weekly Challenge Award). The week's ⚖️ most weight lost (% of body weight; under 18s ranked too, their loss counted up to 1% a week) is celebrated in the Tuesday message with a treat to themselves: it is not an award. **Monthly** Challenge Awards are presented on an official weigh in day: at the first weigh in Saturday after the month has closed, and only once the administrator has entered the weights for that weigh in (the server checks this). Until then nobody is named, not even in the data sent to phones; the award shows "presented at the weigh in on …". The Board still shows the live standings.

## Key dates page
The challenge has 159 days, 23 challenge weeks and 6 challenge months; the header shows "Day x of 159 · Week x of 23 · Month x of 6", and the Key dates page opens with "The challenge in numbers" (days, weeks and months with completed and to go).
Open it from the "📅 Key dates" button at the top of the Challenge tab or the Awards tab. It shows when the current week and month end (with days left and the reveal date), the next official weigh in, the Grand Finale, and a full list of every challenge month and week with its end date, reveal date and status (⏳ Counting, Counted · awaiting weigh in, ✓ Revealed).

## Challenge months
Monthly awards use challenge months of 4 full weeks (28 days, Tuesday to Monday), so every month is equal and closes on a Monday, five days before a weigh in:

| Month | Dates | Presented at the weigh in |
|---|---|---|
| Month 1 | 17 Nov to 14 Dec | Sat 19 Dec |
| Month 2 | 15 Dec to 11 Jan | Sat 16 Jan |
| Month 3 | 12 Jan to 8 Feb | Sat 13 Feb |
| Month 4 | 9 Feb to 8 Mar | Sat 13 Mar |
| Month 5 | 9 Mar to 5 Apr | Sat 10 Apr |
| Month 6 (final stretch) | 6 Apr to 24 Apr | Sat 24 Apr, Grand Finale |

## Food list and eating plans
* About 225 foods, including the eating plan foods (raw chicken, turkey, ostrich, lean beef, veal, game, hake, kingklip, whiting, sole, tuna, calamari, prawns, crayfish, cottage cheese, ricotta, mozzarella, feta, plan vegetables and fruit), Provitas (27 kcal each), Futurelife, beef goulash (109 kcal per 100 g), Sprite Zero (about 3 kcal per 300 ml), Centrum (0 kcal), fat free yoghurt, brown bread, lettuce, cucumber, oranges and naartjies.
* Weighed foods ask for grams or ml, with quick amounts that match the meal plans (for example 65 g, 105 g, 120 g).

## Activities
* Grouped list: walking and running; distances (walk 3, 5, 10 km; run 3, 5, 10, 15, 20, 21.1, 30, 42.2 km; cycle 10, 20, 30 km); gym (spinning, treadmill, elliptical, rowing, StairMaster, weights, circuit, HIIT, CrossFit, body pump, boxing, Zumba, aerobics, Pilates, yoga, aqua aerobics); stairs (including "Stairs: up to a floor and back down", where you enter the floor, for example 15, and how many times) and "Stairs up, lift back down" (only the climb counts: about 0.11 kcal per step up for a 70 kg adult, scaled to body weight; a quick button asks how many times); sports and home activities.
* Timed activities use MET values from the Compendium of Physical Activities. Distance activities use about 1 kcal per kg per km for running, 0.55 for walking and 0.28 for cycling. Stairs by floor use about 20 steps per floor and 0.11 kcal per step up and 0.05 kcal per step down for a 70 kg adult (Teh and Aziz, 2002), scaled to body weight.

## Save the app on a phone
* A gold **📲 Add to home screen** button sits at the top of every page (also before signing in) until the app is installed. On Android it installs directly; on iPhone it shows the three Safari steps.
* The site is an installable web app with the Stoic by Choice logo as its icon. It opens full screen like a normal app.
* iPhone (Safari): Share ⬆️ → Add to Home Screen → Add. Android (Chrome): ⋮ menu → Install app (or tap "Save the app to my phone" on the Home tab).
* Updates arrive automatically when you upload new files to GitHub; nothing needs reinstalling. Personal data is never stored on the phone by the app's offline helper.

## Simple logging, habits and BMI
* **One tap eating plan** (Log, Food): Judith's and Benadette's printed plans are built in. Tap the line you ate (for example "120 g chicken + 125 g veg") and the protein, vegetables and calories are logged together. Each meal can be chosen once a day, as the plan requires. Provitas and fruit have their own buttons with the daily allowance.
* **Quick log** (Log, Move): one tap for walk 30 min, run 5 km, stairs to floor 15, spinning, gym weights and dancing.
* **Decimals and big numbers:** 2,5 or 2.5 km both work, and steps can be typed as 6420 or 6 420.
* **Habits forming** (Home): a 7 day habit grid, runs of days in a row (habits take about 66 days to become automatic; Lally et al., 2010), daily points, and the team's habit rates for the last 7 days (effort only, no weights).
* **BMI** (Progress, private): weight ÷ height². Shows November 2024, start and now on the WHO adult scale. Under 18s are not given an adult category; their BMI is read on the WHO BMI for age chart. Add heights in My profile or in Admin, Weigh ins, "Heights for BMI".
* Messages with a Stoic quote now stay for 15 seconds; tap to close.
* **Catch up (loans):** anything not done earlier in the challenge week becomes a loan shown on Home: extra Move minutes today (up to 60 in a day), extra glasses (up to 4 extra), calories over budget (cover up to 300 kcal a day by walking or eating a little less, never below the safe minimum and never by skipping meals; not shown for under 18s), and days without food logged. Loans never change past points.
* **End of week list:** on the last day of each challenge week (and the first day of the next), Home lists what was not completed, from eating to exercising. The Challenge tab always shows "This week so far".
* **Eating plan rules for everyone:** the clinic's RULES and NOT ALLOWED sheets are on the Food page ("Eating plan rules") and are checked automatically. Flags appear for: foods not on the plan (milk products, sugar and honey, oil, butter and fried food, pork, lamb, processed or smoked meat, meat stock, alcohol, energy drinks, Diet Coke, medicines with sugar or caffeine); cheese more than once a day; feta more than once a week; proteins mixed in one meal; fruit or Provitas more than 2 at a time; onion over 30 g or tomato over 70 g a day; more than 1 teaspoon of lite mayonnaise or soy sauce; more than 8 coffees; more than 1 litre of diet fizzy drinks or 1 can of Schweppes Lemon Lite; more than 5 sticks of gum. Not allowed foods show ⛔ in the list and a warning before they are added. From 18:00 the food line reminds: last meal before 9 PM.
* **Time eaten:** every food entry and plan meal has a "Time eaten" (it starts at the current time and cannot be later than now). The app flags a meal eaten after 9 PM and meals less than 5 hours apart (for example "Meal 1 at 07:00, Meal 2 at 10:30: 3 h 30 min"). Fruit and Provitas may be eaten any time, as the rules allow. Food logged before this update has no time and is not checked.
* **Bad habit flags:** more than 2 fruits a day (or more than the plan's 5 Provitas) shows a red flag on Home and on the Food page. Up to 3 flags in a day cost nothing; more than 3 cost 3 points for that day (from 22 November 2026).
* **Food list:** search by typing, or choose from one drop down list grouped by type (eating plan, protein, vegetables, fruit, starches, dairy, drinks, snacks, takeaways, extras, supplements, medicines). Medicines include Panado, Benylin, Tensodol, Disprin, Myprodol and Grand Pa; syrups contain some sugar, and the eating plan bans medicines or tonics with sugar, caffeine or fruit flavour, so check with the clinic.

## 3. Security and privacy
* **Today only:** everything is logged for today (South African time). The date cannot be changed, missed days cannot be back dated, and past entries cannot be edited or removed. This is enforced by the server. Only the administrator can record official weigh ins for a weigh in Saturday.
* PINs are stored only as salted scrypt hashes. Easy PINs (1234, 0000…) are refused.
* 5 wrong PINs lock the account for 15 minutes (adjustable). Forgotten PIN: the administrator uses **Reset PIN**.
* Points are calculated on the server from `public/core.js`; nobody can enter their own points.
* Weights are visible only to the person and the administrator. Journal entries are visible only to the person.
* Every admin action, sign in, PIN lock and view of health data is written to the audit log, in line with POPIA accountability.
* Participants can ask the administrator to delete their account and data.
* Note: a 4 digit PIN is convenient rather than bank grade security. Keep the site link within the crew.

## 4. Admin Control Centre
| Section | What it does |
|---|---|
| Dashboard | Participants, groups, active challenges, awards issued, participation this week, quick actions |
| Participants | Approve and link registrations, assign groups, suspend, unlock PINs, sign out devices, grant admin, delete |
| Challenges | Create daily, weekly and monthly challenges with dates and points |
| Leaderboard & scoring | Edit every point value; approve point adjustments for disputes |
| Awards & badges | See automatic award holders; issue or revoke medals |
| Progress | Participation and habits table, confidential weigh in records, record the crew's Saturday weights |
| Communications | Announcements to everyone or one person, with ready made encouragement |
| Reports | Download CSV reports: participation, winners, weigh ins, audit log |
| Settings | Challenge dates, PIN policy, automatic approval, rules and privacy text |
| Audit log | Full history of sensitive actions |

## 5. Scoring (version 2, from 19 November 2026)
Everyone sees the same plain language points guide in three places: a one time "How points work" explainer the first time they open the app after this update (tap "Got it"), "How points work" under Today's points on Home, and "How points are awarded" (open by default) under the leaderboard on the Board.

Every day has one scorecard on the Home tab ("Today's points"). Each line counts **once a day**, so logging more of the same thing never adds extra points. The maximum is 20 points on Tuesday, Friday and Saturday, and 18 on the other days (see the daily challenge).

| Daily scorecard | Points |
|---|---|
| Check in (tap the big button or log anything) | +4 |
| Eat and log 3 meals (breakfast, lunch, dinner or Meal 1, 2, 3; drinks and medicines do not count as a meal) | +3 |
| Move: 20 active minutes or the step goal (7 500) | +5 |
| Water goal (8 glasses) | +3 |
| Sleep goal (7 hours; 8 for under 18s) | +2 |
| Journal (picture checklist) | +1 |
| Daily challenge on Tuesday, Friday and Saturday | +2 |
| Daily challenge on Monday (move 30 min), Wednesday (water), Thursday (sleep), Sunday (reflect) | ticks itself with that habit, no extra points |

| Other | Points |
|---|---|
| Official weigh in (every other Saturday, recorded by the administrator) | +10 |
| Weigh in result (from the 5 December 2026 weigh in onwards; 21 November is not scored): lost at least the minimum (0.5 kg a week, 0.25 kg for under 18s, measured from the previous official weight; 1 kg / 0.5 kg per two week weigh in) | +5 |
| Weigh in result: lost weight, but less than the minimum | +3 |
| Weigh in result: no weight lost | −5 |
| Weigh in result: weight gained | −10 |
| Missed day (nothing logged; never before you joined or on public holidays) | −10 |
| Skipped meals or starving (fewer than 3 meals, or under 800 kcal for adults / 1 200 kcal for under 18s; people on a clinic plan only need their 3 plan meals), from 19 Nov 2026 | −5 the next day |
| More than 3 bad habit flags in one day (from 22 Nov 2026; once per day, not per flag) | −3 |
| Treat token week (every day checked in + 150 active minutes) | +15 and a treat day |
| Weight lost at official weigh ins, up to the safe pace | +100 per 1% of starting weight |
| Admin challenges | as set per challenge |

What changed from version 1: steps and activities are one "Move" line (they were counted twice before); the Monday, Wednesday, Thursday and Sunday challenges, which repeat Move, Water, Sleep and Journal, now tick themselves without extra points; the public holiday bonus was removed (holidays still carry no penalty); food points need 3 meals; skipping meals or starving costs 5 points. Steps from the phone and from activities are never added together: the larger number counts. Old point settings saved by the administrator are ignored once and replaced by these values; all logged data is kept and points are recalculated from it.

Under 18s follow the Junior plan (about 0.5 kg a month for ages 6 to 11; at most 0.5 kg a week for teens).

## 6. Food, movement and the coach
* **Food:** type a food and pick it from the list of about 150 common South African foods; calories are filled in from standard values per serving (approximate, based on USDA FoodData Central reference portions and typical local recipes) and recalculated by the server. Foods not in the list can be added as "your estimate".
* **Movement:** daily steps (from the phone's Health or Google Fit app), plus distance and steps estimated for walking, running, hiking, cycling and swimming. Step goal 7 500 (+2 points, adjustable).
* **Coach:** up to three personal nudges on Home (water, sleep, steps, food, journal, getting back on track, and how far behind this week's top effort you are). It never pushes the scale: only official weigh ins count.

## 7. The Grand Finale (sealed results)
* Two winners, revealed together: the **Biggest Loser** (highest percentage of starting weight lost, using only the weights recorded by the administrator at the official Saturday weigh ins, capped at the safe pace) and the **Most Consistent Participant** for the greatest effort (most healthy habit points: check ins, movement, steps, water, sleep, journal, tasks). The Resilience Challenge Award (most exercise minutes) is revealed first.
* Until the reveal, everyone (the administrator included) only sees this week's and this month's effort; final standings, totals and leaders are hidden by the server.
* The reveal happens automatically on 24 April 2027 at 09:00 (South African time), or when the administrator taps **Admin → Settings → Reveal the winners now**. Then open the Board tab together and tap through the ceremony.
* Weekly and monthly awards count effort only, so nobody's weight can be guessed.

**Prizes:** the Biggest Loser wins the **R10 000 grand prize** and the Most Consistent Participant (greatest effort) wins **R2 000**. Both amounts can be changed in Admin → Settings.

## Easy for everyone (reading and writing not needed)
* **Big check in button** at the top of Home: one tap checks you in for the day (+5 points), then four big picture buttons: +1 water, journal, steps, food.
* **Picture journal:** tap a face for your mood and tap pictures of what you did (vegetables, fruit, water, moved, slept well, no fizzy drinks, no sweets, breakfast, smaller portions, helped someone, stayed calm, proud of today). Writing is optional.
* **Progress tab charts** for the last 7, 14 or 30 days: water, sleep, steps, movement minutes, food calories, mood faces and check ins, each with a goal line and a big average number. Tap a bar to see that day's number.

## 8. Your data is safe when you update
* All data is kept in Netlify Blobs (site wide store `kilocrew`), which persists across every deploy. Uploading new code to GitHub replaces the app, never the data.
* New versions of the app read older records safely (missing fields are filled in automatically).
* Never rename the store in `netlify/functions/api.mjs`.
* Extra safety: Admin → Reports → **Download full backup** (for example after each weigh in) and **Restore from a backup file** if ever needed. Backups contain health information: keep them private.

## 9. Awards
Weekly Challenge Award (each Tuesday to Monday week), Monthly Challenge Award (each month), Most Consistent Participant and Resilience Challenge Award (closing ceremony), and the **Biggest Loser Award, presented last** on 24 April 2027. The award images are in `public/img` and are shown unedited.

## 7. Pre loaded records
| Name | 23 Nov 2024 | Start 14 Nov 2026 | Goal |
|---|---|---|---|
| Benadette | 100.9 | 70.9 | 62 |
| Thandi | 118.5 | 88.5 | 70 |
| Kgotso | 76.4 | 52.8 | 45 |
| Judith | 94.0 | 77.6 | 60 |
| Patrick | 79.8 | 64.4 | 50 |
| Thabo | 116.3 | 99.3 | 85 |
| Peter (Kisembo) | 129.0 | 143.0 | 85 |

Peter's 2024 weight and goal are added automatically to his record when he joins (or the next time the app loads if he has already joined). His starting weight for the challenge is 143.0 kg.

## Sources
* National Institute for Health and Care Excellence (2022). Obesity: identification, assessment and management (waist to height ratio below 0.5).
* Howard, A.G. et al. (2019). Searching for MobileNetV3; Sandler, M. et al. (2018). MobileNetV2: inverted residuals and linear bottlenecks. TensorFlow.js MobileNet model, Google.
* World Health Organization (2020). WHO guidelines on physical activity and sedentary behaviour.
* NHS. Losing weight: getting started (safe rate of 0.5 to 1 kg a week).
* Centers for Disease Control and Prevention. Losing weight (gradual, steady loss of about 0.5 to 1 kg a week).
* Watson, N.F. et al. (2015). Recommended amount of sleep for a healthy adult. Sleep, 38(6); Paruthi, S. et al. (2016). Recommended amount of sleep for pediatric populations. Journal of Clinical Sleep Medicine, 12(6).
* Burke, L.E., Wang, J. and Sevick, M.A. (2011). Self monitoring in weight loss: a systematic review of the literature. Journal of the American Dietetic Association, 111(1), 92–102.
* National Institute for Health and Care Excellence (NICE). Obesity: identification, assessment and management. Very low calorie diets (800 kcal a day or less) are not for routine use and need clinical supervision.
* Lally, P., van Jaarsveld, C.H.M., Potts, H.W.W. and Wardle, J. (2010). How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998–1009.
* World Health Organization. Body mass index (BMI) classification for adults; WHO growth reference (BMI for age), 5 to 19 years.
* Mifflin MD et al. (1990). American Journal of Clinical Nutrition, 51(2), 241–247 (resting energy equation).
* Hall KD (2008). International Journal of Obesity, 32(3), 573–576 (energy deficit per kg).
* Barlow SE (2007). Pediatrics, 120(Suppl 4), S164–S192; Hampl SE et al. (2023). Pediatrics, 151(2) (safe paediatric weight loss).
* Compendium of Physical Activities: https://pacompendium.com
* South African Government, Public holidays: https://www.gov.za/about-sa/public-holidays
* Protection of Personal Information Act 4 of 2013 (POPIA): https://popia.co.za

## Missed weigh ins (catch up)
- A weigh day with no official weight shows a "Catch up your weigh in" card on the person's Home.
- A reminder goes out at 08:00 every second morning until it is done.
- Admin: Progress tab → "Catch up missed weigh ins". Enter kg, tap Save. It counts for that missed weigh day and is marked late.

## Check in first (v57)
- Each morning the app opens on Home with a big "Check in first" button.
- Nothing can be logged until the check in is done (an ongoing fast can still be viewed and stopped).

## Quick food log for adults (v57)
- Food opens with: meal, time, then ⚡ Quick log: plate size (Small ~300, Normal ~500, Big ~750) and On diet / Partly / Off diet. Tap Save.
- "Same as before" repeats a past meal in one tap.
- Exact foods, scan and categories sit under "🔍 Pick exact foods".

## 🎄 Festive 14 (v58)
- 22 Dec 2026 to 4 Jan 2027. A Home card shows the day's 3 or 4 steps, the target, and all 14 days on tap.
- Adults: lose 1.5 kg (stretch 2 kg), within the safe 0.5 to 1 kg a week. Under 18s: hold steady, build habits; no fasting or alcohol steps.
- Preview shows from 19 Dec. The card disappears after 4 Jan.

## 🎄 Drop 3 kg challenge (v59)
- Everyone, under 18s included, aims to drop 3 kg from 22 Dec to 4 Jan. Start weight is the last weight before 22 Dec.
- Home card: target, progress bar, today's steps, and a 💥 "no pity, no excuses" push line each day (Can't Hurt Me mindset).
- Safety: "Too fast" warning if an adult drops over 2 kg in 7 days, or an under 18 over 1.5% in 7 days. The person gets a card warning and an 08:00 reminder to eat 3 meals; a child's parent gets it in the 07:30 flags. Admin → Progress shows "🎄 Drop 3 kg" with ⚠️ rows first.
- Calorie floor and the existing junior points cap stay in place.

## Fasting in the Drop 3 kg challenge (v60)
- Fast days are counted on the card (⏳ N fast days).
- On a fast day the card says how many meals to eat after the fast, and the daily basics switch to fast day basics.
- "Too fast" line is higher with 2+ fast days in the week (adults 2.5 kg, under 18s 2%), since early fasting loss is partly water.
- Warnings for fasters say "break your fast with a full meal" (card, 08:00 reminder, parent flag).

## Start weight for Drop 3 kg (v62)
- The Sat 19 Dec weigh in moved to Sun 20 Dec (core.js weighDays MOVED). It counts as that fortnight's official weigh in; 19 Dec is not a missed weigh in.
- Counting starts from the official weight of Sun 20 Dec. Without it, the card asks the person to weigh in with Dr Benadette.
- Next official weigh in: Sat 2 Jan. Final home weigh: Mon 4 Jan.

## Simpler Home (v63)
- Order: Check in → Drop 3 kg → Coach → Today's points → the rest.
- Drop 3 kg card: target, bar, today's steps and push. Safety, daily basics and all 14 days sit under "More".
- Today's points: the list folds into "📋 N left to earn"; water, sleep and steps tiles stay visible.
- "Put the app on your phone" moved below the points.

## Festive challenge button (v64)
- A "🎄 Festive challenge" button sits right under the daily check in (adults and under 18s), showing the day and kg lost. ⚠️ shows if dropping too fast.
- It opens the challenge on its own page (/#festive). The full card is no longer on Home.

## Festive prize (v65)
- 🏆 R1 000: only people who lose 3 kg or more on official weigh ins (Sun 20 Dec to the last official weigh in by Mon 4 Jan) can win; of those, the most kg lost wins (tie: bigger %). Nobody at 3 kg: no winner (v66).
- Shown on the button and challenge page. Admin → Progress ranks everyone by official % with 🏆 on the leader.

## Final festive weigh in: Sat 9 Jan (v68)
- Plan: 14 days (22 Dec to 4 Jan), then a 5 day catch up week (5 to 9 Jan) with its own steps and push lines.
- Weigh ins: Sun 20 Dec start, Sat 2 Jan check, Sat 9 Jan final. The prize uses the last official weight up to 9 Jan.
- Reminders: Fri 8 Jan 19:00 and Sat 9 Jan 07:00. The button and page disappear after 9 Jan; the admin table stays until 16 Jan.
- "Too fast" only uses a weight from the last 7 days.

- v69: winner = most official kg lost among those at 3 kg or more; a tie goes to the bigger % of body weight.

## 🌙 Day in a nutshell (v70)
- "<Name>'s day in a nutshell": what I ate (time, meal, kcal, ❌ off diet), what I did (exercise, kcal burned, steps), kcal eaten vs burned, deficit and ≈ fat burned (when height and age are set), water, sleep, fast, points.
- Each day gets a name by points share: 🦁 Lion Day (90%+), ⚔️ Warrior Day (75%+), 🔥 Fire Starter (60%+), 🗿 Stoic Grind (40%+), 🌱 Seed Day (20%+), 🌅 Comeback Loading. Specials: ⏳ Iron Will Fast (fast goal reached, 60%+), 🦅 Fat Hunter (500+ kcal deficit, 75%+).
- Home button under the check in: after 18:00 "My day in a nutshell", before 12:00 "Yesterday in a nutshell". ‹ › to browse days. 📤 Share my day.
- Push at 20:30 with the day's name, for anyone who logged that day.

## Day in a Nutshell redesign (v71)
- Logo colours (navy, orange, yellow, green, blue, pink) on a light card; no purple.
- Day names: 👑 Crown Day 90%+, 🦁 Roaring Lion 75%+, 🔥 Spicy Day 60%+, 🐝 Busy Bee 40%+, 🐢 Tortoise Mode 20%+, 🐣 Fresh Start.
- Badges: 💧 Hydration Hero, 👟 Sneaker Superstar, 😴 Sleeping Beauty, 🐙 Octopus Mode (all goals), 🪞 Promise Keeper (daily challenge), 🧘 Zen Master (Mind game win), 🦋 Comeback Butterfly (back after 3 days away), 🤫 Silent Warrior (7 day run), 💎 Diamond Discipline (30 day run).
- Removed: grams of fat burned, Fat Hunter, Iron Will Fast. Off diet food shows as "outside my plan".
- Share makes a 1080 × 1350 image of the card. "Hide calories when I share" option.

## v72 The Self-Mastery Experience
Open with the round rainbow **ME** button (bottom left, every screen). Page route: /#self.
- **ME: My moment of choice.** 8 struggles → What am I feeling? → What is within my control? → What choice will I be proud of tomorrow? → optional 60 s breathing → a Stoic thought (our own words, after Epictetus, Marcus Aurelius, Seneca) → "The next choice is yours." Saved privately (My Moments). Allowed before check in.
- **Discipline Bank.** Coins are calculated from the records (never stored), one per reason per day, so they cannot double count or be taken away: water goal 5, planned movement 5, sleep goal 5, evening reflection 5, daily challenge 5, back after a missed day 10, ME moment 3, letter 5, victory 3. Goals are thresholds: extra exercise, eating less or longer fasts earn nothing more. Levels 🌱 Beginner 0, 🧱 Builder 100, 🛡️ Guardian 250, ⚔️ Warrior 500, 💎 Diamond 1000, 👑 Sovereign 2500, 🏛️ Stoic Master 5000 (admin can change).
- **Dear Future Me.** Prompts, open in 7/30/60/90 days, 6 months, 1 year or a custom date. Sealed envelopes with countdown; push at 08:00 on the day. Private.
- **Five Pillars compass.** Nourish, Move, Rest, Reflect, Choose around Self-Mastery. Tap a pillar: last 7 days, % of recorded days the goal was met, recent entries, one next step. No records: "Not yet recorded".
- **Week in a Nutshell.** Mon to Sun; push Sunday 20:30 (replaces that evening's day push). Titles 👑 Crown 85%+, 🦁 Lionhearted 70%+, 🌻 Sunshine 55%+, 🐝 Busy Bee 40%+, 🌈 Rainbow Ahead; 🦋 Transformation Week when 15 points better than the person's own last week (3+ days in). Share image; hide weight (default), sleep, water.
- **The Person I Am Becoming.** Monthly pillars vs last month, coins, badges, new stamps, private 4 question reflection. Push 21:15 on the last day of the month.
- **Non-Scale Victory Wall.** 9 ready victories or your own; optional share with the group (last 30 days shown).
- **Stoic Wellness Passport.** Stamps at 1, 3, 7, 14, 30, 90 days checked in (total, not in a row), so stamps are never lost.
- **Admin → Settings → Self-Mastery settings:** turn each feature on or off; set coin levels.
- **Notifications:** two new switches in Reminders: Week/month report, Letters ready.
- **Privacy:** moments, letters and month reflections are only sent to their owner. The admin sees dates only. Shared victories are the only public part.
- **Data / migrations:** none needed. Storage is Netlify Blobs (no Supabase). New record lists (moments, letters, victories, monthrefl) are added automatically to each record when first used; mastery settings live in _config with safe defaults. Existing data is untouched.
- Fix: a day with penalties no longer shows a negative %.

## v73 Badge artwork
- The 15 supplied badges were cut out of the artwork with transparent backgrounds (no redraw, no stretching) and saved as WebP in public/badges/ (about 20 KB each, cached for offline use).
- Daily titles (Crown Day, Roaring Lion, Spicy Day, Busy Bee, Tortoise Mode, Fresh Start) replace the emoji at the centre of Day in a Nutshell, the Home button, the week strip and the shared images.
- Special badges (Hydration Hero, Sneaker Superstar, Sleeping Beauty, Octopus Mode, Promise Keeper, Zen Master, Comeback Butterfly, Silent Warrior, Diamond Discipline) show as artwork everywhere. Same criteria as before; Silent Warrior is earned on day 7, 14, 21… of a run and Diamond Discipline on day 30, 60, 90…, so "times earned" is honest.
- **My Badge Collection** (/#badges): from the ME hub, Progress and Awards. Earned in colour with ×count and first date; locked in grey with 🔒. Tap for details: description, first and last earned, times earned, how to earn, progress where measurable, share.
- **Unlock celebration:** the first time a badge is earned today, a pop up with confetti, the badge reveal, an optional chime (switch remembered), "Congratulations, <name>!" and WhatsApp share. Shown once per badge per day.
- History is worked out from the records, so nothing is ever lost and nothing can double count.
- The 20:30 day notification uses the day's badge as its icon (where the phone supports it) and no longer shows calories.
- Week in a Nutshell: Transformation Week now needs 3+ days in the week before too.
- Not covered by this artwork yet: Green Machine, Rainbow Plate, Team Cheerleader, Discipline Bank levels and Passport stamps. A Hall of Champions page does not exist yet.

## v74 Hall of Champions, Me vs Yesterday, Evening Stoic Mirror
- **🏛️ Hall of Champions** (Board → top button, or the ME page): last week and this week so far (Mon to Sun). Most Consistent (days checked in), Best Comeback (+10 or more points vs your own last week, 3+ days), Most Supportive (cheers given to others), Hydration Champion (days at the water goal), Movement Champion (days at the movement goal), Discipline Champion (coins). Ties share the title. Chosen by goals kept, never by eating less or training more. Worked out on the server, so only names and counts are shared.
- **🪞 Me vs Yesterday** on the Day in a Nutshell page: points, steps, active minutes, water and sleep against your own yesterday.
- **🌙 The Evening Stoic Mirror** on today's Day in a Nutshell: three questions, saved as tonight's journal (journal point and coins).

## v75 Junior plate pictures
- Under 18s: after tapping Too little / Enough / Too much for a meal, a picture grid opens (31 common foods: bread, Provitas, Future Life, Weet-Bix, oats, cereal, eggs, yoghurt, milk, peanut butter, cheese, sandwich, polony, pap, rice, pasta, potato, chicken, meat, fish, beans, vegetables, salad, fruit, banana, juice, water, vetkoek, chips, pizza, burger). Foods usual for that meal come first. Tap once per slice, scoop or piece; − takes one away.
- A live check compares the plate with the answer: e.g. "3 slices of bread, 1 egg sounds like more than enough". Saving asks "Are you sure?" with Move to Too much / No, keep Enough (or Move to Enough when Too little looks like a full plate). Rough child portion limits: breakfast 3, lunch 3.5, dinner 4, snack 1.2 (a slice of bread counts 1.25; vegetables, salad and water count 0); 5 or more kinds of food also asks.
- The pictures show under each meal; tap ✏️ to change. If a child keeps "Enough" after being asked, the parent's morning flags say so, with the foods.
- Pictures are original drawings in public/foods/ (no brand logos), cached for offline use. Scoring is unchanged: the meal answer still drives the points.

## v76 More food pictures
- 60 pictures, in tabs: ⭐ Usual (foods common at that meal, plus anything already tapped), 🍗 Protein, 🍞 Starch, 🥦 Veggies, 🍎 Fruit, 🥜 Spreads, 🥤 Drinks, 🍔 Treats.
- New: plan plate (protein and veg), tuna, cottage cheese, fish (hake), muesli, yoghurt and muesli, butternut; spinach or morogo, broccoli, carrots, cabbage, green beans, cauliflower, tomato, cucumber, mushrooms; mango, papaya, orange, naartjie, grapes, watermelon, melon, pear, strawberries, kiwi; Nutella, jam, butter or margarine, mayonnaise. Vetkoek is now "Vetkoek or amagwinya".
- Vegetables, salad and water count 0. Fruit counts lightly. Limits: breakfast 3.4, lunch 3.8, dinner 4.2, snack 1.2 (3 slices of bread, 2 vetkoek or bread with Nutella and milk at breakfast all ask "Are you sure?").

## v77 to v78 More foods, drinks and medicines
- Yoghurt split into Plain yoghurt and Normal (flavoured) yoghurt. Added Rooibos tea, Energy drink, Chewing gum.
- New tab 💊 Medicine and vitamins: Benylin (cough syrup), Panado (pain syrup), Scott's Emulsion, Centrum (vitamins), Vitamin C drink. They count 0 towards portions.
- Parent flags: "Energy drink: N" (not advised for children) at the top, and "Medicine or vitamins logged" with what and how many, so a parent can check an adult gave it.
- Proteins: Chicken fillet (breast), Chicken (normal piece), Fish (hake, grilled), Fried fish, Pilchards, Fish fingers, Tuna, Mince, Steak, Beef goulash. Vegetables: Tomato and onion.
- 76 pictures in all, original drawings without brand logos.

## v79 Plan plates by protein, braai meat
- "Plan plate" is now seven pictures, each with its protein: chicken, fish, beef, mince, eggs, tuna, and cottage cheese with salad (half the plate veg, a quarter protein). The old single "Plan plate" stays only for anyone who already logged it.
- Added Braai meat (chops, steak) and Boerewors under 🍗 Protein.
- Warnings read naturally: "1 plan plate (chicken and veg)", "2 cans of energy drink".

## v80 Seven improvements and the weight check
1. **Green Machine** (vegetables at 2 meals) and **Rainbow Plate** (4+ different fruits and vegetables) badges, from plate pictures (under 18s) or the food log (adults). Interim artwork in public/badges/*.svg until matching artwork arrives. Under 18s: **📸 Honest plate**, 1 point a day when every meal eaten (2 or more) has plate pictures, from 21 Dec 2026.
2. **Family view** (/#family, button on Home for linked parents): each child's last 7 days (meals with plate pictures, water, sleep, flags) and medicines with **I gave this**, which clears that medicine flag.
3. **Admin → Settings → Download everything**: spreadsheet (CSV) and full backup (JSON). Private journals, ME moments and letters are not included. Sunday 19:00 reminder to the administrator. **Offline logging**: with no signal, new entries are kept on the phone, shown at once, and sent when back online (entries from a day that has passed are refused, as before).
4. **My weight trend** on Progress: 7 day average weight, change against last week, 6 week line.
5. **Read to me** (phone's English voice) and **Bigger text** on the junior card; "Say food names" in the plate picker; Bigger text also on Progress. English only.
6. **Festive result**: Admin → Settings shows the standings and **Announce the festive result now**; automatic on Sun 10 Jan 2027 at 09:00 if not announced. Everyone gets an inbox message, a push and a confetti pop up.
7. **What people use**: Admin → Settings shows page opens and people per page (last 30 days) and entries logged, to decide what to keep. The app code was not split: it is cached on the phone after the first visit and Netlify compresses it, so splitting would add risk for little gain.

**Weight must match the logs (from 21 Dec 2026).** At each official weigh in, compared with the one before: losing 1 kg (or 1%) or more with food logged on fewer than 60% of days, or gaining 1 kg or more while the logs say "on plan" on 80% of days, does not match. That weigh in loses 10 points (config points.weighMismatch), and the loss cannot win the weekly or monthly weight prize, the Biggest Loser badge or the festive R1 000. Admin → Progress lists them with **Clear** (after checking: illness, medicine, a known reason). Earlier weigh ins and awards are unchanged.

**Where the data is stored:** Netlify Blobs, store "kilocrew", on the Netlify site. Keys: acct/ (accounts), member/ (each person's logs), _config, _announcements, _feedback, _usage, push/ (phone subscriptions), backup/ (daily copy, same store). No database migration was needed for v80: new fields (medok, mismatchOk, items) are added to records when first used.

## v81 Picture plate for adults, and 83 more food pictures
**Food page → 📸 Tap pictures of my lunch** (or breakfast, dinner, snack). Adults tap pictures, then set the size (½, Small ¾, Normal, Big 1½, Double). The total shows on the Save button.
Each picture is saved as exact foods from the food database (public/foods.js, `PIC_FOODS`), so **the server applies the standard calories**, the same as "Pick exact foods". Plan plates are saved as the weighed plan foods (for example 120 g raw chicken breast plus 150 g vegetables). Values: USDA FoodData Central and South African food composition data; packaged foods vary, so the label is always the most accurate.
The Usual tab starts with common foods for that meal and then learns the foods each person picks (kept on the phone).
**83 new pictures for children and adults**: chapati or roti, brown bread, rolls, soft porridge, samp, samp and beans, mealies, sweet potato, mash, ujeqe, rusks, macaroni cheese, spaghetti bolognese, potato salad, fried and scrambled eggs, fried chicken, chicken and beef stew or curry, wings, nuggets, livers, lamb and pork chops, mogodu, sugar beans, lentils, viennas, bacon, biltong, amasi, chakalaka, coleslaw, beetroot, peas, sweetcorn, pumpkin, avocado, pineapple, peach, guava, litchis, plum, nectarine, dried fruit, oil, sugar, tomato sauce, atchar, honey, gravy, tea and coffee with milk and sugar, fizzy and zero drinks, mageu, hot chocolate, smoothie, takeaways (hot dog, kota, bunny chow, wors roll, wrap, pie, samoosa, sausage roll, toastie) and treats (crisps, chocolate, biscuits, muffin, doughnut, koeksister, cake, ice cream, popcorn, nuts, sweets). Beer, wine, cider, spirits and coffee are shown to adults only.
Server: a meal can now hold up to 30 foods (was 8), and one entry up to 20 servings.

## v82
New **🥡 Takeaways** tab (children and adults): Gatsby (quarter, new), kota, bunny chow, hot dog, wors roll, wrap, pie, samoosa, sausage roll, toastie, vetkoek, chips, pizza, burger. Gatsby quarter = 1 100 kcal, worked out from its parts (about 120 g roll 300 kcal, 200 g slap chips 500 kcal, polony or steak 180 kcal, sauce 120 kcal). New picture: apple cider vinegar in water (adults, 3 kcal); "Cider" is now labelled "Cider (alcohol)". Provitas are now in the adults' Usual tab at breakfast and lunch; kota, bunny chow and Gatsby at lunch.

## v83
Children now also see apple cider vinegar in water (Drinks tab) and Provitas in the Usual tab at lunch. Gatsby, kota and bunny chow already show for children in the Takeaways tab and in Usual at lunch and supper.
