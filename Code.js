/**
 * ═══════════════════════════════════════════════════════════
 *  РАО — Google Apps Script Backend
 *  Версия: 1.0  |  Автор: Antigravity
 * ═══════════════════════════════════════════════════════════
 *
 *  УСТАНОВКА:
 *  1. В Google Таблице: Расширения → Apps Script.
 *  2. Удалите стандартный код, вставьте этот файл.
 *  3. Сохраните (Ctrl+S).
 *  4. Запустите функцию initSheets() один раз вручную для
 *     создания необходимых листов.
 *  5. Нажмите «Новое развёртывание» → Веб-приложение:
 *       Запуск от имени: Вы
 *       Доступ: Все
 *  6. Скопируйте полученный URL и вставьте в настройки приложения.
 * ═══════════════════════════════════════════════════════════
 *
 *  СТРУКТУРА ТАБЛИЦЫ:
 *  Лист «Сотрудники» — A: ID, B: ФИО
 *  Лист «Журнал»     — логи всех операций
 * ═══════════════════════════════════════════════════════════
 */

// Имена листов
var SHEET_EMPLOYEES = 'Сотрудники';
var SHEET_LOG       = 'Журнал';
var BP_SPREADSHEET_ID = '1-Ec83kDyLZvZ_l7zNyu3VrH-XSutfa0oI4FJ16bZY5Y';

// ─────────────────────────────────────────
//  GET — Авторизация и чтение данных
// ─────────────────────────────────────────
function doGet(e) {
  try {
    var action = e && e.parameter ? e.parameter.action : '';

    // Без action — отдаём само приложение (запасной хостинг вместо GitHub Pages)
    if (!action) {
      return HtmlService.createHtmlOutputFromFile('WebApp')
        .setTitle('РАО — Рабочие Операции')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }

    if (action === 'login') {
      return handleLogin(e.parameter.id);
    }

    if (action === 'getPlanPercent') {
      return handleGetPlanPercent(e.parameter.id);
    }

    if (action === 'getMissingTasks') {
      return handleGetMissingTasks(e.parameter.id);
    }

    if (action === 'getRazborTasks') {
      return handleGetRazborTasks(e.parameter.id);
    }

    if (action === 'getBpTasks') {
      return handleGetBpTasks();
    }

    if (action === 'getFbsActTask') {
      return handleGetFbsActTask(e.parameter.id);
    }

    if (action === 'getVozvTasks') {
      return handleGetVozvTasks(e.parameter.id);
    }

    if (action === 'getFbsActHistory') {
      return handleGetFbsActHistory(e.parameter.id);
    }

    if (action === 'getFbsVycherkTask') {
      return handleGetFbsVycherkTask(e.parameter.id);
    }

    return jsonOk({ success: false, error: 'Неизвестный action: ' + action });
  } catch (err) {
    return jsonOk({ success: false, error: err.toString() });
  }
}

// ─────────────────────────────────────────
//  POST — Запись данных
// ─────────────────────────────────────────
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    if (data.action === 'logWork') {
      return handleLogWork(data);
    }

    if (data.action === 'logMissingResult') {
      return handleLogMissingResult(data);
    }

    if (data.action === 'logBezShkResult') {
      return handleLogBezShkResult(data);
    }

    if (data.action === 'logBpResult') {
      return handleLogBpResult(data);
    }

    if (data.action === 'lockBpZone') {
      return handleLockBpZone(data);
    }

    if (data.action === 'unlockBpZone') {
      return handleUnlockBpZone(data);
    }

    if (data.action === 'logFbsActResult') {
      return handleLogFbsActResult(data);
    }

    if (data.action === 'releaseFbsAct') {
      return handleReleaseFbsAct(data);
    }

    if (data.action === 'logVozvResult') {
      return handleLogVozvResult(data);
    }

    if (data.action === 'logFbsActRecheck') {
      return handleLogFbsActRecheck(data);
    }

    if (data.action === 'logFbsActBulk') {
      return handleLogFbsActBulk(data);
    }

    if (data.action === 'skipFbsAct') {
      return handleSkipFbsAct(data);
    }

    if (data.action === 'skipFbsActPos') {
      return handleSkipFbsActPos(data);
    }

    if (data.action === 'logFbsVycherkResult') {
      return handleLogFbsVycherkResult(data);
    }

    if (data.action === 'releaseFbsVycherk') {
      return handleReleaseFbsVycherk(data);
    }

    return jsonOk({ success: false, error: 'Неизвестный action: ' + data.action });
  } catch (err) {
    return jsonOk({ success: false, error: err.toString() });
  }
}

// ─────────────────────────────────────────
//  Проверка ID сотрудника
// ─────────────────────────────────────────
function handleLogin(employeeId) {
  if (!employeeId) {
    return jsonOk({ success: false, error: 'ID не указан' });
  }

  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_EMPLOYEES);

  if (!sheet) {
    return jsonOk({ success: false, error: 'Лист «' + SHEET_EMPLOYEES + '» не найден. Запустите initSheets().' });
  }

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return jsonOk({ success: false, error: 'Список сотрудников пуст' });
  }

  var rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  var idStr = String(employeeId).trim();

  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === idStr) {
      return jsonOk({
        success: true,
        employee: {
          id:   rows[i][0],
          name: rows[i][1],
          role: 'staff'
        }
      });
    }
  }

  // Не сотрудник — ищем в «Помощниках» (видят только «Поиск вычерков (возвраты)»)
  var helper = vozvFindHelper(ss, idStr);
  if (helper) {
    return jsonOk({ success: true, employee: { id: helper.id, name: helper.name, role: 'helper' } });
  }

  return jsonOk({ success: false, error: 'Сотрудник с ID «' + employeeId + '» не найден' });
}

// ─────────────────────────────────────────
//  Запись в журнал операций
// ─────────────────────────────────────────
function handleLogWork(data) {
  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  var logSheet = ss.getSheetByName(SHEET_LOG);

  if (!logSheet) {
    logSheet = createLogSheet(ss);
  }

  logSheet.appendRow([
    new Date(),                        // A: Дата/Время
    data.employeeId   || '',           // B: ID
    data.employeeName || '',           // C: ФИО
    data.workType     || '',           // D: Тип работы
    data.status       || '',           // E: Статус
    JSON.stringify(data.details || {}) // F: Доп. данные
  ]);

  return jsonOk({ success: true });
}

// ─────────────────────────────────────────
//  Инициализация структуры таблицы
//  (запускать вручную один раз)
// ─────────────────────────────────────────
function initSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // ── Лист сотрудников ──────────────────
  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  if (!empSheet) {
    empSheet = ss.insertSheet(SHEET_EMPLOYEES);
    var empHeader = empSheet.getRange(1, 1, 1, 2);
    empSheet.appendRow(['ID', 'ФИО']);
    empHeader.setFontWeight('bold')
             .setBackground('#1a1a2e')
             .setFontColor('#ffffff')
             .setFontSize(11);
    empSheet.setFrozenRows(1);
    empSheet.setColumnWidth(1, 100);
    empSheet.setColumnWidth(2, 250);

    // Пример сотрудника — удалите или замените
    empSheet.appendRow(['1001', 'Иванов Иван Иванович']);
    empSheet.appendRow(['1002', 'Петрова Анна Сергеевна']);

    Logger.log('✓ Лист «' + SHEET_EMPLOYEES + '» создан.');
  } else {
    Logger.log('— Лист «' + SHEET_EMPLOYEES + '» уже существует.');
  }

  // ── Лист журнала ─────────────────────
  createLogSheet(ss);
  setup30MinTrigger();

  Logger.log('✓ Инициализация завершена.');
  SpreadsheetApp.getUi().alert(
    'Инициализация завершена!\n\n' +
    'Добавьте сотрудников в лист «' + SHEET_EMPLOYEES + '»:\n' +
    'Колонка A — ID сотрудника\n' +
    'Колонка B — ФИО сотрудника'
  );
}

// ─────────────────────────────────────────
//  Вспомогательные функции
// ─────────────────────────────────────────
function createLogSheet(ss) {
  var logSheet = ss.getSheetByName(SHEET_LOG);
  if (!logSheet) {
    logSheet = ss.insertSheet(SHEET_LOG);
    var headers = ['Дата/Время', 'ID', 'ФИО', 'Тип работы', 'Статус', 'Детали'];
    logSheet.appendRow(headers);
    var hRange = logSheet.getRange(1, 1, 1, headers.length);
    hRange.setFontWeight('bold')
          .setBackground('#0d2137')
          .setFontColor('#ffffff')
          .setFontSize(11);
    logSheet.setFrozenRows(1);
    logSheet.setColumnWidth(1, 160);
    logSheet.setColumnWidth(2, 80);
    logSheet.setColumnWidth(3, 200);
    logSheet.setColumnWidth(4, 160);
    logSheet.setColumnWidth(5, 120);
    logSheet.setColumnWidth(6, 300);
    Logger.log('✓ Лист «' + SHEET_LOG + '» создан.');
  }
  return logSheet;
}

function jsonOk(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─────────────────────────────────────────
//  Получение % выполнения плана
// ─────────────────────────────────────────
/**
 * Вспомогательная функция приведения любой даты/строки к дд.мм.гггг
 */
function parseToDateStr(val, tz) {
  if (!val) return '';
  if (val instanceof Date) {
    var year  = val.getFullYear();
    var month = String(val.getMonth() + 1);
    if (month.length < 2) month = '0' + month;
    var day   = String(val.getDate());
    if (day.length < 2) day = '0' + day;
    return day + '.' + month + '.' + year;
  }
  var s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    var parts = s.split('T')[0].split('-');
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  }
  if (/^\d{2}\.\d{2}\.\d{4}/.test(s)) {
    return s.substring(0, 10);
  }
  try {
    var d = new Date(s);
    if (!isNaN(d.getTime())) {
      var year  = d.getFullYear();
      var month = String(d.getMonth() + 1);
      if (month.length < 2) month = '0' + month;
      var day   = String(d.getDate());
      if (day.length < 2) day = '0' + day;
      return day + '.' + month + '.' + year;
    }
  } catch(e) {}
  return s;
}

var SHEET_EXTRA_WORK_PFX = 'Доп работы - ';

/**
 * Автоматическое создание/получение листа «Доп работы - [Месяц]»
 * Колонки: Дата (A), ФИО Сотрудника (B), Чем занимался (C), Сколько часов (D)
 */
function getOrCreateExtraWorkSheet(ss, monthName) {
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!monthName) monthName = MONTHS_RU[new Date().getMonth()];

  var sheetName = SHEET_EXTRA_WORK_PFX + monthName;
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    var headers = ['Дата', 'ФИО Сотрудника', 'Чем занимался', 'Сколько часов'];
    sheet.appendRow(headers);
    var hRange = sheet.getRange(1, 1, 1, headers.length);
    hRange.setFontWeight('bold')
          .setBackground('#0d2137')
          .setFontColor('#ffffff')
          .setFontSize(10);
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 120);
    sheet.setColumnWidth(2, 240);
    sheet.setColumnWidth(3, 300);
    sheet.setColumnWidth(4, 140);
    Logger.log('✓ Автоматически создан лист «' + sheetName + '»');
  }
  return sheet;
}

/**
 * GET: getPlanPercent
 * Рассчитывает и возвращает процент выполнения за СЕГОДНЯ (или за последний рабочий день)
 */
function handleGetPlanPercent(employeeId) {
  if (!employeeId) {
    return jsonOk({ success: false, error: 'ID не указан' });
  }

  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  if (!empSheet) return jsonOk({ success: true, percent: 0 });

  var empLastRow = empSheet.getLastRow();
  if (empLastRow < 2) return jsonOk({ success: true, percent: 0 });

  var empData      = empSheet.getRange(2, 1, empLastRow - 1, 2).getValues();
  var employeeName = null;
  for (var i = 0; i < empData.length; i++) {
    if (String(empData[i][0]).trim() === String(employeeId).trim()) {
      employeeName = String(empData[i][1]).trim();
      break;
    }
  }
  if (!employeeName) return jsonOk({ success: true, percent: 0 });

  var tz          = Session.getScriptTimeZone();
  var todayStr    = Utilities.formatDate(new Date(), tz, 'dd.MM.yyyy');
  var logSheet    = getOrCreateMissingLogSheet(ss);
  var logLastRow  = logSheet.getLastRow();

  var currentMonthName = MONTHS_RU[new Date().getMonth()];
  var extraSheet       = getOrCreateExtraWorkSheet(ss, currentMonthName);
  var extraWorkRows    = (extraSheet && extraSheet.getLastRow() >= 2)
    ? extraSheet.getRange(2, 1, extraSheet.getLastRow() - 1, extraSheet.getLastColumn()).getValues()
    : [];

  var logRows = (logLastRow >= 2)
    ? logSheet.getRange(2, 1, logLastRow - 1, logSheet.getLastColumn()).getValues()
    : [];

  var logHeaderMap   = buildHeaderMap(logSheet);
  var extraHeaderMap = buildHeaderMap(extraSheet);

  var percent = calculateEmployeeDailyPercent(employeeName, todayStr, logRows, extraWorkRows, logHeaderMap, extraHeaderMap);

  // Если за сегодня ещё нет записей — берём процент за самый свежий рабочий день
  if (percent === 0 && logRows.length > 0) {
    var empLower = employeeName.toLowerCase().trim();
    for (var i = logRows.length - 1; i >= 0; i--) {
      var rowEmp = String(logRows[i][2] || '').toLowerCase().trim();
      if (rowEmp === empLower && logRows[i][0]) {
        var latestDateStr = parseToDateStr(logRows[i][0], tz);
        var latestPercent = calculateEmployeeDailyPercent(employeeName, latestDateStr, logRows, extraWorkRows, logHeaderMap, extraHeaderMap);
        if (latestPercent > 0) {
          percent = latestPercent;
          break;
        }
      }
    }
  }

  return jsonOk({ success: true, percent: percent });
}

function buildHeaderMap(sheet) {
  var map = {};
  if (!sheet || sheet.getLastRow() < 1) return map;
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  for (var i = 0; i < headers.length; i++) {
    var h = String(headers[i] || '').toLowerCase().trim();
    if (h) map[h] = i;
  }
  return map;
}

/**
 * Расчёт дневной производительности сотрудника за конкретную дату:
 * - Поиск Миссинга: по СУММЕ найденного, 100% = MISSING_NORM_SUM (37 млн сум) за день
 *     Пропуски: без штрафа до 25% нормы (9.25 млн сум пропущенного за день),
 *     всё, что сверху, вычитается из суммы найденного.
 * - Поиск БП: 0.79% за каждый проверенный СКУ (после проверки всех ячеек)
 * - Обработка БезШК: 100% = BEZSHK_NORM (150) уникальных ШК за день
 * - Доп работы: 9.09% за каждый ЧАС работы
 */
var MISSING_NORM_SUM   = 37000000; // сум найденного = 100%
var BEZSHK_NORM        = 150;      // уникальных ШК = 100%
var MISSING_SKIP_LIMIT = 0.25;     // пропуски без штрафа: 25% от нормы (по сумме)
var MISSING_SKIP_TEXT  = 'Пропуск';
var NEW_NORMS_FROM     = '2026-12-01'; // новые нормы (сумма 37 млн, БезШК 150, пропуски) — с этой даты; до неё старая логика

