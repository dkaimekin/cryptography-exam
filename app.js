{
const app = document.getElementById('app'), KEY = 'cse2236-practice';
let S = { seen: {}, best: null, exam: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* storage blocked or damaged: start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* progress lasts until the tab closes */ } };
const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = i => 'ABCDE'[i], WORD = { 1: 'one', 2: 'two', 3: 'three' };
const PTS = { A: .5, B: 1, C: 1.5 };

// Every question becomes {id, part, t, q, n, opts:[{h, ok, why}], why}
const parse = (id, part, [t, q, o]) => ({ id, part, t, q, why: '', opts: o.map(s => { const i = s.indexOf('|'); return { ok: s[0] === '+', h: s.slice(1, i), why: s.slice(i + 1) }; }) });
const BANK = [
  ...PART_A.map((q, i) => parse('a' + i, 'A', q)), ...PART_B.map((q, i) => parse('b' + i, 'B', q)),
  ...PAST.flatMap((p, k) => p.qs.map((q, i) => ({ ...parse(`p${k}-${i}`, 'A', q), why: `From a past paper: ${p.name}, question ${i + 1}.`, paper: k }))),
  ...CASES.flatMap((c, k) => c.qs.map((q, i) => ({ ...parse(`c${k}-${i}`, 'C', q), kase: k })))
];
const DR = Object.keys(DRILLS);
const fresh = id => {
  const q = id.startsWith('g:') ? { ...DRILLS[id.slice(2)].make(), id, part: 'A' } : BANK.find(x => x.id === id);
  return q && { ...q, n: q.opts.filter(o => o.ok).length, opts: shuffle(q.opts) };
};
const right = (q, a) => a.length === q.n && a.every(i => q.opts[i].ok);

const qHTML = (q, name, label, a = [], done = false) => `<fieldset class="${done ? 'done' : ''}" data-q="${name}"><legend>${label}${q.q}${q.n > 1 ? ` <em>Choose ${WORD[q.n]}.</em>` : ''}</legend>${q.opts.map((o, i) => {
  const on = a.includes(i), cls = done ? (o.ok ? ' ok' : on ? ' no' : '') : '';
  const tag = done && (o.ok || on) ? `<span class="tag">${o.ok ? (on ? 'Correct, you chose it.' : 'Correct, you missed it.') : 'Wrong choice.'}</span> ` : '';
  return `<label class="opt${cls}"><input type="${q.n > 1 ? 'checkbox' : 'radio'}" name="${name}" id="${name}-${i}" value="${i}"${on ? ' checked' : ''}${done || (q.n > 1 && a.length >= q.n && !on) ? ' disabled' : ''}><b>${L(i)}</b><span>${o.h}${done && (tag || o.why) ? `<small>${tag}${o.why}</small>` : ''}</span></label>`;
}).join('')}${done && q.why ? `<div class="why">${q.why}</div>` : ''}</fieldset>`;

