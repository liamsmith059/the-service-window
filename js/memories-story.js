(function () {
  var VERSION = "20261209o";
  var TITLES = {
    "barbershop.webp": "A Summit",
    "spacex-welding.webp": "The Seam",
    "moon-landing.webp": "The Property",
    "nvidia.webp": "The Poster",
    "amazon-gym.webp": "One Careful Rep",
    "balls-of-fury.webp": "The Night"
  };
  var story = document.getElementById("story");
  var bar = document.getElementById("progress-bar");
  if (!story || !Array.isArray(window.MEMORIES)) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var CROP = {
    "barbershop.webp": { l: 0.054, t: 0.068, r: 0.052, b: 0.142 },
    "spacex-welding.webp": { l: 0.056, t: 0.056, r: 0.056, b: 0.07 },
    "moon-landing.webp": { l: 0.056, t: 0.054, r: 0.055, b: 0.032 },
    "nvidia.webp": { l: 0.064, t: 0.057, r: 0.059, b: 0.034 },
    "amazon-gym.webp": { l: 0.062, t: 0.052, r: 0.062, b: 0.032 },
    "balls-of-fury.webp": { l: 0.063, t: 0.056, r: 0.06, b: 0.034 }
  };

  var total = window.MEMORIES.length;
  window.MEMORIES.forEach(function (entry, i) {
    var n = String(i + 1).padStart(2, "0");
    var of = String(total).padStart(2, "0");
    var crop = CROP[entry.src] || { l: 0.05, t: 0.05, r: 0.05, b: 0.05 };
    var full = entry.width && entry.height ? entry.width / entry.height : 1;
    var ar = full * (1 - crop.l - crop.r) / (1 - crop.t - crop.b);
    var src = "../../images/memories/" + entry.src + "?v=" + VERSION;
    var title = TITLES[entry.src] || "Memory";
    var caption = (window.MEMORY_CAPTIONS && window.MEMORY_CAPTIONS[entry.src]) || "";
    var beat = document.createElement("article");
    beat.className = i === 0 ? "beat is-in" : "beat";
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
            '<p class="kicker">Memory ' + n + " / " + of + "</p>" +
            "<h2>" + esc(title) + "</h2>" +
            '<p class="caption">' + esc(caption) + "</p>" +
          "</div>" +
        "</div>" +
      "</div>";
    story.appendChild(beat);
  });

  var beats = Array.prototype.slice.call(story.querySelectorAll(".beat"));

  function currentIndex() {
    var h = window.innerHeight || 1;
    return Math.max(0, Math.min(beats.length - 1, Math.round(window.scrollY / h)));
  }

  function paintProgress() {
    if (!bar || !beats.length) return;
    bar.style.transform = "scaleX(" + ((currentIndex() + 1) / beats.length) + ")";
  }

  function go(i) {
    if (!beats.length) return;
    i = (i + beats.length) % beats.length;
    beats[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  if ("IntersectionObserver" in window && !reduce) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("is-in", entry.isIntersecting);
      });
    }, { threshold: 0.62 });
    beats.forEach(function (beat) { watcher.observe(beat); });
  } else {
    beats.forEach(function (beat) { beat.classList.add("is-in"); });
  }

  document.addEventListener("keydown", function (event) {
    var next = event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ";
    var prev = event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp";
    if (!next && !prev && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    if (event.key === "Home") go(0);
    else if (event.key === "End") go(beats.length - 1);
    else go(currentIndex() + (next ? 1 : -1));
  });

  window.addEventListener("scroll", paintProgress, { passive: true });
  paintProgress();
})();
