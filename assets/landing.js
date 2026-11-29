/* Glypho page: animated "Photoshop" hero, brand marquee, live icon demo, counters. */
(function () {
  "use strict";
  var ICONS = window.DEMO_ICONS || [];
  var BRANDS = window.DEMO_BRANDS || [];
  var AR = window.AR_DICT || {};
  var isAr = document.documentElement.lang === "ar";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var icon = function (inner, size, color) {
    return '<svg viewBox="0 0 256 256" width="' + size + '" height="' + size + '" fill="' + (color || "currentColor") + '" aria-hidden="true">' + inner + "</svg>";
  };
  // brand art is a full <svg>; give it a size
  var brand = function (svg, size) { return svg.replace("<svg ", '<svg width="' + size + '" height="' + size + '" aria-hidden="true" '); };
  var byKey = {};
  BRANDS.forEach(function (b) { byKey[b[0]] = b; });
  var findIcon = function (n) { return ICONS.find(function (i) { return i[0] === n; }); };

  // unified item list for the demo: [kind, key, label, cat, tags, art]
  var ITEMS = BRANDS.map(function (b) { return ["brand", b[0], b[1], "brands", b[0] + " " + b[1] + " " + b[2] + " logo brand social", b[3]]; })
    .concat(ICONS.map(function (i) { return ["icon", i[0], i[0].replace(/-/g, " "), i[1], i[0] + " " + i[2], i[3]]; }));
  var draw = function (it, size, color) { return it[0] === "brand" ? brand(it[5], size) : icon(it[5], size, color); };

  // ---------- brand marquee ----------
  document.querySelectorAll(".bMarquee .track").forEach(function (t, row) {
    var list = BRANDS.filter(function (_, i) { return i % 2 === row; });
    var html = list.map(function (b) { return '<span class="bChip" title="' + b[1] + '">' + brand(b[3], 30) + "<em>" + b[1] + "</em></span>"; }).join("");
    t.innerHTML = html + html;
  });

  // ---------- animated hero: a mini Photoshop with the Glypho panel ----------
  var mGrid = $("mGrid"), mQ = $("mQ"), mCanvas = $("mCanvas");
  if (mGrid && ITEMS.length) {
    var SCRIPT = [
      { q: "instagram", pick: "instagram", at: [24, 26] },
      { q: isAr ? "قلب" : "heart", pick: "heart", at: [62, 22], color: "#ff4d6d" },
      { q: "youtube", pick: "youtube", at: [40, 62] },
      { q: isAr ? "قهوة" : "coffee", pick: "coffee", at: [74, 64], color: "#f5a524" },
      { q: "whatsapp", pick: "whatsapp", at: [16, 70] },
      { q: "star", pick: "star", at: [82, 30], color: "#ffd43b" },
    ];
    var search = function (q) {
      var t = terms(q);
      return ITEMS.filter(function (it) { var h = (it[1] + " " + it[4]).toLowerCase(); return t.some(function (w) { return h.indexOf(w) >= 0; }); });
    };
    var fill = function (list, pickKey) {
      var extra = ITEMS.filter(function (it) { return list.indexOf(it) < 0; });
      var shown = list.slice(0, 12).concat(extra.slice(0, Math.max(0, 12 - list.length)));
      mGrid.innerHTML = shown.map(function (it) { return '<span class="mTile' + (it[1] === pickKey ? " hit" : "") + '">' + draw(it, 22, "#c9d4ef") + "</span>"; }).join("");
    };
    fill(ITEMS.slice(0, 12), "");
    var step = 0, busy = false;
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var run = async function () {
      if (busy) return; busy = true;
      var s = SCRIPT[step % SCRIPT.length];
      if (step % SCRIPT.length === 0 && step) { mCanvas.querySelectorAll(".placed").forEach(function (p) { p.classList.add("out"); }); await wait(400); mCanvas.innerHTML = ""; }
      mQ.textContent = "";
      for (var i = 0; i < s.q.length; i++) { mQ.textContent += s.q[i]; await wait(70); }
      var res = search(s.q);
      var it = res.find(function (x) { return x[1] === s.pick; }) || res[0];
      fill(res, it && it[1]);
      await wait(650);
      var hit = mGrid.querySelector(".hit");
      if (hit && it) {
        hit.classList.add("press");
        var a = hit.getBoundingClientRect(), c = mCanvas.getBoundingClientRect();
        var fly = document.createElement("span");
        fly.className = "fly";
        fly.innerHTML = draw(it, 22, s.color);
        fly.style.left = a.left - c.left + "px"; fly.style.top = a.top - c.top + "px";
        mCanvas.appendChild(fly);
        await wait(30);
        var tx = (c.width * s.at[0]) / 100 - (a.left - c.left), ty = (c.height * s.at[1]) / 100 - (a.top - c.top);
        fly.style.transform = "translate(" + tx + "px," + ty + "px) scale(2.6)";
        await wait(650);
        fly.remove();
        var placed = document.createElement("span");
        placed.className = "placed";
        placed.style.left = s.at[0] + "%"; placed.style.top = s.at[1] + "%";
        placed.innerHTML = draw(it, 58, s.color);
        mCanvas.appendChild(placed);
      }
      step++; busy = false;
    };
    if (!reduce) {
      var timer = null, start = function () { if (!timer) { run(); timer = setInterval(run, 2900); } }, stop = function () { clearInterval(timer); timer = null; };
      if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(mCanvas); else start();
    } else {
      SCRIPT.forEach(function (s) { var it = byKey[s.pick] ? ITEMS.find(function (x) { return x[1] === s.pick; }) : ITEMS.find(function (x) { return x[1] === s.pick; }); if (!it) return; var p = document.createElement("span"); p.className = "placed"; p.style.left = s.at[0] + "%"; p.style.top = s.at[1] + "%"; p.innerHTML = draw(it, 58, s.color); mCanvas.appendChild(p); });
    }
  }

  // Arabic words → English search terms (same dictionary the plugin uses)
  function terms(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    if (!/[؀-ۿ]/.test(q)) return [q];
    var out = [];
    Object.keys(AR).forEach(function (k) {
      if (k === q || (q.length >= 2 && k.indexOf(q) === 0)) out = out.concat(AR[k].split(" "));
    });
    return out.length ? out : ["\u0000"];
  }

  // ---------- counters ----------
  var nums = document.querySelectorAll("[data-count]");
  var count = function (el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = null;
    var fmt = function (n) { return n.toLocaleString("en-US") + suf; };
    if (reduce) { el.textContent = fmt(end); return; }
    var tick = function (t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1500); el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io.unobserve(e.target); } }); }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  // ---------- promo video: play while on screen ----------
  var pv = $("promoVideo");
  if (pv && "IntersectionObserver" in window && !reduce) {
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = pv.play(); if (p && p.catch) p.catch(function () {}); } else pv.pause(); }, { threshold: 0.5 }).observe(pv);
  }

  // ---------- live demo ----------
  var grid = $("dgrid");
  if (!grid) return;
  var CAT_AR = { all: "الكل", brands: "شعارات البراندات", nature: "طبيعة", shapes: "أشكال", faces: "وجوه", social: "سوشيال", arrows: "أسهم", tech: "تقنية", commerce: "تجارة", media: "ميديا", maps: "خرايط", office: "مكتب", other: "متنوع" };
  var CAT_EN = { brands: "Brand logos" };
  var COLORS = ["original", "#111827", "#1f7bff", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#ffffff"];
  var S = { q: "", cat: "all", sel: ITEMS[0], color: "original", size: 96 };

  var cats = ["all"];
  ITEMS.forEach(function (i) { if (cats.indexOf(i[3]) < 0) cats.push(i[3]); });
  cats.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = isAr ? (CAT_AR[c] || c) : (CAT_EN[c] || c);
    b.dataset.cat = c;
    if (c === "brands") b.className = "hot";
    b.addEventListener("click", function () { S.cat = c; render(); });
    $("cats").appendChild(b);
  });

  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    if (c === "original") { b.className = "orig"; b.title = isAr ? "الألوان الأصلية" : "Original colors"; b.setAttribute("aria-label", b.title); }
    else { b.style.background = c; b.setAttribute("aria-label", c); }
    b.addEventListener("click", function () { S.color = c; preview(); });
    $("sw").appendChild(b);
  });

  function render() {
    var t = terms(S.q);
    var shown = ITEMS.filter(function (it) {
      if (S.cat !== "all" && it[3] !== S.cat) return false;
      if (!t.length) return true;
      var hay = (it[1] + " " + it[2] + " " + it[4]).toLowerCase();
      return t.some(function (w) { return hay.indexOf(w) >= 0; });
    });
    grid.innerHTML = "";
    shown.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.title = it[2];
      b.setAttribute("aria-label", it[2]);
      b.innerHTML = draw(it, 26);
      if (it === S.sel) b.className = "on";
      b.addEventListener("click", function () { S.sel = it; render(); });
      grid.appendChild(b);
    });
    $("dempty").hidden = shown.length > 0;
    [].forEach.call($("cats").children, function (b) { b.classList.toggle("on", b.dataset.cat === S.cat); });
    preview();
  }

  function preview() {
    var it = S.sel;
    if (!it) return;
    var col = S.color === "original" ? (it[0] === "brand" ? null : "#1f7bff") : S.color;
    var html = draw(it, S.size, col || undefined);
    // recolor a brand logo: paint the colored parts one color, keep white details
    if (it[0] === "brand" && col) html = html.replace(/(fill|stop-color)="(?!none|#fff"|#ffffff"|white")[^"]*"/gi, '$1="' + col + '"').replace(/<svg /, '<svg fill="' + col + '" ');
    $("dprev").innerHTML = html;
    var d = $("dprev").firstChild; if (d) { d.classList.remove("popIn"); void d.getBoundingClientRect(); d.classList.add("popIn"); }
    $("dname").textContent = it[2];
    $("szv").textContent = S.size;
    [].forEach.call($("sw").children, function (b, k) { b.classList.toggle("on", COLORS[k] === S.color); });
  }

  var qT;
  $("q").addEventListener("input", function (e) {
    clearTimeout(qT);
    qT = setTimeout(function () { S.q = e.target.value; render(); }, 120);
  });
  $("sz").addEventListener("input", function (e) { S.size = +e.target.value; preview(); });
  render();
})();
