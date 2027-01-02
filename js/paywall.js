// Free plan: 20 questions per subject (10 where a subject has 60 or fewer), no timed mock exam. Paid students get everything.
// This runs in the browser, so it stops ordinary use, not someone who reads the page code.
(function () {
  var FREE = 20, SMALL_FREE = 10, SMALL = 60, paid = false, sets = [];
  [typeof JAMB_DATA !== 'undefined' && JAMB_DATA, typeof WAEC_DATA !== 'undefined' && WAEC_DATA,
   typeof NECO_DATA !== 'undefined' && NECO_DATA, typeof NABTEB_DATA !== 'undefined' && NABTEB_DATA,
   typeof UI_DATA !== 'undefined' && UI_DATA, typeof UNILAG_DATA !== 'undefined' && UNILAG_DATA,
   typeof UNN_DATA !== 'undefined' && UNN_DATA, typeof OAU_DATA !== 'undefined' && OAU_DATA,
   typeof OTHER_DATA !== 'undefined' && OTHER_DATA]
    .forEach(function (data) {
      if (!data) return;
      var full = Object.assign({}, data);
      sets.push({ data: data, full: full });
      // Remember which years exist, so free users can still see the year buttons.
    var years = {};
    Object.keys(data).forEach(function (k) { if (Array.isArray(data[k])) years[k] = data[k].map(function (q) { return q.year; }); });
    Object.defineProperty(data, '_years', { value: years, configurable: true });
    Object.keys(data).forEach(function (k) { if (Array.isArray(data[k])) data[k] = data[k].slice(0, data[k].length <= SMALL ? SMALL_FREE : FREE); });
    });

  function redraw() { if (typeof renderQuestions === 'function') renderQuestions(); }

  var note = document.createElement('div');
  note.id = 'free-note';
  note.style.cssText = 'background:#fff7e6;border-bottom:1px solid #f59e0b;color:#4a3200;padding:12px 16px;text-align:center';
  note.innerHTML = 'Free plan: ' + SMALL_FREE + ' to ' + FREE + ' questions per subject. <a href="/upgrade/" style="color:#0a2463;font-weight:700">Get full access and mock exams</a>';
  var hero = document.querySelector('.page-hero, .hero, .breadcrumb');
  if (hero) hero.insertAdjacentElement('afterend', note); else document.body.prepend(note);

  var mock = window.launchCBT;
  if (mock) window.launchCBT = function () {
    if (paid) return mock.apply(this, arguments);
    if (confirm('Timed mock exams are part of full access. See the plan?')) location.href = '/upgrade/';
  };
  redraw();

  var checked = false;
  async function check() {
    if (checked || !window._sb) return;
    checked = true;
    try {
      var session = (await window._sb.auth.getSession()).data.session;
      if (!session) return;
      var row = (await window._sb.from('subscriptions').select('paid_until').maybeSingle()).data;
      if (!row || new Date(row.paid_until) <= new Date()) return;
      paid = true;
      sets.forEach(function (s) { Object.assign(s.data, s.full); });
      note.remove();
      redraw();
    } catch (e) { console.warn('Could not check subscription', e); }
  }
  window.addEventListener('eb:supabase-ready', check);
  if (window._sbReady) check();
})();
