// 請將此腳本貼到 Google Apps Script (https://script.google.com)
// 部署為「網頁應用程式」：執行身分選「我」，誰可以存取選「所有人」

const SECRET = 'change-me-to-your-secret'; // 請改成你自己的密碼（需與 App 內的金鑰一致）
const FILE_NAME = 'jizhang_backup.json';

function doGet() {
  return jsonResponse({ ok: true, status: 'ready' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (SECRET && body.secret !== SECRET) {
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }
    const action = body.action;
    if (action === 'read') {
      const file = findFile_();
      if (!file) return jsonResponse({ ok: true, exists: false, data: null });
      const content = file.getBlob().getDataAsString('UTF-8');
      return jsonResponse({ ok: true, exists: true, data: content ? JSON.parse(content) : null });
    }
    if (action === 'write') {
      const payload = JSON.stringify(body.data || {});
      let file = findFile_();
      if (file) {
        file.setContent(payload);
      } else {
        file = DriveApp.createFile(FILE_NAME, payload, 'application/json');
      }
      return jsonResponse({ ok: true, fileId: file.getId() });
    }
    return jsonResponse({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function findFile_() {
  const files = DriveApp.getFilesByName(FILE_NAME);
  return files.hasNext() ? files.next() : null;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
