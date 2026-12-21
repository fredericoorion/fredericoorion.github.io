/* Frederico Orion portfolio
   1. Motion: sections, cards and tiles fade up as they scroll into view, the
      top bar changes once you scroll, and the menu shows where you are.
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
    if (motion) {
      splitHeadline();
      initReveal();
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

  /* Top bar: gets .is-scrolled once the page has moved, so it can get a background. */
  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var queued = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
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
