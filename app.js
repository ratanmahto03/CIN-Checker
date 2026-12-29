/**
 * UI Controller for FileSure CIN & LLPIN Checker.
 */

let allResults = [];
let activeFilter = 'all';
let activeStateFilter = null;

function setAnatomy(text) {
  document.getElementById('anatomyTooltip').textContent = text;
}
function resetAnatomy() {
  document.getElementById('anatomyTooltip').textContent = 'Example: L17110MH1973PLC019786 (Reliance Industries)';
}

function updateLineCounter() {
  const lines = document.getElementById('cinInput').value.split(/[\r\n,]+/).map(s => s.trim()).filter(Boolean);
  document.getElementById('lineCounter').textContent = `${lines.length} code${lines.length === 1 ? '' : 's'} detected`;
}
document.getElementById('cinInput').addEventListener('input', updateLineCounter);

function loadPreset(type) {
  document.getElementById('cinInput').value = PRESETS[type].join('\n');
  updateLineCounter();
  analyze();
}

function clearInput() {
  document.getElementById('cinInput').value = '';
  updateLineCounter();
  allResults = [];
  document.getElementById('resultsSection').classList.add('hidden');
  document.getElementById('emptyState').classList.remove('hidden');
}

// Drag & Drop File Upload
const dropZone = document.getElementById('dropZone');
['dragenter', 'dragover'].forEach(evt => dropZone.addEventListener(evt, e => {
  e.preventDefault();
  dropZone.classList.add('drop-active');
}));
['dragleave', 'drop'].forEach(evt => dropZone.addEventListener(evt, e => {
  e.preventDefault();
  dropZone.classList.remove('drop-active');
}));
dropZone.addEventListener('drop', e => {
  const file = e.dataTransfer.files[0];
  if (file) readUploadedFile(file);
});

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) readUploadedFile(file);
}

function readUploadedFile(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    document.getElementById('cinInput').value = ev.target.result;
    updateLineCounter();
    analyze();
    showToast(`Loaded ${file.name}`);
  };
  reader.readAsText(file);
}

function applySuggestion(idx, suggested) {
  const lines = document.getElementById('cinInput').value.split(/\r?\n/);
  const target = allResults[idx].raw;
  const lineIdx = lines.findIndex(l => l.trim() === target.trim());
  if (lineIdx !== -1) {
    lines[lineIdx] = suggested;
    document.getElementById('cinInput').value = lines.join('\n');
    analyze();
    showToast(`Replaced with ${suggested}`);
  }
}

function analyze() {
  const rawText = document.getElementById('cinInput').value;
  const entries = rawText.split(/[\r\n,]+/).map(s => s.trim()).filter(Boolean);
  if (entries.length === 0) {
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('emptyState').classList.remove('hidden');
    return;
  }

  const seen = new Set();
  allResults = entries.map((raw, i) => {
    const res = validateCode(raw);
    res.idx = i;
    res.isDuplicate = seen.has(res.code);
    seen.add(res.code);
    return res;
  });

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('resultsSection').classList.remove('hidden');
  activeStateFilter = null;
  document.getElementById('clearStateFilter').classList.add('hidden');

  renderStats();
  renderAnalytics();
  renderTable();
}

function renderStats() {
  document.getElementById('statTotal').textContent = allResults.length;
  document.getElementById('statValid').textContent = allResults.filter(r => r.valid).length;
  document.getElementById('statInvalid').textContent = allResults.filter(r => !r.valid).length;
  document.getElementById('statCompanies').textContent = allResults.filter(r => r.valid && r.entityType === 'Company').length;
  document.getElementById('statLLPs').textContent = allResults.filter(r => r.valid && r.entityType === 'LLP').length;
  document.getElementById('statDuplicates').textContent = allResults.filter(r => r.isDuplicate).length;
}

function renderAnalytics() {
  const stateCounts = {};
  const eras = { 'Pre-1991': 0, '1991–2005': 0, '2006–2015': 0, '2016–2026': 0 };
  allResults.filter(r => r.valid && r.entityType === 'Company').forEach(r => {
    stateCounts[r.state] = (stateCounts[r.state] || 0) + 1;
    const y = Number(r.year);
    if (y < 1991) eras['Pre-1991']++;
    else if (y <= 2005) eras['1991–2005']++;
    else if (y <= 2015) eras['2006–2015']++;
    else eras['2016–2026']++;
  });

  const sortedStates = Object.entries(stateCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topStatesEl = document.getElementById('topStates');
  topStatesEl.innerHTML = sortedStates.length
    ? sortedStates.map(([st, cnt]) =>
        `<button onclick="filterByState('${st}')" class="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-700 transition">${st} <span class="font-bold ml-1">${cnt}</span></button>`
      ).join('')
    : '<span class="text-xs text-slate-400">No valid company states yet</span>';

  const maxEra = Math.max(1, ...Object.values(eras));
  document.getElementById('eraBars').innerHTML = Object.entries(eras).map(([label, cnt]) => {
    const pct = Math.round((cnt / maxEra) * 100);
    return `
      <div class="flex items-center gap-2 text-xs">
        <span class="w-20 text-slate-500">${label}</span>
        <div class="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
          <div class="bg-brand-500 h-2 rounded-full" style="width:${pct}%"></div>
        </div>
        <span class="w-6 text-right font-semibold text-slate-700">${cnt}</span>
      </div>`;
  }).join('');
}

function setFilter(f) {
  activeFilter = f;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === f) {
      btn.className = 'filter-btn px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white';
    } else {
      btn.className = 'filter-btn px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50';
    }
  });
  renderTable();
}

