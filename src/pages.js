// ===== src/pages.js =====
// Home, collection, product and not-found pages.

function PageHeading(props) {
  // Focus target after navigation (tabIndex -1 keeps it out of the tab order).
  return h("h1", { className: props.className, tabIndex: -1, "data-page-heading": "" }, props.children);
}

// ---------------- Home ----------------
// A list's price, said once above it instead of on every card, when every item
// starts at the same price: "الأسعار من ٢٥٠ جنيه" for perfumes of one tier, "١٠٠ جنيه
// للقطعة" for the rest. Lists that mix tiers or sections return null, and each card
// shows its own price.
function groupPriceLine(items) {
  var buyable = items.filter(function (p) { return p.available !== false; });
  if (!buyable.length) return null;
  if (buyable.every(function (p) { return p.sized; })) {
    var lo = fromPrice(buyable[0]);
    if (!buyable.every(function (p) { return fromPrice(p) === lo; })) return null;
    return "الأسعار من " + money(lo, lo);
  }
  if (buyable.every(function (p) { return !p.sized; })) {
    var one = unitPrice(buyable[0]);
    if (!buyable.every(function (p) { return unitPrice(p) === one; })) return null;
    return money(one, one) + " للقطعة";
  }
  return null;
}
// The three sizes side by side, each bottle shown at its real relative size
// (height follows the cube root of the volume), with its price in both tiers. The
// size with the lowest basic price per ml gets a "best value" tag.
function SizeShelf() {
  var perMl = function (s) { return PRICE_TIERS.basic[s.key] / s.ml; };
  var best = PERFUME_SIZES.reduce(function (a, b) { return perMl(b) < perMl(a) ? b : a; }).key;
  return h("div", { className: "size-shelf" },
    h("p", { className: "size-shelf-title", id: "size-shelf-title" }, "كل عطر بـ٣ أحجام"),
    h("ul", { className: "size-shelf-list", role: "list", "aria-labelledby": "size-shelf-title" }, PERFUME_SIZES.map(function (s) {
      return h("li", { key: s.key, className: "size-shelf-item" + (s.key === best ? " is-best" : "") },
        h("span", { className: "size-shelf-slot" }, h(SizeBottle, { height: Math.round(84 * Math.cbrt(s.ml / 100)) })),
        h("b", { className: "size-shelf-ml" }, s.label),
        h("span", { className: "size-shelf-price" }, money(PRICE_TIERS.basic[s.key], PRICE_TIERS.basic[s.key])),
        h("span", { className: "size-shelf-legend" }, PRICE_TIERS.legend.title + " " + money(PRICE_TIERS.legend[s.key], PRICE_TIERS.legend[s.key])),
        s.key === best && h("span", { className: "size-shelf-tag" }, "الأوفر"));
    })));
}
function HomePage() {
  var featured = FEATURED_IDS.map(productById).filter(Boolean);
  var others = SECTIONS.filter(function (s) { return s.id !== "women" && s.id !== "men" && s.id !== "unisex"; });
  return h("main", { id: "main", className: "home" },
    h("section", { className: "hero", "aria-labelledby": "hero-title" },
      // Opening offer (OFFER in src/catalog.js); hides itself after its end date.
      offerActive() && h("div", { className: "wrap" },
        h("p", { className: "offer-strip" },
          h(Icon, { name: "gift", size: 20 }),
          h("span", null, h("b", null, offerTitle()), offerUntil() ? " " + offerUntil() : "",
            h("span", { className: "offer-strip-note" }, "الخصم بيتحسب في الرد على طلبك على واتساب.")))),
      h("div", { className: "wrap hero-inner" },
        h("div", { className: "hero-media" },
          // A gilded 3D frame (assets/img/frame-gold.webp, rendered by scripts/frame3d.py).
          h("div", { className: "hero-frame" },
          h("div", { className: "hero-arch" },
            h("picture", null,
              h("source", { media: "(max-width: 719px)", type: "image/webp", srcSet: HERO_PHOTO.mobile }),
              h("source", { type: "image/webp", srcSet: HERO_PHOTO.desktop }),
              h("img", {
                src: HERO_PHOTO.jpg, width: 640, height: 800, fetchpriority: "high", decoding: "async",
                alt: HERO_PHOTO.alt
              }))))),
        h("div", { className: "hero-copy" },
          h("p", { className: "eyebrow" }, h("span", { lang: "en", dir: "ltr" }, "KEMET"), " · عطور كيميت"),
          h(PageHeading, { className: "hero-title" }, h("span", { id: "hero-title" }, "خلّي حضورك أسطوري.")),
          h("p", { className: "hero-aging" }, "الوقت أغلى مكوّن في العطر.. وعطورنا بتتعتّق كويس قبل ما توصلك"),
          h("p", { className: "lede" }, "من «نفرتيتي» لـ«حورس»: عطور حريمي ورجالي وللجنسين بأسامي مصرية وعربية. اختار اللي يشبهك، واطلبه على واتساب."),
          h("div", { className: "btn-row" },
            h(Link, { to: "#/collection", className: "btn btn-primary btn-large" }, "اكتشف العطور"),
            h(Link, { to: "#/?s=order", className: "text-link" }, "إزاي الطلب بيتم؟")),
          h(SizeShelf, null)))),

    h(Divider, null),

    h("section", { className: "wrap section", "aria-labelledby": "featured-title", "data-reveal": "" },
      h("div", { className: "section-head" },
        h("div", null, h("h2", { id: "featured-title" }, "عطور كيميت")),
        h(Link, { to: "#/collection", className: "text-link" }, "كل المنتجات")),
      h("div", { className: "entry-tiles" },
        ["women", "men", "unisex"].map(function (id) {
          var s = sectionById(id);
          var first = productsIn(id)[0];
          return h(Link, { key: id, to: collectionHash(id), className: "entry-tile" },
            h("span", { className: "entry-tile-media" }, h(ProductImage, { product: first, alt: "" })),
            h("span", { className: "entry-tile-text" },
              h("span", { className: "entry-tile-title" }, "عطور " + s.short),
              h("span", { className: "entry-tile-sub" }, toAr(productsIn(id).length) + " عطور")),
            h(Icon, { name: "chevron", className: "entry-tile-arrow" }));
        })),
      h(ProductGrid, { items: featured, columns: 4 })),

    h("section", { className: "wrap section", "aria-labelledby": "more-title", "data-reveal": "" },
      h("h2", { id: "more-title" }, "كمان في كيميت"),
      // One tile per section, drawn with the section's own product art.
      h("ul", { className: "cat-tiles", role: "list" }, others.map(function (s) {
        var items = productsIn(s.id);
        var first = items[0];
        return h("li", { key: s.id }, h(Link, { to: collectionHash(s.id), className: "cat-tile" },
          h("span", { className: "cat-media", "aria-hidden": "true" }, s.cover
            ? h("picture", null, h("source", { type: "image/webp", srcSet: s.cover.webp }), h("img", { src: s.cover.jpg, alt: "", width: 720, height: 480, loading: "lazy", decoding: "async", className: "cat-cover" }))
            : first
            ? h(ProductArt, { product: { id: "cat-" + s.id, name: s.title, art: first.art }, label: "", suffix: "" })
            : h(Lotus, { size: 64 })),
          h("span", { className: "cat-name" }, s.title),
          h("span", { className: "cat-sub" }, items.length > 0 ? toAr(items.length) + " منتجات" : "اسأل على واتساب")));
      }))),

    h("section", { id: "story", className: "story", "aria-labelledby": "story-title" },
      h("div", { className: "wrap story-inner", "data-reveal": "" },
        h("div", { className: "story-mark" }, h(Lotus, { size: 44 })),
        h("div", { className: "story-copy" },
          h("p", { className: "eyebrow eyebrow-light" }, "حكايتنا"),
          h("h2", { id: "story-title" }, "ليه «كيميت»؟"),
          h("p", null, "كيميت، يعني «الأرض السوداء»، هو الاسم اللي المصريين القدماء سمّوا بيه بلدهم، على لون طمي النيل الخصب اللي كان بيغطي الأرض بعد الفيضان."),
          h("p", null, "من أكتر من ٣٠٠٠ سنة، في عصر أمنحتب التالت وإخناتون، شكّل صنّاع الزجاج المصريين قوارير عطر زرقا بلون الكوبالت، عليها خيوط زجاج صفرا وبيضا وفيروزي بتبدأ زجزاج حاد وتنتهي موجة هادية. وفي مقبرة توت عنخ آمون اتلقت قارورة عطر من الكالسيت (المرمر المصري) منحوت عليها إله النيل وهو بيربط اللوتس والبردي."),
          h("p", null, "من هنا جت ألوان كيميت: المرمر الدافي، والأزرق الكوبالتي، ولمسة دهب. والخط اللي بيبدأ زجزاج ويخلص موجة بين أقسام الموقع مأخوذ من نفس القوارير."),
          h("details", { className: "sources" },
            h("summary", null, "المصادر"),
            h("ul", null,
              h("li", null, h("a", { href: "https://www.metmuseum.org/art/collection/search/544828", target: "_blank", rel: "noopener noreferrer", lang: "en", dir: "ltr" }, "The Met — Amphora-shaped perfume bottle, 26.7.1177")),
              h("li", null, h("a", { href: "http://www.griffith.ox.ac.uk/gri/carter/210.html", target: "_blank", rel: "noopener noreferrer", lang: "en", dir: "ltr" }, "Griffith Institute — Carter no. 210, calcite perfume vase")),
              h("li", null, h("a", { href: "https://forces.si.edu/soils/02_08_03.html", target: "_blank", rel: "noopener noreferrer", lang: "en", dir: "ltr" }, "Smithsonian — Kemet, the black land")))))),
      h(Divider, { tone: "light" })),

    h("section", { id: "order", className: "wrap section", "aria-labelledby": "order-title", "data-reveal": "" },
      h("h2", { id: "order-title" }, "إزاي تطلب"),
      h("ol", { className: "steps" },
        h("li", null, h("b", null, "اختار العطر والحجم"), h("span", null, "من صفحة كل عطر هتشوف سعر كل حجم قبل ما تضيفه.")),
        h("li", null, h("b", null, "راجع السلة"), h("span", null, "هتلاقي الإجمالي، وتقدر تغيّر الكمية أو تشيل أي منتج.")),
        h("li", null, h("b", null, "ابعت الطلب على واتساب"), h("span", null, "الطلب بيتكتب لوحده في رسالة للمحل، ومفيش دفع على الموقع. المحل بيرد عليك بالتفاصيل."))),
      h("div", { className: "contact-card" },
        h("div", null,
          h("h3", null, "محتار تختار إيه؟"),
          h("p", null, "اسألنا عن أي عطر أو عن الأطقم والتوصيل، وهنرد عليك."),
          h(ContactLinks, { className: "contact-links-light" })),
        h(WhatsAppLink, { message: GENERAL_MESSAGE, className: "btn btn-secondary" }, "كلّمنا على واتساب"))));
}

