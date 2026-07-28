/* 7Mind Landingpage — progressive enhancement.
   The page is fully readable and navigable without this file:
   tabs are CSS radios, the topic popups are :target overlays, every
   carousel scrolls natively. This adds motion, tweening and counters. */
(function () {
  'use strict';
  var d = document, W = window;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var ease = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

  /* ---------- header + sticky CTA ---------- */
  var header = $('#site-header'), hero = $('#om-hero'), sticky = $('.om-sticky');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', W.scrollY > 8);
    if (sticky && hero) {
      var past = W.scrollY > hero.offsetTop + hero.offsetHeight - 120;
      sticky.classList.toggle('is-in', past && !d.querySelector('.mdl:target'));
    }
  }
  W.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- topic overlays ---------- */
  function syncModal() {
    var open = !!d.querySelector('.mdl:target');
    d.documentElement.classList.toggle('modal-open', open);
    onScroll();
  }
  W.addEventListener('hashchange', syncModal);
  W.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && d.querySelector('.mdl:target')) W.location.hash = '#_';
  });
  syncModal();

  /* ---------- mobile menu ---------- */
  var cb = $('#om-menu-cb');
  if (cb) $$('.om-menu a').forEach(function (a) { a.addEventListener('click', function () { cb.checked = false; }); });

  /* ---------- product carousel ---------- */
  var strip = $('#product-strip'), active = 0, tweening = false, raf = null;
  function paint(n) {
    $$('[data-act^="step:"]').forEach(function (b, i) {
      var chip = b.children[0], lab = b.children[1], on = i === n;
      if (chip) { chip.style.background = on ? '#007D80' : '#F1F0E8'; chip.style.color = on ? '#FFFFFF' : '#5B5B5B'; }
      if (lab) lab.style.color = on ? '#0D0D0D' : '#5B5B5B';
    });
    $$('[data-act^="dot:"]').forEach(function (dot) {
      var on = +dot.getAttribute('data-act').split(':')[1] === n;
      dot.style.width = on ? '26px' : '8px';
      dot.style.background = on ? '#007D80' : 'rgba(13,13,13,0.18)';
    });
  }
  function replay(idx) {
    if (reduce || !strip) return;
    var kid = strip.children[idx]; if (!kid) return;
    var specs = [{ n: 'om-panel-in', dur: 980, delay: 0 }, { n: 'om-text-in', dur: 900, delay: 200 }];
    $$('[data-slide-anim]', kid).forEach(function (node, k) {
      var s = specs[Math.min(k, specs.length - 1)];
      node.style.animation = 'none'; void node.offsetWidth;
      node.style.animation = s.n + ' ' + s.dur + 'ms ' + s.delay + 'ms cubic-bezier(0.16,0.8,0.24,1) both';
    });
  }
  function tweenTo(elm, target, n) {
    if (raf) cancelAnimationFrame(raf);
    var start = elm.scrollLeft, dist = target - start, t0 = performance.now(), dur = reduce ? 0 : 1000;
    if (Math.abs(dist) < 2 || !dur) { elm.scrollLeft = target; if (n !== null) { replay(n); paint(n); active = n; } return; }
    tweening = true;
    if (n !== null) { replay(n); paint(n); }
    (function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      elm.scrollLeft = start + dist * ease(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else { raf = null; tweening = false; if (elm.dataset.looped) wrap(elm); if (n !== null) active = n; }
    })(performance.now());
  }
  function goStep(i) {
    if (!strip || !strip.children.length) return;
    var len = strip.children.length, n = ((i % len) + len) % len, kid = strip.children[n];
    tweenTo(strip, kid.offsetLeft - strip.offsetLeft - (strip.clientWidth - kid.clientWidth) / 2, n);
  }
  function scrollStrip(id, dir) {
    var elm = d.getElementById(id); if (!elm) return;
    var kid = elm.firstElementChild;
    var gap = parseFloat(getComputedStyle(elm).columnGap) || 14;
    var step = kid ? kid.getBoundingClientRect().width + gap : elm.clientWidth * 0.8;
    var rawT = elm.scrollLeft + dir * step;
    tweenTo(elm, elm.dataset.looped ? rawT : Math.max(0, Math.min(elm.scrollWidth - elm.clientWidth, rawT)), null);
  }
  if (strip) {
    var sraf = 0;
    strip.addEventListener('scroll', function () {
      if (sraf) return;
      sraf = requestAnimationFrame(function () {
        sraf = 0;
        var best = 0, bd = Infinity, center = strip.scrollLeft + strip.clientWidth / 2;
        Array.prototype.forEach.call(strip.children, function (k, i) {
          var c = (k.offsetLeft - strip.offsetLeft) + k.clientWidth / 2, dd = Math.abs(c - center);
          if (dd < bd) { bd = dd; best = i; }
        });
        if (best !== active) { active = best; paint(best); if (!tweening) replay(best); }
      });
    }, { passive: true });
  }

  /* ---------- looping expert rail ---------- */
  function wrap(elm) {
    var w = parseFloat(elm.dataset.setw || '0'); if (!w) return;
    if (elm.scrollLeft >= w) elm.scrollLeft -= w; else if (elm.scrollLeft < 1) elm.scrollLeft += w;
  }
  function loopStrip(id) {
    var elm = d.getElementById(id);
    if (!elm || elm.dataset.looped) return;
    var kids = Array.prototype.slice.call(elm.children);
    if (kids.length < 2) return;
    kids.forEach(function (k) { elm.appendChild(k.cloneNode(true)); });
    elm.dataset.looped = '1';
    var measure = function () {
      var first = elm.children[0], clone = elm.children[kids.length];
      if (first && clone) elm.dataset.setw = String(clone.offsetLeft - first.offsetLeft);
    };
    measure();
    requestAnimationFrame(function () { measure(); if (elm.scrollLeft < 1) elm.scrollLeft = 1; });
    elm.addEventListener('scroll', function () { if (!tweening) wrap(elm); }, { passive: true });
    W.addEventListener('resize', measure);
  }
  requestAnimationFrame(function () { loopStrip('experts-strip'); });

  /* ---------- pointer drag on rails ---------- */
  $$('[data-drag]').forEach(function (elm) {
    var down = false, sx = 0, sl = 0, moved = false, vel = 0, lastX = 0, lastT = 0, graf = null;
    var snapOff = function () { if (!elm.dataset.snapSaved) { elm.dataset.snapSaved = elm.style.scrollSnapType || 'auto'; elm.style.scrollSnapType = 'none'; } };
    var snapOn = function () { if (elm.dataset.snapSaved) { elm.style.scrollSnapType = elm.dataset.snapSaved === 'auto' ? '' : elm.dataset.snapSaved; delete elm.dataset.snapSaved; } };
    var glide = function () {
      vel *= 0.94;
      if (Math.abs(vel) < 0.06) { graf = null; snapOn(); return; }
      elm.scrollLeft -= vel * 16; graf = requestAnimationFrame(glide);
    };
    elm.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (graf) { cancelAnimationFrame(graf); graf = null; }
      snapOff(); down = true; moved = false; vel = 0; sx = lastX = e.clientX;
      lastT = performance.now(); sl = elm.scrollLeft; elm.style.cursor = 'grabbing';
    });
    W.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true;
      elm.scrollLeft = sl - dx;
      var now = performance.now(), dt = Math.max(8, now - lastT);
      vel = 0.7 * vel + 0.3 * ((e.clientX - lastX) / dt) * 16; lastX = e.clientX; lastT = now;
    });
    W.addEventListener('pointerup', function () {
      if (!down) return; down = false; elm.style.cursor = 'grab';
      if (Math.abs(vel) > 0.2 && !graf) graf = requestAnimationFrame(glide); else snapOn();
    });
    elm.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* ---------- control delegation ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act');
    if (/^(step|dot):/.test(act)) { e.preventDefault(); goStep(+act.split(':')[1]); return; }
    var map = {
      prodPrev: function () { goStep(active - 1); }, prodNext: function () { goStep(active + 1); },
      libPrev: function () { scrollStrip('lib-strip', -1); }, libNext: function () { scrollStrip('lib-strip', 1); },
      expPrev: function () { scrollStrip('experts-strip', -1); }, expNext: function () { scrollStrip('experts-strip', 1); },
      revPrev: function () { scrollStrip('reviews-strip', -1); }, revNext: function () { scrollStrip('reviews-strip', 1); }
    };
    if (map[act]) { e.preventDefault(); map[act](); }
  });
  $$('[data-act^="step:"]').forEach(function (b) {
    b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0');
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  });

  /* ---------- library tabs: reset scroll on change ---------- */
  $$('input[name="libtab"]').forEach(function (r) {
    r.addEventListener('change', function () { var st = $('#lib-strip'); if (st) st.scrollLeft = 0; });
  });

  /* ---------- newsletter ---------- */
  var form = $('form[data-act="newsSubmit"]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var done = $('.om-news-done');
    form.style.display = 'none';
    if (done) done.style.display = 'block';
  });

  /* ---------- FAQ: one open at a time ---------- */
  $$('details[data-faq]').forEach(function (dt) {
    dt.addEventListener('toggle', function () {
      if (dt.open) $$('details[data-faq][open]').forEach(function (o) { if (o !== dt) o.open = false; });
    });
  });

  /* ---------- hero video ---------- */
  var vid = $('#hero-video');
  if (vid && !reduce) {
    vid.muted = true;
    var p = vid.play(); if (p && p.catch) p.catch(function () {});
    var hide = function () { vid.style.display = 'none'; };
    vid.addEventListener('error', hide);
    if (vid.error) hide();
  }

  /* ---------- reveals ---------- */
  if (!reduce && 'IntersectionObserver' in W) {
    var els = $$('[data-reveal]');
    els.forEach(function (elm) {
      var r = elm.getBoundingClientRect();
      if (r.top > W.innerHeight * 0.92) {
        elm.style.opacity = '0'; elm.style.transform = 'translateY(24px)';
        elm.style.transition = 'opacity 800ms var(--ease-out), transform 800ms var(--ease-out)';
      }
    });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.style.opacity = '1'; x.target.style.transform = 'translateY(0)'; io.unobserve(x.target);
      });
    }, { threshold: 0.1 });
    els.forEach(function (elm) { io.observe(elm); });
  }

  /* ---------- stat counters ---------- */
  if ('IntersectionObserver' in W) {
    var fmt = function (v, dec) { return v.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var elm = x.target; cio.unobserve(elm);
        var target = parseFloat(elm.getAttribute('data-count')), dec = parseInt(elm.getAttribute('data-dec') || '0', 10);
        if (reduce) { elm.textContent = fmt(target, dec); return; }
        var t0 = performance.now(), dur = 1100;
        (function tick(t) {
          var p = Math.min(1, (t - t0) / dur), e2 = 1 - Math.pow(1 - p, 3);
          elm.textContent = fmt(target * e2, dec);
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (elm) { cio.observe(elm); });
  }

  paint(0);
  onScroll();
})();
