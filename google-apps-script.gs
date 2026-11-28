function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = e.parameter || {};
    const name = (data.name || "").trim();
    const contact = (data.contact || "").trim();
    const purpose = (data.purpose || "").trim();
    const normalizedPhone = contact.replace(/[\s()-]/g, "");
    const validPhone = /^\d{9}$/.test(normalizedPhone) || /^\+998\d{9}$/.test(normalizedPhone);
    const validTelegram = /^@[A-Za-z0-9_]{5,32}$/.test(contact) || /^t\.me\/[A-Za-z0-9_]{5,32}\/?$/i.test(contact);
    const validHttpsUrl = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(contact);

    if (!name || !contact || !purpose) {
      throw new Error("Ism, aloqa ma'lumoti va maqsad kiritilishi shart.");
    }

    if (!validPhone && !validTelegram && !validHttpsUrl) {
      throw new Error("Aloqa ma'lumoti noto'g'ri formatda.");
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Sana", "Ism", "Telefon / Telegram", "Maqsad"]);
    }

    sheet.appendRow([
      new Date(),
      name,
      contact,
      purpose
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
