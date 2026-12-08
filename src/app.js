"use strict";
const $ = (s) => document.querySelector(s);
const h = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icons = {
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M18 6 6 18",
  menu: "M4 6h16M4 12h16M4 18h16",
  all: "M3 6a2 2 0 0 1 2-2h5l2.4 2.7H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",
  folder:
    "M3 6a2 2 0 0 1 2-2h5l2.3 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  clock: "M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M12 7v5l3.5 2",
  copies:
    "M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h.5",
  keep: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z",
  queue: "M3 13 6 4h12l3 9v6H3zM3 13h5l1.6 3h4.8l1.6-3h5",
  history: "M3 11a9 9 0 1 1 2.3 7M3 5v6h6M12 7v5l3 2",
  settings:
    "m9 4 .7-2h4.6l.7 2 2.1 1.2 2.1-.4 2.3 4-1.4 1.7v3l1.4 1.7-2.3 4-2.1-.4L15 20l-.7 2H9.7L9 20l-2.1-1.2-2.1.4-2.3-4 1.4-1.7v-3L2.5 8.8l2.3-4 2.1.4zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",
  spark:
    "M10 3c1.2 5.7 2.8 7.3 8 8.5-5.2 1.2-6.8 2.8-8 8.5-1.2-5.7-2.8-7.3-8-8.5C7.2 10.3 8.8 8.7 10 3ZM19 2v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21",
  filter: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5v4h4V5zM13 15v4h4v-4z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  down: "M12 4v16m-6-6 6 6 6-6",
  up: "M12 20V4m6 6-6-6-6 6",
  right: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  chevron: "m6 9 6 6 6-6",
  refresh:
    "M20 10a8 8 0 0 0-14-4l-2 3M4 4v5h5M4 14a8 8 0 0 0 14 4l2-3m0 5v-5h-5",
  Videos:
    "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm6 4 5 3-5 3z",
  Images: "M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  Installers: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  Archives: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  Documents: "M6 2.5h8l4.5 4.6V21H6zM14 3v5h4M9 12h6M9 16h5",
  Audio:
    "M9 17V5l11-2v12M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0",
  Other: "M5 12h.1M12 12h.1M19 12h.1",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  check: "m4 12 5 5L20 6",
  external: "M14 4h6v6M20 4l-9 9M10 5H4v15h15v-6",
  shield: "M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5zM8 12l3 3 5-6",
  large: "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6",
};
const icon = (n) =>
  `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === "Other" ? 3 : 1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[n] || icons.Documents}"/></svg>`;
document
  .querySelectorAll("[data-icon]")
  .forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
