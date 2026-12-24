/* =========================================================
   Family Dashboard Framework — starter app
   A resizable bento mosaic over one shared household board.
   Runs from file:// with no build step. State persists in
   localStorage; swap that layer for a shared backend (see
   ../DATA-MODEL.md) when more than one device/person edits.
   ========================================================= */

/* ---------- CONFIG: make it yours in 10 minutes ---------- */
const CONFIG = {
  town: "Your Town",
  // Placeholder coordinates — set these to your town for live weather.
  weather: { latitude: 40.0, longitude: -105.0 },
  timezone: "America/Chicago", // IANA name, used for weather + day boundaries
  // Generic template labels — rename these to your household's real
  // names (or keep them generic; the board works either way).
  members: [
    { id: "me",     name: "Me",      initials: "ME", role: "That's you", dot: "dot-a", avatar: "avatar-a" },
    { id: "spouse", name: "Spouse",  initials: "SP", role: "Spouse",     dot: "dot-b", avatar: "avatar-b" },
    { id: "child1", name: "Child 1", initials: "C1", role: "Child",      dot: "dot-c", avatar: "avatar-c" },
    { id: "child2", name: "Child 2", initials: "C2", role: "Child",      dot: "dot-d", avatar: "avatar-d" },
  ],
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
PEOPLE.together = { id: "together", name: "Together", initials: "ALL", role: "Whole house", dot: "dot-together", avatar: "" };

const DRAWERS = [
  { key: "finances", title: "Finances",        dot: "dot-together", subtitle: "Bills, incoming money, and paydays — tucked off the main board." },
  { key: "children",     title: "Children & School",   dot: "dot-c",        subtitle: "School dates, forms, rides, and deadlines." },
  { key: "meals",    title: "Meals & Food",    dot: "dot-b",        subtitle: "This week's dinners, requests, and rotation favourites." },
  { key: "home",     title: "Home & Car",      dot: "dot-d",        subtitle: "House errands, maintenance, and who needs which car." },
  { key: "pets",     title: "Pets",            dot: "dot-pets",     subtitle: "Daily meds, vet visits, and supplies." },
  { key: "dates",    title: "Family Dates",    dot: "dot-rose",     subtitle: "Birthdays, holidays, and visits rolling forward each year." },
  { key: "classes",  title: "Classes / Work",  dot: "dot-a",        subtitle: "Weekly schedule — days, times, and places only." },
];
const DRAWER_META = {};
DRAWERS.forEach((d) => { DRAWER_META[d.key] = d; });

/* ---------- Plugin registry (see ../PLUGINS.md) ----------
   Every tile is a plugin. This array is the registry: order here is
   mosaic order, `enabled: false` drops a tile, `span` is its default
   size hint. Each entry dispatches to its render function; the spec
   for each id lives in ../plugins/<id>.md (tonight = house-pulse,
   clock = clock-next-up, headsup = heads-up, radar = family-radar).
   To add a plugin: add its tile markup in index.html with
   data-tile-id="<id>", write a render function, register it here. */
const PLUGINS = [
  { id: "highlighted", kind: "strip", span: "full", enabled: true, render: renderHighlighted },
  { id: "briefing",    kind: "tile",  span: "2x1",  enabled: true, render: renderBriefing },
  { id: "weather",     kind: "tile",  span: "1x1",  enabled: true, render: renderWeather },
  { id: "clock",       kind: "tile",  span: "1x2",  enabled: true, render: renderClock },
  { id: "headsup",     kind: "tile",  span: "2x2",  enabled: true, render: renderHeadsUp },
  { id: "tonight",     kind: "tile",  span: "1x2",  enabled: true, render: renderTonight },
  { id: "pets",        kind: "tile",  span: "1x1",  enabled: true, render: renderPetsTile },
  { id: "radar",       kind: "tile",  span: "2x2",  enabled: true, render: renderRadar },
  { id: "week",        kind: "tile",  span: "2x2",  enabled: true, render: renderWeek },
  { id: "meals",       kind: "tile",  span: "1x1",  enabled: true, render: renderMealsTile },
  { id: "school",      kind: "tile",  span: "1x1",  enabled: true, render: renderSchoolTile },
];
const PLUGIN_BY_ID = {};
PLUGINS.forEach((pl) => { PLUGIN_BY_ID[pl.id] = pl; });
const DEFAULT_TILE_SIZES = {};
PLUGINS.filter((pl) => pl.kind === "tile").forEach((pl) => { DEFAULT_TILE_SIZES[pl.id] = pl.span; });

/* Apply registry order + enablement to the mosaic DOM. Tiles not in
   the registry keep their markup order after registered ones. */
function applyPluginRegistry() {
  const grid = document.getElementById("mosaicGrid");
  if (!grid) return;
  PLUGINS.filter((pl) => pl.kind === "tile").forEach((pl) => {
    const tile = grid.querySelector('.tile[data-tile-id="' + pl.id + '"]');
    if (!tile) return;
    tile.hidden = !pl.enabled;
    grid.appendChild(tile); // re-append in registry order
  });
  const strip = document.getElementById("highlightStrip");
  const stripPlugin = PLUGIN_BY_ID.highlighted;
  if (strip && stripPlugin && !stripPlugin.enabled) strip.hidden = true;
}
const SIZE_CYCLE = ["1x1", "2x1", "3x1", "1x2", "2x2"];

/* ---------- Dates (computed, never frozen) ---------- */
function isoOf(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function todayIso() { return isoOf(new Date()); }
function addDaysIso(iso, n) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return isoOf(d);
}
function daysUntil(iso) {
  if (!iso) return null;
  const a = new Date(todayIso() + "T12:00:00");
  const b = new Date(iso + "T12:00:00");
  return Math.round((b - a) / 86400000);
}
function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso + "T12:00:00").toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}
function relDate(iso) {
  const n = daysUntil(iso);
  if (n === null) return "";
  if (n < 0) return n === -1 ? "Yesterday" : `${-n} days ago`;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days · ${fmtDate(iso)}`;
}

/* ---------- Sample seed (clearly fictional, relative dates) ---------- */
function seedItems() {
  const t = todayIso();
  const mk = (o) => Object.assign(
    { detail: "", who: "together", date: "", timeLabel: "", amount: null,
      direction: "", bucket: "", source: "Sample", done: false,
      recurring: "", headsUp: false, highlighted: false, kind: "task" }, o);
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
    mk({ id: "s11", category: "classes", kind: "class", who: "me",
         title: "Sample class — Mon/Wed 3:00–4:15 PM · Room 101",
         detail: "Days, times, and places only. No enrollment or grade data." }),
    mk({ id: "s12", category: "classes", kind: "class", who: "me",
         title: "Sample class — Tue/Thu 9:00–10:15 AM · Online" }),
    mk({ id: "s13", category: "children", kind: "event", who: "child1", date: addDaysIso(t, 4),
         title: "Sample: weekend game", timeLabel: "11:00 AM" }),
  ];
}

/* ---------- State + persistence ---------- */
const defaultState = () => ({
  items: seedItems(),
  presence: {},            // memberId -> { status, note, updatedAt }
  medLog: {},              // "YYYY-MM-DD" -> { am: bool, pm: bool }
  moneySnapshot: null,     // { balanceCents, asOf, note } — drawer only
  tileSizes: {},
  theme: "dark",
  bannerCollapsed: false,
  showDone: false,
  all: false,
  activeMember: "all",
  hero: null,              // { date, caption, style, imageUrl }
});

let state = defaultState();
try {
  const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "null");
  if (saved && Array.isArray(saved.items)) state = Object.assign(defaultState(), saved);
} catch (e) { /* corrupted storage: fall back to seed */ }

let activeDrawer = null;
let expandedDays = new Set([todayIso(), addDaysIso(todayIso(), 1)]);
let weather = { ok: false, showDetail: false };

function persist() {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}

/* ---------- Safe DOM helpers (no innerHTML for user text) ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
function personBadge(who) {
  const p = PEOPLE[who] || PEOPLE.together;
  const badge = el("span", "tag-pill");
  badge.appendChild(el("span", "dot " + p.dot));
  badge.appendChild(document.createTextNode(p.name));
  return badge;
}
let toastTimer = null;
function showToast(msg) {
  const node = document.getElementById("toast");
  node.textContent = msg;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2200);
}

/* ---------- Filtering ---------- */
function matchesMember(who) {
  if (state.activeMember === "all") return true;
  if (state.activeMember === "together") return who === "together";
  return who === state.activeMember || who === "together";
}
function visible(item) {
  return matchesMember(item.who) && (state.showDone || !item.done);
}
function openItems() { return state.items.filter((i) => !i.done); }
// Highlighted items always sort first within their section.
function byHighlightThenDate(a, b) {
  if (!!a.highlighted !== !!b.highlighted) return a.highlighted ? -1 : 1;
  return (a.date || "9999") < (b.date || "9999") ? -1 : 1;
}
function highlightedItems() {
  return state.items
    .filter((i) => i.highlighted && !i.done && matchesMember(i.who))
    .sort(byHighlightThenDate);
}
function sectionHasHighlight(category) {
  return state.items.some((i) => i.category === category && i.highlighted && !i.done);
}
function headsUpItems() {
  return state.items
    .filter((i) => visible(i) && (i.headsUp || (i.date && daysUntil(i.date) <= 2)))
    .sort(byHighlightThenDate);
}
function weekItems() {
  const t = todayIso();
  const end = addDaysIso(t, 6);
  return state.items.filter((i) => i.date && i.date >= t && i.date <= end);
}

/* ---------- Hero (daily overview image placeholder) ---------- */
const HERO_STYLES = [
  "cinematic photo", "editorial illustration", "retro travel poster",
  "paper cutout", "watercolor", "comic panel", "still life",
  "overhead flat-lay", "miniature diorama", "neon night scene",
  "vintage postcard", "linocut print",
];
function heroStyleForToday() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return HERO_STYLES[dayOfYear % HERO_STYLES.length];
}
function heroCaption() {
  const t = todayIso();
  const todays = openItems().filter((i) => i.date === t && i.category !== "finances");
  const soon = openItems()
    .filter((i) => i.date && i.date > t && daysUntil(i.date) <= 7 && i.category !== "finances")
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const parts = [];
  if (todays.length) parts.push("Today: " + todays[0].title.replace(/^Sample:\s*/i, ""));
  if (soon.length) parts.push("Coming up: " + soon[0].title.replace(/^Sample:\s*/i, "") + " (" + fmtDate(soon[0].date) + ")");
  return parts.length ? parts.join(" · ") : "A quiet day — nothing big on the board";
}
function renderHero() {
  const now = new Date();
  document.getElementById("heroDate").textContent =
    now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + " · " + CONFIG.town;
  const caption = (state.hero && state.hero.date === todayIso() && state.hero.caption)
    ? state.hero.caption : heroCaption();
  document.getElementById("heroCaptionText").textContent = caption;
  const art = document.getElementById("heroArt");
  if (state.hero && state.hero.imageUrl) {
    art.style.backgroundImage = "url(" + JSON.stringify(state.hero.imageUrl) + ")";
    art.classList.add("has-image");
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", caption);
  }
}

/* ---------- Command bar ---------- */
function renderMemberBar() {
  const bar = document.getElementById("memberBar");
  clear(bar);
  const entries = [{ id: "all", name: "Everyone", dot: "dot-all" }]
    .concat(CONFIG.members, [PEOPLE.together]);
  entries.forEach((m) => {
    const btn = el("button", "member-pill" + (state.activeMember === m.id ? " is-active" : ""));
    btn.type = "button";
    btn.dataset.member = m.id;
    btn.appendChild(el("span", "dot " + m.dot));
    btn.appendChild(document.createTextNode(m.name));
    btn.addEventListener("click", () => {
      state.activeMember = m.id;
      persist();
      renderAll();
    });
    bar.appendChild(btn);
  });
}

/* ---------- Tiles ---------- */
function renderBriefing() {
  const t = todayIso();
  const todays = openItems().filter((i) => i.date === t && matchesMember(i.who));
  const heads = headsUpItems().filter((i) => !i.done);
  const headline = document.getElementById("briefingHeadline");
  const copy = document.getElementById("briefingCopy");
  if (todays.length) {
    headline.textContent = todays[0].title.replace(/^Sample:\s*/i, "") +
      (todays[0].timeLabel ? " — " + todays[0].timeLabel + "." : ".");
  } else {
    headline.textContent = "A calm day on the board.";
  }
  const bits = [];
  if (todays.length > 1) bits.push((todays.length - 1) + " more thing" + (todays.length > 2 ? "s" : "") + " today.");
  bits.push(heads.length
    ? heads.length + " heads-up" + (heads.length > 1 ? "s" : "") + " need" + (heads.length > 1 ? "" : "s") + " attention."
    : "Nothing needs action right now.");
  bits.push("Finances are tucked in the drawer, not the headline.");
  copy.textContent = bits.join(" ");

  const members = CONFIG.members.map((m) => m.id);
  const home = members.filter((id) => state.presence[id] && state.presence[id].status === "home");
  const known = members.filter((id) => state.presence[id] && state.presence[id].status !== "unknown");
  document.getElementById("homeTonightMetric").textContent =
    known.length ? home.length + "/" + members.length : "–";
  document.getElementById("openHeadsUpCount").textContent = heads.length;
  document.getElementById("headsUpSectionBadge").textContent = heads.length;
  document.getElementById("financesMetric").textContent =
    openItems().filter((i) => i.category === "finances").length;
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
    weather = Object.assign({}, weather, {
      ok: true,
      temp: Math.round(data.current.temperature_2m),
      feels: Math.round(data.current.apparent_temperature),
      wind: Math.round(data.current.wind_speed_10m),
      cond: cur[0], icon: cur[1],
      hi: Math.round(data.daily.temperature_2m_max[0]),
      lo: Math.round(data.daily.temperature_2m_min[0]),
      tomorrowHi: Math.round(data.daily.temperature_2m_max[1]),
      tomorrowCond: tom[0],
    });
  } catch (e) {
    weather = Object.assign({}, weather, { ok: false });
  }
  renderWeather();
}
function renderWeather() {
  document.getElementById("weatherLabel").textContent = (CONFIG.town + " weather").toUpperCase();
  const badge = document.getElementById("weatherBadge");
  clear(badge);
  badge.appendChild(el("span", "live-dot"));
  badge.appendChild(document.createTextNode(weather.ok ? "Live" : "Offline"));
  badge.classList.toggle("is-offline", !weather.ok);
  if (!weather.ok) {
    document.getElementById("weatherTemp").textContent = "–°";
    document.getElementById("weatherCond").textContent = "Weather unavailable";
    document.getElementById("weatherRange").textContent = "Check the CONFIG coordinates, or you're offline";
    return;
  }
  document.getElementById("weatherTemp").textContent = weather.temp + "°";
  document.getElementById("weatherIcon").textContent = weather.icon;
  if (weather.showDetail) {
    document.getElementById("weatherCond").textContent = "Feels " + weather.feels + "° · Wind " + weather.wind + " mph";
    document.getElementById("weatherRange").textContent = "Tomorrow: " + weather.tomorrowHi + "° " + weather.tomorrowCond;
  } else {
    document.getElementById("weatherCond").textContent = weather.cond;
    document.getElementById("weatherRange").textContent = "H " + weather.hi + "° · L " + weather.lo + "° · Tap for details";
  }
}

function renderClock() {
  const now = new Date();
  document.getElementById("liveClock").textContent =
    now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  document.getElementById("clockDayShort").textContent =
    now.toLocaleDateString([], { weekday: "short" });
  document.getElementById("liveDateLine").textContent =
    now.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + CONFIG.town;
  const mins = now.getHours() * 60 + now.getMinutes();
  document.getElementById("dayProgressFill").style.width =
    Math.min(100, Math.max(4, Math.round((mins / 1440) * 100))) + "%";

  const upcoming = openItems()
    .filter((i) => i.date && daysUntil(i.date) >= 0 && matchesMember(i.who))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const titleNode = document.getElementById("nextUpTitle");
  clear(titleNode);
  if (!upcoming.length) {
    titleNode.appendChild(el("span", "", "Nothing scheduled"));
    document.getElementById("nextUpCountdown").textContent = "Clear";
    document.getElementById("nextUpDetail").textContent = "Add something with + Add";
    return;
  }
  const next = upcoming[0];
  const p = PEOPLE[next.who] || PEOPLE.together;
  titleNode.appendChild(el("span", "dot " + p.dot));
  titleNode.appendChild(el("span", "", next.title));
  document.getElementById("nextUpCountdown").textContent = relDate(next.date);
  document.getElementById("nextUpDetail").textContent =
    [next.timeLabel, DRAWER_META[next.category] ? DRAWER_META[next.category].title : ""]
      .filter(Boolean).join(" · ");
}

function itemRow(item, opts) {
  opts = opts || {};
  const row = el("div", (opts.drawer ? "drawer-item" : "headsup-item") +
    (item.done ? " is-done" : "") + (item.headsUp && !opts.drawer ? " is-urgent-card" : "") +
    (item.highlighted && !item.done ? " is-highlighted" : ""));
  const check = el("button", "check-box" + (item.done ? " is-checked" : ""), item.done ? "✓" : "");
  check.type = "button";
  check.setAttribute("aria-label", item.done ? "Reopen item" : "Mark done");
  check.addEventListener("click", () => {
    item.done = !item.done;
    persist();
    renderAll();
    if (item.done) showToast("Checked off: " + item.title);
  });
  row.appendChild(check);

  const body = el("div", opts.drawer ? "drawer-item-content" : "headsup-body");
  if (opts.drawer) {
    const top = el("div", "drawer-item-top");
    top.appendChild(el("span", "drawer-item-title", item.title));
    if (item.amount !== null && item.amount !== undefined && item.amount !== "") {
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
  meta.appendChild(personBadge(item.who));
  if (item.headsUp) meta.appendChild(el("span", "tag-pill is-urgent", "Action"));
  if (item.highlighted && !item.done) meta.appendChild(el("span", "tag-pill is-highlight", "★ Highlighted"));
  const when = [item.date ? relDate(item.date) : "", item.timeLabel, item.recurring]
    .filter(Boolean).join(" · ");
  if (when) meta.appendChild(el("span", "", when));
  if (item.source) meta.appendChild(el("span", "", "· " + item.source));
  body.appendChild(meta);

  const actions = el("div", "drawer-item-actions");
  actions.appendChild(highlightToggle(item));
  const edit = el("button", "text-action", "Edit");
  edit.type = "button";
  edit.addEventListener("click", () => openModal(item.category, item));
  const del = el("button", "text-action is-danger", "Delete");
  del.type = "button";
  del.addEventListener("click", () => {
    state.items = state.items.filter((i) => i.id !== item.id);
    persist();
    renderAll();
    showToast("Deleted: " + item.title);
  });
  actions.appendChild(edit);
  actions.appendChild(del);
  body.appendChild(actions);
  row.appendChild(body);
  return row;
}

// Tiny checkbox-plus-star toggle: flag an item as more important.
// Highlighted items glow gold, sort first in their section, and pin
// to the ★ Highlighted strip at the head of the dashboard.
function highlightToggle(item) {
  const btn = el("button", "highlight-toggle" + (item.highlighted ? " is-on" : ""));
  btn.type = "button";
  btn.setAttribute("aria-pressed", String(!!item.highlighted));
  btn.title = item.highlighted ? "Remove highlight" : "Highlight — pin to the head of the dashboard";
  btn.setAttribute("aria-label", (item.highlighted ? "Remove highlight from " : "Highlight ") + item.title);
  btn.appendChild(el("span", "highlight-box", item.highlighted ? "✓" : ""));
  btn.appendChild(el("span", "highlight-star", "★"));
  btn.addEventListener("click", () => {
    item.highlighted = !item.highlighted;
    persist();
    renderAll();
    showToast(item.highlighted ? "★ Highlighted: " + item.title : "Highlight removed: " + item.title);
  });
  return btn;
}

function renderHighlighted() {
  const strip = document.getElementById("highlightStrip");
  const list = document.getElementById("highlightList");
  clear(list);
  const items = highlightedItems();
  strip.hidden = !items.length || !(PLUGIN_BY_ID.highlighted || {}).enabled;
  document.getElementById("highlightCount").textContent = items.length;
  items.forEach((i) => list.appendChild(itemRow(i)));
}

function renderHeadsUp() {
  const list = document.getElementById("headsUpList");
  clear(list);
  const items = headsUpItems();
  if (!items.length) {
    list.appendChild(el("div", "empty-box", "All clear — nothing waiting on attention."));
    return;
  }
  items.forEach((i) => list.appendChild(itemRow(i)));
}

function renderTonight() {
  const stack = document.getElementById("pulseStack");
  clear(stack);
  const t = todayIso();
  const dinner = openItems().find((i) => i.category === "meals" && i.bucket === "week" && i.date === t);
  const members = CONFIG.members.map((m) => m.id);
  const home = members.filter((id) => state.presence[id] && state.presence[id].status === "home");
  const out = members.filter((id) => state.presence[id] && ["out", "working"].includes(state.presence[id].status));
  const known = home.length + out.length;
  document.getElementById("housePulseBadge").textContent =
    known ? home.length + "/" + members.length + " home" : "presence not set";

  const addRow = (k, v, sub) => {
    const row = el("div", "pulse-row");
    row.appendChild(el("span", "pulse-k", k));
    row.appendChild(el("span", "pulse-v", v));
    if (sub) row.appendChild(el("span", "pulse-sub", sub));
    stack.appendChild(row);
  };
  addRow("Dinner", dinner ? dinner.title.replace(/^Sample tonight:\s*/i, "") : "Not planned yet",
    dinner ? "" : "Add it in the Meals drawer");
  addRow("Home", home.length ? home.map((id) => PEOPLE[id].name).join(", ") : "Not set",
    known ? "" : "Tap a status on Family Radar");
  addRow("Out", out.length ? out.map((id) => PEOPLE[id].name).join(", ") : "—");
  const tonight = openItems().filter((i) => i.date === t && i.category !== "meals");
  addRow("Tonight", tonight.length ? tonight.map((i) => i.title).join(" · ") : "Nothing on the board");
}

function medState() {
  const t = todayIso();
  if (!state.medLog[t]) state.medLog[t] = { am: false, pm: false };
  return state.medLog[t];
}
function renderPetsTile() {
  const label = document.getElementById("petsTileLabel");
  const pills = document.getElementById("medPills");
  clear(pills);
  if (CONFIG.medRoutine) {
    label.textContent = (CONFIG.medRoutine.pet + "'s meds · Pets").toUpperCase();
    const meds = medState();
    [["am", CONFIG.medRoutine.amLabel], ["pm", CONFIG.medRoutine.pmLabel]].forEach(([slot, text]) => {
      const btn = el("button", "tile-med-pill" + (meds[slot] ? " is-done" : ""));
      btn.type = "button";
      btn.appendChild(el("span", "", text));
      btn.appendChild(el("span", "med-state", meds[slot] ? "✓" : "Due"));
      btn.addEventListener("click", () => toggleMed(slot));
      pills.appendChild(btn);
    });
    document.getElementById("petsTileFoot").textContent =
      meds.am && meds.pm ? "All done for today ✓" : CONFIG.pets.map((p) => p.name).join(" · ");
  } else {
    label.textContent = "PETS";
    document.getElementById("petsTileFoot").textContent = CONFIG.pets.map((p) => p.name).join(" · ");
  }
}
function toggleMed(slot) {
  const meds = medState();
  meds[slot] = !meds[slot];
  persist();
  renderPetsTile();
  if (activeDrawer === "pets") renderDrawer();
  showToast(meds.am && meds.pm ? "Meds all done for today ✓"
    : slot.toUpperCase() + " dose " + (meds[slot] ? "given" : "unchecked"));
}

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
  const grid = document.getElementById("radarGrid");
  clear(grid);
  CONFIG.members.forEach((m) => {
    const pres = state.presence[m.id] || { status: "unknown", note: "", updatedAt: null };
    const dimmed = state.activeMember !== "all" && state.activeMember !== "together" &&
      state.activeMember !== m.id;
    const card = el("div", "radar-mini" + (dimmed ? " is-dimmed" : ""));
    const top = el("div", "radar-mini-top");
    const person = el("div", "radar-person");
    person.appendChild(el("span", "avatar " + m.avatar, m.initials));
    const names = el("div");
    names.appendChild(el("span", "radar-name", m.name));
    names.appendChild(el("span", "radar-role", m.role));
    person.appendChild(names);
    top.appendChild(person);
    const btn = el("button", "presence-btn " +
      (pres.status === "home" ? "is-home" : pres.status === "unknown" ? "" : "is-out"),
      PRESENCE_LABEL[pres.status] + " ↻");
    btn.type = "button";
    btn.title = "Tap to cycle Not set / Home / Out / Working";
    btn.addEventListener("click", () => {
      const next = PRESENCE_ORDER[(PRESENCE_ORDER.indexOf(pres.status) + 1) % PRESENCE_ORDER.length];
      state.presence[m.id] = { status: next, note: pres.note || "", updatedAt: Date.now() };
      persist();
      renderAll();
      showToast(m.name + ": " + PRESENCE_LABEL[next]);
    });
    top.appendChild(btn);
    card.appendChild(top);
    const nextItem = openItems()
      .filter((i) => i.who === m.id && i.date && daysUntil(i.date) >= 0)
      .sort((a, b) => (a.date < b.date ? -1 : 1))[0];
    card.appendChild(el("div", "radar-status",
      nextItem ? nextItem.title + " · " + relDate(nextItem.date) : "Nothing dated coming up"));
    if (pres.note) card.appendChild(el("p", "radar-note", pres.note));
    card.appendChild(el("span", "radar-stale", "Presence updated " + staleText(pres.updatedAt)));
    grid.appendChild(card);
  });
}

function renderWeek() {
  const list = document.getElementById("weekList");
  clear(list);
  const t = todayIso();
  document.getElementById("weekRangeLabel").textContent =
    fmtDate(t) + " – " + fmtDate(addDaysIso(t, 6));
  for (let n = 0; n < 7; n++) {
    const iso = addDaysIso(t, n);
    const d = new Date(iso + "T12:00:00");
    const label = n === 0 ? "Today" : n === 1 ? "Tomorrow"
      : d.toLocaleDateString([], { weekday: "short" });
    const items = state.items.filter((i) => i.date === iso && visible(i)).sort(byHighlightThenDate);
    const expanded = expandedDays.has(iso);
    const chip = el("div", "day-chip" + (n === 0 ? " is-today" : "") + (expanded ? " is-expanded" : ""));
    const head = el("button", "day-chip-head");
    head.type = "button";
    head.setAttribute("aria-expanded", String(expanded));
    const titleGroup = el("div", "day-title-group");
    titleGroup.appendChild(el("span", "day-name", label));
    titleGroup.appendChild(el("span", "day-date",
      d.toLocaleDateString([], { month: "short", day: "numeric" })));
    head.appendChild(titleGroup);
    const right = el("div", "day-summary-right");
    const dots = el("span", "day-dots");
    [...new Set(items.map((i) => (PEOPLE[i.who] || PEOPLE.together).dot))]
      .forEach((dot) => dots.appendChild(el("span", "dot " + dot)));
    right.appendChild(dots);
    right.appendChild(el("span", "", items.length ? String(items.length) : "Open"));
    head.appendChild(right);
    head.addEventListener("click", () => {
      if (expandedDays.has(iso)) expandedDays.delete(iso); else expandedDays.add(iso);
      renderWeek();
    });
    chip.appendChild(head);

    const expand = el("div", "day-expand");
    const inner = el("div", "day-expand-inner");
    const events = el("div", "day-events");
    if (!items.length) {
      events.appendChild(el("div", "day-empty", "Open day — together time counts too"));
    }
    items.forEach((item) => {
      const row = el("div", "event-item" + (item.highlighted && !item.done ? " is-highlighted" : ""));
      const main = el("div", "event-main");
      main.appendChild(el("span", "dot " + (PEOPLE[item.who] || PEOPLE.together).dot));
      main.appendChild(el("span", "event-title", item.title));
      row.appendChild(main);
      row.appendChild(el("span", "event-time", item.timeLabel || ""));
      row.appendChild(highlightToggle(item));
      events.appendChild(row);
    });
    const add = el("button", "inline-link", "+ Add to " + label);
    add.type = "button";
    add.addEventListener("click", () => openModal("children", null, iso));
    events.appendChild(add);
    inner.appendChild(events);
    expand.appendChild(inner);
    chip.appendChild(expand);
    list.appendChild(chip);
  }
}

function quickLines(nodeId, lines) {
  const node = document.getElementById(nodeId);
  clear(node);
  if (!lines.length) {
    node.appendChild(el("div", "quick-line muted", "Nothing here yet — add it in the drawer."));
    return;
  }
  lines.slice(0, 3).forEach(([strong, rest, muted]) => {
    const line = el("div", "quick-line" + (muted ? " muted" : ""));
    if (strong) line.appendChild(el("strong", "", strong + " "));
    line.appendChild(document.createTextNode(rest));
    node.appendChild(line);
  });
}
function renderMealsTile() {
  const t = todayIso();
  const meals = openItems().filter((i) => i.category === "meals" && matchesMember(i.who));
  const tonight = meals.find((i) => i.bucket === "week" && i.date === t);
  const tomorrow = meals.find((i) => i.bucket === "week" && i.date === addDaysIso(t, 1));
  const request = meals.find((i) => i.bucket === "requests");
  quickLines("mealsQuick", [
    tonight && ["Tonight:", tonight.title.replace(/^Sample tonight:\s*/i, "")],
    tomorrow && ["Tomorrow:", tomorrow.title.replace(/^Sample tomorrow:\s*/i, "")],
    request && ["Requested:", request.title.replace(/^Sample request:\s*/i, ""), true],
  ].filter(Boolean));
}

function renderSchoolTile() {
  const childrenItems = openItems()
    .filter((i) => i.category === "children" && matchesMember(i.who))
    .sort(byHighlightThenDate);
  quickLines("schoolQuick", childrenItems.map((i) => [
    i.date ? relDate(i.date) + ":" : "", i.title, false,
  ]));
}

/* ---------- All view ---------- */
function renderAllView() {
  const wrap = document.getElementById("allGroups");
  clear(wrap);
  // Money last, always.
  const order = DRAWERS.map((d) => d.key).filter((k) => k !== "finances").concat(["finances"]);
  order.forEach((key) => {
    const items = state.items.filter((i) => i.category === key && visible(i)).sort(byHighlightThenDate);
    const group = el("section", "all-group" + (sectionHasHighlight(key) ? " has-highlight" : ""));
    const head = el("div", "all-group-head");
    head.appendChild(el("span", "dot " + DRAWER_META[key].dot));
    head.appendChild(el("span", "", DRAWER_META[key].title));
    head.appendChild(el("span", "count-pill", items.filter((i) => !i.done).length + " open"));
    group.appendChild(head);
    if (!items.length) group.appendChild(el("div", "empty-box", "Nothing here yet."));
    items.slice().sort(byHighlightThenDate)
    .forEach((i) => group.appendChild(itemRow(i, { drawer: true })));
    wrap.appendChild(group);
  });
}

/* ---------- Drawers ---------- */
function renderRail() {
  const rail = document.getElementById("rail");
  clear(rail);
  DRAWERS.forEach((d) => {
    const btn = el("button", "rail-tab" + (activeDrawer === d.key ? " is-active" : "") +
      (sectionHasHighlight(d.key) ? " has-highlight" : ""));
    btn.type = "button";
    btn.appendChild(el("span", "dot " + d.dot));
    btn.appendChild(el("span", "rail-label", d.title));
    btn.appendChild(el("span", "rail-count",
      String(openItems().filter((i) => i.category === d.key).length)));
    btn.addEventListener("click", () => {
      activeDrawer = activeDrawer === d.key ? null : d.key;
      renderDrawer();
      renderRail();
    });
    rail.appendChild(btn);
  });
}

function drawerGroup(title, items, emptyText, addAction) {
  const group = el("div", "drawer-group");
  const head = el("div", "drawer-group-head");
  head.appendChild(el("span", "", title));
  if (addAction) {
    const add = el("button", "inline-link", "+ Add");
    add.type = "button";
    add.addEventListener("click", addAction);
    head.appendChild(add);
  } else {
    head.appendChild(el("span", "", items.filter((i) => !i.done).length + " open"));
  }
  group.appendChild(head);
  if (!items.length) group.appendChild(el("div", "empty-box", emptyText));
  items.forEach((i) => group.appendChild(itemRow(i, { drawer: true })));
  return group;
}

function renderDrawer() {
  const drawer = document.getElementById("drawer");
  const backdrop = document.getElementById("drawerBackdrop");
  if (!activeDrawer) {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    return;
  }
  const meta = DRAWER_META[activeDrawer];
  const items = state.items.filter((i) => i.category === activeDrawer && visible(i));
  document.getElementById("drawerDot").className = "dot " + meta.dot;
  document.getElementById("drawerTitle").textContent = meta.title;
  document.getElementById("drawerCount").textContent =
    items.filter((i) => !i.done).length + " open";
  document.getElementById("drawerSubtitle").textContent = meta.subtitle;
  const body = document.getElementById("drawerBody");
  clear(body);

  if (activeDrawer === "finances") {
    const week = openItems().filter((i) => i.category === "finances" &&
      i.date && daysUntil(i.date) >= 0 && daysUntil(i.date) <= 7);
    const incoming = week.filter((i) => i.direction === "in");
    const bills = week.filter((i) => i.direction === "out");
    const sum = (list) => list.reduce((s, i) => s + Math.abs(Number(i.amount) || 0), 0);
    const summary = el("div", "finance-summary");
    const stat = (label, value, cls) => {
      const box = el("div", "finance-stat");
      box.appendChild(el("div", "finance-stat-label", label));
      box.appendChild(el("div", "finance-stat-val " + cls, value));
      return box;
    };
    summary.appendChild(stat("Incoming this week",
      incoming.length ? "+$" + sum(incoming).toFixed(2) : "—", "is-in"));
    summary.appendChild(stat("Bills landing",
      bills.length ? "-$" + sum(bills).toFixed(2) : "—", "is-out"));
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
        body.appendChild(drawerGroup(label,
          items.filter((i) => (i.bucket || "week") === bucket), empty,
          () => openModal("meals", null, "", bucket)));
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
        const btn = el("button", "med-btn" + (meds[slot] ? " is-done" : ""));
        btn.type = "button";
        btn.appendChild(el("span", "", text));
        btn.appendChild(el("span", "", meds[slot] ? "✓ Given" : "Mark given"));
        btn.addEventListener("click", () => toggleMed(slot));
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

/* ---------- Tile sizes / grid ---------- */
function applyTileSizes() {
  document.querySelectorAll(".tile[data-tile-id]").forEach((tile) => {
    tile.dataset.size = state.tileSizes[tile.dataset.tileId] ||
      DEFAULT_TILE_SIZES[tile.dataset.tileId] || "1x1";
  });
}
function syncGridCols() {
  const grid = document.getElementById("mosaicGrid");
  if (!grid) return;
  const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length);
  grid.style.setProperty("--grid-cols", String(cols));
  document.getElementById("resetMosaicBtn").textContent = "⊞ " + cols + " cols · Reset";
}

/* ---------- Theme / banner ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  document.getElementById("themeLabel").textContent = state.theme === "dark" ? "Light" : "Dark";
  document.querySelector(".theme-icon").textContent = state.theme === "dark" ? "☀" : "☾";
}
function applyBanner() {
  document.getElementById("heroWrap").classList.toggle("is-collapsed", state.bannerCollapsed);
  document.body.classList.toggle("banner-collapsed", state.bannerCollapsed);
  document.getElementById("bannerToggleBtn").setAttribute("aria-expanded", String(!state.bannerCollapsed));
  document.getElementById("bannerToggleIcon").textContent = state.bannerCollapsed ? "▼" : "▲";
  document.getElementById("bannerToggleText").textContent = state.bannerCollapsed ? "Show banner" : "Hide banner";
}

/* ---------- Add / edit modal ---------- */
function syncModalFields() {
  const category = document.getElementById("formCategory").value;
  document.getElementById("financeAmountRow").hidden = category !== "finances";
  document.getElementById("mealBucketField").hidden = category !== "meals";
}
function openModal(category, item, date, bucket) {
  const form = document.getElementById("addForm");
  form.reset();
  document.getElementById("modalTitle").textContent = item ? "Edit item" : "Add to the board";
  form.elements.id.value = item ? item.id : "";
  form.elements.title.value = item ? item.title : "";
  form.elements.category.value = item ? item.category : (category || "children");
  form.elements.who.value = item ? item.who : "together";
  form.elements.date.value = item ? (item.date || "") : (date || todayIso());
  form.elements.timeLabel.value = item ? (item.timeLabel || "") : "";
  form.elements.amount.value = item && item.amount !== null && item.amount !== undefined ? item.amount : "";
  form.elements.recurring.value = item ? (item.recurring || "") : "";
  form.elements.source.value = item ? (item.source || "Manual") : "Manual";
  form.elements.bucket.value = item ? (item.bucket || "week") : (bucket || "week");
  form.elements.headsUp.checked = item ? !!item.headsUp : false;
  form.elements.highlighted.checked = item ? !!item.highlighted : false;
  form.elements.detail.value = item ? (item.detail || "") : "";
  syncModalFields();
  document.getElementById("modalBackdrop").hidden = false;
  document.getElementById("addModal").hidden = false;
  form.elements.title.focus();
}
function closeModal() {
  document.getElementById("modalBackdrop").hidden = true;
  document.getElementById("addModal").hidden = true;
}

/* ---------- Render all ---------- */
function renderAll() {
  renderHero();
  renderMemberBar();
  document.getElementById("allToggle").checked = state.all;
  document.getElementById("showDoneToggle").checked = state.showDone;
  document.getElementById("mosaicGrid").hidden = state.all;
  document.getElementById("allView").hidden = !state.all;
  applyPluginRegistry();
  PLUGINS.filter((pl) => pl.enabled).forEach((pl) => pl.render());
  if (state.all) renderAllView();
  renderRail();
  renderDrawer();
  applyTileSizes();
  syncGridCols();
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const whoSelect = document.getElementById("formWho");
  CONFIG.members.concat([PEOPLE.together]).forEach((m) => {
    const opt = el("option", "", m.name);
    opt.value = m.id;
    whoSelect.appendChild(opt);
  });

  applyTheme();
  applyBanner();
  renderAll();
  fetchWeather();
  setInterval(renderClock, 15000);
  if (window.ResizeObserver) {
    new ResizeObserver(syncGridCols).observe(document.getElementById("mosaicGrid"));
  }
  window.addEventListener("resize", syncGridCols);

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".spotlight-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
    card.style.setProperty("--my", (e.clientY - rect.top) + "px");
  });

  const setBanner = (collapsed) => { state.bannerCollapsed = collapsed; persist(); applyBanner(); };
  document.getElementById("bannerToggleBtn").addEventListener("click", () => setBanner(!state.bannerCollapsed));
  document.getElementById("bannerSlideUpBtn").addEventListener("click", () => setBanner(true));
  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    persist();
    applyTheme();
  });
  document.getElementById("resetMosaicBtn").addEventListener("click", () => {
    state.tileSizes = {};
    persist();
    applyTileSizes();
    showToast("Mosaic grid reset");
  });
  document.getElementById("allToggle").addEventListener("change", (e) => {
    state.all = e.target.checked;
    persist();
    renderAll();
  });
  document.getElementById("showDoneToggle").addEventListener("change", (e) => {
    state.showDone = e.target.checked;
    persist();
    renderAll();
  });

  const weatherTile = document.getElementById("weatherTile");
  weatherTile.addEventListener("click", (e) => {
    if (e.target.closest("[data-resize-tile]")) return;
    weather.showDetail = !weather.showDetail;
    renderWeather();
  });
  weatherTile.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); weatherTile.click(); }
  });

  document.body.addEventListener("click", (e) => {
    const resize = e.target.closest("[data-resize-tile]");
    if (resize) {
      const tile = document.querySelector('.tile[data-tile-id="' + resize.dataset.resizeTile + '"]');
      if (tile) {
        const next = SIZE_CYCLE[(SIZE_CYCLE.indexOf(tile.dataset.size) + 1) % SIZE_CYCLE.length];
        tile.dataset.size = next;
        state.tileSizes[tile.dataset.tileId] = next;
        persist();
        showToast("Tile size: " + next.replace("x", " × "));
      }
      return;
    }
    const openDrawer = e.target.closest("[data-open-drawer]");
    if (openDrawer) {
      activeDrawer = openDrawer.dataset.openDrawer;
      renderDrawer();
      renderRail();
    }
  });

  document.getElementById("drawerCloseBtn").addEventListener("click", () => {
    activeDrawer = null; renderDrawer(); renderRail();
  });
  document.getElementById("drawerBackdrop").addEventListener("click", () => {
    activeDrawer = null; renderDrawer(); renderRail();
  });
  document.getElementById("drawerAddBtn").addEventListener("click", () => openModal(activeDrawer || "children"));
  document.getElementById("openAddModal").addEventListener("click", () => openModal("children"));
  document.getElementById("addHeadsUpBtn").addEventListener("click", () => {
    openModal("home");
    document.getElementById("addForm").elements.headsUp.checked = true;
  });
  document.getElementById("closeAddModal").addEventListener("click", closeModal);
  document.getElementById("cancelAddModal").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", closeModal);
  document.getElementById("formCategory").addEventListener("change", syncModalFields);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!document.getElementById("addModal").hidden) closeModal();
    else if (activeDrawer) { activeDrawer = null; renderDrawer(); renderRail(); }
  });

  document.getElementById("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const title = form.elements.title.value.trim();
    if (!title) return;
    const category = form.elements.category.value;
    const amountRaw = form.elements.amount.value.trim();
    const amount = category === "finances" && amountRaw !== "" ? Number(amountRaw) : null;
    const fields = {
      title,
      category,
      who: form.elements.who.value,
      date: form.elements.date.value || "",
      timeLabel: form.elements.timeLabel.value.trim(),
      amount: Number.isNaN(amount) ? null : amount,
      direction: amount === null ? "" : amount >= 0 ? "in" : "out",
      recurring: form.elements.recurring.value,
      source: form.elements.source.value,
      bucket: category === "meals" ? form.elements.bucket.value : "",
      headsUp: form.elements.headsUp.checked,
      highlighted: form.elements.highlighted.checked,
      detail: form.elements.detail.value.trim(),
      kind: category === "finances" ? (amount !== null && amount >= 0 ? "income" : "bill")
        : category === "meals" ? "meal"
        : category === "classes" ? "class"
        : category === "dates" ? "event" : "task",
    };
    const id = form.elements.id.value;
    if (id) {
      const item = state.items.find((i) => i.id === id);
      if (item) Object.assign(item, fields);
      showToast("Saved: " + title);
    } else {
      state.items.unshift(Object.assign(
        { id: "item-" + Date.now(), done: false, highlighted: false }, fields));
      if (DRAWER_META[category]) activeDrawer = category;
      showToast("Added: " + title);
    }
    persist();
    closeModal();
    renderAll();
  });
});
