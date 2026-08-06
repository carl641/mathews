/* Mathews Law - home page behaviour.
 *
 * Three jobs only:
 *   1. Reveal sections as they enter the viewport (sequence, so the page
 *      reads top to bottom rather than arriving all at once).
 *   2. Condense the sticky header once the utility bar scrolls away (state).
 *   3. Open and close the practice areas menu and the mobile sheet.
 *
 * No scroll event listeners anywhere. Both scroll-driven behaviours use
 * IntersectionObserver. Everything decorative is skipped when the visitor has
 * asked for reduced motion.
 */
(function () {
  "use strict";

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
    initReveal();
    initHeader();
    initMenu();
    initSheet();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