const palette = {
  Videos: ["#4266ed", "#fff", "#b1c7ff", "#536cec"],
  Archives: ["#b8a4fc", "#2c1d56", "#7154bd", "#9870de"],
  Installers: ["#86d8be", "#123f35", "#23896a", "#269e81"],
  Documents: ["#ffbe91", "#562a14", "#c66536", "#ed644c"],
  Images: ["#f8d87b", "#4a3610", "#a8760c", "#e4a228"],
  Audio: ["#efabc4", "#55243a", "#b1446d", "#c75188"],
  Other: ["#d6ddeb", "#33415e", "#75839e", "#72849e"],
};
function doc(f) {
  const ext = (f.name.includes(".") ? f.name.split(".").pop() : "FILE")
    .slice(0, 4)
    .toUpperCase();
  const c = ext === "PDF" ? "#ed554b" : palette[f.kind][3];
  return `<svg class="docicon" viewBox="0 0 38 43" aria-hidden="true"><path d="M7 2h16l10 10v26a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".48"/><path d="M23 2v8a2 2 0 0 0 2 2h8" fill="${c}" fill-opacity=".43"/><rect x="1" y="20" width="31" height="15" rx="3.4" fill="${c}"/><text x="16.5" y="30.6" text-anchor="middle" font-size="${ext.length > 3 ? 8.2 : 9.4}" fill="white" font-family="Arial,sans-serif" font-weight="700">${h(ext)}</text></svg>`;
}
const fmt = (n) => n.toLocaleString("en-US");
function size(n) {
  if (n < 1000) return n + " B";
  let k = Math.min(4, Math.floor(Math.log10(n) / 3)),
    v = n / 1000 ** k;
  return (
    Number(v.toFixed(v < 10 ? 2 : 1)) + " " + ["B", "KB", "MB", "GB", "TB"][k]
  );
}
const sum = (files) => files.reduce((a, f) => a + f.size, 0);
const date = (t) =>
  t
    ? new Date(t * 1000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Unknown";
const stamp = (t) =>
  t
    ? new Date(t * 1000).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Unknown";
const base = (p) => p.split("/").pop();
const plural = (n, s = "file") => `${fmt(n)} ${s}${n === 1 ? "" : "s"}`;
const pct = (p) => Math.round(p * 100) + "%";
const item = (f) => ({ id: f.id, rev: f.rev });
const api = SiftBrowser.api;
let lib,
  status,
  byId = new Map(),
  selected = new Set(),
  view = "all",
  folder = "",
  mode = "grid",
  sort = "size",
  dir = -1,
  query = "",
  type = "",
  age = "",
  signal = "",
  page = 0,
  collapsed = true,
  question = "",
  threshold = 0,
  scope = [],
  toastTimer,
  history = [],
  dismissed = "",
  busy = false,
  loading = false;
const perPage = 60,
  modal = $("#modal");
const views = {
  all: "All files",
  old: "Old files",
  copies: "Duplicates",
  kept: "Kept",
  queue: "Review queue",
  scores: "Check results",
  history: "Activity",
};
const ageDays = (f) =>
  (Date.now() / 1000 -
    Math.max(f.added || f.born || 0, f.modified || 0, f.opened || 0)) /
  86400;
const old = (f) => ageDays(f) >= 180;
const flags = (f) => [
  ...(f.state === "kept" ? [["Kept", "green", "keep"]] : []),
  ...(f.state === "queued" ? [["Queued", "blue", "queue"]] : []),
  ...(f.duplicate ? [["Duplicate", "purple", "copies"]] : []),
  ...(old(f) && f.kind === "Installers"
    ? [["Old installer", "amber", "clock"]]
    : old(f)
      ? [["Old file", "amber", "clock"]]
      : []),
  ...(f.size >= 500e6 ? [["Large file", "blue", "large"]] : []),
];
const badge = ([t, c, i]) =>
  `<span class="badge ${c}">${icon(i)}${h(t)}</span>`;
let combined = [];
function scoresFor(f) {
  if (!combined.length) return f.scores.find((s) => s.q === question);
  let weakest = 1;
  for (const { q, yes } of combined) {
    const s = f.scores.find((s) => s.q === q);
    if (!s) return null;
    weakest = Math.min(weakest, yes ? s.p : 1 - s.p);
  }
  return { p: weakest };
}
const questions = () => [
  ...new Set(lib.files.flatMap((f) => f.scores.map((s) => s.q))),
];
function toast(msg) {
  clearTimeout(toastTimer);
  $("#toast").textContent = msg;
  $("#toast").hidden = false;
  toastTimer = setTimeout(() => ($("#toast").hidden = true), 3900);
}
function fail(e) {
  const el = $("#formError");
  if (modal.open && el) {
    el.textContent = e.message;
    el.scrollIntoView({ block: "nearest" });
  } else toast(e.message || String(e));
}
function dialog(title, body, drawer = false) {
  if (modal.open) modal.close();
  modal.className = drawer ? "drawer" : "";
  modal.innerHTML = `<div class="topline"><h2 id="dialogTitle">${h(title)}</h2><button aria-label="Close" class="icon plain" data-action="close">${icon("close")}</button></div>${body}<div id="formError" role="alert"></div>`;
  modal.setAttribute("aria-labelledby", "dialogTitle");
  modal.showModal();
  modal.scrollTop = 0;
}
const foot = (label, action, klass = "primary") =>
  `<div class="foot"><button data-action="close">Cancel</button><button class="${klass}" data-action="${action}">${h(label)}</button></div>`;
const opt = (value, text, active) =>
  `<option value="${h(value)}" ${value === active ? "selected" : ""}>${h(text)}</option>`;
const button = (name, label, ic, cls = "") =>
  `<button class="${cls}" data-action="${name}">${ic ? icon(ic) : ""}${h(label)}</button>`;
const blank = (ic, title, msg, action = "") =>
  `<div class="empty">${icon(ic)}<h2>${h(title)}</h2><p>${h(msg)}</p>${action}</div>`;
function group(which) {
  const filter = {
    old,
    copies: (f) => !!f.duplicate,
    kept: (f) => f.state === "kept",
    queue: (f) => f.state === "queued",
    folder: (f) => f.root === folder,
    scores: (f) => !!scoresFor(f),
  }[which];
  return filter ? lib.files.filter(filter) : lib.files;
}
// PDF contents stay in the browser. Only IDs, revisions and page numbers
// are returned, never full pages or snippets for unrelated searches.
const searchFold = (s) =>
  s
    .normalize("NFKD")
    .replace(/[\p{M}\u00ad\u200b]/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
let pdfHits = new Map(),
  pdfTimer,
  searchEpoch = 0,
  searchingPDFs = false;
function pdfHit(f) {
  const hit = pdfHits.get(f.id);
  return hit?.rev === f.rev ? hit : null;
}
function matchNote(f) {
  if (!query.trim()) return "";
  const hit = pdfHit(f);
  const q = searchFold(fileRules().parse(query)?.term ?? query);
  if (!q) return "";
  const byName = searchFold(f.path).includes(q);
  const pages = hit
    ? (hit.pages.length === 1 ? "Page " : "Pages ") +
      hit.pages.slice(0, 5).join(", ") +
      (hit.pages.length > 5 ? "…" : "") +
      (hit.ocr ? " · OCR" : "")
    : "";
  const label = [
    byName ? (searchFold(f.name).includes(q) ? "Filename" : "Path") : "",
    pages,
  ]
    .filter(Boolean)
    .join(" · ");
  return label ? `<span class="pdfHit">${h(label)}</span>` : "";
}
function findPDFs(rule = inStudio() && browsingRules() ? activeRule : null) {
  const intent = rule || (!lib.demo && fileRules().parse(query));
  clearTimeout(pdfTimer);
  const epoch = ++searchEpoch,
    term = rule ? query.trim() : (intent?.term ?? query.trim()),
    info = $("#pdfStatus");
  pdfHits.clear();
  searchingPDFs =
    !!term &&
    !lib.demo &&
    lib.files.some(
      (f) => isPDF(f) && (!intent || fileRules().matches(f, intent)),
    );
  info.textContent = searchingPDFs
    ? "Searching PDF text locally…"
    : !rule && intent
      ? ruleLabel(intent) + " · Local rule · 0 API calls"
      : "";
  if (!searchingPDFs) return;
  function refreshMatches() {
    if (inStudio() && browsingRules()) paintStudio();
    else if (!inStudio()) renderFiles();
  }
  async function check() {
    try {
      const result = await api("pdf-search", { query: term });
      if (epoch !== searchEpoch) return;
      const changed = result.matches.length !== pdfHits.size;
      pdfHits = new Map(result.matches.map((hit) => [hit.id, hit]));
      searchingPDFs = result.checked < result.total;
      info.textContent = searchingPDFs
        ? `Reading PDFs in this tab · ${result.checked} of ${result.total} checked`
        : `Searched filenames and paths · ${result.total - result.partial.length} of ${result.total} PDFs fully checked locally`;
      if (result.partial.length) {
        const detail = document.createElement("details");
        const heading = document.createElement("summary");
        heading.textContent =
          plural(result.partial.length, "PDF") +
          " with limited or unavailable text";
        detail.append(heading);
        for (const id of result.partial) {
          const el = document.createElement("div");
          el.textContent = byId.get(id)?.name || "File changed";
          detail.append(el);
        }
        info.append(detail);
      }
      if (changed || !searchingPDFs || (inStudio() && browsingRules()))
        refreshMatches();
      if (searchingPDFs) pdfTimer = setTimeout(check, 750);
    } catch {
      if (epoch !== searchEpoch) return;
      searchingPDFs = false;
      info.textContent =
        "PDF search unavailable. Showing filename and path matches only.";
      refreshMatches();
    }
  }
  pdfTimer = setTimeout(check, 220);
}
function filtered() {
  const intent = !lib.demo && fileRules().parse(query);
  const q = searchFold(intent ? intent.term : query);
  return group(view).filter(
    (f) =>
      (!intent || fileRules().matches(f, intent)) &&
      (!type || f.kind === type) &&
      (!age || ageDays(f) >= Number(age)) &&
      (!signal ||
        (signal === "unknown"
          ? !f.opened
          : signal === "large"
            ? f.size >= 500e6
            : signal === "unchecked"
              ? !f.scores.length
              : signal === "unmarked"
                ? !f.state
                : !!f.duplicate)) &&
      (!q || searchFold(f.path).includes(q) || pdfHit(f)) &&
      (view !== "scores" || scoresFor(f).p >= threshold / 100),
  );
}
function nav() {
  const entry = (id, ic, n) =>
    `<button class="navrow ${view === id ? "active" : ""}" data-view="${id}" ${view === id ? 'aria-current="page"' : ""}>${icon(ic)}${views[id]}${n !== undefined ? `<span class="count">${fmt(n)}</span>` : ""}</button>`;
  $("#nav").innerHTML =
    `<div class="navlabel">Library</div>${entry("all", "all", lib.files.length)}${entry("old", "clock", group("old").length)}${entry("copies", "copies", group("copies").length)}${entry("kept", "keep", group("kept").length)}${entry("queue", "queue", group("queue").length)}${entry("history", "history")}
 <div class="navlabel">Decisions</div><button class="navrow" data-scan="home">${icon("grid")}Search files</button>${entry("scores", "spark", questions().length)}
 <div class="navlabel">${lib.demo ? "Sample folders" : "Added folders"}<button class="icon plain" data-action="add" aria-label="Add files">${icon("plus")}</button></div>
 ${lib.roots.map((r) => `<button class="navrow folder ${view === "folder" && folder === r.path ? "active" : ""}" title="${h(r.path)}" data-folder="${h(r.path)}">${icon("folder")}<span class="ellipsis">${h(base(r.path))}</span></button>`).join("")}`;
}
function statusBar() {
  const s = status.scan || (!lib.demo ? "In this tab" : "Sample library");
  $("#local").innerHTML =
    `<div class="status"><span class="dot ${lib.demo ? "gray" : ""}"></span><span class="grow wrap">${h(s)}</span></div>`;
  const warnings = [
    status.native,
    status.problem,
    ...lib.roots.map((r) => r.warning && base(r.path) + " · " + r.warning),
  ].filter(Boolean);
  $("#warnings").innerHTML = warnings
    .map((x) => `<div class="notice warn">${h(x)}</div>`)
    .join("");
  const j = status.job;
  const box = $("#job");
  if (!j || dismissed === j.id) {
    box.innerHTML = "";
    return;
  }
  const wasOpen = box.querySelector("details")?.open;
  box.innerHTML = `<div class="notice"><div class="between"><b>${j.running ? "Running checks" : j.cancelled ? "Checks stopped" : "Checks complete"} · ${j.done} of ${j.total}</b>${j.running ? button("cancel", "Stop", "", "small") : button("dismiss", "Dismiss", "", "small")}</div>
 <progress value="${j.done}" max="${j.total}"></progress>${plural(j.calls, "API request")} · ${j.cached} reused · ${j.failed} failed &nbsp; ${button("showScores", "View results", "", "link")}
 ${j.errors.length ? `<details ${wasOpen ? "open" : ""}><summary>Recent errors</summary>${j.errors.map((x) => `<p class="wrap">${h(x)}</p>`).join("")}</details>` : ""}</div>`;
}

// Curves are decorative. The byte totals and percentages are exact. Small groups
// have minimum display widths so their labels remain usable.
function contours(i) {
  const paths = Array.from({ length: 32 }, (_, j) => {
    const t = j * 5.1;
    return `<path d="M ${-25 + t} 128 C ${74 + t} ${115 - i * 3}, ${41 + t} ${56 + i * 8}, ${109 + t} ${51 - i * 5} S ${180 + t} 12, ${218 + t} -26"/>`;
  }).join("");
  return `<svg class="contour" viewBox="0 0 210 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".65" opacity=".58" transform="translate(${(i % 3) * 11} ${(i % 2) * 9})">${paths}</g></svg>`;
}
function storage(files) {
  if (!["all", "folder"].includes(view) || !files.length) {
    $("#map").innerHTML = "";
    return;
  }
  const groups = Object.keys(palette)
    .map((k) => ({ k, files: files.filter((f) => f.kind === k) }))
    .filter((g) => g.files.length);
  for (const g of groups) g.bytes = sum(g.files);
  groups.sort((a, b) => b.bytes - a.bytes);
  const total = sum(files);
  let columns = groups.map((g) => [g]);
  if (groups.length === 4)
    columns = [[groups[0]], [groups[1]], groups.slice(2)];
  if (groups.length === 5)
    columns = [[groups[0]], [groups[1]], groups.slice(2, 4), groups.slice(4)];
  if (groups.length === 6)
    columns = [[groups[0]], [groups[1]], groups.slice(2, 4), groups.slice(4)];
  if (groups.length === 7)
    columns = [
      [groups[0]],
      groups.slice(1, 3),
      groups.slice(3, 5),
      groups.slice(5),
    ];
  $("#map").innerHTML =
    `<div class="maphead"><h2>Storage by type</h2><button class="plain" data-action="collapse" aria-expanded="${!collapsed}">${collapsed ? "Show" : "Hide"} ${icon(collapsed ? "chevron" : "up")}</button></div>` +
    (collapsed
      ? ""
      : `<div class="treemap">${columns
          .map((col, i) => {
            const frac = col.reduce((a, g) => a + g.bytes, 0) / (total || 1);
            return `<div class="column" style="flex:${0.16 + frac}">${col
              .map(({ k, files, bytes }, j) => {
                const [bg, fg, ink] = palette[k];
                return `<button class="tile ${col.length > 1 ? "compact" : ""} ${type === k ? "active" : type ? "dim" : ""}" style="flex:1;--bg:${bg};--fg:${fg};--ink:${ink}" data-type="${k}" aria-pressed="${type === k}" title="${k} · ${plural(files.length)} · ${pct(bytes / (total || 1))} of tracked bytes">${contours(i + j)}<span class="typename">${icon(k)}<span class="ellipsis">${k}</span></span><strong>${size(bytes)}</strong></button>`;
              })
              .join("")}</div>`;
          })
          .join("")}</div>`);
}
function context() {
  let html = "";
  if (view === "old")
    html =
      '<div class="notice">Files last modified at least 180 days ago. Your browser cannot tell when a file was last opened.</div>';
  if (view === "copies")
    html =
      '<div class="notice">These groups have matching SHA-256 hashes. Files over 64 MB are skipped. Select a file to see its other locations before choosing which copy to keep.</div>';
  if (view === "kept")
    html =
      '<div class="notice">Kept files are protected from the review queue. Unmark a file to queue it again.</div>';
  if (view === "queue" && group("queue").length)
    html = `<div class="panel between"><div><b>${size(sum(group("queue")))} in review</b><p>${lib.demo ? "Sample changes last until you reload." : "Review the selected files, or all visible matches if none are selected. Original files stay on disk."}</p></div>${button("reviewTrash", "Review removal", "trash")}</div>`;
  if (view === "scores") {
    const qs = questions();
    html = qs.length
      ? `<div class="panel"><div class="between"><h3>${lib.demo ? "Example Decisions scores" : "Rank by saved checks"}</h3>${button("combine", combined.length ? "Edit combination" : "Combine checks", "filter", "small")}</div>
     <div class="columns"><div>${combined.length ? combined.map((c) => `<p class="wrap"><b>${c.yes ? "Yes" : "No"}</b> · ${h(c.q)}</p>`).join("") + button("single", "Use one question", "", "link") : `<label class="field" for="question">Question</label><select id="question">${qs.map((q) => opt(q, q, question)).join("")}</select>`}</div>
     <div><label class="field" for="threshold">Minimum match <span id="percent">${threshold}%</span></label><input type="range" min="0" max="99" value="${threshold}" id="threshold"></div></div>
     <p>${combined.length ? "Only files with all chosen checks appear. The weakest individual match determines the rank. " : ""}${lib.demo ? "These probabilities are illustrative. Add files to score your own files." : "Sift uses the latest score per question. Select a file to inspect its provider and evidence."}</p></div>`
      : "";
  }
  $("#context").innerHTML = html;
}
function preview(f, large = false) {
  return `<div class="preview ${large ? "large" : ""}">${visualPreview(f)}</div>`;
}
document.addEventListener(
  "error",
  (e) => {
    if (e.target.matches?.(".preview img")) e.target.remove();
  },
  true,
);
const bar = (p) =>
  `<div class="score"><span class="track"><i style="width:${p * 100}%"></i></span><b>${pct(p)}</b></div>`;
function signals(f) {
  if (view === "scores") return bar(scoresFor(f).p);
  if (query.trim() && matchNote(f)) return matchNote(f);
  const a = flags(f);
  return a.length
    ? `<div class="tags">${badge(a[0])}${
        a.length > 1
          ? `<span class="extra" title="${h(
              a
                .slice(1)
                .map((t) => t[0])
                .join(", "),
            )}">+${a.length - 1}</span>`
          : ""
      }</div>`
    : '<span class="unknown">—</span>';
}
const subtitle = (f) =>
  h(f.path.slice(f.root.lastIndexOf("/") + 1, -f.name.length - 1));
const checkbox = (f) =>
  `<input type="checkbox" aria-label="Select ${h(f.name)}" data-select="${f.id}" ${selected.has(f.id) ? "checked" : ""}>`;
function sorted(files) {
  const val = (f) =>
    sort === "score"
      ? scoresFor(f)?.p
      : sort === "name"
        ? f.name.toLowerCase()
        : f[sort];
  return files.sort((a, b) => {
    const x = val(a),
      y = val(b);
    if (view === "copies" && a.duplicate !== b.duplicate && sort === "size")
      return dir * (a.size - b.size) || a.duplicate.localeCompare(b.duplicate);
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
    return (
      dir * (typeof x === "string" ? x.localeCompare(y) : x - y) ||
      a.name.localeCompare(b.name)
    );
  });
}
function table(files) {
  const head = (key, label, cls) =>
    `<th class="${cls}" aria-sort="${sort === key ? (dir > 0 ? "ascending" : "descending") : "none"}"><button class="sort" data-sort="${key}">${label}${sort === key ? icon(dir > 0 ? "up" : "down") : ""}</button></th>`;
  return `<div class="tablewrap"><table><thead><tr><th class="check"><input type="checkbox" id="allPage" aria-label="Select files on this page"></th>${head("name", "Name", "")}${head("opened", "Last opened", "datecol")}${head("size", "Size", "sizecol")}${view === "scores" ? head("score", "Match", "signalcol") : '<th class="signalcol">Signals</th>'}<th class="tail"></th></tr></thead><tbody>${files
    .map(
      (
        f,
      ) => `<tr data-file="${f.id}" class="${selected.has(f.id) ? "selected" : ""}"><td class="check">${checkbox(f)}</td>
 <td><button class="filebtn" title="${h(f.path)}">${doc(f)}<span class="ellipsis"><span class="filename ellipsis">${h(f.name)}</span><span class="sub ellipsis">${subtitle(f)}</span><span class="mobileSignal" hidden>${view === "scores" ? pct(scoresFor(f).p) + " match" : h(flags(f)[0]?.[0] || "")}</span></span></button></td>
 <td class="date ${!f.opened ? "unknown" : ""}" title="${f.opened ? stamp(f.opened) : "This date is unavailable in your browser."}">${date(f.opened)}</td><td>${size(f.size)}</td><td class="signal">${signals(f)}</td><td class="tail">${icon("right")}</td></tr>`,
    )
    .join("")}</tbody></table></div>`;
}
function gallery(files) {
  return `<div class="gallery">${files.map((f) => `<article data-file="${f.id}" class="${selected.has(f.id) ? "selected" : ""}">${checkbox(f)}${preview(f)}<div class="caption"><button class="filebtn" title="${h(f.path)}"><span class="filename ellipsis">${h(f.name)}</span></button><span class="sub">${size(f.size)} · ${date(f.opened)}</span><div class="tags">${signals(f)}</div></div></article>`).join("")}</div>`;
}
function events(list) {
  return (
    list
      .map(
        (e) =>
          `<div class="eventline">${icon("history")}<div class="grow"><b>${h(e.action)}</b><small class="wrap">${h(e.path)}</small>${e.previous ? `<small>From ${h(e.previous)}</small>` : ""}</div><small class="historydate">${stamp(e.at)}</small></div>`,
      )
      .join("") || "<p>No recorded changes yet.</p>"
  );
}
function visibleBatch() {
  if (!inStudio()) {
    const list = sorted(filtered());
    return [list, list.slice(page * perPage, (page + 1) * perPage)];
  }
  const files = available(),
    list = onlyMatches ? topFiles(files) : files;
  return [list, list.slice(wallPage * wallLimit, (wallPage + 1) * wallLimit)];
}
function pickTools(box, list, shown) {
  box.hidden = lib.demo || !shown.length;
  if (box.hidden) return;
  const count = shown.filter((f) => selected.has(f.id)).length;
  const html =
    `<label><input type="checkbox" data-pick-page> Select page (${shown.length})</label>` +
    (list.length > shown.length
      ? button(
          "selectResults",
          "Select all " + fmt(list.length) + " results",
          "",
          "link",
        )
      : "");
  if (box.dataset.layout !== html) {
    box.innerHTML = html;
    box.dataset.layout = html;
  }
  const input = box.querySelector("input");
  input.checked = count === shown.length;
  input.indeterminate = count > 0 && count < shown.length;
}
function selectionBar() {
  const studio = inStudio();
  const files = [...selected].map((id) => byId.get(id)).filter(Boolean);
  const all = $("#allPage"),
    visible = [...document.querySelectorAll("#results [data-select]")];
  if (all) {
    const count = visible.filter((x) => selected.has(x.dataset.select)).length;
    all.checked = count === visible.length && count > 0;
    all.indeterminate = count > 0 && count < visible.length;
  }
  const box = $("#selection");
  box.hidden = !files.length;
  if (!files.length) {
    box.innerHTML = "";
    return;
  }
  const protectedCount = files.filter((f) => f.state === "kept").length;
  const actions = studio
    ? ""
    : `<button data-scan="selection">${icon("scan")}Search files</button>${button("checks", "Check", "spark")}`;
  box.innerHTML =
    `<span class="total">${fmt(files.length)} selected · ${size(sum(files))}${protectedCount ? " · " + protectedCount + " kept" : ""}</span>` +
    actions +
    button("keep", "Keep", "keep") +
    (files.some((f) => f.state) ? button("clearMark", "Unmark", "close") : "") +
    (!studio && view !== "queue" ? button("queue", "Queue", "queue") : "") +
    button("deleteSelected", "Remove from Sift", "trash", "danger") +
    '<button class="icon" data-action="deselect" aria-label="Clear selection">' +
    icon("close") +
    "</button>";
  const move = box.querySelector('[data-action="deleteSelected"]');
  move.disabled = protectedCount > 0;
  if (protectedCount)
    move.title = "Deselect kept files or unmark them before removing them.";
}
function syncPicks() {
  const [list, shown] = visibleBatch();
  const ids = new Set(list.map((f) => f.id));
  for (const id of selected) if (!ids.has(id)) selected.delete(id);
  const studio = inStudio();
  for (const input of document.querySelectorAll(
    studio ? "#cards [data-pick]" : "#results [data-select]",
  )) {
    input.checked = selected.has(input.dataset.pick || input.dataset.select);
    input
      .closest("[data-file],[data-card]")
      .classList.toggle("selected", input.checked);
  }
  pickTools($(studio ? "#cardTools" : "#libraryTools"), list, shown);
  selectionBar();
}
function renderFiles() {
  $("#job").hidden = !!query.trim() && !status.job?.running;
  $("#map").hidden = !!query.trim();
  const list = sorted(filtered()),
    total = list.length;
  const last = Math.max(0, Math.ceil(total / perPage) - 1);
  page = Math.min(page, last);
  const visible = list.slice(page * perPage, (page + 1) * perPage);
  $("#summary").textContent =
    `${plural(total)} · ${size(sum(list))}${view === "scores" ? " matched" : ""}`;
  const chips = {
    type,
    age: age ? age + "+ days old" : "",
    signal: {
      unknown: "Unknown open date",
      large: "500 MB or larger",
      unchecked: "No scores",
      unmarked: "Unmarked",
      duplicate: "Duplicates",
    }[signal],
  };
  $("#chips").innerHTML = Object.entries(chips)
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<button class="chip" data-remove="${k}">${h(v)}${icon("close")}</button>`,
    )
    .join("");
  document.querySelectorAll(".seg button").forEach((b) => {
    b.classList.toggle("active", b.dataset.action === mode);
    b.setAttribute("aria-pressed", b.dataset.action === mode);
  });
  let empty = blank(
    "search",
    "No matching files",
    "Try another search or clear the current filters.",
    button("reset", "Clear filters"),
  );
  if (searchingPDFs)
    empty = blank(
      "search",
      "Searching inside PDFs",
      "Results appear as pages are read locally.",
      "",
    );
  if (!query && !type && !age && !signal) {
    const messages = {
      all: [
        "folder",
        "Waiting for files",
        "Choose files to start reviewing them.",
      ],
      folder: [
        "folder",
        "No files indexed",
        "Choose a different folder or add files.",
      ],
      queue: [
        "queue",
        "Your queue is empty",
        "Select files and choose Queue to set them aside for review.",
      ],
      kept: [
        "keep",
        "No kept files",
        "Choose Keep on any file to protect it from the review queue.",
      ],
      old: [
        "clock",
        "No old files",
        "Files with no recorded activity for 180 days appear here.",
      ],
      copies: [
        "copies",
        "No exact copies found",
        "Sift verifies files of the same size using a local SHA-256 hash.",
      ],
      scores: [
        "spark",
        "No matching scores",
        "Run a check or lower the minimum match to see results.",
      ],
    };
    empty = blank(...messages[view]);
  }
  $("#results").innerHTML = total
    ? mode === "list"
      ? table(visible)
      : gallery(visible)
    : empty;
  $("#pages").innerHTML = total
    ? `<div class="pages"><span>${fmt(page * perPage + 1)}–${fmt(page * perPage + visible.length)} of ${plural(total)}</span>${last ? `<div class="row"><button class="small" data-action="prev" ${page === 0 ? "disabled" : ""}>Previous</button><button class="small" data-action="next" ${page === last ? "disabled" : ""}>Next</button></div>` : ""}</div>`
    : "";
  if (!inStudio()) {
    pickTools($("#libraryTools"), list, visible);
    selectionBar();
  }
}
function render() {
  if (!lib) return;
  const qs = questions();
  if (!qs.includes(question) && !status?.job?.questions.includes(question))
    question = qs[0] || "";
  $("#title").textContent = view === "folder" ? base(folder) : views[view];
  document.title = $("#title").textContent + " · Sift";
  $("#sample").hidden = !lib.demo;
  nav();
  statusBar();
  storage(group(view));
  context();
  $("#browser").hidden = view === "history";
  if (view === "history") {
    $("#summary").textContent = "Latest changes observed by Sift";
    $("#context").innerHTML = events(history);
    selected.clear();
    selectionBar();
  } else renderFiles();
  studioSync();
}
function reset() {
  query = type = age = signal = "";
  page = 0;
  selected.clear();
  $("#search").value = "";
  findPDFs();
}
async function go(next, root = "") {
  if (next !== "scores") combined = [];
  view = next;
  folder = root;
  reset();
  sort = view === "scores" ? "score" : "size";
  dir = -1;
  threshold = 0;
  document.body.classList.remove("open");
  $("#shade").hidden = true;
  if (view === "history")
    history = lib.demo
      ? lib.files.map((f) => ({
          action: "Discovered",
          path: f.path,
          at: f.first,
        }))
      : await api("history");
  render();
  window.scrollTo(0, 0);
}
async function load() {
  const [data, s] = await Promise.all([api("library"), api("status")]);
  const prev = byId;
  lib = data;
  status = s;
  byId = new Map(lib.files.map((f) => [f.id, f]));
  if (
    query &&
    (prev.size !== byId.size ||
      lib.files.some((f) => prev.get(f.id)?.rev !== f.rev))
  )
    findPDFs();
  for (const id of selected)
    if (!byId.has(id) || prev.get(id)?.rev !== byId.get(id).rev)
      selected.delete(id);
  if (view === "folder" && !lib.roots.some((r) => r.path === folder))
    view = "all";
  if (view === "history" && !lib.demo) history = await api("history");
  render();
}
async function poll() {
  if (loading) return;
  loading = true;
  try {
    const s = await api("status");
    if (
      !lib ||
      (s.generation !== lib.generation && !(s.job?.running && inStudio()))
    )
      await load();
    else if (JSON.stringify(s) !== JSON.stringify(status)) {
      status = s;
      statusBar();
      studioSync();
    }
  } catch (e) {
    $("#local").innerHTML =
      '<div class="status"><span class="dot gray"></span>Library unavailable · reload Sift</div>';
    if (inStudio())
      $("#scanNote").textContent = "Could not refresh the library.";
  } finally {
    loading = false;
  }
}

