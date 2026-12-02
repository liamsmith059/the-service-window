/* Archives section heroes: hold the first frame, ease into one slow zoom, then
 * rest on the still.
 *
 * Same play-once idea as the home portrait (see index.html), minus the Replay
 * button. The <video> sits above a .hero-still <img> that is the clip's final
 * frame. On load the video sits paused on its first frame (the poster is that
 * exact frame, so nothing jumps). Playback starts only once the clip can play
 * through AND the page has been settled for a moment, so decode and network
 * work at the top of the page never lands on the first seconds of movement.
 * When the clip ends (or anything goes wrong, or the visitor prefers reduced
 * motion) the video fades out and the still is what remains.
 */
(function () {
  "use strict";
  var HOLD_MS = 1800;      // first frame is held this long after the page has loaded
  var GIVE_UP_MS = 12000;  // if the clip never buffers, settle on the still instead

  var video = document.getElementById("hero-video");
  if (!video) return;
  var media = video.closest(".hero-media");
  var hero = video.closest(".tribute-hero");
  if (!media || !hero) return;

  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var done = false;
  var started = false;
  var ready = false;
  var held = false;
  var stallTimer = 0;

  function rest() {
    if (done) return;
    done = true;
    window.clearTimeout(stallTimer);
    media.classList.add("is-ended");
    hero.classList.add("is-ended");
    hero.classList.remove("is-playing");
    try { video.pause(); } catch (err) {}
  }

  if (reduce && reduce.matches) {
    video.removeAttribute("autoplay");
    video.setAttribute("preload", "none");
    rest();
    return;
  }

  video.removeAttribute("autoplay");
  video.setAttribute("preload", "auto");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  function start() {
    if (started || done) return;
    started = true;
    var play = video.play();
    if (play && play.then) {
      play.then(function () { hero.classList.add("is-playing"); }).catch(rest);
    }
  }

  function maybeStart() {
    if (started || done || !ready || !held || document.hidden) return;
    start();
  }

  function markReady() { ready = true; maybeStart(); }

  video.addEventListener("canplaythrough", markReady);
  if (video.readyState >= 4) ready = true;

  function beginHold() {
    window.setTimeout(function () { held = true; maybeStart(); }, HOLD_MS);
  }
  if (document.readyState === "complete") beginHold();
  else window.addEventListener("load", beginHold, { once: true });

  document.addEventListener("visibilitychange", maybeStart);

  window.setTimeout(function () {
    if (started || done) return;
    if (video.readyState >= 3) { ready = true; held = true; maybeStart(); }
    else rest();
  }, GIVE_UP_MS);

  video.addEventListener("ended", rest);
  video.addEventListener("timeupdate", function () {
    var d = video.duration;
    if (isFinite(d) && d > 0 && video.currentTime >= d - 0.06) rest();
  });
  video.addEventListener("error", rest);
  video.addEventListener("playing", function () { window.clearTimeout(stallTimer); });
  video.addEventListener("stalled", function () {
    if (!started) return;
    window.clearTimeout(stallTimer);
    stallTimer = window.setTimeout(function () {
      if (video.paused || video.currentTime < 0.2) rest();
    }, 2500);
  });
})();
