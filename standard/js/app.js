(function () {
  "use strict";

  var STORAGE_KEY = "personal-standard:v1";
  var SCHEMA_VERSION = 1;
  var PROGRAMME_DAYS = 90;
  var SUPABASE_URL = "https://yefgzqbbfkjcyrcgkool.supabase.co";
  var SUPABASE_KEY = "sb_publishable_o2cISHpUPK1Q0ki5qB5KpQ_j5AHelte";
  var SYNC_TABLE = "personal_standard_state";

  var MINIMUM_ITEMS = [
    { id: "min-reading", title: "Reading", description: "Five pages.", mapsTo: "reading", measure: "reading" },
    { id: "min-movement", title: "Movement", description: "Ten minutes.", mapsTo: "movement", measure: "minutes" },
    { id: "min-task", title: "One meaningful task", description: "Finish one thing that matters today.", mapsTo: "organisation", measure: "none" },
    { id: "min-bed", title: "No scrolling in bed", description: "Keep the phone out of bed.", mapsTo: "evening-phone", measure: "none" }
  ];

  var DEFAULT_HABITS = [
    { id: "strength", title: "Strength training", description: "Three sessions this week. Record the workout if you like.", phase: 1, cadence: "weekly", weeklyMin: 3, weeklyMax: 3, measure: "workout", active: true },
    { id: "church", title: "Church", description: "Weekly Mass.", phase: 1, cadence: "weekly", weeklyMin: 1, weeklyMax: 1, measure: "none", active: true },
    { id: "movement", title: "Daily movement", description: "At least 20 minutes. Walking, cycling, and outdoor activity count. Aim for 3–5 days.", phase: 1, cadence: "daily", weeklyMin: 3, weeklyMax: 5, measure: "minutes", target: 20, active: true },
    { id: "reading", title: "Reading", description: "10–15 pages. Five pages is the minimum.", phase: 1, cadence: "daily", measure: "reading", target: 12, minTarget: 5, active: true },
    { id: "morning-phone", title: "Morning phone discipline", description: "No social media or YouTube for the first 30 minutes after waking.", phase: 1, cadence: "daily", measure: "none", active: true },
    { id: "evening-phone", title: "Evening phone discipline", description: "No mindless scrolling in bed. Protect the last 30 minutes.", phase: 1, cadence: "daily", measure: "none", active: true },
    { id: "wind-down", title: "10 PM wind-down", description: "Phone on the charger away from the bed at 10, lights out around 10:30.", phase: 1, cadence: "daily", measure: "none", active: true },
    { id: "organisation", title: "Daily organisation", description: "Make the bed, tidy the space, finish one postponed task.", phase: 1, cadence: "daily", measure: "none", active: true },
    { id: "packed-lunch", title: "Packed lunch", description: "Pack a lunch for work.", phase: 1, cadence: "daily", schedule: "weekdays", measure: "none", active: true },
    { id: "sleep", title: "Sleep", description: "Aim for 7–9 hours. Optional duration log.", phase: 1, cadence: "daily", measure: "sleep", targetMin: 7, targetMax: 9, active: true },
    { id: "nutrition", title: "Nutrition", description: "Vegetables today. Protein with main meals.", phase: 2, cadence: "daily", measure: "none", active: false },
    { id: "finance", title: "Weekly financial review", description: "Thirty minutes on spending, savings, and investments.", phase: 2, cadence: "weekly", weeklyMin: 1, weeklyMax: 1, measure: "none", active: false },
    { id: "learning", title: "Intentional learning", description: "Go deeper than passive content. Record the subject.", phase: 2, cadence: "daily", measure: "learning", active: false },
    { id: "priorities", title: "Tomorrow's priorities", description: "Five minutes to name the next day's priorities.", phase: 2, cadence: "daily", measure: "none", active: false },
    { id: "youtube", title: "Intentional YouTube", description: "Keep recreational viewing to 45–60 minutes. Decide before you open it.", phase: 2, cadence: "daily", measure: "youtube", target: 60, active: false },
    { id: "fitness-prog", title: "Fitness progression", description: "Follow the structured training plan for this week.", phase: 3, cadence: "weekly", weeklyMin: 3, weeklyMax: 3, measure: "workout", active: false },
    { id: "long-reading", title: "Reading and learning objectives", description: "Advance a longer-term book or learning goal.", phase: 3, cadence: "weekly", weeklyMin: 1, weeklyMax: 3, measure: "none", active: false },
    { id: "career", title: "Career development", description: "One tangible professional commitment.", phase: 3, cadence: "weekly", weeklyMin: 1, weeklyMax: 3, measure: "none", active: false },
    { id: "social", title: "Meaningful social time", description: "At least one intentional social activity this week.", phase: 3, cadence: "weekly", weeklyMin: 1, weeklyMax: 2, measure: "none", active: false },
    { id: "outdoor", title: "Outdoor experiences", description: "Walk, cycle, explore, or try something new outdoors.", phase: 3, cadence: "weekly", weeklyMin: 1, weeklyMax: 3, measure: "none", active: false }
  ];

  var DEFAULT_GOALS = [
    { id: "g-fitness", area: "Fitness", objective: "Consistently strength train 3 times weekly", progress: 0, notes: "", milestones: [] },
    { id: "g-reading", area: "Reading", objective: "Complete 12 books", progress: 0, notes: "", milestones: [] },
    { id: "g-digital", area: "Digital discipline", objective: "Take control of YouTube and phone usage", progress: 0, notes: "", milestones: [] },
    { id: "g-finance", area: "Finances", objective: "Improve savings and investment habits", progress: 0, notes: "", milestones: [] },
    { id: "g-career", area: "Career", objective: "Make tangible professional progress", progress: 0, notes: "", milestones: [] },
    { id: "g-relationships", area: "Relationships", objective: "Invest more intentionally in relationships", progress: 0, notes: "", milestones: [] },
    { id: "g-growth", area: "Personal growth", objective: "Develop consistency and self-trust", progress: 0, notes: "", milestones: [] }
  ];

  var PHASE2_ORDER = ["nutrition", "finance", "learning", "priorities", "youtube"];
  var PHASE3_ORDER = ["fitness-prog", "long-reading", "career", "social", "outdoor"];

  var ui = {
    route: "today",
    dateKey: "",
    expanded: {},
    reviewTab: "week",
    weekKey: "",
    monthKey: "",
    morePage: "menu",
    editingHabit: null,
    editingGoal: null,
    flash: "",
    syncMessage: "",
    syncEmail: "",
    syncPassword: "",
    menuOpen: false,
    menuSyncOpen: true,
    authBusy: false
  };

  var cloud = {
    client: null,
    session: null,
    status: "signed-out",
    lastSynced: "",
    pushTimer: null,
    applyingRemote: false,
    syncing: false
  };

  var state = null;

  function pad(n) { return String(n).padStart(2, "0"); }

  function localDateKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function parseLocal(key) {
    var p = String(key).split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function addDays(key, n) {
    var d = parseLocal(key);
    d.setDate(d.getDate() + n);
    return localDateKey(d);
  }

  function formatLong(key) {
    return parseLocal(key).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  }

  function formatShort(key) {
    return parseLocal(key).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  function weekStartKey(key) {
    var d = parseLocal(key);
    var day = d.getDay();
    var diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return localDateKey(d);
  }

  function weekKeys(start) {
    var keys = [];
    for (var i = 0; i < 7; i++) keys.push(addDays(start, i));
    return keys;
  }

  function monthKey(key) { return key.slice(0, 7); }

  function daysInMonth(ym) {
    var p = ym.split("-");
    return new Date(Number(p[0]), Number(p[1]), 0).getDate();
  }

  function monthDateKeys(ym) {
    var n = daysInMonth(ym);
    var keys = [];
    for (var i = 1; i <= n; i++) keys.push(ym + "-" + pad(i));
    return keys;
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function greetingFor(name) {
    var h = new Date().getHours();
    var part = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    return part + ", " + name + ".";
  }

  function defaultState() {
    var today = localDateKey();
    return {
      schemaVersion: SCHEMA_VERSION,
      settings: {
        name: "Liam",
        theme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
        startDate: today
      },
      habits: clone(DEFAULT_HABITS),
      days: {},
      weeks: {},
      months: {},
      goals: clone(DEFAULT_GOALS),
      books: [],
      proposals: [],
      dismissed: {},
      migrations: { weeklyChurchV1: true, leanTweaksV1: true }
    };
  }

  function churchHabit() {
    return DEFAULT_HABITS.find(function (habit) { return habit.id === "church"; });
  }

  function hasChurchHabit(habits) {
    return (habits || []).some(function (habit) {
      if (!habit) return false;
      if (habit.id === "church") return true;
      var title = String(habit.title || "").toLowerCase();
      var description = String(habit.description || "").toLowerCase();
      return title === "church" || title.indexOf("mass") !== -1 || description.indexOf("weekly mass") !== -1;
    });
  }

  function applyWeeklyChurchMigration(out) {
    out.migrations = out.migrations && typeof out.migrations === "object" ? out.migrations : {};
    if (out.migrations.weeklyChurchV1) return;
    if (!hasChurchHabit(out.habits)) {
      var habit = clone(churchHabit());
      var strengthAt = out.habits.findIndex(function (item) { return item && item.id === "strength"; });
      if (strengthAt === -1) out.habits.push(habit);
      else out.habits.splice(strengthAt + 1, 0, habit);
    }
    out.migrations.weeklyChurchV1 = true;
  }

  function leanHabitSpecs() {
    return DEFAULT_HABITS.filter(function (habit) {
      return habit.id === "packed-lunch" || habit.id === "wind-down";
    });
  }

  function similarLeanHabit(habits, spec) {
    var needle = spec.id === "packed-lunch" ? "packed lunch" : "wind-down";
    var alt = spec.id === "packed-lunch" ? "pack a lunch" : "wind down";
    return (habits || []).some(function (habit) {
      if (!habit) return false;
      if (habit.id === spec.id) return true;
      var title = String(habit.title || "").toLowerCase();
      var description = String(habit.description || "").toLowerCase();
      return title.indexOf(needle) !== -1 || title.indexOf(alt) !== -1 || description.indexOf(needle) !== -1 || description.indexOf(alt) !== -1;
    });
  }

  function applyLeanTweaksMigration(out) {
    out.migrations = out.migrations && typeof out.migrations === "object" ? out.migrations : {};
    if (out.migrations.leanTweaksV1) return;
    leanHabitSpecs().forEach(function (spec) {
      if (similarLeanHabit(out.habits, spec)) return;
      var habit = clone(spec);
      if (spec.id === "wind-down") {
        var eveningAt = out.habits.findIndex(function (item) { return item && item.id === "evening-phone"; });
        if (eveningAt === -1) out.habits.push(habit);
        else out.habits.splice(eveningAt + 1, 0, habit);
      } else {
        var orgAt = out.habits.findIndex(function (item) { return item && item.id === "organisation"; });
        if (orgAt === -1) out.habits.push(habit);
        else out.habits.splice(orgAt + 1, 0, habit);
      }
    });
    out.migrations.leanTweaksV1 = true;
  }

  function migrate(data) {
    if (!data || typeof data !== "object") return defaultState();
    var base = defaultState();
    var out = {
      schemaVersion: SCHEMA_VERSION,
      settings: Object.assign({}, base.settings, data.settings || {}),
      habits: Array.isArray(data.habits) && data.habits.length ? data.habits : base.habits,
      days: data.days && typeof data.days === "object" ? data.days : {},
      weeks: data.weeks && typeof data.weeks === "object" ? data.weeks : {},
      months: data.months && typeof data.months === "object" ? data.months : {},
      goals: Array.isArray(data.goals) && data.goals.length ? data.goals : base.goals,
      books: Array.isArray(data.books) ? data.books : [],
      proposals: Array.isArray(data.proposals) ? data.proposals : [],
      dismissed: data.dismissed && typeof data.dismissed === "object" ? data.dismissed : {},
      lastModified: data.lastModified || "",
      migrations: data.migrations && typeof data.migrations === "object" ? Object.assign({}, data.migrations) : {}
    };
    if (!out.settings.name) out.settings.name = "Liam";
    if (!out.settings.startDate) out.settings.startDate = localDateKey();
    DEFAULT_HABITS.forEach(function (habit) {
      if (habit.id === "church" || habit.id === "packed-lunch" || habit.id === "wind-down") return;
      if (!out.habits.some(function (h) { return h.id === habit.id; })) out.habits.push(clone(habit));
    });
    DEFAULT_GOALS.forEach(function (goal) {
      if (!out.goals.some(function (g) { return g.id === goal.id; })) out.goals.push(clone(goal));
    });
    applyWeeklyChurchMigration(out);
    applyLeanTweaksMigration(out);
    return out;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      state = raw ? migrate(JSON.parse(raw)) : defaultState();
    } catch (e) {
      state = defaultState();
    }
    save({ touch: false });
  }

  function save(opts) {
    opts = opts || {};
    if (opts.touch !== false && !cloud.applyingRemote) {
      state.lastModified = new Date().toISOString();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (opts.touch !== false && !cloud.applyingRemote) scheduleCloudPush();
  }

  function applyTheme() {
    var theme = state.settings.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#000000" : "#f5f5f7");
  }

  function blankDay() {
    return { minimumMode: false, completions: {}, logs: {}, minimum: {}, reflection: { wentWell: "", better: "", tomorrow: "" } };
  }

  function peekDay(key) {
    var day = state.days[key] || blankDay();
    if (!day.completions) day.completions = {};
    if (!day.logs) day.logs = {};
    if (!day.minimum) day.minimum = {};
    if (!day.reflection) day.reflection = { wentWell: "", better: "", tomorrow: "" };
    return day;
  }

  function dayRecord(key) {
    if (!state.days[key]) state.days[key] = blankDay();
    return peekDay(key);
  }

  function habitById(id) {
    return state.habits.find(function (h) { return h.id === id; });
  }

  function activeHabits() {
    return state.habits.filter(function (h) { return h.active && !h.archived; });
  }

  function isWeekday(key) {
    var day = parseLocal(key).getDay();
    return day >= 1 && day <= 5;
  }

  function habitAppliesOn(habit, key) {
    if (!habit) return false;
    if (habit.schedule === "weekdays" || habit.id === "packed-lunch") return isWeekday(key);
    return true;
  }

  function dailyHabits(key) {
    return activeHabits().filter(function (h) {
      if (h.cadence === "weekly") return false;
      return key ? habitAppliesOn(h, key) : true;
    });
  }

  function weeklyHabits() {
    return activeHabits().filter(function (h) { return h.cadence === "weekly"; });
  }

  function programmeDay(key) {
    var start = parseLocal(state.settings.startDate);
    var d = parseLocal(key);
    return Math.round((d - start) / 86400000) + 1;
  }

  function phaseForDay(dayNum) {
    if (dayNum >= 61) return 3;
    if (dayNum >= 31) return 2;
    return 1;
  }

  function isComplete(day, habitId) {
    return !!(day.completions && day.completions[habitId]);
  }

  function dayCompletion(key) {
    var day = state.days[key];
    if (!day) {
      var pending = dailyHabits(key).length;
      return { done: 0, total: pending, pct: 0, minimum: false };
    }
    if (day.minimumMode) {
      var doneMin = MINIMUM_ITEMS.filter(function (item) { return day.minimum && day.minimum[item.id]; }).length;
      return { done: doneMin, total: MINIMUM_ITEMS.length, pct: Math.round((doneMin / MINIMUM_ITEMS.length) * 100), minimum: true };
    }
    var habits = dailyHabits(key);
    var done = habits.filter(function (h) { return isComplete(day, h.id); }).length;
    var total = habits.length;
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0, minimum: false };
  }

  function rangeCompletion(keys) {
    var sum = 0;
    var n = 0;
    keys.forEach(function (key) {
      if (!state.days[key]) return;
      var c = dayCompletion(key);
      if (!c.total) return;
      sum += c.pct;
      n += 1;
    });
    return n ? Math.round(sum / n) : 0;
  }

  function habitConsistency(habitId, keys) {
    var habit = habitById(habitId);
    if (!habit) return 0;
    var considered = 0;
    var done = 0;
    keys.forEach(function (key) {
      var day = state.days[key];
      if (!day) return;
      if (!habitAppliesOn(habit, key)) return;
      considered += 1;
      if (day.minimumMode && habit.cadence !== "weekly") {
        var mapped = MINIMUM_ITEMS.find(function (item) { return item.mapsTo === habitId; });
        if (mapped) {
          if (day.minimum && day.minimum[mapped.id]) done += 1;
          return;
        }
      }
      if (isComplete(day, habitId)) done += 1;
    });
    return considered ? Math.round((done / considered) * 100) : 0;
  }

  function weeklyCount(habitId, start) {
    return weekKeys(start).filter(function (key) {
      var day = state.days[key];
      return day && isComplete(day, habitId);
    }).length;
  }

  function pagesInKeys(keys) {
    return keys.reduce(function (sum, key) {
      var day = state.days[key];
      var log = day && day.logs && day.logs.reading;
      return sum + (log && Number(log.pages) ? Number(log.pages) : 0);
    }, 0);
  }

  function booksCompleted() {
    return state.books.filter(function (b) { return b.completed; }).length;
  }

  function recordedKeys() {
    return Object.keys(state.days).sort();
  }

  function recentKeys(n, fromKey) {
    var keys = [];
    for (var i = n - 1; i >= 0; i--) keys.push(addDays(fromKey, -i));
    return keys;
  }

  function progressionUnlocked(key) {
    return programmeDay(key || localDateKey()) >= 30;
  }

  function pendingProposal() {
    return state.proposals.find(function (p) {
      if (!p || p.status !== "pending") return false;
      if (!progressionUnlocked() && p.type === "introduce") return false;
      return true;
    });
  }

  function alreadyHandled(id) {
    return state.proposals.some(function (p) { return p.key === id && p.status !== "pending"; }) || !!state.dismissed[id];
  }

  function evaluateProgression() {
    if (pendingProposal()) return;
    var today = localDateKey();
    var dayNum = programmeDay(today);
    var last14 = recentKeys(14, today).filter(function (k) { return state.days[k]; });
    var last10 = recentKeys(10, today).filter(function (k) { return state.days[k]; });

    function propose(proposal) {
      if (alreadyHandled(proposal.key)) return false;
      proposal.id = uid("p");
      proposal.status = "pending";
      state.proposals.push(proposal);
      save();
      return true;
    }

    if (progressionUnlocked() && dayNum >= 31) {
      var next2 = PHASE2_ORDER.find(function (id) {
        var h = habitById(id);
        return h && !h.active;
      });
      if (next2 && last14.length >= 7) {
        var foundation = rangeCompletion(last14);
        if (foundation >= 55) {
          var habit = habitById(next2);
          if (propose({
            key: "phase2-" + next2,
            type: "introduce",
            habitId: next2,
            title: "A small next step",
            body: "The foundation is holding. Introduce “" + habit.title + "” when you are ready. One habit at a time."
          })) return;
        }
      }
    }

    if (progressionUnlocked() && dayNum >= 61) {
      var next3 = PHASE3_ORDER.find(function (id) {
        var h = habitById(id);
        return h && !h.active;
      });
      if (next3 && last14.length >= 7 && rangeCompletion(last14) >= 55) {
        var habit3 = habitById(next3);
        if (propose({
          key: "phase3-" + next3,
          type: "introduce",
          habitId: next3,
          title: "Raise the standard",
          body: "Consistency has earned a little more. Introduce “" + habit3.title + "” if it feels right."
        })) return;
      }
    }

    if (last10.length >= 7) {
      var struggling = dailyHabits().find(function (h) { return habitConsistency(h.id, last10) <= 40; });
      if (struggling) {
        if (propose({
          key: "simplify-" + struggling.id + "-" + monthKey(today),
          type: "simplify",
          habitId: struggling.id,
          title: "Simplify, don’t pile on",
          body: "“" + struggling.title + "” has been hard lately. Soften the target for a while. Never miss twice — make the next day possible."
        })) return;
      }
    }

    if (last14.length >= 12) {
      var strong = dailyHabits().find(function (h) { return habitConsistency(h.id, last14) >= 85; });
      if (strong) {
        propose({
          key: "progress-" + strong.id + "-" + monthKey(today),
          type: "progress",
          habitId: strong.id,
          title: "A quiet progression",
          body: "“" + strong.title + "” has been steady. Raise the standard slightly, only if you want to."
        });
      }
    }
  }

  function applyProposal(proposal, approve) {
    proposal.status = approve ? "approved" : "dismissed";
    if (!approve) state.dismissed[proposal.key] = true;
    if (approve) {
      var habit = habitById(proposal.habitId);
      if (proposal.type === "introduce" && habit) habit.active = true;
      if (proposal.type === "simplify" && habit) {
        if (habit.id === "reading") { habit.target = 5; habit.description = "Five pages. Keep the floor honest."; }
        else if (habit.id === "movement") { habit.target = 10; habit.description = "Ten minutes of intentional movement."; }
        else if (habit.measure === "minutes" && habit.target) habit.target = Math.max(5, Math.round(habit.target * 0.6));
        else habit.description = (habit.description || "") + " Keep the smallest honest version.";
      }
      if (proposal.type === "progress" && habit) {
        if (habit.id === "reading") { habit.target = Math.min(20, (habit.target || 12) + 3); habit.description = "About " + habit.target + " pages. Five remains the minimum."; }
        else if (habit.id === "movement") { habit.target = (habit.target || 20) + 10; habit.description = "At least " + habit.target + " minutes of intentional movement."; }
        else habit.description = (habit.description || "") + " Hold the standard a little more firmly.";
      }
    }
    save();
  }

  function syncMinimumToHabits(day) {
    MINIMUM_ITEMS.forEach(function (item) {
      if (day.minimum[item.id]) day.completions[item.mapsTo] = true;
    });
  }

  function rememberBook(title, pages, dateKey) {
    title = String(title || "").trim();
    if (!title) return;
    var book = state.books.find(function (b) { return b.title.toLowerCase() === title.toLowerCase(); });
    if (!book) {
      book = { id: uid("book"), title: title, pages: 0, completed: false, startedAt: dateKey, completedAt: "" };
      state.books.push(book);
    }
    book.pages = (book.pages || 0) + (Number(pages) || 0);
  }

  function setRouteFromHash() {
    var hash = (location.hash || "#today").replace("#", "");
    var parts = hash.split("/");
    var route = parts[0] || "today";
    if (["today", "review", "standard", "stats", "more", "habits", "settings", "backup", "sync"].indexOf(route) === -1) route = "today";
    if (route === "habits" || route === "settings" || route === "backup" || route === "sync") {
      ui.morePage = route;
      ui.route = "more";
    } else {
      ui.route = route;
      if (route === "more") ui.morePage = parts[1] || "menu";
    }
  }

  function navCurrent() {
    document.querySelectorAll(".tabbar a").forEach(function (a) {
      if (a.getAttribute("data-route") === ui.route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function render() {
    applyTheme();
    navCurrent();
    updateSyncPill();
    renderMenu();
    evaluateProgression();
    var main = document.getElementById("main");
    if (ui.route === "today") main.innerHTML = renderToday();
    else if (ui.route === "review") main.innerHTML = renderReview();
    else if (ui.route === "standard") main.innerHTML = renderGoals();
    else if (ui.route === "stats") main.innerHTML = renderStats();
    else main.innerHTML = renderMore();
    bind(main);
    restoreAuthFields();
  }

  function renderToday() {
    var key = ui.dateKey;
    var day = peekDay(key);
    var today = localDateKey();
    var dayNum = programmeDay(key);
    var phase = phaseForDay(Math.max(dayNum, 1));
    var completion = dayCompletion(key);
    var yesterday = addDays(today, -1);
    var yComp = state.days[yesterday] ? dayCompletion(yesterday) : null;
    var proposal = pendingProposal();
    var html = "";

    html += '<section class="hero">';
    html += '<p class="kicker">' + (key === yesterday ? "Yesterday" : key === today ? "Today" : "Day log") + "</p>";
    html += "<h1>" + escapeHtml(key === today ? greetingFor(state.settings.name) : formatLong(key)) + "</h1>";
    html += '<p class="lede">' + (key === today ? escapeHtml(formatLong(key)) : "Editing " + escapeHtml(formatLong(key))) + "</p>";
    html += '<div class="meta-row">';
    html += "<span>" + (dayNum > 0 ? "Day " + dayNum + " of " + PROGRAMME_DAYS : "Programme begins " + escapeHtml(formatShort(state.settings.startDate))) + "</span>";
    html += "<span>Phase " + phase + "</span>";
    if (day.minimumMode) html += "<span>Daily minimum</span>";
    if (key !== today) html += "<span>Editing " + escapeHtml(formatShort(key)) + "</span>";
    html += "</div>";
    html += '<div class="date-switch">';
    html += '<button class="chip" type="button" data-action="prev-day">Previous</button>';
    html += '<button class="chip" type="button" data-action="yesterday">Yesterday</button>';
    html += '<button class="chip" type="button" data-action="goto-today"' + (key === today ? " disabled" : "") + ">Today</button>";
    html += '<button class="chip" type="button" data-action="next-day">Next</button>';
    html += '<input type="date" id="date-pick" value="' + escapeHtml(key) + '" aria-label="Choose a date">';
    html += "</div></section>";

    if (key === today) {
      html += '<button class="btn primary log-yesterday" type="button" data-action="log-yesterday">Log yesterday</button>';
    } else if (key === yesterday) {
      html += '<section class="day-banner card"><div><strong>Editing yesterday</strong><p>' + escapeHtml(formatLong(yesterday)) + ". Tick last night’s habits, then jump back to Today.</p></div>";
      html += '<button class="btn primary" type="button" data-action="goto-today">Back to Today</button></section>';
    }

    html += '<section class="progress-block card"><div class="progress-label"><span class="muted">Daily completion</span><strong>' + completion.pct + "%</strong></div>";
    html += '<div class="bar" aria-hidden="true"><span style="width:' + completion.pct + '%"></span></div>';
    html += '<p class="hint">' + completion.done + " of " + completion.total + (day.minimumMode ? " minimum actions" : " daily habits") + "</p></section>";

    html += '<div class="mode-toggle card"><div><strong>Daily Minimum Mode</strong><p>For busy, tired, or social days. A smaller honest standard.</p></div>';
    html += '<label class="switch"><input type="checkbox" id="minimum-toggle"' + (day.minimumMode ? " checked" : "") + '><span></span></label></div>';

    if (key === today && yComp && yComp.pct < 100) {
      html += '<p class="notice card">Yesterday was incomplete. Never miss twice — today is enough.</p>';
    }

    if (proposal && key === today) {
      html += '<section class="proposal card"><p class="kicker">A proposed change</p><h2>' + escapeHtml(proposal.title) + "</h2><p>" + escapeHtml(proposal.body) + "</p>";
      html += '<div class="actions"><button class="btn primary" type="button" data-action="approve-proposal">Approve</button>';
      html += '<button class="btn quiet" type="button" data-action="dismiss-proposal">Dismiss</button></div></section>';
    }

    html += '<section class="section card"><div class="section-head"><h2>' + (day.minimumMode ? "The minimum" : "Daily habits") + "</h2></div>";
    html += '<ul class="habit-list">';
    if (day.minimumMode) {
      MINIMUM_ITEMS.forEach(function (item) { html += renderMinimumRow(day, item); });
    } else {
      dailyHabits(key).forEach(function (habit) { html += renderHabitRow(day, habit, key); });
    }
    html += "</ul></section>";

    if (!day.minimumMode && weeklyHabits().length) {
      html += '<section class="week-block card"><div class="section-head"><h2>This week</h2><span class="muted">Weekly, not daily</span></div><ul class="habit-list">';
      weeklyHabits().forEach(function (habit) { html += renderHabitRow(day, habit, key, true); });
      html += "</ul></section>";
    }

    html += '<section class="section card"><div class="section-head"><h2>Reflection</h2><span class="muted">Optional</span></div><div class="reflect">';
    if (key < today && day.reflection.wentWell) html += '<p class="saved-note"><span class="muted">What went well</span>' + escapeHtml(day.reflection.wentWell) + "</p>";
    if (key < today && day.reflection.better) html += '<p class="saved-note"><span class="muted">What could have been better</span>' + escapeHtml(day.reflection.better) + "</p>";
    html += fieldArea("tomorrow", "One priority for tomorrow.", day.reflection.tomorrow);
    html += "</div></section>";
    return html;
  }

  function fieldArea(id, label, value) {
    return '<label class="field">' + escapeHtml(label) + '<textarea data-reflect="' + id + '">' + escapeHtml(value || "") + "</textarea></label>";
  }

  function renderHabitRow(day, habit, key, weekly) {
    var done = isComplete(day, habit.id);
    var open = !!ui.expanded[habit.id];
    var extra = "";
    if (weekly) {
      var count = weeklyCount(habit.id, weekStartKey(key));
      extra = count + " / " + (habit.weeklyMin || 1) + " this week";
    } else if (habit.measure === "reading" && day.logs.reading && day.logs.reading.pages) {
      extra = day.logs.reading.pages + " pages";
    } else if (habit.measure === "minutes" && day.logs[habit.id] && day.logs[habit.id].minutes) {
      extra = day.logs[habit.id].minutes + " min";
    } else if (habit.measure === "sleep" && day.logs.sleep && day.logs.sleep.hours) {
      extra = day.logs.sleep.hours + " h";
    }
    var html = '<li class="habit' + (done ? " done" : "") + (open ? " open" : "") + '" data-habit="' + escapeHtml(habit.id) + '">';
    html += '<div class="habit-row"><button class="habit-check" type="button" data-action="toggle-habit" data-id="' + escapeHtml(habit.id) + '" aria-pressed="' + done + '" aria-label="Mark ' + escapeHtml(habit.title) + '"><i></i></button>';
    html += '<div class="habit-copy"><strong>' + escapeHtml(habit.title) + "</strong><span>" + escapeHtml(habit.description) + (extra ? " · " + escapeHtml(extra) : "") + "</span>";
    if (habit.measure && habit.measure !== "none") {
      html += '<button class="habit-more" type="button" data-action="expand-habit" data-id="' + escapeHtml(habit.id) + '">' + (open ? "Hide log" : "Add a note") + "</button>";
    }
    html += "</div></div>";
    if (habit.measure && habit.measure !== "none") html += '<div class="habit-log">' + renderLogFields(day, habit) + "</div>";
    html += "</li>";
    return html;
  }

  function renderMinimumRow(day, item) {
    var done = !!(day.minimum && day.minimum[item.id]);
    var open = !!ui.expanded[item.id];
    var html = '<li class="habit' + (done ? " done" : "") + (open ? " open" : "") + '">';
    html += '<div class="habit-row"><button class="habit-check" type="button" data-action="toggle-min" data-id="' + item.id + '" aria-pressed="' + done + '" aria-label="Mark ' + escapeHtml(item.title) + '"><i></i></button>';
    html += '<div class="habit-copy"><strong>' + escapeHtml(item.title) + "</strong><span>" + escapeHtml(item.description) + "</span>";
    if (item.measure !== "none") html += '<button class="habit-more" type="button" data-action="expand-habit" data-id="' + item.id + '">' + (open ? "Hide log" : "Add a note") + "</button>";
    html += "</div></div>";
    if (item.measure === "reading") {
      var log = day.logs.reading || {};
      html += '<div class="habit-log"><label class="field">Pages read<input type="number" min="0" data-log="reading" data-field="pages" value="' + escapeHtml(log.pages || "") + '"></label>';
      html += '<label class="field">Book title<input type="text" data-log="reading" data-field="bookTitle" value="' + escapeHtml(log.bookTitle || "") + '"></label>';
      html += '<label class="field">Notes<textarea data-log="reading" data-field="notes">' + escapeHtml(log.notes || "") + "</textarea></label></div>";
    } else if (item.measure === "minutes") {
      var m = (day.logs.movement && day.logs.movement.minutes) || "";
      html += '<div class="habit-log"><label class="field">Minutes<input type="number" min="0" data-log="movement" data-field="minutes" value="' + escapeHtml(m) + '"></label></div>';
    }
    html += "</li>";
    return html;
  }

  function renderLogFields(day, habit) {
    var log = day.logs[habit.id] || {};
    if (habit.measure === "workout") {
      return '<label class="field">Workout type<input type="text" data-log="' + habit.id + '" data-field="workoutType" value="' + escapeHtml(log.workoutType || "") + '" placeholder="Upper, lower, full body…"></label>';
    }
    if (habit.measure === "minutes") {
      return '<label class="field">Minutes<input type="number" min="0" data-log="' + habit.id + '" data-field="minutes" value="' + escapeHtml(log.minutes || "") + '"></label>';
    }
    if (habit.measure === "sleep") {
      return '<label class="field">Hours slept<input type="number" min="0" max="16" step="0.25" data-log="sleep" data-field="hours" value="' + escapeHtml(log.hours || "") + '"></label>';
    }
    if (habit.measure === "reading") {
      return '<label class="field">Pages read<input type="number" min="0" data-log="reading" data-field="pages" value="' + escapeHtml(log.pages || "") + '"></label>' +
        '<label class="field">Book title<input type="text" data-log="reading" data-field="bookTitle" value="' + escapeHtml(log.bookTitle || "") + '"></label>' +
        '<label class="field">Notes<textarea data-log="reading" data-field="notes">' + escapeHtml(log.notes || "") + "</textarea></label>" +
        '<button class="btn quiet" type="button" data-action="finish-book">Mark this book finished</button>';
    }
    if (habit.measure === "learning") {
      return '<label class="field">Subject<input type="text" data-log="learning" data-field="subject" value="' + escapeHtml(log.subject || "") + '" placeholder="History, energy, philosophy…"></label>';
    }
    if (habit.measure === "youtube") {
      return '<div class="inline-2"><label class="field">YouTube minutes<input type="number" min="0" data-log="youtube" data-field="youtubeMinutes" value="' + escapeHtml(log.youtubeMinutes || "") + '"></label>' +
        '<label class="field">Screen time<input type="number" min="0" data-log="youtube" data-field="screenMinutes" value="' + escapeHtml(log.screenMinutes || "") + '"></label></div>';
    }
    return "";
  }

  function weekSummary(start) {
    var keys = weekKeys(start);
    var recorded = keys.filter(function (k) { return state.days[k]; });
    var habitsDone = 0;
    recorded.forEach(function (k) { habitsDone += dayCompletion(k).done; });
    return {
      keys: keys,
      recorded: recorded.length,
      completion: rangeCompletion(keys),
      habitsDone: habitsDone,
      strength: weeklyCount("strength", start) + weeklyCount("fitness-prog", start),
      readingDays: keys.filter(function (k) {
        var day = state.days[k];
        if (!day) return false;
        if (day.minimumMode) return day.minimum && day.minimum["min-reading"];
        return isComplete(day, "reading");
      }).length,
      pages: pagesInKeys(keys),
      morning: keys.filter(function (k) { return state.days[k] && isComplete(state.days[k], "morning-phone"); }).length,
      evening: keys.filter(function (k) {
        var day = state.days[k];
        if (!day) return false;
        if (day.minimumMode) return day.minimum && day.minimum["min-bed"];
        return isComplete(day, "evening-phone");
      }).length,
      social: weeklyCount("social", start),
      outdoor: weeklyCount("outdoor", start) + weeklyCount("movement", start),
      minimumDays: keys.filter(function (k) { return state.days[k] && state.days[k].minimumMode; }).length
    };
  }

  function monthSummary(ym) {
    var keys = monthDateKeys(ym).filter(function (k) { return k <= localDateKey(); });
    var prev = previousMonth(ym);
    var habitScores = dailyHabits().map(function (h) {
      return { id: h.id, title: h.title, score: habitConsistency(h.id, keys.filter(function (k) { return state.days[k]; })) };
    }).sort(function (a, b) { return b.score - a.score; });
    return {
      completion: rangeCompletion(keys),
      previous: rangeCompletion(monthDateKeys(prev)),
      strongest: habitScores.slice(0, 3),
      attention: habitScores.slice().reverse().slice(0, 3),
      pages: pagesInKeys(keys),
      books: booksCompleted(),
      strength: keys.filter(function (k) { return state.days[k] && (isComplete(state.days[k], "strength") || isComplete(state.days[k], "fitness-prog")); }).length,
      minimumDays: keys.filter(function (k) { return state.days[k] && state.days[k].minimumMode; }).length
    };
  }

  function previousMonth(ym) {
    var p = ym.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 2, 1);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1);
  }

  function renderReview() {
    if (!ui.weekKey) ui.weekKey = weekStartKey(ui.dateKey || localDateKey());
    if (!ui.monthKey) ui.monthKey = monthKey(ui.dateKey || localDateKey());
    var showMonthly = progressionUnlocked();
    if (!showMonthly) ui.reviewTab = "week";
    var html = '<section class="hero"><p class="kicker">Review</p><h1>Look for patterns.</h1><p class="lede">The point is honesty, not a verdict.</p></section>';
    if (showMonthly) {
      html += '<div class="review-switch"><button class="chip' + (ui.reviewTab === "week" ? " is-active" : "") + '" type="button" data-action="review-week">Weekly</button><button class="chip' + (ui.reviewTab === "month" ? " is-active" : "") + '" type="button" data-action="review-month">Monthly</button></div>';
    }
    if (showMonthly && ui.reviewTab === "month") html += renderMonthlyReview();
    else html += renderWeeklyReview();
    return html;
  }

  function renderWeeklyReview() {
    var start = ui.weekKey;
    var end = addDays(start, 6);
    var sum = weekSummary(start);
    var ref = state.weeks[start] || { didWell: "", fellShort: "", improve: "" };
    var html = '<section class="section card"><div class="section-head"><h2>Week of ' + escapeHtml(formatShort(start)) + "</h2>";
    html += '<div class="actions"><button class="chip" type="button" data-action="prev-week">Previous</button><button class="chip" type="button" data-action="next-week">Next</button></div></div>';
    html += '<p class="muted">' + escapeHtml(formatShort(start)) + " – " + escapeHtml(formatShort(end)) + "</p>";
    if (!sum.recorded) html += '<p class="empty">No entries this week yet. Check in on Today, then return here on Sunday.</p>';
    html += '<div class="stat-grid">';
    html += stat("Completion", sum.completion + "%");
    html += stat("Habits completed", String(sum.habitsDone));
    html += stat("Strength sessions", String(sum.strength));
    html += stat("Reading days", sum.readingDays + " · " + sum.pages + " pages");
    html += stat("Digital discipline", sum.morning + " mornings · " + sum.evening + " evenings");
    html += stat("Social / outdoor", sum.social + " social · " + sum.outdoor + " outdoor or movement");
    html += "</div>";
    if (sum.minimumDays) html += '<p class="hint">' + sum.minimumDays + " day" + (sum.minimumDays === 1 ? "" : "s") + " kept to the daily minimum.</p>";
    html += '<div class="reflect">';
    html += '<label class="field">What did I do well?<textarea data-week="didWell">' + escapeHtml(ref.didWell || "") + "</textarea></label>";
    html += '<label class="field">Where did I fall short?<textarea data-week="fellShort">' + escapeHtml(ref.fellShort || "") + "</textarea></label>";
    html += '<label class="field">What is one thing I will improve next week?<textarea data-week="improve">' + escapeHtml(ref.improve || "") + "</textarea></label>";
    html += "</div></section>";
    return html;
  }

  function renderMonthlyReview() {
    var ym = ui.monthKey;
    var sum = monthSummary(ym);
    var monthRef = state.months[ym] || { reflection: "" };
    var delta = sum.completion - sum.previous;
    var html = '<section class="section card"><div class="section-head"><h2>' + escapeHtml(parseLocal(ym + "-01").toLocaleDateString(undefined, { month: "long", year: "numeric" })) + "</h2>";
    html += '<div class="actions"><button class="chip" type="button" data-action="prev-month">Previous</button><button class="chip" type="button" data-action="next-month">Next</button></div></div>';
    html += '<div class="stat-grid">';
    html += stat("Overall consistency", sum.completion + "%");
    html += stat("Vs previous month", (delta > 0 ? "+" : "") + delta + " pts");
    html += stat("Strength sessions", String(sum.strength));
    html += stat("Reading", sum.pages + " pages · " + sum.books + " / 12 books");
    html += "</div>";
    html += "<h3>Strongest habits</h3>" + habitScoreList(sum.strongest);
    html += "<h3>Needs attention</h3>" + habitScoreList(sum.attention);
    html += '<p class="hint">Annual objectives sit in My 2027 Standard. Longer-term progress is counted there.</p>';
    html += '<label class="field">Monthly reflection<textarea data-month="reflection">' + escapeHtml(monthRef.reflection || "") + "</textarea></label></section>";
    return html;
  }

  function habitScoreList(rows) {
    if (!rows.length) return '<p class="empty">Complete a few days to see which habits are holding.</p>';
    return "<ul class=\"habit-list\">" + rows.map(function (r) {
      return '<li class="habit"><div class="habit-row"><div></div><div class="habit-copy"><strong>' + escapeHtml(r.title) + "</strong><span>" + r.score + "% of recorded days</span></div></div></li>";
    }).join("") + "</ul>";
  }

  function stat(label, value) {
    return '<div class="stat"><span class="muted">' + escapeHtml(label) + "</span><b>" + escapeHtml(value) + "</b></div>";
  }

  function renderGoals() {
    var books = booksCompleted();
    var readingGoal = state.goals.find(function (g) { return g.id === "g-reading"; });
    if (readingGoal) readingGoal.progress = Math.min(100, Math.round((books / 12) * 100));
    var html = '<section class="hero"><p class="kicker">My 2027 Standard</p><h1>The longer line.</h1><p class="lede">Seven objectives. Edit them, track them, add milestones.</p></section>';
    html += '<div class="tile-grid">';
    state.goals.forEach(function (goal) {
      html += '<article class="goal card" data-goal="' + escapeHtml(goal.id) + '">';
      html += '<div class="goal-top"><div><p class="kicker">' + escapeHtml(goal.area) + "</p><h2>" + escapeHtml(goal.objective) + "</h2></div>";
      html += '<button class="chip" type="button" data-action="edit-goal" data-id="' + escapeHtml(goal.id) + '">Edit</button></div>';
      html += '<div class="progress-block"><div class="progress-label"><span class="muted">Progress</span><strong>' + (goal.progress || 0) + "%</strong></div>";
      html += '<div class="bar"><span style="width:' + (goal.progress || 0) + '%"></span></div></div>';
      html += '<label class="field">Progress<input type="number" min="0" max="100" data-goal-progress="' + escapeHtml(goal.id) + '" value="' + escapeHtml(goal.progress || 0) + '"></label>';
      if (goal.notes) html += '<p class="muted">' + escapeHtml(goal.notes) + "</p>";
      html += '<ul class="milestones">';
      (goal.milestones || []).forEach(function (m) {
        html += '<li><input type="checkbox" data-milestone="' + escapeHtml(goal.id) + '" data-mid="' + escapeHtml(m.id) + '"' + (m.done ? " checked" : "") + "> <span>" + escapeHtml(m.title) + "</span></li>";
      });
      html += "</ul>";
      html += '<div class="actions"><input type="text" data-new-milestone="' + escapeHtml(goal.id) + '" placeholder="Add a milestone"><button class="btn quiet" type="button" data-action="add-milestone" data-id="' + escapeHtml(goal.id) + '">Add</button></div>';
      if (ui.editingGoal === goal.id) {
        html += '<div class="stack" style="margin-top:12px"><label class="field">Area<input type="text" id="goal-area" value="' + escapeHtml(goal.area) + '"></label>';
        html += '<label class="field">Objective<input type="text" id="goal-objective" value="' + escapeHtml(goal.objective) + '"></label>';
        html += '<label class="field">Notes<textarea id="goal-notes">' + escapeHtml(goal.notes || "") + "</textarea></label>";
        html += '<button class="btn primary" type="button" data-action="save-goal" data-id="' + escapeHtml(goal.id) + '">Save goal</button></div>';
      }
      html += "</article>";
    });
    html += "</div>";
    html += '<section class="section card"><h2>Books toward 12</h2>';
    if (!state.books.length) html += '<p class="empty">Log a book title on Today. Finished books count toward the year.</p>';
    state.books.forEach(function (book) {
      html += '<div class="book"><div class="goal-top"><strong>' + escapeHtml(book.title) + "</strong><span class=\"muted\">" + (book.pages || 0) + " pages</span></div>";
      html += '<label class="field"><input type="checkbox" data-book="' + escapeHtml(book.id) + '"' + (book.completed ? " checked" : "") + "> Finished</label></div>";
    });
    html += "</section>";
    return html;
  }

  function svgBars(values, labels) {
    var w = 640, h = 160, padL = 8, padB = 24, padT = 8;
    var max = Math.max.apply(null, values.concat([1]));
    var innerW = w - padL * 2;
    var innerH = h - padB - padT;
    var bw = innerW / values.length;
    var bars = values.map(function (v, i) {
      var bh = Math.max((v / max) * innerH, v ? 8 : 3);
      var x = padL + i * bw + 2;
      var y = padT + innerH - bh;
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(bw - 4, 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="currentColor" opacity="' + (v ? 0.92 : 0.22) + '"></rect>';
    }).join("");
    var labs = "";
    if (labels && labels.length) {
      labs = '<text x="' + padL + '" y="' + (h - 6) + '" font-size="11" fill="currentColor" opacity="0.55">' + escapeHtml(labels[0]) + "</text>";
      labs += '<text x="' + (w - padL) + '" y="' + (h - 6) + '" font-size="11" text-anchor="end" fill="currentColor" opacity="0.55">' + escapeHtml(labels[labels.length - 1]) + "</text>";
    }
    return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '" role="img">' + bars + labs + "</svg>";
  }

  function renderStats() {
    var today = localDateKey();
    var last30 = recentKeys(30, today);
    var dailyVals = last30.map(function (k) { return state.days[k] ? dayCompletion(k).pct : 0; });
    var weeks = [];
    var weekVals = [];
    for (var i = 11; i >= 0; i--) {
      var start = addDays(weekStartKey(today), -7 * i);
      weeks.push(start);
      weekVals.push(rangeCompletion(weekKeys(start)));
    }
    var months = [];
    var monthVals = [];
    var cursor = monthKey(today);
    for (var m = 5; m >= 0; m--) {
      var ym = cursor;
      for (var s = 0; s < m; s++) ym = previousMonth(ym);
      months.push(ym);
      monthVals.push(rangeCompletion(monthDateKeys(ym)));
    }
    var recorded = recordedKeys();
    var html = '<section class="hero"><p class="kicker">Statistics</p><h1>Consistency over time.</h1><p class="lede">Months matter more than a perfect streak.</p></section>';
    if (!recorded.length) html += '<p class="empty">Complete a few days and the pattern will appear here.</p>';
    html += '<div class="tile-grid">';
    html += '<section class="section card"><h2>Daily completion</h2><p class="muted">Last 30 days</p>' + svgBars(dailyVals, [formatShort(last30[0]), formatShort(last30[29])]) + "</section>";
    html += '<section class="section card"><h2>Weekly completion</h2>' + svgBars(weekVals, [formatShort(weeks[0]), formatShort(weeks[11])]) + "</section>";
    html += '<section class="section card"><h2>Monthly trend</h2>' + svgBars(monthVals, [months[0], months[5]]) + "</section>";
    html += '<section class="section card"><h2>Habit consistency</h2>';
    var windowKeys = recorded.slice(-30);
    if (!windowKeys.length) html += '<p class="empty">No habit history yet.</p>';
    activeHabits().forEach(function (h) {
      var score = habitConsistency(h.id, windowKeys);
      html += '<div class="stat"><span class="muted">' + escapeHtml(h.title) + "</span><b>" + score + "%</b><div class=\"bar\"><span style=\"width:" + score + '%"></span></div></div>';
    });
    html += "</section>";
    var pages = pagesInKeys(recorded);
    html += '<section class="section card"><h2>Reading</h2><div class="stat-grid">' + stat("Books finished", booksCompleted() + " / 12") + stat("Pages logged", String(pages)) + "</div></section>";
    var workouts = recorded.filter(function (k) { return state.days[k] && (isComplete(state.days[k], "strength") || isComplete(state.days[k], "fitness-prog")); }).length;
    html += '<section class="section card"><h2>Workout frequency</h2>' + stat("Sessions logged", String(workouts)) + "</section>";
    html += '<section class="section card"><h2>Annual objectives</h2>';
    state.goals.forEach(function (g) {
      html += '<div class="stat"><span class="muted">' + escapeHtml(g.area) + "</span><b>" + (g.progress || 0) + "%</b><div class=\"bar\"><span style=\"width:" + (g.progress || 0) + '%"></span></div></div>';
    });
    html += "</section></div>";
    var minDays = recorded.filter(function (k) { return state.days[k].minimumMode; }).length;
    if (minDays) html += '<p class="hint">' + minDays + " recorded day" + (minDays === 1 ? "" : "s") + " used Daily Minimum Mode. Those days stay in the record as a smaller standard, not a failure.</p>";
    return html;
  }

  function renderMore() {
    if (ui.morePage === "habits") return renderHabitsAdmin();
    if (ui.morePage === "settings") return renderSettings();
    if (ui.morePage === "backup") return renderBackup();
    if (ui.morePage === "sync") return renderSync();
    return '<section class="hero"><p class="kicker">More</p><h1>Keep it quiet.</h1><p class="lede">Habits, settings, cloud sync, and a backup of this device.</p></section>' +
      renderSyncCard() +
      '<ul class="more-list">' +
      '<li><a href="#sync">Cloud Sync <span class="muted">Devices</span></a></li>' +
      '<li><a href="#habits">Habits <span class="muted">Edit, add, remove</span></a></li>' +
      '<li><a href="#settings">Settings <span class="muted">Name, start date, theme</span></a></li>' +
      '<li><a href="#backup">Backup <span class="muted">Export and restore</span></a></li>' +
      "</ul>";
  }

  function syncStatusLabel() {
    if (!cloud.session) return "Sign in";
    if (!navigator.onLine || cloud.status === "offline") return "Offline";
    if (cloud.status === "syncing") return "Syncing…";
    if (cloud.status === "error") return "Sync issue";
    return "Synced";
  }

  function updateSyncPill() {
    var btn = document.getElementById("menu-btn");
    var dot = document.getElementById("menu-sync-dot");
    var signedIn = !!cloud.session;
    if (dot) dot.hidden = !signedIn;
    if (btn) {
      btn.classList.toggle("is-offline", signedIn && (!navigator.onLine || cloud.status === "offline"));
      btn.classList.toggle("is-error", signedIn && cloud.status === "error");
      btn.setAttribute("aria-label", signedIn ? "Menu, cloud sync " + syncStatusLabel() : "Menu");
    }
    var summary = document.getElementById("menu-sync-summary");
    if (summary) summary.textContent = signedIn ? syncStatusLabel() : "Sign in";
  }

  function setMenuOpen(open) {
    ui.menuOpen = !!open;
    var menu = document.getElementById("app-menu");
    var backdrop = document.getElementById("menu-backdrop");
    var btn = document.getElementById("menu-btn");
    if (!menu || !backdrop || !btn) return;
    btn.setAttribute("aria-expanded", ui.menuOpen ? "true" : "false");
    document.body.classList.toggle("menu-open", ui.menuOpen);
    if (ui.menuOpen) {
      menu.hidden = false;
      backdrop.hidden = false;
      renderMenu();
      requestAnimationFrame(function () { menu.classList.add("is-open"); });
    } else {
      menu.classList.remove("is-open");
      backdrop.hidden = true;
      menu.hidden = true;
    }
  }

  function renderMenu() {
    var panel = document.getElementById("menu-sync-panel");
    var toggle = document.getElementById("menu-sync-toggle");
    if (!panel || !toggle) return;
    toggle.setAttribute("aria-expanded", ui.menuSyncOpen ? "true" : "false");
    panel.hidden = !ui.menuSyncOpen;
    if (ui.menuSyncOpen) {
      panel.innerHTML = renderSyncBody("menu");
      bind(panel);
      restoreAuthFields();
    }
    document.querySelectorAll("[data-theme-set]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-theme-set") === (state.settings.theme === "dark" ? "dark" : "light"));
    });
    updateSyncPill();
  }

  function renderSyncCard() {
    return '<section class="section card sync-card"><p class="kicker">Cloud Sync</p>' + renderSyncBody() + "</section>";
  }

  function renderSync() {
    return '<section class="hero"><p class="kicker">Cloud Sync</p><h1>Keep every device current.</h1><p class="lede">Sign in once. The local record still works offline.</p></section>' +
      '<p><a class="chip" href="#more">Back</a></p>' +
      '<div class="stack card section sync-card">' + renderSyncBody() + "</div>";
  }

  function renderSyncBody(prefix) {
    prefix = prefix || "page";
    var html = "";
    var busy = ui.authBusy ? " disabled" : "";
    if (ui.syncMessage) html += '<p class="sync-status" role="status">' + escapeHtml(ui.syncMessage) + "</p>";
    if (!cloud.session) {
      html += '<form class="stack sync-form" data-sync-form="' + prefix + '" novalidate>';
      html += '<label class="field">Email<input class="sync-email" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" value="' + escapeHtml(ui.syncEmail) + '"' + busy + "></label>";
      html += '<label class="field">Password<input class="sync-password" type="password" name="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" value="' + escapeHtml(ui.syncPassword) + '"' + busy + "></label>";
      html += '<div class="actions"><button class="btn primary" type="submit"' + busy + ">" + (ui.authBusy ? "Signing in…" : "Sign in") + "</button>";
      html += '<button class="btn quiet" type="button" data-action="sign-up"' + busy + ">Create account</button></div></form>";
      return html;
    }
    html += '<p class="sync-status">Signed in as ' + escapeHtml(cloud.session.user.email || "your account") + "</p>";
    html += '<p class="hint">' + (cloud.lastSynced ? "Last synced " + escapeHtml(formatSyncTime(cloud.lastSynced)) : "Not synced yet") + " · " + escapeHtml(syncStatusLabel()) + "</p>";
    html += '<div class="actions"><button class="btn primary" type="button" data-action="sync-now">Sync now</button>';
    html += '<button class="btn quiet" type="button" data-action="sign-out">Sign out</button></div>';
    return html;
  }

  function formatSyncTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return iso;
    }
  }

  function renderHabitsAdmin() {
    var html = '<section class="hero"><p class="kicker">Habits</p><h1>The working list.</h1><p class="lede">Phase habits stay dormant until you approve them. Custom habits can start today.</p></section>';
    html += '<p><a class="chip" href="#more">Back</a></p>';
    state.habits.filter(function (h) {
      if (h.archived) return false;
      if (!progressionUnlocked() && h.phase >= 2) return false;
      return true;
    }).forEach(function (habit) {
      html += '<article class="habit-admin"><div class="admin-top"><div><strong>' + escapeHtml(habit.title) + "</strong><p class=\"muted\">" +
        (habit.phase ? "Phase " + habit.phase : "Custom") + " · " + (habit.schedule === "weekdays" ? "Weekdays" : habit.cadence === "weekly" ? "Weekly" : "Daily") +
        (habit.active ? " · Active" : " · Waiting") + "</p></div>";
      html += '<button class="chip" type="button" data-action="edit-habit" data-id="' + escapeHtml(habit.id) + '">Edit</button></div>';
      html += '<p class="muted">' + escapeHtml(habit.description) + "</p>";
      html += '<div class="actions"><button class="btn quiet" type="button" data-action="toggle-active" data-id="' + escapeHtml(habit.id) + '">' + (habit.active ? "Pause" : "Activate") + "</button>";
      html += '<button class="btn danger" type="button" data-action="remove-habit" data-id="' + escapeHtml(habit.id) + '">Remove</button></div>';
      if (ui.editingHabit === habit.id) {
        html += '<div class="stack" style="margin-top:12px"><label class="field">Title<input type="text" id="habit-title" value="' + escapeHtml(habit.title) + '"></label>';
        html += '<label class="field">Description<textarea id="habit-desc">' + escapeHtml(habit.description) + "</textarea></label>";
        html += '<label class="field">Cadence<select id="habit-cadence"><option value="daily"' + (habit.cadence !== "weekly" ? " selected" : "") + '>Daily</option><option value="weekly"' + (habit.cadence === "weekly" ? " selected" : "") + ">Weekly</option></select></label>";
        html += '<button class="btn primary" type="button" data-action="save-habit" data-id="' + escapeHtml(habit.id) + '">Save habit</button></div>';
      }
      html += "</article>";
    });
    html += '<section class="section card"><h2>Add a habit</h2><div class="stack">';
    html += '<label class="field">Title<input type="text" id="new-habit-title"></label>';
    html += '<label class="field">Description<textarea id="new-habit-desc"></textarea></label>';
    html += '<label class="field">Cadence<select id="new-habit-cadence"><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>';
    html += '<button class="btn primary" type="button" data-action="add-habit">Add habit</button></div></section>';
    return html;
  }

  function renderSettings() {
    return '<section class="hero"><p class="kicker">Settings</p><h1>This device only.</h1></section>' +
      '<p><a class="chip" href="#more">Back</a></p>' +
      '<div class="stack card section">' +
      '<label class="field">Name<input type="text" id="set-name" value="' + escapeHtml(state.settings.name) + '"></label>' +
      '<label class="field">Programme start date<input type="date" id="set-start" value="' + escapeHtml(state.settings.startDate) + '"></label>' +
      '<label class="field">Theme<select id="set-theme"><option value="light"' + (state.settings.theme !== "dark" ? " selected" : "") + '>Light</option><option value="dark"' + (state.settings.theme === "dark" ? " selected" : "") + ">Dark</option></select></label>" +
      '<button class="btn primary" type="button" data-action="save-settings">Save settings</button>' +
      "</div>";
  }

  function renderBackup() {
    return '<section class="hero"><p class="kicker">Backup</p><h1>Keep a copy.</h1><p class="lede">Your record lives in this browser. Export a JSON file if you change phones or clear storage.</p></section>' +
      '<p><a class="chip" href="#more">Back</a></p>' +
      '<div class="stack card section">' +
      '<button class="btn primary" type="button" data-action="export">Export JSON</button>' +
      '<label class="field">Import JSON<input type="file" id="import-file" accept="application/json,.json"></label>' +
      '<p class="hint" id="backup-status">' + escapeHtml(ui.flash || "") + "</p>" +
      "</div>";
  }

  function bind(root) {
    root.querySelectorAll("[data-action]").forEach(function (el) {
      el.addEventListener("click", onAction);
    });
    var datePick = root.querySelector("#date-pick");
    if (datePick) datePick.addEventListener("change", function () {
      if (datePick.value) { ui.dateKey = datePick.value; render(); }
    });
    var minToggle = root.querySelector("#minimum-toggle");
    if (minToggle) minToggle.addEventListener("change", function () {
      var day = dayRecord(ui.dateKey);
      day.minimumMode = minToggle.checked;
      if (day.minimumMode) syncMinimumToHabits(day);
      save();
      render();
    });
    root.querySelectorAll("[data-reflect]").forEach(function (el) {
      el.addEventListener("change", function () {
        dayRecord(ui.dateKey).reflection[el.getAttribute("data-reflect")] = el.value;
        save();
      });
    });
    root.querySelectorAll("[data-week]").forEach(function (el) {
      el.addEventListener("change", function () {
        if (!state.weeks[ui.weekKey]) state.weeks[ui.weekKey] = { didWell: "", fellShort: "", improve: "" };
        state.weeks[ui.weekKey][el.getAttribute("data-week")] = el.value;
        save();
      });
    });
    root.querySelectorAll("[data-month]").forEach(function (el) {
      el.addEventListener("change", function () {
        if (!state.months[ui.monthKey]) state.months[ui.monthKey] = { reflection: "" };
        state.months[ui.monthKey].reflection = el.value;
        save();
      });
    });
    root.querySelectorAll("[data-log]").forEach(function (el) {
      el.addEventListener("change", function () {
        var day = dayRecord(ui.dateKey);
        var id = el.getAttribute("data-log");
        var field = el.getAttribute("data-field");
        if (!day.logs[id]) day.logs[id] = {};
        var prevPages = id === "reading" ? Number(day.logs.reading.pages) || 0 : 0;
        day.logs[id][field] = el.type === "number" ? (el.value === "" ? "" : Number(el.value)) : el.value;
        if (id === "reading" && field === "pages") {
          var nextPages = Number(day.logs.reading.pages) || 0;
          var delta = nextPages - prevPages;
          if (delta) rememberBook(day.logs.reading.bookTitle, delta, ui.dateKey);
          var habit = habitById("reading");
          var floor = day.minimumMode ? 5 : ((habit && habit.minTarget) || 5);
          if (nextPages >= floor) {
            day.completions.reading = true;
            if (day.minimumMode) day.minimum["min-reading"] = true;
          }
        }
        if (id === "reading" && field === "bookTitle" && day.logs.reading.pages) {
          rememberBook(day.logs.reading.bookTitle, 0, ui.dateKey);
        }
        if (id === "movement" && field === "minutes") {
          var mins = Number(day.logs.movement.minutes) || 0;
          var target = day.minimumMode ? 10 : ((habitById("movement") && habitById("movement").target) || 20);
          if (mins >= target) {
            day.completions.movement = true;
            if (day.minimumMode) day.minimum["min-movement"] = true;
          }
        }
        save();
      });
    });
    root.querySelectorAll("[data-goal-progress]").forEach(function (el) {
      el.addEventListener("change", function () {
        var goal = state.goals.find(function (g) { return g.id === el.getAttribute("data-goal-progress"); });
        if (goal) { goal.progress = Math.max(0, Math.min(100, Number(el.value) || 0)); save(); render(); }
      });
    });
    root.querySelectorAll("[data-milestone]").forEach(function (el) {
      el.addEventListener("change", function () {
        var goal = state.goals.find(function (g) { return g.id === el.getAttribute("data-milestone"); });
        if (!goal) return;
        var m = (goal.milestones || []).find(function (x) { return x.id === el.getAttribute("data-mid"); });
        if (m) { m.done = el.checked; save(); }
      });
    });
    root.querySelectorAll("[data-book]").forEach(function (el) {
      el.addEventListener("change", function () {
        var book = state.books.find(function (b) { return b.id === el.getAttribute("data-book"); });
        if (book) {
          book.completed = el.checked;
          book.completedAt = el.checked ? localDateKey() : "";
          save();
          render();
        }
      });
    });
    var importFile = root.querySelector("#import-file");
    if (importFile) importFile.addEventListener("change", onImport);
    bindSyncForms(root);
  }

  function restoreAuthFields() {
    document.querySelectorAll(".sync-form").forEach(function (form) {
      var email = form.querySelector(".sync-email");
      var pass = form.querySelector(".sync-password");
      if (email && ui.syncEmail) email.value = ui.syncEmail;
      if (pass && ui.syncPassword) pass.value = ui.syncPassword;
    });
  }

  function bindSyncForms(root) {
    root.querySelectorAll(".sync-form").forEach(function (form) {
      if (form.getAttribute("data-sync-bound") === "1") return;
      form.setAttribute("data-sync-bound", "1");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        signIn(form);
      });
      form.querySelectorAll(".sync-email, .sync-password").forEach(function (el) {
        el.addEventListener("input", function () {
          if (el.classList.contains("sync-email")) ui.syncEmail = el.value;
          else ui.syncPassword = el.value;
        });
      });
    });
  }

  function onAction(event) {
    var el = event.currentTarget;
    var action = el.getAttribute("data-action");
    var id = el.getAttribute("data-id");
    var day = dayRecord(ui.dateKey);
    if (action === "sign-in") { signIn(el.closest("form")); }
    else if (action === "sign-up") { signUp(el.closest("form")); }
    else if (action === "sign-out") { signOut(); }
    else if (action === "sync-now") { pullAndMergeCloud(); }
    else if (action === "prev-day") { ui.dateKey = addDays(ui.dateKey, -1); render(); }
    else if (action === "next-day") { ui.dateKey = addDays(ui.dateKey, 1); render(); }
    else if (action === "yesterday" || action === "log-yesterday") { ui.dateKey = addDays(localDateKey(), -1); render(); }
    else if (action === "goto-today") { ui.dateKey = localDateKey(); render(); }
    else if (action === "toggle-habit") {
      day.completions[id] = !day.completions[id];
      save();
      render();
    } else if (action === "toggle-min") {
      day.minimum[id] = !day.minimum[id];
      syncMinimumToHabits(day);
      save();
      render();
    } else if (action === "expand-habit") {
      ui.expanded[id] = !ui.expanded[id];
      render();
    } else if (action === "approve-proposal" || action === "dismiss-proposal") {
      var proposal = pendingProposal();
      if (proposal) applyProposal(proposal, action === "approve-proposal");
      render();
    } else if (action === "review-week") { ui.reviewTab = "week"; render(); }
    else if (action === "review-month") { ui.reviewTab = "month"; render(); }
    else if (action === "prev-week") { ui.weekKey = addDays(ui.weekKey, -7); render(); }
    else if (action === "next-week") { ui.weekKey = addDays(ui.weekKey, 7); render(); }
    else if (action === "prev-month") { ui.monthKey = previousMonth(ui.monthKey); render(); }
    else if (action === "next-month") {
      var p = ui.monthKey.split("-");
      var d = new Date(Number(p[0]), Number(p[1]), 1);
      ui.monthKey = d.getFullYear() + "-" + pad(d.getMonth() + 1);
      render();
    } else if (action === "edit-goal") { ui.editingGoal = ui.editingGoal === id ? null : id; render(); }
    else if (action === "save-goal") {
      var goal = state.goals.find(function (g) { return g.id === id; });
      if (goal) {
        goal.area = document.getElementById("goal-area").value.trim() || goal.area;
        goal.objective = document.getElementById("goal-objective").value.trim() || goal.objective;
        goal.notes = document.getElementById("goal-notes").value;
        ui.editingGoal = null;
        save();
        render();
      }
    } else if (action === "add-milestone") {
      var input = document.querySelector('[data-new-milestone="' + id + '"]');
      var g = state.goals.find(function (x) { return x.id === id; });
      if (g && input && input.value.trim()) {
        g.milestones = g.milestones || [];
        g.milestones.push({ id: uid("m"), title: input.value.trim(), done: false });
        save();
        render();
      }
    } else if (action === "edit-habit") { ui.editingHabit = ui.editingHabit === id ? null : id; render(); }
    else if (action === "save-habit") {
      var habit = habitById(id);
      if (habit) {
        habit.title = document.getElementById("habit-title").value.trim() || habit.title;
        habit.description = document.getElementById("habit-desc").value.trim();
        habit.cadence = document.getElementById("habit-cadence").value;
        ui.editingHabit = null;
        save();
        render();
      }
    } else if (action === "toggle-active") {
      var h = habitById(id);
      if (h) { h.active = !h.active; save(); render(); }
    } else if (action === "remove-habit") {
      var rh = habitById(id);
      if (rh && window.confirm("Remove “" + rh.title + "” from the list? Past entries stay in the record.")) {
        rh.archived = true;
        rh.active = false;
        save();
        render();
      }
    } else if (action === "add-habit") {
      var title = document.getElementById("new-habit-title").value.trim();
      if (!title) return;
      state.habits.push({
        id: uid("habit"),
        title: title,
        description: document.getElementById("new-habit-desc").value.trim(),
        phase: 0,
        cadence: document.getElementById("new-habit-cadence").value,
        measure: "none",
        active: true
      });
      save();
      render();
    } else if (action === "save-settings") {
      state.settings.name = document.getElementById("set-name").value.trim() || "Liam";
      state.settings.startDate = document.getElementById("set-start").value || state.settings.startDate;
      state.settings.theme = document.getElementById("set-theme").value === "dark" ? "dark" : "light";
      save();
      applyTheme();
      render();
    } else if (action === "export") {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "personal-standard-backup-" + localDateKey() + ".json";
      a.click();
      URL.revokeObjectURL(a.href);
    } else if (action === "finish-book") {
      var title = day.logs.reading && day.logs.reading.bookTitle;
      if (!title) return;
      rememberBook(title, 0, ui.dateKey);
      var book = state.books.find(function (b) { return b.title.toLowerCase() === title.toLowerCase(); });
      if (book) { book.completed = true; book.completedAt = ui.dateKey; save(); }
    }
  }

  function onImport(event) {
    var file = event.target.files && event.target.files[0];
    var status = document.getElementById("backup-status");
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || typeof data !== "object" || !data.days) throw new Error("Unrecognised backup");
        state = migrate(data);
        save();
        applyTheme();
        ui.flash = "Backup restored.";
        render();
      } catch (e) {
        ui.flash = "That file could not be restored.";
        if (status) status.textContent = ui.flash;
      }
    };
    reader.readAsText(file);
  }

  function hasMeaningfulEdits(data) {
    if (!data || typeof data !== "object") return false;
    if (data.lastModified) return true;
    if (data.days && Object.keys(data.days).length) return true;
    if (data.weeks && Object.keys(data.weeks).length) return true;
    if (data.months && Object.keys(data.months).length) return true;
    if (data.books && data.books.length) return true;
    if (data.habits && data.habits.some(function (h) { return h && (h.archived || (!h.phase && h.id && String(h.id).indexOf("habit-") === 0)); })) return true;
    if (data.goals && data.goals.some(function (g) { return g && ((g.progress && g.progress > 0) || (g.notes && g.notes.trim()) || (g.milestones && g.milestones.length)); })) return true;
    return false;
  }

  function cloudStateEmpty(row) {
    return !row || !row.state || typeof row.state !== "object" || !Object.keys(row.state).length;
  }

  function newerStamp(a, b) {
    var ta = Date.parse((a && a.lastModified) || "") || 0;
    var tb = Date.parse((b && b.lastModified) || "") || 0;
    return ta >= tb ? a : b;
  }

  function mergeByKey(olderMap, newerMap) {
    var out = {};
    var keys = {};
    Object.keys(olderMap || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(newerMap || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      if (olderMap && olderMap[k] && newerMap && newerMap[k]) out[k] = newerMap[k];
      else out[k] = (newerMap && newerMap[k]) || (olderMap && olderMap[k]);
    });
    return out;
  }

  function mergeById(olderList, newerList, mergeItem) {
    var map = {};
    var order = [];
    function take(item) {
      if (!item) return;
      var id = item.id || String(item.title || "").toLowerCase();
      if (!id) return;
      if (!map[id]) order.push(id);
      map[id] = map[id] && mergeItem ? mergeItem(map[id], item) : item;
    }
    (olderList || []).forEach(take);
    (newerList || []).forEach(take);
    return order.map(function (id) { return map[id]; });
  }

  function mergeGoal(older, newer) {
    var merged = Object.assign({}, older, newer);
    merged.milestones = mergeById(older.milestones, newer.milestones);
    return merged;
  }

  function mergeStates(localState, cloudState) {
    var local = migrate(localState || {});
    var remote = migrate(cloudState || {});
    var preferLocal = newerStamp(local, remote) === local;
    var newer = preferLocal ? local : remote;
    var older = preferLocal ? remote : local;
    var merged = migrate(newer);
    merged.days = mergeByKey(older.days, newer.days);
    merged.weeks = mergeByKey(older.weeks, newer.weeks);
    merged.months = mergeByKey(older.months, newer.months);
    merged.dismissed = Object.assign({}, older.dismissed || {}, newer.dismissed || {});
    merged.books = mergeById(older.books, newer.books);
    merged.goals = mergeById(older.goals, newer.goals, mergeGoal);
    merged.habits = mergeById(older.habits, newer.habits);
    merged.proposals = mergeById(older.proposals, newer.proposals);
    merged.migrations = Object.assign({}, older.migrations || {}, newer.migrations || {});
    if ((local.migrations && local.migrations.weeklyChurchV1) || (remote.migrations && remote.migrations.weeklyChurchV1)) {
      merged.migrations.weeklyChurchV1 = true;
    }
    if ((local.migrations && local.migrations.leanTweaksV1) || (remote.migrations && remote.migrations.leanTweaksV1)) {
      merged.migrations.leanTweaksV1 = true;
    }
    merged.lastModified = new Date().toISOString();
    return merged;
  }

  function setSyncStatus(status, message) {
    cloud.status = status;
    if (message != null) ui.syncMessage = message;
    updateSyncPill();
  }

  function scheduleCloudPush() {
    if (!cloud.session || cloud.applyingRemote) return;
    if (cloud.pushTimer) clearTimeout(cloud.pushTimer);
    cloud.pushTimer = setTimeout(function () {
      cloud.pushTimer = null;
      pushCloudState();
    }, 800);
  }

  function flushCloudPush() {
    if (cloud.pushTimer) {
      clearTimeout(cloud.pushTimer);
      cloud.pushTimer = null;
    }
    return pushCloudState();
  }

  async function pushCloudState() {
    if (!cloud.client || !cloud.session) return;
    if (!navigator.onLine) {
      setSyncStatus("offline", "Offline. Changes stay on this device until you reconnect.");
      return;
    }
    setSyncStatus("syncing");
    try {
      var payload = {
        user_id: cloud.session.user.id,
        state: state,
        updated_at: new Date().toISOString()
      };
      var result = await cloud.client.from(SYNC_TABLE).upsert(payload, { onConflict: "user_id" });
      if (result.error) throw result.error;
      cloud.lastSynced = payload.updated_at;
      setSyncStatus("synced", "Synced.");
      if (ui.morePage === "sync" || (ui.route === "more" && ui.morePage === "menu") || ui.menuOpen) render();
      else updateSyncPill();
    } catch (err) {
      setSyncStatus(navigator.onLine ? "error" : "offline", (err && err.message) || "Could not sync right now.");
      if (ui.route === "more") render();
    }
  }

  async function pullAndMergeCloud() {
    if (!cloud.client || !cloud.session) return;
    if (!navigator.onLine) {
      setSyncStatus("offline", "Offline. Showing the record on this device.");
      return;
    }
    if (cloud.syncing) return;
    cloud.syncing = true;
    setSyncStatus("syncing", "Syncing…");
    try {
      var result = await cloud.client.from(SYNC_TABLE).select("state, updated_at").eq("user_id", cloud.session.user.id).maybeSingle();
      if (result.error) throw result.error;
      if (cloudStateEmpty(result.data)) {
        await pushCloudState();
      } else {
        var remote = result.data.state;
        if (!remote.lastModified && result.data.updated_at) remote.lastModified = result.data.updated_at;
        var localHas = hasMeaningfulEdits(state);
        var remoteHas = hasMeaningfulEdits(remote);
        var next;
        if (!localHas && remoteHas) next = migrate(remote);
        else if (localHas && remoteHas) next = mergeStates(state, remote);
        else next = migrate(state);
        cloud.applyingRemote = true;
        state = next;
        save({ touch: false });
        cloud.applyingRemote = false;
        applyTheme();
        await pushCloudState();
        cloud.syncing = false;
        render();
        return;
      }
    } catch (err) {
      cloud.applyingRemote = false;
      setSyncStatus(navigator.onLine ? "error" : "offline", (err && err.message) || "Could not load cloud sync.");
    }
    cloud.syncing = false;
    render();
  }

  function readAuthFields(form) {
    var root = form || document.querySelector(".app-menu.is-open .sync-form") || document.querySelector("#main .sync-form") || document;
    var emailEl = root.querySelector ? root.querySelector(".sync-email") : null;
    var passEl = root.querySelector ? root.querySelector(".sync-password") : null;
    return {
      email: emailEl ? emailEl.value.trim() : (ui.syncEmail || ""),
      password: passEl ? passEl.value : (ui.syncPassword || "")
    };
  }

  function authUnavailableMessage() {
    if (!navigator.onLine) return "You are offline. Connect to sign in. The local record still works.";
    if (!window.supabase || !window.supabase.createClient) return "Cloud sync library did not load. The local record still works.";
    return "Cloud sync is unavailable right now.";
  }

  async function signIn(form) {
    if (ui.authBusy) return;
    if (!cloud.client) {
      ui.syncMessage = authUnavailableMessage();
      render();
      return;
    }
    var fields = readAuthFields(form);
    ui.syncEmail = fields.email;
    ui.syncPassword = fields.password;
    if (!fields.email || !fields.password) {
      ui.syncMessage = "Enter your email and password.";
      render();
      return;
    }
    if (!navigator.onLine) {
      ui.syncMessage = "You are offline. Connect to sign in. The local record still works.";
      render();
      return;
    }
    ui.authBusy = true;
    ui.syncMessage = "Signing in…";
    render();
    try {
      var result = await cloud.client.auth.signInWithPassword({ email: fields.email, password: fields.password });
      if (result.error) {
        ui.syncMessage = /invalid/i.test(result.error.message || "") ? "Invalid credentials." : (result.error.message || "Invalid credentials.");
        return;
      }
      cloud.session = result.data.session;
      ui.syncPassword = "";
      ui.syncMessage = "Signed in.";
      await pullAndMergeCloud();
    } catch (err) {
      ui.syncMessage = (err && err.message) || "Could not sign in right now.";
    } finally {
      ui.authBusy = false;
      render();
    }
  }

  async function signUp(form) {
    if (ui.authBusy) return;
    if (!cloud.client) {
      ui.syncMessage = authUnavailableMessage();
      render();
      return;
    }
    var fields = readAuthFields(form);
    ui.syncEmail = fields.email;
    ui.syncPassword = fields.password;
    if (!fields.email || !fields.password) {
      ui.syncMessage = "Enter your email and password.";
      render();
      return;
    }
    if (!navigator.onLine) {
      ui.syncMessage = "You are offline. Connect to create an account. The local record still works.";
      render();
      return;
    }
    ui.authBusy = true;
    ui.syncMessage = "Creating account…";
    render();
    try {
      var result = await cloud.client.auth.signUp({ email: fields.email, password: fields.password });
      if (result.error) {
        ui.syncMessage = result.error.message || "Could not create the account.";
        return;
      }
      if (result.data.session) {
        cloud.session = result.data.session;
        ui.syncPassword = "";
        ui.syncMessage = "Account created.";
        await pullAndMergeCloud();
        return;
      }
      ui.syncMessage = "Confirmation email sent. Confirm it, then sign in.";
    } catch (err) {
      ui.syncMessage = (err && err.message) || "Could not create the account.";
    } finally {
      ui.authBusy = false;
      render();
    }
  }

  async function signOut() {
    if (cloud.client) await cloud.client.auth.signOut();
    cloud.session = null;
    cloud.lastSynced = "";
    setSyncStatus("signed-out", "Signed out. This device still keeps the local record.");
    render();
  }

  async function initCloud() {
    if (!window.supabase || !window.supabase.createClient) {
      ui.syncMessage = navigator.onLine
        ? "Cloud sync library did not load. The local record still works."
        : "You are offline. Connect to sign in. The local record still works.";
      updateSyncPill();
      renderMenu();
      return;
    }
    try {
      cloud.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (err) {
      ui.syncMessage = "Cloud sync could not start. The local record still works.";
      updateSyncPill();
      renderMenu();
      return;
    }
    var sessionResult = await cloud.client.auth.getSession();
    cloud.session = sessionResult.data && sessionResult.data.session;
    cloud.client.auth.onAuthStateChange(function (event, session) {
      cloud.session = session;
      updateSyncPill();
      if (ui.menuOpen) renderMenu();
    });
    if (cloud.session) await pullAndMergeCloud();
    else {
      updateSyncPill();
      renderMenu();
    }
  }

  function init() {
    load();
    applyTheme();
    ui.dateKey = localDateKey();
    ui.weekKey = weekStartKey(ui.dateKey);
    ui.monthKey = monthKey(ui.dateKey);
    setRouteFromHash();
    document.getElementById("menu-btn").addEventListener("click", function () {
      setMenuOpen(!ui.menuOpen);
    });
    document.getElementById("menu-close").addEventListener("click", function () {
      setMenuOpen(false);
    });
    document.getElementById("menu-backdrop").addEventListener("click", function () {
      setMenuOpen(false);
    });
    document.getElementById("menu-sync-toggle").addEventListener("click", function () {
      ui.menuSyncOpen = !ui.menuSyncOpen;
      renderMenu();
    });
    document.querySelectorAll("[data-theme-set]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.settings.theme = el.getAttribute("data-theme-set") === "dark" ? "dark" : "light";
        save();
        applyTheme();
        renderMenu();
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && ui.menuOpen) setMenuOpen(false);
    });
    window.addEventListener("hashchange", function () {
      setRouteFromHash();
      render();
    });
    window.addEventListener("online", function () {
      if (cloud.session) flushCloudPush();
    });
    window.addEventListener("offline", function () {
      if (!cloud.session) {
        if (!cloud.client) ui.syncMessage = "You are offline. Connect to sign in. The local record still works.";
        if (ui.menuOpen || ui.route === "more") render();
        return;
      }
      setSyncStatus("offline", "Offline. Changes stay on this device until you reconnect.");
      if (ui.route === "more" || ui.menuOpen) render();
    });
    document.addEventListener("visibilitychange", function () {
      if (!cloud.session) return;
      if (document.visibilityState === "hidden") flushCloudPush();
      else pullAndMergeCloud();
    });
    render();
    initCloud();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js?v=8", { updateViaCache: "none" }).catch(function () {});
    }
  }

  init();
})();