function filterByState(st) {
  activeStateFilter = st;
  const btn = document.getElementById('clearStateFilter');
  btn.textContent = `State: ${st} ×`;
  btn.classList.remove('hidden');
  renderTable();
}

function clearStateFilter() {
  activeStateFilter = null;
  document.getElementById('clearStateFilter').classList.add('hidden');
  renderTable();
}

function getFilteredResults() {
  return allResults.filter(r => {
    if (activeStateFilter && r.state !== activeStateFilter) return false;
    if (activeFilter === 'valid') return r.valid;
    if (activeFilter === 'invalid') return !r.valid;
    if (activeFilter === 'company') return r.valid && r.entityType === 'Company';
    if (activeFilter === 'llp') return r.valid && r.entityType === 'LLP';
    if (activeFilter === 'duplicate') return r.isDuplicate;
    return true;
  });
}

function renderTable() {
  const rows = getFilteredResults();
  const tbody = document.getElementById('resultsTableBody');
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="px-4 py-8 text-center text-xs text-slate-400">No records match the current filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r, i) => {
    const statusBadge = r.valid
      ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">Valid</span>`
      : `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">Invalid</span>`;
    const dupBadge = r.isDuplicate
      ? `<span class="ml-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">DUP</span>`
      : '';
    const notes = r.valid
      ? `<div>${r.companyType}</div>${r.entityType === 'Company' ? `<div class="text-[11px] text-slate-400">${r.sector}</div>` : ''}`
      : `<div class="text-xs text-rose-600 space-y-0.5">${r.errors.map(e => `<div>• ${e}</div>`).join('')}</div>` +
        (r.suggestion ? `<button onclick="applySuggestion(${r.idx}, '${r.suggestion}')" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">Fix → ${r.suggestion}</button>` : '');

    return `
      <tr class="hover:bg-slate-50/70 transition print-break">
        <td class="px-4 py-3 text-xs text-slate-400">${i + 1}</td>
        <td class="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">${r.code}${dupBadge}</td>
        <td class="px-4 py-3 whitespace-nowrap">${statusBadge}</td>
        <td class="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">${r.entityType}</td>
        <td class="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">${r.listed}</td>
        <td class="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">${r.state}</td>
        <td class="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">${r.year}</td>
        <td class="px-4 py-3 text-xs text-slate-700 min-w-[200px]">${notes}</td>
        <td class="px-4 py-3 whitespace-nowrap no-print">
          <button onclick="openModal(${r.idx})" class="text-xs font-medium text-brand-600 hover:text-brand-800 hover:underline">Breakdown</button>
        </td>
      </tr>`;
  }).join('');
}

function openModal(idx) {
  const r = allResults[idx];
  document.getElementById('modalCode').textContent = r.code;
  const mc = document.getElementById('modalContent');
  if (r.entityType === 'Company' && r.code.length === 21) {
    mc.innerHTML = [
      ['Pos 1 · Listing Status', r.code[0], r.listed],
      ['Pos 2–6 · NIC Industry Code', r.nic, r.sector],
      ['Pos 7–8 · State / ROC Code', r.stateCode, r.state],
      ['Pos 9–12 · Year of Incorporation', r.year, 'Registered incorporation year'],
      ['Pos 13–15 · Company Type', r.typeCode, r.companyType],
      ['Pos 16–21 · RoC Registration No.', r.regNo, 'Sequential Registrar of Companies number']
    ].map(([label, val, desc]) => `
      <div class="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
        <div>
          <div class="text-xs font-semibold text-slate-800">${label}</div>
          <div class="text-[11px] text-slate-500">${desc}</div>
        </div>
        <div class="font-mono text-sm font-bold text-brand-700 bg-white px-2.5 py-1 rounded border border-slate-200">${val}</div>
      </div>`).join('');
  } else {
    mc.innerHTML = `
      <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
        <div><strong>Entity:</strong> ${r.entityType}</div>
        <div><strong>Status:</strong> ${r.valid ? 'Valid format' : 'Invalid format'}</div>
        ${r.errors.length ? `<div class="text-rose-600 mt-1">${r.errors.join('<br>')}</div>` : '<div>LLPINs follow the AAA-1234 format and do not encode state or year.</div>'}
      </div>`;
  }
  const m = document.getElementById('detailModal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function hideModal() {
  const m = document.getElementById('detailModal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}
function closeModal(e) {
  if (e.target.id === 'detailModal') hideModal();
}

function exportCSV() {
  const rows = getFilteredResults();
  const headers = ['Code', 'Status', 'Duplicate', 'Entity Type', 'Listed', 'State / ROC', 'Year', 'Company Type', 'NIC Sector', 'Errors'];
  const csv = [
    headers.join(','),
    ...rows.map(r => [
      r.code,
      r.valid ? 'Valid' : 'Invalid',
      r.isDuplicate ? 'Yes' : 'No',
      r.entityType,
      r.listed,
      r.state,
      r.year,
      r.companyType,
      r.sector || '',
      r.errors.join('; ')
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'filesure-cin-results.csv';
  a.click();
  showToast('CSV downloaded');
}

function copyResults() {
  const rows = getFilteredResults();
  const tsv = [
    ['Code', 'Status', 'Entity', 'Listed', 'State / ROC', 'Year', 'Type', 'Errors'].join('\t'),
    ...rows.map(r => [r.code, r.valid ? 'Valid' : 'Invalid', r.entityType, r.listed, r.state, r.year, r.companyType, r.errors.join('; ')].join('\t'))
  ].join('\n');
  navigator.clipboard.writeText(tsv).then(() => showToast('Copied to clipboard (TSV)'));
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('opacity-0');
  setTimeout(() => t.classList.add('opacity-0'), 2200);
}
