(function () {
  'use strict';
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var NAV_BP = 1100; // mismo ancho que el corte del menú horizontal en css/styles.css
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    links.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false); toggle.focus();
      }
    });
    window.matchMedia('(min-width: ' + NAV_BP + 'px)').addEventListener('change', function () { setMenu(false); });
  }

  // Header compacto al hacer scroll
  var header = document.querySelector('.site-header');
  // Hysteresis: compacting the header changes the page height; a single threshold made it flicker in a loop.
  function onHeaderScroll() {
    if (!header) return;
    var y = window.scrollY;
    if (y > 40) header.classList.add('is-scrolled');
    else if (y < 4) header.classList.remove('is-scrolled');
  }
  window.addEventListener('scroll', onHeaderScroll, { passive: true });
  onHeaderScroll();

  // Logos on this page: go to the very top, nothing else.
  document.querySelectorAll('a.brand[href^="#"], a.footer-brand[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (toggle && nav) setMenu(false);
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  // Link activo según la sección visible (solo en el inicio)
  var ids = ['sobre-gooby', 'experiencias', 'marcas', 'celebridades', 'contacto'];
  var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function setActive(id) {
    links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-section') === id); });
  }
  if (document.body.classList.contains('page-index') && sections.length) {
    var onScroll = function () {
      var y = window.scrollY + window.innerHeight * 0.35;
      var current = sections[0].id;
      sections.forEach(function (s) { if (s.getBoundingClientRect().top + window.scrollY <= y) current = s.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contacto';
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  // Botón "Descargar Gooby": iOS -> App Store, Android -> Google Play, escritorio -> badges
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  function storeUrl(kind) {
    var a = document.querySelector('a[data-store="' + kind + '"]');
    var href = a && a.getAttribute('href');
    return href && /^https?:\/\//.test(href) ? href : null;
  }
  document.querySelectorAll('.js-download').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var url = isIOS ? storeUrl('ios') : isAndroid ? storeUrl('android') : null;
      e.preventDefault();
      if (url) { window.location.href = url; return; }
      var target = document.getElementById('descargar');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  // Sin mouse (celular): el ícono de cada tarjeta se anima mientras la tarjeta está en pantalla.
  if (!reduce && 'IntersectionObserver' in window && !window.matchMedia('(hover: hover)').matches) {
    var cardObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-inview', e.isIntersecting); });
    }, { threshold: 0.6 });
    document.querySelectorAll('.card').forEach(function (c) { cardObserver.observe(c); });
  }
})();
