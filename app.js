/* CAIID01 Dashboard — site (GitHub Pages)
   No data is stored here; the site reads the DASH BOARD STAGE sheet. */
(function () {
  'use strict';
  const EXTRA_NAMES = {}; // بيتملى من الشيت (عمود Lead)
  const MANAGER_NAME = 'Ibrahim Afify';
  const SHIFTS = {
    all:     { label: 'All day', from: '00:00', to: '23:59' },
    night:   { label: 'Night shift (1am–9am)', from: '01:00', to: '08:59' },
    morning: { label: 'Morning shift (9am–5pm)', from: '09:00', to: '16:59' },
    evening: { label: 'Evening shift (5pm–1am)', from: '17:00', to: '00:59' },
    custom:  { label: '⏱️ Custom time', from: '00:00', to: '23:59' },
  };
  try { SHIFTS.custom.from = localStorage.getItem('dash_cf') || '00:00'; SHIFTS.custom.to = localStorage.getItem('dash_ct') || '23:59'; } catch (e) {}
  // أوفر تايم: ساعات زيادة بتتضاف لآخر الوردية (Night / Morning / Evening) — بتفضل محفوظة لحد ما تغيّرها
  const otH = () => { try { return Math.max(0, Math.min(6, +localStorage.getItem('dash_ot') || 0)); } catch (e) { return 0; } };
  const OT_KEYS = { night: 1, morning: 1, evening: 1 };
  const shiftTo = (k) => { const sh = SHIFTS[k] || SHIFTS.all; if (!OT_KEYS[k] || !otH()) return sh.to; const [h, m] = sh.to.split(':').map(Number); return `${String((h + otH()) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
  const shiftLabel = (k) => k === 'custom' ? `${SHIFTS.custom.from} – ${SHIFTS.custom.to}` : SHIFTS[k].label + (OT_KEYS[k] && otH() ? ` + ${otH()}h OT (to ${shiftTo(k)})` : '');
  const DS_NAMES = {
    CAIDS09: 'Fifth Settlement - 1st District', CAIDS10: 'First Settlement - El Banafseg', CAIDS11: 'New Cairo - One Golden SQ',
    CAIDS12: 'Sheikh Zayed', CAIDS13: 'Nasr City - 9th District', CAIDS14: 'Dokki', CAIDS15: '6th of October', CAIDS16: 'Haram',
    CAIDS17: 'Hadayek Al Ahram 2', CAIDS18: 'Mokkatam 2', CAIDS19: 'Sherouk', CAIDS20: 'Zahra Madi', CAIDS21: 'Maadi 2',
    CAIDS22: 'Sheraton', CAIDS23: 'Heliopolis 2', CAIDS24: 'Nasr City 2', CAIDS25: 'New Giza', CAIDS26: 'New Cairo - South Investors',
    CAIDS27: 'Al Rehab', CAIDS28: 'Sheikh Zayed - 16th District (Beverly Hills)', CAIDS29: 'El Sahel (Shobra)', CAIDS30: 'Helwan',
    CAIDS32: 'Al Zaitoun', CAIDS33: 'Al Fardoos City', CAIDS34: 'Zahraa New', CAIDS36: 'Obour', ALYDS04: 'Smouha',
  };
  const LOGO = 'data:image/png;base64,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';
  let NAMES = {};
  const nameFor = (login) => NAMES[login] || { id: login, name: login, found: false };
  const status = (m) => { const e = document.getElementById('msg'); if (e) e.textContent = m; };
  function inShift(hhmm, key) {
    const sh = SHIFTS[key] || SHIFTS.all, to = shiftTo(key);
    if (!hhmm) return key === 'all';
    return sh.from <= to ? hhmm >= sh.from && hhmm <= to : hhmm >= sh.from || hhmm <= to;
  }
  function forShift(res, key) {
    return { ...res, shiftKey: key, shiftLabel: shiftLabel(key), jobs: res.jobs.filter((j) => inShift(j.created, key)) };
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const fmt = (n) => Math.round(n).toLocaleString('en-US');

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

  function aggregate(jobs) {
    const by = {};
    for (const j of jobs) {
      if (!j.login) continue;
      const a = (by[j.login] ||= { login: j.login, units: 0, jobs: [], totes: 0, pallets: 0, missing: 0 });
      a.units += j.units; a.totes += j.totes; a.pallets += j.pallets; a.missing += j.missing; a.jobs.push(j);
    }
    return Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.units - x.units);
  }

  const HEROES_CSS = `
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Tahoma,'Segoe UI',Arial,sans-serif;color:#0B0B0F;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.num,.pq,.qty,.rk,.kv,.step span,.hv{font-family:Impact,'Arial Black',sans-serif;font-weight:400}
.page{width:210mm;min-height:297mm;position:relative;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
.page:last-child{page-break-after:auto}
.hero{background:#F1E02E;padding:8mm 12mm 15mm;position:relative}
.top{display:flex;justify-content:space-between;align-items:center}
.logo{height:19mm;border-radius:2mm}
.date{text-align:right;font-size:10pt;font-weight:bold;line-height:1.7}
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
.who{width:100mm;flex:none}.nm{font-size:9.5pt;font-weight:bold;text-align:left;white-space:nowrap}
.meta{font-size:7.5pt;color:#666;margin-top:.5mm}
.chips{margin-top:1mm;display:flex;flex-wrap:wrap;gap:1.2mm}
.chip{font-size:6.5pt;background:#fff;border:.3mm solid #ddd;border-radius:5mm;padding:.3mm 2mm;color:#333}
.barcol{flex:1}.bar{height:5mm;background:#E4E4DF;border-radius:3mm;overflow:hidden}
.fill{height:100%;background:linear-gradient(270deg,#F1E02E,#F7C600);border-radius:3mm}
.row.first .fill{background:linear-gradient(270deg,#DB3332,#F0653B)}
.share{font-size:7.5pt;color:#666;margin-top:1mm;font-weight:bold}
.qty{width:24mm;text-align:right;font-size:21pt;flex:none}
.printbar{position:fixed;top:10px;right:10px;z-index:9}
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
    const medals = ['🥇', '🥈', '🥉'], titles = ['Shift champion', '2nd place', '3rd place'];
    const pod = (i) => {
      const p = people[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div>
        <div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.units)}</div><div class="pu">units · ${p.jobs.length} jobs · ${p.totes} totes</div>
        <div class="step"><span dir="ltr">#${i + 1}</span></div></div>`;
    };
    const rows = people.map((p, i) => `
      <div class="row ${i === 0 ? 'first' : ''}">
        <div class="rk" dir="ltr">${i + 1}</div>
        <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div>
          <div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${p.jobs.length} jobs · ${p.totes} totes${p.missing ? ` · <b style="color:#DB3332">missing ${p.missing}</b>` : ''}</div>
          <div class="chips">${p.jobs.sort((a, b) => a.created.localeCompare(b.created)).map((j) => `<span class="chip" dir="ltr"><b>${fmt(j.units)}</b> · ${j.created}→${j.done}</span>`).join('')}</div></div>
        <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.units / top * 100).toFixed(1)}%"></div></div>
          <div class="share">${(p.units / (T || 1) * 100).toFixed(0)}% of shift work</div></div>
        <div class="qty" dir="ltr">${fmt(p.units)}</div>
      </div>`).join('');
    const unver = res.jobs.filter((j) => j.unverified).length;
    return `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Sortation Heroes ${esc(res.date)}</title><style>${HEROES_CSS}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ Print / Save PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}">
    <div class="date"><span class="pill">CAIID01 · ${esc(res.shiftLabel || 'Sortation')}</span><br><span dir="ltr">${esc(res.date)}</span></div></div>
    <h1>Sortation <span class="hl">Heroes</span> 🔥</h1>
    <div class="sub">Who smashed it? Sortation results — last job closed at ${lastDone}</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">Units sorted</div><div class="kv">${fmt(T)}</div></div>
    <div class="kpi"><div class="kl">Jobs closed</div><div class="kv">${JOBS}</div></div>
    <div class="kpi"><div class="kl">Totes</div><div class="kv">${fmt(TOTES)}</div></div>
    <div class="kpi"><div class="kl">Heroes on the line</div><div class="kv">${people.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ Shift highlights</div>
  <div class="hls">
    <div class="hl1"><div class="hk">Most jobs closed</div><div class="hv">${mostJobs ? mostJobs.jobs.length : 0}</div><div class="hn" dir="ltr">${mostJobs ? esc(short(mostJobs.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">Biggest job of the shift</div><div class="hv">${bigJob ? fmt(bigJob.units) : 0}</div><div class="hn" dir="ltr">${esc(short(bigName))}</div></div>
    <div class="hl1 star"><div class="hk">Jobs with no missing</div><div class="hv" dir="ltr">${clean}/${res.jobs.length}</div><div class="hn">${MISS ? 'Missing ' + MISS + ' units' : 'Zero missing 👌'}</div></div>
  </div>
  <div class="cta"><div class="em">🚀</div><div><div class="t1">Every unit sorted right = an order delivered in minutes</div>
    <div class="t2">Thank you, team 💪 Next shift we beat this number — who makes the podium?</div></div></div>
  <div class="foot"><span>Page 1 — full ranking on the next page</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🏆 Full ranking</div>
    <div class="h2s">Units counted from each job's Picking Container${unver ? ` — ⚠ ${unver} jobs not verified from the container` : ''}</div></div></div>
  <div class="board">${rows}</div>
  <div class="foot" style="margin-top:auto"><span>Source: Minutes Central (Sorting · Picking Container) + CAIID01 Attendance sheet</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
</div></body></html>`;
  }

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
    const medals = ['🥇', '🥈', '🥉'], titles = ['Shift champion', '2nd place', '3rd place'];
    const pod = (i) => {
      const p = people[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div>
        <div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.units)}</div><div class="pu">units · ${p.jobs.length} jobs · ${p.totes} totes</div>
        <div class="step"><span dir="ltr">#${i + 1}</span></div></div>`;
    };
    const rows = people.map((p, i) => `
      <div class="row ${i === 0 ? 'first' : ''}">
        <div class="rk" dir="ltr">${i + 1}</div>
        <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div>
          <div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${p.jobs.length} jobs · ${p.totes} totes${p.missing ? ` · <b style="color:#DB3332">missing ${p.missing}</b>` : ''}</div>
          <div class="chips">${p.jobs.sort((a, b) => a.created.localeCompare(b.created)).map((j) => `<span class="chip" dir="ltr"><b>${fmt(j.units)}</b> · ${j.created}→${j.done}</span>`).join('')}</div></div>
        <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.units / top * 100).toFixed(1)}%"></div></div>
          <div class="share">${(p.units / (T || 1) * 100).toFixed(0)}% of shift work</div></div>
        <div class="qty" dir="ltr">${fmt(p.units)}</div>
      </div>`).join('');
    const unver = res.jobs.filter((j) => j.unverified).length;
    return `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Sortation Heroes ${esc(res.date)}</title><style>${HEROES_CSS}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ Print / Save PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}">
    <div class="date"><span class="pill">CAIID01 · ${esc(res.shiftLabel || 'Sortation')}</span><br><span dir="ltr">${esc(res.date)}</span></div></div>
    <h1>Sortation <span class="hl">Heroes</span> 🔥</h1>
    <div class="sub">Who smashed it? Sortation results — last job closed at ${lastDone}</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">Units sorted</div><div class="kv">${fmt(T)}</div></div>
    <div class="kpi"><div class="kl">Jobs closed</div><div class="kv">${JOBS}</div></div>
    <div class="kpi"><div class="kl">Totes</div><div class="kv">${fmt(TOTES)}</div></div>
    <div class="kpi"><div class="kl">Heroes on the line</div><div class="kv">${people.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ Shift highlights</div>
  <div class="hls">
    <div class="hl1"><div class="hk">Most jobs closed</div><div class="hv">${mostJobs ? mostJobs.jobs.length : 0}</div><div class="hn" dir="ltr">${mostJobs ? esc(short(mostJobs.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">Biggest job of the shift</div><div class="hv">${bigJob ? fmt(bigJob.units) : 0}</div><div class="hn" dir="ltr">${esc(short(bigName))}</div></div>
    <div class="hl1 star"><div class="hk">Jobs with no missing</div><div class="hv" dir="ltr">${clean}/${res.jobs.length}</div><div class="hn">${MISS ? 'Missing ' + MISS + ' units' : 'Zero missing 👌'}</div></div>
  </div>
  <div class="cta"><div class="em">🚀</div><div><div class="t1">Every unit sorted right = an order delivered in minutes</div>
    <div class="t2">Thank you, team 💪 Next shift we beat this number — who makes the podium?</div></div></div>
  <div class="foot"><span>Page 1 — full ranking on the next page</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🏆 Full ranking</div>
    <div class="h2s">Units counted from each job's Picking Container${unver ? ` — ⚠ ${unver} jobs not verified from the container` : ''}</div></div></div>
  <div class="board">${rows}</div>
  <div class="foot" style="margin-top:auto"><span>Source: Minutes Central (Sorting · Picking Container) + CAIID01 Attendance sheet</span><span dir="ltr">Generated ${esc(res.at)}</span></div>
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
    if (!w) { status('The browser blocked the window — allow pop-ups for this site'); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }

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
      status(`Building PDF... page ${i + 1} of ${pages.length}`);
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
    if (!JsPDF) { status('PDF library did not load — opening the report to print instead'); openHtml(html); return; }
    status('Building PDF...');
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
      status(`Downloaded ✔ ${filename}`);
    } catch (e) {
      console.error(e);
      status('Could not build PDF (' + e.message + ') — opening the report to print instead');
      openHtml(html);
    }
  }

  const fileDate = (d) => (d || new Date().toDateString()).replace(/\s+/g, '-');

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
    const medals = ['🥇', '🥈', '🥉'], titles = ['Staging champion', '2nd place', '3rd place'];
    const pod = (i) => {
      const p = crew[i]; if (!p) return '<div class="pod"></div>';
      return `<div class="pod pod${i + 1}"><div class="medal">${medals[i]}</div><div class="pt">${titles[i]}</div>
        <div class="pn" dir="ltr">${esc(short(p.name))}</div><div class="pid" dir="ltr">${esc(p.id)}</div>
        <div class="pq" dir="ltr">${fmt(p.totes)}</div><div class="pu">totes · ${fmt(p.qty)} units · ${p.ds.size} DS</div>
        <div class="step"><span dir="ltr">#${i + 1}</span></div></div>`;
    };
    const rows = crew.map((p, i) => `
      <div class="row ${i === 0 ? 'first' : ''}">
        <div class="rk" dir="ltr">${i + 1}</div>
        <div class="who"><div class="nm" dir="ltr">${esc(p.name)}</div>
          <div class="meta"><span dir="ltr">${esc(p.id)}</span> · ${fmt(p.qty)} units · ${p.ds.size} dark stores · ${p.first.slice(11, 16)} – ${p.last.slice(11, 16)}</div></div>
        <div class="barcol"><div class="bar"><div class="fill" style="width:${(p.totes / top * 100).toFixed(1)}%"></div></div>
          <div class="share">${(p.totes / (TT || 1) * 100).toFixed(0)}% of shift totes</div></div>
        <div class="qty" dir="ltr">${fmt(p.totes)}</div>
      </div>`).join('');
    const maxH = Math.max(1, ...Object.values(hours));
    const hourBars = Object.keys(hours).sort((a, b) => ((+a + 12) % 24) - ((+b + 12) % 24)).map((h) =>
      `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">
        <div style="font-size:8pt;font-weight:bold">${hours[h]}</div>
        <div style="width:60%;height:${(hours[h] / maxH * 100).toFixed(0)}%;background:${h === peak[0] ? '#DB3332' : '#0B0B0F'};border-radius:2mm 2mm 0 0"></div>
        <div style="font-size:7.5pt;color:#666;margin-top:1mm" dir="ltr">${h}:00</div></div>`).join('');
    return `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Staging Heroes ${esc(date)}</title><style>${HEROES_CSS}
.who{width:110mm}</style></head><body>
<div class="printbar"><button onclick="print()">🖨️ Print / Save PDF</button></div>
<div class="page">
  <div class="hero"><div class="top"><img class="logo" src="${LOGO}">
    <div class="date"><span class="pill">CAIID01 · ${esc(label)}</span><br><span dir="ltr">${esc(date)}</span></div></div>
    <h1>Staging <span class="hl">Heroes</span> 💪</h1>
    <div class="sub">Who carried the shift? Totes staged per person</div></div>
  <div class="kpis">
    <div class="kpi red"><div class="kl">Totes staged</div><div class="kv">${fmt(TT)}</div></div>
    <div class="kpi"><div class="kl">Units</div><div class="kv">${fmt(TQ)}</div></div>
    <div class="kpi"><div class="kl">Dark stores</div><div class="kv">${DS}</div></div>
    <div class="kpi"><div class="kl">Heroes on the line</div><div class="kv">${crew.length}</div></div>
  </div>
  <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><div class="base"></div>
  <div class="sec">⚡ Shift highlights</div>
  <div class="hls">
    <div class="hl1"><div class="hk">Most units</div><div class="hv" dir="ltr">${mostQty ? fmt(mostQty.qty) : 0}</div><div class="hn" dir="ltr">${mostQty ? esc(short(mostQty.name)) : ''}</div></div>
    <div class="hl1"><div class="hk">Most dark stores covered</div><div class="hv">${mostDs ? mostDs.ds.size : 0}</div><div class="hn" dir="ltr">${mostDs ? esc(short(mostDs.name)) : ''}</div></div>
    <div class="hl1 star"><div class="hk">Peak hour</div><div class="hv" dir="ltr">${peak[0]}:00</div><div class="hn">${peak[1]} totes in one hour 🔥</div></div>
  </div>
  <div class="sec">⏱️ Totes per hour</div>
  <div style="display:flex;gap:2mm;height:30mm;margin:0 12mm;border-bottom:.6mm solid #0B0B0F;align-items:flex-end">${hourBars}</div>
  <div class="cta"><div class="em">🚀</div><div><div class="t1">Every tote in the right place = an order out on time</div>
    <div class="t2">Thank you, staging team 💪 Next shift we beat this number — who makes the podium?</div></div></div>
  <div class="foot"><span>Page 1 — full ranking on the next page</span><span dir="ltr">${esc(fileName)}</span></div>
</div>
<div class="page">
  <div class="hero2"><img src="${LOGO}" style="height:15mm;border-radius:2mm"><div><div class="h2t">🏆 Staging ranking</div>
    <div class="h2s">Ranked by totes — from the Staging page export (totes on staging at read time)</div></div></div>
  <div class="board">${rows}</div>
  <div class="foot" style="margin-top:auto"><span>Source: Minutes Central (Outbound › Staging · Export) + CAIID01 Attendance sheet</span><span dir="ltr">Generated ${esc(new Date().toLocaleString('en-GB'))}</span></div>
</div></body></html>`;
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

  /* ===================== الموقع ===================== */
  const CFG = window.DASH_CONFIG || {};
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  let DATA = null;
  const $ = (id) => document.getElementById(id);

  const sheetIdOf = (s) => { const m = String(s || '').match(/\/d\/([a-zA-Z0-9_-]{20,})/); return m ? m[1] : String(s || '').trim(); };
  function showLogin(err) {
    $('app').innerHTML = `<div class="login"><img src="${LOGO}"><h1>Warehouse Operations Dashboard</h1>
      <p>Paste the DASH BOARD STAGE sheet link (once per device)</p>
      <input id="sheet" placeholder="https://docs.google.com/spreadsheets/d/..." value="${esc(LS('dash_sheet') || CFG.SHEET || '')}">
      <button id="go">Open</button><div class="err">${esc(err || '')}</div></div>`;
    $('go').onclick = () => { LS('dash_sheet', sheetIdOf($('sheet').value)); load(); };
  }
  async function tab(id, name) {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}&t=${Date.now()}`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text();
    if (/<html/i.test(t.slice(0, 300))) throw new Error('The sheet is not readable — share it as "Anyone with the link"');
    const rows = parseCsv(t.trim()).filter((x) => x.some((c) => c !== ''));
    const head = rows.shift() || [];
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || '').trim()])));
  }
  const num = (s) => +(String(s || '0').replace(/[^\d.-]/g, '') || 0);
  // الشيت بيشيل الصفر من الساعة (9:15 بدل 09:15) — بنرجّعها
  const normAt = (s) => { const m = String(s || '').match(/(\d{4}-\d{2}-\d{2})[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?/); return m ? `${m[1]} ${m[2].padStart(2, '0')}:${m[3]}:${m[4] || '00'}` : String(s || ''); };

  async function load(silent, force) {
    const id = sheetIdOf(CFG.SHEET) || LS('dash_sheet');
    if (!id) return silent ? null : showLogin();
    if (!silent) $('app').innerHTML = '<div class="loading">Loading data from the sheet...</div>';
    try {
      const [sum, jobs, totes, disp, qc, sopen, roster, rels, picks, mrg, xd, xo, spd] = await Promise.all([tab(id, 'Summary'), tab(id, 'Sort_Jobs'), tab(id, 'Staging_Totes'), tab(id, 'Dispatch_Pallets').catch(() => []), tab(id, 'QC_Totes').catch(() => []), tab(id, 'Sort_Open').catch(() => []), tab(id, 'Roster').catch(() => []), tab(id, 'Pallet_Releases').catch(() => []), tab(id, 'Picking_Jobs').catch(() => []), tab(id, 'Merges').catch(() => []), tab(id, 'CrossDock').catch(() => []), tab(id, 'CrossDock_Open').catch(() => []), tab(id, 'Sort_Pending').catch(() => [])]);
      const S = Object.fromEntries(sum.map((r) => [r.Key, r.Value]));
      // التحديث التلقائي: لو الشيت ما اتغيرش، أو انت بتكتب في البحث، ما نعيدش رسم الصفحة
      if (silent && DATA && S.updatedAt === DATA.updatedAt) return;
      if (silent && !force && document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      const byDate = {};
      for (const r of jobs) {
        if (!r['Sorting ID']) continue;
        (byDate[r.Date] ||= []).push({
          id: r['Sorting ID'], login: r['Sorter Login'], pid: r['Sorter ID'], name: r['Sorter Name'], lead: r.Lead === 'Y',
          created: r.Created, started: r.Started || '', done: r.Completed, units: num(r.Units), shown: num(r['Shown Total Qty']), missing: num(r.Missing),
          totes: num(r['Dest Totes']), pallets: num(r['Dest Pallets']), cont: r['Picking Container'], unverified: false, dt: String(r['Dest Tote IDs'] || '').split(/\s+/).filter(Boolean),
        });
      }
      const dates = Object.keys(byDate).sort().reverse();
      let sel = LS('dash_date');
      if (!sel || !byDate[sel]) sel = dates[0] || '';
      DATA = {
        updatedAt: S.updatedAt, dates, byDate,
        dispatch: disp.length ? { at: disp[0]['Read At'], pallets: disp.filter((r) => r['Pallet ID']).map((r) => [r['Pallet ID'], r['DS Code'], r.Branch, num(r.Qty), num(r.Totes), r['Released At'], r['Aging (h)'], r['Current Loc']]) } : null,
        qc: qc.filter((r) => r.Login).map((r) => ({ login: r.Login, name: r.Name, pid: r['Staff ID'], lead: r.Lead === 'Y', date: r.Date, qty: num(r.Qty), at: normAt(r['Started At']), job: r['QC Job'] || '', tote: r['Source Tote'] || '', status: r.Status || '', missing: num(r.Missing), excess: num(r.Excess), damaged: num(r.Damaged) })).map((r) => ({ ...r, hm: r.at.slice(11, 16) })),
        open: sopen.filter((r) => /^SJ/.test(r['Sorting ID'] || '')).map((r) => ({ id: r['Sorting ID'], login: r.Login, name: r.Name, pid: r['Staff ID'], lead: r.Lead === 'Y', createdAt: normAt(r['Created At']), startedAt: normAt(r['Started At']), total: num(r['Total Qty']), sorted: num(r['Sorted Qty']), pending: num(r['Pending Qty']), readAt: r['Read At'] })),
        rosterAll: roster.filter((r) => /^[A-Za-z]{3}\d{5}/.test(r['Employee ID'] || '')).map((r) => ({ id: r['Employee ID'], name: r.Name, team: r.Team || '', sub: r['Sub-Team'] || '', shift: r.Shift || '', active: r.Status || '', today: (r.Today || '').toUpperCase(), date: r.Date, readAt: r['Read At'] })),
        releases: rels.filter((r) => /^FPIC|^\w{6,}$/.test(r['Pallet ID'] || '') && r.Login).map((r) => ({ pallet: r['Pallet ID'], login: r.Login, name: r.Name, pid: r['Staff ID'], at: normAt(r['Released At']), ds: r['DS Code'], branch: r.Branch, qty: num(r.Qty), totes: num(r.Totes) })),
        merges: mrg.filter((r) => r.Login && r['Merged At']).map((r) => ({ type: r.Type, wh: r.Warehouse, at: normAt(r['Merged At']), login: r.Login, st: r['Source Tote'], ss: r['Source Status'], dt: r['Dest Tote'], ds: r['Dest Status'], pb: r.Barcode, q: num(r.Qty) })),
        mergeRun: (mrg[0] || {})['PACE Run'] || '',
        xopen: xo.filter((r) => r.Job && r.Status && r.Created).map((r) => ({ id: r.Job, status: r.Status, login: r.Login, cr: normAt(r.Created), st: normAt(r.Started || ''), lines: num(r.Lines), left: num(r['Not Put Away']), put: num(r['Put Away']), skip: num(r.Skipped), cont: r.Container, asn: r.ASN, pb: r.Barcode, stores: num(r.Stores) })),
        xopenAt: (xo[0] || {})['Read At'] || '',
        sortPend: spd.filter((r) => r.Job && r['Picking Container']).map((r) => ({ id: r.Job, wh: r.Warehouse, cont: r['Picking Container'], pj: r['Picking Job'], type: r['Picking Type'], zone: r.Zone, cr: normAt(r.Created), total: num(r['Total Qty']), qty: num(r['Pending Qty']), skus: num(r.SKUs), items: String(r.Items || '').split(';;').filter(Boolean).map((t) => { const [sku, q, title, img, bc] = t.split('|'); return { sku, qty: num(q), title, img, bc: bc || '' }; }) })),
        sortPendAt: (spd[0] || {})['Read At'] || '',
        xdock: xd.filter((r) => r.Job && r.Created).map((r) => ({ date: r.Date, id: r.Job, login: r.Login, cr: normAt(r.Created), st: normAt(r.Started || ''), lines: num(r.Lines), put: num(r['Put Away']), skip: num(r.Skipped), totes: num(r['Dest Totes']), pallets: num(r['Dest Pallets']), stores: num(r.Stores), cont: r.Container, dt: String(r['Dest Tote IDs'] || '').split(/\s+/).filter(Boolean) })),
        pick: picks.filter((r) => /^PJ/.test(r['Picking Job'] || '') && r.Login).map((r) => ({ job: r['Picking Job'], login: r.Login, name: r.Name, pid: r['Staff ID'], type: r.Type, zone: r.Zone, status: r.Status || '', qty: num(r.Qty), cr: normAt(r['Created At']), cl: normAt(r['Closed At']) })),
        qcInfo: S.qcAt ? { at: S.qcAt, sys: S.qcSystematicQty, pct: S.qcCompletePct, date: S.qcDate } : null,
        rem: S.sortPendingQty !== undefined && S.sortPendingQty !== '' ? { pend: num(S.sortPendingQty), prog: num(S.sortInProgQty), qty: num(S.sortPendingQty) + num(S.sortInProgQty), at: S.sortCardsAt } : null,
        sort: sel ? { date: sel, at: S.sortScannedAt, jobs: byDate[sel] } : null,
        stage: S.relTotes ? { date: S.stagingDate, relTotes: S.relTotes, relQty: S.relQty, relDs: S.relDs, penTotes: S.penTotes, penQty: S.penQty, penDs: S.penDs, at: S.stagingReadAt } : null,
        stageTotes: { at: S.exportAt || (totes[0] && totes[0]['Export At']) || '', rows: totes.filter((t) => t.Login).map((t) => [t.Login, t.Name, t['Staff ID'], num(t.Qty), t['Dark Store'], (S.stageTz === 'cairo' ? normAt(t['Staged At']) : utcToCairo(normAt(t['Staged At']))), t.Lane, t.Lead === 'Y', t.Tote || '']) },
      };
      { const ds = [...new Set(DATA.rosterAll.map((r) => r.date))].sort(); const last = ds[ds.length - 1]; DATA.roster = DATA.rosterAll.filter((r) => r.date === last); }
      NAMES = {};
      for (const k of Object.keys(EXTRA_NAMES)) delete EXTRA_NAMES[k];
      for (const d of dates) for (const jb of byDate[d]) { NAMES[jb.login] = { id: jb.pid, name: jb.name, found: true }; if (jb.lead) EXTRA_NAMES[jb.login.slice(0, 8).toUpperCase()] = jb.name; }
      for (const r of DATA.open) if (r.login && r.name) NAMES[r.login] = { id: r.pid, name: r.name, found: true };
      for (const r of DATA.pick) if (r.login && r.name && !NAMES[r.login]) NAMES[r.login] = { id: r.pid, name: r.name, found: true };
      for (const r of DATA.qc) { NAMES[r.login] = { id: r.pid, name: r.name, found: true }; if (r.lead) EXTRA_NAMES[r.login.slice(0, 8).toUpperCase()] = r.name; }
      for (const t of DATA.stageTotes.rows) { NAMES[t[0]] = { id: t[2], name: t[1], found: true }; if (t[7]) EXTRA_NAMES[t[0].slice(0, 8).toUpperCase()] = t[1]; }
      const y = window.scrollY;
      render();
      if (silent) window.scrollTo(0, y);
    } catch (e) { if (!silent) showLogin('Could not read the sheet: ' + e.message); }
  }

  // الإكسبورت القديم كان بيكتب وقت الاستيدج بتوقيت UTC — بنحوّله لتوقيت مصر (لحد ما السكريبت الجديد يكتبه بتوقيت مصر)
  function utcToCairo(v) {
    const m = String(v || '').match(/^(\d{4}-\d\d-\d\d)[ T](\d{1,2}):(\d\d)(?::(\d\d))?/); if (!m) return v || '';
    const d = new Date(`${m[1]}T${m[2].padStart(2, '0')}:${m[3]}:${m[4] || '00'}Z`); if (isNaN(d)) return v;
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
    const g = (x) => (f.find((y) => y.type === x) || {}).value; return `${g('year')}-${g('month')}-${g('day')} ${g('hour') === '24' ? '00' : g('hour')}:${g('minute')}:${g('second')}`;
  }
  const toMin = (hm) => { const m = String(hm || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const durOf = (j) => { const s = toMin(j.started || j.created), e = toMin(j.done); /* من Job Started (لو مش موجود: Created) — من غير وقت البريك */ if (s === null || e === null) return null; const d = e >= s ? e - s : e + 1440 - s; const b0 = new Date(); b0.setHours(0, 0, 0, 0); const t = b0.getTime() + s * 60000; return Math.max(0, d - Math.round(brkOverlap(t, t + d * 60000) / 60000)); };
  const hmStr = (m) => m === null || m === undefined ? '—' : (m >= 60 ? `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, '0')}m` : `${Math.round(m)}m`);
  // الوقت من أول ما الجوبة اتفتحت لحد دلوقتي (بيتحدّث لوحده كل 30 ثانية)
  const tsMs = (s) => { const m = (s || '').match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime() : null; };
  const elapsedStr = (ms) => { if (ms == null || ms < 0) return '—'; const m = Math.floor(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
  // مدة الجوبة من غير وقت البريك
  function jobMs(t0, t1) { t1 = t1 || Date.now(); return t0 ? Math.max(0, (t1 - t0) - brkOverlap(t0, t1)) : 0; }
  function tickOpen() { document.querySelectorAll('[data-open]').forEach((e) => { const t = +e.dataset.open, ms = jobMs(t); e.textContent = elapsedStr(ms); e.classList.toggle('late', ms > 60 * 60000); }); }
  setInterval(tickOpen, 30000);
  const jobStart = (j) => j.startedAt || j.createdAt; // الوقت بيتحسب من Job Started At (لو مش موجود: Created)

  /* ===================== 🔁 الكروس دوك (CAIID06) ===================== */
  function xdockTab(key, date, label) {
    const L = (DATA.xdock || []).filter((x) => (!date || x.date === date) && inShift((x.st || x.cr).slice(11, 16), key));
    const ppl = new Set(L.map((x) => key8(x.login))).size, sum = (f) => L.reduce((a, x) => a + f(x), 0);
    const kp = [['Cross dock — jobs closed', fmt(L.length), `${ppl} people · ${esc(label)}`], ['Lines put away', fmt(sum((x) => x.put)), `${fmt(sum((x) => x.skip))} skipped`], ['Destination totes', fmt(sum((x) => x.totes)), `${fmt(sum((x) => x.pallets))} pallets`], ['Stores sorted to', fmt(sum((x) => x.stores)), 'sum per job']];
    return `<div class="kpis k4">${kp.map(([k, v, d], i) => `<div class="kpi ${i === 0 ? 'dark' : ''} p-sort"><span class="kic">🔁</span><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
      <div class="charts" style="grid-template-columns:1fr 1fr">${hourChart('🔁 Jobs started per hour', 'jobs', hourly(L.map((x) => ({ hm: (x.st || x.cr).slice(11, 16), v: 1 }))))}${hourChart('🔁 Lines per hour', 'lines', hourly(L.map((x) => ({ hm: (x.st || x.cr).slice(11, 16), v: x.put }))))}</div>
      ${xopenCard()}
      ${crossDockCard(key, date)}`;
  }
  function xopenCard() {
    const O = DATA.xopen || []; if (!O.length && !(DATA.xdock || []).length) return '';
    const now = Date.now(), IP = O.filter((x) => x.status === 'in_progress').sort((a, b) => (a.st || a.cr).localeCompare(b.st || b.cr)), PD = O.filter((x) => x.status === 'pending').sort((a, b) => b.lines - a.lines || a.cr.localeCompare(b.cr)), oldest = [...PD].sort((a, b) => a.cr.localeCompare(b.cr))[0];
    const sum = (L, f) => L.reduce((a, x) => a + f(x), 0), age = (t) => elapsedStr(jobMs(tsMs(t), now));
    return `<div class="card" style="margin-top:14px"><h2>🔁 Cross dock — open now <span>${IP.length} in progress · ${PD.length} pending · ${fmt(sum(O, (x) => x.left))} lines not put away · as of ${esc(DATA.xopenAt || '')}</span></h2>
      <div class="kpis k4" style="margin:10px 0">${[['In progress', IP.length, `${fmt(sum(IP, (x) => x.left))} lines left of ${fmt(sum(IP, (x) => x.lines))}`], ['Pending', PD.length, `${fmt(sum(PD, (x) => x.lines))} lines waiting`], ['Lines not put away', fmt(sum(O, (x) => x.left)), 'in progress + pending'], ['Oldest pending', oldest ? age(oldest.cr) : '—', oldest ? 'since ' + oldest.cr.slice(5, 16) : '']].map(([k, v, d]) => `<div class="kpi p-sort"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
      <h3 style="margin:10px 0 6px">In progress</h3>
      <table><tr><th>Job</th><th>Sorter</th><th>Created</th><th>Started</th><th>Open for</th><th class="n">Put away / lines</th><th class="n">Left</th><th style="width:18%">Progress</th></tr>
      ${IP.map((x) => { const pc = x.lines ? Math.round(x.put / x.lines * 100) : 0, om = jobMs(tsMs(x.st || x.cr), now) / 60000; return `<tr class="prow" data-q="${esc(nameFor(x.login).id)}"><td class="mono">${esc(x.id)}<div class="id">${esc(x.cont)}</div></td><td><b>${esc(nameFor(x.login).name)}</b><div class="id">${esc(x.login)}</div></td><td>${x.cr.slice(11, 16)}</td><td>${(x.st || '').slice(11, 16)}</td><td class="${om > 60 ? 'late' : ''}"><b>${age(x.st || x.cr)}</b></td><td class="n">${fmt(x.put)} / ${fmt(x.lines)}</td><td class="n big">${fmt(x.left)}</td><td><div class="bar"><i style="width:${pc}%"></i></div><div class="id">${pc}%</div></td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No cross-dock job in progress</td></tr>'}</table>
      <h3 style="margin:14px 0 6px">Pending — biggest first <span class="muted">${PD.length} containers · ${fmt(sum(PD, (x) => x.lines))} total lines</span></h3>
      <table class="pdtab"><tr><th class="n">No.</th><th>container_barcode</th><th class="n">total_lines</th><th style="width:30%"></th><th class="muted">Waiting</th></tr>
      ${PD.map((x, i) => `<tr><td class="n">${i + 1}</td><td class="mono"><b>${esc(x.cont)}</b></td><td class="n big">${fmt(x.lines)}</td><td><div class="bar"><i style="width:${(x.lines / (PD[0].lines || 1) * 100).toFixed(1)}%"></i></div></td><td class="muted ${now - tsMs(x.cr) > 2 * 3600000 ? 'late' : ''}">${age(x.cr)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No pending cross-dock jobs</td></tr>'}
      ${PD.length ? `<tr class="tot"><td></td><td><b>Total · ${PD.length} containers</b></td><td class="n big"><b>${fmt(sum(PD, (x) => x.lines))}</b></td><td></td><td></td></tr>` : ''}</table>
      <p class="note">Pending and in-progress cross-dock jobs (CAIID06) created in the last 7 days. "Lines" = SKU lines to put away (the report has no unit quantity). Updates with every Refresh in Minutes.</p></div>`;
  }
  function crossDockCard(key, date) {
    const L = (DATA.xdock || []).filter((x) => (!date || x.date === date) && inShift((x.st || x.cr).slice(11, 16), key)).sort((a, b) => (b.st || b.cr).localeCompare(a.st || a.cr));
    if (!(DATA.xdock || []).length) return '<div class="card" style="margin-top:14px"><h2>🔁 Cross dock (CAIID06) <span>no data yet — press Refresh in Minutes (it reads DC Universe; Tampermonkey asks to allow grocery-tools.noon.team — choose Always allow)</span></h2></div>';
    const by = {};
    for (const x of L) { const a = (by[key8(x.login)] ||= { login: x.login, jobs: 0, lines: 0, totes: 0, pallets: 0, first: x.st || x.cr, last: x.st || x.cr }); a.jobs++; a.lines += x.put; a.totes += x.totes; a.pallets += x.pallets; const t = x.st || x.cr; if (t < a.first) a.first = t; if (t > a.last) a.last = t; }
    const P = Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.lines - x.lines);
    const top = P[0] ? P[0].lines : 1, sum = (f) => L.reduce((a, x) => a + f(x), 0);
    return `<div class="card" style="margin-top:14px"><h2>🔁 Cross dock (CAIID06) <span>closed jobs · ${L.length} jobs · ${fmt(sum((x) => x.put))} lines · ${fmt(sum((x) => x.totes))} totes · ${P.length} people</span></h2>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Jobs</th><th class="n">Lines put away</th><th class="n">Dest totes</th><th class="n">Pallets</th><th>First → last start</th><th></th></tr>
      ${P.map((p, i) => `<tr class="prow" data-q="${esc(p.id)}"><td class="n">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${p.jobs}</td><td class="n big">${fmt(p.lines)}</td><td class="n">${fmt(p.totes)}</td><td class="n">${fmt(p.pallets)}</td><td>${p.first.slice(11, 16)} → ${p.last.slice(11, 16)}</td><td style="width:22%"><div class="bar"><i style="width:${(p.lines / top * 100).toFixed(1)}%"></i></div></td></tr>`).join('') || '<tr><td colspan="8" class="empty">No closed cross-dock jobs in this period</td></tr>'}</table>
      <details class="fold" style="margin-top:12px"><summary>📋 Jobs <b>${L.length}</b></summary>
      <table><tr><th>Job</th><th>Sorter</th><th>Created</th><th>Started</th><th class="n">Lines</th><th class="n">Skipped</th><th class="n">Totes</th><th class="n">Pallets</th><th class="n">Stores</th></tr>
      ${L.map((x) => `<tr><td class="mono">${esc(x.id)}</td><td>${esc(nameFor(x.login).name.split(' ').slice(0, 3).join(' '))}<div class="id">${esc(x.login)}</div></td><td>${x.cr.slice(11, 16)}</td><td>${(x.st || '').slice(11, 16)}</td><td class="n">${x.put}</td><td class="n">${x.skip || ''}</td><td class="n">${x.totes}</td><td class="n">${x.pallets}</td><td class="n">${x.stores}</td></tr>`).join('')}</table></details>
      <p class="note">Source: DC Universe › Sortation reports › Cross Doc Jobs Summary (source CAIID06, closed). Times converted from UTC to Cairo. The report gives lines (not units) and no close time, so the job start time is used.</p></div>`;
  }


  /* ===================== ⏳ جوبات السورتيشن البندينج — من الكبير للصغير ===================== */
  // لوحة جانبية: أصناف الكونتينر بالصور والكميات
  function spDrawer() {
    const id = LS('sp_open'); if (!id) return '';
    const x = (DATA.sortPend || []).find((j) => j.id === id); if (!x) return '';
    const IMG = 'https://z.nooncdn.com/tr:n-t_240/';
    const items = [...(x.items || [])].sort((a, b) => b.qty - a.qty);
    return `<div class="spd-bg" id="spdbg"></div><div class="spd" id="spd"><div class="spdh"><div><b class="mono">${esc(x.cont)}</b><div class="id">${esc(x.id)} · ${esc(x.zone)} · ${esc(x.type)}</div></div><button class="g" id="spdx">✕</button></div>
      <div class="spds"><span><b>${fmt(x.qty)}</b> pending</span><span><b>${items.length || x.skus}</b> SKUs</span><span>waiting <b>${elapsedStr(jobMs(tsMs(x.cr)))}</b></span></div>
      ${items.length ? `<div class="spdl">${items.map((i) => `<div class="spi">${i.img ? `<img loading="lazy" src="${IMG}${esc(i.img)}.jpg" alt="" onerror="this.onerror=null;this.src='https://f.nooncdn.com/p/${esc(i.img)}.jpg?width=240'">` : '<div class="noimg">📦</div>'}<div class="spt"><div class="spn">${esc(i.title || '')}</div>${i.bc ? `<div class="spbc mono">${esc(i.bc)}</div>` : '<div class="id">no barcode yet — Refresh in Minutes (v5.9)</div>'}<div class="id mono" style="opacity:.6">${esc(i.sku)}</div></div><div class="spq">${fmt(i.qty)}</div></div>`).join('')}
        <div class="spi tot"><div class="spt"><b>Total</b></div><div class="spq">${fmt(items.reduce((a, i) => a + i.qty, 0))}</div></div></div>` : '<div class="empty">No item details yet — press Refresh in Minutes (script v5.8).</div>'}</div>`;
  }
  function sortPendingCard() {
    const L = [...(DATA.sortPend || [])].sort((a, b) => b.qty - a.qty || a.cr.localeCompare(b.cr)), now = Date.now();
    if (!L.length) return `<div class="card" style="margin-top:14px"><h2>⏳ Pending sortation jobs <span>${(DATA.sortPend || []).length === 0 && !DATA.sortPendAt ? 'no data yet — press Refresh in Minutes (script v5.7)' : 'no pending jobs'}</span></h2></div>`;
    const tot = L.reduce((a, x) => a + x.qty, 0), top = L[0].qty || 1;
    return `<div class="card" style="margin-top:14px"><h2>⏳ Pending sortation jobs — biggest first <span>${L.length} containers · ${fmt(tot)} units waiting · as of ${esc(DATA.sortPendAt)}</span></h2>
      <table><tr><th class="n">No.</th><th>Picking container</th><th>Job</th><th>Zone</th><th>Type</th><th class="n">SKUs</th><th class="n">Pending qty</th><th style="width:22%"></th><th>Waiting</th></tr>
      ${L.map((x, i) => `<tr class="sprow" data-sp="${esc(x.id)}" title="Click to see the items"><td class="n">${i + 1}</td><td class="mono"><b>${esc(x.cont)}</b> <span class="muted">🖼️</span><div class="id">${esc(x.wh)}</div></td><td class="mono">${esc(x.id)}</td><td>${esc(x.zone)}</td><td>${esc(x.type)}</td><td class="n">${x.skus || ''}</td><td class="n big">${fmt(x.qty)}</td><td><div class="bar"><i style="width:${(x.qty / top * 100).toFixed(1)}%"></i></div></td><td class="${jobMs(tsMs(x.cr), now) > 2 * 3600000 ? 'late' : 'muted'}">${elapsedStr(jobMs(tsMs(x.cr), now))}</td></tr>`).join('')}
      <tr class="tot"><td></td><td><b>Total · ${L.length} containers</b></td><td></td><td></td><td></td><td class="n">${fmt(L.reduce((a, x) => a + x.skus, 0))}</td><td class="n big"><b>${fmt(tot)}</b></td><td></td><td></td></tr></table>
      <p class="note">Sortation jobs not started yet (picking containers waiting to be sorted), CAIID01 + CAIID02, created in the last 3 days. Sorted by pending qty, biggest first. Waiting = since the job was created (break time not counted).</p></div>`;
  }

  function openJobsCard() {
    const op = (DATA.open || []).filter((j) => !j.lead).map((j) => { const n = nameFor(j.login); return { ...j, jid: j.id, nm: j.name || n.name, sid: j.pid || n.id, t0: tsMs(jobStart(j)) }; }).sort((a, b) => (a.t0 || 0) - (b.t0 || 0));
    const readAt = op.length ? op[0].readAt : '';
    const rows = op.map((j) => { const pct = j.total ? Math.round(j.sorted / j.total * 100) : 0; return `<tr><td class="id">${esc(j.jid)}</td><td><b>${esc(j.nm)}</b><div class="id">${esc(j.sid)}</div></td>
      <td class="n">${esc(j.createdAt.slice(11, 16))}</td><td class="n">${esc((j.startedAt || '—').slice(11, 16) || '—')}</td><td class="n big"><span data-open="${j.t0 || ''}" class="${j.t0 && jobMs(j.t0) > 3600000 ? 'late' : ''}">${elapsedStr(j.t0 ? jobMs(j.t0) : null)}</span></td>
      <td class="n">${fmt(j.sorted)} / ${fmt(j.total)}</td><td class="n">${fmt(j.pending)}</td><td><div class="bar"><i style="width:${pct}%"></i></div><div class="id">${pct}%</div></td></tr>`; }).join('');
    return `<div class="card" style="margin-bottom:16px"><h2>🟠 Jobs in progress now <span>${op.length} jobs · open time = from Job Started until now, break time not counted${readAt ? ' · quantities as of ' + esc(readAt) : ''}</span></h2>
      <table><tr><th>Sorting ID</th><th>Sorter</th><th class="n">Created</th><th class="n">Started</th><th class="n">Open for</th><th class="n">Sorted / Total</th><th class="n">Pending</th><th>Progress</th></tr>
      ${rows || '<tr><td colspan="8" class="empty">No jobs in progress (as of the last refresh)</td></tr>'}</table>
      <p class="note">Red = open for more than 1 hour. Press "🔄 Refresh all" in Minutes to update the list.</p></div>`;
  }
  /* ===================== 👥 مين شغال فين ===================== */
  const key8 = (x) => String(x || '').slice(0, 8).toUpperCase();
  const PRESENT = { P: 'Present', L1: 'Late ≤1h', L2: 'Late >1h', LE: 'Left early', WPH: 'Worked holiday' };
  const ABSENT = { NS: 'No-show', A: 'Absent (informed)', S: 'Sick', V: 'Leave', WO: 'Week off', '': 'Not marked yet' };
  // تفاصيل كل ساعة + الأوقات اللي ما اشتغلش فيها خالص (أي فاصل أكتر من 15 دقيقة من غير أي حركة)
  function dayTimeline({ pk, so, op, st, qc, pl, day, ref }) {
    const GAP = 15 * 60000;
    const ev = []; // [start, end, kind]
    for (const j of pk) { const a = tsMs(j.cr); if (!a) continue; const b = j.cl ? tsMs(j.cl) : (/progress/i.test(j.status) ? Math.min(ref, a + 60 * 60000) : a); /* جوبة مفتوحة: لحد دلوقتي (أقصى ساعة) */ ev.push([a, Math.max(a, b), 'Picking']); }
    for (const j of so) { const a = tsMs(`${day} ${j.started || j.created}`), b = tsMs(`${day} ${j.done}`); if (a && b) ev.push([a, b >= a ? b : a, 'Sortation']); }
    for (const j of op) { const a = tsMs(jobStart(j)); if (a) ev.push([a, Math.max(a, ref), 'Sortation']); }
    for (const t of st) { const a = tsMs(t.at); if (a) ev.push([a, a, 'Staging']); }
    for (const t of qc) { const a = tsMs(t.at); if (a) ev.push([a, a, 'QC']); }
    for (const p of pl) { const a = tsMs(p.at); if (a) ev.push([a, a, 'Pallets']); }
    if (!ev.length) return '<div class="ph">No activity found for this day.</div>';
    ev.sort((x, y) => x[0] - y[0]);
    // نشاط متصل = أحداث بينها أقل من 15 دقيقة
    const seg = [], idle = [];
    let cur = [ev[0][0], ev[0][1]];
    for (const [a, b] of ev.slice(1)) { if (a - cur[1] > GAP) { seg.push(cur); idle.push([cur[1], a]); cur = [a, b]; } else cur[1] = Math.max(cur[1], b); }
    seg.push(cur);
    const t0 = ev[0][0], tLast = Math.max(...ev.map((e) => e[1]));
    // لو اليوم ده النهارده: نكمّل لحد دلوقتي — الوقت من آخر حركة لحد دلوقتي بيتحسب "مش شغال" (من غير البريك)
    const isToday = day === new Date().toLocaleDateString('en-CA'), nowMs = Date.now();
    const t1 = isToday && nowMs > tLast ? nowMs : tLast;
    if (t1 > tLast && (t1 - tLast) - brkOverlap(tLast, t1) > GAP) idle.push([tLast, t1, true]);
    const hm = (ms) => new Date(ms).toTimeString().slice(0, 5);
    const H0 = new Date(t0); H0.setMinutes(0, 0, 0);
    const rows = [];
    for (let h = H0.getTime(); h < t1; h += 3600000) {
      const he = h + 3600000;
      const busy = seg.reduce((a, [x, y]) => a + Math.max(0, Math.min(y, he) - Math.max(x, h)), 0) / 60000;
      const inH = (t) => t >= h && t < he;
      const c = (kind) => ev.filter((e) => e[2] === kind && inH(e[2] === 'Picking' || e[2] === 'Sortation' ? e[1] : e[0])).length;
      const pu = pk.filter((j) => j.cl && inH(tsMs(j.cl))).reduce((a, j) => a + j.qty, 0);
      const su = so.filter((j) => inH(tsMs(`${day} ${j.done}`))).reduce((a, j) => a + j.units, 0);
      const sq = st.filter((t) => inH(tsMs(t.at)));
      const idleH = Math.max(0, (Math.min(he, t1) - Math.max(h, t0) - brkOverlap(Math.max(h, t0), Math.min(he, t1))) / 60000 - busy); // الوقت قبل أول حركة مش بيتحسب، وبعد آخر حركة بيتحسب لحد دلوقتي
      rows.push(`<tr class="${busy < 1 ? 'w-none' : idleH >= 30 ? 'w-idle' : ''}"><td class="n"><b>${hm(h)}–${hm(he)}</b></td>
        <td class="n">${pu ? `${fmt(pu)} <span class="id">(${c('Picking')} jobs)</span>` : '—'}</td><td class="n">${su ? fmt(su) : '—'}</td>
        <td class="n">${sq.length ? `${sq.length} <span class="id">(${fmt(sq.reduce((a, t) => a + t.qty, 0))} u)</span>` : '—'}</td><td class="n">${c('QC') || '—'}</td><td class="n">${c('Pallets') || '—'}</td>
        <td class="n big">${Math.round(busy)}m</td><td class="n ${idleH >= 15 ? 'late' : ''}">${Math.round(idleH)}m</td></tr>`);
    }
    const idleTot = idle.reduce((a, [x, y]) => a + (y - x) - brkOverlap(x, y), 0) / 60000, busyTot = seg.reduce((a, [x, y]) => a + (y - x), 0) / 60000;
    return `<h4>Hour by hour <span class="id">first activity ${hm(t0)} · last ${hm(tLast)}${t1 > tLast ? ` · now ${hm(t1)}` : ''} · working ${hmStr(busyTot)} · not working ${hmStr(idleTot)}</span></h4>
      <table><tr><th class="n">Hour</th><th class="n">Picking units</th><th class="n">Sortation units</th><th class="n">Staging totes</th><th class="n">QC totes</th><th class="n">Pallets</th><th class="n">Working</th><th class="n">Not working</th></tr>${rows.join('')}</table>
      <h4>⏸️ Times with no work at all <span class="id">${idle.length} gaps over 15 min · ${hmStr(idleTot)} total</span></h4>
      ${idle.length ? `<div class="ph">${idle.map(([x, y, open]) => `<span class="gapx ${open ? 'open' : ''}">${hm(x)} → ${open ? 'now' : hm(y)} <b>${hmStr(((y - x) - brkOverlap(x, y)) / 60000)}</b></span>`).join('')}</div>` : '<div class="ph">No gap over 15 minutes 👍</div>'}`;
  }
  // 🕒 كل حركة بالدقيقة والثانية بالترتيب، والفاصل بين كل حركة واللي قبلها
  function minuteLog({ pk, so, op, st, qc, pl, day }) {
    const ev = [];
    const push = (at, icon, what, det) => { const t = tsMs(at); if (t) ev.push({ t, at, icon, what, det }); };
    for (const j of pk) { push(j.cr, '🛒', 'Picking job opened', `${j.job} · ${j.zone || ''}`); if (j.cl) push(j.cl, '🛒', 'Picking job closed', `${j.job} · ${fmt(j.qty)} units picked · took ${hmStr((tsMs(j.cl) - tsMs(j.cr)) / 60000)}`); }
    for (const j of so) {
      push(`${day} ${j.created}`, '🏆', 'Sort job created', j.id);
      if (j.started) push(`${day} ${j.started}`, '🏆', 'Sort job started', j.id);
      push(`${day} ${j.done}`, '🏆', 'Sort job completed', `${j.id} · ${fmt(j.units)} units`);
    }
    for (const j of op) { push(j.createdAt, '🏆', 'Sort job created', j.id); if (j.startedAt) push(j.startedAt, '🏆', 'Sort job started (still open)', `${j.id} · ${fmt(j.sorted)} / ${fmt(j.total)}`); }
    for (const t of st) push(t.at, '📦', 'Staged a tote', `${t.ds}${DS_NAMES[t.ds] ? ' ' + DS_NAMES[t.ds] : ''} · ${fmt(t.qty)} units${t.loc ? ' · ' + t.loc : ''}`);
    for (const t of qc) push(t.at, '🔍', 'QC started', `${t.job || t.tote || ''} · ${fmt(t.qty)} units${t.missing + t.excess + t.damaged ? ` · ⚠ ${t.missing}m/${t.excess}e/${t.damaged}d` : ''}`);
    for (const p of pl) push(p.at, '🚚', 'Pallet released', `${p.pallet} · ${p.branch || p.ds} · ${fmt(p.totes)} totes · ${fmt(p.qty)} units`);
    if (!ev.length) return '';
    ev.sort((a, b) => a.t - b.t);
    // وقت جوبة بيكينج أو سورتيشن مفتوحة = شغل، فمش بنعتبره فاصل
    const busy = [];
    for (const j of pk) if (j.cl) busy.push([tsMs(j.cr), tsMs(j.cl)]);
    for (const j of so) busy.push([tsMs(`${day} ${j.started || j.created}`), tsMs(`${day} ${j.done}`)]);
    for (const j of op) busy.push([tsMs(j.startedAt || j.createdAt), Date.now()]);
    const inJob = (a, b) => busy.some(([x, y]) => x && y && x <= a + 1000 && y >= b - 1000);
    const rows = ev.map((e, i) => {
      const g0 = i ? (e.t - ev[i - 1].t) / 60000 : null, cov = g0 !== null && inJob(ev[i - 1].t, e.t);
      const g = cov ? 0 : g0;
      const gcls = g === null ? '' : g >= 15 ? 'gbad' : g >= 5 ? 'gmid' : '';
      const gapRow = g !== null && g >= 15 ? `<tr class="w-none"><td colspan="4"><b>⏸️ No activity ${hmStr(g)}</b> <span class="id">${ev[i - 1].at.slice(11, 19)} → ${e.at.slice(11, 19)}</span></td></tr>` : '';
      return `${gapRow}<tr><td class="n mono">${esc(e.at.slice(11, 19) || e.at.slice(11, 16))}</td><td>${e.icon} ${esc(e.what)}</td><td class="id">${esc(e.det)}</td><td class="n ${gcls}">${g0 === null ? '' : cov ? `<span class="id">${hmStr(g0)} · in job</span>` : g < 1 ? Math.round(g * 60) + 's' : hmStr(g)}</td></tr>`;
    }).join('') + (() => { // سطر أخير: من آخر حركة لحد دلوقتي (لو اليوم ده النهارده)
      const lt = ev[ev.length - 1].t, now = Date.now(); if (day !== new Date().toLocaleDateString('en-CA') || now - lt < 60000) return '';
      const g = ((now - lt) - brkOverlap(lt, now)) / 60000;
      return `<tr class="${g >= 15 ? 'w-none' : ''}"><td class="n mono">${new Date(now).toTimeString().slice(0, 8)}</td><td>⏱️ Now — no action since the last one</td><td class="id"></td><td class="n ${g >= 15 ? 'late' : g >= 5 ? 'mid' : ''}">${hmStr(g)}</td></tr>`;
    })();
    return `<h4>🕒 Minute by minute <span class="id">${ev.length} actions · the last column = time since the previous action (amber 5m+, red 15m+)</span></h4>
      <div class="mlog"><table><tr><th class="n">Time</th><th>Action</th><th>Details</th><th class="n">Gap</th></tr>${rows}</table></div>`;
  }
  // كل اللي عمله يوزر طول اليوم (كل الورديات) في اليوم المختار
  function personCard(q, ctx) {
    q = String(q).trim(); if (!q) return '';
    const day = ctx.date || '';
    const pool = new Map();
    const note = (login, name, id) => { if (!login) return; const k = key8(login); if (!pool.has(k)) pool.set(k, { k, login, name: name || nameFor(login).name, id: id || nameFor(login).id }); };
    for (const r of DATA.roster || []) note(r.id, r.name, r.id);
    for (const t of (DATA.stageTotes && DATA.stageTotes.rows) || []) note(t[0], t[1], t[2]);
    for (const j of (DATA.sort && DATA.sort.jobs) || []) note(j.login, j.name, j.pid);
    for (const t of DATA.qc || []) note(t.login, t.name, t.pid);
    for (const p of DATA.releases || []) note(p.login, p.name, p.pid);
    for (const p of DATA.pick || []) note(p.login, p.name, p.pid);
    const ql = q.toLowerCase(), qk = key8(q);
    let hits = [...pool.values()].filter((p) => (qk.length >= 6 && p.k.startsWith(qk)) || (p.name || '').toLowerCase().includes(ql) || (p.login || '').toLowerCase().includes(ql));
    if (!hits.length) return `<div class="pcard"><div class="empty">No one found for "${esc(q)}"</div></div>`;
    if (hits.length > 1 && !hits.some((h) => h.k === qk)) return `<div class="pcard"><b>${hits.length} matches</b> — click one: ${hits.slice(0, 20).map((h) => `<button class="g pick" data-q="${esc(h.k)}">${esc(h.name)} · ${esc(h.k)}</button>`).join(' ')}</div>`;
    const P = hits.find((h) => h.k === qk) || hits[0], K = P.k;
    const onDay = (at) => !day || (at || '').slice(0, 10) === day;
    const st = ((DATA.stageTotes && DATA.stageTotes.rows) || []).filter((t) => key8(t[0]) === K && onDay(normAt(t[5]))).map((t) => ({ qty: +t[3] || 0, ds: t[4], at: normAt(t[5]), loc: t[6] || '' }));
    const so = ((DATA.sort && DATA.sort.jobs) || []).filter((j) => key8(j.login) === K);
    const op = (DATA.open || []).filter((j) => key8(j.login) === K);
    const qc = (DATA.qc || []).filter((t) => key8(t.login) === K && /complete/i.test(t.status) && onDay(t.at));
    const pl = (DATA.releases || []).filter((p) => key8(p.login) === K && onDay(p.at));
    const ro = (DATA.roster || []).find((r) => key8(r.id) === K);
    const pk = (DATA.pick || []).filter((j) => key8(j.login) === K && onDay(j.cr)).sort((a, b) => a.cr.localeCompare(b.cr));
    const span = (arr) => { const ts = arr.filter(Boolean).sort(); return ts.length ? `${ts[0].slice(11, 16)} → ${ts[ts.length - 1].slice(11, 16)}` : '—'; };
    const hours = {}; for (const t of st) { const h = t.at.slice(11, 13); (hours[h] ||= [0, 0]); hours[h][0]++; hours[h][1] += t.qty; }
    const pU = pk.reduce((a, j) => a + j.qty, 0);
    const sU = so.reduce((a, j) => a + j.units, 0), stQ = st.reduce((a, t) => a + t.qty, 0), qQ = qc.reduce((a, t) => a + t.qty, 0), pQ = pl.reduce((a, p) => a + p.qty, 0);
    const box = (k, v, d) => `<div class="pb"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
    return `<div class="pcard"><h3>${esc(P.name)} <span class="id">${esc(P.id || K)}</span>${ro ? ` <span class="tag">${esc(ro.sub || ro.team)} · ${esc(ro.shift)} · today ${esc(ro.today || 'not marked')}</span>` : ''} <span class="tag">${esc(day || '')} · full day, all shifts</span></h3>
      <div class="pbs">${box('Picking', fmt(pU), `units · ${pk.filter((j) => !/progress/i.test(j.status)).length} jobs closed${pk.some((j) => /progress/i.test(j.status)) ? ' · 1 open now' : ''} · ${span(pk.map((j) => j.cr).concat(pk.map((j) => j.cl)))}`)}
      ${box('Sortation', fmt(sU), `units · ${so.length} jobs closed${op.length ? ` · ${op.length} open now` : ''} · ${span(so.map((j) => `${day} ${j.done}`))}`)}
      ${box('Staging', fmt(st.length), `totes · ${fmt(stQ)} units · ${new Set(st.map((t) => t.ds)).size} DS · ${span(st.map((t) => t.at))}`)}
      ${box('QC', fmt(qc.length), `totes · ${fmt(qQ)} units · ${qc.reduce((a, t) => a + t.missing + t.excess + t.damaged, 0)} issues · ${span(qc.map((t) => t.at))}`)}
      ${box('Pallets released', fmt(pl.length), `pallets · ${fmt(pQ)} units · ${span(pl.map((p) => p.at))}`)}</div>
      ${dayTimeline({ pk, so, op, st, qc, pl, day, ref: tsMs(DATA.updatedAt) || Date.now() })}
      ${minuteLog({ pk, so, op, st, qc, pl, day })}
      ${pk.length ? `<h4>Picking jobs</h4><table><tr><th>Picking job</th><th>Zone</th><th class="n">Opened</th><th class="n">Closed</th><th class="n">Took</th><th class="n">Units</th></tr>${pk.map((j) => { const d = j.cl ? (tsMs(j.cl) - tsMs(j.cr)) / 60000 : null; return `<tr class="${/progress/i.test(j.status) ? 'w-idle' : ''}"><td class="id">${esc(j.job)}</td><td>${esc(j.zone)}</td><td class="n">${esc(j.cr.slice(11, 16))}</td><td class="n">${j.cl ? esc(j.cl.slice(11, 16)) : 'open'}</td><td class="n">${d === null ? '—' : hmStr(d)}</td><td class="n">${fmt(j.qty)}</td></tr>`; }).join('')}</table>` : ''}
      ${so.length || op.length ? `<h4>Sort jobs</h4><table><tr><th>Sorting ID</th><th class="n">Created</th><th class="n">Started</th><th class="n">Completed</th><th class="n">Took</th><th class="n">Units</th></tr>${op.map((j) => `<tr class="w-idle"><td class="id">${esc(j.id)}</td><td class="n">${esc(j.createdAt.slice(11, 16))}</td><td class="n">${esc((j.startedAt || '').slice(11, 16) || '—')}</td><td class="n">open</td><td class="n">${elapsedStr(Date.now() - tsMs(jobStart(j)))}</td><td class="n">${fmt(j.sorted)} / ${fmt(j.total)}</td></tr>`).join('')}${so.map((j) => `<tr><td class="id">${esc(j.id)}</td><td class="n">${esc(j.created)}</td><td class="n">${esc(j.started || '—')}</td><td class="n">${esc(j.done)}</td><td class="n">${hmStr(durOf(j))}</td><td class="n">${fmt(j.units)}</td></tr>`).join('')}</table>` : ''}
      ${pl.length ? `<h4>Pallets released</h4><table><tr><th>Pallet</th><th>Branch</th><th class="n">Released</th><th class="n">Totes</th><th class="n">Qty</th></tr>${pl.sort((a, b) => a.at.localeCompare(b.at)).map((p) => `<tr><td class="id">${esc(p.pallet)}</td><td>${esc(p.branch || p.ds)} <span class="id">${esc(p.ds)}</span></td><td class="n">${esc(p.at.slice(11, 16))}</td><td class="n">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td></tr>`).join('')}</table>` : ''}
      <p class="note">Picking job time = job opened → closed. Sort jobs count from created to completed. Staging, QC and pallets are single scans. Any 15+ minute stretch with none of these is counted as not working (breaks included). Pallets released are only the ones seen in Pending Dispatch during a refresh — a pallet dispatched before the next refresh may be missed.</p></div>`;
  }
  /* ===================== تابات العمليات ===================== */
  const short = (n) => String(n || '').split(' ').slice(0, 3).join(' ');
  const goLink = (tab, txt) => `<span class="more" data-tab="${tab}">${txt} →</span>`;
  function top5(title, tab, rows, cols) {
    return `<div class="card"><h2>${title}</h2><table><tr><th class="n">#</th><th>Name</th>${cols.map((c) => `<th class="n">${c}</th>`).join('')}</tr>
      ${rows.slice(0, 5).map((r, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(short(r.name))}</b></td>${r.v.map((v, k) => `<td class="n ${k === 0 ? 'big' : ''}">${v}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length + 2}" class="empty">No data</td></tr>`}
      </table>${goLink(tab, 'See all')}</div>`;
  }
  function pickAgg(pkT) {
    const by = {};
    for (const j of pkT) { const a = (by[j.login] ||= { login: j.login, jobs: 0, units: 0, mins: 0 }); a.jobs++; a.units += j.qty; a.mins += Math.max(0, (tsMs(j.cl) - tsMs(j.cr)) / 60000); }
    return Object.values(by).filter((p) => !EXTRA_NAMES[key8(p.login)]).map((p) => ({ ...p, ...nameFor(p.login), uph: p.mins ? p.units / (p.mins / 60) : 0 })).sort((a, b) => b.units - a.units);
  }
  function summaryLists({ sp, gp, qp, pkT }) {
    const pa = pickAgg(pkT);
    return `<div class="grid4">
      ${top5('🛒 Top pickers', 'pick', pa.map((p) => ({ name: p.name, v: [fmt(p.units), p.jobs] })), ['Units', 'Jobs'])}
      ${top5('🏆 Top sorters', 'sort', sp.map((p) => ({ name: p.name, v: [fmt(p.units), p.jobs.length] })), ['Units', 'Jobs'])}
      ${top5('📦 Top staging', 'stage', gp.filter((p) => !EXTRA_NAMES[key8(p.login)]).map((p) => ({ name: p.name, v: [fmt(p.totes), fmt(p.qty)] })), ['Totes', 'Units'])}
      ${top5('🔍 Top QC', 'qc', qp.map((p) => ({ name: p.name, v: [fmt(p.totes), fmt(p.qty)] })), ['Totes', 'Units'])}</div>`;
  }
  function pickTab({ pkT, key, date, label }) {
    const pa = pickAgg(pkT), now = Date.now();
    const open = (DATA.pick || []).filter((j) => /progress/i.test(j.status) && (!date || j.cr.slice(0, 10) === date)).map((j) => ({ ...j, m: jobMs(tsMs(j.cr), now) / 60000 })).sort((a, b) => b.m - a.m);
    const zones = {}; for (const j of pkT) { const z = (zones[j.zone || '—'] ||= { jobs: 0, units: 0, people: new Set() }); z.jobs++; z.units += j.qty; z.people.add(j.login); }
    const zl = Object.entries(zones).sort((a, b) => b[1].units - a[1].units);
    const U = pa.reduce((a, p) => a + p.units, 0), mx = pa[0] ? pa[0].units : 1;
    return `<div class="cols"><div class="card"><h2>🛒 Picking productivity <span>${esc(label)} · ${pa.length} pickers · ${fmt(U)} units</span></h2>
      <table><tr><th class="n">#</th><th>Picker</th><th class="n">Jobs</th><th class="n">Units</th><th class="n">Avg job</th><th class="n">Units/h</th><th></th></tr>
      ${pa.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${p.jobs}</td><td class="n big">${fmt(p.units)}</td><td class="n">${hmStr(p.mins / p.jobs)}</td><td class="n">${fmt(p.uph)}</td><td><div class="bar"><i style="width:${(p.units / mx * 100).toFixed(1)}%"></i></div></td></tr>`).join('') || '<tr><td colspan="7" class="empty">No picking in this period</td></tr>'}</table>
      <p class="note">Units = picked quantity (same as "Picked Qty" in Minutes). Units/h counts only the time inside picking jobs.</p></div>
      <div><div class="card"><h2>🟠 Picking jobs open now <span>${open.length} jobs</span></h2>
      <table><tr><th>Picker</th><th>Zone</th><th class="n">Opened</th><th class="n">Open for</th></tr>
      ${open.map((j) => `<tr><td><b>${esc(short(nameFor(j.login).name))}</b><div class="id">${esc(j.job)}</div></td><td>${esc(j.zone)}</td><td class="n">${esc(j.cr.slice(11, 16))}</td><td class="n ${j.m > acfg().pickOpen ? 'late' : ''}"><b>${elapsedStr(j.m * 60000)}</b></td></tr>`).join('') || '<tr><td colspan="4" class="empty">No open picking jobs</td></tr>'}</table></div>
      <div class="card" style="margin-top:14px"><h2>🗺️ By zone <span>${zl.length} zones</span></h2>
      <table><tr><th>Zone</th><th class="n">Jobs</th><th class="n">Units</th><th class="n">Pickers</th></tr>${zl.map(([z, v]) => `<tr><td>${esc(z)}</td><td class="n">${v.jobs}</td><td class="n big">${fmt(v.units)}</td><td class="n">${v.people.size}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">No data</td></tr>'}</table></div></div></div>`;
  }
  function stageTab({ stT, gRows, key, label }) {
    const st = DATA.stage || {};
    const ds = {}; for (const t of stT) { const d = (ds[t.ds] ||= { totes: 0, units: 0, people: new Set(), last: '' }); d.totes++; d.units += t.qty; d.people.add(t.login); if (t.at > d.last) d.last = t.at; }
    const dl = Object.entries(ds).sort((a, b) => b[1].totes - a[1].totes);
    return `<div class="cols"><div class="card"><h2>📦 Staging productivity <span>${esc(label)} · Export ${esc((DATA.stageTotes || {}).at || '—')}</span></h2>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Totes</th><th class="n">Units</th><th class="n">DS</th><th></th></tr>${gRows}</table></div>
      <div><div class="card"><h2>⏳ Waiting for staging <span>live</span></h2><div class="kpis" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><div class="k">Totes</div><div class="v">${esc(st.penTotes || '—')}</div></div><div class="kpi"><div class="k">Units</div><div class="v">${esc(st.penQty || '—')}</div></div><div class="kpi"><div class="k">Dark stores</div><div class="v">${esc(st.penDs || '—')}</div></div></div></div>
      <div class="card" style="margin-top:14px"><h2>🏪 Staged by dark store <span>${dl.length} DS · ${esc(label)}</span></h2>
      <table><tr><th>Dark store</th><th class="n">Totes</th><th class="n">Units</th><th class="n">People</th><th class="n">Last</th></tr>
      ${dl.map(([d, v]) => `<tr><td><b>${esc(DS_NAMES[d] || d)}</b><div class="id">${esc(d)}</div></td><td class="n big">${fmt(v.totes)}</td><td class="n">${fmt(v.units)}</td><td class="n">${v.people.size}</td><td class="n">${esc(v.last.slice(11, 16))}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No data</td></tr>'}</table></div></div></div>`;
  }
  function dispTab({ key, date, label }) {
    const D = DATA.dispatch;
    if (!D) return '<div class="card"><div class="empty">No dispatch data yet — press "🔄 Refresh all" in Minutes</div></div>';
    const lim = acfg().palletAge;
    const br = {}; for (const r of D.pallets) { const b = (br[r[1]] ||= { name: r[2] || DS_NAMES[r[1]] || r[1], pallets: 0, qty: 0, totes: 0, age: 0 }); b.pallets++; b.qty += num(r[3]); b.totes += num(r[4]); b.age = Math.max(b.age, num(r[6])); }
    const bl = Object.entries(br).sort((a, b) => b[1].age - a[1].age || b[1].qty - a[1].qty);
    const rel = (DATA.releases || []).filter((p) => (!date || p.at.slice(0, 10) === date) && inShift(p.at.slice(11, 16), key));
    const rp = {}; for (const p of rel) { const a = (rp[p.login] ||= { login: p.login, n: 0, qty: 0, totes: 0 }); a.n++; a.qty += p.qty; a.totes += p.totes; }
    const rl = Object.values(rp).map((a) => ({ ...a, ...nameFor(a.login) })).sort((a, b) => b.n - a.n);
    const relBy = {}; for (const p of DATA.releases || []) relBy[p.pallet] = p;
    const pl = [...D.pallets].sort((a, b) => num(b[6]) - num(a[6]));
    return `<div class="cols"><div class="card"><h2>🏪 Pending dispatch by branch <span>live · read ${esc(D.at || '')}</span></h2>
      <table><tr><th>Branch</th><th class="n">Pallets</th><th class="n">Totes</th><th class="n">Units</th><th class="n">Oldest</th></tr>
      ${bl.map(([c, b]) => `<tr><td><b>${esc(b.name)}</b><div class="id">${esc(c)}</div></td><td class="n big">${b.pallets}</td><td class="n">${fmt(b.totes)}</td><td class="n">${fmt(b.qty)}</td><td class="n"><span class="pill ${b.age >= lim ? 'red' : b.age >= lim / 2 ? 'amb' : 'ok'}">${b.age}h</span></td></tr>`).join('')}</table></div>
      <div><div class="card"><h2>🙋 Pallets released by <span>${esc(label)} · ${rel.length} pallets</span></h2>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Pallets</th><th class="n">Totes</th><th class="n">Units</th></tr>
      ${rl.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n big">${p.n}</td><td class="n">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No releases seen in this period</td></tr>'}</table></div>
      <div class="card" style="margin-top:14px"><h2>📋 All pending pallets <span>${pl.length} pallets · oldest first</span></h2><div class="mlog">
      <table><tr><th>Pallet</th><th>Branch</th><th class="n">Totes</th><th class="n">Units</th><th class="n">Released</th><th>By</th><th class="n">Waiting</th></tr>
      ${pl.map((r) => { const rb = relBy[r[0]]; return `<tr><td class="id">${esc(r[0])}</td><td>${esc(r[2] || r[1])}</td><td class="n">${fmt(num(r[4]))}</td><td class="n">${fmt(num(r[3]))}</td><td class="n">${esc((r[5] || '').slice(11, 16))}</td><td>${rb ? esc(short(rb.name || nameFor(rb.login).name)) : '—'}</td><td class="n"><span class="pill ${num(r[6]) >= lim ? 'red' : 'ok'}">${num(r[6])}h</span></td></tr>`; }).join('')}</table></div></div></div></div>`;
  }
  /* ===================== 🌐 عربي / English ===================== */
  const LANG = () => LS('dash_lang') || 'en';
  // جمل كاملة الأول (الأطول قبل الأقصر)، وبعدين كلمات
  const AR_PHRASES = [
    ['Click to see the items', 'دوس تشوف الأصناف'], ['waiting ', 'مستني بقاله '], ['Total', 'الإجمالي'], [' pending', ' بندينج'], ['No item details yet — press Refresh in Minutes (script v5.8).', 'لسه مفيش تفاصيل الأصناف — دوس تحديث في Minutes (سكريبت v5.8).'],
    ['Pending sortation jobs — biggest first', 'جوبات السورتيشن البندينج — من الكبير للصغير'], ['Pending sortation jobs', 'جوبات السورتيشن البندينج'], ['Picking container', 'كونتينر البيك'], ['Pending qty', 'الكمية البندينج'], ['units waiting', 'قطعة مستنية'], ['no pending jobs', 'مفيش جوبات بندينج'],
    ['⏱️ Hours', '⏱️ ساعات الشغل'], ['System working hours per person', 'ساعات الشغل على السيستم لكل فرد'], ['People on the system', 'ناس اشتغلت على السيستم'], ['Total working hours', 'إجمالي ساعات الشغل'], ['Average per person', 'متوسط الفرد'], ['Work time %', 'نسبة وقت الشغل'], ['working ÷ first→last scan', 'الشغل ÷ من أول لآخر سكان'], ['sum of everyone', 'مجموع الكل'], ['working hours', 'ساعات شغل'],
    ['Of the full shift', 'من الوردية كاملة'], ['Short of shift', 'ناقص من الوردية'], ['average of ', 'متوسط من '], [' shift', ' وردية'], ['Of shift = working hours ÷ full 8-hour shift (work done in overtime counts toward it); Short of shift = what\'s left to reach 8 hours.', 'من الوردية = ساعات الشغل ÷ الوردية كاملة 8 ساعات (الشغل في الأوفر تايم بيتحسب منها)؛ ناقص من الوردية = الباقي علشان يكمّل 8 ساعات.'],
    ['First scan', 'أول سكان'], ['Last scan', 'آخر سكان'], ['Working hours', 'ساعات الشغل'], ['Work %', 'نسبة الشغل'], ['Hours by process', 'الساعات حسب القسم'], ['All teams', 'كل التيمات'], ['Not in attendance', 'مش في الحضور'], ['Nobody on the system in this period', 'محدش اشتغل على السيستم في الفترة دي'],
    ['Working hours = time actually working on the system', 'ساعات الشغل = الوقت اللي اشتغله فعلاً على السيستم'],
    ['Cross dock — open now', 'الكروس دوك — المفتوح دلوقتي'], ['Lines not put away', 'سطور لسه ما اتحطتش'], ['lines not put away', 'سطر لسه ما اتحطش'], ['Oldest pending', 'أقدم بندينج'], ['Total · ', 'الإجمالي · '], ['Pending — biggest first', 'البندينج — من الكبير للصغير'], ['total lines', 'إجمالي السطور'], ['containers', 'كونتينر'], ['Put away / lines', 'اتحط / السطور'], ['No cross-dock job in progress', 'مفيش جوبة كروس دوك شغالة'], ['No pending cross-dock jobs', 'مفيش جوبات كروس دوك بندينج'], ['lines waiting', 'سطر مستني'], ['lines left of', 'سطر فاضل من'], ['in progress + pending', 'شغال + بندينج'], ['Waiting', 'مستني بقاله'],
    ['🔁 Cross dock', '🔁 الكروس دوك'], ['Cross dock — jobs closed', 'الكروس دوك — جوبات اتقفلت'], ['Destination totes', 'توتس اتملت'], ['Stores sorted to', 'فروع اتسرت لها'], ['sum per job', 'مجموع كل جوبة'], ['Jobs started per hour', 'جوبات بدأت في الساعة'], ['Lines per hour', 'سطور في الساعة'],
    ['Cross dock (CAIID06)', 'الكروس دوك (CAIID06)'], ['Cross dock', 'كروس دوك'], ['Lines put away', 'سطور اتحطت'], ['First → last start', 'أول ← آخر بداية'], ['No closed cross-dock jobs in this period', 'مفيش جوبات كروس دوك مقفولة في الفترة دي'], ['closed jobs', 'جوبات مقفولة'],
    ['Now — no action since the last one', 'دلوقتي — مفيش أي حركة من آخر واحدة'],
    [' · now ', ' · دلوقتي '], [' → now ', ' → دلوقتي '],
    ['Break times', 'مواعيد البريك'], ['Start a break now:', 'ابدأ بريك دلوقتي:'], ['Break on until', 'بريك لحد'], ['End break', 'خلّص البريك'], ['+ Add break', '+ ضيف بريك'], ['(selected)', '(المختارة)'], ['On break', 'في بريك'], ['☕ Break', '☕ بريك'],
    ['During a break, nobody counts as stopped, no stop alerts, and break time isn\'t counted in work time or stops. Saved on this browser.', 'وقت البريك محدش بيتحسب واقف، ومفيش تنبيهات وقفة، ووقت البريك مش بيتحسب في وقت الشغل ولا الوقفات. بيتحفظ على المتصفح ده.'],
    ['📅 Week', '📅 الأسبوع'], ['Week summary', 'ملخص الأسبوع'], ['Most steady (work time %)', 'الأثبت (نسبة وقت الشغل)'], ['Most stops (10m+)', 'أكتر وقفات (10د+)'], ['Most absent', 'أكتر غياب'], ['Days worked', 'أيام شغل'], ['Present / absent', 'حضور / غياب'], ['Work time', 'وقت الشغل'], ['Stops', 'وقفات'], ['Output', 'الإنتاج'], ['stops · longest ', 'وقفات · أطولها '], [' days', ' أيام'],
    ['QC issues traced', 'مصدر مشاكل الـ QC'], ['Who the issues came from', 'المشاكل جت من مين'], ['Totes with issues', 'توتس فيها مشاكل'], ['Each tote', 'كل توت'], ['QC time', 'وقت الـ QC'], ['QC by', 'عمل QC'], ['Sorted by', 'اتسرت بإيد'], ['Staged by', 'اتعمل استيدج بإيد'], ['linked to a sorter / stager', 'اتربطت بسورتر / استيدجر'], ['totes with issues', 'توت فيها مشاكل'],
    ['📤 Release', '📤 الريليز'], ['📤 Pallet release', '📤 بالتات الريليز'], ['Pallets released per hour', 'بالتات ريليز في الساعة'], ['Pallets released', 'بالتات ريليز'], ['Latest releases', 'آخر الريليز'], ['Released by', 'عمل ريليز'],
    ['🔀 Merges', '🔀 الميرج'], ['Partial merges', 'بارشيال ميرج'], ['Full merges', 'فول ميرج'], ['Merge lines per hour', 'سطور الميرج في الساعة'], ['Merge lines', 'سطور الميرج'], ['Totes emptied', 'توتس فضيت'], ['Units moved', 'قطع اتنقلت'], ['By person', 'حسب الشخص'], ['Latest lines', 'آخر السطور'], ['Dest totes', 'توتس اتملت'], ['First → last', 'أول ← آخر'],
    ['🗂️ Assignment', '🗂️ التوزيع'], ['stopped ', 'واقف '], ['helping · main ', 'بيساعد · أساسي '], ['Last: ', 'آخر حاجة: '], [' at ', ' الساعة '], ['more stopped', 'كمان واقفين'],
    ['👥 People', '👥 الناس'], ['People —', 'الناس —'], ['All shifts', 'كل الورديات'], [' job open for ', ' جوبة مفتوحة من '], ['last scan ', 'آخر سكان من '], ['since ', 'من '], ['Activity: ', 'النشاط: '], ['Attendance date: ', 'الحضور: '],
    ['Everyone present', 'كل الحاضرين'], ['All processes', 'كل العمليات'], ['Working now', 'شغال فين دلوقتي'], ['Idle for', 'واقف بقاله'], ['Done today', 'عمل النهارده'], ['All outbound', 'كل الأوت باوند'],
    ['Did staging but not in this list', 'عمل استيدج ومش في القايمة'], ['Not present', 'مش حاضر'], ['nothing yet', 'لسه ما عملش'], ['all period', 'الفترة كلها'], ['Click for full day', 'دوس تشوف يومه كله'],
    ['Idle = worked earlier but nothing scanned for 30+ min (change it in alert settings ⚙️). Click a person to see their full day minute by minute.', 'واقف = اشتغل قبل كدا بس ماعملش أي سكان من 30 دقيقة أو أكتر (تتغير من إعدادات التنبيهات ⚙️). دوس على أي حد تشوف يومه كله بالدقيقة.'],
    ['All good — no alerts', 'كله تمام — مفيش تنبيهات'], ['Reports', 'تقارير'], ['Nobody in this filter', 'مفيش حد في الفلتر ده'], ['Show full day', 'هات يومه كله'],
    ['Data comes from the DASH BOARD STAGE sheet.', 'الأرقام جاية من شيت DASH BOARD STAGE.'],
    ['It updates when the Minutes Central script runs "🔄 Refresh all" (by hand or every 20 minutes); this page checks the sheet every minute and shows new numbers by itself. Pick a day from the list to see earlier days.', 'بتتحدّث لما سكريبت Minutes يعمل "🔄 حدّث كله" (بإيدك أو تلقائي)، والموقع بيعرض الجديد لوحده. اختار يوم من الليستة علشان تشوف الأيام اللي فاتت.'],
    ['Sortation heroes', 'أبطال السورتيشن'], ['Staging heroes', 'أبطال الاستيدج'], ['QC heroes', 'أبطال الـ QC'], ['WhatsApp message', 'رسالة واتساب'], ['Manager summary', 'ملخص المدير'], ['Sortation productivity', 'إنتاجية السورتيشن'], ['Staging productivity', 'إنتاجية الاستيدج'], ['Picking productivity', 'إنتاجية البيكينج'], ['QC productivity', 'إنتاجية الـ QC'],
    ['Is the Minutes tab open with auto refresh on?', 'تابة Minutes مفتوحة والتحديث التلقائي شغّال؟'],
    ['Warehouse Operations Dashboard', 'لوحة مؤشرات التشغيل للوير هاوس'], ['Night shift (1am–9am)', 'وردية الليل (1–9 الصبح)'], ['Morning shift (9am–5pm)', 'وردية الصبح (9–5)'], ['Evening shift (5pm–1am)', 'وردية المسا (5–1 بالليل)'],
    ['⏱️ Custom time', '⏱️ وقت مخصص'], ['All day', 'اليوم كله'], ['No overtime', 'من غير أوفر تايم'], ['h overtime', ' ساعة أوفر تايم'], ['h OT', ' ساعة أوفر'],
    ["👥 Who's where", '👥 مين فين'], ['📊 Summary', '📊 الملخص'], ['🛒 Picking', '🛒 البيكينج'], ['🏆 Sortation', '🏆 السورتيشن'], ['📦 Staging', '📦 الاستيدج'], ['🔍 QC', '🔍 الـ QC'], ['🚚 Dispatch', '🚚 الديسباتش'],
    ['Picking — done', 'البيكينج — اتعمل'], ['Sortation — done', 'السورتيشن — اتعمل'], ['Sortation — remaining', 'السورتيشن — فاضل'], ['Staging — done', 'الاستيدج — اتعمل'], ['Staging — remaining', 'الاستيدج — فاضل'], ['QC — done', 'الـ QC — اتعمل'], ['Pending Dispatch', 'مستني ديسباتش'],
    ['Loading new numbers…', 'بيحمّل الأرقام الجديدة…'], ['Minutes refreshing', 'Minutes بيحدّث'], ['⚡ Live', '⚡ متصل'], ['No data yet', 'لسه مفيش أرقام'], ['Updated just now', 'اتحدّث دلوقتي'], ['Updated ', 'اتحدّث من '],
    ['All good', 'كله تمام'], ['No alerts right now', 'مفيش تنبيهات دلوقتي'], ['Data is ', 'الأرقام عمرها '],
    ['sort jobs open over', 'جوبات سورتيشن مفتوحة أكتر من'], ['sort job open over', 'جوبة سورتيشن مفتوحة أكتر من'], ['picking jobs open over', 'جوبات بيكينج مفتوحة أكتر من'], ['picking job open over', 'جوبة بيكينج مفتوحة أكتر من'],
    ['present but no activity', 'حاضرين ومشتغلوش'], ['totes waiting for staging', 'توت مستنية استيدج'], ['for dispatch', 'للديسباتش'],
    ['Sortation heroes', 'أبطال السورتيشن'], ['Staging heroes', 'أبطال الاستيدج'], ['Manager summary', 'ملخص المدير'], ['Jobs CSV', 'الجوبات CSV'],
    ['Picking productivity', 'إنتاجية البيكينج'], ['Sortation productivity', 'إنتاجية السورتيشن'], ['Staging productivity', 'إنتاجية الاستيدج'], ['QC productivity', 'إنتاجية الـ QC'],
    ['Picking jobs open now', 'جوبات بيكينج مفتوحة دلوقتي'], ['Jobs in progress now', 'جوبات سورتيشن شغالة دلوقتي'], ['Sort job times per sorter', 'أوقات جوبات السورتيشن لكل سورتر'], ['QC job times per person', 'أوقات جوبات الـ QC لكل واحد'],
    ['By zone', 'حسب الزون'], ['Waiting for staging', 'مستني استيدج'], ['Staged by dark store', 'الاستيدج حسب الفرع'], ['Pending dispatch by branch', 'مستني ديسباتش حسب الفرع'], ['Pallets released by', 'البالتات اتقفلت بواسطة'], ['All pending pallets', 'كل البالتات المستنية'],
    ['Top pickers', 'أعلى البيكرز'], ['Top sorters', 'أعلى السورترز'], ['Top staging', 'أعلى الاستيدج'], ['Top QC', 'أعلى الـ QC'], ['See all', 'شوف الكل'],
    ['who is working where', 'مين شغال فين'], ['Hour by hour', 'ساعة بساعة'], ['Minute by minute', 'دقيقة بدقيقة'], ['Times with no work at all', 'أوقات من غير أي شغل'], ['Show full day', 'اليوم كله'], ['✕ Clear', '✕ مسح'],
    ['Not present', 'مش حاضرين'], ['Did staging but not in this list', 'عملوا استيدج ومش في الليستة'], ['No data for this period', 'مفيش داتا للفترة دي'], ['No data', 'مفيش داتا'],
    ['Working now / last seen', 'شغال فين / آخر ظهور'], ['Done this period', 'اتعمل في الفترة'], ['Picking units', 'قطع بيكينج'], ['Sortation units', 'قطع سورتيشن'], ['Staging totes', 'توتس استيدج'], ['QC totes', 'توتس QC'],
    ['Sorted / Total', 'اتعمل / الكل'], ['Until next job', 'لحد الجوبة اللي بعدها'], ['Breaks (15m+)', 'وقفات (15د+)'], ['Jobs/hour', 'جوبة/ساعة'], ['Avg per job', 'متوسط الجوبة'], ['Avg job', 'متوسط الجوبة'], ['Units/h', 'قطعة/ساعة'],
    ['Not working', 'مش شغال'], ['No activity', 'مشتغلش'], ['Picking job opened', 'فتح جوبة بيكينج'], ['Picking job closed', 'قفل جوبة بيكينج'], ['Sort job created', 'جوبة سورتيشن اتعملت'], ['Sort job started', 'بدأ جوبة سورتيشن'], ['Sort job completed', 'خلّص جوبة سورتيشن'],
    ['All pending pallets', 'كل البالتات المستنية'], ['oldest first', 'الأقدم الأول'], ['🔄 Refresh', '🔄 تحديث'], ['⚙️ Sheet', '⚙️ الشيت'], ['🔕 Off', '🔕 مقفول'], ['🔔 On', '🔔 شغّال'], ['in progress', 'شغّال'], ['pending', 'باقي'],
    ['Staged a tote', 'عمل استيدج لتوت'], ['QC started', 'بدأ QC'], ['Pallet released', 'قفل بالتة'], ['full day, all shifts', 'اليوم كله، كل الورديات'], ['first activity', 'أول حركة'], ['Pallets released', 'بالتات اتقفلت'], ['Picking jobs', 'جوبات البيكينج'], ['Sort jobs', 'جوبات السورتيشن'],
  ];
  const AR_WORDS = { Name: 'الاسم', Sorter: 'السورتر', Picker: 'البيكر', Jobs: 'جوبات', Totes: 'توتس', Units: 'قطع', Missing: 'ناقص', Excess: 'زيادة', Damaged: 'تالف', Zone: 'الزون', Opened: 'اتفتحت', Created: 'اتعملت', Started: 'بدأت', Completed: 'خلصت', Duration: 'المدة', Pending: 'باقي', Progress: 'التقدم', Branch: 'الفرع', Pallets: 'بالتات', Oldest: 'الأقدم', Released: 'اتقفلت', By: 'بواسطة', Waiting: 'مستنية', People: 'أفراد', Last: 'آخر', Planned: 'المخطط', Attendance: 'الحضور', Status: 'الحالة', Hour: 'الساعة', Time: 'الوقت', Action: 'الحركة', Details: 'التفاصيل', Gap: 'الفاصل', Working: 'شغال', released: 'بالتة', Took: 'أخدت', Fastest: 'أسرع', Slowest: 'أبطأ', Idle: 'واقف', Present: 'حاضر', Picking: 'بيكينج', Sortation: 'سورتيشن', Staging: 'استيدج', Dispatch: 'ديسباتش',
    units: 'قطعة', totes: 'توت', tote: 'توت', jobs: 'جوبة', job: 'جوبة', pallets: 'بالتة', pallet: 'بالتة', pickers: 'بيكر', associates: 'شخص', live: 'لايف', issues: 'مشاكل', zones: 'زون', actions: 'حركة', complete: 'خلص', peak: 'الذروة', present: 'حاضر', working: 'شغال', idle: 'واقف', open: 'مفتوحة', ago: '', old: '', Pallet: 'البالتة', last: 'آخر', started: 'بدأت', read: 'اتقري', people: 'شخص', branches: 'فرع' };
  const AR_WRE = new RegExp('\\b(' + Object.keys(AR_WORDS).sort((a, b) => b.length - a.length).join('|') + ')\\b', 'g');
  function trText(t) {
    for (const [en, ar] of AR_PHRASES) if (t.includes(en)) t = t.split(en).join(ar);
    return t.replace(AR_WRE, (w) => AR_WORDS[w]);
  }
  const EN_PHRASES = [
    ['الحساب: اللي فاضل ÷ (سرعة الفرد آخر ساعة × الوقت الفاضل). رقم تقريبي للمساعدة في القرار.', 'How it works: remaining ÷ (per-person speed in the last hour × time left). An estimate to help you decide.'],
    ['التوزيع الحالي كفاية — كله هيخلص قبل آخر الوردية', 'Current staffing is enough — everything finishes before the end of the shift'],
    ['الوردية خلصت أو لسه ما بدأتش', 'The shift has ended or not started yet'],
    ['ومحدش شغال عليه آخر ساعة', 'and nobody worked on it in the last hour'],
    ['كمان علشان يخلص قبل', 'more to finish before'],
    ['ممكن تنقلهم لـ', 'you can move them to'],
    ['ابعت الواقفين لـ', 'Send the idle people to'],
    ['توزيع الناس المقترح', 'Suggested staffing'],
    ['فاضل في الوردية', 'Shift time left'],
    ['السرعة آخر ساعة:', 'Speed last hour:'],
    ['هيخلص بعد:', 'Done in:'],
    ['شغالين:', 'Working:'],
    ['محتاج:', 'Needed:'],
    ['فيه زيادة', 'has extra'],
    ['فاضل فيه', 'still has'],
    ['/ساعة', '/h'],
    ['للفرد', 'per person'],
    ['فاضلة', 'left'],
    ['محتاج', 'needs'],
    [' لحد ', ' until '],
    ['(لحد', '(until'],
    ['الرقم الكبير = شغالين دلوقتي في القسم، والصغير = المخطط حسب التوزيع. ✅ في قسمه · 🌅 في قسم أول الوردية · ↔️ بيساعد في حتة تانية (عادي — مش تنبيه).', 'Big number = working in the section now, small = planned. ✅ in their section · 🌅 in their early-shift section · ↔️ helping elsewhere (normal — not an alert).'],
    ['التوزيع بيتحفظ على الجهاز ده (المتصفح ده). "ممكن يشتغل كمان في" = أقسام مسموح يتنقل لها من غير ما يتعلم ↔️. نسبة الشغل تقريبية (كل 20 قطعة ≈ توت).', 'The assignment is saved on this browser. "Can also work in" = sections they may move to without the ↔️ mark. Work share is approximate (20 units ≈ 1 tote).'],
    ['أول الوردية (لو قسمه هادي)', 'Early shift (if their section is quiet)'],
    ['ممكن يشتغل كمان في', 'Can also work in'],
    ['دلوقتي أول الوردية', 'Now: early shift'],
    ['أول الوردية = أول', 'Early shift = first'],
    ['التوزيع الأساسي', 'Basic assignment'],
    ['التوزيع العادي', 'Normal assignment'],
    ['القسم الأساسي', 'Main section'],
    ['شغال فين دلوقتي', 'Working now'],
    ['شغله النهارده', "Today's work"],
    ['لسه ما بدأش', 'Not started yet'],
    ['— اختار —', '— choose —'],
    ['زي الأساسي', 'Same as main'],
    ['حاجة تانية', 'Other'],
    ['مظبوط', 'On plan'],
    ['ناقص', 'short'],
    ['زيادة', 'extra'],
    ['الاسم', 'Name'],
    ['غايب', 'Absent'],
    ['واقف', 'Idle'],
    ['(أول ', '(first '],
    ['ساعة', 'h'],
    ['السورتيشن', 'Sortation'],
    ['الاستيدج', 'Staging'],
    ['استيدج', 'Staging'],
    ['سورت', 'Sortation'],
    ['بيك', 'Picking'],
    ['ميرج', 'Merge'],
    ['ديسباتش', 'Dispatch'],
    ['قطعة', 'units'],
    ['توت', 'totes'],
    ['الرسالة اتنسخت', 'Message copied'],
    ['س ', 'h ']
  ];
  function translatePage(root) {
    const ar = LANG() === 'ar';
    document.documentElement.setAttribute('dir', ar ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', ar ? 'ar' : 'en');
    if (!ar) { // وضع الإنجليزي: نترجم الكلام اللي مكتوب عربي في الكود (التوزيع واقتراح التوزيع)
      const r0 = root || document.getElementById('app'); if (!r0) return;
      const w0 = document.createTreeWalker(r0, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/[\u0600-\u06FF]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      const ns = []; while (w0.nextNode()) ns.push(w0.currentNode);
      for (const n of ns) { let t = n.nodeValue; for (const [a, b] of EN_PHRASES) if (t.includes(a)) t = t.split(a).join(b); t = t.replace(/(\d+)د/g, '$1m').replace(/،/g, ','); if (t !== n.nodeValue) n.nodeValue = t; }
      return;
    }
    const r = root || document.getElementById('app'); if (!r) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest('.id,.mono,script,style') ? NodeFilter.FILTER_REJECT : /[A-Za-z]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) { const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    r.querySelectorAll('[placeholder]').forEach((e) => { e.placeholder = e.placeholder.includes('Search a user') ? '🔎 دوّر بيوزر أو ID أو اسم — مثلاً mak50292mts' : e.placeholder; });
  }
  /* ===================== 🌙 الوضع الليلي ===================== */
  const THEME = () => LS('dash_theme') || 'light';
  function applyTheme() { document.documentElement.setAttribute('data-theme', THEME()); }
  applyTheme();
  // "Updated 3 min ago" — أخضر لحد 10 دقايق، أصفر لحد حد التنبيه، أحمر بعده
  function tickFresh() {
    const e = document.getElementById('fresh'); if (!e) return;
    const t = +e.dataset.ts; if (!t) { e.textContent = 'No data yet'; return; }
    const m = Math.floor((Date.now() - t) / 60000);
    e.textContent = `● Updated ${m < 1 ? 'just now' : elapsedStr(m * 60000) + ' ago'} (${new Date(t).toTimeString().slice(0, 5)})`;
    e.className = 'fresh ' + (m <= 10 ? 'f-ok' : m <= acfg().stale ? 'f-mid' : 'f-bad');
    if (LANG() === 'ar') e.textContent = trText(e.textContent);
  }
  /* ===================== ⚠️ التنبيهات ===================== */
  const ACFG_DEF = { stale: 25, sortOpen: 60, pickOpen: 45, idle: 10, penTotes: 150, palletAge: 3 };
  const ACFG_LBL = { stale: 'Data older than (min)', sortOpen: 'Sort job open longer than (min)', pickOpen: 'Picking job open longer than (min)', idle: 'Stage idle for (min)', penTotes: 'Pending staging totes over', palletAge: 'Pallet waiting longer than (hours)' };
  const acfg = () => { let o = {}; try { o = JSON.parse(LS('alert_cfg') || '{}'); } catch (e) {} if (o.idle === 30 && !o.idleV2) delete o.idle; /* الافتراضي القديم 30 → بقى 10 */ return { ...ACFG_DEF, ...o }; };
  function computeAlerts(ctx) {
    const c = acfg(), out = [], now = Date.now();
    const upd = tsMs(DATA.updatedAt);
    if (upd && now - upd > c.stale * 60000) out.push({ lv: 'red', id: 'stale', t: `Data is ${elapsedStr(now - upd)} old`, d: 'Is the Minutes tab open with auto refresh on?' });
    const so = (DATA.open || []).filter((j) => !j.lead).map((j) => ({ ...j, m: jobMs(tsMs(jobStart(j)), now) / 60000 })).filter((j) => j.m > c.sortOpen).sort((a, b) => b.m - a.m);
    if (so.length) out.push({ lv: 'red', id: 'sort:' + so.map((j) => j.id).join(','), t: `${so.length} sort job${so.length > 1 ? 's' : ''} open over ${c.sortOpen}m`, d: so.slice(0, 4).map((j) => `${nameFor(j.login).name.split(' ').slice(0, 2).join(' ')} ${elapsedStr(j.m * 60000)}`).join(' · '), go: 'sort' });
    const today = (ctx.date || '');
    const po = (DATA.pick || []).filter((j) => /progress/i.test(j.status) && (!today || j.cr.slice(0, 10) === today)).map((j) => ({ ...j, m: jobMs(tsMs(j.cr), now) / 60000 })).filter((j) => j.m > c.pickOpen).sort((a, b) => b.m - a.m);
    if (po.length) out.push({ lv: 'amber', id: 'pick:' + po.map((j) => j.job).join(','), t: `${po.length} picking job${po.length > 1 ? 's' : ''} open over ${c.pickOpen}m`, d: po.slice(0, 4).map((j) => `${nameFor(j.login).name.split(' ').slice(0, 2).join(' ')} ${elapsedStr(j.m * 60000)}`).join(' · ') });
    const W = whoCompute({ ...ctx, idleMin: c.idle });
    if (W) {
      const idle = W.pres.filter((r) => r.cls === 'idle'), none = W.pres.filter((r) => r.cls === 'none');
      // تنبيه لكل شخص كان شغال ووقف أكتر من الحد (افتراضي 10 دقايق) — أحمر بعد 30 دقيقة
      const st2 = idle.sort((a, b) => b.idleMs - a.idleMs);
      for (const r of st2.slice(0, 8)) {
        const m = Math.floor(r.idleMs / 60000), last = Object.keys(r.a).sort((x, y) => r.a[y].last - r.a[x].last)[0] || '';
        out.push({ lv: m >= 30 ? 'red' : 'amber', id: `stop:${r.k}:${Math.floor(r.lastT / 60000)}:${m >= 30 ? 2 : 1}`, t: `${r.name.split(' ').slice(0, 2).join(' ')} — stopped ${elapsedStr(r.idleMs)}`, d: `Last: ${last} at ${new Date(r.lastT).toTimeString().slice(0, 5)}`, go: 'people', q: r.id });
      }
      if (st2.length > 8) out.push({ lv: 'amber', id: 'stopmore', t: `+${st2.length - 8} more stopped ${c.idle}m+`, go: 'people' });
      if (none.length) out.push({ lv: 'amber', id: 'none:' + none.map((r) => r.k).join(','), t: `${none.length} present but no activity`, d: none.slice(0, 5).map((r) => r.name.split(' ').slice(0, 2).join(' ')).join(' · '), go: 'people' });
    }
    const pen = num((DATA.stage || {}).penTotes);
    if (pen > c.penTotes) out.push({ lv: 'amber', id: 'pen:' + Math.floor(pen / 50), t: `${fmt(pen)} totes waiting for staging`, d: `${(DATA.stage || {}).penQty || ''} units · over ${c.penTotes}` });
    const old = ((DATA.dispatch && DATA.dispatch.pallets) || []).filter((r) => num(r[6]) >= c.palletAge).sort((a, b) => num(b[6]) - num(a[6]));
    if (old.length) out.push({ lv: 'amber', id: 'pal:' + old.map((r) => r[0]).join(','), t: `${old.length} pallet${old.length > 1 ? 's' : ''} waiting ${c.palletAge}h+ for dispatch`, d: old.slice(0, 4).map((r) => `${r[2] || r[1]} ${num(r[6])}h`).join(' · ') });
    return out;
  }
  function alertsBar(list) {
    const on = LS('alert_notify') === '1';
    const items = list.map((a) => `<div class="al ${a.lv}" ${a.go ? `data-go="${a.go}"` : ''} ${a.q ? `data-q="${esc(a.q)}"` : ''} title="${esc(a.d || '')}">${a.lv === 'red' ? '🔴 ' : '🟠 '}${esc(a.t)}</div>`).join('');
    return `<div class="alerts"><span class="alh">🔔</span>${items || '<div class="al ok">✅ All good — no alerts</div>'}
      <div class="alc"><button class="g sm" id="anot" title="Desktop notification + sound for new red alerts">${on ? '🔔 On' : '🔕 Off'}</button><button class="g sm" id="acfg" title="Alert limits">⚙️</button></div></div>`;
  }
  let NOTIFIED = new Set();
  function notifyNew(list) {
    if (LS('alert_notify') !== '1') return;
    const fresh = list.filter((a) => a.lv === 'red' && !NOTIFIED.has(a.id));
    list.forEach((a) => NOTIFIED.add(a.id));
    if (!fresh.length) return;
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.35); } catch (e) {}
    try { if (window.Notification && Notification.permission === 'granted') new Notification('CAIID01 — ' + fresh[0].t, { body: fresh.map((a) => a.d || a.t).join('\n') }); } catch (e) {}
  }
  function alertSettings() {
    const c = acfg();
    const box = document.createElement('div');
    box.className = 'modal';
    box.innerHTML = `<div class="mbox"><h3>⚙️ Alert limits</h3>${Object.keys(ACFG_DEF).map((k) => `<label>${ACFG_LBL[k]}<input type="number" min="0" id="ac_${k}" value="${c[k]}"></label>`).join('')}
      <div class="mrow"><button class="g" id="ac_x">Cancel</button><button class="g" id="ac_r">Defaults</button><button id="ac_s">Save</button></div></div>`;
    document.body.appendChild(box);
    box.querySelector('#ac_x').onclick = () => box.remove();
    box.querySelector('#ac_r').onclick = () => { LS('alert_cfg', null); box.remove(); render(); };
    box.querySelector('#ac_s').onclick = () => { const o = {}; for (const k of Object.keys(ACFG_DEF)) o[k] = +box.querySelector('#ac_' + k).value || ACFG_DEF[k]; LS('alert_cfg', JSON.stringify(o)); box.remove(); render(); };
  }
  /* ===================== 📈 رسم بالساعة ===================== */
  function hourChart(title, unit, pts) {
    // pts: [{h:'02', v}]
    if (!pts.length) return `<div class="chart"><div class="ct">${title}</div><div class="empty">No data</div></div>`;
    const mx = Math.max(...pts.map((p) => p.v), 1), W = 100 / pts.length;
    const peak = pts.reduce((a, p) => (p.v > a.v ? p : a), pts[0]);
    return `<div class="chart"><div class="ct">${title} <span>${fmt(pts.reduce((a, p) => a + p.v, 0))} ${unit} · peak ${peak.h}:00</span></div>
      <div class="cbars">${pts.map((p) => `<div class="cb" style="width:${W}%" title="${p.h}:00–${p.h}:59 · ${fmt(p.v)} ${unit}"><span class="cv">${p.v ? fmt(p.v) : ''}</span><i class="${p === peak ? 'pk' : ''}" style="height:${(p.v / mx * 100).toFixed(1)}%"></i><span class="ch">${p.h}</span></div>`).join('')}</div></div>`;
  }
  function hourly(items) { // items: [{hm, v}]
    const by = {}; for (const it of items) { const h = (it.hm || '').slice(0, 2); if (!h) continue; by[h] = (by[h] || 0) + it.v; }
    const hs = Object.keys(by).sort(); if (!hs.length) return [];
    const out = []; for (let h = +hs[0]; h <= +hs[hs.length - 1]; h++) { const k = String(h).padStart(2, '0'); out.push({ h: k, v: by[k] || 0 }); }
    return out;
  }
  // حساب مين شغال / واقف / ما اشتغلش — بيستخدمه تابة Who's where والتنبيهات
  const ROSTER_SHIFT = { night: 'Night', morning: 'Morning', evening: 'Between' };
  function whoCompute(ctx) {
    const R = DATA.roster || [];
    if (!R.length) return null;
    // سب تيم Stage — والشيفت حسب الوردية المختارة فوق (Night / Morning / Evening=Between). All day أو Custom = كل الشيفتات
    const wt = LS('who_team') || 'Stage', ws = ROSTER_SHIFT[ctx.key] || '__all';
    const subs = [...new Set(R.map((r) => r.sub).filter(Boolean))].sort(), shifts = [...new Set(R.map((r) => r.shift).filter(Boolean))].sort();
    const inTeam = (r) => wt === '__all' || (wt === '__stage' ? /stage/i.test(r.sub) : r.sub === wt);
    const list = R.filter((r) => inTeam(r) && (ws === '__all' || r.shift === ws) && !/inactive/i.test(r.active));
    // النشاط في Minutes جوه الفترة المختارة
    const act = {};
    const add = (login, where, t, n, unit) => { if (!login || !t) return; const a = (act[key8(login)] ||= {}); const w = (a[where] ||= { n: 0, last: 0, unit }); w.n += n; if (t > w.last) w.last = t; };
    for (const t of ctx.stT) add(t.login, 'Staging', tsMs(t.at), 1, 'totes');
    if (ctx.sf) for (const j of ctx.sf.jobs) add(j.login, 'Sortation', tsMs(`${ctx.sf.dateIso || ctx.sf.date} ${j.done || j.created}`), j.units, 'units');
    for (const t of ctx.qcT) add(t.login, 'QC', tsMs(t.at), 1, 'totes');
    for (const p of (DATA.releases || []).filter((p) => (!ctx.date || p.at.slice(0, 10) === ctx.date) && inShift(p.at.slice(11, 16), ctx.key))) add(p.login, 'Pallets', tsMs(p.at), 1, 'released');
    if (!ctx.date || ctx.date === new Date().toLocaleDateString('en-CA')) for (const x of (DATA.xopen || []).filter((x) => x.status === 'in_progress' && x.login)) add(x.login, 'Cross dock', Math.max(tsMs(x.st || x.cr), tsMs(DATA.updatedAt) || 0), 0, 'lines'); // جوبة كروس دوك شغالة = شغال دلوقتي
    for (const x of (DATA.xdock || []).filter((x) => (!ctx.date || x.date === ctx.date) && inShift((x.st || x.cr).slice(11, 16), ctx.key))) add(x.login, 'Cross dock', tsMs(x.st || x.cr), x.put, 'lines');
    for (const m of (DATA.merges || []).filter((m) => (!ctx.date || m.at.slice(0, 10) === ctx.date) && inShift(m.at.slice(11, 16), ctx.key))) add(m.login, 'Merge', tsMs(m.at), 1, 'lines');
    const pickOpen = {};
    for (const j of (DATA.pick || []).filter((j) => (!ctx.date || j.cr.slice(0, 10) === ctx.date) && inShift((j.cl || j.cr).slice(11, 16), ctx.key))) {
      if (/progress/i.test(j.status)) pickOpen[key8(j.login)] = j; else add(j.login, 'Picking', tsMs(j.cl || j.cr), j.qty, 'units');
    }
    const openBy = {}; for (const j of DATA.open || []) openBy[key8(j.login)] = j;
    let ref = tsMs(DATA.updatedAt) || Date.now();
    for (const a of Object.values(act)) for (const v of Object.values(a)) if (v.last > ref) ref = v.last;
    const ago = (t) => elapsedStr(ref - t);
    // الميرج جاي من PACE وبيتحدّث كل ساعة تقريبًا — فبنقيس وقفة اللي آخر شغله ميرج من وقت تشغيل PACE (توقيت دبي = مصر + 2)
    const mr = String(DATA.mergeRun || '').match(/(\d{4}-\d\d-\d\d) (\d\d:\d\d)/); const mRef = mr ? tsMs(`${mr[1]} ${mr[2]}`) - (/Dubai/.test(DATA.mergeRun) ? 2 * 3600000 : 0) : 0;
    const refFor = (w) => (w === 'Merge' && mRef ? mRef : ref);
    const rows = list.map((r) => {
      const k = key8(r.id), a = act[k] || {}, op = openBy[k];
      const ws2 = Object.entries(a).sort((x, y) => y[1].last - x[1].last);
      const done = ws2.map(([w, v]) => `${w} ${fmt(v.n)} ${v.unit}`).join(' · ');
      const present = r.today in PRESENT;
      let st, where, cls;
      const pk = pickOpen[k];
      if (op) { st = 'Working'; cls = 'ok'; where = `Sortation — job started ${elapsedStr(ref - tsMs(jobStart(op)))} ago`; }
      else if (pk) { st = 'Working'; cls = 'ok'; where = `Picking — ${pk.zone || ''} job open for ${elapsedStr(ref - tsMs(pk.cr))}`; }
      else if (ws2.length && idleGap(ws2[0][1].last, refFor(ws2[0][0])) <= (ctx.idleMin || 30) * 60000) { st = 'Working'; cls = 'ok'; where = `${ws2[0][0]} — last scan ${ago(ws2[0][1].last)} ago`; }
      else if (ws2.length) { st = 'Idle'; cls = 'idle'; where = `Last: ${ws2[0][0]} — ${ago(ws2[0][1].last)} ago`; }
      else { st = present ? 'No activity' : '—'; cls = present ? 'none' : 'abs'; where = present ? 'Not seen in Picking / Sortation / Staging / QC / Pallets' : ''; }
      const lastT = ws2.length ? ws2[0][1].last : 0;
      return { ...r, k, present, st, cls, where, done, a, lastT, idleMs: cls === 'idle' ? idleGap(lastT, refFor(ws2[0][0])) : 0, nowAt: op ? 'Sortation' : pk ? 'Picking' : cls === 'ok' && ws2.length ? ws2[0][0] : '', rank: { ok: 0, idle: 1, none: 2, abs: 3 }[cls] };
    });
    const pres = rows.filter((r) => r.present || r.cls === 'ok' || r.cls === 'idle').sort((x, y) => x.rank - y.rank || x.name.localeCompare(y.name));
    const abs = rows.filter((r) => !pres.includes(r)).sort((x, y) => (x.today || 'ZZ').localeCompare(y.today || 'ZZ') || x.name.localeCompare(y.name));
    const inList = new Set(list.map((r) => key8(r.id)));
    const others = Object.entries(act).filter(([k, a]) => !inList.has(k) && a.Staging).map(([k, a]) => { const r = R.find((x) => key8(x.id) === k); return { k, name: r ? r.name : (nameFor(k.toLowerCase()).name), team: r ? `${r.sub || r.team} · ${r.shift}` : 'not in attendance sheet', n: a.Staging.n, last: a.Staging.last }; }).sort((x, y) => y.n - x.n);
    return { R, list, act, rows, pres, abs, others, ref, ago, subs, wt };
  }
  function whoTab(ctx) {
    const W = whoCompute(ctx);
    if (!W) return '<div class="card"><div class="empty">No attendance yet — press "🔄 Refresh all" in Minutes so it reads the attendance sheet.</div></div>';
    const { R, pres, abs, others, ago } = W;
    const cnt = (c) => pres.filter((r) => r.cls === c).length;
    const badge = { ok: '🟢 Working', idle: '🟡 Idle', none: '🔴 No activity', abs: '⚪' };
    const att = (r) => r.today ? `${esc(r.today)} · ${esc(PRESENT[r.today] || ABSENT[r.today] || r.today)}` : 'Not marked';
    const sel = (id, v, opts) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    return `<div class="card" style="margin-bottom:16px"><h2>👥 Stage · ${esc(ROSTER_SHIFT[ctx.key] || 'All shifts')} — who is working where <span>attendance ${esc(R[0].date || '')} (read ${esc(R[0].readAt || '')}) · activity ${esc(ctx.label)} · as of ${esc(DATA.updatedAt || '')}</span></h2>
      <div class="whof">Sub-Team: Stage · Shift: ${esc(ROSTER_SHIFT[ctx.key] || 'all shifts')} <span class="id">(change the shift at the top)</span></div>
      <div class="whos"><input id="wq" placeholder="🔎 Search a user, ID or name — e.g. mak50292mts" value="${esc(LS('who_q') || '')}"><button class="y" id="wqb">Show full day</button>${LS('who_q') ? '<button class="g" id="wqc">✕ Clear</button>' : ''}</div>
      ${LS('who_q') ? personCard(LS('who_q'), ctx) : ''}
      <div class="whok"><b>${pres.length}</b> present · <b class="g1">${cnt('ok')}</b> working · <b class="g2">${cnt('idle')}</b> idle (no scan for 30+ min) · <b class="g3">${cnt('none')}</b> no activity · <b>${abs.length}</b> not present</div>
      <table><tr><th>Name</th><th>Planned</th><th>Attendance</th><th>Status</th><th>Working now / last seen</th><th>Done this period</th></tr>
      ${pres.map((r) => `<tr class="w-${r.cls}"><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td><td>${esc(r.sub || r.team)}<div class="id">${esc(r.shift)}</div></td><td>${att(r)}</td><td><b>${badge[r.cls]}</b></td><td>${esc(r.where)}</td><td>${esc(r.done) || '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nobody present in this list</td></tr>'}
      </table>
      <p class="note">Working = did Picking, Sortation, Staging, QC or released a pallet in the last 30 minutes before the last refresh, or has a picking / sort job open now. Idle = worked earlier in this period but nothing in the last 30 minutes.</p></div>
      ${others.length ? `<div class="card" style="margin-bottom:16px"><h2>➕ Did staging but not in this list <span>${others.length} people</span></h2>
      <table><tr><th>Name</th><th>Their team / shift</th><th class="n">Totes</th><th>Last</th></tr>${others.map((o) => `<tr><td><b>${esc(o.name)}</b><div class="id">${esc(o.k)}</div></td><td>${esc(o.team)}</td><td class="n big">${fmt(o.n)}</td><td>${ago(o.last)} ago</td></tr>`).join('')}</table></div>` : ''}
      <div class="card"><h2>🚫 Not present <span>${abs.length} people</span></h2>
      <table><tr><th>Name</th><th>Planned</th><th>Attendance</th></tr>${abs.map((r) => `<tr><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td><td>${esc(r.sub || r.team)} · ${esc(r.shift)}</td><td>${att(r)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Everyone is present</td></tr>'}</table></div>`;
  }

  /* ===================== 🧭 توزيع الناس المقترح ===================== */
  const hmMin = (hm) => { const [h, m] = String(hm || '').split(':').map(Number); return isNaN(h) ? null : h * 60 + (m || 0); };
  const numOf = (v) => +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0;
  function planCompute(ctx, W) {
    const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
    const endM = hmMin(shiftTo(ctx.key)), startM = hmMin((SHIFTS[ctx.key] || SHIFTS.all).from);
    let left = endM == null ? 0 : (endM - nowM + 1440) % 1440; const span = startM == null ? 1440 : (endM - startM + 1440) % 1440;
    if (left > span) left = 0; // بره الوردية
    const recent = (hm) => { const m = hmMin(hm); return m != null && (nowM - m + 1440) % 1440 < 60; };
    const P = [];
    const mk = (key, label, icon, unit, remaining, items) => {
      const last = items.filter((x) => recent(x.hm)); const who = new Set(last.map((x) => x.login));
      const rate = last.reduce((a, x) => a + x.v, 0); // آخر ساعة
      const per = who.size ? rate / who.size : 0;
      const now = W ? W.pres.filter((r) => r.cls === 'ok' && r.nowAt === key).length : 0;
      const need = per && left ? Math.ceil(remaining / (per * left / 60)) : null;
      const eta = rate ? Math.round(remaining / rate * 60) : null;
      P.push({ key, label, icon, unit, remaining, rate, per, people: Math.max(now, who.size), need, eta, diff: need == null ? 0 : need - Math.max(now, who.size) });
    };
    if (DATA.rem) mk('Sortation', 'السورتيشن', '🏆', 'قطعة', numOf(DATA.rem.qty), ((ctx.sf && ctx.sf.jobs) || []).map((j) => ({ hm: j.done, v: j.units, login: j.login })));
    if (DATA.stage) mk('Staging', 'الاستيدج', '📦', 'توت', numOf(DATA.stage.penTotes), (ctx.stT || []).map((t) => ({ hm: t.hm, v: 1, login: t.login })));
    return { P, left, endHm: shiftTo(ctx.key) };
  }
  function planCard(ctx, W) {
    const { P, left, endHm } = planCompute(ctx, W);
    if (!P.length) return '';
    const dur = (m) => m == null ? '—' : m >= 60 ? `${Math.floor(m / 60)}س ${m % 60}د` : `${m}د`;
    const idle = W ? W.pres.filter((r) => r.cls === 'idle' || r.cls === 'none') : [];
    const short = P.filter((x) => x.diff > 0).sort((a, b) => b.diff - a.diff), extra = P.filter((x) => x.diff < 0);
    const tips = [];
    for (const x of short) {
      tips.push(`<li class="bad">${x.icon} <b>${x.label}</b> محتاج <b>${x.diff}</b> كمان علشان يخلص قبل ${esc(endHm)}</li>`);
    }
    for (const x of P) if (x.need == null && x.remaining > 0 && !x.people && left) { tips.push(`<li class="bad">${x.icon} <b>${x.label}</b> فاضل فيه ${fmt(x.remaining)} ${x.unit} ومحدش شغال عليه آخر ساعة</li>`); if (!short.length) short.push(x); }
    if (short.length && idle.length) tips.push(`<li>🟡 ابعت الواقفين لـ <b>${short[0].label}</b>: ${idle.slice(0, 6).map((r) => esc(r.name.split(' ').slice(0, 2).join(' '))).join('، ')}${idle.length > 6 ? ` و${idle.length - 6} كمان` : ''}</li>`);
    for (const x of extra) if (short.length) tips.push(`<li>${x.icon} <b>${x.label}</b> فيه زيادة <b>${-x.diff}</b> — ممكن تنقلهم لـ ${short[0].label}</li>`);
    if (!tips.length) tips.push(left ? '<li class="good">✅ التوزيع الحالي كفاية — كله هيخلص قبل آخر الوردية</li>' : '<li>⏸️ الوردية خلصت أو لسه ما بدأتش</li>');
    return `<div class="card plan"><h2>🧭 توزيع الناس المقترح <span>فاضل في الوردية ${dur(left)} (لحد ${esc(endHm)})</span></h2>
      <div class="pgrid">${P.map((x) => `<div class="pbox ${x.diff > 0 || (x.need == null && x.remaining && !x.people) ? 'bad' : x.need == null ? 'na' : 'ok'}"><div class="pt">${x.icon} ${x.label}</div>
        <div class="pv">${fmt(x.remaining)} <small>${x.unit} فاضلة</small></div>
        <div class="pl">السرعة آخر ساعة: <b>${fmt(x.rate)}</b> ${x.unit}/ساعة · <b>${x.per ? fmt(x.per) : '—'}</b> للفرد</div>
        <div class="pl">شغالين: <b>${x.people}</b> · محتاج: <b>${x.need == null ? '—' : x.need}</b> · هيخلص بعد: <b>${dur(x.eta)}</b></div></div>`).join('')}</div>
      <ul class="tips">${tips.join('')}</ul>
      <p class="note">الحساب: اللي فاضل ÷ (سرعة الفرد آخر ساعة × الوقت الفاضل). رقم تقريبي للمساعدة في القرار.</p></div>`;
  }

  /* ===================== 💬 رسالة واتساب ===================== */
  function waText(c) {
    const W = c.W, sh = { night: 'وردية النايت', morning: 'وردية الصبح', evening: 'وردية المسا', all: 'اليوم كله', custom: 'وقت مخصص' }[c.key] || '';
    const now = new Date(), t = now.toTimeString().slice(0, 5), d = `${now.getDate()}/${now.getMonth() + 1}`;
    const top = (list, val) => list[0] ? `${list[0].name.split(' ').slice(0, 2).join(' ')} (${fmt(val(list[0]))})` : '—';
    const L = [`📊 *CAIID01 — ${sh}*  ${d} · ${t}`, '',
      `🛒 بيك: *${fmt(c.pick)}* قطعة`,
      `🏆 سورتيشن: *${fmt(c.sU)}* قطعة${DATA.rem ? ` — فاضل ${fmt(numOf(DATA.rem.qty))}` : ''}`,
      `📦 استيدج: *${fmt(c.stTotes)}* توت${DATA.stage ? ` — فاضل ${DATA.stage.penTotes}` : ''}`,
      `🔍 QC: *${fmt(c.qcQ)}* قطعة · ${c.qcIss} مشكلة`];
    if (DATA.dispatch) L.push(`🚚 جاهز للديسباتش: ${fmt(DATA.dispatch.pallets.reduce((t2, r) => t2 + r[3], 0))} قطعة · ${DATA.dispatch.pallets.length} بالتة`);
    if (W) { const n = (k) => W.pres.filter((r) => r.cls === k).length; L.push('', `👥 الحضور: ${W.pres.length} — 🟢 ${n('ok')} شغال · 🟡 ${n('idle')} واقف · 🔴 ${n('none')} مشتغلش · 🚫 ${W.abs.length} غايب`); }
    L.push('', '🥇 *الأبطال*', `سورتيشن: ${top(c.sp, (p) => p.units)}`, `استيدج: ${top(c.gp, (p) => p.totes)}`, `QC: ${top(c.qp, (p) => p.qty)}`);
    return L.join('\n');
  }






  /* ===================== ☕ مواعيد البريك ===================== */
  // BRK = { night: [['04:00','04:30']], morning: [...], evening: [...] } + بريك دلوقتي مؤقت { until, from }
  const BRK = () => { try { return JSON.parse(LS('breaks') || '{}'); } catch (e) { return {}; } };
  const brkSave = (o) => LS('breaks', JSON.stringify(o));
  // كل فترات البريك (ms) اللي بتقع بين a و b — مواعيد ثابتة لكل الورديات + البريك المؤقت
  function breakWins(a, b) {
    const B = BRK(), out = [], d0 = new Date(a); d0.setHours(0, 0, 0, 0);
    for (let day = d0.getTime() - 864e5; day <= b; day += 864e5) for (const k of ['night', 'morning', 'evening']) for (const [f, t] of B[k] || []) {
      const fm = hmMin(f), tm = hmMin(t); if (fm == null || tm == null) continue;
      const s0 = day + fm * 60000, e0 = day + (tm > fm ? tm : tm + 1440) * 60000; if (e0 > a && s0 < b) out.push([s0, e0]);
    }
    if (B.now && B.now.until > a && B.now.from < b) out.push([B.now.from, B.now.until]);
    return out;
  }
  const brkOverlap = (a, b) => { if (!(b > a)) return 0; let o = 0; for (const [x, y] of breakWins(a, b)) o += Math.max(0, Math.min(b, y) - Math.max(a, x)); return Math.min(o, b - a); };
  const idleGap = (last, ref) => (ref - last) - brkOverlap(last, ref); // الوقفة من غير وقت البريك
  const onBreakNow = () => breakWins(Date.now() - 1, Date.now()).length > 0;
  function breakPanel(key) {
    const B = BRK(), shifts = [['night', 'Night shift (1am–9am)'], ['morning', 'Morning shift (9am–5pm)'], ['evening', 'Evening shift (5pm–1am)']];
    const now = B.now && B.now.until > Date.now() ? B.now : null;
    return `<div class="bkp" id="bkp"><div class="bkh"><b>☕ Break times</b><button class="g" id="bkx">✕</button></div>
      <div class="bknow">${now ? `<span class="st idle">☕ Break on until ${new Date(now.until).toTimeString().slice(0, 5)}</span> <button class="g" id="bkend">End break</button>` : `Start a break now: ${[15, 30, 45, 60].map((m) => `<button class="chip" data-bknow="${m}">${m}m</button>`).join('')}`}</div>
      ${shifts.map(([k, l]) => `<div class="bks ${k === key ? 'cur' : ''}"><div class="bkt">${l}${k === key ? ' (selected)' : ''}</div>
        ${(B[k] || []).map(([f, t], i) => `<div class="bkr"><input type="time" value="${f}" data-bk="${k}" data-i="${i}" data-f="0"> → <input type="time" value="${t}" data-bk="${k}" data-i="${i}" data-f="1"><button class="g" data-bkdel="${k}" data-i="${i}">🗑</button></div>`).join('')}
        <button class="chip" data-bkadd="${k}">+ Add break</button></div>`).join('')}
      <p class="note">During a break, nobody counts as stopped, no stop alerts, and break time isn't counted in work time or stops. Saved on this browser.</p></div>`;
  }

  /* ===================== ⏱️ وقت الشغل الفعلي ===================== */
  // كل حدث (توت استيدج، سطر ميرج، QC، ريليز) = دقيقة شغل، والجوبات (سورت/بيك) من بدايتها لنهايتها؛ وأي فجوة أقل من حد الوقفة بتتحسب شغل
  function personIntervals(k, date) {
    const iv = [], ptE = (t, p) => { if (t) iv.push([t - 60000, t, p]); }, inD = (at) => !date || String(at || '').slice(0, 10) === date;
    for (const r of ((DATA.stageTotes && DATA.stageTotes.rows) || [])) if (key8(r[0]) === k && inD(r[5])) ptE(tsMs(r[5]), 'Staging');
    for (const d of Object.keys(DATA.byDate || {})) if (!date || d === date) for (const j of DATA.byDate[d]) if (key8(j.login) === k) { const a = tsMs(`${d} ${j.started || j.created}`), b = tsMs(`${d} ${j.done}`); if (a && b) iv.push(b >= a ? [a, b, 'Sortation'] : [a, b + 864e5, 'Sortation']); }
    for (const j of DATA.pick || []) if (key8(j.login) === k && inD(j.cr)) { const a = tsMs(j.cr), b = tsMs(j.cl) || 0; if (a && b >= a) iv.push([a, b, 'Picking']); else ptE(a, 'Picking'); }
    for (const t of DATA.qc || []) if (key8(t.login) === k && inD(t.at)) ptE(tsMs(t.at), 'QC');
    for (const m of DATA.merges || []) if (key8(m.login) === k && inD(m.at)) ptE(tsMs(m.at), 'Merge');
    for (const x of DATA.xdock || []) if (key8(x.login) === k && (!date || x.date === date)) ptE(tsMs(x.st || x.cr), 'Cross dock');
    for (const p of DATA.releases || []) if (key8(p.login) === k && inD(p.at)) ptE(tsMs(p.at), 'Pallets');
    return iv.sort((a, b) => a[0] - b[0]);
  }
  function workTime(k, date, from, to, proc) { // from/to ms اختياري (حدود الوردية) · proc = قسم واحد بس
    const gap = acfg().idle * 60000; let iv = personIntervals(k, date); if (proc) iv = iv.filter((x) => x[2] === proc);
    if (from) iv = iv.map(([a, b]) => [Math.max(a, from), Math.min(b, to || b)]).filter(([a, b]) => b > a);
    if (!iv.length) return { act: 0, span: 0, pct: 0, stops: 0, longest: 0, first: 0, last: 0 };
    let act = 0, cs = iv[0][0], ce = iv[0][1], stops = 0, longest = 0;
    for (const [a, b] of iv.slice(1)) { const g = a - ce - brkOverlap(ce, a); if (g <= gap) ce = Math.max(ce, b); else { act += ce - cs - brkOverlap(cs, ce); stops++; if (g > longest) longest = g; cs = a; ce = b; } }
    act += ce - cs - brkOverlap(cs, ce);
    const first = iv[0][0], last = Math.max(...iv.map((x) => x[1])), span = last - first - brkOverlap(first, last);
    return { act, span, pct: span ? Math.round(act / span * 100) : 100, stops, longest, first, last };
  }
  const hm2 = (ms) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
  function shiftBounds(key, date) { const sh = SHIFTS[key]; if (!sh || key === 'all' || !date) return [0, 0]; const a = tsMs(`${date} ${sh.from}`); let b = tsMs(`${date} ${shiftTo(key)}`); if (b <= a) b += 864e5; return [a, b + 59000]; }


  /* ===================== ⏱️ ساعات الشغل على السيستم لكل فرد ===================== */
  // نقسّم ساعات الشغل على الأقسام من غير تكرار: كل دقيقة بتتحسب لقسم واحد بس
  // (السكان المباشر أولى من جوبة مفتوحة؛ والفجوات القصيرة بتتحسب للقسم اللي قبلها) — فالمجموع = ساعات الشغل بالظبط
  function splitByProcess(k, date, from, to, total) {
    let iv = personIntervals(k, date); if (from) iv = iv.map(([a, b, p]) => [Math.max(a, from), Math.min(b, to || b), p]).filter(([a, b]) => b > a);
    if (!iv.length) return [];
    const M = 60000, t0 = Math.floor(Math.min(...iv.map((x) => x[0])) / M), t1 = Math.ceil(Math.max(...iv.map((x) => x[1])) / M), n = t1 - t0;
    if (n <= 0 || n > 3 * 1440) return [];
    const own = new Array(n).fill(null), pri = new Array(n).fill(-1);
    for (const [a, b, p] of iv) { const point = b - a <= M, w = point ? 2 : 1; for (let m = Math.floor(a / M) - t0; m < Math.ceil(b / M) - t0; m++) if (m >= 0 && m < n && w >= pri[m]) { own[m] = p; pri[m] = w; } }
    const gap = acfg().idle, cnt = {}; let last = null, run = 0;
    for (let m = 0; m < n; m++) {
      if (own[m]) { if (last && run && run <= gap) cnt[last] = (cnt[last] || 0) + run; run = 0; last = own[m]; if (!brkOverlap((t0 + m) * M, (t0 + m + 1) * M)) cnt[last] = (cnt[last] || 0) + 1; }
      else if (last && !brkOverlap((t0 + m) * M, (t0 + m + 1) * M)) run++;
    }
    let out = Object.entries(cnt).map(([p, mins]) => [p, mins * M]).sort((a, b) => b[1] - a[1]);
    const sum = out.reduce((a, x) => a + x[1], 0); if (sum && total) out = out.map(([p, v]) => [p, Math.round(v / sum * total / M) * M]); // نظبط التقريب علشان المجموع = الإجمالي
    return out.filter(([, v]) => v > 0);
  }
  function hoursTab(key, date, label) {
    const [b0, b1] = shiftBounds(key, date), to = b1 ? Math.min(b1, Date.now()) : 0;
    // كل اللي عمل أي حركة على السيستم في اليوم ده (من كل المصادر)
    const L = new Set(), RAW = {}, addL = (l) => { if (l) { L.add(key8(l)); if (!RAW[key8(l)] || String(l).length > RAW[key8(l)].length) RAW[key8(l)] = l; } }, inD = (at) => String(at || '').slice(0, 10) === date;
    for (const r of ((DATA.stageTotes && DATA.stageTotes.rows) || [])) if (inD(r[5])) addL(r[0]);
    for (const j of ((DATA.byDate || {})[date] || [])) addL(j.login);
    for (const j of DATA.pick || []) if (inD(j.cr)) addL(j.login);
    for (const t of DATA.qc || []) if (inD(t.at)) addL(t.login);
    for (const m of DATA.merges || []) if (inD(m.at)) addL(m.login);
    for (const x of DATA.xdock || []) if (x.date === date) addL(x.login);
    for (const p of DATA.releases || []) if (inD(p.at)) addL(p.login);
    const RT = {}; for (const r of DATA.roster || []) RT[key8(r.id)] = r;
    const team = LS('hr_team') || 'all';
    const PR = ['Picking', 'Sortation', 'Cross dock', 'Staging', 'QC', 'Merge', 'Pallets'];
    let rows = [...L].map((k) => {
      const w = workTime(k, date, b0, to); if (!w.act) return null;
      const n = nameFor(RAW[k] || k), r = RT[k] || {};
      const per = splitByProcess(k, date, b0, to, w.act);
      return { k, name: (r.name && r.name.length > (n.name || '').length ? r.name : n.name) || RAW[k], id: r.id || n.id || k, team: r.sub || r.team || '', shift: r.shift || '', w, per };
    }).filter(Boolean);
    const teams = [...new Set(rows.map((r) => r.team).filter(Boolean))].sort();
    if (team !== 'all') rows = rows.filter((r) => (team === '__none' ? !r.team : r.team === team));
    rows.sort((a, b) => b.w.act - a.w.act);
    const tot = rows.reduce((a, r) => a + r.w.act, 0), span = rows.reduce((a, r) => a + r.w.span, 0);
    const avg = rows.length ? tot / rows.length : 0, pc = (x) => (x >= 80 ? 'good' : x >= 60 ? 'mid' : 'bad');
    const SH = 8 * 3600000; // الوردية كاملة 8 ساعات ثابتة — شغل الأوفر تايم بيتحسب ضمن ساعات الشغل
    const shp = (a) => Math.round(a / SH * 100);
    const top = rows[0] ? rows[0].w.act : 1;
    return `<div class="kpis k4">${[['People on the system', rows.length, esc(label)], ['Total working hours', hm2(tot), 'sum of everyone'], ['Average per person', hm2(avg), 'working hours'], ['Of the full shift', rows.length ? shp(avg) + '%' : '—', `average of ${hm2(SH)} shift`]].map(([k, v, d], i) => `<div class="kpi ${i === 0 ? 'dark' : ''}"><span class="kic">⏱️</span><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
      <div class="card"><div class="phd"><h2>⏱️ System working hours per person <span>${esc(label)} · ${esc(date)}</span></h2>
        <select id="hrt"><option value="all">All teams</option>${teams.map((t) => `<option ${t === team ? 'selected' : ''}>${esc(t)}</option>`).join('')}<option value="__none" ${team === '__none' ? 'selected' : ''}>Not in attendance</option></select></div>
      <div style="overflow-x:auto"><table><tr><th class="n">#</th><th>Name</th><th>Team</th><th class="n">First scan</th><th class="n">Last scan</th><th class="n">Working hours</th><th style="width:14%"></th><th class="n">Short of shift</th><th class="n">Of ${hm2(SH)}</th><th class="n">Idle</th><th class="n">Stops</th><th>Hours by process</th></tr>
      ${rows.map((r, i) => { const p = r.w.span ? Math.min(100, Math.round(r.w.act / r.w.span * 100)) : 100;
        return `<tr class="prow" data-q="${esc(r.id)}"><td class="n">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td><td>${esc(r.team)}${r.shift ? `<div class="id">${esc(r.shift)}</div>` : ''}</td>
        <td class="n">${new Date(r.w.first).toTimeString().slice(0, 5)}</td><td class="n">${new Date(r.w.last).toTimeString().slice(0, 5)}</td>
        <td class="n big">${hm2(r.w.act)}</td><td><div class="bar"><i style="width:${(r.w.act / top * 100).toFixed(1)}%"></i></div></td>
        <td class="n ${SH - r.w.act > 2 * 3600000 ? 'late' : ''}">${r.w.act >= SH ? '✓' : hm2(SH - r.w.act)}</td><td class="n"><span class="wp ${pc(shp(r.w.act))}">${shp(r.w.act)}%</span></td><td class="n">${hm2(Math.max(0, r.w.span - r.w.act))}</td><td class="n">${r.w.stops || ''}</td>
        <td>${r.per.map(([k, a]) => `<span class="pc">${PIC[k] || ''} ${hm2(a)}</span>`).join('')}</td></tr>`; }).join('') || '<tr><td colspan="12" class="empty">Nobody on the system in this period</td></tr>'}
      ${rows.length ? `<tr class="tot"><td></td><td><b>Total · ${rows.length} people</b></td><td></td><td></td><td></td><td class="n big"><b>${hm2(tot)}</b></td><td></td><td class="n">${hm2(Math.max(0, SH * rows.length - tot))}</td><td class="n">${shp(avg)}%</td><td class="n">${hm2(Math.max(0, span - tot))}</td><td></td><td></td></tr>` : ''}</table></div>
      <p class="note">Working hours = time actually working on the system: jobs from start to close plus every scan, with gaps under ${acfg().idle} min counted as work and break time not counted. Of shift = working hours ÷ full 8-hour shift (work done in overtime counts toward it); Short of shift = what's left to reach 8 hours. Idle = time between first and last scan with no work. Counted inside the selected shift (with overtime); hours by process add up exactly to the working hours (when two things overlap, each minute goes to one process — a direct scan wins over an open job).</p></div>`;
  }

  /* ===================== 📅 ملخص الأسبوع ===================== */
  function weekTab(ctx) {
    const W = whoCompute(ctx);
    if (!W) return '<div class="card"><div class="empty">No attendance yet — press "🔄 Refresh" in Minutes.</div></div>';
    const today = ctx.date || new Date().toISOString().slice(0, 10);
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(tsMs(today + ' 12:00') - i * 864e5); days.push(d.toISOString().slice(0, 10)); }
    const people = [...W.pres, ...W.abs];
    const RA = {}; for (const r of DATA.rosterAll || []) (RA[r.date] ||= {})[key8(r.id)] = r.today;
    const hasRoster = days.filter((d) => RA[d]);
    const sum = (arr) => arr.reduce((a, b) => a + b, 0);
    const rows = people.map((r) => {
      const k = r.k, per = days.map((d) => {
        const st = ((DATA.stageTotes && DATA.stageTotes.rows) || []).filter((t) => key8(t[0]) === k && String(t[5]).slice(0, 10) === d).length;
        const so = sum(((DATA.byDate || {})[d] || []).filter((j) => key8(j.login) === k).map((j) => j.units));
        const pk = sum((DATA.pick || []).filter((j) => key8(j.login) === k && j.cr.slice(0, 10) === d && j.cl).map((j) => j.qty));
        const qc = (DATA.qc || []).filter((t) => key8(t.login) === k && t.at.slice(0, 10) === d).length;
        const mg = (DATA.merges || []).filter((m) => key8(m.login) === k && m.at.slice(0, 10) === d).length;
        const wt = workTime(k, d);
        const att = RA[d] ? (RA[d][k] || '') : null;
        return { d, st, so, pk, qc, mg, wt, att, worked: wt.act > 0 };
      });
      const pres = per.filter((x) => x.att != null && x.att in PRESENT).length, abs = per.filter((x) => x.att != null && x.att && !(x.att in PRESENT) && x.att !== 'WO').length;
      const wd = per.filter((x) => x.worked), act = sum(wd.map((x) => x.wt.act)), span = sum(wd.map((x) => x.wt.span));
      const long = sum(wd.map((x) => x.wt.stops)), longest = Math.max(0, ...wd.map((x) => x.wt.longest));
      return { r, per, pres, abs, wd: wd.length, act, pct: span ? Math.round(act / span * 100) : 0, long, longest, tot: { st: sum(per.map((x) => x.st)), so: sum(per.map((x) => x.so)), pk: sum(per.map((x) => x.pk)), qc: sum(per.map((x) => x.qc)), mg: sum(per.map((x) => x.mg)) } };
    }).sort((a, b) => b.wd - a.wd || b.pct - a.pct);
    const cell = (x) => { const c = x.att == null ? '' : x.att in PRESENT ? 'p' : x.att === 'WO' ? 'wo' : x.att ? 'a' : ''; return `<td class="wd ${c} ${x.worked ? 'w' : ''}" title="${x.d}${x.att ? ' · ' + x.att : ''}${x.worked ? ' · worked ' + hm2(x.wt.act) : ''}">${x.worked ? `${x.wt.pct}%` : x.att || '·'}</td>`; };
    const pctCls = (p) => p >= 80 ? 'good' : p >= 60 ? 'mid' : 'bad';
    const top = rows.filter((x) => x.wd >= 2);
    const steady = [...top].sort((a, b) => b.pct - a.pct).slice(0, 3), stoppy = [...top].sort((a, b) => b.long - a.long).slice(0, 3), absent = [...rows].filter((x) => x.abs).sort((a, b) => b.abs - a.abs).slice(0, 3);
    const box = (t, list, val) => `<div class="wbox"><div class="t">${t}</div>${list.map((x) => `<div class="wr"><b>${esc(x.r.name.split(' ').slice(0, 2).join(' '))}</b><span>${val(x)}</span></div>`).join('') || '<div class="muted">—</div>'}</div>`;
    return `<div class="card"><div class="phd"><h2>📅 Week summary <span>${days[0]} → ${days[6]} · ${esc(LS('who_team') || 'Stage')}</span></h2></div>
      <div class="wboxes">${box('🏅 Most steady (work time %)', steady, (x) => x.pct + '%')}${box('⏸ Most stops (10m+)', stoppy, (x) => `${x.long} stops · longest ${hm2(x.longest)}`)}${box('🚫 Most absent', absent, (x) => `${x.abs} days`)}</div>
      <div style="overflow-x:auto"><table class="wtab"><tr><th>Name</th>${days.map((d) => `<th class="n">${new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</th>`).join('')}<th class="n">Days worked</th><th class="n">Present / absent</th><th class="n">Work time</th><th class="n">Stops</th><th>Output</th></tr>
      ${rows.map((x) => `<tr class="prow" data-q="${esc(x.r.id)}"><td><b>${esc(x.r.name)}</b><div class="id">${esc(x.r.id)}</div></td>${x.per.map(cell).join('')}<td class="n big">${x.wd}</td><td class="n">${x.pres} / ${x.abs}</td><td class="n"><span class="wp ${pctCls(x.pct)}">${x.wd ? x.pct + '%' : '—'}</span><div class="id">${x.wd ? hm2(x.act) : ''}</div></td><td class="n">${x.long || ''}</td>
        <td>${[['🛒', x.tot.pk, 'u'], ['🏆', x.tot.so, 'u'], ['📦', x.tot.st, 't'], ['🔍', x.tot.qc, 't'], ['🔀', x.tot.mg, 'l']].filter((y) => y[1]).map(([i, v, u]) => `<span class="pc">${i} ${fmt(v)}<i>${u}</i></span>`).join('') || '<span class="muted">—</span>'}</td></tr>`).join('')}</table></div>
      <p class="note">Each day shows the work-time % (time actually working ÷ time from first to last scan), or the attendance code. Work time = jobs from start to close + every scan, with gaps under ${acfg().idle} min counted as work. Stops = gaps of ${acfg().idle}+ min. Attendance history starts from ${hasRoster[0] || 'today'} (the sheet now keeps it); staging history also builds up from now on.</p></div>`;
  }

  /* ===================== 🔍 مشاكل الـ QC → مين السورتر / الاستيدجر ===================== */
  function qcIssues(qcT) {
    const bad = qcT.filter((t) => t.missing + t.excess + t.damaged > 0);
    if (!bad.length) return '<div class="card" style="margin-top:14px"><h2>🧩 QC issues traced <span>no missing / excess / damaged in this period</span></h2></div>';
    const base = (x) => String(x || '').replace(/_v\d+$/i, '').toUpperCase();
    const sortBy = {}, stageBy = {};
    for (const d of Object.keys(DATA.byDate || {})) for (const j of DATA.byDate[d]) for (const t of j.dt || []) { const e = { login: j.login, at: tsMs(`${d} ${j.done}`), job: j.id }; (sortBy[t.toUpperCase()] ||= []).push(e); (sortBy[base(t)] ||= []).push(e); }
    for (const x of DATA.xdock || []) for (const t of x.dt) { const e = { login: x.login, at: tsMs(x.st || x.cr), job: x.id }; (sortBy[t.toUpperCase()] ||= []).push(e); (sortBy[base(t)] ||= []).push(e); }
    for (const r of ((DATA.stageTotes && DATA.stageTotes.rows) || [])) if (r[8]) { const e = { login: r[0], at: tsMs(r[5]) }; (stageBy[String(r[8]).toUpperCase()] ||= []).push(e); (stageBy[base(r[8])] ||= []).push(e); }
    const pick = (map, tote, at) => { const L = map[String(tote).toUpperCase()] || map[base(tote)] || []; const before = L.filter((e) => !at || e.at <= at + 3600000).sort((a, b) => b.at - a.at); return before[0] || L[0] || null; };
    const P = {}, add = (role, login, t) => { if (!login) return; const a = (P[role + key8(login)] ||= { role, login, totes: 0, mis: 0, exc: 0, dmg: 0 }); a.totes++; a.mis += t.missing; a.exc += t.excess; a.dmg += t.damaged; };
    let linked = 0;
    const rows = bad.sort((a, b) => b.at.localeCompare(a.at)).map((t) => { const so = pick(sortBy, t.tote, tsMs(t.at)), sg = pick(stageBy, t.tote, tsMs(t.at)); if (so || sg) linked++; add('Sorter', so && so.login, t); add('Stager', sg && sg.login, t);
      const nm = (e) => e ? `${esc(nameFor(e.login).name.split(' ').slice(0, 2).join(' '))}<div class="id">${esc(e.login)}</div>` : '<span class="muted">—</span>';
      return `<tr><td>${t.at.slice(11, 16)}</td><td class="mono">${esc(t.tote)}</td><td>${esc(nameFor(t.login).name.split(' ').slice(0, 2).join(' '))}</td><td class="n">${t.missing || ''}</td><td class="n">${t.excess || ''}</td><td class="n">${t.damaged || ''}</td><td>${nm(so)}</td><td>${nm(sg)}</td></tr>`; }).join('');
    const ppl = Object.values(P).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.totes - x.totes || (y.mis + y.exc + y.dmg) - (x.mis + x.exc + x.dmg));
    return `<div class="card" style="margin-top:14px"><h2>🧩 QC issues traced <span>${bad.length} totes with issues · ${linked} linked to a sorter / stager</span></h2>
      <h3 style="margin:8px 0 6px">Who the issues came from</h3>
      <table><tr><th>Role</th><th>Name</th><th class="n">Totes with issues</th><th class="n">Missing</th><th class="n">Excess</th><th class="n">Damaged</th></tr>
      ${ppl.map((a) => `<tr class="prow" data-q="${esc(a.id)}"><td>${a.role === 'Sorter' ? '🏆 Sorter' : '📦 Stager'}</td><td><b>${esc(a.name)}</b><div class="id">${esc(a.id)}</div></td><td class="n big">${a.totes}</td><td class="n">${a.mis || ''}</td><td class="n">${a.exc || ''}</td><td class="n">${a.dmg || ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Not linked yet — the sheet starts keeping the totes each sorter filled from the next Refresh</td></tr>'}</table>
      <details class="fold" style="margin-top:12px"><summary>📋 Each tote <b>${bad.length}</b></summary>
      <table><tr><th>QC time</th><th>Tote</th><th>QC by</th><th class="n">Missing</th><th class="n">Excess</th><th class="n">Damaged</th><th>Sorted by</th><th>Staged by</th></tr>${rows}</table></details>
      <p class="note">The tote QC checked is matched to the sort job that filled it (destination totes in the Sortation export) and to who staged it (Staging export). Picker isn't linked yet: Minutes doesn't give which picking job fed each tote.</p></div>`;
  }

  /* ===================== 📤 بالتات الريليز ===================== */
  function releaseTab(ctx) {
    const L = (DATA.releases || []).filter((p) => p.at && (!ctx.date || p.at.slice(0, 10) === ctx.date) && inShift(p.at.slice(11, 16), ctx.key)).sort((a, b) => b.at.localeCompare(a.at));
    if (!(DATA.releases || []).length) return '<div class="card"><div class="empty">No pallet releases yet — press "🔄 Refresh" in Minutes.</div></div>';
    const ref = Math.max(tsMs(DATA.updatedAt) || 0, ...L.map((p) => tsMs(p.at))), idleM = acfg().idle;
    const by = {};
    for (const p of L) { const a = (by[key8(p.login)] ||= { login: p.login, n: 0, qty: 0, totes: 0, ds: new Set(), first: p.at, last: p.at }); a.n++; a.qty += p.qty; a.totes += p.totes; a.ds.add(p.ds); if (p.at < a.first) a.first = p.at; if (p.at > a.last) a.last = p.at; }
    const P = Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.n - x.n || y.qty - x.qty);
    const rowsP = P.map((p, i) => { const ago = ref - tsMs(p.last), on = ago <= idleM * 60000;
      return `<tr class="prow" data-q="${esc(p.id)}"><td class="n">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n big">${p.n}</td><td class="n">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td><td class="n">${p.ds.size}</td><td>${p.first.slice(11, 16)} → ${p.last.slice(11, 16)}</td><td>${on ? '<span class="st ok">🟢 Working</span>' : `<span class="st idle">🟡 ${elapsedStr(ago)}</span>`}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No releases in this period</td></tr>';
    const raw = L.slice(0, 150).map((p) => `<tr><td>${p.at.slice(11, 16)}</td><td class="mono">${esc(p.pallet)}</td><td>${esc(nameFor(p.login).name)}<div class="id">${esc(p.login)}</div></td><td>${esc(DS_NAMES[p.ds] || p.branch || p.ds)}<div class="id">${esc(p.ds)}</div></td><td class="n">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td></tr>`).join('');
    const kp = [['Pallets released', fmt(L.length), `${new Set(L.map((p) => p.ds)).size} branches`], ['Totes', fmt(L.reduce((a, p) => a + p.totes, 0)), 'on released pallets'], ['Units', fmt(L.reduce((a, p) => a + p.qty, 0)), 'qty'], ['People', P.length, `${P.filter((p) => ref - tsMs(p.last) <= idleM * 60000).length} working now`]];
    return `<div class="card"><div class="phd"><h2>📤 Pallet release <span>${esc(ctx.label)}</span></h2></div>
      <div class="kpis k4">${kp.map(([k, v, d], i) => `<div class="kpi ${i === 0 ? 'dark' : ''}"><span class="kic">📤</span><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
      <div class="charts" style="grid-template-columns:1fr">${hourChart('📤 Pallets released per hour', 'pallets', hourly(L.map((p) => ({ hm: p.at.slice(11, 16), v: 1 }))))}</div>
      <h3 style="margin:14px 0 6px">By person</h3>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Pallets</th><th class="n">Totes</th><th class="n">Units</th><th class="n">Branches</th><th>First → last</th><th>Now</th></tr>${rowsP}</table>
      <details class="fold" style="margin-top:12px"><summary>📋 Latest releases <b>${Math.min(L.length, 150)} of ${fmt(L.length)}</b></summary>
      <table><tr><th>Time</th><th>Pallet</th><th>Released by</th><th>Branch</th><th class="n">Totes</th><th class="n">Units</th></tr>${raw}</table></details>
      <p class="note">Source: Minutes › Pending Dispatch › pallet details (Released By / Released At). A pallet is counted once the script has seen it in Pending Dispatch — keep auto refresh on so pallets dispatched quickly aren't missed.</p></div>`;
  }

  /* ===================== 🔀 الميرج (Partial / Full) ===================== */
  function mergeTab(ctx) {
    const all = (DATA.merges || []).filter((m) => (!ctx.date || m.at.slice(0, 10) === ctx.date) && inShift(m.at.slice(11, 16), ctx.key));
    if (!DATA.merges || !DATA.merges.length) return '<div class="card"><div class="empty">No merge data yet — press "🔄 Refresh" in Minutes (it reads PACE Live Performance in AI Studio). The first time, Tampermonkey asks to allow minutes-aistudio.noon.team — choose "Always allow".</div></div>';
    const ty = LS('mg_type') || 'partial', wh = LS('mg_wh') || 'all';
    const L = all.filter((m) => (ty === 'all' || m.type === ty) && (wh === 'all' || m.wh === wh)).sort((a, b) => b.at.localeCompare(a.at));
    const ref = Math.max(tsMs(DATA.updatedAt) || 0, ...L.map((m) => tsMs(m.at)));
    const by = {};
    for (const m of L) { const a = (by[key8(m.login)] ||= { login: m.login, lines: 0, qty: 0, src: new Set(), emptied: new Set(), dst: new Set(), first: m.at, last: m.at }); a.lines++; a.qty += m.q; a.src.add(m.st); a.dst.add(m.dt); if (/merged/i.test(m.ss)) a.emptied.add(m.st); if (m.at < a.first) a.first = m.at; if (m.at > a.last) a.last = m.at; }
    const P = Object.values(by).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.lines - x.lines);
    const emptied = new Set(L.filter((m) => /merged/i.test(m.ss)).map((m) => m.st)).size;
    const idleM = acfg().idle;
    const chip = (k, v, cur, l) => `<button class="chip ${cur === v ? 'on' : ''}" data-${k}="${v}">${l}</button>`;
    const rowsP = P.map((p, i) => { const ago = ref - tsMs(p.last), on = ago <= idleM * 60000;
      return `<tr class="prow" data-q="${esc(p.id)}"><td class="n">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n big">${fmt(p.lines)}</td><td class="n">${fmt(p.emptied.size)}</td><td class="n">${fmt(p.dst.size)}</td><td class="n">${fmt(p.qty)}</td><td>${p.first.slice(11, 16)} → ${p.last.slice(11, 16)}</td><td>${on ? '<span class="st ok">🟢 Working</span>' : `<span class="st idle">🟡 ${elapsedStr(ago)}</span>`}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No merges in this period</td></tr>';
    const raw = L.slice(0, 150).map((m) => `<tr><td>${m.at.slice(11, 16)}</td><td>${esc(nameFor(m.login).name)}<div class="id">${esc(m.login)}</div></td><td class="mono">${esc(m.st)}</td><td>${esc(m.ss)}</td><td class="mono">${esc(m.dt)}</td><td>${esc(m.ds)}</td><td class="mono">${esc(m.pb)}</td><td class="n">${m.q}</td><td>${m.type === 'full' ? 'Full' : 'Partial'}</td></tr>`).join('');
    return `<div class="card"><div class="phd"><h2>🔀 Merges <span>${esc(ctx.label)} · PACE run ${esc(DATA.mergeRun || '')}</span></h2></div>
      <div class="chips">${chip('mgt', 'partial', ty, 'Partial merges')}${chip('mgt', 'full', ty, 'Full merges')}${chip('mgt', 'all', ty, 'Both')}<span class="sep"></span>${chip('mgw', 'all', wh, 'CAIID01 + 02')}${chip('mgw', 'CAIID01', wh, 'CAIID01')}${chip('mgw', 'CAIID02', wh, 'CAIID02')}</div>
      <div class="kpis k4">${[['Merge lines', fmt(L.length), 'SKU lines moved'], ['Totes emptied', fmt(emptied), 'source tote status = merged'], ['Units moved', fmt(L.reduce((a, m) => a + m.q, 0)), 'qty'], ['People', P.length, `${P.filter((p) => ref - tsMs(p.last) <= idleM * 60000).length} working now`]].map(([k, v, d], i) => `<div class="kpi ${i === 0 ? 'dark' : ''}"><span class="kic">🔀</span><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('')}</div>
      <div class="charts" style="grid-template-columns:1fr">${hourChart('🔀 Merge lines per hour', 'lines', hourly(L.map((m) => ({ hm: m.at.slice(11, 16), v: 1 }))))}</div>
      <h3 style="margin:14px 0 6px">By person</h3>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Lines</th><th class="n">Totes emptied</th><th class="n">Dest totes</th><th class="n">Units</th><th>First → last</th><th>Now</th></tr>${rowsP}</table>
      <details class="fold" style="margin-top:12px"><summary>📋 Latest lines <b>${Math.min(L.length, 150)} of ${fmt(L.length)}</b></summary>
      <table><tr><th>Time</th><th>By</th><th>Source tote</th><th>Src status</th><th>Dest tote</th><th>Dest status</th><th>Barcode</th><th class="n">Qty</th><th>Type</th></tr>${raw}</table></details>
      <p class="note">Source: PACE Live Performance (AI Studio) › Raw partial / full merges, CAIID01 + CAIID02, last 2 days. It updates each time you press Refresh in Minutes; PACE itself refreshes about every hour. "Totes emptied" = source totes whose status became merged.</p></div>`;
  }

  /* ===================== 🗂️ التوزيع الأساسي ===================== */
  const SECS = ['Picking', 'Sortation', 'Cross dock', 'Staging', 'QC', 'Merge', 'Pallets'];
  const SEC_AR = { Picking: '🛒 بيك', Sortation: '🏆 سورت', Staging: '📦 استيدج', QC: '🔍 QC', 'Cross dock': '🔁 كروس دوك', Merge: '🔀 ميرج', Pallets: '🚚 ديسباتش', Other: '🔧 حاجة تانية' };
  const ASG = () => { try { return JSON.parse(LS('assign') || '{}'); } catch (e) { return {}; } };
  const asgSave = (o) => LS('assign', JSON.stringify(o));
  const earlyH = () => { const v = +LS('assign_early_h'); return isNaN(v) || LS('assign_early_h') == null ? 2 : v; };
  // هل إحنا دلوقتي في أول الوردية (الوقت اللي الأقسام بتبقى هادية فيه)؟
  function inEarly(key) { const st = hmMin((SHIFTS[key] || SHIFTS.all).from); if (st == null || key === 'all' || key === 'custom') return false; const d = new Date(), n = d.getHours() * 60 + d.getMinutes(); return (n - st + 1440) % 1440 < earlyH() * 60; }
  // حالة الشخص بالنسبة لتوزيعه: في قسمه / في قسم أول الوردية / بيساعد في حتة تانية
  function asgState(r, key) {
    const g = ASG()[r.k]; if (!g || !g.main) return null;
    const allowed = [g.main, ...(g.extra || [])], early = inEarly(key) && g.early;
    const now = r.nowAt || '';
    if (!now) return { g, tag: '', cls: '' };
    if (allowed.includes(now)) return { g, tag: '✅', cls: 'in' };
    if (early && g.early === now) return { g, tag: '🌅', cls: 'early' };
    return { g, tag: '↔️', cls: 'away' };
  }
  function shareOf(r) { const tot = Object.values(r.a).reduce((a, v) => a + (v.unit === 'units' ? v.n / 20 : v.n), 0) || 0; /* تقريب: كل 20 قطعة ≈ توت */
    return Object.entries(r.a).map(([k, v]) => [k, tot ? Math.round((v.unit === 'units' ? v.n / 20 : v.n) / tot * 100) : 0, v]).sort((a, b) => b[1] - a[1]); }
  function assignTab(ctx) {
    const W = whoCompute(ctx);
    if (!W) return '<div class="card"><div class="empty">No attendance yet — press "🔄 Refresh" in Minutes.</div></div>';
    const A = ASG(), all = [...W.pres, ...W.abs].sort((x, y) => x.name.localeCompare(y.name));
    const opt = (v, cur, blank) => `${blank ? `<option value="">${blank}</option>` : ''}${[...SECS, 'Other'].map((k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${SEC_AR[k]}</option>`).join('')}`;
    const early = inEarly(ctx.key);
    // ملخص: المخطط مقابل الفعلي دلوقتي
    const plan = {}, act = {};
    for (const r of W.pres) { const g = A[r.k]; const sec = g && g.main ? (early && g.early ? g.early : g.main) : null; if (sec) plan[sec] = (plan[sec] || 0) + 1; if (r.cls === 'ok' && r.nowAt) act[r.nowAt] = (act[r.nowAt] || 0) + 1; }
    const box = SECS.map((k) => { const pl = plan[k] || 0, ac = act[k] || 0, d = ac - pl;
      return `<div class="sbox ${pl && d < 0 ? 'low' : ''}"><div class="t">${SEC_AR[k]}</div><div class="v">${ac}<small> / ${pl}</small></div><div class="d">${!pl && !ac ? '—' : d === 0 ? 'مظبوط' : d > 0 ? `+${d} زيادة` : `${-d} ناقص`}</div></div>`; }).join('');
    const rows = all.map((r) => { const g = A[r.k] || {}, s2 = asgState(r, ctx.key), sh = shareOf(r);
      return `<tr class="${r.present || r.cls === 'ok' || r.cls === 'idle' ? '' : 'absr'}"><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td>
        <td><select class="asg" data-k="${esc(r.k)}" data-f="main">${opt('', g.main, '— اختار —')}</select></td>
        <td><select class="asg" data-k="${esc(r.k)}" data-f="early">${opt('', g.early, 'زي الأساسي')}</select></td>
        <td><div class="exs">${SECS.filter((k) => k !== g.main).map((k) => `<label class="ex"><input type="checkbox" class="asgx" data-k="${esc(r.k)}" value="${k}" ${(g.extra || []).includes(k) ? 'checked' : ''}>${SEC_AR[k].split(' ')[0]}</label>`).join('')}</div></td>
        <td>${r.cls === 'ok' ? `${s2 ? `<span class="ag ${s2.cls}">${s2.tag}</span> ` : ''}<b>${SEC_AR[r.nowAt] || esc(r.nowAt)}</b>` : r.cls === 'idle' ? `<span class="muted">🟡 واقف ${elapsedStr(r.idleMs)}</span>` : r.present ? '<span class="muted">لسه ما بدأش</span>' : '<span class="muted">غايب</span>'}</td>
        <td>${sh.length ? sh.map(([k, pc, v]) => `<span class="pc ${k === g.main ? 'mn' : ''}" title="${fmt(v.n)} ${v.unit}">${SEC_AR[k] || k} ${pc}%</span>`).join('') : '<span class="muted">—</span>'}</td></tr>`; }).join('');
    return `<div class="card"><div class="phd"><h2>🗂️ التوزيع الأساسي <span>${early ? `🌅 دلوقتي أول الوردية (أول ${earlyH()} ساعة)` : 'التوزيع العادي'}</span></h2>
      <label class="muted">أول الوردية = أول <select id="earlyh">${[0, 1, 2, 3, 4].map((h) => `<option ${h === earlyH() ? 'selected' : ''}>${h}</option>`).join('')}</select> ساعة</label></div>
      <div class="sgrid">${box}</div>
      <p class="note">الرقم الكبير = شغالين دلوقتي في القسم، والصغير = المخطط حسب التوزيع. ✅ في قسمه · 🌅 في قسم أول الوردية · ↔️ بيساعد في حتة تانية (عادي — مش تنبيه).</p>
      <table class="atab"><tr><th>الاسم</th><th>القسم الأساسي</th><th>أول الوردية (لو قسمه هادي)</th><th>ممكن يشتغل كمان في</th><th>شغال فين دلوقتي</th><th>شغله النهارده</th></tr>${rows}</table>
      <p class="note">التوزيع بيتحفظ على الجهاز ده (المتصفح ده). "ممكن يشتغل كمان في" = أقسام مسموح يتنقل لها من غير ما يتعلم ↔️. نسبة الشغل تقريبية (كل 20 قطعة ≈ توت).</p></div>`;
  }

  /* ===================== 👥 الناس — الصفحة الأساسية ===================== */
  const PIC = { Picking: '🛒', Sortation: '🏆', 'Cross dock': '🔁', Staging: '📦', QC: '🔍', Pallets: '🚚', Merge: '🔀' };
  function peopleTab(ctx) {
    const W = whoCompute(ctx);
    if (!W) return '<div class="card"><div class="empty">No attendance yet — press "🔄 Refresh" in Minutes so it reads the attendance sheet.</div></div>';
    const { R, pres, abs, others, ago, subs, wt } = W;
    const f = LS('ppl_f') || 'all', pf = LS('ppl_p') || 'all';
    const cnt = (c) => pres.filter((r) => r.cls === c).length;
    const chip = (id, k, v, l, n, cls = '') => `<button class="chip ${cls} ${v === k ? 'on' : ''}" data-${id}="${k}">${l}${n != null ? ` <b>${n}</b>` : ''}</button>`;
    const doneP = (r, p) => (r.a[p] ? r.a[p].n : 0) > 0 || r.nowAt === p;
    let list = pres.filter((r) => (f === 'all' || r.cls === f) && (pf === 'all' || doneP(r, pf)));
    const ord = { idle: 0, none: 1, ok: 2 };
    list = list.sort((x, y) => ord[x.cls] - ord[y.cls] || y.idleMs - x.idleMs || x.name.localeCompare(y.name));
    const badge = { ok: '<span class="st ok">🟢 Working</span>', idle: '<span class="st idle">🟡 Idle</span>', none: '<span class="st none">🔴 No activity</span>' };
    const nowCell = (r) => r.cls === 'ok' ? `${(() => { const a2 = asgState(r, ctx.key); return a2 && a2.cls === 'away' ? `<span class="ag away" title="Main: ${esc(a2.g.main)}">↔️ helping · main ${esc(a2.g.main)}</span><br>` : ''; })()}<b>${PIC[r.nowAt] || ''} ${esc(r.nowAt)}</b><div class="sub2">${esc(r.where.replace(/^[^—]*— ?/, ''))}</div>`
      : r.cls === 'idle' ? `<span class="muted">Last: ${PIC[Object.keys(r.a).sort((x, y) => r.a[y].last - r.a[x].last)[0]] || ''} ${esc(r.where.replace(/^Last: /, '').replace(/ — .*/, ''))}</span>` : '<span class="muted">—</span>';
    const idleCell = (r) => r.cls === 'idle' ? `<span class="idl ${r.idleMs > 60 * 60000 ? 'late' : ''}">${elapsedStr(r.idleMs)}</span><div class="sub2">since ${new Date(r.lastT).toTimeString().slice(0, 5)}</div>`
      : r.cls === 'ok' ? '<span class="idl ok">—</span>' : '<span class="muted">all period</span>';
    const [sb0, sb1] = shiftBounds(ctx.key, ctx.date);
    const wtCell = (r) => { const w = workTime(r.k, ctx.date, sb0, Math.min(sb1 || Infinity, Date.now())); if (!w.act) return '<span class="muted">—</span>'; const sp = sb0 ? Math.min(Date.now(), sb1) - Math.max(sb0, w.first) : w.span; const pc = sp > 0 ? Math.min(100, Math.round(w.act / sp * 100)) : 100;
      return `<b>${hm2(w.act)}</b> <span class="wp ${pc >= 80 ? 'good' : pc >= 60 ? 'mid' : 'bad'}">${pc}%</span><div class="wbar"><i style="width:${pc}%"></i></div>`; };
    const doneCell = (r) => { const ks = Object.keys(r.a); return ks.length ? ks.sort((x, y) => r.a[y].n - r.a[x].n).map((k) => `<span class="pc" title="${esc(k)}">${PIC[k] || ''} ${fmt(r.a[k].n)} <i>${esc(r.a[k].unit)}</i></span>`).join('') : '<span class="muted">nothing yet</span>'; };
    const teams = [['Stage', 'Stage'], ...subs.filter((x) => x !== 'Stage').map((x) => [x, x]), ['__all', 'All outbound']];
    return `<div class="card pcard">
      <div class="phd"><h2>👥 People — ${esc(ROSTER_SHIFT[ctx.key] || 'All shifts')} <span>Activity: ${esc(ctx.label)} · Attendance date: ${esc(R[0].date || '')}</span></h2>
        <select id="wt" title="Sub-team">${teams.map(([k, l]) => `<option value="${esc(k)}" ${k === wt ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      <div class="whos"><input id="wq" placeholder="🔎 Search a user, ID or name — e.g. mak50292mts" value="${esc(LS('who_q') || '')}"><button class="y" id="wqb">Show full day</button>${LS('who_q') ? '<button class="g" id="wqc">✕ Clear</button>' : ''}</div>
      ${LS('who_q') ? `<div id="pcard">${personCard(LS('who_q'), ctx)}</div>` : ''}
      ${planCard(ctx, W)}
      <div class="chips">${chip('pf', 'all', f, 'Everyone present', pres.length)}${chip('pf', 'ok', f, '🟢 Working', cnt('ok'), 'c-ok')}${chip('pf', 'idle', f, '🟡 Idle', cnt('idle'), 'c-idle')}${chip('pf', 'none', f, '🔴 No activity', cnt('none'), 'c-none')}
        <span class="sep"></span>${chip('pp', 'all', pf, 'All processes')}${['Picking', 'Sortation', 'Cross dock', 'Staging', 'QC', 'Merge', 'Pallets'].map((p) => chip('pp', p, pf, `${PIC[p]} ${p}`, pres.filter((r) => doneP(r, p)).length)).join('')}</div>
      <table class="ptab"><tr><th>Name</th><th>Status</th><th>Working now</th><th>Idle for</th><th>Work time</th><th>Done today</th></tr>
      ${list.map((r) => `<tr class="w-${r.cls} prow" data-q="${esc(r.id)}" title="Click for full day"><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td><td>${badge[r.cls]}</td><td>${nowCell(r)}</td><td>${idleCell(r)}</td><td>${wtCell(r)}</td><td>${doneCell(r)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nobody in this filter</td></tr>'}
      </table>
      <p class="note">Idle = worked earlier but nothing scanned for 30+ min (change it in alert settings ⚙️). Click a person to see their full day minute by minute.</p></div>
      ${others.length ? `<details class="card fold"><summary>➕ Did staging but not in this list <b>${others.length}</b></summary>
      <table><tr><th>Name</th><th>Their team / shift</th><th class="n">Totes</th><th>Last</th></tr>${others.map((o) => `<tr class="prow" data-q="${esc(o.k)}"><td><b>${esc(o.name)}</b><div class="id">${esc(o.k)}</div></td><td>${esc(o.team)}</td><td class="n big">${fmt(o.n)}</td><td>${ago(o.last)} ago</td></tr>`).join('')}</table></details>` : ''}
      <details class="card fold"><summary>🚫 Not present <b>${abs.length}</b></summary>
      <table><tr><th>Name</th><th>Planned</th><th>Attendance</th></tr>${abs.map((r) => `<tr><td><b>${esc(r.name)}</b><div class="id">${esc(r.id)}</div></td><td>${esc(r.sub || r.team)} · ${esc(r.shift)}</td><td>${r.today ? esc(r.today) + ' · ' + esc(PRESENT[r.today] || ABSENT[r.today] || r.today) : 'Not marked'}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Everyone is present</td></tr>'}</table></details>`;
  }
  function jobsTab(sf, qcT, label) {
    return openJobsCard() + jobsDone(sf) + qcTimes(qcT || [], label);
  }
  // وقت جوبات الـ QC: Minutes بيدّي وقت بداية كل جوبة بس (مفيش وقت نهاية)،
  // فبنحسب "من بداية جوبة لبداية اللي بعدها" لكل واحد — ده وقت الجوبة + الوقت اللي بينها وبين اللي بعدها
  function qcTimes(qcT, label) {
    const BREAK = 15; // أكتر من 15 دقيقة بين جوبتين = وقفة
    const by = {};
    for (const t of qcT) { if (EXTRA_NAMES[key8(t.login)]) continue; (by[t.login] ||= []).push({ ...t, ms: tsMs(t.at) }); }
    const people = Object.entries(by).map(([login, jobs]) => {
      jobs.sort((a, b) => a.ms - b.ms);
      jobs.forEach((j, i) => { j.gap = i < jobs.length - 1 ? (jobs[i + 1].ms - j.ms) / 60000 : null; });
      const cyc = jobs.map((j) => j.gap).filter((g) => g !== null);
      const work = cyc.filter((g) => g <= BREAK), brk = cyc.filter((g) => g > BREAK);
      const span = jobs.length > 1 ? (jobs[jobs.length - 1].ms - jobs[0].ms) / 60000 : 0;
      const units = jobs.reduce((a, j) => a + j.qty, 0);
      const med = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
      return { login, ...nameFor(login), jobs, units, avg: work.length ? work.reduce((a, b) => a + b, 0) / work.length : null, med: med(work),
        fast: work.length ? Math.min(...work) : null, slow: work.length ? Math.max(...work) : null, brk, brkTot: brk.reduce((a, b) => a + b, 0), span,
        tph: span - brk.reduce((a, b) => a + b, 0) > 0 ? (jobs.length - 1) / ((span - brk.reduce((a, b) => a + b, 0)) / 60) : 0 };
    }).sort((a, b) => b.jobs.length - a.jobs.length);
    if (!people.length) return '<div class="card" style="margin-top:16px"><h2>🔍 QC job times</h2><div class="empty">No QC in this period</div></div>';
    const hm = (ms) => new Date(ms).toTimeString().slice(0, 5);
    const sum = people.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${p.jobs.length}</td><td class="n">${fmt(p.units)}</td>
      <td class="n">${hm(p.jobs[0].ms)} → ${hm(p.jobs[p.jobs.length - 1].ms)}</td><td class="n big">${hmStr(p.avg)}</td><td class="n">${hmStr(p.fast)}</td><td class="n">${hmStr(p.slow)}</td>
      <td class="n ${p.brk.length ? 'late' : ''}">${p.brk.length ? `${p.brk.length} · ${hmStr(p.brkTot)}` : '—'}</td><td class="n">${p.tph ? p.tph.toFixed(1) : '—'}</td></tr>`).join('');
    const det = people.map((p) => `<div class="card jt"><h2>${esc(p.name)} <span>${p.jobs.length} QC jobs · avg ${hmStr(p.avg)} per job${p.brk.length ? ` · ${p.brk.length} breaks (${hmStr(p.brkTot)})` : ''}</span></h2>
      <table><tr><th class="n">#</th><th>QC Job</th><th class="n">Started</th><th class="n">Units</th><th class="n">Until next job</th></tr>
      ${p.jobs.map((j, i) => `<tr class="${j.gap !== null && j.gap > BREAK ? 'w-none' : ''}"><td class="n">${i + 1}</td><td class="id">${esc(j.job || j.tote || '')}</td><td class="n">${hm(j.ms)}</td><td class="n">${fmt(j.qty)}</td><td class="n big">${j.gap === null ? '— last' : hmStr(j.gap) + (j.gap > BREAK ? ' ⏸️' : '')}</td></tr>`).join('')}</table></div>`).join('');
    return `<div class="card" style="margin-top:16px"><h2>🔍 QC job times per person <span>${esc(label)}</span></h2>
      <table><tr><th class="n">#</th><th>Name</th><th class="n">Jobs</th><th class="n">Units</th><th class="n">From → to</th><th class="n">Avg per job</th><th class="n">Fastest</th><th class="n">Slowest</th><th class="n">Breaks (15m+)</th><th class="n">Jobs/hour</th></tr>${sum}</table>
      <p class="note">Minutes gives only the time each QC job <b>started</b> (no end time). So "per job" = from one job's start to the next job's start (the job itself + the time before the next one). A gap over 15 minutes counts as a break (red ⏸️) and is left out of the average and jobs/hour.</p></div>
      <div class="jgrid">${det}</div>`;
  }
  function jobsDone(sf) {
    if (!sf || !sf.jobs.length) return '<div class="card"><div class="empty">No completed jobs in this period</div></div>';
    const by = {};
    for (const j of sf.jobs) { if (EXTRA_NAMES[j.login.slice(0, 8).toUpperCase()]) continue; (by[j.login] ||= []).push(j); }
    const people = Object.entries(by).map(([login, jobs]) => {
      jobs = jobs.slice().sort((x, y) => (x.created || '').localeCompare(y.created || ''));
      const durs = jobs.map(durOf).filter((d) => d !== null);
      // الوقت الفعلي = مجموع الفترات من غير تكرار (لو جوبتين متداخلين بيتحسبوا مرة واحدة)
      const iv = jobs.map((j) => { const s = toMin(j.started || j.created), d = durOf(j); return s === null || d === null ? null : [s, s + d]; }).filter(Boolean).sort((x, y) => x[0] - y[0]);
      let active = 0, cur = null;
      for (const [s, e] of iv) { if (!cur || s > cur[1]) { if (cur) active += cur[1] - cur[0]; cur = [s, e]; } else cur[1] = Math.max(cur[1], e); }
      if (cur) active += cur[1] - cur[0];
      const units = jobs.reduce((t, j) => t + j.units, 0);
      return { login, ...nameFor(login), jobs, units, totes: jobs.reduce((t, j) => t + j.totes, 0), total: durs.reduce((t, d) => t + d, 0),
        avg: durs.length ? durs.reduce((t, d) => t + d, 0) / durs.length : null, max: durs.length ? Math.max(...durs) : null, min: durs.length ? Math.min(...durs) : null,
        active, uph: active ? units / (active / 60) : 0 };
    }).sort((x, y) => y.uph - x.uph);
    const mx = Math.max(1, ...people.map((p) => p.uph));
    const sumRows = people.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td>
      <td class="n">${p.jobs.length}</td><td class="n">${fmt(p.units)}</td><td class="n">${hmStr(p.avg)}</td><td class="n">${hmStr(p.min)}</td><td class="n">${hmStr(p.max)}</td>
      <td class="n">${hmStr(p.active)}</td><td class="n big">${fmt(p.uph)}</td><td><div class="bar"><i style="width:${(p.uph / mx * 100).toFixed(1)}%"></i></div></td></tr>`).join('');
    const det = people.map((p) => `<div class="card jt"><h2>${esc(p.name)} <span>${p.jobs.length} jobs · avg ${hmStr(p.avg)} · ${fmt(p.uph)} units/hour</span></h2>
      <table><tr><th>Sorting ID</th><th class="n">Created</th><th class="n">Started</th><th class="n">Completed</th><th class="n">Duration</th><th class="n">Units</th><th class="n">Totes</th><th class="n">Units/min</th></tr>
      ${p.jobs.map((j) => { const d = durOf(j); return `<tr><td class="id">${esc(j.id)}</td><td class="n">${esc(j.created)}</td><td class="n">${esc(j.started || '—')}</td><td class="n">${esc(j.done)}</td><td class="n big">${hmStr(d)}</td><td class="n">${fmt(j.units)}</td><td class="n">${j.totes}</td><td class="n">${d ? (j.units / d).toFixed(1) : '—'}</td></tr>`; }).join('')}
      </table></div>`).join('');
    return `<div class="card"><h2>⏱️ Sort job times per sorter <span>ranked by units per hour</span></h2>
      <table><tr><th class="n">#</th><th>Sorter</th><th class="n">Jobs</th><th class="n">Units</th><th class="n">Avg job</th><th class="n">Fastest</th><th class="n">Slowest</th><th class="n">Active time</th><th class="n">Units/hour</th><th></th></tr>${sumRows}</table>
      <p class="note">Job time = from Job Created to Job Completed (the Job Started field in Minutes shows a wrong date). Active time counts overlapping jobs once.</p></div>
      <div class="jgrid">${det}</div>`;
  }

  function render() {
    const key = LS('dash_shift') || 'night';
    let tabNow = LS('dash_tab') || 'people'; if (tabNow === 'jobs') tabNow = 'sort'; if (tabNow === 'who') tabNow = 'people';
    const so = DATA.sort || null, st = DATA.stage || null;
    const sf = so && so.jobs ? forShift(so, key) : null;
    const stAll = ((DATA.stageTotes && DATA.stageTotes.rows) || []).map(([login, name, pid, qty, ds, at, loc]) => ({ login, qty, ds, at, loc, hm: (at || '').slice(11, 16) }));
    const selDate = so && so.date ? so.date : '';
    const stT = stAll.filter((t) => (!selDate || t.at.slice(0, 10) === selDate) && inShift(t.hm, key));
    const stQ = stT.reduce((a, t) => a + t.qty, 0), stDs = new Set(stT.map((t) => t.ds)).size;
    const bar = (v, mx) => `<div class="bar"><i style="width:${(v / (mx || 1) * 100).toFixed(1)}%"></i></div>`;
    const qcT = (DATA.qc || []).filter((t) => /complete/i.test(t.status) && (!selDate || t.at.slice(0, 10) === selDate) && inShift(t.hm, key));
    const qp = qcAgg(qcT), qcQ = qp.reduce((a, p) => a + p.qty, 0), qcTo = qp.reduce((a, p) => a + p.totes, 0), qcIss = qp.reduce((a, p) => a + p.mis + p.exc + p.dmg, 0);
    const qRows = qp.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${fmt(p.totes)}</td><td class="n big">${fmt(p.qty)}</td><td class="n">${p.mis || ''}</td><td class="n">${p.exc || ''}</td><td class="n">${p.dmg || ''}</td><td>${bar(p.qty, qp[0] && qp[0].qty)}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">No QC data for this period</td></tr>';
    const sp = sf ? aggregate(sf.jobs).filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]) : [];
    const sU = sp.reduce((a, p) => a + p.units, 0), sTo = sp.reduce((a, p) => a + p.totes, 0);
    const byS = {};
    for (const t of stT) { const a = (byS[t.login] ||= { login: t.login, totes: 0, qty: 0, ds: new Set() }); a.totes++; a.qty += t.qty; a.ds.add(t.ds); }
    const gp = Object.values(byS).map((a) => ({ ...a, ...nameFor(a.login) })).sort((x, y) => y.totes - x.totes);
    const empty = '<tr><td colspan="6" class="empty">No data for this period</td></tr>';
    const sRows = sp.map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n">${p.jobs.length}</td><td class="n">${fmt(p.totes)}</td><td class="n big">${fmt(p.units)}</td><td>${bar(p.units, sp[0] && sp[0].units)}</td></tr>`).join('') || empty;
    const gRows = gp.filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]).map((p, i) => `<tr><td class="n">${i + 1}</td><td><b>${esc(p.name)}</b><div class="id">${esc(p.id)}</div></td><td class="n big">${fmt(p.totes)}</td><td class="n">${fmt(p.qty)}</td><td class="n">${p.ds.size}</td><td>${bar(p.totes, gp[0] && gp[0].totes)}</td></tr>`).join('') || empty;
    const KIC = [[/^Picking/, '🛒'], [/^Sortation/, '🏆'], [/^Staging/, '📦'], [/^QC/, '🔍'], [/Dispatch/, '🚚']];
    const PCL = [[/^Picking/, 'p-pick'], [/^Sortation/, 'p-sort'], [/^Staging/, 'p-stage'], [/^QC/, 'p-qc'], [/Dispatch/, 'p-disp'], [/Merge/, 'p-merge']];
    const kpi = (k, v, d, cls = '') => `<div class="kpi ${cls} ${(PCL.find(([re]) => re.test(k)) || [, ''])[1]}"><span class="kic">${(KIC.find(([re]) => re.test(k)) || [, '•'])[1]}</span><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
    const ALR = computeAlerts({ stT, sf, qcT, key, date: selDate, label: shiftLabel(key) });
    notifyNew(ALR);
    const pkT = (DATA.pick || []).filter((j) => !/progress/i.test(j.status) && j.cl && (!selDate || j.cr.slice(0, 10) === selDate) && inShift(j.cl.slice(11, 16), key));
    const charts = `<div class="charts">
      ${hourChart('🛒 Picking', 'units', hourly(pkT.map((j) => ({ hm: j.cl.slice(11, 16), v: j.qty }))))}
      ${hourChart('🏆 Sortation', 'units', hourly(sf ? sf.jobs.map((j) => ({ hm: j.done, v: j.units })) : []))}
      ${hourChart('📦 Staging', 'totes', hourly(stT.map((t) => ({ hm: t.hm, v: 1 }))))}
      ${hourChart('🔍 QC', 'totes', hourly(qcT.map((t) => ({ hm: t.hm, v: 1 }))))}</div>`;
    const DL = `<details class="dl"><summary class="g">⬇️ Reports</summary><div class="dlm"><button id="p1">🏆 Sortation heroes</button><button id="p2">📦 Staging heroes</button><button id="p5">🔍 QC heroes</button><button id="p3">📊 Manager summary</button><button id="p6">💬 WhatsApp message</button><button class="g" id="p4">Jobs CSV</button></div></details>`;
    const KP = [
      kpi('Picking — done', fmt(pkT.reduce((a, j) => a + j.qty, 0)), `units · ${pkT.length} jobs · ${new Set(pkT.map((j) => j.login)).size} pickers`, 'dark'),
      kpi('Sortation — done', sf ? fmt(sU) : '—', sf ? `units · ${fmt(sTo)} totes · ${sf.jobs.length} jobs · ${esc(shiftLabel(key))}` : 'No data', 'dark'),
      kpi('Sortation — remaining', DATA.rem ? fmt(DATA.rem.qty) : '—', DATA.rem ? `units · pending ${fmt(DATA.rem.pend)} · in progress ${fmt(DATA.rem.prog)} · live` : 'Run Refresh all in Minutes'),
      kpi('Staging — done', fmt(stT.length), `totes · ${fmt(stQ)} units · ${stDs} DS · ${esc(shiftLabel(key))}`, 'dark'),
      kpi('Staging — remaining', st ? st.penTotes : '—', st ? `totes · ${st.penQty} units · ${st.penDs} DS · live` : 'No data'),
      kpi('QC — done', fmt(qcQ), `units · ${fmt(qcTo)} totes · ${qcIss} issues · ${esc(shiftLabel(key))}`, 'dark'),
      kpi('Pending Dispatch', DATA.dispatch ? fmt(DATA.dispatch.pallets.reduce((t, r) => t + r[3], 0)) : '—', DATA.dispatch ? `units · ${DATA.dispatch.pallets.length} pallets · live` : 'Run Refresh all in Minutes')];
    const KSHOW = { sum: [0, 1, 2, 3, 4, 5, 6], pick: [0], sort: [1, 2], stage: [3, 4], qc: [5], disp: [6] }[tabNow] || [];
    $('app').innerHTML = `${LS('bk_open') === '1' ? breakPanel(key) : ''}${tabNow === 'sort' ? spDrawer() : ''}
      <header><img src="${LOGO}"><div><h1>Warehouse Operations Dashboard</h1><div class="sub"><span class="fresh" id="fresh" data-ts="${tsMs(DATA.updatedAt) || ''}"></span> <span id="live" class="live"></span>${so ? ' · sortation ' + esc(so.date || '') : ''} <span class="msg" id="msg"></span></div></div>
        <div class="ctl">
          <select id="dt" title="Sortation day">${(DATA.dates || []).map((d) => `<option ${so && d === so.date ? 'selected' : ''}>${esc(d)}</option>`).join('') || '<option>—</option>'}</select>
          <select id="sh">${Object.entries(SHIFTS).map(([k, v]) => `<option value="${k}" ${k === key ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          ${OT_KEYS[key] ? `<select id="ot" title="Overtime hours added to the end of the shift">${[0, 1, 2, 3, 4].map((h) => `<option value="${h}" ${h === otH() ? 'selected' : ''}>${h ? '+' + h + 'h overtime' : 'No overtime'}</option>`).join('')}</select>` : ''}
          ${key === 'custom' ? `<span>From <input type="time" id="cf" value="${SHIFTS.custom.from}"> to <input type="time" id="ct" value="${SHIFTS.custom.to}"></span>` : ''}
          <button class="y" id="ref">🔄 Refresh</button>${DL}<button class="g ${onBreakNow() ? 'bkon' : ''}" id="bkb" title="Break times">☕ ${onBreakNow() ? 'On break' : 'Break'}</button>
          <button class="icon" id="theme" title="Dark / light">${THEME() === 'dark' ? '☀️' : '🌙'}</button>
          <button class="icon" id="lang" title="عربي / English">${LANG() === 'ar' ? 'EN' : 'عربي'}</button>
        </div></header>
      <main>
        ${alertsBar(ALR)}
        <div class="nav">${[['people', '👥 People'], ['assign', '🗂️ Assignment'], ['week', '📅 Week'], ['hours', '⏱️ Hours'], ['sum', '📊 Summary'], ['pick', '🛒 Picking'], ['sort', '🏆 Sortation'], ['xdock', '🔁 Cross dock'], ['stage', '📦 Staging'], ['qc', '🔍 QC'], ['merge', '🔀 Merges'], ['release', '📤 Release'], ['disp', '🚚 Dispatch']].map(([k, l]) => `<button class="tab ${tabNow === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
        ${KSHOW.length ? `<div class="kpis k${KSHOW.length}">${KSHOW.map((i) => KP[i]).join('')}</div>` : ''}
        ${tabNow === 'sum' ? charts : ''}
        ${tabNow === 'xdock' ? xdockTab(key, selDate, shiftLabel(key)) : ''}
        ${tabNow === 'release' ? releaseTab({ label: shiftLabel(key), key, date: selDate }) : ''}
        ${tabNow === 'merge' ? mergeTab({ label: shiftLabel(key), key, date: selDate }) : ''}
        ${tabNow === 'assign' ? assignTab({ stT, sf, qcT, label: shiftLabel(key), key, date: selDate, idleMin: acfg().idle }) : ''}
        ${tabNow === 'people' ? peopleTab({ stT, sf, qcT, label: shiftLabel(key), key, date: selDate, idleMin: acfg().idle })
          : tabNow === 'sort' ? openJobsCard() + sortPendingCard() + `<div class="card" style="margin-top:14px"><h2>🏆 Sortation productivity <span>${sf ? esc(sf.date || '') + ' · ' + esc(sf.shiftLabel) : ''}</span></h2>
            <table><tr><th class="n">#</th><th>Sorter</th><th class="n">Jobs</th><th class="n">Totes</th><th class="n">Units</th><th></th></tr>${sRows}</table></div>` + jobsDone(sf)
          : tabNow === 'stage' ? stageTab({ stT, gRows, key, label: shiftLabel(key) })
          : tabNow === 'qc' ? `<div class="card"><h2>🔍 QC productivity <span>${esc(shiftLabel(key))}${DATA.qcInfo ? ' · ' + (DATA.qcInfo.pct ? esc(DATA.qcInfo.pct) + ' complete' : '') : ''}</span></h2>
            <table><tr><th class="n">#</th><th>Name</th><th class="n">Totes</th><th class="n">Units</th><th class="n">Missing</th><th class="n">Excess</th><th class="n">Damaged</th><th></th></tr>${qRows}</table></div>` + qcIssues(qcT) + qcTimes(qcT, shiftLabel(key))
          : tabNow === 'hours' ? hoursTab(key, selDate, shiftLabel(key))
          : tabNow === 'week' ? weekTab({ stT, sf, qcT, label: shiftLabel(key), key, date: selDate, idleMin: acfg().idle })
          : tabNow === 'pick' ? pickTab({ pkT, key, date: selDate, label: shiftLabel(key) })
          : tabNow === 'disp' ? dispTab({ key, date: selDate, label: shiftLabel(key) })
          : tabNow === 'sum' ? summaryLists({ sp, gp, qp, pkT }) : ''}
      </main>`;
    $('sh').onchange = () => { LS('dash_shift', $('sh').value); render(); };
    if ($('ot')) $('ot').onchange = () => { LS('dash_ot', $('ot').value); render(); };
    // 🥇🥈🥉 لأول 3 في أي جدول ترتيب
    document.querySelectorAll('#app table').forEach((t) => { const th = t.querySelector('th'); if (!th || th.textContent.trim() !== '#') return; t.querySelectorAll('tr').forEach((tr) => { const td = tr.querySelector('td.n'); if (td && tr.firstElementChild === td && /^[123]$/.test(td.textContent.trim())) { td.textContent = ['🥇', '🥈', '🥉'][+td.textContent.trim() - 1]; td.classList.add('medal'); } }); });
    tickFresh(); showLive(); translatePage();
    document.querySelectorAll('.al[data-go]').forEach((e) => (e.onclick = () => { LS('dash_tab', e.dataset.go); render(); window.scrollTo(0, 0); }));
    $('acfg').onclick = alertSettings;
    $('anot').onclick = async () => {
      if (LS('alert_notify') === '1') { LS('alert_notify', '0'); return render(); }
      try { if (window.Notification && Notification.permission !== 'granted') await Notification.requestPermission(); } catch (e) {}
      LS('alert_notify', '1'); NOTIFIED = new Set(); render();
    };
    document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { LS('dash_tab', b.dataset.tab); render(); }));
    $('theme').onclick = () => { LS('dash_theme', THEME() === 'dark' ? 'light' : 'dark'); applyTheme(); render(); };
    $('lang').onclick = () => { LS('dash_lang', LANG() === 'ar' ? 'en' : 'ar'); render(); };
    if ($('wt')) $('wt').onchange = () => { LS('who_team', $('wt').value); render(); };
    if ($('wqb')) { const go = () => { LS('who_q', $('wq').value.trim()); render(); }; $('wqb').onclick = go; $('wq').onkeydown = (e) => { if (e.key === 'Enter') go(); }; }
    if ($('wqc')) $('wqc').onclick = () => { LS('who_q', ''); render(); };
    document.querySelectorAll('select.asg').forEach((el) => (el.onchange = () => { const A = ASG(); const g = (A[el.dataset.k] ||= {}); g[el.dataset.f] = el.value || undefined; if (!g.main && !g.early) delete A[el.dataset.k]; asgSave(A); render(); }));
    document.querySelectorAll('input.asgx').forEach((el) => (el.onchange = () => { const A = ASG(); const g = (A[el.dataset.k] ||= {}); const s3 = new Set(g.extra || []); el.checked ? s3.add(el.value) : s3.delete(el.value); g.extra = [...s3]; asgSave(A); }));
    if ($('earlyh')) $('earlyh').onchange = (e) => { LS('assign_early_h', e.target.value); render(); };
    document.querySelectorAll('.al[data-q]').forEach((el) => el.addEventListener('click', () => { LS('who_q', el.dataset.q); }, true));
    document.querySelectorAll('[data-mgt]').forEach((b) => (b.onclick = () => { LS('mg_type', b.dataset.mgt); render(); }));
    document.querySelectorAll('[data-mgw]').forEach((b) => (b.onclick = () => { LS('mg_wh', b.dataset.mgw); render(); }));
    $('bkb').onclick = () => { LS('bk_open', LS('bk_open') === '1' ? '0' : '1'); render(); };
    if ($('bkp')) {
      $('bkx').onclick = () => { LS('bk_open', '0'); render(); };
      document.querySelectorAll('[data-bknow]').forEach((b) => (b.onclick = () => { const B = BRK(); B.now = { from: Date.now(), until: Date.now() + +b.dataset.bknow * 60000 }; brkSave(B); render(); }));
      if ($('bkend')) $('bkend').onclick = () => { const B = BRK(); if (B.now) B.now.until = Date.now(); brkSave(B); render(); };
      document.querySelectorAll('[data-bkadd]').forEach((b) => (b.onclick = () => { const B = BRK(), k = b.dataset.bkadd; (B[k] ||= []).push({ night: ['04:00', '04:30'], morning: ['13:00', '13:30'], evening: ['21:00', '21:30'] }[k]); brkSave(B); render(); }));
      document.querySelectorAll('[data-bkdel]').forEach((b) => (b.onclick = () => { const B = BRK(); (B[b.dataset.bkdel] || []).splice(+b.dataset.i, 1); brkSave(B); render(); }));
      document.querySelectorAll('input[data-bk]').forEach((el) => (el.onchange = () => { const B = BRK(), r = (B[el.dataset.bk] || [])[+el.dataset.i]; if (r && el.value) { r[+el.dataset.f] = el.value; brkSave(B); render(); } }));
    }
    if ($('hrt')) $('hrt').onchange = (e) => { LS('hr_team', e.target.value); render(); };
    document.querySelectorAll('[data-sp]').forEach((tr) => (tr.onclick = () => { LS('sp_open', tr.dataset.sp); render(); }));
    if ($('spdx')) { const cl = () => { LS('sp_open', ''); render(); }; $('spdx').onclick = cl; $('spdbg').onclick = cl; }
    document.querySelectorAll('[data-pf]').forEach((b) => (b.onclick = () => { LS('ppl_f', b.dataset.pf); render(); }));
    document.querySelectorAll('[data-pp]').forEach((b) => (b.onclick = () => { LS('ppl_p', b.dataset.pp); render(); }));
    document.querySelectorAll('.prow').forEach((tr) => (tr.onclick = () => { LS('who_q', tr.dataset.q); render(); const c = $('pcard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    document.querySelectorAll('.pick').forEach((b) => (b.onclick = () => { LS('who_q', b.dataset.q); render(); }));
    if (key === 'custom') {
      const upd = () => { SHIFTS.custom.from = $('cf').value || '00:00'; SHIFTS.custom.to = $('ct').value || '23:59'; LS('dash_cf', SHIFTS.custom.from); LS('dash_ct', SHIFTS.custom.to); render(); };
      $('cf').onchange = upd; $('ct').onchange = upd;
    }
    $('dt').onchange = () => { const d = $('dt').value; LS('dash_date', d); if (DATA.byDate[d]) { DATA.sort = { ...DATA.sort, date: d, jobs: DATA.byDate[d] }; render(); } };
    $('ref').onclick = () => load();
    const run = (b, fn) => async () => { b.disabled = true; try { await fn(); } catch (e) { status('Error: ' + e.message); } b.disabled = false; };
    $('p1').onclick = run($('p1'), async () => {
      if (!sf || !sf.jobs.length) return status('No sortation data for this period');
      await downloadPdf(heroesHtml(sf), `Sortation Heroes ${fileDate(sf.date)} ${key}.pdf`);
    });
    $('p2').onclick = run($('p2'), async () => {
      if (!stT.length) return status('No staging data for this period');
      const d = (stT.map((t) => t.at).sort().pop() || '').slice(0, 10);
      await downloadPdf(stagingHtml(stT, shiftLabel(key), 'Staging Export ' + ((DATA.stageTotes || {}).at || '')), `Staging Heroes ${d} ${key}.pdf`);
    });
    $('p3').onclick = run($('p3'), async () => {
      if (!st) return status('No staging numbers');
      await downloadPdf(managerHtml(st, sf, stT, shiftLabel(key), DATA.rem, DATA.dispatch, qcT, DATA.qcInfo), `CAIID01 Shift Summary ${fileDate((sf && (sf.dateIso || sf.date)) || st.date)} ${key}.pdf`);
    });
    $('p5').onclick = run($('p5'), async () => {
      if (!qcT.length) return status('No QC data for this period');
      const d = (qcT.map((t) => t.at).sort().pop() || '').slice(0, 10);
      await downloadPdf(qcHeroesHtml(qcT, shiftLabel(key), d), `QC Heroes ${d} ${key}.pdf`);
    });
    $('p6').onclick = async () => {
      const W = whoCompute({ stT, sf, qcT, label: shiftLabel(key), key, date: selDate, idleMin: acfg().idle });
      const txt = waText({ key, W, pick: pkT.reduce((a, j) => a + j.qty, 0), sU, stTotes: stT.length, qcQ, qcIss, sp, gp: gp.filter((p) => !EXTRA_NAMES[p.login.slice(0, 8).toUpperCase()]), qp });
      try { await navigator.clipboard.writeText(txt); status('✔ الرسالة اتنسخت'); } catch (e) {}
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
    };
    $('p4').onclick = run($('p4'), async () => {
      if (!sf) return status('No data');
      download(`sortation-${fileDate(sf.date)}-${key}.csv`, csvOf(sf));
    });
  }

  load();
  // الموقع بيبص على الشيت لوحده كل دقيقة، ولو فيه أرقام جديدة بيعرضها من غير ما تدوس Refresh
  setInterval(() => { if (!document.hidden && !document.querySelector('button[disabled]') && !document.querySelector('.modal')) load(true); }, 30000);
  setInterval(tickFresh, 20000);
  // ⚡ لحظي: سكريبت Tampermonkey (لو متسطّب في نفس المتصفح) بيبلّغ الموقع أول ما الأرقام تترفع
  var LIVE = 0, PROG = '';
  async function instantLoad() {
    const before = DATA && DATA.updatedAt;
    for (let i = 0; i < 8; i++) { // الشيت بياخد ثواني لحد ما يبان — نحاول كذا مرة
      await load(true, true);
      if (DATA && DATA.updatedAt !== before) break;
      await new Promise((r) => setTimeout(r, 2500));
    }
    PROG = ''; showLive();
  }
  function showLive() {
    const e = document.getElementById('live'); if (!e) return;
    const on = Date.now() - LIVE < 70000;
    e.textContent = PROG === 'loading' ? '⚡ Loading new numbers…' : PROG ? `⚡ Minutes refreshing ${PROG}…` : on ? '⚡ Live' : '';
    e.className = 'live' + (PROG ? ' busy' : '');
    if (LANG() === 'ar') e.textContent = trText(e.textContent);
    e.title = on ? 'Tampermonkey is linked: this page updates the moment Minutes uploads new numbers' : '';
  }
  window.addEventListener('message', (ev) => {
    const d = ev.data || {};
    if (d.type === 'caiid01-helper') { LIVE = Date.now(); showLive(); }
    if (d.type === 'caiid01-progress') { LIVE = Date.now(); PROG = String(d.step || '').split('|')[0]; showLive(); }
    if (d.type === 'caiid01-pushed') { LIVE = Date.now(); PROG = 'loading'; showLive(); instantLoad(); }
  });
  setInterval(showLive, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(true); });
})();
