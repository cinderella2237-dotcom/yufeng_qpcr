const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert');
class Element {
  constructor(id) {
    this.id = id;
    this.value = '';
    this.hidden = false;
    this.textContent = '';
    this._html = '';
  }
  set innerHTML(v) {
    this._html = v;
    if (this.id === 'control') {
      let m = v.match(/<option value="([^"]*)"/);
      this.value = m ? m[1] : '';
    }
  }
  get innerHTML() {
    return this._html;
  }
  addEventListener() {}
  scrollIntoView() {}
  click() {}
}
const els = {};
for (const id of [
  'rows',
  'control',
  'output',
  'geneCount',
  'error',
  'rangeStatus',
  'minCt',
  'maxCt',
  'applyRange',
  'clearRange',
  'addGroup',
  'example',
  'clear',
  'calculate',
  'resultSub',
  'resultRows',
  'chart',
  'download',
  'paste',
  'pasteButton',
  'file',
  'mode',
  'runTabs',
  'runLabel',
  'summaryCard',
  'summaryRows',
  'graphpadTables',
  'runColumn',
])
  els[id] = new Element(id);
els.mode.value = '1';
const ctx = {
  document: {
    querySelector: (s) => els[s.slice(1)],
    querySelectorAll: () => [],
    createElement: () => new Element(),
  },
  console,
  URL,
  Blob,
  setTimeout,
  confirm: () => true,
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('app.js', 'utf8'), ctx);
assert.ok(vm.runInContext('groups.every(g=>!g.ref.ct && g.genes.every(x=>!x.ct && !x.name))', ctx));
vm.runInContext("$('#mode').value='3';$('#example').onclick();$('#calculate').onclick()", ctx);
assert.strictEqual(els.error.textContent, '');
assert.strictEqual(vm.runInContext('results.length', ctx), 18);
assert.strictEqual(vm.runInContext('graphTables[0].text.split("\\n").length', ctx), 4);
let tab = JSON.parse(vm.runInContext('JSON.stringify(graphTables[0])', ctx));
let lines = tab.text.split('\n').map((x) => x.split('\t'));
assert.deepStrictEqual(lines[0], ['control', 'treatment1', 'treatment2']);
assert.equal(lines.length, 4);
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    let row = JSON.parse(vm.runInContext('JSON.stringify(results)', ctx)).find(
      (x) => x.run === 'Experiment ' + (r + 1) && x.target === tab.target && x.label === lines[0][c],
    );
    assert.strictEqual(Number(lines[r + 1][c]), row.fold);
  }
}
console.log('PASS blank startup and triple example / GraphPad matrix');
els.mode.value = '1';
vm.runInContext(
  `groups=[makeGroup('control',gene('GAPDH','18 18 18'),[gene('A','23 23 23'),gene('B','25 25 25')]),makeGroup('treatment',gene('GAPDH','19 19 19'),[gene('A','22 22 22'),gene('B','27 27 27')])];count=2;render();$('#control').value=String(groups[0].id);$('#calculate').onclick();`,
  ctx,
);
let result = JSON.parse(
  vm.runInContext('JSON.stringify(results.map(x=>[x.label,x.target,x.rm,x.fold]))', ctx),
);
assert.deepStrictEqual(result, [
  ['control', 'A', 18, 1],
  ['control', 'B', 18, 1],
  ['treatment', 'A', 19, 4],
  ['treatment', 'B', 19, 0.5],
]);
assert.deepStrictEqual(
  JSON.parse(vm.runInContext("activeRange={min:20,max:30};JSON.stringify(selectCt('19 20 25 30 31'))", ctx)),
  { raw: [19, 20, 25, 30, 31], included: [20, 25, 30], excluded: [19, 31] },
);
vm.runInContext("$('#calculate').onclick()", ctx);
assert.match(els.error.textContent, /all reference wells were excluded/);
assert.strictEqual(els.output.hidden, true);
vm.runInContext("$('#clearRange').onclick();$('#calculate').onclick()", ctx);
assert.strictEqual(vm.runInContext('results.length', ctx), 4);
assert.strictEqual(vm.runInContext('results[2].fold', ctx), 4);
console.log(
  'PASS multi-gene shared reference, 4x and 0.5x, inclusive boundaries, all-excluded error, restoration',
);

vm.runInContext(
  `count=1;activeRange=null;let makeRun=(ctrl,tr)=>{let c=makeGroup('control',gene('GAPDH','20 20 20'),[gene('A',String(20+ctrl))]),t=makeGroup('treatment',gene('GAPDH','20 20 20'),[gene('A',String(20+tr))]);return {groups:[c,t],control:String(c.id)}};states=[makeRun(5,3),makeRun(10,9),makeRun(4,4)];runIndex=0;groups=states[0].groups;render();$('#control').value=states[0].control;$('#mode').value='3';$('#calculate').onclick();`,
  ctx,
);
assert.strictEqual(els.error.textContent, '');
let pool = JSON.parse(
  vm.runInContext('JSON.stringify(results.map(x=>({label:x.label,run:x.run,cd:x.cd,dd:x.dd})))', ctx),
);
assert.ok(pool.every((x) => Math.abs(x.cd - 19 / 3) < 1e-10));
assert.deepStrictEqual(
  pool.filter((x) => x.label === 'treatment').map((x) => Math.round(x.dd * 3)),
  [-10, 8, -7],
);
assert.deepStrictEqual(
  pool.filter((x) => x.label === 'control').map((x) => Math.round(x.dd * 3)),
  [-4, 11, -7],
);
let sm = JSON.parse(vm.runInContext("JSON.stringify(summaries.find(x=>x.label==='treatment'))", ctx));
assert.ok(Math.abs(sm.mean + 1) < 1e-10);
assert.ok(Math.abs(sm.sd - Math.sqrt(31 / 3)) < 1e-10);
assert.ok(Math.abs(sm.fold - 2) < 1e-10);
vm.runInContext(`states[2].groups[1].genes[0].name='MISSING';$('#calculate').onclick();`, ctx);
assert.match(els.error.textContent, /control lacks|must match/);
console.log('PASS three-run pooled controls, geometric mean, SD, missing combination');
const before = vm.runInContext('groups.length', ctx);
vm.runInContext("$('#addGroup').onclick()", ctx);
assert.equal(vm.runInContext('groups.length', ctx), before + 1);
assert.ok(vm.runInContext('states.every(s=>s.groups.length===groups.length)', ctx));
assert.equal(vm.runInContext('groups[groups.length-1].name', ctx), 'treatment1');
console.log('PASS synchronized group additions');
vm.runInContext(
  `$('#mode').value='1';count=2;importText('Group,Type,Gene,Ct\\ncontrol,Reference,GAPDH,24 24.1 23.9\\n,Target,GeneA,26 26.1 25.9\\n,Target,GeneB,27 27.1 26.9\\ntreatment,Reference,GAPDH,24 24 24\\n,Target,GeneA,24 24 24\\n,Target,GeneB,28 28 28');$('#control').value=String(groups[0].id);$('#calculate').onclick();`,
  ctx,
);
assert.strictEqual(els.error.textContent, '');
assert.strictEqual(vm.runInContext('results.length', ctx), 4);
console.log('PASS English CSV import and calculation');
