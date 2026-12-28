// The scroll-along builder: a little hard-hat character who builds each section as
// you scroll into it, and un-builds it in reverse on the way back up.
//
// Everything is a pure function of the scroll position (plus a short timed intro in
// the hero), drawn every frame onto a fixed overlay above the page. Each section is
// an "act" with a scroll range; between acts he flies to the next one on a jetpack.
// Only runs in builder mode (see hooks/useBuilderMode.js); sections render the
// matching markup and Builder.css holds the styles.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t) => t * t;
const span = (s, a, b) => clamp((s - a) / (b - a));
const bump = (t) => Math.sin(Math.PI * clamp(t));
const q = (sel, root = document) => root.querySelector(sel);

/* ------------------------------------------------------------------ overlay */

const GUY_SVG = `
<svg viewBox="0 0 60 90" aria-hidden="true">
  <g data-part="jet">
    <path class="builder-flame" d="M10 63 q4 16 4 22 q0 -6 4 -22 z" fill="#ff6b3d"/>
    <path d="M11.5 63 q2.5 9 2.5 13 q0 -4 2.5 -13 z" fill="#ffd166"/>
    <rect x="9" y="36" width="10" height="26" rx="4" fill="#9aa7a9" stroke="#34484c" stroke-width="1.5"/>
    <rect x="10.5" y="60" width="7" height="4" rx="1" fill="#34484c"/>
  </g>
  <g data-part="legB" style="transform-origin:30px 60px"><rect x="24" y="58" width="8" height="26" rx="4" fill="#1f3337"/><rect x="21" y="81" width="13" height="7" rx="3.5" fill="#0c1a1d"/></g>
  <g data-part="armB" style="transform-origin:24px 40px"><rect x="20" y="38" width="7" height="20" rx="3.5" fill="#127a6e"/><circle cx="23.5" cy="58" r="3.6" fill="#8a5a3c"/></g>
  <rect x="18" y="34" width="24" height="29" rx="9" fill="#19c2ae"/>
  <path d="M19 40 q0-6 7-6 v29 h-3 q-4 0 -4-4z" fill="#ff6b3d"/>
  <path d="M41 40 q0-6 -7-6 v29 h3 q4 0 4-4z" fill="#ff6b3d"/>
  <rect x="18.5" y="50" width="8" height="3" fill="#ffd166"/><rect x="33.5" y="50" width="8" height="3" fill="#ffd166"/>
  <g data-part="legF" style="transform-origin:30px 60px"><rect x="28" y="58" width="8" height="26" rx="4" fill="#243b40"/><rect x="27" y="81" width="13" height="7" rx="3.5" fill="#0c1a1d"/></g>
  <rect x="27" y="28" width="6" height="7" fill="#7a4e33"/>
  <circle cx="30" cy="20" r="11" fill="#8a5a3c"/>
  <path d="M19.5 18 q1-9 10.5-9.5 q9.5 .5 10.5 9.5 q-3-3 -10.5-3.5 q-7.5 .5 -10.5 3.5z" fill="#1a1412"/>
  <circle cx="34.5" cy="20.5" r="1.4" fill="#1a1412"/><circle cx="28" cy="20.5" r="1.4" fill="#1a1412"/>
  <path d="M29 25.5 q3.5 2.6 7 0" stroke="#1a1412" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M18 14 q0-11 12-11.5 q12 .5 12 11.5z" fill="#ffd166"/>
  <rect x="16" y="12.5" width="28" height="4" rx="2" fill="#f0b93a"/>
  <rect x="28.5" y="3" width="3" height="10" rx="1.5" fill="#f0b93a"/>
  <path class="builder-sweat" d="M45 10 q2.5 4 0 6 q-2.5 -2 0 -6z" fill="#6cc4ff"/>
  <path class="builder-sweat" d="M14 12 q2 3.5 0 5 q-2 -1.5 0 -5z" fill="#6cc4ff"/>
  <g data-part="armF" style="transform-origin:36px 40px">
    <rect x="33" y="38" width="7" height="20" rx="3.5" fill="#19c2ae"/>
    <circle cx="36.5" cy="58" r="3.6" fill="#8a5a3c"/>
    <g data-part="hammer">
      <rect x="35" y="50" width="3.4" height="22" rx="1.7" fill="#9c6b3f" transform="rotate(-90 36.7 58)"/>
      <rect x="48" y="51" width="7" height="14" rx="2" fill="#5d6d70"/>
    </g>
    <g data-part="torch">
      <rect x="34" y="57" width="5" height="11" rx="1.5" fill="#34484c"/>
      <rect x="32.8" y="66" width="7.4" height="4" rx="1.5" fill="#ffd166" stroke="#34484c" stroke-width="1"/>
    </g>
  </g>
</svg>`;

const OVERLAY_HTML = `
<svg class="builder-props">
  <defs>
    <linearGradient id="builder-beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd166" stop-opacity=".04"/>
    </linearGradient>
  </defs>
  <polygon data-prop="cone" fill="url(#builder-beam)"/>
  <path data-prop="cable" stroke="var(--builder-cable)" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g data-prop="plug"><rect x="-10" y="-7" width="16" height="14" rx="4" fill="#1d2b2e"/><rect x="6" y="-5" width="7" height="2.6" fill="#9aa7a9"/><rect x="6" y="2.4" width="7" height="2.6" fill="#9aa7a9"/></g>
  <g data-prop="roller">
    <path data-prop="rollerHandle" stroke="#5d6d70" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect data-prop="rollerBody" width="20" rx="10" fill="#ffd166" stroke="#1d2b2e" stroke-width="2"/>
  </g>
</svg>
<div class="builder-guy">${GUY_SVG}</div>
<div class="builder-bubble"></div>
<div class="builder-fx"></div><div class="builder-fx"></div>`;

/* ------------------------------------------------------------------ engine */

