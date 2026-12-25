(() => {
  'use strict';

  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#primary-nav');
  const year = document.querySelector('#current-year');
  const dialogs = document.querySelectorAll('.project-dialog');
  const openButtons = document.querySelectorAll('[data-dialog-open]');
  const closeButtons = document.querySelectorAll('.dialog-close, .dialog-done');
  const filterButtons = document.querySelectorAll('[data-lab-filter]');
  const labCards = document.querySelectorAll('.lab-card[data-category]');

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  // Responsive navigation: close after selecting a section or pressing Escape.
  const closeNavigation = () => {
    if (!navToggle || !nav) return;
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });

    nav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeNavigation);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNavigation();
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNavigation();
    });
  }

  // Accessible native project dialogs with safe fallbacks.
  const openDialog = (dialog) => {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
    }
    document.body.classList.add('dialog-open');
  };

  const closeDialog = (dialog) => {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    document.body.classList.remove('dialog-open');
  };

  openButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const dialogId = button.getAttribute('data-dialog-open');
      if (!dialogId) return;
      openDialog(document.getElementById(dialogId));
    });
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      closeDialog(button.closest('.project-dialog'));
    });
  });

  dialogs.forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
    });
  });

  // Filter the practical lab/activity cards without hiding content by default.
  if (filterButtons.length && labCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.getAttribute('data-lab-filter') || 'all';

        filterButtons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle('is-active', isActive);
          filterButton.setAttribute('aria-pressed', String(isActive));
        });

        labCards.forEach((card) => {
          const matches = selected === 'all' || card.getAttribute('data-category') === selected;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  // Reveal sections as they enter the viewport; retain visibility for reduced motion.
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Highlight the active navigation item based on the visible page section.
  const sections = document.querySelectorAll('main section[id]');
  const navigationLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

  if ('IntersectionObserver' in window && sections.length && navigationLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', isActive);
        });
      });
    }, { rootMargin: '-38% 0px -54% 0px', threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
