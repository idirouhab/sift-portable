"use strict";
// The sample runs entirely in the browser. These are authored example answers,
// ordered by tile in the contact sheet. Live jobs never use these values.
const demos = [
  {
    brief: "People working together on laptops",
    labels: [
      "Matches brief",
      "People collaborating",
      "Laptops visible",
      "Bright lighting",
      "Stage or slides",
    ],
    rows: [
      [97, 99, 99, 97, 1],
      [2, 1, 1, 87, 1],
      [5, 4, 2, 22, 99],
      [94, 99, 96, 97, 1],
      [1, 1, 1, 99, 1],
      [46, 89, 8, 91, 36],
      [19, 87, 2, 95, 1],
      [1, 1, 1, 5, 99],
      [1, 1, 1, 91, 1],
      [91, 98, 98, 91, 1],
      [4, 2, 1, 14, 94],
      [1, 1, 1, 95, 1],
      [3, 2, 2, 91, 1],
      [6, 41, 1, 96, 1],
      [1, 1, 1, 53, 1],
      [12, 76, 1, 13, 2],
    ],
  },
  {
    brief: "Scenic outdoor travel shots with natural light",
    labels: [
      "Matches brief",
      "Outdoors",
      "Landscape or city",
      "Natural light",
      "People visible",
    ],
    rows: [
      [3, 2, 1, 95, 99],
      [99, 99, 99, 97, 1],
      [1, 1, 1, 1, 99],
      [3, 1, 1, 96, 99],
      [98, 99, 99, 99, 1],
      [2, 1, 2, 90, 99],
      [54, 98, 17, 99, 99],
      [1, 1, 1, 1, 1],
      [5, 4, 1, 69, 1],
      [2, 1, 1, 96, 99],
      [2, 2, 1, 2, 99],
      [94, 99, 98, 98, 3],
      [3, 1, 1, 81, 1],
      [96, 99, 99, 99, 99],
      [97, 99, 99, 97, 1],
      [8, 52, 1, 2, 99],
    ],
  },
  {
    brief: "Conference speakers, presentations and workshop footage",
    labels: [
      "Matches brief",
      "Speaker visible",
      "Presentation space",
      "Audience visible",
      "Clear subject",
    ],
    rows: [
      [14, 4, 11, 3, 97],
      [1, 1, 1, 1, 97],
      [99, 99, 99, 96, 98],
      [17, 9, 12, 2, 94],
      [1, 1, 1, 1, 95],
      [91, 98, 93, 98, 96],
      [8, 2, 3, 7, 94],
      [74, 1, 99, 1, 96],
      [1, 1, 1, 1, 98],
      [14, 6, 9, 3, 95],
      [97, 99, 94, 1, 99],
      [1, 1, 1, 1, 97],
      [8, 1, 5, 1, 95],
      [1, 1, 1, 1, 94],
      [1, 1, 1, 1, 95],
      [35, 7, 38, 32, 76],
    ],
  },
];
Object.assign(icons, {
  play: "m8 5 11 7-11 7z",
  pause: "M8 5v14M16 5v14",
  stop: "M5 5h14v14H5z",
  scan: "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M2 12h20",
  target:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0m-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  bolt: "M13 2 4 14h7l-1 8 10-13h-8z",
});
const scanBtn = (a, t, i = "", c = "") =>
  `<button data-scan="${a}" class="${c}">${i ? icon(i) : ""}${h(t)}</button>`;
const inStudio = () => document.body.classList.contains("in-studio");
const textFile = (f) =>
  /\.(txt|md|csv|tsv|rst|log|docx|pptx|xlsx)$/i.test(f.name);
const suffix = (f) =>
  (f.name.includes(".") ? f.name.split(".").pop() : "FILE")
    .toUpperCase()
    .slice(0, 7);
const paramsFor = (f) =>
  "id=" + encodeURIComponent(f.id) + "&rev=" + encodeURIComponent(f.rev);
function visualPreview(f) {
  if (Number.isInteger(f.tile)) {
    const x = ((f.tile % 4) * 100) / 3,
      y = (Math.floor(f.tile / 4) * 100) / 3;
    return `<span class="photoSheet" style="--x:${x}%;--y:${y}%"></span>`;
  }
  if (!lib.demo && textFile(f))
    return `<span class="paper"><b>${h(f.name)}</b><span data-excerpt="${h(paramsFor(f))}">Loading preview…</span></span>`;
  const visual =
    !lib.demo &&
    (["Images", "Videos"].includes(f.kind) || /\.pdf$/i.test(f.name));
  return `<span class="fallback">${doc(f)}<small>${h(f.kind)}</small></span>${visual ? `<img loading="lazy" alt="" data-thumb="${f.id}">` : ""}`;
}
const textObserver = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      textObserver.unobserve(target);
      api("excerpt?" + target.dataset.excerpt)
        .then((r) => (target.textContent = r.text))
        .catch(() => (target.textContent = "Preview unavailable"));
    }
  },
  { rootMargin: "150px" },
);
const observeText = () =>
  document
    .querySelectorAll("[data-excerpt]:not([data-observed])")
    .forEach((el) => {
      el.dataset.observed = "1";
      textObserver.observe(el);
    });
new MutationObserver(observeText).observe(document.body, {
  childList: true,
  subtree: true,
});
document.addEventListener(
  "error",
  (e) => {
    if (e.target.matches?.(".scanpic img")) e.target.remove();
  },
  true,
);

let sampleIndex = 0,
  source = "all",
  sourceSelection = [],
  customBrief = "",
  studioDemo = null,
  cut = 70,
  onlyMatches = false,
  wallPage = 0,
  focusId = "",
  pinned = false,
  autoFollow = true,
  session = null,
  demoClock = null,
  feedClock = null,
  feedBusy = false,
  lastSeenJob = "",
  painted = "",
  controlKey = "",
  meterKey = "",
  lastAuto = "";
