function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = e.parameter || {};

    if (!data.name || !data.contact || !data.purpose) {
      throw new Error("Ism, aloqa ma'lumoti va maqsad kiritilishi shart.");
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Sana", "Ism", "Telefon / Telegram", "Maqsad"]);
    }

    sheet.appendRow([
      new Date(),
      data.name,
      data.contact,
      data.purpose
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
