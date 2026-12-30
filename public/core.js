// Stoic by Choice · Biggest Loser Challenge
// Shared rules and scoring. The SAME file is used by the browser (for display) and by the
// server (for the official points, rankings and awards), so the two can never disagree.

import { FOOD_BY_ID } from "./foods.js";

export const DEFAULT_SETTINGS = { start: "2026-11-17", end: "2027-04-24", title: "Stoic by Choice Biggest Loser Challenge" };

export const DEFAULT_CONFIG = {
  // Scoring version 2 (19 Nov 2026): one clear daily scorecard worth 20 points, each item counted once per day.
  points: { checkin: 4, food: 3, exercise: 5, water: 3, sleep: 2, reflect: 1, task: 2, weighin: 10, missed: -10, eatPenalty: -5, flagPenalty: -3, weighGain: -10, weighMismatch: 10, weighBelowMin: -5, weighLost: 3, weighMinMet: 5, perPercent: 100, treatBonus: 15 },
  water: { target: 8 },
  sleep: { target: 7 },
  steps: { goal: 7500 },
  finale: { revealAt: null, revealed: false },
  prizes: { bl: 10000, effort: 2000 },
  treat: { minutes: 150, kcal: 300 },
  pin: { maxAttempts: 5, lockMinutes: 15, hardLockAfter: 10 },
  autoApprove: false,
  rulesText:
    "1. Check in every day by logging food, exercise, a task or a reflection.\n2. Official weigh ins are every other Saturday.\n3. Points are calculated automatically by the app; nobody can enter their own points.\n4. Weight loss only earns points up to a safe weekly pace. Crash dieting never pays.\n5. Under 18s follow the Junior plan with a parent's supervision.\n6. Encourage each other. Weights are private; only points and badges are shared.",
  privacyText:
    "We collect your name, optional mobile number, avatar, PIN (stored only as a secure hash) and the wellness information you choose to record (weight, food, exercise and reflections). Your weight and personal wellness details are visible only to you and to the challenge administrator. Other participants see your name, avatar, points, streak and badges. Your information is used only to run this challenge, is not sold or shared, and you may ask the administrator to correct or delete it at any time, in line with South Africa's Protection of Personal Information Act (POPIA).",
};

// South African public holidays (Public Holidays Act 36 of 1994; a Sunday holiday moves to Monday). Source: gov.za
export const HOLIDAYS = {
  "2026-01-01": "New Year's Day", "2026-03-21": "Human Rights Day", "2026-04-03": "Good Friday", "2026-04-06": "Family Day",
  "2026-04-27": "Freedom Day", "2026-05-01": "Workers' Day", "2026-06-16": "Youth Day", "2026-08-09": "National Women's Day",
  "2026-08-10": "Women's Day holiday", "2026-09-24": "Heritage Day", "2026-11-04": "Election Day", "2026-12-16": "Day of Reconciliation",
  "2026-12-25": "Christmas Day", "2026-12-26": "Day of Goodwill",
  "2027-01-01": "New Year's Day", "2027-03-21": "Human Rights Day", "2027-03-22": "Human Rights Day holiday", "2027-03-26": "Good Friday",
  "2027-03-29": "Family Day", "2027-04-27": "Freedom Day", "2027-05-01": "Workers' Day", "2027-06-16": "Youth Day",
  "2027-08-09": "National Women's Day", "2027-09-24": "Heritage Day", "2027-12-16": "Day of Reconciliation",
  "2027-12-25": "Christmas Day", "2027-12-26": "Day of Goodwill", "2027-12-27": "Day of Goodwill holiday",
};

// The 12 symbolic avatars: they represent the quality a participant chooses to develop.
export const AVATARS = {
  climber: { name: "The Climber", value: "Perseverance", pledge: "I choose perseverance. I will keep climbing, one step at a time, even when the path is steep." },
  lion: { name: "The Lion", value: "Courage", pledge: "I choose courage. I will do what is right for my wellbeing, even when it is difficult." },
  baobab: { name: "The Baobab", value: "Resilience", pledge: "I choose resilience. Like the baobab, I will stand firm through every season." },
  eagle: { name: "The Eagle", value: "Focus", pledge: "I choose focus. I will keep my eyes on what matters and let distractions pass." },
  lotus: { name: "The Lotus", value: "Balance", pledge: "I choose balance. I will care for my body and mind without extremes." },
  torch: { name: "The Torch", value: "Discipline", pledge: "I choose discipline. I will keep my promises to myself, especially when no one is watching." },
  navigator: { name: "The Navigator", value: "Purpose", pledge: "I choose purpose. I will remember why I started and let it guide each choice." },
  guardian: { name: "The Guardian", value: "Self control", pledge: "I choose self control. I will pause before I act and choose what serves me." },
  strider: { name: "The Strider", value: "Consistency", pledge: "I choose consistency. Small steps, every day, will carry me far." },
  wave: { name: "The Wave", value: "Adaptability", pledge: "I choose adaptability. When plans change, I will adjust and keep moving." },
  sunrise: { name: "The Sunrise", value: "New beginnings", pledge: "I choose new beginnings. Every morning is a fresh chance to do well." },
  transformer: { name: "The Transformer", value: "Growth", pledge: "I choose growth. I will become stronger, wiser and kinder through this journey." },
};

// Daily tasks of the weekly challenge, by weekday (0 = Sunday).
// The daily tasks match the Weekly Challenge picture. Monday, Wednesday, Thursday and Sunday overlap with a scorecard
// line, so on those days the task ticks itself when that habit is done and earns no extra points (nothing is counted twice).
export const DAILY_TASKS = {
  1: "Move for 30 minutes", 2: "Eat one extra fruit or vegetable", 3: "Drink 8 glasses of water", 4: "Get at least 7 hours of sleep",
  5: "Do a 5 minute mind reset (breathe, reflect, plan)", 6: "Be active with someone (walk, dance, sport)", 0: "Reflect: What did I learn about my discipline?",
};
// A new set of daily challenges every challenge week (week 1 is the original set). Index = challenge week − 1.
// Mon (move), Wed (water), Thu (sleep) and Sun (journal) stay linked to that habit, so they still tick themselves.
export const WEEKLY_TASKS = {
  1: ["Move for 30 minutes", "Take the stairs instead of the lift all day", "Walk 10 minutes after every meal", "Try a new exercise for 20 minutes", "Reach 8 000 steps today", "3 rounds: 10 squats, 10 lunges, 10 sit ups", "Dance for 20 minutes to your favourite songs", "Walk or cycle somewhere you would normally drive", "Stretch for 10 minutes, then move for 20", "Climb the stairs 5 times today", "Brisk 30 minute walk outdoors", "Do a 20 minute home workout video", "Park far away and walk the extra distance", "Skip, jog or run for 20 minutes", "50 squats spread through the day", "Walk while you are on a phone call", "A 2 km walk before breakfast", "Plank 3 × 30 seconds, then a 20 minute walk", "Try spinning, swimming or a new class", "Beat last Monday's active minutes", "Walk 10 000 steps today", "Move for 45 minutes", "Finish strong: your best workout yet"],
  2: ["Eat one extra fruit or vegetable", "Half your plate vegetables at lunch and supper", "No added sugar today: check every label", "Swap white bread or rice for a vegetable", "Eat breakfast before 9 AM", "Cook at home: no takeaways today", "Try a vegetable you have not had this month", "No eating after 7 PM", "Weigh every portion today", "No fizzy drinks or juice today", "Pack a healthy lunch the night before", "Eat slowly: fork down between bites", "Protein at every meal", "No snacking between meals", "Read the label before eating anything packaged", "Have a big salad as one meal", "Plan tomorrow's three meals tonight", "No fried food today", "Eat a rainbow: 3 colours of vegetables", "Half the usual starch at supper", "No sweets, biscuits or chips today", "Prepare your meals for the next 2 days", "Eat exactly to your plan all day"],
  3: ["Drink 8 glasses of water", "A glass of water before every meal", "Start the day with 2 glasses of water", "Replace every other drink with water", "Carry a water bottle everywhere today", "8 glasses before 6 PM", "Add lemon, mint or cucumber to your water", "Water first whenever you feel hungry", "No tea or coffee after 2 PM: water instead", "2 glasses before lunch, 2 before supper", "Log every glass as you drink it", "Water instead of any sweet drink", "A glass of water every 2 hours", "Finish 1 litre before lunch", "Swap your afternoon snack for water", "Drink 8 glasses and log them as you go", "Green or rooibos tea, no sugar, plus water", "Drink a glass when you sit down at your desk", "Drink 10 glasses today", "A glass on waking and one before bed", "No juice or fizzy drink: water only", "8 glasses before 7 PM", "Your best water day: 8 glasses or more"],
  4: ["Get at least 7 hours of sleep", "In bed by 10 PM", "No phone for 30 minutes before bed", "No caffeine after 2 PM", "Same bedtime as last night", "Dim the lights an hour before bed", "Read a book instead of a screen in bed", "No eating 3 hours before bed", "Wake up at the same time as yesterday", "Phone out of the bedroom tonight", "Write tomorrow's to do list before bed", "A short walk after supper for better sleep", "Cool, dark, quiet bedroom tonight", "In bed 30 minutes earlier than usual", "Slow breathing for 2 minutes in bed", "No TV in the last hour before bed", "Sleep 7 to 9 hours", "Lights out by 10:30 PM", "Skip the nap: sleep well tonight", "A warm shower before bed", "Gentle stretches before sleep", "Log your sleep quality honestly", "Rest well: 8 hours tonight"],
  5: ["Do a 5 minute mind reset (breathe, reflect, plan)", "Write 3 things you are grateful for", "5 minutes of quiet breathing at lunch", "Read one Stoic quote and think about it", "Say no to one thing that does not serve your goal", "Write down what triggers your cravings", "One screen free hour", "Write your goal and why it matters to you", "Notice when you eat from emotion, not hunger", "10 minutes outside with no phone", "Write a kind note to yourself", "Plan the weekend's meals and movement", "Breathe in 4, hold 4, out 4: five rounds", "Write one habit you have built so far", "Name one fear about the challenge and face it", "Picture yourself at your goal for 2 minutes", "Forgive yourself for one slip this week", "Tidy one space at home or work", "Write what you will do differently next week", "5 minute body scan meditation", "List 5 wins since the challenge started", "Write a letter to your future self", "Think about how far you have come"],
  6: ["Be active with someone (walk, dance, sport)", "Walk with a family member or friend", "Play a game outside with the children", "Invite someone on your weigh in walk", "Do a workout with your buddy", "Cook a healthy meal together", "Dance together for 15 minutes", "A hike or park walk together", "Cheer three people in the app", "Swim, cycle or play a sport together", "Teach someone one healthy habit", "A family walk after supper", "Do the stairs with a partner", "Shop for healthy food together", "Join a parkrun or group walk", "Ball games, skipping or tag outside", "Plan next week with your buddy", "Walk and talk: 30 minutes with someone", "Garden or clean together for 30 minutes", "Challenge someone to a step race", "A gym session or class with a friend", "Prepare a healthy picnic together", "Celebrate together: an active day out"],
  0: ["Reflect: What did I learn about my discipline?", "Reflect: What was my biggest win this week?", "Reflect: When was I most tempted, and why?", "Reflect: What will I do better next week?", "Reflect: Which habit feels easier now?", "Reflect: Who helped me this week?", "Reflect: What did my body tell me this week?", "Reflect: Where did I make excuses?", "Reflect: What am I proud of today?", "Reflect: Which food choice changed my week?", "Reflect: How did I handle a bad day?", "Reflect: What does discipline mean to me now?", "Reflect: One rule I will keep next week", "Reflect: How has my energy changed?", "Reflect: What would my future self thank me for?", "Reflect: What did the scale teach me?", "Reflect: What gave me strength this week?", "Reflect: Which habit do I still struggle with?", "Reflect: How have I helped someone else?", "Reflect: What surprised me about myself?", "Reflect: My plan for the final weeks", "Reflect: Who have I become in this challenge?", "Reflect: What will I keep doing after the finale?"],
};
/** The daily challenge for a date: changes every challenge week (weeks start on the challenge start day). */
export function taskFor(d, start = DEFAULT_SETTINGS.start) {
  const list = WEEKLY_TASKS[dow(d)] || [DAILY_TASKS[dow(d)]], n = Math.max(0, Math.floor(diffDays(start, d) / 7));
  return list[n % list.length] || DAILY_TASKS[dow(d)];
}
export const TASK_LINK = { 1: ["move", "Move"], 3: ["water", "Water"], 4: ["sleep", "Sleep"], 0: ["journal", "Journal"] };
// Personal eating plans (from each person's printed plan). One tap logs the whole line: protein plus its vegetables.
// Each option: [label, [[foodId, grams or count], ...]]
const veg = (g) => ["p_veg", g];
export const PLANS = {
  judith: {
    1: [["1 egg + 65 g veg", [["egg", 1], veg(65)]], ["50 g cheese + 65 g veg", [["p_cheese", 50], veg(65)]], ["60 g fish + 70 g veg", [["p_hake", 60], veg(70)]], ["175 ml yoghurt", [["yoghurtff", 1]]]],
    2: [["120 g chicken + 125 g veg", [["p_chicken", 120], veg(125)]], ["110 g meat + 100 g veg", [["p_beef", 110], veg(100)]], ["110 g fish + 100 g veg", [["p_hake", 110], veg(100)]], ["75 g cheese + 125 g veg", [["p_cheese", 75], veg(125)]], ["55 g feta + 125 g veg (once a week)", [["p_feta", 55], veg(125)]]],
    3: [["125 g chicken + 120 g veg", [["p_chicken", 125], veg(120)]], ["115 g meat + 110 g veg", [["p_beef", 115], veg(110)]], ["105 g fish + 95 g veg", [["p_hake", 105], veg(95)]]],
    provita: 5, fruit: 2,
  },
  benadette: {
    1: [["1 egg + 65 g veg", [["egg", 1], veg(65)]], ["60 g cheese + 75 g veg", [["p_cheese", 60], veg(75)]], ["50 g fish + 60 g veg", [["p_hake", 50], veg(60)]], ["175 ml yoghurt", [["yoghurtff", 1]]]],
    2: [["115 g chicken + 120 g veg", [["p_chicken", 115], veg(120)]], ["110 g meat + 100 g veg", [["p_beef", 110], veg(100)]], ["105 g fish + 100 g veg", [["p_hake", 105], veg(100)]], ["70 g cheese + 115 g veg", [["p_cheese", 70], veg(115)]], ["55 g feta + 125 g veg (once a week)", [["p_feta", 55], veg(125)]]],
    3: [["120 g chicken + 120 g veg", [["p_chicken", 120], veg(120)]], ["115 g meat + 110 g veg", [["p_beef", 115], veg(110)]], ["100 g fish + 90 g veg", [["p_hake", 100], veg(90)]]],
    provita: 5, fruit: 2,
  },
};
export const MOVE_MINUTES = 20;
// Weigh in result: minimum loss expected between official weigh ins (kg per week; under 18s half, per the Junior plan's gentler pace).
export const WEIGH_MIN_PER_WEEK = { adult: 0.5, junior: 0.25 };
export const WEIGH_RESULT_FROM = "2026-12-05"; // weigh in result points start at the next weigh in, not the one of 21 November
// Eat enough rule (from 19 Nov 2026): three meals a day, never a starvation day.
// Under 800 kcal a day is a very low calorie diet, which should only be done under medical supervision (NICE obesity guidance);
// under 18s should not go below about 1 200 kcal. People on a clinic eating plan follow its rule instead: three meals, never skip one.
export const EAT_RULE_FROM = "2026-11-19";
export const FLAG_RULE_FROM = "2026-11-22"; // more than 3 bad habit flags in a day costs points from this date
export const FLAG_LIMIT = 3;
export const MEALS_NEEDED = 3;
// Intermittent fasting (adults only): hours of fasting in each plan. A completed fast means 2 meals in the eating window are enough that day.
export const FAST_PLANS = { "12:12": 12, "14:10": 14, "16:8": 16, "18:6": 18, "20:4": 20 };
export const FAST_MEALS = 2;
/** Meals a day needs on a fasting day, by the planned hours: 12 to 19 h → 2 meals, 20 h or more → 1. */
export const mealsForFast = (h) => (h >= 20 ? 1 : h >= 12 ? 2 : 3);
// Under 18s may fast gently: 12:12 or 14:10, water fasts only (religious fasts included), and their parents are told.
export const JUNIOR_FAST_PLANS = ["12:12", "14:10"];
/** "YYYY-MM-DD HH:MM" (South African time) to minutes, for working out how long a fast lasted. */
export const fastMin = (s) => { const [d, t] = String(s || "").split(" "); if (!d || !t) return NaN; const [y, mo, da] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); return Date.UTC(y, mo - 1, da, h, mi) / 60000; };
const NOT_A_MEAL = new Set(["Drinks", "Supplements", "Medicines"]);
export const FRUIT_ALLOWANCE = 2; // fruit portions a day (eating plans: 2)
// ---------- Eating plan rules (from the clinic's RULES and NOT ALLOWED sheets), applied to everyone as flags ----------
const tag = (ids, why) => Object.fromEntries(ids.split(" ").map((id) => [id, why]));
export const NOT_ALLOWED = {
  ...tag("milkfull milklow milkskim amasi teasugar coffeesugar cappuccino hotchoc icecream smoothie", "Milk products are not allowed (no milk in tea or coffee)"),
  ...tag("cheese", "Only cottage, ricotta, mozzarella or feta (once a week) are on the plan"),
  ...tag("yoghurtfruit", "Only plain low fat or fat free yoghurt is allowed"),
  ...tag("sugar honey jam sweets chocbar chocslab cookies cake doughnut koeksister muffin scone mariebiscuits rusk cordial juice coke coke500 pumpkinsweet tomsauce driedfruit mageu", "Sugar and honey are not allowed"),
  ...tag("butter oil mayo friedchicken friedfish friedegg chips slapchips vetkoek vetkoekmince crisps crispsbig samoosa springroll chickenmeal kota bunny burger cheeseburger pizza pie sausageroll worsroll saladdressed coleslaw potatosalad morogo chickenroast peanuts peanutbutter atchar", "No oil, butter, margarine, fat or fried food (Spray and Cook only)"),
  ...tag("gravy", "Meat stock and gravy are not allowed"),
  ...tag("porkchop bacon", "Pork is not allowed"),
  ...tag("lambchop", "Lamb and mutton are not allowed"),
  ...tag("polony vienna boerewors droewors biltong pilchards", "No processed, smoked or pre cooked meat"),
  ...tag("beer cider wine spirits", "No alcohol"),
  ...tag("energy", "Energy drinks are not allowed"),
  ...tag("diet", "No Diet Coke or Cola Lite (Sprite Zero, Tab, soda water and Schweppes Lemon Lite are fine)"),
  ...tag("panadosyrup benylin", "Medicines with sugar or fruit flavour are not allowed: ask the clinic for a sugar free option"),
  ...tag("grandpa", "Medicines with caffeine are not allowed: ask the clinic for an alternative"),
};
const CHEESE = new Set("p_cheese p_cottage p_ricotta p_mozzarella p_feta cheese".split(" "));
const PROTEIN_GROUP = {
  ...tag("p_chicken p_turkey p_ostrich chickenbreast chickenroast chickenstew livers friedchicken", "poultry"),
  ...tag("p_beef p_veal p_game p_mince goulash mince beefstew steak mogodu", "meat"),
  ...tag("p_hake p_kingklip p_whiting p_sole p_tuna p_calamari p_prawn p_crayfish hake tuna pilchards friedfish", "fish"),
  ...tag("egg friedegg scrambled", "egg"),
  ...tag("p_cheese p_cottage p_ricotta p_mozzarella p_feta cheese yoghurtff yoghurtplain", "dairy"),
};
const COFFEE = { coffeeblack: 1, coffeesw: 1, coffeesugar: 1, cappuccino: 1 };
const DIET_ML = { spritezero: "ml", tab: 330, schweppeslite: 330, diet: 330 };
/** All rule flags for a day (no points; they guide). */
function planFlags(r, d, foods, weekFoods) {
  const out = [], add = (k, label, how) => out.push({ k, label, how });
  const sum = (pred, val = (f) => f.qty || 1) => foods.filter(pred).reduce((a, f) => a + val(f), 0);
  const seen = new Set();
  for (const f of foods) { const why = NOT_ALLOWED[f.foodId]; if (why && !seen.has(f.foodId)) { seen.add(f.foodId); add("bad", `Not on the eating plan: ${(FOOD_BY_ID[f.foodId] || {}).name || f.name}`, why); } }
  if (foods.filter((f) => CHEESE.has(f.foodId)).length > 1) add("cheese", "Cheese more than once today", "Cheese maximum once a day");
  const feta = weekFoods.filter((f) => f.foodId === "p_feta").length; if (feta > 1) add("feta", "Feta more than once this week", "Feta maximum once a week");
  const slots = {}; for (const f of foods) { const g = PROTEIN_GROUP[f.foodId], m = MEAL_SLOT[f.meal] || f.meal; if (g) (slots[m] = slots[m] || new Set()).add(g); }
  if (Object.values(slots).some((x) => x.size > 1)) add("mixed", "Proteins mixed in one meal", "Proteins are not to be mixed: one protein per meal");
  if (foods.some((f) => ((FOOD_BY_ID[f.foodId] || {}).cat === "Fruit" && portions(f) > 2) || (PROVITA_EQ[f.foodId] || 0) * (f.qty || 1) > 2)) add("atonce", "More than 2 at a time", "Fruit and Provitas: never more than 2 at a time");
  const g = (id) => foods.filter((f) => f.foodId === id).reduce((a, f) => a + (f.amount || 0), 0);
  if (g("onion") > 30) add("onion", "Too much onion", `${g("onion")} g today; no more than 30 g a day`);
  if (g("p_tomato") > 70) add("tomato", "Too much tomato", `${g("p_tomato")} g today; no more than 70 g a day, no cherry tomatoes`);
  const mayo = sum((f) => f.foodId === "litemayo"); if (mayo > 1) add("mayo", "Too much mayonnaise", "1 level teaspoon of lite mayonnaise a day");
  const soy = sum((f) => f.foodId === "soysauce"); if (soy > 1) add("soy", "Too much soy sauce", "1 teaspoon of light soy sauce a day; limited salt");
  const coffee = sum((f) => COFFEE[f.foodId]); if (coffee > 8) add("coffee", "More than 8 cups of coffee", "After 8 cups, switch to decaffeinated");
  const dietMl = foods.reduce((a, f) => a + (DIET_ML[f.foodId] === "ml" ? f.amount || 0 : (DIET_ML[f.foodId] || 0) * (f.qty || 1)), 0);
  if (dietMl > 1000) add("fizzy", "More than 1 litre of diet fizzy drinks", "1 litre of diet fizzy drinks a day at most");
  if (sum((f) => f.foodId === "schweppeslite") > 1) add("schweppes", "More than 1 can of Schweppes Lemon Lite", "Maximum 1 can a day");
  // Timing (only for food with a time eaten): last meal before 9 PM, at least 5 hours between meals.
  const isFood = (f) => f.time && !NOT_A_MEAL.has((FOOD_BY_ID[f.foodId] || {}).cat);
  const anytime = (f) => (FOOD_BY_ID[f.foodId] || {}).cat === "Fruit" || PROVITA_EQ[f.foodId];
  const late = foods.filter((f) => isFood(f) && !anytime(f) && f.time >= "21:00");
  if (late.length) add("late", "Ate after 9 PM", `${[...new Set(late.map((f) => `${MEAL_SLOT[f.meal] ? f.meal : (f.name || "").replace(/ \(.*\)$/, "")} at ${f.time}`))].slice(0, 2).join(", ")}. Last meal before 9 PM`);
  const first = {}; for (const f of foods) { const sl = MEAL_SLOT[f.meal]; if (sl && isFood(f) && !anytime(f) && (!first[sl] || f.time < first[sl].time)) first[sl] = { time: f.time, meal: f.meal }; }
  const times = Object.values(first).sort((a, b) => a.time.localeCompare(b.time)), mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  for (let i = 1; i < times.length; i++) {
    const gap = mins(times[i].time) - mins(times[i - 1].time);
    if (gap < 300) { add("gap", "Meals less than 5 hours apart", `${times[i - 1].meal} at ${times[i - 1].time}, ${times[i].meal} at ${times[i].time}: ${Math.floor(gap / 60)} h ${gap % 60} min. Wait at least 5 hours`); break; }
  }
  if (sum((f) => f.foodId === "gum") > 5) add("gum", "More than 5 sticks of gum", "5 sugar free gum sticks a day, no fruit flavours");
  return out;
}
const PROVITA_EQ = { provita: 1, provita2: 2, ryvita: 2, ricecake: 2 }; // 1 Ryvita or rice cake = 2 Provitas
/** Portions in one logged item, e.g. "2 medium" oranges = 2. */
const portions = (f) => { const x = FOOD_BY_ID[f.foodId]; const n = x ? parseFloat(x.serving) : NaN; return (Number.isFinite(n) && n >= 1 && n <= 5 && !x.unit ? n : 1) * (f.qty || 1); };
const MEAL_SLOT = { "Break fast meal": 1, Breakfast: 1, "Meal 1": 1, Lunch: 2, "Meal 2": 2, Dinner: 3, "Meal 3": 3 }; // active minutes needed for the Move points (or reach the step goal)
export const POINTS_VERSION = 2;
// Bumped with every release. The server (same deploy) reports its version; a phone running an older copy reloads itself.
export const APP_VERSION = "98";

