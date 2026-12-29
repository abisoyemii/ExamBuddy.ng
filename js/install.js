// "Get the ExamBuddy app" message. Shows after a finished test or 5 minutes of use.
// Add ?install to any page address to show it straight away.
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  var installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (installed) return;

  var WAIT_SECONDS = 5 * 60;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
              (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isPhone = isIOS || /android/i.test(navigator.userAgent);
  var forced = /[?&]install\b/.test(location.search);
  var promptEvent = null;
  var box = null;

  function read(key) { try { return Number(localStorage.getItem(key)) || 0; } catch (e) { return 0; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    promptEvent = e;
  });
  window.addEventListener('appinstalled', function () {
    write('eb_install_later', Date.now() + 365 * 864e5);
    close();
  });

  function close() { if (box) { box.remove(); box = null; } }

  function el(parent, tag, css, text) {
    var node = document.createElement(tag);
    node.style.cssText = css;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function show() {
    if (box || document.body.classList.contains('cbt-active')) return;
    if (!forced && (!isPhone || Date.now() < read('eb_install_later'))) return;

    box = el(document.body, 'div', 'position:fixed;left:12px;right:12px;bottom:12px;max-width:420px;margin:0 auto;z-index:100000;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.3);padding:16px;font:15px/1.5 system-ui,sans-serif');
    box.id = 'eb-install';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Get the ExamBuddy app');

    var top = el(box, 'div', 'display:flex;gap:12px;align-items:center');
    var img = el(top, 'img', 'width:52px;height:52px;border:1px solid #e2e8f0;border-radius:12px');
    img.src = '/images/app/icon-192.png';
    img.alt = '';
    var words = el(top, 'div', 'flex:1');
    el(words, 'strong', 'display:block', 'Get the ExamBuddy app');
    el(words, 'span', '', 'Add it to your phone. It is free.');

    var help = el(box, 'p', 'margin:12px 0 0;display:none');
    var row = el(box, 'div', 'display:flex;justify-content:flex-end;gap:8px;margin-top:12px');
    var button = 'font:600 15px system-ui,sans-serif;border:0;border-radius:10px;padding:12px 20px;cursor:pointer;';
    var later = el(row, 'button', button + 'background:transparent;color:#475569', 'Not now');
    var install = el(row, 'button', button + 'background:#0A2463;color:#fff', isIOS ? 'Show me how' : 'Install');
    later.type = install.type = 'button';

    later.onclick = function () {
      write('eb_install_later', Date.now() + 7 * 864e5);
      close();
    };
    install.onclick = function () {
      if (promptEvent) {
        promptEvent.prompt();
        promptEvent = null;
        close();
        return;
      }
      help.textContent = isIOS
        ? 'In Safari, tap the Share button (a square with an arrow pointing up). If you do not see it, tap the three dots first. Scroll down, tap "Add to Home Screen", then tap "Add".'
        : 'In Chrome, tap the three dots at the top right, then tap "Add to Home screen" or "Install app".';
      help.style.display = 'block';
      install.style.display = 'none';
      later.textContent = 'Close';
    };
  }

  function start() {
    if (forced) { setTimeout(show, 800); return; }

    // Time on the site, counted only while the page is on screen
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      var used = read('eb_seconds') + 5;
      write('eb_seconds', used);
      if (used >= WAIT_SECONDS) show();
    }, 5000);

    // A finished mock exam: the page gets the class "cbt-result"
    new MutationObserver(function () {
      if (document.body.classList.contains('cbt-active')) close();
      else if (document.body.classList.contains('cbt-result')) setTimeout(show, 4000);
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
