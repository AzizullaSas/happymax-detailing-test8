/* HappyMax Auto Detailing — design preview interactions.
   One script for all three layouts: every block is optional and is wired
   only if its markup is on the page. */
(() => {
  'use strict';

  const TZ = 'Pacific/Honolulu';

  // DESIGN PREVIEW: the booking form checks the fields and shows the
  // confirmation screen, but sends nothing — no request reaches the team,
  // the CRM or Google Ads from these pages.
  const DEMO = true;

  // Same price table as the live site (filled in by the build script).
  const SERVICES = {
    "express": {
      "name": "Standard Express Car Wash",
      "price": 150
    },
    "full": {
      "name": "Full Interior & Exterior Detailing",
      "price": {
        "sedan": 300,
        "suv": 420,
        "truck": 420
      }
    },
    "interior": {
      "name": "Interior Deep Cleaning",
      "price": 249
    },
    "polish": {
      "name": "Paint Polishing",
      "price": 350
    },
    "ceramic": {
      "name": "Ceramic Coating · 1–3 yr",
      "price": 699
    },
    "ceramic5": {
      "name": "Ceramic Coating · 5 yr",
      "price": 900
    },
    "engine": {
      "name": "Engine Cleaning",
      "price": 75
    },
    "pet": {
      "name": "Pet Hair Removal",
      "price": 100
    },
    "refresh": {
      "name": "Interior Refresh",
      "price": 75
    },
    "headlight": {
      "name": "Headlight Restoration",
      "price": 100
    },
    "tint_carbon": {
      "name": "Tint · full car, carbon film",
      "price": 300
    },
    "tint_ceramic": {
      "name": "Tint · full car, ceramic film",
      "price": 400
    },
    "tint_ir": {
      "name": "Tint · full car, IR ceramic film",
      "price": 525
    },
    "tint_front": {
      "name": "Tint · front two windows",
      "price": 160
    },
    "tint_windshield": {
      "name": "Tint · windshield, clear film",
      "price": 190
    },
    "tint_strip": {
      "name": "Tint · windshield sun strip",
      "price": 69
    },
    "tint_sunroof": {
      "name": "Tint · sunroof",
      "price": 135
    },
    "tint_rear": {
      "name": "Tint · rear windows only",
      "price": null
    },
    "tint_truck": {
      "name": "Tint · pickup truck",
      "price": 450
    },
    "tint_removal": {
      "name": "Old tint removal",
      "price": 150
    },
    "boat_wash": {
      "name": "Boat · wash-down",
      "price": null,
      "boat": true
    },
    "boat_gelcoat": {
      "name": "Boat · gelcoat polish & wax",
      "price": null,
      "boat": true
    },
    "boat_interior": {
      "name": "Boat · interior & cabin cleaning",
      "price": null,
      "boat": true
    },
    "boat_teak": {
      "name": "Boat · teak, stainless & canvas",
      "price": null,
      "boat": true
    }
  };
  const SIZES = { sedan: 'Sedan / Coupe', suv: 'SUV / Crossover', truck: 'Truck / Van' };

  const priceOf = (id, size) => {
    const p = SERVICES[id] ? SERVICES[id].price : null;
    return p && typeof p === 'object' ? p[size] : p;
  };

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const money = (n) => '$' + n.toLocaleString('en-US');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setText = (sel, text) => $$(sel).forEach((el) => { el.textContent = text; });

  /* ---------- Honolulu date helpers ---------- */
  const hst = (() => {
    const o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach((p) => { o[p.type] = p.value; });
    return { y: +o.year, m: +o.month, d: +o.day };
  })();
  const addDays = (date, n) => new Date(date.getTime() + n * 864e5);
  const isoDay = (date) => date.toISOString().slice(0, 10);
  const fromIso = (s) => new Date(s + 'T12:00:00Z');
  const fmtDay = (date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const today = new Date(Date.UTC(hst.y, hst.m - 1, hst.d, 12));
  const tomorrow = addDays(today, 1);

  setText('#year', hst.y);

  /* ---------- Header, mobile dock ---------- */
  const header = $('#header');
  const dock = $('.dock');
  const hero = $('.hero');
  const book = $('#book');
  let bookVisible = false;

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (dock && hero) dock.classList.toggle('show', y > hero.offsetHeight * 0.6 && !bookVisible);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  if (book && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { bookVisible = en.isIntersecting; onScroll(); }, { threshold: 0.05 }).observe(book);
  }
  onScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = $('.nav-toggle');
  if (toggle) {
    const setNav = (open) => {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    $$('#nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  }

  /* ---------- Scroll spy ---------- */
  const navLinks = $$('#nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    reveals.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      const i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 60 + 'ms';
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Photos: tap to see bigger ---------- */
  const lightbox = $('#lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const lbImg = $('img', lightbox);
    $$('.g-open').forEach((btn) => btn.addEventListener('click', () => {
      const thumb = $('img', btn);
      lbImg.src = btn.dataset.full;
      lbImg.alt = thumb ? thumb.alt : '';
      lightbox.showModal();
    }));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
  }

  /* ---------- Before / after sliders ---------- */
  $$('[data-compare]').forEach((box) => {
    const range = $('input[type="range"]', box);
    if (!range) return;
    const paint = () => box.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', paint);
    paint();
  });
  // Buttons that load another before/after pair into a slider.
  $$('[data-compare-pick]').forEach((btn) => btn.addEventListener('click', () => {
    const box = $(btn.dataset.comparePick);
    if (!box) return;
    [['.compare-before', btn.dataset.before, btn.dataset.altBefore], ['.compare-after', btn.dataset.after, btn.dataset.altAfter]]
      .forEach(([sel, src, alt]) => {
        const el = $(sel, box);
        el.removeAttribute('srcset');
        el.src = src;
        el.alt = alt || '';
      });
    const range = $('input[type="range"]', box);
    range.value = 50;
    box.style.setProperty('--pos', '50%');
    $$(`[data-compare-pick="${btn.dataset.comparePick}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  }));

  /* ---------- Tabs (service groups) ---------- */
  const showTab = (group, name) => {
    $$('[data-tab]', group).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
    $$('[data-panel]', group).forEach((p) => { p.hidden = p.dataset.panel !== name; });
  };
  $$('[data-tabs]').forEach((group) => {
    $$('[data-tab]', group).forEach((t) => t.addEventListener('click', () => showTab(group, t.dataset.tab)));
  });
  const updateTabCounts = () => {
    $$('[data-tabs]').forEach((group) => {
      $$('[data-tab]', group).forEach((t) => {
        const panel = $(`[data-panel="${t.dataset.tab}"]`, group);
        const badge = $('.tab-count', t);
        if (!panel || !badge) return;
        const n = $$('input[name="services"]:checked', panel).length;
        badge.textContent = n ? String(n) : '';
      });
    });
  };

  /* ---------- Prices + estimate ---------- */
  const form = $('#bookForm');
  if (!form) return;
  const f = form.elements;
  const success = $('#bookSuccess');
  const svcField = $('#svcField');
  const formError = $('#formError');
  const submitBtn = $('#bookSubmit');
  const submitLabel = $('#bookSubmitLabel');
  const serviceBoxes = () => $$('input[name="services"]');
  const sizeRadios = () => $$('input[name="size"]');
  let size = 'sedan';

  const picked = () => serviceBoxes()
    .filter((c) => c.checked && SERVICES[c.value])
    .map((c) => ({ id: c.value, label: SERVICES[c.value].name, price: priceOf(c.value, size), boat: !!SERVICES[c.value].boat }));

  const vehicleLabel = (lines) => {
    const boats = lines.filter((l) => l.boat).length;
    if (!boats) return SIZES[size];
    return boats === lines.length ? 'Boat / yacht' : `${SIZES[size]} + boat`;
  };

  const lineItems = (lines) => lines.map((l) => {
    const li = document.createElement('li');
    const a = document.createElement('span');
    const b = document.createElement('span');
    a.textContent = l.label;
    b.textContent = l.price != null ? money(l.price) : 'Estimate';
    li.append(a, b);
    return li;
  });

  const updateSummary = () => {
    const lines = picked();
    const priced = lines.filter((l) => l.price != null);
    const total = priced.reduce((sum, l) => sum + l.price, 0);
    const hasQuote = priced.length < lines.length;
    const totalText = priced.length ? money(total) : lines.length ? 'Estimate' : '—';

    setText('[data-sum-plan]', !lines.length ? 'Pick your services' : lines.length === 1 ? lines[0].label : `${lines.length} services`);
    setText('[data-sum-size]', vehicleLabel(lines));
    $$('[data-sum-lines]').forEach((ul) => ul.replaceChildren(...lineItems(lines)));
    setText('[data-sum-label]', !lines.length ? 'Your estimate' : hasQuote && priced.length ? 'From · plus estimate' : 'From');
    setText('[data-total]', totalText);
    setText('[data-picked]', !lines.length ? 'No services picked yet' : lines.length === 1 ? '1 service · from' : `${lines.length} services · from`);
    $$('[data-empty]').forEach((el) => { el.hidden = lines.length > 0; });
    updateTabCounts();
    return { lines, total: priced.length ? total : null };
  };

  const paintPrices = () => {
    $$('[data-price]').forEach((el) => {
      const p = priceOf(el.dataset.price, el.dataset.size || size);
      if (p != null) el.textContent = p.toLocaleString('en-US');
    });
  };

  const setSize = (s) => {
    size = SIZES[s] ? s : 'sedan';
    sizeRadios().forEach((r) => { r.checked = r.value === size; });
    paintPrices();
    updateSummary();
  };
  sizeRadios().forEach((r) => r.addEventListener('change', () => setSize(r.value)));

  const clearSvcError = () => { if (svcField) svcField.classList.remove('invalid'); };
  serviceBoxes().forEach((c) => c.addEventListener('change', () => { clearSvcError(); updateSummary(); }));

  /* ---------- Step-by-step card (option 1) ---------- */
  const steps = $$('[data-step]', form);
  const nextBtn = $('[data-next]', form);
  const backBtn = $('[data-back]', form);
  let step = 1;
  const showStep = (n) => {
    if (!steps.length) return;
    step = Math.max(1, Math.min(steps.length, n));
    steps.forEach((el) => { el.hidden = +el.dataset.step !== step; });
    if (backBtn) backBtn.hidden = step === 1;
    if (nextBtn) nextBtn.hidden = step === steps.length;
    if (submitBtn) submitBtn.hidden = step !== steps.length;
    const fill = $('[data-progress]', form);
    if (fill) fill.style.width = (step / steps.length) * 100 + '%';
    setText('[data-progress-label]', `Step ${step} of ${steps.length}`);
  };
  const stepOf = (el) => { const s = el && el.closest('[data-step]'); return s ? +s.dataset.step : 0; };

  // "Book …" buttons tick the matching service and open its tab.
  $$('[data-pick]').forEach((btn) => btn.addEventListener('click', () => {
    const box = serviceBoxes().find((c) => c.value === btn.dataset.pick);
    if (!box) return;
    box.checked = true;
    const panel = box.closest('[data-panel]');
    if (panel) showTab(panel.closest('[data-tabs]'), panel.dataset.panel);
    if (steps.length) showStep(1);
    clearSvcError();
    updateSummary();
  }));

  /* ---------- Booking form ---------- */
  f.date.min = isoDay(tomorrow);
  f.date.value = isoDay(tomorrow);

  const digits = (v) => v.replace(/\D/g, '');
  const phone10 = (v) => { const d = digits(v); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };
  const validPhone = (v) => /^[2-9]\d{2}[2-9]\d{6}$/.test(phone10(v));
  const prettyPhone = (v) => phone10(v).replace(/^(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');

  f.phone.addEventListener('blur', () => { if (validPhone(f.phone.value)) f.phone.value = prettyPhone(f.phone.value); });

  const clearError = (e) => {
    const field = e.target.closest('.field');
    if (field) field.classList.remove('invalid');
    if (formError) formError.hidden = true;
  };
  form.addEventListener('input', clearError);
  form.addEventListener('change', clearError);

  const checksFor = () => [
    [f.name, /\p{L}.*\p{L}/u.test(f.name.value.trim())],
    [f.phone, validPhone(f.phone.value)],
    [f.date, !!f.date.value && f.date.value >= f.date.min],
    [f.area, !!f.area.value],
  ];
  const mark = (list) => list.forEach(([el, ok]) => el.closest('.field').classList.toggle('invalid', !ok));
  const noServices = () => {
    if (svcField) {
      svcField.classList.add('invalid');
      if (steps.length) showStep(stepOf(svcField) || 1);
      svcField.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  if (nextBtn) nextBtn.addEventListener('click', () => {
    if (step === (stepOf(svcField) || 1) && !picked().length) { noServices(); return; }
    const here = checksFor().filter(([el]) => stepOf(el) === step);
    mark(here);
    const bad = here.find(([, ok]) => !ok);
    if (bad) { bad[0].focus(); return; }
    showStep(step + 1);
  });
  if (backBtn) backBtn.addEventListener('click', () => showStep(step - 1));

  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    const name = f.name.value.trim();
    const day = f.date.value ? fromIso(f.date.value) : null;
    const { lines } = updateSummary();
    if (!lines.length) { noServices(); return; }
    const checks = checksFor();
    mark(checks);
    const bad = checks.find(([, ok]) => !ok);
    if (bad) {
      if (steps.length && stepOf(bad[0])) showStep(stepOf(bad[0]));
      bad[0].focus();
      return;
    }

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';
    if (DEMO) await new Promise((r) => setTimeout(r, 500));
    sending = false;
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = 'Send my request';

    setText('#sName', name.split(/\s+/)[0]);
    setText('#sPhone', prettyPhone(f.phone.value));
    setText('#sWhen', f.time.value === 'Any time' ? fmtDay(day) : `${fmtDay(day)} at ${f.time.value}`);

    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });

  const again = $('#bookAgain');
  if (again) again.addEventListener('click', () => {
    form.reset();
    serviceBoxes().forEach((c) => { c.checked = false; });
    f.date.value = isoDay(tomorrow);
    clearSvcError();
    if (formError) formError.hidden = true;
    setSize('sedan');
    showStep(1);
    success.hidden = true;
    form.hidden = false;
  });

  showStep(1);
  setSize('sedan');
})();