// ---------------- Scent profile (product page) ----------------
// Main accords as bars (longest = strongest), then the notes by stage, then what
// each note smells like in plain words, so a shopper can imagine the scent.
function ScentProfile(props) {
  var p = props.product;
  var accords = (p.accords || []).filter(function (a) { return ACCORDS[a[0]]; })
    .slice().sort(function (a, b) { return b[1] - a[1]; });
  var stages = [["top", "الافتتاحية", "أول ما ترشّ"], ["heart", "قلب العطر", "بعد دقايق"], ["base", "القاعدة", "اللي بيفضل معاك"]];
  var all = hasNotes(p) ? [].concat(p.notes.top || [], p.notes.heart || [], p.notes.base || []) : [];
  var explained = all.filter(function (n, i) { return NOTE_GLOSSARY[n] && all.indexOf(n) === i; });
  return h("div", { className: "scent" },
    accords.length > 0 && h("div", { className: "scent-block" },
      h("h3", { id: "accords-title" }, "الاتفاقات الرئيسية"),
      h("ul", { className: "accords", role: "list", "aria-labelledby": "accords-title" }, accords.map(function (a) {
        var acc = ACCORDS[a[0]];
        var w = Math.max(28, Math.min(100, a[1]));
        var ink = labelColorFor(acc.color);
        // Light bars (white flowers, vanilla) get a hairline so they don't melt into the page.
        return h("li", { key: a[0], className: "accord" + (ink === "#ffffff" ? "" : " accord-light"), style: { "--w": w + "%", background: acc.color, color: ink } },
          h("span", null, acc.title), h("span", { className: "sr-only" }, "، قوته " + toAr(Math.round(a[1])) + " من ١٠٠"));
      }))),
    hasNotes(p) && h("div", { className: "scent-block" },
      h("h3", null, "التونات"),
      h("dl", { className: "notes" }, stages.map(function (row) {
        var list = p.notes[row[0]] || [];
        if (!list.length) return null;
        return h("div", { key: row[0], className: "notes-row" },
          h("dt", null, row[1], h("span", null, row[2])),
          h("dd", null, h("ul", { className: "note-chips", role: "list" }, list.map(function (n) { return h("li", { key: n }, n); }))));
      })),
      explained.length > 0 && h("details", { className: "note-glossary" },
        h("summary", null, "يعني إيه التونات دي؟"),
        h("dl", null, explained.map(function (n) {
          return h("div", { key: n }, h("dt", null, n), h("dd", null, NOTE_GLOSSARY[n]));
        })))),
    h(MatchBox, { product: p, compact: true }));
}

