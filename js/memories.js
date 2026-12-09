(function () {
  var items = Array.isArray(window.MEMORIES) ? window.MEMORIES : [];
  var ASSET_VERSION = "20261209o";
  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  var DEFAULT_TILTS = [-2.6, 2.15, -1.35, 1.9, -2.2, 1.15, -0.85, 2.45, -1.7, 0.9, -2.05, 1.55];
  var boardEl = null;
  var layoutTimer = 0;

  function cacheBust(url) {
    if (!url) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "v=" + ASSET_VERSION;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function assetRoot() {
    var el = document.querySelector("[data-asset-root]");
    if (el && el.getAttribute("data-asset-root")) return el.getAttribute("data-asset-root");
    return "../";
  }

  function parseDate(value) {
    var raw = String(value || "").trim();
    var full = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (full) {
      return { year: full[1], month: Number(full[2]), day: Number(full[3]), sort: raw, raw: raw };
    }
    var month = raw.match(/^(\d{4})-(\d{2})$/);
    if (month) {
      return { year: month[1], month: Number(month[2]), day: 0, sort: raw + "-00", raw: raw };
    }
    var year = raw.match(/^(\d{4})$/);
    if (year) {
      return { year: year[1], month: 0, day: 0, sort: raw + "-00-00", raw: raw };
    }
    return { year: "", month: 0, day: 0, sort: "9999-99-99", raw: raw };
  }

  function formatDate(parsed) {
    if (!parsed.year) return parsed.raw || "";
    if (parsed.month && parsed.day) {
      return parsed.day + " " + MONTHS[parsed.month - 1] + " " + parsed.year;
    }
    if (parsed.month) return MONTHS[parsed.month - 1] + " " + parsed.year;
    return parsed.year;
  }

  function resolveSrc(src) {
    if (!src) return "";
    if (src.indexOf("/") !== -1) return src;
    return "images/memories/" + src;
  }

  function resolveThumb(entry) {
    if (entry.thumb) return resolveSrc(entry.thumb);
    var src = resolveSrc(entry.src);
    return src.replace(/\.webp$/i, "-480.webp");
  }

  function fastenerFor() {
    return "tape";
  }

  function tiltFor(entry, index) {
    if (typeof entry.tilt === "number" && isFinite(entry.tilt)) return entry.tilt;
    return DEFAULT_TILTS[index % DEFAULT_TILTS.length];
  }

  function prepared() {
    return items.map(function (entry, index) {
      var parsed = parseDate(entry.date);
      return {
        index: index,
        entry: entry,
        parsed: parsed,
        src: resolveSrc(entry.src),
        thumb: resolveThumb(entry),
        alt: entry.alt || "",
        caption: entry.caption || "",
        lightboxCaption: (window.MEMORY_CAPTIONS && window.MEMORY_CAPTIONS[entry.src]) || "",
        label: formatDate(parsed)
      };
    }).filter(function (item) {
      return !!item.src;
    }).sort(function (a, b) {
      if (a.parsed.sort === b.parsed.sort) return a.index - b.index;
      return a.parsed.sort < b.parsed.sort ? -1 : 1;
    });
  }

  function renderCard(item, sizes, order) {
    var root = assetRoot();
    var src = cacheBust(root + item.src);
    var thumb = cacheBust(root + item.thumb);
    var width = item.entry.width || 1600;
    var height = item.entry.height || 1600;
    var tilt = tiltFor(item.entry, order);
    var fastener = fastenerFor();
    var caption = item.caption
      ? '<span class="memory-caption">' + esc(item.caption) + "</span>"
      : "";
    var meta = (item.label || item.caption)
      ? '<span class="memory-meta">' +
          (item.label ? '<time class="memory-date" datetime="' + esc(item.parsed.raw) + '">' + esc(item.label) + "</time>" : "") +
          caption +
        "</span>"
      : "";
    return (
      '<li class="memory-pin" data-fastener="' + esc(fastener) + '" data-width="' + width + '" data-height="' + height + '" style="--tilt: ' + tilt + 'deg; --z: ' + (order + 1) + '">' +
        '<span class="memory-fastener" aria-hidden="true"></span>' +
        '<button type="button" class="memory-card" data-src="' + esc(src) + '" data-alt="' + esc(item.alt) + '" data-title="' + esc(item.label) + '" data-caption="' + esc(item.caption) + '" data-lightbox-caption="' + esc(item.lightboxCaption) + '">' +
          '<span class="memory-shot">' +
            '<img src="' + thumb + '" srcset="' + thumb + " 480w, " + src + " " + width + 'w" sizes="' + sizes + '" width="' + width + '" height="' + height + '" alt="' + esc(item.alt) + '" loading="lazy" decoding="async">' +
          "</span>" +
          meta +
        "</button>" +
      "</li>"
    );
  }

  function layoutBoard() {
    if (!boardEl) return;
    var pins = Array.prototype.slice.call(boardEl.querySelectorAll(".memory-pin"));
    if (!pins.length) return;

    var width = boardEl.clientWidth;
    if (width < 40) return;

    function measure(el, index, baseW, jitter) {
      var natW = Number(el.getAttribute("data-width")) || 1;
      var natH = Number(el.getAttribute("data-height")) || 1;
      var sizeJitter = 1 + ((index % 5) - 2) * jitter;
      var displayW = Math.min(baseW * sizeJitter, width - 16);
      return { w: displayW, h: displayW * (natH / natW) };
    }

    function place(el, x, y, w) {
      x = Math.max(4, Math.min(width - w - 4, x));
      y = Math.max(8, y);
      el.style.width = w + "px";
      el.style.left = x + "px";
      el.style.top = y + "px";
      return y;
    }

    var stacked = width < 520;
    var i, size, x, y, nextH;

    if (stacked) {
      var pad = 10;
      var yCursor = pad;
      for (i = 0; i < pins.length; i++) {
        size = measure(pins[i], i, width * 0.88, 0.02);
        x = (width - size.w) / 2 + (i % 2 === 0 ? -16 : 18);
        y = place(pins[i], x, yCursor, size.w);
        yCursor = y + size.h - 14;
      }
      nextH = Math.ceil(yCursor + 36) + "px";
      if (boardEl.style.height !== nextH) boardEl.style.height = nextH;
      return;
    }

    var padX = 18;
    var padY = 10;
    var inner = width - padX * 2;
    var colW = inner / 2;
    var rowY = padY;
    var rowOverlap = 30;

    for (var r = 0; r * 2 < pins.length; r++) {
      var dir = r % 2 === 0 ? -1 : 1;
      var originX = padX + dir * 20;
      var leftNudgeY = r % 2 === 0 ? 0 : 34;
      var rightNudgeY = r % 2 === 0 ? 30 : 0;
      var rowBottom = rowY;
      var left = pins[r * 2];
      var right = pins[r * 2 + 1] || null;
      var ia = r * 2;

      size = measure(left, ia, colW * 1.05, 0.03);
      x = originX + (colW - size.w) / 2 + ((ia % 7) - 3) * 6;
      y = place(left, x, rowY + leftNudgeY, size.w);
      rowBottom = Math.max(rowBottom, y + size.h);

      if (right) {
        var ib = ia + 1;
        size = measure(right, ib, colW * 1.05, 0.03);
        x = originX + colW + (colW - size.w) / 2 + ((ib % 7) - 3) * 6;
        y = place(right, x, rowY + rightNudgeY, size.w);
        rowBottom = Math.max(rowBottom, y + size.h);
      }

      rowY = rowBottom - rowOverlap;
    }

    nextH = Math.ceil(rowY + rowOverlap + 48) + "px";
    if (boardEl.style.height !== nextH) boardEl.style.height = nextH;
  }

  function scheduleLayout() {
    if (layoutTimer) window.cancelAnimationFrame(layoutTimer);
    layoutTimer = window.requestAnimationFrame(function () {
      layoutTimer = 0;
      layoutBoard();
    });
  }

  function render() {
    boardEl = document.getElementById("memories-board");
    var emptyEl = document.getElementById("memories-empty");
    if (!boardEl) return;

    var list = prepared();
    if (!list.length) {
      boardEl.innerHTML = "";
      boardEl.setAttribute("hidden", "");
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }

    if (emptyEl) emptyEl.setAttribute("hidden", "");
    boardEl.removeAttribute("hidden");

    var sizes = "(max-width: 520px) 88vw, 42vw";
    boardEl.innerHTML = '<ul class="memory-collage" aria-label="Photograph prints">' +
      list.map(function (item, order) { return renderCard(item, sizes, order); }).join("") +
      "</ul>";

    scheduleLayout();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleLayout).catch(function () {});
    }
    bindLightbox();
  }

  function bindLightbox() {
    var dialog = document.getElementById("lightbox");
    if (!dialog) return;

    var img = document.getElementById("lightbox-img");
    var title = document.getElementById("lightbox-title");
    var bio = document.getElementById("lightbox-bio");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".memory-card"));
    var index = 0;
    var opener = null;

    function show(next) {
      if (!cards.length) return;
      index = (next + cards.length) % cards.length;
      var card = cards[index];
      img.src = card.getAttribute("data-src");
      img.alt = card.getAttribute("data-alt") || "";
      if (title) {
        var heading = card.getAttribute("data-title") || "From the box";
        title.textContent = heading;
      }
      if (bio) {
        var caption = card.getAttribute("data-lightbox-caption") || "";
        bio.textContent = caption;
        bio.hidden = !caption;
      }
    }

    function lockPage(on) {
      document.documentElement.classList.toggle("lightbox-open", on);
      var header = document.querySelector(".site-header");
      if (header) header.inert = !!on;
    }

    function openAt(next, from) {
      opener = from;
      show(next);
      lockPage(true);
      if (!dialog.open) dialog.showModal();
      var close = dialog.querySelector(".lightbox-close");
      if (close) close.focus();
    }

    cards.forEach(function (card, i) {
      card.addEventListener("click", function () { openAt(i, card); });
    });

    var closeBtn = dialog.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { dialog.close(); });
    var prev = dialog.querySelector(".lightbox-prev");
    if (prev) prev.addEventListener("click", function () { show(index - 1); });
    var next = dialog.querySelector(".lightbox-next");
    if (next) next.addEventListener("click", function () { show(index + 1); });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target.classList.contains("memory-lightbox-photo")) dialog.close();
    });
    var swipeX = 0;
    var photo = dialog.querySelector(".memory-lightbox-photo");
    if (photo) {
      photo.addEventListener("touchstart", function (event) {
        if (event.touches.length === 1) swipeX = event.touches[0].clientX;
      }, { passive: true });
      photo.addEventListener("touchend", function (event) {
        if (!event.changedTouches.length) return;
        var dx = event.changedTouches[0].clientX - swipeX;
        if (Math.abs(dx) < 48) return;
        show(dx < 0 ? index + 1 : index - 1);
      }, { passive: true });
    }
    dialog.addEventListener("close", function () {
      lockPage(false);
      if (opener) opener.focus();
    });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      }
    });
  }

  window.addEventListener("resize", scheduleLayout);
  if (typeof ResizeObserver === "function") {
    var ro = new ResizeObserver(scheduleLayout);
    if (document.getElementById("memories-board")) ro.observe(document.getElementById("memories-board"));
  }

  render();
})();
