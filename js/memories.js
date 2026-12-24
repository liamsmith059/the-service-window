(function () {
  var ASSET_VERSION = "20261224c";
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

  var story = document.getElementById("story");
  var end = document.getElementById("story-end");
  var bar = document.getElementById("progress-bar");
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

  window.MEMORIES.forEach(function (entry, i) {
    var n = String(i + 1).padStart(2, "0");
    var crop = CROP[entry.src] || { l: 0.05, t: 0.05, r: 0.05, b: 0.05 };
    var full = entry.width && entry.height ? entry.width / entry.height : 1;
    var ar = full * (1 - crop.l - crop.r) / (1 - crop.t - crop.b);
    var src = "../images/memories/" + entry.src + "?v=" + ASSET_VERSION;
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
        '<div class="copy">' +
          '<div class="copy-inner">' +
            (title ? "<h2>" + esc(title) + "</h2>" : "") +
            (dateLabel ? '<p class="date">' + esc(dateLabel) + "</p>" : "") +
            '<p class="caption">' + esc(caption) + "</p>" +
          "</div>" +
        "</div>" +
      "</div>";
    story.insertBefore(beat, end);
  });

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