/** dd.MM.yyyy → yyyy-MM-dd (для сравнения дат строкой) */
function normsDateKey(dStr) {
  var m = String(dStr || '').match(/(\d{2})\.(\d{2})\.(\d{4})/);
  return m ? (m[3] + '-' + m[2] + '-' + m[1]) : '';
}
function calculateEmployeeDailyPercent(employeeName, targetDateStr, logRows, extraWorkRows, logHeaderMap, extraHeaderMap) {
  if (!employeeName || !targetDateStr) return 0;

  var empLower = employeeName.toLowerCase().trim();
  var totalPercent = 0;
  var bezshkUniqueBarcodes = {};
  var bpUniqueSkus = {};
  var missingFoundSum = 0;
  var missingSkipSum = 0;
  var oldPercent = 0; // старая логика миссинга (до NEW_NORMS_FROM)
  var isNewNorms = normsDateKey(targetDateStr) >= NEW_NORMS_FROM;
  var tz = Session.getScriptTimeZone();

  // 1. Поиск Миссинга, Поиск БП и Обработка БезШК
  if (logRows && logRows.length > 0) {
    for (var i = 0; i < logRows.length; i++) {
      var row = logRows[i];
      if (!row || row.length === 0) continue;

      // Находим колонку ФИО
      var colEmp = (logHeaderMap && logHeaderMap['фио'] !== undefined) ? logHeaderMap['фио'] : 2;
      var rowEmp = String(row[colEmp] !== undefined ? row[colEmp] : (row[2] || '')).toLowerCase().trim();
      if (rowEmp !== empLower) continue;

      // Находим колонку даты
      var colDate = (logHeaderMap && logHeaderMap['дата/время'] !== undefined) ? logHeaderMap['дата/время'] : 0;
      var rowDateStr = parseToDateStr(row[colDate] !== undefined ? row[colDate] : row[0], tz);
      if (rowDateStr !== targetDateStr) continue;

      // Ищем результат в названной колонке или универсально сканируем ячейки строки
      var res = '';
      if (logHeaderMap && logHeaderMap['результат'] !== undefined) {
        res = String(row[logHeaderMap['результат']] || '').trim();
      }
      if (!res) {
        for (var c = 0; c < row.length; c++) {
          var valStr = String(row[c] || '').trim();
          if (valStr === 'Найдено' || valStr === 'Найдено + ошибка' || valStr === 'Не найдено + ошибка' || valStr === 'Обработка БезШК' || valStr === MISSING_SKIP_TEXT) {
            res = valStr;
            break;
          }
        }
      }

      var workType = '';
      if (logHeaderMap && logHeaderMap['тип работы'] !== undefined) {
        workType = String(row[logHeaderMap['тип работы']] || '').trim();
      } else {
        workType = String(row[row.length - 1] || '').trim();
      }

      var barcode = '';
      if (logHeaderMap && logHeaderMap['шк'] !== undefined) {
        barcode = String(row[logHeaderMap['шк']] || '').trim();
      } else {
        barcode = String(row[3] || '').trim();
      }

      var col7Val = String(row[7] || '').trim();

      if (workType === 'Поиск БП' || col7Val === 'Поиск БП' || res === 'Поиск БП') {
        var key = barcode || ('bp_idx_' + i);
        bpUniqueSkus[key] = true;
      } else if (!isNewNorms && res === 'Найдено') {
        oldPercent += 4.16;
      } else if (!isNewNorms && (res === 'Найдено + ошибка' || res === 'Не найдено + ошибка')) {
        oldPercent += 8.32;
      } else if (res === 'Найдено' || res === 'Найдено + ошибка') {
        var colSum = (logHeaderMap && logHeaderMap['сумма найденно'] !== undefined) ? logHeaderMap['сумма найденно'] : 14;
        missingFoundSum += parseFloat(String(row[colSum] || '').replace(/\s+/g, '').replace(',', '.')) || 0;
      } else if (res === MISSING_SKIP_TEXT) {
        missingSkipSum += missingRowSum(row, logHeaderMap);
      } else if (res === 'Не найдено + ошибка' || res === 'Не найдено') {
        // по новой норме не начисляется
      } else if (workType === 'Обработка БезШК' || res === 'MISSING/SHORTAGE' || res === 'Излишек' || res === 'MISSING / БРАК' || res === 'КОМПЕНСИРОВАН') {
        if (barcode) {
          bezshkUniqueBarcodes[barcode] = true;
        }
      }
    }
  }

  var uniqueBpCount = Object.keys(bpUniqueSkus).length;
  totalPercent += (uniqueBpCount * 0.79);

  var uniqueBezshkCount = Object.keys(bezshkUniqueBarcodes).length;
  if (isNewNorms) {
    totalPercent += (uniqueBezshkCount * 100 / BEZSHK_NORM);
    var skipPenalty = Math.max(0, missingSkipSum - MISSING_NORM_SUM * MISSING_SKIP_LIMIT);
    totalPercent += (Math.max(0, missingFoundSum - skipPenalty) * 100 / MISSING_NORM_SUM);
  } else {
    totalPercent += (uniqueBezshkCount * 0.66);
    totalPercent += oldPercent;
  }

  // 2. Доп работы (каждый час = 9.09%)
  if (extraWorkRows && extraWorkRows.length > 0) {
    for (var j = 0; j < extraWorkRows.length; j++) {
      var exRow = extraWorkRows[j];
      if (!exRow || exRow.length === 0) continue;

      var colExEmp = (extraHeaderMap && extraHeaderMap['фио сотрудника'] !== undefined) ? extraHeaderMap['фио сотрудника'] : ((extraHeaderMap && extraHeaderMap['фио'] !== undefined) ? extraHeaderMap['фио'] : 1);
      var colExDate = (extraHeaderMap && extraHeaderMap['дата'] !== undefined) ? extraHeaderMap['дата'] : 0;
      var colExHours = (extraHeaderMap && extraHeaderMap['сколько часов'] !== undefined) ? extraHeaderMap['сколько часов'] : 3;

      var exEmp = String(exRow[colExEmp] !== undefined ? exRow[colExEmp] : (exRow[1] || '')).toLowerCase().trim();
      if (exEmp !== empLower) continue;

      var exDateStr = parseToDateStr(exRow[colExDate] !== undefined ? exRow[colExDate] : exRow[0], tz);
      if (exDateStr !== targetDateStr) continue;

      var rawHours = exRow[colExHours] !== undefined ? exRow[colExHours] : exRow[3];
      var hours = parseFloat(String(rawHours || '').replace(',', '.')) || 0;
      if (hours > 0) {
        totalPercent += (hours * 9.09);
      }
    }
  }

  return Math.round(totalPercent * 100) / 100;
}

/**
 * Ручной запуск обновления сводной таблицы из меню Таблицы
 */
function updateSummarySheetManual() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  updateSummarySheet(ss);
  SpreadsheetApp.getUi().alert('✅ Сводная таблица успешно обновлена!');
}

/**
 * Функция фонового обновления каждые 30 минут
 */
function updateSummarySheetAuto() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  updateSummarySheet(ss);
  try { rebuildVozvSummary(true); } catch (e) { console.error('Сводка вычерков: ' + e); }
}

/**
 * Создание 30-минутного фонового триггера
 */
function setup30MinTrigger() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === 'updateSummarySheetAuto') {
        ScriptApp.deleteTrigger(triggers[i]);
      }
    }

    ScriptApp.newTrigger('updateSummarySheetAuto')
      .timeBased()
      .everyMinutes(30)
      .create();

    if (SpreadsheetApp.getUi()) {
      SpreadsheetApp.getUi().alert('✅ Авто-обновление каждые 30 минут успешно включено!');
    }
  } catch(e) {}
}

/**
 * Автоматическое создание/синхронизация сводного листа «Сводная - [Месяц]»
 */
function getOrCreateSummarySheet(ss, monthName) {
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!monthName) monthName = MONTHS_RU[new Date().getMonth()];

  var sheetName = 'Сводная - ' + monthName;
  var sheet = ss.getSheetByName(sheetName);

  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  var empNames = [];
  if (empSheet && empSheet.getLastRow() >= 2) {
    var rawEmps = empSheet.getRange(2, 2, empSheet.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < rawEmps.length; i++) {
      var name = String(rawEmps[i][0] || '').trim();
      if (name) empNames.push(name);
    }
  }

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);

    var now = new Date();
    var year = now.getFullYear();
    var monthIdx = MONTHS_RU.indexOf(monthName);
    if (monthIdx === -1) monthIdx = now.getMonth();

    var daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    var headers = ['Сотрудник'];

    for (var d = 1; d <= daysInMonth; d++) {
      var dayStr = (d < 10 ? '0' + d : d) + '.' + ((monthIdx + 1) < 10 ? '0' + (monthIdx + 1) : (monthIdx + 1)) + '.' + year;
      headers.push(dayStr);
    }
    headers.push('Итог');

    sheet.appendRow(headers);
    var hRange = sheet.getRange(1, 1, 1, headers.length);
    hRange.setFontWeight('bold')
          .setBackground('#0d2137')
          .setFontColor('#ffffff')
          .setFontSize(10);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(1);
    sheet.setColumnWidth(1, 240);

    for (var e = 0; e < empNames.length; e++) {
      sheet.appendRow([empNames[e]]);
    }
    Logger.log('✓ Автоматически создан сводный лист «' + sheetName + '»');
  } else {
    // Если лист существует — проверяем наличие заголовка «Итог» и дописываем новых сотрудников
    var lastColHeader = String(sheet.getRange(1, sheet.getLastColumn()).getValue() || '').trim().toLowerCase();
    if (lastColHeader.indexOf('итог') === -1 && lastColHeader.indexOf('среднее') === -1) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue('Итог')
           .setFontWeight('bold')
           .setBackground('#0d2137')
           .setFontColor('#ffffff')
           .setFontSize(10);
    }

    var existingLastRow = sheet.getLastRow();
    var existingEmps = {};
    if (existingLastRow >= 2) {
      var raw = sheet.getRange(2, 1, existingLastRow - 1, 1).getValues();
      for (var r = 0; r < raw.length; r++) {
        var n = String(raw[r][0] || '').trim().toLowerCase();
        if (n) existingEmps[n] = true;
      }
    }

    for (var e = 0; e < empNames.length; e++) {
      if (!existingEmps[empNames[e].toLowerCase()]) {
        sheet.appendRow([empNames[e]]);
      }
    }
  }

  return sheet;
}

/**
 * Условное форматирование сводной таблицы
 * - до 50% — красное
 * - от 50% до 99.99% — жёлтое
 * - начиная от 100% — зелёное
 */
function applySummaryConditionalFormatting(sheet) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 2) return;

  var range = sheet.getRange(2, 2, lastRow - 1, lastCol - 1);

  // Правило 1: Зелёное (>= 100%)
  var ruleGreen = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThanOrEqualTo(1)
    .setBackground('#e6f4ea')
    .setFontColor('#137333')
    .setRanges([range])
    .build();

  // Правило 2: Жёлтое (от 50% до 99.99%)
  var ruleYellow = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberBetween(0.5, 0.999999)
    .setBackground('#fef7e0')
    .setFontColor('#b06000')
    .setRanges([range])
    .build();

  // Правило 3: Красное (до 50%)
  var ruleRed = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0.5)
    .setBackground('#fce8e6')
    .setFontColor('#c5221f')
    .setRanges([range])
    .build();

  sheet.setConditionalFormatRules([ruleGreen, ruleYellow, ruleRed]);
}

/**
 * Пересчёт и обновление всех сводных листов «Сводная - [Месяц]»
 */
function updateSummarySheet(ss) {
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();

  var tz = Session.getScriptTimeZone();
  var now = new Date();
  var currentMonthName = MONTHS_RU[now.getMonth()];

  // Автоматически создаем текущий лог, доп работы и текущую сводку за месяц
  getOrCreateMissingLogSheet(ss);
  getOrCreateExtraWorkSheet(ss, currentMonthName);
  getOrCreateSummarySheet(ss, currentMonthName);

  var sheets = ss.getSheets();
  for (var s = 0; s < sheets.length; s++) {
    var sName = sheets[s].getName();
    if (sName.indexOf('Сводная - ') !== 0) continue;

    var monthName = sName.replace('Сводная - ', '').trim();
    var logSheetName   = SHEET_LOG_MISSING_PFX + monthName;
    var extraSheetName = SHEET_EXTRA_WORK_PFX + monthName;

    var logSheet   = ss.getSheetByName(logSheetName);
    var extraSheet = ss.getSheetByName(extraSheetName);

    var logRows = (logSheet && logSheet.getLastRow() >= 2)
      ? logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 16).getValues()
      : [];

    var extraWorkRows = (extraSheet && extraSheet.getLastRow() >= 2)
      ? extraSheet.getRange(2, 1, extraSheet.getLastRow() - 1, 4).getValues()
      : [];

    var summarySheet = sheets[s];

    // Синхронизируем сотрудников и заголовок «Итог»
    getOrCreateSummarySheet(ss, monthName);

    var lastCol = summarySheet.getLastColumn();
    var lastRow = summarySheet.getLastRow();
    if (lastCol < 2 || lastRow < 2) continue;

    var dateHeaders = summarySheet.getRange(1, 2, 1, lastCol - 1).getValues()[0];
    var empDataRows = summarySheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

    var numRows = empDataRows.length;
    var numCols = dateHeaders.length;
    if (numRows === 0 || numCols === 0) continue;

    var outputValues = [];
    var outputBgColors = [];
    var outputFontColors = [];
    var outputFormats = [];

    for (var r = 0; r < numRows; r++) {
      var rowVals = [];
      var rowBgs = [];
      var rowFonts = [];
      var rowFormats = [];
      var empName = String(empDataRows[r][0] || '').trim();

      var dailyPercents = [];

      for (var c = 0; c < numCols; c++) {
        var dVal = String(dateHeaders[c] || '').trim();
        var dValLower = dVal.toLowerCase();

        if (dValLower.indexOf('итог') !== -1 || dValLower.indexOf('среднее') !== -1) {
          // Расчёт среднего значения по всем рабочим дням сотрудника
          if (dailyPercents.length > 0) {
            var sumP = 0;
            for (var p = 0; p < dailyPercents.length; p++) {
              sumP += dailyPercents[p];
            }
            var avgPercent = sumP / dailyPercents.length;
            rowVals.push(avgPercent / 100);
            rowFormats.push('0.00%');

            if (avgPercent >= 100) {
              rowBgs.push('#e6f4ea');   // Мягкий зелёный
              rowFonts.push('#137333');
            } else if (avgPercent >= 50) {
              rowBgs.push('#fef7e0');   // Мягкий жёлтый
              rowFonts.push('#b06000');
            } else {
              rowBgs.push('#fce8e6');   // Мягкий красный
              rowFonts.push('#c5221f');
            }
          } else {
            rowVals.push('');
            rowBgs.push('#ffffff');
            rowFonts.push('#000000');
            rowFormats.push('@');
          }
          continue;
        }

        if (!empName || !dVal) {
          rowVals.push('');
          rowBgs.push('#ffffff');
          rowFonts.push('#000000');
          rowFormats.push('@');
          continue;
        }

        var dateStr = parseToDateStr(dVal, tz);
        var calcPercent = calculateEmployeeDailyPercent(empName, dateStr, logRows, extraWorkRows);

        if (calcPercent > 0) {
          dailyPercents.push(calcPercent);
          var val = calcPercent / 100;
          rowVals.push(val);
          rowFormats.push('0.00%');

          if (calcPercent >= 100) {
            rowBgs.push('#e6f4ea');   // Мягкий зелёный
            rowFonts.push('#137333'); // Тёмно-зелёный текст
          } else if (calcPercent >= 50) {
            rowBgs.push('#fef7e0');   // Мягкий жёлтый
            rowFonts.push('#b06000'); // Тёмно-жёлтый текст
          } else {
            rowBgs.push('#fce8e6');   // Мягкий красный
            rowFonts.push('#c5221f'); // Тёмно-красный текст
          }
        } else {
          rowVals.push('');
          rowBgs.push('#ffffff');
          rowFonts.push('#000000');
          rowFormats.push('@');
        }
      }

      outputValues.push(rowVals);
      outputBgColors.push(rowBgs);
      outputFontColors.push(rowFonts);
      outputFormats.push(rowFormats);
    }

    var targetRange = summarySheet.getRange(2, 2, numRows, numCols);
    targetRange.setValues(outputValues)
               .setNumberFormats(outputFormats)
               .setBackgrounds(outputBgColors)
               .setFontColors(outputFontColors);

    applySummaryConditionalFormatting(summarySheet);
  }
}


// ─────────────────────────────────────────────────────────
//  Меню «РАО» в Google Sheets (триггер onOpen)
// ─────────────────────────────────────────────────────────
function onOpen() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    var exists = false;
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === 'updateSummarySheetAuto') {
        exists = true;
        break;
      }
    }
    if (!exists) setup30MinTrigger();
  } catch(e) {}

  SpreadsheetApp.getUi()
    .createMenu('РАО')
    .addItem('Распределить миссинг', 'distributeMissingTasks')
    .addItem('Распределить вычерки (возвраты)', 'distributeVozv')
    .addItem('Обновить сводку вычерков', 'rebuildVozvSummary')
    .addItem('Включить фоновое обновление (30 мин)', 'setup30MinTrigger')
    .addItem('Обновить сводную таблицу сейчас', 'updateSummarySheetManual')
    .addSeparator()
    .addItem('Инициализация листов', 'initSheets')
    .addToUi();
}

/**
 * Автоматический триггер при ручном редактировании ячеек (например, добавление Доп работ)
 */
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    var sheetName = e.range.getSheet().getName();
    if (sheetName.indexOf('Доп работы') === 0 || sheetName.indexOf('Лог обработки') === 0) {
      updateSummarySheet(e.range.getSheet().getParent());
    }
  } catch(err) {}
}

// ═══════════════════════════════════════════════════════
//  ПОИСК МИССИНГА — BACKEND
// ═══════════════════════════════════════════════════════

// ── Имена листов ────────────────────────────────────────
var SHEET_MISSING          = 'На поиск';
var SHEET_LOG_MISSING_PFX  = 'Лог обработки - ';

// ── Колонки листа «На поиск» (дефолтные 0-based индексы) ─────────
var MC_BARCODE    = 0;   // A: ШК
var MC_PRICE_EA   = 1;   // B: Цена Продажи (единица)
var MC_PRICE_ALL  = 2;   // C: Цена все товар (итог — для распределения)
var MC_NAME       = 3;   // D: Описание
var MC_QTY        = 4;   // E: Товаров
var MC_PROCESS    = 5;   // F: Процесс
var MC_ZONE       = 6;   // G: Зона
var MC_WAREHOUSE  = 7;   // H: Склад
var MC_KEY        = 8;   // I: key (ячейка)
var MC_CATEGORY   = 12;  // M: h1_title / Категория
var MC_ASSIGNEE   = 13;  // N: У кого задана
var MC_RESULT     = 14;  // O: Статус/Результат
var MC_FLAG       = 15;  // P: Флажок (TRUE = финально обработан)

