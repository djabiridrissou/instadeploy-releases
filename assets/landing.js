/* instadeploy · landing
   Always: language, copy buttons, tabs, nav.
   lite and full: reveals and counters (no library).
   full only: GSAP + ScrollTrigger (+ Lenis on a fine pointer), loaded after
   the page: the orb canvas, the two pinned scenes, the prod sequence.
   If anything throws, the page goes back to still: everything visible. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sstep = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };

  /* ───────── language ───────── */
  var EN = {
    'skip': 'Skip to content',
    'nav.aria': 'Main', 'nav.how': 'The journey', 'nav.proof': 'Proof', 'nav.docs': 'Docs',
    'lang.aria': 'Language', 'cta': 'Install', 'copy': 'copy', 'copied': 'copied',
    'hero.eyebrow': 'v0.6 · macOS and Linux · signed binaries',
    'hero.title': '<span class="ln"><span>Deploy,</span></span><span class="ln"><span>instantly.</span></span>',
    'hero.lead': 'Your machine builds. The server only pulls. Prod moves only when you say so.',
    'hero.how': 'See the journey',
    'fever.eyebrow': 'Today, without instadeploy',
    'fever.1': '<span class="ln"><span>One commit.</span></span><span class="ln"><span>Twelve minutes of waiting.</span></span>',
    'fever.2': '<span class="ln"><span>CI is queued.</span></span><span class="ln"><span>Quota: zero.</span></span>',
    'fever.3': '<span class="ln"><span>And the prod server</span></span><span class="ln"><span>builds its own images.</span></span>',
    'fever.k1': 'deploy time', 'fever.k2': 'CI queue', 'fever.k3': 'server load',
    'breathe.title': '<span class="ln"><span>Breathe.</span></span>',
    'breathe.lead': 'instadeploy pulls apart what CI tangled up: build here, pull there, decide yourself.',
    'journey.eyebrow': 'The journey',
    'journey.title': '<span class="ln"><span>One digest travels.</span></span><span class="ln"><span>The server never builds.</span></span>',
    'st1.t': 'Your machine builds', 'st1.d': 'Your Mac, a worker, or GitHub when it answers.',
    'st2.t': 'A signed digest', 'st2.d': 'Signed with cosign. That is what gets promoted, never a rebuild.',
    'st3.t': 'Only the new travels', 'st3.m': '594 MB → 3 MB', 'st3.d': 'Layers already on the server stay where they are.',
    'st4.t': 'The server pulls', 'st4.ok': 'health ok', 'st4.d': 'Switches in 12 s. One ssh connection, no sudo.',
    'envs.eyebrow': 'Staging, then prod',
    'envs.title': '<span class="ln"><span>Staging first.</span></span><span class="ln"><span>Prod is your call.</span></span>',
    'envs.recette': 'staging', 'envs.live': 'live', 'envs.auto': 'on every push, no confirmation', 'envs.term': 'Terminal',
    'envs.t2': 'same digest as staging: d2193d7a',
    'envs.t4': '✓ prod switched in 12 s · never rebuilt',
    'envs.rollback': 'Something off? <code>instadeploy rollback prod</code>: the previous digest is back in 20 s.',
    'proofs.eyebrow': 'Measured, not promised',
    'proofs.title': '<span class="ln"><span>Same projects,</span></span><span class="ln"><span>before and after.</span></span>',
    'p1': 'womola · one commit to staging (min:s)', 'p2': 'vovoscan · from push to prod (min:s)',
    'p3.was': '594 MB', 'u.mb': ' MB', 'p3': 'pushed for a Python commit',
    'p4.was': 'every deploy', 'p4': 'builds on the prod server',
    'proofs.note': 'Measured on womola (Hostinger VPS) and vovoscan (AWS), November 2026.',
    'proofs.docs': 'Read the docs',
    'agent.eyebrow': 'For agents',
    'agent.title': '<span class="ln"><span>Say “deploy”.</span></span><span class="ln"><span>Claude does the rest.</span></span>',
    'agent.lead': 'Claude Code and Cursor, through MCP. One command to plug in: <code>instadeploy agent setup</code>. Prod stays human.',
    'agent.aria': 'Example conversation',
    'agent.m1': 'deploy',
    'agent.m2': 'Built on your Mac. Staging is live: https://staging.your-app.com',
    'agent.m3': 'For prod: open the dashboard, click “Ship to prod” and type prod.',
    'install.title': '<span class="ln"><span>Two lines.</span></span>',
    'install.aria': 'Install method',
    'install.l2': 'cd my-project &amp;&amp; instadeploy up',
    'install.note': 'No server: staging and prod run on your machine. With one: <code>instadeploy up user@host</code>.',
    'install.meta': 'macOS and Linux · amd64 and arm64 · signed with cosign · Apache 2.0',
    'foot.tag': 'Deploy, instantly.', 'foot.aria': 'Footer', 'foot.releases': 'Releases', 'foot.services': 'Services',
    '@title': 'instadeploy · Deploy, instantly',
    '@desc': 'Your machine builds, the server only pulls, prod moves only when you say so. One commit to staging in 30 s instead of 12 min.'
  };
  var FR = { 'copied': 'copié' };
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in FR)) FR[k] = el.innerHTML; });
  $$('[data-i18n-aria]').forEach(function (el) { FR['aria:' + el.getAttribute('data-i18n-aria')] = el.getAttribute('aria-label'); });
  var descEl = $('meta[name="description"]');
  FR['@title'] = doc.title; FR['@desc'] = descEl ? descEl.content : '';
  var lang = 'fr';
  var onLang = [];
  function t(k) { var d = lang === 'en' ? EN : FR; return d[k] != null ? d[k] : FR[k]; }
  function setLang(l, persist) {
    lang = l === 'en' ? 'en' : 'fr';
    root.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v != null && el.innerHTML !== v) el.innerHTML = v;
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', lang === 'en' ? (EN[k] || FR['aria:' + k]) : FR['aria:' + k]);
    });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    doc.title = t('@title'); if (descEl) descEl.content = t('@desc');
    if (persist) { try { localStorage.setItem('instadeploy.lang', lang); } catch (e) {} }
    onLang.forEach(function (f) { try { f(lang); } catch (e) {} });
  }
  (function pick() {
    var l = ((navigator.language || '') + '').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';
    try { var s = localStorage.getItem('instadeploy.lang'); if (s === 'fr' || s === 'en') l = s; } catch (e) {}
    var q = new URLSearchParams(location.search).get('lang'); if (q === 'fr' || q === 'en') l = q;
    if (l !== 'fr') setLang(l, false);
  })();
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });

  /* ───────── copy, tabs ───────── */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = $('[data-copy-src]', btn.closest('.cmd'));
      var txt = src ? src.textContent.trim() : '';
      var done = function () {
        btn.textContent = t('copied'); btn.setAttribute('data-done', '');
        setTimeout(function () { btn.textContent = t('copy'); btn.removeAttribute('data-done'); }, 1600);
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

  /* ───────── nav: solid after 8 px, hides after 200 px down, back after 80 px up ───────── */
  var nav = $('[data-nav]'), dock = $('[data-dock]'), hero = $('.hero'), install = $('#installer');
  var lastY = scrollY, downRun = 0, upRun = 0, inPin = false, installSeen = false, navTick = false;
  function navUpdate() {
    navTick = false;
    var y = scrollY, d = y - lastY; lastY = y;
    if (d > 0) { downRun += d; upRun = 0; } else if (d < 0) { upRun -= d; downRun = 0; }
    nav.toggleAttribute('data-scrolled', y > 8);
    if (y < 120 || upRun > 80) nav.removeAttribute('data-hidden');
    else if (downRun > 200) nav.setAttribute('data-hidden', '');
    if (dock) dock.toggleAttribute('data-show', y > hero.offsetHeight * 0.7 && !inPin && !installSeen);
  }
  addEventListener('scroll', function () { if (!navTick) { navTick = true; requestAnimationFrame(navUpdate); } }, { passive: true });
  navUpdate();
  nav.addEventListener('focusin', function () { nav.removeAttribute('data-hidden'); });

  /* ───────── mode ───────── */
  function detectMode() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'still';
    var q = new URLSearchParams(location.search);
    if (q.has('still')) return 'still';
    if (q.has('lite')) return 'lite';
    if (q.has('full')) return 'full!';
    var n = navigator;
    if ((n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2) || (n.connection && n.connection.saveData)) return 'lite';
    return 'full';
  }
  function frameProbe() {
    return new Promise(function (res) {
      var n = 0, t0 = 0;
      var f = function (ts) { if (!t0) t0 = ts; if (++n >= 30) return res((ts - t0) / 29); requestAnimationFrame(f); };
      requestAnimationFrame(f); setTimeout(function () { res(0); }, 1500);
    });
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = doc.createElement('script'); s.src = src; s.async = false; s.onload = res; s.onerror = rej; doc.head.appendChild(s);
    });
  }

  var mode = detectMode();
  if (mode === 'still') { root.dataset.mode = 'still'; return; }

  /* ───────── reveals and counters (lite and full) ───────── */
  var revealEls = $$('.rv, [data-chat]');
  var vh0 = innerHeight;
  revealEls.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < vh0 * 0.92 && r.bottom > 0) el.classList.add('in'); });
  root.classList.add('m');
  root.dataset.mode = mode === 'full!' ? 'full' : mode;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      if (e.target.classList.contains('fig')) countUp(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
  revealEls.forEach(function (el) { if (el.classList.contains('in')) { if (el.classList.contains('fig')) countUp(el, true); } else io.observe(el); });
  if (install && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { installSeen = es[0].isIntersecting; navUpdate(); }, { threshold: 0.15 }).observe(install);
  }

  function fmtClock(s) {
    s = Math.max(0, Math.round(s));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    var p = function (v) { return (v < 10 ? '0' : '') + v; };
    return h ? h + ':' + p(m) + ':' + p(x) : p(m) + ':' + p(x);
  }
  var FROM = { '30': 738, '86': 9300 };
  function countUp(fig, instant) {
    var el = $('.now', fig); if (!el || instant) return;
    var to = +el.getAttribute('data-count'), clock = el.getAttribute('data-fmt') === 'clock';
    var from = el.hasAttribute('data-from') ? +el.getAttribute('data-from') : (FROM[String(to)] || to);
    var target = $('[data-n]', el) || el, t0 = 0, dur = 1700;
    var paint = function (v) { target.textContent = clock ? fmtClock(v) : String(Math.round(v)); };
    paint(from);
    var step = function (ts) {
      if (!t0) t0 = ts;
      var k = clamp((ts - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      paint(lerp(from, to, e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  if (mode === 'lite') return;

  /* ───────── full: load the motion chunk ───────── */
  var fine = matchMedia('(pointer: fine)').matches && innerWidth >= 900;
  var base = (function () { var s = $('script[src*="landing.js"]'); return s ? s.src.replace(/landing\.js.*$/, '') : 'assets/'; })();
  var scripts = [base + 'vendor/gsap.min.js', base + 'vendor/ScrollTrigger.min.js'];
  if (fine) scripts.push(base + 'vendor/lenis.min.js');
  var heroImg = Promise.race([doc.fonts ? doc.fonts.ready : Promise.resolve(), new Promise(function (r) { setTimeout(r, 1400); })]);
  var idle = new Promise(function (res) {
    var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(res, { timeout: 1800 }); };
    if (doc.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  });
  Promise.all([heroImg, idle.then(function () { return mode === 'full!' ? 0 : frameProbe(); }), idle.then(function () { return scripts.reduce(function (p, s) { return p.then(function () { return loadScript(s); }); }, Promise.resolve()); })])
    .then(function (r) {
      if (r[1] > 24) { root.dataset.mode = 'lite'; return; }
      try { buildFull(); }
      catch (e) { if (window.console) console.error(e); toStill(); }
    }, function () { root.dataset.mode = 'lite'; });

  function toStill() {
    try { if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (s) { s.kill(true); }); } catch (e) {}
    root.classList.remove('m', 'orb-live'); root.removeAttribute('data-pin-fever'); root.removeAttribute('data-pin-journey'); root.dataset.mode = 'still';
    $$('[style]').forEach(function (el) { if (!el.closest('svg')) el.removeAttribute('style'); });
  }

  function buildFull() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true, limitCallbacks: true });
    var desk = matchMedia('(min-width: 900px)').matches;
    var tall = innerHeight >= 560;
    if (tall) root.setAttribute('data-pin-fever', '');
    if (tall && desk) root.setAttribute('data-pin-journey', '');

    var lenis = null;
    if (fine && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.9, autoRaf: false });
      lenis.on('scroll', ST.update);
      window.__lenis = lenis;
      gsap.ticker.add(function (tm) { lenis.raf(tm * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    var scrub = lenis ? true : 0.4;
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var el = doc.querySelector(id); if (!el) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(id === '#top' ? 0 : el, { duration: 1.4 });
        else el.scrollIntoView({ behavior: 'smooth' });
        if (id === '#main') { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
      });
    });

    /* ── scene 2: fever (pinned) ── */
    var fever = $('.fever'), says = $$('.say', fever), pF = 0;
    var hudT = $('[data-hud="timer"]'), hudQ = $('[data-hud="queue"]'), hudL = $('[data-hud="load"]');
    var lastHud = '';
    function paintHud(p) {
      var tm = fmtClock(738 * sstep(0.02, 0.85, p)), q = String(Math.round(20 * sstep(0.3, 0.62, p))), l = String(Math.max(1, Math.round(31 * sstep(0.62, 0.86, p))));
      var key = tm + q + l; if (key === lastHud) return; lastHud = key;
      hudT.textContent = tm; hudQ.textContent = q; hudL.textContent = l;
    }
    var fst = {
      trigger: fever, invalidateOnRefresh: true, scrub: scrub,
      onUpdate: function (s) { pF = s.progress; paintHud(pF); }
    };
    if (tall) {
      fst.start = 'top top'; fst.end = function () { return '+=' + Math.round(innerHeight * (desk ? 1.6 : 1.25)); };
      fst.pin = true; fst.anticipatePin = 1;
      fst.onToggle = function (s) { inPin = s.isActive; navUpdate(); };
      gsap.set(says.slice(1), { autoAlpha: 0, y: 40 });
      var ftl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: fst });
      ftl.to(says[0], { autoAlpha: 0, y: -40, duration: 0.05 }, 0.27)
        .to(says[1], { autoAlpha: 1, y: 0, duration: 0.05 }, 0.34)
        .to(says[1], { autoAlpha: 0, y: -40, duration: 0.05 }, 0.58)
        .to(says[2], { autoAlpha: 1, y: 0, duration: 0.05 }, 0.65)
        .to({}, { duration: 0.3 }, 0.7);
    } else {
      fst.start = 'top 75%'; fst.end = 'bottom 35%';
      ST.create(fst);
    }
    paintHud(0);

    /* ── scene 4: journey (pinned on desktop, scrubbed through on mobile) ── */
    var journey = $('.journey'), track = $('.track', journey), sts = $$('.st', journey), nodes = $$('.node', journey);
    var rail = $('.rail', journey), fill = $('.rail-fill', journey), digest = $('.digest', journey), ticks = $$('.tick', journey);
    var pts = [], pJ = 0;
    sts.forEach(function (s) { s.setAttribute('data-wait', ''); });
    function measureTrack() {
      var tr = track.getBoundingClientRect();
      pts = nodes.map(function (n) { var r = n.getBoundingClientRect(); return { x: r.left - tr.left + r.width / 2, y: r.top - tr.top + r.height / 2 }; });
      var a = pts[0], b = pts[pts.length - 1];
      if (desk) { rail.style.cssText = 'left:' + a.x + 'px;top:' + (a.y - 0.5) + 'px;width:' + (b.x - a.x) + 'px;height:1px;right:auto;bottom:auto'; }
      else { rail.style.cssText = 'left:' + (a.x - 0.5) + 'px;top:' + a.y + 'px;height:' + (b.y - a.y) + 'px;width:1px;right:auto;bottom:auto'; }
      paintJourney(pJ);
    }
    function paintJourney(p) {
      if (!pts.length) return;
      var k = sstep(0.04, 0.9, p), n = pts.length - 1, f = k * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
      var x = lerp(pts[i].x, pts[i + 1].x, u), y = lerp(pts[i].y, pts[i + 1].y, u);
      digest.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      digest.style.opacity = p > 0.015 ? '1' : '0';
      fill.style.transform = desk ? 'scaleX(' + k.toFixed(4) + ')' : 'scaleY(' + k.toFixed(4) + ')';
      sts.forEach(function (s, j) { s.toggleAttribute('data-wait', !(f >= j - 0.02 && p > 0.015)); s.classList.toggle('lit', f >= j - 0.02 && p > 0.015); });
      ticks.forEach(function (tk, j) { tk.style.color = p > 0.9 + j * 0.025 ? 'var(--mint)' : ''; });
    }
    ST.create({
      trigger: journey,
      start: desk && tall ? 'top top' : 'top 62%',
      end: desk && tall ? function () { return '+=' + Math.round(innerHeight * 1.8); } : 'bottom 70%',
      pin: desk && tall, scrub: scrub, anticipatePin: desk && tall ? 1 : 0, invalidateOnRefresh: true,
      onUpdate: function (s) { pJ = s.progress; paintJourney(pJ); },
      onToggle: function (s) { if (desk && tall) { inPin = s.isActive; navUpdate(); } }
    });
    ST.addEventListener('refresh', measureTrack);

    /* ── scene 5: prod sequence, once ── */
    var envs = $('[data-envs]'), typed = $('[data-type]', envs), ok = $('.t-ok', envs);
    var chipA = $('[data-chip]', envs), chipB = $('[data-chip-target]', envs);
    typed.textContent = ''; gsap.set([ok, chipB], { autoAlpha: 0 });
    ST.create({
      trigger: envs, start: 'top 62%', once: true,
      onEnter: function () {
        var word = 'prod', tl = gsap.timeline({ delay: 0.5 });
        word.split('').forEach(function (ch, i) { tl.call(function () { typed.textContent = word.slice(0, i + 1); }, null, 0.12 * i); });
        tl.add(function () {
          var a = chipA.getBoundingClientRect(), b = chipB.getBoundingClientRect();
          var fly = chipA.cloneNode(true); fly.setAttribute('aria-hidden', 'true');
          fly.style.cssText = 'position:fixed;left:' + a.left + 'px;top:' + a.top + 'px;margin:0;z-index:30;pointer-events:none';
          doc.body.appendChild(fly);
          gsap.to(fly, { x: b.left - a.left, y: b.top - a.top, duration: 0.9, ease: 'power3.inOut', onComplete: function () { fly.remove(); gsap.set(chipB, { autoAlpha: 1 }); } });
        }, 0.62);
        tl.to(ok, { autoAlpha: 1, duration: 0.5, ease: 'expo.out' }, 1.55);
      }
    });

    /* ── the orb: one canvas, its state a pure function of scroll ── */
    startOrb(gsap, ST, function () { return { pF: pF, pJ: pJ }; }, desk);

    onLang.push(function () { ST.refresh(); });
    var lazyT = 0;
    $$('img[loading="lazy"]').forEach(function (img) { img.addEventListener('load', function () { clearTimeout(lazyT); lazyT = setTimeout(function () { ST.refresh(); }, 150); }, { once: true }); });
    ST.sort(); ST.refresh();
  }

  /* ───────── orb renderer ───────── */
  function startOrb(gsap, ST, prog, desk) {
    var cv = $('.orb-canvas'), c = cv.getContext('2d');
    if (!c) return;
    var A = {}; $$('[data-anchor]').forEach(function (el) { A[el.getAttribute('data-anchor')] = el; });
    var S = { fever: $('.fever'), breathe: $('.breathe'), journey: $('.journey'), finale: $('.install') };
    var W = 0, H = 0, DPR = 1;
    function size() {
      DPR = Math.min(devicePixelRatio || 1, desk ? 1.5 : 1); W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    }
    size(); addEventListener('resize', size);

    var MINT = { core: [255, 250, 240], inn: [159, 247, 220], body: [63, 201, 162], rim: [13, 58, 53], glow: [98, 241, 198], ring: [201, 251, 233] };
    var EMBER = { core: [255, 241, 220], inn: [255, 176, 138], body: [255, 90, 58], rim: [75, 22, 16], glow: [255, 107, 61], ring: [255, 200, 180] };
    var EDGE = [8, 16, 25];
    var mixc = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
    var rgba = function (col, a) { return 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + a + ')'; };
    var pal = function (m) { var o = {}; for (var k in MINT) o[k] = mixc(EMBER[k], MINT[k], m); return o; };

    var ptr = { x: 0, y: 0, on: false };
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; } }, { passive: true });
    var gaze = { x: 0, y: 0 };
    var ripples = [], lastMood = 1, live = false, queue = [];
    for (var qi = 0; qi < 20; qi++) queue.push({ a: (Math.random() - 0.5) * 0.9, s: Math.random() });

    function rectState(el, extra) {
      var r = el.getBoundingClientRect(), o = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2, mood: 1, alpha: 1, heat: 0, ex: 0 };
      for (var k in extra) o[k] = extra[k];
      return o;
    }
    function arrive(sec) { var top = sec.getBoundingClientRect().top; return clamp(1 - top / H, 0, 1); }
    function mixState(a, b, k, kr) {
      if (kr == null) kr = k;
      if (k <= 0 && kr <= 0) return a; if (k >= 1 && kr >= 1 && a.alpha > 0.02) return b;
      var jump = a.alpha < 0.02;
      return {
        x: jump ? b.x : lerp(a.x, b.x, k), y: jump ? b.y : lerp(a.y, b.y, k), r: jump ? b.r : lerp(a.r, b.r, kr),
        mood: lerp(a.mood, b.mood, k), alpha: jump ? b.alpha * k : lerp(a.alpha, b.alpha, k), heat: lerp(a.heat, b.heat, k), ex: lerp(a.ex, b.ex, k)
      };
    }

    function blob(x, y, r, ts, wob) {
      var N = 72; c.beginPath();
      for (var i = 0; i <= N; i++) {
        var a = i / N * Math.PI * 2;
        var m = 1 + wob * (0.008 * Math.sin(3 * a + ts * 0.9) + 0.005 * Math.sin(5 * a - ts * 1.3) + 0.004 * Math.sin(2 * a + ts * 0.6));
        var px = x + Math.cos(a) * r * m, py = y + Math.sin(a) * r * m;
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath();
    }

    function frame() {
      var now = performance.now(), ts = now / 1000, p = prog();
      /* read */
      var aF = arrive(S.fever), aB = arrive(S.breathe), aJ = arrive(S.journey), aE = arrive(S.finale);
      var bTop = S.breathe.getBoundingClientRect(), pB = clamp((H - bTop.top) / (H + bTop.height), 0, 1);
      var heat = sstep(0.03, 0.3, p.pF);
      var moodB = sstep(0.18, 0.5, pB);
      var st = rectState(A.hero, {});
      st = mixState(st, rectState(A.fever, { mood: 1 - heat, heat: heat }), sstep(0, 1, aF));
      st = mixState(st, rectState(A.breathe, { mood: moodB, ex: Math.sin(Math.PI * sstep(0.18, 0.62, pB)) }), sstep(0, 1, aB));
      var nodeState = rectState(A.journey, { mood: 1, alpha: 1 - sstep(0, desk ? 0.03 : 0.06, p.pJ) });
      nodeState.r = 8;
      st = mixState(st, nodeState, sstep(0.12, 1, aJ), sstep(0, 0.42, aJ));
      st = mixState(st, rectState(A.finale, { mood: 1, alpha: 1 }), sstep(0.15, 0.85, aE) * (p.pJ > 0.5 ? 1 : 0));

      /* write */
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, W, H);
      if (st.alpha < 0.01 && !ripples.length) return;
      if (lastMood < 0.5 && st.mood >= 0.5 && aB > 0.3) ripples.push({ x: st.x, y: st.y, r: st.r, t0: now });
      lastMood = st.mood;

      var P = pal(st.mood), heatN = st.heat * (1 - st.mood);
      var breath = 1 + (0.022 + 0.02 * heatN) * Math.sin(ts * Math.PI * 2 / (2.6 + 1.6 * st.mood));
      var r = st.r * breath * (1 + 0.12 * st.ex);
      var jx = heatN > 0.05 ? (Math.random() - 0.5) * 2.2 * heatN : 0, jy = heatN > 0.05 ? (Math.random() - 0.5) * 2.2 * heatN : 0;
      var x = st.x + jx, y = st.y + jy;
      if (y + r * 3 < 0 || y - r * 3 > H) return;
      c.globalAlpha = st.alpha;

      /* halo */
      var g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.8);
      g.addColorStop(0, rgba(P.glow, 0.2)); g.addColorStop(0.35, rgba(P.glow, 0.07)); g.addColorStop(1, rgba(P.glow, 0));
      c.fillStyle = g; c.fillRect(x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);

      /* fever extras: the queue, the clock, the heat shimmer */
      var wF = sstep(0, 1, aF) * (1 - sstep(0, 0.6, aB)) * st.alpha;
      if (wF > 0.01) {
        var nq = 20 * sstep(0.3, 0.62, p.pF), qr = r * 1.36, rot = ts * 0.12;
        for (var i = 0; i < 20; i++) {
          var on = clamp(nq - i, 0, 1); if (on <= 0) break;
          var qa = -Math.PI / 2 + rot + i / 20 * Math.PI * 2, wob2 = 1 + Math.sin(ts * 1.6 + i) * 0.012;
          c.beginPath(); c.arc(x + Math.cos(qa) * qr * wob2, y + Math.sin(qa) * qr * wob2, Math.max(2.2, r * 0.018), 0, Math.PI * 2);
          c.fillStyle = rgba(P.glow, 0.85 * wF * on); c.fill();
        }
        var arc = sstep(0.02, 0.85, p.pF), rr = r * 1.2;
        c.lineWidth = 1; c.strokeStyle = rgba(P.glow, 0.16 * wF); c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.stroke();
        if (arc > 0) {
          c.lineWidth = 1.6; c.strokeStyle = rgba(P.glow, 0.75 * wF);
          c.beginPath(); c.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + arc * Math.PI * 2); c.stroke();
          var ang = -Math.PI / 2 + arc * Math.PI * 2;
          c.beginPath(); c.arc(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, 2.6, 0, Math.PI * 2); c.fillStyle = rgba(P.glow, wF); c.fill();
        }
        var sh = sstep(0.62, 0.8, p.pF) * wF;
        if (sh > 0.01) {
          for (var j = 0; j < 5; j++) {
            var lx = x + (j - 2) * r * 0.28, top = y - r * 1.55, bot = y - r * 1.02;
            c.beginPath();
            for (var yy = bot; yy >= top; yy -= 6) { var k2 = (bot - yy) / (bot - top), wx = lx + Math.sin(yy * 0.07 + ts * 3.8 + j) * (3 + k2 * 5); if (yy === bot) c.moveTo(wx, yy); else c.lineTo(wx, yy); }
            c.lineWidth = 1; c.strokeStyle = rgba(P.glow, 0.3 * sh); c.stroke();
          }
        }
      }

      /* body */
      var gx = 0, gy = 0;
      if (ptr.on && st.mood > 0.6) { var dx = ptr.x - x, dy = ptr.y - y, d = Math.hypot(dx, dy) || 1, kk = Math.min(1, d / (W * 0.4)); gx = dx / d * kk * r * 0.12; gy = dy / d * kk * r * 0.12; }
      gaze.x += (gx - gaze.x) * 0.08; gaze.y += (gy - gaze.y) * 0.08;
      var hx = x - r * 0.24 + gaze.x, hy = y - r * 0.32 + gaze.y;
      blob(x, y, r, ts, r > 20 ? 1 + 0.7 * heatN : 0);
      var bg = c.createRadialGradient(hx, hy, 0, hx, hy, r * 1.81);
      bg.addColorStop(0, rgba(P.core, 1)); bg.addColorStop(0.12, rgba(P.inn, 1)); bg.addColorStop(0.44, rgba(P.body, 1));
      bg.addColorStop(0.84, rgba(P.rim, 1)); bg.addColorStop(1, rgba(EDGE, 1));
      c.fillStyle = bg; c.fill();
      c.lineWidth = 1; c.strokeStyle = rgba(P.ring, 0.3); c.stroke();

      /* the satellite: the digest beside the calm orb, as in the mark */
      var sat = sstep(0.75, 1, st.mood) * (1 - wF) * sstep(30, 60, r) * st.alpha;
      if (sat > 0.01) {
        var sa = -Math.PI / 4 - 0.5 + Math.sin(ts * 0.35) * 0.18, sr = r * 1.32, sx = x + Math.cos(sa) * sr, sy = y + Math.sin(sa) * sr, ss = Math.max(3.5, r * 0.04);
        var sg = c.createRadialGradient(sx, sy, 0, sx, sy, ss * 4);
        sg.addColorStop(0, rgba(MINT.glow, 0.5 * sat)); sg.addColorStop(1, rgba(MINT.glow, 0));
        c.fillStyle = sg; c.fillRect(sx - ss * 4, sy - ss * 4, ss * 8, ss * 8);
        c.beginPath(); c.arc(sx, sy, ss, 0, Math.PI * 2); c.fillStyle = rgba(MINT.glow, sat); c.fill();
      }

      /* ripples */
      var keep = [];
      for (var q = 0; q < ripples.length; q++) {
        var rp = ripples[q], k3 = (now - rp.t0) / 1600; if (k3 >= 1) continue; keep.push(rp);
        var e3 = 1 - Math.pow(1 - k3, 3);
        c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r * (1.05 + e3 * 1.1), 0, Math.PI * 2);
        c.lineWidth = 1.2; c.strokeStyle = rgba(MINT.glow, (1 - k3) * 0.55); c.stroke();
      }
      ripples = keep; c.globalAlpha = 1;
      if (!live) { live = true; root.classList.add('orb-live'); }
    }
    gsap.ticker.add(frame);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) gsap.ticker.remove(frame); else gsap.ticker.add(frame); });
  }
})();
