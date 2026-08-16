/* =============================================================================
   Chilatu Gabriel Sinkala — Portfolio
   Routing, theme, reveal animations, project filtering, contact form.
   ========================================================================== */

(function () {
  'use strict';

  /* Set this to a form endpoint (Formspree, Netlify Forms, your own API) to
     POST the contact form. While it is null the form composes a mail-client
     message instead, so the page works with no backend. */
  var CONTACT_ENDPOINT = null;

  var PAGES = ['home', 'about', 'work', 'contact'];
  var THEME_KEY = 'cgs-theme';

  var root = document.getElementById('root');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var pages = {};
  PAGES.forEach(function (name) {
    pages[name] = document.getElementById('page-' + name);
  });

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */

  var observer = null;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-reveal', 'in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  }

  function observeReveals() {
    if (!observer) {
      // No observer (unsupported, or reduced motion): show everything.
      document.querySelectorAll('[data-reveal]').forEach(function (el) {
        el.setAttribute('data-reveal', 'in');
      });
      return;
    }
    requestAnimationFrame(function () {
      document.querySelectorAll('[data-reveal]').forEach(function (el) {
        if (el.getAttribute('data-reveal') !== 'in' && el.offsetParent !== null) {
          observer.observe(el);
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     Routing (hash based, so pages are linkable and back/forward work)
     --------------------------------------------------------------------- */

  function pageFromHash() {
    var name = (location.hash || '').replace(/^#\/?/, '').toLowerCase();
    return PAGES.indexOf(name) !== -1 ? name : 'home';
  }

  function render(scrollToTop) {
    var current = pageFromHash();

    PAGES.forEach(function (name) {
      if (pages[name]) pages[name].hidden = name !== current;
    });

    navLinks.forEach(function (link) {
      var target = (link.getAttribute('href') || '').replace(/^#\/?/, '');
      if (target === current) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    closeAllCases();

    // 'instant' rather than 'auto': 'auto' defers to the CSS scroll-behavior
    // (smooth), which would animate the whole page height on every nav click.
    if (scrollToTop) window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
  }

  window.addEventListener('hashchange', function () { render(true); });

  /* ---------------------------------------------------------------------
     Theme
     --------------------------------------------------------------------- */

  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Dark' : 'Light';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function storedTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; }
  }

  applyTheme(storedTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = storedTheme() === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------------------------------------------------------------------
     Ambient parallax: scroll offset and pointer position as CSS variables
     --------------------------------------------------------------------- */

  if (root && !prefersReducedMotion) {
    var scrollQueued = false;
    window.addEventListener('scroll', function () {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(function () {
        root.style.setProperty('--sy', window.scrollY + 'px');
        scrollQueued = false;
      });
    }, { passive: true });

    var moveQueued = false;
    var pointerX = 0;
    var pointerY = 0;
    window.addEventListener('mousemove', function (e) {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (moveQueued) return;
      moveQueued = true;
      requestAnimationFrame(function () {
        root.style.setProperty('--mx', pointerX + 'px');
        root.style.setProperty('--my', pointerY + 'px');
        moveQueued = false;
      });
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Work: category filter + expandable case studies
     --------------------------------------------------------------------- */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var projectsEmpty = document.getElementById('projectsEmpty');

  function closeAllCases() {
    projectCards.forEach(function (card) {
      var toggle = card.querySelector('.project-toggle');
      var body = card.querySelector('.case-study');
      var hint = card.querySelector('.project-hint');
      if (body) body.hidden = true;
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      if (hint) hint.textContent = 'case study';
    });
  }

  function applyFilter(category) {
    var shown = 0;

    projectCards.forEach(function (card) {
      var match = category === 'All' || card.getAttribute('data-cat') === category;
      card.hidden = !match;
      if (match) shown++;
    });

    filterButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === category));
    });

    if (projectsEmpty) projectsEmpty.hidden = shown > 0;

    closeAllCases();
    observeReveals();
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  projectCards.forEach(function (card) {
    var toggle = card.querySelector('.project-toggle');
    var body = card.querySelector('.case-study');
    var hint = card.querySelector('.project-hint');
    if (!toggle || !body) return;

    toggle.addEventListener('click', function () {
      var willOpen = body.hidden;
      closeAllCases();          // one case study open at a time
      if (willOpen) {
        body.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        if (hint) hint.textContent = 'close';
      }
    });
  });

  if (filterButtons.length) applyFilter('All');

  /* ---------------------------------------------------------------------
     Contact form
     --------------------------------------------------------------------- */

  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');

  function setNote(text, state) {
    if (!note) return;
    note.textContent = text;
    if (state) {
      note.setAttribute('data-state', state);
    } else {
      note.removeAttribute('data-state');
    }
  }

  function markInvalid(field, invalid) {
    if (invalid) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  if (form) {
    var nameField = document.getElementById('fName');
    var emailField = document.getElementById('fEmail');
    var msgField = document.getElementById('fMsg');

    [nameField, emailField, msgField].forEach(function (field) {
      if (field) field.addEventListener('input', function () {
        markInvalid(field, false);
        setNote('');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = nameField.value.trim();
      var email = emailField.value.trim();
      var message = msgField.value.trim();

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      markInvalid(nameField, !name);
      markInvalid(emailField, !emailOk);
      markInvalid(msgField, !message);

      if (!name || !emailOk || !message) {
        setNote('Please fill in your name, a valid email, and a message.', 'error');
        (!name ? nameField : !emailOk ? emailField : msgField).focus();
        return;
      }

      if (CONTACT_ENDPOINT) {
        setNote('Sending…');
        fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name, email: email, message: message })
        }).then(function (res) {
          if (!res.ok) throw new Error('Request failed: ' + res.status);
          form.reset();
          setNote('Thanks — message sent. I’ll reply to ' + email + ' shortly.');
        }).catch(function () {
          setNote('That didn’t go through. Email gabrielsinkala07@gmail.com directly.', 'error');
        });
        return;
      }

      // No backend configured: hand the message to the visitor's mail client.
      var subject = 'Project enquiry from ' + name;
      var body = message + '\n\n—\n' + name + '\n' + email;
      window.location.href = 'mailto:gabrielsinkala07@gmail.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      setNote('Opening your email app — send the draft and I’ll reply to ' + email + ' shortly.');
    });
  }

  /* ---------------------------------------------------------------------
     Init
     --------------------------------------------------------------------- */

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  render(false);
})();
