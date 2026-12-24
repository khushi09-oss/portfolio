/* The page's motion, attached after React renders: the hero, the rail, the stickers and Mochi.
   Everything here is progressive: the prerendered page reads fine without it. */
import { TRACE } from "./art";

type Pt = { x: number; y: number };
// hold: stay here until scrolling moves Mochi on, instead of walking to the next waypoint.
type Waypoint = { at: () => Pt; arrive?: () => void; wait?: number; hold?: boolean };
type Hop = { t0: number; x0: number; y0: number; dur: number; h: number; quiet?: boolean };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const sine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const replay = (el: Element, cls: string) => {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
};

// Mochi outlives a page: it hops from where it was to the next page's perch.
let mX = 0, mY = 0, started = false;

export function startMotion(home: boolean, runIntro: boolean) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ac = new AbortController(), sig = { signal: ac.signal, passive: true };
  const timers = new Set<number>(), cleanups: (() => void)[] = [];
  let alive = true;
  const after = (f: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.delete(id); if (alive) f(); }, ms);
    timers.add(id);
    return id;
  };
  const frame = (f: FrameRequestCallback) => requestAnimationFrame((t) => { if (alive) f(t); });

  const mo = $("#mochi")!, moSvg = $<SVGSVGElement>("svg", mo)!, bub = $<HTMLButtonElement>("#bubble")!;
  const markChip = $("#markChip")!, mark = $("#mark")!;
  let heroP = 0;

  /* ---------- hero: the name shrinks into the corner, the projects rise, then settle into the rail ---------- */
  const rail = $("#rail"), ics = rail ? $$<HTMLButtonElement>(".ic", rail) : [];
  const tiles = $$(".tile"), nameEl = $("#heroName"), lede = $("#lede"), cue = $("#cue"), hero = $(".hero");
  function layout() {
    const H = innerHeight;
    if (home && hero && nameEl && lede && cue) {
      const W = innerWidth, r = hero.getBoundingClientRect();
      const p = reduceMotion ? 1 : clamp(-r.top / (r.height - H));
      heroP = p;
      const e1 = ease(clamp(p / 0.45)), e3 = ease(clamp((p - 0.72) / 0.28));
      nameEl.style.transform = "none";
      const n = nameEl.getBoundingClientRect(), mk = mark.getBoundingClientRect();
      const s = parseFloat(getComputedStyle(mark).fontSize) / parseFloat(getComputedStyle(nameEl).fontSize);
      const dx = mk.left + parseFloat(getComputedStyle(mark).paddingLeft) - n.left, dy = mk.top + mk.height / 2 - n.top - (n.height * s) / 2;
      nameEl.style.transform = `translate(${mix(0, dx, e1)}px, ${mix(0, dy, e1)}px) scale(${mix(1, s, e1)})`;
      const swap = reduceMotion ? 1 : clamp((e1 - 0.9) / 0.1);
      nameEl.style.opacity = String(1 - swap);
      markChip.style.opacity = String(swap);
      // On phones the lede sits lower, so the stickers above it have room.
      const narrow = W < 834, ledeTop = Math.max(narrow ? 176 : 110, H * 0.26);
      lede.style.top = (p < 0.3 ? n.bottom + Math.min(H * 0.05, 36) : ledeTop) + "px";
      lede.style.opacity = String(p < 0.3 ? clamp(1 - p * 5) : clamp((p - 0.38) * 5));
      cue.style.opacity = String(clamp(1 - p * 6));
      const cols = narrow ? 3 : 6, rows = 6 / cols, gap = narrow ? 10 : 16, g = nameEl.offsetLeft, ratio = narrow ? 1.3 : 0.66;
      const top0 = Math.max(H * 0.45, ledeTop + 90);
      // As wide as the row allows, but every row and its label must fit above the bottom edge.
      const tw = Math.min(210, (W - 2 * g - gap * (cols - 1)) / cols, (H - top0 - 24 - rows * (gap + 34)) / rows / ratio);
      const th = tw * ratio;
      tiles.forEach((t, i) => {
        t.style.width = tw + "px";
        t.style.height = th + "px";
        const c = i % cols, row = (i / cols) | 0, k = ease(clamp((p - 0.1 - i * 0.04) / 0.4));
        const x = g + c * (tw + gap), y = top0 + row * (th + gap + 26);
        let X = mix(g + c * 24, x, k), Y = mix(H + 40, y, k), S = mix(0.8, 1, k);
        const R = mix((i - 2.5) * 5, 0, k);
        if (ics[i]) {
          const d = ics[i].getBoundingClientRect(), s2 = d.height / th;
          X = mix(X, d.left + d.width / 2 - (tw * s2) / 2, e3);
          Y = mix(Y, d.top + d.height / 2 - (th * s2) / 2, e3);
          S = mix(S, s2, e3);
        }
        t.style.transform = `translate(${X}px, ${Y}px) rotate(${R}deg) scale(${S})`;
        t.style.opacity = String(clamp(k * 3) * (1 - clamp((p - 0.93) / 0.07)));
        $("span", t)!.style.opacity = String(1 - clamp(e3 * 3));
      });
      if (rail) {
        const on = p > 0.9;
        rail.classList.toggle("on", on);
        rail.inert = !on;
      }
    }
    $$("[data-p]").forEach((st) => {
      const b = st.getBoundingClientRect();
      st.style.setProperty("--p", String(reduceMotion ? 1 : ease(clamp((H - b.top) / (H * 0.85)))));
    });
    moUpdate();
  }
  let queued = false;
  const req = () => {
    if (queued) return;
    queued = true;
    frame(() => { queued = false; layout(); });
  };
  // Capture, so scrolling inside the About window moves Mochi too.
  addEventListener("scroll", req, { ...sig, capture: true });
  addEventListener("resize", req, sig);
  cleanups.push(() => {
    markChip.style.opacity = "";
    queued = false;
  });

  /* ---------- rail: magnifies along its own axis ---------- */
  if (rail && ics.length) {
    const shelf = $(".shelf", rail)!, wideMQ = matchMedia("(min-width: 834px)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion;
    let m: number | null = null, cur = ics.map(() => 1), raf = 0, last = 0;
    const railFrame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
      last = now;
      const v = wideMQ.matches, ax = v ? "Y" : "X", a = 1 - Math.exp(-dt / 0.07);
      const base = ics[0].offsetWidth, cs = getComputedStyle(rail), gap = parseFloat(cs.gap), r = rail.getBoundingClientRect();
      const start = v ? r.top + parseFloat(cs.paddingTop) : r.left + parseFloat(cs.paddingLeft), len = v ? r.height : r.width;
      let moving = false;
      ics.forEach((_, i) => {
        const c = start + i * (base + gap) + base / 2, d = m == null ? 1e9 : Math.abs(m - c);
        const t = 1 + 0.6 * Math.max(0, Math.cos(Math.min(Math.PI / 2, ((d / (base * 2.6)) * Math.PI) / 2)));
        cur[i] += (t - cur[i]) * a;
        if (Math.abs(t - cur[i]) > 0.002) moving = true;
      });
      const extra = cur.map((s) => base * (s - 1)), E = extra.reduce((x, y) => x + y, 0);
      let acc = 0;
      ics.forEach((ic, i) => {
        ic.style.transform = `translate${ax}(${acc + extra[i] / 2 - E / 2}px) scale(${cur[i]})`;
        acc += extra[i];
      });
      shelf.style.transform = `scale${ax}(${(len + E) / len})`;
      raf = moving ? frame(railFrame) : 0;
    };
    const kick = () => {
      if (!raf) { last = performance.now(); raf = frame(railFrame); }
    };
    if (fine) {
      rail.addEventListener("pointermove", (e) => {
        m = wideMQ.matches ? e.clientY : e.clientX;
        const h = (e.target as Element).closest(".ic");
        ics.forEach((ic) => ic.classList.toggle("hot", ic === h));
        kick();
      }, sig);
      rail.addEventListener("pointerleave", () => {
        m = null;
        ics.forEach((ic) => ic.classList.remove("hot"));
        kick();
      }, sig);
    }
    wideMQ.addEventListener("change", () => {
      ics.forEach((ic) => (ic.style.transform = ""));
      shelf.style.transform = "";
      cur = ics.map(() => 1);
    }, sig);
    const chObs = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) ics.forEach((ic) => ic.classList.toggle("cur", ic.dataset.id === e.target.id));
      }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    $$(".ch").forEach((c) => chObs.observe(c));
    cleanups.push(() => chObs.disconnect());
  }

  /* ---------- stickers: drag them anywhere ---------- */
  let zTop = 6;
  document.addEventListener("pointerdown", (e) => {
    const s = (e.target as Element).closest<HTMLElement>(".stk");
    if (!s) return;
    e.preventDefault();
    s.setPointerCapture(e.pointerId);
    const [tx = 0, ty = 0] = (s.style.translate || "0px 0px").split(" ").map(parseFloat);
    const ox = e.clientX - tx, oy = e.clientY - ty;
    s.classList.add("lift");
    s.style.zIndex = String(++zTop);
    const mv = (m: PointerEvent) => { s.style.translate = `${m.clientX - ox}px ${m.clientY - oy}px`; };
    const up = () => {
      s.classList.remove("lift");
      s.removeEventListener("pointermove", mv);
      s.removeEventListener("pointerup", up);
      s.removeEventListener("pointercancel", up);
    };
    s.addEventListener("pointermove", mv);
    s.addEventListener("pointerup", up);
    s.addEventListener("pointercancel", up);
  }, { signal: ac.signal });

  /* ---------- Mochi hosts the page: each section has a route, and scrolling away interrupts it ---------- */
  const main = $("main")!, footer = $("footer.say")!;
  const SECS: HTMLElement[] = home ? [hero!, ...$$(".ch"), footer] : [main, footer];
  let mKey: string | null = null, route: Waypoint[] = [], wi = 0, hop: Hop | null = null, moRaf = 0;
  let nextT = 0, lastY = scrollY, lookT = 0, speed = 0, bubAct: (() => void) | null = null;
  let orb: { t0: number; dur: number; rx: number; ry: number } | null = null, napping = false, parked = false;
  let fx: number[] = [];
  const later = (f: () => void, ms: number) => fx.push(after(f, ms));
  const PROPS = ["book", "can", "jug", "drip", "peek", "wave", "tap"];
  const fit = (x: number, y: number) => ({ x: clamp(x, 40, innerWidth - 40), y });
  // A perch counts when Mochi standing on it is clear of the nav and above the bottom edge.
  const inView = (p: Pt) => p.y > 124 && p.y < innerHeight - 12;
  // With nothing on screen to stand on, it waits in the bottom corner instead of over the text.
  const park = (): Pt => ({ x: innerWidth - 40, y: innerHeight - (innerWidth < 834 ? 86 : 16) });
  const on = (el: Element, { fx: ax = 0.5, fy = 0, dx = 0, dy = 3 } = {}) => () => {
    const r = el.getBoundingClientRect();
    return fit(r.left + r.width * ax + dx, r.top + r.height * fy + dy);
  };
  // The end of a heading's text, not of its box.
  const onText = (el: Element) => () => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rs = range.getClientRects(), r = rs[0] || el.getBoundingClientRect();
    // No room beside the line: sit on its last word instead of over the words.
    if (r.right + 46 > innerWidth - 36) return fit(r.right - 30, r.top + 4);
    return fit(r.right + 46, r.top + r.height * 0.15);
  };
  function current() {
    const c = innerHeight * 0.5;
    return SECS.find((sec) => { const r = sec.getBoundingClientRect(); return r.top <= c && r.bottom > c; }) || SECS[SECS.length - 1];
  }
  function say(text: string, act: () => void) { bub.textContent = text; bubAct = act; bub.classList.add("on"); }
  function hush() { bub.classList.remove("on"); bubAct = null; }
  function prop(cls: string, ms: number) { mo.classList.add(cls); later(() => mo.classList.remove(cls), ms); }
  function trace(sec: Element, st: Element, kind: keyof typeof TRACE) {
    if ($(".tr-" + kind, sec)) return;
    const r = st.getBoundingClientRect(), s = sec.getBoundingClientRect();
    const x = kind === "imprint" ? r.right + 30 : r.left + r.width / 2, y = kind === "imprint" ? r.top + r.height * 0.7 : r.bottom + 34;
    sec.insertAdjacentHTML("beforeend", `<div class="trace tr-${kind}" style="left:${x - s.left}px;top:${y - s.top}px;--r:${kind === "imprint" ? -14 : 8}deg" aria-hidden="true"><svg viewBox="0 0 100 100">${TRACE[kind]}</svg></div>`);
  }
  // One trick per project, done on its sticker.
  const TRICK: Record<string, { wait: number; run: (sec: Element, st: HTMLElement) => void }> = {
    "journal-corner": { wait: 1700, run: () => prop("book", 1600) },
    hapaxy: { wait: 1300, run: (sec, st) => {
      [0, 420].forEach((t) => later(() => { replay(mo, "tap"); replay(st, "squish"); }, t));
      later(() => trace(sec, st, "imprint"), 520);
    } },
    "tiny-town": { wait: 1900, run: (_, st) => { prop("can", 1700); later(() => st.classList.add("grown"), 900); } },
    "github-mcp": { wait: 1900, run: () => prop("jug", 1800) },
    galilearn: { wait: 2000, run: (_, st) => {
      if (reduceMotion) return replay(mo, "wave");
      const r = st.getBoundingClientRect();
      orb = { t0: performance.now(), dur: 1900, rx: r.width * 0.75, ry: r.height * 0.55 };
      moLater();
    } },
    inkfield: { wait: 1500, run: (sec, st) => { prop("drip", 1200); later(() => trace(sec, st, "splat"), 750); } },
  };
  // It plays with the screens: flips a phone through its shots, or peeks over a laptop and swaps its two screens.
  const swapImg = (a: HTMLImageElement, b: { src: string; srcset: string }) => {
    a.srcset = b.srcset;
    a.src = b.src;
    replay(a, "flash");
  };
  const imgOf = (a: HTMLImageElement) => ({ src: a.getAttribute("src")!, srcset: a.getAttribute("srcset") || "" });
  function flipShots(stg: Element) {
    const ph = ["c", "l", "r"].map((k) => $(".phone." + k, stg)!), was = ph.map((p) => imgOf($<HTMLImageElement>("img", p)!));
    ph.forEach((p, i) => {
      const next = was[(i + 1) % 3];
      swapImg($<HTMLImageElement>("img", p)!, next);
      $(".sb", p)?.style.setProperty("--shot", `url('${next.src}')`);
    });
  }
  function play(dev: HTMLElement) {
    replay(dev, "thump");
    if (dev.classList.contains("phone")) {
      const stg = dev.parentElement!;
      later(() => { replay(mo, "tap"); replay(dev, "thump"); flipShots(stg); stg.classList.add("push"); }, 600);
      later(() => { replay(mo, "tap"); replay(dev, "thump"); flipShots(stg); }, 1500);
      later(() => stg.classList.remove("push"), 2200);
    } else {
      mo.classList.add("peek");
      later(() => {
        replay(mo, "tap");
        replay(dev, "thump");
        const a = $<HTMLImageElement>(".lid img", dev)!, b = $<HTMLImageElement>(".inset img", dev.parentElement!)!;
        const ia = imgOf(a), ib = imgOf(b);
        swapImg(a, ib);
        swapImg(b, ia);
      }, 1100);
    }
  }
  function routeFor(sec: HTMLElement): Waypoint[] {
    if (sec === footer) {
      const btn = $("footer.say .btn")!, hi = () => say("say hi!", () => btn.click());
      const besideHead = onText($("footer.say h2")!);
      // It asks from beside the heading, where its bubble covers no text.
      return [{ at: besideHead, arrive: () => { replay(mo, "wave"); later(hi, 900); } }];
    }
    if (!home) {
      // A case study or a note: it walks down the page from heading to heading as you read.
      const heads = $$("main h1, main h2:not(.vh), main .next b").filter((h) => h.offsetParent);
      if (!heads.length) return [{ at: on(main), hold: true }];
      return heads.map((h, i) => ({ at: onText(h), arrive: i ? undefined : () => replay(mo, "wave"), hold: true }));
    }
    if (sec === hero) return heroP < 0.3 ? [{ at: on(nameEl!, { fx: 0.93, fy: 0.13, dy: 0 }) }] : [{ at: on(lede!, { fx: 0, dx: innerWidth < 834 ? 110 : 64, dy: 2 }) }];
    const st = $(".stk.main", sec)!, dev = $(".phone.c, .laptop.main", sec)!, how = $(".how", sec)!, tr = TRICK[sec.id];
    return [
      { at: on(st, { fy: 0.1 }), arrive: () => {
        const first = !st.classList.contains("placed");
        st.classList.add("placed");
        if (tr) later(() => tr.run(sec, st), first ? 300 : 0);
      }, wait: 300 + (tr?.wait ?? 0) },
      { at: on($(".lid", dev) || dev, { fx: 0.78 }), arrive: () => play(dev), wait: 2800 },
      // Just under the end of the button row, so its bubble lands in the row's empty end, not on the text above.
      { at: () => {
        const row = how.parentElement!.getBoundingClientRect(), last = how.parentElement!.lastElementChild!.getBoundingClientRect();
        return fit(Math.min(last.right + 56, innerWidth - 44), row.bottom + 58);
      }, arrive: () => say("peek inside?", () => how.click()) },
    ];
  }
  function go(i: number, now = performance.now()) {
    wi = i;
    clearTimeout(nextT);
    orb = null;
    moSvg.style.opacity = "";
    mo.classList.remove("peek");
    if (napping) { napping = false; mo.classList.remove("nap", "yawn"); }
    // Parked in the corner it does nothing; the waypoint's trick waits until its perch is on screen.
    parked = !inView(route[i].at());
    const a = target(i), d = Math.hypot(a.x - mX, a.y - mY);
    if (reduceMotion || d < 2) return parked ? undefined : arrive();
    hop = { t0: now, x0: mX, y0: mY, dur: 1000 * clamp(d / 1500, 0.36, 0.7) * (speed > 40 ? 0.65 : 1), h: 30 + Math.min(d * 0.22, 130), quiet: parked };
    moLater();
  }
  function arrive() {
    clearTimeout(nextT);
    const w = route[wi];
    w.arrive?.();
    if (!w.hold && wi + 1 < route.length) nextT = after(() => go(wi + 1), w.wait ?? 0);
  }
  const moLater = () => { if (!moRaf) moRaf = frame((t) => { moRaf = 0; moUpdate(t); }); };
  // Where waypoint i is now, or the parking corner when it has scrolled away.
  const target = (i: number) => { const a = route[i].at(); return inView(a) ? a : park(); };
  // The waypoint on screen nearest the middle; the first one when none is on screen.
  function closest() {
    let best = 0, bd = Infinity;
    route.forEach((w, i) => {
      const p = w.at(), d = Math.abs(p.y - innerHeight * 0.45);
      if (inView(p) && d < bd) { bd = d; best = i; }
    });
    return best;
  }
  function moUpdate(now = performance.now()) {
    if (!started) return;
    const sec = current(), key = sec === hero ? (heroP < 0.3 ? "name" : "lede") : sec === footer ? "foot" : sec.id || "page";
    if (key !== mKey) {
      mKey = key;
      hush();
      fx.forEach(clearTimeout);
      fx = [];
      mo.classList.remove(...PROPS);
      $$(".stage.push").forEach((s) => s.classList.remove("push"));
      route = routeFor(sec);
      // Start at the first perch on screen, in route order; a skipped sticker still goes on.
      const first = Math.max(0, route.findIndex((w) => inView(w.at())));
      if (first > 0) $(".stk.main", sec)?.classList.add("placed");
      go(first, now);
    } else if (!hop && !orb) {
      // Its perch scrolled away: hop to the nearest one still on screen, or park, rather than float over text.
      // When the perch comes back, it hops back to it.
      if (!inView(route[wi].at())) {
        const j = closest();
        if (j !== wi && inView(route[j].at())) go(j, now);
        else if (!parked) go(wi, now);
      } else if (parked) go(wi, now);
    }
    const a = target(wi);
    let x = a.x, y = a.y, sx = 1, sy = 1, tilt = 0;
    if (orb && !hop) {
      const t = (now - orb.t0) / orb.dur, th = t * 2 * Math.PI;
      if (t >= 1) { orb = null; moSvg.style.opacity = ""; }
      else {
        x += Math.sin(th) * orb.rx;
        y += (1 - Math.cos(th)) * orb.ry;
        tilt = Math.cos(th) * 14;
        sx = sy = 1 - 0.14 * clamp(-Math.cos(th));
        moSvg.style.opacity = String(1 - 0.5 * clamp(-Math.cos(th)));
        moLater();
      }
    }
    if (hop) {
      const t = clamp((now - hop.t0) / hop.dur), e = sine(t), st = Math.sin(Math.PI * t) * 0.16;
      x = mix(hop.x0, a.x, e);
      y = mix(hop.y0, a.y, e) - hop.h * 4 * t * (1 - t);
      sy = 1 + st;
      sx = 1 - st * 0.6;
      tilt = Math.sign(a.x - hop.x0) * 12 * Math.sin(Math.PI * t);
      if (t >= 1) {
        const q = hop.quiet;
        hop = null;
        tilt = 0;
        replay(mo, "land");
        if (!q) arrive();
      } else moLater();
    }
    mX = x;
    mY = y;
    mo.style.transform = `translate(${x - mo.offsetWidth / 2}px, ${y - mo.offsetHeight * 0.92}px)`;
    moSvg.style.scale = `${sx} ${sy}`;
    moSvg.style.rotate = `${tilt}deg`;
  }
  function moStart() {
    if (!alive) return;
    if (reduceMotion) $$(".stk.main").forEach((st) => st.classList.add("placed"));
    if (!started) {
      // The first time, it drops in from above its first perch.
      mX = routeFor(current())[0].at().x;
      mY = -90;
      started = true;
      mo.classList.add("in");
    }
    layout();
    wake();
  }
  addEventListener("scroll", () => {
    const d = scrollY - lastY;
    lastY = scrollY;
    speed = Math.abs(d);
    if (speed > 1) {
      mo.style.setProperty("--ly", (d > 0 ? 2.4 : -2.4) + "px");
      clearTimeout(lookT);
      lookT = after(() => { lookT = 0; mo.style.setProperty("--ly", "0px"); }, 380);
    }
  }, sig);
  addEventListener("pointermove", (e) => {
    const r = mo.getBoundingClientRect(), vx = e.clientX - (r.left + r.width / 2), vy = e.clientY - (r.top + r.height * 0.45), n = Math.hypot(vx, vy) || 1;
    mo.style.setProperty("--lx", ((vx / n) * 2.4).toFixed(2) + "px");
    if (!lookT) mo.style.setProperty("--ly", ((vy / n) * 2.4).toFixed(2) + "px");
  }, sig);
  mo.addEventListener("click", () => {
    if (bubAct) { const f = bubAct; hush(); return f(); }
    if (!reduceMotion) { hop = { t0: performance.now(), x0: mX, y0: mY, dur: 440, h: 36 }; moLater(); }
    replay(mo, "wave");
  }, { signal: ac.signal });

  /* ---------- idle: after a quiet spell it yawns and naps; any scroll, move or key wakes it ---------- */
  let idleT = 0, napBub: [string, () => void] | null = null;
  function nap() {
    if (!started || hop || orb || document.querySelector("dialog[open]")) { idleT = after(nap, 3000); return; }
    napping = true;
    if (bubAct) { napBub = [bub.textContent || "", bubAct]; hush(); }
    mo.classList.add("yawn");
    later(() => { if (napping) mo.classList.replace("yawn", "nap"); }, 900);
  }
  function wake() {
    clearTimeout(idleT);
    idleT = after(nap, 7000);
    if (!napping) return;
    napping = false;
    mo.classList.remove("nap", "yawn");
    if (napBub) { say(...napBub); napBub = null; }
    if (!reduceMotion && !hop) { hop = { t0: performance.now(), x0: mX, y0: mY, dur: 380, h: 26, quiet: true }; moLater(); }
  }
  (["scroll", "pointermove", "pointerdown", "keydown"] as const).forEach((ev) => addEventListener(ev, wake, sig));

  layout();
  document.fonts?.ready.then(() => { if (alive) layout(); });
  if (runIntro) intro(moStart, reduceMotion, after);
  else moStart();

  return () => {
    alive = false;
    ac.abort();
    timers.forEach(clearTimeout);
    cleanups.forEach((f) => f());
    hush();
    mo.classList.remove(...PROPS, "nap", "yawn");
    // Torn down mid-intro (a dev remount): put it back for the next start.
    const o = document.querySelector(".intro:not(.out)");
    if (o) { o.remove(); document.documentElement.classList.add("intro-wait"); }
    moSvg.style.opacity = "";
  };
}

/* The name intro: types the name, then gets out of the way. Shown once per visit. */
function intro(done: () => void, reduceMotion: boolean, after: (f: () => void, ms: number) => number) {
  const html = document.documentElement;
  const o = document.createElement("div");
  o.className = "intro";
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<p class="intro-name"><span></span><i></i></p><button class="intro-skip" tabindex="-1">Skip</button>`;
  document.body.append(o);
  html.classList.remove("intro-wait");
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    try { sessionStorage.setItem("intro-seen", "1"); } catch { /* The intro just shows again next time. */ }
    o.classList.add("out");
    done();
    window.setTimeout(() => o.remove(), reduceMotion ? 0 : 700);
  };
  o.querySelector("button")!.onclick = end;
  addEventListener("keydown", end, { once: true });
  const span = o.querySelector("span")!, name = "Khushi Sahni";
  if (reduceMotion) { span.textContent = name; after(end, 700); return; }
  let k = 0;
  (function type() {
    if (over) return;
    span.textContent = name.slice(0, ++k);
    if (k < name.length) after(type, name[k] === " " ? 150 : 70 + Math.random() * 50);
    else after(end, 650);
  })();
}
