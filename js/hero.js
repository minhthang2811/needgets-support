// The Lock Screen at the top of the home page: pick a wallpaper, then pull the slider and watch the days go by.
(function () {
  "use strict";
  var N = window.Needgets, live = document.querySelector("[data-live]");
  if (!N || !live) return;
  var lang = document.documentElement.lang === "vi" ? "vi" : "en", vi = lang === "vi";
  var canvas = live.querySelector("canvas"), dateLine = live.querySelector(".lock-date");
  var slider = document.querySelector("[data-days]"), output = document.querySelector("[data-days-out]");
  var today = N.today(), tet = N.nextTet(today);
  var target = { day: tet.day, title: vi ? "Tết " + N.yearName(tet.lunarYear, "vi") : "Lunar New Year", tet: true };
  var LOOKS = { countdown: "lacquer", dots: "midnight", month: vi ? "linen" : "jade" };

  slider.max = Math.max(30, Math.min(60, N.between(today, tet.day)));

  var waiting = false;
  function show() {
    waiting = false;
    var ahead = Number(slider.value), day = N.add(today, ahead), style = document.querySelector('input[name="look"]:checked').value;
    var palette = N.draw(canvas, 580, 1260, { style: style, palette: LOOKS[style], day: day, lang: lang, target: target, lunar: vi });
    live.setAttribute("data-light", String(!palette.dark));
    dateLine.textContent = N.lockDate(day, lang);
    var name = ahead === 0 ? (vi ? "Hôm nay" : "Today") : ahead === 1 ? (vi ? "Ngày mai" : "Tomorrow") : vi ? ahead + " ngày nữa" : "In " + ahead + " days";
    output.textContent = name;
    slider.setAttribute("aria-valuetext", name + ", " + N.longDate(day, lang));
  }
  function later() { if (!waiting) { waiting = true; requestAnimationFrame(show); } }

  slider.addEventListener("input", later);
  document.querySelectorAll('input[name="look"]').forEach(function (input) { input.addEventListener("change", later); });
  show();
})();
