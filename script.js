const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

const GOOGLE_SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbwCUTgcmkiUsHejZtaz9H5ZlFtwEaToV6KaK_I__ZYhOUj9JSWNhzyAcHPEGgqzIrEc/exec";
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const contactInput = document.getElementById("contact-info");

function isValidContact(value) {
  const contact = value.trim();
  const phone = contact.replace(/[\s()-]/g, "");

  if (/^\d{9}$/.test(phone) || /^\+998\d{9}$/.test(phone)) {
    return true;
  }

  if (/^@[A-Za-z][A-Za-z0-9_]{4,31}$/.test(contact)) {
    return true;
  }

  try {
    const url = new URL(contact);
    const handle = url.pathname.replace(/^\/|\/$/g, "");
    return url.protocol === "https:"
      && ["t.me", "telegram.me"].includes(url.hostname.toLowerCase())
      && /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(handle)
      && !url.search
      && !url.hash;
  } catch {
    return /^t\.me\/[A-Za-z][A-Za-z0-9_]{4,31}\/?$/i.test(contact);
  }
}

contactInput?.addEventListener("input", () => {
  contactInput.setCustomValidity(
    contactInput.value && !isValidContact(contactInput.value)
      ? "Faqat 9 ta raqam, +998XXXXXXXXX, @username yoki t.me/username formatini kiriting."
      : ""
  );
  formStatus.textContent = "";
});

contactInput?.addEventListener("invalid", () => {
  if (contactInput.validity.customError) {
    formStatus.textContent = contactInput.validationMessage;
  }
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!isValidContact(contactInput.value)) {
    contactInput.setCustomValidity("Faqat 9 ta raqam, +998XXXXXXXXX, @username yoki t.me/username formatini kiriting.");
    contactInput.reportValidity();
    formStatus.textContent = contactInput.validationMessage;
    contactInput.focus();
    return;
  }

  if (!GOOGLE_SHEET_ENDPOINT) {
    formStatus.textContent = "Google Sheets ulanishi hali sozlanmagan.";
    return;
  }

  const button = form.querySelector("button[type='submit']");
  button.disabled = true;
  formStatus.textContent = "Yuborilmoqda...";

  try {
    const body = new URLSearchParams(new FormData(form));
    const response = await fetch(GOOGLE_SHEET_ENDPOINT, {
      method: "POST",
      body
    });

    const result = await response.json();
    if (!result.success) {
      formStatus.textContent = result.message || "Aloqa ma’lumoti tasdiqlanmadi.";
      return;
    }

    form.reset();
    contactInput.setCustomValidity("");
    formStatus.textContent = "Xabaringiz yuborildi.";
  } catch (error) {
    formStatus.textContent = "Xabarni tasdiqlab bo‘lmadi. Iltimos, qayta urinib ko‘ring yoki Telegram orqali bog‘laning.";
  } finally {
    button.disabled = false;
  }
});
