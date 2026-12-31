{
  const $ = (id) => document.getElementById(id);

  const MINUTES = 5; // length of the silence

  /* ---------- what each section says ---------- */
  const HAIL = '<span class="ar" lang="ar" dir="rtl">السلام عليك يا مريم</span>';
  const ABANA = '<span class="ar" lang="ar" dir="rtl">أبانا الذي في السماوات</span>';
  const decade = (n, title, text) => ({
    title: n + ". " + title,
    label: "Decade " + n + ": " + title,
    html: `<p>${text}</p><p class="do"><span>10 Hail Marys</span>${HAIL}</p>`,
  });
  const sections = [
    {
      title: "The cross",
      html: `<p>Sit quietly for ${MINUTES} minutes. Don’t say anything. Clear your mind and stay present, then:</p>
        <p class="do"><span>Our Father</span>${ABANA}</p>
        <div class="btns"><button type="button" id="go"></button><button type="button" id="reset">Reset</button></div>`,
    },
    {
      title: "Hail Mary",
      label: "First bead: Hail Mary",
      html: `<p class="do"><span>Pray one Hail Mary.</span>${HAIL}</p>`,
    },
    {
      title: "Jesus prayer",
      label: "Three small beads: Jesus prayer",
      html: `<p>“Lord Jesus Christ, have mercy on me.”</p><p class="do">Once on each bead</p>`,
    },
    decade(1, "My special one", "Bring your special one to mind and offer these ten prayers for them."),
    decade(
      2,
      "Those who hurt me, and strangers",
      "Think of people who mistreated you and people you don’t know. Let go of resentment and pray for their good.",
    ),
    decade(3, "My family", "Name each family member in your heart and place them in God’s care."),
    decade(
      4,
      "My loved ones",
      "Pray for your friends and the people you love, that God surrounds them with protection.",
    ),
    decade(
      5,
      "Myself",
      "Now pray for yourself. Ask for strength to do your best, and trust Him with the rest. Then stay still for a moment and give thanks.",
    ),
  ];
  const isDecade = (i) => i >= 3;

  /* ---------- pen: slightly wobbly, but the same on every load ---------- */
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const jit = (n) => (rnd() * 2 - 1) * n;
  const f = (n) => n.toFixed(2);
  function el(tag, attrs, parent) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  // smooth closed curve through points
  function closed(p) {
    const n = p.length;
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n],
        b = p[i],
        c = p[(i + 1) % n],
        e = p[(i + 2) % n];
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + "Z";
  }
  function bead(x, y, r, g) {
    const off = rnd() * 6.28,
      pts = [];
    for (let i = 0; i < 8; i++) {
      const a = off + (i * Math.PI) / 4,
        q = r + jit(0.38);
      pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]);
    }
    el("path", { d: closed(pts), class: "ink fill", "stroke-width": f(1.9 + jit(0.25)) }, g);
  }
  // cord wrapped round itself, on both sides of the big beads
  function knot(x, y, deg, g) {
    const k = el("g", { transform: `translate(${f(x)} ${f(y)}) rotate(${f(deg)})` }, g);
    el("rect", { x: -6.5, y: -3.6, width: 13, height: 7.2, rx: 3, class: "ink", style: "fill:var(--paper)", "stroke-width": 1.5 }, k);
    for (let i = -2; i <= 2; i++) {
      const u = i * 2.4 + jit(0.35);
      el("path", { d: `M${f(u + 0.9)} -3.7Q${f(u + 1.4)} 0 ${f(u - 0.9)} 3.7`, class: "ink", "stroke-width": 1.3 }, k);
    }
  }

  /* ---------- draw the rosary in a 400 x 600 space ---------- */
  const root = $("root");
  const CX = 200,
    CY = 180,
    R = 166,
    SMALL = 7.1,
    BIG = 10.8,
    START = (125 * Math.PI) / 180; // where the tail joins the ring
  const at = (a, r = R) => [CX + r * Math.cos(a), CY + r * Math.sin(a)];
  const deg = (a) => (a * 180) / Math.PI;

  const TAIL = "M105 316C104 348 72 346 63 376S72 424 61 457";
  el("circle", { cx: CX, cy: CY, r: R, class: "ink", "stroke-width": 2 }, root);
  const tail = el("path", { d: TAIL, class: "ink", "stroke-width": 2 }, root);
  const onTail = (l) => {
    const p = tail.getPointAtLength(l);
    return [p.x, p.y];
  };
  const tailKnot = (l, g) => {
    const [a, b] = onTail(l - 2),
      [c, d] = onTail(l + 2);
    knot(...onTail(l), deg(Math.atan2(d - b, c - a)), g);
  };

  const nodes = sections.map((s, i) => {
    const g = el("g", { class: "sec", role: "button", tabindex: 0, "aria-label": s.label || s.title }, root);
    g.addEventListener("click", (e) => {
      e.stopPropagation();
      select(i);
    });
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select(i);
      }
    });
    return g;
  });
  const anchors = []; // where the red line leaves each section

  // decades: one big bead, then ten small ones.
  // They run left to right along the bottom, then up and around (angles go down).
  const step = (Math.PI * 2) / 5;
  const gapBig = (BIG + 14 + SMALL) / R;
  const gapSmall = (step - 2 * gapBig) / 9;
  for (let d = 0; d < 5; d++) {
    const g = nodes[3 + d],
      a0 = START - d * step,
      first = a0 - gapBig,
      last = first - 9 * gapSmall;
    const [hx, hy] = at(a0 + 0.05),
      [ex, ey] = at(last - 0.05);
    el("path", { d: `M${f(hx)} ${f(hy)}A${R} ${R} 0 0 0 ${f(ex)} ${f(ey)}`, class: "hit", "stroke-width": 46 }, g);
    const kn = (BIG + 7.2) / R;
    knot(...at(a0 - kn), deg(a0 - kn) + 90, g);
    knot(...at(a0 + kn), deg(a0 + kn) + 90, g);
    for (let k = 0; k < 10; k++) bead(...at(first - k * gapSmall), SMALL, g);
    bead(...at(a0), BIG, g);
    anchors[3 + d] = at((first + last) / 2, R - SMALL - 3);
  }

  // tail: three small beads, then the first bead
  const L = tail.getTotalLength();
  const s0 = L - 31,
    small = [s0 - 32 - 29.6, s0 - 32 - 14.8, s0 - 32];
  tailKnot(18, root);
  const hitTail = small.map((l) => onTail(l).map(f).join(" "));
  {
    const [ax, ay] = onTail(small[0] - 7),
      [bx, by] = onTail(small[2] + 9);
    el("path", { d: `M${f(ax)} ${f(ay)}L${hitTail.join("L")}L${f(bx)} ${f(by)}`, class: "hit", "stroke-width": 54 }, nodes[2]);
    small.forEach((l) => bead(...onTail(l), SMALL, nodes[2]));
    const [mx, my] = onTail(small[1]);
    anchors[2] = [mx + SMALL + 4, my];
  }
  {
    const [x, y] = onTail(s0);
    el("path", { d: `M${f(x - 27)} ${f(y + 1)}h54`, class: "hit", "stroke-width": 42 }, nodes[1]);
    tailKnot(s0 - 18, nodes[1]);
    tailKnot(s0 + 18, nodes[1]);
    bead(x, y, BIG, nodes[1]);
    anchors[1] = [x + BIG + 4, y];
  }

  // cross, with a hatched ink side
  {
    const g = el("g", { transform: "translate(61 456) rotate(5)" }, nodes[0]);
    el("path", { d: "M-2 14V128", class: "hit", "stroke-width": 84 }, g);
    // cord loop: drawn first so the cross covers its ends
    el("path", { d: "M0 -2C-8 3 -7 13 -1 18M0 -2C8 2 8 12 1 18", class: "ink", "stroke-width": 1.8 }, g);
    const P = [
      [-9, 11], [9, 11], [9, 39], [33, 39], [33, 57], [9, 57],
      [9, 121], [-9, 121], [-9, 57], [-33, 57], [-33, 39], [-9, 39],
    ].map(([x, y]) => [x + jit(0.8), y + jit(0.8)]);
    const DX = 6.5,
      DY = 5;
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length];
      el(
        "path",
        {
          d: `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}l${DX} ${DY}L${f(a[0] + DX)} ${f(a[1] + DY)}Z`,
          class: "ink",
          style: "fill:var(--paper)",
          "stroke-width": 1.7,
        },
        g,
      );
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.9);
      let h = "";
      for (let k = 1; k < n; k++) {
        const t = k / n;
        h += `M${f(a[0] + (b[0] - a[0]) * t)} ${f(a[1] + (b[1] - a[1]) * t)}l${f(DX + jit(0.5))} ${f(DY + jit(0.5))}`;
      }
      el("path", { d: h, class: "ink", "stroke-width": 1.3 }, g);
    });
    let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length];
      d += `Q${f((a[0] + b[0]) / 2 + jit(0.7))} ${f((a[1] + b[1]) / 2 + jit(0.7))} ${f(b[0])} ${f(b[1])}`;
    });
    el("path", { d: d + "Z", class: "ink fill", "stroke-width": 2.1 }, g);
    anchors[0] = [61 + 39, 456 + 53];
  }

  /* ---------- layout: everything is placed to fit the screen ---------- */
  const stage = $("stage"),
    card = $("card"),
    key = $("key"),
    time = $("time"),
    line = $("line");
  const wide = matchMedia("(min-width: 1000px) and (min-height: 600px)");
  let cur = null;

  // largest text size at which the box fits
  function fit(box, w, ok) {
    box.style.width = w + "px";
    for (let size = 17; size >= 11; size -= 0.5) {
      box.style.fontSize = size + "px";
      if (ok(box.offsetHeight)) break;
    }
    return box.offsetHeight;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function layout() {
    const W = stage.clientWidth,
      H = stage.clientHeight;
    if (!W || !H) return;
    const side = W > H && H < 480; // phone held sideways: text goes beside the rosary
    const s = Math.min(W / 400, H / 600);
    const panel = Math.min(340, W - 400 * s - 48);
    const ox = side ? Math.max(8, (W - 400 * s - panel - 32) / 2) : (W - 400 * s) / 2;
    const oy = (H - 600 * s) / 2;
    root.setAttribute("transform", `translate(${ox} ${oy}) scale(${s})`);
    const px = ([x, y]) => [ox + x * s, oy + y * s];
    const mid = px([CX, CY]);
    const inner = (R - BIG - 3) * s;
    const place = (box, x, y) => {
      box.style.left = x + "px";
      box.style.top = y + "px";
    };
    const inRing = (box) => {
      const w = inner * 1.7;
      const h = fit(box, w, (h) => Math.hypot(w / 2, h / 2) <= inner + 9 * s);
      place(box, mid[0] - w / 2, mid[1] - h / 2);
    };
    const beside = (box, y) => {
      const x = ox + 400 * s + 24;
      const h = fit(box, panel, (h) => h <= H - 12);
      place(box, x, clamp(y - h / 2, 6, H - h - 6));
    };

    time.style.fontSize = 74 * s + "px";
    place(time, ...mid);

    const active = state !== "idle";
    const busy = isDecade(cur) && !side; // the card is using the middle
    time.hidden = !active || busy;
    $("mini").hidden = !active || !busy;
    key.hidden = wide.matches || cur !== null || (active && !side);
    if (!key.hidden) side ? beside(key, H / 2) : inRing(key);

    card.hidden = side && cur === null;
    line.style.display = card.hidden ? "none" : "";
    if (card.hidden) return;

    const a = px(anchors[cur === null ? 0 : cur]);
    if (side) beside(card, a[1]);
    else if (busy) inRing(card);
    else {
      const x = ox + 130 * s,
        top = oy + 366 * s,
        w = Math.min(W - 10 - x, 330);
      const h = fit(card, w, (h) => h <= H - 8 - top);
      place(card, x, clamp(a[1] - h / 2, top, H - 8 - h));
    }

    // red line from the section to the nearest edge of the card
    const l = card.offsetLeft,
      t = card.offsetTop,
      r = l + card.offsetWidth,
      b = t + card.offsetHeight;
    let x, y;
    if (a[0] < l || a[0] > r) {
      x = a[0] < l ? l : r;
      y = clamp(a[1], t + 16, b - 16);
    } else {
      x = clamp(a[0], l + 16, r - 16);
      y = a[1] < t ? t : b;
    }
    line.setAttribute(
      "d",
      `M${f(a[0])} ${f(a[1])}Q${f((a[0] + x) / 2 + (y - a[1]) * 0.05)} ${f((a[1] + y) / 2 - 2)} ${f(x)} ${f(y)}`,
    );
  }

  function select(i) {
    cur = i;
    if (i !== null && i !== 0 && state === "done") state = "idle";
    nodes.forEach((n, k) => {
      n.classList.toggle("on", k === i);
      n.setAttribute("aria-pressed", k === i);
    });
    card.classList.toggle("hint", i === null);
    card.innerHTML =
      i === null
        ? "<p>Start at the cross, or tap any bead to see its prayer.</p>"
        : `<h2>${sections[i].title}</h2>${sections[i].html}`;
    card.scrollTop = 0;
    if (i === 0) {
      $("go").onclick = toggle;
      $("reset").onclick = reset;
    }
    buttons();
    layout();
    line.classList.remove("draw");
    line.getBoundingClientRect();
    line.classList.add("draw");
  }
  stage.addEventListener("click", (e) => {
    if (e.target === stage || e.target === $("ros")) select(null);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") select(null);
    const n = sections.length;
    if (e.key === "ArrowRight") select(cur === null ? 0 : (cur + 1) % n);
    if (e.key === "ArrowLeft") select(cur === null ? n - 1 : (cur + n - 1) % n);
  });

  /* ---------- five keys, one at a time inside the ring ---------- */
  const keys = [...$("keys").children];
  let k = 0;
  function showKey() {
    key.innerHTML = `<small>Five keys to prayer</small><b>${k + 1}. ${keys[k].children[0].innerHTML}</b>${keys[k].children[1].outerHTML}<u>Next key</u>`;
  }
  key.onclick = () => {
    k = (k + 1) % keys.length;
    showKey();
    layout();
  };

  /* ---------- silence timer ---------- */
  const TOTAL = MINUTES * 60; // seconds
  let state = "idle", // idle, running, paused, done
    left = TOTAL,
    endAt = 0,
    tid = 0,
    lock = null;
  function digits() {
    const t = state === "done" ? "Amen" : Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    if (time.textContent !== t) time.textContent = $("mini").textContent = t;
  }
  function buttons() {
    if (cur !== 0) return;
    $("go").textContent = { idle: "Start", running: "Pause", paused: "Resume", done: "Start again" }[state];
    $("reset").hidden = state === "idle" || state === "done";
  }
  // keep the phone screen on during the silence
  async function awake(on) {
    try {
      if (lock) await lock.release();
      lock = null;
      if (on && navigator.wakeLock) {
        const l = await navigator.wakeLock.request("screen");
        if (state === "running") lock = l;
        else l.release();
      }
    } catch (e) {}
  }
  function set(next) {
    state = next;
    clearInterval(tid);
    if (state === "running") {
      endAt = Date.now() + left * 1000;
      tid = setInterval(tick, 250);
    }
    awake(state === "running");
    digits();
    buttons();
    layout();
  }
  function tick() {
    left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    digits();
    if (!left) {
      set("done");
      if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
    }
  }
  function toggle() {
    if (state === "running") {
      tick();
      if (state === "running") set("paused");
      return;
    }
    if (state !== "paused") left = TOTAL;
    set("running");
  }
  function reset() {
    left = TOTAL;
    set("idle");
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state === "running") awake(true);
  });

  showKey();
  digits();
  select(null);
  new ResizeObserver(layout).observe(stage);
  document.fonts.ready.then(layout);
}
