/**
 * ระบบเก็บงาน PA ศึกษานิเทศก์
 * อ้างอิงหลักเกณฑ์ ว 11/2564 (สำนักงาน ก.ค.ศ.) การประเมินตำแหน่งและวิทยฐานะ ตำแหน่งศึกษานิเทศก์
 * ฐานข้อมูล: Google Sheet (สคริปต์ผูกกับชีต)
 */

const APP_TITLE = 'ระบบเก็บงาน PA ศึกษานิเทศก์';

const SH = {
  WORKS: 'ผลงาน',
  CHAL: 'ประเด็นท้าทาย',
  IND: 'ตัวชี้วัด',
  SCORE: 'ประเมินตนเอง',
  SET: 'ตั้งค่า'
};

const COLS = {
  WORKS: [
    ['id', 'รหัส'], ['year', 'ปีงบประมาณ'], ['aspect', 'ด้าน'], ['indicator', 'ตัวชี้วัด'],
    ['title', 'ชื่องาน/กิจกรรม'], ['category', 'ประเภทหลักฐาน'], ['startDate', 'วันที่เริ่ม'],
    ['endDate', 'วันที่สิ้นสุด'], ['hours', 'จำนวนชั่วโมง'], ['target', 'กลุ่มเป้าหมาย/ผู้รับการนิเทศ'],
    ['place', 'สถานศึกษา/สถานที่'], ['detail', 'รายละเอียดการดำเนินงาน (Tasks)'],
    ['outcome', 'ผลลัพธ์ที่เกิดขึ้น (Outcomes)'], ['link', 'ลิงก์หลักฐาน'], ['image', 'ลิงก์ภาพกิจกรรม'],
    ['status', 'สถานะ'], ['challengeId', 'เชื่อมโยงประเด็นท้าทาย'], ['createdAt', 'วันที่บันทึก'],
    ['updatedAt', 'แก้ไขล่าสุด']
  ],
  CHAL: [
    ['id', 'รหัส'], ['year', 'ปีงบประมาณ'], ['title', 'ประเด็นท้าทาย เรื่อง'],
    ['problem', 'สภาพปัญหาของการจัดการเรียนรู้และการจัดการศึกษา'], ['method', 'วิธีการดำเนินการให้บรรลุผล'],
    ['expectQuant', 'ผลลัพธ์ที่คาดหวัง เชิงปริมาณ'], ['expectQual', 'ผลลัพธ์ที่คาดหวัง เชิงคุณภาพ'],
    ['resultQuant', 'ผลที่เกิดขึ้นจริง เชิงปริมาณ'], ['resultQual', 'ผลที่เกิดขึ้นจริง เชิงคุณภาพ'],
    ['progress', 'ความก้าวหน้า (%)'], ['link', 'ลิงก์หลักฐาน'], ['createdAt', 'วันที่บันทึก'],
    ['updatedAt', 'แก้ไขล่าสุด']
  ],
  IND: [['code', 'รหัส'], ['aspect', 'ด้าน'], ['name', 'ตัวชี้วัด'], ['hint', 'ตัวอย่างหลักฐาน']],
  SCORE: [
    ['year', 'ปีงบประมาณ'], ['scores', 'ระดับคุณภาพรายตัวชี้วัด (JSON)'], ['part1', 'ส่วนที่ 1 (60)'],
    ['part2', 'ส่วนที่ 2 (40)'], ['total', 'รวม (100)'], ['result', 'ผลการประเมิน'], ['note', 'บันทึก'],
    ['updatedAt', 'แก้ไขล่าสุด']
  ],
  SET: [['key', 'คีย์'], ['label', 'รายการ'], ['value', 'ค่า']]
};

