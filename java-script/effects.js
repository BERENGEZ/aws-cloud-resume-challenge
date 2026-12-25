// Visual polish only: scroll reveal and card spotlight. No data, no network calls.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Spotlight that follows the pointer on cards
  document.querySelectorAll(".bento-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  // Scroll reveal
  if (reduce || !("IntersectionObserver" in window)) return;
  var items = document.querySelectorAll(
    ".bento-card, .section-heading, .fact, .cta-block, .terminal"
  );
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach(function (el) {
    el.classList.add("reveal");
    io.observe(el);
  });
})();