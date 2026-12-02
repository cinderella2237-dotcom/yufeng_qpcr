const confirmAction = (message) => confirm(globalThis.qpcrMessage?.(message) ?? message);
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
let groups = [],
  count = 2,
  activeRange = null,
  results = [],
  nextId = 1,
  summaries = [],
  runIndex = 0,
  states = [],
  batchMode = false;
const gene = (name = '', ct = '') => ({ name, ct });
const makeGroup = (name = '', ref = gene(), genes = []) => ({ id: nextId++, name, ref, genes });
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const fmt = (x) =>
  x !== 0 && (Math.abs(x) < 0.001 || Math.abs(x) >= 10000)
    ? Number(x).toExponential(3)
    : Number(x).toFixed(3);
const direction = (x) =>
  Math.abs(Math.log2(x)) < 1e-10 ? 'Unchanged' : x > 1 ? 'Upregulated' : 'Downregulated';
function parseCt(s) {
  let p = s
    .trim()
    .split(/[\s,，;；]+/)
    .filter(Boolean);
  if (!p.length || p.some((x) => !/^\d+(?:\.\d+)?$/.test(x) || Number(x) <= 0 || Number(x) > 100))
    return null;
  return p.map(Number);
}
function selectCt(s) {
  let raw = parseCt(s);
  if (!raw) return null;
  let included = raw.filter((v) => !activeRange || (v >= activeRange.min && v <= activeRange.max)),
    excluded = raw.filter((v) => activeRange && (v < activeRange.min || v > activeRange.max));
  return { raw, included, excluded };
}
function invalidate() {
  $('#output').hidden = true;
  results = [];
  summaries = [];
}
function groupLabel(g, i) {
  return g.name.trim() || (i === 0 ? 'control' : 'treatment' + i);
}
function syncNames() {
  if (!states.length) return;
  let names = groups.map((g, i) => groupLabel(g, i));
  states.forEach((st) =>
    st.groups.forEach((g, i) => {
      if (i < names.length) g.name = names[i];
    }),
  );
}
function updateControl() {
  let old = $('#control').value;
  $('#control').innerHTML = groups
    .map((g, i) => `<option value="${g.id}">${esc(groupLabel(g, i))}</option>`)
    .join('');
  if (groups.some((g) => String(g.id) === old)) $('#control').value = old;
  else {
    let c = groups.find((g) => g.name.toLowerCase() === 'control');
    if (c) $('#control').value = String(c.id);
  }
}
function statusText(s) {
  let p = selectCt(s);
  if (!p) return s.trim() ? 'Invalid Ct format' : '—';
  return activeRange
    ? `Included ${p.included.length} wells; excluded ${p.excluded.length} wells${p.excluded.length ? ': ' + p.excluded.join(', ') : ''}`
    : `All ${p.raw.length} wells included`;
}
function statusRefresh() {
  document.querySelectorAll('[data-status]').forEach((el) => {
    let [id, idx] = el.dataset.status.split(':').map(Number),
      g = groups.find((x) => x.id === id);
    if (g) el.textContent = statusText(idx < 0 ? g.ref.ct : g.genes[idx].ct);
  });
  $('#rangeStatus').textContent = activeRange
    ? `Applied ${activeRange.min}–${activeRange.max} (inclusive); outside values excluded. Raw values are retained. Reapply after changing limits.`
    : 'Filter disabled: all valid Ct values are included.';
}
function render() {
  let html = '';
  for (const g of groups) {
    while (g.genes.length < count) g.genes.push(gene());
    for (let i = -1; i < count; i++) {
      let row = i < 0 ? g.ref : g.genes[i];
      html +=
        '<tr>' +
        (i === -1
          ? `<td rowspan="${count + 1}" class="group-cell"><input aria-label="Group" data-id="${g.id}" data-field="group" value="${esc(g.name)}" placeholder="e.g. control"><button class="remove" data-remove="${g.id}" aria-label="Remove group">×</button></td>`
          : '') +
        `<td><span class="${i < 0 ? 'ref-label' : ''}">${i < 0 ? 'Reference' : 'Target gene ' + (i + 1)}</span></td><td><input aria-label="${i < 0 ? 'Reference gene' : 'Target gene name'}" data-id="${g.id}" data-idx="${i}" data-field="name" value="${esc(row.name)}" placeholder="${i < 0 ? 'e.g. GAPDH' : 'e.g. GeneA'}"></td><td><input aria-label="Ct technical replicates" data-id="${g.id}" data-idx="${i}" data-field="ct" value="${esc(row.ct)}" placeholder="e.g. 23.1 23.2 23.0"></td><td data-status="${g.id}:${i}"></td><td></td></tr>`;
    }
  }
  $('#rows').innerHTML = html;
  updateControl();
  statusRefresh();
}
$('#rows').addEventListener('input', (e) => {
  let x = e.target,
    g = groups.find((a) => a.id === Number(x.dataset.id));
  if (!g) return;
  if (x.dataset.field === 'group') {
    g.name = x.value;
    let idx = groups.indexOf(g);
    states.forEach((st) => {
      if (st.groups[idx] && st.groups !== groups) st.groups[idx].name = x.value;
    });
    updateControl();
  } else {
    let idx = Number(x.dataset.idx),
      row = idx < 0 ? g.ref : g.genes[idx];
    row[x.dataset.field] = x.value;
  }
  invalidate();
  statusRefresh();
});
$('#rows').addEventListener('click', (e) => {
  let id = Number(e.target.dataset.remove);
  if (!id) return;
  if (groups.length === 1) {
    $('#error').textContent = 'Keep at least one group.';
    return;
  }
  if (!confirmAction('Remove this group and its data in all experiments?')) return;
  let idx = groups.findIndex((g) => g.id === id);
  if (idx === 0) {
    $('#error').textContent = 'Keep the control group.';
    return;
  }
  groups.splice(idx, 1);
  states.forEach((st) => {
    if (st.groups !== groups) st.groups.splice(idx, 1);
  });
  invalidate();
  render();
});
$('#geneCount').addEventListener('change', (e) => {
  let n = Number(e.target.value);
  if (!Number.isInteger(n) || n < 1 || n > 50) {
    $('#error').textContent = 'The number of target genes must be an integer from 1 to 50.';
    e.target.value = count;
    return;
  }
  count = n;
  $('#error').textContent = '';
  invalidate();
  render();
});
$('#addGroup').onclick = () => {
  let n = 1;
  while (groups.some((g, i) => groupLabel(g, i) === 'treatment' + n)) n++;
  let name = 'treatment' + n;
  groups.push(makeGroup(name, gene('GAPDH')));
  states.forEach((st) => {
    if (st.groups !== groups) st.groups.push(makeGroup(name, gene('GAPDH')));
  });
  invalidate();
  render();
};
$('#applyRange').onclick = () => {
  let min = Number($('#minCt').value),
    max = Number($('#maxCt').value);
  if (
    !$('#minCt').value ||
    !$('#maxCt').value ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min <= 0 ||
    max > 100 ||
    min > max
  ) {
    $('#error').textContent = 'Enter a valid range: 0 < minimum Ct ≤ maximum Ct ≤ 100.';
    return;
  }
  activeRange = { min, max };
  $('#error').textContent = '';
  invalidate();
  statusRefresh();
};
$('#clearRange').onclick = () => {
  activeRange = null;
  $('#error').textContent = '';
  invalidate();
  statusRefresh();
};
$('#minCt').addEventListener('input', invalidate);
$('#maxCt').addEventListener('input', invalidate);
$('#control').addEventListener('change', invalidate);
function exampleGroups(run = 0) {
  let d = [
    [
      [24, 26, 27],
      [24, 24, 28],
      [24.2, 27.2, 26.2],
    ],
    [
      [24.1, 26.3, 27.2],
      [24.2, 24.5, 28.4],
      [24.1, 27.4, 26.3],
    ],
    [
      [23.9, 25.8, 26.8],
      [24.1, 24.3, 28.0],
      [24.3, 27.2, 26.5],
    ],
  ][run];
  return d.map((v, i) =>
    makeGroup(
      i === 0 ? 'control' : 'treatment' + i,
      gene('GAPDH', `${v[0]} ${(v[0] + 0.1).toFixed(1)} ${(v[0] - 0.1).toFixed(1)}`),
      [
        gene('GeneA', `${v[1]} ${(v[1] + 0.1).toFixed(1)} ${(v[1] - 0.1).toFixed(1)}`),
        gene('GeneB', `${v[2]} ${(v[2] + 0.1).toFixed(1)} ${(v[2] - 0.1).toFixed(1)}`),
      ],
    ),
  );
}
function loadExample() {
  count = 2;
  $('#geneCount').value = 2;
  let triple = $('#mode').value === '3';
  if (triple) {
    states = Array.from({ length: 3 }, (_, i) => ({ groups: exampleGroups(i), control: null }));
    groups = states[runIndex].groups;
  } else {
    groups = exampleGroups();
    states[0] = { groups, control: null };
    for (let i = 1; i < states.length; i++) {
      states[i].groups = groups.map((g, j) => {
        let old = states[i].groups[j] || makeGroup(g.name, gene(g.ref.name), []);
        old.name = g.name;
        return old;
      });
    }
  }
  activeRange = null;
  $('#error').textContent = '';
  invalidate();
  render();
  $('#control').value = String(groups[0].id);
}
$('#example').onclick = () => {
  if (
    !confirmAction(
      $('#mode').value === '3'
        ? 'Load example data and replace input in all three experiments?'
        : 'Load example data and replace the current input? Other experiment group structures may also change.',
    )
  )
    return;
  loadExample();
};
$('#clear').onclick = () => {
  if (!confirmAction('Clear all groups and data in all three experiments?')) return;
  groups = [makeGroup('control', gene(), [])];
  states.forEach((st) => {
    if (st.groups !== groups) st.groups = [makeGroup('control', gene(), [])];
  });
  activeRange = null;
  $('#error').textContent = '';
  invalidate();
  render();
};
function calculateCurrent() {
  let errors = [],
    names = new Set(),
    prepared = [],
    control = groups.find((g) => String(g.id) === $('#control').value);
  if (!control) errors.push('Select a control group.');
  groups.forEach((g, gi) => {
    let label = groupLabel(g, gi);
    if (names.has(label)) errors.push(`Group “${label}” is duplicated; use unique names.`);
    names.add(label);
    if (!g.ref.name.trim()) errors.push(`Group ${gi + 1}: enter a reference gene name.`);
    let r = selectCt(g.ref.ct);
    if (!r)
      errors.push(
        `${label || 'Group ' + (gi + 1) + ''}: reference Ct is missing or invalid (must be > 0 and ≤ 100).`,
      );
    else if (!r.included.length)
      errors.push(`${label}: all reference wells were excluded; adjust or clear the filter.`);
    let seen = new Set();
    g.genes.slice(0, count).forEach((t, i) => {
      let tname = t.name.trim();
      if (!tname) errors.push(`${label}: target gene ${i + 1} is missing.`);
      else if (seen.has(tname)) errors.push(`${label}: target gene “${tname}” is duplicated.`);
      seen.add(tname);
      let a = selectCt(t.ct);
      if (!a) errors.push(`${label} / ${tname || 'Target gene ' + (i + 1)}: Ct is missing or invalid.`);
      else if (!a.included.length)
        errors.push(`${label} / ${tname}: all wells were excluded; adjust or clear the filter.`);
      if (a && a.included.length && r && r.included.length && tname && g.ref.name.trim())
        prepared.push({
          group: g,
          label,
          target: tname,
          ref: g.ref.name.trim(),
          a,
          r,
          tm: mean(a.included),
          rm: mean(r.included),
        });
    });
  });
  if (control) {
    let ctl = prepared.filter((x) => x.group === control);
    prepared.forEach((x) => {
      if (!ctl.some((y) => y.target === x.target && y.ref === x.ref))
        errors.push(
          `${x.label} / ${x.target}: the control lacks the matching target and reference combination.`,
        );
    });
  }
  if (errors.length) {
    $('#error').textContent = [...new Set(errors)].join('\n');
    invalidate();
    return;
  }
  $('#error').textContent = '';
  let ctl = prepared.filter((x) => x.group === control);
  results = prepared.map((x) => {
    let c = ctl.find((y) => y.target === x.target && y.ref === x.ref),
      delta = x.tm - x.rm,
      cd = c.tm - c.rm,
      dd = delta - cd;
    return { ...x, delta, cd, dd, fold: 2 ** -dd };
  });
  if (!batchMode) renderResults(groupLabel(control, groups.indexOf(control)));
}
function renderResults(control) {
  $('#runColumn').hidden = $('#mode').value === '1';
  renderGraphPad();
  $('#resultSub').textContent = `Control: ${control} · ${results.length} group × target records`;
  $('#resultRows').innerHTML = results
    .map(
      (x) =>
        `<tr>${x.run ? `<td>${esc(x.run)}</td>` : ''}<td translate="no">${esc(x.label)}</td><td translate="no">${esc(x.target)} / ${esc(x.ref)}</td><td>${fmt(x.tm)}</td><td>${fmt(x.rm)}</td><td>${fmt(x.delta)}</td><td>${fmt(x.cd)}</td><td>${fmt(x.dd)}</td><td><b>${fmt(x.fold)}</b></td><td>${direction(x.fold)}</td><td>${x.a.included.length} / ${x.r.included.length}</td></tr>`,
    )
    .join('');
  let max = Math.max(1, ...results.map((x) => Math.abs(Math.log2(x.fold))));
  $('#chart').innerHTML = results
    .map((x) => {
      let v = Math.log2(x.fold),
        w = (Math.abs(v) / max) * 48;
      return `<div class="plot-row"><span>${x.run ? '<span>' + esc(x.run) + '</span> · ' : ''}<span translate="no">${esc(x.target)} / ${esc(x.label)}</span></span><div class="bar-wrap"><span class="bar-mid"></span><span class="bar ${v < 0 ? 'down' : ''}" style="left:${v < 0 ? 50 - w : 50}%;width:${w}%"></span></div><b>${fmt(x.fold)}×</b></div>`;
    })
    .join('');
  $('#output').hidden = false;
  $('#output').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
let graphTables = [];
function renderGraphPad() {
  let pairs = [...new Set(results.map((x) => JSON.stringify([x.target, x.ref])))];
  graphTables = pairs.map((k) => {
    let [target, ref] = JSON.parse(k),
      part = results.filter((x) => x.target === target && x.ref === ref),
      labels = [...new Set(part.map((x) => x.label))],
      runs = $('#mode').value === '3' ? ['Experiment 1', 'Experiment 2', 'Experiment 3'] : [null];
    let safe = (s) => String(s).replace(/[\t\r\n]+/g, ' ');
    let text = [
      labels.map(safe).join('\t'),
      ...runs.map((run) =>
        labels
          .map((label) => {
            let r = part.find((x) => x.label === label && (run === null || x.run === run));
            return r ? String(r.fold) : '';
          })
          .join('\t'),
      ),
    ].join('\n');
    return { target, ref, text, labels, runs, part };
  });
  $('#graphpadTables').innerHTML = graphTables
    .map(
      (g, i) =>
        `<div class="graphpad-block"><h4 translate="no">${esc(g.target)} / ${esc(g.ref)}</h4><p>Groups are columns and rows follow experiment order. Paste into a new Prism Column table.</p><div class="table-wrap"><table><thead><tr><th>Order</th>${g.labels.map((label) => `<th translate="no">${esc(label)}</th>`).join('')}</tr></thead><tbody>${g.runs
          .map(
            (run, n) =>
              `<tr><th>${g.runs.length > 1 ? 'Experiment ' + (n + 1) : 'Result'}</th>${g.labels
                .map((label) => {
                  let r = g.part.find((x) => x.label === label && (run === null || x.run === run));
                  return `<td>${r ? fmt(r.fold) : '—'}</td>`;
                })
                .join('')}</tr>`,
          )
          .join(
            '',
          )}</tbody></table></div><p>The text below retains full precision. If automatic copying is unavailable, select and copy it manually.</p><textarea readonly aria-label="${esc(g.target)} GraphPad data" id="graphpad${i}" rows="5">${esc(g.text)}</textarea><div class="buttons"><button type="button" class="secondary" data-graph-copy="${i}">Copy table</button><span id="copyStatus${i}" role="status"></span></div></div>`,
    )
    .join('');
}
$('#graphpadTables').addEventListener('click', async (e) => {
  let i = e.target.dataset.graphCopy;
  if (i === undefined) return;
  let field = $('#graphpad' + i),
    status = $('#copyStatus' + i);
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw Error();
    await navigator.clipboard.writeText(graphTables[i].text);
    status.textContent = 'Copied. Paste into Prism.';
  } catch {
    field.focus();
    field.select();
    status.textContent = 'Data selected. Press Ctrl+C, then paste into Prism.';
  }
});
function csv(v) {
  let s = String(v ?? '');
  if (typeof v === 'string' && /^[\s]*[=+@\-\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
$('#download').onclick = () => {
  let header = [
    'Record type',
    'Experiment',
    'Group',
    'Target gene',
    'Reference',
    'Raw target Ct',
    'Included target Ct',
    'Excluded target Ct',
    'Raw reference Ct',
    'Included reference Ct',
    'Excluded reference Ct',
    'Filter range',
    'Mean target Ct',
    'Mean reference Ct',
    'ΔCt',
    'Control ΔCt',
    'ΔΔCt',
    'Relative expression',
    'Direction',
    'Experiment count',
    'Mean ΔΔCt',
    'ΔΔCt SD',
  ];
  let data = [
    header,
    ...results.map((x) => [
      'Experiment detail',
      x.run || '',
      x.label,
      x.target,
      x.ref,
      x.a.raw.join(' '),
      x.a.included.join(' '),
      x.a.excluded.join(' '),
      x.r.raw.join(' '),
      x.r.included.join(' '),
      x.r.excluded.join(' '),
      activeRange ? `${activeRange.min}–${activeRange.max}` : 'Disabled',
      x.tm,
      x.rm,
      x.delta,
      x.cd,
      x.dd,
      x.fold,
      direction(x.fold),
      '',
      '',
      '',
    ]),
    ...summaries.map((x) => [
      'Summary',
      '',
      x.label,
      x.target,
      x.ref,
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      x.fold,
      direction(x.fold),
      3,
      x.mean,
      x.sd,
    ]),
  ];
  let u = URL.createObjectURL(
      new Blob(['\ufeff' + data.map((row) => row.map(csv).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    ),
    a = document.createElement('a');
  a.href = u;
  a.download = 'qpcr-results.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
};
function parseTable(text) {
  let delimiter = text.includes('\t') ? '\t' : ',',
    rows = [],
    row = [],
    cell = '',
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === delimiter && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (quoted) throw Error('Unclosed quoted field.');
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}
function importText(text) {
  try {
    let rows = parseTable(text.replace(/^\ufeff/, ''));
    if (rows.length && /^(group|分组)$/i.test(rows[0][0]) && /^(type|类型)$/i.test(rows[0][1])) rows.shift();
    if (!rows.length) throw Error('No data to import.');
    let imported = [],
      current = null;
    for (let i = 0; i < rows.length; i++) {
      let r = rows[i];
      if (r.length !== 4)
        throw Error(`Data row ${i + 1} requires four columns; quote Ct values containing commas.`);
      let [group, type, name, ct] = r;
      if (/^(reference|内参|内参基因)$/i.test(type)) {
        if (!group) group = imported.length === 0 ? 'control' : 'treatment' + imported.length;
        current = makeGroup(group, gene(name, ct));
        imported.push(current);
      } else if (/^(target|目的基因)$/i.test(type)) {
        if (!current || group)
          throw Error(`Data row ${i + 1} target row must follow a reference row with a blank group cell.`);
        current.genes.push(gene(name, ct));
      } else throw Error(`Data row ${i + 1} type must be Reference or Target.`);
    }
    if (imported.some((g) => g.genes.length !== count))
      throw Error(`Each group requires ${count} target rows.`);
    if (
      $('#mode').value === '3' &&
      (imported.length !== groups.length ||
        imported.some((g, i) => groupLabel(g, i) !== groupLabel(groups[i], i)))
    )
      throw Error(
        'The imported groups must match the current group names and count in three-experiment mode.',
      );
    if (
      !confirmAction(
        'Import replaces the current experiment and synchronizes groups; removing groups deletes their data in other experiments. Continue?',
      )
    )
      return;
    groups = imported;
    states.forEach((st, i) => {
      if (i === runIndex) {
        st.groups = groups;
        return;
      }
      st.groups = groups.map((g, j) => {
        let existing = st.groups[j] || makeGroup(g.name, gene(g.ref.name), []);
        existing.name = g.name;
        return existing;
      });
    });
    activeRange = null;
    $('#error').textContent = '';
    invalidate();
    render();
  } catch (e) {
    $('#error').textContent = 'Import failed: ' + e.message;
  }
}
$('#pasteButton').onclick = () => importText($('#paste').value);
$('#file').onchange = async (e) => {
  try {
    if (e.target.files[0]) importText(await e.target.files[0].text());
  } catch {
    $('#error').textContent = 'Could not read the file.';
  } finally {
    e.target.value = '';
  }
};
groups = [makeGroup('control', gene(), []), makeGroup('treatment1', gene(), [])];
render();
states = [
  { groups, control: $('#control').value },
  ...Array.from({ length: 2 }, () => ({
    groups: groups.map((g) => makeGroup(g.name, gene(g.ref.name), [])),
    control: null,
  })),
];
function saveRun() {
  states[runIndex] = { groups, control: $('#control').value };
}
function showRun(i) {
  let controlIndex = groups.findIndex((g) => String(g.id) === $('#control').value);
  saveRun();
  runIndex = i;
  groups = states[i].groups;
  render();
  if (groups[controlIndex]) $('#control').value = String(groups[controlIndex].id);
  $('#runLabel').textContent = 'Current table: Experiment ' + (i + 1);
  document
    .querySelectorAll('[data-run]')
    .forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.run) === i)));
  invalidate();
}
$('#runTabs').addEventListener('click', (e) => {
  if (e.target.dataset.run !== undefined) showRun(Number(e.target.dataset.run));
});
$('#mode').addEventListener('change', (e) => {
  $('#runTabs').hidden = e.target.value !== '3';
  $('#runLabel').hidden = e.target.value !== '3';
  if (e.target.value === '1' && runIndex !== 0) showRun(0);
  else invalidate();
});
$('#calculate').onclick = () => {
  if ($('#mode').value === '1') {
    summaries = [];
    $('#summaryCard').hidden = true;
    calculateCurrent();
    return;
  }
  let controlIndex = groups.findIndex((g) => String(g.id) === $('#control').value);
  saveRun();
  let original = runIndex,
    all = [],
    errors = [],
    keySets = [],
    controls = [];
  batchMode = true;
  for (let i = 0; i < 3; i++) {
    groups = states[i].groups;
    render();
    if (groups[controlIndex]) $('#control').value = String(groups[controlIndex].id);
    states[i].control = $('#control').value;
    let ctl = groups.find((g) => String(g.id) === $('#control').value);
    controls.push(ctl ? groupLabel(ctl, groups.indexOf(ctl)) : '');
    calculateCurrent();
    let error = $('#error').textContent;
    if (error) {
      errors.push('Experiment ' + (i + 1) + ': ' + error);
      continue;
    }
    let part = results.map((x) => ({ ...x, run: 'Experiment ' + (i + 1) }));
    all.push(...part);
    keySets.push(new Set(part.map((x) => JSON.stringify([x.label, x.target, x.ref]))));
  }
  batchMode = false;
  groups = states[original].groups;
  runIndex = original;
  render();
  if (states[original].control) $('#control').value = states[original].control;
  if (
    !errors.length &&
    (new Set(controls).size !== 1 ||
      keySets.some((x) => x.size !== keySets[0].size || [...keySets[0]].some((k) => !x.has(k))))
  )
    errors.push('Control, group, target, and reference names must match across all three experiments.');
  if (errors.length) {
    $('#error').textContent = errors.join('\n');
    invalidate();
    return;
  }
  $('#error').textContent = '';
  let pooled = new Map();
  all
    .filter((x) => x.label === controls[0])
    .forEach((x) => {
      let k = JSON.stringify([x.target, x.ref]);
      if (!pooled.has(k)) pooled.set(k, []);
      pooled.get(k).push(x.delta);
    });
  all.forEach((x) => {
    x.cd = mean(pooled.get(JSON.stringify([x.target, x.ref])));
    x.dd = x.delta - x.cd;
    x.fold = 2 ** -x.dd;
  });
  results = all;
  summaries = [...keySets[0]].map((k) => {
    let vals = all.filter((x) => JSON.stringify([x.label, x.target, x.ref]) === k),
      m = mean(vals.map((x) => x.dd)),
      sd = Math.sqrt(vals.reduce((a, x) => a + (x.dd - m) ** 2, 0) / (vals.length - 1));
    return { label: vals[0].label, target: vals[0].target, ref: vals[0].ref, mean: m, sd, fold: 2 ** -m };
  });
  $('#summaryRows').innerHTML = summaries
    .map(
      (x) =>
        `<tr><td translate="no">${esc(x.label)}</td><td translate="no">${esc(x.target)} / ${esc(x.ref)}</td><td>3</td><td>${fmt(x.mean)}</td><td>${fmt(x.sd)}</td><td>${fmt(x.fold)}</td><td>${direction(x.fold)}</td></tr>`,
    )
    .join('');
  $('#summaryCard').hidden = false;
  renderResults(controls[0]);
  $('#resultSub').textContent =
    'Three independent experiments · normalized to the mean control ΔCt · ' + results.length + ' records';
};
