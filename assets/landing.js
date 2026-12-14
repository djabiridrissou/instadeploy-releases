/* instadeploy landing: language, copy, tabs, and the deploy ticket on load. No dependencies. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ───────── language (French is the page; English replaces it) ───────── */
  var EN = {
    'skip': 'Skip to content',
    'nav.aria': 'Main', 'nav.how': 'How it works', 'nav.proof': 'Measurements', 'nav.docs': 'Documentation',
    'lang.aria': 'Language', 'cta': 'Install', 'copy': 'Copy', 'copied': 'Copied',
    'hero.title': 'Deploy without waiting for CI.',
    'hero.lead': 'Your machine builds the image. The server only pulls it. Prod moves only when a person says yes.',
    'hero.meta': 'macOS and Linux, signed binaries. Free and open source.',
    'tk.commit': 'commit', 'tk.build': 'Built on your Mac', 'tk.sign': 'Signed digest',
    'tk.push': 'Sent to the server', 'tk.pushv': '3 MB out of 594', 'tk.recette': 'Staging is live',
    'tk.prod': 'Prod, same digest', 'tk.prodv': 'Waiting for your yes',
    'proof.title': 'Same projects, before and after.',
    'proof.lead': 'Measured in production on two real applications, November 2026.',
    'proof.h1': 'What we measure', 'proof.h2': 'Before', 'proof.h3': 'With instadeploy',
    'p1': 'One commit to staging', 'p2': 'From push to prod',
    'p3': 'Sent for a small Python commit', 'p3a': '594 MB', 'p3b': '3 MB',
    'p4': 'Builds on the prod server', 'p4a': 'on every deploy', 'p4b': 'none',
    'how.title': 'The server never builds.',
    'how.lead': 'CI piled everything onto one slow machine. instadeploy splits it: build here, pull there, decide yourself.',
    's1.t': 'Your machine builds', 's1.d': 'Your Mac, a worker, or the GitHub runner when it answers. No queue.',
    's2.t': 'The image is signed', 's2.d': 'One exact digest, signed with cosign. That is what gets promoted, never a new build.',
    's3.t': 'Only what changed travels', 's3.d': 'Layers already on the server stay there. A few megabytes instead of hundreds.',
    's4.t': 'The server pulls and switches', 's4.d': 'One ssh connection, no sudo. Health check, then the switch in twelve seconds.',
    'prod.title': 'Staging first. Prod is your call.',
    'prod.lead': 'Every push goes to staging on its own. Prod gets exactly the same digest, and only when a person types the environment name.',
    'prod.rollback': 'Something wrong after going live? <code>instadeploy rollback prod</code> brings back the previous version in twenty seconds.',
    'prod.term': 'Terminal', 'prod.t2': 'same digest as staging: d2193d7a', 'prod.t4': 'prod switched in 12 s, nothing rebuilt',
    'feats.title': 'New in 0.8.',
    'f1.t': 'A preview for every pull request', 'f1.d': 'Every PR, including those from a cloud coding agent, gets its own URL. Closing the PR removes it.',
    'f2.t': 'Connect a repository', 'f2.d': 'GitHub, GitLab or Bitbucket, from the dashboard. Every push updates staging.',
    'f3.t': 'Deploy a zip', 'f3.d': 'Drop a site archive on the dashboard: it is detected, built and put online.',
    'f4.t': 'Checked before going live', 'f4.d': 'Dead links, heavy images, WebP conversion offered. Prod refuses a broken link.',
    'f5.t': 'Your domain in one command', 'f5.d': 'DNS at Cloudflare or Hostinger, then the certificate. Mail records are never touched.',
    'f6.t': 'A report every morning', 'f6.d': 'Certificates, disks, last night’s backups, versions waiting for prod. On WhatsApp, Telegram or Slack.',
    'agent.title': 'Tell your agent “deploy”.',
    'agent.lead': 'Claude Code and Cursor drive instadeploy through MCP. One command to plug it in: <code>instadeploy agent setup</code>. The agent goes as far as staging; prod stays a human decision.',
    'agent.aria': 'Example conversation',
    'agent.m1': 'deploy',
    'agent.m2': 'Built on your Mac. Staging is live: staging.your-app.com',
    'agent.m3': 'For prod, open the dashboard, click “Ship to prod” and type prod.',
    'install.title': 'Install, then deploy.', 'install.aria': 'Install method', 'install.script': 'Script',
    'install.l2': 'cd my-project &amp;&amp; instadeploy up',
    'install.note': 'With no server, staging and prod run on your machine. With one: <code>instadeploy up user@host</code>.',
    'foot.meta': 'macOS and Linux, amd64 and arm64. Signed with cosign. Apache 2.0 license.',
    'foot.aria': 'Footer', 'foot.releases': 'Releases', 'foot.services': 'Services',
    '@title': 'instadeploy · Deploy without waiting for CI',
    '@desc': 'Your machine builds, the server only pulls, prod moves only when you say so. One commit to staging in 30 seconds instead of 12 minutes.'
  };
  var FR = { 'copy': 'Copier', 'copied': 'Copié', '@title': doc.title, '@desc': ($('meta[name="description"]') || {}).content };
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in FR)) FR[k] = el.innerHTML; });
  $$('[data-i18n-aria]').forEach(function (el) { FR['aria:' + el.getAttribute('data-i18n-aria')] = el.getAttribute('aria-label'); });

  var lang = 'fr';
  function t(k) { var d = lang === 'en' ? EN : FR; return d[k] != null ? d[k] : FR[k]; }
  function setLang(l, persist) {
    lang = l === 'en' ? 'en' : 'fr';
    root.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (el.hasAttribute('data-copy') && el.hasAttribute('data-done')) return;
      el.innerHTML = t(k);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var v = (lang === 'en' ? EN : FR)[el.getAttribute('data-i18n-aria')] || FR['aria:' + el.getAttribute('data-i18n-aria')];
      if (v) el.setAttribute('aria-label', v);
    });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    doc.title = t('@title');
    var md = $('meta[name="description"]'); if (md) md.content = t('@desc');
    if (persist) { try { localStorage.setItem('instadeploy-lang', lang); } catch (e) {} }
  }
  (function pick() {
    var saved = null;
    try { saved = localStorage.getItem('instadeploy-lang'); } catch (e) {}
    var q = /[?&]lang=(fr|en)/.exec(location.search);
    var l = q ? q[1] : saved || ((navigator.language || 'fr').slice(0, 2) === 'fr' ? 'fr' : 'en');
    if (l !== 'fr') setLang(l, false);
  })();
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });

  /* ───────── copy ───────── */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = $('[data-copy-src]', btn.closest('.cmd'));
      var txt = src ? src.textContent.trim() : '';
      var done = function () {
        btn.textContent = t('copied'); btn.setAttribute('data-done', '');
        setTimeout(function () { btn.removeAttribute('data-done'); btn.textContent = t('copy'); }, 1600);
      };
      var fallback = function () {
        try {
          var r = doc.createRange(); r.selectNodeContents(src);
          var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
          if (doc.execCommand && doc.execCommand('copy')) done();
        } catch (e) {}
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
      else fallback();
    });
  });

  /* ───────── tabs ───────── */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    var show = function (i, focus) {
      tabs.forEach(function (tb, j) {
        var on = i === j, pane = doc.getElementById(tb.getAttribute('aria-controls'));
        tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1;
        if (pane) pane.hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (tb, i) {
      tb.addEventListener('click', function () { show(i, false); });
      tb.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); show((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
        }
      });
    });
  });

  /* ───────── nav hairline once the page moves ───────── */
  var nav = $('.nav');
  var onScroll = function () { if (scrollY > 8) nav.setAttribute('data-scrolled', ''); else nav.removeAttribute('data-scrolled'); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ───────── the ticket: each leg completes in order, once ───────── */
  var ticket = $('[data-ticket]');
  if (ticket && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var legs = $$('.leg', ticket);
    ticket.classList.add('armed');
    legs.forEach(function (leg, i) { setTimeout(function () { leg.classList.add('done'); }, 380 + i * 420); });
  }
})();
