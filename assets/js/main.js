/* RMK LINK LTD: mobile menu, smooth scroll, legal dialogs, copy address */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Current year in the footer */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Header shadow on scroll */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function isMenuOpen() {
    return !!toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (isMenuOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) {
        setMenu(false);
      }
    });

    var desktop = window.matchMedia('(min-width: 768px)');
    var onDesktopChange = function (e) {
      if (e.matches) setMenu(false);
    };
    if (desktop.addEventListener) {
      desktop.addEventListener('change', onDesktopChange);
    } else if (desktop.addListener) {
      desktop.addListener(onDesktopChange);
    }
  }

  /* Smooth scroll for in-page links, moving focus to the target */
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    setMenu(false);

    target.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });

    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '#' + id);
    }

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    try {
      target.focus({ preventScroll: true });
    } catch (err) {
      target.focus();
    }
  });

  /* Legal dialogs (Privacy Policy, Terms of Service) */
  var lastOpener = null;

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-dialog]'), function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-open-dialog'));
      if (!dlg) return;
      lastOpener = btn;
      if (typeof dlg.showModal === 'function') {
        dlg.showModal();
      } else {
        dlg.setAttribute('open', '');
      }
      document.documentElement.classList.add('modal-open');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dlg) {
    function closeDialog() {
      if (typeof dlg.close === 'function') {
        dlg.close();
      } else {
        dlg.removeAttribute('open');
        afterClose();
      }
    }

    function afterClose() {
      document.documentElement.classList.remove('modal-open');
      if (lastOpener) {
        lastOpener.focus();
        lastOpener = null;
      }
    }

    dlg.addEventListener('close', afterClose);

    /* Click on the backdrop (outside the content box) closes the dialog */
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) closeDialog();
    });

    Array.prototype.forEach.call(dlg.querySelectorAll('[data-close-dialog]'), function (b) {
      b.addEventListener('click', closeDialog);
    });
  });

  /* Copy the postal address */
  var copyBtn = document.getElementById('copy-address');
  var addressEl = document.getElementById('postal-address');
  var statusEl = document.getElementById('copy-status');

  if (copyBtn && addressEl && statusEl) {
    var clearTimer = null;

    var report = function (ok) {
      statusEl.textContent = ok
        ? 'Address copied.'
        : 'Copying is not available here. Please select the address and copy it.';
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        statusEl.textContent = '';
      }, 6000);
    };

    var fallbackCopy = function (text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(area);
      copyBtn.focus();
      return ok;
    };

    copyBtn.addEventListener('click', function () {
      var lines = Array.prototype.map.call(addressEl.querySelectorAll('span'), function (s) {
        return s.textContent.trim();
      });
      var text = lines.join('\n');

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { report(true); },
          function () { report(fallbackCopy(text)); }
        );
      } else {
        report(fallbackCopy(text));
      }
    });
  }
})();