let focused = null,
  pending = [],
  removing = "",
  batchProvider = "";
function combineDialog() {
  const chosen = combined.length ? combined : [{ q: question, yes: true }];
  dialog(
    "Combine saved checks",
    `<p>Choose the answers you want. A file must have a score for each selected question. Adjust the minimum match afterwards to narrow the list. This runs locally.</p>
 ${questions()
   .map((q, i) => {
     const c = chosen.find((x) => x.q === q);
     const value = c ? (c.yes ? "yes" : "no") : "";
     return `<label class="field wrap" for="rule${i}">${h(q)}</label><select id="rule${i}" data-rule="${h(q)}">${opt("", "Ignore", value)}${opt("yes", "Match yes", value)}${opt("no", "Match no", value)}</select>`;
   })
   .join("")}${foot("Rank matches", "applyCombination")}`,
  );
}
function addFolder() {
  if (status.job?.running)
    return toast("Stop the current scan before adding files.");
  const readOnlyPicker =
    window.isSecureContext && typeof window.showDirectoryPicker === "function";
  const standardPicker = "webkitdirectory" in document.createElement("input");
  const canDropFolder =
    typeof DataTransferItem !== "undefined" &&
    typeof DataTransferItem.prototype.getAsFileSystemHandle === "function";
  const folderHint = readOnlyPicker
    ? "Sift gets read-only access to the files and subfolders you select."
    : standardPicker
      ? "Your browser may say “Upload” when you choose a folder. In Sift, this lets the tab read files in that folder and its subfolders."
      : "Choose the files you want to preview in this tab.";
  dialog(
    "Add files",
    `<div class="importPrivacy">
      <strong>${icon("shield")}Nothing is uploaded when you add files</strong>
      <p>Previews, filters and PDF searches run on this device.</p>
    </div>
    <div id="importChoices">
    ${
      canDropFolder
        ? `<div id="fileDrop">
      ${icon("folder")}
      <strong>Drop files and folders here</strong>
      <span>Open Downloads in Finder or File Explorer, select the items you want, then drag them here.</span>
    </div>`
        : ""
    }
    <p id="folderHint">${folderHint}</p>
    <div class="actions wrap" id="importActions">
      ${readOnlyPicker || standardPicker ? button(readOnlyPicker ? "readFolder" : "pickFolder", "Choose folder", "folder", "primary") : ""}
      ${button("pickFiles", "Choose files", "plus", readOnlyPicker || standardPicker ? "" : "primary")}
    </div>
    ${
      readOnlyPicker && standardPicker
        ? `
      <details id="downloadsPicker">
        <summary>Folder picker blocked?</summary>
        <p id="downloadsHint">Try selecting the contents of Downloads. The standard folder picker may say “Upload”, but Sift reads the files locally.</p>
        <button type="button" class="link" data-action="pickFolder" aria-describedby="downloadsHint">Use standard picker ${icon("right")}</button>
      </details>`
        : ""
    }
    </div>
    <p role="status" id="importStatus" hidden></p>
    <input id="folderPicker" type="file" webkitdirectory multiple hidden>
    <input id="filesPicker" type="file" multiple hidden>
    <p class="importConsent"><b>Optional AI scans</b> send data directly to OpenAI or Google only after you review and approve what to share.</p>`,
  );
  if (canDropFolder) enableFileDrop($("#fileDrop"));
  for (const id of ["folderPicker", "filesPicker"]) {
    const input = $("#" + id);
    input.onchange = () => SiftBrowser.add([...input.files]).catch(fail);
  }
  $(
    '#importActions [data-action="readFolder"], #importActions [data-action="pickFolder"]',
  )?.setAttribute("aria-describedby", "folderHint");
}

