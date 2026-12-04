'use strict';
// Etikverkstan: the stations. core.js (stations, stars, sound, result) stays as it is; content.js holds the text.

const ADJ = { k: 'konsekvensetiskt', p: 'pliktetiskt', d: 'dygdetiskt', r: 'relationsetiskt' };
const tag = (m) => `<span class="tag" style="--m:${MODELS[m].color}"><span aria-hidden="true">${MODELS[m].sym}</span> ${MODELS[m].name}</span>`;

const G = game({ id: 'etikverkstan', stations: [
  { id: 'spot', max: 6, start: startSpot },
  { id: 'build', max: 5, start: startBuild },
  { id: 'scale', max: 8, start: startScale },
  { id: 'lens', max: 8, start: startLens },
  { id: 'quiz', max: 8, start: startQuiz },
] });
const { feedback, finish } = G;

// A row of answer buttons. answers: [{ html, ok, why }]. One wrong answer gives a hint (why) and a new
// try; the second wrong answer (or the first, when there are only two) shows the right one and the reason.
function ask(box, fb, answers, { right, reveal, onDone, keep = false, tries = 2 }) {
  box.innerHTML = ''; let misses = 0; let done = false;
  const buttons = (keep ? answers : shuffle(answers)).map((a) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = a.html; b.dataset.ok = a.ok ? '1' : '';
    b.onclick = () => {
      if (done || b.classList.contains('wrong')) return;
      if (a.ok) { done = true; mark(b, true); feedback(fb, true, right(a)); onDone(misses === 0); return; }
      misses++; mark(b, false); sk('hint');
      if (misses < tries && answers.length > 2) { feedback(fb, false, `Inte riktigt. ${a.why} Prova igen.`); return; }
      done = true; mark(buttons.find((x) => x.dataset.ok), true);
      feedback(fb, false, `Så här är det: ${reveal()}`); onDone(false);
    };
    box.append(b); return b;
  });
}
function mark(el, ok) {
  el.classList.add(ok ? 'right' : 'wrong');
  if (!el.querySelector('.mk')) el.insertAdjacentHTML('afterbegin', `<span class="mk" aria-hidden="true">${ok ? '✓' : '✗'}</span>`);
  el.setAttribute('aria-label', `${ok ? 'Rätt' : 'Fel'}: ${el.textContent.replace(/^[✓✗]/, '').trim()}`);
}
const show = (el, on) => { el.hidden = !on; };

