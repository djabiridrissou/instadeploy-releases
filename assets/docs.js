/* instadeploy · docs — language toggle (same key as the landing) + copy buttons */
(function(){
'use strict';
var SHARED = {
  fr: {
    'aria.lang':'Langue', 'nav.docs':'Docs', 'nav.github':'GitHub',
    'copy':'copier', 'copied':'copié',
    'rail.k':'Docs', 'rail.start':'Cinq minutes', 'rail.cli':'CLI', 'rail.mcp':'MCP',
    'rail.arch':'Architecture', 'rail.services':'Services', 'rail.github':'GitHub',
    'footer.docs':'docs', 'footer.services':'services'
  },
  en: {
    'aria.lang':'Language', 'nav.docs':'Docs', 'nav.github':'GitHub',
    'copy':'copy', 'copied':'copied',
    'rail.k':'Docs', 'rail.start':'Five minutes', 'rail.cli':'CLI', 'rail.mcp':'MCP',
    'rail.arch':'Architecture', 'rail.services':'Services', 'rail.github':'GitHub',
    'footer.docs':'docs', 'footer.services':'services'
  }
};
var PAGE = window.I18N_PAGE || { fr:{}, en:{} };
var I18N = { fr:{}, en:{} }, k;
for (k in SHARED.fr) I18N.fr[k] = SHARED.fr[k];
for (k in SHARED.en) I18N.en[k] = SHARED.en[k];
for (k in PAGE.fr) I18N.fr[k] = PAGE.fr[k];
for (k in PAGE.en) I18N.en[k] = PAGE.en[k];

var lang = 'en';
function t(key){ var v = I18N[lang][key]; return v === undefined ? (I18N.en[key] || '') : v; }
(function pickLang(){
  var nav = ((navigator.language || navigator.userLanguage || '') + '').toLowerCase();
  lang = nav.indexOf('fr') === 0 ? 'fr' : 'en';
  try { var s = localStorage.getItem('instadeploy.lang'); if (s === 'fr' || s === 'en') lang = s; } catch (e) {}
})();

function applyLang(l, persist){
  lang = l;
  document.documentElement.lang = l;
  var i, els;
  els = document.querySelectorAll('[data-i18n]');
  for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
  els = document.querySelectorAll('[data-i18n-html]');
  for (i = 0; i < els.length; i++) els[i].innerHTML = t(els[i].getAttribute('data-i18n-html'));
  els = document.querySelectorAll('[data-i18n-aria]');
  for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', t(els[i].getAttribute('data-i18n-aria')));
  els = document.querySelectorAll('[data-i18n-content]');
  for (i = 0; i < els.length; i++) els[i].setAttribute('content', t(els[i].getAttribute('data-i18n-content')));
  els = document.querySelectorAll('[data-lang]');
  for (i = 0; i < els.length; i++) els[i].setAttribute('aria-pressed', String(els[i].getAttribute('data-lang') === l));
  els = document.querySelectorAll('.copy');
  for (i = 0; i < els.length; i++) if (!els[i].__done) els[i].textContent = t('copy');
  if (I18N[l].title) document.title = I18N[l].title;
  if (persist) { try { localStorage.setItem('instadeploy.lang', l); } catch (e) {} }
}
var langBtns = document.querySelectorAll('[data-lang]');
for (var li = 0; li < langBtns.length; li++) {
  langBtns[li].addEventListener('click', function(){ applyLang(this.getAttribute('data-lang'), true); });
}

/* ---------------- copy ---------------- */
function sourceOf(btn){
  var box = btn.closest ? btn.closest('.cmd') : btn.parentNode;
  return box ? (box.querySelector('pre') || box.querySelector('code')) : null;
}
function textOf(el){
  var clone = el.cloneNode(true), ps = clone.querySelectorAll('.p');
  for (var i = 0; i < ps.length; i++) ps[i].parentNode.removeChild(ps[i]);
  return clone.textContent.replace(/^\s+|\s+$/g, '');
}
function bindCopy(btn){
  btn.addEventListener('click', function(){
    var src = sourceOf(btn);
    var txt = btn.getAttribute('data-copy') || (src ? textOf(src) : '');
    if (!txt) return;
    var done = function(ok){
      if (!ok) return;
      btn.__done = true;
      btn.textContent = t('copied');
      setTimeout(function(){ btn.__done = false; btn.textContent = t('copy'); }, 1500);
    };
    var fallback = function(){
      try {
        if (!src) return;
        var range = document.createRange(); range.selectNodeContents(src);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        var ok = false;
        try { ok = document.execCommand && document.execCommand('copy'); } catch (e) { ok = false; }
        done(!!ok);
      } catch (e) {}
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function(){ done(true); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  });
}
var copies = document.querySelectorAll('.copy');
for (var ci = 0; ci < copies.length; ci++) bindCopy(copies[ci]);

applyLang(lang, false);
})();
