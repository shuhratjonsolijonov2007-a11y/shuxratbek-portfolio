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

  if (/^@[A-Za-z0-9_]{5,32}$/.test(contact) || /^t\.me\/[A-Za-z0-9_]{5,32}\/?$/i.test(contact)) {
    return true;
  }

  if (!/^https:\/\//i.test(contact)) {
    return false;
  }

  try {
    const url = new URL(contact);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

contactInput?.addEventListener("input", () => {
  formStatus.textContent = "";
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!isValidContact(contactInput.value)) {
    formStatus.textContent = "Telefon yoki Telegram ma’lumotini to‘g‘ri kiriting: @username, t.me/username, https://havola, +998XXXXXXXXX yoki 9 ta raqam.";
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
    await fetch(GOOGLE_SHEET_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      body
    });

    formStatus.textContent = "So‘rov yuborildi. Jadvalga tushganini tekshiring; hozircha forma ma’lumotlari saqlanib turibdi.";
  } catch {
    formStatus.textContent = "Xabar yuborilmadi. Iltimos, Telegram orqali bog‘laning.";
  } finally {
    button.disabled = false;
  }
});