// ---------------- Collection ----------------
function CollectionPage(props) {
  var route = props.route;
  var section = route.section ? sectionById(route.section) : null;
  var q = route.q || "";
  var family = route.family;
  var nq = normalizeAr(q);
  var familiesInUse = SCENT_FAMILIES.filter(function (f) {
    return products.some(function (p) { return p.family === f.id; });
  });
  var showFamilies = familiesInUse.length >= 2;

  var setQuery = function (value) { navigate(collectionHash(route.section, value, family), { replace: true }); };
  var results = products.filter(function (p) {
    if (section && p.section !== section.id) return false;
    if (family && p.family !== family) return false;
    if (nq && !(normalizeAr(p.name).includes(nq) || normalizeAr(sectionTitle(p.section)).includes(nq) ||
      (p.character && normalizeAr(p.character).includes(nq)) || (tierTitle(p) && normalizeAr(tierTitle(p)).includes(nq)))) return false;
    return true;
  });
  var filtered = !!(section || family || nq);
  // Count a search once the visitor stops typing.
  var resultCount = results.length;
  useEffect(function () {
    var words = q.trim();
    if (words.length < 2) return;
    var t = setTimeout(function () { trackEvent("search", { q: words.slice(0, 40), results: resultCount }); }, 1500);
    return function () { clearTimeout(t); };
  }, [q]);
  var title = section ? section.title : "كل المنتجات";
  var crumbs = [{ to: "#/", label: "الرئيسية" }].concat(section ? [{ to: "#/collection", label: "كل المنتجات" }, { label: section.title }] : [{ label: "كل المنتجات" }]);
  var searchId = useId();

  var chips = h("nav", { className: "chips", "aria-label": "الأقسام" },
    h("ul", { role: "list" },
      h("li", null, h(Link, { to: collectionHash(null, q, family), className: "chip", "aria-current": !section ? "page" : undefined }, "الكل")),
      SECTIONS.map(function (s) {
        var active = section && section.id === s.id;
        return h("li", { key: s.id }, h(Link, {
          to: collectionHash(active ? null : s.id, q, family), className: "chip", "aria-current": active ? "page" : undefined
        }, active && h(Icon, { name: "check", size: 16 }), s.title));
      })));

  var familyChips = showFamilies && h("nav", { className: "chips chips-family", "aria-label": "طابع الريحة" },
    h("p", { className: "chips-label" }, "طابع الريحة"),
    h("ul", { role: "list" }, familiesInUse.map(function (f) {
      var active = family === f.id;
      return h("li", { key: f.id }, h(Link, {
        to: collectionHash(route.section, q, active ? null : f.id), className: "chip chip-soft", "aria-current": active ? "true" : undefined
      }, active && h(Icon, { name: "check", size: 16 }), f.title));
    })));

  var active = [];
  if (section) active.push({ label: section.title, to: collectionHash(null, q, family), remove: "شيل فلتر " + section.title });
  if (family) active.push({ label: familyById(family).title, to: collectionHash(route.section, q, null), remove: "شيل فلتر " + familyById(family).title });
  if (q) active.push({ label: "«" + q + "»", to: collectionHash(route.section, "", family), remove: "امسح البحث" });

  var body;
  var searchMatch = results.length === 0 && q ? matchPerfume(q) : null;
  if (searchMatch) {
    body = h("div", { className: "search-match" },
      h("h2", null, "الأقرب لـ«" + q + "» عندنا"),
      h(MatchResults, { match: searchMatch, from: "search", noKicker: true }));
  } else if (results.length === 0 && (!section || section.id !== "sets")) {
    body = h("div", { className: "empty-state" },
      h(Lotus, { size: 40, className: "muted-motif" }),
      h("h2", null, "مفيش نتايج", q ? " لـ«" + q + "»" : ""),
      h("p", null, "جرّب اسم تاني أو شيل الفلاتر. أو اسألنا على واتساب عن اللي بتدوّر عليه."),
      h("div", { className: "btn-row" },
        h(Link, { to: "#/collection", className: "btn btn-primary" }, "اعرض كل المنتجات"),
        h(WhatsAppLink, { message: GENERAL_MESSAGE + (q ? ": بدوّر على " + q : ""), event: { name: "whatsapp-question", data: { topic: "no-results" } } }, "اسأل على واتساب")));
  } else if (!filtered) {
    body = SECTIONS.map(function (s) {
      var items = productsIn(s.id);
      return h("section", { key: s.id, className: "collection-group", "aria-labelledby": "grp-" + s.id },
        h("div", { className: "section-head" },
          h("div", null,
            h("h2", { id: "grp-" + s.id }, s.title, items.length > 0 && h("span", { className: "count" }, " " + toAr(items.length))),
            groupPriceLine(items) && h("p", { className: "section-sub" }, groupPriceLine(items))),
          items.length > 0 && h(Link, { to: collectionHash(s.id), className: "text-link" }, "اعرض القسم ده")),
        s.id === "sets" ? h(SetsCard, null) : h(ProductGrid, { items: items, hideSection: true, hidePrice: !!groupPriceLine(items) }),
        s.id === "men" && h(MatchBox, null));
    });
  } else {
    body = h(Fragment, null,
      groupPriceLine(results) && h("p", { className: "section-sub" }, groupPriceLine(results)),
      section && section.id === "sets" && results.length === 0 ? h(SetsCard, null) : h(ProductGrid, { items: results, headingLevel: "h2", hideSection: !!section, hidePrice: !!groupPriceLine(results) }),
      section && (section.id === "women" || section.id === "men" || section.id === "unisex") && h(MatchBox, null));
  }

  return h("main", { id: "main", className: "collection" },
    h("div", { className: "wrap" },
      h(Breadcrumbs, { items: crumbs }),
      h("div", { className: "page-head" },
        h(PageHeading, null, title),
        h("p", { className: "result-count", role: "status" }, toAr(results.length) + " منتج")),
      h("div", { className: "filters" },
        h("div", { className: "search" },
          h("label", { htmlFor: searchId, className: "search-label" }, "دوّر بالاسم"),
          h("div", { className: "search-field" },
            h(Icon, { name: "search", size: 20 }),
            h("input", {
              id: searchId, type: "search", value: q, enterKeyHint: "search", autoComplete: "off",
              placeholder: "مثلاً: حورس، أسطوري، مسك",
              onChange: function (e) { setQuery(e.target.value); }
            }),
            q && h("button", { type: "button", className: "icon-btn search-clear", onClick: function () { setQuery(""); }, "aria-label": "امسح البحث" }, h(Icon, { name: "close", size: 18 })))),
        chips,
        familyChips),
      active.length > 0 && h("div", { className: "active-filters" },
        h("span", { className: "active-label" }, "بتعرض:"),
        h("ul", { role: "list" }, active.map(function (a) {
          return h("li", { key: a.label }, h(Link, { to: a.to, className: "active-chip", "aria-label": a.remove }, a.label, h(Icon, { name: "close", size: 14 })));
        })),
        h(Link, { to: "#/collection", className: "text-link" }, "امسح الكل")),
      body));
}