export const KCAL_PER_KG = 7700;

// ---------- Dates (date strings are YYYY-MM-DD, interpreted at noon to avoid time zone edges) ----------
export const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function addDays(s, n) { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
export function diffDays(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }
export const dow = (d) => new Date(d + "T12:00:00").getDay();
/** Today's date in South Africa, wherever the code runs. */
export function todaySA(now = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const g = (t) => p.find((x) => x.type === t).value;
  return `${g("year")}-${g("month")}-${g("day")}`;
}
/** The time now in South Africa, "HH:MM". */
export function nowSA(now = new Date()) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Johannesburg", hour: "2-digit", minute: "2-digit", hour12: false }).format(now); }
export const holiday = (d) => HOLIDAYS[d] || null;
export const emptyRecord = () => ({ profile: {}, foods: [], exercises: [], weights: [], treats: [], tasks: [], reflections: [], challenges: [], water: [], sleep: [], steps: [], checkins: [], measures: [], routine: [], quick: [], fasts: [], struggles: [], urges: [], moments: [], letters: [], victories: [], monthrefl: [], overeats: [] });
// Picture journal: tap what you did today, no writing needed.
export const JOURNAL_CHECKS = [
  ["veg", "🥦", "I ate vegetables"], ["fruit", "🍎", "I ate fruit"], ["water", "🥛", "I drank water"], ["moved", "🏃🏾", "I moved my body"],
  ["slept", "😴", "I slept well"], ["nofizzy", "🚫🥤", "No fizzy drinks"], ["nosweets", "🚫🍬", "No sweets"], ["breakfast", "🍳", "I ate breakfast"],
  ["smallplate", "🍽️", "Smaller portions"], ["helped", "🤝🏾", "I helped someone"], ["calm", "🧘🏾", "I stayed calm"], ["proud", "💪🏾", "I am proud of today"],
];
export const SLEEP_QUALITY = { great: "😴", good: "🙂", okay: "😐", poor: "🥱" };
export const MOODS = { great: "😄", good: "🙂", okay: "😐", low: "😔", tough: "😣" };
export function normRecord(r) { const e = emptyRecord(); r = r || {}; for (const k of Object.keys(e)) if (!r[k]) r[k] = e[k]; return r; }
const sortByDate = (arr) => [...arr].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

/**
 * Build the rule engine for a given challenge.
 * ctx: { settings: () => ({start,end}), config: () => config, today: () => "YYYY-MM-DD", challengeDefs: () => [...], adjustments: () => [...] }
 */
export function makeEngine(ctx) {
  const S = () => ctx.settings() || DEFAULT_SETTINGS;
  const P = () => { const c = ctx.config() || {}; return { ...DEFAULT_CONFIG.points, ...(c.pointsVersion === POINTS_VERSION ? c.points || {} : {}) }; };
  const T = () => ({ ...DEFAULT_CONFIG.treat, ...((ctx.config() || {}).treat || {}) });
  const waterTarget = () => ((ctx.config() || {}).water || DEFAULT_CONFIG.water).target || 8;
  const sleepTarget = (r) => Math.max(((ctx.config() || {}).sleep || DEFAULT_CONFIG.sleep).target || 7, r && r.profile && r.profile.age && r.profile.age < 18 ? 8 : 0);
  // Junior easy check (under 18s): one tap per habit instead of detailed logging. Each answer stands in for the detailed log.
  const QUICK = {
    food: { much: "😋 Too much", ok: "👍 On point", little: "🥺 Too little" },
    move: { yes: "🏃🏾 Yes, 20+ minutes", bit: "🚶🏾 A little", no: "🛋️ Not yet" },
    water: { lots: "💧 8 glasses or more", some: "🥤 A few glasses", little: "🌵 Hardly any" },
    sleep: { good: "😴 Slept well", ok: "🙂 Okay", bad: "🥱 Badly" },
    mood: { great: "😀 Great", good: "🙂 Good", meh: "😐 So so", sad: "😞 Not good" },
    gap: { yes: "✅ Yes, 5 hours", no: "❌ No, I ate in between" },
    meal: { little: "🥺 Too little", ok: "👍 Enough", much: "😋 Too much", skip: "⏭️ Skipped" },
    snack: { little: "🥺 Too little", ok: "👍 Enough", much: "😋 Too much", none: "🚫 No snack" },
  };
  // Juniors tap each meal; snack is optional. Foods off the plan are counted ("how many?").
  const QUICK_MEALS = [["breakfast", "🍳", "Breakfast"], ["lunch", "🥪", "Lunch"], ["dinner", "🍲", "Dinner"], ["snack", "🍎", "Snack"]];
  // [key, icon, label, plural, singular]
  const OFF_PLAN = [["sweets", "🍬", "Sweets", "sweets", "sweet"], ["chocolate", "🍫", "Chocolate", "chocolates", "chocolate"], ["chips", "🍟", "Chips or crisps", "packets of chips", "packet of chips"], ["cooldrink", "🥤", "Cool drink or juice", "cool drinks", "cool drink"], ["biscuits", "🍪", "Biscuits or cake", "biscuits or slices of cake", "biscuit or slice of cake"], ["icecream", "🍦", "Ice cream", "ice creams", "ice cream"], ["takeaway", "🍔", "Takeaway or fast food", "takeaways", "takeaway"]];
  const quickOn = (r, d, kind) => { const q = (r.quick || []).find((x) => x.date === d && x.kind === kind); return q ? q.value : null; };
  const quickEntry = (r, d, kind) => (r.quick || []).find((x) => x.date === d && x.kind === kind) || null;
  const QUICK_SLEEP = { good: 9, ok: 8, bad: 5 }, QUICK_WATER = { lots: 8, some: 4, little: 1 };
  const sleepOn = (r, d) => (r.sleep || []).find((x) => x.date === d) || (quickOn(r, d, "sleep") ? { date: d, hours: QUICK_SLEEP[quickOn(r, d, "sleep")], quick: true } : null);
  const stepGoal = () => ((ctx.config() || {}).steps || DEFAULT_CONFIG.steps).goal || 7500;
  /** Steps for a day: the phone's daily total if logged, otherwise steps recorded with activities. */
  // The phone's daily total already includes steps taken during activities, so take the larger of the two (never add them).
  const daySteps = (r, d) => { const x = (r.steps || []).find((s) => s.date === d); const act = r.exercises.filter((e) => e.date === d).reduce((a, e) => a + (e.steps || 0), 0); return Math.max(x ? x.steps : 0, act); };
  const dayKm = (r, d) => { const k = r.exercises.filter((e) => e.date === d).reduce((a, e) => a + (e.distanceKm || 0), 0); return k || Math.round(daySteps(r, d) * 0.00075 * 10) / 10; };
  const glasses = (r, d) => Math.max(((r.water || []).find((x) => x.date === d) || {}).glasses || 0, quickOn(r, d, "water") === "lots" ? waterTarget() : QUICK_WATER[quickOn(r, d, "water")] || 0);
  const today = () => ctx.today();
  const defs = () => (ctx.challengeDefs ? ctx.challengeDefs() : []) || [];

  function weighDays() {
    const s = S(), out = [];
    let d = s.start;
    while (dow(d) !== 6) d = addDays(d, 1);
    // A weigh in moved by the administrator: Sat 19 Dec 2026 was held on Sun 20 Dec.
    const MOVED = { "2026-12-19": "2026-12-20" };
    for (; d <= s.end; d = addDays(d, 14)) out.push(MOVED[d] || d);
    return out;
  }
  const isWeighDay = (d) => weighDays().includes(d);
  const nextWeighDay = (from = today()) => weighDays().find((d) => d >= from) || null;
  const lastWeighDay = (upTo) => { const w = weighDays().filter((d) => d <= upTo); return w.length ? w[w.length - 1] : null; };

  const startWeight = (r) => { if (r.profile.startWeight) return r.profile.startWeight; const w = sortByDate(r.weights); return w.length ? w[0].kg : null; };
  const weightOn = (r, d) => { const w = sortByDate(r.weights).filter((x) => x.date <= d); return w.length ? w[w.length - 1].kg : startWeight(r); };
  const latestWeight = (r) => weightOn(r, "9999-12-31");
  // Festive 14 "Drop 3 kg" challenge, with safety checks.
  const FEST_FROM = "2026-12-22", FEST_TO = "2027-01-09", FEST_KG = 3, FEST_BASE = "2026-12-20";
  function festDrop(r) {
    const ws = sortByDate(r.weights || []), off = ws.find((x) => x.verified && x.date === FEST_BASE);
    // Counting starts from the official weigh in of Sun 20 Dec. No official weight yet: the last weight before 22 Dec.
    const base = off ? off.kg : weightOn(r, addDays(FEST_FROM, -1)) || (ws.find((x) => x.date >= FEST_FROM) || {}).kg;
    if (!base) return null;
    const last = ws[ws.length - 1], now = latestWeight(r), lost = Math.max(0, base - now);
    // Fasting is counted: fast days let the body drop more (water and stored sugar first), so the "too fast" line is a little higher.
    const t = today(), fdays = []; for (let d = FEST_FROM; d <= t && d <= FEST_TO; d = addDays(d, 1)) if (fastHoursOn(r, d) > 0) fdays.push(d);
    let fast = false;
    if (last && last.date > FEST_BASE && last.date >= addDays(t, -7)) {
      const prev = weightOn(r, addDays(last.date, -7)), recent = fdays.filter((d) => d > addDays(last.date, -7) && d <= last.date).length, many = recent >= 2;
      if (prev && prev - last.kg > (isMinor(r) ? prev * (many ? 0.02 : 0.015) : many ? 2.5 : 2)) fast = true;
    }
    const todayH = fastHoursOn(r, t);
    const offEnd = [...ws].reverse().find((x) => x.verified && x.date > FEST_BASE && x.date <= FEST_TO);
    // The R1 000 prize: of those who lost 3 kg or more, the most kg lost wins (ties: bigger %), official weigh ins only (20 Dec to the final official weigh in on Sat 9 Jan).
    const prizeKg = off && offEnd ? Math.max(0, off.kg - offEnd.kg) : 0, prizePct = prizeKg ? (prizeKg / off.kg) * 100 : 0;
    // Only someone who lost at least 3 kg on official weigh ins can win. If nobody does, nobody wins.
    const eligible = prizeKg >= FEST_KG - 1e-9 && (!off || !offEnd || lossTrusted(r, addDays(off.date, 1), offEnd.date)), mismatch = !!(off && offEnd && !lossTrusted(r, addDays(off.date, 1), offEnd.date));
    return { prizePct, prizeKg, eligible, mismatch, base, official: !!off, now, lost, target: base - FEST_KG, pct: Math.min(100, (lost / FEST_KG) * 100), fast, kid: isMinor(r), faster: isFaster(r) || fdays.length > 0, fastDays: fdays.length, todayH, meals: todayH ? mealsForFast(todayH) : 3 };
  }
  /** Official weight: the latest weight recorded by the administrator at or before d (or the starting weight). */
  const officialWeightOn = (r, d) => { const w = sortByDate(r.weights).filter((x) => x.verified && x.date <= d); return w.length ? w[w.length - 1].kg : startWeight(r); };
  // Weight lost in one challenge week, as a percentage of body weight (never kg, for privacy). Everyone is
  // ranked, under 18s included (their ranking is capped for safety in the week review). Uses the last weight logged in the week
  // (an official weigh in first) against the last weight before the week (or the starting weight).
  const weekLoss = (r, w0, w1) => {
    // Official weigh ins only (entered by the administrator): a week with no weigh in has no weight winner.
    const ws = sortByDate(r.weights).filter((x) => x.verified), inWeek = ws.filter((x) => x.date >= w0 && x.date <= w1); if (!inWeek.length) return null;
    const after = inWeek[inWeek.length - 1].kg;
    const prev = ws.filter((x) => x.date < w0), before = prev.length ? prev[prev.length - 1].kg : startWeight(r);
    if (!before || !after || after >= before) return 0;
    if (!lossTrusted(r, w0, w1)) return 0; // weight change does not match the logs: no weight prize
    return Math.round(((before - after) / before) * 1000) / 10;
  };
  // Weigh ins someone missed (past weigh days with no official weight since they joined). They stay open until caught up.
  const missedWeighIns = (r) => { const t = today(), j = r.profile.joinedDate || ""; return weighDays().filter((d) => d < t && d >= j && !r.weights.some((x) => x.verified && x.date === d)); };
  const hasOfficial = (r) => r.weights.some((x) => x.verified && weighDays().includes(x.date));
  // Under 18 when the age is below 18, or when marked as a junior by the administrator (age not known).
  const isMinor = (r) => !!((r.profile.age && r.profile.age < 18) || (!r.profile.age && r.profile.junior));
  const isChild = (r) => !!(r.profile.age && r.profile.age < 12);
  const habitsOnly = (r) => isMinor(r) && r.profile.kidPlan === "habits";
  // Safe weekly pace. Children 6 to 11: about 0.5 kg a month; teens: 0.5 kg a week; adults: 1 kg a week.
  const maxRate = (r) => (isChild(r) ? 0.12 : isMinor(r) ? 0.5 : 1);
  function planRate(r) {
    if (habitsOnly(r)) return 0;
    if (isChild(r)) return 0.12;
    return Math.min(r.profile.rate || (isMinor(r) ? 0.25 : 0.5), isMinor(r) ? 0.5 : 0.75);
  }
  function calorieFloor(r) { const m = r.profile.sex === "m"; if (isChild(r)) return 1400; if (isMinor(r)) return m ? 1800 : 1600; return m ? 1500 : 1200; }
  function energy(r) {
    const p = r.profile, w = latestWeight(r);
    if (!w || !p.heightCm || !p.age) return null;
    const bmr = 10 * w + 6.25 * p.heightCm - 5 * p.age + (p.sex === "m" ? 5 : -161); // Mifflin St Jeor
    const tdee = bmr * (p.activity || 1.375);
    const minor = isMinor(r), habits = habitsOnly(r), rate = planRate(r);
    let deficit = (rate * KCAL_PER_KG) / 7;
    if (minor) deficit = Math.min(deficit, 500);
    const floor = calorieFloor(r);
    const target = habits ? Math.round(tdee / 10) * 10 : Math.max(Math.round((tdee - deficit) / 10) * 10, floor);
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), target, minor, habits, rate, floor, weight: w };
  }
  const dayTotals = (r, d) => ({
    eaten: r.foods.filter((f) => f.date === d).reduce((s, f) => s + f.kcal, 0),
    burned: r.exercises.filter((e) => e.date === d).reduce((s, e) => s + e.kcal, 0),
  });
  function dayStatus(r, d) {
    const food = r.foods.some((x) => x.date === d) || !!quickOn(r, d, "food") || ["breakfast", "lunch", "dinner", "snack"].some((k) => quickOn(r, d, k)), ex = r.exercises.some((x) => x.date === d), wt = r.weights.some((x) => x.date === d);
    const task = r.tasks.some((x) => x.date === d), reflect = r.reflections.some((x) => x.date === d) || !!quickOn(r, d, "mood"), chal = r.challenges.some((x) => x.date === d);
    const g = glasses(r, d), water = g > 0, waterGoal = g >= dayWaterTarget(r, d);
    const sl = sleepOn(r, d), slept = !!sl, sleepGoal = !!sl && sl.hours >= sleepTarget(r);
    const stp = daySteps(r, d), stepsGoal = stp >= stepGoal(), wtv = r.weights.some((x) => x.date === d && x.verified);
    const checkin = (r.checkins || []).some((x) => x.date === d);
    return { food, ex, wt, wtv, task, reflect, chal, water, waterGoal, glasses: g, slept, sleepGoal, steps: stp, stepsGoal, checkin, any: checkin || food || ex || wt || task || reflect || chal || water || slept || stp > 0 || (r.routine || []).some((x) => x.date === d) || (r.quick || []).some((x) => x.date === d) };
  }
  const activeMinutes = (r, d) => r.exercises.filter((e) => e.date === d).reduce((a, e) => a + (e.minutes || 0), 0) + ({ yes: MOVE_MINUTES, bit: 10 }[quickOn(r, d, "move")] || 0);
  /** The daily scorecard: the ONLY source of daily points. Each item counts once per day. */
  /** Meals logged on a day (Breakfast or Meal 1, Lunch or Meal 2, Dinner or Meal 3; snacks do not count) and whether it was too little food. */
  // v90 Deficit corner: what was not done (calories over budget, movement minutes short) is carried until the person clears it.
  // Starts 28 Dec 2026. Moving more clears both (minutes, and the calories burnt); eating under budget clears calories (at most 300 kcal a day,
  // and only on days with enough food, so nobody is pushed to starve). Days with no food logged add nothing to the calorie part. Children: minutes only.
  const ALIGN_FROM = "2026-12-29", DAY_TOTAL = 25;
  const DEFICIT_FROM = "2026-12-28", SKIP_RULE_FROM = "2026-12-28";
  function deficit(r) {
    const t = today(), en = energy(r), kid = isMinor(r), start = [DEFICIT_FROM, r.profile.joinedDate || DEFICIT_FROM].sort().pop(), sg = stepGoal();
    let kcal = 0, mins = 0; const days = [];
    for (let d = start; d < t; d = addDays(d, 1)) {
      const m = activeMinutes(r, d), stepsOk = daySteps(r, d) >= sg, short = stepsOk ? 0 : Math.max(0, MOVE_MINUTES - m), extra = Math.max(0, m - MOVE_MINUTES);
      const tot = dayTotals(r, d), ate = r.foods.some((f) => f.date === d), burnPerMin = m ? tot.burned / m : 5;
      let dk = 0; const dm = short - extra;
      const big = (r.overeats || []).some((x) => x.date === d);
      if (!kid && big && !ate) dk += 500; // "I ate too much" with nothing logged: about 500 kcal over
      if (!kid && en && ate) { const net = tot.eaten - en.target; dk = net > 0 ? net : -Math.min(300, tot.eaten >= eating(r, d).minKcal ? -net : 0); }
      if (!kid) dk -= Math.round(extra * burnPerMin);
      mins = Math.max(0, mins + dm); if (!kid) kcal = Math.max(0, kcal + dk);
      if (short || dk > 0) days.push({ d, short, over: Math.max(0, dk) });
    }
    const tm = activeMinutes(r, t), tt = dayTotals(r, t);
    const walk = Math.round((mins + kcal / 5) / 5) * 5; // brisk walking burns about 5 kcal a minute
    return { kcal: Math.round(kcal), mins: Math.round(mins), clear: kcal < 1 && mins < 1, walk, kid, days, today: { mins: tm, need: MOVE_MINUTES, eaten: tt.eaten, target: en ? en.target : null } };
  }
  // Fasting: the fasts that ended on a day, whether the goal was reached, and the active fast (if any).
  const fastsOn = (r, d) => (r.fasts || []).filter((x) => x.end && x.end.slice(0, 10) === d).map((x) => ({ ...x, hours: Math.round(((fastMin(x.end) - fastMin(x.start)) / 60) * 10) / 10 }));
  const fastDone = (r, d) => fastsOn(r, d).some((x) => x.hours >= (x.goal || 16));
  const activeFast = (r) => (r.fasts || []).find((x) => !x.end) || null;
  const isFaster = (r) => !!FAST_PLANS[r.profile.fastPlan];
  // Fasting days follow their own rules. The day is planned from the fast's planned hours (its goal), so stopping early
  // never makes meals "fall off"; the normal 9 PM and 5 hour gap rules are replaced by one rule: do not eat during the fast.
  // v95 (from 28 Dec 2026): a fast counts on the day it ends. A fast started in the evening that runs past midnight does not change
  // the day it started on (meals, Day in a Nutshell, points); it counts the next day, when it is broken. Earlier days keep the old rule.
  const fastBelongs = (x, d) => { if (d < SKIP_RULE_FROM) return true; const s = (x.start || "").slice(0, 10), e = x.end ? x.end.slice(0, 10) : null; return e ? e === d : s < d; };
  // Points for finishing a fast: one more for each step in hours (12 h 1, 14 h 2, 16 h 3, 18 h 4, 20 h 5, 24 h 6).
  const FAST_TIER = [12, 14, 16, 18, 20, 24], fastPoints = (h) => { let n = 0; for (const t of FAST_TIER) if (h >= t) n++; return Math.max(1, n); };
  function fastHoursOn(r, d) {
    let best = 0;
    for (const x of r.fasts || []) {
      const s = (x.start || "").slice(0, 10), e = x.end ? x.end.slice(0, 10) : null;
      if (!s || s > d || (e && e < d)) continue;
      if (!fastBelongs(x, d)) continue;
      best = Math.max(best, x.goal || 16);
    }
    return best;
  }
  // On a day with a dry fast (nothing to drink while fasting) the water goal is half, drunk in the eating window.
  function dayWaterTarget(r, d) {
    const dry = (r.fasts || []).some((x) => x.kind === "dry" && (x.start || "").slice(0, 10) <= d && (!x.end || x.end.slice(0, 10) >= d));
    return dry ? Math.ceil(waterTarget() / 2) : waterTarget();
  }
  // Habit nags from the last 7 days (most important first): what is missing or too much. Short, with where to fix it.
  function nags(r, d) {
    const days = []; for (let i = 1; i <= 7; i++) days.push(addDays(d, -i));
    const start = (ctx.settings() || {}).start || "2026-11-17", joined = r.profile.joinedDate || start;
    const valid = days.filter((x) => x >= start && x >= joined); if (valid.length < 3) return [];
    const out = [], n1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
    const logged = valid.filter((x) => dayStatus(r, x).any).length;
    if (logged < valid.length - 1) out.push({ k: "log", icon: "📝", text: `You logged ${logged} of the last ${valid.length} days`, fix: "Log every day, even a little", go: "food", w: 9 });
    const foodDays = valid.filter((x) => r.foods.some((f) => f.date === x && f.foodId));
    if (foodDays.length >= 2 && !isMinor(r)) {
      const cnt = {}; for (const f of r.foods) { if (!foodDays.includes(f.date)) continue; const fd = FOOD_BY_ID[f.foodId]; if (fd) cnt[fd.group] = (cnt[fd.group] || 0) + (f.qty || 1); }
      const a = (k) => (cnt[k] || 0) / foodDays.length;
      if (a("veg") < 2.4) out.push({ k: "veg", icon: "🥬", text: `Not enough vegetables (${n1(a("veg"))} a day)`, fix: "Aim for 3 a day: half your plate", go: "food", w: 8 });
      if (a("proteins") < 1.6) out.push({ k: "protein", icon: "🥩", text: `Not enough protein (${n1(a("proteins"))} a day)`, fix: "Protein at lunch and dinner", go: "food", w: 7 });
      if (a("snacks") > 1) out.push({ k: "sweets", icon: "🍬", text: `Too many sweets and snacks (${n1(a("snacks"))} a day)`, fix: "One a day at most", go: "food", w: 7 });
      if (a("takeaways") > 0.3) out.push({ k: "takeaway", icon: "🍔", text: "Too many takeaways this week", fix: "Cook at home this week", go: "food", w: 6 });
      if (a("carbs") > 3) out.push({ k: "starch", icon: "🍞", text: `Too much starch (${n1(a("carbs"))} a day)`, fix: "A fist sized portion, 1 to 3 a day", go: "food", w: 5 });
      if (a("fruit") > 2) out.push({ k: "fruit", icon: "🍎", text: `Too much fruit (${n1(a("fruit"))} a day)`, fix: "2 fruits a day at most", go: "food", w: 5 });
    }
    const sl = valid.map((x) => sleepOn(r, x)).filter(Boolean), st = sleepTarget(r);
    if (sl.length >= 3) { const av = sl.reduce((s, x) => s + x.hours, 0) / sl.length; if (av < st - 0.4) out.push({ k: "sleep", icon: "😴", text: `Not sleeping enough (${n1(av)} hours a night)`, fix: `Aim for ${st} hours: bed 30 minutes earlier`, go: "sleep", w: 8 }); }
    else out.push({ k: "sleeplog", icon: "😴", text: "You are not logging your sleep", fix: "Log it each morning: 5 seconds", go: "sleep", w: 3 });
    const wa = valid.reduce((s, x) => s + glasses(r, x), 0) / valid.length;
    if (wa < waterTarget() * 0.75) out.push({ k: "water", icon: "💧", text: `Not drinking enough water (${n1(wa)} glasses a day)`, fix: `Aim for ${waterTarget()}: a glass with every meal`, go: "water", w: 6 });
    const mins = valid.reduce((s, x) => s + activeMinutes(r, x), 0), stepDays = valid.filter((x) => daySteps(r, x) >= stepGoal()).length;
    if (mins < 100 && stepDays < 3) out.push({ k: "move", icon: "👟", text: `Not moving enough (${mins} minutes this week)`, fix: "20 minutes a day: a brisk walk counts", go: "move", w: 7 });
    return out.sort((x, y) => y.w - x.w);
  }
  // "I'm struggling": active for 3 days after the person says so, unless they tap "I'm feeling better".
  function struggling(r, d) {
    const l = (r.struggles || []).filter((x) => x.date <= d && x.date > addDays(d, -3)).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
    const last = l[l.length - 1]; return last && last.kind !== "better" ? last : null;
  }
  const fmtH = (h) => `${String(Math.round(h * 10) / 10).replace(".", ",")} h`;
  // The fast that counts for a day's "fast" points: the longest one touching the day; running fasts count from their start until now.
  function fastGoalOn(r, d) {
    let best = null; const nowM = fastMin(today() + " " + nowSA());
    for (const x of r.fasts || []) {
      const s = (x.start || "").slice(0, 10), e = x.end ? x.end.slice(0, 10) : null;
      if (!s || s > d || (e && e < d)) continue;
      if (!fastBelongs(x, d)) continue;
      const hours = ((x.end ? fastMin(x.end) : nowM) - fastMin(x.start)) / 60, goal = x.goal || 16;
      const c = { hours, goal, running: !x.end, done: hours >= goal };
      if (!best || (c.done && !best.done) || (c.done === best.done && hours > best.hours)) best = c;
    }
    return best || { hours: 0, goal: 16, running: false, done: false };
  }
  // Eating window after a fast ends: (24 − fast hours). Meals after it closes are flagged.
  function windowFor(r, d) {
    const x = (r.fasts || []).filter((f) => f.end && f.end.slice(0, 10) === d).sort((a, b) => a.end.localeCompare(b.end)).pop();
    if (!x) return null; const open = fastMin(x.end), close = open + (24 - (x.goal || 16)) * 60;
    return { open, close, closeHM: new Date(close * 60000).toISOString().slice(11, 16), openHM: x.end.slice(11) };
  }
  function eating(r, d) {
    const foods = r.foods.filter((f) => f.date === d);
    const fh = fastHoursOn(r, d), need = fh > 0 && !isMinor(r) && d >= SKIP_RULE_FROM ? 1 : mealsForFast(fh); // v90 (from 28 Dec): adults who fast eat one meal
    // Drinks, supplements and medicines do not make a meal (a Panado or a coffee at breakfast is not breakfast).
    const meals = new Set(foods.filter((f) => !NOT_A_MEAL.has((FOOD_BY_ID[f.foodId] || {}).cat)).map((f) => MEAL_SLOT[f.meal]).filter(Boolean)).size;
    const kcal = foods.reduce((a, f) => a + (f.kcal || 0), 0), onPlan = !!PLANS[(r.profile.name || "").split(" ")[0].toLowerCase()];
    // v90 (from 28 Dec 2026, adults): skipping a meal is not flagged; eating too few calories is (under 1 000 kcal a day).
    const skipOk = d >= SKIP_RULE_FROM && !isMinor(r), minKcal = onPlan || (!isMinor(r) && d >= ALIGN_FROM) ? 0 : isMinor(r) ? 1200 : skipOk ? 1000 : 800; // v97 (from 29 Dec 2026): every adult scores like the plan members: a logged meal counts, no calorie minimum
    const fruit = foods.filter((f) => (FOOD_BY_ID[f.foodId] || {}).cat === "Fruit").reduce((a, f) => a + portions(f), 0);
    const plan = PLANS[(r.profile.name || "").split(" ")[0].toLowerCase()];
    const provitas = foods.reduce((a, f) => a + (PROVITA_EQ[f.foodId] || 0) * (f.qty || 1), 0);
    const flags = [], overate = (r.overeats || []).some((x) => x.date === d);
    if (overate) flags.push({ k: "overate", label: "Not disciplined with food today", how: "You pressed \"I ate too much\". Tomorrow: plan your meals and drink water first" });
    if (fruit > (plan ? plan.fruit : FRUIT_ALLOWANCE)) flags.push({ k: "fruit", label: "Too much fruit", how: `${fruit} fruits today. The allowance is ${plan ? plan.fruit : FRUIT_ALLOWANCE}: fruit sugar adds up` });
    const provMax = plan ? plan.provita : 6;
    if (provitas > provMax) flags.push({ k: "provita", label: "Too many Provitas", how: `${provitas} today. The allowance is ${provMax}` });
    const w = weekOf(d), weekFoods = w ? r.foods.filter((f) => f.date >= w.w0 && f.date <= w.w1) : foods;
    flags.push(...planFlags(r, d, foods, weekFoods).filter((f) => !(fh > 0 && (f.k === "late" || f.k === "gap"))));
    // Mixed plates (estimated): off the diet or too much is flagged, by meal.
    const mx = foods.filter((f) => f.mixed), mlist = (a) => [...new Set(a.map((f) => (f.meal || "a meal").toLowerCase()))].join(" and ");
    const mxOff = mx.filter((f) => f.onPlan === "no"), mxMuch = mx.filter((f) => f.portion === "much"), mxLittle = mx.filter((f) => f.portion === "little");
    if (mxOff.length) flags.push({ k: "mixedoff", label: `Off the diet at ${mlist(mxOff)}`, how: "Next meal: back to plan foods" });
    if (mxMuch.length) flags.push({ k: "mixedmuch", label: `Too much at ${mlist(mxMuch)}`, how: "Smaller portion next time; water first" });
    if (mxLittle.length) flags.push({ k: "mixedlittle", label: `Too little at ${mlist(mxLittle)}`, how: "Do not skip food: eat a proper meal next" });
    // Eating during a fast (drinks, supplements and medicines are fine).
    const fastWins = (r.fasts || []).filter((x) => x.start && (x.end || "9999") >= d + " 00:00" && x.start <= d + " 23:59").map((x) => [fastMin(x.start), x.end ? fastMin(x.end) : Infinity]);
    const brk = foods.filter((f) => f.time && !NOT_A_MEAL.has((FOOD_BY_ID[f.foodId] || {}).cat)).some((f) => { const m = fastMin(d + " " + f.time); return fastWins.some(([a, b]) => m > a && m < b); });
    if (brk) flags.push({ k: "fastbreak", label: "Ate during your fast", how: "Only water, black coffee or plain tea while fasting. Eat in your eating window" });
    // Meals after the eating window closed (fasting days).
    const win = windowFor(r, d);
    // (Eating windows are shown as guidance only; the one fasting rule is not eating during the fast.)
    // A dry fast means nothing at all, drinks included (medicines excepted).
    const dryWins = (r.fasts || []).filter((x) => x.kind === "dry" && x.start && (x.end || "9999") >= d + " 00:00" && x.start <= d + " 23:59").map((x) => [fastMin(x.start), x.end ? fastMin(x.end) : Infinity]);
    if (!brk && foods.filter((f) => f.time && NOT_A_MEAL.has((FOOD_BY_ID[f.foodId] || {}).cat) && (FOOD_BY_ID[f.foodId] || {}).cat === "Drinks").some((f) => { const m = fastMin(d + " " + f.time); return dryWins.some(([a, b]) => m > a && m < b); })) flags.push({ k: "fastbreak", label: "Drank during a dry fast", how: "A dry fast means nothing at all. Drink well in your eating window" });
    // Junior easy check: an honest one tap answer counts as logging the day's food (no starving penalty); too much or too little is flagged gently.
    const qf = quickOn(r, d, "food");
    const qm = {}; for (const [k] of QUICK_MEALS) qm[k] = quickOn(r, d, k);
    const off = OFF_PLAN.map(([k, i, l, pl, one]) => { const n = Number(quickOn(r, d, "off_" + k) || 0); return [n === 1 ? one : pl, n]; }).filter(([, n]) => n > 0);
    if (!foods.length && (QUICK_MEALS.some(([k]) => qm[k]) || off.length)) {
      const main = ["breakfast", "lunch", "dinner"], name = { breakfast: "breakfast", lunch: "lunch", dinner: "dinner", snack: "snack" }, and = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0];
      const eaten = main.filter((k) => qm[k] && qm[k] !== "skip").length;
      const much = QUICK_MEALS.map(([k]) => k).filter((k) => qm[k] === "much"), little = QUICK_MEALS.map(([k]) => k).filter((k) => qm[k] === "little");
      const qflags = [];
      if (much.length) qflags.push({ k: "quickmuch", label: `Too much at ${and(much.map((k) => name[k]))}`, how: "Tomorrow: smaller portions, water before meals, vegetables first" });
      if (little.length) qflags.push({ k: "quicklittle", label: `Too little at ${and(little.map((k) => name[k]))}`, how: "Growing bodies need proper meals. Tell a parent if you were not hungry or could not eat" });
      if (quickOn(r, d, "gap") === "no" && !(fh > 0)) qflags.push({ k: "quickgap", label: "Did not wait 5 hours between meals", how: "Leave about 5 hours between meals, with only water in between" });
      if (off.length) qflags.push({ k: "offplan", label: "Foods off the plan", how: off.map(([pl, n]) => `${n} ${pl}`).join(", ") });
      return { meals: eaten, kcal: 0, minKcal: 0, onPlan, fruit: 0, provitas: 0, flags: qflags, tooLittle: false, enough: eaten >= need, need, fasted: need < MEALS_NEEDED, fastHours: fh, quick: "meals", quickMeals: qm, off };
    }
    if (qf && !foods.length) {
      const qflags = qf === "much" ? [{ k: "quickmuch", label: "Ate too much today", how: "Tomorrow: smaller portions, water before meals, vegetables first" }] : qf === "little" ? [{ k: "quicklittle", label: "Ate too little today", how: "Growing bodies need 3 proper meals. Tell a parent if you were not hungry or could not eat" }] : [];
      return { meals: MEALS_NEEDED, kcal: 0, minKcal: 0, onPlan, fruit: 0, provitas: 0, flags: qflags, tooLittle: false, enough: true, quick: qf };
    }
    return { meals, kcal, minKcal, onPlan, fruit, provitas, flags, need, fasted: need < MEALS_NEEDED, fastHours: Math.round(fh * 10) / 10, tooLittle: foods.length > 0 && kcal < minKcal, skipOk, overate, enough: !overate && (skipOk ? foods.length > 0 && kcal >= minKcal : meals >= need && !(kcal < minKcal)) };
  }
  /** Result of an official weigh in compared with the previous official weight. Gain −10, no loss or less than the minimum −5 / +3, minimum met +5. */
  // ⚖️🔍 Does the weight change match what was logged? From 21 Dec 2026 (earlier weigh ins and awards stay as they were).
  // Between two official weigh ins: a loss of 1 kg (or 1%) or more with food logged on fewer than 60% of days, or a gain of 1 kg or more
  // while the logs say "on plan" on 80% of days, does not match. Then: no weight prizes for that period, and a points penalty at the weigh in.
  // The administrator can clear it after checking (illness, medicine, a known reason).
  const MATCH_FROM = "2026-12-21", MATCH_MIN_COVER = 0.6;
  function logCover(r, from, to) {
    let days = 0, logged = 0, onplan = 0;
    for (let d = addDays(from, 1); d <= to && d <= today(); d = addDays(d, 1)) {
      if (beforeJoin(r, d)) continue; days++;
      const food = r.foods.some((x) => x.date === d) || ["breakfast", "lunch", "dinner"].some((k) => quickOn(r, d, k));
      if (food && dayStatus(r, d).any) { logged++; if (eating(r, d).enough) onplan++; }
    }
    return { days, logged, onplan, cover: days ? logged / days : 0 };
  }
  function weighMatch(r, d) {
    if (d < MATCH_FROM || (r.mismatchOk || []).includes(d)) return null;
    const cur = sortByDate(r.weights).filter((x) => x.verified && x.date === d).pop(); if (!cur) return null;
    const prev = sortByDate(r.weights).filter((x) => x.verified && x.date < d).pop(); if (!prev) return null;
    const lost = Math.round((prev.kg - cur.kg) * 10) / 10, c = logCover(r, prev.date, d), f = (n) => n.toFixed(1).replace(".", ",");
    if (lost >= Math.max(1, prev.kg * 0.01) && c.cover < MATCH_MIN_COVER) return { lost, ...c, why: `Lost ${f(lost)} kg, but food was logged on only ${c.logged} of ${c.days} days` };
    if (lost <= -1 && c.cover >= 0.8 && c.logged && c.onplan / c.logged >= 0.8) return { lost, ...c, why: `Gained ${f(-lost)} kg while the logs say on plan on ${c.onplan} of ${c.logged} days: food may not all be logged` };
    return null;
  }
  // A weight loss counts for prizes only if every official weigh in in the period matches the logs.
  const lossTrusted = (r, from, to) => !sortByDate(r.weights).some((x) => x.verified && x.date >= from && x.date <= to && weighMatch(r, x.date));
  function weighResult(r, d) {
    if (d < WEIGH_RESULT_FROM) return null;
    const cur = sortByDate(r.weights).filter((x) => x.verified && x.date === d).pop(); if (!cur || !isWeighDay(d)) return null;
    const prev = sortByDate(r.weights).filter((x) => x.verified && x.date < d).pop(); if (!prev) return null;
    const p = P(), weeksN = diffDays(prev.date, d) / 7, min = Math.round((isMinor(r) ? WEIGH_MIN_PER_WEEK.junior : WEIGH_MIN_PER_WEEK.adult) * weeksN * 10) / 10;
    const lost = Math.round((prev.kg - cur.kg) * 10) / 10, f = (n) => n.toFixed(1).replace(".", ",");
    // Children under 12 are still growing: keeping their weight steady is the goal, so they are never pushed to lose.
    if (isChild(r)) {
      const growth = Math.round(0.25 * weeksN * 10) / 10;
      if (lost >= 0) return { pts: p.weighMinMet, lost, min: 0, label: lost > 0 ? "Weigh in: weight lost (child plan)" : "Weigh in: weight kept steady (child plan)", how: lost > 0 ? `Down ${f(lost)} kg. For children, steady is the goal` : "Steady weight while growing taller is a win" };
      if (-lost <= growth) return { pts: 0, lost, min: 0, label: "Weigh in: normal growth (child plan)", how: `Up ${f(-lost)} kg: within normal growth, no points lost` };
      return { pts: p.weighBelowMin, lost, min: 0, label: "Weigh in: weight gained (child plan)", how: `Up ${f(-lost)} kg, more than normal growth. Focus on water, vegetables and active play` };
    }
    if (lost < 0) return { pts: p.weighGain, lost, min, label: "Weigh in: weight gained", how: `Up ${f(-lost)} kg since ${prev.date.slice(8)}/${prev.date.slice(5, 7)}` };
    if (lost === 0) return { pts: p.weighBelowMin, lost, min, label: "Weigh in: no weight lost", how: `Minimum was ${f(min)} kg` };
    if (lost < min) return { pts: p.weighLost, lost, min, label: "Weigh in: weight lost, below the minimum", how: `Lost ${f(lost)} kg; the minimum was ${f(min)} kg` };
    return { pts: p.weighMinMet, lost, min, label: "Weigh in: minimum loss met", how: `Lost ${f(lost)} kg (minimum ${f(min)} kg)` };
  }
  // 🌙 Day in a nutshell: a playful name for the day (by share of daily goals) plus badges anyone can collect.
  const DAY_TITLES = [
    [90, "👑", "Crown Day", "You showed up like royalty!", "crown-day"],
    [75, "🦁", "Roaring Lion", "Look at you keeping promises to yourself!", "roaring-lion"],
    [60, "🔥", "Spicy Day", "Someone is turning up the heat!", "spicy-day"],
    [40, "🐝", "Busy Bee", "Little efforts make big things happen.", "busy-bee"],
    [20, "🐢", "Tortoise Mode", "Slow progress is still progress.", "tortoise-mode"],
    [0, "🐣", "Fresh Start", "Tomorrow is another opportunity.", "fresh-start"],
  ];
  const runTo = (r, d) => { let n = 0; for (let x = d; n < 400; x = addDays(x, -1)) { if (beforeJoin(r, x)) break; if (dayStatus(r, x).any) n++; else if (!holiday(x)) break; } return n; };
  function dayWrap(r, d) {
    const sc = scorecard(r, d), pct = sc.max ? Math.max(0, Math.min(100, Math.round((sc.earned / sc.max) * 100))) : 0, tot = dayTotals(r, d);
    const steps = daySteps(r, d), fg = fastGoalOn(r, d), g = glasses(r, d), sl = sleepOn(r, d), wt = dayWaterTarget(r, d), any = dayStatus(r, d).any;
    const t = DAY_TITLES.find((x) => pct >= x[0]), run = any ? runTo(r, d) : 0;
    // Fruit and vegetables from plate pictures (under 18s) and from the food log (adults).
    const qi = (r.quick || []).filter((x) => x.date === d && x.items), grp = (k) => (JUNIOR_FOOD[k] || [])[6], cat = (f) => (FOOD_BY_ID[f.foodId] || {}).cat, fl = r.foods.filter((f) => f.date === d);
    const vegMeals = new Set([...qi.filter((x) => Object.keys(x.items).some((k) => grp(k) === "veg")).map((x) => x.kind), ...fl.filter((f) => cat(f) === "Vegetables" || (f.foodId || "").startsWith("p_veg")).map((f) => f.meal || f.time)]).size;
    const colours = new Set([...qi.flatMap((x) => Object.keys(x.items).filter((k) => grp(k) === "veg" || grp(k) === "fruit")), ...fl.filter((f) => ["Vegetables", "Fruit"].includes(cat(f))).map((f) => f.foodId)]).size;
    const green = vegMeals >= 2, rainbow = colours >= 4;
    const gap = any && [1, 2, 3].every((k) => { const x = addDays(d, -k); return !beforeJoin(r, x) && !dayStatus(r, x).any; });
    // [emoji, name, artwork]. Streak badges are earned on the milestone day (7, 14, 21… and 30, 60, 90…), so "times earned" is honest.
    const badges = [
      g >= wt && ["💧", "Hydration Hero", "hydration-hero"],
      steps >= stepGoal() && ["👟", "Sneaker Superstar", "sneaker-superstar"],
      sl && sl.hours >= sleepTarget(r) && ["😴", "Sleeping Beauty", "sleeping-beauty"],
      sc.max && sc.earned >= sc.max && ["🐙", "Octopus Mode", "octopus-mode"],
      sc.taskDone && ["🪞", "Promise Keeper", "promise-keeper"],
      (r.urges || []).some((x) => x.date === d && x.won) && ["🧘", "Zen Master", "zen-master"],
      gap && ["🦋", "Comeback Butterfly", "comeback-butterfly"],
      green && ["🥦", "Green Machine", "green-machine"],
      rainbow && ["🌈", "Rainbow Plate", "rainbow-plate"],
      run >= 30 && run % 30 === 0 ? ["💎", "Diamond Discipline", "diamond-discipline"] : run >= 7 && run % 7 === 0 && ["🤫", "Silent Warrior", "silent-warrior"],
    ].filter(Boolean);
    return { d, pct, any, run, earned: sc.earned, max: sc.max, emoji: t[1], title: t[2], line: t[3], art: t[4], badges, eaten: tot.eaten, burned: tot.burned, steps, glasses: g, waterGoal: wt, litres: Math.round(g * 0.25 * 10) / 10, sleep: sl ? sl.hours : null, fast: fg, minutes: activeMinutes(r, d),
      foods: r.foods.filter((f) => f.date === d).sort((a, b) => (a.time || "").localeCompare(b.time || "")), exercises: r.exercises.filter((e) => e.date === d) };
  }
  // Badge history from the records: first date, last date and times earned. Nothing is ever removed.
  function badgeHistory(r) {
    const h = {}; for (const k of Object.keys(BADGE_ART)) h[k] = { n: 0, first: null, last: null };
    const add = (k, d) => { const x = h[k]; if (!x) return; x.n++; if (!x.first) x.first = d; x.last = d; };
    for (let d = startOf(r); d <= today(); d = addDays(d, 1)) {
      const w = dayWrap(r, d); if (!w.any) continue;
      if (d < today()) add(w.art, d); // a day title is final once the day is over
      for (const b of w.badges) add(b[2], d);
    }
    return h;
  }
  // ===== v72 Self-Mastery: Discipline Bank, Passport, Five Pillars, Week and Month in a Nutshell =====
  const MASTERY_DEFAULT = { levels: [0, 100, 250, 500, 1000, 2500, 5000], features: { me: true, bank: true, letters: true, pillars: true, weekly: true, monthly: true, nsv: true, passport: true } };
  const mastery = () => { const c = (ctx.config() || {}).mastery || {}; const L = Array.isArray(c.levels) && c.levels.length === 7 && c.levels.every((x, i) => i === 0 || x > c.levels[i - 1]) ? c.levels : MASTERY_DEFAULT.levels; return { levels: L, features: { ...MASTERY_DEFAULT.features, ...(c.features || {}) } }; };
  const COIN_LEVELS = [["🌱", "The Beginner"], ["🧱", "The Builder"], ["🛡️", "The Guardian"], ["⚔️", "The Warrior"], ["💎", "The Diamond"], ["👑", "The Sovereign"], ["🏛️", "The Stoic Master"]];
  const startOf = (r) => { const s = S().start, j = r.profile.joinedDate || s; return j > s ? j : s; };
  // Coins are worked out from the records, one entry per reason per day, so they can never double count or be taken away.
  // Goals are thresholds: more exercise, less food or longer fasts earn nothing extra.
  function coinsOn(r, d) {
    if (beforeJoin(r, d) || d > today()) return [];
    const st = dayStatus(r, d); if (!st.any && ![r.moments, r.letters, r.victories].some((a) => (a || []).some((x) => x.date === d))) return [];
    const sc = scorecard(r, d), done = (k) => !!(sc.items.find((x) => x.k === k) || {}).done, out = [];
    if (glasses(r, d) >= dayWaterTarget(r, d)) out.push(["💧", "Hydration goal", 5]);
    if (done("move")) out.push(["🏃🏾", "Planned movement", 5]);
    if (done("sleep")) out.push(["😴", "Healthy sleep", 5]);
    if (done("journal")) out.push(["📝", "Evening reflection", 5]);
    if (sc.taskDone) out.push(["🎯", "Daily challenge", 5]);
    const prev = addDays(d, -1); if (st.any && !beforeJoin(r, prev) && prev >= startOf(r) && !dayStatus(r, prev).any) out.push(["🦋", "Came back after a hard day", 10]);
    if ((r.moments || []).some((x) => x.date === d)) out.push(["🧭", "ME moment", 3]);
    if ((r.letters || []).some((x) => x.date === d)) out.push(["✉️", "Letter to future me", 5]);
    if ((r.victories || []).some((x) => x.date === d)) out.push(["🏅", "Non scale victory", 3]);
    return out;
  }
  const coinLevel = (n) => { const L = mastery().levels; let i = 0; while (i < 6 && n >= L[i + 1]) i++; return { i, emoji: COIN_LEVELS[i][0], name: COIN_LEVELS[i][1], next: i < 6 ? L[i + 1] : null, nextName: i < 6 ? COIN_LEVELS[i + 1][1] : null, from: L[i] }; };
  function bank(r) {
    const t = today(), wk = addDays(t, -((new Date(t + "T12:00:00Z").getUTCDay() + 6) % 7));
    let total = 0, week = 0; const tx = [], reached = [];
    for (let d = startOf(r); d <= t; d = addDays(d, 1)) {
      for (const [i, why, n] of coinsOn(r, d)) { const before = coinLevel(total).i; total += n; if (d >= wk) week += n; tx.push({ d, icon: i, why, n }); const after = coinLevel(total).i; if (after > before) reached.push({ d, ...coinLevel(total) }); }
    }
    return { total, week, level: coinLevel(total), tx: tx.reverse(), reached };
  }
  const PASSPORT = [[1, "🌱", "The Beginning", "First check in"], [3, "🔥", "Momentum", "3 days checked in"], [7, "🛡️", "Commitment", "7 days checked in"], [14, "🦋", "Growth", "14 days checked in"], [30, "💎", "Discipline", "30 days checked in"], [90, "🏛️", "Self-Mastery", "90 days checked in"]];
  // Stamps count days checked in, not days in a row, so a hard week never takes a stamp away.
  function passport(r) {
    let n = 0; const got = {};
    for (let d = startOf(r); d <= today(); d = addDays(d, 1)) if (dayStatus(r, d).any) { n++; for (const s of PASSPORT) if (n === s[0]) got[s[0]] = d; }
    return { days: n, stamps: PASSPORT.map(([need, icon, name, how]) => ({ need, icon, name, how, on: got[need] || null })) };
  }
  const PILLARS = [
    ["nourish", "🥗", "Nourish", "Eat with purpose", "#8DBE2D"], ["move", "🏃🏾", "Move", "Move with joy", "#F36F2A"], ["rest", "😴", "Rest", "Recover well", "#3AA0D9"],
    ["reflect", "📝", "Reflect", "Know yourself", "#F9B233"], ["choose", "🧭", "Choose", "Act with wisdom", "#D81E6A"],
  ];
  // Each pillar: share of recorded days its goal was met. No records: null ("Not yet recorded"), never a guessed score.
  function pillars(r, from, to) {
    const t = today(), out = {}; for (const [k] of PILLARS) out[k] = { hit: 0, days: 0, recent: [] };
    for (let d = from > startOf(r) ? from : startOf(r); d <= to && d <= t; d = addDays(d, 1)) {
      const st = dayStatus(r, d), sc = scorecard(r, d), done = (k) => !!(sc.items.find((x) => x.k === k) || {}).done;
      const food = r.foods.some((x) => x.date === d) || ["breakfast", "lunch", "dinner", "snack", "food"].some((k) => quickOn(r, d, k));
      if (food) { out.nourish.days++; if (done("food")) out.nourish.hit++; }
      const moved = r.exercises.some((x) => x.date === d) || daySteps(r, d) > 0;
      if (moved) { out.move.days++; if (done("move")) { out.move.hit++; out.move.recent.push(d); } }
      const sl = sleepOn(r, d); if (sl) { out.rest.days++; if (sl.hours >= sleepTarget(r)) out.rest.hit++; }
      const refl = done("journal") || (r.moments || []).some((x) => x.date === d) || (r.letters || []).some((x) => x.date === d) || (r.victories || []).some((x) => x.date === d);
      if (st.any || refl) { out.reflect.days++; if (refl) out.reflect.hit++; }
      const chose = sc.taskDone || (r.urges || []).some((x) => x.date === d && x.won) || (r.moments || []).some((x) => x.date === d);
      if (st.any) { out.choose.days++; if (chose) out.choose.hit++; }
    }
    return PILLARS.map(([k, icon, name, motto, color]) => ({ k, icon, name, motto, color, days: out[k].days, hit: out[k].hit, pct: out[k].days ? Math.round((out[k].hit / out[k].days) * 100) : null }));
  }
  const PILLAR_NEXT = { nourish: "Half a plate of vegetables at lunch and supper, every day.", move: "A 30 minute walk on 5 days.", rest: "Lights out 30 minutes earlier, 5 nights.", reflect: "Three line evening review, every night.", choose: "Press ME before every craving this week." };
  const WEEK_TITLES = [[85, "👑", "Crown Week", "Exceptional consistency."], [70, "🦁", "Lionhearted Week", "Strong commitment."], [55, "🌻", "Sunshine Week", "Positive progress."], [40, "🐝", "Busy Bee Week", "Steady effort."], [0, "🌈", "Rainbow Ahead", "A fresh chance to rebuild."]];
  const weekAvg = (r, from) => { let s = 0; for (let i = 0; i < 7; i++) { const d = addDays(from, i); if (d > today() || beforeJoin(r, d)) continue; s += dayWrap(r, d).pct; } return Math.round(s / 7); };
  function weekWrap(r, sunday) {
    const from = addDays(sunday, -6), days = [], badges = new Map(); let steps = 0, mins = 0, slp = 0, sn = 0, gl = 0, gn = 0, part = 0, kept = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(from, i); if (d > today() || beforeJoin(r, d)) { days.push(null); continue; }
      const w = dayWrap(r, d), any = dayStatus(r, d).any; days.push({ d, emoji: any ? w.emoji : "·", art: any ? w.art : null, title: any ? w.title : "", pct: w.pct });
      if (any) part++; steps += w.steps; mins += w.minutes; if (w.sleep !== null) { slp += w.sleep; sn++; } if (any) { gl += w.litres; gn++; }
      if (scorecard(r, d).taskDone) kept++; for (const [i2, n, art] of w.badges) badges.set(n, [i2, art]);
    }
    const avg = weekAvg(r, from), prev = weekAvg(r, addDays(from, -7));
    let t = WEEK_TITLES.find((x) => avg >= x[0]);
    let prevPart = 0; for (let i = 0; i < 7; i++) { const d = addDays(from, i - 7); if (!beforeJoin(r, d) && d >= S().start && dayStatus(r, d).any) prevPart++; }
    if (avg < 85 && part >= 3 && prevPart >= 3 && avg >= prev + 15) t = [0, "🦋", "Transformation Week", "You beat your own last week."];
    const pl = pillars(r, from, sunday).filter((p) => p.pct !== null), strong = [...pl].sort((a, b) => b.pct - a.pct)[0] || null, weak = [...pl].sort((a, b) => a.pct - b.pct)[0] || null;
    const coins = []; for (let i = 0; i < 7; i++) coins.push(...coinsOn(r, addDays(from, i)));
    const ws = sortByDate(r.weights.filter((x) => x.date >= addDays(from, -14) && x.date <= sunday)), w0 = ws[0], w1 = ws[ws.length - 1];
    return { from, to: sunday, avg, prev, emoji: t[1], title: t[2], line: t[3], days, part, steps, minutes: mins, sleep: sn ? Math.round((slp / sn) * 10) / 10 : null, litres: gn ? Math.round((gl / gn) * 10) / 10 : null,
      coins: coins.reduce((a, x) => a + x[2], 0), badges: [...badges].map(([n, [i2, art]]) => [i2, n, art]), kept, strong, weak, next: weak ? PILLAR_NEXT[weak.k] : PILLAR_NEXT.reflect,
      victories: (r.victories || []).filter((x) => x.date >= from && x.date <= sunday), weight: w0 && w1 && w0 !== w1 ? { from: w0.kg, to: w1.kg } : null };
  }
  function monthWrap(r, ym) {
    const from = ym + "-01", to = addDays(addDays(from, 32).slice(0, 7) + "-01", -1), pf = addDays(from, -1).slice(0, 7) + "-01", pt = addDays(from, -1);
    let part = 0, n = 0; const badges = new Set(); let coins = 0;
    for (let d = from; d <= to && d <= today(); d = addDays(d, 1)) { if (beforeJoin(r, d) || d < S().start) continue; n++; if (dayStatus(r, d).any) part++; for (const b of dayWrap(r, d).badges) badges.add(b[2]); coins += coinsOn(r, d).reduce((a, x) => a + x[2], 0); }
    const now = pillars(r, from, to), before = pillars(r, pf, pt);
    return { ym, from, to, part, days: n, pct: n ? Math.round((part / n) * 100) : 0, badges: [...badges], coins, pillars: now.map((p, i) => ({ ...p, prev: before[i].pct })), refl: (r.monthrefl || []).find((x) => x.month === ym) || null, stamps: passport(r).stamps.filter((s) => s.on && s.on >= from && s.on <= to) };
  }
  function scorecard(r, d) {
    const st = dayStatus(r, d), p = P(), mins = activeMinutes(r, d), ruleOn = d >= EAT_RULE_FROM, eat = eating(r, d);
    // Fasting day rules: the 3 food points are split into reaching the fast goal (2) and eating the planned meals in the window (1),
    // so a fasting day can still earn the same total as any other day.
    const fday = ruleOn && eat.fasted && (!eat.quick || eat.quick === "meals"), fg = fday ? fastGoalOn(r, d) : null;
    const items = [
      { k: "checkin", icon: "👋🏾", label: "Check in", how: "Tap the big button first", pts: p.checkin, done: st.any },
      ...(fday ? [
        { k: "fast", icon: "⏳", label: `Fast ${fg.goal} hours`, how: fg.running ? `${fmtH(fg.hours)} so far` : `${fmtH(fg.hours)} fasted`, pts: d >= SKIP_RULE_FROM ? fastPoints(fg.goal) : Math.max(1, p.food - 1), done: fg.done, progress: fg.done ? "" : `${fmtH(fg.hours)} of ${fg.goal} h` },
        { k: "food", icon: "🍽️", label: `Eat ${eat.need} meal${eat.need === 1 ? "" : "s"} after your fast`, how: eat.quick ? "Tap your meals" : eat.minKcal ? `At least ${eat.minKcal.toLocaleString("en-ZA")} kcal` : "Log your meal after the fast", pts: d >= SKIP_RULE_FROM ? p.food : Math.min(1, p.food), done: eat.enough, progress: eat.enough ? "" : eat.skipOk ? `${eat.kcal} of ${eat.minKcal} kcal` : `${eat.meals} of ${eat.need} meals${eat.tooLittle && eat.meals >= eat.need ? ` · only ${eat.kcal} kcal` : ""}`, warn: !eat.enough },
      ] : []),
      fday ? null : ruleOn
        ? { k: "food", icon: "🍽️", label: eat.quick ? "Food check" : eat.fasted ? `Fasting day: eat and log ${eat.need} meal${eat.need === 1 ? "" : "s"}` : eat.skipOk ? "Eat enough and log it" : "Eat and log 3 meals", how: eat.skipOk && !eat.quick ? (eat.minKcal ? `At least ${eat.minKcal.toLocaleString("en-ZA")} kcal; skipping a meal is fine` : "Log what you eat; skipping a meal is fine") : eat.quick === "meals" ? "Tap breakfast, lunch and dinner" : eat.fasted ? `${String(eat.fastHours).replace(".", ",")} hour fast: ${eat.need === 1 ? "one proper meal" : "two meals"} in your eating window` : eat.quick ? `You said: ${QUICK.food[eat.quick]}` : eat.minKcal ? `Breakfast, lunch and dinner, at least ${eat.minKcal.toLocaleString("en-ZA")} kcal` : "Meal 1, Meal 2 and Meal 3 from your plan", pts: p.food, done: eat.enough, progress: eat.enough ? "" : `${eat.meals} of ${eat.need || MEALS_NEEDED} meals${eat.tooLittle && eat.meals >= (eat.need || MEALS_NEEDED) ? ` · only ${eat.kcal} kcal` : ""}`, warn: !eat.enough }
        : { k: "food", icon: "🍽️", label: "Log your food", how: "At least one meal", pts: p.food, done: st.food },
      { k: "move", icon: "👟", label: "Move", how: `${MOVE_MINUTES} active minutes or ${stepGoal().toLocaleString("en-ZA")} steps`, pts: p.exercise, done: mins >= MOVE_MINUTES || st.stepsGoal, progress: mins >= MOVE_MINUTES || st.stepsGoal ? "" : mins ? `${mins} of ${MOVE_MINUTES} min` : st.steps ? `${st.steps.toLocaleString("en-ZA")} steps` : "" },
      { k: "water", icon: "glass", label: "Drink water", how: dayWaterTarget(r, d) < waterTarget() ? `Dry fast day: ${dayWaterTarget(r, d)} glasses in your eating window` : `${waterTarget()} glasses of 250 ml (${(waterTarget() * 0.25).toString().replace(".", ",")} litres)`, pts: p.water, done: st.waterGoal, progress: st.glasses && !st.waterGoal ? `${st.glasses} of ${dayWaterTarget(r, d)}` : "" },
      { k: "sleep", icon: "🌙", label: "Sleep well", how: `${sleepTarget(r)} hours or more`, pts: p.sleep, done: st.sleepGoal },
      { k: "journal", icon: "📓", label: "Journal", how: "Tick what you did today", pts: p.reflect, done: st.reflect },
      // Under 18s: one point for showing the plate in pictures for every meal eaten (2 meals or more). Starts 21 Dec 2026; earlier days unchanged.
      eat.quick && isMinor(r) && d >= "2026-12-21" && (() => { const ms = (r.quick || []).filter((x) => x.date === d && ["breakfast", "lunch", "dinner"].includes(x.kind) && x.value !== "skip"); return { k: "plate", icon: "📸", label: "Honest plate", how: "Tap pictures of what you ate at every meal", pts: 1, done: ms.length >= 2 && ms.every((x) => x.items && Object.keys(x.items).length) }; })(),
    ];
    for (let i = items.length - 1; i >= 0; i--) if (!items[i]) items.splice(i, 1);
    const link = TASK_LINK[dow(d)];
    if (link) {
      const linkedDone = link[0] === "move" ? mins >= 30 || st.task : (items.find((x) => x.k === link[0]) || {}).done || st.task;
      items.push({ k: "task", icon: "🎯", label: "Daily challenge", how: `${taskFor(d, S().start)} · ticks itself with ${link[1]}, no extra points`, pts: 0, done: !!linkedDone, auto: true });
    } else items.push({ k: "task", icon: "🎯", label: "Daily challenge", how: taskFor(d, S().start), pts: p.task, done: st.task });
    if (isWeighDay(d)) items.push({ k: "weighin", icon: "⚖️", label: "Official weigh in", how: "Recorded by the administrator", pts: p.weighin, done: st.wtv, adminOnly: true });
    const wr = weighResult(r, d); if (wr) items.push({ k: "wresult", icon: wr.pts > 0 ? "📉" : "📈", label: wr.label, how: wr.how, pts: wr.pts, done: true, adminOnly: true, penalty: wr.pts < 0, bonus: wr.pts > 0 });
    { const wm = isWeighDay(d) && weighMatch(r, d); if (wm) items.push({ k: "wmatch", icon: "🔍", label: "Weight does not match the logs", how: `${wm.why}. No weight prizes this time.`, pts: -(P().weighMismatch ?? 10), done: true, adminOnly: true, penalty: true }); }
    // Starving or skipping meals costs points once the day is over (only from the rule date, never on days with nothing logged: those are missed days).
    if (ruleOn && d < today() && st.any && !eat.enough && !eat.overate) items.push({ k: "eat", icon: "⚠️", label: !eat.skipOk && eat.meals < (eat.need || MEALS_NEEDED) ? "Skipped meals" : "Too little food", how: !eat.skipOk && eat.meals < (eat.need || MEALS_NEEDED) ? `Only ${eat.meals} of ${eat.need || MEALS_NEEDED} meals logged` : `Only ${eat.kcal} kcal: starving slows progress and harms health`, pts: p.eatPenalty, done: true, penalty: true });
    // Bad habit flags (no points): e.g. more than the daily fruit allowance.
    for (const f of eat.flags) items.push({ k: "flag", icon: "🚩", label: f.label, how: f.how, pts: 0, flag: true, done: false });
    if (d >= FLAG_RULE_FROM && eat.flags.length > FLAG_LIMIT) items.push({ k: "flagpen", icon: "🚩", label: `${eat.flags.length} bad habits today`, how: `More than ${FLAG_LIMIT} flags in one day costs points. Remove a wrong entry if it was a mistake.`, pts: p.flagPenalty, done: true, penalty: true });
    // v97 (from 29 Dec 2026): every full day is worth the same for everyone, adults and children: the habits are scaled to add up to 25.
    const counted = (x) => !x.adminOnly && !x.penalty && !x.flag && x.k !== "wresult" && x.pts > 0;
    if (d >= ALIGN_FROM) {
      const base = items.filter(counted), sum = base.reduce((a, x) => a + x.pts, 0);
      if (sum > 0 && sum !== DAY_TOTAL) {
        for (const x of base) x.pts = Math.max(1, Math.round((x.pts * DAY_TOTAL) / sum));
        const diff = DAY_TOTAL - base.reduce((a, x) => a + x.pts, 0), big = base.reduce((a, x) => (x.pts > a.pts ? x : a), base[0]);
        big.pts += diff;
      }
    }
    const max = items.filter((x) => !x.adminOnly && !x.penalty && !x.flag && x.k !== "wresult").reduce((a, x) => a + x.pts, 0);
    return { items, max, taskDone: !!(items.find((x) => x.k === "task") || {}).done, earned: st.any ? items.filter((x) => x.done).reduce((a, x) => a + x.pts, 0) : 0 };
  }
  /** The five healthy habits for a day (used for the habit charts). */
  const HABIT_KEYS = ["food", "move", "water", "sleep", "journal"];
  function habitsOn(r, d) { const it = scorecard(r, d).items, o = {}; for (const k of HABIT_KEYS) o[k] = !!(it.find((x) => x.k === k) || {}).done; o.fast = fastDone(r, d); return o; }
  /** Body mass index = kg / m². Adult categories (WHO); under 18s need a BMI for age chart instead. */
  function bmi(r, kg) {
    const h = r.profile.heightCm; if (!h || !kg) return null;
    const v = kg / Math.pow(h / 100, 2), minor = isMinor(r);
    const cat = minor ? null : v < 18.5 ? "Underweight" : v < 25 ? "Healthy weight" : v < 30 ? "Overweight" : v < 35 ? "Obesity class I" : v < 40 ? "Obesity class II" : "Obesity class III";
    return { value: Math.round(v * 10) / 10, cat, minor };
  }
  /**
   * Weekly catch up ledger (information only: it never changes points, because past days are locked).
   * For days a..b it adds up what was needed and what was done. A shortfall becomes a "loan" to cover later in the week.
   */
  function ledger(r, a, b) {
    const s = S(), from = [a, s.start, r.profile.joinedDate || a].sort().pop(), to = b < s.end ? b : s.end;
    const e = energy(r), minor = isMinor(r), wt = waterTarget(), stg = sleepTarget(r), sg = stepGoal();
    const L = { days: 0, move: { need: 0, done: 0 }, water: { need: 0, done: 0 }, foodDays: 0, sleepDays: 0, journalDays: 0, kcalOver: null, missedFood: [], missedMove: [] };
    if (e && !minor && !habitsOnly(r)) L.kcalOver = 0;
    for (let d = from; d <= to; d = addDays(d, 1)) {
      if (holiday(d)) continue;
      L.days++;
      const mins = activeMinutes(r, d), stepsOk = daySteps(r, d) >= sg;
      L.move.need += MOVE_MINUTES; L.move.done += stepsOk ? Math.max(mins, MOVE_MINUTES) : mins;
      if (!stepsOk && mins < MOVE_MINUTES) L.missedMove.push(d);
      L.water.need += wt; L.water.done += Math.min(glasses(r, d), wt + 4);
      const t = dayTotals(r, d);
      if (r.foods.some((f) => f.date === d)) { L.foodDays++; if (L.kcalOver !== null) L.kcalOver += t.eaten - e.target - t.burned; } else L.missedFood.push(d);
      const sl = sleepOn(r, d); if (sl && sl.hours >= stg) L.sleepDays++;
      if (r.reflections.some((x) => x.date === d)) L.journalDays++;
    }
    L.move.owed = Math.max(0, L.move.need - L.move.done);
    L.water.owed = Math.max(0, L.water.need - L.water.done);
    if (L.kcalOver !== null) L.kcalOver = Math.round(L.kcalOver);
    return L;
  }
  function dayPoints(r, d, t = today()) {
    const st = dayStatus(r, d);
    if (st.any) return scorecard(r, d).earned;
    return d < t && !holiday(d) && !beforeJoin(r, d) ? P().missed : 0;
  }
  // Nobody is penalised for days before they joined the challenge.
  const beforeJoin = (r, d) => !!(r.profile.joinedDate && d < r.profile.joinedDate);

  // ---------- Periods ----------
  function challengeWeeks() {
    const s = S(), out = [];
    for (let w0 = s.start, n = 1; w0 <= s.end; w0 = addDays(w0, 7), n++) out.push({ n, w0, w1: addDays(w0, 6) < s.end ? addDays(w0, 6) : s.end });
    return out;
  }
  function currentWeek() {
    const ws = challengeWeeks(), t = today();
    return ws.find((w) => w.w0 <= t && t <= w.w1) || (t < ws[0].w0 ? ws[0] : ws[ws.length - 1]);
  }
  // Challenge months: 4 full challenge weeks each (Tuesday to Monday, 28 days), so every month is the same length
  // and closes on a Monday, five days before an official Saturday weigh in. The last one is the final stretch to the Grand Finale.
  function challengeMonths() {
    const s = S(), out = [], short = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    let d = s.start, n = 1;
    while (d <= s.end) {
      const end = addDays(d, 27), to = end < s.end ? end : s.end, last = to === s.end;
      out.push({ key: "M" + n, n, from: d, to, label: `Month ${n}${last && diffDays(d, to) < 27 ? " (final stretch)" : ""} · ${short(d)} to ${short(to)}` });
      d = addDays(to, 1); n++;
    }
    return out;
  }
  // Challenge week index containing date d (or null).
  const weekOf = (d) => challengeWeeks().find((w) => w.w0 <= d && d <= w.w1) || null;

  function weeks(r) {
    const t = today(), tr = T();
    return challengeWeeks().map(({ n, w0, w1 }) => {
      let allIn = true, mins = 0;
      for (let d = w0; d <= w1; d = addDays(d, 1)) {
        if (d < t && !holiday(d) && !beforeJoin(r, d) && !dayStatus(r, d).any) allIn = false;
        mins += r.exercises.filter((x) => x.date === d).reduce((a, x) => a + x.minutes, 0);
      }
      const done = w1 < t, need = Math.ceil((tr.minutes * (diffDays(w0, w1) + 1)) / 7);
      return { n, from: w0, to: w1, done, current: w0 <= t && t <= w1, allIn, mins, need, earned: done && allIn && mins >= need };
    });
  }
  function treats(r) {
    const ws = weeks(r), earned = ws.filter((w) => w.earned).length, used = r.treats.length;
    return { earned, used, left: Math.max(0, earned - used), current: ws.find((w) => w.current) || null, usedToday: r.treats.some((x) => x.date === today()) };
  }

  // Points for admin created challenges completed between a and b (each counted once per day, week or month).
  function challengePoints(r, a, b) {
    const t = today(), seen = new Set();
    let pts = 0;
    for (const c of sortByDate(r.challenges)) {
      if (c.date < a || c.date > b || c.date > t) continue;
      const def = defs().find((x) => x.id === c.challengeId);
      if (!def || c.date < def.start || c.date > def.end) continue;
      const period = def.type === "daily" ? c.date : def.type === "weekly" ? "w" + ((weekOf(c.date) || {}).n || c.date) : c.date.slice(0, 7);
      const key = def.id + "|" + period;
      if (seen.has(key)) continue;
      seen.add(key);
      pts += Number(def.points) || 0;
    }
    return pts;
  }
  const adjustmentsFor = (memberId, a, b) => ((ctx.adjustments ? ctx.adjustments() : []) || []).filter((x) => x.memberId === memberId && x.date >= a && x.date <= b).reduce((s, x) => s + (Number(x.points) || 0), 0);

  // Weight points earned at official weigh ins between a and b (capped at the safe pace).
  function weightPeriodPoints(r, a, b) {
    if (habitsOnly(r)) return 0;
    const sw = startWeight(r), wds = weighDays(), t = today();
    let pts = 0;
    wds.filter((x) => x >= a && x <= b && x <= t).forEach((wd) => {
      const prevWd = wds.filter((x) => x < wd).pop();
      const prevW = prevWd ? officialWeightOn(r, prevWd) : sw;
      const cur = (r.weights.find((x) => x.date === wd && x.verified) || {}).kg;
      if (sw && prevW && cur) { const lost = Math.min(prevW - cur, maxRate(r) * 2); pts += Math.round((lost / sw) * 100 * P().perPercent); }
    });
    return pts;
  }
  function periodScore(r, memberId, a, b) {
    const s = S(), t = today();
    let pts = 0;
    for (let d = a < s.start ? s.start : a; d <= b && d <= t && d <= s.end; d = addDays(d, 1)) pts += dayPoints(r, d, t);
    // Weekly and monthly awards are for effort only: weight points are kept out so nobody's weight can be guessed.
    return pts + challengePoints(r, a, b) + adjustmentsFor(memberId, a, b);
  }

  function score(r, memberId) {
    const s = S(), t = today(), p = P();
    const last = t < s.end ? t : s.end;
    let habit = 0, checkins = 0, missed = 0, streak = 0;
    for (let d = s.start; d <= last; d = addDays(d, 1)) {
      const st = dayStatus(r, d);
      if (st.any) checkins++; else if (d < t && !holiday(d) && !beforeJoin(r, d)) missed++;
      habit += dayPoints(r, d, t);
    }
    const tr = treats(r);
    habit += tr.earned * p.treatBonus + challengePoints(r, s.start, s.end) + adjustmentsFor(memberId, "0000-00-00", "9999-12-31");
    let d = dayStatus(r, t).any ? t : addDays(t, -1);
    while (d >= s.start && (dayStatus(r, d).any || holiday(d))) { if (dayStatus(r, d).any) streak++; d = addDays(d, -1); }
    const lw = lastWeighDay(last);
    const sw = startWeight(r), cw = lw ? officialWeightOn(r, lw) : sw;
    const lostKg = sw && cw ? sw - cw : 0;
    const pct = sw ? (lostKg / sw) * 100 : 0;
    const minor = isMinor(r), habits = habitsOnly(r);
    const wk = Math.max(1, (diffDays(s.start, last) + 1) / 7), safeKg = maxRate(r) * wk;
    const countedKg = lostKg > 0 ? Math.min(lostKg, safeKg) : lostKg;
    const weightPts = habits || t < s.start ? 0 : Math.round((sw ? (countedKg / sw) * 100 : 0) * p.perPercent);
    const tooFast = diffDays(s.start, last) >= 13 && lostKg > safeKg;
    const goal = r.profile.goalWeight && sw && sw > r.profile.goalWeight ? Math.min(100, Math.max(0, (lostKg / (sw - r.profile.goalWeight)) * 100)) : null;
    const pctSafe = sw ? (countedKg / sw) * 100 : 0; // final Biggest Loser measure: % lost at official weigh ins, capped at the safe pace
    return { id: memberId, pctSafe, official: hasOfficial(r), habit, checkins, missed, streak, sw, cw, lostKg, pct, weightPts, total: habit + weightPts, minor, habits, tooFast, goal, treats: tr, rewards: sw ? Math.max(0, Math.floor(pct / 2.5)) : 0 };
  }

  function bestStreak(r) {
    const s = S(), t = today();
    let best = 0, cur = 0;
    for (let d = s.start; d <= s.end && d <= t; d = addDays(d, 1)) {
      if (dayStatus(r, d).any) { cur++; best = Math.max(best, cur); } else if (!holiday(d) && d < t && !beforeJoin(r, d)) cur = 0;
    }
    return best;
  }
  const exerciseMinutes = (r) => { const s = S(); return r.exercises.filter((x) => x.date >= s.start && x.date <= s.end).reduce((a, x) => a + x.minutes, 0); };
  const exerciseDays = (r) => { const s = S(); return new Set(r.exercises.filter((x) => x.date >= s.start && x.date <= s.end).map((x) => x.date)).size; };
  function last14(r) {
    const s = S(), t = today(), out = [];
    const from = addDays(t, -13) > s.start ? addDays(t, -13) : s.start;
    for (let i = 0, d = from; i < 14 && d <= s.end; i++, d = addDays(d, 1)) {
      let c = "future";
      if (d <= t) { const st = dayStatus(r, d); c = st.any && st.ex ? "ok" : st.any ? "part" : holiday(d) ? "hol" : beforeJoin(r, d) ? "future" : d < t ? "miss" : "today"; }
      out.push({ d, c });
    }
    return out;
  }
  function challengeDay() {
    const s = S(), t = today(), total = diffDays(s.start, s.end) + 1;
    if (t < s.start) return { phase: "before", total, toStart: diffDays(t, s.start) };
    if (t > s.end) return { phase: "after", total };
    return { phase: "on", total, day: diffDays(s.start, t) + 1, left: diffDays(t, s.end) };
  }

  /**
   * Official computation for everyone (server side).
   * participants: [{ memberId, ... }], records: { memberId: record }
   * Returns per member summaries and group results (weekly, monthly and final awards).
   */
  function computeAll(participants, records) {
    const t = today(), s = S();
    const ids = participants.map((p) => p.memberId);
    const R = (id) => normRecord(records[id]);
    const summaries = {};
    const cws = challengeWeeks(), ms = challengeMonths();
    for (const id of ids) {
      const r = R(id), sc = score(r, id), ws = weeks(r);
      const missedBefore = (d) => { for (let x = s.start; x < d; x = addDays(x, 1)) if (!holiday(x) && !beforeJoin(r, x) && !dayStatus(r, x).any) return true; return false; };
      summaries[id] = {
        ...sc,
        weekPts: Object.fromEntries(cws.map((w) => [w.n, periodScore(r, id, w.w0, w.w1)])),
        monthPts: Object.fromEntries(ms.map((m) => [m.key, periodScore(r, id, m.from, m.to)])),
        exerciseMinutes: exerciseMinutes(r), exerciseDays: exerciseDays(r), bestStreak: bestStreak(r), days14: last14(r),
        foodDays: new Set(r.foods.filter((f) => f.date >= s.start).map((f) => f.date)).size,
        maxWeekMins: Math.max(0, ...ws.map((w) => w.mins)),
        comeback: ws.some((w) => w.earned && missedBefore(w.from)),
        weighIns: weighDays().filter((d) => r.weights.some((x) => x.date === d)).length,
        weekAllIn: ws.map((w) => (w.from > t ? null : w.allIn)),
        waterGoalDays: new Set(r.water.filter((x) => x.date >= s.start && x.glasses >= waterTarget()).map((x) => x.date)).size,
        stepGoalDays: (() => { let n = 0; for (let d = s.start; d <= t && d <= s.end; d = addDays(d, 1)) if (daySteps(r, d) >= stepGoal()) n++; return n; })(),
        sleepGoalDays: new Set(r.sleep.filter((x) => x.date >= s.start && x.hours >= sleepTarget(r)).map((x) => x.date)).size,
        journalDays: new Set(r.reflections.filter((x) => x.date >= s.start).map((x) => x.date)).size,
        tasksThisWeek: (() => { const cw = currentWeek(); return r.tasks.filter((x) => x.date >= cw.w0 && x.date <= cw.w1).length; })(),
      };
    }
    const winners = (getPts) => { const v = ids.map((id) => ({ id, pts: getPts(id) })); const top = Math.max(-Infinity, ...v.map((x) => x.pts)); return { top, winners: top > 0 ? v.filter((x) => x.pts === top).map((x) => x.id) : [] }; };
    // Weekly and monthly awards are presented at the first official weigh in after the period closes,
    // and only once the administrator has entered the weights for that weigh in. Until then nobody is named.
    const recorded = new Set(weighDays().filter((d) => d <= t && ids.some((id) => R(id).weights.some((x) => x.verified && x.date === d))));
    const presentOn = (end) => weighDays().find((d) => d > end) || (end >= s.end ? weighDays().find((d) => d >= end) || null : null);
    const result = (period, end, getPts) => { const on = presentOn(end), closed = end < t, done = closed && !!on && recorded.has(on); const w = winners(getPts); return { ...period, closed, presentOn: on, done, top: done ? w.top : null, winners: done ? w.winners : [] }; };
    // The weekly award (most points) opens every Tuesday, the day after the week closes (no waiting for a weigh in).
    // The week's biggest weight loss is also celebrated, as a treat yourself (not an award): (% of body weight; under 18s ranked too, their loss counted up to 1% a week for safety).
    const weekWeight = (w) => {
      const lost = ids.map((id) => { const r = R(id), pct = weekLoss(r, w.w0, w.w1), junior = isMinor(r); return { id, pct, junior, rank: junior ? Math.min(pct || 0, 1) : pct }; })
        .filter((x) => x.pct > 0).sort((a, b) => b.rank - a.rank || b.pct - a.pct);
      const topRank = lost.length ? lost[0].rank : 0, win = lost.filter((x) => x.rank === topRank);
      return { topPct: win.length ? Math.max(...win.map((x) => x.pct)) : 0, weightWinners: win.map((x) => x.id), weightPodium: lost.slice(0, 3).map((x) => ({ id: x.id, pct: x.pct, junior: x.junior })) };
    };
    const weeksRes = cws.map((w) => {
      const closed = w.w1 < t, pw = winners((id) => summaries[id].weekPts[w.n]), ww = closed ? weekWeight(w) : { topPct: 0, weightWinners: [], weightPodium: [] };
      return { ...w, closed, presentOn: addDays(w.w1, 1), done: closed, top: closed ? pw.top : null, winners: closed ? pw.winners : [], ...ww };
    });
    // Monthly awards open on the last day of the month: the administrator's app announces the winner at 21:00 that day and
    // saves it (config.monthAwards), so the winner never changes afterwards. If that was missed, it is worked out the next day.
    const snaps = (ctx.config() || {}).monthAwards || {};
    const monthsRes = ms.map((m) => {
      const snap = snaps[m.key], closed = m.to < t || !!snap, pw = winners((id) => summaries[id].monthPts[m.key]);
      if (snap) return { ...m, closed: true, presentOn: snap.date || m.to, done: true, top: snap.top, winners: snap.winners || [], topPct: snap.topPct || 0, weightWinners: snap.weightWinners || [] };
      return { ...m, closed, presentOn: m.to, done: closed, top: closed ? pw.top : null, winners: closed ? pw.winners : [] };
    });
    const leaders = (metric) => { const v = ids.map((id) => ({ id, v: metric(id) })); const top = Math.max(-Infinity, ...v.map((x) => x.v)); return top > 0 ? v.filter((x) => x.v === top).map((x) => x.id) : []; };
    // Greatest Effort: the most points from healthy habits (check ins, movement, steps, water, sleep, journal, tasks); weight not included.
    const consistent = leaders((id) => summaries[id].habit * 1000 + summaries[id].checkins);
    const resilience = leaders((id) => summaries[id].exerciseMinutes);
    const ranking = [...ids].sort((a, b) => summaries[b].total - summaries[a].total || summaries[b].checkins - summaries[a].checkins);
    // Biggest Loser: the highest percentage of starting weight lost at the official (administrator recorded) weigh ins.
    const blRank = ids.filter((id) => !summaries[id].habits && summaries[id].official).sort((a, b) => summaries[b].pctSafe - summaries[a].pctSafe);
    const biggestLoser = blRank.length && summaries[blRank[0]].pctSafe > 0 ? blRank[0] : null;
    const over = t > s.end;
    for (const id of ids) {
      const x = summaries[id];
      x.weeklyWins = weeksRes.filter((w) => w.done && w.winners.includes(id)).length;
      // Dates each award or badge was won, so the Awards page can show "× 2 · last on 24 Nov".
      x.weeklyWinDates = weeksRes.filter((w) => w.done && w.winners.includes(id)).map((w) => w.presentOn);
      x.weeklyLossDates = weeksRes.filter((w) => w.done && w.weightWinners.includes(id)).map((w) => w.presentOn);
      x.weeklyLossWins = x.weeklyLossDates.length;
      x.monthlyWinDates = monthsRes.filter((m) => m.done && m.winners.includes(id)).map((m) => m.presentOn);
      x.monthlyWins = monthsRes.filter((m) => m.done && m.winners.includes(id)).length;
      x.isConsistent = consistent.includes(id);
      x.isResilience = resilience.includes(id);
      x.isBL = biggestLoser === id;
      x.over = over;
    }
    const effortRank = [...ids].sort((a, b) => summaries[b].habit - summaries[a].habit);
    return { summaries, results: { weeks: weeksRes, months: monthsRes, consistent, resilience, biggestLoser, ranking, blRank, effortRank, over } };
  }

  return {
    weighDays, isWeighDay, nextWeighDay, lastWeighDay, startWeight, weightOn, latestWeight, isMinor, isChild, habitsOnly, maxRate, planRate,
    weighMatch, logCover, lossTrusted, deficit, fastPoints, quickEntry, badgeHistory, mastery, COIN_LEVELS, coinsOn, coinLevel, bank, passport, PILLARS, pillars, weekWrap, monthWrap, WEEK_TITLES, dayWrap, festDrop, calorieFloor, energy, dayTotals, dayStatus, dayPoints, scorecard, weighResult, activeMinutes, ledger, eating, habitsOn, HABIT_KEYS, bmi, beforeJoin, challengeWeeks, currentWeek, challengeMonths, weeks, treats, score, periodScore,
    bestStreak, challengeDay, computeAll, weekLoss, QUICK, quickOn, QUICK_MEALS, OFF_PLAN, fastsOn, fastDone, activeFast, isFaster, fastHoursOn, struggling, fastGoalOn, windowFor, nags, missedWeighIns, P, T, glasses, waterTarget, sleepTarget, sleepOn, stepGoal, daySteps, dayKm, officialWeightOn,
  };
}