const wallLimit = 48;
const demoPack = () => demos[sampleIndex];
const running = () => !!session?.running;
const designBrief =
  "Graphics or illustrations with visible lettering, logos or typography";
const designChecks = [
  "Is there readable text in this image?",
  "Does this image contain a logo or wordmark?",
  "Is this primarily a photograph?",
  "Does the image depict a person?",
];
const designLabels = [
  "Readable text",
  "Logo or wordmark",
  "Photograph",
  "Person visible",
];
let designBatch = [];
function prepareDesignBatch() {
  // Freeze the batch so a new download cannot silently replace a reviewed card.
  designBatch = lib.files
    .filter(
      (f) =>
        f.kind === "Images" &&
        !f.duplicate &&
        /chatgpt|logo|cover|banner|wallpaper|illustration|mockup/i.test(
          f.name,
        ) &&
        /\.(png|webp|jpe?g)$/i.test(f.name) &&
        !/confidential|private|secret|passport|receipt|invoice|credential|bank|medical|payroll/i.test(
          f.name,
        ),
    )
    .sort((a, b) => b.modified - a.modified)
    .slice(0, 16)
    .map(item);
  source = "design";
  customBrief = designBrief;
}
// Compile a small, closed grammar into data. Matching is a set membership test,
// independent of the formats that happen to support a preview or a model.
function buildFileRules(files, catalog = {}) {
  const valid = /^[\p{L}\p{N}][\p{L}\p{N}_+-]{0,40}$/u;
  const extension = (f) => {
    const dot = f.name.lastIndexOf(".");
    return dot > 0 ? f.name.slice(dot + 1).toLowerCase() : "";
  };
  const present = [
    ...new Set(files.map(extension).filter((x) => valid.test(x))),
  ].sort();
  const known = new Set([...Object.keys(catalog), ...present]);
  const kinds = new Map();
  for (const kind of new Set([
    ...Object.values(catalog),
    ...files.map((f) => f.kind),
  ])) {
    if (!kind || kind === "Other") continue;
    const word = kind.toLowerCase();
    kinds.set(word, kind);
    kinds.set(word.replace(/s$/, ""), kind);
  }
  function types(raw) {
    const body = raw
      .trim()
      .toLowerCase()
      .replace(
        /^(?:(?:files? (?:of type|that are|ending (?:in|with)|with(?: (?:the )?extension)?|in)|extensions?|format)\s+)+/,
        "",
      )
      .replace(/(?:\s+(?:only|files?|format|extensions?))+$/, "");
    const tokens = body.split(
      /\s*(?:[,/+|]\s*(?:(?:and|or)\s+)?|\s+(?:and|or)\s+)\s*/,
    );
    const exts = new Set(),
      groups = new Set();
    for (let token of tokens) {
      token = token.replace(/\s+files?$/, "");
      const explicit = /^\*?\./.test(token);
      const value = token.replace(/^\*?\./, "");
      if (!valid.test(value)) return null;
      if (!explicit && kinds.has(value)) groups.add(kinds.get(value));
      else if (known.has(value)) exts.add(value);
      else if (explicit) exts.add(value);
      else if (value.endsWith("s") && known.has(value.slice(0, -1)))
        exts.add(value.slice(0, -1));
      else return null;
    }
    return { extensions: [...exts], kinds: [...groups] };
  }
  function parse(raw) {
    const text = raw
      .trim()
      .replace(/\s+/g, " ")
      .replace(/^Does this file match the following search brief\?\s*/i, "")
      .replace(/[?!.,;<>]+$/g, "")
      .trim()
      .replace(
        /^(?:please\s+)?(?:(?:keep|show|find|search for|display|list|filter(?: by)?|select|return|give me|is (?:this|it))\s+(?:me\s+)?)?/i,
        "",
      )
      .replace(/^(?:(?:all|my|a|an|the|only|just|any)\s+)+/i, "");
    const body = text.replace(
      /^(?:(?:files?|everything)\s+)?(?:except|excluding|exclude|but|without)\s+/i,
      "",
    );
    const exclude = body !== text;
    const spec =
      types(body) ||
      (/\s+documents?$/i.test(body) &&
        types(body.replace(/\s+documents?$/i, "")));
    if (spec) return { ...spec, exclude, term: "" };
    if (
      exclude ||
      /\b(?:and|or|not|except|without|delete|remove|exclude|older|larger|smaller|before|after)\b/i.test(
        body,
      )
    )
      return null;
    // Literal search is explicit, or a single name next to a type. Leave
    // descriptions like "images of people" to the reviewable AI workflow.
    const pair = body.match(
      /^(.+?)\s+(?:named|called|containing|mentioning|matching|for|with (?:the )?(?:name|word|text)|that (?:mention|contain))\s+(.+)$/i,
    );
    const two = body.match(/^(\S+)\s+(\S+)$/);
    if (!pair && !two) return null;
    const [, left, right] = pair || two;
    const first = types(left);
    const filter = first || (!pair && types(right));
    if (!filter || (!pair && first && types(right))) return null;
    const term = (first ? right : left)
      .replace(/^["'“”]+|["'“”]+$/g, "")
      .trim();
    if (
      !term ||
      /^(?:with|of|no|in|by|keep|show|find|only|all|is|from|under|over)$/i.test(
        term,
      )
    )
      return null;
    return { ...filter, exclude: false, term };
  }
  function matches(f, rule) {
    const inside =
      (!rule.extensions.length && !rule.kinds.length) ||
      rule.extensions.includes(extension(f)) ||
      rule.kinds.includes(f.kind);
    return rule.exclude ? !inside : inside;
  }
  return { present, parse, matches };
}

let ruleIndex, ruleLibrary, activeRule;
function fileRules() {
  if (ruleLibrary !== lib.files) {
    ruleLibrary = lib.files;
    ruleIndex = buildFileRules(lib.files, lib.fileTypes);
  }
  return ruleIndex;
}
const isPDF = (f) => /\.pdf$/i.test(f.name);
const browsingRules = () =>
  !lib.demo && !session && source === "rule" && !!activeRule;
function localIntent(text) {
  const parsed = fileRules().parse(text);
  if (parsed) return parsed;
  const term = text.trim().replace(/[<>?!]+$/, "");
  const needle = searchFold(term);
  if (
    needle.length >= 3 &&
    !/\s/.test(needle) &&
    lib.files.some((f) => searchFold(f.name).includes(needle))
  )
    return { extensions: [], kinds: [], exclude: false, term };
  return null;
}
function ruleLabel(rule) {
  const parts = [...rule.extensions.map((e) => "." + e), ...rule.kinds];
  return parts.length
    ? (rule.exclude ? "Exclude " : "Include ") + parts.join(" or ")
    : "All file types";
}
function ruleRoute() {
  const [route, params] = location.hash.split("?");
  if (lib.demo || !route || ["#scan", "#library", "#design"].includes(route))
    return null;
  const args = new URLSearchParams(params);
  const spec = route === "#filter" ? args.get("types") : route.slice(1);
  if (!spec && route !== "#filter") return null;
  const rule = spec
    ? fileRules().parse(spec)
    : { extensions: [], kinds: [], exclude: false };
  if (!rule) return null;
  return { ...rule, term: (args.get("q") || "").slice(0, 300) };
}
function saveRuleRoute() {
  const params = new URLSearchParams();
  const types = [
    ...activeRule.extensions.map((x) => "." + x),
    ...activeRule.kinds,
  ].join(",");
  if (types) params.set("types", (activeRule.exclude ? "except " : "") + types);
  // Keep search text out of browser history.
  window.history.replaceState({}, "", "#filter?" + params);
}
function setRuleQuery(term) {
  query = term.slice(0, 300);
  if (browsingRules()) activeRule = { ...activeRule, term: query };
  $("#search").value = query;
  selected.clear();
  wallPage = page = 0;
  findPDFs(activeRule);
}
function showRule(rule, update = true) {
  if (modal.open) modal.close();
  clearScan();
  source = "rule";
  activeRule = rule;
  lastSeenJob = status.job?.id || "";
  customBrief = "";
  setRuleQuery(rule.term);
  if (update) saveRuleRoute();
  routeStudio(true, false);
}
function ruleMatches() {
  const needle = searchFold(query);
  const rules = fileRules();
  return lib.files.filter(
    (f) =>
      rules.matches(f, activeRule) &&
      (!needle || searchFold(f.path).includes(needle) || pdfHit(f)),
  );
}
function paintRuleOverview(files) {
  const term = query.trim();
  const info = $("#pdfStatus");
  $("#ruleOverview").innerHTML =
    `<h2><span class="pulseLogo">${icon("search")}</span>Local rule</h2>
  <div class="ruleTotal"><b>${fmt(files.length)}</b> of ${fmt(lib.files.length)} files</div>
  <p class="condition">${h(ruleLabel(activeRule))}</p>
  <p>All added files · 0 API calls</p>
  ${term && info.firstChild ? "<p>" + h(info.firstChild.textContent) + "</p>" : ""}
  ${term && info.querySelector("details") ? '<p class="limited">' + h(info.querySelector("summary").textContent) + "</p>" : ""}
  ${term ? scanBtn("clearRuleSearch", "Clear search", "close", "small") : ""}

  ${files.length ? '<div class="line"></div><p>Search the contents of these files with AI.</p>' + scanBtn("scoreRule", "Ask AI", "spark", "small") : ""}`;
}

function sourceFiles() {
  if (browsingRules()) return ruleMatches();
  if (lib.demo)
    return lib.files
      .filter((f) => Number.isInteger(f.tile))
      .sort((a, b) => a.tile - b.tile);
  if (source === "design")
    return designBatch
      .filter((x) => byId.get(x.id)?.rev === x.rev)
      .map((x) => byId.get(x.id));
  if (source === "selection")
    return sourceSelection
      .map((id) => byId.get(id))
      .filter((f) => f && supported(f));
  return lib.files.filter(
    (f) =>
      source === "all" ||
      (source === "media"
        ? ["Images", "Videos"].includes(f.kind)
        : source === "docs"
          ? f.kind === "Documents" || textFile(f)
          : f.root === source),
  );
}
function available() {
  if (!session) return sourceFiles();
  return session.items.map((x) => byId.get(x.id)).filter(Boolean);
}
function record(f) {
  const r = session?.results.get(f.id);
  return r && r.rev === f.rev ? r : null;
}
const winner = (f) => (record(f)?.values?.[0] ?? -1) >= cut / 100;
const topFiles = (files) =>
  files
    .filter(winner)
    .sort((a, b) => record(b).values[0] - record(a).values[0]);
function routeStudio(on, update = true) {
  if (on !== inStudio()) selected.clear();
  if (modal.open) modal.close();
  document.body.classList.toggle("in-studio", on);
  document.body.classList.remove("open");
  $("#shade").hidden = true;
  if (update) window.history.pushState({}, "", on ? "#scan" : "#library");
  if (on) studioSync();
  else {
    if (browsingRules()) findPDFs();
    render();
  }
  window.scrollTo(0, 0);
}
const libraryRoute = () => location.hash.split("?")[0] === "#library";
async function openLocalSearch(term = "", update = true) {
  routeStudio(false, update);
  await go("all");
  $("#search").value = term.slice(0, 300);
  $("#search").dispatchEvent(new Event("input", { bubbles: true }));
  $("#search").focus();
}
function restoreRoute() {
  const term = new URLSearchParams(location.hash.split("?")[1]).get("q");
  const rule = ruleRoute();
  if (rule) return showRule(rule, false);
  if (location.hash === "#scan" && browsingRules()) {
    source = "all";
    clearScan();
    setRuleQuery("");
  }
  if (libraryRoute() && term) return openLocalSearch(term, false);
  routeStudio(!libraryRoute(), false);
  if (
    libraryRoute() &&
    new URLSearchParams(location.hash.split("?")[1]).get("view") === "queue"
  )
    return go("queue");
}
window.addEventListener("popstate", restoreRoute);
function clearScan() {
  selected.clear();
  clearInterval(demoClock);
  clearTimeout(feedClock);
  session = null;
  onlyMatches = false;
  focusId = "";
  pinned = false;
  autoFollow = true;
  wallPage = 0;
  controlKey = meterKey = lastAuto = "";
}
function studioSync() {
  if (!lib || !status) return;
  if (studioDemo !== lib.demo) {
    clearScan();
    source = "all";
    sourceSelection = [];
    designBatch = [];
    studioDemo = lib.demo;
    const rule = ruleRoute();
    if (rule && !status.job?.running) return showRule(rule, false);
    if (!lib.demo && location.hash === "#design") {
      prepareDesignBatch();
      batchProvider = "openai";
    }
  }
  if (!inStudio()) return;
  document.title = "Sift · File search";
  if (!lib.demo && status.job && lastSeenJob !== status.job.id && !feedBusy) {
    const intent =
      !status.job.running &&
      fileRules().parse(status.job.brief || status.job.questions?.[0] || "");
    if (intent && (!location.hash || location.hash === "#scan"))
      return showRule(intent);
    followBatch(status.job.id).catch(fail);
  }
  paintStudio();
}
function briefControls(files) {
  const paused = session?.paused;
  const locked = !!session;
  const key = JSON.stringify([
    lib.demo,
    sampleIndex,
    source,
    browsingRules() ? ruleLabel(activeRule) : files.length,
    !lib.demo && fileRules().present,
    session?.id,
    running(),
    paused,
    lib.roots.map((r) => r.path),
    sourceSelection.length,
  ]);
  if (key === controlKey) return;
  controlKey = key;
  $("#ruleHint").textContent = "";
  $("#promptTitle").hidden = locked || browsingRules();
  $("#sourceControl").hidden = locked;
  const sources = [
    ["all", "All files"],
    ["media", "Images & videos"],
    ...(browsingRules() ? [["rule", ruleLabel(activeRule)]] : []),
    ["docs", "Documents & text"],
    ...lib.roots.map((r) => [r.path, base(r.path)]),
    ...(sourceSelection.length ? [["selection", "Selected files"]] : []),
    ...(designBatch.length || source === "design"
      ? [["design", "Design samples"]]
      : []),
  ];
  $("#sourceControl").innerHTML = lib.demo
    ? `<span class="demoInfo">${icon("shield")}Offline demo</span>`
    : locked
      ? ""
      : `<label class="sourcePick">${icon("folder")}<select id="sourcePick" aria-label="Files to scan">${sources.map(([v, t]) => opt(v, t, source)).join("")}<optgroup label="File types · Local rules">${fileRules()
          .present.map((ext) =>
            opt("ext:" + ext, ext.toUpperCase() + " only", source),
          )
          .join("")}</optgroup></select></label>`;
  if (browsingRules()) {
    $("#briefControl").innerHTML =
      `<label for="briefInput">Search within results or enter a new rule</label><input id="briefInput" type="search" maxlength="300" value="${h(query)}" placeholder="Search names, paths and PDF text…" autocomplete="off">`;
    $("#runControl").innerHTML =
      scanBtn("ruleSearch", "Search", "search", "primary") +
      scanBtn("reset", "New scan", "plus", "plain");
    return;
  }
  const brief = lib.demo
    ? demoPack().brief
    : session?.brief || session?.questions?.[0] || customBrief;
  $("#briefControl").innerHTML =
    `<label for="briefInput">${lib.demo ? "Try an example" : "Search brief"}</label>` +
    (lib.demo
      ? `<div class="briefChoice"><span aria-hidden="true">${h(brief)}</span><select aria-label="Sample search brief" id="briefInput" ${running() ? "disabled" : ""}>${demos.map((p, i) => opt(i, p.brief, sampleIndex)).join("")}</select></div>`
      : `<input id="briefInput" maxlength="480" ${locked ? "readonly" : ""} value="${h(brief)}" placeholder="Try “keep only PDFs” or “invoices for travel”" autocomplete="off">`);
  $("#runControl").innerHTML = running()
    ? lib.demo
      ? scanBtn(
          "pause",
          paused ? "Resume" : "Pause",
          paused ? "play" : "pause",
          "primary",
        ) + scanBtn("reset", "Reset", "", "plain")
      : scanBtn("cancelReal", "Stop scan", "stop")
    : lib.demo
      ? scanBtn(
          "play",
          session ? "Replay demo" : "Run demo",
          session ? "refresh" : "play",
          "primary",
        )
      : locked
        ? scanBtn("reset", "New scan", "plus", "primary")
        : scanBtn("start", "Start scan", "scan", "primary");
  if (!lib.demo && !session) updateStart(customBrief, files.length);
  else if (!files.length && !session) $("#runControl button").disabled = true;
}
function previewRule(rule) {
  const hint = $("#ruleHint");
  if (!rule) {
    hint.textContent = "";
    return;
  }
  const condition = ruleLabel(rule);
  const scope = rule.term
    ? "Search for “" + rule.term + "”"
    : plural(lib.files.filter((f) => fileRules().matches(f, rule)).length);
  hint.textContent = [condition, scope, "All added files", "0 API calls"].join(
    " · ",
  );
}
function updateStart(brief, count) {
  const start = $('[data-scan="start"]');
  if (!start) return;
  const local = localIntent(brief);
  previewRule(local);
  start.innerHTML =
    icon(local ? "search" : "scan") +
    (local ? "Apply local rule" : "Start scan");
  start.disabled = !local && (!count || !brief.trim());
}
function stageCard(f) {
  const type = suffix(f);
  return `<article class="film" data-card="${f.id}"><button class="frameBtn" data-inspect="${f.id}" aria-label="Inspect ${h(f.name)}"><span class="scanpic">${visualPreview(f)}</span><span class="vignette"></span><span class="format">${icon(f.kind)}${h(type)}</span><span class="rank"></span><span class="beam"></span><span class="verdict"></span><span class="fileline"><span class="ellipsis">${h(f.name)}</span><span class="prob"></span></span></button>${lib.demo ? "" : `<label class="cardCheck"><input type="checkbox" data-pick="${f.id}" aria-label="Select ${h(f.name)}"></label><span class="fileStatus"></span>`}</article>`;
}
function missLabel(values) {
  if (!lib.demo) {
    // Only name a category when its exact preset question was scored.
    const tags = {
      "Media archive": [
        "People",
        "Slides or screen",
        "Outdoors",
        "Clear subject",
      ],
      "Downloads cleanup": ["Download", "Working copy", "Possible record"],
      Documents: ["Payment record", "Agreement", "Reference", "Sensitive"],
      Design: ["Text", "Logo", "Photo", "Person"],
    };
    let best = 0.65,
      label = "Below threshold";
    for (const [pack, names] of Object.entries(tags)) {
      (pack === "Design" ? designChecks : lib.presets[pack]).forEach((q, i) => {
        const index = session.questions.indexOf(q);
        if (index > 0 && values[index] > best) {
          best = values[index];
          label = names[i];
        }
      });
    }
    return label;
  }
  if (sampleIndex === 0 && values[4] > 0.65) return "Stage";
  if (sampleIndex === 0 && values[1] < 0.3) return "No group";
  if (sampleIndex === 0 && values[2] < 0.3) return "No laptop";
  if (sampleIndex === 1 && values[1] < 0.4) return "Indoors";
  if (sampleIndex === 2 && values[1] < 0.3) return "No speaker";
  return "Off brief";
}
function paintWall(files, top) {
  const list = onlyMatches ? top : files;
  const pages = Math.max(1, Math.ceil(list.length / wallLimit));
  const follow = session?.current || session?.last;
  if (running() && autoFollow && follow && !onlyMatches) {
    const i = list.findIndex((f) => f.id === follow);
    if (i >= 0) wallPage = Math.floor(i / wallLimit);
  }
  wallPage = Math.min(Math.max(wallPage, 0), pages - 1);
  const shown = list.slice(wallPage * wallLimit, (wallPage + 1) * wallLimit);
  $("#wallTabs").hidden = !session;
  $("#wallTitle").textContent = browsingRules()
    ? "Local matches"
    : onlyMatches
      ? "Top matches"
      : running()
        ? "Scanning files"
        : lib.demo
          ? "Sample files"
          : "Your files";
  $("#wallCount").textContent = fmt(list.length);
  const tabs = `<button data-scan="all" aria-pressed="${!onlyMatches}">All files</button><button data-scan="matches" aria-pressed="${onlyMatches}">Matches <b>${top.length}</b></button>`;
  if ($("#wallTabs").dataset.key !== tabs) {
    $("#wallTabs").innerHTML = tabs;
    $("#wallTabs").dataset.key = tabs;
  }
  // Keep previews mounted when scoring starts and as each result arrives.
  const key = [
    lib.demo,
    onlyMatches,
    wallPage,
    browsingRules(),
    !shown.length && searchingPDFs,
    !shown.length && !!query,
    ...shown.map((f) => f.id + f.rev),
  ].join("/");
  const cards = $("#cards");
  if (key !== painted) {
    painted = key;
    cards.classList.toggle("ranked", onlyMatches);
    cards.innerHTML = shown.length
      ? shown.map(stageCard).join("")
      : browsingRules()
        ? blank(
            "search",
            searchingPDFs ? "Searching PDF text…" : "No matching files",
            searchingPDFs
              ? "Checking pages in your browser."
              : "Try a different name or phrase.",
            query.trim() ? scanBtn("clearRuleSearch", "Clear search") : "",
          )
        : onlyMatches
          ? blank(
              "target",
              "No matches at this threshold",
              "Lower the threshold or return to all files to see the rest.",
              scanBtn("all", "Show all files"),
            )
          : blank(
              "folder",
              "No previews in this source",
              "Choose a folder with images, videos, PDFs, Office documents or text files. The file library also supports filename checks.",
              scanBtn("library", "Open file library", "folder"),
            );
  }
  for (const [i, f] of shown.entries()) {
    const el = cards.children[i],
      r = record(f),
      active = session?.active?.includes(f.id) ?? session?.current === f.id,
      matched = winner(f);
    if (!lib.demo) {
      const hit = browsingRules() ? pdfHit(f) : null;
      const hitLabel = hit
        ? "Page " +
          hit.pages[0] +
          (hit.pages.length > 1 ? " +" + (hit.pages.length - 1) : "") +
          (hit.ocr ? " · OCR" : "")
        : browsingRules() && query.trim()
          ? searchFold(f.name).includes(searchFold(query))
            ? "Filename"
            : "Path"
          : "";
      el.querySelector(".fileStatus").textContent = [
        f.state === "kept" ? "Kept" : f.state === "queued" ? "Queued" : "",
        hitLabel,
      ]
        .filter(Boolean)
        .join(" · ");
    }
    const exclude = el.querySelector(".excludeCard");
    if (source === "design" && !session) {
      if (!exclude)
        el.insertAdjacentHTML(
          "beforeend",
          `<button data-scan="exclude" class="excludeCard" title="Exclude from this scan" aria-label="Exclude ${h(f.name)} from this scan">${icon("close")}</button>`,
        );
    } else exclude?.remove();
    const state = r?.error
      ? "error"
      : r?.values
        ? matched
          ? "match"
          : "miss"
        : active
          ? "active"
          : "waiting";
    const stamp = [
      state,
      active,
      pinned && focusId === f.id,
      session?.paused,
      r?.values?.[0],
      onlyMatches,
      i,
    ].join("/");
    if (el.dataset.state === stamp) continue;
    el.dataset.state = stamp;
    el.className =
      "film " +
      state +
      (isPDF(f) ? " documentPreview" : "") +
      (pinned && focusId === f.id ? " inspected" : "") +
      (session?.paused ? " frozen" : "");
    const caption =
      state === "active"
        ? session.paused
          ? "Paused"
          : "Scanning…"
        : state === "match"
          ? "Match"
          : state === "miss"
            ? missLabel(r.values)
            : state === "error"
              ? "Skipped"
              : "";
    el.querySelector(".verdict").innerHTML = caption
      ? (matched ? icon("check") : "") + h(caption)
      : "";
    el.querySelector(".rank").textContent = onlyMatches
      ? "#" + (wallPage * wallLimit + i + 1)
      : "";
    el.querySelector(".prob").textContent = r?.values ? pct(r.values[0]) : "";
    el.querySelector("button").title =
      f.name +
      (r?.error
        ? " · " + r.error
        : r?.values
          ? " · " + pct(r.values[0]) + " match"
          : "");
    el.querySelector("button").setAttribute(
      "aria-label",
      `Inspect ${f.name}${caption ? " · " + caption : ""}${r?.values ? " " + pct(r.values[0]) : ""}`,
    );
  }
  syncPicks();
  $("#wallPages").innerHTML =
    pages > 1
      ? `<div class="pages"><span>Page ${wallPage + 1} of ${pages}</span><div class="row">${wallPage ? scanBtn("prev", "Previous") : ""}${wallPage + 1 < pages ? scanBtn("next", "Next") : ""}</div></div>`
      : "";
  if (
    running() &&
    autoFollow &&
    !onlyMatches &&
    follow &&
    lastAuto !== follow
  ) {
    lastAuto = follow;
    const el = cards.querySelector(".active");
    if (el && !modal.open) {
      const bounds = el.getBoundingClientRect();
      if (bounds.bottom > innerHeight - 8 || bounds.top < 85)
        el.scrollIntoView({
          block: "center",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
    }
  }
}
function labels() {
  if (lib.demo) return demoPack().labels;
  if (!session) return ["Matches brief"];
  return session.questions.map((q, i) =>
    i === 0 && session.brief
      ? "Matches brief"
      : designLabels[designChecks.indexOf(q)] || q,
  );
}
function paintPanel(files, top) {
  const done = session?.results.size || 0,
    total = session?.items.length ?? files.length;
  const answered = session
    ? [...session.results.values()].reduce(
        (n, r) => n + (r.values?.length || 0),
        0,
      )
    : 0;
  const runningNow = running() && !session.paused;
  const label = !session
    ? "Ready"
    : session.paused
      ? "Paused"
      : runningNow
        ? session?.active?.length > 1
          ? session.active.length + " in progress"
          : "Scanning"
        : session.cancelled
          ? "Stopped"
          : "Complete";
  $("#runState").className = runningNow
    ? "live"
    : session && !session.cancelled && !session.paused
      ? "finished"
      : "";
  $("#runState").textContent = label;
  $("#meters").innerHTML =
    `<span><b>${fmt(done)}</b> / ${fmt(total)} scanned</span><span><b>${fmt(answered)}</b> ${answered === 1 ? "decision" : "decisions"}</span>`;
  $("#progressLine").style.width = (total ? (100 * done) / total : 0) + "%";
  $("#compactLive").innerHTML = session
    ? `<strong>${done} / ${total}</strong><div class="meter"><i style="width:${total ? (100 * done) / total : 0}%"></i></div>${scanBtn("panel", top.length + (top.length === 1 ? " match" : " matches") + " · Scores", "down")}`
    : "";
  const current = byId.get(session?.current);
  const f = byId.get(focusId) || byId.get(session?.last);
  const r = f && record(f);
  const title = f ? f.name : current ? current.name : "";
  $("#liveTitle").innerHTML =
    `<div class="between"><h3>${pinned ? "Selected file" : runningNow ? (r ? "Last result" : "Live scores") : session ? "File scores" : "Classification checks"}</h3>${pinned ? scanBtn("follow", running() ? "Follow scan" : "Unpin", "", "link") : ""}</div>
 ${title ? `<div class="activeFile">${icon((f || current).kind)}<span class="ellipsis" title="${h(title)}">${h(title)}</span>${f ? `<button data-open="${f.id}" class="icon plain" aria-label="Open file details" title="Open file details">${icon("external")}</button>` : ""}</div>` : ""}
 ${r?.error ? `<p class="scanError">${h(r.error)}</p>` : ""}`;
  const names = labels(),
    key = JSON.stringify(names);
  if (key !== meterKey) {
    meterKey = key;
    $("#readings").innerHTML = names
      .map(
        (t) =>
          `<div class="reading"><div class="between"><span>${h(t)}</span><b>—</b></div><div class="meter"><i></i></div></div>`,
      )
      .join("");
  }
  [...$("#readings").children].forEach((el, i) => {
    const p = r?.values?.[i];
    el.querySelector("b").textContent = p == null ? "—" : pct(p);
    const line = el.querySelector("i");
    line.style.width = p == null ? "0%" : p * 100 + "%";
    el.classList.toggle("positive", i === 0 && p >= cut / 100);
  });
  $("#found").textContent = fmt(top.length);
  const winners = $("#winners");
  const ids =
    top
      .slice(0, 6)
      .map((f) => f.id + record(f).values[0])
      .join("|") +
    "-" +
    !!session;
  if (winners.dataset.ids !== ids) {
    winners.dataset.ids = ids;
    winners.innerHTML = top.length
      ? top
          .slice(0, 6)
          .map(
            (f) =>
              `<button data-inspect="${f.id}" title="${h(f.name)} · ${pct(record(f).values[0])}" aria-label="Inspect match ${h(f.name)}"><span class="scanpic">${visualPreview(f)}</span><b>${pct(record(f).values[0])}</b></button>`,
          )
          .join("")
      : `<div class="noWins">${icon("Images")}<span>${session ? "No files above the threshold yet." : "Matching previews will appear here."}</span></div>`;
  }
  $("#scanFoot").innerHTML = lib.demo
    ? (session
        ? "Sample playback uses illustrative scores."
        : "Run the demo to see each file scored against the brief.") +
      " " +
      scanBtn("connect", "Try your files", "", "link")
    : session
      ? `${h(decisionAPI[session.provider])} · ${plural(session.calls || 0, "API request")} · ${plural(session.cached || 0)} reused · ${fmt(session.failed || 0)} skipped${!session.running && session.elapsed != null ? " · " + (session.elapsed < 0.1 ? "<0.1" : session.elapsed.toFixed(1)) + " s" : ""}`
      : source === "design"
        ? "Selected locally by filename. Use × to exclude a file from this scan. Original files stay in place."
        : "Your brief determines the match score. Review the files before sending them.";
}
function paintStudio() {
  if (!inStudio() || !lib || !status) return;
  const files = available(),
    top = topFiles(files);
  $("#studio").classList.toggle("ready", !session && !browsingRules());
  briefControls(files);
  paintWall(files, top);
  $(".stage").classList.toggle("ruleMode", browsingRules());
  $("#ruleOverview").hidden = !browsingRules();
  if (browsingRules()) {
    $("#compactLive").innerHTML = "";
    paintRuleOverview(files);
  } else if (session) {
    paintPanel(files, top);
  } else {
    $("#compactLive").replaceChildren();
  }
  $("#cutoffText").textContent = cut + "%";
  $("#scanNote").innerHTML = session?.error
    ? `<div class="notice warn">${h(session.error)}</div>`
    : !lib.demo && status.scan
      ? `<div class="scanHint">${h(status.scan)}</div>`
      : "";
}
function finishScan() {
  onlyMatches = !session.cancelled && topFiles(available()).length > 0;
  focusId = onlyMatches ? topFiles(available())[0].id : session.last || "";
  pinned = false;
  wallPage = 0;
  paintStudio();
  if (inStudio() && !modal.open)
    window.scrollTo({ top: 0, behavior: "instant" });
}
function demoNext() {
  if (!session?.demo || session.paused || !session.running) return;
  const id = session.current,
    f = byId.get(id);
  session.results.set(id, {
    id,
    rev: f.rev,
    values: demoPack().rows[f.tile].map((p) => p / 100),
  });
  session.last = id;
  session.current = session.items[session.results.size]?.id;
  if (!session.current) {
    clearInterval(demoClock);
    session.running = false;
    finishScan();
  } else paintStudio();
}
function playDemo() {
  clearScan();
  const items = sourceFiles().map(item);
  session = {
    id: "sample",
    demo: true,
    items,
    results: new Map(),
    running: true,
    current: items[0].id,
    paused: false,
  };
  paintStudio();
  demoClock = setInterval(demoNext, 820);
}

// The brief always owns the ranking. Additional questions can only add scores.
function scanQuestions(brief, lines) {
  const questions = lines
    .split("\n")
    .map((q) => q.trim())
    .filter(Boolean);
  if (brief) {
    const primary = "Does this file match the following search brief? " + brief;
    return [...new Set([primary, ...questions.filter((q) => q !== brief)])];
  }
  return [...new Set(questions)];
}

async function followBatch(id) {
  lastSeenJob = id;
  if (session?.id !== id && !feedBusy) clearScan();
  if (!inStudio()) routeStudio(true);
  if (feedBusy) return;
  await refreshFeed();
}
async function refreshFeed() {
  if (feedBusy) return;
  feedBusy = true;
  clearTimeout(feedClock);
  let retry = false;
  try {
    const data = await api(
      `feed?batch=${encodeURIComponent(session?.id || "")}&offset=${session?.results.size || 0}`,
    );
    if (!data.job) return;
    const previous = session?.running;
    if (data.items) {
      clearScan();
      lastSeenJob = data.job.id;
      session = { items: data.items, results: new Map() };
      if (data.items.some((x) => !byId.has(x.id))) await load();
    }
    const repaint =
      !!data.items ||
      !!data.results.length ||
      previous !== data.job.running ||
      String(session.active || session.current) !==
        String(data.job.active || data.job.current) ||
      session.calls !== data.job.calls;
    Object.assign(session, data.job);
    for (const r of data.results) {
      session.results.set(r.id, r);
      session.last = r.id;
      if (r.error) session.error = r.error;
    }
    if (!session.running && (previous || data.items)) {
      await load();
      finishScan();
    } else if (repaint) paintStudio();
  } catch (e) {
    retry = true;
    $("#scanNote").textContent = "Reconnecting to the scan…";
  } finally {
    feedBusy = false;
    if (retry || (running() && !session.demo))
      feedClock = setTimeout(refreshFeed, retry ? 1400 : 150);
  }
}
function configureScan() {
  const files = sourceFiles(),
    brief = $("#briefInput").value.trim();
  const local = localIntent(brief);
  if (local) return showRule(local);
  if (!brief) {
    $("#briefInput").focus();
    throw Error("Describe the files you want to find.");
  }
  if (!files.length) throw Error("No files in this source.");
  customBrief = brief;
  checks(files, brief);
}
function inspectCard(id) {
  if (!byId.has(id)) return;
  if (!session || (focusId === id && pinned)) return detail(id);
  focusId = id;
  pinned = true;
  autoFollow = false;
  paintStudio();
  if (innerWidth <= 720) $(".inspector").scrollIntoView({ block: "start" });
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-scan],[data-inspect]");
  if (!b) return;
  try {
    if (b.dataset.inspect) return await inspectCard(b.dataset.inspect);
    switch (b.dataset.scan) {
      case "ruleSearch": {
        const input = $("#briefInput").value.trim();
        showRule(fileRules().parse(input) || { ...activeRule, term: input });
        break;
      }
      case "clearRuleSearch":
        showRule({ ...activeRule, term: "" });
        break;
      case "scoreRule":
        checks(
          ruleMatches().filter((f) => !selected.size || selected.has(f.id)),
        );
        break;
      case "exclude":
        if (source === "design" && !session) {
          const id = b.closest("[data-card]").dataset.card;
          designBatch = designBatch.filter((x) => x.id !== id);
          paintStudio();
        }
        break;
      case "home":
        if (browsingRules()) return showRule(activeRule);
        routeStudio(true);
        break;
      case "library":
        routeStudio(false);
        break;
      case "find":
        await openLocalSearch(
          !lib.demo && !session ? $("#briefInput").value.trim() : "",
        );
        break;
      case "connect":
        addFolder();
        break;
      case "panel":
        autoFollow = false;
        $(".inspector").scrollIntoView({ block: "start" });
        break;
      case "play":
        playDemo();
        break;
      case "pause":
        session.paused = !session.paused;
        paintStudio();
        break;
      case "reset":
        if (source === "rule") {
          source = "all";
          setRuleQuery("");
          customBrief = "";
          window.history.replaceState({}, "", "#scan");
        }
        clearScan();
        paintStudio();
        window.scrollTo(0, 0);
        break;
      case "cancelReal":
        await api("cancel", {});
        toast("Stopping after active requests finish.");
        break;
      case "start":
        configureScan();
        break;
      case "matches":
      case "all":
        onlyMatches = b.dataset.scan === "matches";
        wallPage = 0;
        autoFollow = !onlyMatches;
        paintStudio();
        break;
      case "prev":
      case "next":
        wallPage += b.dataset.scan === "next" ? 1 : -1;
        autoFollow = false;
        paintStudio();
        $(".wall").scrollIntoView({ block: "start" });
        break;
      case "follow":
        focusId = "";
        pinned = false;
        autoFollow = true;
        lastAuto = "";
        paintStudio();
        break;
      case "selection":
        if (running()) return routeStudio(true);
        if (!lib.demo) {
          sourceSelection = [...selected];
          source = "selection";
        }
        clearScan();
        routeStudio(true);
        break;
    }
  } catch (err) {
    fail(err);
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "briefInput" && lib.demo) {
    sampleIndex = Number(t.value);
    clearScan();
    paintStudio();
  }
  if (t.id === "sourcePick") {
    if (t.value.startsWith("ext:"))
      return showRule(fileRules().parse("." + t.value.slice(4)));
    if (browsingRules()) {
      setRuleQuery("");
      window.history.replaceState({}, "", "#scan");
    }
    source = t.value;
    clearScan();
    paintStudio();
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "briefInput" && !lib.demo) {
    if (browsingRules()) {
      const next = fileRules().parse(t.value);
      previewRule(next);
      $("[data-scan=ruleSearch]").innerHTML =
        icon("search") + (next ? "Apply local rule" : "Search");
      if (next) {
        selected.clear();
        syncPicks();
      } else {
        setRuleQuery(t.value);
        paintStudio();
      }
    } else {
      customBrief = t.value;
      updateStart(customBrief, sourceFiles().length);
    }
  }
  if (t.id === "cutoff") {
    cut = Number(t.value);
    wallPage = 0;
    paintStudio();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    e.target.id !== "briefInput" ||
    e.key !== "Enter" ||
    e.isComposing ||
    lib.demo ||
    session
  )
    return;
  e.preventDefault();
  $("#runControl .primary")?.click();
});
// Only follow automatic scrolling while the user has left the scan in control.
for (const name of ["wheel", "touchmove"])
  window.addEventListener(
    name,
    () => {
      if (running()) autoFollow = false;
    },
    { passive: true },
  );
document.body.classList.toggle("in-studio", !libraryRoute());
load()
  .then(() => {
    if (libraryRoute()) return restoreRoute();
  })
  .catch(fail);
timer = setInterval(poll, 1800);
