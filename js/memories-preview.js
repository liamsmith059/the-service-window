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
  var EXPO = {
    title: "The Floor",
    caption: "I worked the expo floor in the orange shirt, the backwards cap, and the expression of a man who had already been photographed four times. Hands were shaken. A finger was pointed. I stayed for the group picture, which is how these things are settled.",
    photos: [
      {
        src: "expo-1-flex.webp",
        alt: "Wilhelm in an orange shirt and backwards cap, shaking hands with a heavily tattooed bodybuilder on the expo floor."
      },
      {
        src: "expo-2-point.webp",
        alt: "Wilhelm beside a bald man in sunglasses who is pointing on the expo floor."
      },
      {
        src: "expo-3-blonde.webp",
        alt: "Wilhelm beside a blonde woman on the expo floor."
      },
      {
        src: "expo-4-handshake.webp",
        alt: "Wilhelm shaking hands with a man in a navy Gymshark shirt on the expo floor."
      },
      {
        src: "expo-5-group.webp",
        alt: "Wilhelm standing between a blonde woman and a man in a grey shirt for a group picture on the expo floor."
      }
    ]
  };

  var story = document.getElementById("story");
  var end = document.getElementById("story-end");
  var bar = document.getElementById("progress-bar");
  var layout = (document.body && document.body.getAttribute("data-group-layout")) || "a";
  if (!story || !end || !Array.isArray(window.MEMORIES)) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    var months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    var month = months[Number(match[2]) - 1];
    if (!month) return "";
    return month + " " + Number(match[3]) + ", " + match[1];
  }

  function memorySrc(entry) {
    if (entry.src && entry.src.indexOf("/") !== -1) {
      return "../../" + entry.src.replace(/^\.\.\//, "") + "?v=" + ASSET_VERSION;
    }
    return "../../images/memories/" + entry.src + "?v=" + ASSET_VERSION;
  }

  function expoSrc(name) {
    return "../../images/preview/expo/" + name + "?v=" + PREVIEW_VERSION;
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
    var crop = CROP[entry.src] || { l: 0.05, t: 0.05, r: 0.05, b: 0.05 };
    var full = entry.width && entry.height ? entry.width / entry.height : 1;
    var ar = full * (1 - crop.l - crop.r) / (1 - crop.t - crop.b);
    var src = memorySrc(entry);
    var title = TITLES[entry.src] || "";
    var dateLabel = formatDate(entry.date);
    var caption = (window.MEMORY_CAPTIONS && window.MEMORY_CAPTIONS[entry.src]) || "";
    var beat = document.createElement("article");
    beat.className = "beat";
    beat.id = "memory-" + n;
    beat.style.setProperty("--ar", String(ar));
    beat.style.setProperty("--l", crop.l);
    beat.style.setProperty("--t", crop.t);
    beat.style.setProperty("--r", crop.r);
    beat.style.setProperty("--b", crop.b);
    beat.innerHTML =
      '<div class="beat-fill" aria-hidden="true"><img alt="" src="' + esc(src) + '"></div>' +
      '<div class="beat-layout">' +
        '<div class="plate-wrap">' +
          '<div class="plate" style="--ar:' + ar + '">' +
            '<img src="' + esc(src) + '" alt="' + esc(entry.alt || "") + '">' +
          "</div>" +
        "</div>" +
        copyBlock(title, dateLabel, caption) +
      "</div>";
    return beat;
  }

  function groupStageA() {
    var lead = EXPO.photos[0];
    var rest = EXPO.photos.slice(1).map(function (photo) {
      return '<img src="' + esc(expoSrc(photo.src.replace(".webp", "-480.webp"))) + '" alt="' + esc(photo.alt) + '" width="480" height="640">';
    }).join("");
    return (
      '<div class="group-stage group-a">' +
        '<img class="group-a-lead" src="' + esc(expoSrc(lead.src)) + '" alt="' + esc(lead.alt) + '" width="1200" height="1600">' +
        '<div class="group-a-row">' + rest + "</div>" +
      "</div>"
    );
  }

  function groupStageB() {
    var slides = EXPO.photos.map(function (photo, i) {
      return (
        '<div class="group-b-slide" data-index="' + i + '">' +
          '<img src="' + esc(expoSrc(photo.src)) + '" alt="' + esc(photo.alt) + '" width="1200" height="1600">' +
        "</div>"
      );
    }).join("");
    var dots = EXPO.photos.map(function (_, i) {
      return "<span" + (i === 0 ? ' class="is-on"' : "") + "></span>";
    }).join("");
    return (
      '<div class="group-stage group-b">' +
        '<div class="group-b-strip" tabindex="0" aria-label="Expo photographs">' + slides + "</div>" +
        '<div class="group-b-nav">' +
          '<button type="button" class="group-b-prev" aria-label="Previous photograph">‹</button>' +
          '<div class="group-b-dots" aria-hidden="true">' + dots + "</div>" +
          '<button type="button" class="group-b-next" aria-label="Next photograph">›</button>' +
        "</div>" +
      "</div>"
    );
  }

  function groupStageC() {
    var prints = EXPO.photos.map(function (photo, i) {
      var rot = [-8, 5, -3, 7, -6][i];
      var dx = [-10, 12, -4, 8, 2][i];
      var dy = [8, -6, 4, 10, -2][i];
      return (
        '<div class="group-c-print" style="--rot:' + rot + "deg;--dx:" + dx + "px;--dy:" + dy + 'px;z-index:' + (i + 1) + '">' +
          '<img src="' + esc(expoSrc(photo.src)) + '" alt="' + esc(photo.alt) + '" width="1200" height="1600">' +
        "</div>"
      );
    }).join("");
    return (
      '<div class="group-stage group-c">' +
        '<div class="group-c-stack" role="button" tabindex="0" aria-expanded="false" aria-label="Spread the expo prints">' +
          prints +
          '<p class="group-c-hint">Tap to spread</p>' +
        "</div>" +
      "</div>"
    );
  }

  function groupBeat(n) {
    var fill = expoSrc(EXPO.photos[0].src);
    var stage = layout === "b" ? groupStageB() : layout === "c" ? groupStageC() : groupStageA();
    var beat = document.createElement("article");
    beat.className = "beat beat-group beat-group-" + layout;
    beat.id = "memory-" + n;
    beat.innerHTML =
      '<div class="beat-fill" aria-hidden="true"><img alt="" src="' + esc(fill) + '"></div>' +
      '<div class="beat-layout">' +
        '<div class="plate-wrap">' + stage + "</div>" +
        copyBlock(EXPO.title, "", EXPO.caption) +
      "</div>";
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
    var beat = item.type === "group" ? groupBeat(n) : singleBeat(item.entry, n);
    story.insertBefore(beat, end);
  });

  function bindGroupB(beat) {
    var strip = beat.querySelector(".group-b-strip");
    var dots = beat.querySelectorAll(".group-b-dots span");
    var prev = beat.querySelector(".group-b-prev");
    var next = beat.querySelector(".group-b-next");
    if (!strip) return;

    function currentIndex() {
      var slides = strip.querySelectorAll(".group-b-slide");
      var mid = strip.scrollLeft + strip.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      Array.prototype.forEach.call(slides, function (slide, i) {
        var center = slide.offsetLeft + slide.offsetWidth / 2;
        var dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    }

    function paint() {
      var i = currentIndex();
      Array.prototype.forEach.call(dots, function (dot, n) {
        dot.classList.toggle("is-on", n === i);
      });
    }

    function go(delta) {
      var slides = strip.querySelectorAll(".group-b-slide");
      var i = Math.max(0, Math.min(slides.length - 1, currentIndex() + delta));
      slides[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" });
    }

    strip.addEventListener("scroll", paint, { passive: true });
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    strip.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        event.stopPropagation();
        go(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        go(1);
      }
    });
    paint();
  }

  function bindGroupC(beat) {
    var stack = beat.querySelector(".group-c-stack");
    var hint = beat.querySelector(".group-c-hint");
    if (!stack) return;
    function toggle() {
      var open = stack.classList.toggle("is-spread");
      stack.setAttribute("aria-expanded", open ? "true" : "false");
      stack.setAttribute("aria-label", open ? "Close the expo prints" : "Spread the expo prints");
      if (hint) hint.textContent = open ? "Tap to stack" : "Tap to spread";
    }
    stack.addEventListener("click", toggle);
    stack.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
  }

  Array.prototype.forEach.call(story.querySelectorAll(".beat-group-b"), bindGroupB);
  Array.prototype.forEach.call(story.querySelectorAll(".beat-group-c"), bindGroupC);

  var slides = Array.prototype.slice.call(story.children).filter(function (el) {
    return el.classList.contains("page-hero") || el.classList.contains("beat") || el.classList.contains("story-end");
  });
  var beats = slides.filter(function (el) { return el.classList.contains("beat"); });

  function paintProgress() {
    if (!bar || !beats.length) return;
    var h = story.clientHeight || 1;
    var el = slides[Math.round(story.scrollTop / h)];
    var shown = 0;
    if (el && el.classList.contains("beat")) shown = beats.indexOf(el) + 1;
    else if (el && el.classList.contains("story-end")) shown = beats.length;
    bar.style.transform = "scaleX(" + (shown / beats.length) + ")";
  }

  function go(index) {
    if (!slides.length) return;
    index = Math.max(0, Math.min(slides.length - 1, index));
    slides[index].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function currentSlide() {
    var h = story.clientHeight || 1;
    return Math.max(0, Math.min(slides.length - 1, Math.round(story.scrollTop / h)));
  }

  document.addEventListener("keydown", function (event) {
    var explore = document.getElementById("explore-btn");
    if (explore && explore.getAttribute("aria-expanded") === "true") return;
    var active = document.activeElement;
    if (active && active.classList && active.classList.contains("group-b-strip")) return;
    var next = event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown";
    var prev = event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp";
    if (!next && !prev && event.key !== "Home" && event.key !== "End") return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    if (event.key === "Home") go(0);
    else if (event.key === "End") go(slides.length - 1);
    else go(currentSlide() + (next ? 1 : -1));
  });

  story.addEventListener("scroll", paintProgress, { passive: true });
  paintProgress();
})();
