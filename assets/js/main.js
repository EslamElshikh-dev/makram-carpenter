(() => {
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    const setMenu = open => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    };
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  const contactForm = document.querySelector('[data-contact-whatsapp]');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    const selected = contactForm.elements.namedItem('service').value;
    const details = contactForm.elements.namedItem('text').value.trim();
    const url = new URL(contactForm.action);
    url.searchParams.set('text', ['السلام عليكم، أرغب بعرض سعر من مكرم.', selected, details].filter(Boolean).join('\n'));
    window.location.assign(url);
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    document.querySelectorAll('.card, .step').forEach(item => {
      item.classList.add('reveal');
      observer.observe(item);
    });
  }

  const deck = document.querySelector('[data-review-deck]');
  if (!deck) return;
  const track = deck.querySelector('.review-track');
  const cards = [...track.children];
  const controls = deck.querySelector('.review-controls');
  const motion = deck.querySelector('[data-review-motion]');
  const position = deck.querySelector('[data-review-position]');
  let current = 0;
  let timer;
  let inView = false;
  let enabled = !reduce.matches;
  let hovered = false;

  const offsets = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft);
  const showPosition = () => { position.textContent = (current + 1) + ' / ' + cards.length; };
  const advance = step => {
    current = (current + step + cards.length) % cards.length;
    track.scrollTo({ left: offsets()[current], behavior: reduce.matches ? 'auto' : 'smooth' });
    showPosition();
  };
  const schedule = () => {
    window.clearInterval(timer);
    if (enabled && inView && !hovered && !reduce.matches && !document.hidden && !deck.contains(document.activeElement)) {
      timer = window.setInterval(() => advance(1), 7800);
    }
  };
  const setMotion = value => {
    enabled = value;
    motion.setAttribute('aria-pressed', String(!enabled));
    motion.textContent = enabled ? 'إيقاف الحركة' : 'تشغيل الحركة';
    schedule();
  };

  controls.hidden = false;
  motion.hidden = reduce.matches;
  showPosition();
  deck.querySelector('[data-review-prev]').addEventListener('click', () => advance(-1));
  deck.querySelector('[data-review-next]').addEventListener('click', () => advance(1));
  deck.addEventListener('pointerenter', () => { hovered = true; schedule(); });
  deck.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  deck.addEventListener('focusin', schedule);
  deck.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  track.addEventListener('pointerdown', () => setMotion(false), { passive: true });
  track.addEventListener('scrollend', () => {
    const distance = offsets().map(left => Math.abs(track.scrollLeft - left));
    current = distance.indexOf(Math.min(...distance));
    showPosition();
  });
  motion.addEventListener('click', () => setMotion(!enabled));
  reduce.addEventListener('change', () => {
    motion.hidden = reduce.matches;
    setMotion(!reduce.matches);
  });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }, { threshold: .25 }).observe(deck);
  }
})();
