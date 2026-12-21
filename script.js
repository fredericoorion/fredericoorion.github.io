/* script.js: navigation, fade-in on scroll, and the contact form.
   The page still works without JavaScript: content shows and the form posts normally. */

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  initNav();
  initScrollAnimations();
  initContactForm();
});

/* ==============================
   initNav
   - Adds .scrolled class to #nav after 20px scroll (triggers blur)
   - Toggles mobile hamburger menu open/close
   - Tracks active section via IntersectionObserver and highlights nav link
   ============================== */
function initNav() {
  var nav = document.getElementById("nav");
  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  var links = document.querySelectorAll(".nav-link");
  var sections = document.querySelectorAll("section[id]");

  /* ── Scroll blur ── */
  window.addEventListener(
    "scroll",
    function () {
      nav.classList.toggle("scrolled", window.scrollY > 20);
    },
    { passive: true },
  );

  /* ── Hamburger toggle ── */
  toggle.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("open");
    toggle.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  /* Close mobile menu when any nav link is clicked */
  links.forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ── Active link tracking ──
     rootMargin: top 40% dead zone + bottom 55% dead zone means a section
     must cross the middle band of the viewport to trigger "active". */
  var sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute("id");
          links.forEach(function (link) {
            var isActive = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", isActive);
          });
        }
      });
    },
    {
      rootMargin: "-40% 0px -55% 0px",
      threshold: 0,
    },
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });
}

/* ==============================
   initScrollAnimations
   - Sets --delay CSS custom property on child items for stagger effect
   - Uses IntersectionObserver to add .visible class when elements enter view
   - Observes .section-animate elements; also triggers their .section-animate-child descendants
   ============================== */
function initScrollAnimations() {
  /* If user prefers reduced motion, reveal everything immediately */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document
      .querySelectorAll(".section-animate, .section-animate-child")
      .forEach(function (el) {
        el.classList.add("visible");
      });
    return;
  }

  /* Assign stagger delays to child items inside grids */
  var grids = document.querySelectorAll(".projects-grid, .tools-grid");
  grids.forEach(function (grid) {
    var children = grid.querySelectorAll(".section-animate-child");
    children.forEach(function (child, index) {
      child.style.setProperty("--delay", index * 80 + "ms");
    });
  });

  /* Observer: fire when 10% of the element is visible */
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        /* Reveal the section itself */
        entry.target.classList.add("visible");

        /* Reveal its staggered children */
        var children = entry.target.querySelectorAll(".section-animate-child");
        children.forEach(function (child) {
          child.classList.add("visible");
        });

        /* Stop observing once revealed — animation is one-time */
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 },
  );

  /* Observe all animated sections */
  document.querySelectorAll(".section-animate").forEach(function (el) {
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