// "بتحب عطر معين؟": the shopper types a perfume they like and asks on WhatsApp
// which KEMET perfume is closest. No brand names are written on the site; the
// shop answers in the chat. Used on the collection page and the product page.
// "بتحب عطر معين؟": a shopper types a perfume they like. If the name is one we
// know (SCENT_MATCH, stored as hashes so no brand name is written in the site),
// the box shows our closest perfume right away; otherwise it asks on WhatsApp.
var MATCH_NOTE = "الترشيح على أساس الريحة والتونات. عطور كيميت منتجات مستقلة ومالهاش علاقة بأي ماركة تانية.";

// One card per perfume. A brand name gives our closest men's and women's.
function MatchResults(props) {
  var items = props.match.items, many = items.length > 1;
  return h("div", { className: "match-results" },
    h("div", { className: "match-results-list" + (many ? " is-many" : "") }, items.map(function (m) {
      var fam = m.family ? familyById(m.family) : null;
      var self = props.current && props.current.id === m.id;
      var kicker = many ? (props.noKicker ? "" : "أقرب عطر ") + sectionById(m.section).short
        : props.noKicker ? null : self ? "ده الأقرب ليه عندنا" : "الأقرب ليه عندنا";
      return h("div", { key: m.id, className: "match-result" },
        h("div", { className: "match-result-media" }, h(ProductImage, { product: m, alt: "" })),
        h("div", { className: "match-result-body" },
          kicker && h("p", { className: "match-result-kicker" }, kicker),
          h("p", { className: "match-result-name" }, m.name, fam && h("span", { className: "match-result-family" }, " · " + fam.title)),
          m.character && h("p", { className: "match-result-character" }, m.character),
          !self && h(Link, { to: productHash(m.id), className: "match-result-link", onClick: function () { trackEvent("match-open", { product: m.id, from: props.from || "box" }); } },
            "اعرف أكتر عن " + m.name, h(Icon, { name: "chevron", size: 16 }))));
    })),
    h("p", { className: "match-result-note" }, (props.match.brand ? "لو تكتب اسم العطر نفسه، نرشحلك أدق. " : "") + MATCH_NOTE));
}

