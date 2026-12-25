(function () {
  "use strict";
  var f = document.getElementById("bf"); if (!f) { return; }
  var n = function (i) { var v = parseFloat(document.getElementById(i).value); return isFinite(v) && v > 0 ? v : 0; }, m = function (x) { return "$" + x.toFixed(2); };
  function run() {
    var a = n("bx") * (1 + n("bt") / 100), b = n("bp") * n("bm") * (1 + 0.04712 + 0.18), d = b - a;
    document.getElementById("b1").textContent = m(a); document.getElementById("b2").textContent = m(b);
    document.getElementById("b3").textContent = Math.abs(d) < 5 ? "Close to a tie. Take the rate only if you will eat there every morning." : d > 0 ? "The rate saves about " + m(d) + " on each morning you use it." : "Skip it. Buying breakfast yourself saves about " + m(-d) + " a night.";
  }
  f.addEventListener("input", run); f.addEventListener("submit", function (e) { e.preventDefault(); }); run();
})();
