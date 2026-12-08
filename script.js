/* ==============================================================
   COMBINATORIAL CALCULATOR · SCRIPT.JS
   程式功能：
   PART 01 — 排列 / 組合 / 重複排列 / 重複組合
   PART 02 — Catalan / Triangular / Harmonic / Fibonacci / Lucas
   PART 03 — Eulerian numbers
   PART 04 — Stirling numbers of the second kind
   BONUS   — 8 種物品分配問題（含 integer partitions）

   計算原則：
   - 整數計數一律使用 BigInt，避免一般 Number 超過 2^53 的精度問題。
   - Harmonic number 是分數，畫面用近似小數顯示（10 位小數）。
   - 對輸入加上合理上限（100），避免過大的計算與版面負擔。
   - p(m,n)：將整數 m 分成剛好 n 個「正整數」加數的分割數。
   ============================================================== */

'use strict';

/* --------------------------------------------------------------
   01. 共用工具：元素、顯示、驗證
   -------------------------------------------------------------- */
const $ = (id) => document.getElementById(id);
const MAX_N = 100;

function readInteger(id, label, min, max = MAX_N) {
  const raw = $(id).value.trim();
  if (!/^(0|[1-9]\d*)$/.test(raw)) {
    throw new Error(`${label} must be a non-negative integer.`);
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be an integer between ${min} and ${max}.`);
  }
  return value;
}

function showError(id, text) {
  const element = $(id);
  element.textContent = text;
  element.hidden = !text;
}

function formatInteger(value) {
  return value.toLocaleString('en-US');
}

function setOutput(id, value) {
  $(id).textContent = typeof value === 'bigint' ? formatInteger(value) : String(value);
}

function runSafely(errorId, task) {
  showError(errorId, '');
  try { task(); }
  catch (error) { showError(errorId, error.message); }
}

/* --------------------------------------------------------------
   02. 基礎數學函式
   -------------------------------------------------------------- */
function factorial(n) {
  let result = 1n;
  for (let i = 2; i <= n; i++) result *= BigInt(i);
  return result;
}

function permutation(n, r) {
  if (r > n || r < 0) return 0n;
  let result = 1n;
  for (let i = 0; i < r; i++) result *= BigInt(n - i);
  return result;
}

function combination(n, r) {
  if (r < 0 || r > n || n < 0) return 0n;
  const smaller = Math.min(r, n - r);
  let result = 1n;
  for (let i = 1; i <= smaller; i++) {
    result = (result * BigInt(n - smaller + i)) / BigInt(i);
  }
  return result;
}

function power(base, exponent) {
  return BigInt(base) ** BigInt(exponent);
}

function combinationWithRepetition(n, r) {
  // n = 0 且 r = 0：唯一方法是「什麼都不選」。
  if (n === 0) return r === 0 ? 1n : 0n;
  return combination(n + r - 1, r);
}

/* --------------------------------------------------------------
   03. Part 01：Permutation / Combination
   -------------------------------------------------------------- */
function computePermutations() {
  const n = readInteger('perm-n', 'n', 0);
  const r = readInteger('perm-r', 'r', 0);
  if (r > n) throw new Error('This section requires 0 ≤ r ≤ n.');
  setOutput('perm-p', permutation(n, r));
  setOutput('perm-c', combination(n, r));
  setOutput('perm-power', power(n, r));
  setOutput('perm-repeat', combinationWithRepetition(n, r));
}

/* --------------------------------------------------------------
   04. Part 02：五種數列
   起始索引：Catalan/Fibonacci/Lucas = 0；
             Triangular/Harmonic = 1。
   -------------------------------------------------------------- */
function generateSequences(count) {
  const results = { catalan: [], triangular: [], harmonic: [], fibonacci: [], lucas: [] };
  let catalan = 1n;
  let fibonacciPrev = 0n, fibonacciNext = 1n;
  let lucasPrev = 2n, lucasNext = 1n;
  let harmonic = 0;

  for (let i = 0; i < count; i++) {
    results.catalan.push(formatInteger(catalan));
    results.triangular.push(formatInteger(BigInt(i + 1) * BigInt(i + 2) / 2n));
    harmonic += 1 / (i + 1);
    results.harmonic.push(harmonic.toFixed(10));
    results.fibonacci.push(formatInteger(fibonacciPrev));
    results.lucas.push(formatInteger(lucasPrev));

    // C_(i+1) = C_i × 2(2i+1)/(i+2)
    catalan = catalan * BigInt(2 * (2 * i + 1)) / BigInt(i + 2);
    [fibonacciPrev, fibonacciNext] = [fibonacciNext, fibonacciPrev + fibonacciNext];
    [lucasPrev, lucasNext] = [lucasNext, lucasPrev + lucasNext];
  }
  return results;
}

function computeSequences() {
  const count = readInteger('seq-n', 'n', 0);
  const seq = generateSequences(count);
  for (const name of ['catalan', 'triangular', 'harmonic', 'fibonacci', 'lucas']) {
    setOutput(`seq-${name}`, seq[name].length ? seq[name].join(', ') : '(no terms)');
  }
}

/* --------------------------------------------------------------
   05. Part 03：Eulerian Numbers
   a(m,k) = (m-k) a(m-1,k-1) + (k+1) a(m-1,k)
   a(1,0)=1。輸出 k = 0 ... m-1。
   -------------------------------------------------------------- */
function eulerianRow(m) {
  let row = [1n];
  for (let size = 2; size <= m; size++) {
    const next = Array(size).fill(0n);
    for (let k = 0; k < size; k++) {
      const left = k > 0 ? row[k - 1] : 0n;
      const right = k < row.length ? row[k] : 0n;
      next[k] = BigInt(size - k) * left + BigInt(k + 1) * right;
    }
    row = next;
  }
  return row;
}

/* --------------------------------------------------------------
   06. Part 04：Second-Kind Stirling Numbers
   S(m,k) = k*S(m-1,k) + S(m-1,k-1)
   S(0,0) = 1；其他超出範圍的數值為 0。
   -------------------------------------------------------------- */
function stirlingRow(m) {
  let row = [1n];
  for (let size = 1; size <= m; size++) {
    const next = Array(size + 1).fill(0n);
    for (let k = 1; k <= size; k++) {
      next[k] = BigInt(k) * (row[k] ?? 0n) + (row[k - 1] ?? 0n);
    }
    row = next;
  }
  return row;
}

function makeNumberChips(containerId, values, labelFunction) {
  const container = $(containerId);
  container.replaceChildren();
  values.forEach((value, index) => {
    const chip = document.createElement('div');
    chip.className = 'number-chip';
    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = labelFunction(index);
    const answer = document.createElement('span');
    answer.className = 'chip-value';
    answer.textContent = formatInteger(value);
    const right = document.createElement('div');
    right.className = 'chip-right';
    right.append(answer);
    const formulaButton = document.createElement('button');
    formulaButton.type = 'button';
    formulaButton.className = 'info-button';
    formulaButton.dataset.formula = containerId === 'eulerian-results' ? 'eulerian' : 'stirling';
    formulaButton.setAttribute('aria-label', '查看公式 / View formula');
    formulaButton.textContent = 'i';
    right.append(formulaButton);
    chip.append(label, right);
    container.append(chip);
  });
}

function computeEulerian() {
  const m = readInteger('euler-m', 'm', 1);
  makeNumberChips('eulerian-results', eulerianRow(m), (k) => `a(${m}, ${k})`);
}

function computeStirling() {
  const m = readInteger('stirling-m', 'm', 1);
  const n = readInteger('stirling-n', 'n', 1);
  if (n > m) throw new Error('This section requires 1 ≤ n ≤ m.');
  makeNumberChips('stirling-results', stirlingRow(m).slice(1, n + 1), (k) => `S(${m}, ${k + 1})`);
}

/* --------------------------------------------------------------
   07. BONUS：整數分割 p(m,n)
   使用動態規劃求「恰有 n 個正整數部份」的分割數。
   p(m,n) = p(m-1,n-1) + p(m-n,n)
   特例 p(0,0)=1；負值、超出範圍皆為 0。
   -------------------------------------------------------------- */
function partitionTable(maxM, maxN) {
  const dp = Array.from({ length: maxM + 1 }, () => Array(maxN + 1).fill(0n));
  dp[0][0] = 1n;
  for (let m = 1; m <= maxM; m++) {
    for (let n = 1; n <= Math.min(m, maxN); n++) {
      dp[m][n] = dp[m - 1][n - 1] + (m >= n ? dp[m - n][n] : 0n);
    }
  }
  return dp;
}

/* --------------------------------------------------------------
   08. BONUS：八種分配情況
   objectsDistinct / containersDistinct / emptyAllowed 三個布林值
   依照老師的三欄 yes/no 表格，共有 8 種。
   -------------------------------------------------------------- */
const distributionCases = [
  { object: true, container: true, empty: true, formula: 'n^m', explanation: 'Each distinct object can go into any distinct container.' },
  { object: true, container: true, empty: false, formula: 'n! × S(m, n)', explanation: 'Each distinct container must receive at least one distinct object (onto).' },
  { object: true, container: false, empty: true, formula: 'Σ S(m, k), k = 1…n', explanation: 'Partition distinct objects into at most n nonempty unlabeled groups.' },
  { object: true, container: false, empty: false, formula: 'S(m, n)', explanation: 'Partition distinct objects into exactly n nonempty unlabeled groups.' },
  { object: false, container: true, empty: true, formula: 'C(m + n − 1, m)', explanation: 'Distribute identical objects among distinct containers, possibly leaving some empty.' },
  { object: false, container: true, empty: false, formula: 'C(m − 1, n − 1)', explanation: 'Distribute identical objects among distinct containers, with at least one in each.' },
  { object: false, container: false, empty: true, formula: 'Σ p(m, k), k = 1…n', explanation: 'Partition integer m into at most n positive parts.' },
  { object: false, container: false, empty: false, formula: 'p(m, n)', explanation: 'Partition integer m into exactly n positive parts.' },
];

function calculateDistribution(m, n, entry, stirling, partitions) {
  const { object, container, empty } = entry;
  if (m === 0) return empty ? 1n : 0n; // 唯一的空配置；至少一個容器非空則不可能
  if (!empty && n > m) return 0n;
  if (object && container && empty) return power(n, m);
  if (object && container && !empty) return factorial(n) * (stirling[n] ?? 0n);
  if (object && !container && empty) {
    let total = 0n;
    for (let k = 1; k <= Math.min(m, n); k++) total += stirling[k];
    return total;
  }
  if (object && !container && !empty) return stirling[n] ?? 0n;
  if (!object && container && empty) return combination(m + n - 1, m);
  if (!object && container && !empty) return combination(m - 1, n - 1);
  if (!object && !container && empty) {
    let total = 0n;
    for (let k = 1; k <= Math.min(m, n); k++) total += partitions[m][k];
    return total;
  }
  return partitions[m][n] ?? 0n;
}

function getDistributionInputs() {
  return { m: readInteger('dist-m', 'm', 0), n: readInteger('dist-n', 'n', 1) };
}

function generateDistributionContext(m, n) {
  return { stirling: stirlingRow(m), partitions: partitionTable(m, Math.min(m, n)) };
}

function computeDistribution() {
  const { m, n } = getDistributionInputs();
  const choice = distributionCases.find((entry) =>
    entry.object === $('distinct-objects').checked &&
    entry.container === $('distinct-containers').checked &&
    entry.empty === $('empty-allowed').checked
  );
  const context = generateDistributionContext(m, n);
  const result = calculateDistribution(m, n, choice, context.stirling, context.partitions);
  setOutput('dist-case-label', `Objects: ${choice.object ? 'Distinct' : 'Identical'} · Containers: ${choice.container ? 'Distinct' : 'Identical'} · Empty: ${choice.empty ? 'Allowed' : 'Not allowed'}`);
  setOutput('dist-formula', choice.formula);
  setOutput('dist-description', choice.explanation);
  setOutput('dist-result', result);
  if (!$('all-cases').hidden) renderAllCases(m, n, context);
}

function renderAllCases(m, n, context = generateDistributionContext(m, n)) {
  const tbody = $('all-cases-body');
  tbody.replaceChildren();
  for (const entry of distributionCases) {
    const row = document.createElement('tr');
    const cells = [
      entry.object ? 'Yes' : 'No',
      entry.container ? 'Yes' : 'No',
      entry.empty ? 'Yes' : 'No',
      entry.formula,
      formatInteger(calculateDistribution(m, n, entry, context.stirling, context.partitions))
    ];
    for (const value of cells) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    tbody.append(row);
  }
}

/* --------------------------------------------------------------
   09. 將 HTML 表單與計算函式連接（事件綁定）
   -------------------------------------------------------------- */
function bindForm(formId, errorId, calculation) {
  $(formId).addEventListener('submit', (event) => {
    event.preventDefault();
    runSafely(errorId, calculation);
  });
}

bindForm('permutation-form', 'permutation-error', computePermutations);
bindForm('sequence-form', 'sequence-error', computeSequences);
bindForm('eulerian-form', 'eulerian-error', computeEulerian);
bindForm('stirling-form', 'stirling-error', computeStirling);
bindForm('distribution-form', 'distribution-error', computeDistribution);

$('show-all-cases').addEventListener('click', () => {
  runSafely('distribution-error', () => {
    const { m, n } = getDistributionInputs();
    const isOpening = $('all-cases').hidden;
    $('all-cases').hidden = !isOpening;
    $('show-all-cases').textContent = isOpening ? 'Hide All 8 Cases' : 'Show All 8 Cases';
    if (isOpening) renderAllCases(m, n);
  });
});

// 頁面開啟時，直接以輸入欄位預設值展示結果。
runSafely('permutation-error', computePermutations);
runSafely('sequence-error', computeSequences);
runSafely('eulerian-error', computeEulerian);
runSafely('stirling-error', computeStirling);
runSafely('distribution-error', computeDistribution);

/* --------------------------------------------------------------
   10. 新版 UI：左側 Part 切換
   - 只切換 hidden 屬性，不重新建立 HTML
   - 因此每個 Part 的輸入數字和計算結果都會保留
   -------------------------------------------------------------- */
const calculatorPanels = ['permutations', 'sequences', 'eulerian', 'stirling', 'distributions'];
for (const button of document.querySelectorAll('.nav-item')) {
  button.addEventListener('click', () => {
    const selected = button.dataset.target;
    for (const id of calculatorPanels) $(id).hidden = id !== selected;
    for (const item of document.querySelectorAll('.nav-item')) {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    }
  });
}

/* --------------------------------------------------------------
   11. 公式小視窗：右側 i 按鈕對應的簡短中英公式說明
   若想更改文案，只需要修改下面 formulaHelp 的內容。
   -------------------------------------------------------------- */
const formulaHelp = {
  perm: {
    title: 'Permutation / 排列', formula: 'P(n, r) = n! / (n − r)!',
    detail: 'Choose and arrange r out of n distinct objects. Order matters, and repetition is not allowed. / 從 n 個不同物品取 r 個並排列，順序有差，不能重複。'
  },
  comb: {
    title: 'Combination / 組合', formula: 'C(n, r) = n! / [r! (n − r)!]',
    detail: 'Choose r out of n distinct objects. Order does not matter, and repetition is not allowed. / 從 n 個不同物品取 r 個，順序無差，不能重複。'
  },
  power: {
    title: 'Arrangement with Repetition / 可重複排列', formula: 'nʳ',
    detail: 'There are n choices for each of r ordered positions. / r 個位置各有 n 種選擇，允許重複。'
  },
  repeat: {
    title: 'Selection with Repetition / 可重複組合', formula: 'C(n + r − 1, r)',
    detail: 'Choose r items from n types, allowing repetition; order does not matter. / 從 n 種物品選 r 個，可重複且不計順序。'
  },
  catalan: {
    title: 'Catalan Numbers / Catalan 數', formula: 'C₀ = 1; Cₖ = (2k)! / [k! (k + 1)!]',
    detail: 'The first n terms start at k = 0. / 輸出前 n 項，從第 0 項開始。'
  },
  triangular: {
    title: 'Triangular Numbers / 三角數', formula: 'Tₖ = k(k + 1) / 2',
    detail: 'The first n terms start at k = 1. / 輸出前 n 項，從第 1 項開始。'
  },
  harmonic: {
    title: 'Harmonic Numbers / 調和數', formula: 'Hₖ = 1 + 1/2 + ··· + 1/k',
    detail: 'The first n terms start at k = 1. The decimals are approximations. / 從第 1 項開始；小數結果為近似值。'
  },
  fibonacci: {
    title: 'Fibonacci Numbers / 費波那契數', formula: 'F₀ = 0, F₁ = 1; Fₖ = Fₖ₋₁ + Fₖ₋₂',
    detail: 'Each term is the sum of the previous two. / 每一項等於前兩項之和。'
  },
  lucas: {
    title: 'Lucas Numbers / Lucas 數', formula: 'L₀ = 2, L₁ = 1; Lₖ = Lₖ₋₁ + Lₖ₋₂',
    detail: 'Same recurrence as Fibonacci, but different starting values. / 遞迴規則與 Fibonacci 相同，但初始值不同。'
  },
  eulerian: {
    title: 'Eulerian Numbers / Eulerian 數',
    formula: 'a(m,k) = (m−k)a(m−1,k−1) + (k+1)a(m−1,k)',
    detail: 'Counts permutations of m elements with exactly k descents. / 計算 m 個不同元素的排列中，恰有 k 個下降位置的排列數。'
  },
  stirling: {
    title: 'Stirling Numbers (2nd kind) / 第二類 Stirling 數',
    formula: 'S(m,k) = kS(m−1,k) + S(m−1,k−1)',
    detail: 'Partition m distinct elements into k nonempty unlabeled groups. / 把 m 個不同元素分成 k 個非空且不區分順序的群組。'
  },
  distribution: {
    title: 'Distribution / 物品分配', formula: '',
    detail: 'The formula changes with your three selections. / 公式會根據三個條件切換。'
  }
};

let previousFormulaFocus = null;
function openFormula(key) {
  const info = formulaHelp[key];
  if (!info) return;
  previousFormulaFocus = document.activeElement;
  $('formula-title').textContent = info.title;
  $('formula-expression').textContent = key === 'distribution' ? $('dist-formula').textContent : info.formula;
  $('formula-explanation').textContent = key === 'distribution'
    ? `${$('dist-description').textContent} / 依所選條件，帶入 m 與 n 計算。`
    : info.detail;
  $('formula-modal').hidden = false;
  $('close-formula').focus();
}
function closeFormula() {
  $('formula-modal').hidden = true;
  if (previousFormulaFocus && previousFormulaFocus.isConnected) previousFormulaFocus.focus();
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-formula]');
  if (button) openFormula(button.dataset.formula);
});
$('close-formula').addEventListener('click', closeFormula);
$('formula-modal').addEventListener('click', (event) => {
  if (event.target === $('formula-modal')) closeFormula();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('formula-modal').hidden) closeFormula();
  if (event.key === 'Tab' && !$('formula-modal').hidden) {
    event.preventDefault(); $('close-formula').focus();
  }
});