function MatchBox(props) {
  var _t = useState(""), text = _t[0], setText = _t[1];
  var inputId = useId();
  var p = props.product;
  var name = text.trim();
  var match = name ? matchPerfume(name) : null;
  var picks = match ? match.items : [];
  var only = picks.length === 1 ? picks[0] : null;
  var pickNames = picks.map(function (m) { return m.name; }).join(" أو ");
  var pickIds = picks.map(function (m) { return m.id; }).join(",");
  var message = name
    ? (match ? "أهلاً، أنا بحب ريحة «" + name + "»، والموقع رشّحلي " + pickNames + ". ممكن أعرف أكتر؟"
      : p ? "أهلاً، أنا بحب ريحة «" + name + "»، هل " + p.name + " قريب منها؟ ولو لأ، إيه الأقرب ليها عندكم؟"
         : "أهلاً، أنا بحب ريحة «" + name + "»، إيه الأقرب ليها من عطور كيميت؟")
    : "أهلاً، عايز ترشيح لعطر من كيميت قريب من عطر بحبه.";
  var link = waLink(message);
  var send = function () { trackEvent("whatsapp-question", { topic: "match", typed: !!name, matched: pickIds }); };
  // Count a match once the shopper stops typing (the product only, never the typed text).
  useEffect(function () {
    if (!pickIds) return;
    var t = setTimeout(function () { trackEvent("match", { product: pickIds, brand: !!match.brand, from: p ? "product" : "list" }); }, 1500);
    return function () { clearTimeout(t); };
  }, [pickIds]);
  return h("form", {
    className: "match-box" + (props.compact ? " match-box-compact" : ""),
    onSubmit: function (e) {
      e.preventDefault();
      if (only && !(p && p.id === only.id)) { trackEvent("match-open", { product: only.id, from: "enter" }); navigate(productHash(only.id)); return; }
      if (picks.length > 1) return; // the cards are right below

      send(); window.open(link, "_blank", "noopener");
    }
  },
    h("div", { className: "match-box-head" },
      h(Lotus, { size: 34, className: "match-box-icon" }),
      h("div", null,
        h(props.compact ? "h3" : "h2", { className: "match-box-title" }, "بتحب عطر معين؟"),
        h("p", null, "اكتب اسم العطر اللي بتحبه، ونقولك الأقرب ليه من عطور كيميت."))),
    h("div", { className: "match-box-row" },
      h("label", { htmlFor: inputId, className: "sr-only" }, "اسم العطر اللي بتحبه"),
      h("input", { id: inputId, type: "text", value: text, placeholder: "اسم العطر اللي بتحبه", autoComplete: "off", enterKeyHint: only ? "go" : "send",
        onChange: function (e) { setText(e.target.value); } }),
      h("a", { className: "btn " + (match ? "btn-secondary" : "btn-primary"), href: link, target: "_blank", rel: "noopener noreferrer", onClick: send },
        h(Icon, { name: "chat" }), h("span", null, match ? "اسأل على واتساب" : "رشّحلي"), h("span", { className: "sr-only" }, " (بيفتح واتساب)"))),
    h("div", { "aria-live": "polite" }, match && h(MatchResults, { match: match, current: p })));
}

