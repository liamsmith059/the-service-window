/* Homepage previews. Reads the same catalogues the section pages use,
 * so a weekly refresh shows up here without a separate edit.
 * Films have no watch dates: the newest import is the last film in
 * SCREENINGS (new Letterboxd titles are appended ahead of television).
 * Drinks and finished books have no logged dates either: the newest
 * addition is the last card on the page. The book in progress, when
 * there is one, leads the library. */
(function () {
  "use strict";

  var ASSET_VERSION = "20261216k";

  function bust(url) {
    if (!url) return url;
    var clean = url.replace(/([?&])v=[^&]*/g, "").replace(/[?&]$/, "");
    return clean + (clean.indexOf("?") === -1 ? "?" : "&") + "v=" + ASSET_VERSION;
  }

  function fromRoot(url) {
    if (!url) return "";
    return url.replace(/^(\.\.\/)+/, "");
  }

  function text(node, sel) {
    var el = node.querySelector(sel);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function cardImage(card) {
    var img = card.querySelector("img");
    if (!img) return "";
    return fromRoot(img.getAttribute("src") || "");
  }

  function score(value) {
    return (Math.round(value * 10) / 10).toFixed(1) + " / 10";
  }

  /* Crops keyed by image path, so they stay put when a live tile changes
     entries and come back. Unlisted pictures stay centered. `scale` is
     only for a print that needs a zoom to clear its paper border. */
  var TILE_FOCUS = {
    "images/labels/light-moves.webp": { position: "center 32%" },
    "images/covers/washington.webp": { position: "center 20%" },
    "images/memories/moon-landing.webp": { position: "center", scale: 1.22 }
  };

  var FEATURED_MEMORY = "moon-landing.webp";

  function imageKey(url) {
    if (!url) return "";
    return fromRoot(String(url)).split("?")[0].split("#")[0];
  }

  function cropFor(src, focus) {
    if (typeof focus === "string" && focus) return { position: focus };
    if (focus && typeof focus === "object") return focus;
    return TILE_FOCUS[imageKey(src)] || { position: "center" };
  }

  function applyCrop(img, src, focus) {
    var crop = cropFor(src, focus);
    img.style.objectPosition = crop.position || "center";
    if (crop.scale) {
      img.style.transform = "scale(" + crop.scale + ")";
      img.style.transformOrigin = "center center";
    } else {
      img.style.transform = "";
    }
  }

  function setTile(key, data) {
    var tile = document.querySelector('[data-live="' + key + '"]');
    if (!tile || !data) return;
    var img = tile.querySelector("[data-live-img]");
    var meta = tile.querySelector("[data-live-meta]");
    if (img && data.img) {
      img.src = bust(data.img);
      img.alt = data.alt || "";
      img.hidden = false;
      applyCrop(img, data.img, data.focus);
    }
    if (meta && data.meta) meta.textContent = data.meta;
  }

  function latestFilms(n) {
    var list = Array.isArray(window.SCREENINGS) ? window.SCREENINGS : [];
    var films = list.filter(function (item) { return item && item.type === "film"; });
    return films.slice(-n).reverse().map(function (item) {
      var rating = typeof item.rating === "number" ? score(item.rating) : (item.ratingNote || "Not yet rated");
      return {
        kind: "Film",
        title: item.title,
        meta: item.title + " · " + rating,
        href: "screening-room/",
        img: "images/posters/" + item.slug + ".webp",
        alt: item.posterAlt || item.title
      };
    });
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

  function latestDrinks(doc, n) {
    var cards = Array.prototype.slice.call(doc.querySelectorAll("li.book-card"));
    return cards.slice(-n).reverse().map(function (card) {
      var title = text(card, ".book-title");
      var brewery = text(card, ".book-author");
      return {
        kind: "Drink",
        title: title,
        meta: brewery ? title + " · " + brewery : title,
        href: "cellar-door/",
        img: cardImage(card),
        alt: (card.querySelector("img") || {}).alt || title
      };
    });
  }

  function latestBooks(doc, n) {
    var out = [];
    var reading = window.LIBRARY_CURRENTLY_READING;
    if (reading && reading.title) {
      out.push({
        kind: "Book",
        title: reading.title,
        meta: reading.author ? reading.title + " · " + reading.author : reading.title,
        href: "library/",
        img: reading.cover ? "images/covers/" + reading.cover + ".webp" : "",
        alt: reading.coverAlt || ("Cover of " + reading.title + ".")
      });
    }
    var cards = Array.prototype.slice.call(doc.querySelectorAll("li.book-card"));
    cards.reverse().forEach(function (card) {
      if (out.length >= n) return;
      var title = text(card, ".book-title");
      if (reading && reading.title && title === reading.title) return;
      var author = text(card, ".book-author");
      out.push({
        kind: "Book",
        title: title,
        meta: author ? title + " · " + author : title,
        href: "library/",
        img: cardImage(card),
        alt: (card.querySelector("img") || {}).alt || title
      });
    });
    return out.slice(0, n);
  }

  function currentPet(doc) {
    var cards = Array.prototype.slice.call(doc.querySelectorAll(".pet-card"));
    var current = null;
    cards.forEach(function (card) {
      var years = text(card, ".pet-years");
      if (!current && /present/i.test(years)) current = card;
    });
    if (!current) current = cards[0];
    if (!current) return null;
    var name = text(current, ".pet-name");
    var img = current.querySelector("img");
    return {
      meta: name,
      img: img ? fromRoot(img.getAttribute("src") || "") : "",
      alt: img ? (img.getAttribute("alt") || name) : name,
      href: current.id ? "pets/#" + current.id : "pets/"
    };
  }

  function featuredMemory() {
    var list = Array.isArray(window.MEMORIES) ? window.MEMORIES : [];
    if (!list.length) return null;
    var item = null;
    list.forEach(function (entry) {
      if (!item && entry && entry.src === FEATURED_MEMORY) item = entry;
    });
    if (!item) item = list[0];
    var file = item.src || "";
    var img = file.indexOf("/") === -1 ? "images/memories/" + file : file.replace(/^\//, "");
    var latest = list[list.length - 1];
    var isLatest = latest && latest.src === item.src;
    return {
      meta: isLatest ? "The latest print in the album." : "From the album.",
      img: img,
      alt: item.alt || "A print from the albums."
    };
  }

  function renderRecent(items) {
    var row = document.getElementById("recently-row");
    if (!row) return;
    row.textContent = "";
    items.forEach(function (item) {
      var link = document.createElement("a");
      link.className = "recent-item";
      link.href = item.href;
      if (item.img) {
        var frame = document.createElement("span");
        frame.className = "recent-thumb";
        var pic = document.createElement("img");
        pic.src = bust(item.img);
        pic.alt = "";
        pic.width = 64;
        pic.height = 64;
        pic.decoding = "async";
        if (item.kind === "Drink") pic.className = "is-label";
        pic.style.objectPosition = cropFor(item.img, item.focus).position || "center";
        frame.appendChild(pic);
        link.appendChild(frame);
      }
      var copy = document.createElement("span");
      copy.className = "recent-copy";
      var kind = document.createElement("span");
      kind.className = "recent-kind";
      kind.textContent = item.kind;
      var title = document.createElement("span");
      title.className = "recent-title";
      title.textContent = item.title;
      copy.appendChild(kind);
      copy.appendChild(title);
      link.appendChild(copy);
      row.appendChild(link);
    });
  }

  function combine(films, books, drinks) {
    var out = [];
    var i;
    var max = Math.max(films.length, books.length, drinks.length);
    for (i = 0; i < max && out.length < 6; i++) {
      if (films[i]) out.push(films[i]);
      if (books[i] && out.length < 6) out.push(books[i]);
      if (drinks[i] && out.length < 6) out.push(drinks[i]);
    }
    return out.slice(0, 6);
  }

  var films = latestFilms(2);
  if (films[0]) setTile("film", films[0]);

  var memory = featuredMemory();
  if (memory) setTile("memory", memory);

  Promise.all([
    load("library/").catch(function () { return null; }),
    load("cellar-door/").catch(function () { return null; }),
    load("pets/").catch(function () { return null; })
  ]).then(function (docs) {
    var libraryDoc = docs[0];
    var cellarDoc = docs[1];
    var petsDoc = docs[2];
    var books = libraryDoc ? latestBooks(libraryDoc, 2) : [];
    var drinks = cellarDoc ? latestDrinks(cellarDoc, 2) : [];
    if (books[0]) setTile("book", books[0]);
    if (drinks[0]) setTile("drink", drinks[0]);
    if (petsDoc) {
      var pet = currentPet(petsDoc);
      if (pet) {
        var tile = document.querySelector('[data-live="pet"]');
        if (tile && pet.href) tile.setAttribute("href", pet.href);
        setTile("pet", pet);
      }
    }
    renderRecent(combine(films, books, drinks));
  });
})();
