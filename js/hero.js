/* Hero: two path-traced stills of one beach. One has the bill rolled up, one has it laid out.
   The roll is cut from the second still and moved toward the camera in true perspective,
   uncovering the printed paper behind it. Scene units are 2300 by 1400; paper data starts at x 700. */
(function () {
  "use strict";
  var M = /*DATA*/{"e":[760,800,840,600],"b":[802,1272,798,128],"cam":[-6.43,1452,1.6,500],"s":[0.14,2.62]}/*END*/;
  var hero = document.querySelector(".hero"), stage = hero && hero.querySelector(".stage"); if (!stage || !M) { return; }
  var cv = stage.querySelector("canvas"), g = cv.getContext("2d"), grab = stage.querySelector(".grab"), tag = stage.querySelector(".tag"), lab = tag.querySelector("span"), val = tag.querySelector("b");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var LINES = [["Room", 400, .31], ["Resort fee", 450, .61], ["Parking", 495, .91], ["Taxes", 579, 1.21], ["Breakfast", 643, 1.51], ["Dinner", 793, 1.81]];
  var CY = M.cam[0], FP = M.cam[1], CH = M.cam[2], HR = M.cam[3], S0 = M.s[0], S1 = M.s[1], E = M.e, B = M.b;
  var W = 0, k = 1, pos = 0, want = 0, mode = "wait", t0 = 0, prev = 0, raf = 0, seen = true, drag = null, used = false, ready = false, full = new Image(), roll = new Image();
  function rad(s) { return Math.sqrt(0.028 * 0.028 + (3.55 - s) * 0.0021 / Math.PI * 2.2); }
  function row(s) { return HR + FP * CH / (-1.02 - s - CY); }
  var R0 = row(S0), R1 = row(S1), D1 = -1.02 - S1 - CY;
  function sAt(y) { return -1.02 - CY - FP * CH / (y - HR); }
  function mid(s) { var y = -1.02 - s; return 1090 + FP * (-0.035 * (-0.62 - y) + 0.05) / (y - CY); }
  function size() { W = stage.clientWidth; k = Math.min(1, W * Math.min(1.75, window.devicePixelRatio || 1) / 2300); cv.width = Math.round(E[2] * k); cv.height = Math.round(E[3] * k); put(); }
  function put() {
    if (!ready || !W) { return; }
    var y = R0 + (R1 - R0) * pos, s = sAt(y), z = D1 / (-1.02 - s - CY), v = z * rad(s) / rad(S1), u = W / 2300, c = mid(s), h = y - 24 * z - E[1];
    g.setTransform(k, 0, 0, k, -E[0] * k, -E[1] * k); g.clearRect(E[0], E[1], E[2], E[3]); g.imageSmoothingQuality = "high";
    g.drawImage(full, 0, 0, full.width, full.height * h / E[3], E[0], E[1], E[2], h);
    g.drawImage(roll, c + (B[0] - mid(S1)) * z, y + (B[1] - R1) * v, B[2] * z, B[3] * v);
    var n = -1; LINES.forEach(function (l, i) { if (s > l[2] + 0.3) { n = i; } });
    lab.textContent = n < 0 ? "Unroll the sample bill" : pos > 0.97 ? "One sample night" : "Sample bill so far"; val.textContent = n < 0 ? "$0" : "$" + LINES[n][1];
    grab.setAttribute("aria-valuenow", String(n + 1)); grab.setAttribute("aria-valuetext", n < 0 ? "Bill rolled up" : LINES[n][0] + ". Sample total $" + LINES[n][1]);
    var hw = 0.41 * FP / (-1.02 - s - CY), gh = Math.max(56, 90 * z * u), gx = (c + 700 - hw) * u, gy = (y - 22 * z) * u - gh / 2;
    grab.style.width = 2 * hw * u + "px"; grab.style.height = gh + "px"; grab.style.transform = "translate(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px)";
    var tw = tag.offsetWidth, tx, ty;
    if (innerWidth <= 960) { tx = 1794 * u - tw / 2; ty = 752 * u; }  /* on the tablecloth */
    else { tx = Math.min(stage.parentNode.getBoundingClientRect().right - stage.getBoundingClientRect().left - tw - 10, gx + 2 * hw * u + 14); ty = gy - tag.offsetHeight * 0.6; }
    tag.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px)";
  }
  function frame(t) {
    raf = 0; if (!seen || document.hidden) { return; }
    var dt = Math.max(1, Math.min(50, t - prev)); prev = t;
    if (mode === "roll") { var e = Math.min(1, Math.max(0, t - t0) / 3000); want = pos = 1 - Math.pow(1 - e, 2.4); if (e >= 1) { mode = "rest"; t0 = t; } }
    else {
      if (!used) { var c = ((t - t0) / 1000) % 6; want = 1 - (c > 3.2 && c < 4.6 ? 0.07 * Math.sin((c - 3.2) / 1.4 * Math.PI) : 0); }
      pos += (want - pos) * (1 - Math.exp(-dt / (drag ? 40 : 130)));
    }
    put();
    if (used && !drag && Math.abs(want - pos) < 0.0005) { return; }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && ready) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
  function start() {
    ready = true; grab.hidden = false; tag.hidden = false;
    if (calm.matches) { used = true; mode = "rest"; pos = want = 1; size(); return; }
    mode = "roll"; t0 = performance.now(); size(); go();
  }
  function py(e) { var r = stage.getBoundingClientRect(); return (e.clientY - r.top) / r.height * 1400; }
  function lim(v) { return Math.max(0, Math.min(1, v)); }
  grab.addEventListener("pointerdown", function (e) { used = true; mode = "rest"; want = pos; drag = [R0 + (R1 - R0) * pos - py(e)]; try { grab.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } e.preventDefault(); grab.focus({ preventScroll: true }); go(); });
  grab.addEventListener("pointermove", function (e) { if (drag) { want = lim((py(e) + drag[0] - R0) / (R1 - R0)); go(); } });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { grab.addEventListener(n, function () { drag = null; }); });
  grab.addEventListener("keydown", function (e) {
    var d = { ArrowDown: 1, ArrowRight: 1, PageDown: 2, ArrowUp: -1, ArrowLeft: -1, PageUp: -2, Home: -99, End: 99 }[e.key]; if (!d) { return; }
    e.preventDefault(); used = true; mode = "rest"; want = lim(want + d / 6); go();
  });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } }, { threshold: 0.02 }).observe(hero); }
  document.addEventListener("visibilitychange", go);
  addEventListener("resize", function () { if (ready) { size(); go(); } });
  var left = 2; function got() { if (!--left) { start(); } }
  full.onload = roll.onload = got; full.src = "/img/bill.webp"; roll.src = "/img/roll.webp";
})();
