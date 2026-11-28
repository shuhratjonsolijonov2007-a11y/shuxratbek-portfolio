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

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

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
