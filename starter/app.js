/* =========================================================
   Family Dashboard Framework — starter app
   A snap-grid mosaic over one shared household board.
   Runs from file:// with no build step. State persists in
   localStorage; swap that layer for a shared backend (see
   ../DATA-MODEL.md) when more than one device/person edits.
   ========================================================= */

/* ---------- CONFIG: make it yours in 10 minutes ---------- */
const CONFIG = {
  town: "Your Town",
  // Placeholder coordinates — set these to your town for live weather.
  weather: { latitude: 40.0, longitude: -105.0 },
  timezone: "America/Chicago", // IANA name, used for the weather forecast
  // Generic template labels — rename these to your household's real
  // names (or keep them generic; the board works either way).
  members: [
    { id: "me",     name: "Me",      initials: "ME", role: "That's you", dot: "dot-a", avatar: "avatar-a" },
    { id: "spouse", name: "Spouse",  initials: "SP", role: "Spouse",     dot: "dot-b", avatar: "avatar-b" },
    { id: "child1", name: "Child 1", initials: "C1", role: "Child",      dot: "dot-c", avatar: "avatar-c" },
    { id: "child2", name: "Child 2", initials: "C2", role: "Child",      dot: "dot-d", avatar: "avatar-d" },
  ],
  adults: ["me", "spouse"], // who can request and confirm plans
  petCare: "child2",        // pet todos also show under this member's filter
  pets: [
    { name: "Pet 1", kind: "Dog", emoji: "🐕" },
    { name: "Pet 2", kind: "Cat", emoji: "🐈" },
  ],
  // Pet medication routine shown on the Pets tile (set to null to hide).
  medRoutine: { pet: "Pet 1", amLabel: "8 AM", pmLabel: "8 PM" },
  storageKey: "family-dashboard-framework-v1",
};

const PEOPLE = {};
CONFIG.members.forEach((m) => { PEOPLE[m.id] = m; });
PEOPLE.together = { id: "together", name: "Family", initials: "ALL", role: "Whole house", dot: "dot-together", avatar: "" };
PEOPLE.pets = { id: "pets", name: "Pets", initials: "PT", role: "Pets", dot: "dot-pets", avatar: "" };

const DRAWERS = [
  { key: "finances", title: "Finances",          short: "Finances", dot: "dot-together", subtitle: "Bills, incoming money, and paydays — tucked off the main board." },
  { key: "children", title: "Children & School", short: "School",   dot: "dot-c",    subtitle: "School dates, forms, rides, and deadlines." },
  { key: "meals",    title: "Meals & Food",      short: "Meals",    dot: "dot-b",    subtitle: "This week's dinners, requests, and rotation favourites." },
  { key: "home",     title: "Home & Car",        short: "Home",     dot: "dot-d",    subtitle: "House errands, maintenance, and who needs which car." },
  { key: "todos",    title: "Todos & Chores",    short: "Todos",    dot: "dot-a",    subtitle: "Who owes what, daily chores, and who checked it off." },
  { key: "pets",     title: "Pets",              short: "Pets",     dot: "dot-pets", subtitle: "Daily meds, vet visits, and supplies." },
  { key: "dates",    title: "Family Dates",      short: "Dates",    dot: "dot-rose", subtitle: "Birthdays, holidays, and visits rolling forward each year." },
  { key: "classes",  title: "Classes / Work",    short: "Classes",  dot: "dot-a",    subtitle: "Weekly schedule — days, times, and locations only." },
  { key: "work",     title: "Work",              short: "Work",     dot: "dot-b",    subtitle: "Work days and times only — no meeting titles, clients, or projects." },
];
const DRAWER_META = {};
DRAWERS.forEach((d) => { DRAWER_META[d.key] = d; });
const SCHEDULE_CATEGORIES = ["classes", "work"];
const ROUTINE_CATEGORIES = ["classes", "work", "dates"]; // recurring entries show their next occurrence

/* ---------- Tile registry (see ../TILES.md) ----------
   Every section is a tile. This array is the registry: order here is
   the default mosaic order, `enabled: false` drops a tile, and the
   first number of `span` is its default width in columns (height is
   content-fit until someone drags it). Specs live in ../tiles/
   (tonight = house-pulse, clock = clock-next-up, headsup = heads-up,
   radar = family-radar). To add a tile: add its markup in index.html
   with data-tile-id="<id>", write a render function, register it. */
const TILES = [
  { id: "highlighted", kind: "strip", span: "full", enabled: true, render: renderHighlighted },
  { id: "briefing",    kind: "tile",  span: "2x1",  enabled: true, render: renderBriefing },
  { id: "weather",     kind: "tile",  span: "1x1",  enabled: true, render: renderWeather },
  { id: "clock",       kind: "tile",  span: "1x2",  enabled: true, render: renderClock },
  { id: "headsup",     kind: "tile",  span: "2x2",  enabled: true, render: renderHeadsUp },
  { id: "tonight",     kind: "tile",  span: "1x2",  enabled: true, render: renderTonight },
  { id: "todos",       kind: "tile",  span: "1x1",  enabled: true, render: renderTodosTile },
  { id: "pets",        kind: "tile",  span: "1x1",  enabled: true, render: renderPetsTile },
  { id: "planning",    kind: "tile",  span: "2x1",  enabled: true, render: renderPlanning },
  { id: "planday",     kind: "tile",  span: "2x1",  enabled: true, render: renderPlanDay },
  { id: "radar",       kind: "tile",  span: "2x2",  enabled: true, render: renderRadar },
  { id: "week",        kind: "tile",  span: "2x2",  enabled: true, render: renderWeek },
  { id: "meals",       kind: "tile",  span: "1x1",  enabled: true, render: renderMealsTile },
  { id: "school",      kind: "tile",  span: "1x1",  enabled: true, render: renderSchoolTile },
];
const TILE_BY_ID = {};
TILES.forEach((t) => { TILE_BY_ID[t.id] = t; });

