(function () {
  var VERSION = "20261209o";
  var root = document.getElementById("salon");
  var view = document.getElementById("view");
  var viewFrame = document.getElementById("view-frame");
  var viewExhibit = document.getElementById("view-exhibit");
  var viewCaption = document.getElementById("view-caption");
  var viewCopy = document.getElementById("view-copy");
  if (!root || !view || !Array.isArray(window.MEMORIES)) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;
  var originEl = null;
  var closing = false;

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

  var items = window.MEMORIES.map(function (entry, i) {
    var n = String(i + 1).padStart(3, "0");
    var crop = CROP[entry.src] || { l: 0.05, t: 0.05, r: 0.05, b: 0.05 };
    var full = entry.width && entry.height ? entry.width / entry.height : 1;
    var ar = full * (1 - crop.l - crop.r) / (1 - crop.t - crop.b);
    return {
      n: n,
      ar: ar,
      l: crop.l,
      t: crop.t,
      r: crop.r,
      b: crop.b,
      alt: entry.alt || "",
      caption: (window.MEMORY_CAPTIONS && window.MEMORY_CAPTIONS[entry.src]) || "",
      src: "../../images/memories/" + entry.src + "?v=" + VERSION
    };
  });

  function frameInner(item) {
    return (
      '<span class="light" aria-hidden="true"></span>' +
      '<span class="mould">' +
        '<span class="scoop">' +
          '<span class="lip">' +
            '<span class="mat">' +
              '<span class="opening" style="aspect-ratio:' + item.ar + ';--l:' + item.l + ';--t:' + item.t + ';--r:' + item.r + ';--b:' + item.b + '">' +
                '<img src="' + esc(item.src) + '" alt="' + esc(item.alt) + '" draggable="false">' +
              "</span>" +
            "</span>" +
          "</span>" +
        "</span>" +
      "</span>"
    );
  }

  items.forEach(function (item, i) {
    var hang = document.createElement("article");
    hang.className = "hang";
    var button = document.createElement("button");
    button.type = "button";
    button.className = "frame";
    button.setAttribute("aria-label", "Exhibit " + item.n + ". Open this print.");
    button.innerHTML = frameInner(item);
    button.addEventListener("click", function () { openAt(i, button); });
    var label = document.createElement("p");
    label.className = "wall-label";
    label.textContent = "Exhibit " + item.n;
    hang.appendChild(button);
    hang.appendChild(label);
    root.appendChild(hang);
  });

  viewFrame.innerHTML = frameInner(items[0]);

  function viewImg() {
    return viewFrame.querySelector("img");
  }

  function apply(i) {
    var item = items[i];
    var img = viewImg();
    var opening = viewFrame.querySelector(".opening");
    img.src = item.src;
    img.alt = item.alt;
    opening.style.aspectRatio = String(item.ar);
    opening.style.setProperty("--l", item.l);
    opening.style.setProperty("--t", item.t);
    opening.style.setProperty("--r", item.r);
    opening.style.setProperty("--b", item.b);
    viewExhibit.textContent = "Exhibit " + item.n;
    viewCaption.textContent = item.caption;
  }

  function openAt(i, fromEl) {
    index = i;
    originEl = fromEl;
    apply(i);
    var origin = fromEl.getBoundingClientRect();
    view.hidden = false;
    document.body.classList.add("is-zoomed");
    var frame = viewFrame.querySelector(".frame") || viewFrame;
    var dest = viewFrame.getBoundingClientRect();
    var s = dest.width ? origin.width / dest.width : 1;
    var dx = (origin.left + origin.width / 2) - (dest.left + dest.width / 2);
    var dy = (origin.top + origin.height / 2) - (dest.top + dest.height / 2);
    viewCopy.style.opacity = "0";
    if (reduce || !isFinite(s) || s <= 0) {
      viewFrame.style.transform = "";
      viewCopy.style.opacity = "1";
      document.getElementById("view-close").focus();
      return;
    }
    viewFrame.style.transition = "none";
    viewCopy.style.transition = "none";
    viewFrame.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    viewFrame.getBoundingClientRect();
    requestAnimationFrame(function () {
      viewFrame.style.transition = "transform 700ms cubic-bezier(.16,.8,.24,1)";
      viewCopy.style.transition = "opacity 480ms ease 200ms";
      viewFrame.style.transform = "none";
      viewCopy.style.opacity = "1";
    });
    document.getElementById("view-close").focus();
  }

  function finishClose() {
    if (!closing && view.hidden) return;
    closing = false;
    view.hidden = true;
    document.body.classList.remove("is-zoomed");
    viewFrame.style.transition = "";
    viewFrame.style.transform = "";
    viewCopy.style.opacity = "";
    if (originEl) originEl.focus();
  }

  function close() {
    if (view.hidden || closing) return;
    var fromEl = originEl;
    if (reduce || !fromEl) {
      closing = true;
      finishClose();
      return;
    }
    var origin = fromEl.getBoundingClientRect();
    var dest = viewFrame.getBoundingClientRect();
    var s = dest.width ? origin.width / dest.width : 1;
    var dx = (origin.left + origin.width / 2) - (dest.left + dest.width / 2);
    var dy = (origin.top + origin.height / 2) - (dest.top + dest.height / 2);
    closing = true;
    viewCopy.style.transition = "opacity 180ms ease";
    viewCopy.style.opacity = "0";
    viewFrame.style.transition = "transform 520ms cubic-bezier(.4,0,.2,1)";
    viewFrame.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    var settled = false;
    function done() {
      if (settled) return;
      settled = true;
      finishClose();
    }
    viewFrame.addEventListener("transitionend", function handler(event) {
      if (event.propertyName !== "transform") return;
      viewFrame.removeEventListener("transitionend", handler);
      done();
    });
    setTimeout(done, 640);
  }

  function step(dir) {
    if (view.hidden) return;
    index = (index + dir + items.length) % items.length;
    var hangs = root.querySelectorAll(".frame");
    originEl = hangs[index] || originEl;
    if (reduce) {
      apply(index);
      return;
    }
    viewCopy.style.transition = "opacity 160ms ease";
    viewFrame.style.transition = "opacity 160ms ease";
    viewCopy.style.opacity = "0";
    viewFrame.style.opacity = "0";
    setTimeout(function () {
      apply(index);
      viewFrame.style.transition = "opacity 220ms ease";
      viewCopy.style.transition = "opacity 280ms ease";
      viewFrame.style.opacity = "1";
      viewCopy.style.opacity = "1";
    }, 160);
  }

  document.getElementById("view-close").addEventListener("click", close);
  document.getElementById("view-prev").addEventListener("click", function () { step(-1); });
  document.getElementById("view-next").addEventListener("click", function () { step(1); });

  view.addEventListener("click", function (event) {
    if (event.target === view || event.target.classList.contains("view-stage")) close();
  });

  document.addEventListener("keydown", function (event) {
    if (view.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  });

  var startX = 0;
  var startY = 0;
  var tracking = false;
  view.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button")) return;
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
  });
  view.addEventListener("pointerup", function (event) {
    if (!tracking) return;
    tracking = false;
    var dx = event.clientX - startX;
    var dy = event.clientY - startY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
    step(dx < 0 ? 1 : -1);
  });
  view.addEventListener("pointercancel", function () { tracking = false; });
})();
