(function () {
  var ASSET_VERSION = "20261224c";
  var PREVIEW_VERSION = "20261224a";
  var TITLES = {
    "cottage-lawn.webp": "Duty Calls",
    "arbor-ppe.webp": "Full Kit",
    "algonquin-canoe.webp": "The Portage",
    "barbershop.webp": "A Summit",
    "spacex-welding.webp": "The Seam",
    "moon-landing.webp": "The Property",
    "nvidia.webp": "The Poster",
    "amazon-gym.webp": "One Careful Rep",
    "balls-of-fury.webp": "The Night"
  };
  var CROP = {
    "cottage-lawn.webp": { l: 0, t: 0, r: 0, b: 0 },
    "arbor-ppe.webp": { l: 0, t: 0, r: 0, b: 0 },
    "algonquin-canoe.webp": { l: 0, t: 0, r: 0, b: 0 },
    "barbershop.webp": { l: 0.054, t: 0.068, r: 0.052, b: 0.142 },
    "spacex-welding.webp": { l: 0.056, t: 0.056, r: 0.056, b: 0.07 },
    "moon-landing.webp": { l: 0.056, t: 0.054, r: 0.055, b: 0.032 },
    "nvidia.webp": { l: 0.064, t: 0.057, r: 0.059, b: 0.034 },
    "amazon-gym.webp": { l: 0.062, t: 0.052, r: 0.062, b: 0.032 },
    "balls-of-fury.webp": { l: 0.063, t: 0.056, r: 0.06, b: 0.034 }
  };
  var FOCUS = {
    "cottage-lawn.webp": "50% 28%",
    "arbor-ppe.webp": "50% 30%",
    "algonquin-canoe.webp": "50% 42%",
    "barbershop.webp": "46% 42%",
    "spacex-welding.webp": "52% 30%",
    "moon-landing.webp": "58% 32%",
    "nvidia.webp": "50% 32%",
    "amazon-gym.webp": "50% 40%",
    "balls-of-fury.webp": "42% 46%"
  };
  var EXPO = {
    title: "The Floor",
    caption: "I worked the expo floor in the orange shirt, the backwards cap, and the expression of a man who had already been photographed four times. Hands were shaken. A finger was pointed. I stayed for the group picture, which is how these things are settled.",
    photos: [
      { src: "expo-1-flex.webp", alt: "Wilhelm in an orange shirt and backwards cap, shaking hands with a heavily tattooed bodybuilder on the expo floor." },
      { src: "expo-2-point.webp", alt: "Wilhelm beside a bald man in sunglasses who is pointing on the expo floor." },
      { src: "expo-3-blonde.webp", alt: "Wilhelm beside a blonde woman on the expo floor." },
      { src: "expo-4-handshake.webp", alt: "Wilhelm shaking hands with a man in a navy Gymshark shirt on the expo floor." },
      { src: "expo-5-group.webp", alt: "Wilhelm standing between a blonde woman and a man in a grey shirt for a group picture on the expo floor." }
    ]
  };

  var story = document.getElementById("story");
  var end = document.getElementById("story-end");
  var bar = document.getElementById("progress-bar");
  var portrait = (document.body && document.body.getAttribute("data-portrait")) || "a";
  if (!story || !end || !Array.isArray(window.MEMORIES)) return;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) return "";
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var month = months[Number(match[2]) - 1];
    if (!month) return "";
    return month + " " + Number(match[3]) + ", " + match[1];
  }

  function memorySrc(entry) {
    return "../../images/memories/" + entry.src + "?v=" + ASSET_VERSION;
  }

  function expoSrc(name) {
    return "../../images/preview/expo/" + name + "?v=" + PREVIEW_VERSION;
  }

  function cropOf(entry) {
    return CROP[entry.src] || { l: 0, t: 0, r: 0, b: 0 };
  }

  function croppedAspect(entry) {
    var crop = cropOf(entry);
    var full = entry.width && entry.height ? entry.width / entry.height : 1;
    return full * (1 - crop.l - crop.r) / (1 - crop.t - crop.b);
  }

  function applyCrop(el, entry) {
    var crop = cropOf(entry);
    el.style.setProperty("--l", crop.l);
    el.style.setProperty("--t", crop.t);
    el.style.setProperty("--r", crop.r);
    el.style.setProperty("--b", crop.b);
    el.style.setProperty("--ar", String(croppedAspect(entry)));
    el.dataset.ar = String(croppedAspect(entry));
    el.dataset.focus = FOCUS[entry.src] || "50% 40%";
  }

  function shotHtml(entry, className) {
    return (
      '<div class="memory-shot ' + className + '">' +
        '<img src="' + esc(memorySrc(entry)) + '" alt="' + esc(entry.alt || "") + '">' +
      "</div>"
    );
  }

  function copyBlock(title, dateLabel, caption) {
    return (
      '<div class="copy">' +
        '<div class="copy-inner">' +
          (title ? "<h2>" + esc(title) + "</h2>" : "") +
          (dateLabel ? '<p class="date">' + esc(dateLabel) + "</p>" : "") +
          '<p class="caption">' + esc(caption) + "</p>" +
        "</div>" +
      "</div>"
    );
  }

  function singleBeat(entry, n) {
    var ar = croppedAspect(entry);
    var landscape = ar >= 1.05;
    var title = TITLES[entry.src] || "";
    var dateLabel = formatDate(entry.date);
    var caption = (window.MEMORY_CAPTIONS && window.MEMORY_CAPTIONS[entry.src]) || "";
    var beat = document.createElement("article");
    beat.id = "memory-" + n;
    beat.dataset.kind = landscape ? "landscape" : "portrait";
    if (landscape) {
      beat.className = "beat beat-landscape";
      beat.innerHTML =
        '<div class="cover-shot">' + shotHtml(entry, "cover-frame") + "</div>" +
        copyBlock(title, dateLabel, caption);
    } else if (portrait === "b") {
      beat.className = "beat beat-portrait beat-portrait-b";
      beat.innerHTML =
        '<div class="print-stage">' +
          shotHtml(entry, "print-frame") +
          copyBlock(title, dateLabel, caption) +
        "</div>";
    } else if (portrait === "c") {
      beat.className = "beat beat-portrait beat-portrait-c";
      beat.innerHTML =
        '<div class="cover-shot">' + shotHtml(entry, "cover-frame") + "</div>" +
        copyBlock(title, dateLabel, caption);
    } else {
      beat.className = "beat beat-portrait beat-portrait-a";
      beat.innerHTML =
        '<div class="bleed" aria-hidden="true"><img alt="" src="' + esc(memorySrc(entry)) + '"></div>' +
        '<div class="portrait-fit">' + shotHtml(entry, "fit-frame") + "</div>" +
        copyBlock(title, dateLabel, caption);
    }
    Array.prototype.forEach.call(beat.querySelectorAll(".memory-shot, .bleed"), function (el) {
      applyCrop(el, entry);
    });
    return beat;
  }

  function groupBeat(n) {
    var prints = EXPO.photos.map(function (photo, i) {
      var rot = [-8, 5, -3, 7, -6][i];
      var dx = [-10, 12, -4, 8, 2][i];
      var dy = [8, -6, 4, 10, -2][i];
      return (
        '<button type="button" class="stack-print" style="--rot:' + rot + "deg;--dx:" + dx + "px;--dy:" + dy + 'px;z-index:' + (i + 1) + '" data-full="' + esc(expoSrc(photo.src)) + '" aria-label="' + esc(photo.alt) + '">' +
          '<img src="' + esc(expoSrc(photo.src)) + '" alt="">' +
        "</button>"
      );
    }).join("");
    var beat = document.createElement("article");
    beat.className = "beat beat-group";
    beat.id = "memory-" + n;
    beat.innerHTML =
      '<div class="bleed" aria-hidden="true"><img alt="" src="' + esc(expoSrc(EXPO.photos[0].src)) + '"></div>' +
      '<div class="stack-stage">' +
        '<div class="stack" role="group" aria-label="Expo prints">' +
          prints +
          '<p class="stack-hint">Tap to spread</p>' +
        "</div>" +
      "</div>" +
      copyBlock(EXPO.title, "", EXPO.caption);
    var bleed = beat.querySelector(".bleed");
    bleed.style.setProperty("--l", 0);
    bleed.style.setProperty("--t", 0);
    bleed.style.setProperty("--r", 0);
    bleed.style.setProperty("--b", 0);
    return beat;
  }

  function insertGroupAfterCottage(entries) {
    var items = [];
    var placed = false;
    entries.forEach(function (entry) {
      var later2020 = entry.date && entry.date >= "2020-04-01";
      if (!placed && later2020) {
        items.push({ type: "group" });
        placed = true;
      }
      items.push({ type: "single", entry: entry });
      if (!placed && entry.src === "cottage-lawn.webp") {
        items.push({ type: "group" });
        placed = true;
      }
    });
    if (!placed) {
      var undatedAt = items.findIndex(function (item) {
        return item.type === "single" && !item.entry.date;
      });
      if (undatedAt === -1) items.push({ type: "group" });
      else items.splice(undatedAt, 0, { type: "group" });
    }
    return items;
  }

  insertGroupAfterCottage(window.MEMORIES).forEach(function (item, i) {
    var n = String(i + 1).padStart(2, "0");
    story.insertBefore(item.type === "group" ? groupBeat(n) : singleBeat(item.entry, n), end);
  });

  function focusParts(value) {
    var bits = String(value || "50% 40%").split(/\s+/);
    return {
      x: (parseFloat(bits[0]) || 50) / 100,
      y: (parseFloat(bits[1]) || 40) / 100
    };
  }

  function fitCover(frame) {
    var box = frame.parentElement;
    if (!box) return;
    var ar = Number(frame.dataset.ar) || 1;
    var cw = box.clientWidth;
    var ch = box.clientHeight;
    if (!cw || !ch) return;
    var width = cw;
    var height = cw / ar;
    if (height < ch) {
      height = ch;
      width = ch * ar;
    }
    var focus = focusParts(frame.dataset.focus);
    var left = cw * focus.x - width * focus.x;
    var top = ch * focus.y - height * focus.y;
    left = Math.min(0, Math.max(cw - width, left));
    top = Math.min(0, Math.max(ch - height, top));
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    frame.style.left = left + "px";
    frame.style.top = top + "px";
    frame.style.transform = "none";
  }

  function fitHeight(frame) {
    var parent = frame.parentElement;
    if (!parent) return;
    var ar = Number(frame.dataset.ar) || 1;
    var height = parent.clientHeight;
    frame.style.height = height + "px";
    frame.style.width = height * ar + "px";
  }

  function fitPrint(frame) {
    var stage = frame.parentElement;
    if (!stage) return;
    var ar = Number(frame.dataset.ar) || 1;
    var wide = window.matchMedia("(min-width: 800px)").matches;
    var maxH = stage.clientHeight * (wide ? 0.78 : 0.52);
    var maxW = wide ? stage.clientWidth * 0.48 : stage.clientWidth - 8;
    var height = maxH;
    var width = height * ar;
    if (width > maxW) {
      width = maxW;
      height = width / ar;
    }
    frame.style.width = width + "px";
    frame.style.height = height + "px";
  }

  function layoutShots() {
    Array.prototype.forEach.call(document.querySelectorAll(".cover-frame"), fitCover);
    Array.prototype.forEach.call(document.querySelectorAll(".fit-frame"), fitHeight);
    Array.prototype.forEach.call(document.querySelectorAll(".print-frame"), fitPrint);
  }

  var view = document.createElement("div");
  view.className = "print-view";
  view.hidden = true;
  view.innerHTML = '<button type="button" class="print-view-close">Close</button><img alt="">';
  document.body.appendChild(view);
  var viewImg = view.querySelector("img");
  var viewClose = view.querySelector(".print-view-close");

  function openPrint(src, alt) {
    viewImg.src = src;
    viewImg.alt = alt || "";
    view.hidden = false;
    viewClose.focus();
  }

  function closePrint() {
    if (view.hidden) return;
    view.hidden = true;
    viewImg.removeAttribute("src");
  }

  viewClose.addEventListener("click", closePrint);
  view.addEventListener("click", function (event) {
    if (event.target === view) closePrint();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closePrint();
  });

  function topSrc(stack) {
    var prints = stack.querySelectorAll(".stack-print");
    var top = null;
    var z = -1;
    Array.prototype.forEach.call(prints, function (print) {
      var next = Number(print.style.zIndex) || 0;
      if (next >= z) {
        z = next;
        top = print;
      }
    });
    return top ? top.getAttribute("data-full") : "";
  }

  function shuffleStack(stack) {
    var prints = Array.prototype.slice.call(stack.querySelectorAll(".stack-print"));
    var before = topSrc(stack);
    var guard = 0;
    do {
      for (var i = prints.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var swap = prints[i];
        prints[i] = prints[j];
        prints[j] = swap;
      }
      guard += 1;
    } while (prints.length > 1 && prints[prints.length - 1].getAttribute("data-full") === before && guard < 8);
    prints.forEach(function (print, i) {
      print.style.zIndex = String(i + 1);
      stack.insertBefore(print, stack.querySelector(".stack-hint"));
    });
  }

  function bindStack(beat) {
    var stack = beat.querySelector(".stack");
    var hint = beat.querySelector(".stack-hint");
    if (!stack) return;

    function setOpen(open) {
      stack.classList.toggle("is-spread", open);
      if (hint) hint.textContent = open ? "Tap to stack" : "Tap to spread";
    }

    stack.addEventListener("click", function (event) {
      var print = event.target.closest(".stack-print");
      var open = stack.classList.contains("is-spread");
      if (open && print) {
        event.preventDefault();
        openPrint(print.getAttribute("data-full"), print.getAttribute("aria-label"));
        return;
      }
      if (open) {
        setOpen(false);
        shuffleStack(stack);
        return;
      }
      setOpen(true);
    });
  }

  Array.prototype.forEach.call(story.querySelectorAll(".beat-group"), bindStack);

  function paintProgress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var shown = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = "scaleX(" + shown + ")";
  }

  window.addEventListener("scroll", paintProgress, { passive: true });
  window.addEventListener("resize", function () {
    layoutShots();
    paintProgress();
  });
  layoutShots();
  paintProgress();
  window.addEventListener("load", layoutShots);
})();
