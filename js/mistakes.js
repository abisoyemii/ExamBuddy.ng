/* My Mistakes: questions a student got wrong are kept on this device until answered correctly. */
(function () {
  var KEY = 'exambuddy_mistakes', MAX = 300;
  var exam = (location.pathname.match(/pq-([a-z]+)/) || [])[1];

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX))); } catch (e) {} }
  function record(item, right) {
    var list = read().filter(function (m) { return m.exam !== item.exam || m.q !== item.q; });
    if (!right) list.push(item);
    write(list);
    badge();
  }
  window.ebMistakes = { read: read, record: record };

  var bar;
  function badge() {
    if (!bar) return;
    var n = read().length;
    bar.innerHTML = '<a href="/daily/" style="color:#0a2463;font-weight:700;text-decoration:underline;margin-right:20px">Daily 10</a><a href="/mistakes/" style="color:#0a2463;font-weight:700;text-decoration:underline">My Mistakes (' + n + ')</a>';
  }
  if (!exam) return;
  exam = exam.toUpperCase();

  var box = document.getElementById('questionsContainer');
  if (box) {
    bar = document.createElement('p');
    bar.id = 'mistake-bar';
    bar.style.cssText = 'text-align:center;margin:0 0 16px';
    box.parentNode.insertBefore(bar, box);
    badge();
    // Read the card after the page has marked the answer.
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.option-btn, .ob');
      if (!btn || btn.disabled) return;
      var card = btn.closest('.question-card, .qcard');
      setTimeout(function () {
        var buttons = [].slice.call(card.querySelectorAll('.option-btn, .ob'));
        var ans = buttons.findIndex(function (b) { return b.classList.contains('correct'); });
        var right = btn.classList.contains('correct');
        if (ans < 0 || (!right && !btn.classList.contains('wrong'))) return;
        var exp = card.querySelector('.explanation, .exp');
        record({
          exam: exam,
          q: card.querySelector('.q-text, .qt').innerHTML.trim(),
          opts: buttons.map(function (b) {
            var copy = b.cloneNode(true), letter = copy.querySelector('.opt-letter, .ol');
            if (letter) letter.remove();
            return copy.innerHTML.trim();
          }),
          ans: ans,
          exp: exp ? exp.innerHTML.replace(/^\s*<strong>Explanation:<\/strong>\s*/, '') : ''
        }, right);
      }, 0);
    }, true);
  }

  // Timed mock exams: save wrong answers when results are shown.
  var results = window.showResults;
  if (results) window.showResults = function () {
    try {
      CBT.questions.forEach(function (q, i) {
        var given = CBT.answers[i];
        if (!given) return;
        record({
          exam: exam, q: String(q.q).trim(),
          opts: q.opts.map(function (o) { return o.substring(3); }),
          ans: 'ABCD'.indexOf(q.ans), exp: q.exp || ''
        }, given === q.ans);
      });
    } catch (e) { console.warn('Could not save mistakes', e); }
    return results.apply(this, arguments);
  };
})();
