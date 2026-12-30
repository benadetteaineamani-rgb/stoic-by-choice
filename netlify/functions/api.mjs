// Stoic by Choice · Biggest Loser Challenge · secure API (Netlify Function + Netlify Blobs)
//
// Security model (kept simple on purpose)
// * Join with a name, avatar, agreement to the rules and a 4 digit PIN. The first person to join is the administrator.
// * Sign in by choosing your name and typing your PIN. PINs are stored as salted scrypt hashes.
// * Wrong PINs are counted and lock the account for a while; the administrator can reset a PIN.
// * Points are calculated here on the server with the shared rules in public/core.js.
// * Weights are only returned to their owner and to administrators; journals only to their owner.
//   Every administrator view of health data is written to the audit log.
//
// Required environment variable (Netlify > Project configuration > Environment variables):
//   SESSION_SECRET  long random text used to sign sign in tokens
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import { JUNIOR_FOOD, plateCheck, JOURNAL_CHECKS, makeEngine, DEFAULT_CONFIG, DEFAULT_SETTINGS, AVATARS, PRIVATE_FIELDS, SEALED_FIELDS, finaleTime, normRecord, POINTS_VERSION, APP_VERSION, FAST_PLANS, JUNIOR_FAST_PLANS, fastMin, todaySA as realToday, addDays, diffDays } from "../../public/core.js";
import { FOOD_BY_ID } from "../../public/foods.js";
import webpush from "web-push";

const env = (k) => (globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? "");
// TEST_TODAY lets a test server pretend to be on another date. Never set it on the live site.
const todaySA = () => env("TEST_TODAY") || realToday();
const SECRET = () => { const s = env("SESSION_SECRET"); if (!s || s.length < 16) throw httpErr(500, "Server not configured: set SESSION_SECRET"); return s; };
const COLORS = ["#E4572E", "#7B5CD6", "#F2A516", "#2E8B57", "#2F7FC1", "#D6457F", "#14A3A3", "#B8801A", "#8E44AD", "#C0392B", "#27AE60", "#2980B9"];
const SESSION_DAYS = 30;

// Starting data from the crew's notebook (23 Nov 2024 "before" and Saturday 14 Nov 2026 start), with target weights.
const SEED = {
  benadette: { name: "Benadette", sex: "f", before: 100.9, start: 70.9, goal: 62, age: 43 },
  thandi: { name: "Thandi", sex: "f", before: 118.5, start: 88.5, goal: 70 },
  kgotso: { name: "Kgotso", sex: "m", before: 76.4, start: 52.8, goal: 45, age: 10 },
  judith: { name: "Judith", sex: "f", before: 94.0, start: 77.6, goal: 60, age: 15 }, // ages from the printed eating plans
  patrick: { name: "Patrick", sex: "m", before: 79.8, start: 64.4, goal: 50, age: 13 }, // 13 years old: Junior plan
  thabo: { name: "Thabo", sex: "m", before: 116.3, start: 99.3, goal: 85 },
  peter: { name: "Peter", sex: "m", before: 129.0, start: 143.0, goal: 85 },
  // Under 18s (ages to be confirmed): the Junior plan applies.
  limi: { name: "Limi", junior: true, age: 10 }, lichume: { name: "Lichume", junior: true, age: 13 }, lihlumelo: { name: "Lihlumelo", junior: true, age: 13 }, // Peter Kisembo, 23 Nov 2024 (no 14 Nov 2026 weight on record)
};
function seeded(m) {
  const x = SEED[m], r = normRecord({});
  if (!x) return r;
  r.profile = { name: x.name, sex: x.sex || "", junior: !!x.junior, age: x.age || null, heightCm: null, startWeight: x.start, goalWeight: x.goal, activity: 1.375, rate: 0.5, kidPlan: "controlled", beforeWeight: x.before, beforeDate: "2024-11-23" };
  r.weights = x.start ? [{ id: "start-2026-11-14", date: "2026-11-14", kg: x.start, verified: true }] : [];
  return r;
}

// ---------- helpers ----------
function httpErr(status, message, extra = {}) { const e = new Error(message); e.status = status; e.extra = extra; return e; }
const json = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const str = (s, n) => String(s ?? "").trim().slice(0, n);
const num = (v, min, max) => { if (v === null || v === undefined || v === "") return null; const x = Number(v); if (!Number.isFinite(x)) return null; return Math.min(max, Math.max(min, Math.round(x * 10) / 10)); };
const normEmail = (e) => str(e, 120).toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const rid = (n = 12) => crypto.randomBytes(n).toString("base64url");
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const unb64 = (s) => JSON.parse(Buffer.from(s, "base64url").toString());
const sign = (payload) => { const body = b64(payload); return body + "." + crypto.createHmac("sha256", SECRET()).update(body).digest("base64url"); };
function verify(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const good = crypto.createHmac("sha256", SECRET()).update(body).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { const p = unb64(body); return p.e && p.e < Date.now() ? null : p; } catch { return null; }
}
const WEAK_PINS = new Set(["0000", "1111", "2222", "3333", "4444", "5555", "6666", "7777", "8888", "9999", "1234", "4321", "1212", "0123", "2580", "1122", "6969", "1004", "2000", "1010"]);
function checkPin(pin) {
  if (!/^\d{4}$/.test(String(pin || ""))) throw httpErr(400, "Your PIN must be exactly 4 digits.");
  if (WEAK_PINS.has(pin)) throw httpErr(400, "That PIN is too easy to guess. Please choose another one.");
}
const hashPin = (pin, salt) => crypto.scryptSync(pin + SECRET(), salt, 32).toString("hex");
function pinMatches(acct, pin) {
  const h = Buffer.from(hashPin(String(pin || ""), acct.pinSalt), "hex"), s = Buffer.from(acct.pinHash, "hex");
  return h.length === s.length && crypto.timingSafeEqual(h, s);
}
const clientIp = (req) => req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";

// ---------- storage ----------
// IMPORTANT: all participant data lives in this site wide Netlify Blobs store. It survives every redeploy.
// Never rename "kilocrew" or switch to getDeployStore, or the app will stop seeing the existing data.
const db = () => getStore({ name: "kilocrew", consistency: "strong" });
const getJ = async (k, d = null) => (await db().get(k, { type: "json" })) ?? d;
const setJ = (k, v) => db().setJSON(k, v);
async function listAccounts() {
  const { blobs } = await db().list({ prefix: "acct/" });
  return (await Promise.all(blobs.map((b) => getJ(b.key)))).filter(Boolean);
}
const getAccount = (id) => getJ("acct/" + id);
const saveAccount = (a) => setJ("acct/" + a.id, a);
const getConfig = async () => { const c = (await getJ("_config")) || {}; return { ...DEFAULT_CONFIG, ...c, points: { ...DEFAULT_CONFIG.points, ...(c.pointsVersion === POINTS_VERSION ? c.points || {} : {}) }, pointsVersion: POINTS_VERSION, treat: { ...DEFAULT_CONFIG.treat, ...(c.treat || {}) }, water: { ...DEFAULT_CONFIG.water, ...(c.water || {}) }, sleep: { ...DEFAULT_CONFIG.sleep, ...(c.sleep || {}) }, steps: { ...DEFAULT_CONFIG.steps, ...(c.steps || {}) }, finale: { ...DEFAULT_CONFIG.finale, ...(c.finale || {}) }, prizes: { ...DEFAULT_CONFIG.prizes, ...(c.prizes || {}) }, pin: { ...DEFAULT_CONFIG.pin, ...(c.pin || {}) } }; };
const getSettings = async () => (await getJ("_settings")) || DEFAULT_SETTINGS;
async function getRecord(memberId) { return normRecord((await getJ("member/" + memberId)) || (await getJ(memberId)) || seeded(memberId)); }
const saveRecord = (memberId, r) => setJ("member/" + memberId, r);

async function audit(by, action, detail = {}) {
  const log = (await getJ("_audit")) || [];
  log.push({ at: new Date().toISOString(), by: by ? { id: by.id, name: by.name } : null, action, ...detail });
  await setJ("_audit", log.slice(-3000));
}

// Simple fixed window rate limiter stored in Blobs.
async function rateLimit(key, max, windowMin) {
  const k = "rl/" + sha(key), now = Date.now();
  let r = (await getJ(k)) || { n: 0, t: now };
  if (now - r.t > windowMin * 60000) r = { n: 0, t: now };
  r.n++;
  await setJ(k, r);
  if (r.n > max) throw httpErr(429, `Too many attempts. Please wait ${Math.ceil((r.t + windowMin * 60000 - now) / 60000)} minutes and try again.`);
}

// ---------- sessions ----------
const newSession = (acct) => sign({ a: acct.id, r: acct.role, m: true, v: acct.tokenVersion || 0, e: Date.now() + SESSION_DAYS * 864e5 });
async function requireSession(req, { admin = false } = {}) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const p = verify(tok);
  if (!p || !p.a) throw httpErr(401, "Please sign in.", { signin: true });
  const acct = await getAccount(p.a);
  if (!acct || (acct.tokenVersion || 0) !== p.v) throw httpErr(401, "Please sign in again.", { signin: true });
  if (acct.status === "suspended") throw httpErr(403, "Your account is suspended. Please contact the administrator.");
  if (admin && acct.role !== "admin") throw httpErr(403, "Only the administrator can do this.");
  return acct;
}
const publicAccount = (a) => ({ id: a.id, name: a.name, mobile: a.mobile || "", avatar: a.avatar, role: a.role, status: a.status, group: a.group || "", memberId: a.memberId || null, created: a.created, failedPins: a.failedPins || 0, lockedUntil: a.lockedUntil || 0, suggestedMember: a.suggestedMember || null });

