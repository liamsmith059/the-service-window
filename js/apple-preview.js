/* Preview-only homepage tiles. Reads the same catalogues as the live home page. */
(function () {
  "use strict";

  var ROOT = "../../";

  function fromRoot(url) {
    if (!url) return "";
    return url.replace(/^(\.\.\/)+/, "");
  }

  function text(node, sel) {
    var el = node.querySelector(sel);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function setLine(key, value) {
    var el = document.querySelector('[data-live="' + key + '"]');
    if (el && value) el.textContent = value;
  }

  function setImage(key, src, position, scale) {
    var img = document.querySelector('[data-live-img="' + key + '"]');
    if (!img || !src) return;
    img.src = ROOT + fromRoot(src);
    if (position) img.style.objectPosition = position;
    if (scale) {
      img.style.transform = "scale(" + scale + ")";
      img.style.transformOrigin = "center center";
    }
  }

  function score(value) {
    return (Math.round(value * 10) / 10).toFixed(1) + " / 10";
  }

  function latestFilm() {
    var list = Array.isArray(window.SCREENINGS) ? window.SCREENINGS : [];
    var films = list.filter(function (item) { return item && item.type === "film"; });
    var item = films[films.length - 1];
    if (!item) return;
    var rating = typeof item.rating === "number" ? score(item.rating) : (item.ratingNote || "");
    setLine("film", rating ? item.title + " · " + rating : item.title);
    setImage("film", "images/posters/" + item.slug + ".webp", "center");
  }

  function currentBook() {
    var reading = window.LIBRARY_CURRENTLY_READING;
    if (!reading || !reading.title) return;
    setLine("book", reading.author ? reading.title + " · " + reading.author : reading.title);
    if (reading.cover) {
      var focus = reading.cover === "washington" ? "center 20%" : "center";
      setImage("book", "images/covers/" + reading.cover + ".webp", focus);
    }
  }

  function parseDoc(html) {
    return new DOMParser().parseFromString(html, "text/html");
  }

  function load(url) {
    return fetch(url, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error(url);
      return res.text();
    }).then(parseDoc);
  }

  function latestDrink(doc) {
    var cards = doc.querySelectorAll("li.book-card");
    var card = cards[cards.length - 1];
    if (!card) return;
    var title = text(card, ".book-title");
    var brewery = text(card, ".book-author");
    var img = card.querySelector("img");
    setLine("drink", brewery ? title + " · " + brewery : title);
    if (!img) return;
    var src = fromRoot(img.getAttribute("src") || "");
    var can = src.indexOf("light-moves") !== -1;
    setImage("drink", src, can ? "center 32%" : "center", can ? 1.38 : 0);
  }

  function currentPet(doc) {
    var cards = Array.prototype.slice.call(doc.querySelectorAll(".pet-card"));
    var current = null;
    cards.forEach(function (card) {
      if (!current && /present/i.test(text(card, ".pet-years"))) current = card;
    });
    if (!current) current = cards[0];
    if (!current) return;
    var name = text(current, ".pet-name");
    var img = current.querySelector("img");
    setLine("pet", name);
    if (img) setImage("pet", img.getAttribute("src") || "", "center");
    var tile = document.querySelector('[data-live-href="pet"]');
    if (tile && current.id) tile.setAttribute("href", ROOT + "pets/#" + current.id);
  }

  latestFilm();
  currentBook();
  setLine("memory", "From the album.");

  Promise.all([
    load(ROOT + "cellar-door/").catch(function () { return null; }),
    load(ROOT + "pets/").catch(function () { return null; })
  ]).then(function (docs) {
    if (docs[0]) latestDrink(docs[0]);
    if (docs[1]) currentPet(docs[1]);
  });

  var video = document.getElementById("hero-video");
  var replay = document.getElementById("hero-replay");
  if (!video) return;
  var media = video.closest(".hero-media") || video.parentElement;
  var hero = video.closest(".tribute-hero");
  var reduceMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var narrowMq = window.matchMedia ? window.matchMedia("(max-width: 860px)") : null;
  var restarting = false;
  var hasPlayed = false;
  var autoplayAttempted = false;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  if ("webkitPlaysInline" in video) video.webkitPlaysInline = true;

  function prefersReducedMotion() {
    return !!(reduceMq && reduceMq.matches);
  }

  function hasFiniteDuration() {
    var duration = video.duration;
    return typeof duration === "number" && isFinite(duration) && duration > 0;
  }

  function setReplayLabel() {
    if (!replay) return;
    var word = hasPlayed ? "Replay" : "Play";
    replay.setAttribute("aria-label", word + " the portrait animation");
    var label = replay.querySelector(".hero-replay-label");
    if (label) label.textContent = word;
  }

  function showStillWithButton() {
    if (!media || !hero) return;
    media.classList.add("is-ended");
    hero.classList.add("is-ended");
    hero.classList.remove("is-playing");
    try { video.pause(); } catch (err) {}
    setReplayLabel();
  }

  function restOnStill() {
    if (restarting || !hasFiniteDuration()) return;
    if (!media || media.classList.contains("is-ended")) return;
    hasPlayed = true;
    showStillWithButton();
  }

  function fallbackToPlayButton() {
    if (restarting) return;
    if (hero && hero.classList.contains("is-playing") && !video.paused && video.currentTime > 0.2) return;
    hasPlayed = false;
    showStillWithButton();
  }

  function applyPreferredSource() {
    var current = video.currentSrc || video.getAttribute("src") || "";
    if (narrowMq && narrowMq.matches) {
      var chosen = ROOT + "images/wilhelm-hero-mobile.mp4";
      if (current.indexOf("wilhelm-hero-mobile.mp4") !== -1) return;
      video.setAttribute("src", chosen);
      video.load();
      return;
    }
    var mobileSource = video.querySelector('source[src*="wilhelm-hero-mobile.mp4"]');
    if (mobileSource && mobileSource.parentNode) mobileSource.parentNode.removeChild(mobileSource);
    if (current.indexOf("wilhelm-hero-mobile.mp4") !== -1) {
      video.removeAttribute("src");
      video.load();
    }
  }

  function tryAutoplay() {
    if (prefersReducedMotion()) return;
    if (hero && hero.classList.contains("is-ended") && !hero.classList.contains("is-playing")) return;
    video.muted = true;
    var playPromise = video.play();
    if (playPromise && playPromise.then) {
      playPromise.then(function () {
        if (hero) {
          hero.classList.add("is-playing");
          hero.classList.remove("is-ended");
        }
        if (media) media.classList.remove("is-ended");
      }).catch(fallbackToPlayButton);
    }
  }

  function playFromStart() {
    if (!hero || !media) return;
    restarting = true;
    hasPlayed = true;
    hero.classList.add("is-playing");
    video.muted = true;
    function fail() {
      restarting = false;
      hasPlayed = false;
      fallbackToPlayButton();
    }
    function start() {
      media.classList.remove("is-ended");
      hero.classList.remove("is-ended");
      var playPromise = video.play();
      if (playPromise && playPromise.then) {
        playPromise.then(function () { restarting = false; }).catch(fail);
      } else {
        restarting = false;
      }
    }
    if (video.currentTime > 0.05 || video.ended) {
      video.addEventListener("seeked", start, { once: true });
      try { video.currentTime = 0; } catch (err) { start(); }
    } else {
      start();
    }
  }

  applyPreferredSource();
  video.addEventListener("ended", restOnStill);
  video.addEventListener("error", fallbackToPlayButton);
  video.addEventListener("loadeddata", function () {
    if (autoplayAttempted) return;
    autoplayAttempted = true;
    tryAutoplay();
  });
  if (replay) {
    setReplayLabel();
    replay.addEventListener("click", function (event) {
      event.preventDefault();
      playFromStart();
    });
  }
  if (reduceMq && reduceMq.matches) {
    video.removeAttribute("autoplay");
    video.pause();
    showStillWithButton();
  } else if (video.readyState >= 2) {
    autoplayAttempted = true;
    tryAutoplay();
  }
})();
