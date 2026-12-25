(function () {
  "use strict";
  var f = document.getElementById("rate"); if (!f) { return; }
  var $ = function (i) { return document.getElementById(i); };
  var N = [["br", "Breakfast every day"], ["lu", "Lunch every day"], ["di", "Dinner every day"], ["so", "Soft drinks and coffee"], ["al", "Alcohol"], ["ti", "Tips"], ["fe", "Resort fee"], ["tx", "Lodging taxes"], ["pk", "Parking"]];
  function run() {
    var v = {}, yes = 0, ask = [], dl = $("v-l"); dl.textContent = "";
    N.forEach(function (n) {
      var c = f.querySelector("input[name=" + n[0] + "]:checked").value; v[n[0]] = c; if (c === "y") { yes++; } if (c === "q") { ask.push(n[1]); }
      var r = document.createElement("div"), t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = n[1]; d.textContent = c === "y" ? "PREPAID" : c === "n" ? "YOU PAY" : "ASK"; r.append(t, d); dl.append(r);
    });
    var meals = [v.br, v.lu, v.di], core = meals.concat(v.so, v.al), h, p;
    var all = function (a) { return a.every(function (x) { return x === "y"; }); }, any = function (a, k) { return a.indexOf(k) > -1; };
    if (ask.length === 9) { h = "MARK THE LINES ABOVE"; p = "Until the hotel confirms them, treat every line as extra."; }
    else if (all(core)) { h = all([v.fe, v.tx, v.ti]) ? "YES. THIS IS ALL-INCLUSIVE" : "CLOSE TO ALL-INCLUSIVE"; p = "Every meal and drink is prepaid. " + (v.pk === "n" ? "Parking is still extra. " : "") + "Get the list in writing, because this is rare in Hawaii."; }
    else if (any(core, "q") && !any(core, "n")) { h = "CANNOT SAY YET"; p = "The meals and drinks need a clear answer. Send the email below."; }
    else if (all(meals)) { h = "FULL MEAL PLAN, NOT ALL-INCLUSIVE"; p = "Three meals are prepaid. Budget for the lines marked YOU PAY or ASK."; }
    else if (any(meals, "y")) { h = "PART MEAL PLAN, NOT ALL-INCLUSIVE"; p = "Some food is prepaid. Plan the rest of your meals as a separate cost."; }
    else { h = any(meals, "q") ? "NOT ALL-INCLUSIVE SO FAR" : "THIS IS A ROOM RATE"; p = "No meals are confirmed as prepaid. Add food, drinks and tips to the price before you compare."; }
    $("v-h").textContent = h; $("v-p").textContent = yes + " of 9 lines prepaid. " + p;
    var pre = N.filter(function (n) { return v[n[0]] === "y"; }).map(function (n) { return n[1]; });
    $("mail").textContent = "Hello,\n\nI am looking at this rate: [rate name] for [dates], [number] adults and [number] children.\n\n" + (pre.length ? "I understand it includes:\n- " + pre.join("\n- ") + "\nPlease tell me if any of that is wrong.\n\n" : "") + (ask.length ? "Please tell me whether it includes:\n- " + ask.join("\n- ") + "\n\n" : "") + "What is the full total for the stay, with every mandatory fee and tax, and what would I still pay at the hotel?\n\nThank you,\n[your name]";
    $("copied").textContent = "";
  }
  f.addEventListener("change", run); f.addEventListener("submit", function (e) { e.preventDefault(); });
  $("copy").addEventListener("click", function () {
    var t = $("mail").textContent, ok = function () { $("copied").textContent = "Copied. Fill in the brackets before you send it."; };
    var sel = function () { var r = document.createRange(); r.selectNodeContents($("mail")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); $("copied").textContent = "The email is selected. Copy it with your keyboard or a long press."; };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, sel); } else { sel(); }
  });
  run();
})();
