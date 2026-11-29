/* Store-wide motion: sections slide in as you scroll, cards follow one by one. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sel = ".sec .eyebrow, .sec h2, .sec .sub, .sec .card, .sec .frame, .sec .steps li, .sec details, .ggStats > div, .gStats > div, .ggVideoWrap, .tl li, .bMarquee, .final h2, .final p, .final .btn, .final .pr, .about .avatar";
  var els = document.querySelectorAll(sel);
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el) {
    // stagger siblings of the same kind (cards in a grid, list items…)
    var sibs = el.parentElement ? [].filter.call(el.parentElement.children, function (c) { return c.matches(sel); }) : [];
    var i = Math.max(0, sibs.indexOf(el));
    el.style.setProperty("--rv", Math.min(i, 8) * 80 + "ms");
    el.classList.add("rv");
    io.observe(el);
  });
  // soft tilt on product cards
  document.querySelectorAll(".pcard, .prod").forEach(function (c) {
    c.addEventListener("pointermove", function (ev) {
      var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
      c.style.transform = "perspective(900px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-3px)";
    });
    c.addEventListener("pointerleave", function () { c.style.transform = ""; });
  });
})();