function enableFileDrop(zone) {
  zone.addEventListener("dragover", (event) => {
    event.preventDefault();
    if (!event.dataTransfer.types.includes("Files")) {
      event.dataTransfer.dropEffect = "none";
      return;
    }
    event.dataTransfer.dropEffect = "copy";
    zone.classList.add("dragging");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("dragging"));
  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    zone.classList.remove("dragging");
    if (zone.closest("[hidden]")) return;
    // Capture every handle during the drop event, before the first await.
    const pending = [...event.dataTransfer.items]
      .filter((item) => item.kind === "file")
      .map(async (item) => item.getAsFileSystemHandle());
    if (!pending.length)
      return fail(Error("Drop files or folders from your device."));
    readSelection(pending).catch(fail);
  });
}

async function readSelection(dropped) {
  const output = $("#importStatus");
  const actions = $("#importChoices");
  const active = () => modal.open && output.isConnected;
  $("#formError").textContent = "";
  try {
    const handles = dropped
      ? await Promise.all(dropped)
      : [await window.showDirectoryPicker({ mode: "read" })];
    if (handles.some((handle) => !handle))
      throw Error("Unable to read this selection. Try Choose files.");
    if (!active()) return;
    actions.hidden = true;
    output.hidden = false;
    output.textContent = "Reading locally…";
    await SiftBrowser.addHandles(handles, active, (count) => {
      output.textContent = "Reading locally · " + plural(count);
    });
  } catch (error) {
    if (!active() || (!dropped && error.name === "AbortError")) return;
    if (error instanceof DOMException) {
      fail(
        Error(
          dropped
            ? "Your browser couldn’t open this selection. Open Downloads and drag the files inside it, or use Choose files."
            : "Sift couldn’t read this folder. Choose individual files or try another folder.",
        ),
      );
    } else fail(error);
  } finally {
    if (active()) {
      actions.hidden = false;
      output.hidden = true;
    }
  }
}