// lite: phones, tablets and small windows. A smaller builder who hops between a few
// spots (no pinned scenes, no layout changes) instead of the full desktop scenes.
export function startBuilder({ lite = false } = {}) {
  const html = document.documentElement;
  const S = lite ? 0.56 : 1; // his size
  const overlay = document.createElement("div");
  overlay.className = lite ? "builder-overlay builder-overlay--lite" : "builder-overlay";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = OVERLAY_HTML;
  document.body.append(overlay);

  const guy = q(".builder-guy", overlay);
  const part = (name) => q(`[data-part="${name}"]`, overlay);
  const G = {
    legF: part("legF"),
    legB: part("legB"),
    armF: part("armF"),
    armB: part("armB"),
    jet: part("jet"),
    hammer: part("hammer"),
    torch: part("torch"),
  };
  const prop = (name) => q(`[data-prop="${name}"]`, overlay);
  const cone = prop("cone"),
    cable = prop("cable"),
    plug = prop("plug");
  const roller = prop("roller"),
    rollerBody = prop("rollerBody"),
    rollerHandle = prop("rollerHandle");
  const bubble = q(".builder-bubble", overlay);
  const fxEls = [...overlay.querySelectorAll(".builder-fx")];
  const cleanups = [];

  // one getBoundingClientRect per element per frame
  let rects = new Map();
  const rect = (el) => {
    let r = rects.get(el);
    if (!r) rects.set(el, (r = el.getBoundingClientRect()));
    return r;
  };
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
  const navH = () => parseFloat(getComputedStyle(html).getPropertyValue("--nav-h")) || 76;

  /* ---------- the character ---------- */
  const pose = (o = {}) => ({
    x: 0,
    y: 0,
    face: 1,
    legF: 0,
    legB: 0,
    armF: -20,
    armB: 0,
    tuck: 0,
    lean: 0,
    jet: 0,
    tool: "none",
    say: null,
    fx: [],
    ...o,
  });
  // the drawing is a 60×90 viewBox shown at 76×114 (× S), feet at (38, 114)
  const shoulder = (P) => ({ x: P.x + 7.6 * S * P.face, y: P.y + (P.tuck * 7 - 63.3) * S });
  const handAt = (P, ang = P.armF, ext = 0) => {
    const s = shoulder(P),
      r = (ang * Math.PI) / 180,
      len = 22.8 * S + ext;
    return { x: s.x - P.face * Math.sin(r) * len, y: s.y + Math.cos(r) * len };
  };
  const aim = (P, t) => {
    const s = shoulder(P);
    return (Math.atan2(-(t.x - s.x) * P.face, t.y - s.y) * 180) / Math.PI;
  };
  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

  let hiddenByForm = false;
  // typing in the contact form, with the form on screen (he could be in the contact
  // scene, the footer scene or flying between them)
  const away = () => {
    if (!hiddenByForm) return false;
    const r = rect(q(".contact__form"));
    return r.bottom > 0 && r.top < window.innerHeight;
  };
  function drawGuy(P) {
    guy.classList.toggle("is-away", away());
    guy.style.transform = `translate(${P.x - 38 * S}px, ${P.y + (P.tuck * 7 - 114) * S}px) rotate(${P.lean}deg) scaleX(${P.face})`;
    G.legF.style.transform = `rotate(${P.legF}deg)`;
    G.legB.style.transform = `rotate(${P.legB}deg)`;
    G.armF.style.transform = `rotate(${P.armF}deg)`;
    G.armB.style.transform = `rotate(${P.armB}deg)`;
    G.jet.style.opacity = P.jet;
    G.hammer.style.display = P.tool === "hammer" ? "" : "none";
    G.torch.style.display = P.tool === "torch" ? "" : "none";
  }
  function drawSay(P) {
    const s = P.say;
    if (!s || s.o <= 0 || away()) {
      bubble.style.opacity = 0;
      return;
    }
    if (bubble.textContent !== s.text) bubble.textContent = s.text;
    const left = s.side === "left";
    bubble.classList.toggle("to-left", left);
    bubble.classList.toggle("to-right", !left);
    bubble.classList.toggle("is-wrap", s.side === "beside");
    const w = bubble.offsetWidth,
      h = bubble.offsetHeight;
    let bx = (left ? P.x + 6 - w : P.x - 6) + (s.dx || 0),
      by = P.y - 122 * S - h;
    if (s.side === "beside") {
      bx = P.x + 34 * S;
      by = P.y - 96 * S;
    }
    bubble.style.opacity = s.o;
    bubble.style.transform = `translate(${bx}px, ${by}px) scale(${0.7 + 0.3 * ease(s.o)})`;
  }
  function drawFx(list) {
    fxEls.forEach((el, i) => {
      const f = list[i];
      if (!f) {
        el.style.opacity = 0;
        return;
      }
      if (el.textContent !== f.text) el.textContent = f.text;
      el.style.fontSize = `${(f.size || 22) * (lite ? 0.72 : 1)}px`;
      el.style.color = f.color || "";
      el.style.opacity = f.o ?? 1;
      el.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${f.rot ?? -6}deg)`;
    });
  }

  /* ================= HERO: paints the highlight ================= */
  const Hero = (() => {
    const mark = q(".hero__mark");
    if (!mark) return null;
    const started = performance.now() + 900; // after the headline has faded in
    let done = window.scrollY > 8;
    const INTRO = 2600;
    return {
      name: "hero",
      range: [0, 6],
      measure() {},
      update(p, active, now) {
        if (window.scrollY > 8) done = true;
        const it = done ? 1 : clamp((now - started) / INTRO);
        const r = rect(mark);
        const band = { l: r.left, r: r.right, t: r.top, b: r.bottom };
        const push = ease(span(it, 0.24, 0.84));
        const rollerX = lerp(band.l + 10, band.r - 10, push);
        if (lite) return heroLite(it, band, push, now);
        const painted = it >= 0.84 ? 1 : push > 0 ? (rollerX - band.l) / (band.r - band.l) : 0;
        mark.style.setProperty("--paint", painted.toFixed(4));

        const P = pose({ x: band.l - 34, y: band.b });
        if (it < 0.2) {
          P.y = lerp(-160, band.b, easeIn(span(it, 0.02, 0.2)));
          P.armF = -160;
          P.armB = 160;
          P.tuck = it < 0.2 ? 0.5 : 0;
          P.legF = -20;
          P.legB = 15;
        } else if (it < 0.24) {
          P.armF = lerp(-20, -82, span(it, 0.2, 0.24));
          P.armB = P.armF + 10;
        } else if (it < 0.84) {
          P.x = rollerX - 40;
          const sw = Math.sin(P.x / 8);
          P.legF = sw * 28;
          P.legB = -sw * 28;
          P.armF = -82;
          P.armB = -74;
        } else {
          const t = ease(span(it, 0.86, 0.95));
          P.x = lerp(band.r - 48, band.r + 40, t);
          const sw = t > 0 && t < 1 ? Math.sin(P.x / 8) : 0;
          P.legF = sw * 28;
          P.legB = -sw * 28;
          if (it >= 0.95) {
            P.face = -1;
            P.armF = -150 + Math.sin(now / 140) * 16;
          }
          if (active)
            P.say = {
              text: "Scroll, I'll build the rest.",
              o: span(it, 0.95, 1),
              side: "beside",
            };
        }

        const ro = it < 0.2 ? span(it, 0.1, 0.2) : 1 - span(it, 0.86, 0.93);
        roller.style.opacity = active ? ro : 0;
        const bodyX = it < 0.24 ? band.l + 10 : rollerX;
        rollerBody.setAttribute("x", bodyX - 10);
        rollerBody.setAttribute("y", band.t - 2);
        rollerBody.setAttribute("height", Math.max(0, band.b - band.t + 4));
        const hand = handAt(P),
          mid = (band.t + band.b) / 2;
        rollerHandle.setAttribute(
          "d",
          it >= 0.2 && it < 0.86
            ? `M${hand.x} ${hand.y} L${bodyX - 18} ${hand.y} L${bodyX - 18} ${mid} L${bodyX - 10} ${mid}`
            : `M${bodyX - 10} ${mid} L${bodyX - 20} ${mid} L${bodyX - 20} ${mid - 40}`,
        );
        return P;
      },
      reset() {
        mark.style.removeProperty("--paint");
      },
    };
  })();

  // lite hero: too narrow to stand beside the headline, so he walks along the top of
  // the highlight with the roller hanging down in front of him
  function heroLite(it, band, push, now) {
    const rollerX = lerp(band.l + 30, band.r - 6, push);
    const painted = it >= 0.84 ? 1 : push > 0 ? (rollerX - band.l) / (band.r - band.l) : 0;
    q(".hero__mark")?.style.setProperty("--paint", painted.toFixed(4));
    const P = pose({ x: band.l + 14, y: band.t, armF: -20 });
    if (it < 0.2) {
      P.y = lerp(-90, band.t, easeIn(span(it, 0.02, 0.2)));
      P.armF = -160;
      P.armB = 160;
      P.tuck = 0.5;
    } else if (it < 0.84) {
      P.x = it < 0.24 ? band.l + 14 : rollerX - 16;
      const sw = it < 0.24 ? 0 : Math.sin(P.x / 6);
      P.legF = sw * 28;
      P.legB = -sw * 28;
      P.armF = -40;
      P.armB = -30;
    } else {
      // rests at the end of the highlight, beside it if there's room, else on top
      const room = window.innerWidth - band.r > 60;
      const t = ease(span(it, 0.86, 0.95));
      P.x = lerp(band.r - 10, room ? band.r + 26 : band.r - 22, t);
      P.y = room ? lerp(band.t, band.b, t) : band.t;
      if (it >= 0.95) {
        P.face = -1;
        P.armF = -150 + Math.sin(now / 140) * 16;
      }
    }
    const ro = it < 0.2 ? span(it, 0.1, 0.2) : 1 - span(it, 0.86, 0.93);
    roller.style.opacity = ro;
    const bodyX = it < 0.24 ? band.l + 30 : rollerX;
    rollerBody.setAttribute("width", 12);
    rollerBody.setAttribute("rx", 6);
    rollerBody.setAttribute("x", bodyX - 6);
    rollerBody.setAttribute("y", band.t + 2);
    rollerBody.setAttribute("height", Math.max(0, band.b - band.t - 4));
    const hand = handAt(P);
    rollerHandle.setAttribute(
      "d",
      it >= 0.2 && it < 0.86
        ? `M${hand.x} ${hand.y} L${bodyX} ${hand.y} L${bodyX} ${band.t + 2}`
        : `M${bodyX} ${band.t + 2} L${bodyX} ${band.t - 16}`,
    );
    return P;
  }

  /* ================= SERVICES: crane + hammer ================= */
  const Services = (() => {
    const scene = q('[data-builder="services"]');
    if (!scene || lite) return null;
    const stage = q(".services-stage", scene),
      yard = q(".services-yard", scene),
      grid = q(".services--builder", scene);
    const rig = q(".services-rig", scene),
      floorEl = q(".services-floor", scene),
      ground = q(".services-ground", scene);
    const cards = [...grid.children];
    const ORDER = [2, 3, 0, 1]; // bottom row first: built from the ground up
    let L = null,
      live = {};

    const mk = (cls, text = "") =>
      Object.assign(document.createElement("div"), { className: cls, textContent: text });
    const fxThunk = mk("builder-fx builder-fx--thunk", "THUNK!");
    const fxTak = mk("builder-fx builder-fx--tak", "tak!");
    const puffs = Array.from({ length: 6 }, () => mk("builder-puff"));
    stage.append(fxThunk, fxTak, ...puffs);
    cleanups.push(() => [fxThunk, fxTak, ...puffs].forEach((el) => el.remove()));

    function measure() {
      const st = stage.getBoundingClientRect();
      const vh = stage.clientHeight;
      const railY = Math.round(navH() + 18);
      cards.forEach((c) => (c.style.transform = "none"));
      grid.style.top = "0px";
      const gridH = grid.offsetHeight;
      const gridTop = Math.round(
        Math.max(railY + 40, Math.min(vh - gridH - 36, (vh - gridH) / 2 + 70)),
      );
      const yr = yard.getBoundingClientRect();
      grid.style.top = `${gridTop - (yr.top - st.top)}px`;
      const slots = cards.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height };
      });
      const floorY = Math.max(slots[2].y + slots[2].h, slots[3].y + slots[3].h);
      const gridLeft = slots[0].x,
        yardLeft = yr.left - st.left;
      floorEl.style.cssText = `left:${gridLeft - 190 - yardLeft}px; width:${st.width - gridLeft + 230}px; top:${floorY - (yr.top - st.top)}px`;
      ground.style.top = `${floorY + 14 - (yr.top - st.top)}px`;
      ground.style.bottom = `${-(st.height - (yr.bottom - st.top))}px`;
      const topLevel = Math.min(railY + 54, Math.min(slots[0].y, slots[1].y));
      L = {
        w: st.width,
        railY,
        slots,
        floorY,
        topLevel,
        parkX: st.width + slots[0].w / 2 + 60,
        columnX: gridLeft - 36,
        start: { x: gridLeft - 92, y: floorY },
      };

      const { w, columnX } = L;
      const truss = [],
        colTruss = [];
      for (let x = columnX; x < w + 40; x += 22)
        truss.push(`M${x} ${railY} L${x + 11} ${railY + 16} L${x + 22} ${railY}`);
      for (let y = railY + 16; y < floorY; y += 22)
        colTruss.push(`M${columnX - 9} ${y} L${columnX + 9} ${y + 11} L${columnX - 9} ${y + 22}`);
      rig.innerHTML = `
        <g stroke="var(--builder-steel)" stroke-width="2" fill="none" stroke-linecap="round">
          <line x1="${columnX - 9}" y1="${railY + 16}" x2="${columnX - 9}" y2="${floorY}" stroke-width="3"/>
          <line x1="${columnX + 9}" y1="${railY + 16}" x2="${columnX + 9}" y2="${floorY}" stroke-width="3"/>
          <path d="${colTruss.join(" ")}" opacity=".6"/>
          <line x1="${columnX - 20}" y1="${railY}" x2="${w + 40}" y2="${railY}" stroke-width="4"/>
          <line x1="${columnX - 20}" y1="${railY + 16}" x2="${w + 40}" y2="${railY + 16}" stroke-width="3"/>
          <path d="${truss.join(" ")}" opacity=".6"/>
        </g>
        <rect x="${columnX - 26}" y="${floorY - 6}" width="52" height="8" rx="2" fill="var(--builder-steel)"/>
        <line data-r="strapA" stroke="var(--builder-steel)" stroke-width="2"/><line data-r="strapB" stroke="var(--builder-steel)" stroke-width="2"/>
        <line data-r="cable" stroke="var(--builder-cable)" stroke-width="2.5"/>
        <g data-r="trolley"><rect x="-22" y="-8" width="44" height="22" rx="5" fill="#ffd166" stroke="#1d2b2e" stroke-width="2"/>
          <circle cx="-12" cy="-8" r="5" fill="#1d2b2e"/><circle cx="12" cy="-8" r="5" fill="#1d2b2e"/></g>
        <g data-r="hook"><rect x="-9" y="-12" width="18" height="12" rx="3" fill="#ff6b3d" stroke="#1d2b2e" stroke-width="2"/>
          <path d="M0 0 v10 a7 7 0 1 1 -7 7" stroke="#1d2b2e" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
      const r = (n) => q(`[data-r="${n}"]`, rig);
      live = {
        cable: r("cable"),
        trolley: r("trolley"),
        hook: r("hook"),
        strapA: r("strapA"),
        strapB: r("strapB"),
      };
    }

    const slotOf = (k) => L.slots[ORDER[k]];
    const centerX = (k) => slotOf(k).x + slotOf(k).w / 2;
    const leftStand = (k) => ({ x: slotOf(k).x + 50, y: slotOf(k).y });
    const rightStand = (k) => ({ x: slotOf(k).x + slotOf(k).w - 50, y: slotOf(k).y });
    const hammer = (t) => {
      const u = (t * 2) % 1;
      return u < 0.6 ? lerp(-150, 20, Math.pow(u / 0.6, 2)) : lerp(20, -150, (u - 0.6) / 0.4);
    };

    function update(p, active) {
      const T = p * 4.45 - 0.15;
      const { railY, topLevel, parkX } = L;
      ORDER.forEach((idx, k) => {
        const card = cards[idx],
          slot = L.slots[idx],
          s = clamp(T - k);
        const a = ease(span(s, 0, 0.18)),
          b = ease(span(s, 0.18, 0.46));
        const cx = lerp(parkX, centerX(k), a),
          top = lerp(topLevel, slot.y, b);
        const moving = s < 0.46;
        const sway = moving ? Math.sin(s * 46) * 2.4 * (1 - span(s, 0.3, 0.46)) : 0;
        const land = bump(span(s, 0.46, 0.53));
        card.style.transform = `translate(${cx - (slot.x + slot.w / 2)}px, ${top - slot.y}px) rotate(${sway}deg) scale(${1 + land * 0.012}, ${1 - land * 0.035})`;
        card.style.zIndex = moving && s > 0 ? 3 : 1;
        card.classList.toggle("is-placed", s >= 0.53);
        card.querySelector(".builder-nail--l")?.classList.toggle("is-in", s >= 0.664);
        card.querySelector(".builder-nail--r")?.classList.toggle("is-in", s >= 0.844);
      });

      const k = clamp(Math.floor(T), 0, 3),
        s = clamp(T - k),
        slot = slotOf(k);
      let tx,
        hookY,
        straps = false,
        cardTop = topLevel,
        cardCx = parkX;
      if (T < 0) {
        tx = parkX;
        hookY = topLevel - 30;
      } else if (s < 0.18) {
        tx = lerp(parkX, centerX(k), ease(s / 0.18));
        hookY = topLevel - 30;
        straps = true;
        cardCx = tx;
      } else if (s < 0.5) {
        tx = centerX(k);
        cardTop = lerp(topLevel, slot.y, ease(span(s, 0.18, 0.46)));
        hookY = cardTop - 30;
        straps = true;
        cardCx = tx;
      } else {
        const up = ease(span(s, 0.5, 0.6)),
          back = ease(span(s, 0.6, 0.86));
        tx = lerp(centerX(k), parkX, back);
        hookY = lerp(slot.y - 30, railY + 46, up);
        if (back >= 1) hookY = topLevel - 30;
      }
      hookY = Math.max(hookY, railY + 34);
      live.trolley.setAttribute("transform", `translate(${tx} ${railY + 6})`);
      live.cable.setAttribute("x1", tx);
      live.cable.setAttribute("y1", railY + 18);
      live.cable.setAttribute("x2", tx);
      live.cable.setAttribute("y2", hookY - 12);
      live.hook.setAttribute("transform", `translate(${tx} ${hookY})`);
      [live.strapA, live.strapB].forEach((el, i) => {
        el.style.display = straps && T >= 0 ? "" : "none";
        el.setAttribute("x1", tx);
        el.setAttribute("y1", hookY + 10);
        el.setAttribute("x2", cardCx + (i ? 1 : -1) * (slot.w / 2 - 34));
        el.setAttribute("y2", cardTop + 2);
      });

      const thunkT = span(s, 0.46, 0.6);
      fxThunk.style.opacity = active && T >= 0 && thunkT > 0 && thunkT < 1 ? 1 - thunkT : 0;
      fxThunk.style.transform = `translate(${slot.x + slot.w - 150}px, ${slot.y - 64 - thunkT * 26}px) rotate(-8deg) scale(${0.6 + bump(thunkT * 1.6) * 0.6})`;
      puffs.forEach((pf, i) => {
        const side = i < 3 ? -1 : 1,
          n = i % 3,
          t = span(s, 0.46, 0.62);
        const bx = side < 0 ? slot.x : slot.x + slot.w;
        pf.style.opacity = active && T >= 0 && t > 0 && t < 1 ? 0.8 * (1 - t) : 0;
        pf.style.transform = `translate(${bx + side * (8 + t * (24 + n * 16)) - 11}px, ${slot.y + slot.h - 14 - t * (10 + n * 9)}px) scale(${0.5 + t * (1 + n * 0.3)})`;
      });

      // the builder, in stage coordinates
      const prev = k === 0 ? L.start : rightStand(k - 1),
        Ls = leftStand(k),
        Rs = rightStand(k);
      let x,
        y,
        face = 1,
        legSwing = 0,
        arm = -20,
        tuck = 0,
        tak = null;
      if (T < 0 || s < 0.5) {
        x = prev.x;
        y = prev.y;
        face = Math.sign(centerX(k) - prev.x) || 1;
        arm = T < 0 ? -20 : -70 + Math.sin(s * 34) * 26;
      } else if (s < 0.64) {
        const t = span(s, 0.5, 0.64),
          peak = Math.min(prev.y, Ls.y) - 110;
        x = lerp(prev.x, Ls.x, t);
        y = (1 - t) * (1 - t) * prev.y + 2 * (1 - t) * t * peak + t * t * Ls.y;
        face = Math.sign(Ls.x - prev.x) || 1;
        tuck = bump(t);
        arm = -110;
      } else if (s < 0.72) {
        const t = span(s, 0.64, 0.72);
        x = Ls.x;
        y = Ls.y;
        face = -1;
        arm = hammer(t);
        if ((t > 0.3 && t < 0.42) || (t > 0.8 && t < 0.92)) tak = { x: slot.x - 10, y: Ls.y - 40 };
      } else if (s < 0.82) {
        const t = ease(span(s, 0.72, 0.82));
        x = lerp(Ls.x, Rs.x, t);
        y = Ls.y;
        legSwing = Math.sin(x / 9) * 28;
        arm = -10 + Math.sin(x / 9) * 14;
      } else if (s < 0.9) {
        const t = span(s, 0.82, 0.9);
        x = Rs.x;
        y = Rs.y;
        arm = hammer(t);
        if ((t > 0.3 && t < 0.42) || (t > 0.8 && t < 0.92))
          tak = { x: slot.x + slot.w - 30, y: Rs.y - 34 };
      } else {
        x = Rs.x;
        y = Rs.y;
      }
      const end = clamp((T - 4) / 0.2);
      if (T >= 4) {
        arm = lerp(-20, -165, ease(end)) + Math.sin(T * 40) * 10 * end;
        face = -1;
      }

      fxTak.style.opacity = tak && active ? 1 : 0;
      if (tak) fxTak.style.transform = `translate(${tak.x}px, ${tak.y}px) rotate(-6deg)`;

      const st = rect(stage);
      return pose({
        x: x + st.left,
        y: y + st.top,
        face,
        tuck,
        tool: "hammer",
        legF: legSwing - tuck * 40,
        legB: -legSwing + tuck * 30,
        armF: arm,
        armB: -legSwing * 0.6 + tuck * 50,
        say:
          active && end > 0
            ? { text: "All four, built. Which one do you need?", o: end, side: "left" }
            : null,
      });
    }

    return {
      name: "services",
      range: [0, 0],
      measure() {
        measure();
        this.range = [docTop(scene), docTop(scene) + scene.offsetHeight - window.innerHeight];
      },
      update,
      reset() {
        cards.forEach((c) => {
          c.style.transform = "";
          c.style.zIndex = "";
        });
      },
    };
  })();

  // a pinned block: a wrapper whose ::after adds scroll room, around a sticky child
  const pinnedRange = (pin) => {
    const sticky = pin.firstElementChild;
    const pinTop = parseFloat(getComputedStyle(sticky).top) || 0;
    const extra = parseFloat(getComputedStyle(pin, "::after").height) || 0;
    const start = docTop(pin) - pinTop;
    return [start, start + extra];
  };

  /* ================= WORK: torch on the leaf, plug in the chart ================= */
  const Work = (() => {
    const pin = !lite && q('[data-builder="work"]');
    const leafCard = q("#work-crop-disease"),
      chartCard = q("#work-nasa-logs");
    if (!pin || !leafCard || !chartCard) return null;
    const cards = [...pin.querySelectorAll(".case-card")];
    const leaf = q(".wv-leaf", leafCard),
      frame = q(".wv-leaf__frame", leafCard);
    const chart = q(".wv-chart", chartCard),
      socket = q(".builder-socket", chartCard),
      server = q(".builder-server", chartCard);
    if (!leaf || !frame || !chart || !socket || !server) return null;

    function update(p, active) {
      const lr = rect(leafCard),
        cr = rect(chartCard),
        fr = rect(frame),
        so = rect(socket),
        sv = rect(server);
      const P = pose({ x: lr.left + 64, y: lr.top, armF: -20, armB: 8 });
      const leafTarget = center(fr);

      // 1. torch on the leaf
      if (p < 0.32) {
        if (p >= 0.04) P.tool = "torch";
        P.armF = lerp(-20, aim(P, leafTarget), ease(span(p, 0.04, 0.1)));
      }
      const coneO =
        active && p > 0.08 && p < 0.31 ? Math.min(span(p, 0.08, 0.12), 1 - span(p, 0.27, 0.31)) : 0;
      cone.style.opacity = coneO;
      if (coneO > 0) {
        const tip = handAt(P, P.armF, 14);
        const dx = leafTarget.x - tip.x,
          dy = leafTarget.y - tip.y,
          len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len,
          ny = dx / len,
          spread = 84;
        const fx = leafTarget.x + dx * 0.25,
          fy = leafTarget.y + dy * 0.25;
        cone.setAttribute(
          "points",
          `${tip.x},${tip.y} ${fx + nx * spread},${fy + ny * spread} ${fx - nx * spread},${fy - ny * spread}`,
        );
      }
      leaf.classList.toggle("is-lit", p >= 0.12);
      leaf.classList.toggle("is-scanning", p >= 0.14);
      leaf.classList.toggle("is-found", p >= 0.2);

      // 2. runs across the card tops, hopping the gaps
      const standC = cr.left + 84;
      if (p >= 0.32 && p < 0.52) {
        const t = span(p, 0.32, 0.52);
        P.x = lerp(lr.left + 64, standC, t);
        const run = Math.sin(P.x / 10);
        P.legF = run * 32;
        P.legB = -run * 32;
        P.armF = -10 - run * 30;
        P.armB = 10 + run * 30;
        P.lean = 5;
        for (let i = 0; i < cards.length - 1; i++) {
          const a = rect(cards[i]),
            b = rect(cards[i + 1]);
          if (a.right > cr.left) break;
          const g = (a.right + b.left) / 2,
            u = (P.x - (g - 75)) / 150;
          if (u > 0 && u < 1) {
            P.y = Math.min(a.top, b.top) - 40 * Math.sin(Math.PI * u);
            P.tuck = 0.5 * Math.sin(Math.PI * u);
            P.legF = -40;
            P.legB = 30;
          }
        }
      }

      // 3. picks up the plug, plugs the chart in
      const hole = { x: so.left - 2, y: so.top + 16 };
      const rest = { x: cr.left + 132, y: cr.top - 8 };
      const walkEnd = hole.x - 58;
      let plugAt = rest;
      if (p >= 0.52) {
        const s = span(p, 0.52, 1);
        P.x = standC;
        P.y = cr.top;
        P.lean = 0;
        P.legF = 0;
        P.legB = 0;
        P.armB = 8;
        if (s < 0.15) {
          P.armF = lerp(-20, -55, span(s, 0, 0.1));
          const t = span(s, 0.03, 0.14),
            hand = handAt(P);
          plugAt = { x: lerp(rest.x, hand.x, t), y: lerp(rest.y, hand.y, t) - 34 * bump(t) };
        } else if (s < 0.5) {
          P.x = lerp(standC, walkEnd, ease(span(s, 0.17, 0.5)));
          const sw = P.x > standC && P.x < walkEnd ? Math.sin(P.x / 9) : 0;
          P.legF = sw * 28;
          P.legB = -sw * 28;
          P.armF = -55;
          P.armB = -sw * 16;
          plugAt = handAt(P);
        } else if (s < 0.62) {
          const t = ease(span(s, 0.5, 0.62));
          P.x = walkEnd + 8 * t;
          P.armF = lerp(-55, aim(P, hole), t);
          const hand = handAt(P);
          plugAt = { x: lerp(hand.x, hole.x - 12, t), y: lerp(hand.y, hole.y, t) };
        } else {
          P.x = walkEnd + 8;
          plugAt = { x: hole.x - 12, y: hole.y };
          P.armF = s < 0.72 ? -40 : -20;
          if (active && s < 0.74)
            P.fx.push({
              text: "bzzt!",
              x: hole.x - 40,
              y: hole.y - 66,
              size: 24,
              color: "#2f80ed",
              rot: -10,
            });
          if (s >= 0.84 && s < 0.96) {
            P.armF = -160;
            P.armB = 160;
            P.tuck = -bump(span(s, 0.84, 0.96)) * 2.4;
          }
        }
      }
      const powered = p >= 0.52 + 0.48 * 0.62;
      socket.classList.toggle("is-on", powered);
      chart.classList.toggle("is-powered", powered);

      plug.setAttribute("transform", `translate(${plugAt.x} ${plugAt.y})`);
      const a = { x: sv.right - 4, y: sv.bottom - 8 },
        b = { x: plugAt.x - 10, y: plugAt.y };
      cable.setAttribute(
        "d",
        `M${a.x} ${a.y} C ${a.x + 30} ${cr.top - 2}, ${b.x - 40} ${cr.top - 2}, ${b.x} ${b.y}`,
      );
      return P;
    }
    return {
      name: "work",
      range: [0, 0],
      measure() {
        this.range = pinnedRange(pin);
      },
      update,
      reset() {
        leaf.classList.remove("is-lit", "is-scanning", "is-found");
        chart.classList.remove("is-powered");
        socket.classList.remove("is-on");
      },
    };
  })();

  /* ================= PROCESS: sprints and kicks each step on ================= */
  const Process = (() => {
    const pin = !lite && q('[data-builder="process"]');
    const steps = pin && q(".steps", pin);
    if (!steps) return null;
    const icons = [...steps.querySelectorAll(".step__icon")];
    function update(p, active) {
      const sr = rect(steps),
        first = rect(icons[0]);
      const y = first.bottom;
      const P = pose({ x: lerp(sr.left + 16, sr.right - 30, p), y });
      const run = Math.sin(P.x / 10);
      P.legF = run * 34;
      P.legB = -run * 34;
      P.armF = -10 - run * 34;
      P.armB = 10 + run * 34;
      P.lean = 6;
      icons.forEach((icon) => {
        const r = rect(icon),
          c = r.left + r.width / 2;
        const u = (P.x - (c - 78)) / 156;
        if (u > 0 && u < 1) {
          P.y = y - 78 * Math.sin(Math.PI * u);
          P.tuck = 0.6 * Math.sin(Math.PI * u);
          if (u < 0.35) {
            P.legF = -80;
            P.legB = 20;
            P.armF = -120;
          }
          if (active && u > 0.25 && u < 0.6)
            P.fx.push({ text: "pop!", x: c - 22, y: r.top - 44, size: 22, color: "#ffd166" });
        }
        icon.classList.toggle("is-on", P.x > c - 40);
      });
      if (p >= 1) Object.assign(P, { legF: 0, legB: 0, armF: -150, armB: 0, lean: 0 });
      if (p <= 0) Object.assign(P, { legF: 0, legB: 0, armF: -20, armB: 0, lean: 0 });
      return P;
    }
    return {
      name: "process",
      range: [0, 0],
      measure() {
        this.range = pinnedRange(pin);
      },
      update,
      reset() {
        icons.forEach((i) => i.classList.remove("is-on"));
      },
    };
  })();

  /* ================= ABOUT: throws the number blocks into place ================= */
  const About = (() => {
    const pin = !lite && q('[data-builder="about"]');
    const stats = pin && q(".about__stats", pin);
    if (!stats) return null;
    const boxes = [...stats.children];
    const ORDER = [2, 3, 0, 1];
    let slots = [];
    function measureSlots() {
      boxes.forEach((b) => (b.style.transform = "none"));
      const r = stats.getBoundingClientRect();
      slots = boxes.map((b) => {
        const s = b.getBoundingClientRect();
        return { cx: s.left - r.left + s.width / 2, bottom: s.bottom - r.top, h: s.height };
      });
    }
    function update(p, active) {
      const r = rect(stats);
      const T = p * 4.4 - 0.1;
      const stand = { x: r.left - 64, y: r.bottom };
      const head = { x: stand.x + 4, y: stand.y - 124 };
      const P = pose({ x: stand.x, y: stand.y, armB: 10 });
      ORDER.forEach((idx, k) => {
        const box = boxes[idx],
          sl = slots[idx],
          s = clamp(T - k);
        if (!sl) return;
        const slotC = { x: r.left + sl.cx, b: r.top + sl.bottom };
        const end = { x: slotC.x, y: slotC.b - sl.h / 2 };
        let cx = end.x,
          cy = end.y,
          sc = 1,
          rot = 0,
          o = 1,
          sq = 0;
        if (s <= 0) o = 0;
        else if (s < 0.22) {
          sc = 0.3;
          cx = head.x;
          cy = lerp(stand.y - 40, head.y - (sl.h * sc) / 2, ease(span(s, 0, 0.2)));
          o = clamp(s / 0.05);
        } else if (s < 0.55) {
          const f = span(s, 0.22, 0.55),
            from = { x: head.x, y: head.y - (sl.h * 0.3) / 2 };
          sc = lerp(0.3, 1, f);
          cx = lerp(from.x, end.x, f);
          cy = lerp(from.y, end.y, f) - 4 * f * (1 - f) * 150;
          rot = (1 - f) * -30;
        } else {
          sq = bump(span(s, 0.55, 0.63));
          if (k === 3) {
            const w = span(s, 0.58, 0.96);
            rot = 7 * Math.sin(w * Math.PI * 5) * (1 - w);
          }
        }
        box.style.opacity = o;
        box.style.transform = `translate(${cx - slotC.x}px, ${cy - (slotC.b - (sl.h * sc) / 2)}px) rotate(${rot}deg) scale(${sc * (1 + sq * 0.02)}, ${sc * (1 - sq * 0.06)})`;
        const num = box.querySelector("[data-v]");
        if (num)
          num.textContent =
            Math.round(+num.dataset.v * ease(span(s, 0.55, 0.8))) + (num.dataset.s || "");
      });
      const k = clamp(Math.floor(T), 0, 3),
        s = clamp(T - k);
      if (T >= 0 && s < 0.22) {
        const t = ease(span(s, 0, 0.2));
        P.armF = lerp(-30, -172, t);
        P.armB = lerp(30, 172, t);
        P.tuck = 0.35 * bump(span(s, 0, 0.12));
      } else if (T >= 0 && s < 0.4) {
        const t = ease(span(s, 0.22, 0.32));
        P.armF = lerp(-172, -70, t);
        P.armB = lerp(172, 20, t);
        P.lean = 8 * bump(span(s, 0.22, 0.4));
      }
      if (k === 3 && s >= 0.58 && s < 0.96) {
        P.armF = -105;
        P.armB = 105;
        P.tuck = 0.2;
        if (active && s < 0.8)
          P.fx.push({
            text: "!!",
            x: stand.x - 10,
            y: stand.y - 170,
            size: 28,
            color: "#ff6b3d",
            rot: 0,
          });
      }
      if (k === 3 && s >= 0.96) {
        P.armF = -150;
        if (active)
          P.fx.push({
            text: "phew.",
            x: stand.x - 30,
            y: stand.y - 160,
            size: 20,
            color: "#5f7073",
            rot: -4,
          });
      }
      return P;
    }
    return {
      name: "about",
      range: [0, 0],
      measure() {
        measureSlots();
        this.range = pinnedRange(pin);
      },
      update,
      reset() {
        boxes.forEach((b) => {
          b.style.transform = "";
          b.style.opacity = "";
        });
        stats
          .querySelectorAll("[data-v]")
          .forEach((n) => (n.textContent = n.dataset.v + (n.dataset.s || "")));
      },
    };
  })();

  /* ================= CONTACT: dusts off, leans in, points at Send ================= */
  const Contact = (() => {
    const form = q(".contact__form");
    const send = form && q('button[type="submit"]', form);
    if (!send || lite) return null;

    function update(p, active) {
      const fr = rect(form),
        sb = rect(send);
      const P = pose({ x: fr.right - 52, y: sb.bottom, face: -1, armB: 10 });
      if (p > 0 && p < 0.36) {
        const c = Math.sin(p * 120);
        P.armF = -78 + c * 22;
        P.armB = -78 - c * 22;
        if (active && p > 0.06 && p < 0.32) {
          const h = handAt(P);
          P.fx.push({
            text: "pat pat",
            x: h.x - 26,
            y: h.y - 48,
            size: 17,
            color: "#ffd166",
            rot: -4,
          });
        }
      } else if (p >= 0.36) {
        const t = ease(span(p, 0.36, 0.52));
        P.lean = -7 * t;
        P.legB = 14 * t;
        P.armB = lerp(10, -40, t);
        P.armF = lerp(-20, aim(P, center(sb)), ease(span(p, 0.44, 0.58)));
      }
      send.classList.toggle("is-pointed", p >= 0.58 && !hiddenByForm);
      if (active && p >= 0.62)
        P.say = { text: "Your turn. Tell me what you need!", o: span(p, 0.62, 0.74), side: "left" };
      return P;
    }
    return {
      name: "contact",
      range: [0, 0],
      measure() {
        const bottom = docTop(send) + send.offsetHeight;
        const maxY = document.documentElement.scrollHeight - window.innerHeight;
        this.range = [
          bottom - 0.95 * window.innerHeight,
          Math.min(bottom - 0.55 * window.innerHeight, maxY - 10),
        ];
      },
      update,
      reset() {
        send.classList.remove("is-pointed");
      },
    };
  })();

  /* ================= lite (phones, tablets): short stops ================= */
  // He lands on a spot (a card corner, an icon) as it passes the middle of the
  // screen, does one small job there, then hops or jets to the next spot.
  // dwell(P, d, i, active) poses him at stop i (d: 0 → 1 while he's there);
  // state(i, d) sets the page's classes for stop i (d = 1 once he's done there).
  function stopsAct({ name, els, point, dwell = () => {}, state = () => {}, reset }) {
    let list = [];
    return {
      name,
      range: [0, 0],
      measure() {
        list = els();
        const vh = window.innerHeight;
        if (!list.length) return (this.range = [-1e9, -1e9 + 1]);
        this.range = [docTop(list[0]) - 0.62 * vh, docTop(list[list.length - 1]) - 0.38 * vh];
      },
      update(p, active, now) {
        const n = list.length;
        if (!n) return pose();
        const u = p * (n - 0.45),
          k = Math.min(n - 1, Math.floor(u)),
          f = u - k;
        list.forEach((el, i) => state(i, i < k ? 1 : i > k ? 0 : clamp(f / 0.55), el));
        const at = (i) => point(rect(list[i]));
        const face = (pt) => (pt.x > window.innerWidth / 2 ? -1 : 1);
        if (f < 0.55 || k === n - 1) {
          const pt = at(k);
          const P = pose({ x: pt.x, y: pt.y, face: face(pt) });
          dwell(P, clamp(f / 0.55), k, active, now, list[k]);
          return P;
        }
        // on to the next stop: a hop, or the jetpack for a longer drop
        const t = (f - 0.55) / 0.45,
          A = at(k),
          B = at(k + 1);
        const far = Math.abs(B.y - A.y) > 120;
        const peak = Math.min(A.y, B.y) - (far ? 20 : 40);
        const P = pose({
          x: lerp(A.x, B.x, ease(t)),
          y: (1 - t) * (1 - t) * A.y + 2 * (1 - t) * t * peak + t * t * B.y,
          face: Math.sign(B.x - A.x) || face(A),
          tuck: 0.5 * bump(t),
          jet: far ? bump(t) : 0,
          legF: -30 * bump(t),
          legB: 20 * bump(t),
          armF: -110,
          armB: 40,
        });
        return P;
      },
      reset() {
        list.forEach((el, i) => state(i, 0, el));
        reset?.();
      },
    };
  }

  const hammerSwing = (t) => {
    const u = (t * 2) % 1;
    return u < 0.6 ? lerp(-150, 20, Math.pow(u / 0.6, 2)) : lerp(20, -150, (u - 0.6) / 0.4);
  };
  const tapFx = (t, x, y) =>
    (t > 0.3 && t < 0.42) || (t > 0.8 && t < 0.92)
      ? [{ text: "tak!", x, y, size: 20, color: "var(--ink)" }]
      : [];

  const liteActs = !lite
    ? []
    : [
        // services: a couple of hammer taps on each card's corner
        stopsAct({
          name: "services",
          els: () => [...document.querySelectorAll("#services .service")],
          point: (r) => ({ x: r.right - 30, y: r.top }),
          dwell(P, d, i, active, now, el) {
            P.face = 1;
            P.tool = "hammer";
            const t = span(d, 0.2, 0.75);
            if (t > 0 && t < 1) {
              P.armF = hammerSwing(t);
              if (active) P.fx = tapFx(t, rect(el).right - 34, rect(el).top - 30);
            }
          },
        }),
        // the crop-disease card: torch on the leaf
        stopsAct({
          name: "work",
          els: () => [q("#work-crop-disease")].filter(Boolean),
          point: (r) => ({ x: r.left + 30, y: r.top }),
          dwell(P, d, i, active, now, el) {
            const frame = q(".wv-leaf__frame", el);
            if (!frame || d < 0.08) return;
            const target = center(rect(frame));
            P.face = 1;
            P.tool = "torch";
            P.armF = lerp(-20, aim(P, target), ease(span(d, 0.08, 0.25)));
            const o = active ? span(d, 0.2, 0.3) : 0;
            cone.style.opacity = o;
            if (o > 0) {
              const tip = handAt(P, P.armF, 8);
              const dx = target.x - tip.x,
                dy = target.y - tip.y,
                len = Math.hypot(dx, dy) || 1;
              const nx = -dy / len,
                ny = dx / len,
                fx = target.x + dx * 0.2,
                fy = target.y + dy * 0.2;
              cone.setAttribute(
                "points",
                `${tip.x},${tip.y} ${fx + nx * 54},${fy + ny * 54} ${fx - nx * 54},${fy - ny * 54}`,
              );
            }
          },
          state(i, d, el) {
            const leaf = q(".wv-leaf", el);
            leaf?.classList.toggle("is-lit", d >= 0.3);
            leaf?.classList.toggle("is-scanning", d >= 0.35);
            leaf?.classList.toggle("is-found", d >= 0.55);
          },
        }),
        // the benchmark card: a tap powers up the chart
        stopsAct({
          name: "chart",
          els: () => [q("#work-nasa-logs")].filter(Boolean),
          point: (r) => ({ x: r.right - 30, y: r.top }),
          dwell(P, d, i, active, now, el) {
            P.face = 1;
            P.tool = "hammer";
            const t = span(d, 0.15, 0.5);
            if (t > 0 && t < 1) {
              P.armF = hammerSwing(t);
              if (active) P.fx = tapFx(t, rect(el).right - 34, rect(el).top - 30);
            }
            if (active && d >= 0.5 && d < 0.7)
              P.fx = [
                {
                  text: "bzzt!",
                  x: rect(el).right - 80,
                  y: rect(el).top - 44,
                  size: 24,
                  color: "#2f80ed",
                },
              ];
            if (d >= 0.75 && d < 0.95) {
              P.tool = "none";
              P.armF = -160;
              P.armB = 160;
            }
          },
          state(i, d, el) {
            q(".wv-chart", el)?.classList.toggle("is-powered", d >= 0.5);
          },
        }),
        // how it works: he hops from icon to icon and each one switches on
        stopsAct({
          name: "process",
          els: () => [...document.querySelectorAll("#process .step__icon")],
          point: (r) => ({ x: r.left + r.width / 2, y: r.top }),
          dwell(P, d, i, active, now, el) {
            P.face = 1;
            P.tuck = 0.4 * bump(span(d, 0, 0.2));
            if (d >= 0.3) P.armF = -150;
            if (active && d > 0.05 && d < 0.35)
              P.fx = [
                {
                  text: "pop!",
                  x: rect(el).left - 2,
                  y: rect(el).top - 30,
                  size: 22,
                  color: "#ffd166",
                },
              ];
          },
          state(i, d, el) {
            el.classList.toggle("is-on", d >= 0.05);
          },
        }),
        // let's talk: waits on the form's corner
        stopsAct({
          name: "contact",
          els: () => [q(".contact__card")].filter(Boolean),
          point: (r) => ({ x: r.right - 28, y: r.top }),
          dwell(P, d, i, active, now) {
            P.face = -1;
            if (d > 0.1 && d < 0.45) {
              const c = Math.sin(d * 90);
              P.armF = -78 + c * 22;
              P.armB = -78 - c * 22;
            } else if (d >= 0.45) {
              P.armF = -150 + Math.sin(now / 140) * 14;
              if (active) P.say = { text: "Your turn!", o: span(d, 0.5, 0.7), side: "left" };
            }
          },
          state(i, d) {
            q('.contact__form button[type="submit"]')?.classList.toggle("is-pointed", d >= 0.5);
          },
        }),
      ];

  /* ================= footer: he sees you off ================= */
  // Past the contact form the form scrolls off the top, and he would go with it. So for
  // the last stretch of the page he hops down onto the line above "Back to top" and waves.
  const Footer = (() => {
    const line = q(".footer__bottom");
    if (!line) return null;
    return {
      name: "footer",
      range: [0, 0],
      measure() {
        const vh = window.innerHeight;
        const maxY = document.documentElement.scrollHeight - vh;
        this.range = [maxY - 0.2 * vh, maxY];
      },
      update(p, active, now) {
        const r = rect(line);
        // on tall footers the line arrives late: until then he hovers on the jetpack
        // just above the bottom edge (and above the phone's sticky call bar)
        const bar = q(".mobile-cta.is-visible");
        const floor = (bar ? rect(bar).top : window.innerHeight) - 28 * S;
        const lifted = clamp((r.top - floor) / 60);
        const P = pose({ x: r.right - (lite ? 24 : 44), y: Math.min(r.top, floor), face: -1 });
        P.jet = lifted;
        P.tuck = Math.max(0.4 * lifted, 0.4 * bump(span(p, 0, 0.3)));
        P.y -= Math.sin(now / 260) * 4 * S * lifted;
        if (lifted < 0.5 && p >= 0.3) P.armF = -150 + Math.sin(now / 140) * 14;
        if (active)
          P.say = {
            text: "Thanks for stopping by!",
            o: span(p, 0.45, 0.7) * (1 - lifted),
            side: "left",
          };
        return P;
      },
    };
  })();

  // he steps aside while someone is typing in the contact form (not when they just
  // click a topic chip or the WhatsApp button)
  const form = q(".contact__form");
  if (form) {
    const typing = () =>
      form.contains(document.activeElement) && document.activeElement.matches("input, textarea");
    const onFocus = () => {
      hiddenByForm = typing();
      wake(600);
    };
    const onBlur = () =>
      setTimeout(() => {
        hiddenByForm = typing();
        wake(600);
      }, 0);
    form.addEventListener("focusin", onFocus);
    form.addEventListener("focusout", onBlur);
    cleanups.push(() => {
      form.removeEventListener("focusin", onFocus);
      form.removeEventListener("focusout", onBlur);
    });
  }

  /* ================= director ================= */
  const acts = lite
    ? [Hero, ...liteActs, Footer].filter(Boolean)
    : [Hero, Services, Work, Process, About, Contact, Footer].filter(Boolean);

  function measure() {
    acts.forEach((a) => a.measure());
    for (let i = 1; i < acts.length; i++) {
      // leave room to fly between acts
      const prev = acts[i - 1].range,
        cur = acts[i].range;
      if (cur[0] < prev[1] + 140) prev[1] = Math.max(prev[0] + 80, cur[0] - 140);
    }
  }

  function flight(A, B, t, now, long) {
    const e = ease(t),
      jet = clamp(Math.min(t, 1 - t) * 7);
    let x, face;
    if (long) {
      // a long way to go: wait in the right-hand margin instead of over the text
      const gx = window.innerWidth - (lite ? 16 : 50);
      x =
        t < 0.2
          ? lerp(A.x, gx, ease(t / 0.2))
          : t > 0.8
            ? lerp(gx, B.x, ease((t - 0.8) / 0.2))
            : gx;
      face = t < 0.2 ? Math.sign(gx - A.x) || 1 : t > 0.8 ? Math.sign(B.x - gx) || -1 : -1;
    } else {
      x = lerp(A.x, B.x, e);
      face = Math.sign(B.x - A.x) || 1;
    }
    // y uses t, not e: both ends move with the page, so this keeps him on screen
    const arc = lerp(A.y, B.y, t) - 90 * S * bump(t) - Math.sin(now / 260) * 4 * S * jet;
    // and never above the navbar or below the screen (an end that doesn't move with
    // the page, like the footer's hover, can otherwise pull him out of view)
    const y = clamp(arc, navH() + 124 * S, window.innerHeight - 8);
    const dir = long && t >= 0.2 && t <= 0.8 ? 0 : face;
    return pose({
      x,
      y,
      face,
      jet,
      tuck: 0.4 * jet,
      lean: dir * 10 * jet,
      armF: lerp(-20, -40, jet),
      armB: lerp(0, 30, jet),
      legF: 12 * jet + Math.sin(now / 130) * 5 * jet,
      legB: -10 * jet,
    });
  }

  function frame(now) {
    rects = new Map();
    const y = window.scrollY;
    let cur = acts.findIndex((a) => y >= a.range[0] && y <= a.range[1]);
    let from = -1;
    if (cur < 0) {
      if (y > acts[acts.length - 1].range[1]) cur = acts.length - 1;
      else if (y < acts[0].range[0]) cur = 0;
      else
        from = acts.findIndex(
          (a, i) => i < acts.length - 1 && y > a.range[1] && y < acts[i + 1].range[0],
        );
    }
    const poses = acts.map((a, i) => {
      const [s, e] = a.range;
      const P = a.update(clamp((y - s) / (e - s || 1)), i === cur, now);
      P.act = a.name;
      return P;
    });
    let P;
    if (cur >= 0) P = poses[cur];
    else {
      const A = acts[from].range,
        B = acts[from + 1].range;
      const t = clamp((y - A[1]) / (B[0] - A[1]));
      P = flight(poses[from], poses[from + 1], t, now, B[0] - A[1] > window.innerHeight * 1.1);
    }
    if (cur !== 0) roller.style.opacity = 0;
    if (!poses.some((p, i) => i === cur && p.act === "work")) cone.style.opacity = 0;
    drawGuy(P);
    drawSay(P);
    drawFx(P.fx);
  }

  // the loop sleeps when nothing is moving: it wakes on scroll, resize and focus
  let raf = 0,
    awakeUntil = 0;
  const loop = (now) => {
    frame(now);
    raf = now < awakeUntil ? requestAnimationFrame(loop) : 0;
  };
  function wake(ms = 900) {
    awakeUntil = Math.max(awakeUntil, performance.now() + ms);
    if (!raf) raf = requestAnimationFrame(loop);
  }

  // scrolling back up: he sweats
  let lastY = window.scrollY,
    backTimer = 0;
  const onScroll = () => {
    if (window.scrollY < lastY - 2) {
      guy.classList.add("is-back");
      clearTimeout(backTimer);
      backTimer = setTimeout(() => guy.classList.remove("is-back"), 260);
    }
    lastY = window.scrollY;
    wake();
  };

  let measureQueued = 0;
  const remeasure = () => {
    cancelAnimationFrame(measureQueued);
    measureQueued = requestAnimationFrame(() => {
      measure();
      wake(300);
    });
  };
  const observer = new ResizeObserver(remeasure);
  observer.observe(document.body);
  window.addEventListener("resize", remeasure);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.fonts?.ready.then(remeasure);

  measure();
  wake(6000); // the hero intro, plus a few seconds of waving
  // read by the screenshot tests: each act's scroll range
  window.__builderRanges = () => acts.map((act) => [act.name, ...act.range]);

  return function stopBuilder() {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(measureQueued);
    clearTimeout(backTimer);
    observer.disconnect();
    window.removeEventListener("resize", remeasure);
    window.removeEventListener("scroll", onScroll);
    cleanups.forEach((fn) => fn());
    acts.forEach((a) => a.reset?.());
    overlay.remove();
    delete window.__builderRanges;
  };
}