/**
 * Динамическое определение индексов колонок листа «На поиск» по заголовкам (первая строка)
 */
function getMissingColumnMap(sheet) {
  var map = {
    barcode:    MC_BARCODE,
    priceUnit:  MC_PRICE_EA,
    priceTotal: MC_PRICE_ALL,
    name:       MC_NAME,
    qty:        MC_QTY,
    process:    MC_PROCESS,
    zone:       MC_ZONE,
    warehouse:  MC_WAREHOUSE,
    key:        MC_KEY,
    category:   MC_CATEGORY,
    assignee:   MC_ASSIGNEE,
    result:     MC_RESULT,
    flag:       MC_FLAG,
    maxCol:     MC_FLAG + 1
  };

  if (!sheet || sheet.getLastColumn() < 1) return map;
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  map.maxCol = headers.length;

  for (var c = 0; c < headers.length; c++) {
    var h = String(headers[c] || '').toLowerCase().trim();
    if (!h) continue;

    if (h === 'шк' || h === 'штрихкод' || h === 'barcode') map.barcode = c;
    else if (h.indexOf('цена продажи') !== -1 || h === 'цена товара' || h === 'price_ea') map.priceUnit = c;
    else if (h.indexOf('цена все') !== -1 || h === 'сумма' || h === 'price_all') map.priceTotal = c;
    else if (h === 'описание' || h === 'наименование' || h === 'название' || h === 'name') map.name = c;
    else if (h === 'товаров' || h === 'кол-во' || h === 'количество' || h === 'qty') map.qty = c;
    else if (h === 'процесс' || h === 'process') map.process = c;
    else if (h === 'зона' || h === 'zone') map.zone = c;
    else if (h === 'склад' || h === 'warehouse') map.warehouse = c;
    else if (h === 'key' || h === 'ячейка') map.key = c;
    else if (h === 'категория' || h === 'category' || h === 'h1_title' || h === 'h1' || h === 'h1_name') map.category = c;
    else if (h.indexOf('у кого') !== -1 || h === 'исполнитель' || h === 'assignee') map.assignee = c;
    else if (h === 'статус' || h === 'результат' || h === 'result') map.result = c;
    else if (h === 'флажок' || h === 'обработано' || h === 'flag') map.flag = c;
  }

  return map;
}

// ── Колонки листа «Сотрудники» (0-based) ───────────────
var EC_ID      = 0;  // A: ID
var EC_NAME    = 1;  // B: ФИО
var EC_MISSING = 2;  // C: На поиске (checkbox TRUE/FALSE)

// Русские названия месяцев
var MONTHS_RU = [
  'Январь','Февраль','Март','Апрель','Май','Июнь',
  'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'
];

// ─────────────────────────────────────────────────────────
//  Вспомогательная функция с кэшированием ID ➔ ФИО
// ─────────────────────────────────────────────────────────
function getEmployeeNameById(ss, employeeId) {
  if (!employeeId) return null;
  var targetId = String(employeeId).trim();
  var cache    = CacheService.getScriptCache();
  var cached   = cache.get('EMP_NAME_' + targetId);
  if (cached) return cached;

  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  if (!empSheet) return null;

  var empLastRow = empSheet.getLastRow();
  if (empLastRow < 2) return null;

  var empData = empSheet.getRange(2, 1, empLastRow - 1, 2).getValues();
  var foundName = null;

  for (var i = 0; i < empData.length; i++) {
    var id   = String(empData[i][0]).trim();
    var name = String(empData[i][1]).trim();
    if (id && name) {
      try { cache.put('EMP_NAME_' + id, name, 21600); } catch(e) {} // 6 часов
    }
    if (id === targetId) foundName = name;
  }
  return foundName;
}

/**
 * GET: getMissingTasks
 * Возвращает задачи миссинга, назначенные конкретному сотруднику
 */
function handleGetMissingTasks(employeeId) {
  if (!employeeId) return jsonOk({ success: false, error: 'ID не указан' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var taskSheet = ss.getSheetByName(SHEET_MISSING);
  if (!taskSheet) return jsonOk({ success: true, tasks: [], razborTasks: [], employeeName: employeeName });

  var lastRow = taskSheet.getLastRow();
  if (lastRow < 2) return jsonOk({ success: true, tasks: [], razborTasks: [], employeeName: employeeName });

  var colMap       = getMissingColumnMap(taskSheet);
  var data         = taskSheet.getRange(2, 1, lastRow - 1, colMap.maxCol).getValues();
  var empNameLower = employeeName.toLowerCase();
  var tasks        = [];
  var razborTasks  = [];

  for (var i = 0; i < data.length; i++) {
    var assignee  = String(data[i][colMap.assignee] || '').trim().toLowerCase();
    var result    = String(data[i][colMap.result]   || '').trim();
    var isFlagged = (data[i][colMap.flag] === true || String(data[i][colMap.flag]).toUpperCase() === 'TRUE');

    if (assignee === empNameLower && !isFlagged) {
      var item = {
        row:        i + 2,
        barcode:    data[i][colMap.barcode],
        name:       data[i][colMap.name],
        priceUnit:  data[i][colMap.priceUnit],
        priceTotal: data[i][colMap.priceTotal],
        qty:        data[i][colMap.qty],
        process:    data[i][colMap.process],
        zone:       data[i][colMap.zone],
        key:        data[i][colMap.key],
        category:   data[i][colMap.category],
        result:     result
      };

      tasks.push(item);
      if (result === 'На разбор') {
        razborTasks.push(item);
      }
    }
  }

  function getPriceTier(price) {
    var p = Number(price) || 0;
    if (p >= 1000000) return 3;
    if (p >= 500000)  return 2;
    return 1;
  }

  tasks.sort(function(a, b) {
    var tierDiff = getPriceTier(b.priceTotal) - getPriceTier(a.priceTotal);
    if (tierDiff !== 0) return tierDiff;
    return String(a.key || '').localeCompare(
      String(b.key || ''), undefined, { numeric: true, sensitivity: 'base' }
    );
  });

  var skip = missingSkipStats(ss, employeeName, tasks.length);

  return jsonOk({
    success: true,
    tasks: tasks,
    razborTasks: razborTasks,
    employeeName: employeeName,
    skipFreeLeft: skip.freeLeft,
    skipPenalty: skip.penalty,
    skipUsed: skip.skipped
  });
}

/**
 * Пропуски миссинга за сегодня: выдано = записи в логе за сегодня (Поиск Миссинга, вкл. пропуски)
 * + задачи, которые сейчас на сотруднике. Лимит = floor(выдано × 25%).
 */
function missingSkipStats(ss, employeeName, pendingCount) {
  var tz = Session.getScriptTimeZone();
  var today = Utilities.formatDate(new Date(), tz, 'dd.MM.yyyy');
  var emp = String(employeeName || '').toLowerCase().trim();
  var logged = 0, skipped = 0, skipSum = 0;
  var sh = getOrCreateMissingLogSheet(ss);
  var last = sh.getLastRow();
  if (last >= 2) {
    var rows = sh.getRange(2, 1, last - 1, 16).getValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (String(r[2] || '').toLowerCase().trim() !== emp) continue;
      if (String(r[15] || '').trim() !== 'Поиск Миссинга') continue;
      if (parseToDateStr(r[0], tz) !== today) continue;
      logged++;
      if (String(r[10] || '').trim() === MISSING_SKIP_TEXT) { skipped++; skipSum += missingRowSum(r, null); }
    }
  }
  var free = MISSING_NORM_SUM * MISSING_SKIP_LIMIT;
  return { assigned: logged + (pendingCount || 0), skipped: skipped, skipSum: skipSum,
           freeLeft: Math.max(0, free - skipSum), penalty: Math.max(0, skipSum - free) };
}

/** Сумма задачи из строки лога: Количество (L) × Цена товара (M). */
function missingRowSum(row, hm) {
  function num(v) { return parseFloat(String(v === null || v === undefined ? '' : v).replace(/\s+/g, '').replace(',', '.')) || 0; }
  var cQ = (hm && hm['количество'] !== undefined) ? hm['количество'] : 11;
  var cP = (hm && hm['цена товара'] !== undefined) ? hm['цена товара'] : 12;
  return (num(row[cQ]) || 1) * num(row[cP]);
}

/** Пропуск задачи миссинга: задача снимается с сотрудника, запись в лог. Сверх 25% нормы — штраф в KPI. */
function handleMissingSkip(ss, data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var taskSheet = ss.getSheetByName(SHEET_MISSING);
    if (!taskSheet) return jsonOk({ success: false, error: 'Лист задач не найден' });
    var colMap = getMissingColumnMap(taskSheet);
    var emp = String(data.employeeName || '').trim();
    var empLower = emp.toLowerCase();
    var rowNum = Number(data.row);
    var last = taskSheet.getLastRow();
    if (!rowNum || rowNum < 2 || rowNum > last) return jsonOk({ success: false, error: 'Задача не найдена' });

    var all = taskSheet.getRange(2, 1, last - 1, colMap.maxCol).getValues();
    var rowVals = all[rowNum - 2];
    if (String(rowVals[colMap.assignee] || '').trim().toLowerCase() !== empLower) {
      return jsonOk({ success: false, error: 'Задача уже не на вас' });
    }

    taskSheet.getRange(rowNum, colMap.result + 1).setValue(MISSING_SKIP_TEXT);
    taskSheet.getRange(rowNum, colMap.assignee + 1).setValue('');

    var qty = parseInt(rowVals[colMap.qty]) || 1;
    var priceUnit = parseFloat(rowVals[colMap.priceUnit]) || (parseFloat(rowVals[colMap.priceTotal]) / qty) || 0;
    getOrCreateMissingLogSheet(ss).appendRow([
      new Date(), data.employeeId || '', emp,
      String(rowVals[colMap.barcode] || '').trim(), String(rowVals[colMap.name] || '').trim(),
      String(rowVals[colMap.zone] || '').trim(), String(rowVals[colMap.category] || '').trim(),
      String(rowVals[colMap.process] || '').trim(), String(rowVals[colMap.key] || '').trim(), '',
      MISSING_SKIP_TEXT, qty, priceUnit, 0, 0, 'Поиск Миссинга'
    ]);
    var st = missingSkipStats(ss, emp, 0);
    return jsonOk({ success: true, skipFreeLeft: st.freeLeft, skipPenalty: st.penalty });
  } finally {
    lock.releaseLock();
  }
}

// ─────────────────────────────────────────────────────────
//  POST: logMissingResult
//  Пишет результат в лог и обновляет «На поиск»
// ─────────────────────────────────────────────────────────
function handleLogMissingResult(data) {
  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  if (data.result === MISSING_SKIP_TEXT) return handleMissingSkip(ss, data);
  var RAZBOR   = 'На разбор';
  var isRazbor = (data.result === RAZBOR);
  var resultText = data.result || '';

  var taskSheet = ss.getSheetByName(SHEET_MISSING);
  var colMap    = getMissingColumnMap(taskSheet);

  var catVal     = String(data.category || '').trim();
  var procVal    = String(data.process  || '').trim();
  var zoneVal    = String(data.zone     || '').trim();
  var nameVal    = String(data.name     || '').trim();
  var barcodeVal = String(data.barcode  || '').trim();
  var keyVal     = String(data.key      || '').trim();

  // 1. Обновляем статус в «На поиск» и считываем отсутствующие данные из строки источника
  if (data.row && Number(data.row) > 1 && taskSheet) {
    var rowNum = Number(data.row);
    taskSheet.getRange(rowNum, colMap.result + 1).setValue(resultText);

    if (!isRazbor) {
      taskSheet.getRange(rowNum, colMap.flag + 1).setValue(true);
    }

    // Если данные (категория/процесс/зона и др.) не переданы с фронтенда, считываем их напрямую из исходной строки
    if (!catVal || !procVal || !zoneVal || !nameVal || !barcodeVal || !keyVal) {
      try {
        var rowValues = taskSheet.getRange(rowNum, 1, 1, colMap.maxCol).getValues()[0];
        if (!catVal     && rowValues[colMap.category] !== undefined) catVal     = String(rowValues[colMap.category] || '').trim();
        if (!procVal    && rowValues[colMap.process]  !== undefined) procVal    = String(rowValues[colMap.process]  || '').trim();
        if (!zoneVal    && rowValues[colMap.zone]     !== undefined) zoneVal    = String(rowValues[colMap.zone]     || '').trim();
        if (!nameVal    && rowValues[colMap.name]     !== undefined) nameVal    = String(rowValues[colMap.name]     || '').trim();
        if (!barcodeVal && rowValues[colMap.barcode]  !== undefined) barcodeVal = String(rowValues[colMap.barcode]  || '').trim();
        if (!keyVal     && rowValues[colMap.key]      !== undefined) keyVal     = String(rowValues[colMap.key]      || '').trim();
      } catch(eRow) {}
    }
  }

  // 2. В ежемесячный лог пишем ТОЛЬКО финальные результаты (КАТЕГОРИЧЕСКИ НЕ «На разбор»)
  if (!isRazbor) {
    var logSheet = getOrCreateMissingLogSheet(ss);

    var isFound     = (data.result && data.result.indexOf('Найдено') !== -1);
    var taskQty     = parseInt(data.qty) || 1;
    var priceUnit   = parseFloat(data.priceUnit) || (parseFloat(data.priceTotal) / taskQty) || 0;
    var foundQtyNum = isFound ? (parseInt(data.foundQty) || taskQty) : 0;
    var foundSumNum = foundQtyNum * priceUnit;

    logSheet.appendRow([
      new Date(),                           // A: Дата/Время
      data.employeeId   || '',              // B: ID
      data.employeeName || '',              // C: ФИО
      barcodeVal,                           // D: ШК
      nameVal,                              // E: Описание
      zoneVal,                              // F: Зона
      catVal,                               // G: Категория
      procVal,                              // H: Процесс
      keyVal,                               // I: Ячейка (исходная)
      data.foundKey     || keyVal || '',    // J: Где нашли
      resultText,                           // K: Результат
      taskQty,                              // L: Количество (по заданию)
      priceUnit,                            // M: Цена товара (1 шт)
      foundQtyNum,                          // N: Найденное количество
      foundSumNum,                          // O: Сумма найденно
      'Поиск Миссинга'                      // P: Тип работы
    ]);
  }

  return jsonOk({ success: true });
}