const decisionAPI = {
  openai: "OpenAI Decisions API",
  gemini: "Google Gemini Decisions API",
};
function settings() {
  dialog(
    "Settings",
    `<h3>Files in this tab</h3>${lib.demo ? "<p>You’re viewing the sample library.</p>" : lib.roots.map((r) => `<div class="setting"><div><b class="wrap">${h(r.path)}</b><small>Added · ${stamp(r.scanned)}</small></div><button class="small" data-forget="${h(r.path)}">Remove</button></div>`).join("")}
    <div class="actions spaced">${button("add", "Add files", "plus", "small")}</div>
    <div class="line"></div><h3>Decisions API</h3><p>Local searches are free. AI scans use your own key and may cost money. Reloading clears your keys.</p>
    ${["openai", "gemini"].map((p) => `<div class="setting"><div><b>${decisionAPI[p]}</b><small>${lib.models[p]} · ${status.keys[p] ? "Key set" : "No key set"}</small></div><button class="small" data-key="${p}">${status.keys[p] ? "Manage key" : "Set key"}</button></div>`).join("")}
    <div class="line"></div><h3>Browser library</h3><p>Sift reads a snapshot of the files you select. To read changes, select the folder again. Reload to clear this session. Removing a card leaves the original file on disk.</p>
    <p>PDF search works on pages with selectable text.</p>`,
  );
}
function createKeyLink(provider) {
  const openai = provider === "openai";
  const url = openai
    ? "https://platform.openai.com/api-keys"
    : "https://aistudio.google.com/apikey";
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">Create a key in ${openai ? "OpenAI Platform" : "Google AI Studio"} ↗</a>`;
}
function keyDialog(p) {
  batchProvider = p;
  dialog(
    p === "openai" ? "OpenAI API key" : "Gemini API key",
    `<p>${createKeyLink(p)} or use an existing key. It stays in this tab until you clear it or reload.</p>
 <label class="field" for="key">API key</label><input id="key" class="box" type="password" autocomplete="off" spellcheck="false" placeholder="Paste key">
 <div class="foot">${status.keys[p] ? button("removeKey", "Clear key", "", "plain") : ""}${button("settings", "Back")}${button("saveKey", "Use key", "", "primary")}</div>`,
  );
}
function filters() {
  dialog(
    "Filter files",
    `<label class="field" for="type">File type</label><select id="type">${opt("", "All types", type)}${Object.keys(
      palette,
    )
      .map((k) => opt(k, k, type))
      .join("")}</select>
 <label class="field" for="age">Time since last recorded activity</label><select id="age">${opt("", "Any time", age)}${[30, 90, 180, 365, 730, 1460].map((n) => opt(String(n), fmt(n) + " days or more", age)).join("")}</select>
 <label class="field" for="signal">Signal</label><select id="signal">${Object.entries(
   {
     "": "Any signal",
     unknown: "Unknown open date",
     large: "500 MB or larger",
     duplicate: "Exact duplicate",
     unchecked: "No Decisions scores",
     unmarked: "Unmarked",
   },
 )
   .map(([k, v]) => opt(k, v, signal))
   .join("")}</select>
 <p class="tip">Activity uses the latest available added (or created), modified and opened dates.</p>${foot("Apply filters", "applyFilters")}`,
  );
}
async function detail(id) {
  const f = byId.get(id);
  if (!f) throw Error("File no longer tracked.");
  const live = record(f);
  const liveScores = live?.values
    ? `<h3>Current scan</h3><p>${h(lib.demo ? demoPack().brief : session.brief || session.questions[0])} · ${lib.demo ? "Illustrative scores" : h(decisionAPI[session.provider])}</p>${labels()
        .map(
          (q, i) =>
            `<div class="answer"><p>${h(q)}</p>${bar(live.values[i])}</div>`,
        )
        .join("")}`
    : "";
  focused = { ...item(f) };
  const others = f.duplicate
    ? lib.files.filter((x) => x.duplicate === f.duplicate && x.id !== id)
    : [];
  const list = lib.demo
    ? [{ action: "Discovered in sample library", path: f.path, at: f.first }]
    : await api("history?id=" + encodeURIComponent(id));
  const fields = {
    Location: f.path,
    Size: size(f.size) + " · " + fmt(f.size) + " bytes",
    "Date added": date(f.added),
    Created: date(f.born),
    Modified: stamp(f.modified),
    "Last opened": stamp(f.opened),
    "First tracked": stamp(f.first),
  };
  dialog(
    f.name,
    `${preview(f, true)}<div class="tags">${matchNote(f)}${flags(f).map(badge).join("")}</div>${liveScores}
 <dl class="detail">${Object.entries(fields)
   .map(([k, v]) => `<dt>${k}</dt><dd>${h(v)}</dd>`)
   .join("")}</dl>
 ${!f.opened ? "<p>Browsers do not provide the last-opened date.</p>" : ""}
 <div class="actions wrap">${f.state === "kept" ? button("oneClear", "Unmark", "close") : button("oneKeep", "Keep", "keep")}${f.state === "queued" ? button("oneClear", "Remove from queue", "close") : f.state === "kept" ? "" : button("oneQueue", "Queue", "queue")}</div>
 ${others.length ? `<h3>Matching copies</h3>${others.map((x) => `<div class="setting"><div class="wrap">${h(x.path)}<small>Last opened · ${date(x.opened)}</small></div><button class="small" data-open="${x.id}">Inspect</button></div>`).join("")}` : ""}
 <div class="line"></div><div class="between"><h2>Decisions</h2>${button("oneCheck", "Run checks", "spark", "small")}</div>
 ${f.scores.length ? f.scores.map((s) => `<div class="answer"><p>${h(s.q)}</p>${bar(s.p)}<small>${h(decisionAPI[s.provider] || "Sample")} · ${h(s.evidence)} · ${date(s.at)}</small><br><button class="link" data-rank="${h(s.q)}">Rank files by this question</button></div>`).join("") : "<p>No checks yet. Ask a yes or no question to score this file.</p>"}
 <h3>File history</h3>${events(list)}`,
    true,
  );
}
const supported = (f) =>
  ["Images", "Videos"].includes(f.kind) ||
  /\.(pdf|txt|md|csv|tsv|rst|log|docx|pptx|xlsx)$/i.test(f.name);
