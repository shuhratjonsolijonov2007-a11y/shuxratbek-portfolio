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

  if (/^(?:\+998\d{9}|\d{9})$/.test(contact)) {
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
  contactInput.setCustomValidity("");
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
    const message = "Faqat 9 ta raqam, +998XXXXXXXXX, @username yoki t.me/username formatini kiriting.";
    contactInput.setCustomValidity(message);
    contactInput.reportValidity();
    formStatus.textContent = message;
    contactInput.focus();
    return;
  }

  contactInput.setCustomValidity("");
  if (!form.checkValidity()) {
    form.reportValidity();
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
  } catch {
    formStatus.textContent = "Xabarni tasdiqlab bo‘lmadi. Iltimos, qayta urinib ko‘ring yoki Telegram orqali bog‘laning.";
  } finally {
    button.disabled = false;
  }
});