// ─────────────────────────────────────────────────────────
//  GET: getRazborTasks
//  Возвращает список задач «На разбор» для сотрудника
// ─────────────────────────────────────────────────────────
function handleGetRazborTasks(employeeId) {
  if (!employeeId) return jsonOk({ success: false, error: 'ID не указан' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  if (!empSheet) return jsonOk({ success: true, tasks: [] });

  var empLastRow = empSheet.getLastRow();
  if (empLastRow < 2) return jsonOk({ success: true, tasks: [] });

  var empData      = empSheet.getRange(2, 1, empLastRow - 1, 2).getValues();
  var employeeName = null;
  for (var i = 0; i < empData.length; i++) {
    if (String(empData[i][0]).trim() === String(employeeId).trim()) {
      employeeName = String(empData[i][1]).trim();
      break;
    }
  }
  if (!employeeName) return jsonOk({ success: true, tasks: [] });

  var taskSheet = ss.getSheetByName(SHEET_MISSING);
  if (!taskSheet) return jsonOk({ success: true, tasks: [] });

  var lastRow = taskSheet.getLastRow();
  if (lastRow < 2) return jsonOk({ success: true, tasks: [] });

  var colMap       = getMissingColumnMap(taskSheet);
  var data         = taskSheet.getRange(2, 1, lastRow - 1, colMap.maxCol).getValues();
  var empNameLower = employeeName.toLowerCase();
  var tasks        = [];

  for (var i = 0; i < data.length; i++) {
    var assignee = String(data[i][colMap.assignee] || '').trim().toLowerCase();
    var result   = String(data[i][colMap.result]   || '').trim();

    if (assignee === empNameLower && result === 'На разбор') {
      tasks.push({
        row:        i + 2,
        barcode:    data[i][colMap.barcode],
        name:       data[i][colMap.name],
        priceUnit:  data[i][colMap.priceUnit],
        priceTotal: data[i][colMap.priceTotal],
        qty:        data[i][colMap.qty],
        process:    data[i][colMap.process],
        zone:       data[i][colMap.zone],
        key:        data[i][colMap.key],
        category:   data[i][colMap.category]
      });
    }
  }

  return jsonOk({ success: true, tasks: tasks });
}


// ─────────────────────────────────────────────────────────
//  Создание / получение ежемесячного листа лога
// ─────────────────────────────────────────────────────────
function getOrCreateMissingLogSheet(ss) {
  var monthName = MONTHS_RU[new Date().getMonth()];
  var sheetName = SHEET_LOG_MISSING_PFX + monthName;

  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    var headers = [
      'Дата/Время', 'ID', 'ФИО', 'ШК', 'Описание',
      'Зона', 'Категория', 'Процесс', 'Ячейка', 'Где нашли',
      'Результат', 'Количество', 'Цена товара', 'Найденное количество',
      'Сумма найденно', 'Тип работы'
    ];
    sheet.appendRow(headers);
    var hRange = sheet.getRange(1, 1, 1, headers.length);
    hRange.setFontWeight('bold')
          .setBackground('#1a1a2e')
          .setFontColor('#ffffff')
          .setFontSize(11);
    sheet.setFrozenRows(1);
    var widths = [165, 70, 210, 145, 260, 165, 150, 120, 125, 125, 160, 110, 120, 150, 140, 135];
    widths.forEach(function(w, i) { sheet.setColumnWidth(i + 1, w); });
    Logger.log('✓ Создан лист «' + sheetName + '»');
  }
  return sheet;
}

// ─────────────────────────────────────────────────────────
//  РАСПРЕДЕЛЕНИЕ ЗАДАЧ МИССИНГА
//  Запускается кнопкой в меню РАО → «Распределить миссинг»
//
//  Алгоритм: жадный по сумме.
//  Товары сортируются от дорогого к дешёвому.
//  Каждый следующий товар идёт сотруднику с наименьшей
//  накопленной суммой → нагрузка выравнивается.
// ─────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────
//  РАСПРЕДЕЛЕНИЕ / ПЕРЕРАСПРЕДЕЛЕНИЕ ЗАДАЧ МИССИНГА
//  Запускается кнопкой в меню РАО → «Распределить миссинг»
// ─────────────────────────────────────────────────────────
function distributeMissingTasks() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Сотрудники на смене (чекбокс = TRUE в колонке C листа «Сотрудники»)
  var empSheet = ss.getSheetByName(SHEET_EMPLOYEES);
  if (!empSheet) { ui.alert('Лист «' + SHEET_EMPLOYEES + '» не найден!'); return; }

  var empLastRow = empSheet.getLastRow();
  if (empLastRow < 2) { ui.alert('Список сотрудников пуст.'); return; }

  var empData  = empSheet.getRange(2, 1, empLastRow - 1, EC_MISSING + 1).getValues();
  var onShift  = [];
  for (var i = 0; i < empData.length; i++) {
    if (empData[i][EC_MISSING] === true || String(empData[i][EC_MISSING]).toUpperCase() === 'TRUE') {
      onShift.push({ name: String(empData[i][EC_NAME]).trim(), totalSum: 0 });
    }
  }

  if (onShift.length === 0) {
    ui.alert(
      'Никто не отмечен на смене!\n\n' +
      'В листе «' + SHEET_EMPLOYEES + '» поставьте ✔ в колонке «На поиске» (C) для активных сотрудников.'
    );
    return;
  }

  // 2. Считываем позиции из «На поиск»
  var taskSheet = ss.getSheetByName(SHEET_MISSING);
  if (!taskSheet) { ui.alert('Лист «' + SHEET_MISSING + '» не найден!'); return; }

  var lastRow = taskSheet.getLastRow();
  if (lastRow < 2) { ui.alert('Лист «' + SHEET_MISSING + '» пуст.'); return; }

  var colMap  = getMissingColumnMap(taskSheet);
  var allData = taskSheet.getRange(2, 1, lastRow - 1, colMap.maxCol).getValues();

  var itemsToDistribute     = [];
  var alreadyCompletedCount = 0;

  for (var i = 0; i < allData.length; i++) {
    var flag   = allData[i][colMap.flag];
    var result = String(allData[i][colMap.result] || '').trim();

    var isFlagTrue = (flag === true) || (String(flag).toUpperCase() === 'TRUE');
    var isFinished = isFlagTrue || (result !== '' && result !== 'На разбор');

    if (isFinished) {
      alreadyCompletedCount++;
    } else {
      itemsToDistribute.push({
        dataIdx:    i,
        priceTotal: parseFloat(allData[i][colMap.priceTotal]) || 0
      });
    }
  }

  if (itemsToDistribute.length === 0) {
    ui.alert('Все задачи в таблице уже окончательно выполнены! (Завершено: ' + alreadyCompletedCount + ' шт.)');
    return;
  }

  // 3. Сортировка от дорогих к дешёвым
  itemsToDistribute.sort(function(a, b) { return b.priceTotal - a.priceTotal; });

  // 4. Жадное выравнивание нагрузки между активными сотрудниками на смене
  for (var i = 0; i < itemsToDistribute.length; i++) {
    var minEmp = onShift[0];
    for (var j = 1; j < onShift.length; j++) {
      if (onShift[j].totalSum < minEmp.totalSum) minEmp = onShift[j];
    }
    itemsToDistribute[i].assignedTo = minEmp.name;
    minEmp.totalSum += itemsToDistribute[i].priceTotal;
  }

  // 5. Пакетная запись в колонку назначения с зафиксированной выгрузкой в таблицу
  try {
    var assigneeCol = taskSheet.getRange(2, colMap.assignee + 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < itemsToDistribute.length; i++) {
      assigneeCol[itemsToDistribute[i].dataIdx][0] = itemsToDistribute[i].assignedTo;
    }
    taskSheet.getRange(2, colMap.assignee + 1, lastRow - 1, 1).setValues(assigneeCol);
    SpreadsheetApp.flush(); // Гарантированная запись изменений на диск таблицы
  } catch (errWrite) {
    ui.alert(
      '❌ Ошибка записи распределения!\n\n' +
      'У вас нет прав на редактирование защищенных диапазонов на листе «' + SHEET_MISSING + '».\n' +
      'Попросите владельца таблицы разрешить редактирование колонки распределения или снять защиту.\n\n' +
      'Детали: ' + errWrite.message
    );
    return;
  }

  // 6. Итоговый отчёт
  var summary = onShift.map(function(e) {
    return '• ' + e.name + ': ' + Math.round(e.totalSum).toLocaleString() + ' сум';
  }).join('\n');

  ui.alert(
    '✅ Перераспределено ' + itemsToDistribute.length + ' невыполненных позиций\n' +
    'между ' + onShift.length + ' сотрудниками на смене:\n\n' + summary +
    '\n\n(Завершённые позиции не затрагивались: ' + alreadyCompletedCount + ' шт.)'
  );
}

// ─────────────────────────────────────────────────────────
//  POST: logBezShkResult
//  Запись операции «Обработка БезШК» в ежемесячный лог
// ─────────────────────────────────────────────────────────
function handleLogBezShkResult(data) {
  if (!data || !data.barcode || !data.result) {
    return jsonOk({ success: false, error: 'Неполные данные' });
  }

  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  var logSheet = getOrCreateMissingLogSheet(ss);
  var bezshkQty= parseInt(data.qty) || 1;

  logSheet.appendRow([
    new Date(),                           // A: Дата/Время
    data.employeeId   || '',              // B: ID
    data.employeeName || '',              // C: ФИО
    String(data.barcode).trim(),          // D: ШК (13 цифр)
    '',                                   // E: Описание
    '',                                   // F: Зона
    '',                                   // G: Категория
    '',                                   // H: Процесс
    '',                                   // I: Ячейка
    '',                                   // J: Где нашли
    String(data.result).trim(),           // K: Результат
    bezshkQty,                            // L: Количество
    0,                                    // M: Цена товара
    bezshkQty,                            // N: Найденное количество
    0,                                    // O: Сумма найденно
    'Обработка БезШК'                     // P: Тип работы
  ]);

  return jsonOk({ success: true });
}

// ─────────────────────────────────────────────────────────
//  ПОИСК БП (БИЗНЕС ПОДДЕРЖКА) — БЭКЕНД ФУНКЦИИ
// ─────────────────────────────────────────────────────────

function isEmployeeMatch(a, b) {
  var strA = String(a || '').trim().toLowerCase();
  var strB = String(b || '').trim().toLowerCase();
  if (!strA || !strB) return false;
  return strA === strB || strA.indexOf(strB) !== -1 || strB.indexOf(strA) !== -1;
}

function getBpSpreadsheet() {
  try {
    return SpreadsheetApp.openById(BP_SPREADSHEET_ID);
  } catch (e) {
    return null;
  }
}

function mapBpHeaders(headers) {
  var colMap = {
    ticketLink: -1,
    barcode: -1,
    targetQty: -1,
    searchDate: -1,
    cells: -1,
    warehouse: -1,
    status: -1,
    foundQty: -1,
    employee: -1,
    productId: -1
  };
  for (var i = 0; i < headers.length; i++) {
    var h = String(headers[i] || '').trim().toLowerCase();
    if (h.indexOf('ссылка') === 0 || h.indexOf('заявк') !== -1) {
      colMap.ticketLink = i;
    } else if (h === 'шк' || h === 'штрихкод' || h === 'штрих-код') {
      colMap.barcode = i;
    } else if (h.indexOf('кол-во для поиска') !== -1 || h.indexOf('кол во для поиска') !== -1 || h.indexOf('кол-во поиска') !== -1) {
      colMap.targetQty = i;
    } else if ((h.indexOf('кол-во') === 0 || h.indexOf('кол во') === 0 || h.indexOf('количество') !== -1) && colMap.targetQty === -1 && h.indexOf('найден') === -1) {
      colMap.targetQty = i;
    } else if (h === 'дата поиска' || h.indexOf('дата поис') !== -1) {
      colMap.searchDate = i;
    } else if (h.indexOf('ячейка') === 0 || h.indexOf('ячейка для') !== -1) {
      colMap.cells = i;
    } else if (h === 'склад') {
      colMap.warehouse = i;
    } else if (h === 'статус') {
      colMap.status = i;
    } else if (h.indexOf('найден') !== -1) {
      colMap.foundQty = i;
    } else if (h.indexOf('сотрудник') !== -1) {
      colMap.employee = i;
    } else if (h === 'sku_id' || h === 'skuid' || h === 'product_id' || h === 'productid' || h.indexOf('product') !== -1 || h.indexOf('sku') !== -1 || h.indexOf('айди') !== -1) {
      colMap.productId = i;
    }
  }
  return colMap;
}

// ═══════════════════════════════════════════════════════════
//  ПОИСК БП — оптимизировано (12.2026)
//  • список задач кешируется на 60 сек (один на всех), блокировки — в кеше (write-through)
//  • проверенные ячейки хранятся в колонке «Проверенные ячейки» Рабочего листа
//    (формат «ячейка=шт; ячейка=шт»), лог «Детали поиска» больше не читается целиком
//  • запись блокировок и результатов — под LockService
// ═══════════════════════════════════════════════════════════
var BP_CHECKED_HEADER  = 'Проверенные ячейки';
var BP_TASKS_CACHE_KEY = 'BP_TASKS_V2';
var BP_TASKS_CACHE_SEC = 60;
var BP_LOCKS_CACHE_KEY = 'BP_LOCKS_V2';
var BP_RECENT_KEY      = 'BP_RECENT_V2';
var BP_RECENT_TTL_MS   = 3 * 60 * 1000;
var BP_LOCK_TTL_MS     = 4 * 60 * 60 * 1000;
var BP_CELL_RE         = /^[A-Za-z0-9]+(\.\d+)+$/;

function bpWithLock(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw new Error('Сервер занят, попробуйте ещё раз');
  try { return fn(); } finally { lock.releaseLock(); }
}

function bpParseCells(text) {
  return String(text || '').split(/[\n,;]+/)
    .map(function (x) { return x.trim(); })
    .filter(function (x) { return x && BP_CELL_RE.test(x); });
}

/** «ячейка=шт; ячейка=шт» → { ячейка: шт } */
function bpParseChecked(text) {
  var map = {};
  String(text || '').split(/[;\n]+/).forEach(function (part) {
    var p = part.trim();
    if (!p) return;
    var eq = p.lastIndexOf('=');
    var cell = (eq >= 0 ? p.slice(0, eq) : p).trim();
    if (cell) map[cell] = eq >= 0 ? (parseInt(p.slice(eq + 1), 10) || 0) : 0;
  });
  return map;
}

function bpFormatChecked(map) {
  return Object.keys(map).map(function (c) { return c + '=' + (map[c] || 0); }).join('; ');
}

function bpFindCheckedCol(headers) {
  var want = BP_CHECKED_HEADER.toLowerCase();
  for (var i = 0; i < headers.length; i++) {
    if (String(headers[i] || '').trim().toLowerCase() === want) return i;
  }
  return -1;
}

/** Создаёт колонку «Проверенные ячейки» (один раз) и заполняет её из лога «Детали поиска». Вызывать под локом. */
function ensureBpCheckedColumn(bpSs, mainSheet) {
  var lastCol = mainSheet.getLastColumn();
  var headers = mainSheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var idx = bpFindCheckedCol(headers);
  if (idx >= 0) return idx;

  var col = lastCol + 1;
  mainSheet.getRange(1, col).setValue(BP_CHECKED_HEADER);
  var lastRow = mainSheet.getLastRow();
  var logSheet = bpSs.getSheetByName('Детали поиска');
  if (logSheet && lastRow >= 2 && logSheet.getLastRow() >= 2) {
    // ШК строк Рабочего листа — чтобы не перенести отметку в чужую строку
    // (строки могли сместиться после удаления пустых строк)
    var bcCol = mapBpHeaders(headers).barcode;
    var rowBc = bcCol >= 0 ? mainSheet.getRange(1, bcCol + 1, lastRow, 1).getValues() : null;
    var digits = function (v) { return String(v || '').replace(/\D/g, '') || String(v || '').trim(); };
    var ld = logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 5).getValues();
    var per = {};
    for (var i = 0; i < ld.length; i++) {
      var ri = parseInt(ld[i][1], 10), c = String(ld[i][3] || '').trim();
      if (!ri || !c || ri > lastRow) continue;
      if (rowBc && digits(rowBc[ri - 1][0]) !== digits(ld[i][2])) continue;
      (per[ri] = per[ri] || {})[c] = parseInt(ld[i][4], 10) || 0;
    }
    var out = [];
    for (var r = 2; r <= lastRow; r++) out.push([per[r] ? bpFormatChecked(per[r]) : '']);
    mainSheet.getRange(2, col, out.length, 1).setValues(out);
  }
  return col - 1;
}

// ── Кеш больших объектов (gzip + base64, по частям ≤ 90 КБ) ──
function bpCachePut(key, obj, sec) {
  try {
    var gz = Utilities.gzip(Utilities.newBlob(JSON.stringify(obj), 'application/json'));
    var b64 = Utilities.base64Encode(gz.getBytes());
    var size = 90000, n = Math.ceil(b64.length / size) || 1;
    if (n > 50) return;
    var parts = {};
    for (var i = 0; i < n; i++) parts[key + '_' + i] = b64.substr(i * size, size);
    parts[key + '_n'] = String(n);
    CacheService.getScriptCache().putAll(parts, sec);
  } catch (e) { console.warn('bpCachePut: ' + e); }
}

function bpCacheGet(key) {
  try {
    var cache = CacheService.getScriptCache();
    var n = parseInt(cache.get(key + '_n'), 10);
    if (!n) return null;
    var keys = [];
    for (var i = 0; i < n; i++) keys.push(key + '_' + i);
    var got = cache.getAll(keys), b64 = '';
    for (var j = 0; j < n; j++) {
      if (got[keys[j]] === undefined || got[keys[j]] === null) return null;
      b64 += got[keys[j]];
    }
    var blob = Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip');
    return JSON.parse(Utilities.ungzip(blob).getDataAsString('UTF-8'));
  } catch (e) { console.warn('bpCacheGet: ' + e); return null; }
}

// ── Недавно проверенные ячейки (чтобы кешированный список не выдавал их повторно) ──
function bpRecentGet() {
  try {
    var raw = CacheService.getScriptCache().get(BP_RECENT_KEY);
    var list = raw ? JSON.parse(raw) : [];
    var now = Date.now();
    return list.filter(function (x) { return now - x.t < BP_RECENT_TTL_MS; });
  } catch (e) { return []; }
}

function bpRecentAdd(rowIndex, cell) {
  try {
    var list = bpRecentGet();
    list.push({ k: rowIndex + '|' + cell, t: Date.now() });
    if (list.length > 2000) list = list.slice(-2000);
    CacheService.getScriptCache().put(BP_RECENT_KEY, JSON.stringify(list), 600);
  } catch (e) {}
}

// ── Блокировки зон ──
function bpLockRowsToList(rows) {
  var now = Date.now(), out = [];
  for (var i = 0; i < rows.length; i++) {
    var t = new Date(rows[i][3]).getTime();
    if (isNaN(t) || now - t > BP_LOCK_TTL_MS) continue;
    out.push({
      warehouse: String(rows[i][0] || '').trim(),
      floor:     String(rows[i][1] || '').trim(),
      employee:  String(rows[i][2] || '').trim(),
      date:      new Date(t).toISOString()
    });
  }
  return out;
}

function bpLocksCachePut(rows) {
  try { CacheService.getScriptCache().put(BP_LOCKS_CACHE_KEY, JSON.stringify(bpLockRowsToList(rows)), 21600); } catch (e) {}
}

