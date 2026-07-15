// CXI Services Inc. — shared front-end behaviour (display-only prototype)

document.addEventListener('DOMContentLoaded', () => {

  // Init AOS
  if (window.AOS) AOS.init({ duration: 800, once: true, offset: 60, easing: 'ease-out-cubic' });

  // Navbar scroll state
  const nav = document.querySelector('.navbar');
  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScroll);
  onScroll();

  // Mobile menu toggle
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      menuBtn.classList.toggle('is-open');
    });
  }

  // Animated stat counters
  const counters = document.querySelectorAll('[data-counter]');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const decimals = el.dataset.counter.includes('.') ? 1 : 0;
    let start = 0;
    const duration = 1800;
    const startTime = performance.now();
    const tick = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (target - start) * eased;
      el.textContent = decimals ? val.toFixed(1) + suffix : Math.floor(val).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  // Generic reveal fallback
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  // GSAP parallax hero (if present + gsap loaded)
  if (window.gsap) {
    document.querySelectorAll('[data-parallax]').forEach(el => {
      gsap.to(el, {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
      });
    });
  }

  // FAQ accordion (contact / careers pages)
  document.querySelectorAll('[data-faq-trigger]').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('[data-faq-trigger]').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.nextElementSibling.style.maxHeight = null;
        b.querySelector('.faq-icon')?.classList.remove('rotate-45');
      });
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        btn.querySelector('.faq-icon')?.classList.add('rotate-45');
      }
    });
  });

  // Job listing filter (careers page — display only, client-side)
  const jobSearch = document.getElementById('jobSearch');
  const deptFilter = document.getElementById('deptFilter');
  const locFilter = document.getElementById('locFilter');
  const jobCards = document.querySelectorAll('[data-job-card]');
  const filterJobs = () => {
    const q = (jobSearch?.value || '').toLowerCase();
    const dept = deptFilter?.value || 'all';
    const loc = locFilter?.value || 'all';
    jobCards.forEach(card => {
      const title = card.dataset.title.toLowerCase();
      const cardDept = card.dataset.dept;
      const cardLoc = card.dataset.loc;
      const match = title.includes(q) && (dept === 'all' || dept === cardDept) && (loc === 'all' || loc === cardLoc);
      card.style.display = match ? '' : 'none';
    });
  };
  [jobSearch, deptFilter, locFilter].forEach(el => el && el.addEventListener('input', filterJobs));

  // Contact form (display-only — prevent actual submission)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const successMsg = document.getElementById('formSuccess');
      if (successMsg) {
        successMsg.classList.remove('hidden');
        contactForm.reset();
      }
    });
  }

  // Booking widget step demo (display-only)
  const bookingSteps = document.querySelectorAll('[data-booking-step]');
  const bookingNextBtns = document.querySelectorAll('[data-booking-next]');
  let currentStep = 1;
  const showStep = (n) => {
    bookingSteps.forEach(s => s.classList.toggle('hidden', parseInt(s.dataset.bookingStep) !== n));
    document.querySelectorAll('[data-step-dot]').forEach(dot => {
      dot.classList.toggle('bg-[var(--red)]', parseInt(dot.dataset.stepDot) <= n);
      dot.classList.toggle('bg-gray-300', parseInt(dot.dataset.stepDot) > n);
    });
  };
  bookingNextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentStep = Math.min(currentStep + 1, bookingSteps.length);
      showStep(currentStep);
    });
  });
  if (bookingSteps.length) showStep(1);

});
