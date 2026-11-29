/* Golden Grid page: grids drawn as SVG over a sample poster.
   - hero "trailer": cycles through grids by itself
   - playground: visitor toggles grids, color and opacity
   - counters count up when they scroll into view */
(function () {
  "use strict";
  var W = 1618, H = 1000, PHI = 0.6180339887;
  var isAr = document.documentElement.lang === "ar";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- grid geometry: each returns a list of SVG shapes ----------
  function L(x1, y1, x2, y2) { return '<path d="M' + x1 + "," + y1 + "L" + x2 + "," + y2 + '" pathLength="1"/>'; }
  function R(x, y, w, h, cls) { return '<path d="M' + x.toFixed(1) + "," + y.toFixed(1) + "h" + w.toFixed(1) + "v" + h.toFixed(1) + "h" + (-w).toFixed(1) + 'Z" pathLength="1" class="' + cls + '"/>'; }
  function C(cx, cy, r) { return '<path d="M' + (cx - r) + "," + cy + "a" + r + "," + r + " 0 1 0 " + 2 * r + ",0a" + r + "," + r + " 0 1 0 " + -2 * r + ',0" pathLength="1"/>'; }
  function vlines(xs) { return xs.map(function (x) { return L(x, 0, x, H); }); }
  function hlines(ys) { return ys.map(function (y) { return L(0, y, W, y); }); }
  function split(n, size) { var a = []; for (var i = 1; i < n; i++) a.push(Math.round(size * i / n)); return a; }
  function spiral() {
    var r = { x: 0, y: 0, w: W, h: H }, d = "M0," + H, out = [];
    for (var i = 0; i < 11; i++) {
      var s, dir = i % 4;
      if (dir === 0) { s = r.h; out.push(L(r.x + s, r.y, r.x + s, r.y + r.h)); d += " A" + s + "," + s + " 0 0 1 " + (r.x + s) + "," + r.y; r = { x: r.x + s, y: r.y, w: r.w - s, h: r.h }; }
      else if (dir === 1) { s = r.w; out.push(L(r.x, r.y + s, r.x + r.w, r.y + s)); d += " A" + s + "," + s + " 0 0 1 " + (r.x + s) + "," + (r.y + s); r = { x: r.x, y: r.y + s, w: r.w, h: r.h - s }; }
      else if (dir === 2) { s = r.h; out.push(L(r.x + r.w - s, r.y, r.x + r.w - s, r.y + r.h)); d += " A" + s + "," + s + " 0 0 1 " + (r.x + r.w - s) + "," + (r.y + s); r = { x: r.x, y: r.y, w: r.w - s, h: r.h }; }
      else { s = r.w; out.push(L(r.x, r.y + r.h - s, r.x + r.w, r.y + r.h - s)); d += " A" + s + "," + s + " 0 0 1 " + r.x + "," + (r.y + r.h - s); r = { x: r.x, y: r.y, w: r.w, h: r.h - s }; }
      if (s < 4) break;
    }
    out.push('<path d="' + d + '" pathLength="1" class="hot"/>');
    return out;
  }
  function columns(n, m, g) {
    var out = [], cw = (W - 2 * m - (n - 1) * g) / n;
    for (var i = 0; i < n; i++) { var x = m + i * (cw + g); out.push(R(x, m, cw, H - 2 * m, "fillz")); }
    return out;
  }
  function modular(c, r, m, g) {
    var out = [], cw = (W - 2 * m - (c - 1) * g) / c, rh = (H - 2 * m - (r - 1) * g) / r;
    for (var i = 0; i < c; i++) for (var j = 0; j < r; j++) out.push(R(m + i * (cw + g), m + j * (rh + g), cw, rh, "fillz"));
    return out;
  }
  function iso() {
    var out = [], t = Math.tan(Math.PI / 6), step = 110;
    for (var x = -H / t; x < W + H / t; x += step / t * 0.5 * 2) { out.push(L(x.toFixed(1), 0, (x + H / t).toFixed(1), H)); out.push(L(x.toFixed(1), H, (x + H / t).toFixed(1), 0)); }
    return out.concat(vlines(split(Math.round(W / (step / t)), W)));
  }
  function perspective1() {
    var vx = W / 2, vy = H * 0.45, out = [L(0, vy, W, vy)];
    for (var i = 0; i <= 12; i++) { out.push(L(vx, vy, (W * i) / 12, H)); out.push(L(vx, vy, (W * i) / 12, 0)); }
    for (var k = 1; k <= 4; k++) { out.push(L(0, vy * k / 5, W, vy * k / 5).replace("<path", '<path class="soft"')); }
    return out;
  }
  function perspective2() {
    var vy = H * 0.42, a = -W * 0.15, b = W * 1.15, out = [L(0, vy, W, vy)];
    for (var i = 0; i <= 10; i++) { var y = (H * i) / 10; out.push(L(a, vy, W, y)); out.push(L(b, vy, 0, y)); }
    return out;
  }
  function polar() {
    var cx = W / 2, cy = H / 2, out = [];
    for (var r = 90; r < 900; r += 110) out.push(C(cx, cy, r));
    for (var k = 0; k < 12; k++) { var a = (k * Math.PI) / 6; out.push(L(cx, cy, (cx + Math.cos(a) * 1000).toFixed(1), (cy + Math.sin(a) * 1000).toFixed(1))); }
    return out;
  }
  function dots() {
    var out = [];
    for (var x = 54; x < W; x += 72) for (var y = 50; y < H; y += 72) out.push('<circle cx="' + x + '" cy="' + y + '" r="3.2" class="dot"/>');
    return out;
  }
  function triangles() {
    var out = [], s = 180, h = s * 0.866;
    for (var y = 0; y <= H + h; y += h) out.push(L(0, y.toFixed(1), W, y.toFixed(1)));
    for (var x = -H; x < W + H; x += s) { out.push(L(x, H, x + H / 1.732, 0)); out.push(L(x, 0, x + H / 1.732, H)); }
    return out;
  }
  function goldenTriangles() {
    var out = [L(0, H, W, 0)], k = (H * H) / (W * W + H * H);
    out.push(L(0, 0, (k * W).toFixed(1), (H - k * H).toFixed(1)));
    out.push(L(W, H, (W - k * W).toFixed(1), (k * H).toFixed(1)));
    return out;
  }
  function diagonals() { return [L(0, 0, W, H), L(0, H, W, 0), L(0, 0, H, H), L(W, 0, W - H, H), L(0, H, H, 0), L(W, H, W - H, 0)]; }

  var GRIDS = {
    thirds: { cat: "Composition", en: "Rule of Thirds", ar: "قاعدة الأثلاث", make: function () { return vlines(split(3, W)).concat(hlines(split(3, H))); } },
    golden: { cat: "Composition", en: "Golden Ratio", ar: "النسبة الذهبية", make: function () { return vlines([Math.round(W * (1 - PHI)), Math.round(W * PHI)]).concat(hlines([Math.round(H * (1 - PHI)), Math.round(H * PHI)])); } },
    spiral: { cat: "Composition", en: "Golden Spiral", ar: "الحلزون الذهبي", make: spiral },
    gtri: { cat: "Composition", en: "Golden Triangles", ar: "المثلثات الذهبية", make: goldenTriangles },
    fifths: { cat: "Composition", en: "Fifths", ar: "الأخماس", make: function () { return vlines(split(5, W)).concat(hlines(split(5, H))); } },
    grid4: { cat: "Composition", en: "Grid 4×4", ar: "شبكة 4×4", make: function () { return vlines(split(4, W)).concat(hlines(split(4, H))); } },
    cross: { cat: "Composition", en: "Cross", ar: "التقاطع", make: function () { return [L(W / 2, 0, W / 2, H), L(0, H / 2, W, H / 2)]; } },
    diag: { cat: "Composition", en: "Diagonals", ar: "الأقطار", make: diagonals },
    col12: { cat: "Layout", en: "12 Columns", ar: "12 عمود", make: function () { return columns(12, 70, 22); } },
    modular: { cat: "Layout", en: "Modular", ar: "موديولار", make: function () { return modular(6, 4, 70, 22); } },
    baseline: { cat: "Layout", en: "Baseline", ar: "خط الأساس", make: function () { var a = []; for (var y = 40; y < H; y += 40) a.push(y); return hlines(a); } },
    split64: { cat: "Layout", en: "Split 60/40", ar: "تقسيم 60/40", make: function () { return [L(W * 0.6, 0, W * 0.6, H)]; } },
    ig31: { cat: "Social", en: "IG 3×1", ar: "إنستجرام 3×1", make: function () { return vlines(split(3, W)); } },
    iso: { cat: "Geometry", en: "Isometric", ar: "أيزومتريك", make: iso },
    tri: { cat: "Geometry", en: "Triangles", ar: "مثلثات", make: triangles },
    dots: { cat: "Geometry", en: "Dot Grid", ar: "شبكة نقط", make: dots },
    polar: { cat: "Geometry", en: "Polar", ar: "قطبي", make: polar },
    p1: { cat: "Perspective", en: "1-Point", ar: "منظور نقطة واحدة", make: perspective1 },
    p2: { cat: "Perspective", en: "2-Point", ar: "منظور نقطتين", make: perspective2 },
  };
  var CAT_AR = { Composition: "تكوين", Layout: "تخطيط", Social: "سوشيال", Geometry: "هندسي", Perspective: "منظور" };
  var label = function (k) { return isAr ? GRIDS[k].ar : GRIDS[k].en; };
  var catLabel = function (c) { return isAr ? CAT_AR[c] : c; };

  // sample poster under the grid
  var POSTER = '<defs><linearGradient id="ggbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3142"/><stop offset="1" stop-color="#1b2030"/></linearGradient>' +
    '<radialGradient id="ggsun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffc27a"/><stop offset="1" stop-color="#ef8f3c"/></radialGradient></defs>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#ggbg)"/>' +
    '<rect y="' + Math.round(H * PHI) + '" width="' + W + '" height="' + Math.round(H * (1 - PHI)) + '" fill="#161b27"/>' +
    '<circle cx="' + Math.round(W * PHI + 150) + '" cy="' + Math.round(H * 0.4) + '" r="200" fill="url(#ggsun)"/>' +
    '<rect x="110" y="110" width="330" height="16" rx="8" fill="#c9d1e3" opacity=".8"/>' +
    '<rect x="110" y="' + Math.round(H * 0.7) + '" width="740" height="44" rx="10" fill="#eef1f7"/>' +
    '<rect x="110" y="' + Math.round(H * 0.7 + 66) + '" width="520" height="44" rx="10" fill="#eef1f7"/>' +
    '<rect x="110" y="' + Math.round(H * 0.7 + 150) + '" width="190" height="52" rx="26" fill="#f5c242"/>';

  function drawInto(g, keys, opts) {
    opts = opts || {};
    var html = "";
    keys.forEach(function (k, gi) {
      var shapes = GRIDS[k].make();
      var step = Math.min(0.06, 1.1 / shapes.length);
      html += '<g class="gl" data-k="' + k + '">' + shapes.map(function (s, i) {
        return s.replace(/^<(\w+)/, '<$1 style="--d:' + ((opts.base || 0) + gi * 0.15 + i * step).toFixed(3) + 's"');
      }).join("") + "</g>";
    });
    g.innerHTML = html;
    if (reduce) return;
    g.classList.remove("go");
    void g.getBBox; // force style recalc before replaying the animation
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add("go"); }); });
  }

  function svgShell(el) {
    el.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" role="img">' + POSTER + '<g class="grid"></g></svg>';
    return el.querySelector(".grid");
  }

  // ---------- hero trailer ----------
  var hero = document.getElementById("ggHero");
  if (hero) {
    var hg = svgShell(hero.querySelector(".ggCanvas"));
    var nameEl = hero.querySelector(".ggName"), catEl = hero.querySelector(".ggCat"), numEl = hero.querySelector(".ggNum");
    var seq = ["thirds", "golden", "spiral", "col12", "modular", "diag", "iso", "p1", "polar", "gtri", "p2", "dots"];
    var idx = 0, timer = null, visible = true;
    var show = function () {
      var k = seq[idx % seq.length];
      drawInto(hg, [k]);
      nameEl.textContent = label(k);
      catEl.textContent = catLabel(GRIDS[k].cat);
      numEl.textContent = String((idx % seq.length) + 1).padStart(2, "0");
      hero.querySelector(".ggHud").classList.remove("flash"); void hero.offsetWidth; hero.querySelector(".ggHud").classList.add("flash");
      idx++;
    };
    var loop = function () { clearInterval(timer); if (!reduce && visible) timer = setInterval(show, 2600); };
    show(); loop();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; loop(); }).observe(hero);
    document.addEventListener("visibilitychange", function () { visible = !document.hidden; loop(); });
  }

  // ---------- playground ----------
  var play = document.getElementById("ggPlay");
  if (play) {
    var pg = svgShell(play.querySelector(".ggCanvas"));
    var on = ["thirds", "spiral"];
    var btnBox = play.querySelector(".ggBtns");
    var cats = ["Composition", "Layout", "Social", "Geometry", "Perspective"];
    cats.forEach(function (c) {
      var wrap = document.createElement("div");
      wrap.className = "ggGroup";
      wrap.innerHTML = '<div class="ggGroupName">' + catLabel(c) + "</div>";
      Object.keys(GRIDS).filter(function (k) { return GRIDS[k].cat === c; }).forEach(function (k) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = label(k);
        b.dataset.k = k;
        b.addEventListener("click", function () {
          var i = on.indexOf(k);
          if (i >= 0) on.splice(i, 1); else on.push(k);
          render(k);
        });
        wrap.appendChild(b);
      });
      btnBox.appendChild(wrap);
    });
    var render = function () {
      drawInto(pg, on);
      [].forEach.call(btnBox.querySelectorAll("button"), function (b) { b.classList.toggle("on", on.indexOf(b.dataset.k) >= 0); });
      play.querySelector(".ggCount").textContent = on.length;
    };
    play.querySelectorAll(".ggSw button").forEach(function (b) {
      b.addEventListener("click", function () {
        play.style.setProperty("--gline", b.dataset.c);
        play.querySelectorAll(".ggSw button").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
    play.querySelector(".ggOp").addEventListener("input", function (e) { play.style.setProperty("--op", e.target.value / 100); });
    play.querySelector(".ggClear").addEventListener("click", function () { on = []; render(); });
    render();
  }

  // ---------- counters ----------
  var nums = document.querySelectorAll("[data-count]");
  var run = function (el) {
    var end = +el.dataset.count, t0 = null;
    if (reduce) { el.textContent = end; return; }
    var tick = function (t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  } else nums.forEach(run);

  // ---------- trailer video: play while on screen ----------
  var vid = document.getElementById("ggVideo");
  if (vid && "IntersectionObserver" in window && !reduce) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause();
    }, { threshold: 0.5 }).observe(vid);
  }
})();