function SetsCard() {
  return h("div", { className: "sets-card" },
    h("p", null, "جمّع طقمك بنفسك: اختار أي ٢ أو ٣ منتجات من الأقسام، واسألنا على واتساب عن سعر الطقم والعروض المتاحة."),
    h(WhatsAppLink, { message: SETS_MESSAGE, className: "btn btn-secondary", event: { name: "whatsapp-question", data: { topic: "sets" } } }, "اسأل عن الأطقم على واتساب"));
}

// ---------------- Product ----------------
function ProductPage(props) {
  var route = props.route;
  var p = productById(route.id);
  var shop = useShop();
  var initial = p && p.sized && route.size && sizeKeys(p).includes(route.size) && isSizeAvailable(p, route.size) ? route.size : (p ? defaultSize(p) : "std");
  var _sz = useState(initial), size = _sz[0], setSize = _sz[1];
  var _q = useState(1), qty = _q[0], setQty = _q[1];
  var _a = useState(false), added = _a[0], setAdded = _a[1];
  var _fo = useState(false), formOpen = _fo[0], setFormOpen = _fo[1];
  var _fc = useState({ name: "", phone: "", address: "", pay: "", payOther: "", email: "" }), cust = _fc[0], setCust = _fc[1];
  var _ft = useState(false), tried = _ft[0], setTried = _ft[1];
  var custErrs = customerErrors(cust);
  var custValid = Object.keys(custErrs).length === 0;
  var setCustField = function (k, v) { setCust(function (o) { var n = Object.assign({}, o); n[k] = v; return n; }); };
  var tryDirect = function () {
    setTried(true);
    var first = ["name", "phone", "address", "pay", "payOther", "email"].filter(function (k) { return custErrs[k]; })[0];
    var el = first ? document.getElementById("pcust-" + first) : null;
    if (el) el.focus();
  };
  useEffect(function () { setSize(initial); setQty(1); setAdded(false); }, [route.id]);
  useEffect(function () {
    if (!added) return;
    var t = setTimeout(function () { setAdded(false); }, 2600);
    return function () { clearTimeout(t); };
  }, [added]);

  if (!p) return h(NotFoundPage, { message: "المنتج ده مش موجود أو اتشال من المحل." });

  var section = sectionById(p.section);
  var fam = p.family ? familyById(p.family) : null;
  var canBuy = isSizeAvailable(p, size);
  var r = priceRange(p, size, qty);
  var related = productsIn(p.section).filter(function (x) { return x.id !== p.id; }).slice(0, 4);
  var chooseSize = function (k) {
    setSize(k);
    setAdded(false);
    navigate(productHash(p.id) + "?size=" + k, { replace: true });
  };
  var addToBasket = function () {
    shop.add(p, size, qty);
    setAdded(true);
  };
  var directOrder = orderMessage(basketEntries((function () { var b = {}; b[p.id + ":" + size] = qty; return b; })()), true);

  return h("main", { id: "main", className: "pdp" },
    h("div", { className: "wrap" },
      h(Breadcrumbs, { items: [{ to: "#/", label: "الرئيسية" }, { to: collectionHash(p.section), label: section.title }, { label: p.name }] }),
      h("div", { className: "pdp-grid" },
        h("div", { className: "pdp-media" }, h("div", { className: "pdp-frame" }, h(ProductImage, { product: p, size: "large", priority: true, alt: photoAlt(p) }))),
        h("div", { className: "pdp-info" },
          h("p", { className: "card-kicker" }, section.title, fam ? " · " + fam.title : "",
            p.tier === "legend" && h("span", { className: "tier-badge" }, tierTitle(p))),
          h(PageHeading, { className: "pdp-title" }, p.name),
          p.inspired && h("p", { className: "pdp-inspired" }, "مستوحى من عطر " + p.inspired),
          p.sized && h("p", { className: "pdp-type" }, "أو دو بارفان"),
          p.character && h("p", { className: "pdp-character" }, p.character),
          p.desc !== GENERIC_DESC && h("p", { className: "pdp-desc" }, p.desc),

          h("div", { className: "buy-box" },
            h("p", { className: "pdp-price", "aria-live": "polite" },
              h("span", { className: "pdp-price-value" }, canBuy ? priceLabel(p, size) : "غير متاح حاليًا"),
              p.sized && canBuy && h("span", { className: "pdp-price-size" }, "لحجم " + sizeInfo(size).label)),
            p.sized && h(SizePicker, { product: p, value: size, onChange: chooseSize }),
            canBuy
              ? h(Fragment, null,
                h("div", { className: "buy-row" },
                  h("div", { className: "buy-qty" },
                    h("span", { className: "buy-qty-label", "aria-hidden": "true" }, "الكمية"),
                    h(QtyStepper, { value: qty, min: 1, label: "الكمية", onChange: setQty })),
                  h("button", { type: "button", className: "btn btn-primary btn-large buy-add", onClick: addToBasket },
                    added ? h(Fragment, null, h(Icon, { name: "check", size: 20 }), "اتضاف للسلة") : h(Fragment, null, "أضف للسلة", h("span", { className: "buy-add-price" }, money(r.lo, r.hi))))),
                added && h("button", { type: "button", className: "text-link buy-review", onClick: shop.openBasket }, "راجع السلة وابعت الطلب"),
                !formOpen && h("button", { type: "button", className: "btn btn-secondary btn-block", onClick: function () { setFormOpen(true); } }, h(Icon, { name: "chat" }), h("span", null, "اطلبه دلوقتي على واتساب")),
                formOpen && h("div", { className: "direct-order" },
                  h(CustomerForm, { cust: cust, errs: custErrs, tried: tried, setField: setCustField, prefix: "pcust" }),
                  custValid
                    ? h(WhatsAppLink, {
                      message: directOrder + customerLines(cust), className: "btn btn-primary btn-block",
                      event: { name: "whatsapp-order", data: { source: "product", product: p.id, size: size, items: qty, total_min: r.lo, total_max: r.hi, pay: cust.pay } }
                    }, "ابعت الطلب على واتساب")
                    : h("button", { type: "button", className: "btn btn-primary btn-block", onClick: tryDirect }, h(Icon, { name: "chat" }), h("span", null, "ابعت الطلب على واتساب")),
                  tried && !custValid && h("p", { className: "cust-error", role: "alert" }, "كمّل البيانات الناقصة فوق وبعدين ابعت الطلب."),
                  h("button", { type: "button", className: "link-btn", onClick: function () { setFormOpen(false); } }, "إلغاء")))
              : h("div", { className: "unavailable-note", role: "note" },
                h("p", null, p.sized && p.available !== false ? "الحجم ده مش متاح حاليًا. اختار حجم تاني، أو اسأل عن ميعاد توفره." : "المنتج ده مش متاح حاليًا. اسأل عن ميعاد توفره."),
                h(WhatsAppLink, { message: availabilityQuestion(p, size), event: { name: "whatsapp-question", data: { topic: "availability", product: p.id } } }, "اسأل عن التوفر"))),

          // How ordering works: one row per point, title on its own line.
          h("ul", { className: "assurance", role: "list" },
            [["chat", "الطلب على واتساب", "طلبك بيتبعت رسالة جاهزة لواتساب كيميت، ومفيش دفع على الموقع."],
             ["truck", "التوصيل والدفع", "بعد ما تبعت الطلب، بنرد عليك بتفاصيل التوصيل والدفع."],
             ["swap", "الاستبدال والاسترجاع", "عندك سؤال عنهم؟ اسأل في نفس الرسالة قبل ما تأكد طلبك."]].map(function (row) {
              return h("li", { key: row[0] },
                h("span", { className: "assurance-icon", "aria-hidden": "true" }, h(Icon, { name: row[0], size: 18 })),
                h("span", { className: "assurance-text" }, h("b", null, row[1]), h("span", null, row[2])));
            })))),

      h("section", { className: "pdp-notes", "aria-labelledby": "notes-title" },
        h("h2", { id: "notes-title" }, p.sized ? "الريحة" : "عن المنتج"),
        (hasAccords(p) || hasNotes(p)) && h(ScentProfile, { product: p }),
        !(hasAccords(p) || hasNotes(p)) && h("div", { className: "notes-ask" },
            h("p", null, p.sized ? "عايز تعرف ريحة " + p.name + " عاملة إزاي قبل ما تطلب؟ اسألنا وهنوصفهالك." : "عندك سؤال عن " + p.name + "؟ اسألنا وهنرد عليك."),
            h(WhatsAppLink, { message: p.sized ? scentQuestion(p) : GENERAL_MESSAGE + ": " + p.name, event: { name: "whatsapp-question", data: { topic: p.sized ? "scent" : "product", product: p.id } } }, p.sized ? "اسأل عن الريحة" : "اسأل على واتساب"))),

      related.length > 0 && h("section", { className: "section", "aria-labelledby": "related-title" },
        h("div", { className: "section-head" },
          h("h2", { id: "related-title" }, "من نفس القسم"),
          h(Link, { to: collectionHash(p.section), className: "text-link" }, "كل " + section.title)),
        h(ProductGrid, { items: related, columns: 4, hideSection: true, hidePrice: true }))));
}

// ---------------- Not found ----------------
function NotFoundPage(props) {
  return h("main", { id: "main", className: "wrap page-msg" },
    h(PageHeading, null, "الصفحة دي مش موجودة"),
    h("p", null, props.message || "يمكن الرابط اتغيّر. تقدر تكمّل من هنا:"),
    h("div", { className: "btn-row" },
      h(Link, { to: "#/collection", className: "btn btn-primary" }, "كل المنتجات"),
      h(Link, { to: "#/", className: "btn btn-secondary" }, "الرئيسية")));
}
