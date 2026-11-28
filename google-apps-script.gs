function doPost(request) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(request.postData.contents);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Sana", "Ism", "Telefon / Telegram", "Maqsad"]);
  }

  sheet.appendRow([
    new Date(),
    data.name || "",
    data.contact || "",
    data.purpose || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
