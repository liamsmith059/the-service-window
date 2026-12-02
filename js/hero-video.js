/* Archives section heroes: one slow zoom, then rest on the still.
 *
 * Same play-once idea as the home portrait (see index.html), minus the Replay
 * button. The <video> sits above a .hero-still <img> that is the clip's final
 * frame; when the clip ends (or anything goes wrong, or the visitor prefers
 * reduced motion) the video fades out and the still is what remains.
 */
(function () {
  "use strict";
  var video = document.getElementById("hero-video");
  if (!video) return;
  var media = video.closest(".hero-media");
  var hero = video.closest(".tribute-hero");
  if (!media || !hero) return;

  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var done = false;
  var started = false;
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

  video.addEventListener("ended", rest);
  video.addEventListener("timeupdate", function () {
    var d = video.duration;
    if (isFinite(d) && d > 0 && video.currentTime >= d - 0.06) rest();
  });
  video.addEventListener("error", rest);
  video.addEventListener("playing", function () { window.clearTimeout(stallTimer); });
  video.addEventListener("stalled", function () {
    window.clearTimeout(stallTimer);
    stallTimer = window.setTimeout(function () {
      if (video.paused || video.currentTime < 0.2) rest();
    }, 2500);
  });
  video.addEventListener("loadeddata", start);
  video.addEventListener("canplay", start);
  if (video.readyState >= 2) start();
})();
