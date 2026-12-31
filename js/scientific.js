// Safe recursive-descent expression parser (no eval).
const fmt = v => String(Number(v.toPrecision(12))).replace('e', 'E');

function factorial(n) {
  if (n < 0 || !Number.isInteger(n) || n > 170) throw Error('Factorial needs a whole number from 0 to 170');
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}

function evaluate(input, deg = true, steps = []) {
  const src = input.replace(/−/g, '-').replace(/\s/g, '');
  const re = /(\d+\.?\d*|\.\d+)(E[+-]?\d+)?|asin|acos|atan|sin|cos|tan|log|ln|abs|mod|[π e+\-×÷*/^()!%²³√∛]/y;
  const t = []; let m, i = 0;
  while (re.lastIndex < src.length) {
    if (!(m = re.exec(src))) throw Error('Invalid expression');
    t.push(m[0]);
  }
  const eat = x => t[i] === x && ++i;
  const clean = v => Math.abs(v) < 1e-12 ? 0 : v;
  const rad = x => deg ? x * Math.PI / 180 : x, ang = x => deg ? x * 180 / Math.PI : x;
  const fn = {
    sin: x => clean(Math.sin(rad(x))), cos: x => clean(Math.cos(rad(x))),
    tan: x => { if (!clean(Math.cos(rad(x)))) throw Error('tan is undefined here'); return clean(Math.tan(rad(x))); },
    asin: x => ang(Math.asin(x)), acos: x => ang(Math.acos(x)), atan: x => ang(Math.atan(x)),
    log: Math.log10, ln: Math.log, abs: Math.abs, '√': Math.sqrt, '∛': Math.cbrt
  };
  const step = (a, op, b, r) => { steps.push(`${fmt(a)} ${op} ${fmt(b)} = ${fmt(r)}`); return r; };

  function expr() {
    let a = term().v;
    while (t[i] === '+' || t[i] === '-') {
      const op = t[i++], n = term(), b = n.pct ? a * n.v : n.v; // 200+10% = 220
      a = step(a, op, b, op === '+' ? a + b : a - b);
    }
    return a;
  }
  function term() {
    let n = unary(), a = n.v, pct = n.pct;
    for (;;) {
      let op = t[i];
      if (['×', '*', '÷', '/', 'mod'].includes(op)) i++;
      else if (op && (/^(\d|\.|[a-z]{2,}|[πe(√∛])/.test(op)) && op !== 'mod') op = '×'; // implicit, e.g. 2π
      else break;
      const b = unary().v; pct = false;
      if ((op === '÷' || op === '/' || op === 'mod') && b === 0) throw Error('Cannot divide by zero');
      a = step(a, op, b, op === '÷' || op === '/' ? a / b : op === 'mod' ? a % b : a * b);
    }
    return { v: a, pct };
  }
  function unary() {
    if (eat('-')) { const n = unary(); return { v: -n.v, pct: n.pct }; }
    if (eat('+')) return unary();
    let n = postfix();
    if (eat('^')) { const b = unary().v; n = { v: step(n.v, '^', b, n.v ** b) }; }
    return n;
  }
  function postfix() {
    let v = primary(), pct = false;
    for (;;) {
      if (eat('!')) v = factorial(v);
      else if (eat('²')) v = v ** 2;
      else if (eat('³')) v = v ** 3;
      else if (eat('%')) { v /= 100; pct = true; }
      else return { v, pct };
    }
  }
  function primary() {
    const x = t[i++];
    if (x === undefined) throw Error('Incomplete expression');
    if (/^[\d.]/.test(x)) return Number(x);
    if (x === 'π') return Math.PI;
    if (x === 'e') return Math.E;
    if (x === '(') { const v = expr(); if (!eat(')') && i < t.length) throw Error('Check parentheses'); return v; }
    if (fn[x]) {
      if (x === '√' || x === '∛') return fn[x](postfix().v);
      if (!eat('(')) throw Error(x + ' needs (');
      i--; return fn[x](primary());
    }
    throw Error('Invalid expression');
  }
  const v = expr();
  if (i < t.length) throw Error('Check parentheses');
  if (!Number.isFinite(v)) throw Error('Math error: result is undefined or too large');
  return v;
}
if (typeof module !== 'undefined') module.exports = { evaluate, factorial, fmt };