function bpLocksGet(bpSsOrNull) {
  try {
    var raw = CacheService.getScriptCache().get(BP_LOCKS_CACHE_KEY);
    if (raw) {
      var now = Date.now();
      return JSON.parse(raw).filter(function (l) { return now - new Date(l.date).getTime() <= BP_LOCK_TTL_MS; });
    }
  } catch (e) {}
  var bpSs = bpSsOrNull || getBpSpreadsheet();
  if (!bpSs) return [];
  var lockSheet = bpSs.getSheetByName('Блокировки');
  if (!lockSheet || lockSheet.getLastRow() < 2) { bpLocksCachePut([]); return []; }
  var rows = lockSheet.getRange(2, 1, lockSheet.getLastRow() - 1, 4).getValues();
  bpLocksCachePut(rows);
  return bpLockRowsToList(rows);
}

/** Перезаписывает лист «Блокировки» и обновляет кеш. Вызывать под локом. */
function bpWriteLocks(lockSheet, header, rows) {
  var head = (header && header.length >= 4) ? header.slice(0, 4) : ['Склад', 'Этаж', 'Сотрудник ФИО', 'Дата блокировки'];
  var all = [head].concat(rows.map(function (r) { return [r[0], r[1], r[2], r[3]]; }));
  lockSheet.clearContents();
  lockSheet.getRange(1, 1, all.length, 4).setValues(all);
  bpLocksCachePut(rows);
}

function bpIsExpiredLockRow(row) {
  var t = new Date(row[3]).getTime();
  return isNaN(t) || (Date.now() - t > BP_LOCK_TTL_MS);
}

/** Используется и «Поиском актов»: чистит просроченные брони (вызывается под локом). */
function cleanExpiredBpLocks(bpSs) {
  if (!bpSs) return;
  var lockSheet = bpSs.getSheetByName('Блокировки');
  if (!lockSheet) return;
  var data = lockSheet.getDataRange().getValues();
  if (data.length < 2) return;
  var valid = data.slice(1).filter(function (r) { return !bpIsExpiredLockRow(r); });
  if (valid.length !== data.length - 1) bpWriteLocks(lockSheet, data[0], valid);
}

// ── Список задач ──
function bpBuildTasks(bpSs) {
  var mainSheet = bpSs.getSheetByName('Рабочий лист') || bpSs.getSheets()[0];
  var data = mainSheet.getDataRange().getValues();
  if (data.length < 2) return [];

  var colMap = mapBpHeaders(data[0]);
  var chk = bpFindCheckedCol(data[0]);
  if (chk < 0) {
    chk = bpWithLock(function () { return ensureBpCheckedColumn(bpSs, mainSheet); });
    data = mainSheet.getDataRange().getValues();
  }

  var tasks = [];
  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    var status    = String(row[colMap.status] || '').trim();
    var warehouse = String(row[colMap.warehouse] || '').trim();
    if (status !== '' || warehouse === '') continue;

    var barcode  = String(row[colMap.barcode] || '').trim();
    var allCells = bpParseCells(row[colMap.cells]);
    if (!barcode || !allCells.length) continue;

    var targetQty = 1;
    if (colMap.targetQty !== -1) {
      var t = parseInt(String(row[colMap.targetQty] || '').replace(/\s+/g, ''), 10);
      if (!isNaN(t) && t > 0) targetQty = t;
    }
    var checked    = bpParseChecked(row[chk]);
    var ticketLink = colMap.ticketLink !== -1 ? String(row[colMap.ticketLink] || '').trim() : '';
    var assignedTo = colMap.employee  !== -1 ? String(row[colMap.employee]  || '').trim() : '';
    var productId  = colMap.productId !== -1 ? String(row[colMap.productId] || '').trim() : '';

    for (var k = 0; k < allCells.length; k++) {
      var cell = allCells[k];
      if (checked[cell] !== undefined) continue;
      tasks.push({
        rowIndex: r + 1,
        barcode: barcode,
        warehouse: (cell.indexOf('SR') === 0 || cell.indexOf('BR') === 0) ? 'Сергели' : warehouse,
        cell: cell,
        targetQty: targetQty,
        ticketLink: ticketLink,
        totalCellsCount: allCells.length,
        assignedTo: assignedTo,
        productId: productId
      });
    }
  }
  return tasks;
}

function handleGetBpTasks() {
  var bpSs = null;
  var tasks = bpCacheGet(BP_TASKS_CACHE_KEY);
  if (!tasks) {
    bpSs = getBpSpreadsheet();
    if (!bpSs) return jsonOk({ success: false, error: 'Не удалось открыть таблицу БП по ID' });
    tasks = bpBuildTasks(bpSs);
    bpCachePut(BP_TASKS_CACHE_KEY, tasks, BP_TASKS_CACHE_SEC);
  }

  var recent = bpRecentGet();
  if (recent.length) {
    var done = {};
    recent.forEach(function (x) { done[x.k] = true; });
    tasks = tasks.filter(function (t) { return !done[t.rowIndex + '|' + t.cell]; });
  }

  return jsonOk({ success: true, tasks: tasks, locks: bpLocksGet(bpSs) });
}

// ── Результат проверки ячейки ──
function handleLogBpResult(data) {
  var rowIndex   = parseInt(data.rowIndex, 10);
  var barcode    = String(data.barcode || '').trim();
  var targetCell = String(data.cell || '').trim();
  var cell       = String(data.foundKey || data.cell || '').trim();
  var foundQty   = parseInt(data.foundQty, 10) || 0;
  var employee   = String(data.employeeName || data.employee || '').trim();

  if (!rowIndex || !barcode || !cell || !employee) {
    return jsonOk({ success: false, error: 'Неполные параметры записи БП' });
  }

  var bpSs = getBpSpreadsheet();
  if (!bpSs) return jsonOk({ success: false, error: 'Ошибка подключения к внешней базе БП' });

  var mainSheet = bpSs.getSheetByName('Рабочий лист') || bpSs.getSheets()[0];
  var checkCellKey = targetCell || cell;
  var res;

  try {
    res = bpWithLock(function () {
      var logSheet = bpSs.getSheetByName('Детали поиска');
      if (!logSheet) {
        logSheet = bpSs.insertSheet('Детали поиска');
        logSheet.appendRow(['Дата проверки', 'Индекс строки', 'Штрихкод', 'Ячейка', 'Найдено шт.', 'Сотрудник ФИО']);
      }

      var lastCol = mainSheet.getLastColumn();
      var headers = mainSheet.getRange(1, 1, 1, lastCol).getValues()[0];
      var colMap  = mapBpHeaders(headers);
      var chk = bpFindCheckedCol(headers);
      if (chk < 0) { chk = ensureBpCheckedColumn(bpSs, mainSheet); lastCol = mainSheet.getLastColumn(); }

      var rowValues = mainSheet.getRange(rowIndex, 1, 1, lastCol).getValues()[0];
      var rowBarcode = String(rowValues[colMap.barcode] || '').trim();
      if (rowBarcode && rowBarcode.replace(/\D/g, '') !== barcode.replace(/\D/g, '') && rowBarcode !== barcode) {
        return { error: 'Строка в таблице БП сместилась. Обновите список задач.' };
      }

      // история (только дописываем)
      logSheet.appendRow([new Date(), rowIndex, barcode, checkCellKey, foundQty, employee]);

      var checked = bpParseChecked(rowValues[chk]);
      checked[checkCellKey] = foundQty;
      mainSheet.getRange(rowIndex, chk + 1).setValue(bpFormatChecked(checked));

      var required = bpParseCells(rowValues[colMap.cells]);
      var allChecked = true, total = 0;
      for (var k = 0; k < required.length; k++) {
        if (checked[required[k]] === undefined) allChecked = false;
        else total += checked[required[k]];
      }

      if (allChecked) {
        var todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy');
        if (colMap.status !== -1)     mainSheet.getRange(rowIndex, colMap.status + 1).setValue(total > 0 ? 'Найден' : 'Не найден');
        if (colMap.foundQty !== -1)   mainSheet.getRange(rowIndex, colMap.foundQty + 1).setValue(total);
        if (colMap.employee !== -1)   mainSheet.getRange(rowIndex, colMap.employee + 1).setValue(employee);
        if (colMap.searchDate !== -1) mainSheet.getRange(rowIndex, colMap.searchDate + 1).setValue(todayStr);
      }
      bpRecentAdd(rowIndex, checkCellKey);
      return { allChecked: allChecked, total: total };
    });
  } catch (e) {
    return jsonOk({ success: false, error: String(e && e.message || e) });
  }
  if (res.error) return jsonOk({ success: false, error: res.error });

  // 1 закрытый СКУ → в лог РАО сотрудника (Лог обработки - [Месяц])
  if (res.allChecked) {
    try {
      getOrCreateMissingLogSheet(SpreadsheetApp.getActiveSpreadsheet()).appendRow([
        new Date(), data.employeeId || '', employee, barcode,
        '', '', '', 'Поиск БП',
        checkCellKey, cell,
        (res.total > 0 ? 'Найдено' : 'Не найдено'),
        1, 0, res.total, 0,
        'Поиск БП'
      ]);
    } catch (eRaoLog) {}
  }

  return jsonOk({ success: true, allChecked: res.allChecked, totalFoundQty: res.total });
}

// ── Занять / освободить зону ──
function handleLockBpZone(data) {
  var warehouse = String(data.warehouse || '').trim();
  var floor     = String(data.floor || '').trim();
  var employee  = String(data.employee || '').trim();
  if (!warehouse || !floor || !employee) return jsonOk({ success: false, error: 'Неполные данные' });
  if (warehouse === 'Назначено мне') return jsonOk({ success: true });

  var bpSs = getBpSpreadsheet();
  if (!bpSs) return jsonOk({ success: false, error: 'Ошибка подключения к БП' });

  try {
    return bpWithLock(function () {
      var lockSheet = bpSs.getSheetByName('Блокировки');
      if (!lockSheet) {
        lockSheet = bpSs.insertSheet('Блокировки');
        lockSheet.appendRow(['Склад', 'Этаж', 'Сотрудник ФИО', 'Дата блокировки']);
      }
      var lockData = lockSheet.getDataRange().getValues();
      var rows = lockData.slice(1).filter(function (r) { return !bpIsExpiredLockRow(r); });

      for (var i = 0; i < rows.length; i++) {
        var lW = String(rows[i][0] || '').trim(), lF = String(rows[i][1] || '').trim(), lE = String(rows[i][2] || '').trim();
        if (lW === warehouse && lF === floor && !isEmployeeMatch(lE, employee)) {
          return jsonOk({ success: false, error: 'Эта зона уже занята сотрудником: ' + lE });
        }
      }
      rows = rows.filter(function (r) {
        return !(isEmployeeMatch(String(r[2] || '').trim(), employee) && String(r[0] || '').trim() === warehouse);
      });
      rows.push([warehouse, floor, employee, new Date()]);
      bpWriteLocks(lockSheet, lockData[0], rows);
      return jsonOk({ success: true });
    });
  } catch (e) {
    return jsonOk({ success: false, error: String(e && e.message || e) });
  }
}

function handleUnlockBpZone(data) {
  var warehouse = String(data.warehouse || '').trim();
  var floor     = String(data.floor || '').trim();
  var employee  = String(data.employee || '').trim();
  if (!employee || warehouse === 'Назначено мне') return jsonOk({ success: true });

  var bpSs = getBpSpreadsheet();
  if (!bpSs) return jsonOk({ success: true });

  try {
    bpWithLock(function () {
      var lockSheet = bpSs.getSheetByName('Блокировки');
      if (!lockSheet) return;
      var lockData = lockSheet.getDataRange().getValues();
      if (lockData.length < 2) return;
      var rows = lockData.slice(1).filter(function (r) {
        if (bpIsExpiredLockRow(r)) return false;
        var isEmp = isEmployeeMatch(String(r[2] || '').trim(), employee);
        var isWh  = !warehouse || String(r[0] || '').trim() === warehouse;
        var isFl  = !floor || String(r[1] || '').trim() === floor;
        return !(isEmp && isWh && isFl);
      });
      if (rows.length !== lockData.length - 1) bpWriteLocks(lockSheet, lockData[0], rows);
    });
  } catch (e) {}
  return jsonOk({ success: true });
}

// ═══════════════════════════════════════════════════════════
//  FBS — ПОИСК АКТОВ (лист «Поиск FBS» в таблице БП)
//  • Очередь: строки с Номером акта + ШК + «Ячейка для поиска»
//    и пустым «Статус». Группируются по акту, порядок актов —
//    по первой строке акта сверху вниз; внутри акта — сверху вниз.
//  • Бронь: сотрудник получает целый акт; бронь пишется в лист
//    «Блокировки» (Склад = FBS_ACT_LOCK_TAG, Этаж = № акта),
//    протухает через 4 часа (cleanExpiredBpLocks).
//  • Результат: «Найден» / «Не найден» → Статус, Найдено в ячейке,
//    Найдено (кол-во), Сотрудник Аналитики.
// ═══════════════════════════════════════════════════════════
var SHEET_FBS_SEARCH  = 'Поиск FBS';
var FBS_ACT_LOCK_TAG  = 'FBS: Поиск актов';
var FBS_ACT_RESULTS   = ['Найден', 'Не найден'];

function fbsNorm(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return String(Math.round(v));
  return String(v).replace(/\s+/g, '').trim().toUpperCase();
}

function fbsText(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return String(Math.round(v));
  return String(v).trim();
}

/** Колонки листа «Поиск FBS» по заголовкам (точное совпадение, затем начало строки). */
function getFbsSearchColumns(sheet) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h || '').toLowerCase().replace(/\s+/g, ' ').trim(); });
  function find(exact, prefix) {
    var i = headers.indexOf(exact);
    if (i >= 0) return i;
    if (prefix) {
      for (var k = 0; k < headers.length; k++) if (headers[k].indexOf(prefix) === 0) return k;
    }
    return -1;
  }
  return {
    date:      find('дата заявки', 'дата заявки'),
    request:   find('заявка'),
    act:       find('номер акта возврата', 'номер акта'),
    sku:       find('шк товара', 'шк'),
    desc:      find('описание', 'описание'),
    qty:       find('количество для поиска', 'количество для поиска'),
    cells:     find('ячейка для поиска', 'ячейка для поиска'),
    foundCell: find('найдено в ячейке', 'найдено в ячейке'),
    storage:   find('ячейка хранение акта', 'ячейка хранен'),
    status:    find('статус'),
    foundQty:  find('найдено'),
    employee:  find('сотрудник аналитики', 'сотрудник'),
    gm:        find('гм', 'гм'),
    price:     find('цена', 'цена'),
    sumFound:  find('сумма нашли', 'сумма нашл')
  };
}

function getFbsSearchSheet() {
  var bpSs = getBpSpreadsheet();
  if (!bpSs) return { error: 'Нет доступа к таблице «Запросы от БП | Аналитика»' };
  var sheet = bpSs.getSheetByName(SHEET_FBS_SEARCH);
  if (!sheet) return { error: 'Не найден лист «' + SHEET_FBS_SEARCH + '»' };
  var cols = getFbsSearchColumns(sheet);
  var required = ['act', 'sku', 'cells', 'status', 'foundCell', 'foundQty', 'employee'];
  for (var i = 0; i < required.length; i++) {
    if (cols[required[i]] < 0) return { error: 'В «' + SHEET_FBS_SEARCH + '» не найдена колонка: ' + required[i] };
  }
  return { bpSs: bpSs, sheet: sheet, cols: cols };
}

function fbsFormatDate(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tashkent', 'dd.MM.yyyy HH:mm');
  return fbsText(v);
}

/** Ячейки для поиска: в одной ячейке таблицы может быть несколько через перенос строки / запятую. */
function fbsSplitCells(v) {
  return fbsText(v).split(/[\n,;]+/).map(function (x) { return x.trim(); }).filter(String);
}

/** Все необработанные строки, сгруппированные по акту (в порядке листа). */
function readFbsPendingActs(sheet, cols) {
  var lastRow = sheet.getLastRow();
  var acts = [];      // [{ key, act, rows: [...] }]
  var byKey = {};
  if (lastRow < 2) return acts;
  var data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  for (var i = 0; i < data.length; i++) {
    var r = data[i];
    var actKey = fbsNorm(r[cols.act]);
    var sku    = fbsText(r[cols.sku]);
    if (!actKey || !sku) continue;
    if (fbsText(r[cols.status])) continue;                 // уже обработано
    var cells = fbsSplitCells(r[cols.cells]);
    var storageVal = cols.storage >= 0 ? fbsText(r[cols.storage]) : '';
    if (!cells.length && !storageVal) continue;            // нет ни ячейки поиска, ни ячейки хранения
    if (storageVal && fbsStorageBlocked(storageVal)) continue;   // акт не на хранении (CARGO_PLACE / WORKPLACE)
    if (!byKey[actKey]) {
      byKey[actKey] = { key: actKey, act: fbsText(r[cols.act]), rows: [] };
      acts.push(byKey[actKey]);
    }
    byKey[actKey].rows.push({
      row:         i + 2,
      sku:         sku,
      desc:        cols.desc    >= 0 ? fbsText(r[cols.desc])    : '',
      qty:         cols.qty     >= 0 ? (parseInt(r[cols.qty], 10) || 1) : 1,
      cells:       cells,
      storageCell: cols.storage >= 0 ? fbsText(r[cols.storage]) : '',
      request:     cols.request >= 0 ? fbsText(r[cols.request]) : '',
      date:        cols.date    >= 0 ? fbsFormatDate(r[cols.date]) : '',
      gm:          cols.gm      >= 0 ? fbsText(r[cols.gm])      : ''
    });
  }
  return acts;
}