const DEFAULT_INDICATORS = [
  ['1.1', 1, 'ออกแบบ จัดทำแผนการนิเทศการศึกษา', 'แผนการนิเทศ ปฏิทินการนิเทศ บันทึกการวิเคราะห์สภาพปัญหา'],
  ['1.2', 1, 'คัดสรร สร้าง พัฒนา สื่อ นวัตกรรมและเทคโนโลยี', 'สื่อ นวัตกรรม เครื่องมือนิเทศ คู่มือ ระบบออนไลน์'],
  ['1.3', 1, 'ปฏิบัติการนิเทศ', 'บันทึกการนิเทศ ภาพกิจกรรม แบบสังเกตการสอน'],
  ['1.4', 1, 'การพัฒนางานวิชาการ', 'โครงการพัฒนางานวิชาการ เอกสารวิชาการ หลักสูตร'],
  ['1.5', 1, 'ประสานงานกับหน่วยงาน สถานประกอบการ', 'หนังสือประสานงาน บันทึกความร่วมมือ MOU'],
  ['1.6', 1, 'ติดตามและประเมินผลการจัดการศึกษา', 'แบบติดตาม ผลการประเมิน สรุปข้อมูล'],
  ['1.7', 1, 'รายงานผลการนิเทศ', 'รายงานผลการนิเทศ สรุปผลรายเครือข่าย'],
  ['2.1', 2, 'วางแผนการส่งเสริม สนับสนุน และพัฒนาการจัดการศึกษา', 'แผนงาน โครงการ ปฏิทินการดำเนินงาน'],
  ['2.2', 2, 'เสริมสร้างความเข้มแข็งให้กับสถานศึกษา/หน่วยงานการศึกษา', 'การอบรม PLC Coaching ภาพกิจกรรม'],
  ['2.3', 2, 'ติดตามประเมินผลการส่งเสริม สนับสนุนการจัดการศึกษา', 'แบบติดตาม รายงานผลการประเมิน'],
  ['2.4', 2, 'จัดทำรายงานสารสนเทศ', 'รายงานสารสนเทศ Dashboard ฐานข้อมูล'],
  ['3.1', 3, 'พัฒนาตนเองให้มีความรู้ ความสามารถ ทักษะ และสมรรถนะทางวิชาชีพศึกษานิเทศก์', 'เกียรติบัตร วุฒิบัตร หลักฐานการอบรม'],
  ['3.2', 3, 'เข้าร่วมแลกเปลี่ยนเรียนรู้ทางวิชาชีพ เพื่อพัฒนาการจัดการเรียนรู้และการจัดการศึกษา', 'บันทึก PLC ภาพการแลกเปลี่ยนเรียนรู้'],
  ['3.3', 3, 'นำความรู้ ความสามารถ ทักษะที่ได้จากการพัฒนาตนเองและวิชาชีพมาใช้ในการพัฒนาการจัดการเรียนรู้และคุณภาพผู้เรียน', 'รายงานการนำความรู้ไปใช้ ผลที่เกิดกับครูและผู้เรียน'],
  ['3.4', 3, 'เผยแพร่องค์ความรู้ด้านการนิเทศ การจัดการเรียนรู้ และการจัดการศึกษา และบริการวิชาการ', 'บทความ วิทยากร เว็บไซต์ การเผยแพร่ผลงาน']
];

const DEFAULT_SETTINGS = [
  ['name', 'ชื่อ-สกุล', ''],
  ['position', 'ตำแหน่ง', 'ศึกษานิเทศก์'],
  ['rank', 'วิทยฐานะ', 'ชำนาญการ'],
  ['positionNo', 'ตำแหน่งเลขที่', ''],
  ['agency', 'หน่วยงานการศึกษา', ''],
  ['workload', 'ภาระงาน', 'เต็มเวลา'],
  ['supervisor', 'ผู้บังคับบัญชา', ''],
  ['fiscalYear', 'ปีงบประมาณปัจจุบัน', String(currentFiscalYear_())],
  ['folderId', 'รหัสโฟลเดอร์ Drive เก็บภาพประกอบและไฟล์หลักฐาน', '1Hu4egFGM04TXUf4A6BQkRU6NctcogU5_']
];

/* ---------------- Web App (API สำหรับหน้าเว็บบน GitHub Pages) ---------------- */

/** โฟลเดอร์ Google Drive สำหรับเก็บภาพประกอบและไฟล์หลักฐาน */
const DEFAULT_FOLDER_ID = '1Hu4egFGM04TXUf4A6BQkRU6NctcogU5_';

/** รหัสผ่านเริ่มต้น ควรเปลี่ยนในหน้าตั้งค่าของระบบหลังติดตั้ง */
const DEFAULT_PASSWORD = '123456';

/** รหัสสำหรับเปลี่ยนปีงบประมาณในหน้าแดชบอร์ดสาธารณะ (กำหนดค่าแทนได้ที่ Script Property ชื่อ VIEW_CODE) */
const DEFAULT_VIEW_CODE = '4746';

const ACTIONS = {
  getInitialData: getInitialData,
  saveRecord: saveRecord,
  deleteRecord: deleteRecord,
  saveSettings: saveSettings,
  saveIndicators: saveIndicators,
  saveScore: saveScore,
  uploadFile: uploadFile,
  changePassword: changePassword
};

function doGet(e) {
  return json_({ ok: true, app: APP_TITLE, message: 'API พร้อมใช้งาน' });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents || '{}');
    if (req.action === 'getPublicData') {
      return json_({ ok: true, data: getPublicData(req.code) });
    }
    if (req.action === 'login') {
      checkPassword_(req.token);
      return json_({ ok: true, data: true });
    }
    const fn = ACTIONS[req.action];
    if (!fn) throw new Error('ไม่พบคำสั่ง ' + req.action);
    checkPassword_(req.token);
    return json_({ ok: true, data: fn.apply(null, req.args || []) });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function getPassword_() {
  return PropertiesService.getScriptProperties().getProperty('APP_PASSWORD') || DEFAULT_PASSWORD;
}