// ---------- the official state ----------
async function buildState(viewer, { adminView = false } = {}) {
  const [settings, config, accounts] = await Promise.all([getSettings(), getConfig(), listAccounts()]);
  const challenges = (await getJ("_challenges")) || [], adjustments = (await getJ("_adjustments")) || [];
  const manualAwards = (await getJ("_manualAwards")) || [], announcements = (await getJ("_announcements")) || [];
  const active = accounts.filter((a) => a.status === "active" && a.memberId).sort((a, b) => a.created.localeCompare(b.created));
  const participants = active.map((a, i) => ({ memberId: a.memberId, name: a.name, avatar: a.avatar, group: a.group || "", color: COLORS[i % COLORS.length], accountId: a.id }));
  const records = {};
  await Promise.all(participants.map(async (p) => { records[p.memberId] = await getRecord(p.memberId); }));
  // Fill in a "before" record (23 Nov 2024) for anyone whose first name matches the notebook, without changing anything they logged.
  await Promise.all(participants.map(async (p) => {
    const x = SEED[p.name.split(/\s+/)[0].toLowerCase()], r = records[p.memberId];
    if (!x || !r) return;
    const needStart = x.start && !r.weights.some((w) => w.verified && w.date <= "2026-11-14");
    if (x.age && !r.profile.ageSeeded) { r.profile.age = x.age; r.profile.ageSeeded = true; await saveRecord(p.memberId, r); }
    if (x.junior && !r.profile.junior) { r.profile.junior = true; r.profile.kidPlan = r.profile.kidPlan || "controlled"; await saveRecord(p.memberId, r); }
    if ((r.profile.beforeWeight || !x.before) && (r.profile.age || !x.age) && !needStart) return;
    if (needStart) { r.weights.push({ id: "start-2026-11-14", date: "2026-11-14", kg: x.start, verified: true }); r.profile.startWeight = x.start; }
    if (!r.profile.beforeWeight && x.before) { r.profile.beforeWeight = x.before; r.profile.beforeDate = "2024-11-23"; }
    if (!r.profile.age && x.age) r.profile.age = x.age;
    if (!r.profile.startWeight && x.start) r.profile.startWeight = x.start;
    if (!r.profile.goalWeight && x.goal) r.profile.goalWeight = x.goal;
    await saveRecord(p.memberId, r);
  }));
  const today = todaySA();
  const engine = makeEngine({ settings: () => settings, config: () => config, today: () => today, challengeDefs: () => challenges, adjustments: () => adjustments });
  const { summaries, results } = engine.computeAll(participants, records);
  const isAdmin = viewer.role === "admin" && adminView;
  // The Grand Finale: final standings stay sealed for everyone (administrator included) until the reveal.
  const revealAt = finaleTime(settings, config);
  const revealed = !!config.finale.revealed || Date.now() >= Date.parse(revealAt);
  const cwk = engine.currentWeek().n, cmonth = (engine.challengeMonths().find((m) => m.from <= today && today <= m.to) || engine.challengeMonths()[0] || {}).key;
  const shared = {};
  for (const [id, s] of Object.entries(summaries)) {
    const c = { ...s };
    if (!(isAdmin || id === viewer.memberId)) { for (const f of PRIVATE_FIELDS) c[f] = null; delete c.treats; }
    if (!revealed) {
      for (const f of ["isBL", "isConsistent", "isResilience"]) c[f] = false;
      if (id !== viewer.memberId) {
        for (const f of SEALED_FIELDS) c[f] = null;
        c.weekPts = { [cwk]: s.weekPts[cwk] || 0 }; c.monthPts = { [cmonth]: s.monthPts[cmonth] || 0 };
      }
    }
    shared[id] = c;
  }
  // Week in review: the top 3 points scorers of every closed challenge week, for the celebration and the Review tab.
  // (The official weekly trophy is still presented at the next weigh in, once the weights are in.)
  const weekReview = weekReviewFrom(engine, participants, records, summaries, results, today);
  if (!revealed) Object.assign(results, { biggestLoser: null, consistent: [], resilience: [], ranking: [], blRank: [], effortRank: [] });
  else {
    // Podiums for the ceremony: percentage lost (official weigh ins) and effort points.
    results.blTop = results.blRank.slice(0, 3).map((id) => ({ id, pct: Math.round(summaries[id].pctSafe * 10) / 10 }));
    results.effortTop = results.effortRank.slice(0, 3).map((id) => ({ id, pts: summaries[id].habit }));
  }
  const t = today;
  const aggregates = { lostKg: 0, since2024: 0 };
  // Team habits over the last 7 days (effort only, no weights): how often the group reached each habit.
  {
    const t = engine.challengeDay().phase === "before" ? null : today, st = settings.start;
    if (t) {
      const from = addDays(t, -6) > st ? addDays(t, -6) : st, team = {};
      for (const k of engine.HABIT_KEYS) team[k] = { done: 0, possible: 0 };
      for (const p of participants) { const r = records[p.memberId]; for (let d = from; d <= t; d = addDays(d, 1)) { if (engine.beforeJoin(r, d)) continue; const h = engine.habitsOn(r, d); for (const k of engine.HABIT_KEYS) { team[k].possible++; if (h[k]) team[k].done++; } } }
      aggregates.team = { from, to: t, habits: team, people: participants.length };
    }
  }
  for (const p of participants) { const sm = summaries[p.memberId], r = records[p.memberId]; if (sm.lostKg > 0) aggregates.lostKg += sm.lostKg; const bw = r.profile.beforeWeight, cw = engine.latestWeight(r); if (bw && cw && bw > cw) aggregates.since2024 += bw - cw; }
  const out = {
    aggregates,
    serverToday: today, appVersion: APP_VERSION, settings, finale: { revealed, revealAt }, config: { points: config.points, pointsVersion: config.pointsVersion, treat: config.treat, water: config.water, sleep: config.sleep, steps: config.steps, prizes: config.prizes, rulesText: config.rulesText, privacyText: config.privacyText, monthAwards: config.monthAwards || {}, mastery: config.mastery || null, festiveResult: config.festiveResult || null },
    me: publicAccount(viewer), participants, summaries: shared, results,
    myRecord: viewer.memberId ? records[viewer.memberId] || (await getRecord(viewer.memberId)) : null,
    challenges: challenges.filter((c) => c.end >= addDays(t, -31)),
    manualAwards: manualAwards.map((x) => ({ id: x.id, memberId: x.memberId, award: x.award, note: x.note, date: x.date })),
    announcements: announcements.filter((x) => (!x.until || x.until >= t) && (x.to === "all" || x.to === viewer.memberId)).slice(-10).reverse(),
    // Inbox: every message ever sent to this person or to everyone (kept even after the Home banner date ends).
    hall: await (async () => {
      // 🏛️ Hall of Champions: weekly recognition (Mon to Sun) for habits, never for eating less or training more.
      // Thresholds only: days the goal was met, coins, improvement against your own last week, cheers given to others.
      const vc = (await getJ("_vcheers")) || [], dow = new Date(today + "T12:00:00Z").getUTCDay(), lastSun = addDaysISO(today, -(dow === 0 ? 7 : dow));
      const CATS = [["consistent", "Most Consistent", "silent-warrior", "days checked in"], ["comeback", "Best Comeback", "comeback-butterfly", "points better than last week"], ["supportive", "Most Supportive", "", "cheers given"],
        ["hydration", "Hydration Champion", "hydration-hero", "days at the water goal"], ["movement", "Movement Champion", "sneaker-superstar", "days at the movement goal"], ["discipline", "Discipline Champion", "diamond-discipline", "Discipline coins"]];
      const weekOf = (sun) => {
        const from = addDaysISO(sun, -6), rows = [];
        for (const p of participants) {
          const r = records[p.memberId]; if (!r) continue; let days = 0, water = 0, move = 0, coins = 0;
          for (let i = 0; i < 7; i++) { const d = addDaysISO(from, i); if (d > today) continue; const st = engine.dayStatus(r, d); if (!st.any) continue; days++; if (st.waterGoal) water++; if ((engine.scorecard(r, d).items.find((x) => x.k === "move") || {}).done) move++; coins += engine.coinsOn(r, d).reduce((s, x) => s + x[2], 0); }
          const w = engine.weekWrap(r, sun), cheers = vc.filter((x) => x.from === p.memberId && x.to !== p.memberId && x.date >= from && x.date <= sun).length;
          rows.push({ id: p.memberId, consistent: days, comeback: w.prev > 0 && days >= 3 ? w.avg - w.prev : 0, supportive: cheers, hydration: water, movement: move, discipline: coins });
        }
        return { from, to: sun, cats: CATS.map(([k, label, art, unit]) => { const best = Math.max(0, ...rows.map((x) => x[k])), min = k === "comeback" ? 10 : 1; return { k, label, art, unit, value: best, winners: best >= min ? rows.filter((x) => x[k] === best).map((x) => x.id) : [] }; }) };
      };
      return { last: weekOf(lastSun), now: weekOf(addDaysISO(lastSun, 7)) };
    })(),
    nsvWall: Object.entries(records).flatMap(([id, rr]) => ((rr && rr.victories) || []).filter((x) => x.share && x.date >= addDaysISO(today, -30)).map((x) => ({ who: id, date: x.date, text: x.text, id: x.id }))).sort((x, y) => (x.date < y.date ? 1 : -1)).slice(0, 60),
    myFeedback: viewer.memberId ? ((await getJ("_feedback")) || []).filter((f) => f.memberId === viewer.memberId).slice(-30).reverse().map((f) => ({ id: f.id, area: f.area, message: f.message, date: f.date, status: f.status, reply: f.reply })) : [],
    weekReview,
    // Victory wall: shared wins over cravings (last 14 days), and how many the whole group beat this week.
    victories: await (async () => {
      const vc = (await getJ("_vcheers")) || [], list = []; let week = 0, kcal = 0; const top = {};
      for (const p of participants) {
        const rr = records[p.memberId]; if (!rr) continue;
        for (const x of rr.urges || []) {
          if (x.won && x.date > addDays(t, -7)) { week++; kcal += x.kcal || 0; top[p.memberId] = (top[p.memberId] || 0) + 1; }
          if (x.share && x.date > addDays(t, -30)) {
            const rc = vc.filter((c) => c.id === x.id), reacts = {}; rc.forEach((c) => { const e = c.emoji || "👏🏾"; reacts[e] = (reacts[e] || 0) + 1; });
            list.push({ id: x.id, member: p.memberId, name: (p.name || "").split(" ")[0], avatar: p.avatar, kind: x.kind, date: x.date, time: x.time, mins: Math.max(1, x.mins || 1), before: x.before, after: x.after, won: !!x.won, kcal: x.kcal || 0, tasks: x.tasks || 0,
              where: x.where, trigger: x.trigger, feel: x.feel, next: x.next, caption: x.caption, cheers: rc.length, reacts, cheered: rc.some((c) => c.from === viewer.memberId), wins: (rr.urges || []).filter((u) => u.won).length });
          }
        }
      }
      const fighters = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ id, n, name: ((participants.find((p) => p.memberId === id) || {}).name || "").split(" ")[0] }));
      return { week, kcal, fighters, list: list.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 60) };
    })(),
    feedbackAreas: FEEDBACK_AREAS,
    myChildren: await (async () => {
      const kids = (viewer.memberId && childrenByParent(config, accounts)[viewer.memberId]) || [];
      const out = [];
      for (const k of kids) { const r = records[k] || (await getRecord(k));
        // The family view: the last 7 days of the child's own logs (meals with plate pictures, water, sleep, flags) and medicines to confirm.
        const week = []; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); if (d < (r.profile.joinedDate || "")) break; const st = engine.dayStatus(r, d), q = (kind) => (r.quick || []).find((x) => x.date === d && x.kind === kind) || null;
          week.push({ date: d, any: st.any, meals: ["breakfast", "lunch", "dinner", "snack"].map((m) => { const x = q(m); return x ? { meal: m, value: x.value, items: x.items || null, kept: !!x.kept } : { meal: m, value: null }; }),
            glasses: engine.glasses(r, d), sleep: (engine.sleepOn(r, d) || {}).hours ?? null, flags: i === 0 ? childDay(engine, r, d, true).flags.length : childDay(engine, r, d).flags.length }); }
        const meds = []; for (const q of (r.quick || []).filter((x) => x.date >= addDays(t, -6) && x.items)) for (const [key, n] of Object.entries(q.items)) if ((JUNIOR_FOOD[key] || [])[6] === "meds") meds.push({ date: q.date, meal: q.kind, key, name: JUNIOR_FOOD[key][1], n, ok: !!(r.medok || []).find((m) => m.date === q.date && m.key === key) });
        out.push({ memberId: k, today: childDay(engine, r, t, true), yesterday: childDay(engine, r, addDays(t, -1)), week, meds }); }
      return out;
    })(),
    inbox: announcements.filter((x) => x.to === "all" || x.to === viewer.memberId).slice(-60).reverse().map((x) => ({ id: x.id, title: x.title, message: x.message, to: x.to === "all" ? "all" : "me", date: x.date, time: x.time || "", by: SENDER_SIGNATURE })),
  };
  // Buddy and cheers (effort only: checked in or not, never weights).
  {
    const buddies = config.buddies || {}, cheers = (await getJ("_cheers")) || [], me = viewer.memberId, nameOf = (id) => (participants.find((p) => p.memberId === id) || {}).name || "";
    const bid = me && buddies[me];
    if (bid && records[bid]) out.buddy = { id: bid, name: nameOf(bid), checkedIn: engine.dayStatus(records[bid], t).any, points: Math.max(0, engine.dayPoints(records[bid], t)) };
    out.cheers = { received: cheers.filter((c) => c.to === me && c.date === t).map((c) => ({ from: nameOf(c.from), emoji: c.emoji })), sent: cheers.filter((c) => c.from === me && c.date === t).map((c) => c.to) };
    out.config.buddies = buddies;
  }
  const pushRec = await getJ("push/" + viewer.id);
  out.push = { enabled: !!(pushRec && pushRec.subs && pushRec.subs.length), prefs: (pushRec && pushRec.prefs) || DEFAULT_PUSH_PREFS };
  out.syncCodeSet = !!viewer.syncHash;
  if (isAdmin) {
    out.admin = {
      accounts: accounts.map(publicAccount), records: Object.fromEntries(Object.entries(records).map(([k, r]) => { const book = !!(r.profile && r.profile.bookConsent) && !isMinorRec(r); // v86: reflections only with the adult's own consent for the book
        return [k, { ...r, reflections: book ? r.reflections.map((x) => ({ id: x.id, date: x.date, text: x.text, mood: x.mood, prompt: x.prompt, checks: x.checks })) : r.reflections.map((x) => ({ id: x.id, date: x.date, mood: x.mood })), moments: (r.moments || []).map((x) => ({ id: x.id, date: x.date })), letters: (r.letters || []).map((x) => ({ id: x.id, date: x.date })), monthrefl: book ? (r.monthrefl || []) : [], victories: (r.victories || []).filter((x) => x.share) }]; })), config, adjustments, announcements: announcements.slice().reverse(),
      alerts: await safetyAlerts(engine, today),
      usage: (await getJ("_usage")) || {},
      feedback: ((await getJ("_feedback")) || []).slice().reverse(),
      parents: parentLinks(config),
      parentReports: await (async () => {
        const map = childrenByParent(config, accounts), y = addDays(t, -1), out = [];
        const unresolved = [...new Set(Object.values(parentLinks(config)).flat())].filter((k) => !resolveParent(k, accounts));
        for (const [pid, kids] of Object.entries(map)) { const reps = []; for (const k of kids) reps.push(childDay(engine, records[k] || (await getRecord(k)), y)); out.push({ parent: pid, date: y, text: parentMessage(reps), flags: reps.reduce((a, c) => a + c.flags.length, 0) }); }
        // Parents not on the app yet (e.g. Ali): a ready message to send by WhatsApp.
        for (const k of unresolved) { const kids = Object.entries(parentLinks(config)).filter(([, ps]) => ps.includes(k)).map(([c]) => c).filter((c) => records[c]); if (!kids.length) continue; const reps = kids.map((c) => childDay(engine, records[c], y)); out.push({ parentName: k[0].toUpperCase() + k.slice(1), offApp: true, date: y, text: parentMessage(reps), flags: reps.reduce((a, c) => a + c.flags.length, 0) }); }
        return out;
      })(),
      audit: ((await getJ("_audit")) || []).slice(-400).reverse(), seeds: Object.keys(SEED).map((k) => ({ id: k, name: SEED[k].name, linked: accounts.some((a) => a.memberId === k) })),
    };
  }
  return out;
}

// Missed day penalties only start from the day someone joins (never before the challenge start).
async function markJoined(memberId) {
  const r = await getRecord(memberId), t = todaySA(), start = (await getSettings()).start;
  if (!r.profile.joinedDate) { r.profile.joinedDate = t > start ? t : start; await saveRecord(memberId, r); }
}

