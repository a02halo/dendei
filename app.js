(function () {
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var videoCards = Array.prototype.slice.call(document.querySelectorAll("[data-video-card]"));
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll("[data-parallax-speed]"));
  var waitlistForm = document.querySelector("[data-waitlist-form]");
  var root = document.documentElement;
  var siteHeader = document.querySelector(".site-header");
  var homeHero = document.querySelector(".home-hero");
  var heroMedia = document.querySelector(".home-hero .hero-card");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var parallaxTicking = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateParallax() {
    parallaxTicking = false;

    var scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var progress = clamp(window.scrollY / scrollMax, 0, 1);
    root.style.setProperty("--scroll-progress", progress.toFixed(4));
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 18);

    if (reduceMotion || !parallaxItems.length) return;

    var viewportCenter = window.innerHeight / 2;
    parallaxItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

      var speed = parseFloat(item.getAttribute("data-parallax-speed")) || 0.08;
      var itemCenter = rect.top + rect.height / 2;
      var y = clamp((viewportCenter - itemCenter) * speed, -42, 42);
      item.style.setProperty("--parallax-y", y.toFixed(2) + "px");
    });
  }

  function requestParallaxUpdate() {
    if (parallaxTicking) return;
    parallaxTicking = true;
    window.requestAnimationFrame(updateParallax);
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  updateParallax();
  window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestParallaxUpdate);

  if (homeHero && heroMedia && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    homeHero.addEventListener("pointermove", function (event) {
      var rect = homeHero.getBoundingClientRect();
      var x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      var y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      heroMedia.style.setProperty("--hero-shift-x", x.toFixed(2) + "px");
      heroMedia.style.setProperty("--hero-shift-y", y.toFixed(2) + "px");
    });

    homeHero.addEventListener("pointerleave", function () {
      heroMedia.style.setProperty("--hero-shift-x", "0px");
      heroMedia.style.setProperty("--hero-shift-y", "0px");
    });
  }

  videoCards.forEach(function (card) {
    var button = card.querySelector("[data-youtube-id]");
    if (!button) return;

    button.addEventListener("click", function () {
      var id = button.getAttribute("data-youtube-id");
      var title = button.getAttribute("aria-label") || "Video Dendei";
      var iframe = document.createElement("iframe");

      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      button.replaceWith(iframe);
    });
  });

  if (waitlistForm) {
    waitlistForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = waitlistForm.querySelector("input[type='email']");
      var status = waitlistForm.querySelector("[data-form-status]");
      var email = input ? input.value.trim() : "";

      if (!email) {
        if (status) status.textContent = "Ajoute ton email pour rejoindre la liste.";
        return;
      }

      var subject = encodeURIComponent("Liste d'attente Dendei");
      var body = encodeURIComponent("Salut,\n\nJe veux rejoindre la liste Dendei.\n\nEmail: " + email);
      if (status) status.textContent = "Merci, ton mail est prêt.";
      window.location.href = "mailto:contactdendei@gmail.com?subject=" + subject + "&body=" + body;
    });
  }
})();
