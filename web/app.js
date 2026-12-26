const $ = id => document.getElementById(id);
const picker = $('subject');
const view = $('view');
const storageKey = 'padhai-saathi.v1';
const tabs = ['क्विज़', 'गलतियाँ', 'कार्ड', 'टॉपिक', 'लक्ष्य', 'पेपर'];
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
  [() => quiz(false), () => quiz(true), cards, topics, planner, papers][i]();
}
for (const name of Object.keys(bank.topics).sort()) element('option', name, picker);
picker.onchange = () => openTab(current);
openTab(0);

// Store only PDFs explicitly chosen on this device. No uploads or background fetches.
function pdfStore(mode, operation) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('padhai-saathi-papers', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('files', mode);
      tx.onabort = () => reject(tx.error);
      const action = operation(tx.objectStore('files'));
      tx.oncomplete = () => resolve(action.result);
      db.close();
    };
  });
}

async function papers() {
  const subject = picker.value;
  const root = element('div', '', view);
  const resources = selected(bank.papers).sort((a,b) => b.year - a.year);
  const head = element('div', '', root, 'row');
  element('h2', 'पुराने प्रश्नपत्र', head);
  const count = element('b', '', head);
  const keyFor = year => JSON.stringify([subject, 'paper', year]);
  const years = new Set(resources.map(row => row.year));
  function update() {
    const done = [...years].filter(year => state[keyFor(year)]).length;
    count.textContent = done + ' / ' + years.size + ' हल किए';
  }
  update();
  element('small', resources.length ?
    'बाहरी लिंक के लिए इंटरनेट चाहिए। डाउनलोड करने के लिए स्रोत पर लॉगिन माँगा जा सकता है।' :
    'इस विषय का सत्यापित लिंक अभी उपलब्ध नहीं है। अपनी PDF नीचे जोड़ें।', root);
  const form = element('form', '', root, 'import');
  element('strong', 'मेरी ऑफलाइन PDF', form);
  const controls = element('div', '', form, 'row');
  const year = element('select', '', controls);
  year.setAttribute('aria-label', 'पेपर का साल');
  for (let y = new Date().getFullYear(); y >= 2000; y--) element('option', String(y), year);
  const input = element('input', '', controls);
  input.type = 'file';
  input.accept = 'application/pdf,.pdf';
  input.required = true;
  input.setAttribute('aria-label', 'PDF चुनें');
  const submit = element('button', 'जोड़ें', controls, 'primary');
  submit.disabled = true;
  const note = element('small', 'इस ब्राउज़र में सेव होगी। मूल फ़ाइल भी अपने पास रखें।', form);
  note.setAttribute('role', 'status');
  const rows = element('div', '', root);
  let local = [];
  function draw() {
    rows.replaceChildren();
    for (const y of [...years].sort((a,b) => b-a)) {
      const paper = resources.find(p => p.year === y);
      const offline = local.includes(keyFor(y));
      const row = element('article', '', rows, 'paper');
      const title = element('div', '', row, 'row');
      element('strong', y + (subject === 'English' && y === 2020 ? ' • General' : ''), title);
      const label = element('label', '', title);
      const done = element('input', '', label);
      done.type = 'checkbox';
      done.checked = !!state[keyFor(y)];
      done.onchange = () => {
        state[keyFor(y)] = done.checked;
        save();
        update();
      };
      label.append('हल किया');
      const links = element('div', '', row, 'row');
      if (paper) {
        const source = new URL(paper.url).hostname === 'collegedunia.com' ? 'Collegedunia' : 'AglaSem';
        const link = element('a', source + ' पर PDF ↗', links);
        link.href = paper.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      if (offline) {
        button('मेरी PDF खोलें', async () => {
          try {
            const file = await pdfStore('readonly', store => store.get(keyFor(y)));
            if (!file) throw Error();
            const url = URL.createObjectURL(file);
            const link = element('a', 'PDF खोलें ↗', links);
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener';
            link.click();
            setTimeout(() => { URL.revokeObjectURL(url); link.remove(); }, 60000);
          } catch { note.textContent = 'फ़ाइल नहीं मिली। पेपर टैब फिर से खोलें।'; }
        }, links);
        button('हटाएँ', async () => {
          if (!confirm(subject + ' ' + y + ' की ऑफलाइन कॉपी हटाएँ?')) return;
          try {
            await pdfStore('readwrite', store => store.delete(keyFor(y)));
            if (root.isConnected) openTab(current);
          } catch { note.textContent = 'कॉपी हट नहीं सकी।'; }
        }, links, '');
      }
    }
    update();
  }
  draw();
  try {
    local = await pdfStore('readonly', store => store.getAllKeys());
    for (const id of local) {
      const [name, type, y] = JSON.parse(id);
      if (name === subject && type === 'paper') years.add(y);
    }
    draw();
    submit.disabled = false;
  } catch {
    note.textContent = 'इस ब्राउज़र में ऑफलाइन फ़ाइल सेव करने की सुविधा बंद है।';
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const file = input.files[0];
    const y = Number(year.value);
    submit.disabled = true;
    try {
      if (!file || await file.slice(0,5).text() !== '%PDF-') {
        note.textContent = 'सही PDF फ़ाइल चुनें।';
        return;
      }
      if (local.includes(keyFor(y))) {
        note.textContent = 'इस साल की कॉपी पहले से है। बदलने के लिए पहले पुरानी कॉपी हटाएँ।';
        return;
      }
      await pdfStore('readwrite', store => store.add(file.slice(0,file.size,'application/pdf'), keyFor(y)));
      local.push(keyFor(y));
      years.add(y);
      draw();
      input.value = '';
      note.textContent = subject + ' ' + y + ' की PDF सेव हुई।';
    } catch { note.textContent = 'सेव नहीं हुआ। ब्राउज़र की खाली जगह और अनुमति जाँचें।'; }
    finally { submit.disabled = false; }
  };
}
