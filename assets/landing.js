/* Glypho landing page: live icon demo + floating hero icons. */
(function () {
  "use strict";
  var ICONS = window.DEMO_ICONS || [];
  var AR = window.AR_DICT || {};
  var isAr = document.documentElement.lang === "ar";
  var $ = function (id) { return document.getElementById(id); };
  var svg = function (inner, size, color) {
    return '<svg viewBox="0 0 256 256" width="' + size + '" height="' + size + '" fill="' + (color || "currentColor") + '" aria-hidden="true">' + inner + "</svg>";
  };

  // ---- floating icons around the hero logo ----
  var orbit = $("orbit");
  if (orbit && ICONS.length) {
    var pick = ["heart", "star", "camera", "rocket", "music-note", "chat", "shopping-cart", "lightning", "globe", "coffee"];
    var list = pick.map(function (n) { return ICONS.find(function (i) { return i[0] === n; }); }).filter(Boolean);
    list.forEach(function (ic, k) {
      var a = (k / list.length) * Math.PI * 2 - Math.PI / 2;
      var s = document.createElement("span");
      s.style.left = 50 + Math.cos(a) * 43 + "%";
      s.style.top = 50 + Math.sin(a) * 43 + "%";
      s.style.animationDelay = (k * -0.6) + "s";
      s.innerHTML = svg(ic[3], 24);
      orbit.appendChild(s);
    });
  }

  // ---- live demo ----
  var grid = $("dgrid");
  if (!grid) return;
  var CAT_AR = { all: "الكل", nature: "طبيعة", shapes: "أشكال", faces: "وجوه", social: "سوشيال", arrows: "أسهم", tech: "تقنية", commerce: "تجارة", media: "ميديا", maps: "خرايط", office: "مكتب", other: "متنوع" };
  var COLORS = ["#111827", "#1f7bff", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#ffffff"];
  var S = { q: "", cat: "all", sel: ICONS.find(function (i) { return i[0] === "heart"; }) || ICONS[0], color: "#1f7bff", size: 96 };

  var cats = ["all"];
  ICONS.forEach(function (i) { if (cats.indexOf(i[1]) < 0) cats.push(i[1]); });
  cats.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = isAr ? (CAT_AR[c] || c) : c;
    b.dataset.cat = c;
    b.addEventListener("click", function () { S.cat = c; render(); });
    $("cats").appendChild(b);
  });

  COLORS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.style.background = c;
    b.setAttribute("aria-label", c);
    b.addEventListener("click", function () { S.color = c; preview(); });
    $("sw").appendChild(b);
  });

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

  function render() {
    var t = terms(S.q);
    var shown = ICONS.filter(function (i) {
      if (S.cat !== "all" && i[1] !== S.cat) return false;
      if (!t.length) return true;
      var hay = (i[0] + " " + i[2]).toLowerCase();
      return t.some(function (w) { return hay.indexOf(w) >= 0; });
    });
    grid.innerHTML = "";
    shown.forEach(function (ic) {
      var b = document.createElement("button");
      b.type = "button";
      b.title = ic[0].replace(/-/g, " ");
      b.setAttribute("aria-label", b.title);
      b.innerHTML = svg(ic[3], 24);
      if (ic === S.sel) b.className = "on";
      b.addEventListener("click", function () { S.sel = ic; render(); });
      grid.appendChild(b);
    });
    $("dempty").hidden = shown.length > 0;
    [].forEach.call($("cats").children, function (b) { b.classList.toggle("on", b.dataset.cat === S.cat); });
    preview();
  }

  function preview() {
    if (!S.sel) return;
    $("dprev").innerHTML = svg(S.sel[3], S.size, S.color);
    $("dname").textContent = S.sel[0].replace(/-/g, " ");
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
