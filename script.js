"use strict";

document.documentElement.classList.add("js");

const siteHeader = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const toTop = document.getElementById("toTop");
const toast = document.getElementById("toast");
const planModal = document.getElementById("planModal");
let toastTimeout;
let modalOpener;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function closeMenu() {
  if (!navToggle || !navMenu) return;

  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
  navMenu.classList.remove("is-open");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    navMenu.classList.toggle("is-open", !isOpen);
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (
      navToggle.getAttribute("aria-expanded") === "true"
      && !navMenu.contains(event.target)
      && !navToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

function updateScrollControls() {
  if (siteHeader) siteHeader.classList.toggle("scrolled", window.scrollY > 8);
  if (toTop) toTop.hidden = window.scrollY < 500;
}

window.addEventListener("scroll", updateScrollControls, { passive: true });
updateScrollControls();

if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateActiveNavigation() {
  if (!sections.length) return;

  let activeSection = sections[0];
  const activationPoint = window.innerHeight * 0.35;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= activationPoint) activeSection = section;
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${activeSection.id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", updateActiveNavigation, { passive: true });
updateActiveNavigation();

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function revealInViewport() {
  const viewportHeight = document.documentElement.clientHeight;
  revealElements.forEach((element) => {
    const bounds = element.getBoundingClientRect();
    if (bounds.top < viewportHeight && bounds.bottom > 0) {
      element.classList.add("is-visible");
    }
  });
}

window.addEventListener("scroll", revealInViewport, { passive: true });
window.addEventListener("resize", revealInViewport);
revealInViewport();

document.querySelectorAll("img").forEach((image) => {
  const markImageAsFailed = () => {
    if (image.parentElement) image.parentElement.classList.add("img-fallback");
  };

  if (image.complete && image.naturalWidth === 0) markImageAsFailed();
  else image.addEventListener("error", markImageAsFailed, { once: true });
});

const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const skillCards = Array.from(document.querySelectorAll(".skill-card"));
const skillsEmpty = document.getElementById("skillsEmpty");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visibleCount = 0;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    skillCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const isVisible = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (skillsEmpty) skillsEmpty.hidden = visibleCount > 0;
  });
});

function clearFieldError(control) {
  const field = control.closest(".field");
  if (!field) return;

  const error = field.querySelector(".error");
  field.classList.remove("has-error");
  control.removeAttribute("aria-invalid");

  if (error) {
    error.textContent = "";
    const describedBy = (control.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== error.id);
    if (describedBy.length) control.setAttribute("aria-describedby", describedBy.join(" "));
    else control.removeAttribute("aria-describedby");
  }
}

function getValidationMessage(control) {
  const { validity } = control;
  if (validity.valueMissing) return "This field is required.";
  if (validity.typeMismatch && control.type === "email") return "Enter a valid email address.";
  if (validity.tooShort) return `Enter at least ${control.minLength} characters.`;
  if (validity.tooLong) return `Use no more than ${control.maxLength} characters.`;
  if (validity.rangeUnderflow) return `Enter a value of at least ${control.min}.`;
  if (validity.rangeOverflow) return `Enter a value no greater than ${control.max}.`;
  return control.validationMessage || "Please check this field.";
}

function validateForm(form) {
  let firstInvalid;

  form.querySelectorAll("input, select, textarea").forEach((control) => {
    if (!control.willValidate) return;

    clearFieldError(control);
    if (control.validity.valid) return;

    const field = control.closest(".field");
    const error = field && field.querySelector(".error");
    if (field) field.classList.add("has-error");
    control.setAttribute("aria-invalid", "true");

    if (error) {
      if (!error.id) error.id = `${control.id || "field"}-error`;
      error.textContent = getValidationMessage(control);
      control.setAttribute("aria-describedby", error.id);
    }

    if (!firstInvalid) firstInvalid = control;
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return false;
  }

  return true;
}

function clearFormErrors(form) {
  form.querySelectorAll("input, select, textarea").forEach(clearFieldError);
}

document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("input", (event) => {
    const control = event.target;
    if (control.matches("input, select, textarea")) clearFieldError(control);

    const status = form.querySelector(".form-status");
    if (status) status.hidden = true;
  });

  form.addEventListener("change", (event) => {
    const control = event.target;
    if (control.matches("input, select, textarea")) clearFieldError(control);
  });
});

document.querySelectorAll("#masterForm, #contactForm").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(form)) return;

    const status = form.querySelector(".form-status");
    if (!status) return;

    status.textContent = form.id === "masterForm"
      ? "Thanks for your interest. This demo does not send or store applications."
      : "Thanks for your message. This demo does not send or store messages.";
    form.reset();
    clearFormErrors(form);
    status.hidden = false;
  });
});

const planForm = document.getElementById("planForm");
const planSelect = document.getElementById("pPlan");
const skillField = document.getElementById("pSkillField");
const skillSelect = document.getElementById("pSkill");
const modalFormWrap = document.getElementById("modalFormWrap");
const modalSuccess = document.getElementById("modalSuccess");
const modalSuccessText = document.getElementById("modalSuccessText");

function updateSkillRequirement() {
  if (!planSelect || !skillField || !skillSelect) return;

  const needsSkill = planSelect.value === "skill";
  skillField.hidden = !needsSkill;
  skillSelect.required = needsSkill;
  if (!needsSkill) clearFieldError(skillSelect);
}

if (planSelect) planSelect.addEventListener("change", updateSkillRequirement);

function openModal(opener) {
  if (!planModal) return;

  modalOpener = opener;
  if (planForm) {
    planForm.reset();
    clearFormErrors(planForm);
  }

  if (modalFormWrap) modalFormWrap.hidden = false;
  if (modalSuccess) modalSuccess.hidden = true;
  if (planSelect) planSelect.value = opener.dataset.plan || "monthly";
  updateSkillRequirement();

  planModal.hidden = false;
  document.body.classList.add("no-scroll");
  const firstInput = planModal.querySelector("#pName");
  if (firstInput) firstInput.focus();
}

function closeModal() {
  if (!planModal || planModal.hidden) return;

  planModal.hidden = true;
  document.body.classList.remove("no-scroll");
  if (modalOpener) modalOpener.focus();
  modalOpener = null;
}

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => openModal(button));
});

if (planModal) {
  planModal.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", closeModal);
  });

  planModal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = Array.from(planModal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

if (planForm) {
  planForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(planForm)) return;

    const planName = planSelect.options[planSelect.selectedIndex].text;
    const skillName = skillSelect && skillSelect.value ? ` for ${skillSelect.value}` : "";
    if (modalSuccessText) {
      modalSuccessText.textContent = `Your interest in the ${planName}${skillName} has been noted for this demo. No information was sent or saved.`;
    }

    if (modalFormWrap) modalFormWrap.hidden = true;
    if (modalSuccess) modalSuccess.hidden = false;
    const closeButton = modalSuccess && modalSuccess.querySelector("[data-close-modal]");
    if (closeButton) closeButton.focus();
  });
}

document.querySelectorAll("[data-placeholder]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showToast(link.dataset.placeholder);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle && navToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    navToggle.focus();
  }
});

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