/* ---------- Dates (computed, never frozen) ---------- */
function isoOf(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dateOf(iso) { return new Date(iso + "T12:00:00"); }
function todayIso() { return isoOf(new Date()); }
function addDaysIso(iso, n) {
  const d = dateOf(iso);
  d.setDate(d.getDate() + n);
  return isoOf(d);
}
function daysUntil(iso) {
  if (!iso) return null;
  return Math.round((dateOf(iso) - dateOf(todayIso())) / 86400000);
}
function fmtDate(iso) {
  if (!iso) return "";
  return dateOf(iso).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}
function relDate(iso) {
  const n = daysUntil(iso);
  if (n === null) return "";
  if (n < 0) return n === -1 ? "Yesterday" : `${-n} days ago`;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days · ${fmtDate(iso)}`;
}
function fmtClock(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// Every date an item falls on between from and to (inclusive).
function occurrences(item, from, to) {
  if (!item.date) return [];
  const rec = item.recurring;
  if (!rec) return item.date >= from && item.date <= to ? [item.date] : [];
  const out = [];
  const anchor = dateOf(item.date);
  const dayStep = { "Every day": 1, "Every week": 7, "Every 2 weeks": 14 }[rec];
  const monthStep = { "Every month": 1, "Every year": 12 }[rec];
  if (!dayStep && !monthStep) return item.date >= from && item.date <= to ? [item.date] : [];
  let k = 0;
  if (dayStep && from > item.date) {
    k = Math.floor((dateOf(from) - anchor) / 86400000 / dayStep);
  }
  for (let guard = 0; guard < 2000; guard++, k++) {
    let iso;
    if (dayStep) {
      iso = addDaysIso(item.date, k * dayStep);
    } else {
      const first = new Date(anchor.getFullYear(), anchor.getMonth() + k * monthStep, 1, 12);
      const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      first.setDate(Math.min(anchor.getDate(), last));
      iso = isoOf(first);
    }
    if (iso > to) break;
    if (iso >= from) out.push(iso);
  }
  return out;
}
// The date an item should be labelled and sorted with.
function effDate(item) {
  if (!item.date || !item.recurring || !ROUTINE_CATEGORIES.includes(item.category)) return item.date || "";
  const t = todayIso();
  return item.date >= t ? item.date : (occurrences(item, t, addDaysIso(t, 800))[0] || item.date);
}

function isTentative(item) { return item.firmness === "tentative"; }
function cleanTitle(title) { return String(title).replace(/^Sample[^:]*:\s*/i, ""); }

/* ---------- Sample seed (clearly fictional, relative dates) ---------- */
function seedItems() {
  const t = todayIso();
  const nextWeekday = (dow) => addDaysIso(t, (dow - dateOf(t).getDay() + 7) % 7);
  const mk = (o) => Object.assign(
    { detail: "", who: "together", date: "", timeLabel: "", location: "", amount: null,
      direction: "", bucket: "", source: "Sample", done: false, doneBy: "", doneAt: null,
      recurring: "", headsUp: false, highlighted: false, kind: "task", firmness: "fixed" }, o);
  return [
    mk({ id: "s1", category: "children", kind: "event", who: "child1", date: addDaysIso(t, 3),
         title: "Sample: school library books due", detail: "Example item — edit or delete me.",
         timeLabel: "All day", headsUp: true, highlighted: true }),
    mk({ id: "s2", category: "home", who: "me", date: addDaysIso(t, 1),
         title: "Sample: return the borrowed ladder", detail: "Example heads-up item.", headsUp: true }),
    mk({ id: "s3", category: "meals", kind: "meal", bucket: "week", date: t,
         title: "Sample tonight: sheet-pan chicken and vegetables", timeLabel: "6:30 PM" }),
    mk({ id: "s4", category: "meals", kind: "meal", bucket: "week", date: addDaysIso(t, 1),
         title: "Sample tomorrow: pasta night" }),
    mk({ id: "s5", category: "meals", kind: "meal", bucket: "requests", who: "child2",
         title: "Sample request: homemade ramen bowls" }),
    mk({ id: "s6", category: "meals", kind: "meal", bucket: "favorites", who: "child1",
         title: "Sample favourite: crispy gnocchi", detail: "Everyone eats it — 20-minute weeknight staple." }),
    mk({ id: "s7", category: "finances", kind: "bill", date: addDaysIso(t, 5),
         title: "Sample: electric bill", amount: -92.4, direction: "out", recurring: "Every month" }),
    mk({ id: "s8", category: "finances", kind: "payday", date: addDaysIso(t, 7),
         title: "Sample: payday", direction: "in", recurring: "Every 2 weeks" }),
    mk({ id: "s9", category: "pets", who: "spouse", date: addDaysIso(t, 6),
         title: "Sample: vet checkup", timeLabel: "10:00 AM" }),
    mk({ id: "s10", category: "dates", kind: "birthday", who: "spouse", date: addDaysIso(t, 21),
         title: "Sample: Spouse's birthday", recurring: "Every year" }),
    mk({ id: "s11", category: "classes", kind: "class", who: "me", date: nextWeekday(1),
         title: "Sample: class", timeLabel: "3:00–4:15 PM", location: "Room 101", recurring: "Every week" }),
    mk({ id: "s12", category: "work", who: "spouse", date: nextWeekday(2),
         title: "Sample: work shift", timeLabel: "9:00 AM–6:30 PM", recurring: "Every week" }),
    mk({ id: "s13", category: "children", kind: "event", who: "child1", date: addDaysIso(t, 4),
         title: "Sample: weekend game", timeLabel: "11:00 AM" }),
    mk({ id: "s14", category: "dates", kind: "event", date: addDaysIso(t, 8),
         title: "Sample: date night", timeLabel: "7:00 PM", firmness: "key" }),
    mk({ id: "s15", category: "home", kind: "event", date: addDaysIso(t, 2),
         title: "Sample: neighbors might visit", timeLabel: "5:00 PM", firmness: "tentative" }),
    mk({ id: "s16", category: "todos", who: "child1", recurring: "Every day",
         title: "Sample: empty the dishwasher" }),
    mk({ id: "s17", category: "todos", who: "pets", recurring: "Every day",
         title: "Sample: fill the water bowls" }),
    mk({ id: "s18", category: "todos", who: "together", date: addDaysIso(t, 3),
         title: "Sample: sign the permission form" }),
  ];
}
function seedPlans() {
  return [{ id: "p1", title: "Sample: early pickup — can you cover?", date: addDaysIso(todayIso(), 5),
    timeLabel: "5:00 PM", note: "Example request. Confirm or decline it.", from: "me",
    status: "pending", itemId: "" }];
}

/* ---------- State + persistence ---------- */
const defaultState = () => ({
  items: seedItems(),
  plans: seedPlans(),      // requests; only confirmed ones become items
  presence: {},            // memberId -> { status, note, updatedAt }
  medLog: {},              // "YYYY-MM-DD" -> { am: bool, pm: bool }
  moneySnapshot: null,     // { balanceCents, asOf, note } — drawer only
  layout: {},              // tileId -> { w: columns, h: px or null }
  tileOrder: [],
  theme: "dark",
  bannerCollapsed: false,
  showDone: false,
  all: false,
  year: false,
  activeMember: "all",
  actingAs: "",            // who is checking off todos on this device
  planGoal: "dinner",
  planTentative: false,
  weatherCache: null,      // last good reading with fetchedAt
  hero: null,              // { date, caption, style, imageUrl }
});

let state = defaultState();
try {
  const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "null");
  // A board saved by an earlier starter keeps its items and gains no sample plans.
  if (saved && Array.isArray(saved.items)) state = Object.assign(defaultState(), { plans: [] }, saved);
} catch (e) { /* corrupted or blocked storage: fall back to seed */ }

let activeDrawer = null;
let renderedDay = todayIso();
let expandedDays = new Set([todayIso(), addDaysIso(todayIso(), 1)]);
let showWeatherDetail = false;
let weatherFailed = false;
let yearShown = new Date().getFullYear();
let yearDay = "";

function persist() {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}
function newId(prefix) { return prefix + "-" + Date.now() + "-" + Math.floor(Math.random() * 1e5); }

/* ---------- Safe DOM helpers (no innerHTML for user text) ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
function button(className, text, onClick) {
  const b = el("button", className, text);
  b.type = "button";
  if (onClick) b.addEventListener("click", onClick);
  return b;
}
function byId(id) { return document.getElementById(id); }
function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
function option(select, value, label) {
  const o = el("option", "", label);
  o.value = value;
  select.appendChild(o);
}
function whoName(who, category) {
  if (who === "together" && category === "todos") return "Couple";
  return (PEOPLE[who] || PEOPLE.together).name;
}
function personBadge(who, category) {
  const p = PEOPLE[who] || PEOPLE.together;
  const badge = el("span", "tag-pill");
  badge.appendChild(el("span", "dot " + p.dot));
  badge.appendChild(document.createTextNode(whoName(who, category)));
  return badge;
}
// Small uniform status pills under a tile title: [[text, variant], …]
function setPills(tileId, pills) {
  const node = document.querySelector('[data-pills="' + tileId + '"]');
  if (!node) return;
  clear(node);
  pills.filter(Boolean).forEach(([text, variant]) => {
    node.appendChild(el("span", "pill" + (variant ? " is-" + variant : ""), text));
  });
}
function glowTile(tileId, on) {
  const tile = document.querySelector('.tile[data-tile-id="' + tileId + '"]');
  if (tile) tile.classList.toggle("has-highlight", !!on);
}
let toastTimer = null;
function showToast(msg) {
  const node = byId("toast");
  node.textContent = msg;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2200);
}

/* ---------- Filtering ---------- */
function matchesMember(item) {
  const m = state.activeMember;
  if (m === "all") return true;
  if (m === "pets") return item.category === "pets" || item.who === "pets";
  if (m === "together") return item.who === "together";
  if (item.who === m) return true;
  if (item.who === "pets") return CONFIG.petCare === m;
  // Couple todos belong to the adults; other Family items belong to everyone.
  if (item.who === "together") return item.category !== "todos" || CONFIG.adults.includes(m);
  return false;
}
function visible(item) {
  return matchesMember(item) && (state.showDone || !item.done);
}
function openItems() { return state.items.filter((i) => !i.done); }
// Highlighted items always sort first within their section.
function byHighlightThenDate(a, b) {
  if (!!a.highlighted !== !!b.highlighted) return a.highlighted ? -1 : 1;
  return (effDate(a) || "9999").localeCompare(effDate(b) || "9999");
}
function sectionHasHighlight(category) {
  return state.items.some((i) => i.category === category && i.highlighted && !i.done);
}
function headsUpItems() {
  return state.items
    .filter((i) => visible(i) && (i.headsUp ||
      (i.date && !SCHEDULE_CATEGORIES.includes(i.category) && daysUntil(effDate(i)) <= 2)))
    .sort(byHighlightThenDate);
}
// Entries falling on one day. Daily chores live in the todos tile only.
function itemsOn(iso) {
  return state.items.filter((i) => !(i.category === "todos" && i.recurring === "Every day") &&
    occurrences(i, iso, iso).length);
}
// A check-off belongs to the stored date, not to later repeats.
function doneOn(item, iso) { return item.done && (!item.recurring || item.date === iso); }

/* ---------- Check-off + daily repeat ---------- */
function setDone(item, done) {
  item.done = done;
  item.doneAt = done ? Date.now() : null;
  item.doneBy = done ? state.actingAs : "";
  persist();
  renderAll();
  if (done) showToast("Checked off: " + item.title);
}
// Daily chores reopen each new day.
function rollDailyItems() {
  const t = todayIso();
  let changed = false;
  state.items.forEach((i) => {
    if (i.recurring !== "Every day") return;
    if (i.done && (!i.doneAt || isoOf(new Date(i.doneAt)) !== t)) {
      i.done = false; i.doneBy = ""; i.doneAt = null; changed = true;
    }
    if (i.date && i.date < t && !i.done) { i.date = t; changed = true; }
  });
  if (changed) persist();
}
function doneText(item) {
  if (!item.done || !item.doneAt) return "";
  const day = isoOf(new Date(item.doneAt));
  return "Done" + (item.doneBy ? " by " + whoName(item.doneBy) : "") + " · " +
    (day === todayIso() ? "" : fmtDate(day) + " ") + fmtClock(item.doneAt);
}
function actingAsSelect() {
  const label = el("label", "acting-as", "Checking off as ");
  const select = el("select");
  option(select, "", "not said");
  CONFIG.members.forEach((m) => option(select, m.id, m.name));
  select.value = state.actingAs;
  select.addEventListener("change", () => { state.actingAs = select.value; persist(); renderAll(); });
  label.appendChild(select);
  return label;
}

/* ---------- Hero (daily overview image placeholder) ---------- */
function heroCaption() {
  const t = todayIso();
  const solid = openItems().filter((i) => !isTentative(i) && !["finances", "todos", ...SCHEDULE_CATEGORIES].includes(i.category));
  const todays = solid.filter((i) => effDate(i) === t);
  const soon = solid
    .filter((i) => effDate(i) > t && daysUntil(effDate(i)) <= 7)
    .sort(byHighlightThenDate);
  const parts = [];
  if (todays.length) parts.push("Today: " + cleanTitle(todays[0].title));
  if (soon.length) parts.push("Coming up: " + cleanTitle(soon[0].title) + " (" + fmtDate(effDate(soon[0])) + ")");
  return parts.length ? parts.join(" · ") : "A quiet day — nothing big on the board";
}
function renderHero() {
  byId("heroDate").textContent =
    new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + " · " + CONFIG.town;
  const caption = (state.hero && state.hero.date === todayIso() && state.hero.caption)
    ? state.hero.caption : heroCaption();
  byId("heroCaptionText").textContent = caption;
  const art = byId("heroArt");
  if (state.hero && state.hero.imageUrl) {
    art.style.backgroundImage = "url(" + JSON.stringify(state.hero.imageUrl) + ")";
    art.classList.add("has-image");
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", caption);
  }
}

/* ---------- Command bar ---------- */
function renderMemberBar() {
  const bar = byId("memberBar");
  clear(bar);
  const entries = [{ id: "all", name: "All", dot: "dot-all", tip: "Everyone's items. This picks whose items; the All switch picks how much." }]
    .concat([{ id: "together", name: "Family", dot: "dot-together", tip: "Only joint Family items" }])
    .concat(CONFIG.members.map((m) => ({ id: m.id, name: m.name, dot: m.dot, tip: m.name + "'s items, plus Family items" })))
    .concat([{ id: "pets", name: "Pets", dot: "dot-pets", tip: "Pet items and pet chores" }]);
  entries.forEach((m) => {
    const active = state.activeMember === m.id;
    const btn = button("member-pill" + (active ? " is-active" : ""), null, () => {
      state.activeMember = m.id;
      persist();
      renderAll();
    });
    btn.title = m.tip;
    btn.setAttribute("aria-pressed", String(active));
    btn.appendChild(el("span", "dot " + m.dot));
    btn.appendChild(document.createTextNode(m.name));
    bar.appendChild(btn);
  });
}

/* ---------- Tiles ---------- */
function renderBriefing() {
  const t = todayIso();
  const todays = openItems()
    .filter((i) => effDate(i) === t && matchesMember(i) &&
      !["finances", "todos", "meals", ...SCHEDULE_CATEGORIES].includes(i.category))
    .sort(byHighlightThenDate);
  const solid = todays.filter((i) => !isTentative(i));
  const maybe = todays.length - solid.length;
  const heads = headsUpItems().filter((i) => !i.done);
  const pending = state.plans.filter((p) => p.status === "pending").length;
  byId("briefingHeadline").textContent = solid.length
    ? cleanTitle(solid[0].title) + (solid[0].timeLabel ? " — " + solid[0].timeLabel + "." : ".")
    : "A calm day on the board.";
  const bits = [];
  if (solid.length > 1) bits.push((solid.length - 1) + " more thing" + (solid.length > 2 ? "s" : "") + " today.");
  if (maybe) bits.push(maybe + " tentative, not settled.");
  bits.push(heads.length
    ? heads.length + " heads-up" + (heads.length > 1 ? "s need" : " needs") + " attention."
    : "Nothing needs action right now.");
  if (pending) bits.push(pending + " plan request" + (pending > 1 ? "s" : "") + " waiting for an answer.");
  byId("briefingCopy").textContent = bits.join(" ");

  const members = CONFIG.members.map((m) => m.id);
  const home = members.filter((id) => state.presence[id] && state.presence[id].status === "home");
  const known = members.filter((id) => state.presence[id] && state.presence[id].status !== "unknown");
  byId("homeTonightMetric").textContent = known.length ? home.length + "/" + members.length : "–";
  byId("openHeadsUpCount").textContent = heads.length;
  byId("financesMetric").textContent = openItems().filter((i) => i.category === "finances").length;
  setPills("briefing", [["From the board"]]);
}

const WEATHER_CODES = {
  0: ["Clear sky", "☀️"], 1: ["Mostly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Foggy", "🌫️"], 51: ["Light drizzle", "🌦️"],
  61: ["Light rain", "🌧️"], 63: ["Rain", "🌧️"], 71: ["Light snow", "🌨️"],
  73: ["Snow", "❄️"], 80: ["Showers", "🌦️"], 95: ["Thunderstorm", "⛈️"],
};
async function fetchWeather() {
  try {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + CONFIG.weather.latitude +
      "&longitude=" + CONFIG.weather.longitude +
      "&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code" +
      "&daily=temperature_2m_max,temperature_2m_min,weather_code" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=" +
      encodeURIComponent(CONFIG.timezone) + "&forecast_days=2";
    const res = await fetch(url);
    if (!res.ok) throw new Error("weather " + res.status);
    const data = await res.json();
    const cur = WEATHER_CODES[data.current.weather_code] || ["Fair", "⛅"];
    const tom = WEATHER_CODES[data.daily.weather_code[1]] || ["Fair", "⛅"];
    state.weatherCache = {
      fetchedAt: Date.now(),
      temp: Math.round(data.current.temperature_2m),
      feels: Math.round(data.current.apparent_temperature),
      wind: Math.round(data.current.wind_speed_10m),
      cond: cur[0], icon: cur[1],
      hi: Math.round(data.daily.temperature_2m_max[0]),
      lo: Math.round(data.daily.temperature_2m_min[0]),
      tomorrowHi: Math.round(data.daily.temperature_2m_max[1]),
      tomorrowCond: tom[0],
    };
    weatherFailed = false;
    persist();
  } catch (e) {
    weatherFailed = true;
  }
  renderWeather();
}
function renderWeather() {
  byId("weatherLabel").textContent = (CONFIG.town + " weather").toUpperCase();
  const w = state.weatherCache;
  const live = !!w && !weatherFailed && Date.now() - w.fetchedAt < 3900000;
  setPills("weather", [live ? ["● Live", "good"]
    : [w ? "Offline · read " + staleText(w.fetchedAt) : "Offline"]]);
  if (!w) {
    byId("weatherTemp").textContent = "–°";
    byId("weatherCond").textContent = weatherFailed ? "Weather unavailable" : "Loading…";
    byId("weatherRange").textContent = weatherFailed ? "Check the CONFIG coordinates, or you're offline" : "";
    return;
  }
  byId("weatherTemp").textContent = w.temp + "°";
  byId("weatherIcon").textContent = w.icon;
  if (showWeatherDetail) {
    byId("weatherCond").textContent = "Feels " + w.feels + "° · Wind " + w.wind + " mph";
    byId("weatherRange").textContent = "Tomorrow: " + w.tomorrowHi + "° " + w.tomorrowCond;
  } else {
    byId("weatherCond").textContent = w.cond;
    byId("weatherRange").textContent = "H " + w.hi + "° · L " + w.lo + "° · Tap for details";
  }
}

// Soonest solid, dated, open entry from today (tentative never counts).
function nextSolid(filter) {
  const t = todayIso();
  const end = addDaysIso(t, 800);
  let best = null;
  openItems().forEach((i) => {
    if (isTentative(i) || i.recurring === "Every day" || !filter(i)) return;
    const iso = effDate(i);
    if (iso >= t && iso <= end && (!best || iso < best.iso)) best = { item: i, iso };
  });
  return best;
}
function renderClock() {
  const now = new Date();
  byId("liveClock").textContent = fmtClock(now.getTime());
  byId("liveDateLine").textContent =
    now.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + CONFIG.town;
  const mins = now.getHours() * 60 + now.getMinutes();
  byId("dayProgressFill").style.width = Math.min(100, Math.max(4, Math.round((mins / 1440) * 100))) + "%";

  const next = nextSolid((i) => matchesMember(i) && i.category !== "finances");
  const titleNode = byId("nextUpTitle");
  clear(titleNode);
  setPills("clock", [[now.toLocaleDateString([], { weekday: "long" })]]);
  glowTile("clock", next && next.item.highlighted);
  if (!next) {
    titleNode.appendChild(el("span", "", "Nothing scheduled"));
    byId("nextUpCountdown").textContent = "Clear";
    byId("nextUpDetail").textContent = "Add something with + Add";
    return;
  }
  const item = next.item;
  titleNode.appendChild(el("span", "dot " + (PEOPLE[item.who] || PEOPLE.together).dot));
  titleNode.appendChild(el("span", "", item.title));
  byId("nextUpCountdown").textContent = relDate(next.iso);
  byId("nextUpDetail").textContent =
    [item.highlighted ? "★ Highlighted" : "", item.timeLabel, item.location,
      DRAWER_META[item.category] ? DRAWER_META[item.category].title : ""]
      .filter(Boolean).join(" · ");
}

function itemRow(item, opts) {
  opts = opts || {};
  const row = el("div", (opts.drawer ? "drawer-item" : "headsup-item") +
    (item.done ? " is-done" : "") + (item.headsUp && !opts.drawer ? " is-urgent-card" : "") +
    (isTentative(item) ? " is-tentative" : "") +
    (item.highlighted && !item.done ? " is-highlighted" : ""));
  const check = button("check-box" + (item.done ? " is-checked" : ""), item.done ? "✓" : "",
    () => setDone(item, !item.done));
  check.setAttribute("aria-label", (item.done ? "Reopen " : "Mark done: ") + item.title);
  row.appendChild(check);

  const body = el("div", opts.drawer ? "drawer-item-content" : "headsup-body");
  if (opts.drawer) {
    const top = el("div", "drawer-item-top");
    top.appendChild(el("span", "drawer-item-title", item.title));
    if (item.category === "finances" && item.amount !== null && item.amount !== undefined && item.amount !== "") {
      const amt = Number(item.amount);
      top.appendChild(el("span", "amount-badge " + (amt >= 0 ? "is-in" : "is-out"),
        (amt >= 0 ? "+$" : "-$") + Math.abs(amt).toFixed(2)));
    }
    body.appendChild(top);
  } else {
    body.appendChild(el("div", "headsup-title", item.title));
  }
  if (item.detail) body.appendChild(el("p", opts.drawer ? "drawer-item-detail" : "headsup-detail", item.detail));
  const meta = el("div", "meta-row");
  meta.appendChild(personBadge(item.who, item.category));
  if (item.headsUp) meta.appendChild(el("span", "tag-pill is-urgent", "Action"));
  if (item.firmness === "key") meta.appendChild(el("span", "tag-pill is-key", "Key"));
  if (isTentative(item)) meta.appendChild(el("span", "tag-pill is-tentative", "Tentative"));
  if (item.highlighted && !item.done) meta.appendChild(el("span", "tag-pill is-highlight", "★ Highlighted"));
  const date = effDate(item);
  const when = [date ? relDate(date) : "", item.timeLabel, item.location, item.recurring]
    .filter(Boolean).join(" · ");
  if (when) meta.appendChild(el("span", "", when));
  if (item.done && doneText(item)) meta.appendChild(el("span", "", doneText(item)));
  if (item.source) meta.appendChild(el("span", "", "· " + item.source));
  body.appendChild(meta);

  const actions = el("div", "drawer-item-actions");
  actions.appendChild(highlightToggle(item));
  actions.appendChild(button("text-action", "Edit", () => openModal(item.category, item)));
  actions.appendChild(button("text-action is-danger", "Delete", () => {
    state.items = state.items.filter((i) => i.id !== item.id);
    state.plans.forEach((p) => { if (p.itemId === item.id) { p.status = "cancelled"; p.itemId = ""; } });
    persist();
    renderAll();
    showToast("Deleted: " + item.title);
  }));
  body.appendChild(actions);
  row.appendChild(body);
  return row;
}

// Tiny checkbox-plus-star toggle: flag an item as more important.
function highlightToggle(item) {
  const btn = button("highlight-toggle" + (item.highlighted ? " is-on" : ""), null, () => {
    item.highlighted = !item.highlighted;
    persist();
    renderAll();
    showToast(item.highlighted ? "★ Highlighted: " + item.title : "Highlight removed: " + item.title);
  });
  btn.setAttribute("aria-pressed", String(!!item.highlighted));
  btn.title = item.highlighted ? "Remove highlight" : "Highlight — pin to the head of the dashboard";
  btn.setAttribute("aria-label", (item.highlighted ? "Remove highlight from " : "Highlight ") + item.title);
  btn.appendChild(el("span", "highlight-box", item.highlighted ? "✓" : ""));
  btn.appendChild(el("span", "highlight-star", "★"));
  return btn;
}

function renderHighlighted() {
  const list = byId("highlightList");
  clear(list);
  const items = state.items
    .filter((i) => i.highlighted && !i.done && matchesMember(i))
    .sort(byHighlightThenDate);
  byId("highlightStrip").hidden = !items.length || !TILE_BY_ID.highlighted.enabled;
  byId("highlightCount").textContent = items.length;
  items.forEach((i) => list.appendChild(itemRow(i)));
}

function renderHeadsUp() {
  const list = byId("headsUpList");
  clear(list);
  const items = headsUpItems();
  const open = items.filter((i) => !i.done).length;
  setPills("headsup", [[open ? open + " open" : "All clear"]]);
  glowTile("headsup", items.some((i) => i.highlighted && !i.done));
  if (!items.length) {
    list.appendChild(el("div", "empty-box", "All clear — nothing waiting on attention."));
    return;
  }
  items.forEach((i) => list.appendChild(itemRow(i)));
}

function renderTonight() {
  const stack = byId("pulseStack");
  clear(stack);
  const t = todayIso();
  const dinner = openItems().find((i) => i.category === "meals" && i.bucket === "week" && i.date === t);
  const members = CONFIG.members.map((m) => m.id);
  const home = members.filter((id) => state.presence[id] && state.presence[id].status === "home");
  const out = members.filter((id) => state.presence[id] && ["out", "working"].includes(state.presence[id].status));
  const known = home.length + out.length;
  setPills("tonight", [[known ? home.length + "/" + members.length + " home" : "Presence not set"]]);

  const addRow = (k, v, sub) => {
    const row = el("div", "pulse-row");
    row.appendChild(el("span", "pulse-k", k));
    row.appendChild(el("span", "pulse-v", v));
    if (sub) row.appendChild(el("span", "pulse-sub", sub));
    stack.appendChild(row);
  };
  addRow("Dinner", dinner ? cleanTitle(dinner.title) : "Not planned yet",
    dinner ? "" : "Add it in the Meals drawer");
  addRow("Home", home.length ? home.map((id) => PEOPLE[id].name).join(", ") : "Not set",
    known ? "" : "Tap a status on Family Radar");
  addRow("Out", out.length ? out.map((id) => PEOPLE[id].name).join(", ") : "—");
  const tonight = itemsOn(t)
    .filter((i) => !doneOn(i, t) && matchesMember(i) && !["meals", "finances", "todos"].includes(i.category))
    .sort(byHighlightThenDate);
  addRow("Tonight", tonight.length
    ? tonight.map((i) => i.title + (isTentative(i) ? " (tentative)" : "")).join(" · ")
    : "Nothing on the board");
}

function renderTodosTile() {
  const node = byId("todosQuick");
  clear(node);
  const t = todayIso();
  const todos = state.items.filter((i) => i.category === "todos" && visible(i));
  const due = todos.filter((i) => !i.date || daysUntil(i.date) <= 7 || i.highlighted);
  const open = due.filter((i) => !i.done).length;
  setPills("todos", [[open ? open + " open" : "Nothing owed"]]);
  glowTile("todos", due.some((i) => i.highlighted && !i.done));
  if (!due.length) {
    node.appendChild(el("div", "quick-line muted", "Nothing owed today"));
    return;
  }
  node.appendChild(actingAsSelect());
  ["me", "spouse", "together", "child1", "child2", "pets"]
    .concat(CONFIG.members.map((m) => m.id))
    .filter((who, n, all) => all.indexOf(who) === n)
    .forEach((who) => {
      const mine = due.filter((i) => i.who === who).sort(byHighlightThenDate);
      if (!mine.length) return;
      node.appendChild(el("div", "todo-group", whoName(who, "todos")));
      mine.forEach((i) => {
        const row = el("div", "todo-line" + (i.done ? " is-done" : "") +
          (i.highlighted && !i.done ? " is-highlighted" : "") + (isTentative(i) ? " is-tentative" : ""));
        const check = button("check-box" + (i.done ? " is-checked" : ""), i.done ? "✓" : "",
          () => setDone(i, !i.done));
        check.setAttribute("aria-label", (i.done ? "Reopen " : "Mark done: ") + i.title);
        row.appendChild(check);
        const body = el("div", "todo-body");
        body.appendChild(el("span", "todo-title", i.title));
        const sub = i.done ? doneText(i)
          : [i.date && i.date !== t ? relDate(i.date) : "", i.timeLabel, i.recurring === "Every day" ? "Daily" : ""]
            .filter(Boolean).join(" · ");
        if (sub) body.appendChild(el("span", "todo-sub", sub));
        row.appendChild(body);
        node.appendChild(row);
      });
    });
}

function medState() {
  return state.medLog[todayIso()] || { am: false, pm: false };
}
function renderPetsTile() {
  const label = byId("petsTileLabel");
  const pills = byId("medPills");
  clear(pills);
  const roster = CONFIG.pets.map((p) => p.name).join(" · ");
  const reminder = openItems().filter((i) => i.category === "pets" && matchesMember(i)).sort(byHighlightThenDate)[0];
  const footer = reminder ? cleanTitle(reminder.title) + (reminder.date ? " · " + relDate(reminder.date) : "") : roster;
  glowTile("pets", sectionHasHighlight("pets"));
  byId("petsTileFoot").textContent = footer;
  if (!CONFIG.medRoutine) {
    label.textContent = "PETS";
    setPills("pets", []);
    return;
  }
  label.textContent = (CONFIG.medRoutine.pet + "'s meds").toUpperCase();
  const meds = medState();
  const given = Number(meds.am) + Number(meds.pm);
  setPills("pets", [[given === 2 ? "All given today" : given + "/2 given", given === 2 ? "good" : ""]]);
  [["am", CONFIG.medRoutine.amLabel], ["pm", CONFIG.medRoutine.pmLabel]].forEach(([slot, text]) => {
    const btn = button("tile-med-pill" + (meds[slot] ? " is-done" : ""), null, () => toggleMed(slot));
    btn.appendChild(el("span", "", text));
    btn.appendChild(el("span", "med-state", meds[slot] ? "✓" : "Due"));
    pills.appendChild(btn);
  });
}
function toggleMed(slot) {
  const meds = medState();
  meds[slot] = !meds[slot];
  state.medLog[todayIso()] = meds;
  persist();
  renderPetsTile();
  if (activeDrawer === "pets") renderDrawer();
  showToast(meds.am && meds.pm ? "Meds all done for today ✓"
    : slot.toUpperCase() + " dose " + (meds[slot] ? "given" : "unchecked"));
}

/* ---------- Planning: request and confirm ---------- */
const otherAdult = (id) => CONFIG.adults.find((a) => a !== id) || id;
function confirmPlan(plan, firmness) {
  const item = {
    id: newId("item"), title: plan.title, detail: plan.note, category: "dates", kind: "event",
    who: "together", date: plan.date, timeLabel: plan.timeLabel, location: "", amount: null,
    direction: "", bucket: "", source: "Manual", done: false, doneBy: "", doneAt: null,
    recurring: "", headsUp: false, highlighted: false, firmness,
  };
  state.items.unshift(item);
  plan.status = "confirmed";
  plan.itemId = item.id;
  persist();
  renderAll();
  showToast("Confirmed and on the board: " + plan.title);
}
function setPlanStatus(plan, status) {
  if (plan.itemId) state.items = state.items.filter((i) => i.id !== plan.itemId);
  plan.status = status;
  plan.itemId = "";
  persist();
  renderAll();
  showToast("Plan " + status + ": " + plan.title);
}
function renderPlanning() {
  const list = byId("planList");
  clear(list);
  const t = todayIso();
  const pending = state.plans.filter((p) => p.status === "pending");
  setPills("planning", [[pending.length ? pending.length + " awaiting reply" : "Nothing pending"]]);
  // Confirmed plans drop off once their day has passed; the board item stays.
  const shown = state.plans.filter((p) => {
    if (p.status !== "confirmed") return true;
    const item = state.items.find((i) => i.id === p.itemId);
    return !!item && item.date >= t;
  });
  if (!shown.length) {
    list.appendChild(el("div", "empty-box", "No plan requests. Use + New Plan to ask the other adult."));
    return;
  }
  const rank = { pending: 0, confirmed: 1, declined: 2, cancelled: 3 };
  shown.slice().sort((a, b) => rank[a.status] - rank[b.status]).forEach((plan) => {
    const item = plan.itemId && state.items.find((i) => i.id === plan.itemId);
    const from = whoName(plan.from);
    const to = whoName(otherAdult(plan.from));
    const card = el("div", "plan-card is-" + plan.status);
    card.appendChild(el("div", "headsup-title", item ? item.title : plan.title));
    const date = item ? item.date : plan.date;
    card.appendChild(el("div", "plan-meta",
      [fmtDate(date), item ? item.timeLabel : plan.timeLabel, "Asked by " + from].filter(Boolean).join(" · ")));
    if (plan.note && plan.status === "pending") card.appendChild(el("p", "headsup-detail", plan.note));
    card.appendChild(el("div", "plan-state", {
      pending: "Waiting for " + to + " — not on the board yet",
      confirmed: "Confirmed by " + to + " — on the board",
      declined: "Declined by " + to + " — not on the board",
      cancelled: "Cancelled — not on the board",
    }[plan.status]));
    const actions = el("div", "drawer-item-actions");
    if (plan.status === "pending") {
      actions.appendChild(button("btn btn-primary btn-sm", to + ": Confirm", () => confirmPlan(plan, "fixed")));
      actions.appendChild(button("btn btn-soft btn-sm", to + ": Confirm as key", () => confirmPlan(plan, "key")));
      actions.appendChild(button("text-action", to + ": Decline", () => setPlanStatus(plan, "declined")));
      actions.appendChild(button("text-action is-danger", from + ": Cancel", () => setPlanStatus(plan, "cancelled")));
    } else if (plan.status === "confirmed") {
      actions.appendChild(button("text-action is-danger", "Cancel plan", () => setPlanStatus(plan, "cancelled")));
    } else {
      actions.appendChild(button("text-action", "Dismiss", () => {
        state.plans = state.plans.filter((p) => p !== plan);
        persist();
        renderAll();
      }));
    }
    card.appendChild(actions);
    list.appendChild(card);
  });
}

/* ---------- Plan a day ---------- */
const DAY_GOALS = {
  dinner:   { label: "Dinner together", people: "everyone", from: 17 * 60, to: 20 * 60 },
  bothfree: { label: "Both free",       people: "adults",   from: 17 * 60, to: 22 * 60 },
  family:   { label: "Family time",     people: "everyone", from: 17 * 60, to: 21 * 60, weekendFrom: 9 * 60 },
  open:     { label: "Open day",        people: "everyone", from: 8 * 60,  to: 21 * 60 },
};
// "7 PM", "3:00–4:15 PM", "9:00 AM–5:00 PM", "All day" -> minutes, or null.
function timeRange(label) {
  const text = String(label || "").toLowerCase();
  if (text.includes("all day")) return { from: 0, to: 24 * 60 };
  const m = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?:\s*(?:–|—|-|to)\s*(\d{1,2})(?::(\d{2}))?)?\s*(am|pm)/);
  if (!m) return null;
  const mins = (h, min, half) => (Number(h) % 12 + (half === "pm" ? 12 : 0)) * 60 + Number(min || 0);
  const endHalf = m[6] || m[3];
  let from = mins(m[1], m[2], m[3] || endHalf);
  if (!m[4]) return { from, to: from + 90 };
  const to = mins(m[4], m[5], endHalf);
  if (!m[3] && from > to) from -= 12 * 60; // "11:00–1:00 PM"
  return { from, to };
}
function scoreDay(iso, goalKey) {
  const goal = DAY_GOALS[goalKey];
  const d = dateOf(iso);
  const dow = d.getDay();
  const weekend = dow === 0 || dow === 6;
  const from = weekend && goal.weekendFrom ? goal.weekendFrom : goal.from;
  const people = goal.people === "adults" ? CONFIG.adults : CONFIG.members.map((m) => m.id);
  let score = 100;
  const reasons = [];
  const off = (points, text) => { score -= points; reasons.push("−" + points + "  " + text); };
  itemsOn(iso).forEach((i) => {
    if (doneOn(i, iso) || ["meals", "finances", "todos"].includes(i.category)) return;
    if (i.who !== "together" && !people.includes(i.who)) return;
    const name = whoName(i.who) + ": " + cleanTitle(i.title) + (i.timeLabel ? " (" + i.timeLabel + ")" : "");
    if (isTentative(i)) {
      if (state.planTentative) off(10, "Caution, tentative — " + name);
      else reasons.push("Not counted, tentative — " + name);
      return;
    }
    if (i.kind === "birthday" || i.kind === "holiday") { off(5, "Caution — " + name); return; }
    const range = timeRange(i.timeLabel);
    if (!range) { off(15, "Caution, time not set — " + name); return; }
    if (range.from < goal.to && range.to > from) {
      off(i.firmness === "key" ? 50 : 40, "Blocker" + (i.firmness === "key" ? " (key)" : "") + " — " + name);
    } else if (goalKey === "open") {
      off(25, "Blocker — " + name);
    } else if (range.to <= from && from - range.to < 60) {
      off(10, "Caution, ends close to the start — " + name);
    }
  });
  if (goalKey === "family" || goalKey === "open") {
    if (!weekend) off(15, "Weekday");
  } else if (dow >= 1 && dow <= 4) {
    off(5, "School or work night");
  }
  const away = daysUntil(iso);
  if (away) off(away, away + " day" + (away > 1 ? "s" : "") + " away");
  if (state.plans.some((p) => p.status === "pending" && p.date === iso)) {
    reasons.push("Note — a plan request is pending for this day");
  }
  return { iso, score: Math.max(0, score), reasons };
}
function renderPlanDay() {
  const select = byId("planGoal");
  select.value = state.planGoal;
  byId("planTentative").checked = state.planTentative;
  const goal = DAY_GOALS[state.planGoal] || DAY_GOALS.dinner;
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const days = [];
  for (let n = nowMins >= goal.from ? 1 : 0; n < 14; n++) {
    days.push(scoreDay(addDaysIso(todayIso(), n), DAY_GOALS[state.planGoal] ? state.planGoal : "dinner"));
  }
  days.sort((a, b) => b.score - a.score || a.iso.localeCompare(b.iso));
  setPills("planday", [["Next 2 weeks"], ["100 = best fit"]]);
  const list = byId("planDayList");
  clear(list);
  days.slice(0, 4).forEach((day) => {
    const row = el("div", "fit-row");
    const head = el("div", "fit-head");
    head.appendChild(el("strong", "", fmtDate(day.iso)));
    head.appendChild(el("span", "pill", "Fit " + day.score + "/100"));
    head.appendChild(button("inline-link", "Request this", () =>
      openPlanModal({ title: goal.label, date: day.iso })));
    row.appendChild(head);
    const why = el("ul", "fit-why");
    (day.reasons.length ? day.reasons : ["Nothing on the board gets in the way"])
      .forEach((r) => why.appendChild(el("li", "", r)));
    row.appendChild(why);
    list.appendChild(row);
  });
}

/* ---------- Family radar ---------- */
const PRESENCE_ORDER = ["unknown", "home", "out", "working"];
const PRESENCE_LABEL = { unknown: "Not set", home: "Home", out: "Out", working: "Working" };
function staleText(updatedAt) {
  if (!updatedAt) return "never updated";
  const mins = Math.round((Date.now() - updatedAt) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + "m ago";
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return hrs + "h ago";
  return Math.round(hrs / 24) + "d ago";
}
function renderRadar() {
  const grid = byId("radarGrid");
  clear(grid);
  setPills("radar", [["Tap status to update"]]);
  CONFIG.members.forEach((m) => {
    const pres = state.presence[m.id] || { status: "unknown", note: "", updatedAt: null };
    const dimmed = !["all", "together", m.id].includes(state.activeMember);
    const next = nextSolid((i) => i.who === m.id);
    const card = el("div", "radar-mini" + (dimmed ? " is-dimmed" : "") +
      (next && next.item.highlighted ? " is-highlighted" : ""));
    const top = el("div", "radar-mini-top");
    const person = el("div", "radar-person");
    person.appendChild(el("span", "avatar " + m.avatar, m.initials));
    const names = el("div");
    names.appendChild(el("span", "radar-name", m.name));
    names.appendChild(el("span", "radar-role", m.role));
    person.appendChild(names);
    top.appendChild(person);
    const btn = button("presence-btn " +
      (pres.status === "home" ? "is-home" : pres.status === "unknown" ? "" : "is-out"),
      PRESENCE_LABEL[pres.status] + " ↻", () => {
        const status = PRESENCE_ORDER[(PRESENCE_ORDER.indexOf(pres.status) + 1) % PRESENCE_ORDER.length];
        state.presence[m.id] = { status, note: pres.note || "", updatedAt: Date.now() };
        persist();
        renderAll();
        showToast(m.name + ": " + PRESENCE_LABEL[status]);
      });
    btn.title = "Tap to cycle Not set / Home / Out / Working";
    top.appendChild(btn);
    card.appendChild(top);
    card.appendChild(el("div", "radar-status",
      next ? next.item.title + " · " + relDate(next.iso) : "Nothing scheduled"));
    if (pres.note) card.appendChild(el("p", "radar-note", pres.note));
    card.appendChild(el("span", "radar-stale", "Presence updated " + staleText(pres.updatedAt)));
    grid.appendChild(card);
  });
}

/* ---------- This week ---------- */
function renderWeek() {
  const list = byId("weekList");
  clear(list);
  const t = todayIso();
  setPills("week", [[fmtDate(t) + " – " + fmtDate(addDaysIso(t, 6))]]);
  let total = 0;
  let glow = false;
  for (let n = 0; n < 7; n++) {
    const iso = addDaysIso(t, n);
    const d = dateOf(iso);
    const label = n === 0 ? "Today" : n === 1 ? "Tomorrow" : d.toLocaleDateString([], { weekday: "short" });
    const items = itemsOn(iso)
      .filter((i) => matchesMember(i) && (state.showDone || !doneOn(i, iso)))
      .sort(byHighlightThenDate);
    total += items.length;
    const starred = items.some((i) => i.highlighted && !doneOn(i, iso));
    glow = glow || starred;
    const expanded = expandedDays.has(iso);
    const chip = el("div", "day-chip" + (n === 0 ? " is-today" : "") + (expanded ? " is-expanded" : "") +
      (starred ? " is-highlighted" : ""));
    const head = button("day-chip-head", null, () => {
      if (expandedDays.has(iso)) expandedDays.delete(iso); else expandedDays.add(iso);
      renderWeek();
    });
    head.setAttribute("aria-expanded", String(expanded));
    const titleGroup = el("div", "day-title-group");
    titleGroup.appendChild(el("span", "day-name", label));
    titleGroup.appendChild(el("span", "day-date", d.toLocaleDateString([], { month: "short", day: "numeric" })));
    head.appendChild(titleGroup);
    const right = el("div", "day-summary-right");
    const dots = el("span", "day-dots");
    [...new Set(items.map((i) => (PEOPLE[i.who] || PEOPLE.together).dot))]
      .forEach((dot) => dots.appendChild(el("span", "dot " + dot)));
    right.appendChild(dots);
    right.appendChild(el("span", "", (starred ? "★ " : "") + (items.length ? String(items.length) : "Open")));
    head.appendChild(right);
    chip.appendChild(head);

    const expand = el("div", "day-expand");
    if (!expanded) expand.inert = true;
    const inner = el("div", "day-expand-inner");
    const events = el("div", "day-events");
    if (!items.length) events.appendChild(el("div", "day-empty", "Open day — together time counts too"));
    items.forEach((item) => {
      const done = doneOn(item, iso);
      const row = el("div", "event-item" + (item.highlighted && !done ? " is-highlighted" : "") +
        (isTentative(item) ? " is-tentative" : "") + (done ? " is-done" : ""));
      const main = el("div", "event-main");
      main.appendChild(el("span", "dot " + (PEOPLE[item.who] || PEOPLE.together).dot));
      main.appendChild(el("span", "event-title", item.title));
      if (isTentative(item)) main.appendChild(el("span", "tag-pill is-tentative", "Tentative"));
      if (item.firmness === "key") main.appendChild(el("span", "tag-pill is-key", "Key"));
      row.appendChild(main);
      row.appendChild(el("span", "event-time", item.timeLabel || ""));
      row.appendChild(highlightToggle(item));
      events.appendChild(row);
    });
    events.appendChild(button("inline-link", "+ Add to " + label, () => openModal("children", null, iso)));
    inner.appendChild(events);
    expand.appendChild(inner);
    chip.appendChild(expand);
    list.appendChild(chip);
  }
  glowTile("week", glow);
  if (!total) list.insertBefore(el("div", "day-empty", "Nothing scheduled this week."), list.firstChild);
}

function quickLines(nodeId, lines) {
  const node = byId(nodeId);
  clear(node);
  if (!lines.length) {
    node.appendChild(el("div", "quick-line muted", "Nothing coming up — add it in the drawer."));
    return;
  }
  lines.slice(0, 3).forEach(([strong, rest, muted, who]) => {
    const line = el("div", "quick-line" + (muted ? " muted" : ""));
    if (who) line.appendChild(el("span", "dot " + (PEOPLE[who] || PEOPLE.together).dot));
    if (strong) line.appendChild(el("strong", "", " " + strong + " "));
    line.appendChild(document.createTextNode(rest));
    node.appendChild(line);
  });
}
function renderMealsTile() {
  const t = todayIso();
  const meals = openItems().filter((i) => i.category === "meals" && matchesMember(i));
  const tonight = meals.find((i) => i.bucket === "week" && i.date === t);
  const tomorrow = meals.find((i) => i.bucket === "week" && i.date === addDaysIso(t, 1));
  const request = meals.find((i) => i.bucket === "requests");
  setPills("meals", [[tonight ? "Dinner planned" : "Dinner open"]]);
  glowTile("meals", sectionHasHighlight("meals"));
  quickLines("mealsQuick", [
    tonight && ["Tonight:", cleanTitle(tonight.title)],
    tomorrow && ["Tomorrow:", cleanTitle(tomorrow.title)],
    request && ["Requested:", cleanTitle(request.title), true],
  ].filter(Boolean));
}
function renderSchoolTile() {
  const items = openItems()
    .filter((i) => i.category === "children" && matchesMember(i))
    .sort(byHighlightThenDate);
  setPills("school", [[items.length + " open"]]);
  glowTile("school", items.some((i) => i.highlighted));
  quickLines("schoolQuick", items.map((i) => [
    i.date ? relDate(i.date) + ":" : "", i.title + (isTentative(i) ? " (tentative)" : ""), false, i.who,
  ]));
}

/* ---------- All view ---------- */
function allGroup(title, dot, items, emptyText, highlight) {
  const group = el("section", "all-group" + (highlight ? " has-highlight" : ""));
  const head = el("div", "all-group-head");
  head.appendChild(el("span", "dot " + dot));
  head.appendChild(el("span", "", title));
  head.appendChild(el("span", "count-pill", items.filter((i) => !i.done).length + " open"));
  group.appendChild(head);
  if (!items.length) group.appendChild(el("div", "empty-box", emptyText));
  items.forEach((i) => group.appendChild(itemRow(i, { drawer: true })));
  return group;
}
function renderAllView() {
  const wrap = byId("allGroups");
  clear(wrap);
  const t = todayIso();
  // Today up top (money stays in its own group at the bottom).
  const today = state.items
    .filter((i) => i.category !== "finances" && visible(i) &&
      (occurrences(i, t, t).length || (i.category === "todos" && i.recurring === "Every day")))
    .sort(byHighlightThenDate);
  wrap.appendChild(allGroup("Today", "dot-together", today, "Nothing on the board for today.",
    today.some((i) => i.highlighted && !i.done)));
  // Money last, always.
  DRAWERS.map((d) => d.key).filter((k) => k !== "finances").concat(["finances"]).forEach((key) => {
    const items = state.items.filter((i) => i.category === key && visible(i)).sort(byHighlightThenDate);
    wrap.appendChild(allGroup(DRAWER_META[key].title, DRAWER_META[key].dot, items,
      "Nothing here yet.", sectionHasHighlight(key)));
  });
}

/* ---------- Year view ---------- */
function renderYearView() {
  byId("yearTitle").textContent = yearShown;
  const wrap = byId("yearMonths");
  clear(wrap);
  const from = yearShown + "-01-01";
  const to = yearShown + "-12-31";
  const byDay = {};
  state.items.forEach((i) => {
    if (["finances", "meals", "todos"].includes(i.category) || i.recurring === "Every day" || !matchesMember(i)) return;
    occurrences(i, from, to).forEach((iso) => {
      if (!state.showDone && doneOn(i, iso)) return;
      (byDay[iso] = byDay[iso] || []).push(i);
    });
  });
  for (let m = 0; m < 12; m++) {
    const first = new Date(yearShown, m, 1, 12);
    const month = el("section", "year-month");
    month.appendChild(el("h3", "", first.toLocaleDateString([], { month: "long" })));
    const grid = el("div", "year-grid");
    "SMTWTFS".split("").forEach((c) => grid.appendChild(el("span", "year-dow", c)));
    for (let n = 0; n < first.getDay(); n++) grid.appendChild(el("span"));
    const last = new Date(yearShown, m + 1, 0).getDate();
    for (let day = 1; day <= last; day++) {
      const iso = isoOf(new Date(yearShown, m, day, 12));
      const items = byDay[iso] || [];
      const gold = items.filter((i) => i.who === "together" && !isTentative(i)).length;
      const cell = button("year-day" + (gold ? " heat-" + Math.min(3, gold) : "") +
        (items.length > gold ? " has-other" : "") + (items.some(isTentative) ? " is-tentative" : "") +
        (iso === todayIso() ? " is-today" : "") + (iso === yearDay ? " is-picked" : ""),
        String(day), () => { yearDay = iso; renderYearView(); });
      cell.title = fmtDate(iso) + (items.length ? ": " + items.map((i) => i.title).join(", ") : ": open");
      cell.setAttribute("aria-label", cell.title);
      grid.appendChild(cell);
    }
    month.appendChild(grid);
    wrap.appendChild(month);
  }
  const detail = byId("yearDetail");
  clear(detail);
  if (!yearDay || yearDay.slice(0, 4) !== String(yearShown)) return;
  const items = (byDay[yearDay] || []).slice().sort(byHighlightThenDate);
  detail.appendChild(el("strong", "", fmtDate(yearDay)));
  if (!items.length) detail.appendChild(el("div", "day-empty", "Nothing on the board."));
  items.forEach((i) => detail.appendChild(el("div", "",
    whoName(i.who) + " · " + i.title + (i.timeLabel ? " · " + i.timeLabel : "") +
    (isTentative(i) ? " (tentative)" : ""))));
}

/* ---------- Drawers ---------- */
function setDrawer(key) {
  activeDrawer = key;
  renderDrawer();
  renderRail();
}
function renderRail() {
  const rail = byId("rail");
  clear(rail);
  DRAWERS.forEach((d) => {
    const btn = button("rail-tab" + (activeDrawer === d.key ? " is-active" : "") +
      (sectionHasHighlight(d.key) ? " has-highlight" : ""), null,
      () => setDrawer(activeDrawer === d.key ? null : d.key));
    btn.title = d.title;
    btn.appendChild(el("span", "dot " + d.dot));
    btn.appendChild(el("span", "rail-label", d.short));
    btn.appendChild(el("span", "rail-count", String(openItems().filter((i) => i.category === d.key).length)));
    rail.appendChild(btn);
  });
}
function drawerGroup(title, items, emptyText, addAction) {
  const group = el("div", "drawer-group");
  const head = el("div", "drawer-group-head");
  head.appendChild(el("span", "", title));
  if (addAction) head.appendChild(button("inline-link", "+ Add", addAction));
  else head.appendChild(el("span", "", items.filter((i) => !i.done).length + " open"));
  group.appendChild(head);
  if (!items.length) group.appendChild(el("div", "empty-box", emptyText));
  items.slice().sort(byHighlightThenDate).forEach((i) => group.appendChild(itemRow(i, { drawer: true })));
  return group;
}
function renderDrawer() {
  const drawer = byId("drawer");
  const backdrop = byId("drawerBackdrop");
  drawer.inert = !activeDrawer;
  if (!activeDrawer) {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    return;
  }
  const meta = DRAWER_META[activeDrawer];
  const items = state.items.filter((i) => i.category === activeDrawer && visible(i));
  byId("drawerDot").className = "dot " + meta.dot;
  byId("drawerTitle").textContent = meta.title;
  byId("drawerCount").textContent = items.filter((i) => !i.done).length + " open";
  byId("drawerSubtitle").textContent = meta.subtitle;
  const body = byId("drawerBody");
  clear(body);

  if (activeDrawer === "finances") {
    const week = openItems().filter((i) => i.category === "finances" &&
      i.date && daysUntil(i.date) >= 0 && daysUntil(i.date) <= 7);
    const sum = (list) => list.reduce((s, i) => s + Math.abs(Number(i.amount) || 0), 0);
    const summary = el("div", "finance-summary");
    const stat = (label, value, cls) => {
      const box = el("div", "finance-stat");
      box.appendChild(el("div", "finance-stat-label", label));
      box.appendChild(el("div", "finance-stat-val " + cls, value));
      return box;
    };
    const incoming = week.filter((i) => i.direction === "in");
    const bills = week.filter((i) => i.direction === "out");
    summary.appendChild(stat("Incoming this week", incoming.length ? "+$" + sum(incoming).toFixed(2) : "—", "is-in"));
    summary.appendChild(stat("Bills landing", bills.length ? "-$" + sum(bills).toFixed(2) : "—", "is-out"));
    body.appendChild(summary);
    if (state.moneySnapshot) {
      body.appendChild(el("p", "finance-note",
        "Checking snapshot: $" + (state.moneySnapshot.balanceCents / 100).toFixed(2) +
        " as of " + state.moneySnapshot.asOf +
        (state.moneySnapshot.note ? " (" + state.moneySnapshot.note + ")" : "") +
        ". Shown here only — never the headline."));
    }
    body.appendChild(drawerGroup("Upcoming & recent", items, "No money items yet."));
  } else if (activeDrawer === "meals") {
    [["week", "This week's meals", "No meals planned yet."],
     ["requests", "Family requests", "No requests — speak now or eat what's planned."],
     ["favorites", "Rotation favourites", "Add the dishes that always land."]]
      .forEach(([bucket, label, empty]) => {
        body.appendChild(drawerGroup(label, items.filter((i) => (i.bucket || "week") === bucket), empty,
          () => openModal("meals", null, "", bucket)));
      });
  } else if (activeDrawer === "todos") {
    body.appendChild(actingAsSelect());
    ["me", "spouse", "together", "child1", "child2", "pets"]
      .concat(CONFIG.members.map((m) => m.id))
      .filter((who, n, all) => all.indexOf(who) === n && (PEOPLE[who] !== undefined))
      .forEach((who) => {
        body.appendChild(drawerGroup(whoName(who, "todos"), items.filter((i) => i.who === who),
          "Nothing owed.", () => openModal("todos", null, "", "", who)));
      });
  } else if (activeDrawer === "pets") {
    const roster = el("div", "pet-roster");
    CONFIG.pets.forEach((pet) => {
      const chip = el("div", "pet-chip");
      const name = el("div", "pet-chip-name");
      name.appendChild(el("span", "", pet.name));
      name.appendChild(el("span", "", pet.emoji));
      chip.appendChild(name);
      chip.appendChild(el("span", "pet-chip-breed", pet.kind));
      roster.appendChild(chip);
    });
    body.appendChild(roster);
    if (CONFIG.medRoutine) {
      const group = el("div", "drawer-group");
      const head = el("div", "drawer-group-head");
      head.appendChild(el("span", "", CONFIG.medRoutine.pet + "'s daily medication"));
      head.appendChild(el("span", "", CONFIG.medRoutine.amLabel + " & " + CONFIG.medRoutine.pmLabel));
      group.appendChild(head);
      const strip = el("div", "med-strip");
      const meds = medState();
      [["am", CONFIG.medRoutine.amLabel], ["pm", CONFIG.medRoutine.pmLabel]].forEach(([slot, text]) => {
        const btn = button("med-btn" + (meds[slot] ? " is-done" : ""), null, () => toggleMed(slot));
        btn.appendChild(el("span", "", text));
        btn.appendChild(el("span", "", meds[slot] ? "✓ Given" : "Mark given"));
        strip.appendChild(btn);
      });
      group.appendChild(strip);
      body.appendChild(group);
    }
    body.appendChild(drawerGroup("Pet notes & reminders", items, "All quiet on the pet front."));
  } else {
    body.appendChild(drawerGroup(meta.title, items, "Nothing here yet."));
  }

  drawer.classList.toggle("has-highlight", sectionHasHighlight(activeDrawer));
  backdrop.hidden = false;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
}

/* ---------- Snap grid: order, size, drag, resize ---------- */
const GRID_ROW = 8;        // px height of one implicit grid row
const TILE_GAP = 14;       // matches .tile margin-bottom
const DETENT = 80;         // height detent spacing
const SOFT = 12;           // how close counts as "on" a detent
const MIN_HEIGHT = 120;
let layoutQueued = false;

const gridNode = () => byId("mosaicGrid");
const tileNodes = () => Array.from(gridNode().querySelectorAll(":scope > .tile"));
function gridMetrics() {
  const style = getComputedStyle(gridNode());
  const widths = style.gridTemplateColumns.split(" ").filter(Boolean);
  return { cols: Math.max(1, widths.length), colW: parseFloat(widths[0]) || 250, gap: parseFloat(style.columnGap) || 0 };
}
function tileSize(id) {
  const saved = state.layout[id] || {};
  return { w: saved.w || parseInt((TILE_BY_ID[id] || {}).span, 10) || 1, h: saved.h || null };
}
function layoutTiles() {
  const grid = gridNode();
  if (grid.hidden) return;
  const { cols } = gridMetrics();
  const tiles = tileNodes().filter((t) => !t.hidden);
  tiles.forEach((tile) => {
    const size = tileSize(tile.dataset.tileId);
    const h = cols > 1 ? size.h : null; // single column: natural height
    tile.style.gridColumnEnd = "span " + Math.min(size.w, cols);
    tile.style.height = h ? h + "px" : "";
  });
  const heights = tiles.map((t) => t.offsetHeight);
  tiles.forEach((tile, n) => {
    tile.style.gridRowEnd = "span " + Math.ceil((heights[n] + TILE_GAP) / GRID_ROW);
  });
}
function queueLayout() {
  if (layoutQueued) return;
  layoutQueued = true;
  requestAnimationFrame(() => { layoutQueued = false; layoutTiles(); });
}
function applyTileRegistry() {
  const grid = gridNode();
  const registered = TILES.filter((t) => t.kind === "tile").map((t) => t.id);
  const order = state.tileOrder.filter((id) => registered.includes(id));
  registered.forEach((id, n) => { if (!order.includes(id)) order.splice(n, 0, id); });
  const current = tileNodes().map((t) => t.dataset.tileId);
  if (order.join() !== current.filter((id) => order.includes(id)).join()) {
    order.forEach((id) => {
      const tile = grid.querySelector('.tile[data-tile-id="' + id + '"]');
      if (tile) grid.appendChild(tile);
    });
  }
  tileNodes().forEach((tile) => {
    const entry = TILE_BY_ID[tile.dataset.tileId];
    tile.hidden = !!entry && !entry.enabled;
  });
}
function saveOrder() {
  state.tileOrder = tileNodes().map((t) => t.dataset.tileId);
  persist();
}
function saveSize(id, size) {
  state.layout[id] = { w: size.w, h: size.h };
  persist();
}
// Follow a pointer until release, wherever it goes.
function track(event, onMove, onEnd) {
  event.preventDefault();
  const move = (e) => { if (e.pointerId === event.pointerId) onMove(e); };
  const end = (e) => {
    if (e.pointerId !== event.pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    onEnd();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}
function startMove(event, tile) {
  if (event.button !== 0) return;
  tile.classList.add("is-dragging");
  let lastOver = null;
  track(event, (e) => {
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const over = hit && hit.closest("#mosaicGrid > .tile");
    if (!over || over === tile) { lastOver = null; return; }
    if (over === lastOver) return; // one swap per tile entered
    lastOver = over;
    const tiles = tileNodes();
    const after = tiles.indexOf(tile) < tiles.indexOf(over);
    gridNode().insertBefore(tile, after ? over.nextSibling : over);
    layoutTiles();
  }, () => {
    tile.classList.remove("is-dragging");
    saveOrder();
  });
}
function drawGuides(tile, fit, label) {
  const grid = gridNode();
  let overlay = byId("gridGuides");
  if (!overlay) {
    overlay = el("div", "grid-guides");
    overlay.id = "gridGuides";
    overlay.setAttribute("aria-hidden", "true");
    grid.appendChild(overlay);
  }
  clear(overlay);
  const { cols, colW, gap } = gridMetrics();
  for (let c = 0; c <= cols; c++) {
    const line = el("div", "guide-v");
    line.style.left = Math.max(0, Math.min(c * (colW + gap) - gap / 2, grid.clientWidth - 1)) + "px";
    overlay.appendChild(line);
  }
  const bottom = Math.max(tile.offsetHeight, fit) + DETENT;
  for (let y = DETENT * 2; y <= bottom; y += DETENT) {
    const line = el("div", "guide-h");
    line.style.top = (tile.offsetTop + y) + "px";
    overlay.appendChild(line);
  }
  const fitLine = el("div", "guide-h is-fit");
  fitLine.style.top = (tile.offsetTop + fit) + "px";
  overlay.appendChild(fitLine);
  const tag = el("div", "guide-label", label);
  tag.style.left = tile.offsetLeft + "px";
  tag.style.top = Math.max(0, tile.offsetTop - 22) + "px";
  overlay.appendChild(tag);
}
function contentHeight(tile) {
  const held = tile.style.height;
  tile.style.height = "";
  const h = tile.offsetHeight;
  tile.style.height = held;
  return h;
}
function startResize(event, tile, edge) {
  if (event.button !== 0) return;
  const id = tile.dataset.tileId;
  const startW = tile.offsetWidth;
  const startH = tile.offsetHeight;
  const x0 = event.clientX;
  const y0 = event.clientY;
  const size = tileSize(id);
  tile.classList.add("is-resizing");
  track(event, (e) => {
    const { cols, colW, gap } = gridMetrics();
    if (edge !== "s") {
      const raw = startW + e.clientX - x0;
      size.w = Math.max(1, Math.min(cols, Math.round((raw + gap) / (colW + gap))));
      tile.style.gridColumnEnd = "span " + size.w;
    }
    const fit = contentHeight(tile);
    if (edge !== "e") {
      let h = Math.max(MIN_HEIGHT, startH + e.clientY - y0);
      const detent = Math.round(h / DETENT) * DETENT;
      if (Math.abs(h - fit) <= SOFT) h = null;
      else if (Math.abs(h - detent) <= SOFT) h = detent;
      size.h = h === null ? null : Math.round(h);
    }
    state.layout[id] = { w: size.w, h: size.h };
    layoutTiles();
    drawGuides(tile, fit, size.w + " col · " + (size.h ? size.h + "px" : "fit content"));
  }, () => {
    tile.classList.remove("is-resizing");
    const overlay = byId("gridGuides");
    if (overlay) overlay.remove();
    saveSize(id, size);
    layoutTiles();
  });
}
function setupTileControls() {
  tileNodes().forEach((tile) => {
    const id = tile.dataset.tileId;
    const head = tile.querySelector(".tile-head");
    const name = tile.querySelector(".tile-label").textContent.toLowerCase();
    const actions = tile.querySelector(".tile-head-actions");

    const mover = button("tile-tool tile-move", "⠿");
    mover.title = "Drag to move (or use arrow keys)";
    mover.setAttribute("aria-label", "Move " + name + " tile");
    mover.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      e.stopPropagation();
      const tiles = tileNodes();
      const other = tiles[tiles.indexOf(tile) + step];
      if (!other) return;
      gridNode().insertBefore(tile, step > 0 ? other.nextSibling : other);
      mover.focus();
      saveOrder();
      layoutTiles();
    });
    actions.appendChild(mover);

    const cycle = button("tile-tool", "⤢", () => {
      const { cols } = gridMetrics();
      const w = (Math.min(tileSize(id).w, cols) % Math.min(3, cols)) + 1;
      saveSize(id, { w, h: null });
      layoutTiles();
      showToast("Width: " + w + " col, height fits content");
    });
    cycle.title = "Change width and fit height to content";
    cycle.setAttribute("aria-label", "Resize " + name + " tile");
    actions.appendChild(cycle);

    head.addEventListener("pointerdown", (e) => {
      const onMover = e.target.closest(".tile-move");
      // Touch drags only from the grip, so headers still scroll the page.
      if (!onMover && (e.pointerType === "touch" || e.target.closest("button, select, input, label"))) return;
      startMove(e, tile);
    });
    [["e", "Drag to change width"], ["s", "Drag to change height; double-click to fit content"],
     ["se", "Drag to resize; double-click to fit content"]].forEach(([edge, tip]) => {
      const handle = el("div", "resize-handle handle-" + edge);
      handle.title = tip;
      handle.setAttribute("aria-hidden", "true");
      handle.addEventListener("pointerdown", (e) => startResize(e, tile, edge));
      handle.addEventListener("dblclick", () => {
        saveSize(id, { w: tileSize(id).w, h: null });
        layoutTiles();
      });
      tile.appendChild(handle);
    });
  });
}

/* ---------- Theme / banner ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  byId("themeLabel").textContent = state.theme === "dark" ? "Light" : "Dark";
  document.querySelector(".theme-icon").textContent = state.theme === "dark" ? "☀" : "☾";
}
function applyBanner() {
  const collapsed = state.bannerCollapsed;
  byId("heroWrap").classList.toggle("is-collapsed", collapsed);
  byId("heroWrap").inert = collapsed;
  document.body.classList.toggle("banner-collapsed", collapsed);
  byId("bannerToggleBtn").setAttribute("aria-expanded", String(!collapsed));
  byId("bannerToggleIcon").textContent = collapsed ? "▼" : "▲";
  byId("bannerToggleText").textContent = collapsed ? "Show banner" : "Hide banner";
}

/* ---------- Modals ---------- */
function syncModalFields() {
  const form = byId("addForm");
  const category = form.elements.category.value;
  const schedule = SCHEDULE_CATEGORIES.includes(category);
  byId("amountField").hidden = category !== "finances";
  byId("mealBucketField").hidden = category !== "meals";
  byId("locationField").hidden = category === "todos" || category === "finances";
  byId("detailField").hidden = schedule;
  byId("scheduleHint").hidden = !schedule;
  byId("whoLabel").textContent = category === "todos" ? "Assignee" : "Who";
  const who = form.elements.who;
  const chosen = who.value;
  clear(who);
  CONFIG.members.forEach((m) => option(who, m.id, m.name));
  option(who, "together", category === "todos" ? "Couple" : "Family");
  if (category === "todos" || chosen === "pets") option(who, "pets", "Pets");
  who.value = chosen;
  if (!who.value) who.value = "together";
}
function showModal(id, open) {
  byId(id).hidden = !open;
  byId("modalBackdrop").hidden = !open;
}
function openModal(category, item, date, bucket, assignee) {
  const form = byId("addForm");
  const f = form.elements;
  form.reset();
  byId("modalTitle").textContent = item ? "Edit item" : "Add to the board";
  const cat = item ? item.category : (category || "children");
  f.id.value = item ? item.id : "";
  f.title.value = item ? item.title : "";
  f.category.value = cat;
  clear(f.who);
  const who = item ? item.who : (assignee || "together");
  option(f.who, who, who);
  f.who.value = who;
  syncModalFields();
  f.date.value = item ? (item.date || "") : (date || (cat === "todos" ? "" : todayIso()));
  f.timeLabel.value = item ? (item.timeLabel || "") : "";
  f.location.value = item ? (item.location || "") : "";
  f.amount.value = item && item.amount !== null && item.amount !== undefined ? item.amount : "";
  f.recurring.value = item ? (item.recurring || "") : "";
  f.source.value = item ? (item.source || "Manual") : "Manual";
  f.bucket.value = item ? (item.bucket || "week") : (bucket || "week");
  f.firmness.value = item ? (item.firmness || "fixed") : "fixed";
  f.headsUp.checked = item ? !!item.headsUp : false;
  f.highlighted.checked = item ? !!item.highlighted : false;
  f.detail.value = item ? (item.detail || "") : "";
  showModal("addModal", true);
  f.title.focus();
}
function openPlanModal(preset) {
  const form = byId("planForm");
  form.reset();
  form.elements.title.value = (preset && preset.title) || "";
  form.elements.date.value = (preset && preset.date) || todayIso();
  showModal("planModal", true);
  form.elements.title.focus();
}
function closeModals() {
  showModal("addModal", false);
  showModal("planModal", false);
}
function submitItem(event) {
  event.preventDefault();
  const f = event.target.elements;
  const title = f.title.value.trim();
  if (!title) return;
  const category = f.category.value;
  const raw = f.amount.value.trim();
  const amount = category === "finances" && raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : null;
  const recurring = f.recurring.value;
  const existing = state.items.find((i) => i.id === f.id.value);
  const fields = {
    title,
    category,
    who: f.who.value,
    date: f.date.value || (recurring && recurring !== "Every day" ? todayIso() : ""),
    timeLabel: f.timeLabel.value.trim(),
    location: category === "todos" || category === "finances" ? "" : f.location.value.trim(),
    amount,
    direction: amount === null ? "" : amount >= 0 ? "in" : "out",
    recurring,
    source: f.source.value,
    bucket: category === "meals" ? f.bucket.value : "",
    firmness: f.firmness.value,
    headsUp: f.headsUp.checked,
    highlighted: f.highlighted.checked,
    detail: SCHEDULE_CATEGORIES.includes(category) ? "" : f.detail.value.trim(),
  };
  if (!existing || existing.category !== category) {
    fields.kind = category === "finances" ? (amount !== null && amount >= 0 ? "income" : "bill")
      : category === "meals" ? "meal"
      : category === "classes" ? "class"
      : category === "dates" ? "event" : "task";
  }
  if (existing) {
    Object.assign(existing, fields);
    showToast("Saved: " + title);
  } else {
    state.items.unshift(Object.assign({ id: newId("item"), done: false, doneBy: "", doneAt: null }, fields));
    if (DRAWER_META[category]) activeDrawer = category;
    showToast("Added: " + title);
  }
  persist();
  closeModals();
  renderAll();
}
function submitPlan(event) {
  event.preventDefault();
  const f = event.target.elements;
  const title = f.title.value.trim();
  if (!title || !f.date.value) return;
  state.plans.unshift({
    id: newId("plan"), title, date: f.date.value, timeLabel: f.timeLabel.value.trim(),
    note: f.note.value.trim(), from: f.from.value, status: "pending", itemId: "",
  });
  persist();
  closeModals();
  renderAll();
  showToast("Request filed for " + whoName(otherAdult(f.from.value)));
}

/* ---------- Render all ---------- */
function renderAll() {
  rollDailyItems();
  renderedDay = todayIso();
  renderHero();
  renderMemberBar();
  byId("allToggle").checked = state.all;
  byId("showDoneToggle").checked = state.showDone;
  byId("yearBtn").setAttribute("aria-pressed", String(state.year));
  gridNode().hidden = state.all || state.year;
  byId("allView").hidden = !state.all;
  byId("yearView").hidden = !state.year;
  applyTileRegistry();
  TILES.filter((t) => t.enabled).forEach((t) => t.render());
  if (state.all) renderAllView();
  if (state.year) renderYearView();
  renderRail();
  renderDrawer();
  layoutTiles();
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  Object.keys(DAY_GOALS).forEach((key) => option(byId("planGoal"), key, DAY_GOALS[key].label));
  CONFIG.adults.forEach((id) => option(byId("planForm").elements.from, id, whoName(id)));

  setupTileControls();
  applyTheme();
  applyBanner();
  renderAll();
  fetchWeather();
  // Enable the banner transition only after the saved state has painted.
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("is-ready")));

  setInterval(() => {
    if (todayIso() !== renderedDay) renderAll(); else renderClock();
  }, 15000);
  setInterval(fetchWeather, 3600000);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(queueLayout);
    observer.observe(gridNode());
    tileNodes().forEach((t) => observer.observe(t));
  }
  window.addEventListener("resize", queueLayout);

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".spotlight-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
    card.style.setProperty("--my", (e.clientY - rect.top) + "px");
  });

  const setBanner = (collapsed) => {
    state.bannerCollapsed = collapsed;
    persist();
    applyBanner();
    if (collapsed) byId("bannerToggleBtn").focus({ preventScroll: true });
  };
  byId("bannerToggleBtn").addEventListener("click", () => setBanner(!state.bannerCollapsed));
  byId("bannerSlideUpBtn").addEventListener("click", () => setBanner(true));
  byId("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    persist();
    applyTheme();
  });
  byId("resetMosaicBtn").addEventListener("click", () => {
    state.layout = {};
    state.tileOrder = [];
    persist();
    renderAll();
    showToast("Mosaic grid reset");
  });
  byId("allToggle").addEventListener("change", (e) => {
    state.all = e.target.checked;
    if (state.all) state.year = false;
    persist();
    renderAll();
  });
  byId("yearBtn").addEventListener("click", () => {
    state.year = !state.year;
    if (state.year) state.all = false;
    persist();
    renderAll();
  });
  byId("yearPrev").addEventListener("click", () => { yearShown--; renderYearView(); });
  byId("yearNext").addEventListener("click", () => { yearShown++; renderYearView(); });
  byId("showDoneToggle").addEventListener("change", (e) => {
    state.showDone = e.target.checked;
    persist();
    renderAll();
  });
  byId("planGoal").addEventListener("change", (e) => {
    state.planGoal = e.target.value;
    persist();
    renderPlanDay();
  });
  byId("planTentative").addEventListener("change", (e) => {
    state.planTentative = e.target.checked;
    persist();
    renderPlanDay();
  });
  byId("newPlanBtn").addEventListener("click", () => openPlanModal());

  const weatherTile = byId("weatherTile");
  const weatherBody = byId("weatherBody");
  weatherTile.addEventListener("click", (e) => {
    if (e.target.closest("button, .resize-handle, .tile-head")) return;
    showWeatherDetail = !showWeatherDetail;
    renderWeather();
  });
  weatherBody.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); weatherBody.click(); }
  });

  document.body.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open-drawer]");
    if (open) setDrawer(open.dataset.openDrawer);
  });
  byId("drawerCloseBtn").addEventListener("click", () => setDrawer(null));
  byId("drawerBackdrop").addEventListener("click", () => setDrawer(null));
  byId("drawerAddBtn").addEventListener("click", () => openModal(activeDrawer || "children"));
  byId("openAddModal").addEventListener("click", () => openModal("children"));
  byId("addHeadsUpBtn").addEventListener("click", () => {
    openModal("home");
    byId("addForm").elements.headsUp.checked = true;
  });
  ["closeAddModal", "cancelAddModal", "closePlanModal", "cancelPlanModal", "modalBackdrop"]
    .forEach((id) => byId(id).addEventListener("click", closeModals));
  byId("formCategory").addEventListener("change", syncModalFields);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!byId("addModal").hidden || !byId("planModal").hidden) closeModals();
    else if (activeDrawer) setDrawer(null);
  });
  byId("addForm").addEventListener("submit", submitItem);
  byId("planForm").addEventListener("submit", submitPlan);
});
