/* Hawaii trip cost estimator. Runs in the browser; nothing is sent anywhere. */
(function () {
  "use strict";
  var form = document.getElementById("calc"); if (!form) { return; }
  var $ = function (i) { return document.getElementById(i); };
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var num = function (i) { var v = parseFloat($(i).value); return isFinite(v) && v > 0 ? v : 0; };
  $("food-style").addEventListener("change", function () { $("food").value = this.value; update(); });
  function update() {
    var n = num("nights"), a = num("adults"), k = num("kids"), days = n + 1;
    var r = { room: num("room") * n, fee: num("fee") * n };
    r.taxes = (r.room + r.fee) * num("tax") / 100;
    r.parking = num("parking") * n + num("car");
    r.meals = num("food") * days * (a + k * 0.6);
    r.drinks = num("drinks") * days * a;
    r.tips = (r.meals + r.drinks) * num("tip") / 100;
    r.fun = num("fun") * (a + k);
    var total = 0; Object.keys(r).forEach(function (x) { total += r[x]; $("o-" + x).textContent = usd(r[x]); });
    $("o-total").textContent = usd(total);
    $("o-pppn").textContent = (a + k) && n ? usd(total / (a + k) / n) : "$0";
    var q = num("ai"), s = "Room alone: " + usd(r.room) + ". Everything else: " + usd(total - r.room) + ". Food is counted for " + days + " days, because you eat on the day you leave.";
    if (q) { var d = total - q; s += Math.abs(d) < 1 ? " That matches your all-inclusive quote." : " That is " + usd(Math.abs(d)) + (d > 0 ? " more than" : " less than") + " your all-inclusive quote. Check that both sides include tips, transfers and tours, and add the flights."; }
    $("o-say").textContent = s;
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  $("print").addEventListener("click", function () { window.print(); });
  update();
})();