function getOrCreateLockSheet(bpSs) {
  var lockSheet = bpSs.getSheetByName('Блокировки');
  if (!lockSheet) {
    lockSheet = bpSs.insertSheet('Блокировки');
    lockSheet.appendRow(['Склад', 'Этаж', 'Сотрудник ФИО', 'Дата блокировки']);
  }
  return lockSheet;
}

/** { actKey: employeeName } — текущие брони актов FBS. */
function readFbsActLocks(bpSs) {
  var res = {};
  var lockSheet = bpSs.getSheetByName('Блокировки');
  if (!lockSheet) return res;
  var data = lockSheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || '').trim() !== FBS_ACT_LOCK_TAG) continue;
    res[fbsNorm(data[i][1])] = String(data[i][2] || '').trim();
  }
  return res;
}

/** Снимает все брони актов сотрудника и (если actText задан) ставит новую / обновляет время. */
function setFbsActLock(bpSs, employeeName, actText) {
  var lockSheet = getOrCreateLockSheet(bpSs);
  var data = lockSheet.getDataRange().getValues();
  var header = ['Склад', 'Этаж', 'Сотрудник ФИО', 'Дата блокировки'];
  if (!data.length || data[0].length < 4 || !String(data[0][0] || '').trim()) data = [header];
  var keep = [data[0].slice(0, 4)];
  for (var i = 1; i < data.length; i++) {
    var isMine = String(data[i][0] || '').trim() === FBS_ACT_LOCK_TAG &&
                 isEmployeeMatch(data[i][2], employeeName);
    if (!isMine) keep.push(data[i].slice(0, 4));
  }
  if (actText) keep.push([FBS_ACT_LOCK_TAG, actText, employeeName, new Date()]);
  lockSheet.clearContents();
  lockSheet.getRange(1, 1, keep.length, keep[0].length).setValues(keep);
}

/**
 * GET getFbsActTask&id=...
 * Возвращает акт сотрудника (уже забронированный или следующий свободный) со списком позиций.
 */
function handleGetFbsActTask(employeeId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var ctx = getFbsSearchSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    cleanExpiredBpLocks(ctx.bpSs);
    var acts  = readFbsPendingActs(ctx.sheet, ctx.cols);
    var locks = readFbsActLocks(ctx.bpSs);

    var skippedActs = fbsSkipList('ACT', employeeName);
    var skippedPos  = fbsSkipList('POS', employeeName);

    var mine = null, free = [], freeSkipped = [], lockedByOthers = 0;
    for (var i = 0; i < acts.length; i++) {
      var owner = locks[acts[i].key];
      if (owner && isEmployeeMatch(owner, employeeName)) { if (!mine) mine = acts[i]; }
      else if (owner) lockedByOthers++;
      else if (skippedActs.indexOf(acts[i].key) >= 0) freeSkipped.push(acts[i]);
      else free.push(acts[i]);
    }

    // Пропущенные акты выдаём только если других свободных нет
    var fromSkipped = false;
    var current = mine || free.shift() || null;
    if (!current && freeSkipped.length) { current = freeSkipped.shift(); fromSkipped = true; }
    if (!current) {
      setFbsActLock(ctx.bpSs, employeeName, null);
      return jsonOk({ success: true, act: null, lockedByOthers: lockedByOthers });
    }

    setFbsActLock(ctx.bpSs, employeeName, current.act);

    // Пропущенные позиции — в конец акта (порядок остальных сохраняется)
    var rows = current.rows.filter(function (r) { return skippedPos.indexOf(current.key + '|' + fbsNorm(r.sku)) < 0; })
      .concat(current.rows.filter(function (r) { return skippedPos.indexOf(current.key + '|' + fbsNorm(r.sku)) >= 0; }));

    return jsonOk({
      success:        true,
      act:            current.act,
      rows:           rows,
      actsLeft:       free.length + freeSkipped.length,   // свободных актов после текущего
      skippedLeft:    freeSkipped.length,
      fromSkipped:    fromSkipped,
      lockedByOthers: lockedByOthers
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST logFbsActResult
 * { employeeId, act, sku, row, result: 'Найден'|'Не найден', foundCell, foundQty }
 */
function handleLogFbsActResult(data) {
  var result = String(data.result || '').trim();
  if (FBS_ACT_RESULTS.indexOf(result) < 0) return jsonOk({ success: false, error: 'Неизвестный результат: ' + result });
  if (!data.act || !data.sku) return jsonOk({ success: false, error: 'Неполные данные' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var isFound   = result === 'Найден';
  var foundCell = String(data.foundCell || '').trim();
  var foundQty  = parseInt(data.foundQty, 10) || 0;
  if (isFound && (!foundCell || foundQty < 1)) {
    return jsonOk({ success: false, error: 'Укажите ячейку и количество' });
  }

  var ctx = getFbsSearchSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var sheet = ctx.sheet, cols = ctx.cols;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    var actKey = fbsNorm(data.act), skuKey = fbsNorm(data.sku);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    var all = sheet.getRange(2, 1, Math.max(lastRow - 1, 1), lastCol).getValues();

    function matches(r) {
      return r && fbsNorm(r[cols.act]) === actKey && fbsNorm(r[cols.sku]) === skuKey;
    }

    // Строка по номеру; если строки сдвинулись — ищем первую необработанную с тем же Акт+ШК
    var rowNum = parseInt(data.row, 10) || 0;
    var r = rowNum >= 2 ? all[rowNum - 2] : null;
    if (!matches(r) || fbsText(r[cols.status])) {
      rowNum = 0;
      for (var i = 0; i < all.length; i++) {
        if (matches(all[i]) && !fbsText(all[i][cols.status])) { rowNum = i + 2; break; }
      }
      if (!rowNum) return jsonOk({ success: false, error: 'Позиция уже обработана или удалена', alreadyDone: true });
    }

    sheet.getRange(rowNum, cols.status   + 1).setValue(result);
    sheet.getRange(rowNum, cols.foundCell + 1).setValue(isFound ? foundCell : '');
    sheet.getRange(rowNum, cols.foundQty + 1).setValue(isFound ? foundQty : 0);
    sheet.getRange(rowNum, cols.employee + 1).setValue(employeeName);
    all[rowNum - 2][cols.status] = result;

    // Остались ли в акте необработанные строки?
    var actLeft = 0;
    for (var j = 0; j < all.length; j++) {
      var stj = cols.storage >= 0 ? fbsText(all[j][cols.storage]) : '';
      if (fbsNorm(all[j][cols.act]) === actKey && !fbsText(all[j][cols.status]) &&
          (fbsSplitCells(all[j][cols.cells]).length || stj) &&
          !(stj && fbsStorageBlocked(stj))) actLeft++;
    }
    setFbsActLock(ctx.bpSs, employeeName, actLeft ? fbsText(data.act) : null);

    return jsonOk({ success: true, actLeft: actLeft });
  } finally {
    lock.releaseLock();
  }
}

/** POST releaseFbsAct { employeeId } — снять бронь при выходе из экрана. */
function handleReleaseFbsAct(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: true });
  var bpSs = getBpSpreadsheet();
  if (!bpSs) return jsonOk({ success: true });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят' });
  try {
    setFbsActLock(bpSs, employeeName, null);
  } finally {
    lock.releaseLock();
  }
  return jsonOk({ success: true });
}


// ═══════════════════════════════════════════════════════════
//  FBS — ПОИСК ВЫЧЕРКОВ (лист «Поиск FBS» в этой KPI-таблице)
//  Данные кладёт Python-скрипт каждое утро (fbs_vycherki_export.py).
//  • Очередь: строки с ШК и пустым «Статус», сортировка по «Сумма»
//    по убыванию (при равенстве — раньше вычеркнутые первыми).
//  • Бронь: одна позиция на сотрудника, в CacheService на 30 минут
//    (продлевается при каждом запросе). Брони по содержимому строки,
//    поэтому переживают утреннюю перезапись листа.
//  • Результат: «Найден» (+ ячейка) / «Не найден» →
//    Статус, Ячейка где найдено, Сотрудник Аналитики, Дата и время поиска.
// ═══════════════════════════════════════════════════════════
var SHEET_FBS_VYCH     = 'Поиск FBS';
var FBS_VYCH_RESULTS   = ['Найден', 'Не найден'];
var FBS_VYCH_LOCK_SEC  = 30 * 60;

function getFbsVychColumns(sheet) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h || '').toLowerCase().replace(/\s+/g, ' ').trim(); });
  function find(exact, prefix) {
    var i = headers.indexOf(exact);
    if (i >= 0) return i;
    if (prefix) for (var k = 0; k < headers.length; k++) if (headers[k].indexOf(prefix) === 0) return k;
    return -1;
  }
  return {
    date:      find('дата вычерка', 'дата вычерка'),
    sku:       find('шк товара', 'шк товара'),
    desc:      find('описание'),
    category:  find('категория 1', 'категория'),
    cell:      find('ячейка'),
    qty:       find('товаров'),
    price:     find('цена продажи', 'цена'),
    sum:       find('сумма'),
    worker:    find('работник'),
    status:    find('статус'),
    foundCell: find('ячейка где найдено', 'ячейка где'),
    foundQty:  find('найдено'),
    employee:  find('сотрудник аналитики', 'сотрудник'),
    searchAt:  find('дата и время поиска', 'дата и время')
  };
}

function getFbsVychSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_FBS_VYCH);
  if (!sheet) return { error: 'Не найден лист «' + SHEET_FBS_VYCH + '»' };
  if (sheet.getLastRow() < 1) return { error: 'Лист «' + SHEET_FBS_VYCH + '» пуст' };
  var cols = getFbsVychColumns(sheet);
  var required = { sku: 'ШК товара', status: 'Статус', foundCell: 'Ячейка где найдено', foundQty: 'Найдено',
                   employee: 'Сотрудник Аналитики', searchAt: 'Дата и время поиска' };
  for (var k in required) {
    if (cols[k] < 0) return { error: 'В «' + SHEET_FBS_VYCH + '» нет колонки «' + required[k] + '»' };
  }
  return { ss: ss, sheet: sheet, cols: cols };
}

function fbsNum(v) {
  if (typeof v === 'number') return v;
  var n = parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.'));
  return isNaN(n) ? 0 : n;
}

/** Ключ позиции: дата + ШК + ячейка + работник (как в Python-выгрузке). */
function fbsVychKey(r, cols) {
  function part(i) { return i >= 0 ? fbsNorm(r[i] instanceof Date ? fbsFormatDate(r[i]) : r[i]) : ''; }
  return [part(cols.date), part(cols.sku), part(cols.cell), part(cols.worker)].join('|');
}

function fbsVychTask(r, cols, rowNum, key) {
  function g(i) { return i >= 0 ? r[i] : ''; }
  return {
    row:      rowNum,
    key:      key,
    date:     g(cols.date) instanceof Date ? fbsFormatDate(g(cols.date)) : fbsText(g(cols.date)),
    sku:      fbsText(g(cols.sku)),
    desc:     fbsText(g(cols.desc)),
    category: fbsText(g(cols.category)),
    cell:     fbsText(g(cols.cell)),
    qty:      parseInt(g(cols.qty), 10) || 1,
    price:    fbsNum(g(cols.price)),
    sum:      fbsNum(g(cols.sum)),
    worker:   fbsText(g(cols.worker))
  };
}

/**
 * GET getFbsVycherkTask&id=...
 * Возвращает одну позицию (уже забронированную сотрудником или самую дорогую свободную).
 */
