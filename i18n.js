/* UI translations preserve user-entered data and the underlying calculation state. */
(() => {
  'use strict';
  let language = 'en';
  const originals = new WeakMap(),
    attributes = new WeakMap();
  const zh = {
    'qPCR · LOCAL ANALYSIS': 'qPCR · 浏览器本地计算',
    'qPCR Relative Expression': 'qPCR 相对表达',
    Analysis: '分析平台',
    'Enter technical replicate Ct values and calculate expression relative to a control.':
      '输入技术复孔 Ct，计算相对于对照组的表达量。',
    'Set up experiments and groups': '设置实验与分组',
    'Enter reference and target Ct values': '填写内参和目的基因 Ct',
    'Review and export results': '检查并导出结果',
    Workflow: '使用流程',
    'Getting started': '操作指引',
    'Set up:': '设置实验：',
    'Choose one or three independent experiments, set the number of target genes, and add groups.':
      '选择单次或三次独立实验，设置目的基因数量并添加分组。',
    'Enter data:': '录入数据：',
    'Enter the reference gene first, followed by target genes. Separate Ct replicate values with spaces. In three-experiment mode, complete each experiment separately. You can also load example data or import a table.':
      '每组先填写内参，再填写目的基因。Ct 复孔用空格分隔。三次独立实验需分别填写，也可载入示例或导入表格。',
    'Calculate:': '计算结果：',
    'Select a control group. Optionally apply a Ct range filter, then select Calculate expression.':
      '选择对照组。按需应用 Ct 范围筛选，再点击“计算表达量”。',
    'Use results:': '使用结果：',
    "Review the details, download a CSV, or copy each gene's table into a GraphPad Prism Column table.":
      '查看明细、下载 CSV，或将各基因表格复制到 GraphPad Prism 的 Column 表。',
    'INPUT DATA': '数据录入',
    'Groups and Ct values': '分组与 Ct 数据',
    'The first row of each group is its reference gene; following rows are target genes. All targets in that group share the reference.':
      '每组第一行为内参，后续为目的基因。同组目的基因共用该内参。',
    'Load example': '载入示例',
    '+ Add group': '＋ 添加分组',
    'Each group represents one sample or pooled sample and its matching reference. Ct values are technical replicates, not independent biological replicates. Do not mix Ct values from independent biological samples in one group.':
      '每组代表一份样品或合样及其配套内参。Ct 值为技术复孔，不是独立生物学重复。请勿将独立生物样本的 Ct 混入同一组。',
    'Experiment mode': '实验模式',
    'Single experiment': '单次实验',
    'Three independent experiments': '三次独立重复实验',
    'Three experiments share group structure and control selection; enter Ct values separately for each experiment.':
      '三次实验共享分组结构和对照选择。请分别输入各次 Ct。',
    'Target genes per group': '每组目的基因数量',
    'Reducing the number hides extra rows; increase it to restore them.':
      '减少数量时隐藏多余行。重新增加可恢复。',
    Group: '分组',
    Type: '类型',
    'Gene name': '基因名称',
    'Ct technical replicates (space, comma, or semicolon separated)': 'Ct 技术复孔（空格、逗号或分号分隔）',
    'Filter status': '筛选状态',
    'Ct range filter': 'Ct 范围筛选',
    'Optionally exclude wells outside an inclusive range. 20–30 is only an example, not a universal quality threshold. Raw values remain available for restoration.':
      '可选用闭区间筛选并排除范围外孔。20–30 仅为示例，并非通用质量标准。原始数据保留，可恢复。',
    'Minimum Ct': '最低 Ct',
    'Maximum Ct': '最高 Ct',
    'Apply filter': '应用筛选',
    'Restore all wells': '恢复全部孔',
    'Filter disabled: all valid Ct values are included.': '未启用筛选：所有有效 Ct 均参与计算。',
    'Control group': '对照组',
    'Clear data': '清空数据',
    'Calculate expression': '计算表达量',
    'Paste or import CSV / TSV': '批量粘贴或导入 CSV / TSV',
    'Four columns: Group, Type, Gene, Ct values. Start each group with a Reference row; follow it with Target rows with an empty group cell. A blank group name is assigned automatically. Each group must have the configured number of target rows. Paste tab-separated data or import UTF-8 CSV; quote Ct fields containing commas. Import replaces the current experiment table.':
      '按“分组、类型、基因、Ct”排列四列。每组第一行类型填“内参”（Reference），后续行填“目的基因”（Target）并将分组列留空。空组名自动编号。每组目的基因行数须与设置一致。可粘贴制表符数据或导入 UTF-8 CSV。Ct 含逗号时用双引号包裹。导入替换当前实验表。',
    'Import pasted data': '导入粘贴内容',
    'Choose CSV / TSV': '选择 CSV / TSV',
    RESULTS: '结果',
    Results: '分析结果',
    'Download results CSV': '下载结果 CSV',
    'Expression overview': '组间表达概览',
    'Relative expression · logarithmic scale': '相对表达量 · 对数坐标',
    'Relative to control': '相对对照组',
    'METHOD NOTES': '方法说明',
    'Understanding results': '结果说明',
    ' = mean target Ct − mean reference Ct': ' = 目的基因平均 Ct − 内参平均 Ct',
    ' = sample ΔCt − control ΔCt (mean control ΔCt in three-experiment mode)':
      ' = 样本 ΔCt − 对照 ΔCt（三次模式使用对照平均 ΔCt）',
    'Relative expression': '相对表达量',
    '; above 1 indicates upregulation, below 1 downregulation.': '。大于 1 为上调，小于 1 为下调。',
    'Direction describes fold change and does not establish statistical significance.':
      '方向仅描述表达倍数，不代表统计显著性。',
    'Three-experiment summary': '三次独立实验汇总',
    'The mean control ΔCt across three experiments is the common baseline for each experiment, including controls. Fold change is 2 raised to the negative mean ΔΔCt; SD is the sample SD of ΔΔCt. A common baseline does not correct batch effects.':
      '三次对照 ΔCt 的平均值是所有实验（包括各次对照）的共同基线。汇总倍数为 2 的负平均 ΔΔCt 次方，SD 为 ΔΔCt 的样本标准差。共同基线不会自动校正批次效应。',
    'Target / reference': '目的 / 内参',
    Experiments: '实验数',
    'Mean ΔΔCt': '平均 ΔΔCt',
    'Geometric mean expression': '几何平均表达量',
    Direction: '方向',
    'Calculation details': '计算明细',
    'Each row represents one group and target; means use retained technical wells.':
      '每行对应一个分组和目的基因。均值使用保留的技术复孔。',
    Experiment: '实验',
    'Mean target Ct': '目的基因平均 Ct',
    'Mean reference Ct': '内参平均 Ct',
    'Control ΔCt': '对照 ΔCt',
    'Retained wells (target / reference)': '保留孔数（目的 / 内参）',
    'GraphPad Prism data': 'GraphPad Prism 数据',
    'A separate table per target; groups are columns and independent experiments are rows.':
      '每个目的基因单独成表：列为分组，行为独立实验。',
    'Groups are columns and rows follow experiment order. Paste into a new Prism Column table.':
      '列为分组，行按实验顺序排列。请粘贴到 Prism 的 Column 表。',
    Order: '次序',
    Result: '结果',
    'The text below retains full precision. If automatic copying is unavailable, select and copy it manually.':
      '下方数据保留完整精度。若无法自动复制，请手动选中并复制。',
    'Copy table': '复制此表',
    'Copied. Paste into Prism.': '已复制，可粘贴到 Prism。',
    'Data selected. Press Ctrl+C, then paste into Prism.': '已选中数据，请按 Ctrl+C 复制，再粘贴到 Prism。',
    'Method and data notes': '实验与数据说明',
    ' assumes similar amplification efficiencies close to 100%. Validate efficiency, reference stability, amplification and melt curves, and negative controls. Missing or undetermined Ct values must not be entered as zero.':
      ' 假设扩增效率相近且接近 100%。请验证扩增效率、内参稳定性、扩增和熔解曲线及阴性对照。缺失或未检出的 Ct 不可填 0。',
    'Data are processed locally in your browser. Refreshing clears current input; export results first.':
      '数据在浏览器本地处理。刷新会清除当前输入，请先导出结果。',
    'qPCR Relative Expression Analysis · Local calculation · Research and educational use':
      'qPCR 相对表达分析平台 · 浏览器本地计算 · 科研与教学用途',
    Reference: '内参',
    'Reference gene': '内参基因',
    'Target gene name': '目的基因名称',
    'Ct technical replicates': 'Ct 技术复孔',
    'Remove group': '删除分组',
    'e.g. control': '如 control',
    'e.g. GAPDH': '如 GAPDH',
    'e.g. GeneA': '如 GeneA',
    'e.g. 23.1 23.2 23.0': '如 23.1 23.2 23.0',
    Unchanged: '无变化',
    Upregulated: '上调',
    Downregulated: '下调',
    'Invalid Ct format': 'Ct 格式无效',
    'Load example data and replace input in all three experiments?':
      '载入示例将替换三次实验的全部输入，继续吗？',
    'Load example data and replace the current input? Other experiment group structures may also change.':
      '载入示例将替换当前输入，其他实验的分组结构也可能改变。继续吗？',
    'Clear all groups and data in all three experiments?': '清除全部三次实验的分组和数据？',
    'Remove this group and its data in all experiments?': '删除所有实验中的此分组及其数据？',
    'Import replaces the current experiment and synchronizes groups; removing groups deletes their data in other experiments. Continue?':
      '导入将替换当前实验并同步分组。删除分组会删除其他实验对应数据。继续吗？',
  };
  Object.assign(zh, {
    'Keep at least one group.': '请至少保留一个分组。',
    'Keep the control group.': '请保留 control 分组。',
    'The number of target genes must be an integer from 1 to 50.': '目的基因数量须为 1–50 的整数。',
    'Enter a valid range: 0 < minimum Ct ≤ maximum Ct ≤ 100.':
      '请输入有效范围：0 < 最低 Ct ≤ 最高 Ct ≤ 100。',
    'Select a control group.': '请选择对照组。',
    'No data to import.': '没有可导入的数据。',
    'Unclosed quoted field.': '存在未闭合的引号。',
    'Control, group, target, and reference names must match across all three experiments.':
      '三次实验的对照、分组、目的基因和内参名称必须一致。',
    'The imported groups must match the current group names and count in three-experiment mode.':
      '三次模式下导入表的分组名称和数量须与当前一致。',
  });

  zh['ΔΔCt SD'] = 'ΔΔCt 标准差';
  zh['Paste CSV or TSV data'] = '粘贴 CSV 或 TSV 数据';
  zh['Could not read the file.'] = '无法读取文件，请重新选择。';

  const messages = new Map(Object.entries(zh).map(([key, value]) => [key.trim(), value.trim()]));
  const patterns = [
    [/^Experiment (\d+)$/, '实验 $1'],
    [/^Current table: Experiment (\d+)$/, '当前表格：实验 $1'],
    [/^Target gene (\d+)$/, '目的基因 $1'],
    [/^All (\d+) wells included$/, '全部 $1 孔参与计算'],
    [/^Included (\d+) wells; excluded (\d+) wells(.*)$/, '保留 $1 孔，排除 $2 孔$3'],
    [
      /^Applied (.+)–(.+) \(inclusive\); outside values excluded\. Raw values are retained\. Reapply after changing limits\.$/,
      '已应用 $1–$2（含边界）。范围外的孔不参与计算，原始值保留。修改范围后请重新应用。',
    ],
    [/^Control: (.+) · (\d+) group × target records$/, '对照组：$1 · 共 $2 条结果'],
    [
      /^Three independent experiments · normalized to the mean control ΔCt · (\d+) records$/,
      '三次独立实验 · 使用对照平均 ΔCt 共同归一化 · 共 $1 条结果',
    ],
    [/^Group (\d+): enter a reference gene name\.$/, '第 $1 组：请填写内参名称。'],
    [/^(.+): reference Ct is missing or invalid.*$/, '$1：请填写有效的内参 Ct（0 < Ct ≤ 100）。'],
    [/^(.+): all reference wells were excluded.*$/, '$1：内参复孔全部被排除，请调整或取消筛选。'],
    [/^(.+): target gene (\d+) is missing\.$/, '$1：请填写第 $2 个目的基因的名称。'],
    [/^(.+): target gene “(.+)” is duplicated\.$/, '$1：目的基因“$2”重复。'],
    [
      /^(.+) \/ Target gene (\d+): Ct is missing or invalid\.$/,
      '$1 / 目的基因 $2：请填写有效的 Ct（0 < Ct ≤ 100）。',
    ],
    [/^(.+): Ct is missing or invalid\.$/, '$1：请填写有效的 Ct（0 < Ct ≤ 100）。'],
    [/^(.+): all wells were excluded.*$/, '$1：所有复孔被排除，请调整或取消筛选。'],
    [
      /^(.+): the control lacks the matching target and reference combination\.$/,
      '$1：对照组缺少对应的目的基因与内参组合。',
    ],
    [/^Group “(.+)” is duplicated; use unique names\.$/, '分组“$1”重复，请使用不同名称。'],
    [
      /^Data row (\d+) requires four columns; quote Ct values containing commas\.$/,
      '第 $1 行数据应有四列。Ct 值含逗号时，请用双引号包住整格内容。',
    ],
    [
      /^Data row (\d+) target row must follow a reference row with a blank group cell\.$/,
      '第 $1 行数据为目的基因。它应位于该组内参行之后，且分组列留空。',
    ],
    [
      /^Data row (\d+) type must be Reference or Target\.$/,
      '第 $1 行数据的类型应为内参（Reference）或目的基因（Target）。',
    ],
    [/^Each group requires (\d+) target rows\.$/, '每组应有 $1 行目的基因。'],
  ];

  function translateLine(line) {
    const key = line.trim();
    if (!key) return line;
    let value = messages.get(key);
    if (!value && key.startsWith('Import failed: ')) {
      value = '导入失败：' + translateLine(key.slice('Import failed: '.length));
    }
    const problem = key.match(/^Experiment (\d+): (.+)$/);
    if (problem) value = '实验 ' + problem[1] + '：' + translateLine(problem[2]);
    if (!value) {
      const pattern = patterns.find(([re]) => re.test(key));
      if (!pattern) return line;
      value = key.replace(...pattern);
    }
    return line.replace(key, () => value);
  }

  function translate(source) {
    // HTML indentation can wrap one static message across multiple lines.
    const message = messages.get(source.trim().replace(/\s+/g, ' '));
    if (message) return source.replace(source.trim(), () => message);
    return source.split('\n').map(translateLine).join('\n');
  }

  // Keep the English source separate from its rendered translation.
  // Never translate data cells, selected group names or the copied Prism matrix.
  const excluded = 'script,style,textarea,[translate="no"],#language-switch';
  function renderText(node) {
    if (!node.parentElement || node.parentElement.closest(excluded)) return;
    const saved = originals.get(node);
    const source = saved && saved.rendered === node.nodeValue ? saved.source : node.nodeValue;
    const rendered = language === 'zh' ? translate(source) : source;
    originals.set(node, { source, rendered });
    if (node.nodeValue !== rendered) node.nodeValue = rendered;
  }

  function renderAttributes(el) {
    const state = attributes.get(el) || {};
    for (const key of ['aria-label', 'placeholder']) {
      if (!el.hasAttribute(key)) continue;
      const current = el.getAttribute(key);
      const source = state[key]?.rendered === current ? state[key].source : current;
      let rendered = source;
      if (language === 'zh') {
        if (el.id === 'paste' && key === 'placeholder') {
          rendered = source.replace(/\tReference\t/g, '\t内参\t').replace(/\tTarget\t/g, '\t目的基因\t');
        } else if (el.matches('.graphpad-block textarea')) {
          rendered = source.replace(/ GraphPad data$/, ' GraphPad 数据');
        } else {
          rendered = translate(source);
        }
      }
      state[key] = { source, rendered };
      if (current !== rendered) el.setAttribute(key, rendered);
    }
    attributes.set(el, state);
  }

  function renderTree(root) {
    if (root.nodeType === Node.TEXT_NODE) return renderText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) renderText(walker.currentNode);
    const selector = '[aria-label],[placeholder]';
    if (root.matches(selector)) renderAttributes(root);
    root.querySelectorAll(selector).forEach(renderAttributes);
  }

  // Only newly rendered labels need translation while the user types.
  const observer = new MutationObserver((records) => {
    for (const change of records) {
      for (const node of change.addedNodes) {
        if (node.isConnected) renderTree(node);
      }
    }
  });

  const picker = document.getElementById('language-switch');
  function changeLanguage() {
    observer.disconnect();
    language = picker.value;
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = language === 'zh' ? 'qPCR 相对表达分析平台' : 'qPCR Relative Expression Analysis';
    renderTree(document.body);
    if (language === 'zh') observer.observe(document.body, { childList: true, subtree: true });
  }
  picker.addEventListener('change', changeLanguage);
  window.qpcrMessage = (message) => (language === 'zh' ? translate(message) : message);
  changeLanguage();
})();
