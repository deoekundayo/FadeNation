const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("mainNav");
const navLinks = nav ? nav.querySelectorAll("a") : [];
const year = document.getElementById("year");
const serviceCards = document.querySelectorAll("#services .card");
const servicesContinueBtn = document.querySelector("#services .services-continue .btn");
const continueToBooking = document.getElementById("continueToBooking");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    nav.classList.toggle("show");
  });
}

const setActiveLink = (targetHash) => {
  if (!navLinks.length) return;

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === targetHash;
    link.classList.toggle("active", isActive);
  });
};

if (navLinks.length) {
  // Keep the clicked category highlighted with a gold box.
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetHash = link.getAttribute("href");
      if (targetHash) {
        setActiveLink(targetHash);
      }

      if (nav) {
        nav.classList.remove("show");
      }
    });
  });

  setActiveLink(window.location.hash);
  window.addEventListener("hashchange", () => {
    setActiveLink(window.location.hash);
  });
}

if (serviceCards.length) {
  // Services support multi-select with the same gold active state style.
  serviceCards.forEach((card) => {
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-pressed", "false");

    const toggleCard = () => {
      const nextActiveState = !card.classList.contains("active");

      card.classList.toggle("active", nextActiveState);
      card.setAttribute("aria-pressed", String(nextActiveState));

      if (servicesContinueBtn) {
        servicesContinueBtn.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    };

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCard();
      }
    });
  });
}

if (continueToBooking) {
  continueToBooking.addEventListener("click", (event) => {
    const selectedServices = Array.from(serviceCards)
      .filter((card) => card.classList.contains("active"))
      .map((card) => {
        const title = card.querySelector("h3");
        return title ? title.textContent.trim() : "";
      })
      .filter(Boolean);

    if (!selectedServices.length) {
      return;
    }

    event.preventDefault();
    const encodedServices = encodeURIComponent(selectedServices.join(","));
    window.location.href = `./booking.html?services=${encodedServices}&step=2`;
  });
}

/* Gallery lightbox: click a tile to open; prev/next or keyboard to browse */
const galleryLightbox = document.getElementById("galleryLightbox");
const galleryLightboxImage = document.getElementById("galleryLightboxImage");
const galleryLightboxCaption = document.getElementById("galleryLightboxCaption");
const galleryLightboxPrev = document.getElementById("galleryLightboxPrev");
const galleryLightboxNext = document.getElementById("galleryLightboxNext");
const galleryLightboxHitPrev = document.getElementById("galleryLightboxHitPrev");
const galleryLightboxHitNext = document.getElementById("galleryLightboxHitNext");
const galleryTiles = document.querySelectorAll(".gallery-grid .tile[data-gallery-src]");

if (
  galleryLightbox &&
  galleryLightboxImage &&
  galleryLightboxCaption &&
  galleryLightboxPrev &&
  galleryLightboxNext &&
  galleryLightboxHitPrev &&
  galleryLightboxHitNext &&
  galleryTiles.length
) {
  const items = Array.from(galleryTiles).map((el) => ({
    src: el.getAttribute("data-gallery-src") || "",
    label: el.getAttribute("data-gallery-label") || "",
  }));

  let galleryIndex = 0;
  let lastFocused = null;
  let touchStartX = 0;

  const renderSlide = () => {
    const item = items[galleryIndex];
    if (!item) return;
    galleryLightboxImage.src = item.src;
    galleryLightboxImage.alt = item.label;
    galleryLightboxCaption.textContent = item.label;
  };

  const openLightbox = (index) => {
    galleryIndex = ((index % items.length) + items.length) % items.length;
    lastFocused = document.activeElement;
    galleryLightbox.removeAttribute("hidden");
    document.body.classList.add("gallery-lightbox-open");
    renderSlide();
    const closeBtn = galleryLightbox.querySelector(".gallery-lightbox__close");
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    galleryLightbox.setAttribute("hidden", "");
    document.body.classList.remove("gallery-lightbox-open");
    galleryLightboxImage.removeAttribute("src");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  const step = (delta) => {
    galleryIndex = (galleryIndex + delta + items.length) % items.length;
    renderSlide();
  };

  galleryTiles.forEach((tile, index) => {
    tile.addEventListener("click", () => openLightbox(index));
    tile.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(index);
      }
    });
  });

  galleryLightboxPrev.addEventListener("click", () => step(-1));
  galleryLightboxNext.addEventListener("click", () => step(1));
  galleryLightboxHitPrev.addEventListener("click", () => step(-1));
  galleryLightboxHitNext.addEventListener("click", () => step(1));

  galleryLightbox.addEventListener("click", (event) => {
    const target = event.target;
    if (!target || !target.closest) return;

    if (target.closest(".gallery-lightbox__figure")) {
      return;
    }
    if (target.closest(".gallery-lightbox__nav")) {
      return;
    }
    if (target.closest("[data-lightbox-close]")) {
      closeLightbox();
      return;
    }
    if (target.closest(".gallery-lightbox__panel")) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (galleryLightbox.hasAttribute("hidden")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  });

  galleryLightbox.addEventListener(
    "touchstart",
    (event) => {
      if (event.changedTouches.length) {
        touchStartX = event.changedTouches[0].screenX;
      }
    },
    { passive: true }
  );

  galleryLightbox.addEventListener("touchend", (event) => {
    if (!event.changedTouches.length || galleryLightbox.hasAttribute("hidden")) return;
    const dx = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) {
      step(1);
    } else {
      step(-1);
    }
  });
}
