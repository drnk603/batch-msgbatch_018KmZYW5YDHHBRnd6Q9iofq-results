(function() {
  'use strict';

  const app = {
    _initialized: false,
    _burgerInitialized: false,
    _anchorsInitialized: false,
    _activeMenuInitialized: false,
    _imagesInitialized: false,
    _formsInitialized: false,
    _cookieInitialized: false,
    _faqInitialized: false,
    _scrollTopInitialized: false
  };

  function debounce(func, wait) {
    let timeout;
    return function() {
      const context = this;
      const args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  }

  function throttle(func, limit) {
    let inThrottle;
    return function() {
      const context = this;
      const args = arguments;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (app._burgerInitialized) return;

    const toggle = document.querySelector('.navbar-toggler, .c-nav__toggle');
    const navMenu = document.querySelector('.navbar-collapse, .c-nav__menu');
    const body = document.body;

    if (!toggle || !navMenu) return;

    let isOpen = false;

    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      navMenu.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      navMenu.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
      
      const firstLink = navMenu.querySelector('.nav-link, .c-nav__link');
      if (firstLink) {
        setTimeout(() => firstLink.focus(), 100);
      }
    }

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isOpen ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (isOpen && !toggle.contains(e.target) && !navMenu.contains(e.target)) {
        closeMenu();
      }
    });

    const navLinks = navMenu.querySelectorAll('.nav-link, .c-nav__link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => closeMenu());
    });

    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth >= 1024) closeMenu();
    }, 150));

    app._burgerInitialized = true;
  }

  function initSmoothScroll() {
    if (app._anchorsInitialized) return;

    const anchors = document.querySelectorAll('a[href^="#"]');
    
    anchors.forEach(anchor => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      anchor.addEventListener('click', (e) => {
        const targetHref = anchor.getAttribute('href');
        if (!targetHref || targetHref === '#' || targetHref === '#!') return;

        const hashIndex = targetHref.indexOf('#');
        if (hashIndex === -1) return;

        const hash = targetHref.substring(hashIndex + 1);
        const targetElement = document.getElementById(hash);

        if (targetElement) {
          e.preventDefault();
          const header = document.querySelector('.l-header');
          const headerHeight = header ? header.offsetHeight : 72;
          const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          if (history.pushState) {
            history.pushState(null, null, '#' + hash);
          }
        }
      });
    });

    app._anchorsInitialized = true;
  }

  function initActiveMenuState() {
    if (app._activeMenuInitialized) return;

    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    navLinks.forEach(link => {
      const linkPath = link.getAttribute('href');
      if (!linkPath) return;

      const linkPathClean = linkPath.split('#')[0];
      const isHomepage = currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('/index.html');

      if (isHomepage && (linkPathClean === '/' || linkPathClean === '/index.html' || linkPathClean === '')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      } else if (linkPathClean && currentPath.endsWith(linkPathClean)) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    });

    app._activeMenuInitialized = true;
  }

  function initImages() {
    if (app._imagesInitialized) return;

    const images = document.querySelectorAll('img');
    const placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23e9ecef" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%236c757d" font-family="sans-serif" font-size="18"%3EImage not available%3C/text%3E%3C/svg%3E';

    images.forEach(img => {
      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      img.addEventListener('error', function() {
        this.src = placeholder;
      });
    });

    app._imagesInitialized = true;
  }

  function initForms() {
    if (app._formsInitialized) return;

    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    const patterns = {
      firstName: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/,
      lastName: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      phone: /^[\+\d\s\(\)\-]{10,20}$/,
      subject: /^.{2,100}$/,
      message: /^.{10,1000}$/
    };

    const errorMessages = {
      firstName: 'Voornaam moet 2-50 tekens bevatten',
      lastName: 'Achternaam moet 2-50 tekens bevatten',
      email: 'Voer een geldig e-mailadres in',
      phone: 'Voer een geldig telefoonnummer in',
      subject: 'Onderwerp moet 2-100 tekens bevatten',
      message: 'Bericht moet minimaal 10 tekens bevatten',
      privacyConsent: 'U moet akkoord gaan met het privacybeleid'
    };

    function showError(fieldId, message) {
      const field = document.getElementById(fieldId);
      const formGroup = field.closest('.c-form__group, .form-group, .form-check');
      const errorElement = formGroup.querySelector('.c-form__error');

      formGroup.classList.add('has-error');
      if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
      }
    }

    function clearError(fieldId) {
      const field = document.getElementById(fieldId);
      const formGroup = field.closest('.c-form__group, .form-group, .form-check');
      const errorElement = formGroup.querySelector('.c-form__error');

      formGroup.classList.remove('has-error');
      if (errorElement) {
        errorElement.style.display = 'none';
      }
    }

    function validateField(fieldId, pattern) {
      const field = document.getElementById(fieldId);
      const value = field.value.trim();

      if (!value) {
        showError(fieldId, errorMessages[fieldId]);
        return false;
      }

      if (pattern && !pattern.test(value)) {
        showError(fieldId, errorMessages[fieldId]);
        return false;
      }

      clearError(fieldId);
      return true;
    }

    function validateCheckbox(fieldId) {
      const field = document.getElementById(fieldId);
      
      if (!field.checked) {
        showError(fieldId, errorMessages[fieldId]);
        return false;
      }

      clearError(fieldId);
      return true;
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      let isValid = true;

      isValid = validateField('firstName', patterns.firstName) && isValid;
      isValid = validateField('lastName', patterns.lastName) && isValid;
      isValid = validateField('email', patterns.email) && isValid;
      isValid = validateField('phone', patterns.phone) && isValid;
      isValid = validateField('subject', patterns.subject) && isValid;
      isValid = validateField('message', patterns.message) && isValid;
      isValid = validateCheckbox('privacyConsent') && isValid;

      if (!isValid) {
        notify('Controleer de formuliervelden', 'danger');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';
      }

      setTimeout(() => {
        window.location.href = 'thank_you.html';
      }, 500);
    });

    app._formsInitialized = true;
  }

  function notify(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px;';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `alert alert-${type} alert-dismissible fade show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;

    container.appendChild(toast);

    const closeBtn = toast.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 150);
      });
    }

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 150);
    }, 5000);
  }

  function initCookieBanner() {
    if (app._cookieInitialized) return;

    const banner = document.querySelector('.c-cookie-banner');
    if (!banner) return;

    const acceptBtn = document.getElementById('acceptCookies');
    const declineBtn = document.getElementById('declineCookies');

    if (localStorage.getItem('cookiesAccepted')) {
      banner.style.display = 'none';
      return;
    }

    banner.style.display = 'block';

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        localStorage.setItem('cookiesAccepted', 'true');
        banner.style.display = 'none';
      });
    }

    if (declineBtn) {
      declineBtn.addEventListener('click', () => {
        localStorage.setItem('cookiesAccepted', 'false');
        banner.style.display = 'none';
      });
    }

    app._cookieInitialized = true;
  }

  function initFAQ() {
    if (app._faqInitialized) return;

    const faqButtons = document.querySelectorAll('.c-faq__question');

    faqButtons.forEach(button => {
      button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        const answer = button.nextElementSibling;

        button.setAttribute('aria-expanded', !isExpanded);

        if (!isExpanded) {
          answer.style.maxHeight = answer.scrollHeight + 'px';
        } else {
          answer.style.maxHeight = '0';
        }
      });
    });

    app._faqInitialized = true;
  }

  function initScrollToTop() {
    if (app._scrollTopInitialized) return;

    const scrollBtn = document.querySelector('.c-scroll-top, .btn-scroll-top');
    if (!scrollBtn) return;

    const toggleVisibility = throttle(() => {
      if (window.pageYOffset > 300) {
        scrollBtn.classList.add('is-visible');
      } else {
        scrollBtn.classList.remove('is-visible');
      }
    }, 200);

    window.addEventListener('scroll', toggleVisibility);

    scrollBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    app._scrollTopInitialized = true;
  }

  function initHeaderScroll() {
    const header = document.querySelector('.l-header');
    if (!header) return;

    const handleScroll = throttle(() => {
      if (window.pageYOffset > 50) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);
  }

  function init() {
    if (app._initialized) return;

    initBurgerMenu();
    initSmoothScroll();
    initActiveMenuState();
    initImages();
    initForms();
    initCookieBanner();
    initFAQ();
    initScrollToTop();
    initHeaderScroll();

    app._initialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.__app = app;

})();