// Badges (achievements) derived from a member's official summary.
export const BADGES = {
  weekly: { label: "Weekly Challenge", test: (a) => a.weeklyWins > 0, dates: "weeklyWinDates", how: "Score the most points in a challenge week." },
  monthly: { label: "Monthly Challenge", test: (a) => a.monthlyWins > 0, dates: "monthlyWinDates", how: "Score the most points in a challenge month (4 weeks). Opens on the last day of the month." },
  consistency: { label: "Consistency Star", test: (a) => a.bestStreak >= 7, how: "Check in 7 days in a row." },
  movement: { label: "Movement Hero", test: (a) => a.maxWeekMins >= 150, how: "Exercise 150 minutes in one challenge week." },
  hydration: { label: "Hydration Hero", test: (a) => a.waterGoalDays >= 7, how: "Reach your water goal on 7 days." },
  steps: { label: "Step Master", test: (a) => a.stepGoalDays >= 7, how: "Reach your daily step goal on 7 days." },
  sleep: { label: "Well Rested", test: (a) => a.sleepGoalDays >= 7, how: "Reach your sleep goal on 7 nights." },
  journal: { label: "Thoughtful Stoic", test: (a) => a.journalDays >= 7, how: "Write in your journal on 7 days." },
  healthy: { label: "Healthy Choice", test: (a) => a.foodDays >= 7, how: "Log your food on 7 different days." },
  comeback: { label: "Resilience Champion", test: (a) => a.comeback, how: "Miss a day, then come back and earn a treat token week." },
  progress: { label: "Progress Pro", test: (a) => a.pct >= 2.5, how: "Lose 2.5% of your starting weight." },
  discipline: { label: "Discipline Champion", test: (a) => a.bestStreak >= 14, how: "Check in 14 days in a row." },
  team: { label: "Team Player", test: (a) => a.weighIns >= 3, how: "Attend 3 official Saturday weigh ins." },
  transformation: { label: "Biggest Transformation", test: (a) => a.pct >= 5, how: "Lose 5% of your starting weight." },
  bl: { label: "Biggest Loser Award", test: (a) => a.weeklyLossWins > 0 || (a.isBL && a.over), dates: "weeklyLossDates", lead: (a) => a.isBL, how: "Unlocked every time you lose the most weight (% of body weight) in a challenge week, counted each time you win it. The final Biggest Loser Award (highest % of starting weight lost at the official weigh ins) is revealed at the Grand Finale." },
  resilienceAward: { label: "Resilience Challenge Award", test: (a) => a.isResilience && a.over, lead: (a) => a.isResilience, how: "Log the most exercise minutes by the end of the challenge." },
  consistentAward: { label: "Most Consistent Participant · Greatest Effort", test: (a) => a.isConsistent && a.over, lead: (a) => a.isConsistent, how: "Earn the most points from healthy habits: movement, steps, water, sleep, journal and check ins. Revealed at the Grand Finale." },
  grand: { label: "Grand Champion", test: (a) => a.isBL && a.over, how: "Win the Biggest Loser Award at the end of the challenge." },
};

