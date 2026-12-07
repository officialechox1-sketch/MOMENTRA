
/* =========================================
   MOMENTRA — EVENT MANAGEMENT WEBSITE
   Main JavaScript
========================================= */

"use strict";

/* =========================================
   DOM ELEMENTS
========================================= */

const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");
const currentYear = document.getElementById("currentYear");

const bookingForm = document.getElementById("bookingForm");
const eventDateInput = document.getElementById("eventDate");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const backToTop = document.getElementById("backToTop");

let toastTimer = null;

/* =========================================
   CURRENT YEAR
========================================= */

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* =========================================
   TOAST NOTIFICATION
========================================= */

function showToast(message, type = "success") {
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;

  toast.classList.remove("show", "error");

  if (type === "error") {
    toast.classList.add("error");
  }

  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show", "error");
  }, 3500);
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function closeMenu() {
  if (!navbar || !menuToggle) return;

  navbar.classList.remove("active");
  menuToggle.classList.remove("active");

  menuToggle.setAttribute("aria-expanded", "false");

  const icon = menuToggle.querySelector("i");

  if (icon) {
    icon.classList.remove("fa-xmark");
    icon.classList.add("fa-bars");
  }
}

if (menuToggle && navbar) {

  menuToggle.setAttribute("aria-expanded", "false");

  menuToggle.addEventListener("click", () => {

    const isOpen = navbar.classList.toggle("active");

    menuToggle.classList.toggle("active", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.classList.toggle("fa-bars", !isOpen);
      icon.classList.toggle("fa-xmark", isOpen);
    }

  });

  navbar.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (
      navbar.classList.contains("active") &&
      !navbar.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

}

/* =========================================
   SMOOTH SCROLL
========================================= */

document.querySelectorAll('a[href^="#"]').forEach(link => {

  link.addEventListener("click", event => {

    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") {
      event.preventDefault();
      showToast("Social link coming soon.");
      return;
    }

    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    closeMenu();

  });

});

/* =========================================
   BOOKING DATE VALIDATION
========================================= */

function getLocalDateString() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

if (eventDateInput) {

  eventDateInput.min = getLocalDateString();

  eventDateInput.addEventListener("change", () => {

    const selectedDate = eventDateInput.value;

    if (selectedDate && selectedDate < getLocalDateString()) {
      eventDateInput.setCustomValidity(
        "Please select today or a future date."
      );
    } else {
      eventDateInput.setCustomValidity("");
    }

  });

}

/* =========================================
   LOCAL STORAGE HELPERS
========================================= */

const STORAGE_KEY = "momentra_enquiries";

function getSavedEnquiries() {

  try {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];

  } catch (error) {

    console.error("Could not read saved enquiries:", error);

    return [];

  }

}

function saveEnquiry(enquiry) {

  try {

    const enquiries = getSavedEnquiries();

    enquiries.push(enquiry);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(enquiries)
    );

    return true;

  } catch (error) {

    console.error("Could not save enquiry:", error);

    return false;

  }

}

/* =========================================
   BOOKING FORM
========================================= */

if (bookingForm) {

  bookingForm.addEventListener("submit", event => {

    event.preventDefault();

    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      return;
    }

    const formData = new FormData(bookingForm);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const eventType = String(formData.get("eventType") || "").trim();
    const eventDate = String(formData.get("eventDate") || "").trim();
    const guestCount = String(formData.get("guestCount") || "").trim();
    const budget = String(formData.get("budget") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !phone || !eventType ||
        !eventDate || !guestCount || !budget) {

      showToast("Please complete all required fields.", "error");
      return;

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

      showToast("Please enter a valid email address.", "error");
      return;

    }

    const digitsOnly = phone.replace(/\D/g, "");

    if (digitsOnly.length < 7 || digitsOnly.length > 15) {

      showToast("Please enter a valid phone number.", "error");
      return;

    }

    if (eventDate < getLocalDateString()) {

      showToast("Please select a future event date.", "error");
      eventDateInput.focus();
      return;

    }

    const enquiry = {
      id: "MOM-" + Date.now(),
      name,
      email,
      phone,
      eventType,
      eventDate,
      guestCount,
      budget,
      message,
      submittedAt: new Date().toISOString(),
      status: "Demo enquiry"
    };

    const saved = saveEnquiry(enquiry);

    if (!saved) {

      showToast(
        "Storage unavailable. Please try again.",
        "error"
      );

      return;

    }

    console.log("MOMENTRA demo enquiry:", enquiry);

    bookingForm.reset();

    if (eventDateInput) {
      eventDateInput.min = getLocalDateString();
      eventDateInput.setCustomValidity("");
    }

    showToast(
      `Thank you, ${name}! Your demo enquiry has been saved.`
    );

  });

}

/* =========================================
   BACK TO TOP
========================================= */

function updateBackToTop() {

  if (!backToTop) return;

  if (window.scrollY > 450) {
    backToTop.classList.add("show");
  } else {
    backToTop.classList.remove("show");
  }

}

window.addEventListener("scroll", updateBackToTop, {
  passive: true
});

updateBackToTop();

if (backToTop) {

  backToTop.addEventListener("click", () => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

}

/* =========================================
   SCROLL REVEAL ANIMATIONS
========================================= */

const revealElements = document.querySelectorAll(
  ".section-heading, .service-card, .event-type, " +
  ".gallery-item, .package-card, .process-step, " +
  ".testimonial-card, .intro-item, .about-content"
);

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add("revealed");

          observer.unobserve(entry.target);

        }

      });

    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach(element => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });

} else {

  revealElements.forEach(element => {
    element.classList.add("revealed");
  });

}

/* =========================================
   KEYBOARD ACCESSIBILITY
========================================= */

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    closeMenu();
  }

});

/* =========================================
   IMAGE FALLBACK
========================================= */

document.querySelectorAll("img").forEach(image => {

  image.addEventListener("error", () => {

    image.classList.add("image-error");

    console.warn(
      "MOMENTRA image not found:",
      image.getAttribute("src")
    );

  });

});

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  console.log("MOMENTRA website initialized.");

});
