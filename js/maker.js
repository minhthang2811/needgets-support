// The free wallpaper maker. The picture is drawn, and any photo read, in the visitor's own browser.
(function () {
  "use strict";
  var N = window.Needgets, form = document.querySelector("[data-maker]");
  if (!N || !form) return;
  var lang = document.documentElement.lang === "vi" ? "vi" : "en", vi = lang === "vi";
  var live = document.querySelector("[data-live]"), canvas = live.querySelector("canvas"), dateLine = live.querySelector(".lock-date");
  var sizes = form.elements.size, today = N.today(), photo = null;
  var say = vi
    ? { sized: "iPhone này", own: "Ngày của mình", exam: "Thi THPT", valentine: "Valentine", saving: "Đang vẽ…", file: "needgets-hinh-nen", none: "Ảnh này không mở được. Bạn thử ảnh khác nhé." }
    : { sized: "This iPhone", own: "My big day", exam: "Exam day", valentine: "Valentine’s Day", saving: "Drawing…", file: "needgets-wallpaper", none: "That photo couldn’t be opened. Try another one." };

  var isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // This iPhone's own size comes first, so nobody on a phone has to know it.
  if (/iPhone/.test(navigator.userAgent)) {
    var w = Math.round(Math.min(screen.width, screen.height) * devicePixelRatio), h = Math.round(Math.max(screen.width, screen.height) * devicePixelRatio);
    sizes.add(new Option(say.sized + " (" + w + " × " + h + ")", w + "x" + h), 0);
    sizes.selectedIndex = 0;
  }

  function next(month, day) {
    var date = { y: today.y, m: month, d: day };
    return N.between(today, date) < 0 ? { y: today.y + 1, m: month, d: day } : date;
  }
  function iso(day) { return day.y + "-" + String(day.m).padStart(2, "0") + "-" + String(day.d).padStart(2, "0"); }

  function target() {
    switch (form.elements.event.value) {
      case "tet": var tet = N.nextTet(today); return { day: tet.day, title: vi ? "Tết " + N.yearName(tet.lunarYear, "vi") : "Lunar New Year", tet: true };
      case "exam": var exam = next(6, 11); return { day: exam, title: say.exam + " " + exam.y };
      case "valentine": return { day: next(2, 14), title: say.valentine };
      case "own": return { day: N.parse(form.elements.date.value) || N.add(today, 30), title: form.elements.title.value.trim() || say.own };
      default: return null;
    }
  }

  function options() {
    return {
      style: form.elements.style.value, palette: form.elements.color.value, day: today, lang: lang, target: target(),
      lunar: form.elements.lunar.checked, photo: photo, still: true
    };
  }

  function show() {
    var countdown = form.elements.style.value === "countdown", none = form.querySelector('input[name="event"][value="none"]');
    // A countdown needs a day to count to.
    none.disabled = countdown;
    none.parentNode.hidden = countdown;
    if (countdown && none.checked) form.querySelector('input[name="event"][data-first]').checked = true;
    form.querySelector("[data-own]").hidden = form.elements.event.value !== "own";
    form.querySelector("[data-lunar]").hidden = form.elements.style.value !== "month";
    var palette = N.draw(canvas, 660, 1434, options());
    live.setAttribute("data-light", String(!palette.dark));
    dateLine.textContent = N.lockDate(today, lang);
  }

  // Links can open a chosen wallpaper: ?style=dots|countdown|month, &event=tet|exam|valentine|own|none, &color=jade
  new URLSearchParams(location.search).forEach(function (value, name) {
    if (["style", "event", "color"].indexOf(name) < 0) return;
    form.querySelectorAll('input[name="' + name + '"]').forEach(function (input) { if (input.value === value) input.checked = true; });
  });
  form.elements.date.min = iso(N.add(today, 1));
  if (!form.elements.date.value) form.elements.date.value = iso(N.add(today, 30));

  form.addEventListener("input", function (event) { if (event.target.type !== "file") show(); });
  form.addEventListener("submit", function (event) { event.preventDefault(); save(); });

  var note = form.querySelector("[data-photo-note]"), clear = form.querySelector("[data-photo-clear]"), noteText = note.textContent;
  form.elements.photo.addEventListener("change", function () {
    var file = this.files && this.files[0];
    if (!file) return;
    var image = new Image(), url = URL.createObjectURL(file);
    image.onload = function () { photo = image; clear.hidden = false; note.textContent = noteText; show(); };
    image.onerror = function () { URL.revokeObjectURL(url); note.textContent = say.none; };
    image.src = url;
  });
  clear.addEventListener("click", function () {
    photo = null;
    form.elements.photo.value = "";
    clear.hidden = true;
    show();
  });

  // Saving -------------------------------------------------------------------------------------------------------

  var button = form.querySelector("[data-save]"), label = button.querySelector("[data-label]"), labelText = label.textContent;

  function save() {
    var size = sizes.value.split("x").map(Number), sheet = document.createElement("canvas");
    button.disabled = true;
    label.textContent = say.saving;
    N.draw(sheet, size[0], size[1], options());
    sheet.toBlob(function (blob) {
      button.disabled = false;
      label.textContent = labelText;
      if (!blob) return;
      var file = null;
      try { file = new File([blob], say.file + ".jpg", { type: "image/jpeg" }); } catch (error) { file = null; }
      if (isApple && file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).then(done, function (error) {
          if (error && error.name === "AbortError") return;
          hold(sheet);
        });
      } else if (isApple) {
        // Browsers inside Facebook, TikTok or Zalo can't share or download: there the picture is saved by hand.
        hold(sheet);
      } else {
        var link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = say.file + ".jpg";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 60000);
        done();
      }
    }, "image/jpeg", 0.95);
  }

  function hold(sheet) {
    var dialog = document.querySelector("[data-saver]");
    dialog.querySelector("img").src = sheet.toDataURL("image/jpeg", 0.92);
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
    dialog.addEventListener("close", done, { once: true });
  }

  function done() {
    var panel = document.querySelector("[data-next]");
    panel.hidden = false;
    panel.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  show();
})();
