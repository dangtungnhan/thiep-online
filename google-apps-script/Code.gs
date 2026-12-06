/**
 * Backend Google Apps Script, gắn vào Google Sheets của chính bạn.
 * 1. Dán mã vào Apps Script. 2. Chạy setup() một lần và cấp quyền.
 * 3. Deploy > New deployment > Web app > Execute as Me > Anyone.
 * 4. Dán URL /exec vào guestbook.gasWebAppUrl trong js/config.js.
 * Không cần công khai bảng tính. API chỉ trả lời chúc đã đánh dấu Hiển thị.
 */
var SETTINGS = {
  SPREADSHEET_ID: "", // Để trống nếu mở Apps Script từ chính Google Sheets rồi chạy setup().
  SHEET_NAME: "LoiChuc",
  AUTO_APPROVE: false, // false: bạn duyệt lời chúc bằng checkbox; RSVP vẫn được lưu ngay.
  MAX_PUBLIC_WISHES: 200,
  MAX_SCAN_ROWS: 2000,
  TIMEZONE: "Asia/Ho_Chi_Minh"
};
var HEADERS = ["Thời gian", "Tên người gửi", "Xác nhận tham dự", "Số người", "Lời chúc", "Hiển thị"];

function setup() {
  var ss = SETTINGS.SPREADSHEET_ID ? SpreadsheetApp.openById(SETTINGS.SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Hãy mở Apps Script từ Google Sheets hoặc điền SPREADSHEET_ID.");
  PropertiesService.getScriptProperties().setProperty("SPREADSHEET_ID", ss.getId());
  ss.setSpreadsheetTimeZone(SETTINGS.TIMEZONE);
  var sheet = ss.getSheetByName(SETTINGS.SHEET_NAME) || ss.insertSheet(SETTINGS.SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1); sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#e9eddf");
    sheet.setColumnWidth(1, 160); sheet.setColumnWidth(2, 190); sheet.setColumnWidth(3, 230); sheet.setColumnWidth(5, 380);
  } else {
    var actual = sheet.getRange(1, 1, 1, 6).getValues()[0];
    if (actual.join("|") !== HEADERS.join("|")) throw new Error("Tab LoiChuc đang có cột khác. Hãy dùng tab mới với đúng 6 cột để tránh ghi sai dữ liệu.");
  }
  return "Sẵn sàng. Hãy triển khai Web app và dùng URL /exec.";
}
function getSheet_() {
  var id = SETTINGS.SPREADSHEET_ID || PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Chưa chạy setup().");
  var sheet = SpreadsheetApp.openById(id).getSheetByName(SETTINGS.SHEET_NAME);
  if (!sheet) throw new Error("Không tìm thấy tab LoiChuc.");
  return sheet;
}
function json_(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }
function cleanText_(value, maxLength, required) {
  if (typeof value !== "string") { if (required) throw new Error("Thiếu nội dung bắt buộc."); return ""; }
  var text = value.replace(/<[^>]*>/g, "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
  if ((required && !text) || text.length > maxLength) throw new Error("Nội dung trống hoặc vượt độ dài cho phép.");
  return text;
}
function sheetText_(text) { return /^[=+\-@\t\r]/.test(text) ? "'" + text : text; }
function doGet(e) {
  try {
    var action = e && e.parameter && e.parameter.action || "list";
    if (action !== "list") return json_({ ok: false, error: "Yêu cầu không hợp lệ." });
    var sheet = getSheet_(), last = sheet.getLastRow();
    if (last < 2) return json_({ ok: true, wishes: [] });
    var start = Math.max(2, last - SETTINGS.MAX_SCAN_ROWS + 1), rows = sheet.getRange(start, 1, last - start + 1, 6).getValues(), wishes = [];
    for (var i = rows.length - 1; i >= 0 && wishes.length < SETTINGS.MAX_PUBLIC_WISHES; i--) {
      var row = rows[i]; if (row[5] !== true) continue;
      var date = row[0] instanceof Date ? row[0] : new Date(row[0]);
      wishes.push({ id: "row-" + (start + i), time: isNaN(date.getTime()) ? "" : date.toISOString(), name: String(row[1]), attendance: String(row[2]), count: Number(row[3]) || 0, message: String(row[4]) });
    }
    return json_({ ok: true, wishes: wishes });
  } catch (error) { console.error(error); return json_({ ok: false, error: "Chưa đọc được lời chúc. Vui lòng thử lại sau." }); }
}
function doPost(e) {
  var lock;
  try {
    if (!e || !e.postData || !e.postData.contents || e.postData.contents.length > 12000) throw new Error("Dữ liệu không hợp lệ.");
    var data = JSON.parse(e.postData.contents);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Dữ liệu không hợp lệ.");
    if (data.website) throw new Error("Yêu cầu không hợp lệ.");
    var name = cleanText_(data.name, 80, true), message = cleanText_(data.message, 1200, true), attendance = cleanText_(data.attendance, 120, false);
    var count = Number(data.count); if (!Number.isInteger(count) || count < 0 || count > 5) throw new Error("Số người không hợp lệ.");
    var requestId = String(data.requestId || ""); if (!/^[a-zA-Z0-9_-]{12,100}$/.test(requestId)) throw new Error("Mã yêu cầu không hợp lệ.");
    lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return json_({ ok: false, error: "Đang có nhiều lời chúc. Bạn vui lòng thử lại sau." });
    var sheet = getSheet_(), last = sheet.getLastRow(), start = Math.max(2, last - SETTINGS.MAX_SCAN_ROWS + 1);
    // ID được giữ trong GHI CHÚ ô thời gian để bảng vẫn có đúng 6 cột.
    if (last >= 2) {
      var notes = sheet.getRange(start, 1, last - start + 1, 1).getNotes();
      for (var i = 0; i < notes.length; i++) if (notes[i][0] === "request:" + requestId) {
        var visible = sheet.getRange(start + i, 6).getValue() === true;
        return json_({ ok: true, duplicate: true, pending: !visible });
      }
    }
    var row = last + 1;
    sheet.getRange(row, 1, 1, 6).setValues([[new Date(), sheetText_(name), sheetText_(attendance), count, sheetText_(message), SETTINGS.AUTO_APPROVE]]);
    sheet.getRange(row, 1).setNumberFormat("dd/MM/yyyy HH:mm:ss").setNote("request:" + requestId);
    sheet.getRange(row, 6).insertCheckboxes().setValue(SETTINGS.AUTO_APPROVE);
    SpreadsheetApp.flush();
    return json_({ ok: true, pending: !SETTINGS.AUTO_APPROVE });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: "Chưa lưu được lời chúc. Kiểm tra nội dung hoặc thử lại sau." });
  } finally { if (lock && lock.hasLock()) lock.releaseLock(); }
}
