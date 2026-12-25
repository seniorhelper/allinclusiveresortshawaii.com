(function () {
  "use strict";
  var f = document.getElementById("tie"); if (!f) { return; }
  var n = function (i) { var v = parseFloat(document.getElementById(i).value); return isFinite(v) ? v : 0; };
  function run() {
    var k = Math.max(1, n("tn")), left = (n("tq") - n("to") - n("ta")) / k / (1 + n("tt") / 100) - n("tf");
    document.getElementById("t1").textContent = left > 0 ? "$" + Math.round(left).toLocaleString("en-US") : "None";
    document.getElementById("t2").textContent = left > 0 ? "Before tax and resort fee. A Hawaii room above this rate costs more than the all-inclusive. A room below it costs less." : "Even a free room would not tie. Your Hawaii fees, food and extras already pass the all-inclusive total.";
  }
  f.addEventListener("input", run); f.addEventListener("submit", function (e) { e.preventDefault(); }); run();
})();
