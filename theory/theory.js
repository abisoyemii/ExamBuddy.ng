// Free plan: the first 2 theory questions in each subject. Paid students get all of them.
(function () {
  var FREE = 2, paid = false, subject = Object.keys(THEORY_DATA)[0], year = 'all', drafts = {};
  var $ = function (id) { return document.getElementById(id); };

  function norm(s) {
    return s.toLowerCase().replace(/(\d),(\d{3})/g, '$1$2').replace(/[’']/g, '').replace(/-(?=[a-z])/g, ' ');
  }
  // Split into sentences or list items, without breaking decimals such as 35.5
  function parts(s) { return norm(s).split(/\n|;|[.!?](?!\d)/).filter(function (x) { return x.trim(); }); }
  function has(text, idea) {
    return idea.split('|').some(function (w) {
      var end = /\d$/.test(w) ? '(?![\\d]|\\.\\d)' : '';
      var start = /^\d/.test(w) ? '(^|[^\\d.])' : '\\b';
      return new RegExp(start + w + end).test(text);
    });
  }
  function covered(answer, point) {
    return parts(answer).some(function (p) { return point.slice(1).every(function (idea) { return has(p, idea); }); });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function chips(box, items, current, pick) {
    box.textContent = '';
    items.forEach(function (i) {
      var b = el('button', String(i[0]) === String(current) ? 'active' : '', i[1]);
      b.onclick = function () { pick(i[0]); };
      box.appendChild(b);
    });
  }

  function result(box, item, answer) {
    box.textContent = '';
    if (answer.trim().length < 2) { box.appendChild(el('p', '', 'Write your answer first.')); return; }
    var hits = item.points.map(function (p) { return covered(answer, p); });
    var n = Math.min(hits.filter(Boolean).length, item.need);
    box.appendChild(el('p', '', 'Key points found: ' + n + ' of ' + item.need + ' needed.'));
    var ul = el('ul');
    item.points.forEach(function (p, i) {
      var li = el('li', hits[i] ? 'ok' : '');
      li.appendChild(el('b', '', hits[i] ? 'Found in your answer' : 'Model point'));
      li.appendChild(document.createTextNode(p[0]));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    if (item.points.length > item.need) box.appendChild(el('p', 'th-meta', 'Any ' + item.need + ' of these points would be enough.'));
  }

  function render() {
    chips($('subjects'), Object.keys(THEORY_DATA).map(function (s) { return [s, s]; }), subject, function (s) { subject = s; year = 'all'; render(); });
    var all = THEORY_DATA[subject];
    var years = Array.from(new Set(all.map(function (q) { return q.year; }))).sort().reverse();
    chips($('years'), [['all', 'All years']].concat(years.map(function (y) { return [y, y]; })), year, function (y) { year = y; render(); });
    var open = paid ? all : all.slice(0, FREE);
    var list = $('list');
    list.textContent = '';
    var shown = all.filter(function (q) { return year === 'all' || q.year === year; });
    shown.forEach(function (item) {
      if (open.indexOf(item) < 0) return;
      var key = subject + all.indexOf(item);
      var card = el('div', 'th-card');
      card.appendChild(el('div', 'th-meta', subject + ', WAEC ' + item.year + ' topic'));
      card.appendChild(el('h3', '', item.q));
      if (item.tip) card.appendChild(el('p', 'th-meta', item.tip));
      var box = el('textarea');
      box.setAttribute('aria-label', 'Your answer');
      box.placeholder = 'Type your answer here';
      box.value = drafts[key] || '';
      box.oninput = function () { drafts[key] = box.value; };
      var go = el('button', 'go', 'Check my answer');
      var res = el('div', 'th-res');
      res.setAttribute('aria-live', 'polite');
      go.onclick = function () { result(res, item, box.value); };
      card.appendChild(box); card.appendChild(go); card.appendChild(res);
      list.appendChild(card);
    });
    var hidden = shown.filter(function (q) { return open.indexOf(q) < 0; }).length;
    if (hidden) {
      var lock = el('div', 'th-lock');
      lock.appendChild(document.createTextNode(hidden + ' more question' + (hidden > 1 ? 's are' : ' is') + ' part of full access. '));
      var a = el('a', '', 'See the plan'); a.href = '/upgrade/';
      lock.appendChild(a); list.appendChild(lock);
    }
  }
  render();

  var checked = false;
  async function check() {
    if (checked || !window._sb) return;
    checked = true;
    try {
      var session = (await window._sb.auth.getSession()).data.session;
      if (!session) return;
      var row = (await window._sb.from('subscriptions').select('paid_until').maybeSingle()).data;
      if (row && new Date(row.paid_until) > new Date()) { paid = true; render(); }
    } catch (e) { console.warn('Could not check subscription', e); }
  }
  window.addEventListener('eb:supabase-ready', check);
  if (window._sbReady) check();
  window.ebTheory = { covered: covered };
})();
