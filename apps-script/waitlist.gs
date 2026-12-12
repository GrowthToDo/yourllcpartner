// Adds website sign-ups to the "Waitlist" tab.
// Lives in the sheet: Extensions > Apps Script. Deploy > New deployment > Web app,
// Execute as: Me, Who has access: Anyone. Put the /exec URL in public/index.html (WAITLIST_URL).
function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim().toLowerCase();
  if (p.website) return reply(true); // hidden field, only bots fill it
  if (email.length > 254 || !/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) return reply(false);

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Waitlist');
    if (sheet.getLastRow() === 0) sheet.appendRow(['Signed up', 'Email', 'Where on the page']);
    var known = sheet.getRange(1, 2, sheet.getLastRow(), 1).getValues()
      .some(function (row) { return row[0] === email; });
    var source = p.source === 'bottom' ? 'bottom' : 'top';
    if (!known) sheet.appendRow([new Date(), email, source]);
  } finally {
    lock.releaseLock();
  }
  return reply(true);
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
