/**
 * CAIID01 Dashboard — بيكتب الأرقام في شيت "DASH BOARD STAGE"
 *
 * الكود ده لازم يتحط جوه الشيت نفسه: Extensions ← Apps Script.
 * سكريبت Minutes Central بيبعت الأرقام هنا (doPost)، والكود بيكتبها في التابات:
 *   Summary        أرقام Staging وPending Staging ووقت التحديث (بتتكتب من جديد كل مرة)
 *   Sort_Jobs      كل جوبة سورتيشن بالأسامي — بيمسح أيام التاريخ اللي اتبعت ويكتبه من جديد (التواريخ القديمة بتفضل = هيستوري)
 *   Staging_Totes  كل توت في الاستيدج وقت آخر Export بالأسامي (بتتكتب من جديد كل مرة)
 *   Dispatch_Pallets  كل بالتة في Pending Dispatch بالفرع والكمية (بتتكتب من جديد كل مرة)
 *   Sort_Open      الجوبات اللي لسه In Progress وقت آخر تحديث (علشان الموقع يحسب بقالها قد إيه مفتوحة)
 *   Roster         الحضور النهارده (ID، الاسم، التيم، الشيفت، P/NS/V...) — من غير الرقم القومي
 *   Pallet_Releases مين عمل Release لكل بالتة في Pending Dispatch (آخر يومين)
 *   Picking_Jobs   كل جوبات البيكينج باليوزر والكمية ووقت الفتح والقفل (هيستوري بالتاريخ)
 *   QC_Totes       كل توت اتعملها QC بالأسامي والكمية والـ Missing/Excess/Damaged (هيستوري بالتاريخ)
 *
 * الموقع بيقرا التابات دي مباشرة من الشيت.
 */

// بيمسح صفوف التاريخ ده ويكتب الجديدة — كله في كتابة واحدة (أسرع بكتير من مسح صف صف)
const CODE_VERSION = '4.9'; // رقم نسخة الكود — بيظهر لما تفتح لينك الـ Web app

