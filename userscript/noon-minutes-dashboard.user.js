// ==UserScript==
// @name         noon Minutes — تقارير السورتيشن والاستيدج (أوفلاين)
// @namespace    caiid01.reports
// @version      5.9
// @description  يحسب شغل كل سورتر من تفاصيل Picking Container ويطلع تقرير "أبطال السورتيشن" + ملخص المدير (Staging / Pending Staging / Sortation) من غير أي AI
// @match        https://minutes-central-warehouse.noon.team/*
// @match        https://dashborad-stage.iafify.workers.dev/*
// @require      https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
// @run-at       document-idle
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        unsafeWindow
// @grant        GM_addValueChangeListener
// @connect      docs.google.com
// @connect      googleusercontent.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      minutes-aistudio.noon.team
// @connect      grocery-tools.noon.team
// @updateURL    https://raw.githubusercontent.com/iafify-star/DASHBORAD-STAGE/main/userscript/noon-minutes-dashboard.user.js
// @downloadURL  https://raw.githubusercontent.com/iafify-star/DASHBORAD-STAGE/main/userscript/noon-minutes-dashboard.user.js
// ==/UserScript==

(function () {
  'use strict';

  /* ===== على موقع الداش بورد: أول ما السكريبت في Minutes يرفع أرقام جديدة، الموقع يقراها في نفس اللحظة ===== */
  if (location.hostname === 'dashborad-stage.iafify.workers.dev') {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const say = (type) => W.postMessage({ type, at: GM_getValue('pushedAt', 0) }, '*');
    GM_addValueChangeListener('pushedAt', () => say('caiid01-pushed'));
    GM_addValueChangeListener('pushStage', (n, o, v) => W.postMessage({ type: 'caiid01-progress', step: v }, '*'));
    say('caiid01-helper');
    setInterval(() => say('caiid01-helper'), 30000);
    return;
  }

  /* ===================== الإعدادات ===================== */
  // شيت الحضور اللي فيه الأسامي (CAIID01 - Attendance)
  const SHEET_ID = GM_getValue('sheetId', '') || '';
  // شيت الحضور التاني (Attendance – CAIID01 Warehouse): Employee ID في D والاسم في E
  const SHEET2_ID = GM_getValue('sheetId2', '') || '';
  const NAME_TABS2 = [['Nov 2026', 'D', 'E'], ['Daily Attendance', 'D', 'E']]; // الشهر الحالي الأخير علشان يكسب
  const NAME_TABS = [            // التابات اللي هيدور فيها على الأسامي: [اسم التابة, عمود الـ ID, عمود الاسم]
    ['CAIID01', 'B', 'C'],
    ['Inactive', 'B', 'C'],
    ['Branch_IDs', 'A', 'B'],
  ];
  // أسامي ثابتة لو مش موجودة في الشيت (المفتاح = أول 8 حروف من اليوزر)
  const EXTRA_NAMES = JSON.parse(GM_getValue('extraNames', '{}'));
  const MANAGER_NAME = 'Ibrahim Afify';   // اسمك في ملخص المدير
  // الورديات (حسب وقت إنشاء الجوبة Job Created At) — عدّل الساعات لو لزم
  const SHIFTS = {
    all:     { label: 'كل اليوم', from: '00:00', to: '23:59' },
    night:   { label: 'وردية الليل (1ص – 9ص)', from: '01:00', to: '08:59' },
    morning: { label: 'وردية الصبح (9ص – 5م)', from: '09:00', to: '16:59' },
    evening: { label: 'وردية المسا (5م – 1ص)', from: '17:00', to: '00:59' },
    custom:  { label: '⏱️ وقت مخصص', from: GM_getValue('cFrom', '00:00'), to: GM_getValue('cTo', '23:59') },
  };
  function setCustom(from, to) {
    SHIFTS.custom.from = from || '00:00'; SHIFTS.custom.to = to || '23:59';
    GM_setValue('cFrom', SHIFTS.custom.from); GM_setValue('cTo', SHIFTS.custom.to);
  }
  const shiftLabel = (k) => k === 'custom' ? `من ${SHIFTS.custom.from} لـ ${SHIFTS.custom.to}` : SHIFTS[k].label;
  const DS_NAMES = {
    CAIDS09: 'Fifth Settlement - 1st District', CAIDS10: 'First Settlement - El Banafseg', CAIDS11: 'New Cairo - One Golden SQ',
    CAIDS12: 'Sheikh Zayed', CAIDS13: 'Nasr City - 9th District', CAIDS14: 'Dokki', CAIDS15: '6th of October', CAIDS16: 'Haram',
    CAIDS17: 'Hadayek Al Ahram 2', CAIDS18: 'Mokkatam 2', CAIDS19: 'Sherouk', CAIDS20: 'Zahra Madi', CAIDS21: 'Maadi 2',
    CAIDS22: 'Sheraton', CAIDS23: 'Heliopolis 2', CAIDS24: 'Nasr City 2', CAIDS25: 'New Giza', CAIDS26: 'New Cairo - South Investors',
    CAIDS27: 'Al Rehab', CAIDS28: 'Sheikh Zayed - 16th District (Beverly Hills)', CAIDS29: 'El Sahel (Shobra)', CAIDS30: 'Helwan',
    CAIDS32: 'Al Zaitoun', CAIDS33: 'Al Fardoos City', CAIDS34: 'Zahraa New', CAIDS36: 'Obour', ALYDS04: 'Smouha',
  };
  const LOGO = 'data:image/png;base64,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';
  // نسخة احتياطية من الأسامي (من شيت CAIID01 + Inactive + Branch_IDs يوم 6 ديسمبر) — بتستخدم لو الشيت مش متاح
  const FALLBACK_NAMES = {};

  /* ===================== أدوات صغيرة ===================== */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const txt = (el) => (el ? el.innerText.trim().replace(/\s+/g, ' ') : '');
  async function waitFor(fn, timeout = 8000, step = 200) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ===================== لوحة التحكم ===================== */
  const panel = document.createElement('div');
  panel.id = 'nmp';
  const css = document.createElement('style');
  css.textContent = `
#nmp{position:fixed;left:16px;bottom:16px;z-index:999999;direction:rtl;font:13px 'Segoe UI',Tahoma,sans-serif;color:#fff}
#nmp .card{width:260px;background:linear-gradient(160deg,#1d1e24,#121317);border:1px solid #2c2d35;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.35);padding:12px}
#nmp .hd{display:flex;align-items:center;gap:9px;margin-bottom:10px}
#nmp .hd img{height:30px;border-radius:7px;background:#F1E02E}
#nmp .hd b{font-size:14px;display:block}#nmp .hd small{font-size:11px;color:#9a9aa6}
#nmp .x{margin-right:auto;background:#2a2b33;border:0;color:#bbb;width:26px;height:26px;border-radius:8px;cursor:pointer;font-size:14px}
#nmp button.main{width:100%;border:0;border-radius:12px;padding:11px;font:700 14px 'Segoe UI',Tahoma;cursor:pointer;background:#F1E02E;color:#16161A;box-shadow:0 3px 0 #b9ab00}
#nmp button.main:active{transform:translateY(2px);box-shadow:0 1px 0 #b9ab00}#nmp button.main:disabled{opacity:.75;cursor:wait}
#nmp button.sec{width:100%;border:0;border-radius:10px;padding:8px;font:600 12.5px 'Segoe UI',Tahoma;cursor:pointer;background:#2a2b33;color:#fff}
#nmp .steps{display:flex;gap:4px;margin:10px 0 6px}#nmp .steps span{flex:1;text-align:center;font-size:10px;color:#777;padding-top:6px;border-top:3px solid #2e2f37;transition:all .3s}
#nmp .steps span.on{color:#F1E02E;border-color:#F1E02E}#nmp .steps span.ok{color:#3DD68C;border-color:#3DD68C}#nmp .steps span.bad{color:#FF6B6B;border-color:#FF6B6B}
#nmp .st{font-size:12px;color:#F1E02E;min-height:16px;margin-top:4px}
#nmp .auto{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:#bbb}
#nmp .seg{display:flex;background:#24252c;border-radius:9px;padding:2px;margin-right:auto}#nmp .seg button{border:0;background:transparent;color:#aaa;font:600 11.5px Tahoma;padding:5px 8px;border-radius:7px;cursor:pointer}
#nmp .seg button.on{background:#F1E02E;color:#16161A}
#nmp .nx{font-size:11px;color:#8a8a96;margin-top:4px;min-height:14px}
#nmp .more{margin-top:8px;font-size:11px;color:#777;cursor:pointer}#nmp .more:hover{color:#ddd}
#nmp .fab{display:none;width:54px;height:54px;border-radius:50%;background:#16161A;border:2px solid #F1E02E;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer;position:relative;align-items:center;justify-content:center}
#nmp .fab img{width:34px;border-radius:6px;background:#F1E02E}#nmp .fab i{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#3DD68C;border:2px solid #16161A}
#nmp.min .card{display:none}#nmp.min .fab{display:flex}#nmp.busy .fab i{background:#F1E02E;animation:nmpb 1s infinite}
@keyframes nmpb{50%{opacity:.3}}
#nmp select,#nmp input{background:#24252c;color:#fff;border:1px solid #33343c}`;
  document.head.appendChild(css);
  panel.innerHTML = `
    <div class="fab" id="nm-fab" title="CAIID01"><img src="${LOGO}"><i></i></div>
    <div class="card">
    <div class="hd"><img src="${LOGO}"><div><b>CAIID01</b><small id="nm-last">آخر تحديث: ${esc(GM_getValue('lastRefresh', '—'))}</small></div><button class="x" id="nm-min" title="صغّر">—</button></div>
    <div id="nm-body">
      <div id="nm-btns" style="display:flex;flex-direction:column;gap:6px"></div>
      <div class="steps" id="nm-steps"><span>سورت</span><span>استيدج</span><span>ديسباتش</span><span>QC</span><span>بيك</span><span>ميرج</span><span>كروس</span></div>
      <div id="nm-status" class="st"></div>
      <div class="auto">⏱️ تلقائي<div class="seg" id="nm-seg"></div></div>
      <div class="nx" id="nm-auto"></div>
      <div class="more" id="nm-moretg">⋯ أدوات تانية</div>
      <div id="nm-more" style="display:none;margin-top:6px">
        <select id="nm-shift" style="width:100%;margin-bottom:6px;border-radius:8px;padding:6px;font:12px Tahoma"></select>
        <div id="nm-custom" style="display:none;gap:4px;margin-bottom:6px;align-items:center;font-size:12px">من <input id="nm-from" type="time" style="border-radius:6px;padding:3px"> لـ <input id="nm-to" type="time" style="border-radius:6px;padding:3px"></div>
        <div id="nm-more-btns" style="display:flex;flex-direction:column;gap:6px"></div>
      </div>
    </div></div>`;
  document.body.appendChild(panel);
  if (GM_getValue('panelMin', false)) panel.classList.add('min');
  panel.querySelector('#nm-min').onclick = () => { panel.classList.add('min'); GM_setValue('panelMin', true); };
  panel.querySelector('#nm-fab').onclick = () => { panel.classList.remove('min'); GM_setValue('panelMin', false); };
  // شريط الخطوات: n = الخطوة الشغالة (اللي قبلها خلصت)، bad = اللي وقعت
  function setSteps(n, bad) {
    panel.querySelectorAll('#nm-steps span').forEach((e, k) => { e.className = (bad || []).includes(k + 1) ? 'bad' : k + 1 < n ? 'ok' : k + 1 === n ? 'on' : ''; });
  }
  const status = (m) => (panel.querySelector('#nm-status').textContent = m);
  panel.querySelector('#nm-moretg').onclick = () => { const m = panel.querySelector('#nm-more'); m.style.display = m.style.display === 'none' ? '' : 'none'; };
  let BTN_TARGET = '#nm-btns';
  const shiftSel = panel.querySelector('#nm-shift');
  for (const [k, v] of Object.entries(SHIFTS)) shiftSel.add(new Option(v.label, k));
  shiftSel.value = GM_getValue('shift', 'night');
  const cBox = panel.querySelector('#nm-custom'), cFrom = panel.querySelector('#nm-from'), cTo = panel.querySelector('#nm-to');
  cFrom.value = SHIFTS.custom.from; cTo.value = SHIFTS.custom.to;
  const syncCustomUi = () => { cBox.style.display = shiftSel.value === 'custom' ? 'flex' : 'none'; };
  syncCustomUi();
  shiftSel.onchange = () => { GM_setValue('shift', shiftSel.value); syncCustomUi(); };
  cFrom.onchange = cTo.onchange = () => setCustom(cFrom.value, cTo.value);
  function inShift(hhmm, key) {
    const sh = SHIFTS[key] || SHIFTS.all;
    if (!hhmm) return key === 'all';
    return sh.from <= sh.to ? hhmm >= sh.from && hhmm <= sh.to : hhmm >= sh.from || hhmm <= sh.to;
  }
  function forShift(res) {
    const key = shiftSel.value;
    return { ...res, shiftKey: key, shiftLabel: shiftLabel(key), jobs: res.jobs.filter((j) => inShift(j.created, key)) };
  }
  function addBtn(label, fn, primary) {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = BTN_TARGET === '#nm-btns' && primary ? 'main' : 'sec';
    b.onclick = async () => {
      b.disabled = true;
      try { await fn(); } catch (e) { console.error(e); status('حصل خطأ: ' + e.message); }
      b.disabled = false;
    };
    panel.querySelector(BTN_TARGET).appendChild(b);
  }

  /* ===================== الأسامي من الشيت ===================== */
  function gvizCsv(sheet, tab, c1, c2) {
    const url = `https://docs.google.com/spreadsheets/d/${sheet}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}&tq=${encodeURIComponent(`select ${c1}, ${c2}`)}`;
    return new Promise((res) => {
      GM_xmlhttpRequest({
        method: 'GET', url, timeout: 20000,
        onload: (r) => res(r.status === 200 && !/<html/i.test(r.responseText.slice(0, 200)) ? r.responseText : ''),
        onerror: () => res(''), ontimeout: () => res(''),
      });
    });
  }
  function parseCsv(t) {
    const rows = [];
    for (const line of t.split(/\r?\n/)) {
      const cells = [];
      let cur = '', q = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
        else if (ch === '"') q = true; else if (ch === ',') { cells.push(cur); cur = ''; } else cur += ch;
      }
      cells.push(cur);
      rows.push(cells);
    }
    return rows;
  }
  async function refreshNames() {
    const okId = (x) => x && !x.startsWith('__');
    if (!okId(SHEET_ID) && !okId(SHEET2_ID)) { status('حط ID شيت الحضور من "⚙️ ربط الموقع"'); return false; }
    const SOURCES = [];
    if (okId(SHEET_ID)) for (const t of [...NAME_TABS].reverse()) SOURCES.push([SHEET_ID, ...t]); // CAIID01 الأخيرة علشان تكسب
    if (okId(SHEET2_ID)) for (const t of NAME_TABS2) SOURCES.push([SHEET2_ID, ...t]);             // الشيت الجديد بيكسب على القديم
    status('بحمّل الأسامي من الشيت...');
    const map = {};
    let ok = 0;
    for (const [sheet, tab, c1, c2] of SOURCES) {
      const csv = await gvizCsv(sheet, tab, c1, c2);
      if (!csv) continue;
      ok++;
      for (const [id, name] of parseCsv(csv)) {
        const k = (id || '').trim().toUpperCase();
        if (/^[A-Z]{3}\d{5}/.test(k) && name && name.trim()) map[k] = { id: id.trim(), name: name.trim() };
      }
    }
    if (ok) {
      GM_setValue('names', map);
      GM_setValue('namesAt', new Date().toLocaleString('en-GB'));
      GM_setValue('namesAtMs', Date.now());
      resetNames();
      status(`اتحمّل ${Object.keys(map).length} اسم ✔`);
    } else {
      status('مقدرتش أوصل للشيت — هستخدم آخر نسخة محفوظة');
    }
    return ok > 0;
  }
  // فهرس الأسامي بيتبني مرة واحدة (مش مع كل اسم) — ده كان سبب التهنيج
  let NAME_IDX = null, NAME_IDX_AT = 0;
  const resetNames = () => { NAME_IDX = null; };
  function nameIndex() {
    if (NAME_IDX && Date.now() - NAME_IDX_AT < 5 * 60000) return NAME_IDX;
    const map = {};
    for (const [k, v] of Object.entries(FALLBACK_NAMES)) map[k.toUpperCase()] = { id: k, name: v };
    for (const [k, v] of Object.entries(GM_getValue('names', {}))) map[k.toUpperCase()] = v;
    // أسامي شيت الحضور اللي بتتقري مع كل تحديث (فيها الناس الجديدة)
    const ro = GM_getValue('lastRoster', null);
    if (ro && ro.rows) for (const r of ro.rows) if (r[0] && r[1]) map[r[0].toUpperCase()] = { id: r[0].toUpperCase(), name: r[1] };
    const idx = {};
    for (const [k, v] of Object.entries(map)) (idx[k.slice(0, 8)] ||= []).push([k, v]);
    NAME_IDX = idx; NAME_IDX_AT = Date.now();
    return idx;
  }
  function nameFor(login) {
    login = String(login || '');
    const key = login.slice(0, 8).toUpperCase();
    if (EXTRA_NAMES[key]) return { id: login, name: EXTRA_NAMES[key], found: true };
    const cands = nameIndex()[key];
    if (cands && cands.length) {
      // نفضّل نفس أول حرف بعد الرقم لو فيه أكتر من ID بنفس الرقم
      const ini = login.slice(8, 9).toUpperCase();
      const best = cands.find(([k]) => k.slice(8, 9) === ini) || cands[0];
      return { id: best[1].id, name: titleCase(best[1].name), found: true };
    }
    return { id: login, name: login + ' (مش في الشيت)', found: false };
  }
  function titleCase(s) {
    return s.toLowerCase().replace(/\s+/g, ' ').trim().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  }

  /* ===================== السورتيشن ===================== */
  function headerIndex() {
    const h = [...document.querySelectorAll('thead th')].map((t) => txt(t));
    const f = (p, d) => { const i = h.findIndex((x) => x.startsWith(p)); return i >= 0 ? i : d; };
    return {
      id: f('Sorting ID', 0), cont: f('Picking Container', 3), created: f('Job Created', 12), done: f('Job Completed', 14),
      sorter: f('Sorter', 15), reas: f('Reassignment', 16), total: f('Total Qty', 17), sorted: f('Sorted Qty', 18),
      missing: f('Missing Qty', 21), totes: f('Destination Tote', 22), pallets: f('Destination Pallet', 23),
    };
  }
  const moreCount = (s) => { if (!s || s === '-' || s === '—') return 0; const m = s.match(/\+(\d+)\s*More/i); return 1 + (m ? +m[1] : 0); };
  const toNum = (s) => +(String(s || '0').replace(/[^\d]/g, '') || 0);
  function to24(s) {
    const m = (s || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!m) return '';
    let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12;
    return `${String(h).padStart(2, '0')}:${m[2]}`;
  }
  function findDrawer(cont) {
    const els = [...document.querySelectorAll('div,aside,section')].filter((e) => {
      const t = e.innerText || '';
      return t.includes('SKU ID - Name') && !t.includes('Sorting Summary') && t.trim().startsWith(cont);
    });
    els.sort((a, b) => b.innerText.length - a.innerText.length);
    return els[0];
  }
  async function containerQty(cont) {
    const el = [...document.querySelectorAll('main *')].find((e) => e.children.length === 0 && e.textContent.trim() === cont);
    if (!el) return null;
    el.click();
    const d = await waitFor(() => findDrawer(cont), 8000);
    if (!d) return null;
    await sleep(300);
    const nums = d.innerText.split('\n').map((s) => s.trim()).filter((s) => /^\d+$/.test(s)).map(Number);
    const sum = nums.reduce((a, b) => a + b, 0);
    const close = d.querySelector('button');
    if (close) close.click();
    await waitFor(() => !findDrawer(cont), 4000);
    await sleep(250);
    return sum;
  }
  function summaryCards() {
    const t = (document.querySelector('main') || document.body).innerText.replace(/\n+/g, ' ');
    const g = (re) => { const m = t.match(re); return m ? m.slice(1) : null; };
    return {
      date: (g(/Sorting Summary\s+(\d{1,2} \w{3} \d{4})/) || [''])[0],
      pending: g(/Pending Sorting Qty\s+([\d,]+)(?:\s+[\d.]+%)?\s+PBs:\s*(\d+)/) || g(/Pending Sorting Qty\s+([\d,]+)/),
      inprog: g(/In Progress Qty\s+([\d,]+)(?:\s+[\d.]+%)?\s+PBs:\s*(\d+)/) || g(/In Progress Qty\s+([\d,]+)/),
      completed: g(/Completed Qty\s+([\d,]+)\s+[\d.]+%\s+PBs:\s*(\d+)/) || g(/Completed Qty\s+([\d,]+).*?PBs:\s*(\d+)/),
    };
  }
  const firstRowId = () => txt(document.querySelector('tbody tr td'));
  function nextButton() {
    return [...document.querySelectorAll('button,a')].find((b) => txt(b) === 'Next');
  }

  /* السورتيشن من الـ Export: بنفلتر Sorting Status على Closed وناخد الجوبات المقفولة بس (الأرقام فيه مظبوطة مش مضروبة في 2) */
  async function ensureClosedFilter() {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const fb = await waitFor(() => [...document.querySelectorAll('button')].find((b) => /^Filters/.test(txt(b))), 10000);
    if (!fb) throw new Error('مش لاقي زرار Filters');
    fb.click();
    const lab = await waitFor(() => [...document.querySelectorAll('p,label,span')].find((e) => txt(e) === 'Sorting Status'), 6000);
    const cb = lab && lab.parentElement.querySelector('[role=combobox]');
    if (!cb) throw new Error('مش لاقي فلتر Sorting Status');
    cb.dispatchEvent(new W.PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse' }));
    cb.click();
    // لازم Closed (للإنتاجية) و In Progress (للجوبات المفتوحة ووقتها) الاتنين — لينك الصفحة بيفتح على Closed بس
    for (const label of ['Closed', 'In Progress']) {
      const opt = () => [...document.querySelectorAll('[role=listbox] [role=option]')].find((o) => txt(o) === label);
      if (!(await waitFor(opt, 2500))) continue; // الاختيار مش موجود في القايمة — نكمّل
      const checked = () => { const c = opt() && opt().querySelector('[role=checkbox]'); return c && c.getAttribute('data-state') === 'checked'; };
      if (!checked()) {
        // الترتيب ده بالظبط اللي بيشتغل مع القايمة دي: click الأول وبعدين pointerup
        opt().click();
        await sleep(300);
        if (!checked()) opt().dispatchEvent(new W.PointerEvent('pointerup', { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse' }));
        if (!(await waitFor(checked, 3000))) throw new Error('مقدرتش أعلّم على ' + label);
        await sleep(200);
      }
    }
    const lb = document.querySelector('[role=listbox]');
    if (lb) lb.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await sleep(400);
    const ap = [...document.querySelectorAll('button')].find((b) => txt(b) === 'Apply');
    if (ap) ap.click();
    await sleep(2500);
  }
  const hm = (ts) => ((ts || '').match(/\d{2}:\d{2}/) || [''])[0];
  const countList = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean).length;
  async function scanSortingExport() {
    status('بعمل Export للسورتيشن (Closed + In Progress)...');
    // اللينك نفسه فيه status=closed,in_progress — ده أضمن من الضغط على الفلتر (اختيارات الفلتر بتتغير في Minutes)
    if (!/status=[^&]*closed[^&]*in_progress|status=[^&]*in_progress[^&]*closed/i.test(decodeURIComponent(location.search))) {
      try { await ensureClosedFilter(); } catch (e) { console.warn('filter', e); }
    }
    const csv = await captureExport();
    return parseSortCsv(csv);
  }
  function parseSortCsv(csv) {
    const rows = parseCsv(csv.replace(/^\ufeff+/, '').trim());
    const head = rows.shift().map((h) => h.replace(/^\ufeff+/, '').trim().toLowerCase());
    const I = (n) => head.indexOf(n);
    if (I('job_nr') < 0 || I('sorted_qty') < 0) throw new Error('ده مش Export بتاع السورتيشن');
    const jobs = [], open = [];
    for (const r of rows) {
      if (!/^SJ\w+$/.test(r[I('job_nr')] || '')) continue;
      const stt = (r[I('job_status')] || '').trim().toLowerCase();
      if (stt === 'in_progress') { // الجوبات المفتوحة: بنحفظ وقت ما اتفتحت علشان نحسب بقالها قد إيه
        open.push({ id: r[I('job_nr')], login: (r[I('sorter')] || '').split('@')[0], createdAt: r[I('job_created_at')] || '', startedAt: r[I('job_started_at')] || '',
          total: +r[I('total_qty')] || 0, sorted: +r[I('sorted_qty')] || 0, pending: +r[I('pending_qty')] || 0, cont: r[I('picking_container')] || '' });
        continue;
      }
      if (stt !== 'closed') continue; // المقفول بس
      const total = +r[I('total_qty')] || 0, sorted = +r[I('sorted_qty')] || 0;
      jobs.push({
        id: r[I('job_nr')], cont: r[I('picking_container')] || '', login: (r[I('sorter')] || '').split('@')[0],
        created: hm(r[I('job_created_at')]), started: hm(r[I('job_started_at')]), done: hm(r[I('job_completed_at')]),
        shown: total, sortedShown: sorted, container: total, units: sorted, missing: +r[I('missing_qty')] || 0,
        totes: countList(r[I('destination_tote_barcodes')]), pallets: countList(r[I('destination_pallet_barcodes')]),
        reassigned: !!(r[I('reassignment_history')] || '').trim(), unverified: false,
        dtIds: String(r[I('destination_tote_barcodes')] || '').split(/[\s,;|\[\]"']+/).filter((x) => /^[A-Z0-9_]{6,}$/i.test(x)),
      });
    }
    return { jobs, open };
  }
  async function scanSorting() {
    if (!Object.keys(GM_getValue('names', {})).length) await refreshNames();
    await waitFor(() => /Sorting Summary/.test((document.querySelector('main') || document.body).innerText), 15000);
    let jobs, open;
    try { ({ jobs, open } = await scanSortingExport()); } catch (e) {
      console.error(e); status('⚠ الـ Export ما اشتغلش (' + e.message + ') — هقرا الصفحة بالطريقة القديمة');
      await sleep(1500);
      return scanSortingPages();
    }
    const cards = summaryCards();
    const dateIso = new URLSearchParams(location.search).get('from') || '';
    const result = { at: new Date().toLocaleString('en-GB'), date: cards.date, dateIso, cards, jobs, open, source: 'export' };
    GM_setValue('lastSort', result);
    const tot = jobs.reduce((a, j) => a + j.units, 0);
    const cmp = cards.completed ? toNum(cards.completed[0]) : null;
    status(`خلصت ✔ ${jobs.length} جوبة مقفولة — ${fmt(tot)} قطعة${cmp !== null ? (cmp === tot ? ' (مطابق للصفحة)' : ` (الصفحة: ${fmt(cmp)})`) : ''}`);
    return result;
  }
  async function scanSortingPages() {
    if (!Object.keys(GM_getValue('names', {})).length) await refreshNames();
    const idx = headerIndex();
    const jobs = [], seen = new Set();
    let page = 1;
    for (;;) {
      await waitFor(() => document.querySelector('tbody tr td'), 10000);
      const rows = [...document.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map(txt));
      for (let i = 0; i < rows.length; i++) {
        const c = rows[i];
        const id = c[idx.id];
        if (!/^SJ\w+$/.test(id || '') || seen.has(id)) continue;
        seen.add(id);
        status(`صفحة ${page} — بفتح جوبة ${i + 1} من ${rows.length} (${id})`);
        const total = toNum(c[idx.total]), sorted = toNum(c[idx.sorted]), missing = toNum(c[idx.missing]);
        const cont = c[idx.cont];
        let csum = await containerQty(cont);
        if (csum === null) { await sleep(800); csum = await containerQty(cont); } // محاولة تانية
        const ratio = csum !== null && total ? csum / total : null;
        const units = ratio !== null ? Math.round(sorted * ratio) : null;
        const login = (c[idx.sorter] || '').split('@')[0];
        jobs.push({
          id, cont, login, created: to24(c[idx.created]), done: to24(c[idx.done]),
          shown: total, sortedShown: sorted, container: csum, units: units ?? sorted,
          missing: ratio !== null ? Math.round(missing * ratio) : missing,
          totes: moreCount(c[idx.totes]), pallets: moreCount(c[idx.pallets]),
          reassigned: /->/.test(c[idx.reas] || ''), unverified: units === null,
        });
      }
      const nb = nextButton();
      if (!nb || nb.disabled || nb.getAttribute('aria-disabled') === 'true' || nb.classList.contains('disabled')) break;
      const before = firstRowId();
      nb.click();
      const changed = await waitFor(() => firstRowId() && firstRowId() !== before, 10000);
      if (!changed) break;
      page++;
      await sleep(800);
    }
    const cards = summaryCards();
    const dateIso = new URLSearchParams(location.search).get('from') || '';
    const result = { at: new Date().toLocaleString('en-GB'), date: cards.date, dateIso, cards, jobs };
    GM_setValue('lastSort', result);
    const tot = jobs.reduce((a, j) => a + j.units, 0);
    const cmp = cards.completed ? toNum(cards.completed[0]) : null;
    status(`خلصت ✔ ${jobs.length} جوبة — ${fmt(tot)} قطعة${cmp !== null ? (cmp === tot ? ' (مطابق للصفحة)' : ` (الصفحة: ${fmt(cmp)})`) : ''}`);
    return result;
  }

  function aggregate(jobs) {
    const by = {};
    for (const j of jobs) {
      if (!j.login) continue;
      const a = (by[j.login] ||= { login: j.login, units: 0, jobs: [], totes: 0, pallets: 0, missing: 0 });
      a.units += j.units; a.totes += j.totes; a.pallets += j.pallets; a.missing += j.missing; a.jobs.push(j);
    }
    return Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.units - x.units);
  }

  /* ===================== تقرير أبطال السورتيشن ===================== */
  const HEROES_CSS = `
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Tahoma,'Segoe UI',Arial,sans-serif;color:#0B0B0F;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.num,.pq,.qty,.rk,.kv,.step span,.hv{font-family:Impact,'Arial Black',sans-serif;font-weight:400}
.page{width:210mm;min-height:297mm;position:relative;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
.page:last-child{page-break-after:auto}
.hero{background:#F1E02E;padding:8mm 12mm 15mm;position:relative}
.top{display:flex;justify-content:space-between;align-items:center}
.logo{height:19mm;border-radius:2mm}
.date{text-align:left;font-size:10pt;font-weight:bold;line-height:1.7}
.pill{display:inline-block;background:#0B0B0F;color:#F1E02E;padding:1mm 3.5mm;border-radius:20mm;font-size:9pt}
h1{font-size:30pt;margin-top:2mm}
h1 .hl{background:#DB3332;color:#fff;padding:0 3mm;border-radius:2mm;display:inline-block;transform:rotate(-1.5deg)}
.sub{font-size:11pt;font-weight:bold;margin-top:2mm}
.kpis{display:flex;gap:4mm;margin:-10mm 12mm 0;position:relative}
.kpi{flex:1;background:#0B0B0F;color:#fff;border-radius:4mm;padding:3.5mm 5mm;display:flex;align-items:center;justify-content:space-between}
.kpi .kl{font-size:9.5pt;font-weight:bold;color:#ddd}.kpi .kv{font-size:24pt;color:#F1E02E}
.kpi.red{background:#DB3332}.kpi.red .kv{color:#fff}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:5mm;margin:12mm 14mm 0}
.pod{flex:1;text-align:center}
.medal{font-size:30pt;line-height:1}.pod1 .medal{font-size:40pt}
.pt{font-size:9pt;font-weight:bold;color:#DB3332;margin-top:1.5mm}
.pn{font-size:12.5pt;font-weight:bold;margin-top:1mm;white-space:nowrap}.pod1 .pn{font-size:14pt}
.pid{font-size:8pt;color:#666}.pq{font-size:30pt;margin-top:1mm}.pod1 .pq{font-size:42pt;color:#DB3332}
.pu{font-size:8.5pt;color:#666;font-weight:bold}
.step{margin-top:2.5mm;background:#0B0B0F;border-radius:3mm 3mm 0 0;display:flex;align-items:center;justify-content:center}
.step span{color:#F1E02E;font-size:22pt}
.pod1 .step{height:26mm;background:#F1E02E;border:1.2mm solid #0B0B0F;border-bottom:0}.pod1 .step span{color:#0B0B0F;font-size:32pt}
.pod2 .step{height:17mm}.pod3 .step{height:11mm}
.base{height:2mm;background:#0B0B0F;margin:0 10mm}
.sec{margin:6mm 12mm 3mm;display:flex;align-items:center;gap:3mm;font-size:13pt;font-weight:bold}
.sec:after{content:'';flex:1;height:1mm;background:#F1E02E}
.hls{display:flex;gap:4mm;margin:0 12mm}
.hl1{flex:1;background:#F4F4F1;border-radius:4mm;padding:5mm;text-align:center;border-top:1.5mm solid #F1E02E}
.hl1.star{border-top-color:#DB3332}.hk{font-size:9.5pt;font-weight:bold;color:#666}.hv{font-size:28pt;margin-top:1mm}.hn{font-size:9.5pt;font-weight:bold;margin-top:1mm}
.cta{margin:auto 12mm 0;background:#0B0B0F;color:#fff;border-radius:4mm;padding:4mm 6mm;display:flex;align-items:center;gap:5mm}
.cta .em{font-size:26pt}.t1{font-size:14pt;font-weight:bold;color:#F1E02E}.t2{font-size:9.5pt;margin-top:1mm;color:#eee}
.foot{margin:2.5mm 12mm 4mm;font-size:7.5pt;color:#777;display:flex;justify-content:space-between}
.hero2{background:#F1E02E;padding:6mm 12mm;display:flex;align-items:center;gap:6mm;margin-bottom:5mm}
.h2t{font-size:22pt;font-weight:bold}.h2s{font-size:9.5pt;font-weight:bold;margin-top:1mm}
.board{margin:0 12mm}
.row{display:flex;align-items:center;gap:4mm;padding:2mm 4mm;border-radius:3mm;background:#F4F4F1;margin-bottom:1.8mm;page-break-inside:avoid}
.row.first{background:#FFF9C9;border:.5mm solid #F1E02E}
.rk{width:9mm;height:9mm;border-radius:50%;background:#0B0B0F;color:#F1E02E;display:flex;align-items:center;justify-content:center;font-size:14pt;flex:none}
.row.first .rk{background:#DB3332;color:#fff}
.who{width:100mm;flex:none}.nm{font-size:9.5pt;font-weight:bold;text-align:right;white-space:nowrap}
.meta{font-size:7.5pt;color:#666;margin-top:.5mm}
.chips{margin-top:1mm;display:flex;flex-wrap:wrap;gap:1.2mm}
.chip{font-size:6.5pt;background:#fff;border:.3mm solid #ddd;border-radius:5mm;padding:.3mm 2mm;color:#333}
.barcol{flex:1}.bar{height:5mm;background:#E4E4DF;border-radius:3mm;overflow:hidden}
.fill{height:100%;background:linear-gradient(270deg,#F1E02E,#F7C600);border-radius:3mm}
.row.first .fill{background:linear-gradient(270deg,#DB3332,#F0653B)}
.share{font-size:7.5pt;color:#666;margin-top:1mm;font-weight:bold}
.qty{width:24mm;text-align:left;font-size:21pt;flex:none}
.printbar{position:fixed;top:10px;left:10px;z-index:9}
.printbar button{background:#DB3332;color:#fff;border:0;border-radius:8px;padding:10px 16px;font:bold 14px Tahoma;cursor:pointer;margin-left:6px}
@media print{.printbar{display:none}}
`;
  function heroesHtml(res) {
    const people = aggregate(res.jobs).filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]); // التيم ليدر مش في الترتيب
    const T = people.reduce((a, p) => a + p.units, 0);
    const JOBS = people.reduce((a, p) => a + p.jobs.length, 0);
    const TOTES = people.reduce((a, p) => a + p.totes, 0);
    const MISS = people.reduce((a, p) => a + p.missing, 0);
    const top = people[0] ? people[0].units : 1;
    const lastDone = res.jobs.map((j) => j.done).sort().pop() || '';
    const mostJobs = [...people].sort((a, b) => b.jobs.length - a.jobs.length)[0];
    const bigJob = [...res.jobs].sort((a, b) => b.units - a.units)[0];
    const bigName = bigJob ? (people.find((p) => p.login === bigJob.login) || nameFor(bigJob.login)).name : '';
    const clean = res.jobs.filter((j) => !j.missing).length;
    const short = (n) => n.split(' ').slice(0, 2).join(' ');
    const medals = ['🥇', '🥈', '🥉'], titles = ['بطل الوردية', 'المركز التاني', 'المركز التالت'];
    const pod = (i) => {
      const p = people[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div>
        <div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.units)}</div><div class="pu">قطعة · ${p.jobs.length} جوبة · ${p.totes} توت</div>
        <div class="step"><span dir="ltr">#${i + 1}</span></div></div>`;
    };
    const rows = people.map((p, i) => `
      <div class="row ${i === 0 ? 'first' : ''}">
        <div class="rk" dir="ltr">${i + 1}</div>
        <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div>
          <div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${p.jobs.length} جوبة · ${p.totes} توت${p.missing ? ` · <b style="color:#DB3332">ميسينج ${p.missing}</b>` : ''}</div>
          <div class="chips">${p.jobs.sort((a, b) => a.created.localeCompare(b.created)).map((j) => `<span class="chip" dir="ltr"><b>${fmt(j.units)}</b> · ${j.created}→${j.done}</span>`).join('')}</div></div>
        <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.units / top * 100).toFixed(1)}%"></div></div>
          <div class="share">${(p.units / (T || 1) * 100).toFixed(0)}% من شغل الوردية</div></div>
        <div class="qty" dir="ltr">${fmt(p.units)}</div>
      </div>`).join('');
    const unver = res.jobs.filter((j) => j.unverified).length;
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Sortation Heroes ${esc(res.date)}</title><style>${HEROES_CSS}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ اطبع / احفظ PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}">
    <div class="date"><span class="pill">CAIID01 · ${esc(res.shiftLabel || 'Sortation')}</span><br><span dir="ltr">${esc(res.date)}</span></div></div>
    <h1>أبطال <span class="hl">السورتيشن</span> 🔥</h1>
    <div class="sub">مين كسّر الدنيا؟ دي نتيجة سحبة السورتيشن — آخر جوبة اتقفلت الساعة ${lastDone}</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">قطع اتسورتت</div><div class="kv">${fmt(T)}</div></div>
    <div class="kpi"><div class="kl">جوبات اتقفلت</div><div class="kv">${JOBS}</div></div>
    <div class="kpi"><div class="kl">توتس</div><div class="kv">${fmt(TOTES)}</div></div>
    <div class="kpi"><div class="kl">أبطال على الخط</div><div class="kv">${people.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ لقطات الوردية</div>
  <div class="hls">
    <div class="hl1"><div class="hk">أكتر واحد قفل جوبات</div><div class="hv">${mostJobs ? mostJobs.jobs.length : 0}</div><div class="hn" dir="ltr">${mostJobs ? esc(short(mostJobs.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">أكبر جوبة في الوردية</div><div class="hv">${bigJob ? fmt(bigJob.units) : 0}</div><div class="hn" dir="ltr">${esc(short(bigName))}</div></div>
    <div class="hl1 star"><div class="hk">جوبات من غير ميسينج</div><div class="hv" dir="ltr">${clean}/${res.jobs.length}</div><div class="hn">${MISS ? 'ميسينج ' + MISS + ' قطعة' : 'صفر ميسينج 👌'}</div></div>
  </div>
  <div class="cta"><div class="em">🚀</div><div><div class="t1">كل قطعة بتتسورت صح = طلب بيوصل للعميل في دقايق</div>
    <div class="t2">شكرًا لكل واحد في الفريق 💪 الوردية الجاية نكسر الرقم ده — مين هيطلع على المنصة؟</div></div></div>
  <div class="foot"><span>صفحة 1 — الترتيب الكامل في الصفحة الجاية</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🏆 الترتيب الكامل</div>
    <div class="h2s">الأرقام محسوبة من تفاصيل Picking Container لكل جوبة${unver ? ` — ⚠ ${unver} جوبة متحسبتش من الكونتينر` : ''}</div></div></div>
  <div class="board">${rows}</div>
  <div class="foot" style="margin-top:auto"><span>المصدر: Minutes Central (Sorting · Picking Container) + شيت CAIID01 - Attendance</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
</div></body></html>`;
  }

  function csvOf(res) {
    const head = ['Sorting ID', 'Sorter login', 'Sorter ID', 'Sorter name', 'Created', 'Completed', 'Units (container)', 'Shown Total Qty', 'Missing', 'Dest totes', 'Dest pallets'];
    const lines = [head.join(',')];
    for (const j of res.jobs) {
      const n = nameFor(j.login);
      lines.push([j.id, j.login, n.id, `"${n.name}"`, j.created, j.done, j.units, j.shown, j.missing, j.totes, j.pallets].join(','));
    }
    return '﻿' + lines.join('\n');
  }
  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name; a.click();
  }
  function openHtml(html) {
    const w = window.open('', '_blank');
    if (!w) { status('المتصفح منع النافذة — اسمح بالـ Pop-ups للموقع'); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }

  // بيرسم الصفحة بمحرك المتصفح نفسه (SVG foreignObject) — العربي والألوان بيطلعوا زي ما هم بالظبط
  async function pageToCanvas(doc, el, scale) {
    const w = 794, h = Math.ceil(el.getBoundingClientRect().height);
    const ser = new XMLSerializer();
    const styles = [...doc.querySelectorAll('style')].map((x) => ser.serializeToString(x)).join('');
    const bs = doc.defaultView.getComputedStyle(doc.body);
    const dir = doc.documentElement.getAttribute('dir') || 'ltr';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" dir="${dir}" style="width:${w}px;height:${h}px;margin:0;background:#fff;font-family:${bs.fontFamily.replace(/"/g, "'")};color:${bs.color};font-size:${bs.fontSize};line-height:${bs.lineHeight}">` +
      styles + ser.serializeToString(el) + '</div></foreignObject></svg>';
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    await sleep(100);
    const c = document.createElement('canvas');
    c.width = w * scale; c.height = h * scale;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  }
  async function renderPages(html) {
    const fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;left:-12000px;top:0;width:794px;height:1123px;border:0;overflow:hidden';
    fr.setAttribute('scrolling', 'no');
    document.body.appendChild(fr);
    const doc = fr.contentDocument;
    doc.open(); doc.write(html); doc.close();
    await waitFor(() => doc.readyState === 'complete', 10000);
    try { await doc.fonts.ready; } catch (e) {}
    await sleep(400);
    doc.querySelectorAll('.printbar').forEach((e) => e.remove());
    // من غير سكرول بار: عرض الصفحة لازم يبقى 794 بالظبط زي الرسم، وإلا أماكن القطع تتزحلق وتقطع في نص السطر
    doc.documentElement.style.overflow = 'hidden'; doc.body.style.overflow = 'hidden'; doc.body.style.margin = '0';
    await sleep(150);
    let pages = [...doc.querySelectorAll('.page')];
    if (!pages.length) pages = [doc.body];
    const canvases = [];
    for (let i = 0; i < pages.length; i++) {
      status(`بعمل الـ PDF... صفحة ${i + 1} من ${pages.length}`);
      const el = pages[i], top = el.getBoundingClientRect().top;
      // أماكن ينفع نقطع عندها الصفحة من غير ما نقطع سطر في النص
      const breaks = new Set();
      el.querySelectorAll('h2, .g, .note, .foot, .row, .hls, .podium, .cta, .sec, .board > *').forEach((e) => breaks.add(Math.round(e.getBoundingClientRect().top - top)));
      el.querySelectorAll('table').forEach((t) => [...t.querySelectorAll('tr')].slice(2).forEach((r) => breaks.add(Math.round(r.getBoundingClientRect().top - top))));
      const c = await pageToCanvas(doc, el, 2);
      c.__breaks = [...breaks].filter((b) => b > 0).sort((a, b) => a - b);
      canvases.push(c);
    }
    fr.remove();
    return canvases;
  }

  // يحوّل التقرير لـ PDF وينزّله على طول (من غير نافذة طباعة)
  // بنتأكد من الرسم نفسه إن خط القطع مش معدّي على كلام: بنطلع لفوق لحد سطر فاضي، وبعدين لأول السطر في الجدول
  function snapCut(canvas, s, endCss, minCss) {
    try {
      const ctx = canvas.getContext('2d');
      const x0 = Math.round(40 * s), W = Math.round(714 * s);
      const line = (py) => ctx.getImageData(x0, py, W, 1).data;
      const clean = (d) => { for (let i = 4; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) > 10 || Math.abs(d[i + 1] - d[1]) > 10 || Math.abs(d[i + 2] - d[2]) > 10) return false; return true; };
      const lim = Math.round(minCss * s);
      let py = Math.min(Math.round(endCss * s), canvas.height - 1);
      while (py > lim && !clean(line(py))) py--;
      if (py <= lim) return endCss;
      const c0 = line(py), key = (d) => d[0] + ',' + d[1] + ',' + d[2];
      let q = py;
      while (q - 1 > lim && py - q < 40 * s) { const d = line(q - 1); if (!clean(d) || key(d) !== key(c0)) break; q--; }
      return q / s;
    } catch (e) { return endCss; }
  }

  async function downloadPdf(html, filename) {
    const JsPDF = (window.jspdf && window.jspdf.jsPDF) || (typeof jspdf !== 'undefined' && jspdf.jsPDF);
    if (!JsPDF) { status('مكتبة الـ PDF ما اتحمّلتش — هفتح التقرير وتحفظه بالطباعة'); openHtml(html); return; }
    status('بعمل الـ PDF...');
    try {
      const canvases = await renderPages(html);
      const pdf = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      let first = true;
      for (const canvas of canvases) {
        const s = canvas.width / 794;                 // px لكل CSS px
        const A4 = 1123, MARGIN = 38;                 // ارتفاع A4 بالـ CSS px، وهامش فوق للصفحات الكملة
        const H = canvas.height / s, breaks = canvas.__breaks || [];
        let y = 0, firstSlice = true;
        while (y < H - 2) {
          const avail = firstSlice ? A4 : A4 - MARGIN;
          let end = y + avail;
          if (end >= H) end = H;
          else {
            const cands = breaks.filter((b) => b > y + 80 && b <= end);
            if (cands.length) end = cands[cands.length - 1];
            end = snapCut(canvas, s, end, y + 80);
          }
          const hPx = Math.round((end - y) * s);
          const part = document.createElement('canvas');
          part.width = canvas.width; part.height = Math.round(A4 * s);
          const ctx = part.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, part.height);
          ctx.drawImage(canvas, 0, Math.round(y * s), canvas.width, hPx, 0, firstSlice ? 0 : Math.round(MARGIN * s), canvas.width, hPx);
          if (!first) pdf.addPage();
          first = false;
          pdf.addImage(part.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
          y = end; firstSlice = false;
        }
      }
      pdf.save(filename);
      status(`نزل ✔ ${filename}`);
    } catch (e) {
      console.error(e);
      status('مقدرتش أعمل PDF (' + e.message + ') — هفتح التقرير وتحفظه بالطباعة');
      openHtml(html);
    }
  }
  const fileDate = (d) => (d || new Date().toDateString()).replace(/\s+/g, '-');


  /* ===================== إنتاجية الاستيدج (من ملف Export) ===================== */
  // إكسبورت الاستيدج بيطلّع staged_at بتوقيت UTC — بنحوّله لتوقيت مصر
  function utcToCairo(v) {
    const m = String(v || '').match(/^(\d{4}-\d\d-\d\d)[ T](\d{1,2}):(\d\d)(?::(\d\d))?/); if (!m) return v || '';
    const d = new Date(`${m[1]}T${m[2].padStart(2, '0')}:${m[3]}:${m[4] || '00'}Z`); if (isNaN(d)) return v;
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
    const g = (t) => (f.find((x) => x.type === t) || {}).value; return `${g('year')}-${g('month')}-${g('day')} ${g('hour') === '24' ? '00' : g('hour')}:${g('minute')}:${g('second')}`;
  }
  function parseStagingCsv(text) {
    const rows = parseCsv(text.replace(/^﻿+/, '').trim());
    const head = rows.shift().map((h) => h.replace(/^﻿+/, '').trim().toLowerCase());
    const ix = (n) => head.indexOf(n);
    const I = { loc: ix('staging_location'), ds: ix('dst_darkstore_partner_code'), tote: ix('container_barcode'), qty: ix('qty'),
      cut: ix('shipment_cutoff'), by: ix('staged_by'), at: ix('staged_at'), age: ix('age_hours') };
    if (I.by < 0 || I.qty < 0 || I.at < 0) throw new Error('ده مش ملف Export بتاع الاستيدج');
    return rows.filter((r) => r.length > I.by && r[I.by]).map((r) => ({
      loc: r[I.loc], ds: r[I.ds], tote: r[I.tote], qty: +r[I.qty] || 0, cut: r[I.cut] || '',
      login: (r[I.by] || '').split('@')[0], at: utcToCairo(r[I.at]), hm: utcToCairo(r[I.at]).slice(11, 16), age: +r[I.age] || 0,
    }));
  }
  function stagingHtml(totes, label, fileName) {
    const by = {};
    for (const t of totes) {
      const a = (by[t.login] ||= { login: t.login, totes: 0, qty: 0, ds: new Set(), first: t.at, last: t.at });
      a.totes++; a.qty += t.qty; a.ds.add(t.ds);
      if (t.at < a.first) a.first = t.at; if (t.at > a.last) a.last = t.at;
    }
    const people = Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.totes - x.totes || y.qty - x.qty);
    const crew = people.filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]);
    const TT = totes.length, TQ = totes.reduce((a, t) => a + t.qty, 0), DS = new Set(totes.map((t) => t.ds)).size;
    const top = crew[0] ? crew[0].totes : 1;
    const hours = {};
    for (const t of totes) { const h = t.hm.slice(0, 2); if (h) hours[h] = (hours[h] || 0) + 1; }
    const peak = Object.entries(hours).sort((a, b) => b[1] - a[1])[0] || ['--', 0];
    const mostDs = [...crew].sort((a, b) => b.ds.size - a.ds.size)[0];
    const mostQty = [...crew].sort((a, b) => b.qty - a.qty)[0];
    const date = (totes.map((t) => t.at).sort().pop() || '').slice(0, 10);
    const short = (n) => n.split(' ').slice(0, 2).join(' ');
    const medals = ['🥇', '🥈', '🥉'], titles = ['بطل الاستيدج', 'المركز التاني', 'المركز التالت'];
    const pod = (i) => {
      const p = crew[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div>
        <div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.totes)}</div><div class="pu">توت · ${fmt(p.qty)} قطعة · ${p.ds.size} DS</div>
        <div class="step"><span dir="ltr">#${i + 1}</span></div></div>`;
    };
    const rows = crew.map((p, i) => `
      <div class="row ${i === 0 ? 'first' : ''}">
        <div class="rk" dir="ltr">${i + 1}</div>
        <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div>
          <div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${fmt(p.qty)} قطعة · ${p.ds.size} دارك ستور · من <span dir="ltr">${p.first.slice(11, 16)}</span> لـ <span dir="ltr">${p.last.slice(11, 16)}</span></div></div>
        <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.totes / top * 100).toFixed(1)}%"></div></div>
          <div class="share">${(p.totes / (TT || 1) * 100).toFixed(0)}% من توتس الوردية</div></div>
        <div class="qty" dir="ltr">${fmt(p.totes)}</div>
      </div>`).join('');
    const maxH = Math.max(1, ...Object.values(hours));
    const hourBars = Object.keys(hours).sort((a, b) => ((+a + 12) % 24) - ((+b + 12) % 24)).map((h) =>
      `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">
        <div style="font-size:8pt;font-weight:bold">${hours[h]}</div>
        <div style="width:60%;height:${(hours[h] / maxH * 100).toFixed(0)}%;background:${h === peak[0] ? '#DB3332' : '#0B0B0F'};border-radius:2mm 2mm 0 0"></div>
        <div style="font-size:7.5pt;color:#666;margin-top:1mm" dir="ltr">${h}:00</div></div>`).join('');
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Staging Heroes ${esc(date)}</title><style>${HEROES_CSS}
.who{width:110mm}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ اطبع / احفظ PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}">
    <div class="date"><span class="pill">CAIID01 · ${esc(label)}</span><br><span dir="ltr">${esc(date)}</span></div></div>
    <h1>أبطال <span class="hl">الاستيدج</span> 💪</h1>
    <div class="sub">مين شال الوردية على كتافه؟ عدد التوتس اللي كل واحد عملها استيدج</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">توتس اتعملت استيدج</div><div class="kv">${fmt(TT)}</div></div>
    <div class="kpi"><div class="kl">قطع</div><div class="kv">${fmt(TQ)}</div></div>
    <div class="kpi"><div class="kl">دارك ستورز</div><div class="kv">${DS}</div></div>
    <div class="kpi"><div class="kl">أبطال على الخط</div><div class="kv">${crew.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ لقطات الوردية</div>
  <div class="hls">
    <div class="hl1"><div class="hk">أكتر واحد في القطع</div><div class="hv" dir="ltr">${mostQty ? fmt(mostQty.qty) : 0}</div><div class="hn" dir="ltr">${mostQty ? esc(short(mostQty.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">غطّى أكتر دارك ستورز</div><div class="hv">${mostDs ? mostDs.ds.size : 0}</div><div class="hn" dir="ltr">${mostDs ? esc(short(mostDs.name)) : ''}</div></div>
    <div class="hl1 star"><div class="hk">ساعة الذروة</div><div class="hv" dir="ltr">${peak[0]}:00</div><div class="hn">${peak[1]} توت في ساعة واحدة 🔥</div></div>
  </div>
  <div class="sec">⏱️ التوتس بالساعة</div>
  <div style="display:flex;gap:2mm;height:30mm;margin:0 12mm;border-bottom:.6mm solid #0B0B0F;align-items:flex-end">${hourBars}</div>
  <div class="cta"><div class="em">🚀</div><div><div class="t1">كل توت في مكانه الصح = طلب بيخرج في معاده</div>
    <div class="t2">شكرًا لكل واحد في الاستيدج 💪 الوردية الجاية نكسر الرقم ده — مين هيطلع على المنصة؟</div></div></div>
  <div class="foot"><span>صفحة 1 — الترتيب الكامل في الصفحة الجاية</span><span dir="ltr">${esc(fileName)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🏆 ترتيب الاستيدج</div>
    <div class="h2s">مترتب بعدد التوتس — من ملف Export بتاع صفحة Staging (التوتس اللي في الاستيدج وقت السحبة)</div></div></div>
  <div class="board">${rows}</div>
  <div class="foot" style="margin-top:auto"><span>المصدر: Minutes Central (Outbound › Staging · Export) + شيت CAIID01 - Attendance</span><span dir="ltr">Generated ${esc(new Date().toLocaleString('en-GB'))}</span></div>
</div></body></html>`;
  }
  function pickFile() {
    return new Promise((res) => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.csv,text/csv';
      inp.onchange = () => res(inp.files[0] || null);
      inp.click();
    });
  }


  /* ===================== سحب Export الاستيدج من غير تنزيل ===================== */
  const captureStagingExport = () => captureExport();
  async function captureExport() {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const btn = await waitFor(() => [...document.querySelectorAll('button')].find((b) => txt(b) === 'Export'), 15000);
    if (!btn) throw new Error('مش لاقي زرار Export');
    let captured = null;
    const origURL = W.URL.createObjectURL, origClick = W.HTMLAnchorElement.prototype.click;
    W.URL.createObjectURL = function (b) {
      try { if (b && b.text && !captured) b.text().then((t) => { captured = t; }); } catch (e) {}
      return origURL.apply(this, arguments);
    };
    W.HTMLAnchorElement.prototype.click = function () {
      if ((this.href || '').startsWith('blob:')) return; // منع التنزيل — احنا محتاجين الداتا بس
      return origClick.apply(this, arguments);
    };
    try {
      btn.click();
      await waitFor(() => captured, 30000, 300);
    } finally {
      setTimeout(() => { W.URL.createObjectURL = origURL; W.HTMLAnchorElement.prototype.click = origClick; }, 1500);
    }
    if (!captured) throw new Error('الـ Export ما رجعش داتا');
    return captured;
  }

  /* ===================== تحديث كله (بيتنقل بين الصفحات لوحده) ===================== */
  const BASE = 'https://minutes-central-warehouse.noon.team';
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const sortUrl = (d) => `${BASE}/outbound/sorting?from=${d}&page=1&to=${d}&wh=CAIID02%2CCAIID01&status=closed%2Cin_progress`;
  const dispatchUrl = (d) => `${BASE}/outbound/dispatch?from=${d}&page=1&tab=pending-dispatch-view&to=${d}&wh=CAIID02%2CCAIID01`;
  function parseDispatchCsv(text) {
    const rows = parseCsv(text.replace(/^\ufeff+/, '').trim());
    const head = rows.shift().map((h) => h.replace(/^\ufeff+/, '').trim().toLowerCase());
    const ix = (n) => head.indexOf(n);
    const I = { p: ix('pallet_barcode'), ds: ix('destination_warehouse'), q: ix('qty'), rel: ix('released_at'), age: ix('age_hours'), loc: ix('current_location'), st: ix('pallet_status') };
    if (I.p < 0 || I.q < 0) throw new Error('ده مش Export بتاع Pending Dispatch');
    const by = {};
    for (const r of rows) {
      if (!r[I.p]) continue;
      if (I.rel >= 0 && !r[I.rel]) continue; // البالتات الجاهزة بس (اللي اتعملها Release)
      if (I.st >= 0 && /dispatch|closed|cancel/i.test(r[I.st] || '')) continue;
      const a = (by[r[I.p]] ||= [r[I.p], r[I.ds] || '', DS_NAMES[r[I.ds]] || '', 0, 0, r[I.rel] || '', r[I.age] || '', r[I.loc] || '']);
      a[3] += +r[I.q] || 0; a[4]++;
    }
    return Object.values(by);
  }
  /* مين قفل (Release) كل بالتة: بنسأل Minutes عن كل بالتة جديدة مرة واحدة ونحفظها (يومين) */
  async function enrichReleases(pallets) {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const cache = GM_getValue('palletRel', {});
    const pad = (n) => String(n).padStart(2, '0');
    const local = (iso) => { const d = new Date(/Z|[+-]\d\d:?\d\d$/.test(iso) ? iso : iso + 'Z'); return isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const todo = pallets.filter((p) => !cache[p[0]]);
    let i = 0;
    const one = async (p) => {
      i++; status(`🔄 مين قفل البالتات: ${i} من ${todo.length}`);
      try {
        const r = await W.fetch('/_svc/mx-instant-api-cwm/web-tool/pallet-details-view', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ palletCode: p[0], numberOfRows: 1, offset: 0 }) });
        if (!r.ok) return;
        const j = await r.json();
        cache[p[0]] = [(j.released_by || '').split('@')[0], local(j.released_at || ''), j.destination_darkstore || p[1], +j.total_qty || p[3], +j.tote_count || p[4]];
      } catch (e) { console.warn(p[0], e); }
    };
    for (let k = 0; k < todo.length; k += 6) await Promise.all(todo.slice(k, k + 6).map(one)); // 6 مع بعض
    const cut = Date.now() - 2 * 86400000; // نشيل اللي أقدم من يومين
    for (const [k, v] of Object.entries(cache)) { const t = Date.parse((v[1] || '').replace(' ', 'T')); if (t && t < cut) delete cache[k]; }
    GM_setValue('palletRel', cache);
  }
  /* ===================== 🔄 تحديث في الخلفية (كله من الـ API — من غير تنقل ولا شاشات) ===================== */
  let BG_BUSY = false;
  async function backgroundRefresh(date, auto) {
    if (BG_BUSY) return;
    BG_BUSY = true;
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const P = (u, b, txtOut) => W.fetch('/_svc/mx-instant-api-cwm/web-tool/' + u, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return txtOut ? r.text().then(unwrapCsv) : r.json(); });
    // بعض الـ Exports بترجع CSV على طول، وبعضها (زي الاستيدج) بترجع JSON فيه {"content": "...csv..."}
    function unwrapCsv(t) { if (/^\s*\{/.test(t)) { try { const j = JSON.parse(t); if (j && typeof j.content === 'string') return j.content; } catch (e) {} } return t; }
    const base = { dataDateFrom: date, dataDateTo: date, warehouses: ['CAIID02', 'CAIID01'] };
    const now = () => new Date().toLocaleString('en-GB');
    const N = (n) => Number(n || 0).toLocaleString('en-US');
    const human = new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const errs = [];
    const AR_STEP = { Sortation: 'السورتيشن', Staging: 'الاستيدج', Dispatch: 'الديسباتش', QC: 'الـ QC', Picking: 'البيكينج', Merges: 'الميرج', CrossDock: 'الكروس دوك' };
    const mainBtn = panel.querySelector('#nm-btns button.main');
    if (mainBtn) { mainBtn.disabled = true; mainBtn.textContent = '⏳ بيحدّث...'; }
    panel.classList.add('busy');
    const badSteps = [];
    const step = (i, name) => { setSteps(i, badSteps); status(`بيقرا ${AR_STEP[name] || name}... (${i}/7)`); GM_setValue('pushStage', `${i}/7 ${name}|` + Date.now()); };
    try {
      step(1, 'Sortation');
      try {
        const [csv, sm] = await Promise.all([P('export-batch-sortation-view', { ...base, statusList: ['closed', 'in_progress'] }, true), P('batch-sortation-summary', base)]);
        const { jobs, open } = parseSortCsv(csv);
        const c = (k) => (sm && sm[k] ? [N(sm[k].qty), String(sm[k].container_count || 0)] : null);
        GM_setValue('lastSort', { at: now(), date: human, dateIso: date, cards: { date: human, pending: c('pending'), inprog: c('in_progress'), completed: c('completed') }, jobs, open, source: 'api' });
        // جوبات السورتيشن البندينج (لسه ما بدأتش) — آخر 3 أيام علشان المتعلق من بدري يبان
        try {
          const from = new Date(new Date(date + 'T12:00:00Z') - 3 * 864e5).toISOString().slice(0, 10);
          // الـ view (مش الإكسبورت) فيه أصناف كل كونتينر بالاسم والكمية والصورة
          const list = [];
          for (let off = 0; off < 5000; off += 500) { const j = await P('batch-sortation-view', { ...base, dataDateFrom: from, statusList: ['pending'], numberOfRows: 500, offset: off }); const d = (j && j.data) || []; list.push(...d); if (d.length < 500) break; }
          const clean = (v) => String(v == null ? '' : v).replace(/[|;\n\r]+/g, ' ').trim();
          // الباركود (GTIN) لكل SKU من Inventory View — بنحفظه علشان ما نسألش عن نفس الـ SKU تاني
          const GT = GM_getValue('skuGtin', {}) || {};
          const need = [...new Set(list.flatMap((x) => (x.picking_container_items || []).map((i) => i.sku)).filter((k) => k && !(k in GT)))].slice(0, 400);
          for (let q = 0; q < need.length; q += 8) await Promise.all(need.slice(q, q + 8).map(async (k) => {
            try { const j = await P('inventory-sku-location-view', { warehouses: ['CAIID01', 'CAIID02'], numberOfRows: 1, offset: 0, sku: k }); const r0 = ((j && j.data) || [])[0]; if (r0 && r0.sku === k) GT[k] = String(r0.gtin || '').trim(); } catch (e) {}
          }));
          GM_setValue('skuGtin', GT);
          const rows = list.filter((x) => x.job_nr && /pending/i.test(x.job_status || '')).map((x) => {
            const items = x.picking_container_items || [];
            return [x.job_nr, x.source_warehouse || '', x.picking_container || '', x.picking_job_nr || '', x.picking_type || '', x.picking_zone || '', String(x.job_created_at || '').replace('T', ' ').slice(0, 19), +x.total_qty || 0, +x.pending_qty || 0, items.length,
              items.map((i) => [clean(i.sku), +i.qty || 0, clean(i.title), clean((i.image_keys || [])[0]), clean(GT[i.sku] || '')].join('|')).join(';;')];
          });
          GM_setValue('lastSortPending', { at: now(), rows });
        } catch (e2) { console.warn('sort pending', e2); }
      } catch (e) { console.warn(e); errs.push('السورتيشن'); badSteps.push(1); }
      step(2, 'Staging');
      try {
        const [csv, ss] = await Promise.all([P('export-staging-report', base, true), P('staging-summary', base)]);
        const r = ss.pending_release || {}, pn = ss.pending_staging || {};
        GM_setValue('lastStage', { date: human, relQty: N(r.total_qty), relDs: String(r.darkstore_count || 0), relTotes: N(r.tote_count), penQty: N(pn.total_qty), penDs: String(pn.darkstore_count || 0), penTotes: N(pn.tote_count), at: now() });
        GM_setValue('lastStageTotes', { at: now(), rows: parseStagingCsv(csv).map((t) => [t.login, t.qty, t.ds, t.at, t.loc, t.tote]) });
      } catch (e) { console.warn(e); errs.push('الاستيدج'); badSteps.push(2); }
      step(3, 'Dispatch');
      try {
        const [csv, ov] = await Promise.all([P('export-pending-dispatch-view', base, true), P('dispatch-overview', base).catch(() => null)]);
        const pallets = parseDispatchCsv(csv);
        const pr = ov && ov.pending_release;
        GM_setValue('lastDispatch', { at: now(), pallets, readyQty: pr ? N(pr.total_qty) : '', readyDs: pr ? String(pr.ds_count || '') : '' });
        try { await enrichReleases(pallets); } catch (e) { console.warn('releases', e); }
      } catch (e) { console.warn(e); errs.push('الديسباتش'); badSteps.push(3); }
      step(4, 'QC');
      try { await fetchQcApi(date); } catch (e) { console.warn(e); errs.push('الـ QC'); badSteps.push(4); }
      step(5, 'Picking');
      try { await fetchPicking(date); } catch (e) { console.warn(e); errs.push('البيكينج'); badSteps.push(5); }
      step(6, 'Merges');
      try { await fetchMerges(); } catch (e) { console.warn(e); errs.push('الميرج'); badSteps.push(6); }
      step(7, 'CrossDock');
      try { await fetchCrossDock(date); } catch (e) { console.warn(e); errs.push('الكروس دوك'); badSteps.push(7); }
      GM_setValue('lastRefresh', now());
      if (GM_getValue('syncUrl', '')) { status('☁️ بيرفع للموقع...'); const ok = await pushData(); if (!ok) errs.push('الرفع للموقع'); }
      const t = new Date().toTimeString().slice(0, 5);
      setSteps(8, badSteps);
      status(errs.length ? `⚠ اتحدّث ${t} — ما اتقراش: ${errs.join('، ')}` : `✔ اتحدّث ${t}${auto ? ' (تلقائي)' : ''}`);
      const la = panel.querySelector('#nm-last'); if (la) la.textContent = `آخر تحديث: ${t}`;
    } finally {
      BG_BUSY = false; panel.classList.remove('busy');
      const mb = panel.querySelector('#nm-btns button.main'); if (mb) { mb.disabled = false; mb.textContent = '🔄 حدّث الأرقام'; }
    }
  }
  async function fetchQcApi(date) {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const P = (u, b) => W.fetch('/_svc/mx-instant-api-cwm/web-tool/' + u, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => { if (!r.ok) throw new Error(u + ' HTTP ' + r.status); return r.json(); });
    const base = { dataDateFrom: date, dataDateTo: date, warehouses: ['CAIID02', 'CAIID01'] };
    const [v, sm] = await Promise.all([P('tote-qc-view', { ...base, qcStatusList: [], offset: 0, numberOfRows: 5000 }), P('tote-qc-summary', base).catch(() => null)]);
    const pad = (n) => String(n).padStart(2, '0');
    const loc = (iso) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const rows = (v.data || []).filter((x) => x.qc_job_nr).map((x) => [(x.qc_operator || '').split('@')[0], +x.src_container_qty || 0, loc(x.qc_job_started_at), x.qc_status || '', +x.missing_qty || 0, +x.excess_qty || 0, +x.damaged_qty || 0, x.qc_job_nr, x.src_container_code || '']);
    const sy = sm && sm.systematic;
    GM_setValue('lastQc', { at: new Date().toLocaleString('en-GB'), date, rows, sys: sy ? fmt(sy.qty) : '', pct: sy ? sy.completed_pct + '%' : '' });
    return rows.length;
  }
  /* البيكينج: كل جوبات اليوم من نفس الـ API اللي صفحة Picking Jobs View بتستخدمه (طلب واحد) */
  // الكمية اللي اتبيّكت فعلًا = مجموع الـ reports اللي حالتها picked (زي عمود Picked Qty في الصفحة: "432 / 253 Reports").
  // picked_items_qty بتاع الـ API في جوبات الـ Batch بيبقى كمية الـ batch كلها مش اللي البيكر لمّه.
  const pickedQty = (x) => Array.isArray(x.reports) ? x.reports.filter((r) => /^picked$/i.test(r.status || '')).reduce((a, r) => a + (+r.qty || 0), 0) : 0;
  async function fetchPicking(date) {
    const W = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
    const r = await W.fetch('/_svc/mx-instant-api-cwm/web-tool/picking-jobs-view', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataDateFrom: date, dataDateTo: date, warehouses: ['CAIID02', 'CAIID01'], numberOfRows: 5000, offset: 0 }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const pad = (n) => String(n).padStart(2, '0');
    const loc = (iso) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const rows = (j.data || []).filter((x) => x.picker).map((x) => [x.picking_job_nr, (x.picker || '').split('@')[0], x.picking_type || '', x.zone || '', x.status || '', pickedQty(x), loc(x.created_at), loc(x.job_close_time)]);
    GM_setValue('lastPick', { at: new Date().toLocaleString('en-GB'), date, rows });
    return rows.length;
  }
  const qcUrl = (d) => `${BASE}/outbound/qc?from=${d}&to=${d}&wh=CAIID02%2CCAIID01`;
  function parseQcCsv(text) {
    const rows = parseCsv(text.replace(/^\ufeff+/, '').trim());
    const head = rows.shift().map((h) => h.replace(/^\ufeff+/, '').trim().toLowerCase());
    const ix = (n) => head.indexOf(n);
    const I = { op: ix('qc_operator'), q: ix('src_container_qty'), at: ix('qc_job_started_at'), st: ix('qc_status'), mis: ix('missing_qty'), exc: ix('excess_qty'), dmg: ix('damaged_qty'), job: ix('qc_job_nr'), tote: ix('src_container_code') };
    if (I.op < 0 || I.q < 0) throw new Error('ده مش Export بتاع QC');
    return rows.filter((r) => r[I.job]).map((r) => [(r[I.op] || '').split('@')[0], +r[I.q] || 0, r[I.at] || '', r[I.st] || '', +r[I.mis] || 0, +r[I.exc] || 0, +r[I.dmg] || 0, r[I.job] || '', r[I.tote] || '']);
  }
  function qcNumbers() {
    const t = (document.querySelector('main') || document.body).innerText.replace(/\n+/g, ' ');
    const m = t.match(/Systematic Qty\s+([\d,]+)\s+(\d+%)/);
    return m ? { sys: m[1], pct: m[2] } : {};
  }
  const qcTotes = () => { const s = GM_getValue('lastQc', null); return s ? s.rows.filter((r) => /complete/i.test(r[3])).map(([login, qty, at, , missing, excess, damaged]) => ({ login, qty, at, missing, excess, damaged, hm: (at || '').slice(11, 16) })) : []; };
  const stageUrl = (d) => `${BASE}/outbound/staging?from=${d}&page=1&tab=staging-view&to=${d}&wh=CAIID02%2CCAIID01`;
  function startRefreshAll(date, auto) {
    GM_setValue('job', { step: 'sort', date, startedAt: Date.now(), auto: !!auto });
    location.href = sortUrl(date);
  }
  async function continueJob() {
    const job = GM_getValue('job', null);
    if (!job) return;
    if (Date.now() - job.startedAt > 30 * 60 * 1000) { GM_setValue('job', null); return; } // قديم
    const path = location.pathname;
    try {
      if (job.step === 'sort' && path.includes('/outbound/sorting')) {
        status('🔄 تحديث كله (1/4): السورتيشن — متقفلش التابة'); GM_setValue('pushStage', '1/4 Sortation|' + Date.now());
        await waitFor(() => document.querySelector('tbody tr td'), 20000);
        await sleep(1500);
        await scanSorting();
        GM_setValue('job', { ...job, step: 'stage' });
        location.href = stageUrl(job.date);
      } else if (job.step === 'stage' && path.includes('/outbound/staging')) {
        status('🔄 تحديث كله (2/4): الاستيدج'); GM_setValue('pushStage', '2/4 Staging|' + Date.now());
        await waitFor(() => stagingNumbers(), 20000);
        await sleep(1000);
        const st = stagingNumbers();
        if (st) GM_setValue('lastStage', st);
        try {
          const csv = await captureStagingExport();
          const rows = parseStagingCsv(csv).map((t) => [t.login, t.qty, t.ds, t.at, t.loc, t.tote]);
          GM_setValue('lastStageTotes', { at: new Date().toLocaleString('en-GB'), rows });
        } catch (e) { console.error(e); status('⚠ الاستيدج اتقرا بس الـ Export لأ: ' + e.message); }
        GM_setValue('job', { ...job, step: 'dispatch' });
        location.href = dispatchUrl(job.date);
      } else if (job.step === 'dispatch' && path.includes('/outbound/dispatch')) {
        status('🔄 تحديث كله (3/4): Pending Dispatch'); GM_setValue('pushStage', '3/4 Pending Dispatch|' + Date.now());
        await sleep(2500);
        try {
          const csv = await captureExport();
          const pallets = parseDispatchCsv(csv);
          const t = (document.querySelector('main') || document.body).innerText.replace(/\n+/g, ' ');
          const ready = t.match(/Ready to Dispatch Qty\s+([\d,]+)\s+(\d+)\s*DS/);
          GM_setValue('lastDispatch', { at: new Date().toLocaleString('en-GB'), pallets, readyQty: ready ? ready[1] : '', readyDs: ready ? ready[2] : '' });
          try { await enrichReleases(pallets); } catch (e) { console.warn('releases', e); }
        } catch (e) { console.error(e); status('⚠ الديسباتش ما اتقراش: ' + e.message); }
        // QC من الـ API على طول من غير ما نفتح صفحة QC (أسرع بكتير). لو فشل نرجع للطريقة القديمة.
        status('🔄 تحديث كله (4/4): QC'); GM_setValue('pushStage', '4/4 QC|' + Date.now());
        let qcOk = false;
        try { await fetchQcApi(job.date); qcOk = true; } catch (e) { console.warn('qc api', e); }
        if (!qcOk) { GM_setValue('job', { ...job, step: 'qc' }); location.href = qcUrl(job.date); return; }
        try { status('🔄 البيكينج...'); await fetchPicking(job.date); } catch (e) { console.error(e); status('⚠ البيكينج ما اتقراش: ' + e.message); }
        GM_setValue('job', null);
        GM_setValue('lastRefresh', new Date().toLocaleString('en-GB'));
        status('✔ اتحدّث كله' + (job.auto ? ' (تلقائي)' : ''));
        if (!job.auto) openDashboard();
        if (GM_getValue('syncUrl', '')) pushData();
      } else if (job.step === 'qc' && path.includes('/outbound/qc')) {
        status('🔄 تحديث كله (4/4): QC'); GM_setValue('pushStage', '4/4 QC|' + Date.now());
        await waitFor(() => /Systematic Qty/.test((document.querySelector('main') || document.body).innerText), 20000);
        await sleep(1500);
        try {
          const csv = await captureExport();
          GM_setValue('lastQc', { at: new Date().toLocaleString('en-GB'), date: job.date, rows: parseQcCsv(csv), ...qcNumbers() });
        } catch (e) { console.error(e); status('⚠ الـ QC ما اتقراش: ' + e.message); }
        try { status('🔄 البيكينج...'); await fetchPicking(job.date); } catch (e) { console.error(e); status('⚠ البيكينج ما اتقراش: ' + e.message); }
        GM_setValue('job', null);
        GM_setValue('lastRefresh', new Date().toLocaleString('en-GB'));
        status('✔ اتحدّث كله' + (job.auto ? ' (تلقائي)' : ''));
        if (!job.auto) openDashboard(); // التحديث التلقائي ما بيفتحش الداش بورد علشان ما يغطيش الشاشة
        if (GM_getValue('syncUrl', '')) pushData();
      }
    } catch (e) {
      console.error(e); GM_setValue('job', null); status('وقف التحديث: ' + e.message);
    }
  }
  const stageTotes = () => { const s = GM_getValue('lastStageTotes', null); return s ? s.rows.map(([login, qty, ds, at, loc]) => ({ login, qty, ds, at, loc, hm: (at || '').slice(11, 16) })) : []; };


  /* ===================== رفع الأرقام للموقع (Google Apps Script) ===================== */
  function syncSettings() {
    const url = prompt('رابط الـ Web app بتاع Apps Script (اللي جوه شيت DASH BOARD STAGE):', GM_getValue('syncUrl', ''));
    if (url === null) return;
    const key = prompt('المفتاح (KEY) — سيبه فاضي لو مش عامل مفتاح:', GM_getValue('syncKey', ''));
    if (key === null) return;
    const sheet = prompt('ID شيت الحضور (CAIID01 - Attendance) — الجزء اللي بين /d/ و /edit في اللينك:', GM_getValue('sheetId', SHEET_ID.startsWith('__') ? '' : SHEET_ID));
    if (sheet !== null && sheet.trim()) GM_setValue('sheetId', sheet.trim());
    const sheet2 = prompt('ID شيت الحضور التاني (Attendance – CAIID01 Warehouse) — سيبه زي ما هو لو مش عايز تغيّره:', GM_getValue('sheetId2', SHEET2_ID.startsWith('__') ? '' : SHEET2_ID));
    if (sheet2 !== null && sheet2.trim()) GM_setValue('sheetId2', sheet2.trim().replace(/.*\/d\/([\w-]+).*/, '$1'));
    const me = prompt('اليوزر بتاعك في Minutes (مثلاً noo12345abc) — علشان ميدخلش في الترتيب. سيبه فاضي لو مش عايز:', '');
    if (me !== null && me.trim()) GM_setValue('extraNames', JSON.stringify({ [me.trim().slice(0, 8).toUpperCase()]: 'Team Lead' }));
    GM_setValue('syncUrl', url.trim()); GM_setValue('syncKey', key.trim());
    status('اتحفظ ✔ — دوس "☁️ ارفع للموقع" تجربة');
  }
  function buildPayload() {
    const so = GM_getValue('lastSort', null), st = GM_getValue('lastStage', null), stt = GM_getValue('lastStageTotes', null);
    const sortOpen = so && so.open ? { at: so.at, rows: so.open.map((j) => { const n = nameFor(j.login); return [j.id, j.login, n.name, n.id, j.createdAt, j.startedAt, j.total, j.sorted, j.pending, !!EXTRA_NAMES[(j.login || '').slice(0, 8).toUpperCase()], j.cont]; }) } : null;
    const sort = so ? { ...so, cards: undefined, open: undefined, jobs: so.jobs.map((j) => { const n = nameFor(j.login); return { ...j, name: n.name, pid: n.id, lead: !!EXTRA_NAMES[j.login.slice(0, 8).toUpperCase()] }; }) } : null;
    const stageTotes = stt ? { at: stt.at, rows: stt.rows.map(([login, qty, ds, at, loc, tote]) => { const n = nameFor(login); return [login, n.name, n.id, qty, ds, at, loc, !!EXTRA_NAMES[login.slice(0, 8).toUpperCase()], tote || '']; }) } : null;
    const c = (so && so.cards) || {}, n = (x) => (x ? toNum(x[0]) : 0), pb = (x) => (x && x[1] ? +x[1] : 0);
    const summary = so ? { sortPendingQty: n(c.pending), sortPendingPBs: pb(c.pending), sortInProgQty: n(c.inprog), sortInProgPBs: pb(c.inprog), sortCompletedQty: n(c.completed), sortCompletedPBs: pb(c.completed), sortCardsAt: so.at } : {};
    const dp = GM_getValue('lastDispatch', null);
    if (dp) Object.assign(summary, { dispatchAt: dp.at, dispatchPallets: dp.pallets.length, dispatchQty: dp.pallets.reduce((a, r) => a + r[3], 0), dispatchTotes: dp.pallets.reduce((a, r) => a + r[4], 0), readyToDispatchQty: dp.readyQty || '' });
    const qc = GM_getValue('lastQc', null);
    summary.stageTz = 'cairo';
    if (qc) Object.assign(summary, { qcAt: qc.at, qcDate: qc.date, qcSystematicQty: qc.sys || '', qcCompletePct: qc.pct || '' });
    const qcOut = qc ? { at: qc.at, date: qc.date, rows: qc.rows.map(([login, qty, at, stt, mis, exc, dmg, job, tote]) => { const n = nameFor(login); return [login, n.name, n.id, qty, at, stt, mis, exc, dmg, !!EXTRA_NAMES[login.slice(0, 8).toUpperCase()], job, tote]; }) } : null;
    const rel = GM_getValue('palletRel', {});
    const releases = { at: dp ? dp.at : '', rows: Object.entries(rel).map(([pal, [login, at, ds, qty, totes]]) => { const n = nameFor(login || ''); return [pal, login, n.name, n.id, at, ds, DS_NAMES[ds] || '', qty, totes]; }) };
    const pk = GM_getValue('lastPick', null);
    const pick = pk ? { at: pk.at, date: pk.date, rows: pk.rows.map(([job, login, type, zone, stt, qty, cr, cl]) => { const n = nameFor(login); return [job, login, n.name, n.id, type, zone, stt, qty, cr, cl]; }) } : null;
    const mg = GM_getValue('lastMerges', null);
    const merges = mg ? { at: mg.at, src: mg.src, rows: mg.rows.map((r) => { const n = nameFor(r[3]); return [...r, n.name, n.id]; }) } : null;
    const spd = GM_getValue('lastSortPending', null);
    const cd = GM_getValue('lastCrossDock', null);
    const crossDock = cd ? { date: cd.date, at: cd.at, rows: cd.rows.map((r) => { const n = nameFor(r[2]); return [...r, n.name, n.id]; }), open: (cd.open || []).map((r) => { const n = r[2] ? nameFor(r[2]) : { name: '', id: '' }; return [...r, n.name, n.id]; }) } : null;
    return { sort, sortOpen, stage: st, stageTotes, summary, dispatch: dp, qc: qcOut, roster: GM_getValue('lastRoster', null), releases, pick, merges, crossDock, sortPending: spd };
  }
  /* ===================== الحضور (مين حاضر النهارده) — من شيت Attendance – CAIID01 Warehouse ===================== */
  function gvizRaw(sheet, tab, range, tq) {
    const url = `https://docs.google.com/spreadsheets/d/${sheet}/gviz/tq?tqx=out:csv&headers=0&sheet=${encodeURIComponent(tab)}&range=${range}` + (tq ? `&tq=${encodeURIComponent(tq)}` : '');
    return new Promise((res) => GM_xmlhttpRequest({ method: 'GET', url, timeout: 25000,
      onload: (r) => res(r.status === 200 && !/<html/i.test(r.responseText.slice(0, 200)) ? r.responseText : ''), onerror: () => res(''), ontimeout: () => res('') }));
  }
  const colLetter = (i) => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  async function fetchRoster() {
    if (!SHEET2_ID || SHEET2_ID.startsWith('__')) return null;
    const now = new Date(); if (now.getHours() < 1) now.setDate(now.getDate() - 1); // بعد 12 بالليل لسه وردية امبارح
    const tag = `${now.getDate()} ${now.toLocaleString('en-US', { month: 'short' })}`; // "14 Dec"
    const head = parseCsv(await gvizRaw(SHEET2_ID, 'Daily Attendance', 'A4:EZ4'))[0] || [];
    const di = head.findIndex((h) => new RegExp('\\b' + tag + '\\b').test(h || ''));
    if (di < 0) { console.warn('roster: مش لاقي عمود', tag); return null; }
    // من غير الرقم القومي: ID، الاسم، التيم، السب تيم، الشيفت، الحالة، وحضور النهارده
    const csv = await gvizRaw(SHEET2_ID, 'Daily Attendance', 'A6:EZ2000', `select D, E, H, M, N, O, ${colLetter(di)}`);
    const rows = parseCsv(csv).filter((r) => /^[A-Za-z]{3}\d{5}/.test((r[0] || '').trim()));
    if (!rows.length) return null;
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return { date: iso, at: new Date().toLocaleString('en-GB'), rows: rows.map((r) => r.slice(0, 7).map((x) => (x || '').trim())) };
  }

  /* ===================== الميرج (Partial + Full) — من PACE Live Performance في AI Studio ===================== */
  const MERGE_WH = ['CAIID01', 'CAIID02'];
  const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  function mergeAt(t) { // "Dec 18 06:13" (توقيت مصر) → "2026-12-18 06:13"
    const m = String(t || '').match(/^(\w{3}) (\d{1,2}) (\d{1,2}):(\d{2})/); if (!m || !MON[m[1]]) return '';
    const now = new Date(); let y = now.getFullYear(); if (MON[m[1]] > now.getMonth() + 2) y--;
    return `${y}-${String(MON[m[1]]).padStart(2, '0')}-${m[2].padStart(2, '0')} ${m[3].padStart(2, '0')}:${m[4]}`;
  }
  function fetchMerges() {
    return new Promise((res, rej) => GM_xmlhttpRequest({
      method: 'GET', url: 'https://minutes-aistudio.noon.team/chat/apps/pace_live_performance', timeout: 90000,
      onload: (r) => {
        let j; try { j = JSON.parse(r.responseText); } catch (e) { return rej(new Error('merges: مش JSON (محتاج تسجّل دخول AI Studio؟) HTTP ' + r.status)); }
        const d = (j && j.data) || {}, rows = [];
        for (const [type, src] of [['partial', d.merge_raw_partial], ['full', d.merge_raw_full]]) {
          for (const wh of MERGE_WH) for (const x of ((src || {})[wh] || [])) {
            const login = String(x.by || '').split('@')[0];
            rows.push([type, wh, mergeAt(x.t), login, x.st || '', x.ss || '', x.dt || '', x.ds || '', x.pb || '', +x.q || 0]);
          }
        }
        if (!rows.length && !d.merge_raw_partial) return rej(new Error('merges: مفيش داتا'));
        GM_setValue('lastMerges', { at: new Date().toLocaleString('en-GB'), src: (d.merge_meta && d.merge_meta.last_run) || '', rows });
        res(rows.length);
      },
      onerror: () => rej(new Error('merges: مفيش اتصال')), ontimeout: () => rej(new Error('merges: وقت')),
    }));
  }

  /* ===================== الكروس دوك — جوبات سورتيشن CAIID06 المقفولة (DC Universe / grocery-tools) ===================== */
  // الأوقات جاية UTC — بنحوّلها لتوقيت مصر. بنسحب من امبارح لبكرة علشان وردية النايت (بتبدأ 23:00 UTC اليوم اللي قبله)
  function cdGet(params) {
    const url = 'https://grocery-tools.noon.team/_svc/ipks-team/report/transfers/sortation_reports/cross_doc_jobs_summery?' + new URLSearchParams({ source_warehouse: 'CAIID06', limit: '5000', ...params });
    return new Promise((res, rej) => GM_xmlhttpRequest({
      method: 'GET', url, timeout: 60000,
      onload: (r) => { let j; try { j = JSON.parse(r.responseText); } catch (e) { return rej(new Error('crossdock: مش JSON (محتاج تسجّل دخول grocery-tools؟) HTTP ' + r.status)); } res((j.data && j.data.rows) || []); },
      onerror: () => rej(new Error('crossdock: مفيش اتصال')), ontimeout: () => rej(new Error('crossdock: وقت')),
    }));
  }
  async function fetchCrossDock(date) {
    const d = new Date(date + 'T12:00:00Z'), day = (n) => new Date(+d + n * 864e5).toISOString().slice(0, 10);
    const cv = (v) => (v ? utcToCairo(String(v).replace('T', ' ')) : '');
    // المقفول: من امبارح لبكرة (وردية النايت بتبدأ 23:00 UTC) — وبعدين نسيب يوم التاريخ المختار بس
    const closed = (await cdGet({ status: 'closed', created_at_from: day(-1), created_at_to: day(2) })).map((x) => {
      const cr = cv(x.job_created_at), stt = cv(x.job_started_at);
      const dts = String(x.destination_containers || '').split(',').filter(Boolean), dps = String(x.destination_pallets || '').split(',').filter(Boolean);
      return [cr.slice(0, 10), x.jobNr || '', String(x.username || '').split('@')[0], cr, stt, +x.total_lines || 0, +x.put_away_lines || 0, +x.skipped_lines || 0, dts.length, dps.length, +x.stores_sorted_against || 0, x.container_barcode || '', x.asn || '', dts.join(' ')];
    }).filter((r) => r[0] === date);
    // البندينج والشغال دلوقتي: آخر 7 أيام (عشان الجوبات اللي متعلقة من بدري تبان)
    const open = [];
    for (const status of ['in_progress', 'pending']) for (const x of await cdGet({ status, created_at_from: day(-7), created_at_to: day(2) }))
      open.push([x.jobNr || '', status, String(x.username || '').split('@')[0], cv(x.job_created_at), cv(x.job_started_at), +x.total_lines || 0, +x.not_put_away_lines || 0, +x.put_away_lines || 0, +x.skipped_lines || 0, x.container_barcode || '', x.asn || '', x.pbarcodes_in_job || '', +x.stores_sorted_against || 0]);
    GM_setValue('lastCrossDock', { date, at: new Date().toLocaleString('en-GB'), rows: closed, open });
    return closed.length + open.length;
  }

  async function pushData() {
    // الحضور (وفيه الأسامي الجديدة) بيتقري مرة كل 30 دقيقة بس، وبحد أقصى 12 ثانية — علشان ما يأخّرش التحديث
    const ro0 = GM_getValue('lastRoster', null);
    if (!ro0 || Date.now() - (GM_getValue('rosterAtMs', 0)) > 30 * 60000) {
      status('👥 بيقرا شيت الحضور...');
      try {
        const ro = await Promise.race([fetchRoster(), new Promise((r) => setTimeout(() => r(null), 12000))]);
        if (ro) { GM_setValue('lastRoster', ro); GM_setValue('rosterAtMs', Date.now()); resetNames(); }
      } catch (e) { console.warn('roster', e); }
    }
    return pushDataNow();
  }
  function pushDataNow() {
    const url = GM_getValue('syncUrl', ''), key = GM_getValue('syncKey', '');
    if (!url) { status('الموقع مش متربط — دوس "⚙️ ربط الموقع"'); return Promise.resolve(false); }
    status('☁️ برفع الأرقام للموقع...');
    return new Promise((res) => {
      GM_xmlhttpRequest({
        method: 'POST', url, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        data: JSON.stringify({ key, data: buildPayload() }), timeout: 60000,
        onload: (r) => {
          let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
          if (j && j.ok) { status('☁️ اترفع للموقع ✔ ' + (j.updatedAt || '')); GM_setValue('pushedAt', Date.now()); res(true); }
          else { status('☁️ الرفع فشل: ' + ((j && j.error) || ('HTTP ' + r.status + (/<html/i.test(r.responseText || '') ? ' — غالبًا محتاج تسجّل دخول Google أو صلاحية الـ Web app' : '')))); res(false); }
        },
        onerror: () => { status('☁️ الرفع فشل (مفيش اتصال)'); res(false); },
        ontimeout: () => { status('☁️ الرفع فشل (وقت)'); res(false); },
      });
    });
  }

  /* ===================== الداش بورد ===================== */
  let dashHost = null;
  // التاريخ: النهارده، إلا لو اخترت تاريخ تاني النهارده
  function dashDate() { const v = GM_getValue('dashDateSel', null); return v && v.on === todayStr() ? v.date : todayStr(); }
  function openDashboard() {
    if (dashHost) dashHost.remove();
    dashHost = document.createElement('div');
    dashHost.style.cssText = 'position:fixed;inset:0;z-index:2147483000';
    document.body.appendChild(dashHost);
    const root = dashHost.attachShadow({ mode: 'open' });
    const key = shiftSel.value;
    const so = GM_getValue('lastSort', null), st = GM_getValue('lastStage', null);
    const sf = so ? forShift(so) : null;
    const selDate = (so && so.dateIso) || '';
    const stAll = stageTotes(), stT = stAll.filter((t) => (!selDate || (t.at || '').slice(0, 10) === selDate) && inShift(t.hm, key));
    const stQ = stT.reduce((a, t) => a + t.qty, 0), stDs = new Set(stT.map((t) => t.ds)).size;
    const DP = GM_getValue('lastDispatch', null);
    const QI = GM_getValue('lastQc', null);
    const qcT = qcTotes().filter((t) => (!selDate || (t.at || '').slice(0, 10) === selDate) && inShift(t.hm, key));
    const qcQ = qcT.reduce((a, t) => a + t.qty, 0);
    const cc = (so && so.cards) || {}, REM = so && cc.pending ? { pend: toNum(cc.pending[0]), prog: toNum((cc.inprog || ['0'])[0]), qty: toNum(cc.pending[0]) + toNum((cc.inprog || ['0'])[0]) } : null;
    const sp = sf ? aggregate(sf.jobs).filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]) : [];
    const sU = sp.reduce((a, p) => a + p.units, 0), sTo = sp.reduce((a, p) => a + p.totes, 0);
    const byS = {};
    for (const t of stT) { const a = (byS[t.login] ||= { login: t.login, totes: 0, qty: 0, ds: new Set() }); a.totes++; a.qty += t.qty; a.ds.add(t.ds); }
    const gp = Object.values(byS).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.totes - x.totes);
    const bar = (v, mx) => `<div class="bar"><i style="width:${(v / (mx || 1) * 100).toFixed(1)}%"></i></div>`;
    const sRows = sp.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${p.jobs.length}</td><td class="n">${fmt(p.totes)}</td><td class="n big">${fmt(p.units)}</td><td>${bar(p.units, sp[0] && sp[0].units)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">مفيش داتا — دوس "حدّث كله"</td></tr>';
    const gRows = gp.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n big">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td><td class="n">${p.ds.size}</td><td>${bar(p.totes, gp[0] && gp[0].totes)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">مفيش داتا — دوس "حدّث كله"</td></tr>';
    const kpi = (k, v, d, cls = '') => `<div class="kpi ${cls}"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
    root.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0}
      .wrap{position:absolute;inset:0;background:#F4F4F1;overflow:auto;font:14px Tahoma,'Segoe UI',sans-serif;color:#16161A;direction:rtl}
      header{background:#F1E02E;padding:14px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;position:sticky;top:0;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.08)}
      header img{height:44px;border-radius:6px} header h1{font-size:22px} header .sub{font-size:12px;color:#444}
      .ctl{margin-right:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      input,select{border:1px solid #16161A;border-radius:8px;padding:7px 9px;font:13px Tahoma;background:#fff}
      button{border:0;border-radius:8px;padding:9px 14px;font:bold 13px Tahoma;cursor:pointer;background:#16161A;color:#fff}
      button.y{background:#DB3332;color:#fff} button.g{background:#fff;color:#16161A;border:1px solid #16161A} button.x{background:transparent;color:#16161A;font-size:20px;padding:4px 10px}
      main{padding:20px 24px;max-width:1400px;margin:auto}
      .kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
      .kpi{background:#fff;border-radius:12px;padding:16px 18px;border:1px solid #E2E2DE}
      .kpi.dark{background:#16161A;color:#fff;border:0} .kpi.dark .v{color:#F1E02E} .kpi.dark .k,.kpi.dark .d{color:#bbb}
      .k{font-size:12px;color:#6E6E76;font-weight:bold} .v{font-size:32px;font-weight:900;margin-top:4px;font-family:Impact,'Arial Black',sans-serif;letter-spacing:.5px} .d{font-size:12px;color:#6E6E76;margin-top:2px}
      .pdfs{display:flex;gap:10px;margin:18px 0;flex-wrap:wrap;background:#fff;border:1px solid #E2E2DE;border-radius:12px;padding:12px 14px;align-items:center}
      .pdfs b{margin-left:6px}
      .cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
      .card{background:#fff;border:1px solid #E2E2DE;border-radius:12px;padding:14px 16px}
      .card h2{font-size:16px;margin-bottom:10px;display:flex;gap:8px;align-items:center} .card h2 span{font-size:12px;color:#6E6E76;font-weight:normal;margin-right:auto}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th{text-align:right;font-size:11px;color:#6E6E76;border-bottom:2px solid #16161A;padding:6px} th.n,td.n{text-align:left;font-variant-numeric:tabular-nums}
      td{padding:6px;border-bottom:1px solid #EEE;vertical-align:middle} td.big{font-weight:900;font-size:15px}
      tr:nth-child(2) td{background:#FFF9C9}
      .id{font-size:11px;color:#888;direction:ltr;text-align:right}
      .bar{height:10px;background:#EEE;border-radius:5px;min-width:90px;overflow:hidden} .bar i{display:block;height:100%;background:#F1C400;border-radius:5px}
      .empty{text-align:center;color:#888;padding:24px}
      .msg{font-size:12px;color:#16161A;font-weight:bold}
      @media (max-width:1000px){.kpis,.cols{grid-template-columns:1fr}}
    </style>
    <div class="wrap">
      <header><img src="${LOGO}"><div><h1>داش بورد CAIID01</h1><div class="sub">آخر تحديث: ${esc(GM_getValue('lastRefresh', '—'))}</div></div>
        <div class="ctl">
          <input type="date" id="d" value="${esc(dashDate())}">
          <select id="sh">${Object.entries(SHIFTS).map(([k, v]) => `<option value="${k}" ${k === key ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          ${key === 'custom' ? `<span>من <input type="time" id="cf" value="${SHIFTS.custom.from}"> لـ <input type="time" id="ct" value="${SHIFTS.custom.to}"></span>` : ''}
          <button class="y" id="ref">🔄 حدّث كله</button>
          <button class="x" id="close" title="اقفل">✕</button>
        </div></header>
      <main>
        <div class="kpis">
          ${kpi('Sortation — اتعمل', sf ? fmt(sU) : '—', sf ? `قطعة · ${fmt(sTo)} توت · ${sf.jobs.length} جوبة · ${esc(shiftLabel(key))}` : 'مفيش داتا', 'dark')}
          ${kpi('Sortation — فاضل', REM ? fmt(REM.qty) : '—', REM ? `قطعة · Pending ${fmt(REM.pend)} · In progress ${fmt(REM.prog)} · لحظي` : 'اعمل حدّث كله')}
          ${kpi('Staging — اتعمل', fmt(stT.length), `توت · ${fmt(stQ)} قطعة · ${stDs} DS · ${esc(shiftLabel(key))}`, 'dark')}
          ${kpi('Staging — فاضل', st ? st.penTotes : '—', st ? `توت · ${st.penQty} قطعة · ${st.penDs} DS · لحظي` : 'مفيش داتا')}
          ${kpi('QC — اتعمل', QI ? fmt(qcQ) : '—', QI ? `قطعة · ${fmt(qcT.length)} توت · ${esc(shiftLabel(key))}` : 'اعمل حدّث كله', 'dark')}
          ${kpi('Pending Dispatch', DP ? fmt(DP.pallets.reduce((a, r) => a + r[3], 0)) : '—', DP ? `قطعة · ${DP.pallets.length} بالتة · لحظي` : 'اعمل حدّث كله')}
        </div>
        <div class="pdfs"><b>⬇️ PDF:</b>
          <button id="p1">🏆 أبطال السورتيشن</button>
          <button id="p2">📦 أبطال الاستيدج</button>
          <button id="p3">📊 ملخص المدير</button>
          <button class="g" id="p4">CSV الجوبات</button>
          <button class="g" id="up">☁️ ارفع للموقع</button>
          <button class="g" id="cfg">⚙️ ربط الموقع</button>
          <span class="msg" id="msg"></span>
        </div>
        <div class="cols">
          <div class="card"><h2>🏆 إنتاجية السورتيشن <span>${sf ? esc(sf.date) + ' · ' + esc(sf.shiftLabel) : ''}</span></h2>
            <table><tr><th class="n">#</th><th>السورتر</th><th class="n">جوبات</th><th class="n">توتس</th><th class="n">قطع</th><th></th></tr>${sRows}</table></div>
          <div class="card"><h2>📦 إنتاجية الاستيدج <span>${esc(shiftLabel(key))} · Export ${esc((GM_getValue('lastStageTotes', null) || {}).at || '—')}</span></h2>
            <table><tr><th class="n">#</th><th>الاسم</th><th class="n">توتس</th><th class="n">قطع</th><th class="n">DS</th><th></th></tr>${gRows}</table></div>
        </div>
      </main></div>`;
    const $ = (id) => root.getElementById(id);
    const msg = (m) => { $('msg').textContent = m; status(m); };
    $('close').onclick = () => { dashHost.remove(); dashHost = null; };
    $('sh').onchange = () => { shiftSel.value = $('sh').value; GM_setValue('shift', $('sh').value); syncCustomUi(); openDashboard(); };
    if (key === 'custom') {
      const upd = () => { setCustom($('cf').value, $('ct').value); cFrom.value = SHIFTS.custom.from; cTo.value = SHIFTS.custom.to; openDashboard(); };
      $('cf').onchange = upd; $('ct').onchange = upd;
    }
    $('d').onchange = () => GM_setValue('dashDateSel', { date: $('d').value, on: todayStr() });
    $('ref').onclick = () => startRefreshAll($('d').value || todayStr());
    const run = (b, fn) => async () => { b.disabled = true; try { await fn(); } catch (e) { msg('خطأ: ' + e.message); } b.disabled = false; };
    $('p1').onclick = run($('p1'), async () => {
      if (!sf || !sf.jobs.length) return msg('مفيش داتا سورتيشن للوردية دي');
      await downloadPdf(heroesHtml(sf), `Sortation Heroes ${fileDate(sf.date)} ${key}.pdf`); msg('نزل ✔');
    });
    $('p2').onclick = run($('p2'), async () => {
      if (!stT.length) return msg('مفيش داتا استيدج للوردية دي');
      const d = (stT.map((t) => t.at).sort().pop() || '').slice(0, 10);
      await downloadPdf(stagingHtml(stT, shiftLabel(key), 'Staging Export ' + ((GM_getValue('lastStageTotes', null) || {}).at || '')), `Staging Heroes ${d} ${key}.pdf`); msg('نزل ✔');
    });
    $('p3').onclick = run($('p3'), async () => {
      if (!st) return msg('مفيش أرقام استيدج — دوس حدّث كله');
      await downloadPdf(managerHtml(st, sf, stT, shiftLabel(key), REM, DP, qcT, QI), `CAIID01 Shift Summary ${fileDate((sf && (sf.dateIso || sf.date)) || st.date)} ${key}.pdf`); msg('نزل ✔');
    });
    $('p4').onclick = run($('p4'), async () => {
      if (!sf) return msg('مفيش داتا');
      download(`sortation-${fileDate(sf.date)}-${key}.csv`, csvOf(sf)); msg('نزل ✔');
    });
    $('up').onclick = run($('up'), async () => { const ok = await pushData(); msg(ok ? '☁️ اترفع للموقع ✔' : 'الرفع ما نجحش — بص اللوحة السودا'); });
    $('cfg').onclick = () => syncSettings();
  }

  /* ===================== ملخص المدير ===================== */
  function stagingNumbers() {
    const t = (document.querySelector('main') || document.body).innerText.replace(/\n+/g, ' ');
    const rel = t.match(/Pending Release Qty\s+([\d,]+)\s+(\d+)\s*DS\s+([\d,]+)\s*Totes/);
    const pen = t.match(/Pending Staging Qty\s+([\d,]+)\s+(\d+)\s*DS\s+([\d,]+)\s*Totes/);
    const date = (t.match(/Staging Summary\s+(\d{1,2} \w{3} \d{4})/) || [, ''])[1];
    if (!rel || !pen) return null;
    return { date, relQty: rel[1], relDs: rel[2], relTotes: rel[3], penQty: pen[1], penDs: pen[2], penTotes: pen[3], at: new Date().toLocaleString('en-GB') };
  }
  function qcAgg(qcT) {
    const by = {};
    for (const t of (qcT || [])) { const a = (by[t.login] ||= { login: t.login, totes: 0, qty: 0, mis: 0, exc: 0, dmg: 0 }); a.totes++; a.qty += t.qty; a.mis += t.missing; a.exc += t.excess; a.dmg += t.damaged; }
    return Object.values(by).filter((p) => !EXTRA_NAMES[String(p.login || '').slice(0, 8).toUpperCase()]).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.qty - x.qty || y.totes - x.totes);
  }
  // ساعة بساعة في ملخص المدير: قطع السورتيشن (بوقت القفل) وتوتس الاستيدج
  function hourlyBlock(so, stT) {
    const H = (items) => { const by = {}; for (const [hm, v] of items) { const h = String(hm || '').slice(0, 2); if (/^\d\d$/.test(h)) by[h] = (by[h] || 0) + v; } const ks = Object.keys(by).sort(); if (!ks.length) return []; const out = []; for (let h = +ks[0]; h <= +ks[ks.length - 1]; h++) { const k = String(h).padStart(2, '0'); out.push([k, by[k] || 0]); } return out; };
    const chart = (title, unit, pts) => { if (!pts.length) return ''; const mx = Math.max(...pts.map((p) => p[1]), 1), pk = pts.reduce((a, p) => (p[1] > a[1] ? p : a), pts[0]);
      return `<div class="hc"><b>${title}</b><small>peak ${pk[0]}:00 · ${fmt(pk[1])} ${unit}</small><div class="hbars">${pts.map(([h, v]) => `<div><em>${v ? fmt(v) : ''}</em><i class="${h === pk[0] ? 'pk' : ''}" style="height:${(v / mx * 100).toFixed(0)}%"></i><s>${h}</s></div>`).join('')}</div></div>`; };
    const a = chart('Sortation units per hour', 'units', H(((so && so.jobs) || []).map((j) => [j.done, j.units])));
    const b = chart('Staging totes per hour', 'totes', H((stT || []).map((t) => [t.hm || String(t.at || '').slice(11, 16), 1])));
    return a || b ? `<h2>Hour by hour <span>output</span></h2><div class="hb">${a}${b}</div>` : '';
  }
  function managerHtml(st, so, stT, label, rem, disp, qcT, qcInfo) {
    // ملخص المدير — صفحة واحدة: الأرقام + ساعة بساعة + أعلى 5 في كل قسم + الديسباتش في سطر
    const qp = qcAgg(qcT);
    const qcQty = qp.reduce((a, p) => a + p.qty, 0), qcTotes = qp.reduce((a, p) => a + p.totes, 0), qcIss = qp.reduce((a, p) => a + p.mis + p.exc + p.dmg, 0);
    const dby = {};
    for (const r of ((disp && disp.pallets) || [])) { const a = (dby[r[1]] ||= { ds: r[1], p: 0, q: 0 }); a.p++; a.q += +r[3] || 0; }
    const dispRows = Object.values(dby).sort((x, y) => y.q - x.q);
    const dispPallets = dispRows.reduce((a, r) => a + r.p, 0), dispQty = dispRows.reduce((a, r) => a + r.q, 0);
    stT = stT || [];
    const isLead = (login) => !!EXTRA_NAMES[String(login || '').slice(0, 8).toUpperCase()];
    const sp = so ? aggregate(so.jobs).filter((p) => !isLead(p.login)) : [];
    const soT = sp.reduce((a, p) => a + p.units, 0), soTotes = sp.reduce((a, p) => a + p.totes, 0), soJobs = sp.reduce((a, p) => a + p.jobs.length, 0);
    const by = {};
    for (const t of stT) { const a = (by[t.login] ||= { login: t.login, totes: 0, qty: 0 }); a.totes++; a.qty += t.qty; }
    const gp = Object.values(by).filter((p) => !isLead(p.login)).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.totes - x.totes || y.qty - x.qty);
    const stTotes = gp.reduce((a, p) => a + p.totes, 0), stQty = gp.reduce((a, p) => a + p.qty, 0);
    const card = (k, v, d, hero) => `<div class="c ${hero ? 'hero' : ''}"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
    const short = (n) => String(n || '').split(' ').slice(0, 3).join(' ');
    const top5 = (title, list, val, unit, sub) => `<div class="tp"><div class="th">${title}<span>${list.length} people</span></div>
      ${list.slice(0, 5).map((p, i) => `<div class="tr ${i === 0 ? 'f' : ''}"><i>${['🥇', '🥈', '🥉'][i] || i + 1}</i><b>${esc(short(p.name))}</b><em>${fmt(val(p))}</em></div>`).join('') || '<div class="tr"><b>No data</b></div>'}
      ${list.length > 5 ? `<div class="more">+${list.length - 5} more · ${unit}</div>` : `<div class="more">${unit}</div>`}<div class="tsub">${sub}</div></div>`;
    const period = label || (so && so.shiftLabel) || '';
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>CAIID01 Shift Summary ${esc((st && st.date) || '')}</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',Arial,sans-serif;color:#16161A;font-size:9.3pt;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#fff}
.page{width:210mm;height:297mm;overflow:hidden;display:flex;flex-direction:column}
.band{background:#F1E02E;padding:8mm 13mm 6mm;display:flex;justify-content:space-between;align-items:center}
.band h1{font-size:20pt;font-weight:800}.band .s{font-size:9.5pt;font-weight:600;margin-top:1mm}.band img{height:14mm;border-radius:2mm}
.strip{background:#16161A;color:#fff;padding:2mm 13mm;font-size:8pt;display:flex;justify-content:space-between}.strip b{color:#F1E02E}
.body{padding:5mm 13mm 0;flex:1}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:2.5mm}
.c{border-radius:2.5mm;padding:3mm 4mm;background:#F5F5F2;border-top:1.2mm solid #F1E02E}.c.hero{background:#16161A;color:#fff}
.k{font-size:7pt;color:#6E6E76;text-transform:uppercase;letter-spacing:.5px;font-weight:700}.v{font-size:18pt;font-weight:800;margin-top:.8mm}.d{font-size:7.5pt;color:#6E6E76}
.hero .k,.hero .d{color:#B8B8BC}.hero .v{color:#F1E02E}
h2{font-size:11pt;font-weight:800;margin:5.5mm 0 2.5mm;display:flex;align-items:center;gap:2.5mm}
h2 span{background:#F1E02E;font-size:7.3pt;padding:.8mm 2.5mm;border-radius:10mm;font-weight:700}
.hb{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.hc{background:#F5F5F2;border-radius:2.5mm;padding:3mm 4mm}.hc b{font-size:8.5pt}.hc small{color:#6E6E76;font-size:7pt;margin-left:2mm}
.hbars{display:flex;align-items:flex-end;gap:1mm;height:22mm;margin-top:2mm}.hbars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.hbars i{display:block;width:80%;background:#16161A;border-radius:1mm 1mm 0 0;min-height:.5mm}.hbars i.pk{background:#DB3332}.hbars em{font-style:normal;font-size:6pt;color:#444}.hbars s{text-decoration:none;font-size:6pt;color:#888;margin-top:.6mm}
.tops{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
.tp{border:1px solid #E6E6E0;border-radius:2.5mm;overflow:hidden;display:flex;flex-direction:column}.tsub{margin-top:auto}.th{background:#16161A;color:#F1E02E;font-weight:800;font-size:9pt;padding:2mm 3mm;display:flex;justify-content:space-between;align-items:center}.th span{color:#B8B8BC;font-weight:400;font-size:7pt}
.tr{display:flex;align-items:center;gap:2mm;padding:1.6mm 3mm;border-bottom:1px solid #F0F0EA;font-size:8.6pt}.tr i{font-style:normal;width:5mm;text-align:center;color:#6E6E76}.tr b{flex:1;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tr em{font-style:normal;font-weight:800}
.tr.f{background:#FFF8C4}.more{font-size:7pt;color:#6E6E76;padding:1.2mm 3mm;text-align:right}.tsub{background:#F1E02E;font-weight:800;font-size:8pt;padding:1.8mm 3mm}
.disp{display:flex;flex-wrap:wrap;gap:1.5mm}.disp span{background:#F5F5F2;border-radius:10mm;padding:1mm 3mm;font-size:7.8pt}.disp span b{margin-left:1mm}
.foot{margin:0 13mm 6mm;font-size:7pt;color:#9A9AA0;display:flex;justify-content:space-between;border-top:1px solid #E2E2DE;padding-top:2mm}
.printbar{position:fixed;top:10px;right:10px;z-index:5}.printbar button{background:#16161A;color:#F1E02E;border:0;border-radius:8px;padding:10px 16px;font:bold 14px Arial;cursor:pointer}
@media print{.printbar{display:none}}
</style></head><body>
<div class="printbar"><button onclick="print()">Print / Save PDF</button></div>
<div class="page">
<div class="band"><div><h1>Outbound Shift Summary</h1><div class="s">CAIID01 Ambient · ${esc((so && so.date) || (st && st.date) || '')} · ${esc(period)}</div></div><img src="${LOGO}"></div>
<div class="strip"><span>Prepared by <b>${esc(MANAGER_NAME)}</b> · Team Lead</span><span>noon minutes · Outbound</span></div>
<div class="body">
<div class="g">
${card('Sortation · done', fmt(soT), `units · ${fmt(soTotes)} totes · ${soJobs} jobs`, true)}
${card('Staging · done', fmt(stTotes), `totes · ${fmt(stQty)} units`, true)}
${card('QC · done', fmt(qcQty), `units · ${fmt(qcTotes)} totes · ${qcIss} issues`, true)}
${card('Sortation · remaining', rem ? fmt(rem.qty) : '—', rem ? `units · pending ${fmt(rem.pend)} · in progress ${fmt(rem.prog)}` : 'live snapshot')}
${card('Staging · remaining', st ? st.penTotes : '—', st ? `totes · ${st.penQty} units · ${st.penDs} DS` : 'live snapshot')}
${card('Pending dispatch', disp ? fmt(dispQty) : '—', disp ? `units · ${fmt(dispPallets)} pallets · ${dispRows.length} branches` : 'live snapshot')}
</div>
${hourlyBlock(so, stT)}
<h2>Top performers <span>top 5 per process</span></h2>
<div class="tops">
${top5('🏆 Sortation', sp, (p) => p.units, 'units', `Total ${fmt(soT)} units`)}
${top5('📦 Staging', gp, (p) => p.totes, 'totes', `Total ${fmt(stTotes)} totes`)}
${top5('🔍 QC', qp, (p) => p.qty, 'units', `Total ${fmt(qcQty)} units · ${qcIss} issues`)}
</div>
${dispRows.length ? `<h2>Pending dispatch <span>${dispRows.length} branches · ${fmt(dispPallets)} pallets</span></h2>
<div class="disp">${dispRows.slice(0, 18).map((r) => `<span>${esc(DS_NAMES[r.ds] || r.ds)}<b>${r.p}p · ${fmt(r.q)}</b></span>`).join('')}${dispRows.length > 18 ? `<span>+${dispRows.length - 18} more</span>` : ''}</div>` : ''}
</div>
<div class="foot"><span>${esc(period)} · Team lead excluded · Remaining & dispatch are live snapshots</span><span>Generated ${esc(new Date().toLocaleString('en-GB'))}</span></div>
</div></body></html>`;
  }

  function qcHeroesHtml(qcT, label, date) {
    const people = qcAgg(qcT);
    const Q = people.reduce((a, p) => a + p.qty, 0), TO = people.reduce((a, p) => a + p.totes, 0);
    const iss = (p) => p.mis + p.exc + p.dmg, ISS = people.reduce((a, p) => a + iss(p), 0);
    const top = people[0] ? people[0].qty : 1;
    const short = (n) => String(n || '').split(' ').slice(0, 2).join(' ');
    const mostTotes = [...people].sort((a, b) => b.totes - a.totes)[0];
    const sharp = [...people].sort((a, b) => iss(b) - iss(a))[0];
    const at = new Date().toLocaleString('en-GB');
    const medals = ['🥇', '🥈', '🥉'], titles = ['QC champion', '2nd place', '3rd place'];
    const pod = (i) => { const p = people[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div><div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.qty)}</div><div class="pu">units · ${p.totes} totes</div><div class="step"><span dir="ltr">#${i + 1}</span></div></div>`; };
    const rows = people.map((p, i) => `<div class="row ${i === 0 ? 'first' : ''}"><div class="rk" dir="ltr">${i + 1}</div>
      <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div><div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${p.totes} totes${iss(p) ? ` · <b style="color:#DB3332">caught ${iss(p)}</b> (missing ${p.mis} · excess ${p.exc} · damaged ${p.dmg})` : ''}</div></div>
      <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.qty / top * 100).toFixed(1)}%"></div></div><div class="share">${(p.qty / (Q || 1) * 100).toFixed(0)}% of QC work</div></div>
      <div class="qty" dir="ltr">${fmt(p.qty)}</div></div>`).join('');
    return `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>QC Heroes ${esc(date)}</title><style>${HEROES_CSS}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ Print / Save PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}"><div class="date"><span class="pill">CAIID01 · ${esc(label)}</span><br><span dir="ltr">${esc(date)}</span></div></div>
    <h1>QC <span class="hl">Heroes</span> 🔍</h1><div class="sub">Every tote checked = every order right</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">Units checked</div><div class="kv">${fmt(Q)}</div></div>
    <div class="kpi"><div class="kl">Totes checked</div><div class="kv">${fmt(TO)}</div></div>
    <div class="kpi"><div class="kl">Issues caught</div><div class="kv">${ISS}</div></div>
    <div class="kpi"><div class="kl">Heroes on the line</div><div class="kv">${people.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ Shift highlights</div>
  <div class="hls">
    <div class="hl1"><div class="hk">Most totes checked</div><div class="hv">${mostTotes ? mostTotes.totes : 0}</div><div class="hn" dir="ltr">${mostTotes ? esc(short(mostTotes.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">Sharpest eye (issues caught)</div><div class="hv">${sharp ? iss(sharp) : 0}</div><div class="hn" dir="ltr">${sharp && iss(sharp) ? esc(short(sharp.name)) : '—'}</div></div>
    <div class="hl1 star"><div class="hk">Avg units per tote</div><div class="hv">${TO ? (Q / TO).toFixed(1) : 0}</div><div class="hn">${fmt(TO)} totes</div></div>
  </div>
  <div class="cta"><div class="em">🎯</div><div><div class="t1">A missing item caught at QC = a happy customer</div><div class="t2">Thank you, team 💪 Who makes the podium next shift?</div></div></div>
  <div class="foot"><span>Page 1 — full ranking on the next page</span><span dir="ltr">Generated ${esc(at)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🔍 Full QC ranking</div><div class="h2s">Completed totes in Tote QC Details · ${esc(label)}</div></div></div>
  <div class="board">${rows || '<div class="row"><div class="who">No QC data</div></div>'}</div>
  <div class="foot" style="margin-top:auto"><span>Source: Minutes Central (Tote QC) + CAIID01 Attendance sheet</span><span dir="ltr">Generated ${esc(at)}</span></div>
</div></body></html>`;
  }



  /* ===================== الأزرار حسب الصفحة ===================== */
  // الموقع SPA: بنراقب تغيّر الصفحة ونغيّر الأزرار
  let lastPath = '';
  function renderButtons() {
    const path = location.pathname;
    if (path === lastPath) return;
    lastPath = path;
    panel.querySelector('#nm-btns').innerHTML = ''; panel.querySelector('#nm-more-btns').innerHTML = '';
    const onSort = path.includes('/outbound/sorting'), onStage = path.includes('/outbound/staging'), onDisp = path.includes('/outbound/dispatch') || path.includes('/outbound/qc');
    panel.style.display = '';
    // زرار واحد: بيسحب كل حاجة في الخلفية من غير ما يتنقل بين الصفحات ومن غير ما يفتح حاجة
    BTN_TARGET = '#nm-btns';
    addBtn('🔄 حدّث الأرقام', async () => backgroundRefresh(todayStr()), true);
    BTN_TARGET = '#nm-more-btns';
    addBtn('📊 افتح الداش بورد هنا', async () => openDashboard());
    if (onSort) {
      addBtn('🏆 أبطال السورتيشن (حسب الفلتر)', async () => {
        const res = forShift(await scanSorting());
        if (!res.jobs.length) return status('مفيش جوبات في الوردية دي — غيّر الوردية من القايمة');
        status(`الوردية: ${res.jobs.length} جوبة — ${fmt(res.jobs.reduce((a, j) => a + j.units, 0))} قطعة`);
        await downloadPdf(heroesHtml(res), `Sortation Heroes ${fileDate(res.date)} ${shiftSel.value}.pdf`);
      }, true);
      addBtn('⬇️ نزّل آخر تقرير PDF تاني', async () => {
        const res = GM_getValue('lastSort', null);
        if (!res) return status('لسه معملتش سحبة');
        const r = forShift(res);
        await downloadPdf(heroesHtml(r), `Sortation Heroes ${fileDate(r.date)} ${shiftSel.value}.pdf`);
      });
      addBtn('👁️ اعرض آخر تقرير', async () => {
        const res = GM_getValue('lastSort', null);
        if (!res) return status('لسه معملتش سحبة');
        openHtml(heroesHtml(forShift(res)));
      });
      addBtn('⬇️ نزّل الجوبات CSV', async () => {
        const res = GM_getValue('lastSort', null);
        if (!res) return status('لسه معملتش سحبة');
        download(`sortation-${(res.date || 'report').replace(/\s+/g, '-')}-${shiftSel.value}.csv`, csvOf(forShift(res)));
      });
    }
    if (onStage) {
      addBtn('📊 ملخص المدير (صفحة واحدة)', async () => {
        const st = stagingNumbers();
        if (!st) return status('مش لاقي أرقام Pending Release / Pending Staging');
        const raw = GM_getValue('lastSort', null);
        const so = raw ? forShift(raw) : null;
        if (!so) status('⚠ مفيش سحبة سورتيشن محفوظة — افتح صفحة Sorting واعمل السحبة الأول');
        const k2 = shiftSel.value, d2 = (so && so.dateIso) || '';
        const stT2 = stageTotes().filter((t) => (!d2 || (t.at || '').slice(0, 10) === d2) && inShift(t.hm, k2));
        const c2 = (raw && raw.cards) || {};
        const rem2 = c2.pending ? { pend: toNum(c2.pending[0]), prog: toNum((c2.inprog || ['0'])[0]), qty: toNum(c2.pending[0]) + toNum((c2.inprog || ['0'])[0]) } : null;
        await downloadPdf(managerHtml(st, so, stT2, shiftLabel(k2), rem2, GM_getValue('lastDispatch', null), qcTotes().filter((t) => (!d2 || (t.at || '').slice(0, 10) === d2) && inShift(t.hm, k2)), GM_getValue('lastQc', null)), `CAIID01 Shift Summary ${fileDate(d2 || st.date)} ${k2}.pdf`);
      }, true);
      addBtn('📦 أبطال الاستيدج (اختار ملف Export)', async () => {
        status('دوس Export في الصفحة الأول، وبعدين اختار الملف اللي نزل');
        const f = await pickFile();
        if (!f) return status('ما اخترتش ملف');
        const all = parseStagingCsv(await f.text());
        const key = shiftSel.value;
        const totes = all.filter((t) => inShift(t.hm, key));
        if (!totes.length) return status(`الملف فيه ${all.length} توت بس مفيش ولا واحد في الوردية دي — غيّر الوردية`);
        status(`${totes.length} توت من ${all.length} في الوردية`);
        const d = (totes.map((t) => t.at).sort().pop() || '').slice(0, 10);
        await downloadPdf(stagingHtml(totes, shiftLabel(key), f.name), `Staging Heroes ${d} ${key}.pdf`);
      });
    }
    addBtn('🔄 حدّث الأسامي من الشيت', refreshNames);
    BTN_TARGET = '#nm-btns';
  }
  /* ===================== تحديث تلقائي كل 20 دقيقة ===================== */
  const AUTO_STEPS = [0, 5, 10, 20]; // كل دوسة: مقفول ← 5 ← 10 ← 20 ← مقفول
  const autoMin = () => (GM_getValue('autoRefresh', false) ? GM_getValue('autoMin', 20) : 0);
  const autoOn = () => autoMin() > 0;
  function autoLabel() {
    if (!autoOn()) return '⏱️ تحديث تلقائي: مقفول (دوس لتشغيله)';
    const next = GM_getValue('autoLastAt', 0) + autoMin() * 60000;
    const m = Math.max(0, Math.ceil((next - Date.now()) / 60000));
    return `⏱️ تلقائي كل ${autoMin()} د — الجاي بعد ${m} د`;
  }
  function autoTick() {
    const b = panel.querySelector('#nm-auto');
    if (b) b.textContent = autoOn() ? autoLabel().replace(/^⏱️ /, '') : '';
    panel.querySelectorAll('#nm-seg button').forEach((x) => x.classList.toggle('on', +x.dataset.m === autoMin()));
    if (!autoOn() || GM_getValue('job', null) || BG_BUSY) return;
    if (Date.now() - GM_getValue('autoLastAt', 0) < autoMin() * 60000) return;
    GM_setValue('autoLastAt', Date.now());
    backgroundRefresh(todayStr(), true);
  }
  function addAutoBtn() {
    const seg = panel.querySelector('#nm-seg');
    if (seg.childElementCount) return;
    for (const m of AUTO_STEPS) {
      const b = document.createElement('button');
      b.textContent = m ? m + 'د' : 'مقفول'; b.dataset.m = m;
      b.onclick = () => {
        const cur = autoMin();
        GM_setValue('autoRefresh', m > 0); if (m) GM_setValue('autoMin', m);
        if (m && !cur) GM_setValue('autoLastAt', 0); // أول ما يشتغل: يحدّث على طول
        status(m ? `⏱️ هيحدّث لوحده كل ${m} دقايق — سيب التابة مفتوحة` : '⏱️ التحديث التلقائي اتقفل');
        autoTick();
      };
      seg.appendChild(b);
    }
    autoTick();
  }
  renderButtons();
  setInterval(() => { renderButtons(); addAutoBtn(); }, 1000);
  setInterval(autoTick, 15000);
  continueJob();
  status('جاهز ✔');
})();