// Fields of a summary that reveal health information; removed before sharing with other participants.
// Junior plate picker (public/foods/*.svg). [key, name, unit, units, portion, meals it is common at]
// "portion" is a rough share of one child sized serving, only used to ask "was that really enough?". Vegetables, salad and water count 0.
export const JUNIOR_FOODS = [
  // Breakfast and starches
  ["bread", "Bread", "slice", "slices", 1.25, "bls", "starch"], ["provitas", "Provitas", "cracker", "crackers", 0.3, "bls", "starch"], ["digestivesf", "Digestive biscuits (sugar free)", "biscuit", "biscuits", 0.3, "bs", "starch"], ["futurelife", "Future Life", "bowl", "bowls", 1, "b", "starch"],
  ["weetbix", "Weet-Bix", "biscuit", "biscuits", 0.6, "b", "starch"], ["oats", "Oats porridge", "bowl", "bowls", 1, "b", "starch"], ["cereal", "Cereal", "bowl", "bowls", 1, "b", "starch"],
  ["muesli", "Muesli", "bowl", "bowls", 1, "b", "starch"], ["yoghurtmuesli", "Yoghurt and muesli", "cup", "cups", 1, "bs", "starch"], ["sandwich", "Sandwich", "sandwich", "sandwiches", 1.5, "l", "starch"],
  ["pap", "Pap", "scoop", "scoops", 1, "bld", "starch"], ["rice", "Rice", "scoop", "scoops", 1, "ld", "starch"], ["pasta", "Pasta", "scoop", "scoops", 1, "ld", "starch"],
  ["potato", "Potato", "potato", "potatoes", 0.8, "ld", "starch"], ["butternut", "Butternut or pumpkin", "scoop", "scoops", 0.3, "ld", "veg"],
  // Protein (the plan's lean proteins first)
  ["plan_chicken", "Plan plate: chicken and veg", "plate", "plates", 1.1, "ld", "protein"], ["plan_fish", "Plan plate: fish and veg", "plate", "plates", 1, "ld", "protein"],
  ["plan_beef", "Plan plate: beef and veg", "plate", "plates", 1.2, "ld", "protein"], ["plan_mince", "Plan plate: mince and veg", "plate", "plates", 1.2, "ld", "protein"],
  ["plan_egg", "Plan plate: eggs and veg", "plate", "plates", 1, "bld", "protein"], ["plan_tuna", "Plan plate: tuna and veg", "plate", "plates", 1, "ld", "protein"],
  ["plan_cottage", "Plan plate: cottage cheese and salad", "plate", "plates", 0.9, "bld", "protein"],
  ["planplate", "Plan plate (protein and veg)", "plate", "plates", 1.2, "ld", "protein", "hidden"], ["eggs", "Eggs", "egg", "eggs", 0.5, "bl", "protein"], ["chickenfillet", "Chicken fillet (breast)", "fillet", "fillets", 0.9, "ld", "protein"], ["chicken", "Chicken (normal piece)", "piece", "pieces", 1, "ld", "protein"],
  ["fish", "Fish (hake, grilled)", "piece", "pieces", 0.8, "ld", "protein"], ["friedfish", "Fried fish", "piece", "pieces", 1.3, "ld", "protein"], ["pilchards", "Pilchards", "scoop", "scoops", 0.7, "ld", "protein"], ["fishfingers", "Fish fingers", "finger", "fingers", 0.4, "ld", "protein"], ["tuna", "Tuna", "tin", "tins", 0.8, "ld", "protein"], ["meat", "Mince", "scoop", "scoops", 1, "ld", "protein"], ["steak", "Steak", "steak", "steaks", 1.3, "ld", "protein"], ["braai", "Braai meat (chops, steak)", "piece", "pieces", 1.5, "ld", "protein"], ["boerewors", "Boerewors", "piece", "pieces", 1.2, "ld", "protein"], ["goulash", "Beef goulash", "scoop", "scoops", 1, "ld", "protein"],
  ["cottage", "Cottage cheese", "scoop", "scoops", 0.5, "bls", "protein"], ["beans", "Beans", "scoop", "scoops", 0.5, "ld", "protein"], ["polony", "Polony or viennas", "piece", "pieces", 0.5, "l", "protein"],
  ["cheese", "Cheese", "slice", "slices", 0.4, "bls", "protein"], ["yoghurtplain", "Plain yoghurt", "tub", "tubs", 0.4, "bs", "protein"], ["yoghurt", "Normal (flavoured) yoghurt", "tub", "tubs", 0.6, "bs", "protein"], ["milk", "Milk", "glass", "glasses", 0.5, "bs", "drinks"],
  // Vegetables (count 0: eat as many as you like)
  ["veggies", "Mixed vegetables", "scoop", "scoops", 0, "ld", "veg"], ["salad", "Salad", "bowl", "bowls", 0, "ld", "veg"], ["spinach", "Spinach or morogo", "scoop", "scoops", 0, "ld", "veg"],
  ["broccoli", "Broccoli", "scoop", "scoops", 0, "ld", "veg"], ["carrots", "Carrots", "scoop", "scoops", 0, "lds", "veg"], ["cabbage", "Cabbage", "scoop", "scoops", 0, "ld", "veg"],
  ["greenbeans", "Green beans", "scoop", "scoops", 0, "ld", "veg"], ["cauliflower", "Cauliflower", "scoop", "scoops", 0, "ld", "veg"], ["tomato", "Tomato", "tomato", "tomatoes", 0, "lds", "veg"], ["tomatoonion", "Tomato and onion", "scoop", "scoops", 0, "bld", "veg"],
  ["cucumber", "Cucumber", "piece", "pieces", 0, "lds", "veg"], ["mushrooms", "Mushrooms", "scoop", "scoops", 0, "ld", "veg"],
  // Fruit
  ["apple", "Apple", "apple", "apples", 0.2, "bls", "fruit"], ["banana", "Banana", "banana", "bananas", 0.25, "bs", "fruit"], ["orange", "Orange", "orange", "oranges", 0.2, "bls", "fruit"],
  ["naartjie", "Naartjie", "naartjie", "naartjies", 0.2, "bls", "fruit"], ["mango", "Mango", "mango", "mangoes", 0.2, "bls", "fruit"], ["papaya", "Papaya (pawpaw)", "slice", "slices", 0.2, "bls", "fruit"],
  ["grapes", "Grapes", "handful", "handfuls", 0.2, "ls", "fruit"], ["watermelon", "Watermelon", "slice", "slices", 0.2, "ls", "fruit"], ["melon", "Melon (spanspek)", "slice", "slices", 0.2, "bls", "fruit"],
  ["pear", "Pear", "pear", "pears", 0.2, "ls", "fruit"], ["strawberries", "Strawberries", "handful", "handfuls", 0.2, "bs", "fruit"], ["kiwi", "Kiwi", "kiwi", "kiwis", 0.2, "bs", "fruit"],
  // Spreads and extras
  ["peanutbutter", "Peanut butter", "spoon", "spoons", 0.5, "bls", "spreads"], ["nutella", "Nutella", "spoon", "spoons", 0.6, "bs", "spreads"], ["jam", "Jam", "spoon", "spoons", 0.4, "bs", "spreads"],
  ["butter", "Butter or margarine", "spoon", "spoons", 0.4, "bls", "spreads"], ["mayonnaise", "Mayonnaise", "spoon", "spoons", 0.5, "ld", "spreads"],
  // Drinks
  ["water", "Water", "glass", "glasses", 0, "blds", "drinks"], ["juice", "Juice", "glass", "glasses", 0.7, "bls", "drinks"], ["rooibos", "Rooibos tea", "cup", "cups", 0, "blds", "drinks"], ["energydrink", "Energy drink", "can", "cans", 1, "blds", "treats"],
  // Takeaways and treats
  ["vetkoek", "Vetkoek or amagwinya", "piece", "pieces", 2, "ls", "takeaways"], ["chips", "Chips (fries)", "portion", "portions", 2, "ld", "takeaways"], ["pizza", "Pizza", "slice", "slices", 1.5, "ld", "takeaways"],
  ["burger", "Burger", "burger", "burgers", 2.5, "ld", "takeaways"], ["gum", "Chewing gum", "piece", "pieces", 0, "blds", "treats"],
  // Medicine and vitamins (count 0; the parent is told so they can check an adult gave it)
  ["coughsyrup", "Benylin (cough syrup)", "spoon", "spoons", 0, "blds", "meds"], ["painsyrup", "Panado (pain syrup)", "spoon", "spoons", 0, "blds", "meds"],
  ["emulsion", "Scott's Emulsion", "spoon", "spoons", 0, "blds", "meds"], ["vitamins", "Centrum (vitamins)", "tablet", "tablets", 0, "blds", "meds"],
  ["vitaminc", "Vitamin C drink", "glass", "glasses", 0, "blds", "meds"],
  // v81: more South African foods (children and adults). "adult" = shown to adults only.
  ["brownbread", "Brown bread", "slice", "slices", 1.2, "bls", "starch"], ["chapati", "Chapati or roti", "chapati", "chapatis", 1.5, "ld", "starch"], ["roll", "Bread roll", "roll", "rolls", 1.6, "bl", "starch"],
  ["softpap", "Soft porridge (motogo)", "bowl", "bowls", 0.8, "b", "starch"], ["samp", "Samp", "scoop", "scoops", 1, "ld", "starch"], ["sampbeans", "Samp and beans", "scoop", "scoops", 1.1, "ld", "starch"],
  ["mealie", "Mealie (corn on the cob)", "mealie", "mealies", 0.6, "lds", "starch"], ["sweetpotato", "Sweet potato", "sweet potato", "sweet potatoes", 0.7, "ld", "starch"], ["mash", "Mashed potato", "scoop", "scoops", 1, "ld", "starch"],
  ["dumpling", "Dumpling (ujeqe)", "slice", "slices", 1.2, "ld", "starch"], ["rusk", "Rusk", "rusk", "rusks", 0.8, "bs", "starch"], ["macaroni", "Macaroni and cheese", "scoop", "scoops", 1.6, "ld", "starch"],
  ["spagbol", "Spaghetti bolognese", "plate", "plates", 2, "ld", "starch"], ["potatosalad", "Potato salad", "scoop", "scoops", 0.8, "ld", "starch"],
  ["friedegg", "Fried egg", "egg", "eggs", 0.5, "bl", "protein"], ["scrambled", "Scrambled eggs (2 eggs)", "scoop", "scoops", 1, "bl", "protein"], ["friedchicken", "Fried chicken", "piece", "pieces", 1.5, "ld", "protein"],
  ["chickenstew", "Chicken stew or curry", "scoop", "scoops", 1.2, "ld", "protein"], ["wings", "Chicken wings", "wing", "wings", 0.4, "ld", "protein"], ["nuggets", "Chicken nuggets", "nugget", "nuggets", 0.25, "ld", "protein"],
  ["livers", "Chicken livers", "scoop", "scoops", 0.8, "ld", "protein"], ["beefstew", "Beef stew or curry", "scoop", "scoops", 1.2, "ld", "protein"], ["lambchop", "Lamb chop", "chop", "chops", 1.2, "ld", "protein"],
  ["porkchop", "Pork chop", "chop", "chops", 1.2, "ld", "protein"], ["mogodu", "Mogodu (tripe)", "scoop", "scoops", 1, "ld", "protein"], ["sugarbeans", "Sugar beans", "scoop", "scoops", 0.6, "ld", "protein"],
  ["lentils", "Lentils", "scoop", "scoops", 0.6, "ld", "protein"], ["vienna", "Viennas", "vienna", "viennas", 0.5, "bl", "protein"], ["bacon", "Bacon", "rasher", "rashers", 0.25, "b", "protein"],
  ["biltong", "Biltong", "handful", "handfuls", 0.5, "s", "protein"], ["amasi", "Amasi (maas)", "glass", "glasses", 0.6, "bs", "drinks"],
  ["chakalaka", "Chakalaka", "scoop", "scoops", 0, "ld", "veg"], ["coleslaw", "Coleslaw", "scoop", "scoops", 0.5, "ld", "veg"], ["beetroot", "Beetroot salad", "scoop", "scoops", 0, "ld", "veg"],
  ["peas", "Green peas", "scoop", "scoops", 0, "ld", "veg"], ["onion", "Onion", "piece", "pieces", 0, "ld", "veg"], ["greenpepper", "Green pepper", "piece", "pieces", 0, "ld", "veg"], ["lettuce", "Lettuce", "cup", "cups", 0, "ld", "veg"], ["babymarrow", "Baby marrow", "scoop", "scoops", 0, "ld", "veg"], ["gemsquash", "Gem squash", "half", "halves", 0, "ld", "veg"], ["brinjal", "Brinjal", "scoop", "scoops", 0, "ld", "veg"], ["sweetcorn", "Sweetcorn", "scoop", "scoops", 0.3, "ld", "veg"], ["pumpkin", "Pumpkin (sweet)", "scoop", "scoops", 0.5, "ld", "veg"],
  ["avocado", "Avocado", "half", "halves", 0.4, "bls", "veg"],
  ["pineapple", "Pineapple", "cup", "cups", 0.2, "bls", "fruit"], ["peach", "Peach", "peach", "peaches", 0.2, "bls", "fruit"], ["guava", "Guava", "guava", "guavas", 0.2, "bls", "fruit"],
  ["litchis", "Litchis", "handful", "handfuls", 0.2, "ls", "fruit"], ["plum", "Plum", "plum", "plums", 0.2, "bls", "fruit"], ["nectarine", "Nectarine", "nectarine", "nectarines", 0.2, "bls", "fruit"],
  ["driedfruit", "Dried fruit", "handful", "handfuls", 0.3, "s", "fruit"],
  ["oil", "Cooking oil", "spoon", "spoons", 0.5, "ld", "spreads"], ["sugar", "Sugar", "teaspoon", "teaspoons", 0.2, "bls", "spreads"], ["tomsauce", "Tomato sauce", "spoon", "spoons", 0.1, "ld", "spreads"],
  ["atchar", "Atchar", "spoon", "spoons", 0.3, "ld", "spreads"], ["honey", "Honey", "teaspoon", "teaspoons", 0.2, "bs", "spreads"], ["gravy", "Gravy", "spoon", "spoons", 0.2, "ld", "spreads"],
  ["teasugar", "Tea with milk and sugar", "cup", "cups", 0.3, "bs", "drinks"], ["coffeesugar", "Coffee with milk and sugar", "cup", "cups", 0.3, "bs", "drinks", "adult"], ["fizzy", "Fizzy drink (can)", "can", "cans", 1, "ls", "treats"],
  ["greentea", "Green tea with liquid sweetener", "cup", "cups", 0, "blds", "drinks"], ["dietfizzy", "Diet or zero fizzy drink", "can", "cans", 0, "ls", "drinks"], ["mageu", "Mageu (500 ml)", "bottle", "bottles", 1.2, "bs", "drinks"], ["hotchoc", "Hot chocolate", "mug", "mugs", 0.8, "bs", "drinks"],
  ["smoothie", "Smoothie", "glass", "glasses", 1, "bs", "drinks"], ["beer", "Beer", "bottle", "bottles", 0, "ds", "drinks", "adult"], ["wine", "Wine", "glass", "glasses", 0, "ds", "drinks", "adult"],
  ["cider", "Cider (alcohol)", "bottle", "bottles", 0, "ds", "drinks", "adult"], ["acvwater", "Apple cider vinegar in water", "glass", "glasses", 0, "bld", "drinks"], ["spirits", "Spirits (tot)", "tot", "tots", 0, "ds", "drinks", "adult"],
  ["gatsby", "Gatsby (quarter)", "quarter", "quarters", 5, "ld", "takeaways"], ["hotdog", "Hot dog", "hot dog", "hot dogs", 2, "ld", "takeaways"], ["kota", "Kota", "kota", "kotas", 5, "ld", "takeaways"], ["bunny", "Bunny chow (quarter)", "bunny", "bunnies", 4.5, "ld", "takeaways"],
  ["worsroll", "Wors roll", "roll", "rolls", 2.2, "ld", "takeaways"], ["wrap", "Chicken wrap", "wrap", "wraps", 2.2, "l", "takeaways"], ["pie", "Pie", "pie", "pies", 2.2, "ls", "takeaways"],
  ["samoosa", "Samoosa", "samoosa", "samoosas", 0.6, "ls", "takeaways"], ["sausageroll", "Sausage roll", "roll", "rolls", 1.5, "ls", "takeaways"], ["toastie", "Toasted sandwich", "toastie", "toasties", 1.9, "bl", "takeaways"],
  ["crisps", "Crisps (small packet)", "packet", "packets", 1, "ls", "treats"], ["chocbar", "Chocolate bar", "bar", "bars", 1.2, "s", "treats"], ["biscuits", "Marie biscuits", "biscuit", "biscuits", 0.2, "s", "treats"],
  ["cookies", "Chocolate chip biscuits", "biscuit", "biscuits", 0.4, "s", "treats"], ["muffin", "Muffin", "muffin", "muffins", 2, "bs", "treats"], ["doughnut", "Doughnut", "doughnut", "doughnuts", 1.3, "s", "treats"],
  ["koeksister", "Koeksister", "koeksister", "koeksisters", 1.1, "s", "treats"], ["cake", "Cake", "slice", "slices", 1.7, "s", "treats"], ["icecream", "Ice cream", "scoop", "scoops", 0.7, "s", "treats"],
  ["popcorn", "Popcorn", "bowl", "bowls", 0.3, "s", "treats"], ["peanuts", "Peanuts or nuts", "handful", "handfuls", 0.9, "s", "treats"], ["sweets", "Sweets", "handful", "handfuls", 0.5, "s", "treats"],
];
export const JUNIOR_FOOD_GROUPS = [["usual", "⭐ Usual"], ["protein", "🍗 Protein"], ["starch", "🍞 Starch"], ["veg", "🥦 Veggies"], ["fruit", "🍎 Fruit"], ["spreads", "🥜 Spreads"], ["drinks", "🥤 Drinks"], ["takeaways", "🥡 Takeaways"], ["treats", "🍩 Treats"], ["meds", "💊 Medicine and vitamins"]];
export const JUNIOR_FOOD = Object.fromEntries(JUNIOR_FOODS.map((f) => [f[0], f]));
const PLATE_LIMIT = { breakfast: 3.4, lunch: 3.8, dinner: 4.2, snack: 1.2 };
// Was the plate really "enough"? Returns { total, limit, ask: "much"|"ok"|null, why }.
export function plateCheck(meal, value, items) {
  const list = Object.entries(items || {}).filter(([k, n]) => JUNIOR_FOOD[k] && n > 0), limit = PLATE_LIMIT[meal] || 3;
  const total = Math.round(list.reduce((s, [k, n]) => s + JUNIOR_FOOD[k][4] * n, 0) * 10) / 10, kinds = list.filter(([k]) => JUNIOR_FOOD[k][4] > 0).length;
  const OF = ["slice", "slices", "scoop", "scoops", "bowl", "bowls", "glass", "glasses", "piece", "pieces", "spoon", "spoons", "cracker", "crackers", "tub", "tubs", "portion", "portions", "biscuit", "biscuits", "cup", "cups", "can", "cans", "tin", "tins", "handful", "handfuls", "finger", "fingers", "fillet", "fillets", "tablet", "tablets"];
  const say = (k, n) => { const f = JUNIOR_FOOD[k], u = n === 1 ? f[2] : f[3];
    if (k.startsWith("plan_")) return `${n} plan plate${n === 1 ? "" : "s"} (${f[1].split(": ")[1]})`;
    return `${n} ${u}${OF.includes(u) ? " of " + (["nutella", "provitas", "weetbix", "futurelife"].includes(k) ? f[1] : f[1].toLowerCase()) : ""}`; };
  const top = list.filter(([k]) => JUNIOR_FOOD[k][4] > 0).sort((a, b) => JUNIOR_FOOD[b[0]][4] * b[1] - JUNIOR_FOOD[a[0]][4] * a[1]).slice(0, 3).map(([k, n]) => say(k, n));
  const why = top.join(", ");
  if ((value === "ok" || value === "little") && (total > limit || kinds >= 5)) return { total, limit, ask: "much", why };
  if (value === "little" && total >= limit * 0.75) return { total, limit, ask: "ok", why };
  return { total, limit, ask: null, why };
}
// Badge artwork (public/badges/*.webp). Daily titles by share of daily goals; special badges any day.
export const BADGE_ART = {
  "crown-day": { name: "Crown Day", kind: "day", desc: "You showed up like royalty!", how: "Reach 90% or more of your daily goals." },
  "roaring-lion": { name: "Roaring Lion", kind: "day", desc: "Look at you keeping promises to yourself!", how: "Reach 75% to 89% of your daily goals." },
  "spicy-day": { name: "Spicy Day", kind: "day", desc: "Someone is turning up the heat!", how: "Reach 60% to 74% of your daily goals." },
  "busy-bee": { name: "Busy Bee", kind: "day", desc: "Little efforts make big things happen.", how: "Reach 40% to 59% of your daily goals." },
  "tortoise-mode": { name: "Tortoise Mode", kind: "day", desc: "Slow progress is still progress.", how: "Reach 20% to 39% of your daily goals." },
  "fresh-start": { name: "Fresh Start", kind: "day", desc: "Tomorrow is another opportunity.", how: "Check in on a day under 20%. Every start counts." },
  "hydration-hero": { name: "Hydration Hero", kind: "special", desc: "You reached your water goal.", how: "Drink your daily water goal." },
  "sneaker-superstar": { name: "Sneaker Superstar", kind: "special", desc: "You hit your step target.", how: "Reach your daily step goal." },
  "sleeping-beauty": { name: "Sleeping Beauty", kind: "special", desc: "You rested like a champion.", how: "Sleep your healthy sleep target." },
  "octopus-mode": { name: "Octopus Mode", kind: "special", desc: "Every arm working: all goals met.", how: "Complete every daily goal on your scorecard." },
  "promise-keeper": { name: "Promise Keeper", kind: "special", desc: "You kept your promise to yourself.", how: "Complete the daily challenge." },
  "zen-master": { name: "Zen Master", kind: "special", desc: "You stayed calm and won the moment.", how: "Win a round of the Mind game." },
  "comeback-butterfly": { name: "Comeback Butterfly", kind: "special", desc: "You came back. That is strength.", how: "Check in after 3 or more days away." },
  "silent-warrior": { name: "Silent Warrior", kind: "special", desc: "Seven days of quiet consistency.", how: "Check in 7 days in a row (earned again at 14, 21…)." },
  "diamond-discipline": { name: "Diamond Discipline", kind: "special", desc: "Thirty days. Unbreakable.", how: "Check in 30 days in a row (earned again at 60, 90…)." },
  "green-machine": { name: "Green Machine", kind: "special", ext: "svg", desc: "Vegetables on your plate, again and again.", how: "Eat vegetables at two meals in one day (tap them in your plate pictures or log them)." },
  "rainbow-plate": { name: "Rainbow Plate", kind: "special", ext: "svg", desc: "A rainbow of colour in one day.", how: "Eat 4 or more different fruits and vegetables in one day." },
};
export const PRIVATE_FIELDS = ["sw", "cw", "lostKg", "pct", "pctSafe", "goal", "rewards", "tooFast", "weightPts", "minor", "habits", "official"];
// Fields that would give away the final results; hidden from everyone until the Grand Finale reveal.
export const SEALED_FIELDS = ["total", "habit", "isBL", "isConsistent", "isResilience", "exerciseMinutes"];
export function finaleTime(settings, config) { const f = (config && config.finale) || {}; return f.revealAt || `${settings.end}T09:00:00+02:00`; }
