/**
 * ЗЕРНО 7 — приёмник заявок с сайта tz-02-kofeynya-zerno7.
 *
 * Принимает POST с JSON-телом (форма отправляет text/plain, чтобы не было preflight),
 * проверяет поля, дописывает строку в лист «leads» таблицы «Zerno7 — Leads»
 * и возвращает {"ok": true} либо {"ok": false, "error": "…"}.
 *
 * Повторная заявка с тем же request_id не создаёт вторую строку: приёмник
 * возвращает {"ok": false, "error": "…", "duplicate": true} (раздел 6.2, И-05).
 * created_at и status = new ставит только этот скрипт.
 *
 * Развёртывание: Extensions → Apps Script → Deploy → New deployment →
 * Web app, Execute as: Me, Who has access: Anyone. Затем скопировать
 * адрес .../exec в js/form.js (переменная ENDPOINT).
 */

var SHEET_NAME = 'leads';
var SPREADSHEET_ID = ''; // пусто — таблица, к которой привязан скрипт; можно вписать ID явно

var HEADERS = [
  'request_id', 'created_at', 'name', 'phone', 'email',
  'course', 'start_month',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content',
  'status'
];

var COURSES = ['barista_basic', 'latte_art', 'alternative', 'corporate'];
var MONTHS = ['dec_2026', 'jan_2027', 'feb_2027'];
var STATUSES = ['new', 'contacted', 'prepaid', 'paid', 'lost'];

var MAX_LEN = 200;
var PHONE_RE = /^\+7\d{10}$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var REQUEST_RE = /^REQ-[0-9a-fA-F-]{36}$/;

function doPost(e) {
  try {
    var data = parseBody_(e);
    if (!data) return json_({ ok: false, error: 'Пустое или некорректное тело запроса.' });

    var checked = validate_(data);
    if (checked.error) return json_({ ok: false, error: checked.error });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = getSheet_();
      var existing = findRow_(sheet, checked.value.request_id);
      if (existing > 0) {
        // Раздел 6.2 и испытание И-05: вторую строку не пишем и отвечаем ошибкой,
        // чтобы повторная отправка была видна проверяющему.
        return json_({ ok: false, error: 'Заявка с таким request_id уже записана.', duplicate: true });
      }
      sheet.appendRow([
        checked.value.request_id,
        new Date(),
        checked.value.name,
        "'" + formatPhone_(checked.value.phone),
        checked.value.email,
        checked.value.course,
        checked.value.start_month,
        checked.value.utm_source,
        checked.value.utm_medium,
        checked.value.utm_campaign,
        checked.value.utm_content,
        'new'
      ]);
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: 'Сервер не смог сохранить заявку: ' + error.message });
  }
}

/** Проверка доступности приёмника из браузера. */
function doGet() {
  return json_({ ok: true, service: 'zerno7-leads', statuses: STATUSES });
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return null;
  var text = e.postData.contents;
  try {
    var parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (error) {
    return null;
  }
}

function validate_(data) {
  var requestId = str_(data.request_id);
  var name = str_(data.name);
  var phone = normalizePhone_(str_(data.phone));
  var email = str_(data.email);
  var course = str_(data.course);
  var month = str_(data.start_month);

  if (!requestId) return { error: 'Не передан request_id.' };
  if (!REQUEST_RE.test(requestId)) return { error: 'request_id должен иметь вид REQ- и UUID.' };
  if (requestId.length > MAX_LEN) return { error: 'request_id длиннее 200 символов.' };

  if (name.length < 2 || name.length > 60) return { error: 'Имя должно быть от 2 до 60 символов.' };
  if (!phone) return { error: 'Телефон должен быть в формате +7 и 10 цифр.' };
  if (email && !EMAIL_RE.test(email)) return { error: 'Проверьте формат e-mail.' };
  if (email.length > MAX_LEN) return { error: 'E-mail длиннее 200 символов.' };
  if (COURSES.indexOf(course) === -1) return { error: 'Неизвестный курс.' };
  if (MONTHS.indexOf(month) === -1) return { error: 'Неизвестный месяц старта.' };

  var utm = {
    utm_source: str_(data.utm_source) || 'direct',
    utm_medium: str_(data.utm_medium) || 'none',
    utm_campaign: str_(data.utm_campaign) || 'not_set',
    utm_content: str_(data.utm_content) || 'not_set'
  };
  var keys = Object.keys(utm);
  for (var i = 0; i < keys.length; i++) {
    if (utm[keys[i]].length > MAX_LEN) return { error: 'Метка ' + keys[i] + ' длиннее 200 символов.' };
  }

  // status из браузера игнорируется: приёмник всегда ставит new.
  return {
    value: {
      request_id: requestId,
      name: name,
      phone: phone,
      email: email,
      course: course,
      start_month: month,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      utm_content: utm.utm_content
    }
  };
}

function str_(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

/** +7 900 000-00-00, 8 900 000-00-00 и 9000000000 → +79000000000. */
function normalizePhone_(value) {
  var digits = value.replace(/[^\d]/g, '');
  if (digits.length === 11 && (digits.charAt(0) === '7' || digits.charAt(0) === '8')) {
    digits = '7' + digits.slice(1);
  } else if (digits.length === 10) {
    digits = '7' + digits;
  } else {
    return '';
  }
  var normalized = '+' + digits;
  return PHONE_RE.test(normalized) ? normalized : '';
}

/**
 * Для листа: «+7 900 207-07-77».
 */
function formatPhone_(normalized) {
  var digits = normalized.slice(2);
  return '+7 ' + digits.slice(0, 3) + ' ' + digits.slice(3, 6) + '-' + digits.slice(6, 8) + '-' + digits.slice(8, 10);
}

function getSheet_() {
  var book = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  }
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  return sheet;
}

function findRow_(sheet, requestId) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === requestId) return i + 2;
  }
  return 0;
}

function json_(object) {
  return ContentService
    .createTextOutput(JSON.stringify(object))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------
 * Однократная настройка таблицы: заголовки, форматы, выпадающий
 * список статусов, подсветка пустых обязательных ячеек и дублей.
 * Запускается вручную из редактора Apps Script.
 * ------------------------------------------------------------------ */
function setup() {
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.getRange('B2:B').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  // Телефон храним строкой, иначе Sheets съедает «+» в начале.
  sheet.getRange('D2:D').setNumberFormat('@');

  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange('L2:L').setDataValidation(statusRule);

  var courseRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(COURSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange('F2:F').setDataValidation(courseRule);

  var monthRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(MONTHS, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange('G2:G').setDataValidation(monthRule);

  var book = sheet.getParent();
  var rules = [];
  // Пустые обязательные значения: request_id, created_at, name, phone, course, start_month, utm_*, status.
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A2<>"",OR($B2="",$C2="",$D2="",$F2="",$G2="",$L2="")))')
    .setBackground('#FDE7E0')
    .setRanges([sheet.getRange('A2:L')])
    .build());
  // Повторяющийся request_id.
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A2<>"",COUNTIF($A:$A,$A2)>1)')
    .setBackground('#FFF2B8')
    .setRanges([sheet.getRange('A2:A')])
    .build());
  book.setConditionalFormatRules(rules);
}
