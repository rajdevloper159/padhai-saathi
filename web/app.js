const $ = id => document.getElementById(id);
const picker = $('subject');
const view = $('view');
const storageKey = 'padhai-saathi.v1';
const tabs = ['क्विज़', 'गलतियाँ', 'कार्ड', 'टॉपिक', 'लक्ष्य'];
const delays = [1, 3, 7, 14, 30];
let state = {};
function warn() {
  $('warning').textContent = 'प्रगति सेव नहीं हो सकी। अभी इसी सत्र में अभ्यास कर सकते हैं।';
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) state = saved;
} catch { warn(); }

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { warn(); }
  stats();
}
function element(tag, text, parent = view, style = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  parent.append(node);
  return node;
}
function button(text, action, parent = view, style = 'primary') {
  const node = element('button', text, parent, style);
  node.onclick = action;
  return node;
}
function key(item) {
  return JSON.stringify([picker.value, item]);
}
function selected(items) {
  return items.filter(item => item.subject === picker.value);
}
function stats() {
  const questions = selected(bank.questions);
  const count = status => questions.filter(q => state[key(q.question)] === status).length;
  const topics = bank.topics[picker.value];
  const done = topics.filter(t => state[key('topic:' + t)]).length;
  $('heading').textContent = picker.value;
  $('stats').textContent = count('right') + '/' + questions.length + ' सही  ·  ' +
    count('wrong') + ' गलतियाँ  ·  ' + done + '/' + topics.length + ' टॉपिक पूरे';
}
function quiz(review) {
  const queue = selected(bank.questions).filter(q => !review || state[key(q.question)] === 'wrong');
  if (!queue.length) {
    element('h2', 'अभी कोई गलती बाकी नहीं है।');
    button('क्विज़ शुरू करें', () => openTab(0));
    return;
  }
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  let index = 0, score = 0;
  function ask() {
    view.replaceChildren();
    if (index === queue.length) {
      element('h2', 'इस राउंड में ' + score + '/' + index + ' सही');
      button(score < index ? 'गलतियाँ सुधारें' : 'फिर से खेलें', () => openTab(score < index ? 1 : 0));
      return;
    }
    const q = queue[index];
    element('small', 'सवाल ' + (index + 1) + ' / ' + queue.length + '   •   स्कोर ' + score);
    const bar = element('progress', '');
    bar.max = queue.length;
    bar.value = index;
    bar.setAttribute('aria-label', 'पूरे किए सवाल');
    element('h2', q.question);
    const grid = element('div', '', view, 'grid');
    q.options.forEach((answer, i) => {
      const choice = button('', () => {
        const correct = i + 1 === q.answer;
        if (correct) score++;
        state[key(q.question)] = correct ? 'right' : 'wrong';
        save();
        for (const option of grid.children) option.disabled = true;
        grid.children[q.answer - 1].classList.add('good');
        if (!correct) choice.classList.add('bad');
        bar.value = ++index;
        element('strong', correct ? 'बिल्कुल सही!' : 'सही उत्तर — ' + q.options[q.answer - 1]);
        element('p', q.explanation);
        button(index === queue.length ? 'स्कोर देखें' : 'अगला सवाल →', ask).focus();
      }, grid, 'option');
      element('span', 'ABCD'[i], choice);
      choice.append(answer);
    });
  }
  ask();
}
function cards() {
  const deck = selected(bank.flashcards);
  const record = card => state[key('card:' + card.front)] || {due: 0, level: 0};
  const due = deck.filter(card => record(card).due <= Date.now());
  function show() {
    view.replaceChildren();
    if (!due.length) {
      element('h2', 'आज के कार्ड पूरे हुए।');
      const next = Math.min(...deck.map(card => record(card).due));
      element('p', 'अगला रिवीजन ' + new Date(next).toLocaleString('hi-IN'));
      return;
    }
    const card = due.shift();
    const level = record(card).level;
    element('small', 'आज बाकी • ' + (due.length + 1));
    element('h2', card.front);
    const reveal = button('उत्तर देखें', () => {
      reveal.remove();
      element('p', card.back);
      const row = element('div', '', view, 'row');
      function rate(known) {
        state[key('card:' + card.front)] = {
          due: Date.now() + (known ? delays[level] * 86400000 : 600000),
          level: known ? Math.min(level + 1, delays.length - 1) : 0
        };
        save();
        show();
      }
      button('फिर पढ़ें • 10 मिनट', () => rate(false), row, '');
      button('याद है • ' + delays[level] + ' दिन', () => rate(true), row);
    });
  }
  show();
}
function topics() {
  element('h2', 'जो टॉपिक तैयार हैं, उन्हें चुनें');
  for (const topic of bank.topics[picker.value]) {
    const label = element('label', '');
    const box = element('input', '', label);
    box.type = 'checkbox';
    const id = key('topic:' + topic);
    box.checked = !!state[id];
    box.onchange = () => { state[id] = box.checked; save(); };
    label.append(topic);
  }
}
function planner() {
  element('h2', 'लिखित भाग में कितने अंक चाहिए?');
  element('small', 'उदाहरण के अंक दिए हैं। अपने पेपर के अनुसार बदलें।');
  const inputs = ['लक्ष्य', 'अनुमानित ऑब्जेक्टिव अंक', 'लिखित भाग के कुल अंक'].map((name, i) => {
    const field = element('input', '', element('label', name));
    field.type = 'number';
    field.min = 0;
    field.required = true;
    field.value = [60, 28, 42][i];
    field.oninput = calculate;
    return field;
  });
  const result = element('b', '');
  function calculate() {
    if (!inputs.every(input => input.validity.valid && Number.isSafeInteger(input.valueAsNumber))) {
      result.textContent = 'हर खाने में शून्य या उससे बड़ा पूर्ण अंक भरें।';
      return;
    }
    const [target, secure, total] = inputs.map(input => input.valueAsNumber);
    const need = Math.max(0, target - secure);
    result.textContent = need > total ? 'लक्ष्य के लिए ' + (need - total) + ' और ऑब्जेक्टिव अंक चाहिए।' :
      'लिखित भाग में ' + total + ' में से ' + need + ' अंक चाहिए।';
  }
  calculate();
}
let current = 0;
const controls = tabs.map((name, i) => button(name, () => openTab(i), document.querySelector('nav'), ''));
function openTab(i) {
  current = i;
  controls.forEach((node, j) => node.setAttribute('aria-pressed', i === j));
  stats();
  view.replaceChildren();
  [() => quiz(false), () => quiz(true), cards, topics, planner][i]();
}
for (const name of Object.keys(bank.topics).sort()) element('option', name, picker);
picker.onchange = () => openTab(current);
openTab(0);