function checkPassword_(token) {
  if (String(token || '') !== getPassword_()) throw new Error('รหัสผ่านไม่ถูกต้อง');
}

function changePassword(oldPass, newPass) {
  if (String(oldPass) !== getPassword_()) throw new Error('รหัสผ่านเดิมไม่ถูกต้อง');
  if (!newPass || String(newPass).length < 6) throw new Error('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
  PropertiesService.getScriptProperties().setProperty('APP_PASSWORD', String(newPass));
  return true;
}

/** เรียกครั้งแรกเพื่อสร้างชีตทั้งหมด (ระบบเรียกให้อัตโนมัติทุกครั้งที่มีการใช้งาน) */
function setup() {
  Object.keys(SH).forEach(function (k) { sheet_(k); });
  const ind = sheet_('IND');
  if (ind.getLastRow() < 2) {
    ind.getRange(2, 1, DEFAULT_INDICATORS.length, 4).setValues(DEFAULT_INDICATORS);
  }
  const set = sheet_('SET');
  if (set.getLastRow() < 2) {
    set.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setValues(DEFAULT_SETTINGS);
  }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('ระบบเก็บงาน PA')
    .addItem('สร้าง/ตรวจสอบชีต', 'setup')
    .addToUi();
}

/* ---------------- API ---------------- */

function getInitialData() {
  setup();
  return {
    settings: getSettings_(),
    indicators: readAll_('IND').map(function (r) { r.aspect = Number(r.aspect); return r; }),
    works: readAll_('WORKS'),
    challenges: readAll_('CHAL'),
    scores: readAll_('SCORE')
  };
}

/**
 * ข้อมูลสำหรับหน้าแดชบอร์ดสาธารณะ ไม่ต้องใช้รหัสผ่าน ไม่รวมผลการประเมินตนเองและการตั้งค่าระบบ
 * แสดงเฉพาะปีงบประมาณปัจจุบัน หากส่งรหัสดูข้อมูลถูกต้องจะได้ข้อมูลทุกปี
 */
function getPublicData(code) {
  setup();
  const s = getSettings_();
  const fy = String(s.fiscalYear || currentFiscalYear_());
  const viewCode = PropertiesService.getScriptProperties().getProperty('VIEW_CODE') || DEFAULT_VIEW_CODE;
  const unlocked = String(code || '') === viewCode;
  const pick = function (o, keys) { const r = {}; keys.forEach(function (k) { r[k] = o[k] || ''; }); return r; };
  const works = readAll_('WORKS');
  const chals = readAll_('CHAL');
  const years = {};
  years[fy] = true;
  works.concat(chals).forEach(function (r) { if (r.year) years[String(r.year)] = true; });
  const inYear = function (r) { return unlocked || String(r.year) === fy; };
  return {
    profile: pick(s, ['name', 'position', 'rank', 'agency', 'fiscalYear']),
    years: Object.keys(years).sort().reverse(),
    unlocked: unlocked,
    indicators: readAll_('IND').map(function (r) { r.aspect = Number(r.aspect); return r; }),
    works: works.filter(inYear).map(function (w) {
      return pick(w, ['id', 'year', 'indicator', 'title', 'category', 'startDate', 'endDate', 'hours',
        'target', 'place', 'detail', 'outcome', 'link', 'image', 'status', 'challengeId']);
    }),
    challenges: chals.filter(inYear).map(function (c) {
      return pick(c, ['id', 'year', 'title', 'problem', 'method', 'expectQuant', 'expectQual',
        'resultQuant', 'resultQual', 'progress', 'link']);
    })
  };
}

function saveRecord(type, rec) {
  if (['WORKS', 'CHAL'].indexOf(type) < 0) throw new Error('ประเภทข้อมูลไม่ถูกต้อง');
  return withLock_(function () {
    const sh = sheet_(type);
    const cols = COLS[type];
    const now = nowStr_();
    let row = rec.id ? findRow_(sh, rec.id) : -1;
    if (row < 0) {
      rec.id = (type === 'WORKS' ? 'W' : 'C') + Date.now().toString(36).toUpperCase() +
        Math.floor(Math.random() * 1000);
      rec.createdAt = now;
    } else {
      const old = rowToObj_(sh.getRange(row, 1, 1, cols.length).getValues()[0], cols);
      rec.createdAt = old.createdAt || now;
    }
    rec.updatedAt = now;
    const values = [cols.map(function (c) { return clean_(rec[c[0]]); })];
    if (row < 0) {
      sh.appendRow(values[0]);
    } else {
      sh.getRange(row, 1, 1, cols.length).setValues(values);
    }
    return rec;
  });
}

function deleteRecord(type, id) {
  if (['WORKS', 'CHAL'].indexOf(type) < 0) throw new Error('ประเภทข้อมูลไม่ถูกต้อง');
  return withLock_(function () {
    const sh = sheet_(type);
    const row = findRow_(sh, id);
    if (row < 0) throw new Error('ไม่พบข้อมูลที่ต้องการลบ');
    sh.deleteRow(row);
    return id;
  });
}

function saveSettings(obj) {
  return withLock_(function () {
    const sh = sheet_('SET');
    const data = sh.getDataRange().getValues();
    Object.keys(obj).forEach(function (key) {
      let found = false;
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === key) {
          sh.getRange(i + 1, 3).setValue(clean_(obj[key]));
          found = true;
          break;
        }
      }
      if (!found) sh.appendRow([key, key, clean_(obj[key])]);
    });
    return getSettings_();
  });
}

