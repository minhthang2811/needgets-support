// Draws Needgets' three web wallpapers on a canvas: the year in dots, a countdown and the month with its lunar dates.
//
// Everything happens in the visitor's browser: no font, picture or date leaves it. The layouts, colours and safe area
// follow the app's own dashboards (below the clock and the widget row, above the torch and camera buttons).
(function () {
  "use strict";

  // Lunar calendar -----------------------------------------------------------------------------------------------
  // Vietnamese lunar dates (UTC+7) after Hồ Ngọc Đức's method, which follows Meeus' "Astronomical Algorithms".
  // Checked day by day against Apple's Vietnamese calendar, 2026 to 2032 (see README).

  var ZONE = 7;
  var RAD = Math.PI / 180;

  function julian(d, m, y) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function newMoonDay(k) {
    var t = k / 1236.85, t2 = t * t, t3 = t2 * t;
    var jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3 + 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * RAD);
    var m = (359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3) * RAD;
    var mp = (306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3) * RAD;
    var f = (21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3) * RAD;
    var c = (0.1734 - 0.000393 * t) * Math.sin(m) + 0.0021 * Math.sin(2 * m) - 0.4068 * Math.sin(mp) + 0.0161 * Math.sin(2 * mp)
      - 0.0004 * Math.sin(3 * mp) + 0.0104 * Math.sin(2 * f) - 0.0051 * Math.sin(m + mp) - 0.0074 * Math.sin(m - mp)
      + 0.0004 * Math.sin(2 * f + m) - 0.0004 * Math.sin(2 * f - m) - 0.0006 * Math.sin(2 * f + mp) + 0.0010 * Math.sin(2 * f - mp)
      + 0.0005 * Math.sin(2 * mp + m);
    var delta = t < -11 ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
      : -0.000278 + 0.000265 * t + 0.000262 * t2;
    return Math.floor(jd + c - delta + 0.5 + ZONE / 24);
  }

  function sunSector(jdn) {
    var t = (jdn - 0.5 - ZONE / 24 - 2451545) / 36525, t2 = t * t;
    var m = (357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2) * RAD;
    var l = 280.46645 + 36000.76983 * t + 0.0003032 * t2
      + (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.00029 * Math.sin(3 * m);
    l = l * RAD;
    l -= Math.PI * 2 * Math.floor(l / (Math.PI * 2));
    return Math.floor(l / Math.PI * 6);
  }

  function month11(y) {
    var off = julian(31, 12, y) - 2415021, k = Math.floor(off / 29.530588853), nm = newMoonDay(k);
    return sunSector(nm) >= 9 ? newMoonDay(k - 1) : nm;
  }

  function leapOffset(a11) {
    var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = sunSector(newMoonDay(k + i));
    do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }

  // A day is { y, m, d }: a calendar day, never a moment, so daylight saving can't move it.
  function lunar(day) {
    var n = julian(day.d, day.m, day.y), k = Math.floor((n - 2415021.076998695) / 29.530588853), start = newMoonDay(k + 1);
    if (start > n) start = newMoonDay(k);
    var a11 = month11(day.y), b11 = a11, year;
    if (a11 >= start) { year = day.y; a11 = month11(day.y - 1); } else { year = day.y + 1; b11 = month11(day.y + 1); }
    var diff = Math.floor((start - a11) / 29), leap = false, month = diff + 11;
    if (b11 - a11 > 365) {
      var off = leapOffset(a11);
      if (diff >= off) { month = diff + 10; leap = diff === off; }
    }
    if (month > 12) month -= 12;
    if (month >= 11 && diff < 4) year -= 1;
    return { d: n - start + 1, m: month, leap: leap, y: year };
  }

  var STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  var BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  var ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
  function yearName(y, lang) {
    return lang === "vi" ? STEMS[(y + 6) % 10] + " " + BRANCHES[(y + 8) % 12] : "Year of the " + ANIMALS[(y + 8) % 12];
  }

  // Days ---------------------------------------------------------------------------------------------------------

  function number(day) { return Math.round(Date.UTC(day.y, day.m - 1, day.d) / 864e5); }
  function fromNumber(n) {
    var date = new Date(n * 864e5);
    return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
  }
  function add(day, count) { return fromNumber(number(day) + count); }
  function between(a, b) { return number(b) - number(a); }
  function weekday(day) { return new Date(number(day) * 864e5).getUTCDay(); }
  function today() {
    var now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  }
  function parse(text) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
    return parts ? { y: +parts[1], m: +parts[2], d: +parts[3] } : null;
  }

  // Mùng 1 Tết on or after `day`, with the days that lead up to it.
  function nextTet(day) {
    for (var i = 0; i < 400; i++) {
      var candidate = add(day, i), moon = lunar(candidate);
      if (moon.d === 1 && moon.m === 1 && !moon.leap) {
        var eve = add(candidate, -1), kitchen = add(candidate, -lunar(eve).d + 22);
        return { day: candidate, eve: eve, kitchen: kitchen, lunarYear: moon.y };
      }
    }
    return null;
  }

  // Words --------------------------------------------------------------------------------------------------------

  var WEEKDAYS = {
    vi: ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  };
  var SHORT_VI = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function longDate(day, lang) {
    return lang === "vi" ? WEEKDAYS.vi[weekday(day)] + ", " + day.d + " tháng " + day.m + ", " + day.y
      : WEEKDAYS.en[weekday(day)] + ", " + MONTHS[day.m - 1] + " " + day.d + ", " + day.y;
  }
  // The line iOS itself writes above the clock.
  function lockDate(day, lang) {
    if (lang !== "vi") return WEEKDAYS.en[weekday(day)] + ", " + MONTHS[day.m - 1] + " " + day.d;
    var moon = lunar(day);
    return SHORT_VI[weekday(day)] + ", " + day.d + " thg " + day.m + " · " + moon.d + "/" + moon.m + " năm " + yearName(moon.y, "vi");
  }

  // Colours: the app's own palettes (DashboardPalette.swift) ------------------------------------------------------

  var PALETTES = {
    lacquer: { ground: ["#4a0c10", "#7c161b", "#a82a25", "#5e1216"], ink: "#fff3dc", accent: "#f4c55a", dark: true },
    midnight: { ground: ["#0b1022", "#1c2a5c", "#3a2c6e", "#0e4a5a"], ink: "#f4f6ff", accent: "#8db2ff", dark: true },
    jade: { ground: ["#0b302c", "#16504a", "#2f7466", "#0f3d38"], ink: "#f5f1e2", accent: "#ead9a0", dark: true },
    plum: { ground: ["#1d0f24", "#47204d", "#7a3a6b", "#2b1846"], ink: "#fff2f6", accent: "#ff9ec4", dark: true },
    ink: { ground: ["#111111", "#1c1c1c", "#2a2724", "#161616"], ink: "#efe8da", accent: "#e0524b", dark: true },
    linen: { ground: ["#f4efe5", "#eadfcb", "#dccbae", "#e6d8bf"], ink: "#2a241e", accent: "#b4532f", dark: false },
    sage: { ground: ["#e5ebdf", "#d0dcc6", "#b7c9a9", "#c6d4ba"], ink: "#1d2a1e", accent: "#3f7a45", dark: false },
    photo: { ground: ["#1a1a1a", "#1a1a1a", "#1a1a1a", "#1a1a1a"], ink: "#ffffff", accent: "#ffd27a", dark: true }
  };

  function alpha(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
  }

  var ROUND = 'ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif';
  var SERIF = 'ui-serif, "New York", Georgia, "Noto Serif", "Times New Roman", serif';
  // Georgia's digits hang below the line, so figures skip it.
  var FIGURES = 'ui-serif, "New York", Charter, "Noto Serif", "Times New Roman", serif';

  // Drawing, on a sheet 1320 units wide ----------------------------------------------------------------------------

  var SHEET = 1320, SIDE = 90, WIDTH = SHEET - SIDE * 2;

  var grain = null;
  function grainTile() {
    if (grain) return grain;
    grain = document.createElement("canvas");
    grain.width = grain.height = 192;
    var c = grain.getContext("2d"), image = c.createImageData(192, 192), seed = 7;
    for (var i = 0; i < image.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = seed % 2 ? 255 : 0;
      image.data[i + 3] = seed % 9;
    }
    c.putImageData(image, 0, 0);
    return grain;
  }

  function ground(c, palette, height, photo) {
    if (photo) {
      var scale = Math.max(SHEET / photo.width, height / photo.height);
      var w = photo.width * scale, h = photo.height * scale;
      c.drawImage(photo, (SHEET - w) / 2, (height - h) / 2, w, h);
      var shade = c.createLinearGradient(0, 0, 0, height);
      shade.addColorStop(0, "rgba(0,0,0,.28)");
      shade.addColorStop(0.32, "rgba(0,0,0,.42)");
      shade.addColorStop(0.5, "rgba(0,0,0,.58)");
      shade.addColorStop(0.82, "rgba(0,0,0,.56)");
      shade.addColorStop(1, "rgba(0,0,0,.34)");
      c.fillStyle = shade;
      c.fillRect(0, 0, SHEET, height);
      return;
    }
    var g = palette.ground, base = c.createLinearGradient(0, 0, 0, height);
    base.addColorStop(0, g[0]);
    base.addColorStop(palette.dark ? 0.45 : 0.3, g[0]);
    base.addColorStop(1, g[1]);
    c.fillStyle = base;
    c.fillRect(0, 0, SHEET, height);
    [[0.12, 0.98, 1.05, g[2], 0.75], [0.98, 0.84, 0.9, g[3], 0.7]].forEach(function (glow) {
      var x = SHEET * glow[0], y = height * glow[1], r = SHEET * glow[2], light = c.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, alpha(glow[3], glow[4]));
      light.addColorStop(1, alpha(glow[3], 0));
      c.fillStyle = light;
      c.fillRect(0, 0, SHEET, height);
    });
    c.fillStyle = c.createPattern(grainTile(), "repeat");
    c.fillRect(0, 0, SHEET, height);
  }

  function text(c, words, x, y, size, options) {
    options = options || {};
    var family = !options.serif ? ROUND : /^[\d\/+]+$/.test(words) ? FIGURES : SERIF, weight = options.weight || 600, style = options.italic ? "italic " : "";
    c.textAlign = options.align || "left";
    c.textBaseline = "alphabetic";
    c.fillStyle = options.color;
    c.font = style + weight + " " + size + "px " + family;
    // A long title gives up size, never letters.
    while (options.max && size > 24 && c.measureText(words).width > options.max) {
      size -= 2;
      c.font = style + weight + " " + size + "px " + family;
    }
    c.fillText(words, x, y);
    return c.measureText(words).width;
  }

  function spaced(c, words, x, y, size, gap, options) {
    c.font = (options.weight || 700) + " " + size + "px " + (options.serif ? SERIF : ROUND);
    c.fillStyle = options.color;
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    var letters = Array.from(words), widths = letters.map(function (l) { return c.measureText(l).width; });
    var total = widths.reduce(function (sum, w) { return sum + w + gap; }, -gap);
    var scale = options.max && total > options.max ? options.max / total : 1;
    c.save();
    c.translate(x - (options.align === "center" ? total * scale / 2 : 0), y);
    c.scale(scale, scale);
    var at = 0;
    letters.forEach(function (l, i) { c.fillText(l, at, 0); at += widths[i] + gap; });
    c.restore();
  }

  function panel(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // The year as a dot a day. In the last week of December it's already next year's, waiting to begin.
  function drawDots(c, p, o) {
    var vi = o.lang === "vi", year = o.day.m === 12 && o.day.d >= 25 ? o.day.y + 1 : o.day.y;
    var first = { y: year, m: 1, d: 1 }, total = between(first, { y: year + 1, m: 1, d: 1 }), index = between(first, o.day);
    var gone = Math.max(0, index + 1), percent = Math.floor(gone / total * 100), left = total - gone;
    text(c, String(year), 0, 96, 124, { weight: 800, color: p.ink });
    text(c, percent + "%", WIDTH, 96, 92, { weight: 700, color: p.accent, align: "right" });
    var line = index < 0
      ? (vi ? "Còn " + -index + " ngày nữa là sang năm mới" : -index === 1 ? "Starts tomorrow" : "Starts in " + -index + " days")
      : (vi ? "Ngày " + gone + " trên " + total + " · còn " + left + " ngày" : "Day " + gone + " of " + total + " · " + left + " to go");
    text(c, line, 2, 160, 40, { weight: 500, color: alpha(p.ink, 0.72) });

    var columns = 20, pitch = WIDTH / columns, top = 246, target = o.target && o.target.day.y === year ? between(first, o.target.day) : -1;
    for (var i = 0; i < total; i++) {
      var x = (i % columns + 0.5) * pitch, y = top + Math.floor(i / columns) * pitch, now = i === index;
      c.beginPath();
      c.arc(x, y, now ? 20 : 16.5, 0, Math.PI * 2);
      c.fillStyle = now ? p.accent : alpha(p.ink, i < index ? 0.92 : p.dark ? 0.2 : 0.17);
      c.fill();
      if (now || i === target) {
        c.beginPath();
        c.arc(x, y, 26, 0, Math.PI * 2);
        c.lineWidth = 4;
        c.strokeStyle = now ? alpha(p.accent, 0.45) : p.accent;
        c.stroke();
      }
    }
    var bottom = top + Math.ceil(total / columns) * pitch;
    if (target >= 0 && target >= index) {
      var days = between(o.day, o.target.day);
      c.beginPath();
      c.arc(20, bottom + 30, 14, 0, Math.PI * 2);
      c.lineWidth = 5;
      c.strokeStyle = p.accent;
      c.stroke();
      text(c, o.target.title, 54, bottom + 45, 42, { weight: 600, color: p.ink, max: 700 });
      text(c, daysText(days, vi), WIDTH, bottom + 45, 42, { weight: 600, color: p.accent, align: "right" });
    }
  }

  function daysText(days, vi) {
    if (days === 0) return vi ? "hôm nay" : "today";
    if (days < 0) return vi ? "đã qua" : "passed";
    return vi ? "còn " + days + " ngày" : days === 1 ? "tomorrow" : "in " + days + " days";
  }

  function drawCountdown(c, p, o) {
    var vi = o.lang === "vi", target = o.target, days = Math.max(0, between(o.day, target.day)), mid = WIDTH / 2;
    var tet = target.tet, moon = lunar(o.day), isTet = tet && moon.m === 1 && !moon.leap && moon.d <= 3;
    panel(c, 0, 0, WIDTH, 860, 60);
    c.fillStyle = p.dark ? alpha("#ffffff", 0.07) : alpha("#ffffff", 0.5);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = alpha(p.accent, 0.55);
    c.stroke();

    spaced(c, (isTet ? (vi ? "Chúc mừng năm mới" : "Happy Lunar New Year") : target.title).toLocaleUpperCase(o.lang), mid, 130, 46, 7,
      { color: p.accent, align: "center", max: WIDTH - 140 });
    var big = isTet ? (vi ? "Mùng " + moon.d : "Day " + moon.d) : days === 0 ? (vi ? "Hôm nay" : "Today") : String(days);
    var isNumber = /^\d+$/.test(big);
    text(c, big, mid, isNumber ? 540 : 480, isNumber ? 460 : 230, { serif: true, weight: 700, color: p.accent, align: "center", max: WIDTH - 120 });
    var unit = isTet ? (vi ? "Xuân " + yearName(moon.y, "vi") : yearName(moon.y, "en")) : days === 0 ? "" : tet && vi ? "ngày nữa là Tết"
      : vi ? "ngày nữa" : days === 1 ? "day to go" : "days to go";
    text(c, unit, mid, 672, 74, { serif: true, weight: 600, color: p.ink, align: "center" });
    text(c, longDate(isTet ? o.day : target.day, o.lang), mid, 768, 42, { weight: 500, color: alpha(p.ink, 0.72), align: "center" });

    if (tet && !isTet) {
      var info = nextTet(o.day), rows = [
        [vi ? "Ông Công Ông Táo" : "Kitchen Gods’ Day", info.kitchen],
        [vi ? "Giao thừa" : "New Year’s Eve", info.eve],
        [vi ? "Mùng 1 Tết" : "First day of Tết", info.day]
      ];
      panel(c, 0, 896, WIDTH, 366, 60);
      c.fillStyle = p.dark ? alpha("#ffffff", 0.07) : alpha("#ffffff", 0.5);
      c.fill();
      rows.forEach(function (row, i) {
        var y = 990 + i * 104;
        text(c, row[0], 64, y, 46, { weight: 600, color: p.ink });
        text(c, daysText(between(o.day, row[1]), vi), WIDTH - 64, y, 46, { weight: 600, color: p.accent, align: "right" });
      });
    } else if (!tet && days > 13) {
      var weeks = Math.floor(days / 7), rest = days % 7;
      var span = vi ? weeks + " tuần" + (rest ? " " + rest + " ngày" : "") : weeks + " weeks" + (rest ? " and " + rest + (rest === 1 ? " day" : " days") : "");
      c.font = "600 46px " + ROUND;
      var w = c.measureText(span).width + 110;
      panel(c, mid - w / 2, 906, w, 104, 52);
      c.fillStyle = p.dark ? alpha("#ffffff", 0.09) : alpha("#ffffff", 0.5);
      c.fill();
      text(c, span, mid, 974, 46, { weight: 600, color: p.ink, align: "center" });
    }
  }

  // `still` is for a picture that's saved: it marks no day as today, so it stays right all month, and in a month's last
  // three days it's already the next one.
  function drawMonth(c, p, o) {
    var vi = o.lang === "vi", day = o.day, monday = vi ? 1 : 0;
    if (o.still && add(day, 3).m !== day.m) day = add(day, 3);
    var first = { y: day.y, m: day.m, d: 1 };
    var count = new Date(Date.UTC(day.y, day.m, 0)).getUTCDate(), lead = (weekday(first) - monday + 7) % 7, moon = lunar(day);
    var number2 = String(day.m).padStart(2, "0");
    var w = text(c, number2, 0, 128, 180, { weight: 800, color: p.accent });
    text(c, vi ? "Tháng " + day.m : MONTHS[day.m - 1], w + 34, 66, 64, { serif: true, weight: 600, color: p.ink, max: 480 });
    text(c, String(day.y), w + 36, 126, 46, { weight: 500, color: alpha(p.ink, 0.66) });
    if (o.lunar && o.still) {
      text(c, vi ? "Âm lịch" : "Lunar year", WIDTH, 58, 36, { weight: 500, color: alpha(p.ink, 0.66), align: "right" });
      text(c, yearName(lunar(first).y, o.lang), WIDTH, 124, 56, { serif: true, weight: 700, color: p.accent, align: "right", max: 520 });
    } else if (o.lunar) {
      text(c, vi ? "Âm lịch hôm nay" : "Lunar date today", WIDTH, 58, 36, { weight: 500, color: alpha(p.ink, 0.66), align: "right" });
      text(c, moon.d + "/" + moon.m + (moon.leap ? "+" : ""), WIDTH, 128, 70, { serif: true, weight: 700, color: p.accent, align: "right" });
    }
    var cell = WIDTH / 7, rowHeight = o.lunar ? 158 : 146, top = 250;
    var names = vi ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] : ["S", "M", "T", "W", "T", "F", "S"];
    names.forEach(function (name, i) {
      text(c, name, (i + 0.5) * cell, top, 38, { weight: 600, color: alpha(p.ink, 0.6), align: "center" });
    });
    for (var i = 1; i <= count; i++) {
      var slot = lead + i - 1, x = (slot % 7 + 0.5) * cell, y = top + 108 + Math.floor(slot / 7) * rowHeight;
      var date = { y: day.y, m: day.m, d: i }, isToday = !o.still && i === day.d, sunday = weekday(date) === 0;
      if (isToday) {
        c.beginPath();
        c.arc(x, y + (o.lunar ? 4 : -20), o.lunar ? 72 : 60, 0, Math.PI * 2);
        c.fillStyle = p.accent;
        c.fill();
      }
      var onAccent = p.dark ? p.ground[0] : "#ffffff";
      text(c, String(i), x, y, 58, { weight: 700, align: "center", color: isToday ? onAccent : sunday ? p.accent : alpha(p.ink, !o.still && i < day.d ? 0.5 : 1) });
      if (o.lunar) {
        var m = lunar(date), mark = m.d === 1 || m.d === 15;
        text(c, m.d === 1 ? "1/" + m.m : String(m.d), x, y + 46, 32, { weight: mark ? 700 : 500, align: "center",
          color: isToday ? onAccent : mark ? p.accent : alpha(p.ink, 0.6) });
      }
    }
    var bottom = top + 108 + Math.ceil((lead + count) / 7) * rowHeight;
    if (o.target && between(day, o.target.day) >= 0) {
      panel(c, 0, bottom - 46, WIDTH, 108, 54);
      c.fillStyle = p.dark ? alpha("#ffffff", 0.08) : alpha("#ffffff", 0.5);
      c.fill();
      text(c, o.target.title, 50, bottom + 24, 42, { weight: 600, color: p.ink, max: 640 });
      var when = o.target.day, left = between(day, when);
      text(c, !o.still ? daysText(left, vi) : vi ? when.d + "/" + when.m + "/" + when.y : MONTHS[when.m - 1] + " " + when.d, WIDTH - 50, bottom + 24, 42, { weight: 600, color: p.accent, align: "right" });
    }
  }

  var LAYOUTS = {
    dots: { draw: drawDots, height: 1420 },
    countdown: { draw: drawCountdown, height: 1262 },
    month: { draw: drawMonth, height: 1410 }
  };

  // Options: style, palette, day, lang, target { day, title, tet }, lunar, photo, still.
  function draw(canvas, width, height, options) {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    var c = canvas.getContext("2d"), unit = width / SHEET, tall = height / unit;
    var palette = PALETTES[options.photo ? "photo" : options.palette] || PALETTES.midnight, layout = LAYOUTS[options.style] || LAYOUTS.dots;
    c.setTransform(unit, 0, 0, unit, 0, 0);
    ground(c, palette, tall, options.photo);
    // The calm part of the Lock Screen: under the clock and widgets, over the two buttons.
    var from = tall * 0.352, room = tall * 0.868 - from, fit = Math.min(1, room / layout.height);
    c.save();
    c.translate(SIDE + WIDTH * (1 - fit) / 2, from);
    c.scale(fit, fit);
    layout.draw(c, palette, options);
    c.restore();
    return palette;
  }

  window.Needgets = {
    draw: draw, lunar: lunar, nextTet: nextTet, today: today, add: add, between: between, parse: parse, yearName: yearName,
    longDate: longDate, lockDate: lockDate, palettes: PALETTES
  };
})();
