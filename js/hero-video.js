/* Archives section heroes: hold the first frame, ease into one slow zoom, then
 * rest on the still.
 *
 * Same play-once idea as the home portrait (see index.html). The <video> sits
 * above a .hero-still <img> that is the clip's final frame. On load the video
 * sits paused on its first frame (the poster is that exact frame, so nothing
 * jumps). After the page has settled for a moment, play() is called, so decode
 * and network work at the top of the page never lands on the first seconds of
 * movement. When the clip ends (or the visitor prefers reduced motion) the
 * video fades out, its decoder is released, and the still is what remains.
 *
 * iOS Safari does not fetch media data ahead of play() (it ignores preload), so
 * the clip never reaches canplaythrough on its own. Waiting for that event
 * would mean never playing, so play() is called after the hold whatever the
 * buffer state, and a clip that cannot start (play() rejected, e.g. Low Power
 * Mode, or no frames within a few seconds) leaves the still with the same round
 * Play button the home portrait uses, instead of silently giving up.
 */
(function () {
  "use strict";
  var HOLD_MS = 1800;        // first frame is held this long after the page has loaded
  var BUFFER_WAIT_MS = 1500; // desktop: after the hold, wait this long at most for enough buffer
  var START_TIMEOUT_MS = 8000; // play() called but no frame has moved by then -> Play button
  var RELEASE_MS = 600;      // let the fade finish before the decoder is let go

  var video = document.getElementById("hero-video");
  if (!video) return;
  var media = video.closest(".hero-media");
  var hero = video.closest(".tribute-hero");
  if (!media || !hero) return;

  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var ua = navigator.userAgent || "";
  var isIOS = /iP(hone|ad|od)/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  var done = false;      // resting on the still (clip finished, or gave up)
  var started = false;   // play() has been called for this run
  var held = false;
  var waitedOut = false;
  var stallTimer = 0;
  var startTimer = 0;
  var bufferTimer = 0;
  var button = null;

  function clearTimers() {
    window.clearTimeout(stallTimer);
    window.clearTimeout(startTimer);
    window.clearTimeout(bufferTimer);
  }

  function showStill() {
    media.classList.add("is-ended");
    hero.classList.add("is-ended");
    hero.classList.remove("is-playing");
    try { video.pause(); } catch (err) {}
  }

  // The clip is over (or motion is off): fade to the still and let the decoder go.
  function rest() {
    if (done) return;
    done = true;
    clearTimers();
    showStill();
    if (button && button.parentNode) button.parentNode.removeChild(button);
    button = null;
    window.setTimeout(release, RELEASE_MS);
  }

  function release() {
    if (!done || button) return;
    try { video.pause(); } catch (err) {}
    media.classList.add("is-released");
    var sources = video.querySelectorAll("source");
    for (var i = 0; i < sources.length; i++) video.removeChild(sources[i]);
    video.removeAttribute("src");
    try { video.load(); } catch (err) {}
  }

  function makeButton() {
    var el = document.createElement("button");
    el.type = "button";
    el.className = "hero-replay";
    el.setAttribute("aria-label", "Play the section animation");
    el.innerHTML =
      '<svg class="hero-replay-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
      '<path d="M9.15 6.55a.85.85 0 0 1 1.31-.71l7.4 4.85a.85.85 0 0 1 0 1.42l-7.4 4.85a.85.85 0 0 1-1.31-.71V6.55Z" fill="currentColor"/>' +
      '</svg><span class="hero-replay-label">Play</span>';
    el.addEventListener("click", function (event) {
      event.preventDefault();
      playFromStart();
    });
    return el;
  }

  // The clip could not start (or stalled out): rest on the still and offer Play.
  function giveUpWithButton() {
    if (done && !button) return; // already finished normally
    clearTimers();
    started = false;
    done = false;
    showStill();
    if (!button) {
      button = makeButton();
      hero.appendChild(button);
    }
  }

  function playFromStart() {
    clearTimers();
    done = false;
    started = true;
    media.classList.remove("is-ended");
    hero.classList.remove("is-ended");
    try { video.currentTime = 0; } catch (err) {}
    video.muted = true;
    var p = video.play();
    armStartTimer();
    if (p && p.then) {
      p.then(onPlaying).catch(giveUpWithButton);
    }
  }

  function onPlaying() {
    if (done) return;
    window.clearTimeout(startTimer);
    window.clearTimeout(stallTimer);
    hero.classList.add("is-playing");
  }

  function armStartTimer() {
    window.clearTimeout(startTimer);
    startTimer = window.setTimeout(function () {
      if (done) return;
      if (video.paused || video.currentTime < 0.2) giveUpWithButton();
    }, START_TIMEOUT_MS);
  }

  if (reduce && reduce.matches) {
    video.removeAttribute("autoplay");
    video.setAttribute("preload", "none");
    done = true;
    showStill();
    return;
  }

  video.removeAttribute("autoplay");
  video.setAttribute("preload", "auto");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  if ("webkitPlaysInline" in video) video.webkitPlaysInline = true;

  function start() {
    if (started || done) return;
    started = true;
    window.clearTimeout(bufferTimer);
    var p = video.play();
    armStartTimer();
    if (p && p.then) {
      p.then(onPlaying).catch(giveUpWithButton);
    }
  }

  function maybeStart() {
    if (started || done || !held || document.hidden) return;
    // Enough buffered, or buffering is not coming (iOS), or we have waited long enough.
    if (video.readyState >= 3 || isIOS || waitedOut) start();
  }

  video.addEventListener("canplay", maybeStart);
  video.addEventListener("canplaythrough", maybeStart);
  video.addEventListener("loadeddata", maybeStart);

  function beginHold() {
    window.setTimeout(function () {
      held = true;
      bufferTimer = window.setTimeout(function () { waitedOut = true; maybeStart(); }, BUFFER_WAIT_MS);
      maybeStart();
    }, HOLD_MS);
  }
  if (document.readyState === "complete") beginHold();
  else window.addEventListener("load", beginHold, { once: true });

  document.addEventListener("visibilitychange", maybeStart);

  video.addEventListener("ended", rest);
  video.addEventListener("timeupdate", function () {
    var d = video.duration;
    if (isFinite(d) && d > 0 && video.currentTime >= d - 0.06) rest();
  });
  video.addEventListener("error", giveUpWithButton);
  video.addEventListener("playing", onPlaying);
  video.addEventListener("stalled", function () {
    if (!started || done) return;
    window.clearTimeout(stallTimer);
    stallTimer = window.setTimeout(function () {
      if (video.paused || video.currentTime < 0.2) giveUpWithButton();
    }, 2500);
  });
})();
