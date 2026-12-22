/* Christie Lee portfolio: renders pages from content/site.json and content/works.json.
   The disciplines below must match the "disciplines" options in .pages.yml. */

const DISCIPLINES = [
  { id: "graphic", word: "posters", cls: "w-graphic", name: "Graphic design",
    desc: "Posters, typography and layout, and photo compositing.",
    courses: "Conceptual Design, Basic Typography, Image Manipulation" },
  { id: "illustration", word: "illustrations", cls: "w-illustration", name: "Illustration",
    desc: "Digital illustration for characters, editorial pieces and posters.",
    courses: "Digital Illustration" },
  { id: "motion", word: "motion graphics", cls: "w-motion", name: "Motion and animation",
    desc: "Kinetic type, motion graphics and 2D animation.",
    courses: "Digital Typography, 2D Animation" },
  { id: "ui-web", word: "interfaces", cls: "w-ui", name: "UI and web",
    desc: "App redesigns and interactive websites, built with HTML and CSS basics and AI-assisted coding.",
    courses: "Interface Design, Interactive Web Design, Fundamentals of Web Page" },
  { id: "photo-video", word: "photos and films", cls: "w-photo", name: "Photo and video",
    desc: "Portrait and product photography, plus scripting, filming and editing short videos.",
    courses: "Basic Photography, Applied Photography, Multimedia Video and Audio" },
  { id: "3d-games", word: "3D worlds", cls: "w-3d", name: "3D and games",
    desc: "3D modeling from reference and small educational games.",
    courses: "3D Modeling, Instructional Design" },
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const src = (p = "") => /^(https?:)?\/\//.test(p) ? p : p.replace(/^\//, "");
const byId = id => DISCIPLINES.find(d => d.id === id);
const disciplineNames = w => (w.disciplines || []).map(id => byId(id)?.name).filter(Boolean).join(", ");

async function load(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load ${path}`);
  return res.json();
}

async function getData() {
  const [site, works] = await Promise.all([load("content/site.json"), load("content/works.json")]);
  return { site, works: (works || []).filter(w => w.published !== false) };
}

/* Year: accepts 2026, 042026, 04/2026, 2026-04 and shows "Apr 2026" */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtYear(v) {
  const s = String(v || "").trim();
  let m = s.match(/^(\d{1,2})[\/.\-\s]?(\d{4})$/) || null, mo, yr;
  if (m) { mo = +m[1]; yr = m[2]; }
  else if ((m = s.match(/^(\d{4})[\/.\-\s](\d{1,2})$/))) { yr = m[1]; mo = +m[2]; }
  return mo >= 1 && mo <= 12 ? `${MONTHS[mo - 1]} ${yr}` : s;
}

/* Video: a YouTube or Vimeo link, or an uploaded mp4 */
const ytId = (url = "") => (url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1];
const videoOf = w => w.video_file || w.video || "";
const coverOf = w => w.cover || (ytId(w.video) ? `https://i.ytimg.com/vi/${ytId(w.video)}/hqdefault.jpg` : "");

function card(w) {
  return `<a class="card" data-cursor="${videoOf(w) ? "Play" : "View"}" href="project.html?id=${encodeURIComponent(w.id)}">
    <div class="thumb"><img src="${esc(src(coverOf(w)))}" alt="" loading="lazy">${videoOf(w) ? `<span class="play"><i aria-hidden="true"></i>Video</span>` : ""}</div>
    <h3>${esc(w.title)}</h3>
    <p class="meta">${esc(disciplineNames(w))}${w.year ? `, ${esc(fmtYear(w.year))}` : ""}</p>
  </a>`;
}

function footer(site) {
  const el = document.querySelector("[data-footer]");
  if (el) el.innerHTML = `<span>&copy; ${new Date().getFullYear()} ${esc(site.name)}</span><span>Designed and built by ${esc(site.name)}. Ram icon from <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (CC BY 3.0)</span>`;
}

/* ---------- Home ---------- */
function wordMarkup(d) {
  if (d.cls === "w-motion") {
    return [...d.word].map((ch, i) => ch === " " ? " " : `<span class="ch" style="animation-delay:${i * 60}ms">${esc(ch)}</span>`).join("");
  }
  if (d.cls === "w-illustration") {
    return `${esc(d.word)}<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 26 C 60 6, 110 38, 170 20 S 290 4, 396 22"/></svg>`;
  }
  return esc(d.word);
}

function startTicker() {
  const slot = document.querySelector("[data-word]");
  if (!slot) return;
  let i = 0, timer = null, playing = !reduceMotion;

  const render = () => {
    const d = DISCIPLINES[i];
    slot.className = `word ${d.cls}`;
    slot.href = `work.html?d=${d.id}`;
    slot.innerHTML = wordMarkup(d);
    slot.setAttribute("aria-label", `${d.word}: see ${d.name} work`);
  };
  const next = () => {
    if (reduceMotion) { i = (i + 1) % DISCIPLINES.length; render(); return; }
    slot.classList.add("is-out");
    setTimeout(() => {
      i = (i + 1) % DISCIPLINES.length;
      render();
      slot.classList.add("is-in");
      requestAnimationFrame(() => requestAnimationFrame(() => slot.classList.remove("is-in")));
    }, 260);
  };
  const play = () => { clearInterval(timer); timer = setInterval(next, 2600); };

  render();
  if (playing) play();
  slot.addEventListener("mouseenter", () => playing && clearInterval(timer));
  slot.addEventListener("mouseleave", () => playing && play());
}

function renderHome({ site, works }) {
  document.querySelector("[data-intro]").textContent = site.intro || "";

  const counts = Object.fromEntries(DISCIPLINES.map(d => [d.id, works.filter(w => (w.disciplines || []).includes(d.id)).length]));
  document.querySelector("[data-disciplines]").innerHTML = DISCIPLINES.map(d => `
    <li class="discipline" data-id="${d.id}">
      <h3>${esc(d.name)}</h3>
      <p>${esc(d.desc)}<span class="courses">${esc(d.courses)}</span></p>
      ${(() => { const list = works.filter(w => (w.disciplines || []).includes(d.id)); /* up to 4 fit; with more, show 3 and a "+N more" tile */
        const shown = list.length > 4 ? list.slice(0, 3) : list, more = list.length - shown.length;
        return shown.length ? `<div class="strip"><div class="strip-in">${shown.map(w => `<a class="mini" data-cursor="View" href="project.html?id=${encodeURIComponent(w.id)}" tabindex="-1"><img src="${esc(src(coverOf(w)))}" alt="" loading="lazy"><span>${esc(w.title)}</span></a>`).join("")}${more ? `<a class="mini more" data-cursor="See all" href="work.html?d=${d.id}" tabindex="-1"><b>+${more}</b><span>more ${esc(d.name.toLowerCase())}</span></a>` : ""}</div></div>` : ""; })()}
      <span class="see">${counts[d.id] ? `<a data-cursor="See work" href="work.html?d=${d.id}">${counts[d.id]} ${counts[d.id] === 1 ? "project" : "projects"}</a>` : ""}</span>
    </li>`).join("");

  const featured = works.filter(w => w.featured).slice(0, 4);
  document.querySelector("[data-featured]").innerHTML = (featured.length ? featured : works.slice(0, 4)).map(card).join("");

  const photo = document.querySelector("[data-photo]");
  if (site.photo) { photo.src = src(site.photo); photo.alt = `Portrait of ${site.name}`; } else photo.remove();
  document.querySelector("[data-about]").innerHTML = (site.about || "").split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join("");
  document.querySelector("[data-tools]").textContent = site.tools || "";
  const resume = document.querySelector("[data-resume]");
  if (site.resume) resume.href = src(site.resume); else resume.remove();

  const mail = document.querySelector("[data-email]");
  const [user, domain] = (site.email || "").split("@");
  mail.innerHTML = domain ? `${esc(user)}<wbr><span class="at">@${esc(domain)}</span>` : esc(site.email || "");
  mail.href = `mailto:${site.email}`;
  const links = [["Behance", site.behance], ["LinkedIn", site.linkedin], ["Instagram", site.instagram], ["Xiaohongshu", site.xiaohongshu]]
    .filter(([, url]) => url);
  document.querySelector("[data-links]").innerHTML = links.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join("");

  startTicker();
}

/* ---------- Work ---------- */
function renderWork({ works }) {
  const grid = document.querySelector("[data-grid]");
  const filters = document.querySelector("[data-filters]");
  const params = new URLSearchParams(location.search);
  let active = byId(params.get("d")) ? params.get("d") : "all";

  const used = DISCIPLINES.filter(d => works.some(w => (w.disciplines || []).includes(d.id)) || d.id === active);
  filters.innerHTML = [`<button class="filter" data-f="all">All<span class="n">${works.length}</span></button>`]
    .concat(used.map(d => {
      const n = works.filter(w => (w.disciplines || []).includes(d.id)).length;
      return `<button class="filter" data-f="${d.id}">${esc(d.name)}<span class="n">${n}</span></button>`;
    })).join("");

  const draw = () => {
    filters.querySelectorAll(".filter").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === active)));
    const list = active === "all" ? works : works.filter(w => (w.disciplines || []).includes(active));
    grid.innerHTML = list.length ? list.map(card).join("")
      : `<p class="empty">No ${esc(byId(active)?.name.toLowerCase() || "")} projects yet. <a class="text-link" href="work.html">See all work</a></p>`;
    const url = new URL(location); active === "all" ? url.searchParams.delete("d") : url.searchParams.set("d", active);
    history.replaceState(null, "", url);
  };
  filters.addEventListener("click", e => {
    const b = e.target.closest(".filter"); if (!b) return;
    active = b.dataset.f; draw();
  });
  draw();
}

