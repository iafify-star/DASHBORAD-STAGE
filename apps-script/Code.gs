/**
 * CAIID01 Dashboard — مخزن الداتا (Google Apps Script)
 * السكريبت بتاع Minutes Central بيبعت الأرقام هنا (doPost)، والموقع بيقراها من هنا (doGet).
 * الداتا بتتحفظ في ملف JSON في Google Drive بتاعك، ومحدش يقدر يقراها أو يكتبها من غير المفتاح السري.
 *
 * أول مرة: شغّل الدالة setup() مرة واحدة من فوق (Run) — هتطلعلك المفتاح السري في Execution log.
 */
const FILE_NAME = 'caiid01-dashboard-data.json';

function setup() {
  let k = PropertiesService.getScriptProperties().getProperty('KEY');
  if (!k) {
    k = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
    PropertiesService.getScriptProperties().setProperty('KEY', k);
  }
  file_();
  Logger.log('المفتاح السري (KEY) = ' + k);
}

function key_() {
  return PropertiesService.getScriptProperties().getProperty('KEY');
}

function file_() {
  const it = DriveApp.getFilesByName(FILE_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFile(FILE_NAME, '{}', 'application/json');
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (!key_() || (e.parameter.key || '') !== key_()) return out_({ ok: false, error: 'bad key' });
  return ContentService.createTextOutput(file_().getBlob().getDataAsString()).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad json' }); }
  if (!key_() || body.key !== key_()) return out_({ ok: false, error: 'bad key' });
  const data = body.data || {};
  data.updatedAt = Utilities.formatDate(new Date(), 'Africa/Cairo', 'dd/MM/yyyy HH:mm');
  file_().setContent(JSON.stringify(data));
  return out_({ ok: true, updatedAt: data.updatedAt });
}
