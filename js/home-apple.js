/* Small live lines on the Apple-style homepage. Tile pictures stay the section covers. */
(function () {
  "use strict";

  function text(node, sel) {
    var el = node.querySelector(sel);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function setLine(key, value) {
    var el = document.querySelector('[data-live="' + key + '"]');
    if (el && value) el.textContent = value;
  }

  function score(value) {
    return (Math.round(value * 10) / 10).toFixed(1) + " / 10";
  }

  var films = (Array.isArray(window.SCREENINGS) ? window.SCREENINGS : []).filter(function (item) {
    return item && item.type === "film";
  });
  var film = films[films.length - 1];
  if (film) {
    var rating = typeof film.rating === "number" ? score(film.rating) : (film.ratingNote || "");
    setLine("film", rating ? film.title + " · " + rating : film.title);
  }

  var reading = window.LIBRARY_CURRENTLY_READING;
  if (reading && reading.title) {
    setLine("book", reading.author ? reading.title + " · " + reading.author : reading.title);
  }

  var memories = Array.isArray(window.MEMORIES) ? window.MEMORIES : [];
  var memory = memories[memories.length - 1];
  if (memory && memory.src) {
    var name = memory.src.replace(/\.webp$/i, "").replace(/-/g, " ");
    setLine("memory", name.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }).replace(/\bOf\b/g, "of"));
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

  Promise.all([
    load("cellar-door/").catch(function () { return null; }),
    load("pets/").catch(function () { return null; })
  ]).then(function (docs) {
    if (docs[0]) {
      var cards = docs[0].querySelectorAll("li.book-card");
      var card = cards[cards.length - 1];
      if (card) {
        var title = text(card, ".book-title");
        var brewery = text(card, ".book-author");
        setLine("drink", brewery ? title + " · " + brewery : title);
      }
    }
    if (docs[1]) {
      var pets = Array.prototype.slice.call(docs[1].querySelectorAll(".pet-card"));
      var current = null;
      pets.forEach(function (card) {
        if (!current && /present/i.test(text(card, ".pet-years"))) current = card;
      });
      if (!current) current = pets[0];
      if (current) {
        setLine("pet", text(current, ".pet-name"));
        var tile = document.querySelector('[data-live-href="pet"]');
        if (tile && current.id) tile.setAttribute("href", "pets/#" + current.id);
      }
    }
  });
})();