function replaceDay(sh, date, rows) {
  const last = sh.getLastRow(), ncol = Math.max(sh.getLastColumn(), rows[0].length);
  const old = last > 1 ? sh.getRange(2, 1, last - 1, ncol).getDisplayValues().filter((r) => r[0] !== date) : [];
  const all = old.map((r) => r.slice(0, rows[0].length)).concat(rows.map((r) => r.map((x) => String(x == null ? '' : x))));
  if (last > 1) sh.getRange(2, 1, last - 1, ncol).clearContent();
  if (all.length) sh.getRange(2, 1, all.length, rows[0].length).setNumberFormat('@').setValues(all);
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad json' }); }
  const KEY = PropertiesService.getScriptProperties().getProperty('KEY');
  if (KEY && body.key !== KEY) return out_({ ok: false, error: 'bad key' });

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const d = body.data || {};
    const now = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm');

    // ---------- Sort_Jobs ----------
    if (d.sort && d.sort.jobs && d.sort.jobs.length) {
      const sh = ss.getSheetByName('Sort_Jobs');
      const date = d.sort.dateIso || d.sort.date || '';
      const rows = d.sort.jobs.map((j) => [date, j.id, j.login, j.pid, j.name, j.lead ? 'Y' : '', j.created, j.done,
        j.units, j.shown, j.missing, j.totes, j.pallets, j.cont || '', j.started || '', (j.dtIds || []).join(' ')]);
      if (sh.getRange(1, 15).getValue() !== 'Started') sh.getRange(1, 15).setValue('Started'); // عمود جديد: Job Started At
      if (sh.getRange(1, 16).getValue() !== 'Dest Tote IDs') sh.getRange(1, 16).setValue('Dest Tote IDs'); // التوتس اللي السورتر حط فيها (لربط مشاكل الـ QC)
      replaceDay(sh, date, rows);
    }

    // ---------- Staging_Totes ----------
    if (d.stageTotes && d.stageTotes.rows && d.stageTotes.rows.length) {
      const sh = ss.getSheetByName('Staging_Totes');
      const at = d.stageTotes.at || now;
      const rows = d.stageTotes.rows.map((r) => [at, r[0], r[2], r[1], r[7] ? 'Y' : '', r[3], r[4], r[5], r[6] || '', r[8] || ''].map((x) => String(x == null ? '' : x)));
      // هيستوري: نشيل بس الأيام اللي جت في الإكسبورت ده ونكتبها من جديد، ونسيب الأيام التانية (آخر 14 يوم)
      const dayOf = (v) => String(v || '').slice(0, 10), fresh = new Set(rows.map((r) => dayOf(r[7])));
      const cut = Utilities.formatDate(new Date(Date.now() - 14 * 864e5), 'Africa/Cairo', 'yyyy-MM-dd');
      const last = sh.getLastRow();
      const old = last > 1 ? sh.getRange(2, 1, last - 1, 10).getDisplayValues().filter((r) => r[1] && !fresh.has(dayOf(r[7])) && dayOf(r[7]) >= cut) : [];
      const all = old.concat(rows);
      if (last > 1) sh.getRange(2, 1, last - 1, Math.max(10, sh.getLastColumn())).clearContent();
      if (all.length) sh.getRange(2, 1, all.length, 10).setNumberFormat('@').setValues(all);
    }

    // ---------- Dispatch_Pallets ----------
    if (d.dispatch && d.dispatch.pallets) {
      const sh = ss.getSheetByName('Dispatch_Pallets') || ss.insertSheet('Dispatch_Pallets');
      if (sh.getLastRow() < 1) sh.appendRow(['Read At', 'Pallet ID', 'DS Code', 'Branch', 'Qty', 'Totes', 'Released At', 'Aging (h)', 'Current Loc']);
      if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
      const at = d.dispatch.at || now;
      const rows = d.dispatch.pallets.map((r) => [at, r[0], r[1], r[2] || '', r[3], r[4], r[5] || '', r[6] || '', r[7] || '']);
      if (rows.length) {
        sh.getRange(2, 1, rows.length, 1).setNumberFormat('@');
        sh.getRange(2, 7, rows.length, 1).setNumberFormat('@');
        sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
      }
    }

    // ---------- Sort_Open (الجوبات اللي لسه In Progress وقت التحديث — بتتكتب من جديد كل مرة) ----------
    if (d.sortOpen) {
      const H = ['Read At', 'Sorting ID', 'Login', 'Staff ID', 'Name', 'Lead', 'Created At', 'Started At', 'Total Qty', 'Sorted Qty', 'Pending Qty', 'Picking Container'];
      const sh = ss.getSheetByName('Sort_Open') || ss.insertSheet('Sort_Open');
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const at = d.sortOpen.at || now;
      // r = [id, login, name, pid, createdAt, startedAt, total, sorted, pending, lead, cont]
      const rows = (d.sortOpen.rows || []).map((r) => [at, r[0], r[1], r[3], r[2], r[9] ? 'Y' : '', r[4] || '', r[5] || '', r[6], r[7], r[8], r[10] || '']);
      if (rows.length) {
        sh.getRange(2, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows.map((r) => r.map(String)));
      }
    }

    // ---------- Roster (الحضور النهارده من شيت Attendance – CAIID01 Warehouse — بيتكتب من جديد كل مرة) ----------
    if (d.roster && d.roster.rows && d.roster.rows.length) {
      const H = ['Date', 'Read At', 'Employee ID', 'Name', 'Team', 'Sub-Team', 'Shift', 'Status', 'Today'];
      const sh = ss.getSheetByName('Roster') || ss.insertSheet('Roster');
      const rows = d.roster.rows.map((r) => [d.roster.date || '', d.roster.at || now].concat(r.slice(0, 7)).map((x) => String(x == null ? '' : x)));
      // هيستوري الحضور: يوم النهارده بيتكتب من جديد، والأيام اللي قبله بتفضل (آخر 31 يوم)
      const cut = Utilities.formatDate(new Date(Date.now() - 31 * 864e5), 'Africa/Cairo', 'yyyy-MM-dd');
      const last = sh.getLastRow();
      const old = last > 1 ? sh.getRange(2, 1, last - 1, H.length).getDisplayValues().filter((r) => r[0] && r[0] !== (d.roster.date || '') && r[0] >= cut) : [];
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const all = old.concat(rows);
      sh.getRange(2, 1, all.length, H.length).setNumberFormat('@').setValues(all);
    }

    // ---------- Pallet_Releases (مين قفل/عمل Release لكل بالتة — آخر يومين) ----------
    if (d.releases && d.releases.rows) {
      const H = ['Pallet ID', 'Login', 'Name', 'Staff ID', 'Released At', 'DS Code', 'Branch', 'Qty', 'Totes'];
      const sh = ss.getSheetByName('Pallet_Releases') || ss.insertSheet('Pallet_Releases');
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const rows = d.releases.rows.map((r) => r.slice(0, 9).map((x) => String(x == null ? '' : x)));
      if (rows.length) sh.getRange(2, 1, rows.length, H.length).setNumberFormat('@').setValues(rows);
    }

    // ---------- Picking_Jobs (هيستوري بالتاريخ) ----------
    if (d.pick && d.pick.rows && d.pick.rows.length) {
      const H = ['Date', 'Read At', 'Picking Job', 'Login', 'Name', 'Staff ID', 'Type', 'Zone', 'Status', 'Qty', 'Created At', 'Closed At'];
      const sh = ss.getSheetByName('Picking_Jobs') || ss.insertSheet('Picking_Jobs');
      if (sh.getLastRow() < 1) sh.getRange(1, 1, 1, H.length).setValues([H]);
      const date = d.pick.date || '', at = d.pick.at || now;
      // r = [job, login, name, pid, type, zone, status, qty, createdAt, closedAt]
      replaceDay(sh, date, d.pick.rows.map((r) => [date, at].concat(r.slice(0, 10))));
    }

    // ---------- QC_Totes (history: يمسح أيام التاريخ اللي اتبعت ويكتبه من جديد) ----------
    if (d.qc && d.qc.rows && d.qc.rows.length) {
      const H = ['Date', 'Read At', 'Login', 'Staff ID', 'Name', 'Lead', 'QC Job', 'Source Tote', 'Qty', 'Started At', 'Status', 'Missing', 'Excess', 'Damaged'];
      const sh = ss.getSheetByName('QC_Totes') || ss.insertSheet('QC_Totes');
      if (sh.getLastRow() < 1) sh.appendRow(H);
      const date = d.qc.date || '';
      const at = d.qc.at || now;
      // r = [login, name, pid, qty, startedAt, status, missing, excess, damaged, lead, job, tote]
      const rows = d.qc.rows.map((r) => [date, at, r[0], r[2], r[1], r[9] ? 'Y' : '', r[10] || '', r[11] || '', r[3], r[4] || '', r[5] || '', r[6], r[7], r[8]]);
      replaceDay(sh, date, rows);
    }

    // ---------- CrossDock (جوبات سورتيشن CAIID06 المقفولة — هيستوري بالتاريخ) ----------
    if (d.crossDock && d.crossDock.date) {
      const H = ['Date', 'Job', 'Login', 'Created', 'Started', 'Lines', 'Put Away', 'Skipped', 'Dest Totes', 'Dest Pallets', 'Stores', 'Container', 'ASN', 'Dest Tote IDs', 'Name', 'Staff ID'];
      const sh = ss.getSheetByName('CrossDock') || ss.insertSheet('CrossDock');
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const rows = d.crossDock.rows.map((r) => r.slice(0, H.length));
      if (rows.length) replaceDay(sh, d.crossDock.date, rows);
    }
    // ---------- CrossDock_Open (البندينج + الشغال دلوقتي — بيتكتب من جديد كل مرة) ----------
    if (d.crossDock && d.crossDock.open) {
      const H = ['Job', 'Status', 'Login', 'Created', 'Started', 'Lines', 'Not Put Away', 'Put Away', 'Skipped', 'Container', 'ASN', 'Barcode', 'Stores', 'Name', 'Staff ID', 'Read At'];
      const sh = ss.getSheetByName('CrossDock_Open') || ss.insertSheet('CrossDock_Open');
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const rows = d.crossDock.open.map((r) => r.slice(0, 15).concat([d.crossDock.at || now]).map((x) => String(x == null ? '' : x)));
      if (rows.length) sh.getRange(2, 1, rows.length, H.length).setNumberFormat('@').setValues(rows);
    }

    // ---------- Sort_Pending (جوبات السورتيشن البندينج — بيتكتب من جديد كل مرة) ----------
    if (d.sortPending && d.sortPending.rows) {
      const H = ['Job', 'Warehouse', 'Picking Container', 'Picking Job', 'Picking Type', 'Zone', 'Created', 'Total Qty', 'Pending Qty', 'SKUs', 'Read At', 'Items'];
      const sh = ss.getSheetByName('Sort_Pending') || ss.insertSheet('Sort_Pending');
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const rows = d.sortPending.rows.map((r) => r.slice(0, 10).concat([d.sortPending.at || now, r[10] || '']).map((x) => String(x == null ? '' : x)));
      if (rows.length) sh.getRange(2, 1, rows.length, H.length).setNumberFormat('@').setValues(rows);
    }

    // ---------- Merges (Partial + Full merges من PACE — آخر يومين، بيتكتب من جديد كل مرة) ----------
    if (d.merges && d.merges.rows) {
      const H = ['Type', 'Warehouse', 'Merged At', 'Login', 'Source Tote', 'Source Status', 'Dest Tote', 'Dest Status', 'Barcode', 'Qty', 'Name', 'Staff ID', 'Read At', 'PACE Run'];
      const sh = ss.getSheetByName('Merges') || ss.insertSheet('Merges');
      sh.clearContents();
      sh.getRange(1, 1, 1, H.length).setValues([H]);
      const rows = d.merges.rows.map((r) => r.slice(0, 12).concat([d.merges.at || now, d.merges.src || '']).map((x) => String(x == null ? '' : x)));
      if (rows.length) sh.getRange(2, 1, rows.length, H.length).setNumberFormat('@').setValues(rows);
    }

    // ---------- Summary ----------
    const st = d.stage || {};
    const sum = [
      ['updatedAt', now],
      ['sortDate', (d.sort && (d.sort.dateIso || d.sort.date)) || ''],
      ['sortScannedAt', (d.sort && d.sort.at) || ''],
      ['stagingDate', st.date || ''],
      ['stagingReadAt', st.at || ''],
      ['relTotes', st.relTotes || ''], ['relQty', st.relQty || ''], ['relDs', st.relDs || ''],
      ['penTotes', st.penTotes || ''], ['penQty', st.penQty || ''], ['penDs', st.penDs || ''],
      ['exportAt', (d.stageTotes && d.stageTotes.at) || ''],
    ];
    for (const [k, v] of Object.entries(d.summary || {})) sum.push([k, String(v)]);
    const sh = ss.getSheetByName('Summary');
    sh.getRange(2, 1, Math.max(sh.getLastRow(), 2), 2).clearContent();
    sh.getRange(2, 1, sum.length, 2).setNumberFormat('@').setValues(sum);

    return out_({ ok: true, updatedAt: now, v: CODE_VERSION });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out_({ ok: true, msg: 'CAIID01 dashboard writer is running', v: CODE_VERSION });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