let submittedBrief = "";
function checks(files, brief = "") {
  submittedBrief = brief;
  if (lib.demo) {
    routeStudio(true);
    return;
  }
  if (!files.length)
    throw Error("Select files or open a folder with files first.");
  scope = files.map((f) => ({
    ...item(f),
    name: f.name,
    path: f.path,
    supported: supported(f),
  }));
  const provider =
    status.keys.openai !== status.keys.gemini
      ? status.keys.openai
        ? "openai"
        : "gemini"
      : batchProvider || "openai";
  const media = files.every((f) => ["Images", "Videos"].includes(f.kind));
  const preset = media ? "Media archive" : "Downloads cleanup";
  const usePreview = !!brief || media;
  const intro = brief
    ? `<div class="briefReview"><div class="between"><b>Search brief</b>${button("editBrief", "Edit", "", "link")}</div><p>${h(brief)}</p></div>`
    : "<p>Ask yes or no questions about these files. The first question determines the ranking.</p>";
  const fields = brief
    ? `<details class="extraChecks"><summary>Add supporting questions (optional)</summary>
       <label class="field" for="questions">Additional questions</label>
       <textarea id="questions" rows="3" placeholder="One yes or no question per line"></textarea>
       <div class="tip">These add scores without changing which files match your brief.</div></details>`
    : `<label class="field" for="pack">Start with a question set</label><select id="pack">${[...Object.keys(lib.presets), "Custom"].map((q) => opt(q, q, preset)).join("")}</select>
       <label class="field" for="questions">Questions · one per line</label><textarea id="questions" rows="6" placeholder="Does this look like a tax document?">${h(lib.presets[preset].join("\n"))}</textarea>`;
  dialog(
    brief ? "Review scan" : "Run Decisions checks",
    `${intro}
 <label class="field" for="provider">Provider</label><select id="provider">${opt("openai", decisionAPI.openai, provider)}${opt("gemini", decisionAPI.gemini, provider)}</select>
 <div id="keyEntry"></div>
 ${fields}
 <label class="field" for="evidence">What to send</label><select id="evidence">${opt("name", "Filename, type and size only", usePreview ? "preview" : "name")}${opt("preview", "File details and previews", usePreview ? "preview" : "name")}</select>
 <div class="notice spaced" id="localCheckHint" hidden></div><div id="disclosure"></div><div class="foot">${button("close", "Cancel")}${button("startChecks", "Run checks", "spark", "primary")}</div>`,
  );
  updateBatch(true);
}
function applyLocalCheck() {
  const local = submittedBrief
    ? null
    : localIntent($("#questions").value.trim().split("\n")[0]);
  if (submittedBrief) {
    const count =
      scanQuestions(submittedBrief, $("#questions").value).length - 1;
    $(".extraChecks summary").textContent = count
      ? plural(count, "supporting question") + " added"
      : "Add supporting questions (optional)";
  }
  const start = $("[data-action=startChecks]");
  start.textContent = local
    ? "Apply local rule"
    : submittedBrief
      ? "Run scan"
      : "Run checks";
  $("#disclosure").hidden = !!local;
  $("#keyEntry").hidden = !!local;
  $("#localCheckHint").hidden = !local;
  for (const field of document.querySelectorAll(
    '#provider,#evidence,label[for="provider"],label[for="evidence"]',
  ))
    field.hidden = !!local;
  if (local) {
    $("#localCheckHint").textContent =
      ruleLabel(local) +
      (local.term ? " · Search for “" + local.term + "”" : "") +
      ". This uses the first line across all added folders. No API calls or file changes.";
    start.disabled = false;
  } else {
    const eligible = scope.filter(
      (x) => $("#evidence").value === "name" || x.supported,
    );
    start.disabled = !eligible.length || eligible.length > 5000;
  }
  return local;
}
function updateBatch(keyChanged = false) {
  const provider = $("#provider").value,
    previews = $("#evidence").value === "preview";
  if (keyChanged)
    $("#keyEntry").innerHTML = status.keys[provider]
      ? `<div class="tip">API key set for this session. Sift uses ${h(lib.models[provider])} automatically.</div>`
      : `<label class="field" for="batchKey">API key for this session</label><input class="box" type="password" id="batchKey" autocomplete="off" placeholder="Paste your own key" spellcheck="false"><p>${createKeyLink(provider)}</p>`;
  const files = scope.filter((x) => !previews || x.supported);
  const skipped = scope.length - files.length;
  $("#disclosure").innerHTML =
    `<div class="notice spaced"><b>${plural(files.length)} · Up to ${plural(files.length, "billable request")}</b>
 <p class="scanDestination">Sent directly to <b>${new URL(SiftBrowser.endpoints[provider]).hostname}</b> on approval.</p>
 <p>${previews ? "Includes the filename, type, size and a preview. This can be an image, the first PDF page, one video frame or up to 4 KB of text." : "Sends only the filename, type and size for each file."} ${skipped ? `${plural(skipped)} without previews will be skipped.` : ""}</p>
 <details><summary>Review files to send</summary><div class="scrollbox">${files.map((x) => `<div>${h(x.path)}</div>`).join("")}</div></details></div>
 <label class="checkline"><input type="checkbox" id="consent">Send my questions and the file data above to ${decisionAPI[provider]}.</label>`;
  if (applyLocalCheck()) return;
  const b = $("[data-action=startChecks]");
  b.disabled = !files.length || files.length > 5000;
  if (files.length > 5000)
    $("#disclosure").insertAdjacentHTML(
      "beforeend",
      "<p>Filter or select up to 5,000 files per batch.</p>",
    );
}
async function startChecks() {
  const local = applyLocalCheck();
  if (local) return showRule(local);
  if (!$("#consent").checked)
    throw Error("Review the evidence and tick the box to send it.");
  const provider = $("#provider").value,
    mode = $("#evidence").value;
  const qs = scanQuestions(submittedBrief, $("#questions").value);
  if (!qs.length || qs.length > 20 || qs.some((x) => x.length > 600))
    throw Error(
      submittedBrief
        ? "Add up to 19 supporting questions, each up to 600 characters."
        : "Enter 1 to 20 questions, up to 600 characters each.",
    );
  const key = $("#batchKey")?.value.trim();
  if (!status.keys[provider] && !key)
    throw Error("Add a provider key for this session.");
  if (key) await api("key", { provider, key });
  const items = scope.filter((x) => mode === "name" || x.supported).map(item);
  const job = await api("run", {
    items,
    provider,
    mode,
    questions: qs,
    brief: submittedBrief,
  });
  batchProvider = provider;
  dismissed = "";
  combined = [];
  question = job.questions[0];
  modal.close();
  selected.clear();
  await load();
  await followBatch(job.id);
}
async function confirmTrash(direct = false) {
  if (direct && !selected.size)
    throw Error("Select the files to remove first.");
  const files = (
    selected.size ? [...selected].map((id) => byId.get(id)) : filtered()
  ).filter((f) => f && (direct || f.state === "queued"));
  if (files.some((f) => f.state === "kept"))
    throw Error("Kept files are protected. Unmark or deselect them first.");
  if (direct && files.length !== selected.size)
    throw Error("The selection changed. Review it again.");
  if (!files.length) throw Error("Choose queued files to review.");
  pending = [];
  const items = files.map(item);
  if (status.job?.running) throw Error("Stop the scan before removing files.");
  pending = items;
  dialog(
    lib.demo ? "Review sample files" : "Remove these files from Sift?",
    `<p>${plural(files.length)} · ${size(sum(files))}. ${lib.demo ? "These entries are examples. Original files stay on disk." : "This only removes the entries and scores from this tab. Original files stay on disk."}</p>
 <div class="scrollbox">${files.map((f) => `<div>${h(f.path)}</div>`).join("")}</div>
 ${files.some((f) => f.duplicate && lib.files.filter((x) => x.duplicate === f.duplicate).every((x) => files.includes(x))) ? '<div class="notice warn">You have selected every available copy in at least one duplicate group.</div>' : ""}
 ${lib.demo ? button("close", "Close preview", "", "primary") : foot("Remove from Sift", direct ? "trashSelected" : "trash", "danger")}`,
  );
}
async function mark(items, state) {
  if (lib.demo) {
    const files = items.map((x) => byId.get(x.id));
    if (state === "queued" && files.some((f) => f.state === "kept"))
      throw Error("Unmark kept files before queuing them.");
    for (const f of files) f.state = state;
  } else await api("mark", { items, state });
  modal.close();
  selected.clear();
  if (lib.demo) render();
  else await load();
  toast(
    (lib.demo ? "Sample · " : "") +
      plural(items.length) +
      {
        kept: " marked to keep",
        queued: " queued for review",
        "": " unmarked",
      }[state],
  );
}
async function action(a) {
  const picked = () => [...selected].map((id) => byId.get(id)).filter(Boolean);
  switch (a) {
    case "combine":
      combineDialog();
      break;
    case "applyCombination": {
      const rules = [...modal.querySelectorAll("[data-rule]")]
        .filter((x) => x.value)
        .map((x) => ({ q: x.dataset.rule, yes: x.value === "yes" }));
      if (!rules.length) throw Error("Choose at least one answer.");
      combined = rules;
      modal.close();
      await go("scores");
      break;
    }
    case "single":
      combined = [];
      await go("scores");
      break;
    case "menu":
      $("#shade").hidden = !document.body.classList.toggle("open");
      break;
    case "close":
      modal.close();
      break;
    case "add":
      addFolder();
      break;
    case "readFolder":
      // Keep the dialog close button available while walking a large folder.
      readSelection().catch(fail);
      break;
    case "pickFolder":
      $("#formError").textContent = "";
      $("#folderPicker").value = "";
      $("#folderPicker").click();
      break;
    case "pickFiles":
      $("#filesPicker").click();
      break;
    case "settings":
      settings();
      break;
    case "saveKey":
    case "removeKey": {
      const key = a === "removeKey" ? "" : $("#key").value.trim();
      if (!key && a === "saveKey") throw Error("Enter an API key.");
      await api("key", { provider: batchProvider, key });
      status = await api("status");
      settings();
      break;
    }
    case "forget":
      await api("forget", { root: removing });
      modal.close();
      await load();
      await go("all");
      toast("Folder removed. Original files are unchanged.");
      break;
    case "collapse":
      collapsed = !collapsed;
      storage(group(view));
      break;
    case "list":
    case "grid":
      mode = a;
      renderFiles();
      break;
    case "filter":
      filters();
      break;
    case "applyFilters":
      type = $("#type").value;
      age = $("#age").value;
      signal = $("#signal").value;
      modal.close();
      page = 0;
      selected.clear();
      render();
      break;
    case "reset":
      reset();
      render();
      break;
    case "prev":
    case "next":
      page += a === "next" ? 1 : -1;
      renderFiles();
      $("#browser").scrollIntoView();
      break;
    case "selectResults":
      for (const f of visibleBatch()[0]) selected.add(f.id);
      syncPicks();
      break;
    case "deselect":
      selected.clear();
      syncPicks();
      break;
    case "keep":
    case "queue":
    case "clearMark":
      await mark(
        picked().map(item),
        { keep: "kept", queue: "queued", clearMark: "" }[a],
      );
      break;
    case "oneKeep":
    case "oneQueue":
    case "oneClear":
      await mark(
        [focused],
        { oneKeep: "kept", oneQueue: "queued", oneClear: "" }[a],
      );
      break;
    case "reviewTrash":
      await confirmTrash();
      break;
    case "deleteSelected":
      await confirmTrash(true);
      break;
    case "openQueue":
      routeStudio(false);
      await go("queue");
      break;
    case "trashSelected":
    case "trash": {
      if (!modal.open || !pending.length || lib.demo) return;
      const count = pending.length;
      await SiftBrowser.remove(pending);
      pending = [];
      toast(plural(count) + " removed from Sift. Originals are unchanged.");
      break;
    }
    case "checks":
      checks(
        selected.size ? picked() : view === "history" ? lib.files : filtered(),
      );
      break;
    case "oneCheck":
      checks([byId.get(focused.id)]);
      break;
    case "editBrief":
      modal.close();
      $("#briefInput").focus();
      break;
    case "startChecks":
      await startChecks();
      break;
    case "cancel":
      await api("cancel", {});
      toast("Stopping after active requests finish.");
      break;
    case "dismiss":
      dismissed = status.job.id;
      statusBar();
      break;
    case "showScores":
      combined = [];
      question = status.job.questions[0];
      await go("scores");
      routeStudio(false);
      break;
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,[data-file]");
  if (!b || e.target.closest("input") || busy) return;
  const d = b.dataset;
  try {
    busy = true;
    if (d.action) await action(d.action);
    else if (d.view) await go(d.view);
    else if (d.folder) await go("folder", d.folder);
    else if (d.type) {
      type = type === d.type ? "" : d.type;
      page = 0;
      selected.clear();
      render();
    } else if (d.remove) {
      if (d.remove === "type") type = "";
      if (d.remove === "age") age = "";
      if (d.remove === "signal") signal = "";
      page = 0;
      selected.clear();
      render();
    } else if (d.sort) {
      dir = sort === d.sort ? -dir : d.sort === "name" ? 1 : -1;
      sort = d.sort;
      page = 0;
      renderFiles();
    } else if (d.key) keyDialog(d.key);
    else if (d.forget) {
      removing = d.forget;
      dialog(
        "Remove this folder from Sift?",
        `<p class="wrap">${h(removing)}</p><p>This removes the local index, decisions and history for this folder. Files on disk stay in place.</p>${foot("Remove folder", "forget", "danger")}`,
      );
    } else if (d.rank) {
      combined = [];
      question = d.rank;
      modal.close();
      await go("scores");
      routeStudio(false);
    } else if (d.open) await detail(d.open);
    else if (b.closest("[data-file]"))
      await detail(b.closest("[data-file]").dataset.file);
  } catch (err) {
    fail(err);
  } finally {
    busy = false;
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.matches("[data-select],[data-pick],#allPage,[data-pick-page]")) {
    const id = t.dataset.select || t.dataset.pick;
    const ids = id ? [id] : visibleBatch()[1].map((f) => f.id);
    for (const key of ids) {
      if (t.checked) selected.add(key);
      else selected.delete(key);
    }
    syncPicks();
  } else if (t.id === "question") {
    question = t.value;
    page = 0;
    selected.clear();
    renderFiles();
  } else if (t.id === "provider" || t.id === "evidence")
    updateBatch(t.id === "provider");
  else if (t.id === "pack") {
    $("#questions").value = (lib.presets[t.value] || []).join("\n");
    applyLocalCheck();
    $("#consent").checked = false;
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "search") {
    query = t.value;
    findPDFs();
    page = 0;
    selected.clear();
    renderFiles();
  }
  if (t.id === "threshold") {
    threshold = Number(t.value);
    $("#percent").textContent = threshold + "%";
    page = 0;
    selected.clear();
    renderFiles();
  }
  if (t.id === "questions") {
    $("#consent").checked = false;
    applyLocalCheck();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    (e.metaKey || e.ctrlKey) &&
    e.key.toLowerCase() === "k" &&
    !modal.open &&
    view !== "history"
  ) {
    e.preventDefault();
    if (inStudio()) openLocalSearch();
    else $("#search").focus();
  }
  if (e.key === "Escape" && !modal.open) {
    document.body.classList.remove("open");
    $("#shade").hidden = true;
  }
});
modal.addEventListener("close", () => {
  if (!modal.open) modal.replaceChildren();
});
let timer;
