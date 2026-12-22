/* Frederico Orion portfolio
   1. Motion: sections, cards and tiles fade up as they scroll into view,
      projects settle into view one at a time, the top bar changes once you
      scroll, and the menus show where you are.
   2. Contact form: checks the fields, then sends them to Formspree.

   This file loads in the <head>, so the fade-in styles are ready before the
   page first paints. Without JavaScript every section is visible and the form
   posts normally. If the visitor's device asks for reduced motion, nothing
   moves. */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduceMotion && "IntersectionObserver" in window;

  root.classList.add("js");
  if (motion) root.classList.add("motion");

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initMenu();
    initActiveLinks();
    initSideMenu();
    if (motion) {
      splitHeadline();
      initReveal();
      initProjectSettle();
    }
    initContactForm();
  });

  /* Headline: the words fade up one after another. Screen readers get the
     sentence as one piece of text from a hidden copy. */
  function splitHeadline() {
    document.querySelectorAll("[data-split]").forEach(function (heading) {
      var text = heading.textContent.replace(/[ \t\r\n]+/g, " ").trim();
      var plain = document.createElement("span");
      var shown = document.createElement("span");
      plain.className = "visually-hidden";
      plain.textContent = text;
      shown.setAttribute("aria-hidden", "true");
      text.split(" ").forEach(function (word, i) {
        var span = document.createElement("span");
        span.className = "word";
        span.textContent = word;
        span.style.setProperty("--i", i);
        if (i > 0) shown.appendChild(document.createTextNode(" "));
        shown.appendChild(span);
      });
      heading.textContent = "";
      heading.appendChild(plain);
      heading.appendChild(shown);
      heading.classList.add("is-split");
    });
  }

  /* Top bar: gets .is-scrolled once the page has moved, so it can get a background,
     and .on-intro while it is still over the plum intro. */
  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var intro = document.querySelector(".intro");
    var queued = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      header.classList.toggle(
        "on-intro",
        !!intro && intro.getBoundingClientRect().bottom > header.offsetHeight
      );
      queued = false;
    }
    window.addEventListener(
      "scroll",
      function () {
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  /* Phone menu, for layouts that have a menu button. */
  function initMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = toggle && document.getElementById(toggle.getAttribute("aria-controls"));
    if (!toggle || !menu) return;

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }
    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* Highlight the menu link for the section in the middle of the screen. */
  function initActiveLinks() {
    var links = document.querySelectorAll('[data-nav] a[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;

    var linkFor = {};
    links.forEach(function (link) {
      linkFor[link.getAttribute("href").slice(1)] = link;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle("is-active", link === linkFor[entry.target.id]);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach(function (section) {
      observer.observe(section);
    });
  }

  /* Side menu in Projects: one circle per project. It shows while projects
     fill the middle of the screen, and the dark marker rolls from one circle
     to the next as the page scrolls. */
  function initSideMenu() {
    var menu = document.querySelector("[data-side-menu]");
    if (!menu) return;
    // An older saved stylesheet doesn't know this menu, so leave it hidden
    if (getComputedStyle(menu).position !== "fixed") return;

    var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
    var slides = links.map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    });
    if (!slides.length || slides.indexOf(null) !== -1) return;

    var queued = false;
    function update() {
      queued = false;
      var bottom = window.innerHeight;
      var top = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      var rects = slides.map(function (slide) {
        return slide.getBoundingClientRect();
      });

      // The marker only moves while the next project is coming up the screen,
      // so it stays put while you read a project taller than the screen.
      var position = 0;
      rects.slice(1).forEach(function (r) {
        position += Math.max(0, Math.min((bottom - r.top) / (bottom - top), 1));
      });
      menu.style.setProperty("--position", position.toFixed(3));

      var current = Math.round(position);
      links.forEach(function (link, i) {
        if (i === current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });

      menu.classList.toggle(
        "is-shown",
        rects[0].top < bottom * 0.5 && rects[rects.length - 1].bottom > bottom * 0.65
      );
    }
    function queueUpdate() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }

    // Same jump as a normal link, without filling the back button's history
    menu.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.location.replace(link.hash);
    });

    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    window.addEventListener("load", queueUpdate);
    menu.hidden = false;
    update();
  }

  /* Fade up on scroll.
     [data-reveal]        the element fades up when it comes into view.
     [data-reveal-group]  its children fade up one after another; the value is
                          the gap between them in milliseconds. */
  function initReveal() {
    document.querySelectorAll("[data-reveal-group]").forEach(function (group) {
      var gap = parseInt(group.getAttribute("data-reveal-group"), 10) || 80;
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty("--reveal-delay", Math.min(i * gap, 640) + "ms");
      });
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 }
    );
    document.querySelectorAll("[data-reveal], [data-reveal-group]").forEach(function (el) {
      observer.observe(el);
    });
  }

  /* Projects, one at a time. When scrolling stops with two projects on
     screen, the page glides so that only one shows:
     - if you had already seen the end of the project you were leaving, it
       moves on to the next one in the direction you scrolled;
     - otherwise it stays with the one you can see more of.
     Only scrolling by hand (touch, wheel or keys) counts, so links, find in
     page and tabbing never move the page, and nothing moves while you read
     inside a project or anywhere else on the page. */
  function initProjectSettle() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".project"));
    if (cards.length < 2 || !window.scrollTo) return;

    var scrollKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Spacebar", "Home", "End"];
    var hasScrollEnd = "onscrollend" in window;
    var restY = window.scrollY;
    var byHand = false;
    var gliding = false;
    var touching = false;
    var timer = 0;

    function scrolledByHand() {
      byHand = true;
      gliding = false;
    }

    function touchDone() {
      touching = false;
      if (!hasScrollEnd) waitForStop();
    }

    // Browsers without the scrollend event: the scroll has stopped once it
    // has been still for a moment.
    function waitForStop() {
      clearTimeout(timer);
      timer = setTimeout(scrollStopped, 160);
    }

    function isTyping(el) {
      return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    }

    window.addEventListener("wheel", scrolledByHand, { passive: true });
    window.addEventListener(
      "touchstart",
      function () {
        touching = true;
        scrolledByHand();
      },
      { passive: true }
    );
    window.addEventListener("touchend", touchDone, { passive: true });
    window.addEventListener("touchcancel", touchDone, { passive: true });
    window.addEventListener("keydown", function (event) {
      if (event.key === "Tab") byHand = false;
      else if (scrollKeys.indexOf(event.key) !== -1 && !isTyping(event.target)) scrolledByHand();
    });
    // A tap or click on a link that scrolls the page is not scrolling by hand
    document.addEventListener(
      "click",
      function () {
        byHand = false;
      },
      true
    );

    if (hasScrollEnd) window.addEventListener("scrollend", scrollStopped);
    else window.addEventListener("scroll", waitForStop, { passive: true });

    function scrollStopped() {
      if (touching) return;
      var y = window.scrollY;
      if (gliding || !byHand) {
        gliding = false;
        restY = y;
        return;
      }
      byHand = false;
      var target = settleTarget(y);
      if (target === null || Math.abs(target - y) < 2) {
        restY = y;
        return;
      }
      gliding = true;
      window.scrollTo({ top: target, behavior: "smooth" });
    }

    function settleTarget(y) {
      var top = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      var bottom = window.innerHeight;
      var view = bottom - top;
      var shown = [];
      cards.forEach(function (card) {
        var r = card.getBoundingClientRect();
        var seen = Math.min(r.bottom, bottom) - Math.max(r.top, top);
        if (seen > 24) shown.push({ card: card, r: r, share: seen / Math.min(r.height, view) });
      });
      if (shown.length !== 2) return null;

      var upper = shown[0];
      var lower = shown[1];
      var moved = y - restY;
      var pick;
      if (moved > 8 && upper.r.bottom + y <= restY + bottom + 2) pick = lower;
      else if (moved < -8 && lower.r.top + y >= restY + top - 2) pick = upper;
      else pick = upper.share >= lower.share ? upper : lower;

      // Line the project's slide up under the top bar. A slide taller than the
      // screen shows the end nearest the other project instead.
      var slide = pick.card.closest(".slide") || pick.card;
      var s = slide.getBoundingClientRect();
      var target = y + s.top - top;
      if (s.height > view + 1 && pick === upper) target = y + s.bottom - bottom;
      var max = document.documentElement.scrollHeight - bottom;
      return Math.max(0, Math.min(Math.round(target), max));
    }
  }

  /* Contact form: checks the fields, then sends them to Formspree. */
  function initContactForm() {
    var form = document.getElementById("contact-form");
    var success = document.getElementById("form-success");
    var status = document.getElementById("form-status");
    if (!form || !success) return;

    var fields = [
      {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        check: function (v) {
          return v.length >= 2 ? "" : "Please enter your name.";
        },
      },
      {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        check: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
            ? ""
            : "Please enter a valid email address.";
        },
      },
      {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        check: function (v) {
          return v.length >= 10 ? "" : "Please write a few more words.";
        },
      },
    ];

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";

      var firstInvalid = null;
      fields.forEach(function (f) {
        var message = f.check(f.input.value.trim());
        f.error.textContent = message;
        f.input.classList.toggle("error", message !== "");
        if (message && !firstInvalid) firstInvalid = f.input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var button = form.querySelector("button[type=submit]");
      button.disabled = true;

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed");
          form.hidden = true;
          success.hidden = false;
        })
        .catch(function () {
          status.textContent =
            "Sorry, that didn't send. Please try again, or message me on LinkedIn.";
        })
        .finally(function () {
          button.disabled = false;
        });
    });
  }
})();
