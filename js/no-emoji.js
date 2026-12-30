/* Text boxes do not accept emojis. */
(function () {
  var EMOJI = /(?![\u00A9\u00AE\u2122])[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u{E0020}-\u{E007F}\u200D\uFE0F\u20E3]/gu;
  function clean(e) {
    var box = e.target;
    if (!box || e.isComposing || !/^(INPUT|TEXTAREA)$/.test(box.tagName)) return;
    if (/^(checkbox|radio|file|hidden|number)$/.test(box.type)) return;
    var text = box.value.replace(EMOJI, '');
    if (text === box.value) return;
    var at = box.selectionStart;
    var before = at == null ? null : box.value.slice(0, at).replace(EMOJI, '').length;
    box.value = text;
    if (before != null) box.setSelectionRange(before, before);
  }
  document.addEventListener('input', clean, true);
  document.addEventListener('compositionend', clean, true);
})();