// ---------- validation of participant entries ----------
const ABOUT_KEYS = ["favFoods", "favExercise", "biggestChallenge", "motivation", "support"];
const TYPES = ["foods", "exercises", "weights", "treats", "tasks", "reflections", "challenges", "water", "sleep", "steps", "checkins", "measures", "routine", "quick", "fasts", "struggles", "urges", "moments", "letters", "victories", "monthrefl", "overeats"];
const addDaysISO = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function cleanEntry(type, e = {}, today) {
  const base = { id: str(e.id, 40) || rid(6), date: isDate(e.date) ? e.date : null };
  if (!base.date || base.date > today || base.date < "2026-11-01") throw httpErr(400, "That date cannot be used.");
  if (type === "foods") return { ...cleanFood(e, base, today), time: eatenTime(e.time) };
  return cleanOther(type, e, base, today);
}
// Time eaten (HH:MM, South African time). Defaults to now; cannot be later than now.
const nowSAtime = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Johannesburg", hour: "2-digit", minute: "2-digit", hour12: false });
function eatenTime(t) {
  const now = nowSAtime();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || ""))) return now;
  if (!env("TEST_TODAY")) { const [h, m] = now.split(":").map(Number), lim = Math.min(23 * 60 + 59, h * 60 + m + 10); const [th, tm] = t.split(":").map(Number); if (th * 60 + tm > lim) throw httpErr(400, "The time eaten cannot be later than now."); }
  return t;
}
const isMinorRec = (r) => { const a = Number((r.profile || {}).age); return !!(r.profile || {}).junior || (a > 0 && a < 18); };
function cleanFood(e, base, today) {
  {
    const meal = str(e.meal, 20) || "Snack", qty = Math.min(20, Math.max(0.25, Number(e.qty) || 1)), pic = /^[a-z_]{2,20}$/.test(String(e.pic || "")) ? { pic: e.pic } : {};
    const f = FOOD_BY_ID[e.foodId];
    // Known foods: the standard calorie count is applied here on the server, whatever the app sends.
    if (f && f.unit) {
      const amount = Math.round(Math.min(2000, Math.max(1, Number(e.amount) || f.def || 100)));
      return { ...base, ...pic, meal, foodId: f.id, amount, unit: f.unit, name: `${f.name.replace(/ \(plan[^)]*\)/, "")} (${amount} ${f.unit})`, kcal: Math.round((f.kcal * amount) / 100) };
    }
    if (f) return { ...base, ...pic, meal, foodId: f.id, qty, name: `${f.name} (${qty === 1 ? "" : qty + " × "}${f.serving})`, kcal: Math.round(f.kcal * qty) };
    const kcal = num(e.kcal, 0, 5000);
    if (kcal === null || !str(e.name, 80)) throw httpErr(400, "Please choose a food from the list, or enter a custom food with its calories.");
    // A mixed plate: an estimate, with whether it was on the diet and how much it was.
    if (e.mixed) return { ...base, meal, name: str(e.name, 80), kcal, custom: true, mixed: true, onPlan: ["yes", "partly", "no"].includes(e.onPlan) ? e.onPlan : "partly", portion: ["little", "ok", "much"].includes(e.portion) ? e.portion : "ok" };
    return { ...base, meal, name: str(e.name, 80), kcal, custom: true };
  }
}
function cleanOther(type, e, base, today) {
  if (type === "urges") {
    // Mind game: one temptation faced (urge surfing). kcal is what giving in would have cost (shown as "saved" when won).
    const kinds = { sweets: 250, chips: 200, takeaway: 700, seconds: 300, late: 200, fasthunger: 300, boredom: 200, skipmove: 0 };
    if (!(e.kind in kinds)) throw httpErr(400, "Please choose what is tempting you.");
    const n = (x) => Math.max(1, Math.min(10, Math.round(Number(x) || 5)));
    const pick = (v, list) => (list.includes(v) ? v : null);
    return { ...base, kind: e.kind, before: n(e.before), after: n(e.after), won: !!e.won, kcal: e.won ? kinds[e.kind] : 0, mins: Math.max(0, Math.min(60, Math.round(Number(e.mins) || 0))), tasks: Math.max(0, Math.min(10, Number(e.tasks) || 0)), time: saTime(),
      where: pick(e.where, ["home", "work", "school", "out", "road", "shops"]), trigger: pick(e.trigger, ["stress", "bored", "tired", "saw", "people", "habit", "hungry", "sad", "party"]),
      feel: pick(e.feel, ["proud", "strong", "calm", "control", "surprised", "determined", "okay", "disappointed", "guilty"]), next: pick(e.next, ["water", "walk", "house", "meal", "sleep", "buddy", "snack"]), share: !!e.share, caption: pick(e.caption, CAPTIONS) };
  }
  // v72 Self-Mastery records. Moments, letters and month reflections are private to their owner.
  if (type === "moments") {
    const kinds = ["stress", "motivation", "giveup", "compare", "disappointed", "habit", "think", "other"];
    if (!kinds.includes(e.kind)) throw httpErr(400, "Please choose what you are struggling with.");
    return { ...base, kind: e.kind, feel: str(e.feel, 40), control: str(e.control, 60), choice: str(e.choice, 60), note: str(e.note, 300), breath: !!e.breath, time: saTime() };
  }
  if (type === "letters") {
    const text = str(e.text, 4000); if (!text || text.length < 3) throw httpErr(400, "Write your letter first.");
    const openOn = isDate(e.openOn) ? e.openOn : null; if (!openOn || openOn <= today || openOn > addDaysISO(today, 3660)) throw httpErr(400, "Choose when to open it.");
    return { ...base, openOn, prompt: str(e.prompt, 120), text };
  }
  if (type === "victories") {
    const text = str(e.text, 140); if (!text) throw httpErr(400, "Choose or write your victory.");
    return { ...base, text, kind: str(e.kind, 20), share: !!e.share };
  }
  if (type === "monthrefl") {
    if (!/^\d{4}-\d{2}$/.test(e.month || "")) throw httpErr(400, "Month missing.");
    return { ...base, month: e.month, a1: str(e.a1, 600), a2: str(e.a2, 600), a3: str(e.a3, 600), a4: str(e.a4, 600) };
  }
  if (type === "overeats") return { ...base, time: saTime() }; // v91: "I ate too much" button: the day is recorded as not disciplined with food
  if (type === "struggles") {
    const kinds = ["cravings", "tired", "mood", "time", "motivation", "hungry", "pain", "scale", "other", "better"];
    if (!kinds.includes(e.kind)) throw httpErr(400, "Please choose what is hard.");
    return { ...base, kind: e.kind, note: str(e.note, 200), time: saTime() };
  }
  if (type === "fasts") {
    // A fast: when eating stopped, and (once it is over) when it was broken. Saved on the day it is logged; it can start the evening before.
    const re = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/, now = today + " " + saTime(), start = String(e.start || ""), end = e.end ? String(e.end) : null;
    if (!re.test(start) || (end && !re.test(end))) throw httpErr(400, "Please choose a time.");
    if (start > now || (end && end > now)) throw httpErr(400, "That time is later than now.");
    if (fastMin(now) - fastMin(start) > 48 * 60) throw httpErr(400, "A fast can start at most 2 days ago.");
    if (end && end <= start) throw httpErr(400, "The fast must end after it started.");
    // kind: water fast (water, black coffee, plain tea allowed) or dry fast (nothing at all). purpose: weight loss or religious.
    const purpose = e.purpose === "religious" ? "religious" : "weight", kind = e.kind === "dry" ? "dry" : "water";
    return { ...base, start, end, goal: Math.max(12, Math.min(24, Number(e.goal) || 16)), kind, purpose };
  }
  if (type === "quick") {
    const meal = ["little", "ok", "much", "skip"], counts = Array.from({ length: 16 }, (_, i) => String(i));
    const opts = { food: ["much", "ok", "little"], move: ["yes", "bit", "no"], water: ["lots", "some", "little"], sleep: ["good", "ok", "bad"], mood: ["great", "good", "meh", "sad"],
      breakfast: meal, lunch: meal, dinner: meal, gap: ["yes", "no"], snack: ["little", "ok", "much", "none"],
      off_sweets: counts, off_chocolate: counts, off_chips: counts, off_cooldrink: counts, off_biscuits: counts, off_icecream: counts, off_takeaway: counts };
    e.value = String(e.value);
    if (!opts[e.kind] || !opts[e.kind].includes(e.value)) throw httpErr(400, "Please choose one of the answers.");
    const out = { ...base, kind: e.kind, value: e.value };
    // Meals can carry the foods tapped on the plate picker, and whether the child kept "enough" after being asked.
    if (["breakfast", "lunch", "dinner", "snack"].includes(e.kind) && e.items && typeof e.items === "object") {
      const items = {}; for (const [k, n] of Object.entries(e.items).slice(0, 20)) { const c = Math.round(Number(n)); if (JUNIOR_FOOD[k] && c >= 1 && c <= 12) items[k] = c; }
      if (Object.keys(items).length) out.items = items;
      if (e.kept === true) out.kept = true;
    }
    return out;
  }
  if (type === "routine") {
    const kind = ["vitamin", "meditate", "write"].includes(e.kind) ? e.kind : null;
    if (!kind) throw httpErr(400, "Unknown routine.");
    return { ...base, kind };
  }
  if (type === "measures") {
    const waistCm = num(e.waistCm, 40, 220), hipCm = num(e.hipCm, 40, 250);
    if (!waistCm && !hipCm) throw httpErr(400, "Please enter your waist or hip measurement in cm.");
    return { ...base, waistCm, hipCm, verified: false };
  }
  if (type === "exercises") {
    const kcal = num(e.kcal, 0, 5000), minutes = num(e.minutes, 1, 600);
    if (kcal === null || minutes === null || !str(e.activity, 80)) throw httpErr(400, "Please enter the activity and minutes.");
    return { ...base, activity: str(e.activity, 80), minutes, kcal, distanceKm: num(e.distanceKm, 0, 300) || 0, steps: Math.round(num(e.steps, 0, 100000) || 0) };
  }
  if (type === "steps") { const steps = num(e.steps, 0, 100000); if (steps === null) throw httpErr(400, "Please enter your steps."); return { ...base, steps: Math.round(steps) }; }
  if (type === "weights") { const kg = num(e.kg, 20, 400); if (kg === null) throw httpErr(400, "Please enter a weight between 20 and 400 kg."); return { ...base, kg, verified: false }; }
  if (type === "reflections") {
    const ok = new Set(JOURNAL_CHECKS.map((c) => c[0])), checks = Array.isArray(e.checks) ? [...new Set(e.checks.filter((c) => ok.has(c)))] : [];
    const text = str(e.text, 2000);
    if (!text && !checks.length && !e.mood) throw httpErr(400, "Tap at least one picture, or choose how you feel.");
    return { ...base, text, checks, mood: ["great", "good", "okay", "low", "tough"].includes(e.mood) ? e.mood : null, prompt: str(e.prompt, 200) }; }
  if (type === "sleep") { const hours = num(e.hours, 0, 16); if (hours === null) throw httpErr(400, "Please enter how many hours you slept."); return { ...base, hours: Math.round(hours * 2) / 2, quality: ["great", "good", "okay", "poor"].includes(e.quality) ? e.quality : null }; }
  if (type === "water") { const glasses = num(e.glasses, 0, 30); if (glasses === null) throw httpErr(400, "Please enter the number of glasses."); return { ...base, glasses: Math.round(glasses) }; }
  if (type === "challenges") return { ...base, challengeId: str(e.challengeId, 40) };
  return base; // treats, tasks
}

// ---------- route handlers ----------
async function handleAuth(path, req, body) {
  // List of people for the sign in screen: first name and avatar only.
  if (path === "people") {
    const accounts = (await listAccounts()).filter((a) => a.status !== "suspended").sort((a, b) => a.name.localeCompare(b.name));
    return json({ people: accounts.map((a) => ({ id: a.id, name: a.name.split(" ")[0], avatar: a.avatar })), hasAdmin: accounts.some((a) => a.role === "admin") });
  }
  if (path === "register") {
    const name = str(body.name, 40);
    if (name.length < 2) throw httpErr(400, "Please enter your name.");
    if (!AVATARS[body.avatar]) throw httpErr(400, "Please choose your avatar.");
    if (!body.consent?.rules || !body.consent?.privacy || !body.consent?.health) throw httpErr(400, "Please accept the challenge rules and the privacy policy.");
    checkPin(body.pin);
    await rateLimit("reg:" + clientIp(req), 10, 60);
    const accounts = await listAccounts();
    if (accounts.some((a) => a.name.toLowerCase() === name.toLowerCase())) throw httpErr(409, "Someone with this name has already joined. Add your surname to tell you apart.");
    const config = await getConfig();
    const isFirst = accounts.length === 0; // the first person to join becomes the administrator
    const first = name.split(/\s+/)[0].toLowerCase();
    const suggested = Object.keys(SEED).find((k) => k === first && !accounts.some((a) => a.memberId === k)) || null;
    const salt = rid(16);
    const acct = {
      id: rid(9), name, mobile: str(body.mobile, 20), avatar: body.avatar, role: isFirst ? "admin" : "participant",
      status: isFirst || config.autoApprove ? "active" : "pending", group: "", memberId: null, suggestedMember: suggested,
      pinSalt: salt, pinHash: hashPin(body.pin, salt), failedPins: 0, lockedUntil: 0, tokenVersion: 0, created: new Date().toISOString(),
      consent: { rules: true, privacy: true, health: true, at: new Date().toISOString() },
    };
    if (acct.status === "active") { acct.memberId = suggested || acct.id; await markJoined(acct.memberId); }
    await saveAccount(acct);
    await audit(acct, isFirst ? "registered as administrator" : "registered", { target: acct.name, detail: acct.status });
    return json({ ok: true, session: newSession(acct), status: acct.status });
  }
  if (path === "pin") {
    const acct = await getAccount(str(body.accountId, 20));
    if (!acct) throw httpErr(400, "Please choose your name.");
    if (acct.status === "suspended") throw httpErr(403, "Your account is suspended. Please contact the administrator.");
    const cfg = (await getConfig()).pin;
    if (acct.lockedUntil > Date.now()) throw httpErr(423, `Too many wrong PINs. Try again in ${Math.ceil((acct.lockedUntil - Date.now()) / 60000)} minutes, or ask the administrator to reset your PIN.`);
    if (!pinMatches(acct, body.pin)) {
      acct.failedPins = (acct.failedPins || 0) + 1;
      let msg;
      if (acct.failedPins >= cfg.maxAttempts) { acct.lockedUntil = Date.now() + cfg.lockMinutes * 60000; acct.failedPins = 0; msg = `Too many wrong PINs. Locked for ${cfg.lockMinutes} minutes.`; await audit(acct, "pin temporarily locked"); }
      else { const left = cfg.maxAttempts - acct.failedPins; msg = `Wrong PIN. ${left} attempt${left === 1 ? "" : "s"} left.`; }
      await saveAccount(acct);
      throw httpErr(401, msg);
    }
    acct.failedPins = 0; acct.lockedUntil = 0;
    await saveAccount(acct); await audit(acct, "signed in");
    return json({ ok: true, session: newSession(acct), status: acct.status });
  }
  if (path === "change-pin") {
    const acct = await requireSession(req);
    if (!pinMatches(acct, body.currentPin)) throw httpErr(400, "Your current PIN is not correct.");
    checkPin(body.pin);
    acct.pinSalt = rid(16); acct.pinHash = hashPin(body.pin, acct.pinSalt);
    await saveAccount(acct); await audit(acct, "changed pin");
    return json({ ok: true });
  }
  if (path === "avatar") {
    const acct = await requireSession(req);
    if (!AVATARS[body.avatar]) throw httpErr(400, "Unknown avatar.");
    acct.avatar = body.avatar; await saveAccount(acct); await audit(acct, "changed avatar", { detail: body.avatar });
    return json(await buildState(acct, { adminView: false }));
  }
  throw httpErr(404, "Not found");
}

