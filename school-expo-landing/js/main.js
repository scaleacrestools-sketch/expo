(function () {
  'use strict';
  var CFG = window.EXPO_CONFIG || {};
  var WA = '+91 96502 47210';
  var FAIL_MSG = 'Something went wrong. Please call or WhatsApp ' + WA + '.';
  var CONSENT_MSG = 'Please confirm you have read and agree to the Privacy Policy and Terms & Conditions.';

  /* ---------- Tracking (only loads when an ID is set) ---------- */
  if (CFG.GA4_ID) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CFG.GA4_ID);
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CFG.GA4_ID);
  }
  if (CFG.META_PIXEL_ID) {
    /* Standard Meta Pixel loader */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', CFG.META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  function trackLead(type) {
    if (window.fbq) window.fbq('track', 'Lead', { content_name: type });
    if (window.gtag && CFG.GA4_ID) window.gtag('event', 'generate_lead', { lead_type: type });
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  function closeNav() { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeNav(); toggle.focus(); } });

  /* ---------- Hero slider (cross-fade every 6 s) ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dots button'));
  var current = 0, sliderTimer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loadSlide(s) {
    if (!s.hasAttribute('data-lazy')) return;
    s.querySelectorAll('[data-srcset]').forEach(function (el) { el.srcset = el.getAttribute('data-srcset'); el.removeAttribute('data-srcset'); });
    s.querySelectorAll('[data-src]').forEach(function (el) { el.src = el.getAttribute('data-src'); el.removeAttribute('data-src'); });
    s.removeAttribute('data-lazy');
  }
  function showSlide(i) {
    current = (i + slides.length) % slides.length;
    loadSlide(slides[current]);
    loadSlide(slides[(current + 1) % slides.length]);
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === current); });
    dots.forEach(function (d, k) { d.setAttribute('aria-pressed', k === current ? 'true' : 'false'); });
  }
  function startSlider() { if (!reduceMotion && slides.length > 1) sliderTimer = setInterval(function () { showSlide(current + 1); }, 6000); }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { clearInterval(sliderTimer); showSlide(k); startSlider(); }); });
  if (slides.length) {
    window.addEventListener('load', function () { loadSlide(slides[1]); }); // preload the next slide after the page has loaded
    startSlider();
  }

  /* ---------- Active nav link while scrolling ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav li a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var a = byId[en.target.id]; a.classList.add('is-active'); a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---------- Countdown ---------- */
  var cd = document.getElementById('countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var units = {};
    cd.querySelectorAll('[data-unit]').forEach(function (el) { units[el.getAttribute('data-unit')] = el; });
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var s = Math.floor(diff / 1000);
      units.d.textContent = Math.floor(s / 86400);
      units.h.textContent = pad(Math.floor(s % 86400 / 3600));
      units.m.textContent = pad(Math.floor(s % 3600 / 60));
      units.s.textContent = pad(s % 60);
      if (diff === 0) { cd.parentNode.querySelector('.countdown-label').textContent = 'The expo is on — 30–31 January 2027'; clearInterval(timer); }
    };
    var timer = setInterval(tick, 1000); tick();
  }

  /* ---------- Stall index (floor plan) ---------- */
  var PREMIUM = [7, 17, 18, 21, 22, 25, 26, 29, 30, 33, 34, 35, 36, 43, 44, 45];
  var idx = document.getElementById('stall-index');
  if (idx) {
    var html = '';
    for (var i = 1; i <= 50; i++) {
      var p = PREMIUM.indexOf(i) > -1;
      html += '<li class="' + (p ? 'premium' : 'basic') + '"><span class="sr-only">Stall </span>' + i + '<span class="sr-only">: ' + (p ? 'Premium' : 'Basic') + '</span></li>';
    }
    idx.innerHTML = html;
  }

  /* ---------- Package buttons pre-select stall option ---------- */
  document.querySelectorAll('[data-stall]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('input[name="stall_option"][value="' + a.getAttribute('data-stall') + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });

  /* ---------- Copy buttons ---------- */
  var copyStatus = document.querySelector('.copy-status');
  document.querySelectorAll('.copy-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = document.getElementById(b.getAttribute('data-copy')).textContent.trim();
      var done = function () {
        var old = b.textContent; b.textContent = 'Copied'; b.classList.add('ok');
        if (copyStatus) copyStatus.textContent = 'Copied ' + text;
        setTimeout(function () { b.textContent = old; b.classList.remove('ok'); }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text) && done(); });
      } else if (fallbackCopy(text)) { done(); }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }

  /* ---------- Programme tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n); n.focus(); }
    });
  });

  /* ---------- Modals ---------- */
  var lastFocus = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-modal]');
    if (!a) return;
    var d = document.getElementById('modal-' + a.getAttribute('data-modal'));
    if (!d || typeof d.showModal !== 'function') return; // fall back to normal link
    e.preventDefault();
    lastFocus = a;
    d.showModal();
  });
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('close', function () { if (lastFocus) { lastFocus.focus(); lastFocus = null; } });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); // click on backdrop
  });

  /* ---------- Gallery filter + lightbox ---------- */
  var filters = document.querySelectorAll('.filter');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      filters.forEach(function (x) { var on = x === f; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      document.querySelectorAll('#gallery > li').forEach(function (li) { li.hidden = !(cat === 'all' || li.getAttribute('data-cat') === cat); });
    });
  });
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-cap');
  document.querySelectorAll('.g-item').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = b.querySelector('img');
      lbImg.src = b.getAttribute('data-full');
      lbImg.alt = img.alt;
      lbCap.textContent = b.querySelector('.g-cap').textContent + ' — ' + img.alt;
      lastFocus = b;
      if (typeof lb.showModal === 'function') lb.showModal(); else window.open(lbImg.src, '_blank');
    });
  });

  /* ---------- Stats count-up ---------- */
  var stats = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, end = +el.getAttribute('data-count'), t0 = null;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / 1200);
          el.textContent = Math.round(end * p);
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    stats.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = Math.max(2026, new Date().getFullYear());

  /* ---------- UTM capture ---------- */
  var params = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
    var v = params.get(k);
    try { if (v) sessionStorage.setItem(k, v); else v = sessionStorage.getItem(k); } catch (e) { /* storage blocked */ }
    if (v) document.querySelectorAll('input[name="' + k + '"]').forEach(function (i) { i.value = v.slice(0, 200); });
  });

  /* ---------- Form validation + submit ---------- */
  function normaliseMobile(v) {
    var d = String(v).replace(/[\s\-().]/g, '');
    if (d.indexOf('+91') === 0) d = d.slice(3);
    else if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  var RULES = {
    name: function (v) {
      v = v.trim();
      if (!v) return 'Please enter your name.';
      if (!/^[A-Za-z\u00C0-\u024F\u0900-\u097F][A-Za-z\u00C0-\u024F\u0900-\u097F .']*$/.test(v) || v.replace(/[^A-Za-z\u00C0-\u024F\u0900-\u097F]/g, '').length < 2) return 'Please enter a name using letters only (at least 2 letters).';
      return '';
    },
    mobile: function (v) {
      if (!v.trim()) return 'Please enter your mobile number.';
      return /^[6-9]\d{9}$/.test(normaliseMobile(v)) ? '' : 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
    },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Please enter your email.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.';
    },
    text: function (v) { return v.trim().length >= 2 ? '' : 'Please fill this in.'; },
    select: function (v) { return v ? '' : 'Please choose an option.'; }
  };

  function setError(field, errEl, msg) {
    if (errEl) errEl.textContent = msg;
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function checkField(input) {
    var type = input.getAttribute('data-validate');
    var errEl = document.getElementById(input.getAttribute('aria-describedby'));
    var msg = '';
    if (type === 'consent') msg = input.checked ? '' : CONSENT_MSG;
    else if (type === 'radio') {
      var form = input.form, chosen = form.querySelector('input[name="' + input.name + '"]:checked');
      errEl = document.getElementById(input.closest('fieldset').getAttribute('aria-describedby'));
      msg = chosen ? '' : 'Please choose a stall option.';
    } else msg = RULES[type](input.value);
    setError(input, errEl, msg);
    return !msg;
  }

  var pointerIsDown = false;
  document.addEventListener('pointerdown', function () { pointerIsDown = true; }, true);
  document.addEventListener('pointerup', function () { pointerIsDown = false; }, true);
  document.addEventListener('pointercancel', function () { pointerIsDown = false; }, true);

  document.querySelectorAll('form.lead-form').forEach(function (form) {
    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');
    var consent = form.querySelector('[data-validate="consent"]');
    var sending = false;

    var syncBtn = function () { btn.setAttribute('aria-disabled', consent.checked && !sending ? 'false' : 'true'); };
    consent.addEventListener('change', function () { syncBtn(); if (consent.checked) checkField(consent); });
    syncBtn();

    form.querySelectorAll('[data-validate]').forEach(function (inp) {
      if (inp.type === 'radio' || inp.type === 'checkbox') return;
      // Validate on blur, but wait until the mouse/finger is released: showing an error
      // moves the fields below it, and doing that mid-click would make the click miss.
      inp.addEventListener('blur', function () {
        if (!inp.value) return;
        if (pointerIsDown) document.addEventListener('pointerup', function () { setTimeout(function () { checkField(inp); }, 0); }, { once: true });
        else checkField(inp);
      });
      inp.addEventListener('input', function () { if (inp.getAttribute('aria-invalid') === 'true') checkField(inp); });
    });
    form.querySelectorAll('input[type="radio"]').forEach(function (r) {
      r.addEventListener('change', function () { var f = form.querySelector('[data-validate="radio"]'); if (f) checkField(f); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      status.className = 'form-status'; status.textContent = '';
      var firstBad = null;
      form.querySelectorAll('[data-validate]').forEach(function (inp) {
        if (!checkField(inp) && !firstBad) firstBad = inp;
      });
      if (firstBad) { firstBad.focus(); return; }

      // Honeypot: bots fill it. Pretend nothing happened (no fake success shown to people).
      var hp = form.querySelector('input[name="bot-field"]');
      if (hp && hp.value) return;

      var mob = form.querySelector('[data-validate="mobile"]');
      if (mob) mob.value = normaliseMobile(mob.value);

      var data = new URLSearchParams(new FormData(form)).toString();
      sending = true; btn.disabled = true; syncBtn();
      var oldLabel = btn.textContent; btn.textContent = 'Sending…';

      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          // Netlify returns 200 for a real stored submission. Anything else is a failure.
          status.className = 'form-status ok';
          status.textContent = form.getAttribute('data-success');
          trackLead(form.getAttribute('data-lead-type'));
          if (CFG.SHEET_WEBHOOK_URL) {
            fetch(CFG.SHEET_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data }).catch(function () {});
          }
          form.reset();
          form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
        })
        .catch(function () {
          status.className = 'form-status err';
          status.innerHTML = 'Something went wrong. Please call or <a href="https://wa.me/919650247210">WhatsApp ' + WA + '</a>.';
          status.setAttribute('data-msg', FAIL_MSG);
        })
        .then(function () {
          sending = false; btn.disabled = false; btn.textContent = oldLabel; syncBtn();
          status.focus && status.setAttribute('tabindex', '-1'); status.focus();
        });
    });
  });
})();
