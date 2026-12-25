(function () {
  "use strict";
  var b = document.querySelector(".menu"), n = document.getElementById("nav");
  if (b && n) {
    var set = function (o) { n.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); b.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
    b.addEventListener("click", function () { set(!n.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && n.classList.contains("open")) { set(false); b.focus(); } });
    document.addEventListener("click", function (e) { if (n.classList.contains("open") && !e.target.closest(".top")) { set(false); } });
  }
  document.querySelectorAll("form[data-lead]").forEach(function (f) {
    var busy = false, note = f.querySelector(".msg"), btn = f.querySelector("[type=submit]"), label = btn.textContent;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (busy) { return; }
      busy = true; btn.disabled = true; btn.textContent = "Sending"; note.className = "msg"; note.textContent = "";
      var old = f.querySelector(".lead-rescue"); if (old) { old.remove(); }
      fetch(f.action, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !(j.ok || j.success === "true")) { throw new Error("send"); } });
      }).then(function () {
        
        var d = document.createElement("div"); d.className = "sent"; d.setAttribute("role", "status"); d.tabIndex = -1; d.textContent = f.getAttribute("data-done"); f.replaceWith(d); d.focus();
      }).catch(function () {
        busy = false; btn.disabled = false; btn.textContent = label; note.className = "msg err"; note.textContent = "That did not send. Your message is still here, so you can try again.";
      });
    });
  });
})();
