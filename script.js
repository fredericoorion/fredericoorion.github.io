/* Contact form: checks the fields, then sends them to Formspree.
   The page works without JavaScript too; the form posts normally. */

document.addEventListener("DOMContentLoaded", function () {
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
});