// Read one question's answers and lock the other boxes once enough are marked.
const readQ = fs => {
  const inputs = [...fs.querySelectorAll('input')], a = inputs.filter(x => x.checked).map(x => +x.value);
  return { inputs, a, limit(n) { if (n > 1) inputs.forEach(x => { x.disabled = !x.checked && a.length >= n; }); } };
};
const caseTable = c => `<h3>Case study: ${c.name}</h3><p>${c.intro}</p><div class="scroll"><table><tr><th>System</th><th>How it is protected</th><th>Notes</th></tr>${c.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
const guilloche = () => {
  const ring = (R, r, d, turns, col, rot) => { let p = ''; const n = turns * 90; for (let i = 0; i <= n; i++) { const t = i / 90 * 2 * Math.PI, x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t + rot), y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t + rot); p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return `<path stroke="${col}" d="${p}"/>`; };
  return `<svg viewBox="-150 -150 300 300" aria-hidden="true">${ring(120, 47, 62, 47, '#ff9cc6', 0)}${ring(84, 25, 34, 25, '#ffbe2e', 0)}${ring(40, 13, 18, 13, '#fff', 0)}</svg>`;
};

const topicIds = t => [...BANK.filter(q => q.t == t && q.part !== 'C').map(q => q.id), ...DR.filter(k => DRILLS[k].t == t).map(k => 'g:' + k)];
const rate = ids => ids.filter(i => S.seen[i] === 1).length;
const wrongIds = () => Object.keys(S.seen).filter(i => S.seen[i] === 0 && fresh2(i));
const fresh2 = i => i.startsWith('g:') ? DR.includes(i.slice(2)) : BANK.some(q => q.id === i);
const listHTML = items => `<ul class="list">${items.map(([k, name, ids]) => `<li><button data-go="${k}"><span>${name}</span><span class="bar"><i style="width:${100 * rate(ids) / ids.length}%"></i></span><small>${rate(ids)} of ${ids.length}</small></button></li>`).join('')}</ul>`;

function home() {
  const w = wrongIds().length, live = S.exam && !S.exam.done;
  app.innerHTML = `<div class="hero"><div class="wrap"><div><h1>Applied cryptography, ready for the final</h1><p>Sit full mock papers against the clock, then repair what you got wrong. Every answer is explained.</p>
  <div class="row"><a class="btn" href="#exam">${live ? 'Continue the exam' : 'Take a mock exam'}</a><a class="btn alt" href="#topics">Practise by topic</a></div></div>${guilloche()}</div></div>
  <div class="wrap"><h2>The paper: 40 questions, 40 points, 100 minutes</h2><div class="fmt"><div><b>Part A: 5 points</b>10 questions with one correct answer, 0.5 each</div><div><b>Part B: 20 points</b>20 questions with two or three correct answers, 1 each, all or nothing</div><div><b>Part C: 15 points</b>10 questions on a case study, 1.5 each</div></div>
  <p><strong>Plan your time.</strong> Part C is worth the most per question, and 9.4 points or less on the final is an F. You may bring one handwritten A4 formula sheet, and the <a href="#notes">notes</a> are a base for yours.</p>
  <div class="row">${w ? `<button data-go="wrong">Repeat ${w} missed question${w > 1 ? 's' : ''}</button>` : ''}${S.best != null ? `<span>Best mock result: <strong>${S.best} / 40</strong></span>` : ''}</div></div>`;
}
const topics = () => {
  const w = wrongIds().length;
  app.innerHTML = `<div class="wrap narrow"><h1>Topics</h1><p>Each set mixes theory questions with calculations. The count shows what you last answered correctly.</p>${w ? `<p><button data-go="wrong">Repeat ${w} missed</button></p>` : ''}${listHTML(Object.keys(TOPICS).map(t => ['t' + t, TOPICS[t], topicIds(t)]))}${Object.keys(S.seen).length ? '<p style="margin-top:24px"><button class="alt" data-reset>Reset progress</button></p>' : ''}</div>`;
};
const drills = () => { app.innerHTML = `<div class="wrap narrow"><h1>Calculation drills</h1><p>New numbers every time, with the worked solution. Do them on paper with a calculator, as in the exam.</p>${listHTML(DR.map(k => ['d' + k, DRILLS[k].name, ['g:' + k]]))}</div>`; app.querySelectorAll('.bar,.list small').forEach(e => e.remove()); };
const cases = () => { app.innerHTML = `<div class="wrap narrow"><h1>Case studies</h1><p>Ten questions about one company’s systems, as in Part C. A mock exam uses one of these cases, so save one for it if you want a fresh test.</p>${listHTML(CASES.map((c, k) => ['c' + k, c.name, BANK.filter(q => q.kase === k).map(q => q.id)]))}</div>`; };
const past = () => { app.innerHTML = `<div class="wrap narrow"><h1>Past papers</h1><p>${PAST.reduce((s, p) => s + p.qs.length, 0)} questions from this course’s earlier tests, in their original order, with one correct answer each. The answers and reasons were worked out for this site and are not an official key.</p>${listHTML(PAST.map((p, k) => ['p' + k, `${p.name}<br><span class="muted">${p.about}</span>`, BANK.filter(q => q.paper === k).map(q => q.id)]))}<p style="margin-top:24px">These questions also appear in the topic sets and in Part A of the mock exam.</p></div>`; };
const notes = () => { app.innerHTML = `<div class="wrap"><h1>Revision notes</h1><div class="noprint"><p>The facts and formulas the questions rely on. Writing your own A4 sheet by hand from these is good revision.</p><p><button class="alt" onclick="print()">Print</button></p></div><div class="notes">${Object.keys(NOTES).map(t => `<section><h3>${TOPICS[t]}</h3><ul>${NOTES[t].map(n => `<li>${n}</li>`).join('')}</ul></section>`).join('')}</div></div>`; };

// Practice: one question at a time with immediate feedback
function practice(title, ids, back, endless) {
  let i = 0, good = 0, q;
  const show = () => {
    if (!endless && i >= ids.length) { app.innerHTML = `<div class="wrap narrow"><h1>${title}</h1><p class="score">${good}<small> of ${ids.length} correct</small></p><p>${good === ids.length ? 'All correct.' : 'The missed ones are saved, and you can repeat them at any time.'}</p><div class="row"><a class="btn" href="#${back}" data-back>Back to the list</a></div></div>`; app.focus(); return; }
    q = fresh(endless ? ids[0] : ids[i]);
    app.innerHTML = `<div class="wrap narrow"><div class="row" style="justify-content:space-between"><h2>${title}</h2><span class="muted">${endless ? `${good} of ${i} correct` : `Question ${i + 1} of ${ids.length}`}</span></div>${q.part === 'C' ? caseTable(CASES[q.kase]) : ''}<form>${qHTML(q, 'p', '')}<div class="row"><button disabled>Check</button><a class="btn alt" href="#${back}" data-back>Stop</a></div></form></div>`;
    const f = app.querySelector('form'), fs = f.querySelector('fieldset');
    f.onchange = () => { const r = readQ(fs); r.limit(q.n); f.querySelector('button').disabled = r.a.length !== q.n; };
    f.onsubmit = e => {
      e.preventDefault(); const a = readQ(fs).a; if (a.length !== q.n) return;
      const ok = right(q, a); good += ok; i++; S.seen[q.id] = ok ? 1 : 0; save();
      f.innerHTML = qHTML(q, 'p', '', a, true) + `<p class="verdict ${ok ? 'g' : 'r'}" role="status">${ok ? 'Correct' : 'Not correct'}</p><div class="row"><button type="button">${endless ? 'Another one' : i < ids.length ? 'Next question' : 'See result'}</button><a class="btn alt" href="#${back}" data-back>Stop</a></div>`;
      const b = f.querySelector('button'); b.onclick = show; b.focus();
    };
    scrollTo(0, 0); app.focus({ preventScroll: true });
  };
  show();
}
function go(k) {
  const c = k[0], r = k.slice(1);
  if (k === 'wrong') practice('Missed questions', shuffle(wrongIds()), 'topics');
  else if (c === 't') practice(TOPICS[r], shuffle(topicIds(r)), 'topics');
  else if (c === 'd') practice(DRILLS[r].name, ['g:' + r], 'drills', true);
  else if (c === 'p') practice(PAST[r].name, BANK.filter(q => q.paper == r).map(q => q.id), 'past');
  else if (c === 'c') practice(CASES[r].name, BANK.filter(q => q.kase == r).map(q => q.id), 'cases');
}

// Mock exam
function buildExam() {
  const A = [], used = new Set(), take = (ids, n) => { for (const id of shuffle(ids)) { const q = fresh(id); if (n && !used.has(q.t)) { used.add(q.t); A.push(q); n--; } } };
  take(DR.map(k => 'g:' + k), 5); take(BANK.filter(q => q.part === 'A').map(q => q.id), 5);
  const pool = shuffle(BANK.filter(q => q.part === 'B')), first = Object.keys(TOPICS).map(t => pool.find(q => q.t == t));
  const B = [...first, ...pool.filter(q => !first.includes(q)).slice(0, 7)].sort((x, y) => x.t - y.t).map(q => fresh(q.id));
  const k = S.exam ? (S.exam.kase + 1) % CASES.length : rnd(0, CASES.length - 1);
  return { kase: k, end: Date.now() + 100 * 60000, ans: {}, done: false, qs: [...A.sort((x, y) => x.t - y.t), ...B, ...BANK.filter(q => q.kase === k).map(q => fresh(q.id))] };
}
const results = E => E.qs.map((q, i) => right(q, E.ans[i] || []));
let tick;
function finish() {
  const E = S.exam; if (E.done) return; E.done = true; clearInterval(tick);
  const r = results(E); E.qs.forEach((q, i) => { S.seen[q.id] = r[i] ? 1 : 0; });
  S.best = Math.max(S.best ?? 0, E.qs.reduce((s, q, i) => s + (r[i] ? PTS[q.part] : 0), 0)); save(); exam(); scrollTo(0, 0); app.focus({ preventScroll: true });
}
const HEAD = { A: 'Part A: one correct answer, 0.5 point each', B: 'Part B: mark exactly the number shown, 1 point each', C: 'Part C: case study, one correct answer, 1.5 points each' };
function exam() {
  const E = S.exam;
  if (!E) { app.innerHTML = `<div class="wrap narrow"><h1>Mock exam</h1><p>40 questions in 100 minutes, marked like the final: Part B gives a point only if every mark is right. There is no penalty for a wrong answer, so leave nothing blank.</p><p>Have paper, a calculator and your A4 sheet ready. Your answers are saved if you close the page, but the clock keeps running.</p><button data-start>Start the clock</button></div>`; return; }
  const r = E.done && results(E), paper = ['A', 'B', 'C'].map(p => `<h2>${HEAD[p]}</h2>${p === 'C' ? caseTable(CASES[E.kase]) : ''}${E.qs.map((q, i) => q.part === p ? qHTML(q, 'q' + i, `${i + 1}. `, E.ans[i], E.done) : '').join('')}`).join('');
  if (E.done) {
    const sum = p => E.qs.reduce((s, q, i) => s + (r[i] && (!p || q.part === p) ? PTS[q.part] : 0), 0), tot = sum(), weak = [...new Set(E.qs.filter((q, i) => !r[i]).map(q => q.t))].sort((a, b) => a - b);
    app.innerHTML = `<div class="wrap narrow"><h1>Result</h1><p class="score">${tot}<small> / 40 points</small></p><p>${tot <= 9.4 ? 'This is below the pass line: 9.4 points or less on the final is an F.' : 'This is above the 9.4-point fail line for the final.'}</p><div class="fmt"><div><b>${sum('A')} / 5</b>Part A</div><div><b>${sum('B')} / 20</b>Part B</div><div><b>${sum('C')} / 15</b>Part C</div></div>${weak.length ? `<h3>Topics where you lost points</h3><div class="row" style="margin-bottom:28px">${weak.map(t => `<button class="alt" data-go="t${t}">${TOPICS[t]}</button>`).join('')}</div>` : ''}<p><button data-start>Start a new paper</button></p>${paper}</div>`;
    return;
  }
  app.innerHTML = `<div class="sticky"><div class="row"><b id="clock" role="timer"></b><span id="count"></span><button data-submit>Submit</button></div></div><div class="wrap narrow">${paper}<button data-submit>Submit the paper</button></div>`;
  const count = () => { document.getElementById('count').textContent = `${E.qs.filter((q, i) => (E.ans[i] || []).length === q.n).length} of 40 answered`; };
  app.querySelector('.wrap').onchange = e => { const fs = e.target.closest('fieldset'), i = +fs.dataset.q.slice(1), a = readQ(fs); a.limit(E.qs[i].n); E.ans[i] = a.a; save(); count(); };
  const clock = () => { const s = Math.ceil((E.end - Date.now()) / 1000), el = document.getElementById('clock'); if (s <= 0) return finish(); if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('low', s < 600); } };
  count(); tick = setInterval(clock, 1000); clock();
}

const VIEWS = { home, exam, topics, drills, cases, past, notes };
function route() {
  clearInterval(tick); const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  VIEWS[v](); scrollTo(0, 0);
}
app.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.go) { clearInterval(tick); go(b.dataset.go); }
  else if ('start' in b.dataset) { S.exam = buildExam(); save(); route(); }
  else if ('submit' in b.dataset) { const left = S.exam.qs.filter((q, i) => (S.exam.ans[i] || []).length !== q.n).length; if (confirm(left ? `${left} questions are not fully answered. Submit anyway?` : 'Submit the paper?')) finish(); }
  else if ('reset' in b.dataset) { if (confirm('Delete all saved progress, including the mock exam?')) { S = { seen: {}, best: null, exam: null }; save(); route(); } }
  else if ('back' in b.dataset && b.hash === location.hash) { e.preventDefault(); route(); }
});
document.querySelector('.top').addEventListener('click', e => { if (e.target.hash && e.target.hash === location.hash) route(); });
addEventListener('hashchange', route);
route();
}