/* ---------- Project ---------- */
function videoEmbed(url, poster = "") {
  if (!url) return "";
  if (ytId(url)) return `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${ytId(url)}?rel=0" title="Project video" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
  let m = url.match(/vimeo\.com\/(\d+)/);
  if (m) return `<iframe class="video" src="https://player.vimeo.com/video/${m[1]}" title="Project video" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  if (/\.(mp4|webm|mov)$/i.test(url)) return `<video class="video" src="${esc(src(url))}"${poster ? ` poster="${esc(src(poster))}"` : ""} controls playsinline preload="metadata"></video>`;
  return `<p><a class="text-link" href="${esc(url)}" target="_blank" rel="noopener">Watch the video</a></p>`;
}

function renderProject({ works }) {
  const id = new URLSearchParams(location.search).get("id");
  const idx = works.findIndex(w => w.id === id);
  const main = document.querySelector("[data-project]");
  if (idx < 0) {
    main.innerHTML = `<div class="project-head"><h1>Project not found</h1><p class="summary">This project may have been renamed or unpublished. <a class="text-link" href="work.html">See all work</a></p></div>`;
    return;
  }
  const w = works[idx], next = works[(idx + 1) % works.length];
  document.title = `${w.title} | Christie Lee`;

  const facts = [["Year", fmtYear(w.year)], ["Course or client", w.course], ["My role", w.role], ["Tools", w.tools], ["Discipline", disciplineNames(w)]]
    .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
  const block = (title, body) => body ? `<section class="story"><h2>${title}</h2><div class="text">${body}</div></section>` : "";
  /* adds the missing space in "word.Next sentence" */
  const tidy = t => String(t || "").replace(/([a-z0-9)][.!?])(?=[A-Z])/g, "$1 ");
  const para = t => t ? `<p>${esc(tidy(t))}</p>` : "";
  const gallery = (w.process || []).filter(p => p.image).map(p =>
    `<figure><img src="${esc(src(p.image))}" alt="${esc(p.caption || "")}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("");
  const vid = videoOf(w);
  const result = [w.link ? `<p><a class="text-link" href="${esc(w.link)}" target="_blank" rel="noopener">Open the project</a></p>` : ""].join("");

  main.innerHTML = `
    <div class="project-head">
      <a class="back" href="work.html">All work</a>
      <h1>${esc(w.title)}</h1>
      <p class="summary">${esc(tidy(w.summary))}</p>
    </div>
    ${vid ? `<figure class="cover">${videoEmbed(vid, w.cover)}</figure>` : coverOf(w) ? `<figure class="cover"><img src="${esc(src(coverOf(w)))}" alt=""></figure>` : ""}
    <dl class="facts">${facts}</dl>
    ${block("The brief", para(w.challenge))}
    ${block("Process", gallery ? `<div class="gallery">${gallery}</div>` : "")}
    ${block("Result", result)}
    ${block("What I learned", para(w.reflection))}
    ${next && next !== w ? `<a class="next" data-cursor="Next" href="project.html?id=${encodeURIComponent(next.id)}"><small>Next project</small><span>${esc(next.title)}</span></a>` : ""}`;
  initLightbox(main);
}

/* Project gallery: click an image to see it large; arrow keys and Esc work */
function initLightbox(root) {
  const imgs = [...root.querySelectorAll(".gallery img")];
  if (!imgs.length) return;
  document.querySelector(".lightbox")?.remove();
  const box = document.createElement("div");
  box.className = "lightbox" + (imgs.length < 2 ? " single" : "");
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Image viewer");
  box.innerHTML = `<button class="lb-close" aria-label="Close">&times;</button><button class="lb-prev" aria-label="Previous image">&lsaquo;</button><img alt=""><button class="lb-next" aria-label="Next image">&rsaquo;</button><p class="lb-cap"></p>`;
  document.body.append(box);
  const big = box.querySelector("img"), cap = box.querySelector(".lb-cap");
  let i = 0, last = null;
  const show = n => {
    i = (n + imgs.length) % imgs.length;
    big.src = imgs[i].currentSrc || imgs[i].src; big.alt = imgs[i].alt;
    cap.textContent = [imgs[i].alt, imgs.length > 1 ? `${i + 1} / ${imgs.length}` : ""].filter(Boolean).join("  ·  ");
  };
  const open = n => { last = document.activeElement; show(n); box.classList.add("is-open"); document.documentElement.classList.add("lb-lock"); box.querySelector(".lb-close").focus(); };
  const close = () => { box.classList.remove("is-open"); document.documentElement.classList.remove("lb-lock"); last?.focus?.(); };
  imgs.forEach((im, n) => {
    im.tabIndex = 0; im.setAttribute("role", "button"); im.dataset.cursor = "Zoom";
    im.addEventListener("click", () => open(n));
    im.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(n); } });
  });
  box.addEventListener("click", e => { if (e.target === box || e.target.closest(".lb-close")) close(); });
  box.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  addEventListener("keydown", e => {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(i - 1);
    else if (e.key === "ArrowRight") show(i + 1);
  });
}

/* ================= Play layer ================= */
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const lerp = (a, b, t) => a + (b - a) * t;
const pointer = { x: -100, y: -100 };
addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

/* Custom cursor: pink dot + ring that follows with a little lag and changes over things */
function initCursor() {
  if (!finePointer) return;
  const dot = Object.assign(document.createElement("div"), { className: "cursor-dot" });
  const ring = Object.assign(document.createElement("div"), { className: "cursor-ring", innerHTML: "<span></span>" });
  document.body.append(dot, ring);
  document.documentElement.classList.add("has-cursor");
  const label = ring.firstChild;
  let rx = -100, ry = -100;

  addEventListener("pointermove", e => {
    document.documentElement.classList.add("cursor-on");
    const t = e.target.closest?.("[data-cursor], a, button");
    const kind = t?.dataset?.cursor || (t ? "link" : "");
    ring.classList.toggle("is-link", kind === "link");
    const text = kind && kind !== "link" ? kind : "";
    ring.classList.toggle("is-label", !!text);
    if (text) label.textContent = text;
  }, { passive: true });
  addEventListener("pointerdown", () => ring.classList.add("is-down"));
  addEventListener("pointerup", () => ring.classList.remove("is-down"));
  document.addEventListener("mouseleave", () => document.documentElement.classList.remove("cursor-on"));

  const tick = () => {
    rx = pointer.x; ry = pointer.y; /* ring sits exactly on the pointer */
    dot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(tick);
  };
  tick();
}

/* Hero: the letters of "Christie Lee makes" swell toward the pointer (variable font weight and width) */
function initLetters() {
  const lead = document.querySelector(".hero .lead");
  if (!lead || reduceMotion || !finePointer) return;
  const words = lead.textContent.split(" ");
  lead.setAttribute("aria-label", lead.textContent);
  lead.innerHTML = words.map(w => `<span style="white-space:nowrap" aria-hidden="true">${[...w].map(c => `<span class="ch-l">${esc(c)}</span>`).join("")}</span>`).join(" ");
  const chars = [...lead.querySelectorAll(".ch-l")].map(el => ({ el, v: 0 }));
  const tick = () => {
    for (const c of chars) {
      const r = c.el.getBoundingClientRect();
      const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
      const target = Math.max(0, 1 - d / 220);
      c.v = lerp(c.v, target, 0.15);
      if (Math.abs(c.v - target) > 0.001 || c.v > 0.001) {
        c.el.style.fontVariationSettings = `"wght" ${700 + 200 * c.v}, "wdth" ${100 + 22 * c.v}`;
        c.el.style.transform = `translateY(${-0.06 * c.v}em) rotate(${(c.v * 6) * (c.el.textContent.charCodeAt(0) % 2 ? 1 : -1)}deg)`;
        c.el.style.color = c.v > 0.55 ? "var(--pink)" : "";
      }
    }
    requestAnimationFrame(tick);
  };
  tick();
}

/* Mountain journey: hero parallax, ram that looks at you, setting moon, drifting ridges */
const RAM_LINES = [
  "Hi! I'm Christie's guide up the hill.",
  "Scroll down. The view gets better higher up.",
  "Christie designed and built every part of this site.",
  "Psst, open a project to see how it was made.",
  "Baa. That's hello in ram.",
  "I'll be waiting at the top, by the contact details.",
];
const SUMMIT_LINES = [
  "You made it to the top!",
  "Nice view, right? Christie would love to hear from you.",
  "Send Christie an email. I'll keep watch.",
  "Baa. That means see you soon.",
];
function initMountain() {
  const layers = [...document.querySelectorAll(".scene [data-depth]")];
  const rams = [...document.querySelectorAll("[data-ram]")];
  const ridges = [...document.querySelectorAll(".ridges")];
  const contact = document.getElementById("contact");
  const moon = document.querySelector(".peak-moon");
  let cx = 0, cy = 0, last = -1;

  rams.forEach(ram => ram.addEventListener("click", () => {
    if (!reduceMotion) { ram.classList.remove("hop"); void ram.getBoundingClientRect(); ram.classList.add("hop"); }
    const box = ram.closest(".hero, .wrap");
    let b = box.querySelector(":scope > .bubble");
    if (!b) { b = Object.assign(document.createElement("div"), { className: "bubble" }); b.setAttribute("aria-live", "polite"); box.append(b); }
    const lines = ram.closest("#contact") ? SUMMIT_LINES : RAM_LINES;
    let i; do { i = Math.floor(Math.random() * lines.length); } while (i === last && lines.length > 1);
    last = i; b.textContent = lines[i];
    const r = ram.getBoundingClientRect(), o = box.getBoundingClientRect();
    b.style.right = `${Math.max(8, o.right - r.left - r.width * 0.12)}px`;
    b.style.bottom = `${Math.max(8, o.bottom - (r.top + r.height * 0.45))}px`;
    b.classList.add("is-on");
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("is-on"), 3800);
  }));

  const tick = () => {
    const sy = scrollY;
    if (!reduceMotion) {
      const tx = (pointer.x / innerWidth - 0.5) * 2, ty = (pointer.y / innerHeight - 0.5) * 2;
      cx = lerp(cx, isFinite(tx) && finePointer ? tx : 0, 0.06); cy = lerp(cy, isFinite(ty) && finePointer ? ty : 0, 0.06);
      for (const m of layers) {
        const d = +m.dataset.depth || 1, isMoon = d < 0.5;
        m.style.transform = `translate(${(-cx * 10 * d).toFixed(1)}px, ${(-cy * 6 * d + (isMoon ? sy * 0.12 : 0)).toFixed(1)}px)`;
        if (isMoon) m.style.opacity = Math.max(0.2, 1 - sy / 1100).toFixed(2);
      }
      if (finePointer) for (const ram of rams) {
        const r = ram.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
        const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height / 2);
        const a = Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI * 0.18 * (dx < 0 ? 1 : -1);
        ram.style.rotate = `${Math.max(-9, Math.min(9, a)).toFixed(1)}deg`;
      }
      for (const el of ridges) {
        const top = el.getBoundingClientRect().top;
        if (top < -200 || top > innerHeight + 200) continue;
        el.style.setProperty("--rb", `${((top / innerHeight - 0.5) * 22).toFixed(1)}px`);
      }
    }
    if (contact && moon) {
      const p = Math.min(1, Math.max(0, 1 - contact.getBoundingClientRect().top / innerHeight));
      moon.style.setProperty("--moon", `${(reduceMotion ? 30 : p * 60).toFixed(1)}px`);
    }
    requestAnimationFrame(tick);
  };
  tick();
}

/* Cards tilt toward the pointer */
function initTilt() {
  if (!finePointer || reduceMotion) return;
  document.addEventListener("pointermove", e => {
    const card = e.target.closest?.(".card");
    document.querySelectorAll(".card.is-tilting").forEach(c => { if (c !== card) { c.classList.remove("is-tilting"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); } });
    if (!card) return;
    const r = card.querySelector(".thumb").getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.classList.add("is-tilting");
    card.style.setProperty("--ry", `${x * 8}deg`);
    card.style.setProperty("--rx", `${-y * 8}deg`);
  }, { passive: true });
}


/* Floating nav: highlight follows hover and the current section; hides on scroll down */
function initNav(page) {
  const header = document.querySelector(".site-header");
  const wrap = document.querySelector(".pill-links");
  if (!header || !wrap) return;
  const blob = wrap.querySelector(".blob");
  const links = [...wrap.querySelectorAll("a")];
  let current = page === "home" ? "" : "work";

  const moveTo = a => {
    links.forEach(l => l.classList.toggle("is-on", l === a));
    if (!a) { blob.style.opacity = 0; return; }
    blob.style.opacity = 1;
    blob.style.left = `${a.offsetLeft}px`;
    blob.style.width = `${a.offsetWidth}px`;
  };
  const rest = () => moveTo(links.find(l => l.dataset.key === current));
  links.forEach(a => {
    a.addEventListener("pointerenter", () => moveTo(a));
    a.addEventListener("focus", () => moveTo(a));
  });
  wrap.addEventListener("pointerleave", rest);
  wrap.addEventListener("focusout", rest);
  document.fonts?.ready.then(rest);
  rest();

  if (page === "home") {
    const ids = ["work", "about", "contact"];
    const spy = () => {
      let on = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) on = id;
      }
      if (on !== current) { current = on; if (!wrap.matches(":hover")) rest(); }
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
  }

  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    header.classList.toggle("is-hidden", y > lastY + 4 && y > 300);
    if (y < lastY - 4 || y < 300) header.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });
}

/* Home: each section has its own mint chocolate colour; the page blends between them as you scroll */
function initScrollTint() {
  if (document.body.dataset.page !== "home") return;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = c => `rgb(${c.map(Math.round).join(",")})`;
  const stops = [
    [".hero", "#F3FAF6"],        // mint white
    ["#what-i-do", "#E4F5EC"],   // pale mint
    ["#work", "#EFE3DA"],        // milk chocolate
    ["#about", "#D3F0E3"],       // mint
    ["#contact", "#F2E6DC"]      // cocoa cream
  ].map(([s, c]) => ({ el: document.querySelector(s), c: hex(c) })).filter(s => s.el);
  const mint = hex("#A9E2CC");
  const root = document.documentElement.style;
  let queued = false;
  const paint = () => {
    queued = false;
    const line = innerHeight * 0.6, band = innerHeight * 0.5;
    let col = stops[0].c;
    for (let j = 1; j < stops.length; j++) {
      const top = stops[j].el.getBoundingClientRect().top;
      col = mix(col, stops[j].c, Math.min(1, Math.max(0, (line - (top - band / 2)) / band)));
    }
    root.setProperty("--bg", rgb(col));
    root.setProperty("--ridge-back", rgb(mix(col, mint, 0.45)));
    root.setProperty("--ridge-mid", rgb(mix(col, mint, 0.2)));
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener("resize", paint);
  paint();
}

/* ---------- Boot ---------- */
(async () => {
  const page = document.body.dataset.page;
  try {
    const data = await getData();
    footer(data.site);
    initCursor();
    initNav(page);
    initTilt();
    if (page === "home") { renderHome(data); initLetters(); }
    initMountain();
    initScrollTint();
    if (page === "work") renderWork(data);
    if (page === "project") renderProject(data);
    // Arriving from another page with #about or #contact: jump there once the content has rendered
    if (location.hash) {
      const go = () => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant", block: "start" });
      requestAnimationFrame(go);
      document.fonts?.ready.then(go);
    }
  } catch (err) {
    console.error(err);
    const main = document.querySelector("main");
    if (main) main.insertAdjacentHTML("afterbegin", `<p class="wrap empty">The content didn't load. Refresh the page, or check that content/works.json is valid.</p>`);
  }
})();
