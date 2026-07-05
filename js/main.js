// LovelyMaldives — shared site behavior
document.addEventListener('DOMContentLoaded', () => {

  /* Mobile menu */
  const burger = document.querySelector('.nav-burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
  }

  /* Inquiry modal */
  const modalOverlay = document.querySelector('.modal-overlay');
  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => modalOverlay && modalOverlay.classList.add('open'));
  });
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => modalOverlay && modalOverlay.classList.remove('open'));
  });
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) modalOverlay.classList.remove('open'); });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay) modalOverlay.classList.remove('open');
  });

  /* Dark mode toggle (persists only in-memory for this session) */
  const themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const root = document.documentElement;
      const isDark = root.getAttribute('data-theme') === 'dark';
      root.setAttribute('data-theme', isDark ? 'light' : 'dark');
      themeToggle.innerHTML = isDark ? sunIcon() : moonIcon();
    });
  }
  function moonIcon() { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>'; }
  function sunIcon() { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'; }

  /* Ring score gauges: reads data-score (0-100) and draws the arc */
  document.querySelectorAll('.ring-score').forEach(el => {
    const score = parseFloat(el.getAttribute('data-score') || '90');
    const circle = el.querySelector('.fill');
    const numEl = el.querySelector('.num');
    if (circle) {
      const r = circle.r.baseVal.value;
      const c = 2 * Math.PI * r;
      circle.style.strokeDasharray = `${c}`;
      circle.style.strokeDashoffset = `${c - (score / 100) * c}`;
    }
    if (numEl) numEl.textContent = (score / 10).toFixed(1);
  });

  /* Filter chips (single active per group) */
  document.querySelectorAll('.filter-bar').forEach(bar => {
    bar.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  });

  /* Grid/list view toggle */
  document.querySelectorAll('.view-toggle').forEach(toggle => {
    toggle.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        toggle.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = document.querySelector(toggle.getAttribute('data-target'));
        if (target) target.classList.toggle('list-view', btn.getAttribute('data-view') === 'list');
      });
    });
  });

  /* Tabs */
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabGroup.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const panelGroup = document.querySelector(tabGroup.getAttribute('data-panels'));
        if (panelGroup) {
          panelGroup.querySelectorAll('[data-panel]').forEach(p => p.style.display = 'none');
          const active = panelGroup.querySelector(`[data-panel="${tab.getAttribute('data-tab')}"]`);
          if (active) active.style.display = 'block';
        }
      });
    });
  });

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* Sticky nav shadow on scroll */
  const nav = document.querySelector('.nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.style.boxShadow = window.scrollY > 8 ? '0 4px 24px rgba(10,61,98,0.08)' : 'none';
    });
  }
});

/* Listing filter + search (v1 engine) */
document.addEventListener('DOMContentLoaded', () => {
  const cardsWrap = document.querySelector('[data-cards]');
  if (!cardsWrap) return;
  const cards = Array.from(cardsWrap.querySelectorAll('.card'));
  const empty = document.querySelector('[data-empty]');
  const search = document.querySelector('[data-search]');
  let atoll = 'all', q = '';
  function apply(){
    let shown = 0;
    cards.forEach(c => {
      const okA = atoll === 'all' || c.getAttribute('data-atoll') === atoll;
      const okQ = !q || (c.getAttribute('data-name') || '').includes(q);
      const show = okA && okQ; c.style.display = show ? '' : 'none'; if (show) shown++;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
  }
  document.querySelectorAll('[data-filter-group] .chip').forEach(chip => {
    chip.addEventListener('click', () => { atoll = chip.getAttribute('data-filter'); apply(); });
  });
  if (search) search.addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); apply(); });
});
