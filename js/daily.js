/* Daily 10: the same ten questions all day, an exam countdown and a streak. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function day(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function streak() {
    var s; try { s = JSON.parse(load('eb_streak')); } catch (e) {}
    return s && (s.last === day() || s.last === day(-1)) ? s : { last: '', count: 0 };
  }
  function showStreak() {
    var s = streak();
    $('streak').textContent = s.count
      ? 'Streak: ' + s.count + (s.count === 1 ? ' day' : ' days') + (s.last === day() ? '. Done for today.' : '. Play today to keep it.')
      : 'Start your streak today.';
  }
  function countdown() {
    var value = $('date').value;
    if (!value) { $('countdown').textContent = ''; return; }
    var left = Math.round((Date.parse(value) - Date.parse(day())) / 86400000);
    $('countdown').textContent = left > 1 ? left + ' days to your exam' : left === 1 ? 'Your exam is tomorrow' : left === 0 ? 'Your exam is today. Good luck.' : 'That date has passed. Enter your next exam date.';
  }

  // Paid students draw from every question, others from the free ten per subject.
  async function isPaid() {
    try {
      var session = (await window._sb.auth.getSession()).data.session;
      if (!session) return false;
      var row = (await window._sb.from('subscriptions').select('paid_until').maybeSingle()).data;
      return !!row && new Date(row.paid_until) > new Date();
    } catch (e) { return false; }
  }
  async function questions(exam) {
    var page = await (await fetch('/pq-' + exam + '/')).text();
    var match = page.match(new RegExp('const ' + exam.toUpperCase() + '_DATA\\s*=\\s*(\\{[\\s\\S]*?\\n\\s*\\});'));
    var data = new Function('return ' + match[1])();
    var paid = await isPaid(), all = [];
    Object.keys(data).forEach(function (k) {
      (paid ? data[k] : data[k].slice(0, 10)).forEach(function (q) { all.push(q); });
    });
    var seed = 0;
    (day() + exam).split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) % 2147483647; });
    for (var i = all.length - 1; i > 0; i--) {
      seed = (seed * 48271) % 2147483647;
      var j = seed % (i + 1), t = all[i]; all[i] = all[j]; all[j] = t;
    }
    return all.slice(0, 10);
  }

  function run(exam, list) {
    var at = 0, score = 0, quiz = $('quiz');
    function show() {
      var q = list[at], ans = 'ABCD'.indexOf(q.ans);
      var opts = q.opts.map(function (o) { return o.substring(3); });
      quiz.innerHTML = '<article><p class="tag">Question ' + (at + 1) + ' of ' + list.length + '</p><div class="q">' + q.q + '</div></article>';
      var card = quiz.firstChild;
      opts.forEach(function (text, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice';
        b.innerHTML = '<strong>' + 'ABCD'[i] + '.</strong> ' + text;
        b.onclick = function () {
          var right = i === ans;
          if (right) score++; else b.classList.add('wrong');
          card.querySelectorAll('.choice').forEach(function (c, j) { c.disabled = true; if (j === ans) c.classList.add('right'); });
          ebMistakes.record({ exam: exam.toUpperCase(), q: String(q.q).trim(), opts: opts, ans: ans, exp: q.exp || '' }, right);
          var why = document.createElement('p');
          why.innerHTML = q.exp || '';
          var next = document.createElement('button');
          next.type = 'button';
          next.className = 'btn btn--primary';
          next.textContent = at + 1 < list.length ? 'Next question' : 'See my score';
          next.onclick = function () { at++; if (at < list.length) show(); else finish(); };
          card.append(why, next);
        };
        card.appendChild(b);
      });
    }
    function finish() {
      var s = streak();
      if (s.last !== day()) { s = { last: day(), count: s.count + 1 }; save('eb_streak', JSON.stringify(s)); }
      showStreak();
      quiz.innerHTML = '<article><h2>You scored ' + score + ' out of ' + list.length + '</h2></article>';
      quiz.firstChild.appendChild(ebShareButton('I scored ' + score + '/' + list.length + ' in today\'s ' + exam.toUpperCase() + ' Daily 10 on ExamBuddy. My streak: ' + s.count + (s.count === 1 ? ' day.' : ' days.')));
      $('start').hidden = false;
      $('start').textContent = 'Play again';
    }
    show();
  }

  $('exam').value = load('eb_exam') || 'jamb';
  $('date').value = load('eb_exam_date') || '';
  $('date').onchange = function () { save('eb_exam_date', this.value); countdown(); };
  $('exam').onchange = function () { save('eb_exam', this.value); $('quiz').innerHTML = ''; $('start').hidden = false; };
  $('start').onclick = async function () {
    var button = this, exam = $('exam').value;
    button.disabled = true;
    try { run(exam, await questions(exam)); button.hidden = true; }
    catch (e) { console.warn(e); $('quiz').innerHTML = '<p>Could not load the questions. Check your internet and try again.</p>'; }
    button.disabled = false;
  };
  showStreak();
  countdown();
})();
