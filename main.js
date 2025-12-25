(() => {
  const header = document.querySelector('[data-elevate]');
  const mobileBtn = document.querySelector('.mobile-menu');
  const mobileNav = document.getElementById('mobileNav');

  const setElevated = () => {
    if (!header) return;
    const elevated = window.scrollY > 8;
    header.classList.toggle('is-elevated', elevated);
  };

  setElevated();
  window.addEventListener('scroll', setElevated, { passive: true });

  const closeMobile = () => {
    if (!mobileBtn || !mobileNav) return;
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  };

  const openMobile = () => {
    if (!mobileBtn || !mobileNav) return;
    mobileBtn.setAttribute('aria-expanded', 'true');
    mobileNav.hidden = false;
  };

  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const expanded = mobileBtn.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobile();
      else openMobile();
    });

    mobileNav.addEventListener('click', (e) => {
      const target = e.target;
      if (target instanceof HTMLElement && target.matches('a')) {
        closeMobile();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMobile();
    });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const chips = Array.from(document.querySelectorAll('[data-chip]'));
  if (chips.length) {
    chips[0].classList.add('is-active');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
      });
    });
  }

  const carousel = document.querySelector('[data-carousel]');
  const track = carousel?.querySelector('[data-carousel-track]');
  const slides = track ? Array.from(track.querySelectorAll('[data-carousel-slide]')) : [];
  const prevBtn = carousel?.querySelector('[data-carousel-prev]');
  const nextBtn = carousel?.querySelector('[data-carousel-next]');
  const dotsWrap = carousel?.querySelector('[data-carousel-dots]');
  const captionEl = carousel?.querySelector('[data-carousel-caption]');
  const viewport = carousel?.querySelector('[data-carousel-viewport]');

  if (carousel && track && slides.length && prevBtn && nextBtn && dotsWrap && captionEl && viewport) {
    let index = 0;
    let isPointerDown = false;
    let startX = 0;
    let deltaX = 0;

    const setState = (nextIndex, opts = { focusDot: false }) => {
      index = Math.max(0, Math.min(slides.length - 1, nextIndex));
      track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;

      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === index);
        s.classList.toggle('is-prev', i === index - 1);
        s.classList.toggle('is-next', i === index + 1);
      });

      const dots = Array.from(dotsWrap.querySelectorAll('button'));
      dots.forEach((d, i) => {
        const selected = i === index;
        d.setAttribute('aria-selected', String(selected));
        d.tabIndex = selected ? 0 : -1;
      });

      const caption = slides[index].getAttribute('data-caption') || '';
      captionEl.textContent = caption;

      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === slides.length - 1;

      if (opts.focusDot) {
        const active = dotsWrap.querySelector("button[aria-selected='true']");
        if (active instanceof HTMLElement) active.focus();
      }
    };

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Screenshot ${i + 1} of ${slides.length}`);
      dot.addEventListener('click', () => setState(i, { focusDot: true }));
      dotsWrap.appendChild(dot);
    });

    prevBtn.addEventListener('click', () => setState(index - 1));
    nextBtn.addEventListener('click', () => setState(index + 1));

    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setState(index - 1);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setState(index + 1);
      }
    });

    const onPointerDown = (x) => {
      isPointerDown = true;
      startX = x;
      deltaX = 0;
    };

    const onPointerMove = (x) => {
      if (!isPointerDown) return;
      deltaX = x - startX;
    };

    const onPointerUp = () => {
      if (!isPointerDown) return;
      isPointerDown = false;

      const threshold = Math.min(90, viewport.clientWidth * 0.18);
      if (deltaX > threshold) setState(index - 1);
      else if (deltaX < -threshold) setState(index + 1);
    };

    viewport.addEventListener('mousedown', (e) => {
      onPointerDown(e.clientX);
    });
    window.addEventListener('mousemove', (e) => onPointerMove(e.clientX));
    window.addEventListener('mouseup', onPointerUp);

    viewport.addEventListener(
      'touchstart',
      (e) => {
        const t = e.touches[0];
        if (!t) return;
        onPointerDown(t.clientX);
      },
      { passive: true }
    );
    viewport.addEventListener(
      'touchmove',
      (e) => {
        const t = e.touches[0];
        if (!t) return;
        onPointerMove(t.clientX);
      },
      { passive: true }
    );
    viewport.addEventListener('touchend', onPointerUp);

    setState(0);
  }

  const faq = document.querySelector('[data-faq]');
  const faqItems = faq ? Array.from(faq.querySelectorAll('[data-faq-item]')) : [];
  if (faq && faqItems.length) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const openItem = (item) => {
      const btn = item.querySelector('.faq-trigger');
      const panel = item.querySelector('[data-faq-panel]');
      if (!(btn instanceof HTMLButtonElement) || !(panel instanceof HTMLElement)) return;

      const wasOpen = btn.getAttribute('aria-expanded') === 'true';
      faqItems.forEach((it) => {
        const b = it.querySelector('.faq-trigger');
        const p = it.querySelector('[data-faq-panel]');
        if (!(b instanceof HTMLButtonElement) || !(p instanceof HTMLElement)) return;
        b.setAttribute('aria-expanded', 'false');
        p.hidden = true;
        p.style.height = '';
        it.classList.remove('is-open');
      });

      if (wasOpen) return;

      panel.hidden = false;
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');

      if (prefersReduced) return;

      panel.style.height = '0px';
      const target = panel.scrollHeight;
      panel.offsetHeight;
      panel.style.transition = 'height 320ms ease';
      panel.style.height = `${target}px`;
      const done = () => {
        panel.style.height = '';
        panel.style.transition = '';
        panel.removeEventListener('transitionend', done);
      };
      panel.addEventListener('transitionend', done);
    };

    faqItems.forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      if (!(btn instanceof HTMLButtonElement)) return;
      btn.addEventListener('click', () => openItem(item));
    });
  }

  const reviewForm = document.getElementById('reviewForm');
  if (reviewForm instanceof HTMLFormElement) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameEl = document.getElementById('reviewName');
      const roleEl = document.getElementById('reviewRole');
      const headlineEl = document.getElementById('reviewHeadline');
      const messageEl = document.getElementById('reviewMessage');

      const name = nameEl instanceof HTMLInputElement ? String(nameEl.value || '').trim() : '';
      const role = roleEl instanceof HTMLInputElement ? String(roleEl.value || '').trim() : '';
      const headline = headlineEl instanceof HTMLInputElement ? String(headlineEl.value || '').trim() : '';
      const message = messageEl instanceof HTMLTextAreaElement ? String(messageEl.value || '').trim() : '';

      if (!message) {
        if (messageEl instanceof HTMLTextAreaElement) messageEl.focus();
        return;
      }

      const subject = headline ? `ETF Pulsar review: ${headline}` : 'ETF Pulsar review';
      const body = [
        headline ? `Headline: ${headline}` : null,
        name ? `Name: ${name}` : null,
        role ? `Role: ${role}` : null,
        '',
        message,
      ]
        .filter((v) => v !== null)
        .join('\n');

      const mailto = `mailto:nk.turimella@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobile();
  });
})();
