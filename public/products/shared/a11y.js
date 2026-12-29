(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea';

  document.head.insertAdjacentHTML('beforeend', `<style>
    :focus-visible{outline:3px solid #2563eb;outline-offset:2px;box-shadow:0 0 0 6px #fff}
    .skip-link{position:fixed;top:-100px;inset-inline-start:12px;z-index:200;padding:10px 16px;border-radius:10px;background:#0b1b45;color:#fff}
    .skip-link:focus{top:12px}
    main:focus{outline:none;box-shadow:none}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
    @media screen{
      :root.dark{background:#141414;filter:invert(.92) hue-rotate(180deg)}
      .dark :is(.hero-card,footer,.bg-navy,video,iframe,img:not([src$=".svg"],[src*="logo"])){filter:invert(1) hue-rotate(180deg)}
      .dark :is(.hero-card,footer,.bg-navy) :is(img,video,iframe,.bg-navy){filter:none}
      .dark footer>svg path{fill:#000}
    }
  </style>`);
  const theme = () => { try { document.documentElement.classList.toggle('dark', localStorage.getItem('persol_theme') === 'dark'); } catch {} };
  theme();
  window.addEventListener('pageshow', theme);
  window.addEventListener('storage', theme);
  document.body.insertAdjacentHTML('afterbegin', '<a class="skip-link" href="#main">رفتن به محتوای اصلی</a>');
  document.getElementById('main')?.setAttribute('tabindex', '-1');

  const set = (el, name, value) => el.getAttribute(name) !== String(value) && el.setAttribute(name, value);
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  ham?.setAttribute('aria-controls', 'mobileMenu');

  const sync = () => {
    if (ham && menu) set(ham, 'aria-expanded', !menu.classList.contains('hidden-menu'));
    document.querySelectorAll('.device-tab, .feat-tab, .fdot').forEach((el) => set(el, 'aria-pressed', el.classList.contains('active')));
    document.querySelectorAll('.faq-q').forEach((el) => {
      const height = el.closest('.card')?.querySelector('.faq-body')?.style.maxHeight;
      set(el, 'aria-expanded', Boolean(height) && parseFloat(height) > 0);
    });
    document.querySelectorAll('.faq-body').forEach((el) => { el.inert = !parseFloat(el.style.maxHeight); });
    document.querySelectorAll('svg:not([aria-hidden]):not([role])').forEach((el) => el.closest('#storyLottie') || el.setAttribute('aria-hidden', 'true'));
  };
  new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style'] });
  sync();

  document.querySelectorAll('.marquee .logo-set:first-child').forEach((logos) => {
    [...logos.children].slice(logos.children.length / 2).forEach((el) => el.setAttribute('aria-hidden', 'true'));
  });

  const modal = document.getElementById('demoModal');
  if (modal) {
    const panel = modal.querySelector('button[data-modal-close]').parentElement;
    const title = panel.querySelector('h2');
    let opener = null;
    title.id = 'demoModalTitle';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', title.id);
    panel.querySelector('button[data-modal-close]').setAttribute('aria-label', 'بستن');
    document.addEventListener('click', (e) => { opener = e.target.closest('[data-modal-open]') || opener; }, true);
    new MutationObserver(() => (modal.classList.contains('hidden') ? opener?.focus() : panel.querySelector(FOCUSABLE).focus()))
      .observe(modal, { attributes: true, attributeFilter: ['class'] });
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll(FOCUSABLE)];
      if (document.activeElement !== (e.shiftKey ? items[0] : items.at(-1))) return;
      e.preventDefault();
      (e.shiftKey ? items.at(-1) : items[0]).focus();
    });
  }

  const freeze = () => still.matches && window.lottie?.freeze();
  freeze();
  window.addEventListener('load', freeze);
})();
