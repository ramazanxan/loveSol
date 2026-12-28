(() => {
  /* ---------- config (from #i=... link made in admin.html) ---------- */
  const DEFAULTS = {
    to: "Соледад",
    from: "",
    intro: "Это для вас",
    message: "У меня есть к вам один вопрос…",
    question: "Приглашаю вас на свидание.\nВы согласны?",
    yesText: "Я очень рад, что вы согласились",
    date: "",
    timeMode: "fixed",           // fixed | her | later (the author writes the time himself)
    time: "19:00", timeFrom: "12:00", timeTo: "21:00",
    placeMode: "place",          // place | pickup | surprise | her
    placeOptions: "",            // her: suggestions, one per line
    allowComment: "yes",
    place: "", address: "", mapUrl: "",
    pickupText: "Я заберу вас",
    dress: "", note: "",
    tg: "", wa: "",
    bot: "", chat: ""            // Telegram bot token + chat id: notifications to the author
  };

  function decode(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    const bytes = Uint8Array.from(atob(str), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  // the plain address (no #i=... in it) shows this invitation; links from admin.html are not affected
  const MAIN = {
    intro: "Это для тебя жаным",
    question: "Приглашаю вас на свидание, покататься на лыжах.\nВы согласны?",
    yesText: "Я очень рад, что ты согласилась",
    date: "2027-01-08",
    timeMode: "later",
    placeMode: "surprise",
    dress: "Теплая одежда",
  };
  let cfg = { ...DEFAULTS, ...MAIN };
  const hashMatch = location.hash.match(/[#&]i=([^&]+)/);
  try { if (hashMatch) cfg = { ...DEFAULTS, ...decode(hashMatch[1]) }; }
  catch (e) { console.warn("bad invite link", e); }

  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  /* ---------- notifications to the author via his Telegram bot ---------- */
  const isPreview = new URLSearchParams(location.search).has("p");   // admin's live preview
  function notify(text) {
    if (!cfg.bot || !cfg.chat || isPreview) return Promise.resolve(false);
    return fetch(`https://api.telegram.org/bot${cfg.bot}/sendMessage`, {
      method: "POST",
      body: new URLSearchParams({ chat_id: cfg.chat, text }),
      keepalive: true,
    }).then(r => r.ok).catch(() => false);
  }
  try {
    if (hashMatch && !sessionStorage.getItem("seen")) {
      sessionStorage.setItem("seen", "1");
      notify("👀 Она открыла приглашение");
    }
  } catch {}

  $("introText").textContent = cfg.intro;
  // a longer line gets a smaller size, so the wax seal never covers it
  function fitIntro() {
    const el = $("introText"); if (!el) return;
    el.style.fontSize = "";
    let px = parseFloat(getComputedStyle(el).fontSize);
    while (px > 17 && el.offsetHeight > px * 1.5) el.style.fontSize = --px + "px";
  }
  fitIntro(); document.fonts?.ready.then(fitIntro); addEventListener("resize", fitIntro);
  $("hello").textContent = cfg.to ? `Моя любимая ${cfg.to}` : "Моя любимая";
  $("question").textContent = cfg.question;
  $("yaySub").textContent = cfg.yesText;
  $("sign").textContent = cfg.from ? `До встречи, ${cfg.from}` : "До встречи";

  /* ---------- rose / leaf / bud symbols (defined once, reused via <use>) ---------- */
  const ROSES = {
    pink:  ["#b02a5b", "#e2578a", "#ffc0d4"],
    blush: ["#cf7092", "#f2adc2", "#fff0f4"],
    cream: ["#cfae84", "#f3e2c8", "#fffdf8"],
    peach: ["#d06447", "#f39a7b", "#ffdccb"],
    rasp:  ["#7e1038", "#b81d52", "#f0648f"],
  };
  const ROSE_KEYS = Object.keys(ROSES);
  const DEFS = (function buildDefs() {
    let s = `<defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0a1e0f" flood-opacity=".35"/></filter>
      <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#78b872"/><stop offset="1" stop-color="#2d6838"/></linearGradient>
      <symbol id="leaf" viewBox="0 0 60 30"><path d="M2 15C15 1 42 1 58 15C42 29 15 29 2 15Z" fill="url(#lg)"/><path d="M5 15H54" stroke="#a8dca2" stroke-opacity=".55" stroke-width="1.2"/></symbol>`;
    for (const [k, [d, m, l]] of Object.entries(ROSES)) {
      s += `<linearGradient id="pg-${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${m}"/><stop offset="1" stop-color="${l}"/></linearGradient>
        <radialGradient id="cg-${k}"><stop offset="0" stop-color="${d}"/><stop offset="1" stop-color="${m}"/></radialGradient>
        <symbol id="rose-${k}" viewBox="0 0 100 100">`;
      for (let i = 0; i < 6; i++)
        s += `<ellipse cx="50" cy="27" rx="21" ry="23" fill="url(#pg-${k})" stroke="${m}" stroke-opacity=".5" stroke-width=".8" transform="rotate(${i * 60} 50 50)"/>`;
      for (let i = 0; i < 5; i++)
        s += `<ellipse cx="50" cy="35" rx="16" ry="17" fill="url(#pg-${k})" stroke="${d}" stroke-opacity=".35" stroke-width=".8" transform="rotate(${i * 72 + 30} 50 50)"/>`;
      s += `<circle cx="50" cy="50" r="16" fill="url(#cg-${k})"/>
        <path d="M50 50a2.5 2.5 0 1 1 5 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11.5 11.5 0 1 1-23 0" fill="none" stroke="${l}" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>
        </symbol>
        <symbol id="bud-${k}" viewBox="0 0 40 60">
          <path d="M20 58V34" stroke="#3f7a45" stroke-width="2.5"/>
          <path d="M20 4C30 10 32 26 20 34C8 26 10 10 20 4Z" fill="url(#cg-${k})"/>
          <path d="M20 34C12 30 8 22 10 15C14 24 18 28 20 34ZM20 34C28 30 32 22 30 15C26 24 22 28 20 34Z" fill="#3f7a45"/>
        </symbol>`;
    }
    return s + "</defs>";
  })();

  // one "branch" of spray roses: several small roses + buds + leaves
  function bushSVG() {
    const main = pick(ROSE_KEYS);
    const col = () => Math.random() < 0.8 ? main : pick(ROSE_KEYS);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-110 -110 220 220">${DEFS}<g filter="url(#sh)">`;
    const leaves = 5 + Math.floor(Math.random() * 3);
    for (let i = 0; i < leaves; i++) {
      const a = rnd(0, 360), d = rnd(30, 52);
      s += `<use xlink:href="#leaf" x="${d - 10}" y="-14" width="56" height="28" transform="rotate(${a.toFixed(1)})"/>`;
    }
    const buds = Math.floor(Math.random() * 3);
    for (let i = 0; i < buds; i++) {
      const a = rnd(0, 360), d = rnd(55, 70), r = a * Math.PI / 180;
      const x = Math.cos(r) * d, y = Math.sin(r) * d;
      s += `<use xlink:href="#bud-${col()}" x="${(x - 12).toFixed(1)}" y="${(y - 18).toFixed(1)}" width="24" height="36" transform="rotate(${(a + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    const n = 3 + Math.floor(Math.random() * 3);
    const roses = [];
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), d = i === 0 ? rnd(0, 10) : rnd(28, 46);
      roses.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, size: i === 0 ? rnd(72, 86) : rnd(52, 74) });
    }
    roses.sort((p, q) => p.size - q.size);
    for (const r of roses) {
      s += `<use xlink:href="#rose-${col()}" x="${(r.x - r.size / 2).toFixed(1)}" y="${(r.y - r.size / 2).toFixed(1)}" width="${r.size.toFixed(1)}" height="${r.size.toFixed(1)}" transform="rotate(${rnd(0, 360).toFixed(0)} ${r.x.toFixed(1)} ${r.y.toFixed(1)})"/>`;
    }
    return s + `</g></svg>`;
  }
  // a handful of bushes rendered once as images — moving <img>s is far cheaper on phones than live SVG
  const svgURL = svg => URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const BUSH_IMGS = Array.from({ length: 14 }, () => svgURL(bushSVG()));

  /* ---------- drawn falling things (no emoji) ---------- */
  const XMLNS = `xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"`;
  const PETAL_IMGS = Object.values(ROSES).map(([d, m, l]) => svgURL(
    `<svg ${XMLNS} viewBox="0 0 60 80"><defs><linearGradient id="p" x1="0" y1="0" x2=".3" y2="1">
      <stop offset="0" stop-color="${l}"/><stop offset=".7" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
      <path d="M30 78C8 60 2 34 12 14C18 4 26 2 30 8C34 2 42 4 48 14C58 34 52 60 30 78Z" fill="url(#p)"/>
      <path d="M30 72C25 56 23 36 28 16" stroke="${l}" stroke-opacity=".55" stroke-width="1.5" fill="none"/></svg>`));
  const HEART_IMGS = [["#ffb3cb", "#f0457f", "#a8103f"], ["#ffd0de", "#ff7aa2", "#d6336c"], ["#ff9a9a", "#e0303f", "#8e0c1e"]]
    .map(([l, m, d]) => svgURL(
    `<svg ${XMLNS} viewBox="0 0 100 90"><defs><radialGradient id="h" cx="35%" cy="30%" r="85%">
      <stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
      <path d="M50 86C20 64 2 46 2 26C2 12 13 2 27 2C37 2 45 8 50 16C55 8 63 2 73 2C87 2 98 12 98 26C98 46 80 64 50 86Z" fill="url(#h)"/>
      <ellipse cx="28" cy="24" rx="11" ry="6" fill="#fff" opacity=".5" transform="rotate(-35 28 24)"/></svg>`));
  const ROSE_IMGS = ROSE_KEYS.map(k => svgURL(`<svg ${XMLNS} viewBox="0 0 100 100">${DEFS}<use xlink:href="#rose-${k}" width="100" height="100"/></svg>`));

  const ICON = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const ICONS = {
    date: ICON('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    time: ICON('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    pin: ICON('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    car: ICON('<path d="M3 16v-3l2.2-5h13.6l2.2 5v3z"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>'),
    star: ICON('<path d="M12 3c.6 5 2 7 9 9-7 2-8.4 4-9 9-.6-5-2-7-9-9 7-2 8.4-4 9-9z"/>'),
    dress: ICON('<path d="M12 7a2 2 0 1 1 2-2M12 7v2L3 17h18l-9-8"/>'),
    note: ICON('<path d="M4 5h16v11H9l-5 4z"/>'),
  };

  /* ---------- Screen 1: wall of roses with a sealed letter ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wall = $("roses");
  const load = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
  const bushPics = Promise.all(BUSH_IMGS.map(load));
  let bushes = [], builtFor = "", opened = false, said = false;
  function buildWall() {
    const W = innerWidth, H = innerHeight;
    if (!W || !H || builtFor === W + "x" + H) return;
    builtFor = W + "x" + H;
    bushes.forEach(b => b.remove());
    bushes = [];
    const cell = Math.max(116, Math.min(W, H) / 3.1), step = cell * 0.62;
    // the deep layer is one flat picture, so gaps between the moving roses are never empty
    bushPics.then(pics => {
      if (builtFor !== W + "x" + H) return;
      const c = $("leafage"), g = c.getContext("2d");
      c.width = W; c.height = H;
      for (let y = 0; y < H + cell; y += step * 0.75) for (let x = 0; x < W + cell; x += step * 0.75) {
        const z = cell * rnd(0.8, 1.1);
        g.save(); g.translate(x, y); g.rotate(rnd(0, 6.28)); g.drawImage(pick(pics), -z / 2, -z / 2, z, z); g.restore();
      }
      g.fillStyle = "rgba(9,32,20,.58)"; g.fillRect(0, 0, W, H);
    });
    for (let y = -cell / 4; y < H + cell / 3; y += step) {
      for (let x = -cell / 4; x < W + cell / 3; x += step) {
        const el = document.createElement("div");
        el.className = "bush";
        const size = cell * rnd(0.9, 1.2);
        const px = x + rnd(-0.18, 0.18) * cell, py = y + rnd(-0.18, 0.18) * cell;
        el.style.cssText = `width:${size}px;height:${size}px;left:${px - size / 2}px;top:${py - size / 2}px;z-index:${Math.floor(Math.random() * 3)}`;
        const img = new Image();
        img.src = pick(BUSH_IMGS);
        img.alt = ""; img.draggable = false;
        img.style.setProperty("--rot", rnd(0, 360) + "deg");
        if (Math.random() < 0.35) {           // only some sway: enough to feel alive
          img.className = "sway";
          img.style.setProperty("--dur", rnd(4, 7) + "s");
          img.style.setProperty("--delay", -rnd(0, 6) + "s");
        }
        el.appendChild(img);
        el._cx = px; el._cy = py;
        wall.appendChild(el);
        bushes.push(el);
      }
    }
  }
  buildWall();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!opened) buildWall(); }, 150); });

  /* ---------- butterflies ---------- */
  const WINGS = [["#0f3fae", "#1f86ff", "#7fd0ff", "#0b1026"], ["#a3154d", "#ff5c93", "#ffc4d6", "#2a0716"], ["#b3570a", "#ffab2e", "#ffe49a", "#2b1204"], ["#4c22a8", "#9a6bff", "#dcc8ff", "#160a33"]]
    .map(([a, b, c, edge]) => svgURL(`<svg ${XMLNS} viewBox="0 0 256 256" width="256" height="256"><defs><radialGradient id="w" gradientUnits="userSpaceOnUse" cx="30" cy="124" r="215">
      <stop offset="0" stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></radialGradient>
      <path id="s" d="M4 128C30 60 130 4 226 10C262 20 240 100 190 132C226 150 206 226 160 240C120 252 60 210 4 134Z"/></defs>
      <use xlink:href="#s" fill="${edge}"/><use xlink:href="#s" fill="url(#w)" transform="translate(19 21) scale(.835)"/>
      <path d="M8 130Q116 74 212 40M8 130Q112 96 214 82M8 130Q90 116 180 122M8 130Q96 150 186 172M8 130Q84 170 158 214M8 130Q66 168 112 208" fill="none" stroke="${edge}" stroke-opacity=".5" stroke-width="3"/>
      <path d="M190 134C150 124 90 122 8 130" fill="none" stroke="${edge}" stroke-opacity=".75" stroke-width="5"/>
      <g fill="#fff">${[[224, 26, 5], [235, 50, 4.5], [229, 77, 4], [201, 168, 4], [193, 196, 4], [173, 220, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g></svg>`));
  const BODY = `<svg class="bb" viewBox="0 0 30 80"><path d="M14 22C11 12 6 6 2 4M16 22C19 12 24 6 28 4" stroke="#1c1220" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M15 18C20 20 19 32 18 44C17 58 16 68 15 76C14 68 13 58 12 44C11 32 10 20 15 18Z" fill="#2c1d2c"/></svg>`;

  const flies = (() => {
    const back = $("flies"), front = $("fliesFront"), list = [];
    const small = innerWidth < 700, count = small ? 7 : 10;
    let mode = "wall", since = 0, clock = 0, last = 0;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div"), size = (small ? rnd(38, 56) : rnd(52, 80)) * (i % 4 === 0 ? 1.2 : 1);
      el.className = "bf"; el.style.setProperty("--s", size + "px");
      el.innerHTML = `<div class="bw l"><img src="${WINGS[i % 4]}" alt=""></div><div class="bw r"><img src="${WINGS[i % 4]}" alt=""></div>${BODY}`;
      const flap = [...el.querySelectorAll("img")].map(m => m.animate(
        [{ transform: "perspective(420px) rotateY(6deg)" }, { transform: "perspective(420px) rotateY(76deg)" }],
        { duration: 150 + i * 9, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }));
      const b = { el, flap, size, i, ph: i / count * 6.283, dir: i % 3 ? 1 : -1, x: innerWidth * rnd(.1, .9), y: innerHeight * rnd(.1, .9), vx: 0, vy: 0, h: 0, k: 1, rest: null, slow: false };
      if (i > 3) el.style.display = "none";
      if (calm) flap.forEach(a => a.pause());
      back.appendChild(el); list.push(b);
    }
    function cardRect(W) {
      const r = $("card").getBoundingClientRect(), px = Math.min(70, (W - r.width) / 2 + 2), py = small ? 44 : 70;
      return { x: r.left - px, y: r.top - py, w: r.width + px * 2, h: r.height + py * 2 };
    }
    // around the ticket, peeking out from behind its edges
    function ticketRect(W, H) {
      const w = Math.min($("ticket").offsetWidth + (small ? 16 : 130), W - 20);
      return { x: (W - w) / 2, y: H * .05, w, h: H * .9 };
    }
    // where a butterfly wants to be right now
    function target(b, W, H) {
      const t = clock * (.34 + (b.i % 3) * .05) * b.dir + b.ph, n = Math.sin(clock * 1.7 + b.ph * 5), m = Math.cos(clock * 1.3 + b.ph * 3);
      if (b.rest) {
        const r = b.rest.el.getBoundingClientRect();
        return { x: r.left + r.width * b.rest.x, y: r.top + r.height * b.rest.y, k: .85, sit: true, turn: b.rest.turn };
      }
      if (mode === "wall") return { x: W * (.5 + .42 * Math.sin(t * 1.1 + b.i)), y: H * (.5 + .4 * Math.cos(t * .8 + b.i * 2)) + n * 18, k: 1 };
      // an ellipse around the whole question or the ticket; the near side is bigger
      const r = mode === "ask" ? cardRect(W) : ticketRect(W, H);
      const wob = .95 + .05 * m, rx = r.w * .5, ry = r.h * .5;
      // squarer than an ellipse: they follow the edge of the card and do not cover the words
      const sq = v => Math.sign(v) * Math.sqrt(Math.abs(v));
      return { x: r.x + r.w / 2 + sq(Math.cos(t)) * rx * wob, y: r.y + r.h / 2 + sq(Math.sin(t)) * ry * wob + n * 14, k: 1 + .16 * Math.sin(t) };
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt; since += dt;
      const W = innerWidth, H = innerHeight;
      for (const b of list) {
        if (b.el.style.display === "none") continue;
        const g = target(b, W, H), dx = g.x - b.x, dy = g.y - b.y, near = Math.hypot(dx, dy);
        const pull = g.sit ? 7 : since < 1.2 ? 1.4 : 3.2, drag = Math.exp(-dt * (g.sit ? 4.4 : 2.6));
        b.vx = (b.vx + dx * pull * dt) * drag; b.vy = (b.vy + dy * pull * dt) * drag;
        b.x += b.vx * dt; b.y += b.vy * dt; b.k += (g.k - b.k) * dt * 3;
        const landed = g.sit && near < 26;
        if (landed) { b.x += dx * Math.min(1, dt * 9); b.y += dy * Math.min(1, dt * 9); }
        if (landed !== b.slow) { b.slow = landed; b.flap.forEach(a => a.updatePlaybackRate(landed ? .16 : 1)); }
        const sp = Math.hypot(b.vx, b.vy), want = landed ? g.turn : sp > 12 ? Math.atan2(b.vx, -b.vy) : b.h;
        const d = Math.atan2(Math.sin(want - b.h), Math.cos(want - b.h)); b.h += d * Math.min(1, dt * 3.4);
        const bob = landed ? 0 : Math.sin(clock * 11 + b.ph) * 3.5;
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${(b.y + bob).toFixed(1)}px,0) rotate(${b.h.toFixed(3)}rad) scale(${b.k.toFixed(3)})`;
      }
    }
    requestAnimationFrame(frame);
    const sit = (b, el, x, y, turn) => { if (!b) return; front.appendChild(b.el); b.rest = { el, x, y, turn }; };
    const release = () => list.forEach(b => { if (b.rest) { b.rest = null; back.appendChild(b.el); } });
    return {
      ask(x, y) {            // they burst out of the opened letter
        mode = "ask"; since = 0; back.classList.add("over");
        setTimeout(() => back.classList.remove("over"), 2600);
        list.forEach((b, i) => {
          if (i > 3) { b.x = x; b.y = y; b.el.style.display = ""; }
          const a = i / count * 6.283; b.vx = Math.cos(a) * 420; b.vy = Math.sin(a) * 420 - 120;
        });
      },
      yes() { mode = "yes"; since = 0; release(); document.body.classList.add("yes"); list.forEach(b => { b.vx = rnd(-500, 500); b.vy = rnd(-500, 100); }); },
      gather(el) { sit(list[0], el, .06, .06, -.6); sit(list[1], el, .95, .1, .55); },
      ticket(el) { sit(list[0], el, .985, .02, .5); },
    };
  })();

  /* ---------- 3D scene: loaded separately, the page works without it ---------- */
  let scene = null, sceneState = "idle";
  const show3d = name => { sceneState = name; scene?.setState(name); };
  (() => {
    const s = document.createElement("script");
    s.src = "scene.js?v=3";
    s.onload = () => {
      try {
        scene = createInviteScene($("gl"), calm);
        scene.setState(sceneState);
        document.body.classList.add("gl-on");
      } catch (e) { console.warn("no WebGL", e); document.body.classList.add("no-gl"); }
    };
    s.onerror = () => document.body.classList.add("no-gl");
    document.head.appendChild(s);
  })();

  /* ---------- Screen 1 → 2: the letter opens, roses slowly drift away ---------- */
  function openRoses() {
    if (opened) return;
    opened = true;
    const r = $("letter").getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height * .4;
    wall.classList.add("open");
    const far = Math.hypot(innerWidth, innerHeight);
    setTimeout(() => {
      bushes.forEach(el => {
        const dx = el._cx - ox, dy = el._cy - oy, d = Math.hypot(dx, dy) || 1, dist = far * rnd(0.45, 0.8);
        el.classList.add("fly");
        el.style.transitionDelay = (d / far) * 1.1 + rnd(0, 0.3) + "s";
        requestAnimationFrame(() => requestAnimationFrame(() => {
          el.style.transform = `translate(${(dx / d) * dist}px, ${(dy / d) * dist - rnd(60, 160)}px) rotate(${rnd(-70, 70)}deg) scale(${rnd(0.6, 0.9)})`;
          el.style.opacity = 0;
        }));
      });
      petals(ox, oy, innerWidth < 700 ? 26 : 40);
      flies.ask(ox, oy);
    }, 700);
    setTimeout(() => show3d("ask"), 2200);
    setTimeout(() => { $("ask").classList.add("show"); typeMessage(); }, 3700);
    setTimeout(() => { wall.style.pointerEvents = "none"; }, 3700);
    setTimeout(() => wall.remove(), 7300);
  }
  wall.addEventListener("click", openRoses);
  wall.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openRoses(); } });

  function petals(ox, oy, n) {
    for (let i = 0; i < n; i++) {
      const p = new Image();
      p.src = pick(PETAL_IMGS); p.alt = "";
      p.className = "petal";
      p.style.width = rnd(12, 22) + "px";
      p.style.left = ox + "px"; p.style.top = oy + "px";
      p.style.setProperty("--t", rnd(3.5, 5.5) + "s");
      document.body.appendChild(p);
      const a = rnd(0, Math.PI * 2), d = rnd(120, Math.max(innerWidth, innerHeight) * 0.7);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + rnd(80, 240)}px) rotate3d(${rnd(0, 1).toFixed(2)}, 1, .3, ${rnd(360, 900).toFixed(0)}deg)`;
        p.style.opacity = 0;
      }));
      setTimeout(() => p.remove(), 6000);
    }
  }

  function typeMessage() {
    const text = cfg.message || "";
    const el = $("msg");
    let i = 0;
    const t = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(t);
    }, 42);
  }

  /* ---------- Screen 2: "No" hops right, left, up, down… ---------- */
  const noBtn = $("noBtn"), yesBtn = $("yesBtn");
  const DIRS = [[1, 0], [-1, 0], [-1, 0], [0, -1], [0, 1], [0, 1], [0, 1], [1, 0], [1, 0], [0, -1], [-1, 0], [0, 1]];
  const NO_TEXTS = ["Нет", "Нет", "Нет", "Не-а", "Мимо", "Нет", "Почти!", "Нет", "Хм…"];
  const TEASES = ["", "", "Кнопка «Нет» сегодня не работает", "", "Бабочки уже выбрали", "", "Она у нас стеснительная", "", "Может, просто «Да»?"];
  let dodges = 0, lastDodge = 0, pos = null, home = null, spacer = null;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  function dodge(e) {
    if (e && e.cancelable) { e.preventDefault(); e.stopPropagation(); }
    const now = performance.now();
    if (now - lastDodge < 170) return;
    lastDodge = now;
    const r = noBtn.getBoundingClientRect();
    if (!noBtn.classList.contains("runaway")) {
      spacer = document.createElement("span");
      spacer.style.cssText = `display:inline-block;width:${r.width}px;height:${r.height}px`;
      noBtn.after(spacer);
      // keep it out of the transformed card so position:fixed is relative to the screen
      document.body.appendChild(noBtn);
      noBtn.style.left = r.left + "px"; noBtn.style.top = r.top + "px";
      noBtn.classList.add("runaway");
      void noBtn.offsetWidth;
      pos = { x: r.left, y: r.top };
      home = { x: r.left, y: r.top };
    }
    // small hops that stay close to where the button started
    const [dx, dy] = DIRS[dodges % DIRS.length];
    const step = rnd(45, 75);
    const RADIUS = Math.min(110, innerWidth * 0.28);
    const pad = 12, maxX = innerWidth - r.width - pad, maxY = innerHeight - r.height - pad;
    const yr = yesBtn.getBoundingClientRect();
    const hitsYes = (x, y) => x < yr.right + 8 && x + r.width > yr.left - 8 && y < yr.bottom + 8 && y + r.height > yr.top - 8;
    const place = (x, y) => [
      clamp(clamp(x, home.x - RADIUS, home.x + RADIUS), pad, maxX),
      clamp(clamp(y, home.y - RADIUS, home.y + RADIUS), pad, maxY),
    ];
    // preferred direction first, then the opposite one, then sideways
    const tries = [[dx, dy], [-dx, -dy], [dy, dx], [-dy, -dx]].map(([a, b]) => place(pos.x + a * step, pos.y + b * step));
    const [x, y] = tries.find(([tx, ty]) => !hitsYes(tx, ty) && Math.hypot(tx - pos.x, ty - pos.y) > 20)
      || tries.find(([tx, ty]) => !hitsYes(tx, ty)) || tries[0];
    pos = { x, y };
    noBtn.style.left = x + "px"; noBtn.style.top = y + "px";
    dodges++;
    noBtn.textContent = NO_TEXTS[dodges % NO_TEXTS.length];
    const tz = TEASES[Math.min(dodges, TEASES.length - 1)];
    if (tz) $("tease").textContent = tz;
    yesBtn.style.setProperty("--grow", Math.min(1 + dodges * 0.03, 1.25));
    if (dodges === 3) flies.gather(yesBtn);   // бабочки садятся на «Да»
  }
  noBtn.addEventListener("mouseenter", dodge);
  noBtn.addEventListener("touchstart", dodge, { passive: false });
  noBtn.addEventListener("pointerdown", dodge);
  noBtn.addEventListener("click", dodge);
  noBtn.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") dodge(e); });
  document.addEventListener("mousemove", e => {
    if (!$("ask").classList.contains("show") || !noBtn.isConnected) return;
    const r = noBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < Math.max(r.width, r.height) * 0.7) dodge();
  });
  addEventListener("resize", () => {
    if (!pos) return;
    const r = noBtn.getBoundingClientRect();
    pos.x = clamp(pos.x, 12, innerWidth - r.width - 12);
    pos.y = clamp(pos.y, 12, innerHeight - r.height - 12);
    noBtn.style.left = pos.x + "px"; noBtn.style.top = pos.y + "px";
  });

  /* ---------- "Yes": sunset over the garden, fireworks, invitation ---------- */
  yesBtn.addEventListener("click", () => {
    if (said) return;
    said = true;
    noBtn.remove(); spacer?.remove();
    $("ask").classList.remove("show");
    show3d("yes");
    flies.yes();
    fireworks();
    const small = innerWidth < 700;
    rain(small ? 26 : 50);
    setTimeout(() => rain(small ? 16 : 34), 3000);
    buildInvite();
    setTimeout(() => $("invite").classList.add("show"), 1700);
    setTimeout(() => { $("invite").classList.add("card-in"); flies.ticket($("ticket")); show3d("invite"); }, 3400);
    notify(`💖 Она нажала «Да»!` + (dodges ? `\n(перед этим пыталась нажать «Нет» ${dodges} раз)` : ""));
  });

  /* fireworks on a canvas */
  const cv = $("fx"), ctx = cv.getContext("2d");
  const FW_COLORS = ["#ff4f8b", "#ffd166", "#ffffff", "#ff8fb3", "#c77dff", "#ff6b6b", "#ffe5ec", "#7bdff2"];
  let rockets = [], sparks = [], running = false, fwUntil = 0, nextLaunch = 0;
  function sizeCanvas() {
    const dpr = innerWidth < 700 ? 1 : Math.min(devicePixelRatio || 1, 1.5);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", sizeCanvas);
  function launch() {
    rockets.push({
      x: rnd(0.1, 0.9) * innerWidth, y: innerHeight + 10,
      vx: rnd(-1.2, 1.2), vy: -Math.sqrt(0.32 * innerHeight * rnd(0.74, 0.96)),   // bursts up in the sky, not over the flowers
      c: pick(FW_COLORS), heart: Math.random() < 0.25
    });
  }
  function explode(r) {
    const n = Math.round((r.heart ? 70 : rnd(60, 100)) * (innerWidth < 700 ? 0.6 : 1));
    const power = rnd(2.5, 4.5);
    for (let i = 0; i < n; i++) {
      let vx, vy;
      if (r.heart) {
        const t = (i / n) * Math.PI * 2;
        vx = 16 * Math.sin(t) ** 3 / 16 * power * 1.1;
        vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * power * 1.1;
      } else {
        const a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05), sp = power * rnd(0.4, 1);
        vx = Math.cos(a) * sp; vy = Math.sin(a) * sp;
      }
      sparks.push({ x: r.x, y: r.y, vx, vy, life: 1, decay: rnd(0.009, 0.018), c: Math.random() < 0.15 ? "#fff" : r.c, s: rnd(1.8, 3.2) });
    }
  }
  function frame(t) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,.2)";
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = "source-over";
    if (t < fwUntil && t > nextLaunch) {
      launch(); if (Math.random() < 0.4) launch();
      nextLaunch = t + (t < fwStart + 5000 ? rnd(220, 420) : rnd(1200, 2200));
    }
    rockets = rockets.filter(r => {
      r.x += r.vx; r.y += r.vy; r.vy += 0.16;
      ctx.fillStyle = r.c;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, 7); ctx.fill();
      if (r.vy > -1.5) { explode(r); return false; }
      return true;
    });
    sparks = sparks.filter(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) return false;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
      return true;
    });
    ctx.globalAlpha = 1;
    if (t < fwUntil || rockets.length || sparks.length) requestAnimationFrame(frame);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  let fwStart = 0;
  function fireworks() {
    if (calm) return;
    sizeCanvas();
    fwStart = performance.now();
    fwUntil = fwStart + 14000;
    nextLaunch = 0;
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  // tap on the sky → one more firework
  document.addEventListener("click", e => {
    if (!said || e.target.closest(".ticket")) return;
    rockets.push({ x: e.clientX, y: innerHeight + 10, vx: 0, vy: -Math.sqrt(2 * 0.16 * (innerHeight - e.clientY)), c: pick(FW_COLORS), heart: Math.random() < 0.4 });
    if (!running) { running = true; fwUntil = 0; requestAnimationFrame(frame); }
  });

  /* ---------- invitation ---------- */
  const pad2 = n => String(n).padStart(2, "0");
  let chosenTime = cfg.timeMode === "fixed" ? cfg.time : "";
  const timeKey = "invite-time-" + (hashMatch ? hashMatch[1].slice(-24) : "demo");
  if (cfg.timeMode === "her") chosenTime = store.get(timeKey) || "";
  const placeKey = timeKey.replace("time", "place"), wishKey = timeKey.replace("time", "wish");
  let chosenPlace = cfg.placeMode === "her" ? store.get(placeKey) || "" : "";
  const placeOpts = (cfg.placeOptions || "").split("\n").map(x => x.trim()).filter(Boolean);

  function eventDate() {
    if (!cfg.date || !chosenTime) return null;
    const [Y, M, D] = cfg.date.split("-").map(Number);
    const [h, m] = chosenTime.split(":").map(Number);
    return new Date(Y, M - 1, D, h || 0, m || 0);
  }
  function dateText() {
    if (!cfg.date) return "";
    const [Y, M, D] = cfg.date.split("-").map(Number);
    const ds = new Date(Y, M - 1, D).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
    return ds.charAt(0).toUpperCase() + ds.slice(1);
  }
  function timeSlots() {
    const toMin = s => { const [h, m] = (s || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
    let a = toMin(cfg.timeFrom), b = toMin(cfg.timeTo);
    if (b <= a) b = a + 180;
    const step = b - a <= 300 ? 30 : 60;
    const out = [];
    for (let t = a; t <= b; t += step) out.push(`${pad2(Math.floor(t / 60) % 24)}:${pad2(t % 60)}`);
    return out;
  }
  function placeText() {
    if (cfg.placeMode === "pickup") return cfg.pickupText || "Я заберу вас";
    if (cfg.placeMode === "surprise") return "Это сюрприз";
    if (cfg.placeMode === "her") return chosenPlace;
    return [cfg.place, cfg.address].filter(Boolean).join(", ");
  }

  function buildInvite() {
    const rows = [];
    if (cfg.date) rows.push([ICONS.date, "Дата", esc(dateText())]);

    if (cfg.timeMode === "her") {
      const chips = timeSlots().map(t => `<button class="chip${t === chosenTime ? " active" : ""}" data-t="${t}">${t}</button>`).join("");
      rows.push([ICONS.time, "Время", `Выберите, во сколько вам удобно:<div class="chips" id="chips">${chips}</div>
        <label class="other">или своё время <input type="time" id="customTime" value="${esc(chosenTime)}"></label>`]);
    } else if (cfg.timeMode === "later") {
      rows.push([ICONS.time, "Время", "Напишу вам в личные сообщения"]);
    } else if (cfg.time) {
      rows.push([ICONS.time, "Время", esc(cfg.time)]);
    }

    if (cfg.placeMode === "pickup") {
      rows.push([ICONS.car, "Место", esc(cfg.pickupText || "Я заберу вас")]);
    } else if (cfg.placeMode === "surprise") {
      rows.push([ICONS.star, "Место", "Это сюрприз"]);
    } else if (cfg.placeMode === "her") {
      const chips = placeOpts.map(o => `<button class="chip${o === chosenPlace ? " active" : ""}" data-p="${esc(o)}">${esc(o)}</button>`).join("");
      const custom = placeOpts.includes(chosenPlace) ? "" : chosenPlace;
      rows.push([ICONS.pin, "Место", `Куда бы вам хотелось?${chips ? `<div class="chips" id="placeChips">${chips}</div>` : ""}
        <input class="field" id="customPlace" maxlength="120" placeholder="${chips ? "или напишите своё" : "Напишите место"}" value="${esc(custom)}">`]);
    } else if (cfg.place || cfg.address) {
      const map = cfg.mapUrl || (cfg.address ? "https://yandex.ru/maps/?text=" + encodeURIComponent(cfg.address) : "");
      let v = esc(cfg.place || "");
      if (cfg.address) v += `${v ? "<br>" : ""}<a href="${esc(map)}" target="_blank" rel="noopener">${esc(cfg.address)}</a>`;
      else if (map) v += ` · <a href="${esc(map)}" target="_blank" rel="noopener">на карте</a>`;
      rows.push([ICONS.pin, "Место", v]);
    }
    if (cfg.dress) rows.push([ICONS.dress, "Дресс-код", esc(cfg.dress)]);
    if (cfg.note) rows.push([ICONS.note, "P.S.", esc(cfg.note).replace(/\n/g, "<br>")]);
    $("rows").innerHTML = rows.map(([i, l, v]) =>
      `<div class="row"><div class="ico">${i}</div><div><div class="lbl">${l}</div><div class="val">${v}</div></div></div>`).join("");

    if (cfg.timeMode === "her") {
      $("chips").addEventListener("click", e => {
        const b = e.target.closest(".chip"); if (!b) return;
        setTime(b.dataset.t);
      });
      $("customTime").addEventListener("change", e => setTime(e.target.value));
    }
    if (cfg.placeMode === "her") {
      $("placeChips")?.addEventListener("click", e => {
        const b = e.target.closest(".chip"); if (!b) return;
        $("customPlace").value = "";
        setPlace(b.dataset.p);
      });
      $("customPlace").addEventListener("input", e => setPlace(e.target.value.trim()));
    }
    if (cfg.allowComment === "yes") {
      $("wishBox").hidden = false;
      $("wish").value = store.get(wishKey) || "";
      $("wish").addEventListener("input", e => store.set(wishKey, e.target.value));
    }
    buildReply();
    refreshTime();
    setInterval(tick, 1000);
  }

  function setTime(t) {
    chosenTime = t;
    store.set(timeKey, t);
    document.querySelectorAll(".chip[data-t]").forEach(c => c.classList.toggle("active", c.dataset.t === t));
    const ct = $("customTime"); if (ct && ct.value !== t) ct.value = t;
    $("toast").textContent = "";
    refreshTime();
  }

  function setPlace(v) {
    chosenPlace = v;
    store.set(placeKey, v);
    document.querySelectorAll(".chip[data-p]").forEach(c => c.classList.toggle("active", c.dataset.p === v));
    $("toast").textContent = "";
    refreshTime();
  }

  function replyText() {
    const lines = ["Да, я согласна на свидание 🌹"];
    if (cfg.date) lines.push("📅 " + dateText());
    if (chosenTime) lines.push("⏰ " + chosenTime);
    if (cfg.placeMode === "pickup") lines.push("🚗 Жду, когда вы меня заберёте");
    else if (cfg.placeMode === "her" && chosenPlace) lines.push("📍 " + chosenPlace);
    else if (cfg.placeMode === "place" && (cfg.place || cfg.address)) lines.push("📍 " + placeText());
    const wish = cfg.allowComment === "yes" ? $("wish").value.trim() : "";
    if (wish) lines.push("💬 " + wish);
    return lines.join("\n");
  }

  function buildReply() {
    const box = $("reply");
    const tg = (cfg.tg || "").replace(/^@/, "").replace(/^https?:\/\/t\.me\//, "").trim();
    const wa = (cfg.wa || "").replace(/\D/g, "");
    const asks = cfg.timeMode === "her" || cfg.placeMode === "her" || cfg.allowComment === "yes";
    let html = "";
    if (cfg.bot && cfg.chat) html = `<button data-kind="bot">Отправить ответ</button>`;   // straight to the author
    else {
      if (tg) html += `<a class="tg" data-kind="tg" target="_blank" rel="noopener">Ответить в Telegram</a>`;
      if (wa) html += `<a class="wa" data-kind="wa" target="_blank" rel="noopener">Ответить в WhatsApp</a>`;
      if (!html && asks) html = `<button data-kind="share">Отправить ответ</button>`;
    }
    box.innerHTML = html;
    const nudge = (el, msg) => {
      $("toast").textContent = msg;
      if (!el) return;
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
    };
    box.addEventListener("click", async e => {
      const el = e.target.closest("[data-kind]"); if (!el) return;
      if (cfg.timeMode === "her" && !chosenTime) {
        e.preventDefault();
        return nudge($("chips"), "Сначала выберите время");
      }
      if (cfg.placeMode === "her" && !chosenPlace) {
        e.preventDefault();
        return nudge($("placeChips") || $("customPlace"), "Выберите или напишите место");
      }
      const text = encodeURIComponent(replyText());
      if (el.dataset.kind === "bot") {
        el.disabled = true;
        const ok = await notify("📨 Её ответ:\n" + replyText());
        el.disabled = false;
        $("toast").textContent = ok ? "Ответ отправлен. Если передумаете, поменяйте и отправьте ещё раз" : "Не получилось отправить, попробуйте ещё раз";
      }
      else if (el.dataset.kind === "tg") el.href = `https://t.me/${tg}?text=${text}`;
      else if (el.dataset.kind === "wa") el.href = `https://wa.me/${wa}?text=${text}`;
      else {
        try {
          if (navigator.share) await navigator.share({ text: replyText() });
          else { await navigator.clipboard.writeText(replyText()); $("toast").textContent = "Текст скопирован, отправьте его мне"; }
        } catch {}
      }
    });
  }

  function refreshTime() {
    const d = eventDate();
    const cal = $("calBtn");
    if (d) {
      const fmt = x => `${x.getFullYear()}${pad2(x.getMonth() + 1)}${pad2(x.getDate())}T${pad2(x.getHours())}${pad2(x.getMinutes())}00`;
      const end = new Date(d.getTime() + 3 * 3600e3);
      const q = new URLSearchParams({
        action: "TEMPLATE",
        text: "Свидание 🌹" + (cfg.from ? " с " + cfg.from : ""),
        dates: fmt(d) + "/" + fmt(end),
        location: placeText(),
        details: cfg.note || ""
      });
      cal.href = "https://calendar.google.com/calendar/render?" + q;
      cal.style.display = "";
    } else {
      cal.style.display = "none";
    }
    tick();
  }

  function tick() {
    const d = eventDate();
    const el = $("countdown");
    if (!d) { el.innerHTML = ""; return; }
    let ms = d - new Date();
    if (ms <= 0) { el.innerHTML = "<b>Уже сегодня!</b>"; return; }
    const days = Math.floor(ms / 864e5); ms %= 864e5;
    const h = Math.floor(ms / 36e5); ms %= 36e5;
    const m = Math.floor(ms / 6e4); const s = Math.floor(ms % 6e4 / 1e3);
    el.innerHTML = `До нашей встречи осталось<b>${days ? days + " д " : ""}${h} ч ${m} мин ${s} с</b>`;
  }

  /* ---------- falling flowers ---------- */
  // kind -> [images, class, width range, fall seconds, sway px, tilt deg]
  const KINDS = {
    petal:   [PETAL_IMGS, "flip",    [12, 22], [6, 10], [25, 60], 35],
    heart:   [HEART_IMGS, "soft",    [16, 30], [5, 8],  [15, 40], 18],
    rose:    [ROSE_IMGS,  "",        [22, 36], [5, 8],  [10, 30], 12],
  };
  const MIX = ["petal", "petal", "petal", "petal", "heart", "heart", "heart", "rose"];
  function rain(n, only) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const [imgs, cls, w, dur, amp, tilt] = KINDS[only || pick(MIX)];
      const f = document.createElement("div");
      f.className = "fall " + cls;
      f.style.left = rnd(-2, 98) + "vw";
      f.style.setProperty("--dur", rnd(...dur) + "s");
      f.style.setProperty("--delay", rnd(0, 3) + "s");
      f.style.setProperty("--amp", rnd(...amp) + "px");
      f.style.setProperty("--tilt", rnd(tilt * 0.5, tilt) + "deg");
      f.style.setProperty("--swd", rnd(1.6, 3.2) + "s");
      f.style.setProperty("--swdl", -rnd(0, 3) + "s");
      f.style.setProperty("--w", rnd(...w) + "px");
      f.style.setProperty("--spd", rnd(2.5, 6) + "s");
      f.style.setProperty("--ax", rnd(0.2, 1).toFixed(2));
      f.innerHTML = `<div class="sw"><img src="${pick(imgs)}" alt=""></div>`;
      document.body.appendChild(f);
      f.addEventListener("animationend", e => { if (e.target === f) f.remove(); });
    }
  }
  // a few petals drifting on the question screen
  setInterval(() => { if ($("ask").classList.contains("show")) rain(1, "petal"); }, 1600);
})();
