/* The pretend shop: product grid, product page, bag and checkout.
 *
 * Products come from data/shop-products.js (window.SHOP_PRODUCTS). The bag lives
 * in localStorage only. Nothing here talks to a network. The checkout is a
 * fillable joke: what is typed in it is never sent, saved or logged, there are no
 * card fields (the payment step offers joke payment methods), and placing the
 * order ends on a "not available" screen.
 *
 * Each shop page's <body> has data-shop-page="grid|product|cart|checkout" and
 * data-root="<path back to the site root>" (e.g. "../" or "../../").
 */
(function () {
  "use strict";

  var STORAGE_KEY = "sw-shop-bag-v1";
  var MAX_QTY = 99;
  var body = document.body;
  var page = body.getAttribute("data-shop-page");
  var root = body.getAttribute("data-root") || "";

  var storeHeader = document.querySelector(".store-header");
  function setStoreHeaderHeight() {
    if (!storeHeader) return;
    var h = Math.ceil(storeHeader.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--site-header-height", h + "px");
  }
  setStoreHeaderHeight();
  window.addEventListener("resize", setStoreHeaderHeight);
  var products = Array.isArray(window.SHOP_PRODUCTS) ? window.SHOP_PRODUCTS : [];
  var settings = window.SHOP_SETTINGS || {};
  var currency = typeof settings.currency === "string" ? settings.currency : "";
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- small helpers ---------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function money(n) {
    return "$" + (Math.round(n * 100) / 100).toFixed(2);
  }

  function moneyCode(n) {
    return currency ? money(n) + " " + currency : money(n);
  }

  function bySlug(slug) {
    for (var i = 0; i < products.length; i++) if (products[i].slug === slug) return products[i];
    return null;
  }

  /* URL key: lowercase, spaces and punctuation removed ("Hot Dog" -> "hotdog"). */
  function editionKey(label) {
    return String(label).toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  /* A variant can set slug so the URL is not derived from the label ("Court Clerk" -> clerk). */
  function valueEditionKey(v) {
    if (v && typeof v === "object" && v.slug) return editionKey(v.slug);
    return editionKey(valueLabel(v));
  }

  function productUrl(p, editionLabel) {
    var url = root + "shop/product/?p=" + encodeURIComponent(p.slug);
    if (editionLabel) {
      var v = lineVariant(p, editionLabel);
      url += "&edition=" + encodeURIComponent(v ? valueEditionKey(v) : editionKey(editionLabel));
    }
    return url;
  }

  function imgSrc(img) {
    return root + img.src;
  }

  function prefixSrcset(srcset) {
    return String(srcset).split(",").map(function (part) {
      var bits = part.trim().split(/\s+/);
      if (!bits[0]) return "";
      bits[0] = root + bits[0];
      return bits.join(" ");
    }).filter(Boolean).join(", ");
  }

  function thumbSrc(img) {
    return root + ((img && img.thumb) || (img && img.src) || "");
  }

  function variantName(p, v) {
    if (v && typeof v === "object" && v.name) return String(v.name);
    if (v) return p.name + " (" + valueLabel(v) + ")";
    return p.name;
  }

  function variantPrice(p, v) {
    if (v && typeof v === "object" && typeof v.price === "number") return v.price;
    return p.price;
  }

  function paintSrcset(node, img, sizes) {
    if (img && img.srcset) {
      node.setAttribute("srcset", prefixSrcset(img.srcset));
      if (sizes) node.setAttribute("sizes", sizes);
    } else {
      node.removeAttribute("srcset");
      node.removeAttribute("sizes");
    }
  }

  function mount(id) {
    return document.getElementById(id);
  }

  /* ---------- the bag (localStorage) ---------- */

  function readBag() {
    var raw = null;
    try { raw = window.localStorage.getItem(STORAGE_KEY); } catch (err) { raw = null; }
    var list = [];
    try { list = raw ? JSON.parse(raw) : []; } catch (err) { list = []; }
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (line) {
      if (!line || typeof line.slug !== "string") return;
      var p = bySlug(line.slug);
      if (!p) return;
      var qty = Math.floor(Number(line.qty));
      if (!(qty > 0)) return;
      var option = typeof line.option === "string" ? line.option : "";
      out.push({ slug: line.slug, option: option, qty: Math.min(qty, MAX_QTY) });
    });
    return out;
  }

  function writeBag(list) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (err) { /* storage may be blocked */ }
    syncBagCount();
  }

  function addToBag(slug, option, qty) {
    var list = readBag();
    var found = null;
    list.forEach(function (l) { if (l.slug === slug && l.option === option) found = l; });
    if (found) found.qty = Math.min(found.qty + qty, MAX_QTY);
    else list.push({ slug: slug, option: option, qty: Math.min(qty, MAX_QTY) });
    writeBag(list);
  }

  function setQty(index, qty) {
    var list = readBag();
    if (!list[index]) return;
    if (qty <= 0) list.splice(index, 1);
    else list[index].qty = Math.min(qty, MAX_QTY);
    writeBag(list);
  }

  function removeLine(index) {
    var list = readBag();
    list.splice(index, 1);
    writeBag(list);
  }

  function bagCount() {
    return readBag().reduce(function (n, l) { return n + l.qty; }, 0);
  }

  function bagSubtotal() {
    return readBag().reduce(function (sum, l) { return sum + lineUnit(l) * l.qty; }, 0);
  }

  function syncBagCount() {
    var n = bagCount();
    var nodes = document.querySelectorAll("[data-bag-count]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = String(n);
    var links = document.querySelectorAll("[data-bag-link]");
    for (var j = 0; j < links.length; j++) {
      links[j].setAttribute("aria-label", "Bag, " + n + (n === 1 ? " item" : " items"));
    }
  }

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) {
      syncBagCount();
      if (page === "cart") renderCart();
      if (page === "checkout") renderCheckout();
    }
  });

  /* ---------- shared bits ---------- */

  function priceNode(p, withCode) {
    var wrap = el("span", { class: "shop-price" });
    if (p.compareAt && p.compareAt > p.price) {
      wrap.appendChild(el("span", { class: "shop-badge", text: "Sale" }));
      wrap.appendChild(el("s", { class: "shop-price-was", text: money(p.compareAt) }));
    }
    wrap.appendChild(el("span", { class: "shop-price-now", text: money(p.price) }));
    if (withCode && currency) wrap.appendChild(el("span", { class: "shop-price-code", text: currency }));
    return wrap;
  }

  function valueLabel(v) {
    return v && typeof v === "object" ? String(v.label) : String(v);
  }

  /* The option value object (for variants) that a bag line's option text refers to. */
  function lineVariant(p, optionText) {
    var found = null;
    (p.options || []).forEach(function (opt) {
      (opt.values || []).forEach(function (v) {
        if (typeof v === "object" && valueLabel(v) === optionText) found = v;
      });
    });
    return found;
  }

  function lineImage(l) {
    var p = bySlug(l.slug);
    var v = l.option ? lineVariant(p, l.option) : null;
    var list = (v && v.images && v.images.length) ? v.images : (p.images || []);
    return list[0] || null;
  }

  function lineTitle(l) {
    var p = bySlug(l.slug);
    var v = l.option ? lineVariant(p, l.option) : null;
    if (v && v.name) return v.name;
    return l.option ? p.name + " (" + l.option + ")" : p.name;
  }

  function lineUnit(l) {
    var p = bySlug(l.slug);
    var v = l.option ? lineVariant(p, l.option) : null;
    return variantPrice(p, v);
  }

  /* Pictured editions of one product, in catalog order. */
  function editionValues(p) {
    if (!p) return [];
    var opt = null;
    (p.options || []).forEach(function (o) {
      if (!opt && o.name === "Edition") opt = o;
    });
    if (!opt || !opt.values) return [];
    var values = [];
    opt.values.forEach(function (v) {
      if (v && typeof v === "object" && v.images && v.images.length) values.push(v);
    });
    return values;
  }

  /* Pictured editions share one card. grid: "editions" still means one tile each. */
  function imageVariants(p) {
    if (!p || p.grid === "editions") return [];
    var values = editionValues(p);
    return values.length > 1 ? values : [];
  }

  var CATEGORY_ORDER = ["Buckles", "Figurines", "Drinkware", "Accessories"];

  /* ---------- grid ---------- */

  function tileFromVariant(p, v) {
    return {
      product: p,
      category: p.category || "More",
      name: variantName(p, v),
      image: v.images[0],
      href: productUrl(p, valueLabel(v)),
      soldOut: !!p.soldOut,
      hasOptions: true,
      price: variantPrice(p, v),
      compareAt: typeof v.compareAt === "number" ? v.compareAt : null,
      badge: v.badge || "",
      stacked: false
    };
  }

  function tileFromProduct(p, stacked) {
    return {
      product: p,
      category: p.category || "More",
      name: p.name,
      image: (p.images && p.images[0]) || null,
      href: productUrl(p),
      soldOut: !!p.soldOut,
      hasOptions: !!(p.options && p.options.length),
      price: p.price,
      compareAt: p.compareAt,
      badge: p.badge || "",
      stacked: !!stacked
    };
  }

  /* Featured: one card per product. grid:"editions" still lists one tile each. */
  function featuredItems() {
    var items = [];
    products.forEach(function (p) {
      if (p.hidden) return;
      var editionOpt = null;
      if (p.grid === "editions") {
        (p.options || []).forEach(function (opt) {
          if (!editionOpt && opt.name === "Edition") editionOpt = opt;
        });
        if (!editionOpt && p.options && p.options[0]) editionOpt = p.options[0];
      }
      if (editionOpt && editionOpt.values && editionOpt.values.length) {
        editionOpt.values.forEach(function (v) {
          if (v && typeof v === "object" && v.images && v.images.length) items.push(tileFromVariant(p, v));
          else {
            var label = valueLabel(v);
            items.push({
              product: p,
              category: p.category || "More",
              name: p.name + " (" + label + ")",
              image: (p.images && p.images[0]) || null,
              href: productUrl(p, label),
              soldOut: !!p.soldOut,
              hasOptions: true,
              price: p.price,
              compareAt: p.compareAt,
              badge: p.badge || "",
              stacked: false
            });
          }
        });
        return;
      }
      items.push(tileFromProduct(p, imageVariants(p).length > 1));
    });
    return items;
  }

  /* All products: one tile per edition, then the products that have none. */
  function flatItems() {
    var items = [];
    products.forEach(function (p) {
      if (p.hidden) return;
      var values = editionValues(p);
      if (values.length > 1) {
        values.forEach(function (v) { items.push(tileFromVariant(p, v)); });
        return;
      }
      items.push(tileFromProduct(p, false));
    });
    return items;
  }

  function currentView() {
    return new URLSearchParams(window.location.search).get("view") === "all" ? "all" : "featured";
  }

  var CARD_SIZES = "(max-width: 560px) 46vw, (max-width: 900px) 44vw, 22vw";

  function preloadCardImage(image) {
    if (!image || !image.src) return;
    var im = new Image();
    if (image.srcset) {
      im.srcset = prefixSrcset(image.srcset);
      im.sizes = CARD_SIZES;
    }
    im.src = imgSrc(image);
  }

  function cardNode(item) {
    var p = item.product;
    var variants = item.stacked ? imageVariants(p) : [];
    var flagText = item.soldOut ? "Sold out" : (item.compareAt && item.compareAt > item.price ? "Sale" : (item.badge || ""));
    var flagEl = flagText ? el("span", { class: "shop-card-flag", text: flagText }) : null;
    var photoA = el("img", {
      class: variants.length ? "shop-card-img is-shown" : "shop-card-img",
      src: item.image ? imgSrc(item.image) : "",
      alt: "",
      width: "800",
      height: "1000",
      loading: "lazy",
      decoding: "async"
    });
    if (item.image) paintSrcset(photoA, item.image, CARD_SIZES);
    var photoB = variants.length ? el("img", { class: "shop-card-img", alt: "", width: "800", height: "1000", decoding: "async" }) : null;
    var stage = variants.length ? el("span", { class: "shop-card-stage" }, [photoA, photoB]) : photoA;
    var hit = el("a", { class: "shop-card-hit", href: item.href, tabindex: "-1", "aria-hidden": "true" }, [
      stage,
      flagEl
    ]);
    var nameEl = el("a", { class: "shop-card-name", href: item.href, text: item.name });
    var priceEl = el("p", { class: "shop-card-price" }, [priceNode({ price: item.price, compareAt: item.compareAt })]);
    var plus;
    if (item.soldOut) {
      plus = el("span", { class: "shop-plus is-off", "aria-hidden": "true", text: "+" });
    } else if (item.hasOptions) {
      plus = el("a", { class: "shop-plus", href: item.href, "aria-label": "Choose options for " + item.name, text: "+" });
    } else {
      plus = el("button", { class: "shop-plus", type: "button", "aria-label": "Add " + item.name + " to bag", text: "+" });
      plus.addEventListener("click", function () {
        addToBag(p.slug, "", 1);
        plus.classList.add("is-added");
        plus.textContent = "✓";
        window.setTimeout(function () { plus.classList.remove("is-added"); plus.textContent = "+"; }, 1400);
      });
    }

    var peek = null;
    if (variants.length) {
      variants.forEach(function (v) { preloadCardImage(v.images[0]); });
      var buttons = [];
      var shown = 0;
      var resting = true;
      var top = 0;
      var token = 0;
      var frames = [photoA, photoB];
      var blockNav = false;

      function setRing(index) {
        buttons.forEach(function (b, i) {
          var on = i === index;
          b.classList.toggle("is-current", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }

      function paintText(name, price, compareAt, badge) {
        nameEl.textContent = name;
        priceEl.textContent = "";
        priceEl.appendChild(priceNode({ price: price, compareAt: compareAt }));
        if (flagEl && !item.soldOut) {
          var text = compareAt && compareAt > price ? "Sale" : (badge || "");
          flagEl.textContent = text;
          flagEl.hidden = !text;
        }
        if (plus && plus.tagName === "A") plus.setAttribute("aria-label", "Choose options for " + name);
      }

      function paintHrefs(href) {
        hit.href = href;
        nameEl.href = href;
        if (plus && plus.tagName === "A") plus.href = href;
      }

      function showImage(image) {
        if (!image) return;
        var src = imgSrc(image);
        var my = ++token;
        if (frames[top].getAttribute("src") === src) return;
        var next = 1 - top;
        frames[next].src = src;
        paintSrcset(frames[next], image, CARD_SIZES);
        function reveal() {
          if (my !== token) return;
          frames[next].classList.remove("is-shown");
          void frames[next].offsetWidth;
          frames[next].classList.add("is-shown");
          frames[top].classList.remove("is-shown");
          top = next;
        }
        if (frames[next].complete && frames[next].naturalWidth > 0) reveal();
        else frames[next].addEventListener("load", reveal, { once: true });
      }

      function showStyle(i) {
        if (!resting && shown === i) return;
        var v = variants[i];
        resting = false;
        shown = i;
        showImage(v.images[0]);
        paintText(variantName(p, v), variantPrice(p, v), typeof v.compareAt === "number" ? v.compareAt : null, v.badge || item.badge || "");
        paintHrefs(productUrl(p, valueLabel(v)));
        setRing(i);
      }

      var rest = function () {
        if (resting) return;
        resting = true;
        shown = 0;
        showImage(item.image || variants[0].images[0]);
        paintText(item.name, item.price, item.compareAt, item.badge || "");
        paintHrefs(item.href);
        setRing(0);
      };

      buttons = variants.map(function (v, i) {
        var b = el("button", {
          type: "button",
          class: "shop-peek" + (i === 0 ? " is-current" : ""),
          "aria-pressed": i === 0 ? "true" : "false",
          "aria-label": variantName(p, v) + ", " + money(variantPrice(p, v))
        }, [
          el("img", { src: thumbSrc(v.images[0]), alt: "", width: "80", height: "87", decoding: "async" })
        ]);
        b.addEventListener("pointerdown", function (e) {
          if (e.pointerType === "touch") blockNav = resting || shown !== i;
        });
        b.addEventListener("pointerenter", function (e) {
          if (e.pointerType === "touch") return;
          showStyle(i);
        });
        b.addEventListener("focus", function () { showStyle(i); });
        b.addEventListener("click", function () {
          if (blockNav) {
            blockNav = false;
            showStyle(i);
            return;
          }
          window.location.href = productUrl(p, valueLabel(v));
        });
        return b;
      });
      peek = el("span", { class: "shop-card-peek" }, buttons);
    }

    var card = el("li", { class: variants.length ? "shop-card shop-card--styles" : "shop-card" }, [
      el("div", { class: "shop-card-media" }, [hit, peek]),
      plus,
      nameEl,
      priceEl,
      variants.length ? el("p", { class: "shop-card-styles", text: variants.length + " styles" }) : null
    ]);
    if (variants.length) {
      card.addEventListener("pointerleave", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        rest();
      });
      card.addEventListener("focusout", function (e) {
        if (card.contains(e.relatedTarget)) return;
        rest();
      });
    }
    return card;
  }

  function renderGrid() {
    var host = mount("shop-grid");
    if (!host) return;
    var view = currentView();
    var tabs = document.querySelectorAll("[data-shop-view]");
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].setAttribute("aria-selected", tabs[t].getAttribute("data-shop-view") === view ? "true" : "false");
    }
    host.textContent = "";
    host.setAttribute("aria-label", view === "all" ? "All products" : "Featured");
    if (!products.length) {
      host.appendChild(el("p", { class: "shop-empty", text: "The shelves are bare. Check back when there is something on them." }));
      return;
    }
    if (view === "all") {
      var groups = {};
      flatItems().forEach(function (item) {
        var cat = item.category || "More";
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(item);
      });
      var names = CATEGORY_ORDER.filter(function (name) { return groups[name] && groups[name].length; });
      Object.keys(groups).forEach(function (name) {
        if (names.indexOf(name) === -1) names.push(name);
      });
      names.forEach(function (name) {
        var id = "shop-group-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "");
        var list = el("ul", { class: "shop-grid" });
        groups[name].forEach(function (item) { list.appendChild(cardNode(item)); });
        host.appendChild(el("section", { class: "shop-group", "aria-labelledby": id }, [
          el("h3", { class: "shop-group-title", id: id, text: name }),
          list
        ]));
      });
      return;
    }
    var list = el("ul", { class: "shop-grid" });
    featuredItems().forEach(function (item) { list.appendChild(cardNode(item)); });
    if (settings.teaser && products.length < 4) {
      list.appendChild(el("li", { class: "shop-card shop-card--soon", "aria-hidden": "true" }, [
        el("span", { class: "shop-card-media shop-card-media--soon" }, [el("span", { text: settings.teaser })])
      ]));
    }
    host.appendChild(list);
  }

  function setShelfView(view, push) {
    if (!window.history) { renderGrid(); return; }
    var url = new URL(window.location.href);
    if (view === "all") url.searchParams.set("view", "all");
    else url.searchParams.delete("view");
    var next = url.pathname + url.search + url.hash;
    if (push && window.history.pushState) window.history.pushState({ shopView: view }, "", next);
    else if (window.history.replaceState) window.history.replaceState({ shopView: view }, "", next);
    renderGrid();
  }

  function wireShelf() {
    var tabs = document.querySelectorAll("[data-shop-view]");
    Array.prototype.forEach.call(tabs, function (tab, i) {
      tab.addEventListener("click", function () { setShelfView(tab.getAttribute("data-shop-view"), true); });
      tab.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        var list = Array.prototype.slice.call(tabs);
        var dir = event.key === "ArrowRight" ? 1 : -1;
        var next = list[(i + dir + list.length) % list.length];
        event.preventDefault();
        next.focus();
        next.click();
      });
    });
    window.addEventListener("popstate", function () {
      if (page === "grid") renderGrid();
    });
  }

  function specsNode(p) {
    if (!p.specs || !p.specs.length) return null;
    return el("table", { class: "shop-specs" }, [
      el("caption", { class: "shop-specs-title", text: "Specifications" }),
      el("tbody", null, p.specs.map(function (row) {
        return el("tr", null, [
          el("th", { scope: "row", text: row.label }),
          el("td", { text: row.value })
        ]);
      }))
    ]);
  }

  function tastingNode(p) {
    var t = p.tasting;
    if (!t || !t.notes || !t.notes.length) return null;
    var bits = [el("p", { class: "shop-tasting-title", text: "Tasting notes" })];
    if (t.lead) bits.push(el("p", { class: "shop-tasting-lead", text: t.lead }));
    var list = [];
    t.notes.forEach(function (n) {
      list.push(el("dt", { text: n.label }));
      list.push(el("dd", { text: n.text }));
    });
    bits.push(el("dl", { class: "shop-tasting-list" }, list));
    return el("div", { class: "shop-tasting" }, bits);
  }

  /* ---------- product page ---------- */

  function renderProduct() {
    var host = mount("shop-product");
    if (!host) return;
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("p");
    var editionParam = (params.get("edition") || "").toLowerCase();
    var p = slug ? bySlug(slug) : null;
    host.textContent = "";

    if (!p) {
      document.title = "Product not found · The Shop";
      host.appendChild(el("div", { class: "shop-note" }, [
        el("p", { class: "shop-note-title", text: "We looked everywhere for that one." }),
        el("p", { text: "It is not on the shelf, which is a short shelf. Try the full list." }),
        el("a", { class: "shop-btn", href: root + "shop/", text: "Back to the shop" })
      ]));
      var crumbEnd = mount("shop-crumb-current");
      if (crumbEnd) crumbEnd.textContent = "Not found";
      return;
    }

    document.title = p.name + " · The Shop";
    var crumb = mount("shop-crumb-current");
    if (crumb) crumb.textContent = p.name;

    /* gallery (swaps with the chosen variant) */
    var mainImg = el("img", { class: "shop-main-img", src: "", alt: "", width: "800", height: "1000", decoding: "async" });
    var thumbs = el("ul", { class: "shop-thumbs", "aria-label": "Product pictures" });
    var badgeEl = el("span", { class: "shop-card-flag" });
    badgeEl.hidden = true;
    var main = el("div", { class: "shop-main" }, [mainImg, badgeEl]);
    var galleryBox = el("div", { class: "shop-gallery" }, [main, thumbs]);

    function showImage(img, btn) {
      mainImg.src = imgSrc(img);
      mainImg.alt = img.alt || p.name;
      paintSrcset(mainImg, img, "(min-width: 900px) 44rem, 92vw");
      var all = thumbs.querySelectorAll(".shop-thumb");
      for (var k = 0; k < all.length; k++) {
        all[k].classList.toggle("is-current", all[k] === btn);
        all[k].setAttribute("aria-pressed", all[k] === btn ? "true" : "false");
      }
    }

    function setGallery(imgs) {
      thumbs.textContent = "";
      thumbs.hidden = imgs.length < 2;
      var firstBtn = null;
      imgs.forEach(function (img, i) {
        var b = el("button", { type: "button", class: "shop-thumb", "aria-label": "Show picture " + (i + 1) + " of " + imgs.length, "aria-pressed": "false" }, [
          el("img", { src: thumbSrc(img), alt: "", width: "120", height: "150", decoding: "async" })
        ]);
        b.addEventListener("click", function () { showImage(img, b); });
        if (i === 0) firstBtn = b;
        thumbs.appendChild(el("li", null, [b]));
      });
      if (imgs[0]) showImage(imgs[0], firstBtn);
    }
    setGallery(p.images || []);

    /* options, and the copy that follows the chosen variant */
    var chosen = {};
    var optionsHost = el("div", { class: "shop-options" });
    var error = el("p", { class: "shop-error", role: "alert", hidden: true });
    var inBox = el("div", { class: "shop-inbox", hidden: true });
    var titleEl = el("h1", { class: "shop-title", text: p.name });
    var priceSlot = el("div", { class: "shop-title-price" });
    var summaryEl = el("p", { class: "shop-summary" });
    var descEl = el("div", { class: "shop-desc" });
    var specsSlot = el("div");
    var fineEl = el("p", { class: "shop-fineprint" });

    var pricedVariant = null;
    var addonProduct = p.addon ? bySlug(p.addon) : null;
    var servicesProduct = p.services ? bySlug(p.services) : null;
    var casePick = { pressed: false };
    var serviceInputs = [];
    var sumBuckle = null;
    var sumAddons = null;
    var sumTotal = null;

    function serviceChoices(prod) {
      var out = [];
      if (!prod) return out;
      (prod.options || []).forEach(function (opt) {
        (opt.values || []).forEach(function (v) {
          if (v && typeof v === "object" && typeof v.price === "number") out.push(v);
        });
      });
      return out;
    }

    function extrasTotal() {
      var n = 0;
      if (casePick.pressed && addonProduct && !addonProduct.soldOut) n += addonProduct.price;
      serviceInputs.forEach(function (row) {
        if (row.state.pressed) n += row.value.price;
      });
      return n;
    }

    function addonCount() {
      var n = casePick.pressed ? 1 : 0;
      serviceInputs.forEach(function (row) { if (row.state.pressed) n += 1; });
      return n;
    }

    function showPrice(v) {
      pricedVariant = v;
      var own = v && typeof v === "object" && typeof v.price === "number";
      var base = variantPrice(p, v);
      var extra = extrasTotal();
      priceSlot.textContent = "";
      priceSlot.appendChild(priceNode({
        price: base,
        compareAt: own ? v.compareAt : p.compareAt
      }, true));
      if (sumBuckle) sumBuckle.textContent = money(base);
      if (sumAddons) {
        var count = addonCount();
        sumAddons.textContent = (count === 0 ? "None" : String(count)) + " · " + money(extra);
      }
      if (sumTotal) sumTotal.textContent = money(base + extra);
    }

    function applyCopy(v) {
      var use = (v && typeof v === "object" && (v.name || typeof v.price === "number" || v.summary || (v.description && v.description.length) || v.badge || (v.specs && v.specs.length) || v.fineprint)) ? v : null;
      var name = variantName(p, use);
      titleEl.textContent = name;
      document.title = name + " · The Shop";
      if (crumb) crumb.textContent = name;
      showPrice(use);
      var summary = (use && use.summary) ? use.summary : (p.summary || "");
      summaryEl.textContent = summary;
      summaryEl.hidden = !summary;
      var paras = (use && use.description && use.description.length) ? use.description : (p.description || []);
      descEl.textContent = "";
      paras.forEach(function (t) { descEl.appendChild(el("p", { text: t })); });
      var badgeText = (use && use.badge) ? use.badge : (p.badge || "");
      badgeEl.textContent = badgeText;
      badgeEl.hidden = !badgeText;
      var specRows = (use && use.specs && use.specs.length) ? use.specs : (p.specs || []);
      specsSlot.textContent = "";
      var table = specsNode({ specs: specRows });
      if (table) specsSlot.appendChild(table);
      fineEl.textContent = (use && use.fineprint) ? use.fineprint : (p.fineprint || "Availability: theoretical. Ships to nowhere at the moment.");
    }

    function renderInBox(v) {
      inBox.textContent = "";
      if (!v || typeof v !== "object" || !v.inBox || !v.inBox.length) { inBox.hidden = true; return; }
      inBox.hidden = false;
      inBox.appendChild(el("p", { class: "shop-inbox-title", text: "You might get" }));
      inBox.appendChild(el("ul", { class: "shop-inbox-list" }, v.inBox.map(function (m) { return el("li", { text: m }); })));
      inBox.appendChild(el("p", { class: "shop-inbox-note", text: "One per box, picked for you." }));
    }

    function choose(opt, v, row, b) {
      chosen[opt.name] = valueLabel(v);
      var all = row.querySelectorAll("[role='radio']");
      for (var k = 0; k < all.length; k++) {
        var on = all[k] === b;
        all[k].classList.toggle("is-current", on);
        all[k].setAttribute("aria-checked", on ? "true" : "false");
      }
      if (typeof v === "object" && v.images && v.images.length) setGallery(v.images);
      renderInBox(typeof v === "object" ? v : null);
      if (opt.name === "Edition" || (typeof v === "object" && (v.name || typeof v.price === "number" || v.summary || (v.description && v.description.length)))) {
        applyCopy(v);
      }
      error.hidden = true;
    }

    applyCopy(null);

    function writeEditionParam(v) {
      if (!window.history || !window.history.replaceState) return;
      var url = new URL(window.location.href);
      url.searchParams.set("edition", valueEditionKey(v));
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }

    (p.options || []).forEach(function (opt, oi) {
      var legendId = "shop-opt-" + oi;
      var group = el("div", { class: "shop-option", role: "radiogroup", "aria-labelledby": legendId }, [
        el("p", { class: "shop-option-name", id: legendId, text: opt.name })
      ]);
      var pictured = (opt.values || []).some(function (v) {
        return v && typeof v === "object" && v.images && v.images.length;
      });
      var row = el("div", { class: pictured ? "shop-variants" : "shop-option-values" });
      var btns = [];
      opt.values.forEach(function (v) {
        var b;
        if (pictured && typeof v === "object" && v.images && v.images.length) {
          b = el("button", {
            type: "button",
            class: "shop-variant",
            role: "radio",
            "aria-checked": "false",
            "aria-label": variantName(p, v) + ", " + money(variantPrice(p, v))
          }, [
            el("img", { src: thumbSrc(v.images[0]), alt: "", width: "80", height: "87", decoding: "async" }),
            el("span", { class: "shop-variant-label", text: valueLabel(v) })
          ]);
        } else {
          b = el("button", { type: "button", class: "shop-choice", role: "radio", "aria-checked": "false" }, [
            (typeof v === "object" && v.swatch) ? el("span", { class: "shop-swatch", style: "background:" + v.swatch, "aria-hidden": "true" }) : null,
            el("span", { text: valueLabel(v) })
          ]);
        }
        b.addEventListener("click", function () {
          choose(opt, v, row, b);
          if (opt.name === "Edition") writeEditionParam(v);
        });
        btns.push({ btn: b, value: v });
        row.appendChild(b);
      });
      row.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        var radios = Array.prototype.slice.call(row.querySelectorAll("[role='radio']"));
        var i = radios.indexOf(document.activeElement);
        if (i < 0) return;
        event.preventDefault();
        var dir = (event.key === "ArrowRight" || event.key === "ArrowDown") ? 1 : -1;
        var next = radios[(i + dir + radios.length) % radios.length];
        next.focus();
        next.click();
      });
      group.appendChild(row);
      optionsHost.appendChild(group);
      var preset = null;
      btns.forEach(function (entry) {
        if (!preset && editionParam && valueEditionKey(entry.value) === editionParam) preset = entry;
      });
      if (preset) choose(opt, preset.value, row, preset.btn);
      else if (opt.preselect && btns.length) choose(opt, btns[0].value, row, btns[0].btn);
    });

    /* add to bag */
    var status = el("p", { class: "shop-added", role: "status", hidden: true });
    var add = el("button", { type: "button", class: "shop-btn shop-btn--solid shop-add", text: p.soldOut ? "Sold out" : "Add to bag" });
    if (p.soldOut) add.disabled = true;
    add.addEventListener("click", function () {
      var missing = null;
      (p.options || []).forEach(function (opt) { if (!missing && !chosen[opt.name]) missing = opt.name; });
      if (missing) {
        error.textContent = "Choose " + (/^[aeiou]/i.test(missing) ? "an " : "a ") + missing.toLowerCase() + " first.";
        error.hidden = false;
        return;
      }
      var label = (p.options || []).map(function (opt) { return chosen[opt.name]; }).join(" / ");
      addToBag(p.slug, label, 1);
      if (casePick.pressed && addonProduct && !addonProduct.soldOut) addToBag(addonProduct.slug, "", 1);
      serviceInputs.forEach(function (row) {
        if (row.state.pressed) addToBag(servicesProduct.slug, valueLabel(row.value), 1);
      });
      status.textContent = "";
      status.appendChild(document.createTextNode("Added to your bag. "));
      status.appendChild(el("a", { href: root + "shop/cart/", text: "View bag" }));
      status.hidden = false;
    });

    function configCard(name, priceText, blurb, state) {
      var statusText = el("span", { class: "shop-config-status" });
      var btn = el("button", {
        type: "button",
        class: "shop-config-card",
        "aria-pressed": "false"
      }, [
        el("span", { class: "shop-config-check", "aria-hidden": "true" }),
        el("span", { class: "shop-config-copy" }, [
          el("span", { class: "shop-config-top" }, [
            el("span", { class: "shop-config-name", text: name }),
            el("span", { class: "shop-config-price", text: priceText })
          ]),
          el("span", { class: "shop-config-bottom" }, [
            blurb ? el("span", { class: "shop-config-blurb", text: blurb }) : null,
            statusText
          ])
        ])
      ]);
      function sync() {
        btn.setAttribute("aria-pressed", state.pressed ? "true" : "false");
        btn.classList.toggle("is-added", state.pressed);
        statusText.textContent = state.pressed ? "Added" : "";
        btn.setAttribute("aria-label", name + ", " + priceText + (state.pressed ? ", added" : ""));
      }
      btn.addEventListener("click", function () {
        state.pressed = !state.pressed;
        sync();
        showPrice(pricedVariant);
      });
      sync();
      return btn;
    }

    var addonHost = null;
    var services = serviceChoices(servicesProduct);
    var hasAddons = (addonProduct && !addonProduct.soldOut) || services.length;
    if (hasAddons) {
      var sections = [];
      if (addonProduct && !addonProduct.soldOut) {
        sections.push(el("section", { class: "shop-config-section", "aria-labelledby": "shop-config-display" }, [
          el("h3", { class: "shop-config-heading", id: "shop-config-display", text: "Display" }),
          configCard(addonProduct.name, money(addonProduct.price), addonProduct.summary || "", casePick)
        ]));
      }
      if (services.length) {
        var cards = services.map(function (v) {
          var state = { pressed: false };
          serviceInputs.push({ state: state, value: v });
          return configCard(v.name || valueLabel(v), v.priceLabel || money(v.price), v.blurb || "", state);
        });
        sections.push(el("section", { class: "shop-config-section", "aria-labelledby": "shop-config-services" }, [
          el("h3", { class: "shop-config-heading", id: "shop-config-services", text: "Services" })
        ].concat(cards)));
      }
      addonHost = el("div", { class: "shop-config" }, sections);
    }

    var summaryBits = [
      el("div", { class: "shop-title-row" }, [titleEl, priceSlot]),
      summaryEl,
      optionsHost,
      addonHost,
      inBox,
      descEl,
      (p.details && p.details.length) ? el("ul", { class: "shop-details" }, p.details.map(function (t) { return el("li", { text: t }); })) : null,
      specsSlot,
      tastingNode(p),
      fineEl
    ];
    var info;
    if (hasAddons) {
      sumBuckle = el("span", { class: "shop-config-figure" });
      sumAddons = el("span", { class: "shop-config-figure" });
      sumTotal = el("span", { class: "shop-config-figure" });
      var bar = el("div", { class: "shop-config-bar", "aria-live": "polite" }, [
        el("p", { class: "shop-config-line" }, [el("span", { text: "Buckle" }), sumBuckle]),
        el("p", { class: "shop-config-line" }, [el("span", { text: "Add-ons" }), sumAddons]),
        el("p", { class: "shop-config-line shop-config-line--total" }, [el("span", { text: "Total" }), sumTotal]),
        error,
        add,
        status
      ]);
      showPrice(pricedVariant);
      info = el("div", { class: "shop-info shop-info--config" }, [
        el("div", { class: "shop-info-scroll" }, summaryBits),
        bar
      ]);
    } else {
      info = el("div", { class: "shop-info" }, summaryBits.concat([error, add, status]));
    }

    host.appendChild(galleryBox);
    host.appendChild(info);
  }

  /* ---------- bag page ---------- */

  function renderCart() {
    var host = mount("shop-cart");
    if (!host) return;
    var list = readBag();
    host.textContent = "";
    if (!list.length) {
      host.appendChild(el("div", { class: "shop-note" }, [
        el("p", { class: "shop-note-title", text: "Your bag is empty." }),
        el("p", { text: "Nothing in it, as far as anyone can tell." }),
        el("a", { class: "shop-btn shop-btn--solid", href: root + "shop/", text: "Continue shopping" })
      ]));
      return;
    }

    var lines = el("ul", { class: "shop-lines" });
    list.forEach(function (l, i) {
      var p = bySlug(l.slug);
      var first = lineImage(l);
      var minus = el("button", { type: "button", class: "shop-step", "aria-label": "One fewer " + lineTitle(l), text: "−" });
      var plus = el("button", { type: "button", class: "shop-step", "aria-label": "One more " + lineTitle(l), text: "+" });
      var qtyInput = el("input", { class: "shop-qty", type: "text", inputmode: "numeric", pattern: "[0-9]*", value: String(l.qty), "aria-label": "Quantity of " + lineTitle(l), autocomplete: "off", maxlength: "2" });
      minus.addEventListener("click", function () { setQty(i, l.qty - 1); renderCart(); });
      plus.addEventListener("click", function () { setQty(i, l.qty + 1); renderCart(); });
      qtyInput.addEventListener("change", function () {
        var n = parseInt(qtyInput.value, 10);
        setQty(i, isNaN(n) ? l.qty : n);
        renderCart();
      });
      var remove = el("button", { type: "button", class: "shop-link", text: "Remove" });
      remove.addEventListener("click", function () { removeLine(i); renderCart(); });

      lines.appendChild(el("li", { class: "shop-line" }, [
        el("a", { class: "shop-line-media", href: productUrl(p, l.option), tabindex: "-1", "aria-hidden": "true" }, [
          first ? el("img", { src: imgSrc(first), alt: "", width: "160", height: "200", loading: "lazy", decoding: "async" }) : null
        ]),
        el("div", { class: "shop-line-main" }, [
          el("a", { class: "shop-line-name", href: productUrl(p, l.option), text: lineTitle(l) }),
          el("p", { class: "shop-line-unit", text: money(lineUnit(l)) + " each" }),
          remove
        ]),
        el("div", { class: "shop-qtybox" }, [minus, qtyInput, plus]),
        el("p", { class: "shop-line-total", text: money(lineUnit(l) * l.qty) })
      ]));
    });

    var summary = el("aside", { class: "shop-summary-box", "aria-label": "Bag summary" }, [
      el("div", { class: "shop-sum-row" }, [el("span", { text: "Subtotal" }), el("span", { class: "shop-sum-amount", text: moneyCode(bagSubtotal()) })]),
      el("p", { class: "shop-fineprint", text: "Shipping and taxes are worked out at checkout." }),
      el("a", { class: "shop-btn shop-btn--solid", href: root + "shop/checkout/", text: "Checkout" }),
      el("a", { class: "shop-link", href: root + "shop/", text: "Continue shopping" })
    ]);

    host.appendChild(lines);
    host.appendChild(summary);
  }

  /* ---------- checkout (a fillable joke) ---------- */

  var PAYMENT_JOKES = {
    iou: "Your IOU has been returned, unopened.",
    ipas: "Please keep your IPAs. Hydrate responsibly.",
    exposure: "Your exposure remains entirely yours.",
    handshake: "Your firm handshake was noted, and was very firm."
  };

  function orderSummaryNode(list) {
    var items = el("ul", { class: "shop-order-lines" });
    list.forEach(function (l) {
      var first = lineImage(l);
      items.appendChild(el("li", { class: "shop-order-line" }, [
        el("span", { class: "shop-order-media" }, [
          first ? el("img", { src: imgSrc(first), alt: "", width: "96", height: "105", loading: "lazy", decoding: "async" }) : null,
          el("span", { class: "shop-order-qty", text: String(l.qty) })
        ]),
        el("span", { class: "shop-order-name" }, [
          el("span", { text: lineTitle(l) })
        ]),
        el("span", { class: "shop-order-price", text: money(lineUnit(l) * l.qty) })
      ]));
    });
    var sub = bagSubtotal();
    var wrap = el("div", null, [items]);
    wrap.appendChild(el("div", { class: "shop-sum-row" }, [el("span", { text: "Subtotal" }), el("span", { text: money(sub) })]));
    wrap.appendChild(el("div", { class: "shop-sum-row" }, [el("span", { text: "Shipping" }), el("span", { class: "shop-muted", text: "Calculated never" })]));
    wrap.appendChild(el("div", { class: "shop-sum-row shop-sum-row--total" }, [el("span", { text: "Total" }), el("span", { class: "shop-sum-amount", text: moneyCode(sub) })]));
    return wrap;
  }

  function renderCheckout() {
    var host = mount("shop-order");
    var gotchaPanel = mount("shop-gotcha");
    if (gotchaPanel && !gotchaPanel.hidden) return;
    var main = mount("shop-checkout-main");
    var empty = mount("shop-checkout-empty");
    if (!host) return;
    var list = readBag();
    host.textContent = "";
    var has = list.length > 0;
    if (main) main.hidden = !has;
    host.parentNode.hidden = !has;
    if (empty) empty.hidden = has;
    if (has) host.appendChild(orderSummaryNode(list));
  }

  function wireCheckout() {
    var form = mount("shop-checkout-form");
    if (!form) return;
    var steps = Array.prototype.slice.call(form.querySelectorAll("[data-step]"));
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-step-tab]"));
    var reached = 0;
    var current = 0;
    var processing = false;

    function show(i, focus) {
      current = i;
      reached = Math.max(reached, i);
      steps.forEach(function (sec, k) { sec.hidden = k !== i; });
      tabs.forEach(function (t, k) {
        t.classList.toggle("is-current", k === i);
        t.classList.toggle("is-done", k < i);
        t.disabled = k > reached;
        if (k === i) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current");
      });
      if (focus) {
        var h = steps[i].querySelector(".shop-step-title");
        if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: false }); }
      }
    }

    function stepValid(i) {
      var fields = steps[i].querySelectorAll("input, select, textarea");
      for (var k = 0; k < fields.length; k++) {
        if (!fields[k].checkValidity()) { fields[k].reportValidity(); return false; }
      }
      return true;
    }

    function next() {
      if (!stepValid(current)) return;
      show(current + 1, true);
    }

    Array.prototype.forEach.call(form.querySelectorAll("[data-next]"), function (b) {
      b.addEventListener("click", next);
    });
    Array.prototype.forEach.call(form.querySelectorAll("[data-back]"), function (b) {
      b.addEventListener("click", function () { show(Math.max(current - 1, 0), true); });
    });
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () {
        if (k > current && !stepValid(current)) return;
        if (k <= reached) show(k, true);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault(); /* nothing is ever submitted anywhere */
      if (processing) return;
      if (current < steps.length - 1) { next(); return; }
      if (!stepValid(current)) return;
      placeOrder();
    });

    function placeOrder() {
      var list = readBag();
      var pay = form.querySelector('input[name="pay"]:checked');
      var joke = (pay && PAYMENT_JOKES[pay.value]) || "";
      var grid = mount("shop-checkout-grid");
      var gotcha = mount("shop-gotcha");
      var working = mount("shop-working");
      var reveal = mount("shop-gotcha-body");
      var itemLine = mount("shop-gotcha-item");
      var jokeLine = mount("shop-gotcha-joke");

      var names = list.map(function (l) { return lineTitle(l); });
      var what = names.length === 1 ? names[0] + " isn't" : (names.length ? "these items aren't" : "That item isn't");
      itemLine.textContent = "Unfortunately, " + what + " available to take with you.";
      jokeLine.textContent = (joke ? joke + " " : "") +
        "Nothing was charged, nothing was packed or sent, and nothing you typed was kept. We checked behind the sofa twice.";

      /* forget everything that was typed */
      form.reset();
      processing = true;
      grid.hidden = true;
      gotcha.hidden = false;
      working.hidden = false;
      reveal.hidden = true;
      window.scrollTo(0, 0);
      window.setTimeout(function () {
        working.hidden = true;
        reveal.hidden = false;
        var h = reveal.querySelector("h2");
        if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
        processing = false;
      }, reduceMotion ? 300 : 1700);
    }

    show(0, false);
  }

  /* ---------- go ---------- */

  syncBagCount();
  if (page === "grid") { wireShelf(); renderGrid(); }
  else if (page === "product") renderProduct();
  else if (page === "cart") renderCart();
  else if (page === "checkout") { renderCheckout(); wireCheckout(); }
})();
