/* Mathews Law - home page behaviour.
 *
 * Seven jobs:
 *   1. Reveal sections as they enter the viewport (sequence, so the page
 *      reads top to bottom rather than arriving all at once).
 *   2. Condense the sticky header once the utility bar scrolls away (state).
 *   3. Open and close the practice areas menu and the mobile sheet.
 *   4. Split the hero headline into words so they can surface one by one.
 *   5. Drift the hero photograph against the pointer.
 *   6. Drive the pointer-following light on the practice area cells.
 *   7. Write the live open / closed state into the utility bar from the
 *      firm's Central-time hours.
 *
 * No scroll event listeners anywhere. Both scroll-driven behaviours use
 * IntersectionObserver. Everything decorative is skipped when the visitor has
 * asked for reduced motion, and every reveal style is scoped to html.js so a
 * visitor without scripting gets the complete page.
 */
(function () {
  "use strict";

  /* Belt and braces: the inline script in the head normally sets this before
     first paint. */
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- reveal */

  function initReveal() {
    var items = document.querySelectorAll(".rise");
    if (!items.length) return;

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add("is-in");
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ------------------------------------------------------------ sticky nav */

  function initHeader() {
    var header = document.getElementById("siteHeader");
    var sentinel = document.querySelector(".utility");
    if (!header || !sentinel || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        header.classList.toggle("is-stuck", !entries[0].isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
  }

  /* ----------------------------------------------------------- hero title */

  /* Wraps each word of the headline in a span so the words can rise one after
     another. The heading keeps its full text as an accessible name, and
     without this running the block-level CSS entrance stands in. */
  function initHeroTitle() {
    var title = document.querySelector(".hero__title");
    if (!title || reduceMotion.matches) return;

    title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());

    var index = 0;
    var nodes = Array.prototype.slice.call(title.childNodes);

    nodes.forEach(function (node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        node.classList.add("w");
        node.style.setProperty("--wi", index++);
        return;
      }
      if (node.nodeType !== Node.TEXT_NODE) return;

      var fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (piece) {
        if (!piece) return;
        if (/^\s+$/.test(piece)) {
          fragment.appendChild(document.createTextNode(piece));
          return;
        }
        var word = document.createElement("span");
        word.className = "w";
        word.style.setProperty("--wi", index++);
        word.textContent = piece;
        fragment.appendChild(word);
      });
      title.replaceChild(fragment, node);
    });

    title.classList.add("is-split");
  }

  /* ----------------------------------------------------- hero parallax */

  /* Drifts the hero photograph a few pixels against the pointer, so the image
     reads as sitting behind the copy rather than flat against it. The offset
     is written as a -1..1 ratio per axis; the CSS turns that into pixels and
     eases the travel. Hovering pointers only, and never under reduced motion.
     One frame of work at most per animation frame, as with the area glow. */
  function initHeroParallax() {
    if (reduceMotion.matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    var hero = document.querySelector(".hero");
    var media = document.querySelector(".hero__media");
    if (!hero || !media) return;

    var frame = null;
    var last = null;

    hero.addEventListener("pointermove", function (event) {
      last = event;
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = null;
        var rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        /* -1 at one edge, 1 at the other, negated so the photograph leans
           away from the cursor. */
        var x = (last.clientX - rect.left) / rect.width - 0.5;
        var y = (last.clientY - rect.top) / rect.height - 0.5;
        media.style.setProperty("--hero-mx", (-2 * x).toFixed(3));
        media.style.setProperty("--hero-my", (-2 * y).toFixed(3));
      });
    });

    hero.addEventListener("pointerleave", function () {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      media.style.setProperty("--hero-mx", "0");
      media.style.setProperty("--hero-my", "0");
    });
  }

  /* -------------------------------------------------------- pointer light */

  /* Feeds the cursor position to the .area__glow radial as --mx / --my.
     Pointer-driven only, so it needs a real hovering pointer; one frame of
     work at most per animation frame. */
  function initGlow() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    var cards = document.querySelectorAll(".area");
    cards.forEach(function (card) {
      var frame = null;
      var last = null;

      card.addEventListener("pointermove", function (event) {
        last = event;
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = null;
          var rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", last.clientX - rect.left + "px");
          card.style.setProperty("--my", last.clientY - rect.top + "px");
        });
      });
    });
  }

  /* ------------------------------------------------------------- open now */

  /* The firm is open Monday to Friday, 8:00 am to 5:00 pm Central. The chip
     only exists when scripting runs, so the static page never shows a stale
     answer. */
  function initOpenNow() {
    var right = document.querySelector(".utility__right");
    if (!right || !window.Intl || !Intl.DateTimeFormat) return;

    var formatter;
    try {
      formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
      });
    } catch (error) {
      return;
    }

    var chip = document.createElement("span");
    chip.className = "open-chip utility__hide-sm";
    right.insertBefore(chip, right.firstChild);

    var OPEN_FROM = 8 * 60;
    var OPEN_TO = 17 * 60;

    function update() {
      var values = {};
      formatter.formatToParts(new Date()).forEach(function (part) {
        values[part.type] = part.value;
      });

      var day = values.weekday;
      var minutes = (Number(values.hour) % 24) * 60 + Number(values.minute);
      var isWeekday = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(day) !== -1;
      var open = isWeekday && minutes >= OPEN_FROM && minutes < OPEN_TO;

      var detail;
      if (open) {
        detail = "until 5:00 pm";
      } else if (isWeekday && minutes < OPEN_FROM) {
        detail = "opens 8:00 am today";
      } else if (["Mon", "Tue", "Wed", "Thu"].indexOf(day) !== -1) {
        detail = "opens 8:00 am tomorrow";
      } else {
        detail = "opens Monday 8:00 am";
      }

      chip.dataset.state = open ? "open" : "closed";
      chip.innerHTML =
        "<strong>" + (open ? "Open now" : "Closed") + "</strong>" +
        "<span> &middot; " + detail + "</span>";
    }

    update();
    window.setInterval(update, 60000);
  }

  /* ------------------------------------------------------- practice areas */

  function initMenu() {
    var button = document.getElementById("areasBtn");
    var panel = document.getElementById("areasPanel");
    if (!button || !panel) return;

    var wrapper = button.parentNode;
    var closeTimer = null;

    /* Pinned means the visitor opened the panel deliberately, by click, tap or
       keyboard. A pinned panel ignores the pointer leaving, so hovering in and
       then clicking does not shut the panel in the same gesture. */
    var pinned = false;

    function setOpen(open) {
      button.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
    }

    function isOpen() {
      return button.getAttribute("aria-expanded") === "true";
    }

    function close() {
      pinned = false;
      window.clearTimeout(closeTimer);
      setOpen(false);
    }

    button.addEventListener("click", function () {
      if (pinned) {
        close();
      } else {
        pinned = true;
        window.clearTimeout(closeTimer);
        setOpen(true);
      }
    });

    /* Pointer users get hover, with a short grace period so the diagonal trip
       from the button down to the panel does not close it. */
    wrapper.addEventListener("mouseenter", function () {
      window.clearTimeout(closeTimer);
      setOpen(true);
    });

    wrapper.addEventListener("mouseleave", function () {
      if (pinned) return;
      closeTimer = window.setTimeout(function () {
        setOpen(false);
      }, 180);
    });

    document.addEventListener("click", function (event) {
      if (!wrapper.contains(event.target) && isOpen()) close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        close();
        button.focus();
      }
    });

    wrapper.addEventListener("focusout", function (event) {
      if (!wrapper.contains(event.relatedTarget)) close();
    });
  }

  /* ---------------------------------------------------------- mobile sheet */

  function initSheet() {
    var burger = document.getElementById("burger");
    var sheet = document.getElementById("sheet");
    var close = document.getElementById("sheetClose");
    if (!burger || !sheet || !close) return;

    function setOpen(open) {
      sheet.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
      if (open) {
        close.focus();
      } else {
        burger.focus();
      }
    }

    burger.addEventListener("click", function () {
      setOpen(true);
    });

    close.addEventListener("click", function () {
      setOpen(false);
    });

    sheet.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && sheet.classList.contains("is-open")) {
        setOpen(false);
      }
    });

    /* Returning to desktop while the sheet is open would otherwise leave the
       body locked. */
    window.matchMedia("(min-width: 1024px)").addEventListener("change", function (event) {
      if (event.matches && sheet.classList.contains("is-open")) setOpen(false);
    });
  }

  function init() {
    initHeroTitle();
    initHeroParallax();
    initReveal();
    initHeader();
    initGlow();
    initOpenNow();
    initMenu();
    initSheet();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
