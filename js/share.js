/* Share a score on WhatsApp. */
(function () {
  function button(text) {
    var a = document.createElement('a');
    a.className = 'btn btn--primary eb-share';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Share my score on WhatsApp';
    a.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' Can you beat this? https://www.exambuddy.com.ng/daily/');
    return a;
  }
  window.ebShareButton = button;

  // Timed mock exams: add the button under the result figures.
  var results = window.showResults;
  if (!results) return;
  var exam = ((location.pathname.match(/pq-([a-z]+)/) || [])[1] || '').toUpperCase();
  window.showResults = function () {
    var out = results.apply(this, arguments);
    var stats = document.getElementById('resultStats');
    if (stats) {
      var old = document.getElementById('share-row');
      if (old) old.remove();
      var row = document.createElement('p');
      row.id = 'share-row';
      row.style.cssText = 'text-align:center;margin:16px 0';
      row.appendChild(button('I scored ' + document.getElementById('resultPct').textContent + ' in a ' + exam + ' practice exam on ExamBuddy.'));
      stats.insertAdjacentElement('afterend', row);
    }
    return out;
  };
})();