// Drag a card with a finger or a mouse onto one of the targets; tapping a target works too.
function draggable(card, targets, onDrop) {
  let start = null;
  const under = (x, y) => targets.find((t) => { const r = t.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  card.onpointerdown = (e) => {
    if (card.dataset.lock) return;
    e.preventDefault(); G.audio(); card.setPointerCapture(e.pointerId);
    start = { x: e.clientX, y: e.clientY }; card.classList.add('dragging');
  };
  card.onpointermove = (e) => {
    if (!start) return;
    card.style.transform = `translate(${e.clientX - start.x}px, ${e.clientY - start.y}px) rotate(-2deg)`;
    const t = under(e.clientX, e.clientY); targets.forEach((x) => x.classList.toggle('over', x === t));
  };
  const end = (e) => {
    if (!start) return;
    const t = under(e.clientX, e.clientY); start = null;
    card.classList.remove('dragging'); card.style.transform = ''; targets.forEach((x) => x.classList.remove('over'));
    if (t && !card.dataset.lock) onDrop(t);
  };
  card.onpointerup = end; card.onpointercancel = end;
  targets.forEach((t) => { t.onclick = () => { if (!card.dataset.lock) onDrop(t); }; });
}

// ---------- The models, for the info screen
$('models-list').innerHTML = MKEYS.map((m) => `<div class="card model" style="--m:${MODELS[m].color}">
  <h3>${tag(m)}</h3><p class="mq">${MODELS[m].q}</p><p>${MODELS[m].core}</p><p class="small">${MODELS[m].who}</p>
  <p class="small"><b>Kritik:</b> ${MODELS[m].weak}</p></div>`).join('');

// ---------- Station 1: which model does the argument use?
function startSpot() {
  const n = 6; const items = shuffle(SPOT).slice(0, n); let i = 0; let got = 0; let tries = 0;
  const card = $('spot-card'); const bins = $('spot-bins'); const fb = $('spot-fb'); const next = $('spot-next');
  $('spot-result').innerHTML = ''; show($('spot-zone'), true); show(bins, true);
  bins.innerHTML = MKEYS.map((m) => `<button class="bin" type="button" data-m="${m}" style="--m:${MODELS[m].color}" aria-label="${MODELS[m].name}"><span class="sym" aria-hidden="true">${MODELS[m].sym}</span>${MODELS[m].name}</button>`).join('');
  const targets = [...bins.children];
  const showOne = () => {
    const [text] = items[i]; tries = 0;
    $('spot-count').textContent = `${i + 1}/${n}`; card.innerHTML = text; delete card.dataset.lock;
    card.classList.remove('placed'); fb.textContent = ''; fb.className = 'feedback'; show(next, false);
    targets.forEach((t) => { t.classList.remove('right', 'wrong'); t.querySelector('.mk')?.remove(); t.setAttribute('aria-label', MODELS[t.dataset.m].name); });
  };
  draggable(card, targets, (t) => {
    const [, m, key] = items[i]; const chosen = t.dataset.m;
    if (t.classList.contains('wrong')) return;
    if (chosen === m) {
      if (tries === 0) got++;
      mark(t, true); card.dataset.lock = '1'; card.classList.add('placed');
      feedback(fb, true, `Rätt – ${MODELS[m].name}. Argumentet bygger på ${key}.`); show(next, true); next.focus({ preventScroll: true });
      return;
    }
    tries++; mark(t, false); sk('hint');
    if (tries === 1) { feedback(fb, false, `Inte riktigt. ${MODELS[chosen].name} handlar om ${MODELS[chosen].signal}. Läs igen – vad bygger argumentet på?`); return; }
    const rt = targets.find((x) => x.dataset.m === m); mark(rt, true); card.dataset.lock = '1'; card.classList.add('placed');
    feedback(fb, false, `Så här är det: ${MODELS[m].name}. Argumentet bygger på ${key}. ${MODELS[m].core}`); show(next, true);
  });
  next.onclick = () => {
    i++; if (i < n) { showOne(); return; }
    show($('spot-zone'), false); show(bins, false); show(next, false); fb.textContent = ''; $('spot-count').textContent = '';
    finish('spot', got, n, $('spot-result'), got === n ? 'rätt på första försöket. Du ser modellerna direkt!' : 'rätt på första försöket. Argumenten blandas varje gång.');
  };
  showOne();
}

// ---------- Station 2: build an argument in a given model
function startBuild() {
  const n = 5; const ds = shuffle(BUILD).slice(0, n); const ms = shuffle([...shuffle(MKEYS), MKEYS[Math.floor(Math.random() * 4)]]);
  let i = 0; let got = 0;
  const fb = $('build-fb'); const next = $('build-next'); const box = $('build-choices'); const sent = $('build-sentence');
  $('build-result').innerHTML = ''; [$('build-dilemma'), $('build-task'), sent, box].forEach((e) => show(e, true));
  const sentence = (act, why) => { sent.innerHTML = `Jag skulle <span class="slot${act ? ' filled' : ''}">${act || '…'}</span> eftersom <span class="slot${why ? ' filled' : ''}">${why || '…'}</span>.`; };
  const showOne = () => {
    const d = ds[i]; const m = ms[i];
    $('build-count').textContent = `${i + 1}/${n}`; fb.textContent = ''; fb.className = 'feedback'; show(next, false);
    $('build-dilemma').innerHTML = `<b>${d.title}</b> ${d.text}`;
    $('build-task').innerHTML = `Bygg ett argument med ${tag(m)}. Först: vad skulle <i>du</i> göra? Det väljer du själv – här finns inget facit.`;
    sentence(); box.innerHTML = '';
    d.acts.forEach((act) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = `Jag skulle ${act.a}`;
      b.onclick = () => chooseAct(d, m, act); box.append(b);
    });
  };
  const chooseAct = (d, m, act) => {
    sentence(act.a);
    $('build-task').innerHTML = `Välj nu ett skäl som är <b>${ADJ[m]}</b> ${tag(m)}.`;
    ask(box, fb, MKEYS.map((x) => ({ html: `… eftersom ${act[x]}`, ok: x === m,
      why: `Det skälet är ${ADJ[x]} – det handlar om ${MODELS[x].signal}. Ett ${ADJ[m]} skäl handlar om ${MODELS[m].signal}.` })), {
      right: () => `Rätt! Skälet handlar om ${MODELS[m].signal} – alltså ${ADJ[m]}.`,
      reveal: () => `det ${ADJ[m]} skälet är "${act[m]}". Det handlar om ${MODELS[m].signal}.`,
      onDone: (first) => {
        if (first) got++; sentence(act.a, act[m]);
        $('build-task').innerHTML = `Ditt ${ADJ[m]} argument är klart. Samma modell kan också användas för att försvara det andra valet – prova att tänka ut hur.`;
        show(next, true);
      } });
  };
  next.onclick = () => {
    i++; if (i < n) { showOne(); return; }
    [$('build-dilemma'), $('build-task'), sent, box, next].forEach((e) => show(e, false)); fb.textContent = ''; $('build-count').textContent = '';
    finish('build', got, n, $('build-result'), 'skäl som passade modellen på första försöket.');
  };
  showOne();
}

// ---------- Station 3: the consequence scale
function pickCards(sc) {
  for (;;) {
    const c = shuffle(sc.cards).slice(0, 3);
    const s = [0, 1].map((o) => c.filter((x) => x[1] === o).reduce((a, x) => a + x[2], 0));
    if (c.some((x) => x[1] === 0) && c.some((x) => x[1] === 1) && s[0] !== s[1]) return c;
  }
}
const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');
function startScale() {
  const rounds = shuffle(SCALE).slice(0, 2); const n = 8; let r = 0; let got = 0; let done = 0; let cards = []; let c = 0; let tries = 0; let phase = '';
  const fb = $('scale-fb'); const next = $('scale-next'); const card = $('scale-card'); const askRow = $('scale-ask');
  const pans = [$('scale-pan-0'), $('scale-pan-1')]; const beam = $('scale-beam');
  $('scale-result').innerHTML = '';
  [$('scale-dilemma'), $('scale-task'), document.querySelector('#scale .balance')].forEach((e) => show(e, true));
  const tilt = (deg) => { beam.style.transform = `rotate(${deg}deg)`; };
  const sums = () => [0, 1].map((o) => cards.filter((x) => x[1] === o).reduce((a, x) => a + x[2], 0));
  const showRound = () => {
    const sc = rounds[r]; cards = pickCards(sc); c = 0;
    $('scale-dilemma').innerHTML = `<b>${sc.title}</b> ${sc.text}`;
    pans.forEach((p, o) => { p.querySelector('b').textContent = sc.opts[o]; p.querySelector('.chips').innerHTML = ''; p.querySelector('.sum').textContent = '';
      p.classList.remove('right', 'wrong'); p.disabled = false; p.setAttribute('aria-label', `Lägg följden på: ${sc.opts[o]}`); });
    tilt(0); $('scale-lock').style.display = ''; show(askRow, false);
    showCard();
  };
  const showCard = () => {
    const [text, , w] = cards[c]; tries = 0;
    $('scale-count').textContent = `${done + 1}/${n}`; fb.textContent = ''; fb.className = 'feedback'; show(next, false);
    $('scale-task').innerHTML = 'Vilket val leder till den här följden? Dra den dit – eller tryck på vågskålen. <b>Plus</b> är något gott, <b>minus</b> något dåligt.';
    card.innerHTML = `<span class="w ${w > 0 ? 'plus' : 'minus'}" aria-label="${w > 0 ? 'gott' : 'dåligt'} ${Math.abs(w)}">${signed(w)}</span> ${text}`;
    delete card.dataset.lock; show($('scale-zone'), true);
  };
  const place = (o) => {
    const [, , w] = cards[c];
    pans[o].querySelector('.chips').insertAdjacentHTML('beforeend', `<span class="chip ${w > 0 ? 'plus' : 'minus'}">${signed(w)}</span>`);
  };
  draggable(card, pans, (pan) => {
    const o = pans.indexOf(pan); const [text, right] = cards[c]; const sc = rounds[r];
    if (o === right) {
      if (tries === 0) got++;
      place(o); card.dataset.lock = '1'; done++;
      feedback(fb, true, `Rätt – "${text.replace(/\.$/, '')}" händer om du väljer "${sc.opts[o]}".`);
    } else {
      tries++; sk('hint');
      if (tries === 1) { feedback(fb, false, `Inte riktigt. Händer det verkligen om du väljer "${sc.opts[o]}"? Tänk: vilket val leder dit?`); return; }
      place(right); card.dataset.lock = '1'; done++;
      feedback(fb, false, `Så här är det: följden hör till "${sc.opts[right]}" – det är det valet som leder dit.`);
    }
    c++; phase = 'card';
    if (tries === 0) G.cleanups.push(clearTimeout.bind(null, setTimeout(advance, 1300)));
    else { next.textContent = c < cards.length ? 'Nästa följd' : 'Till vågen'; show(next, true); }
  });
  const advance = () => { if (phase !== 'card') return; phase = ''; show(next, false); if (c < cards.length) showCard(); else predict(); };
  const predict = () => {
    const sc = rounds[r]; show($('scale-zone'), false);
    $('scale-count').textContent = `${done + 1}/${n}`; fb.textContent = ''; fb.className = 'feedback';
    $('scale-task').innerHTML = 'Vågen är låst. Räkna ihop varje sida: <b>vilket val ger mest gott med de här vikterna?</b> Den sidan sjunker.';
    show(askRow, true); pans.forEach((p) => { p.disabled = true; });
    const s = sums(); const win = s[0] > s[1] ? 0 : 1;
    const calc = (o) => { const xs = cards.filter((x) => x[1] === o).map((x) => signed(x[2])); return `${sc.opts[o]}: ${xs.join(' ')}${xs.length > 1 ? ` = ${signed(s[o])}` : ''}`; };
    ask(askRow, fb, sc.opts.map((t, o) => ({ html: t, ok: o === win })), {
      keep: true,
      right: () => `Rätt! ${calc(0)}. ${calc(1)}. Med de här vikterna talar konsekvensetiken för "${sc.opts[win]}".`,
      reveal: () => `${calc(0)}. ${calc(1)}. Därför sjunker "${sc.opts[win]}".`,
      onDone: (first) => {
        if (first) got++; done++;
        $('scale-lock').style.display = 'none'; tilt(Math.max(-12, Math.min(12, (s[1] - s[0]) * 3)));
        pans.forEach((p, o) => { p.querySelector('.sum').textContent = `= ${signed(s[o])}`; });
        fb.insertAdjacentHTML('beforeend', '<br><small>Men vikterna är någons bedömning, och här finns bara några av följderna. Väger du annorlunda eller tänker på fler följder kan vågen tippa åt andra hållet.</small>');
        phase = 'pred'; next.textContent = r < rounds.length - 1 ? 'Nästa dilemma' : 'Se resultatet'; show(next, true);
      } });
  };
  next.onclick = () => {
    if (phase === 'card') { advance(); return; }
    phase = ''; show(askRow, false); r++;
    if (r < rounds.length) { showRound(); return; }
    [$('scale-dilemma'), $('scale-task'), document.querySelector('#scale .balance'), next].forEach((e) => show(e, false));
    fb.textContent = ''; $('scale-count').textContent = '';
    finish('scale', got, n, $('scale-result'), 'rätt på första försöket. Konsekvensetik är att väga – och vikterna väljer du.');
  };
  showRound();
}

// ---------- Station 4: the same dilemma through four lenses
function startLens() {
  const rounds = shuffle(LENS).slice(0, 2); const n = 8; let r = 0; let j = 0; let got = 0; let landed = [];
  const fb = $('lens-fb'); const next = $('lens-next'); const panel = $('lens-panel'); const box = $('lens-choices'); const tabs = $('lens-tabs');
  $('lens-result').innerHTML = ''; [$('lens-dilemma'), tabs, panel, box].forEach((e) => show(e, true));
  const drawTabs = () => {
    const d = rounds[r];
    tabs.innerHTML = MKEYS.map((m, k) => `<div class="tab${k === j ? ' on' : ''}${landed[k] !== undefined ? ' fin' : ''}" style="--m:${MODELS[m].color}">
      <span aria-hidden="true">${MODELS[m].sym}</span> ${MODELS[m].name.replace('etik', '')}${landed[k] !== undefined ? `<small>→ ${d.opts[landed[k]]}</small>` : ''}</div>`).join('');
  };
  const showLens = () => {
    const d = rounds[r]; const m = MKEYS[j]; const [text, to] = d[m];
    $('lens-count').textContent = `${r * 4 + j + 1}/${n}`; fb.textContent = ''; fb.className = 'feedback'; show(next, false); show(box, true);
    drawTabs();
    panel.innerHTML = `<h3>${tag(m)}</h3><p class="mq">${MODELS[m].q}</p><p class="reason">${text}</p><p class="small">Vart leder det här resonemanget?</p>`;
    ask(box, fb, d.opts.map((t, o) => ({ html: t, ok: o === to })), {
      keep: true,
      right: () => `Ja – med det här resonemanget landar ${MODELS[m].name.toLowerCase()} i "${d.opts[to]}".`,
      reveal: () => `${MODELS[m].name} lägger vikt vid ${MODELS[m].signal}. Det här resonemanget leder därför till "${d.opts[to]}".`,
      onDone: (first) => {
        if (first) got++; landed[j] = to; drawTabs();
        next.textContent = j < 3 ? 'Nästa modell' : 'Jämför modellerna'; show(next, true);
      } });
  };
  const summary = () => {
    const d = rounds[r]; show(box, false); fb.textContent = ''; fb.className = 'feedback'; j = 4; drawTabs();
    const same = landed.every((x) => x === landed[0]);
    panel.innerHTML = `<h3>${d.title}: så landade modellerna</h3><ul class="plain land">${MKEYS.map((m, k) => `<li>${tag(m)} → <b>${d.opts[landed[k]]}</b></li>`).join('')}</ul>
      <p class="mq">${same ? 'Här landar alla modeller i samma val – men av olika skäl.' : 'Modellerna landar olika. Vilket skäl väger tyngst för dig? Det finns inget facit – det är hur du resonerar som räknas.'}</p>
      <p class="small">Kom ihåg: två personer med samma modell kan också komma fram till olika svar.</p>`;
    next.textContent = r < rounds.length - 1 ? 'Nästa dilemma' : 'Se resultatet'; show(next, true);
  };
  const showRound = () => { const d = rounds[r]; j = 0; landed = []; $('lens-dilemma').innerHTML = `<b>${d.title}</b> ${d.text}<span class="opts">${d.opts.map((t) => `<span>${t}</span>`).join('<i>eller</i>')}</span>`; showLens(); };
  next.onclick = () => {
    if (j < 3) { j++; showLens(); return; }
    if (j === 3) { summary(); return; }
    r++; if (r < rounds.length) { showRound(); return; }
    [$('lens-dilemma'), tabs, panel, box, next].forEach((e) => show(e, false)); $('lens-count').textContent = '';
    finish('lens', got, n, $('lens-result'), 'resonemang lästa rätt på första försöket. Samma dilemma – olika glasögon.');
  };
  showRound();
}

// ---------- The quiz: eight mixed questions, the reason after every answer
function startQuiz() {
  const n = 8; const qs = shuffle(QUIZ).slice(0, n); let i = 0; let got = 0;
  const fb = $('q-fb'); const next = $('q-next'); const box = $('q-choices');
  $('q-result').innerHTML = ''; show($('q-text'), true); show(box, true);
  const showOne = () => {
    const [q, ok, w1, w2, w3, why] = qs[i];
    $('q-count').textContent = `${i + 1}/${n}`; $('q-text').innerHTML = q; fb.textContent = ''; fb.className = 'feedback'; show(next, false);
    ask(box, fb, [{ html: ok, ok: true }, ...[w1, w2, w3].map((h) => ({ html: h, ok: false }))], {
      right: () => `Rätt! ${why}`,
      reveal: () => `"${ok}". ${why}`,
      tries: 1,   // the quiz shows the reason at once
      onDone: (first) => { if (first) got++; next.textContent = i < n - 1 ? 'Nästa fråga' : 'Se resultatet'; show(next, true); },
    });
  };
  next.onclick = () => {
    i++; if (i < n) { showOne(); return; }
    show($('q-text'), false); show(box, false); show(next, false); fb.textContent = ''; $('q-count').textContent = '';
    finish('quiz', got, n, $('q-result'), got === n ? 'rätt på första försöket – full pott!' : got >= n * 0.7 ? 'rätt på första försöket. Snyggt!' : 'rätt på första försöket. Kör igen – frågorna blandas.');
  };
  showOne();
}
