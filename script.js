// ── DOM references ──
const disp = document.getElementById('disp');
const expr = document.getElementById('expr');

// ── State ──
let cur = '0';
let prev = null;
let op = null;
let justEvaled = false;
let freshOp = false;

// ── Helpers ──
function fmt(n) {
  const s = String(parseFloat(parseFloat(n).toPrecision(10)));
  return s.length > 12 ? parseFloat(n).toExponential(4) : s;
}

function setDisp(v) {
  disp.textContent = v;
}

// ── Input handlers ──
function digit(v) {
  if (justEvaled) { cur = v; justEvaled = false; freshOp = false; }
  else if (freshOp) { cur = v; freshOp = false; }
  else { cur = cur === '0' ? v : (cur.length < 12 ? cur + v : cur); }
  setDisp(cur);
}

function doubleZero() {
  if (cur !== '0') digit('0');
  digit('0');
}

function dot() {
  if (justEvaled || freshOp) { cur = '0.'; justEvaled = false; freshOp = false; }
  else if (!cur.includes('.')) cur += '.';
  setDisp(cur);
}

function del() {
  if (justEvaled || freshOp) { cur = '0'; setDisp(cur); return; }
  cur = cur.length > 1 ? cur.slice(0, -1) : '0';
  setDisp(cur);
}

function percent() {
  cur = String(parseFloat(cur) / 100);
  setDisp(fmt(cur));
}

// ── Arithmetic ──
function operate(a, o, b) {
  a = parseFloat(a);
  b = parseFloat(b);
  if (o === '+') return a + b;
  if (o === '−') return a - b;
  if (o === '×') return a * b;
  if (o === '÷') return b === 0 ? 'Error' : a / b;
}

function applyOp(o) {
  if (op && !freshOp) {
    const res = operate(prev, op, cur);
    expr.textContent = fmt(prev) + ' ' + op + ' ' + fmt(cur) + ' =';
    prev = String(res === 'Error' ? 0 : res);
    cur = res === 'Error' ? 'Error' : fmt(res);
    setDisp(cur);
  } else {
    prev = cur;
    expr.textContent = '';
  }
  op = o;
  freshOp = true;
  justEvaled = false;
}

function equals() {
  if (!op || !prev) return;
  const res = operate(prev, op, cur);
  expr.textContent = fmt(prev) + ' ' + op + ' ' + fmt(cur) + ' =';
  cur = res === 'Error' ? 'Error' : fmt(res);
  setDisp(cur);
  prev = null;
  op = null;
  justEvaled = true;
  freshOp = false;
}

function clear() {
  cur = '0'; prev = null; op = null;
  justEvaled = false; freshOp = false;
  expr.textContent = '';
  setDisp('0');
}

// ── Click events ──
document.querySelector('.calc').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const action = btn.dataset.action;

  if      (action === 'digit')       digit(btn.dataset.val);
  else if (action === 'double-zero') doubleZero();
  else if (action === 'dot')         dot();
  else if (action === 'op')          applyOp(btn.dataset.op);
  else if (action === 'equals')      equals();
  else if (action === 'clear')       clear();
  else if (action === 'del')         del();
  else if (action === 'percent')     percent();
});

// ── Keyboard support ──
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') digit(e.key);
  else if (e.key === '.')            dot();
  else if (e.key === '+')            applyOp('+');
  else if (e.key === '-')            applyOp('−');
  else if (e.key === '*')            applyOp('×');
  else if (e.key === '/') { e.preventDefault(); applyOp('÷'); }
  else if (e.key === 'Enter' || e.key === '=') equals();
  else if (e.key === 'Backspace')    del();
  else if (e.key === 'Escape')       clear();
  else if (e.key === '%')            percent();
});