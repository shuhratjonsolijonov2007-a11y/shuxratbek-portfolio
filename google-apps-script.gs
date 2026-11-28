function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const data = e.parameter || {};
    const name = (data.name || "").trim();
    const contact = (data.contact || "").trim();
    const purpose = (data.purpose || "").trim();
    const normalizedPhone = contact.replace(/[\s()-]/g, "");
    const validPhone = /^\d{9}$/.test(normalizedPhone) || /^\+998\d{9}$/.test(normalizedPhone);
    const telegramHandle = getTelegramHandle_(contact);

    if (!name || !contact || !purpose) {
      return jsonResponse_({ success: false, message: "Barcha maydonlarni to‘ldiring." });
    }

    if (!validPhone && !telegramHandle) {
      return jsonResponse_({ success: false, message: "Telefon raqami yoki Telegram username formatini tekshiring." });
    }

    if (telegramHandle && !isTelegramUserAvailable_(telegramHandle)) {
      return jsonResponse_({ success: false, message: "Bu Telegram username topilmadi. Faol akkaunt username’ini yuboring." });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Sana", "Ism", "Telefon / Telegram", "Maqsad"]);
    }

    sheet.appendRow([
      new Date(),
      name,
      contact,
      purpose
    ]);

    return jsonResponse_({ success: true });
  } catch (error) {
    return jsonResponse_({ success: false, message: "So‘rovni saqlashda xatolik yuz berdi." });
  } finally {
    lock.releaseLock();
  }
}

function getTelegramHandle_(contact) {
  const value = contact.trim();
  const handlePattern = "[A-Za-z][A-Za-z0-9_]{4,31}";
  const direct = value.match(new RegExp("^@(" + handlePattern + ")$"));
  const shortLink = value.match(new RegExp("^t\\.me/(" + handlePattern + ")/?$", "i"));
  const fullLink = value.match(new RegExp("^https://(?:t\\.me|telegram\\.me)/(" + handlePattern + ")/?$", "i"));

  return direct ? direct[1] : shortLink ? shortLink[1] : fullLink ? fullLink[1] : "";
}

function isTelegramUserAvailable_(handle) {
  const response = UrlFetchApp.fetch("https://t.me/" + encodeURIComponent(handle), {
    followRedirects: true,
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    return false;
  }

  const title = response.getContentText().match(/<title>(.*?)<\/title>/i);
  return Boolean(title && new RegExp("^Telegram: View @" + escapeRegExp_(handle) + "$", "i").test(title[1]));
}

function escapeRegExp_(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
