/* 76 Fence lead tools: click/lead tracking, in-article estimate box, desktop exit popup, optional mobile call bar.
   Configure with window.LEAD76 = {...} before this script loads. */
(function () {
  var C = window.LEAD76;
  if (!C || window.__lead76) return;
  window.__lead76 = true;

  var path = location.pathname;
  var isContact = /^\/contact\/?$/.test(path);

  /* ---------- analytics ---------- */
  function track(name, params) {
    params = params || {};
    params.page_path = path;
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
      else (window.dataLayer = window.dataLayer || []).push({ event: name, params: params });
    } catch (e) {}
  }
  var LOCS = [
    ['.l76-pop', 'exit_popup'],
    ['.l76-inline', 'in_article'],
    ['.fx-dock, .lc-dock, .mobile-bar76, .l76-dock', 'mobile_bar'],
    ['.fx-cta, .lc-cta, .cta-band76, .l76-cta', 'cta_band'],
    ['nav, [class*="nav"], [class*="menu"]', 'nav'],
    ['header, [class*="topbar"]', 'header'],
    ['footer', 'footer'],
    ['form', 'form']
  ];
  function where(el) {
    for (var i = 0; i < LOCS.length; i++) if (el.closest(LOCS[i][0])) return LOCS[i][1];
    return 'page_body';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) {
      track('phone_call_click', { link_location: where(a), link_text: (a.textContent || '').trim().slice(0, 60) });
    } else if (/getjobber\.com|\/contact\/?($|[?#])/i.test(href)) {
      track('estimate_click', { link_location: where(a), link_text: (a.textContent || '').trim().slice(0, 60) });
    } else if (/^mailto:/i.test(href)) {
      track('email_click', { link_location: where(a) });
    }
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.classList.contains('l76-form')) return;
    var act = f.getAttribute('action') || '';
    var isLead = /formspree|contact/i.test(act) || f.classList.contains('contact-form') || f.querySelector('input[type=tel]');
    if (isLead && !/search/i.test(act + ' ' + f.className)) {
      track('generate_lead', { form_location: where(f) === 'form' ? (isContact ? 'contact_page' : 'page_form') : where(f) });
      store('l76_lead', Date.now());
    }
  }, true);

  /* ---------- helpers ---------- */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css(text) { var s = document.createElement('style'); s.textContent = text; document.head.appendChild(s); }

  var P = C.primary, PT = C.primaryText || '#fff', D = C.dark, L = C.light || '#f4f4f1';
  css(
    '.l76-inline{margin:2em 0;padding:22px 24px;background:' + L + ';border-left:5px solid ' + P + ';border-radius:10px}' +
    '.l76-inline .l76-h{margin:0 0 6px;font-size:1.25rem;line-height:1.25;color:' + D + '}' +
    '.l76-inline p{margin:0 0 14px}' +
    '.l76-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.l76-btn,.l76-btn:visited{display:inline-block;background:' + P + ';color:' + PT + ';font-weight:700;padding:12px 20px;border-radius:8px;text-decoration:none;border:0;cursor:pointer;font:inherit;font-weight:700;line-height:1.2}' +
    '.l76-btn:hover{filter:brightness(.93);color:' + PT + ';text-decoration:none}' +
    '.l76-link,.l76-link:visited{color:' + D + ';font-weight:700;text-decoration:underline}' +
    '.l76-pop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,16,24,.62);padding:20px}' +
    '.l76-card{position:relative;width:100%;max-width:460px;background:#fff;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden;color:#1d1d1b}' +
    '.l76-top{background:' + D + ';color:#fff;padding:22px 26px 18px}' +
    '.l76-top .l76-h{margin:0 0 6px;font-size:1.45rem;line-height:1.2;color:#fff}' +
    '.l76-top p{margin:0;opacity:.92;font-size:.98rem}' +
    '.l76-body{padding:20px 26px 22px}' +
    '.l76-body label{display:block;font-size:.85rem;font-weight:600;margin:0 0 12px}' +
    '.l76-body input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:11px 12px;border:1px solid #c9c9c2;border-radius:7px;font:inherit;font-size:1rem}' +
    '.l76-body .l76-btn{width:100%;margin-top:4px;padding:14px}' +
    '.l76-alt{margin:12px 0 0;text-align:center;font-size:.92rem}' +
    '.l76-x{position:absolute;top:8px;right:10px;width:36px;height:36px;border:0;background:transparent;color:#fff;font-size:26px;line-height:1;cursor:pointer}' +
    '.l76-hp{position:absolute;left:-9999px}' +
    '.l76-dock{display:none}' +
    '@media (max-width:760px){.l76-dock{display:grid;grid-template-columns:1fr 1fr;gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:70;background:' + D + ';padding:8px 10px calc(8px + env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(0,0,0,.2)}' +
    '.l76-dock a{display:block;text-align:center;padding:12px 6px;border-radius:8px;font-weight:700;text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.35)}' +
    '.l76-dock a.l76-dock-book{background:' + P + ';color:' + PT + ';border-color:' + P + '}body{padding-bottom:68px}}'
  );

  /* ---------- mobile call bar (only where the site has none) ---------- */
  if (C.dock) {
    var dk = document.createElement('div');
    dk.className = 'l76-dock';
    dk.setAttribute('aria-label', 'Call or book an estimate');
    dk.innerHTML = '<a class="l76-dock-call" href="tel:' + esc(C.tel) + '">Call ' + esc(C.phoneShort || 'Now') + '</a>' +
      '<a class="l76-dock-book" href="' + esc(C.book) + '">Free Estimate</a>';
    document.body.appendChild(dk);
  }

  /* ---------- in-article estimate box ---------- */
  var art = C.articleSel && document.querySelector(C.articleSel);
  if (art && !isContact) {
    var hs = [].filter.call(art.querySelectorAll('h2'), function (h) { return !h.closest('details, .l76-inline, aside'); });
    var anchor = hs.length >= 3 ? hs[2] : (hs.length === 2 ? hs[1] : null);
    if (anchor) {
      var box = document.createElement('aside');
      box.className = 'l76-inline';
      box.setAttribute('aria-label', 'Free estimate');
      box.innerHTML = '<p class="l76-h"><strong>' + esc(C.inlineHeading || ('Planning a fence in ' + C.town + '?')) + '</strong></p>' +
        '<p>' + esc(C.inlineText) + '</p>' +
        '<div class="l76-row"><a class="l76-btn" href="' + esc(C.book) + '">Book a Free Estimate</a>' +
        '<a class="l76-link" href="tel:' + esc(C.tel) + '">or call ' + esc(C.phone) + '</a></div>';
      anchor.parentNode.insertBefore(box, anchor);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { track('inline_cta_view', {}); io.disconnect(); }
        }, { threshold: 0.5 });
        io.observe(box);
      }
    }
  }

  /* ---------- desktop exit-intent popup ---------- */
  var DAY = 864e5;
  var desktop = window.matchMedia && window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
  var seen = +store('l76_pop') || 0, lead = +store('l76_lead') || 0;
  if (!desktop || isContact || !C.form || Date.now() - seen < 21 * DAY || Date.now() - lead < 180 * DAY) return;

  var armed = false, shown = false;
  setTimeout(function () { armed = true; }, 10000);
  document.addEventListener('mouseout', function (e) {
    if (!armed || shown || e.relatedTarget || e.clientY > 8) return;
    shown = true;
    openPop();
  });

  function openPop() {
    store('l76_pop', Date.now());
    var last = document.activeElement;
    var pop = document.createElement('div');
    pop.className = 'l76-pop';
    pop.innerHTML =
      '<div class="l76-card" role="dialog" aria-modal="true" aria-labelledby="l76-title">' +
      '<button type="button" class="l76-x" aria-label="Close">&times;</button>' +
      '<div class="l76-top"><p class="l76-h" id="l76-title"><strong>Before you go: want a free fence estimate?</strong></p>' +
      '<p>' + esc(C.popText) + '</p></div>' +
      '<form class="l76-body l76-form" action="' + esc(C.form) + '" method="POST">' +
      '<input type="hidden" name="_subject" value="' + esc(C.subject) + '">' +
      '<input type="hidden" name="location" value="' + esc(C.town) + '">' +
      '<input type="hidden" name="source" value="Exit popup">' +
      '<input type="hidden" name="page" value="' + esc(location.href.split('#')[0]) + '">' +
      '<input class="l76-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label>Name<input type="text" name="name" autocomplete="name" required></label>' +
      '<label>Phone<input type="tel" name="phone" autocomplete="tel" required></label>' +
      '<label>Address or ZIP<input type="text" name="address" autocomplete="street-address"></label>' +
      '<button class="l76-btn" type="submit">Get My Free Estimate</button>' +
      '<p class="l76-alt">Prefer to talk? <a class="l76-link" href="tel:' + esc(C.tel) + '">Call ' + esc(C.phone) + '</a></p>' +
      '</form></div>';
    document.body.appendChild(pop);
    track('popup_view', { popup: 'exit_intent' });
    var form = pop.querySelector('form');
    form.querySelector('input[name=name]').focus();

    function close(how) {
      if (!pop.parentNode) return;
      pop.parentNode.removeChild(pop);
      document.removeEventListener('keydown', onKey);
      if (how) track('popup_close', { popup: 'exit_intent', method: how });
      if (last && last.focus) last.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close('escape');
      if (e.key === 'Tab') {
        var f = pop.querySelectorAll('button, input:not([type=hidden]):not(.l76-hp), a[href]');
        var first = f[0], end = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
        else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    pop.querySelector('.l76-x').addEventListener('click', function () { close('button'); });
    pop.addEventListener('click', function (e) { if (e.target === pop) close('backdrop'); });

    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return; // plain POST fallback
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending…';
      var data = new FormData(form);
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('status ' + r.status);
          track('generate_lead', { form_location: 'exit_popup' });
          store('l76_lead', Date.now());
          var name = String(data.get('name') || '').split(' ')[0];
          form.innerHTML = '<p class="l76-h" style="font-size:1.2rem;margin:4px 0 8px"><strong>Thanks' + (name ? ', ' + esc(name) : '') + '. We got it.</strong></p>' +
            '<p style="margin:0 0 14px">We\'ll call you to set up a time to walk your property. Need us sooner? Call <a class="l76-link" href="tel:' + esc(C.tel) + '">' + esc(C.phone) + '</a>.</p>' +
            '<button type="button" class="l76-btn">Close</button>';
          form.querySelector('button').addEventListener('click', function () { close(null); });
        })
        .catch(function () {
          // If the quick send fails (spam check, network), submit the normal way so the lead isn't lost.
          track('generate_lead', { form_location: 'exit_popup', method: 'fallback_post' });
          store('l76_lead', Date.now());
          HTMLFormElement.prototype.submit.call(form);
        });
    });
  }
})();