function saveIndicators(list) {
  return withLock_(function () {
    const sh = sheet_('IND');
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).clearContent();
    const rows = list.filter(function (r) { return r.code; })
      .map(function (r) { return [clean_(r.code), Number(r.aspect) || 1, clean_(r.name), clean_(r.hint)]; });
    if (rows.length) sh.getRange(2, 1, rows.length, 4).setValues(rows);
    return readAll_('IND').map(function (r) { r.aspect = Number(r.aspect); return r; });
  });
}

function saveScore(rec) {
  return withLock_(function () {
    const sh = sheet_('SCORE');
    const cols = COLS.SCORE;
    rec.updatedAt = nowStr_();
    const values = cols.map(function (c) { return clean_(rec[c[0]]); });
    const row = findRow_(sh, String(rec.year));
    if (row < 0) sh.appendRow(values);
    else sh.getRange(row, 1, 1, cols.length).setValues([values]);
    return rec;
  });
}

/** อัปโหลดไฟล์หลักฐานไปยัง Google Drive แล้วคืนลิงก์ */
function uploadFile(file) {
  const folder = getFolder_();
  const blob = Utilities.newBlob(Utilities.base64Decode(file.data), file.type || 'application/octet-stream', file.name);
  const f = folder.createFile(blob);
  try {
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    // บางโดเมนไม่อนุญาตให้แชร์สาธารณะ ไฟล์จะยังคงใช้งานได้ภายในองค์กร
  }
  return { url: f.getUrl(), id: f.getId(), name: f.getName() };
}

/* ---------------- Helpers ---------------- */

function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(key) {
  const ss = ss_();
  let sh = ss.getSheetByName(SH[key]);
  if (!sh) {
    sh = ss.insertSheet(SH[key]);
    const cols = COLS[key];
    sh.getRange(1, 1, 1, cols.length)
      .setValues([cols.map(function (c) { return c[1]; })])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground('#7c3aed')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');
    sh.setRowHeight(1, 36);
  }
  return sh;
}

function readAll_(key) {
  const sh = sheet_(key);
  const cols = COLS[key];
  const last = sh.getLastRow();
  if (last < 2) return [];
  const values = sh.getRange(2, 1, last - 1, cols.length).getValues();
  return values.filter(function (r) { return r[0] !== '' && r[0] !== null; })
    .map(function (r) { return rowToObj_(r, cols); });
}

function rowToObj_(row, cols) {
  const o = {};
  cols.forEach(function (c, i) {
    let v = row[i];
    if (v instanceof Date) v = Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    o[c[0]] = v === null || v === undefined ? '' : String(v);
  });
  return o;
}

function findRow_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

function getSettings_() {
  const o = {};
  readAll_('SET').forEach(function (r) { o[r.key] = r.value; });
  return o;
}

function getFolder_() {
  const id = getSettings_().folderId || DEFAULT_FOLDER_ID;
  try {
    return DriveApp.getFolderById(id);
  } catch (e) {
    throw new Error('ไม่สามารถเข้าถึงโฟลเดอร์ Drive รหัส ' + id + ' กรุณาตรวจสอบสิทธิ์ของบัญชีที่ติดตั้งระบบ');
  }
}

function clean_(v) {
  if (v === null || v === undefined) return '';
  v = String(v);
  return /^[=+@]/.test(v) ? "'" + v : v;
}

function nowStr_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
}

function currentFiscalYear_() {
  const d = new Date();
  return d.getFullYear() + 543 + (d.getMonth() >= 9 ? 1 : 0);
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