function handleGetFbsVycherkTask(employeeId) {
  var ctx = getFbsVychSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var employeeName = getEmployeeNameById(ctx.ss, employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    var sheet = ctx.sheet, cols = ctx.cols;
    var lastRow = sheet.getLastRow();
    var data = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues() : [];

    var pending = [];
    for (var i = 0; i < data.length; i++) {
      var r = data[i];
      if (!fbsText(r[cols.sku]) || fbsText(r[cols.status])) continue;
      pending.push({ i: i, key: fbsVychKey(r, cols), sum: cols.sum >= 0 ? fbsNum(r[cols.sum]) : 0 });
    }
    // Дорогие первыми; при равной сумме — по порядку в листе (раньше вычеркнутые)
    pending.sort(function (a, b) { return (b.sum - a.sum) || (a.i - b.i); });

    var cache   = CacheService.getScriptCache();
    var empKey  = 'VYCH_EMP_' + fbsNorm(employeeName);
    var myKey   = cache.get(empKey);
    var locks   = pending.length ? cache.getAll(pending.map(function (p) { return 'VYCH_LOCK_' + p.key; })) : {};

    var chosen = null, lockedByOthers = 0, free = 0;
    for (var k = 0; k < pending.length; k++) {
      var owner = locks['VYCH_LOCK_' + pending[k].key];
      var mine  = (myKey && myKey === pending[k].key) || (owner && isEmployeeMatch(owner, employeeName));
      if (mine && !chosen) { chosen = pending[k]; continue; }
      if (owner && !mine) { lockedByOthers++; continue; }
      free++;
    }
    if (!chosen) {
      for (var m = 0; m < pending.length; m++) {
        if (!locks['VYCH_LOCK_' + pending[m].key]) { chosen = pending[m]; free--; break; }
      }
    }

    if (!chosen) {
      cache.remove(empKey);
      return jsonOk({ success: true, task: null, lockedByOthers: lockedByOthers });
    }

    cache.put('VYCH_LOCK_' + chosen.key, employeeName, FBS_VYCH_LOCK_SEC);
    cache.put(empKey, chosen.key, FBS_VYCH_LOCK_SEC);

    return jsonOk({
      success:        true,
      task:           fbsVychTask(data[chosen.i], cols, chosen.i + 2, chosen.key),
      left:           Math.max(free, 0),      // свободных позиций, кроме текущей
      lockedByOthers: lockedByOthers
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * POST logFbsVycherkResult
 * { employeeId, key, row, result: 'Найден'|'Не найден', foundCell, foundQty }
 */
function handleLogFbsVycherkResult(data) {
  var result = String(data.result || '').trim();
  if (FBS_VYCH_RESULTS.indexOf(result) < 0) return jsonOk({ success: false, error: 'Неизвестный результат: ' + result });
  if (!data.key) return jsonOk({ success: false, error: 'Неполные данные' });
  var isFound   = result === 'Найден';
  var foundCell = String(data.foundCell || '').trim();
  var foundQty  = parseInt(data.foundQty, 10) || 0;
  if (isFound && !foundCell) return jsonOk({ success: false, error: 'Укажите ячейку, где нашли товар' });
  if (isFound && foundQty < 1) return jsonOk({ success: false, error: 'Укажите найденное количество' });

  var ctx = getFbsVychSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var employeeName = getEmployeeNameById(ctx.ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    var sheet = ctx.sheet, cols = ctx.cols;
    var lastRow = sheet.getLastRow();
    var data2 = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues() : [];

    // Строка по номеру; если лист перезаписан — ищем по ключу
    var rowNum = parseInt(data.row, 10) || 0;
    var r = rowNum >= 2 ? data2[rowNum - 2] : null;
    if (!r || fbsVychKey(r, cols) !== data.key) {
      rowNum = 0;
      for (var i = 0; i < data2.length; i++) {
        if (fbsVychKey(data2[i], cols) === data.key) { rowNum = i + 2; r = data2[i]; break; }
      }
    }
    if (!rowNum) return jsonOk({ success: false, error: 'Позиция не найдена (лист обновился)', alreadyDone: true });
    if (fbsText(r[cols.status])) return jsonOk({ success: false, error: 'Позиция уже обработана', alreadyDone: true });
    var maxQty = cols.qty >= 0 ? (parseInt(r[cols.qty], 10) || 1) : foundQty;
    if (isFound && foundQty > maxQty) return jsonOk({ success: false, error: 'Найдено больше, чем вычеркнуто (' + maxQty + ')' });

    sheet.getRange(rowNum, cols.status    + 1).setValue(result);
    sheet.getRange(rowNum, cols.foundCell + 1).setNumberFormat('@').setValue(isFound ? foundCell : '');
    sheet.getRange(rowNum, cols.foundQty  + 1).setValue(isFound ? foundQty : 0);
    sheet.getRange(rowNum, cols.employee  + 1).setValue(employeeName);
    sheet.getRange(rowNum, cols.searchAt  + 1).setNumberFormat('dd.MM.yyyy HH:mm:ss').setValue(new Date());

    var cache = CacheService.getScriptCache();
    cache.remove('VYCH_LOCK_' + data.key);
    cache.remove('VYCH_EMP_' + fbsNorm(employeeName));

    return jsonOk({ success: true });
  } finally {
    lock.releaseLock();
  }
}

/** POST releaseFbsVycherk { employeeId } — снять бронь при выходе. */
function handleReleaseFbsVycherk(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: true });
  var cache  = CacheService.getScriptCache();
  var empKey = 'VYCH_EMP_' + fbsNorm(employeeName);
  var myKey  = cache.get(empKey);
  if (myKey) cache.remove('VYCH_LOCK_' + myKey);
  cache.remove(empKey);
  return jsonOk({ success: true });
}


// ─── Пропуски в «Поиске актов» (на сотрудника, хранятся 12 часов) ───
var FBS_SKIP_TTL_SEC = 12 * 60 * 60;

function fbsSkipList(kind, employeeName) {
  try {
    var raw = CacheService.getScriptCache().get('FBSSKIP_' + kind + '_' + fbsNorm(employeeName));
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function fbsSkipAdd(kind, employeeName, key) {
  var list = fbsSkipList(kind, employeeName);
  if (list.indexOf(key) < 0) list.push(key);
  if (list.length > 300) list = list.slice(-300);
  CacheService.getScriptCache().put('FBSSKIP_' + kind + '_' + fbsNorm(employeeName), JSON.stringify(list), FBS_SKIP_TTL_SEC);
}

/** POST skipFbsAct { employeeId, act } — пропустить акт целиком: снять бронь, больше не выдавать (пока есть другие). */
function handleSkipFbsAct(data) {
  if (!data.act) return jsonOk({ success: false, error: 'Неполные данные' });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  var bpSs = getBpSpreadsheet();
  if (!bpSs) return jsonOk({ success: false, error: 'Нет доступа к таблице БП' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    fbsSkipAdd('ACT', employeeName, fbsNorm(data.act));
    setFbsActLock(bpSs, employeeName, null);
  } finally {
    lock.releaseLock();
  }
  return jsonOk({ success: true });
}

/** POST skipFbsActPos { employeeId, act, sku } — позиция уходит в конец акта. */
function handleSkipFbsActPos(data) {
  if (!data.act || !data.sku) return jsonOk({ success: false, error: 'Неполные данные' });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  fbsSkipAdd('POS', employeeName, fbsNorm(data.act) + '|' + fbsNorm(data.sku));
  return jsonOk({ success: true });
}


/**
 * POST logFbsActBulk { employeeId, act, result: 'Найден'|'Не найден', foundCell }
 * Отмечает разом ВСЕ необработанные позиции акта.
 * «Найден»: Найдено = Количество для поиска, Найдено в ячейке = foundCell.
 */
function handleLogFbsActBulk(data) {
  var result = String(data.result || '').trim();
  if (FBS_ACT_RESULTS.indexOf(result) < 0) return jsonOk({ success: false, error: 'Неизвестный результат: ' + result });
  if (!data.act) return jsonOk({ success: false, error: 'Неполные данные' });
  var isFound   = result === 'Найден';
  var foundCell = String(data.foundCell || '').trim();
  if (isFound && !foundCell) return jsonOk({ success: false, error: 'Укажите ячейку, где нашли акт' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });

  var ctx = getFbsSearchSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var sheet = ctx.sheet, cols = ctx.cols;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  try {
    var actKey  = fbsNorm(data.act);
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return jsonOk({ success: false, error: 'Лист пуст' });
    var all = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();

    var marked = 0;
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      if (fbsNorm(r[cols.act]) !== actKey || !fbsText(r[cols.sku]) || fbsText(r[cols.status])) continue;
      if (cols.storage >= 0 && fbsStorageBlocked(r[cols.storage])) continue;
      var qty = cols.qty >= 0 ? (parseInt(r[cols.qty], 10) || 1) : 1;
      var rowNum = i + 2;
      sheet.getRange(rowNum, cols.status    + 1).setValue(result);
      sheet.getRange(rowNum, cols.foundCell + 1).setValue(isFound ? foundCell : '');
      sheet.getRange(rowNum, cols.foundQty  + 1).setValue(isFound ? qty : 0);
      sheet.getRange(rowNum, cols.employee  + 1).setValue(employeeName);
      marked++;
    }
    setFbsActLock(ctx.bpSs, employeeName, null);
    return jsonOk({ success: true, marked: marked });
  } finally {
    lock.releaseLock();
  }
}


// ═══════════════════════════════════════════════════════════
//  ПОИСК ВЫЧЕРКОВ (ВОЗВРАТЫ) — проект с помощниками
//  Лист данных:  «Вычерки возвратов» (загружается вручную)
//  Лист людей:   «Помощники» — ID | ФИО | Склад | На смене
//  Сводка:       «Сводка вычерков» (формулы, создаётся при распределении)
//
//  Распределение (меню «РАО»): ВСЕ строки без «Статуса» раздаются заново
//  между помощниками с галочкой «На смене» в рамках своего склада.
//  Уровни по «Цене всех товаров»: ≥1 млн → 500 тыс.–1 млн → <500 тыс.
//  Внутри уровня — по ячейкам (натуральный порядок), нарезка на
//  непрерывные участки с примерно равной суммой.
//  Исполнитель и Порядок пишутся в лист; сотрудник видит один список.
// ═══════════════════════════════════════════════════════════
var SHEET_VOZV         = 'Вычерки возвратов';
var SHEET_HELPERS      = 'Помощники';
var SHEET_VOZV_SUMMARY = 'Сводка вычерков';
var VOZV_RESULTS       = ['Найден', 'Не найден'];
var VOZV_TIERS         = [1000000, 500000];   // границы уровней (сум)

function vozvHeaders(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h || '').toLowerCase().replace(/\s+/g, ' ').trim(); });
}

function vozvFind(headers, exact, prefixes) {
  for (var e = 0; e < exact.length; e++) {
    var i = headers.indexOf(exact[e]);
    if (i >= 0) return i;
  }
  for (var k = 0; k < headers.length; k++) {
    for (var p = 0; p < (prefixes || []).length; p++) {
      if (headers[k].indexOf(prefixes[p]) === 0) return k;
    }
  }
  return -1;
}

/** Колонки «Вычерков возвратов»; при ensure=true добавляет «Исполнитель» и «Порядок» в конец. */
function vozvColumns(sheet, ensure) {
  var h = vozvHeaders(sheet);
  var cols = {
    sku:       vozvFind(h, ['шк'], []),
    price:     vozvFind(h, ['цена продажи'], ['цена прод']),
    total:     vozvFind(h, ['цена всех товаров'], ['цена всех']),
    desc:      vozvFind(h, ['описание'], []),
    qty:       vozvFind(h, ['товаров'], []),
    warehouse: vozvFind(h, ['склад'], []),
    cell:      vozvFind(h, ['key', 'ячейка'], []),
    date:      vozvFind(h, ['дата миссинга'], ['дата мисс']),
    worker:    vozvFind(h, [], ['фио сотрудник']),
    category:  vozvFind(h, ['l1_title', 'категория'], []),
    productId: vozvFind(h, ['product_id'], ['product']),
    status:    vozvFind(h, ['статус'], []),
    searcher:  vozvFind(h, ['сотрудник поиска'], ['сотрудник пои']),
    searchAt:  vozvFind(h, ['дата поиска'], ['дата пои']),
    foundCell: vozvFind(h, ['ячейка где нашли', 'ячейка где найдено'], ['ячейка где']),
    foundQty:  vozvFind(h, ['найдено'], []),
    foundSum:  vozvFind(h, ['сумма найдено', 'сумма найденного'], ['сумма найд']),
    assignee:  vozvFind(h, ['исполнитель'], []),
    order:     vozvFind(h, ['порядок'], [])
  };
  if (ensure) {
    var lastCol = sheet.getLastColumn();
    if (cols.assignee < 0) { sheet.getRange(1, ++lastCol).setValue('Исполнитель'); cols.assignee = lastCol - 1; }
    if (cols.order    < 0) { sheet.getRange(1, ++lastCol).setValue('Порядок');     cols.order    = lastCol - 1; }
  }
  return cols;
}

function vozvMissingCols(cols) {
  var need = { sku: 'ШК', total: 'Цена всех товаров', warehouse: 'Склад', cell: 'key', status: 'Статус',
               searcher: 'Сотрудник поиска', searchAt: 'Дата поиска', foundCell: 'Ячейка где нашли',
               foundQty: 'Найдено', foundSum: 'Сумма найдено' };
  var miss = [];
  for (var k in need) if (cols[k] < 0) miss.push(need[k]);
  return miss;
}

function vozvNorm(v) { return String(v === null || v === undefined ? '' : v).trim().toLowerCase().replace(/\s+/g, ' '); }
function vozvNum(v) {
  if (typeof v === 'number') return v;
  var n = parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.'));
  return isNaN(n) ? 0 : n;
}
function vozvText(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return String(Math.round(v));
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tashkent', 'dd.MM.yyyy HH:mm');
  return String(v).trim();
}

/** Натуральное сравнение ячеек: SN1.9.2 < SN1.10.1 */
function vozvCellCompare(a, b) {
  var ta = String(a || '').toUpperCase().match(/\d+|\D+/g) || [];
  var tb = String(b || '').toUpperCase().match(/\d+|\D+/g) || [];
  for (var i = 0; i < Math.max(ta.length, tb.length); i++) {
    var x = ta[i], y = tb[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    var nx = /^\d+$/.test(x), ny = /^\d+$/.test(y);
    if (nx && ny) { var d = parseInt(x, 10) - parseInt(y, 10); if (d) return d; }
    else if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** Помощники: [{ id, name, warehouse, onShift }] */
function vozvReadHelpers(ss) {
  var sh = ss.getSheetByName(SHEET_HELPERS);
  if (!sh || sh.getLastRow() < 2) return [];
  var h = vozvHeaders(sh);
  var cId = vozvFind(h, ['id', 'id (wms)', 'wms id', 'ид'], ['id']);
  var cName = vozvFind(h, ['фио'], ['фио']);
  var cWh = vozvFind(h, ['склад'], []);
  var cOn = vozvFind(h, ['на смене'], ['на смен']);
  if (cId < 0) cId = 0;
  if (cName < 0) cName = 1;
  if (cWh < 0) cWh = 2;
  if (cOn < 0) cOn = 3;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
  var out = [];
  data.forEach(function (r) {
    var id = String(r[cId] === undefined ? '' : r[cId]).trim();
    var name = String(r[cName] || '').trim();
    if (!id || !name) return;
    out.push({ id: id, name: name, warehouse: String(r[cWh] || '').trim(),
               onShift: r[cOn] === true || String(r[cOn]).toUpperCase() === 'TRUE' });
  });
  return out;
}

function vozvFindHelper(ss, id) {
  var list = vozvReadHelpers(ss);
  for (var i = 0; i < list.length; i++) if (list[i].id === String(id).trim()) return list[i];
  return null;
}

/** Имя, под которым человек получает задачи: ФИО из «Помощников», иначе из «Сотрудников». */
function vozvResolveName(ss, id) {
  var h = vozvFindHelper(ss, id);
  if (h) return h.name;
  return getEmployeeNameById(ss, id);
}

// ─── Распределение (меню) ───────────────────────────────────
function distributeVozv() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_VOZV);
  if (!sheet || sheet.getLastRow() < 2) { ui.alert('Лист «' + SHEET_VOZV + '» не найден или пуст.'); return; }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { ui.alert('Скрипт занят, попробуйте через минуту.'); return; }
  try {
    var cols = vozvColumns(sheet, true);
    var miss = vozvMissingCols(cols);
    if (miss.length) { ui.alert('В «' + SHEET_VOZV + '» нет колонок: ' + miss.join(', ')); return; }

    var helpers = vozvReadHelpers(ss).filter(function (x) { return x.onShift; });
    if (!helpers.length) { ui.alert('В листе «' + SHEET_HELPERS + '» никто не отмечен «На смене».'); return; }

    var byWh = {};   // склад → [helper]
    helpers.forEach(function (x) {
      var k = vozvNorm(x.warehouse);
      (byWh[k] = byWh[k] || []).push({ name: x.name, warehouse: x.warehouse, sum: 0, count: 0, seq: 0 });
    });

    var lastRow = sheet.getLastRow();
    var data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
    var assignCol = data.map(function (r) { return [r[cols.assignee]]; });
    var orderCol  = data.map(function (r) { return [r[cols.order]]; });

    // Все строки без статуса — в пул, назначения у них сбрасываются
    var pool = {};   // склад → [{ i, total, cell }]
    var noHelpers = {};
    for (var i = 0; i < data.length; i++) {
      var r = data[i];
      if (!vozvText(r[cols.sku]) || vozvText(r[cols.status])) continue;
      assignCol[i][0] = '';
      orderCol[i][0]  = '';
      var wk = vozvNorm(r[cols.warehouse]);
      if (!byWh[wk]) { noHelpers[r[cols.warehouse] || '(пусто)'] = (noHelpers[r[cols.warehouse] || '(пусто)'] || 0) + 1; continue; }
      (pool[wk] = pool[wk] || []).push({ i: i, total: vozvNum(r[cols.total]), cell: vozvText(r[cols.cell]) });
    }

    var report = [];
    Object.keys(pool).forEach(function (wk) {
      var people = byWh[wk];
      var items  = pool[wk];
      var tiers = [[], [], []];
      items.forEach(function (it) {
        tiers[it.total >= VOZV_TIERS[0] ? 0 : it.total >= VOZV_TIERS[1] ? 1 : 2].push(it);
      });

      tiers.forEach(function (list) {
        if (!list.length) return;
        list.sort(function (a, b) { return vozvCellCompare(a.cell, b.cell) || (b.total - a.total); });
        var tierSum = list.reduce(function (s, it) { return s + it.total; }, 0);
        var n = people.length;
        var acc = 0, p = 0;
        for (var j = 0; j < list.length; j++) {
          var it = list[j];
          // Переходим к следующему, когда накопленная сумма перевалила его границу (и людей ещё хватает)
          while (p < n - 1 && acc >= tierSum * (p + 1) / n) p++;
          var person = people[p];
          person.seq++;
          person.count++;
          person.sum += it.total;
          assignCol[it.i][0] = person.name;
          orderCol[it.i][0]  = person.seq;
          acc += it.total;
        }
      });

      report.push('📦 ' + people[0].warehouse + ': ' + items.length + ' поз., ' + people.length + ' чел.\n' +
        people.map(function (x) { return '   • ' + x.name + ': ' + x.count + ' поз. / ' + Math.round(x.sum).toLocaleString() + ' сум'; }).join('\n'));
    });

    sheet.getRange(2, cols.assignee + 1, assignCol.length, 1).setValues(assignCol);
    sheet.getRange(2, cols.order + 1, orderCol.length, 1).setValues(orderCol);
    SpreadsheetApp.flush();

    buildVozvSummary(ss, sheet, cols);

    var extra = Object.keys(noHelpers).length
      ? '\n\n⚠️ Без помощников на смене (не распределено): ' + Object.keys(noHelpers).map(function (k) { return k + ' — ' + noHelpers[k]; }).join(', ')
      : '';
    ui.alert('✅ Вычерки распределены\n\n' + (report.join('\n\n') || 'Нет позиций без статуса.') + extra);
  } finally {
    lock.releaseLock();
  }
}

/** Какой разделитель аргументов понимает таблица: пробуем «;», если ошибка — «,». */
function vozvFormulaSeparator(sheet) {
  var probe = sheet.getRange(1, 30);
  var sep = ';';
  try {
    probe.setFormula('=SUM(1;1)');
    SpreadsheetApp.flush();
    if (probe.getValue() !== 2) sep = ',';
  } catch (e) {
    sep = ',';
  }
  probe.clearContent();
  return sep;
}

function vozvColLetter(idx) {   // 0-based → A, B, ..., AA
  var s = '', n = idx + 1;
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/**
 * «Сводка вычерков» — пересчитывается целиком из «Вычерков возвратов» (только значения, без формул).
 *  • 100% = обработано: строки со статусом «Найден» / «Не найден».
 *  • День — по «Дате поиска», сотрудник — по «Сотруднику поиска», склад — из строки товара.
 *  • Доли по штукам и по сумме. Сумма обработано = «Цена всех товаров» обработанных строк,
 *    Найдено сум = «Сумма найдено», Не найдено сум = обработано − найдено.
 *  • Сверху «ВСЕ ДНИ» по складам, ниже — дни (новые сверху): люди + итоги по складам.
 */
function buildVozvSummary(ss, dataSheet, cols) {
  var head = ['Дата', 'Склад', 'Сотрудник',
              'Назначено, шт', 'Осталось, шт', 'Выполнено, %',
              'Обработано, шт', 'Найдено, шт', 'Доля найдено, шт', 'Не найдено, шт', 'Доля не найдено, шт',
              'Обработано, сум', 'Найдено, сум', 'Доля найдено, сум', 'Не найдено, сум', 'Доля не найдено, сум'];
  var W = head.length;
  var tz = 'Asia/Tashkent';

  function asDate(v) {
    if (v instanceof Date) return v;
    var m = String(v || '').match(/(\d{2})\.(\d{2})\.(\d{4})/);
    return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
  }
  function acc() { return { rem: 0, cnt: 0, found: 0, nf: 0, sum: 0, fsum: 0 }; }
  function add(a, r) { a.rem += r.rem; a.cnt += r.cnt; a.found += r.found; a.nf += r.nf; a.sum += r.sum; a.fsum += r.fsum; }
  var now = new Date();
  var todayKey = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  var todayLabel = Utilities.formatDate(now, tz, 'dd.MM.yyyy');

  var days = {};
  var allWh = {}, allTotal = acc();
  var lastRow = dataSheet.getLastRow();
  if (lastRow >= 2) {
    dataSheet.getRange(2, 1, lastRow - 1, dataSheet.getLastColumn()).getValues().forEach(function (r) {
      var st = vozvText(r[cols.status]);
      var wh = String(r[cols.warehouse] || '').trim() || '—';
      var key, label, who, one;
      if (st === 'Найден' || st === 'Не найден') {
        var d = asDate(r[cols.searchAt]);
        if (!d) return;
        key = Utilities.formatDate(d, tz, 'yyyy-MM-dd');
        label = Utilities.formatDate(d, tz, 'dd.MM.yyyy');
        who = String((cols.searcher >= 0 && r[cols.searcher]) || (cols.assignee >= 0 && r[cols.assignee]) || '').trim() || '—';
        one = { rem: 0, cnt: 1, found: st === 'Найден' ? 1 : 0, nf: st === 'Не найден' ? 1 : 0,
                sum: vozvNum(r[cols.total]), fsum: st === 'Найден' ? vozvNum(r[cols.foundSum]) : 0 };
      } else if (!st) {
        // не обработано: остаток на сегодня у исполнителя (или «Не назначено»)
        if (!String(r[cols.sku] || '').trim()) return;
        key = todayKey; label = todayLabel;
        who = String((cols.assignee >= 0 && r[cols.assignee]) || '').trim() || 'Не назначено';
        one = { rem: 1, cnt: 0, found: 0, nf: 0, sum: 0, fsum: 0 };
      } else {
        return;
      }
      var D = days[key] || (days[key] = { label: label, people: {}, wh: {}, all: acc() });
      var pk = wh + '|' + who;
      var P = D.people[pk] || (D.people[pk] = { wh: wh, name: who, a: acc() });
      add(P.a, one);
      add(D.wh[wh] || (D.wh[wh] = acc()), one);
      add(D.all, one);
      add(allWh[wh] || (allWh[wh] = acc()), one);
      add(allTotal, one);
    });
  }

  function line(date, wh, name, a) {
    var nfSum = a.sum - a.fsum;
    var asg = a.cnt + a.rem;
    return [date, wh, name,
      asg, a.rem, asg ? a.cnt / asg : 0,
      a.cnt, a.found, a.cnt ? a.found / a.cnt : 0, a.nf, a.cnt ? a.nf / a.cnt : 0,
      a.sum, a.fsum, a.sum ? a.fsum / a.sum : 0, nfSum, a.sum ? nfSum / a.sum : 0];
  }

  var out = [head], bold = [], blank = head.map(function () { return ''; });
  Object.keys(allWh).sort().forEach(function (w) { out.push(line('ВСЕ ДНИ', w, 'Итого по складу', allWh[w])); bold.push(out.length); });
  out.push(line('ВСЕ ДНИ', 'ВСЕГО', 'Итого', allTotal)); bold.push(out.length);
  Object.keys(days).sort().reverse().forEach(function (k) {
    var D = days[k];
    out.push(blank);
    Object.keys(D.people).map(function (pk) { return D.people[pk]; })
      .sort(function (x, y) {
        return x.wh.localeCompare(y.wh) || ((x.name === 'Не назначено') - (y.name === 'Не назначено')) || x.name.localeCompare(y.name);
      })
      .forEach(function (P) { out.push(line(D.label, P.wh, P.name, P.a)); });
    Object.keys(D.wh).sort().forEach(function (w) { out.push(line(D.label, w, 'Итого по складу', D.wh[w])); bold.push(out.length); });
    out.push(line(D.label, 'ВСЕГО', 'Итого', D.all)); bold.push(out.length);
  });

  var sh = ss.getSheetByName(SHEET_VOZV_SUMMARY) || ss.insertSheet(SHEET_VOZV_SUMMARY);
  sh.clear();
  sh.clearFormats();
  sh.getRange(1, 1, out.length, W).setValues(out);
  var n = out.length - 1;
  sh.getRange(1, 1, 1, W).setFontWeight('bold').setBackground('#4c1d95').setFontColor('#ffffff');
  if (n > 0) {
    sh.getRange(2, 1, n, 3).setNumberFormat('@');
    [4, 5, 7, 8, 10].forEach(function (c) { sh.getRange(2, c, n, 1).setNumberFormat('0'); });
    [12, 13, 15].forEach(function (c) { sh.getRange(2, c, n, 1).setNumberFormat('#,##0'); });
    [6, 9, 11, 14, 16].forEach(function (c) { sh.getRange(2, c, n, 1).setNumberFormat('0%'); });
  }
  bold.forEach(function (r) {
    sh.getRange(r, 1, 1, W).setFontWeight('bold')
      .setBackground(String(out[r - 1][0]) === 'ВСЕ ДНИ' ? '#ddd6fe' : '#ede9fe');
  });
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, W);
}

// ─── Выдача списка сотруднику ──────────────────────────────
function handleGetVozvTasks(employeeId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var name = vozvResolveName(ss, employeeId);
  if (!name) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  var sheet = ss.getSheetByName(SHEET_VOZV);
  if (!sheet || sheet.getLastRow() < 2) return jsonOk({ success: true, tasks: [], done: 0, name: name });
  var cols = vozvColumns(sheet, false);
  if (cols.assignee < 0) return jsonOk({ success: true, tasks: [], done: 0, name: name });
  var miss = vozvMissingCols(cols);
  if (miss.length) return jsonOk({ success: false, error: 'В «' + SHEET_VOZV + '» нет колонок: ' + miss.join(', ') });

  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var me = vozvNorm(name);
  var tasks = [], done = 0;
  function g(r, c) { return c >= 0 ? r[c] : ''; }
  for (var i = 0; i < data.length; i++) {
    var r = data[i];
    if (vozvNorm(r[cols.assignee]) !== me) continue;
    if (vozvText(r[cols.status])) { done++; continue; }
    tasks.push({
      row:       i + 2,
      order:     vozvNum(r[cols.order]),
      sku:       vozvText(r[cols.sku]),
      desc:      vozvText(g(r, cols.desc)),
      qty:       parseInt(g(r, cols.qty), 10) || 1,
      price:     vozvNum(g(r, cols.price)),
      total:     vozvNum(r[cols.total]),
      cell:      vozvText(r[cols.cell]),
      category:  vozvText(g(r, cols.category)),
      productId: vozvText(g(r, cols.productId)),
      date:      vozvText(g(r, cols.date))
    });
  }
  tasks.sort(function (a, b) { return a.order - b.order; });
  return jsonOk({ success: true, tasks: tasks, done: done, name: name });
}

// ─── Запись результата (без общей блокировки: строки закреплены за людьми) ───
function handleLogVozvResult(data) {
  var result = String(data.result || '').trim();
  if (VOZV_RESULTS.indexOf(result) < 0) return jsonOk({ success: false, error: 'Неизвестный результат' });
  var isFound   = result === 'Найден';
  var foundCell = String(data.foundCell || '').trim();
  var foundQty  = parseInt(data.foundQty, 10) || 0;
  if (isFound && (!foundCell || foundQty < 1)) return jsonOk({ success: false, error: 'Укажите ячейку и количество' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var name = vozvResolveName(ss, data.employeeId);
  if (!name) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  var sheet = ss.getSheetByName(SHEET_VOZV);
  if (!sheet) return jsonOk({ success: false, error: 'Лист «' + SHEET_VOZV + '» не найден' });
  var cols = vozvColumns(sheet, false);

  var rowNum = parseInt(data.row, 10) || 0;
  if (rowNum < 2 || rowNum > sheet.getLastRow()) return jsonOk({ success: false, reassigned: true, error: 'Список обновлён' });
  var lastCol = sheet.getLastColumn();
  var r = sheet.getRange(rowNum, 1, 1, lastCol).getValues()[0];

  if (vozvText(r[cols.sku]) !== String(data.sku || '').trim() || vozvNorm(r[cols.assignee]) !== vozvNorm(name)) {
    return jsonOk({ success: false, reassigned: true, error: 'Позиция передана другому — список обновлён' });
  }
  if (vozvText(r[cols.status])) return jsonOk({ success: false, alreadyDone: true, error: 'Позиция уже отмечена' });

  var qty = parseInt(r[cols.qty], 10) || 1;
  if (isFound && foundQty > qty) return jsonOk({ success: false, error: 'Найдено больше, чем вычеркнуто (' + qty + ')' });
  var price = cols.price >= 0 ? vozvNum(r[cols.price]) : (vozvNum(r[cols.total]) / qty);
  var qtyOut = isFound ? foundQty : 0;

  // Одна запись: диапазон колонок результата целиком (значения между ними сохраняются как были)
  var set = {};
  set[cols.status]    = result;
  set[cols.searcher]  = name;
  set[cols.searchAt]  = new Date();
  set[cols.foundCell] = isFound ? foundCell : '';
  set[cols.foundQty]  = qtyOut;
  set[cols.foundSum]  = qtyOut * price;
  var idx = Object.keys(set).map(Number);
  var c0 = Math.min.apply(null, idx), c1 = Math.max.apply(null, idx);
  var seg = r.slice(c0, c1 + 1);
  idx.forEach(function (c) { seg[c - c0] = set[c]; });
  sheet.getRange(rowNum, c0 + 1, 1, seg.length).setValues([seg]);
  sheet.getRange(rowNum, cols.searchAt + 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');

  return jsonOk({ success: true });
}


// ─── Поиск актов: фильтр хранения, история, повторный поиск ───
var FBS_SUPPORT_SS_ID    = '1rkCY44yxdsYdEqyPj4q9-uhV9oX_ydF629K0ienOCjA'; // ФБС компенсация (сергели)
var FBS_SUPPORT_SHEET    = 'Лист1';

/** Акт ещё не на хранении — не выдаём на поиск. */
function fbsStorageBlocked(v) {
  return /^\s*(CARGO_PLACE|WORKPLACE)/i.test(String(v || ''));
}

/** GET getFbsActHistory&id=... — все позиции, отмеченные сотрудником (новые сверху). */
function handleGetFbsActHistory(employeeId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  var ctx = getFbsSearchSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var sheet = ctx.sheet, cols = ctx.cols;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return jsonOk({ success: true, items: [] });
  var data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  var items = [];
  for (var i = data.length - 1; i >= 0 && items.length < 500; i--) {
    var r = data[i];
    var status = fbsText(r[cols.status]);
    if (!status || !isEmployeeMatch(r[cols.employee], employeeName)) continue;
    items.push({
      row:       i + 2,
      act:       fbsText(r[cols.act]),
      sku:       fbsText(r[cols.sku]),
      desc:      cols.desc >= 0 ? fbsText(r[cols.desc]) : '',
      qty:       cols.qty  >= 0 ? (parseInt(r[cols.qty], 10) || 1) : 1,
      cells:     fbsSplitCells(r[cols.cells]),
      storage:   cols.storage >= 0 ? fbsText(r[cols.storage]) : '',
      gm:        cols.gm >= 0 ? fbsText(r[cols.gm]) : '',
      status:    status,
      foundCell: fbsText(r[cols.foundCell]),
      foundQty:  parseInt(r[cols.foundQty], 10) || 0
    });
  }
  return jsonOk({ success: true, items: items });
}

/**
 * POST logFbsActRecheck { employeeId, row, act, sku, foundCell, foundQty }
 * Повторный поиск: «Не найден» → «Найден». Пишет в «Поиск FBS» и сразу в «ФБС компенсация».
 */
function handleLogFbsActRecheck(data) {
  var foundCell = String(data.foundCell || '').trim();
  var foundQty  = parseInt(data.foundQty, 10) || 0;
  if (!data.act || !data.sku) return jsonOk({ success: false, error: 'Неполные данные' });
  if (!foundCell || foundQty < 1) return jsonOk({ success: false, error: 'Укажите ячейку и количество' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var employeeName = getEmployeeNameById(ss, data.employeeId);
  if (!employeeName) return jsonOk({ success: false, error: 'Сотрудник не найден' });
  var ctx = getFbsSearchSheet();
  if (ctx.error) return jsonOk({ success: false, error: ctx.error });
  var sheet = ctx.sheet, cols = ctx.cols;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOk({ success: false, error: 'Сервер занят, попробуйте ещё раз' });
  var saved;
  try {
    var actKey = fbsNorm(data.act), skuKey = fbsNorm(data.sku);
    var lastRow = sheet.getLastRow();
    var all = sheet.getRange(2, 1, Math.max(lastRow - 1, 1), sheet.getLastColumn()).getValues();
    var rowNum = parseInt(data.row, 10) || 0;
    var ok = function (r) {
      return r && fbsNorm(r[cols.act]) === actKey && fbsNorm(r[cols.sku]) === skuKey &&
             fbsText(r[cols.status]) === 'Не найден' && isEmployeeMatch(r[cols.employee], employeeName);
    };
    if (!(rowNum >= 2 && ok(all[rowNum - 2]))) {
      rowNum = 0;
      for (var i = 0; i < all.length; i++) if (ok(all[i])) { rowNum = i + 2; break; }
    }
    if (!rowNum) return jsonOk({ success: false, error: 'Позиция не найдена или уже не «Не найден»' });

    var r = all[rowNum - 2];
    var maxQty = cols.qty >= 0 ? (parseInt(r[cols.qty], 10) || 1) : foundQty;
    if (foundQty > maxQty) return jsonOk({ success: false, error: 'Найдено больше, чем по заданию (' + maxQty + ')' });

    sheet.getRange(rowNum, cols.status    + 1).setValue('Найден');
    sheet.getRange(rowNum, cols.foundCell + 1).setValue(foundCell);
    sheet.getRange(rowNum, cols.foundQty  + 1).setValue(foundQty);
    sheet.getRange(rowNum, cols.employee  + 1).setValue(employeeName);
    if (cols.price >= 0 && cols.sumFound >= 0) {
      var price = parseFloat(String(r[cols.price]).replace(/\s/g, '').replace(',', '.')) || 0;
      if (price) sheet.getRange(rowNum, cols.sumFound + 1).setValue(price * foundQty);
    }
    saved = { act: fbsText(r[cols.act]), sku: fbsText(r[cols.sku]) };
  } finally {
    lock.releaseLock();
  }

  // Сразу — в таблицу саппортов (ошибка здесь не отменяет запись: часовая синхронизация догонит)
  var pushed = false, pushError = '';
  try {
    pushed = fbsPushToSupport(saved.act, saved.sku, {
      'статус': 'Найден', 'найдено в ячейке': foundCell, 'найдено': foundQty, 'сотрудник аналитики': employeeName
    }) > 0;
  } catch (e) { pushError = String(e); }

  return jsonOk({ success: true, pushedToSupport: pushed, pushError: pushError });
}

/** Пишет значения в «ФБС компенсация (сергели)» во все строки с тем же «акт + ШК». Возвращает число строк. */
function fbsPushToSupport(act, sku, valuesByHeader) {
  var sss = SpreadsheetApp.openById(FBS_SUPPORT_SS_ID);
  var sh = sss.getSheetByName(FBS_SUPPORT_SHEET) || sss.getSheets()[0];
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return 0;
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h || '').toLowerCase().replace(/\s+/g, ' ').trim(); });
  var cAct = headers.indexOf('номер акта возврата');
  if (cAct < 0) for (var a = 0; a < headers.length; a++) if (headers[a].indexOf('номер акта') === 0) { cAct = a; break; }
  var cSku = -1;
  for (var b = 0; b < headers.length; b++) if (headers[b].indexOf('шк товара') === 0) { cSku = b; break; }
  if (cAct < 0 || cSku < 0) throw new Error('В «ФБС компенсация» нет колонок акт/ШК');

  var targets = [];
  for (var h in valuesByHeader) { var ci = headers.indexOf(h); if (ci >= 0) targets.push({ c: ci, v: valuesByHeader[h] }); }
  if (!targets.length) return 0;

  var keys = sh.getRange(2, 1, lastRow - 1, Math.max(cAct, cSku) + 1).getValues();
  var actKey = fbsNorm(act), skuKey = fbsNorm(sku), n = 0;
  for (var i = 0; i < keys.length; i++) {
    if (fbsNorm(keys[i][cAct]) !== actKey || fbsNorm(keys[i][cSku]) !== skuKey) continue;
    targets.forEach(function (t) { sh.getRange(i + 2, t.c + 1).setValue(t.v); });
    n++;
  }
  return n;
}


/** Меню: пересоздать «Сводку вычерков» без перераспределения. */
function rebuildVozvSummary(silent) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_VOZV);
  if (!sheet) { if (silent !== true) SpreadsheetApp.getUi().alert('Лист «' + SHEET_VOZV + '» не найден.'); return; }
  var cols = vozvColumns(sheet, false);
  buildVozvSummary(ss, sheet, cols);
  if (silent !== true) SpreadsheetApp.getUi().alert('✅ Сводка вычерков обновлена');
}