async function handleData(req, body) {
  const acct = await requireSession(req);
  if (acct.status !== "active" || !acct.memberId) throw httpErr(403, "Your registration is waiting for the administrator's approval.");
  const [settings, config, challenges] = [await getSettings(), await getConfig(), (await getJ("_challenges")) || []];
  const today = todaySA();
  const r = await getRecord(acct.memberId);
  if (body.action === "retime") {
    // v87: the time of a meal was changed after logging: move today's foods of that meal to the new time.
    const meal = str(body.meal, 20), time = eatenTime(body.time); let n = 0;
    if (!meal) throw httpErr(400, "Meal missing.");
    for (const f of r.foods) if (f.date === today && f.meal === meal && f.time !== time) { f.time = time; n++; }
    if (n) await saveRecord(acct.memberId, r);
    return json({ ...(await buildState(acct)), retimed: n });
  }
  if (body.action === "bookconsent") {
    if (isMinorRec(r)) throw httpErr(400, "Reflections of under 18s are never used for the book.");
    r.profile = { ...r.profile, bookConsent: body.on ? today : null };
    await saveRecord(acct.memberId, r);
    return json(await buildState(acct));
  }
  if (body.action === "profile") {
    const p = body.profile || {};
    r.profile = {
      // A blank box never wipes what is already saved (age, height, goal).
      ...r.profile, sex: p.sex === "m" ? "m" : "f", age: num(p.age, 5, 110) ?? r.profile.age ?? null, heightCm: num(p.heightCm, 90, 230) ?? r.profile.heightCm ?? null, goalWeight: num(p.goalWeight, 20, 400) ?? r.profile.goalWeight ?? null,
      activity: [1.2, 1.375, 1.55, 1.725].includes(Number(p.activity)) ? Number(p.activity) : 1.375,
      rate: [0.12, 0.25, 0.5, 0.75].includes(Number(p.rate)) ? Number(p.rate) : 0.5, kidPlan: p.kidPlan === "habits" ? "habits" : "controlled",
    };
    if (!r.profile.startWeight && num(p.startWeight, 20, 400)) r.profile.startWeight = num(p.startWeight, 20, 400); // only the first time
    for (const k of ABOUT_KEYS) if (k in p) r.profile[k] = str(p[k], 200);
    // "What can I lose?" commitment: the choices and the weekly loss they add up to.
    if ("commit" in p) {
      const c = p.commit || null;
      const old = r.profile.commit, same = old && c && ["diet", "exMin", "exKind", "sleep", "fast"].every((k) => String(old[k] ?? "") === String(c[k] ?? ""));
      if (same) { /* re-saved with the profile: keep the original commitment date and starting weight */ }
      else r.profile.commit = c ? { diet: Math.max(0, Math.min(1000, Number(c.diet) || 0)), exMin: Math.max(0, Math.min(600, Number(c.exMin) || 0)), exKind: str(c.exKind, 20), sleep: Math.max(5, Math.min(10, Number(c.sleep) || 7)), fast: FAST_PLANS[c.fast] ? c.fast : "", weekly: Math.max(0, Math.min(1.5, Number(c.weekly) || 0)), date: today, startKg: Number(c.startKg) || null } : null;
    }
    // Intermittent fasting plan: adults only (not advised for children and teenagers).
    // Fasting plan: the same plans for everyone (under 18s are monitored by the administrator and their parents).
    if ("fastPlan" in p) r.profile.fastPlan = FAST_PLANS[p.fastPlan] ? p.fastPlan : "";
  } else if (body.action === "add" && TYPES.includes(body.type)) {
    const e = cleanEntry(body.type, body.entry, today);
    if (body.type === "routine") r.routine = (r.routine || []).filter((x) => !(x.date === e.date && x.kind === e.kind));
    if (body.type === "overeats") r.overeats = (r.overeats || []).filter((x) => x.date !== today);
    if (body.type === "struggles" && e.kind !== "better") {
      // Tell the administrator (and the parents of an under 18) so someone can reach out.
      const LBL = { cravings: "cravings", tired: "tiredness", mood: "low mood or stress", time: "no time", motivation: "motivation", hungry: "hunger", pain: "pain or injury", scale: "the scale not moving", other: "something else" };
      try {
        const accounts = await listAccounts(), cfg = await getConfig(), first = acct.name.split(" ")[0], targets = accounts.filter((a) => a.role === "admin").map((a) => a.id);
        if ((r.profile.age && r.profile.age < 18) || (!r.profile.age && r.profile.junior)) for (const [pid, kids] of Object.entries(childrenByParent(cfg, accounts))) if (kids.includes(acct.memberId)) { const pa = accounts.find((a) => a.memberId === pid); if (pa) targets.push(pa.id); }
        for (const id of [...new Set(targets)]) { if (id === acct.id) continue; const rec = await getJ("push/" + id); if (rec && rec.subs && rec.subs.length && { ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.alerts !== false) await sendPush(id, rec, { title: `💛 ${first} is struggling`, body: `${LBL[e.kind]}${e.note ? ": " + e.note.slice(0, 60) : ""}`, url: "/#admin" }); }
      } catch (err) { console.log("struggle push failed", err.message); }
    }
    if (body.type === "fasts") {
      // Ending or correcting a fast replaces it (even if it was started yesterday); only one fast can be running.
      const old = (r.fasts || []).find((x) => x.id === e.id);
      if (old && old.end && old.date !== today) throw httpErr(400, "Past fasts are locked.");
      r.fasts = (r.fasts || []).filter((x) => x.id !== e.id);
      if (!e.end && r.fasts.some((x) => !x.end)) throw httpErr(400, "You already have a fast running.");
      // Under 18s fast with the same rules as adults; their parents are told when a fast starts, so they can monitor it.
      const minor = (r.profile.age && r.profile.age < 18) || (!r.profile.age && r.profile.junior);
      if (minor && !e.end && !old) try {
        const accounts = await listAccounts(), cfg = await getConfig();
        for (const [pid, kids] of Object.entries(childrenByParent(cfg, accounts))) if (kids.includes(acct.memberId)) { const pa = accounts.find((a) => a.memberId === pid), rec = pa && (await getJ("push/" + pa.id)); if (rec && rec.subs && rec.subs.length) await sendPush(pa.id, rec, { title: `⏳ ${acct.name.split(" ")[0]}: ${e.goal} h ${e.kind === "dry" ? "DRY fast" : "water fast"}`, body: `Ends ${new Date((fastMin(e.start) + e.goal * 60) * 60000).toISOString().slice(11, 16)}${e.kind === "dry" ? " · no water" : ""}`, url: "/" }); }
      } catch (err) { console.log("parent fast push failed", err.message); }
    }
    if (body.type === "monthrefl") r.monthrefl = (r.monthrefl || []).filter((x) => x.month !== e.month);
    if (body.type === "quick") r.quick = (r.quick || []).filter((x) => !(x.date === e.date && x.kind === e.kind)); // one answer per habit per day; tapping again changes it
    // Honesty rule: entries can only be made for today (South African time). No back dating, no future dates.
    if (e.date !== today) throw httpErr(400, "You can only log things for today. Missed days cannot be filled in afterwards.");
    if (body.type === "treats") {
      const eng = makeEngine({ settings: () => settings, config: () => config, today: () => today });
      if (eng.treats(r).left < 1) throw httpErr(400, "You have no treat tokens left.");
    }
    if (body.type === "challenges") {
      const def = challenges.find((c) => c.id === e.challengeId);
      if (!def || e.date < def.start || e.date > def.end) throw httpErr(400, "That challenge is not open.");
    }
    if (body.type === "weights" && r.weights.some((w) => w.date === e.date && w.verified)) throw httpErr(400, "The administrator has already recorded your official weight for this day.");
    if (["weights", "treats", "tasks", "water", "reflections", "sleep", "steps", "checkins"].includes(body.type)) r[body.type] = r[body.type].filter((w) => w.date !== e.date);
    if (body.type === "challenges") r.challenges = r.challenges.filter((x) => !(x.date === e.date && x.challengeId === e.challengeId));
    r[body.type].push(e);
    r[body.type] = r[body.type].slice(-5000);
  } else if (body.action === "feedback") {
    const fb = (await getJ("_feedback")) || [];
    const x = { id: rid(6), memberId: acct.memberId, accountId: acct.id, name: acct.name, area: FEEDBACK_AREAS.includes(body.area) ? body.area : "Other", message: str(body.message, 800), date: today, time: saTime(), status: "new", reply: "" };
    if (x.message.length < 3) throw httpErr(400, "Please write your idea or feedback.");
    if (fb.filter((f) => f.memberId === acct.memberId && f.date === today).length >= 5) throw httpErr(429, "Thank you! You have sent 5 today; please send more tomorrow.");
    fb.push(x); await setJ("_feedback", fb.slice(-500));
    // Let the administrator know on their phone.
    try {
      for (const ad of (await listAccounts()).filter((y) => y.role === "admin")) {
        const rec = await getJ("push/" + ad.id); if (!rec || !rec.subs || !rec.subs.length) continue;
        if ({ ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages === false) continue;
        await sendPush(ad.id, rec, { title: "💡 Feedback from " + acct.name.split(" ")[0], body: `${x.area}: ${x.message.slice(0, 120)}`, url: "/#admin" });
      }
    } catch (e) { console.log("feedback push failed", e.message); }
    return json(await buildState(acct));
  } else if (body.action === "postStory") {
    // Post (or take down) one of my mind game stories on the "Master your mind" board.
    const x = (r.urges || []).find((u) => u.id === str(body.id, 40)); if (!x) throw httpErr(404, "Story not found.");
    x.share = body.post !== false; if (CAPTIONS.includes(body.caption)) x.caption = body.caption;
    await saveRecord(acct.memberId, r); return json(await buildState(acct));
  } else if (body.action === "medok") {
    // A parent confirms they gave (or saw) a medicine their child logged. Clears that day's medicine flag.
    const child = str(body.child, 40), d = isDate(body.date) ? body.date : null, key = str(body.key, 30), accounts = await listAccounts(), config = await getConfig();
    if (!child || !d || !JUNIOR_FOOD[key] || !((childrenByParent(config, accounts)[acct.memberId] || []).includes(child))) throw httpErr(403, "Only a linked parent can confirm this.");
    const cr = await getRecord(child); cr.medok = (cr.medok || []).filter((x) => !(x.date === d && x.key === key)); if (body.ok !== false) cr.medok.push({ date: d, key, by: acct.memberId }); cr.medok = cr.medok.slice(-200);
    await saveRecord(child, cr); return json(await buildState(acct));
  } else if (body.action === "usage") {
    // Which parts of the app people open (counts only, once a day from each phone). Shown to the administrator to decide what to keep.
    const u = (await getJ("_usage")) || {}, day = u[today] || (u[today] = {}), counts = body.counts && typeof body.counts === "object" ? body.counts : {};
    for (const [k, n] of Object.entries(counts).slice(0, 60)) { const kk = str(k, 30); if (!/^[a-z0-9_-]+$/.test(kk)) continue; const c = Math.max(0, Math.min(500, Math.round(Number(n) || 0))); if (!c) continue; const x = day[kk] || (day[kk] = { n: 0, who: [] }); x.n += c; if (!x.who.includes(acct.memberId)) x.who.push(acct.memberId); }
    for (const k of Object.keys(u)) if (k < addDays(today, -60)) delete u[k]; await setJ("_usage", u); return json({ ok: true });
  } else if (body.action === "vcheer") {
    // React to a story on the "Master your mind" board (one reaction each).
    const id = str(body.id, 40), to = str(body.to, 40), vc = (await getJ("_vcheers")) || [], emoji = MIND_REACTS.includes(body.emoji) ? body.emoji : "👏🏾";
    if (!id || !to || to === acct.memberId) throw httpErr(400, "Choose a story to cheer.");
    if (!vc.some((c) => c.id === id && c.from === acct.memberId)) {
      vc.push({ id, from: acct.memberId, to, date: today, emoji }); await setJ("_vcheers", vc.slice(-5000));
      try { const tAcct = (await listAccounts()).find((a) => a.memberId === to), rec = tAcct && (await getJ("push/" + tAcct.id)); if (rec && rec.subs && rec.subs.length && { ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages !== false) await sendPush(tAcct.id, rec, { title: "👏🏾 Someone cheered your victory", body: `${acct.name.split(" ")[0]} cheered you for beating a craving. Keep going!`, url: "/#story" }); } catch {}
    }
    return json(await buildState(acct));
  } else if (body.action === "cheer") {
    const to = str(body.to, 40), cheers = (await getJ("_cheers")) || [];
    if (!to || to === acct.memberId) throw httpErr(400, "Choose someone to cheer.");
    if (cheers.some((c) => c.from === acct.memberId && c.to === to && c.date === today)) throw httpErr(400, "You already cheered them today.");
    cheers.push({ from: acct.memberId, to, date: today, emoji: ["👏🏾", "💪🏾", "🔥", "🌟"].includes(body.emoji) ? body.emoji : "👏🏾", at: new Date().toISOString() });
    await setJ("_cheers", cheers.slice(-3000));
    return json(await buildState(acct));
  } else if (body.action === "syncCode") {
    // Personal code for the iPhone step sync shortcut. Only a hash is stored; the code is shown once.
    const code = rid(9); acct.syncHash = sha(code); await saveAccount(acct);
    return json({ ...(await buildState(acct)), syncCode: code });
  } else if (body.action === "addMany" && body.type === "foods" && Array.isArray(body.entries) && body.entries.length && body.entries.length <= 30) {
    // One tap plan meal: the protein and its vegetables are saved together.
    const label = str(body.planLabel, 60);
    const list = body.entries.map((x) => ({ ...cleanEntry("foods", x, today), ...(label ? { planLabel: label } : {}) }));
    if (list.some((e) => e.date !== today)) throw httpErr(400, "You can only log things for today. Missed days cannot be filled in afterwards.");
    r.foods.push(...list); r.foods = r.foods.slice(-5000);
  } else if (body.action === "delete" && TYPES.includes(body.type)) {
    const target = r[body.type].find((e) => e.id === body.id);
    if (target && target.date !== today) throw httpErr(400, "Only today's entries can be removed. Past days are locked.");
    r[body.type] = r[body.type].filter((e) => e.id !== body.id || (body.type === "weights" && e.verified));
  } else throw httpErr(400, "Unknown action.");
  await saveRecord(acct.memberId, r);
  return json(await buildState(acct));
}

async function handleAdmin(req, body) {
  const admin = await requireSession(req, { admin: true });
  const a = body.action;
  const log = (action, detail) => audit(admin, action, detail);
  const acctFor = async (id) => { const x = await getAccount(id); if (!x) throw httpErr(404, "Participant not found."); return x; };
  const list = async (key) => (await getJ(key)) || [];
  if (a === "backup") {
    // Full copy of the challenge data (accounts with hashed PINs, records, settings, awards, audit log).
    const { blobs } = await db().list();
    const data = {};
    for (const b of blobs) if (!b.key.startsWith("rl/") && !b.key.startsWith("code/")) data[b.key] = await getJ(b.key);
    await log("downloaded a full backup");
    return json({ app: "stoic-by-choice", version: 1, created: new Date().toISOString(), data });
  }
  if (a === "restore") {
    const d = body.backup;
    if (!d || d.app !== "stoic-by-choice" || typeof d.data !== "object") throw httpErr(400, "That file is not a Stoic by Choice backup.");
    let n = 0;
    for (const [k, v] of Object.entries(d.data)) {
      if (!/^(acct\/|member\/|_)/.test(k) && !/^[a-z]+$/.test(k)) continue;
      if (k === "_audit") continue;
      await setJ(k, v); n++;
    }
    await log("restored a backup", { detail: `${n} items from ${d.created}` });
  } else if (a === "buddies") {
    const pairs = Array.isArray(body.pairs) ? body.pairs : [], map = {};
    for (const [x, y] of pairs) { if (x && y && x !== y) { map[x] = y; map[y] = x; } }
    const cur = (await getJ("_config")) || {}; cur.buddies = map; await setJ("_config", cur);
    await log("set buddy pairs", { detail: `${Object.keys(map).length / 2} pairs` });
  } else if (a === "backups") {
    const { blobs } = await db().list({ prefix: "backup/" });
    return json({ ...(await buildState(admin, { adminView: true })), backups: blobs.map((b) => b.key.slice(7)).sort().reverse() });
  } else if (a === "restoreSnapshot") {
    const snap = await getJ("backup/" + str(body.date, 10));
    if (!snap || !snap.data) throw httpErr(404, "That daily backup was not found.");
    let n = 0; for (const [k, v] of Object.entries(snap.data)) { if (k === "_audit" || !/^(acct\/|member\/|_)/.test(k)) continue; await setJ(k, v); n++; }
    await log("restored a daily backup", { detail: `${n} items from ${body.date}` });
  } else if (a === "view") { await log("viewed admin centre and health data"); return json(await buildState(admin, { adminView: true })); }
  else if (a === "approve") {
    const x = await acctFor(body.accountId);
    const accounts = await listAccounts();
    let mid = body.memberId === "new" || !body.memberId ? x.id : String(body.memberId);
    if (accounts.some((o) => o.id !== x.id && o.memberId === mid)) throw httpErr(400, "That record is already linked to someone else.");
    x.status = "active"; x.memberId = mid; await saveAccount(x);
    await markJoined(mid);
    await log("approved participant", { target: x.name, detail: "record " + mid });
  } else if (a === "suspend" || a === "reactivate") {
    const x = await acctFor(body.accountId);
    if (x.id === admin.id) throw httpErr(400, "You cannot suspend yourself.");
    x.status = a === "suspend" ? "suspended" : x.memberId ? "active" : "pending"; x.tokenVersion = (x.tokenVersion || 0) + 1; await saveAccount(x);
    await log(a === "suspend" ? "suspended participant" : "reactivated participant", { target: x.name });
  } else if (a === "group") {
    const x = await acctFor(body.accountId); x.group = str(body.group, 40); await saveAccount(x); await log("assigned group", { target: x.name, detail: x.group });
  } else if (a === "unlock") {
    const x = await acctFor(body.accountId); x.failedPins = 0; x.lockedUntil = 0; await saveAccount(x); await log("unlocked pin", { target: x.name });
  } else if (a === "resetPin") {
    const x = await acctFor(body.accountId); checkPin(String(body.pin || ""));
    x.pinSalt = rid(16); x.pinHash = hashPin(String(body.pin), x.pinSalt); x.failedPins = 0; x.lockedUntil = 0; x.tokenVersion = (x.tokenVersion || 0) + 1;
    await saveAccount(x); await log("reset pin", { target: x.name });
  } else if (a === "makeAdmin" || a === "removeAdmin") {
    const x = await acctFor(body.accountId); if (x.id === admin.id) throw httpErr(400, "You cannot change your own role.");
    x.role = a === "makeAdmin" ? "admin" : "participant"; x.tokenVersion = (x.tokenVersion || 0) + 1; await saveAccount(x); await log(a === "makeAdmin" ? "granted admin role" : "removed admin role", { target: x.name });
  } else if (a === "deleteAccount") {
    const x = await acctFor(body.accountId); if (x.id === admin.id) throw httpErr(400, "You cannot delete yourself.");
    await db().delete("acct/" + x.id);
    if (body.deleteData && x.memberId) await saveRecord(x.memberId, normRecord({}));
    await log("deleted participant (POPIA request)", { target: x.name, detail: body.deleteData ? "account and data" : "account only" });
  } else if (a === "config") {
    const c = body.config || {}, cur = await getConfig(), P = {};
    for (const k of Object.keys(DEFAULT_CONFIG.points)) P[k] = num(c.points?.[k] ?? cur.points[k], -100, 1000);
    const next = {
      points: P, pointsVersion: POINTS_VERSION, treat: { minutes: num(c.treat?.minutes ?? cur.treat.minutes, 30, 1000), kcal: num(c.treat?.kcal ?? cur.treat.kcal, 0, 1000) },
      pin: { maxAttempts: num(c.pin?.maxAttempts ?? cur.pin.maxAttempts, 3, 10), lockMinutes: num(c.pin?.lockMinutes ?? cur.pin.lockMinutes, 1, 1440), hardLockAfter: num(c.pin?.hardLockAfter ?? cur.pin.hardLockAfter, 5, 50) },
      water: { target: num(c.water?.target ?? cur.water?.target ?? 8, 1, 20) },
      sleep: { target: num(c.sleep?.target ?? cur.sleep?.target ?? 7, 4, 12) },
      steps: { goal: num(c.steps?.goal ?? cur.steps?.goal ?? 7500, 1000, 30000) },
      finale: cur.finale,
      prizes: { bl: num(c.prizes?.bl ?? cur.prizes?.bl ?? 10000, 0, 1000000), effort: num(c.prizes?.effort ?? cur.prizes?.effort ?? 2000, 0, 1000000) },
      mastery: (() => { const m = c.mastery || cur.mastery || {}, L = Array.isArray(m.levels) ? m.levels.map((x) => num(x, 0, 1000000)) : null, ok = L && L.length === 7 && L[0] === 0 && L.every((x, i) => i === 0 || x > L[i - 1]);
        const F = {}; for (const k of ["me", "bank", "letters", "pillars", "weekly", "monthly", "nsv", "passport"]) F[k] = (m.features || {})[k] !== false; return { levels: ok ? L : [0, 100, 250, 500, 1000, 2500, 5000], features: F }; })(),
      autoApprove: !!(c.autoApprove ?? cur.autoApprove), rulesText: str(c.rulesText ?? cur.rulesText, 4000), privacyText: str(c.privacyText ?? cur.privacyText, 6000),
    };
    // Keep everything else saved in the config (buddies, parent links, monthly award results).
    await setJ("_config", { ...((await getJ("_config")) || {}), ...next }); await log("changed settings and scoring", { detail: JSON.stringify(next.points) });
  } else if (a === "finale") {
    const cur = await getConfig();
    if (body.reveal) { cur.finale = { ...cur.finale, revealed: true }; await setJ("_config", cur); await log("revealed the Grand Finale results"); }
    else if (body.hide) { cur.finale = { ...cur.finale, revealed: false }; await setJ("_config", cur); await log("sealed the Grand Finale results again"); }
    else {
      const at = str(body.revealAt, 40);
      if (at && Number.isNaN(Date.parse(at))) throw httpErr(400, "Please choose a valid date and time.");
      cur.finale = { ...cur.finale, revealAt: at || null }; await setJ("_config", cur); await log("set the Grand Finale reveal time", { detail: at || "default" });
    }
  } else if (a === "settings") {
    if (!isDate(body.start) || !isDate(body.end) || body.end <= body.start) throw httpErr(400, "The end date must be after the start date.");
    await setJ("_settings", { start: body.start, end: body.end, title: DEFAULT_SETTINGS.title }); await log("changed challenge dates", { detail: body.start + " to " + body.end });
  } else if (a === "challenge") {
    const l = await list("_challenges");
    if (body.remove) { await setJ("_challenges", l.filter((c) => c.id !== body.remove)); await log("removed challenge", { detail: body.remove }); }
    else {
      const c = { id: rid(6), title: str(body.title, 80), description: str(body.description, 300), type: ["daily", "weekly", "monthly"].includes(body.type) ? body.type : "daily", start: body.start, end: body.end, points: num(body.points, 0, 500) || 0 };
      if (!c.title || !isDate(c.start) || !isDate(c.end) || c.end < c.start) throw httpErr(400, "Please give the challenge a title and valid dates.");
      l.push(c); await setJ("_challenges", l); await log("created challenge", { detail: `${c.title} (${c.type}, ${c.points} pts)` });
    }
  } else if (a === "adjust") {
    const l = await list("_adjustments");
    if (body.remove) { await setJ("_adjustments", l.filter((x) => x.id !== body.remove)); await log("removed point adjustment", { detail: body.remove }); }
    else {
      const x = { id: rid(6), memberId: str(body.memberId, 40), points: num(body.points, -1000, 1000), reason: str(body.reason, 200), date: isDate(body.date) ? body.date : todaySA(), by: admin.name };
      if (!x.memberId || !x.points || !x.reason) throw httpErr(400, "Choose a participant, the points and a reason.");
      l.push(x); await setJ("_adjustments", l); await log("adjusted points", { target: x.memberId, detail: `${x.points} pts: ${x.reason}` });
    }
  } else if (a === "award") {
    const l = await list("_manualAwards");
    if (body.remove) { await setJ("_manualAwards", l.filter((x) => x.id !== body.remove)); await log("revoked medal", { detail: body.remove }); }
    else {
      const x = { id: rid(6), memberId: str(body.memberId, 40), award: str(body.award, 40), note: str(body.note, 200), date: todaySA() };
      if (!x.memberId || !x.award) throw httpErr(400, "Choose a participant and an award.");
      l.push(x); await setJ("_manualAwards", l); await log("issued medal", { target: x.memberId, detail: x.award });
    }
  } else if (a === "parents") {
    const config = await getConfig(), links = {};
    for (const [c, ps] of Object.entries(body.parents || {})) { const cc = str(c, 40); if (!cc) continue; links[cc] = [...new Set((Array.isArray(ps) ? ps : []).map((x) => str(x, 40).toLowerCase()).filter(Boolean))].slice(0, 4); }
    config.parents = links; await setJ("_config", { ...((await getJ("_config")) || {}), parents: links }); await log("updated parent links");
  } else if (a === "feedback") {
    const fb = await list("_feedback"), x = fb.find((f) => f.id === body.id);
    if (!x) throw httpErr(404, "Feedback not found.");
    if (body.remove) { await setJ("_feedback", fb.filter((f) => f.id !== body.id)); await log("removed feedback"); }
    else {
      if (["new", "seen", "planned", "done", "not now"].includes(body.status)) x.status = body.status;
      const reply = str(body.reply, 600);
      if (reply) {
        x.reply = reply; if (x.status === "new") x.status = "seen";
        // The reply also goes to the person's inbox.
        const l = await list("_announcements");
        l.push({ id: rid(6), title: "Reply to your feedback", message: `You wrote (${x.area}): "${x.message.slice(0, 160)}"\n\n${reply}`, to: x.memberId, until: null, date: todaySA(), time: saTime(), by: admin.name });
        await setJ("_announcements", l.slice(-200));
        try { const rec = await getJ("push/" + x.accountId); if (rec && rec.subs && rec.subs.length && { ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages !== false) await sendPush(x.accountId, rec, { title: "📣 Reply to your feedback", body: reply.slice(0, 140), url: "/#inbox" }); } catch (e) { console.log("reply push failed", e.message); }
      }
      await setJ("_feedback", fb); await log("updated feedback", { target: x.memberId, detail: `${x.status}${reply ? " + reply" : ""}` });
    }
  } else if (a === "mismatchok") {
    // Administrator: after checking (illness, medicine, a known reason), clear a "weight does not match the logs" result for one weigh in.
    const id = str(body.memberId, 40), d = isDate(body.date) ? body.date : null; if (!id || !d) throw httpErr(400, "Choose a person and a weigh in.");
    const r = await getRecord(id); r.mismatchOk = (r.mismatchOk || []).filter((x) => x !== d); if (body.ok !== false) r.mismatchOk.push(d); await saveRecord(id, r); await log(body.ok !== false ? "cleared weight check" : "restored weight check", { detail: `${id} ${d}` });
  } else if (a === "festive") {
    const cur = (await getJ("_config")) || {}; if (body.reset) { delete cur.festiveResult; await setJ("_config", cur); await log("reset festive result"); }
    else { const [st, cf] = [await getSettings(), await getConfig()], tdy = todaySA(), engine = makeEngine({ settings: () => st, config: () => cf, today: () => tdy, challengeDefs: () => [], adjustments: () => [] }); await announceFestive(engine, tdy, saTime()); await log("announced festive result"); }
  } else if (a === "announce") {
    const l = await list("_announcements");
    if (body.remove) { await setJ("_announcements", l.filter((x) => x.id !== body.remove)); await log("removed announcement"); }
    else {
      const x = { id: rid(6), title: str(body.title, 80), message: str(body.message, 600), to: str(body.to, 40) || "all", until: isDate(body.until) ? body.until : null, date: todaySA(), time: saTime(), by: admin.name };
      if (!x.message) throw httpErr(400, "Please write a message.");
      l.push(x); await setJ("_announcements", l.slice(-200)); await log("sent announcement", { detail: `${x.to}: ${x.title}` });
      // Phone notification to everyone it was sent to (if they turned reminders on and kept "Messages" ticked).
      try {
        const { blobs } = await db().list({ prefix: "push/" });
        for (const b of blobs) {
          const rec = await getJ(b.key); if (!rec || !rec.subs || !rec.subs.length) continue;
          if (x.to !== "all" && rec.memberId !== x.to) continue;
          if ({ ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages === false) continue;
          await sendPush(b.key.slice(5), rec, { title: "📣 " + (x.title || "New message from Dr Benadette"), body: x.message.slice(0, 120) + " · Dr Benadette Aineamani, Stoic Teacher", url: "/#inbox" });
        }
      } catch (e) { console.log("announce push failed", e.message); }
    }
  } else if (a === "weights") {
    const date = body.date === "start" ? null : body.date;
    if (date && (!isDate(date) || date > todaySA())) throw httpErr(400, "Please choose a valid weigh in date.");
    let n = 0;
    for (const e of body.entries || []) {
      const kg = num(e.kg, 20, 400); if (!kg || !e.memberId) continue;
      const r = await getRecord(e.memberId);
      if (!date) { r.profile.startWeight = kg; r.weights = r.weights.filter((w) => w.date !== "2026-11-14"); r.weights.push({ id: "start-2026-11-14", date: "2026-11-14", kg, verified: true }); }
      else {
        // A weight saved for a past weigh in is a catch up: it counts for that weigh in, and the day it was taken is kept.
        r.weights = r.weights.filter((w) => w.date !== date); r.weights.push({ id: rid(6), date, kg, verified: true, ...(date < todaySA() ? { late: todaySA() } : {}) });
        const waistCm = num(e.waistCm, 40, 220), hipCm = num(e.hipCm, 40, 250);
        if (waistCm || hipCm) { r.measures = (r.measures || []).filter((m) => !(m.date === date && m.verified)); r.measures.push({ id: rid(6), date, waistCm, hipCm, verified: true }); }
      }
      await saveRecord(e.memberId, r); n++;
    }
    await log("recorded group weigh in", { detail: `${n} weights for ${date || "starting weights"}` });
  } else if (a === "profile") {
    const r = await getRecord(str(body.memberId, 40)), p = body.profile || {};
    for (const k of ["startWeight", "goalWeight", "beforeWeight"]) if (k in p) r.profile[k] = num(p[k], 10, 400);
    if ("heightCm" in p) r.profile.heightCm = num(p.heightCm, 90, 230);
    if ("age" in p) r.profile.age = num(p.age, 5, 100);
    if ("junior" in p) r.profile.junior = !!p.junior;
    if ("sex" in p) r.profile.sex = p.sex === "m" ? "m" : "f";
    for (const k of [...ABOUT_KEYS, "adminNote"]) if (k in p) r.profile[k] = str(p[k], k === "adminNote" ? 500 : 200);
    if (p.waistCm || p.hipCm) { const t = todaySA(); r.measures = (r.measures || []).filter((m) => !(m.date === t && m.verified)); r.measures.push({ id: rid(6), date: t, waistCm: num(p.waistCm, 40, 220), hipCm: num(p.hipCm, 40, 250), verified: true }); }
    await saveRecord(str(body.memberId, 40), r); await log("corrected participant record", { target: body.memberId, detail: JSON.stringify(p) });
  } else throw httpErr(400, "Unknown admin action.");
  return json(await buildState(admin, { adminView: true }));
}

// ---------- reminders (web push) ----------
// The keys for signing notifications are made once and kept in the private store, so no extra setup is needed.
// How the administrator's messages are signed in everyone's inbox.
const SENDER_SIGNATURE = "Dr Benadette Aineamani, Stoic Teacher";
// Parents who get their children's habit flags (child record → parent records). "ali" is matched by first name once Ali joins.
const DEFAULT_PARENTS = { judith: ["benadette"], patrick: ["benadette"], kgotso: ["thandi", "thabo"], limi: ["ali"], lichume: ["ali"], lihlumelo: ["ali"] };
const parentLinks = (config) => ({ ...DEFAULT_PARENTS, ...(config.parents || {}) });
/** Resolves a parent key to the record id of a linked, active account (by record id, or by first name for parents who join later). */
function resolveParent(key, accounts) {
  const act = accounts.filter((a) => a.status === "active" && a.memberId);
  const hit = act.find((a) => a.memberId === key) || act.find((a) => a.name.split(" ")[0].toLowerCase() === key);
  return hit ? hit.memberId : null;
}
/** One child's habits for one day, as the app logged them: what needs a parent's attention, and what went well. */
function childDay(engine, r, d, partial = false) {
  const flags = [], good = [], e = engine.eating(r, d), st = engine.dayStatus(r, d), first = (r.profile.name || "").split(" ")[0];
  if (!st.any && partial) return { name: first, date: d, flags: [], good, none: true, note: "Nothing logged yet today" };
  if (!st.any) return { name: first, date: d, flags: [{ label: "Nothing logged", how: "No food, water, movement or sleep was recorded" }], good, none: true };
  if (partial) { if (e.meals) good.push(`${e.meals} meal${e.meals === 1 ? "" : "s"} so far`); }
  else if (e.meals < 3) flags.push({ label: e.meals ? `Only ${e.meals} of 3 meals logged` : "No meals logged", how: "Growing children need 3 meals; check they are not skipping" });
  else good.push("3 meals");
  if (e.tooLittle && !partial) flags.push({ label: "Ate too little", how: `${Math.round(e.kcal)} kcal logged, below ${e.minKcal} kcal: too little for a growing child` });
  for (const f of e.flags) flags.push({ label: f.label, how: f.how });
  { const all = {}; for (const q of (r.quick || []).filter((x) => x.date === d && x.items)) for (const [k, n] of Object.entries(q.items)) all[k] = (all[k] || 0) + n;
    if (all.energydrink) flags.unshift({ label: `Energy drink: ${all.energydrink}`, how: "Energy drinks are not advised for children (caffeine and sugar)" });
    const okd = new Set((r.medok || []).filter((x) => x.date === d).map((x) => x.key)), meds = Object.keys(all).filter((k) => (JUNIOR_FOOD[k] || [])[6] === "meds" && !okd.has(k)); if (meds.length) flags.push({ label: "Medicine or vitamins logged", how: meds.map((k) => `${JUNIOR_FOOD[k][1]} ×${all[k]}`).join(", ") + ": check an adult gave it and the dose was right" }); }
  for (const q of (r.quick || []).filter((x) => x.date === d && x.kept && x.items)) { const pc = plateCheck(q.kind, q.value, q.items); if (pc.ask) flags.push({ label: `${q.kind[0].toUpperCase() + q.kind.slice(1)}: said "${q.value === "ok" ? "enough" : "too little"}"`, how: `Logged ${pc.why}` }); }
  const g = engine.glasses(r, d), wt = engine.waterTarget(r);
  if (partial) { if (g) good.push(`${g} of ${wt} glasses so far`); }
  else if (g < wt) flags.push({ label: "Not enough water", how: `${g} of ${wt} glasses` }); else good.push(`${g} glasses of water`);
  const mins = engine.activeMinutes(r, d), steps = engine.daySteps(r, d);
  if (partial && mins < 20 && steps < engine.stepGoal()) { if (mins || steps) good.push(`${mins} active minutes so far`); }
  else if (mins < 20 && steps < engine.stepGoal()) flags.push({ label: "Not enough movement", how: mins || steps ? `${mins} active minutes, ${steps.toLocaleString("en-ZA")} steps (goal 20 minutes or ${engine.stepGoal().toLocaleString("en-ZA")} steps)` : "No movement logged" });
  else good.push(mins >= 20 ? `${mins} active minutes` : `${steps.toLocaleString("en-ZA")} steps`);
  { const fd = engine.festDrop(r); if (fd && fd.fast) flags.unshift({ label: "Weight dropping too fast", how: fd.faster ? "Dropping fast while fasting: make sure they break the fast with full meals" : "Lost more than 1.5% in a week: make sure they eat 3 full meals" }); }
  const sl = engine.sleepOn(r, d), stg = engine.sleepTarget(r);
  if (!sl) flags.push({ label: "Sleep not logged", how: `Aim for ${stg} hours` }); else if (sl.hours < stg) flags.push({ label: "Short sleep", how: `${sl.hours} of ${stg} hours` }); else good.push(`${sl.hours} hours of sleep`);
  return { name: first, date: d, flags, good };
}
/** Which children each parent sees: { parentRecordId: [childRecordId...] }. */
// 🎄 Festive challenge result (R1 000). Saved once in _config.festiveResult, announced in everyone's inbox with a push and confetti.
async function announceFestive(engine, today, nowHM) {
  const cur0 = (await getJ("_config")) || {}; if (cur0.festiveResult) return cur0.festiveResult;
  const accounts = await listAccounts(), active = accounts.filter((a) => a.status === "active" && a.memberId), rows = [];
  for (const a of active) { const fd = engine.festDrop(await getRecord(a.memberId)); if (fd) rows.push({ id: a.memberId, name: a.name, kg: Math.round(fd.prizeKg * 10) / 10, pct: Math.round(fd.prizePct * 100) / 100, ok: fd.eligible }); }
  const ok = rows.filter((x) => x.ok).sort((x, y) => y.kg - x.kg || y.pct - x.pct), best = ok[0], winners = best ? ok.filter((x) => x.kg === best.kg && x.pct === best.pct) : [];
  const res = { date: today, winners: winners.map((x) => x.id), kg: best ? best.kg : 0, pct: best ? best.pct : 0, qualified: ok.length };
  const cur = (await getJ("_config")) || {}; cur.festiveResult = res; await setJ("_config", cur);
  const names = winners.map((x) => x.name.split(" ")[0]).join(" and ");
  const msg = winners.length ? `🏆 ${names} won the Festive Drop 3 kg challenge with ${String(res.kg).replace(".", ",")} kg lost on official weigh ins. R1 000! Congratulations! 🎉\n\n${ok.length} ${ok.length === 1 ? "person" : "people"} reached 3 kg. Every kilogram counts. Keep going.` : "🎄 The Festive Drop 3 kg challenge is over. Nobody reached 3 kg on official weigh ins, so the R1 000 stays in the pot.\n\nThank you for every effort. The habits you built still count. Keep going. 💪🏾";
  const x = { id: rid(6), title: winners.length ? `🏆 Festive challenge winner: ${names}` : "🎄 Festive challenge result", message: msg, to: "all", until: null, date: today, time: nowHM, by: SENDER_SIGNATURE, kind: "festive" };
  const anns = (await getJ("_announcements")) || []; anns.push(x); await setJ("_announcements", anns.slice(-200));
  try { const { blobs } = await db().list({ prefix: "push/" }); for (const b of blobs) { const rec = await getJ(b.key); if (!rec || !rec.subs || !rec.subs.length) continue; if ({ ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages === false) continue; await sendPush(b.key.slice(5), rec, { title: x.title, body: winners.length ? "R1 000 for 3 kg or more. Congratulations!" : "Nobody reached 3 kg. Keep going!", url: "/#inbox" }); } } catch (e) { console.log("festive push failed", e.message); }
  return res;
}

function childrenByParent(config, accounts) {
  const out = {}, active = new Set(accounts.filter((a) => a.status === "active" && a.memberId).map((a) => a.memberId));
  for (const [child, parents] of Object.entries(parentLinks(config))) {
    if (!active.has(child)) continue;
    for (const k of parents) { const p = resolveParent(k, accounts); if (p && p !== child) (out[p] = out[p] || []).push(child); }
  }
  return out;
}
/** Week in review for every closed challenge week: most points, and most weight lost (% of body weight, adults only). */
function weekReviewFrom(engine, participants, records, summaries, results, today) {
  return engine.challengeWeeks().filter((w) => w.w1 < today).map((w) => {
    const ranked = participants.map((p) => ({ id: p.memberId, pts: summaries[p.memberId] ? summaries[p.memberId].weekPts[w.n] || 0 : 0 })).filter((x) => x.pts > 0).sort((a, b) => b.pts - a.pts);
    const top = ranked.length ? ranked[0].pts : 0, res = (results.weeks || []).find((x) => x.n === w.n) || {};
    // Under 18s are ranked too. To keep it safe for growing bodies, their loss counts for ranking up to 1% of body weight a week
    // (faster loss is not rewarded); the percentage shown is still their real one.
    // Weight winners come from the shared engine (same rule as the Weekly Biggest Loser badge).
    return { n: w.n, w0: w.w0, w1: w.w1, top, winners: ranked.filter((x) => x.pts === top).map((x) => x.id), podium: ranked.slice(0, 5), presentOn: res.presentOn || null, trophyDone: !!res.done,
      topPct: res.topPct || 0, weightWinners: res.weightWinners || [], weightPodium: res.weightPodium || [] };
  });
}
const fmtDay = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
function parentMessage(reports) {
  // Short: only what needs attention, then one line of what went well.
  return reports.map((c) => `${c.name}: ${c.flags.length ? c.flags.map((f) => "⚠️ " + f.label).join(" · ") : "✅ all good"}${c.good.length && c.flags.length ? `\n✅ ${c.good.slice(0, 2).join(", ")}` : ""}`).join("\n\n");
}
// Captions people can add when posting to the "Master your mind" board (tap only, no typing).
const CAPTIONS = ["proud", "hard", "lesson", "withme", "day1", "grateful"];
const MIND_REACTS = ["👏🏾", "💪🏾", "🔥", "🙏🏾"];
const FEEDBACK_AREAS = ["Food logging", "Exercise", "Water and sleep", "Points and awards", "Leaderboard", "Reminders", "Coach and challenges", "Profile and progress", "Something is not working", "New feature idea", "Other"];
const DEFAULT_PUSH_PREFS = { messages: true, prayer: true, fasting: true, nags: true, meals: true, water: true, night: true, weighin: true, nudge: true, vitamin: true, meditate: true, journal: true, alerts: true, weekly: true, letters: true };
const cleanPrefs = (p) => Object.fromEntries(Object.keys(DEFAULT_PUSH_PREFS).map((k) => [k, p[k] !== false]));
async function vapid() {
  let v = await getJ("_vapid");
  if (!v) { v = webpush.generateVAPIDKeys(); await setJ("_vapid", v); }
  return v;
}
async function sendPush(accountId, rec, payload) {
  const v = await vapid();
  if (env("PUSH_DRY_RUN")) { console.log("PUSH", accountId, JSON.stringify(payload)); return 1; }
  webpush.setVapidDetails("mailto:noreply@stoicbychoice.app", v.publicKey, v.privateKey);
  let ok = 0; const keep = [];
  for (const sub of rec.subs) {
    try { await webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 3600 }); ok++; keep.push(sub); }
    catch (e) { if (e.statusCode !== 404 && e.statusCode !== 410) keep.push(sub); }
  }
  if (keep.length !== rec.subs.length) { rec.subs = keep; await setJ("push/" + accountId, rec); }
  return ok;
}
const saTime = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Johannesburg", hour: "2-digit", minute: "2-digit", hour12: false });
const mins = (hm) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
/** Runs every 15 minutes (netlify/functions/reminders.mjs): sends due reminders and makes the daily backup. */
export async function runScheduled(nowHM = env("TEST_TIME") || saTime()) {
  const today = todaySA(), now = mins(nowHM), due = (hm) => now >= mins(hm) && now < mins(hm) + 15;
  const [settings, config] = [await getSettings(), await getConfig()];
  const engine = makeEngine({ settings: () => settings, config: () => config, today: () => today, challengeDefs: () => [], adjustments: () => [] });
  const out = { sent: [], backup: null };
  // Daily automatic backup at 02:00, keeping the last 30 days.
  if (due("02:00")) {
    const { blobs } = await db().list(), data = {};
    for (const b of blobs) if (!/^(rl\/|code\/|backup\/|push\/)/.test(b.key)) data[b.key] = await getJ(b.key);
    await setJ("backup/" + today, { app: "stoic-by-choice", version: 1, created: new Date().toISOString(), data });
    const { blobs: old } = await db().list({ prefix: "backup/" });
    for (const b of old.map((x) => x.key).sort().slice(0, -30)) await db().delete(b);
    out.backup = today;
  }
  if (today < settings.start) return out;
  // Every Tuesday (the first day of a challenge week) from 07:00: one message to everyone celebrating last week's two winners.
  const cwk = engine.currentWeek();
  if (cwk.w0 === today && cwk.n > 1 && now >= mins("07:00") && (await getJ("_weekMsgSent")) !== cwk.n) {
    await setJ("_weekMsgSent", cwk.n);
    const accounts = await listAccounts(), active = accounts.filter((a) => a.status === "active" && a.memberId);
    const participants = active.map((a) => ({ memberId: a.memberId, name: a.name })), records = {};
    for (const p of participants) records[p.memberId] = await getRecord(p.memberId);
    const { summaries, results } = engine.computeAll(participants, records);
    const w = weekReviewFrom(engine, participants, records, summaries, results, today).find((x) => x.n === cwk.n - 1);
    if (w) {
      const nm = (id) => (active.find((a) => a.memberId === id) || {}).name || id, list = (ids) => ids.map(nm).join(" and ");
      const msg = [
        `🎉 Week ${w.n} is done and Week ${cwk.n} starts today!`,
        w.winners.length ? `🏆 Most points: ${list(w.winners)} with ${w.top} points.` : "🏆 Most points: nobody scored points last week.",
        w.weightWinners.length ? `⚖️ Most weight lost: ${list(w.weightWinners)}, ${String(w.topPct).replace(".", ",")}% of body weight. Biggest Loser badge unlocked. Treat yourself! 🎁` : "⚖️ Most weight lost: there was no official weigh in last week, so no weight winner this time.",
        "Congratulations! 👏🏾",
        `Week ${cwk.n} runs ${fmtDay(cwk.w0)} to ${fmtDay(cwk.w1)}. Everyone starts on 0 points. Anyone can win this week. Let's go! 💪🏾`,
        w.winners.length ? `🏅 Weekly Challenge badge unlocked for ${list(w.winners)}. See the Awards page.` : "",
      ].filter(Boolean).join("\n\n");
      const x = { id: rid(6), title: `🎉 Week ${cwk.n} starts! Congratulations to Week ${w.n}'s winners`, message: msg, to: "all", until: cwk.w0, date: today, time: nowHM, by: SENDER_SIGNATURE, kind: "newweek" };
      const anns = (await getJ("_announcements")) || []; anns.push(x); await setJ("_announcements", anns.slice(-200));
      out.newWeek = cwk.n;
      const { blobs } = await db().list({ prefix: "push/" });
      for (const b of blobs) {
        const rec = await getJ(b.key); if (!rec || !rec.subs || !rec.subs.length) continue;
        if ({ ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages === false) continue;
        await sendPush(b.key.slice(5), rec, { title: x.title, body: `${w.winners.length ? "🏆 " + list(w.winners) : ""}${w.weightWinners.length ? " · ⚖️ " + list(w.weightWinners) : ""}. Anyone can win this week. Let's go!`, url: "/#review" });
      }
    }
  }
  // 🎄 Festive result: on Sun 10 Jan 2027 at 09:00, if the administrator has not announced it already.
  if (today >= "2027-01-10" && today <= "2027-01-17" && now >= mins("09:00") && !config.festiveResult) { out.festive = await announceFestive(engine, today, nowHM); }
  // 21:00 on the last day of a challenge month: announce the monthly winner to everyone and save it, so it never changes.
  const cmon = engine.challengeMonths().find((m) => m.to === today);
  if (cmon && now >= mins("21:00") && !((config.monthAwards || {})[cmon.key])) {
    const accounts = await listAccounts(), active = accounts.filter((a) => a.status === "active" && a.memberId);
    const participants = active.map((a) => ({ memberId: a.memberId, name: a.name })), records = {};
    for (const p of participants) records[p.memberId] = await getRecord(p.memberId);
    const { summaries } = engine.computeAll(participants, records);
    const pts = participants.map((p) => ({ id: p.memberId, v: (summaries[p.memberId] || { monthPts: {} }).monthPts[cmon.key] || 0 })), top = Math.max(0, ...pts.map((x) => x.v));
    const lost = participants.map((p) => { const r = records[p.memberId], pct = engine.weekLoss(r, cmon.from, cmon.to), junior = engine.isMinor(r); return { id: p.memberId, pct, rank: junior ? Math.min(pct || 0, 4) : pct }; }).filter((x) => x.pct > 0).sort((a, b) => b.rank - a.rank);
    const wWin = lost.length ? lost.filter((x) => x.rank === lost[0].rank) : [];
    const snap = { date: today, top, winners: top > 0 ? pts.filter((x) => x.v === top).map((x) => x.id) : [], topPct: wWin.length ? Math.max(...wWin.map((x) => x.pct)) : 0, weightWinners: wWin.map((x) => x.id) };
    const cur = (await getJ("_config")) || {}; cur.monthAwards = { ...(cur.monthAwards || {}), [cmon.key]: snap }; await setJ("_config", cur);
    const nm = (id) => (active.find((a) => a.memberId === id) || {}).name || id, list = (ids) => ids.map(nm).join(" and ");
    const msg = [
      `🎉 ${cmon.label} ends today!`,
      snap.winners.length ? `🏆 Monthly Challenge winner: ${list(snap.winners)} with ${snap.top} points. Monthly Challenge badge unlocked!` : "🏆 Nobody scored points this month.",
      snap.weightWinners.length ? `⚖️ Most weight lost this month: ${list(snap.weightWinners)}, ${String(snap.topPct).replace(".", ",")}% of body weight. Treat yourself! 🎁` : "",
      "Congratulations! 👏🏾",
      "A new month starts tomorrow. Everyone starts on 0. Anyone can win. Let's go! 💪🏾",
    ].filter(Boolean).join("\n\n");
    const x = { id: rid(6), title: `🏆 ${cmon.label}: congratulations to the winner!`, message: msg, to: "all", until: addDays(today, 1), date: today, time: nowHM, by: SENDER_SIGNATURE, kind: "newmonth" };
    const anns = (await getJ("_announcements")) || []; anns.push(x); await setJ("_announcements", anns.slice(-200));
    out.month = cmon.key;
    const { blobs } = await db().list({ prefix: "push/" });
    for (const b of blobs) {
      const rec = await getJ(b.key); if (!rec || !rec.subs || !rec.subs.length) continue;
      if ({ ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages === false) continue;
      await sendPush(b.key.slice(5), rec, { title: x.title, body: snap.winners.length ? `🏆 ${list(snap.winners)} · ${snap.top} points. Tap to celebrate!` : "Tap to see the month in review.", url: "/#review" });
    }
  }
  // 07:30: yesterday's habit flags for each child go to their parent's inbox (and phone), only when something needs attention.
  if (due("07:30") && (await getJ("_parentSent")) !== today) {
    await setJ("_parentSent", today);
    const accounts = await listAccounts(), y = addDays(today, -1), anns = (await getJ("_announcements")) || [];
    out.parents = [];
    for (const [pid, kids] of Object.entries(childrenByParent(config, accounts))) {
      const reps = []; for (const k of kids) reps.push(childDay(engine, await getRecord(k), y));
      const n = reps.reduce((a, c) => a + c.flags.length, 0); if (!n) continue;
      const x = { id: rid(6), title: `👨‍👩‍👧 For your attention: ${reps.filter((c) => c.flags.length).map((c) => c.name).join(", ")} (${fmtDay(y)})`, message: parentMessage(reps), to: pid, until: null, date: today, time: nowHM, by: SENDER_SIGNATURE, kind: "parent" };
      anns.push(x); out.parents.push([pid, n]);
      const acct = accounts.find((a) => a.memberId === pid), rec = acct && (await getJ("push/" + acct.id));
      if (rec && rec.subs && rec.subs.length && { ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }.messages !== false) await sendPush(acct.id, rec, { title: x.title, body: reps.filter((c) => c.flags.length).map((c) => `${c.name}: ${c.flags.slice(0, 2).map((f) => f.label.toLowerCase()).join(", ")}`).join(" · "), url: "/#inbox" });
    }
    await setJ("_announcements", anns.slice(-200));
  }
  const { blobs } = await db().list({ prefix: "push/" });
  const wd = engine.isWeighDay(addDays(today, 1)), adminIds = new Set((await listAccounts()).filter((a) => a.role === "admin").map((a) => a.memberId));
  for (const b of blobs) {
    const id = b.key.slice(5), rec = await getJ(b.key); if (!rec || !rec.subs || !rec.subs.length) continue;
    const prefs = { ...DEFAULT_PUSH_PREFS, ...(rec.prefs || {}) }, sent = (rec.sent && rec.sent[today]) || [];
    const send = async (key, title, body, url = "/", icon) => { if (sent.includes(key)) return; if (await sendPush(id, rec, { title, body, url, ...(icon ? { icon } : {}) })) { sent.push(key); out.sent.push([rec.name, key]); } };
    const r = rec.memberId ? await getRecord(rec.memberId) : null;
    if (r) {
      // A running fast: no meal or water nagging while fasting (water still for water fasts); prayer times for religious fasts.
      const af = (r.fasts || []).find((x) => !x.end), fasting = !!af, dry = fasting && af.kind === "dry";
      if (fasting && af.purpose === "religious" && prefs.prayer) for (const [hm, nm] of [["00:00", "midnight"], ["03:00", "3 AM"], ["06:00", "6 AM"], ["12:00", "midday"], ["15:00", "3 PM"], ["18:00", "6 PM"]]) if (due(hm)) await send("pray" + hm, "🙏🏾 Time to pray", `It is ${nm}. Stay strong in faith.`, "/");
      // Keep going: halfway, 2 hours to go, and goal reached (each sent once, in a 30 minute window).
      if (fasting && prefs.fasting) {
        const h = (fastMin(today + " " + saTime()) - fastMin(af.start)) / 60, g = af.goal || 16, opens = new Date((fastMin(af.start) + g * 60) * 60000).toISOString().slice(11, 16);
        const rel = af.purpose === "religious";
        if (h >= 12 && h < 12.5 && g > 12) await send("ffat" + af.id, "🔥 Fat burning has started!", `12 hours in. Keep going: eat at ${opens}.`, "/#fast");
        if (h >= 16 && h < 16.5 && g > 16) await send("fket" + af.id, "⚡ Ketosis has begun!", `16 hours in. Eat at ${opens}.`, "/#fast");
        if (h >= g / 2 && h < g / 2 + 0.5 && Math.abs(g / 2 - 12) >= 0.5) await send("fhalf" + af.id, "⏳ Halfway there!", `${rel ? "Stay strong in prayer. " : ""}Eat at ${opens}.`, "/#fast");
        if (h >= g - 2 && h < g - 1.5) await send("f2h" + af.id, "⏳ 2 hours to go", `Eat at ${opens}.`, "/#fast");
        if (h >= g && h < g + 0.5) await send("fdone" + af.id, "🎉 Fast complete!", "Tap Stop fasting, then eat a proper meal.", "/#fast");
      }
      // Danger hour: 30 minutes before the hour cravings usually hit (from the mind game history), a short pre-commitment.
      if (prefs.nags && (r.urges || []).length >= 3) {
        const c = {}; for (const x of r.urges) { const h = (x.time || "").slice(0, 2); if (h) c[h] = (c[h] || 0) + 1; }
        const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
        if (top && top[1] >= 2) { const hh = Number(top[0]), at = `${String((hh + 23) % 24).padStart(2, "0")}:30`; if (due(at)) await send("danger", "🧭 Danger hour coming", `Cravings hit around ${top[0]}:00. Drink water now.`, "/#story"); }
      }
      // One habit nag a day at 17:00: the most important thing missing this week.
      if (prefs.nags && due("17:00")) { const ng = engine.nags(r, today)[0]; if (ng) await send("nag", `${ng.icon} ${ng.text}`, ng.fix, "/#" + ng.go); }
      const ea = engine.eating(r, today), slots = new Set(r.foods.filter((f) => f.date === today).map((f) => ({ Breakfast: 1, "Meal 1": 1, Lunch: 2, "Meal 2": 2, Dinner: 3, "Meal 3": 3 })[f.meal]).filter(Boolean));
      const g = engine.glasses(r, today), wt = engine.waterTarget(), any = engine.dayStatus(r, today).any;
      if (prefs.meals && !fasting) {
        if (due("08:00") && !slots.has(1)) await send("m1", "🌅 Breakfast", "Log your breakfast.", "/#food");
        if (due("13:00") && !slots.has(2)) await send("m2", "☀️ Lunch", "Log your lunch.", "/#food");
        if (due("18:30") && !slots.has(3)) await send("m3", "🌙 Dinner", "Log dinner. Last meal before 9 PM.", "/#food");
      }
      if (prefs.water && !dry) for (const [hm, part] of [["10:30", 2], ["14:30", 4], ["17:30", 6]]) if (due(hm) && g < part) await send("w" + hm, "🥛 Water", `${g} of ${wt} glasses. Have one now.`, "/#water");
      if (prefs.night && !fasting && due("20:15") && ea.meals < (ea.need || 3)) await send("night", "🕘 Last meal before 9 PM", `${ea.meals} of ${ea.need || 3} meals logged.`, "/#food");
      if (prefs.nudge && due("20:00") && !any) await send("nudge", "👋🏾 Check in today", "Nothing logged yet: −10 points at midnight.", "/");
      const done = (k) => (r.routine || []).some((x) => x.date === today && x.kind === k);
      const vit = done("vitamin") || r.foods.some((f) => f.date === today && /^(centrum|vitamins|vitc)$/.test(f.foodId || ""));
      if (prefs.vitamin && due("08:30") && !vit) await send("vit", "💊 Vitamin time", "Take your Centrum with breakfast.", "/");
      if (prefs.meditate && due("12:30") && !done("meditate")) await send("med", "🧘🏾 5 minute pause", "Breathe slowly for 5 minutes.", "/");
      if (prefs.journal && due("21:00") && !done("write")) await send("write", "✍🏾 Quick journal", "Write a few lines about today.", "/");
      // Missed a weigh in: a short reminder every second morning until it is caught up.
      if (adminIds.has(rec.memberId) && new Date(today + "T12:00:00Z").getUTCDay() === 0 && due("19:00")) await send("backup", "💾 Weekly backup", "Admin → Settings → Download everything. Keep a copy safe.", "/#admin");
      { // v72: Week in a Nutshell (Sunday 20:30), The Person I Am Becoming (last day of the month, 21:15), letters ready (08:00).
        const F = engine.mastery().features, sunday = new Date(today + "T12:00:00Z").getUTCDay() === 0, monthEnd = addDaysISO(today, 1).slice(8) === "01";
        if (F.weekly && prefs.weekly && sunday && due("20:30")) { const w = engine.weekWrap(r, today); await send("week", `${w.emoji} ${w.title}`, "Your Week in a Nutshell is ready.", "/#week"); }
        if (F.monthly && prefs.weekly && monthEnd && due("21:15")) await send("month", "🌱 The Person I Am Becoming", "Your month in a nutshell is ready.", "/#month");
        if (F.letters && prefs.letters && due("08:00") && (r.letters || []).some((x) => x.openOn === today)) await send("letter", "✉️ A letter from your past self", "It is ready to open.", "/#letters");
      }
      if (!(new Date(today + "T12:00:00Z").getUTCDay() === 0 && engine.mastery().features.weekly && prefs.weekly) && due("20:30") && (r.foods.some((x) => x.date === today) || r.exercises.some((x) => x.date === today) || r.checkins?.some?.((x) => x.date === today))) { const w = engine.dayWrap(r, today); await send("wrap", `${w.emoji} ${w.title}`, `Your day in a nutshell${w.badges.length ? ` · ${w.badges.length} badge${w.badges.length === 1 ? "" : "s"}` : ""}. Tap to see.`, "/#wrap", `/badges/${w.art}.webp`); }
      if (prefs.weighin && today === "2027-01-08" && due("19:00")) await send("fwe", "⚖️ Final festive weigh in tomorrow", "Sat 9 Jan. 3 kg wins a shot at R1 000.", "/");
      if (prefs.weighin && today === "2027-01-09" && due("07:00")) await send("fwd", "⚖️ Final weigh in today", "See Dr Benadette. Good luck!", "/");
      { const fd = engine.festDrop(r); if (fd && fd.fast && due("08:00")) await send("ffast", "⚠️ Weight dropping too fast", fd.faster ? "Break your fast with a full meal today. Safe beats fast." : "Eat 3 full meals today. Safe beats fast.", "/"); }
      { const miss = engine.missedWeighIns(r); if (prefs.weighin && miss.length && due("08:00") && diffDays(miss[0], today) % 2 === 0) await send("wcatch", "⚖️ Catch up your weigh in", `Missed ${fmtDay(miss[0])}. See Dr Benadette today.`, "/"); }
      if (prefs.weighin && wd && due("19:00")) await send("weighin", "⚖️ Weigh in tomorrow", "Tomorrow morning. Water and sleep well tonight.", "/");
    }
    if (rec.role === "admin" && prefs.alerts && due("08:00")) {
      const alerts = await safetyAlerts(engine, today);
      if (alerts.length) await send("alerts", "🛡️ Safety alerts", alerts.slice(0, 3).map((x) => x.text).join(" · "), "/#admin");
    }
    rec.sent = { [today]: sent }; await setJ(b.key, rec);
  }
  return out;
}
/** Private alerts for the administrator: under 18s eating too little, losing too fast, or anyone not logging. */
async function safetyAlerts(engine, today) {
  const accounts = (await listAccounts()).filter((a) => a.status === "active" && a.memberId), out = [];
  for (const a of accounts) {
    const r = await getRecord(a.memberId), name = a.name.split(" ")[0];
    const y1 = addDays(today, -1), y2 = addDays(today, -2), y3 = addDays(today, -3);
    if (engine.isMinor(r)) {
      const low = [y1, y2].filter((d) => { const e = engine.eating(r, d); return e.kcal > 0 && e.kcal < 1200; });
      if (low.length === 2) out.push({ level: "high", who: name, text: `${name} (under 18) ate under 1 200 kcal on 2 days in a row` });
    }
    const wv = r.weights.filter((w) => w.verified).sort((x, y) => x.date.localeCompare(y.date));
    if (wv.length >= 2) { const [p, c] = wv.slice(-2), weeks = Math.max(1, (new Date(c.date) - new Date(p.date)) / 6048e5), rate = (p.kg - c.kg) / weeks; if (rate > engine.maxRate(r) + 0.05) out.push({ level: "high", who: name, text: `${name} lost ${rate.toFixed(1)} kg a week (safe pace ${engine.maxRate(r)} kg)` }); }
    const sg = engine.struggling(r, today);
    if (sg) out.push({ level: sg.kind === "mood" ? "high" : "medium", who: name, text: `💛 ${name} said they are struggling (${({ cravings: "cravings", tired: "tired", mood: "low mood or stress", time: "no time", motivation: "motivation", hungry: "hungry", pain: "pain or injury", scale: "scale not moving", other: "other" })[sg.kind]}) on ${sg.date}${sg.note ? ': "' + sg.note.slice(0, 80) + '"' : ""}. Reach out with a call or message.` });
    if (r.profile.joinedDate && r.profile.joinedDate <= y3 && ![y1, y2, y3].some((d) => engine.dayStatus(r, d).any)) out.push({ level: "medium", who: name, text: `${name} has not logged for 3 days` });
  }
  return out;
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api\/?/, "");
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (path.startsWith("auth/")) return await handleAuth(path.slice(5), req, body);
    if (path === "state" && req.method === "GET") {
      const acct = await requireSession(req);
      if (acct.status !== "active") return json({ me: publicAccount(acct), pending: true, settings: await getSettings(), config: { rulesText: (await getConfig()).rulesText } });
      return json(await buildState(acct));
    }
    if (path === "data" && req.method === "POST") return await handleData(req, body);
    if (path === "admin" && req.method === "POST") return await handleAdmin(req, body);
    if (path === "push/key" && req.method === "GET") return json({ publicKey: (await vapid()).publicKey });
    if (path === "push/subscribe" && req.method === "POST") {
      const acct = await requireSession(req), sub = body.subscription;
      if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint)) throw httpErr(400, "Notifications could not be turned on on this phone.");
      const rec = (await getJ("push/" + acct.id)) || { subs: [], prefs: DEFAULT_PUSH_PREFS, sent: {} };
      rec.subs = [...rec.subs.filter((x) => x.endpoint !== sub.endpoint), { endpoint: sub.endpoint, keys: sub.keys || {} }].slice(-4);
      if (body.prefs) rec.prefs = cleanPrefs(body.prefs);
      rec.memberId = acct.memberId; rec.role = acct.role; rec.name = acct.name;
      await setJ("push/" + acct.id, rec);
      return json({ ok: true, prefs: rec.prefs });
    }
    if (path === "push/prefs" && req.method === "POST") {
      const acct = await requireSession(req), rec = (await getJ("push/" + acct.id)) || { subs: [], sent: {} };
      rec.prefs = cleanPrefs(body.prefs || {}); await setJ("push/" + acct.id, rec); return json({ ok: true, prefs: rec.prefs });
    }
    if (path === "push/off" && req.method === "POST") { const acct = await requireSession(req); await db().delete("push/" + acct.id); return json({ ok: true }); }
    if (path === "push/test" && req.method === "POST") {
      const acct = await requireSession(req), rec = await getJ("push/" + acct.id);
      if (!rec || !rec.subs.length) throw httpErr(400, "Turn on reminders first.");
      await sendPush(acct.id, rec, { title: "Stoic by Choice", body: "✅ Reminders are working on this phone.", url: "/" });
      return json({ ok: true });
    }
    if (path === "scan/memory" && req.method === "GET") {
      const acct = await requireSession(req); if (!acct.memberId) return json({ items: [] });
      return json({ items: ((await getJ("scan/" + acct.memberId)) || []).map((x) => ({ label: x.label, vec: x.vec })) });
    }
    if (path === "scan/learn" && req.method === "POST") {
      // Personal food scanner memory: image features (numbers, never the photo) with the food the person chose.
      const acct = await requireSession(req); if (!acct.memberId) throw httpErr(403, "Please join first.");
      const l = body.label || {}, vec = str(body.vec, 6000);
      if (!/^[A-Za-z0-9+/=]{100,}$/.test(vec)) throw httpErr(400, "Scan data was not valid.");
      const label = { type: ["food", "plan", "custom"].includes(l.type) ? l.type : "food", id: str(l.id, 40), name: str(l.name, 80), kcal: num(l.kcal, 0, 5000) || 0, amount: num(l.amount, 0, 2000), qty: num(l.qty, 0, 5) };
      if (label.type === "food" && !FOOD_BY_ID[label.id]) throw httpErr(400, "Unknown food.");
      const list = (await getJ("scan/" + acct.memberId)) || [];
      list.push({ label, vec, at: new Date().toISOString() });
      await setJ("scan/" + acct.memberId, list.slice(-80));
      return json({ ok: true, count: Math.min(80, list.length) });
    }
    if (path === "steps-sync" && req.method === "POST") {
      // Used by the iPhone Shortcut: { code, steps }. Saves today's step total for the owner of the code.
      await rateLimit("sync:" + clientIp(req), 30, 60);
      const code = str(body.code, 40), steps = Math.round(Number(String(body.steps).replace(/[^\d.]/g, "")));
      if (!code || !(steps >= 0 && steps <= 100000)) throw httpErr(400, "Send a valid code and step count.");
      const acct = (await listAccounts()).find((a) => a.syncHash && a.syncHash === sha(code) && a.status === "active" && a.memberId);
      if (!acct) throw httpErr(403, "Unknown sync code. Make a new one in the app (Progress, Step sync).");
      const r = await getRecord(acct.memberId), today = todaySA();
      r.steps = r.steps.filter((x) => x.date !== today); r.steps.push({ id: rid(6), date: today, steps, source: "shortcut" });
      await markJoined(acct.memberId); await saveRecord(acct.memberId, r);
      return json({ ok: true, message: `Saved ${steps} steps for today.` });
    }
    if (path === "public" && req.method === "GET") { const c = await getConfig(); return json({ settings: await getSettings(), rulesText: c.rulesText, privacyText: c.privacyText, avatars: AVATARS }); }
    return json({ error: "Not found" }, 404);
  } catch (e) {
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : "Something went wrong on the server.", ...(e.extra || {}) }, e.status || 500);
  }
};

export const config = { path: "/api/*" };
