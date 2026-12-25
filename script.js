/* ============================================================
   SUJAL SRIVASTAVA — PORTFOLIO v2
   Vanilla JS · no dependencies
   ============================================================ */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─────────────────────────────────────
     1. THEME TOGGLE  (dark / light)
  ───────────────────────────────────── */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'dark';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ─────────────────────────────────────
     2. MOBILE NAV
  ───────────────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  function closeNav() {
    if (!navToggle || !navLinks) return;
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    // close after clicking a link
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', closeNav)
    );
  }

  /* ─────────────────────────────────────
     3. SCROLL REVEAL  (IntersectionObserver)
  ───────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // small stagger for siblings revealed together
          setTimeout(() => entry.target.classList.add('visible'), i * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => io.observe(el));
  }

  /* ─────────────────────────────────────
     4. HERO TYPEWRITER
  ───────────────────────────────────── */
  const typeEl = document.getElementById('typewriter');
  const phrases = [
    'Web Developer',
    'CS Undergraduate',
    'Open Source Contributor',
    'Full-Stack Developer',
  ];

  if (typeEl && !prefersReduced) {
    let phraseIdx = 0, charIdx = 0, deleting = false;

    function tick() {
      const current = phrases[phraseIdx];
      if (deleting) {
        charIdx--;
        typeEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 45);
      } else {
        charIdx++;
        typeEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 80);
      }
    }
    tick();
  } else if (typeEl) {
    typeEl.textContent = phrases[0];
  }

  /* ─────────────────────────────────────
     5. STAT COUNT-UP
  ───────────────────────────────────── */
  const statNums = document.querySelectorAll('.stat-num');

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    if (prefersReduced) { el.textContent = target + suffix; return; }
    const duration = 1200;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (statNums.length) {
    if ('IntersectionObserver' in window) {
      const statIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      statNums.forEach(el => statIO.observe(el));
    } else {
      statNums.forEach(animateCount);
    }
  }

  /* ─────────────────────────────────────
     6. PROJECT MODAL
  ───────────────────────────────────── */
  const modal       = document.getElementById('modal');
  const modalClose  = document.getElementById('modalClose');
  const modalName   = document.getElementById('modalName');
  const modalId     = document.getElementById('modalId');
  const modalDesc   = document.getElementById('modalDesc');
  const modalTags   = document.getElementById('modalTags');
  const modalGithub = document.getElementById('modalGithub');
  const modalDemo   = document.getElementById('modalDemo');
  const cards       = document.querySelectorAll('.project-card');
  let lastFocused = null;

  function openModal(card) {
    lastFocused = card;
    modalName.textContent = card.dataset.name || '';
    modalId.textContent   = card.querySelector('.project-id')?.textContent || '';
    modalDesc.textContent = card.dataset.desc || '';

    modalTags.innerHTML = '';
    (card.dataset.tags || '').split(',').map(s => s.trim()).filter(Boolean).forEach(t => {
      const span = document.createElement('span');
      span.className = 'chip';
      span.textContent = t;
      modalTags.appendChild(span);
    });

    modalGithub.href = card.dataset.github || '#';
    modalDemo.href   = card.dataset.demo || '#';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  cards.forEach(card => {
    card.addEventListener('click', () => openModal(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
  });

  /* ─────────────────────────────────────
     7. INTERACTIVE MINI-TERMINAL
  ───────────────────────────────────── */
  const termInput = document.getElementById('terminalInput');
  const termBody  = document.getElementById('terminalBody');

  const commands = {
    help: 'commands: help · whoami · skills · projects · contact · social · clear',
    whoami: 'Sujal Srivastava — Web Developer · B.Tech in Computer Science Engineering at DIT University, Dehradun, Uttarakhand · CGPA 8.3/10',
    skills: 'C · Java · JavaScript · Python · SQL · HTML5 · CSS3 · Responsive Design · UI/UX · Node.js · Express.js · REST APIs · MySQL · MongoDB · SQLite · Turso (LibSQL) · Data Structures · Algorithms · OOP · Git · GitHub · VS Code · Postman',
    projects: 'Family Tree · Restaurant Management System · Portfolio Website · Eventora · Smart Attendance System · Web Calculator  →  scroll to #projects',
    contact: 'sujal.srivastava29@gmail.com  ·  +91 86042 00290  ·  github.com/ssislive  ·  linkedin.com/in/sujalsri29',
    social: 'github.com/ssislive  ·  linkedin.com/in/sujalsri29',
  };

  function termPrint(text) {
    const line = document.createElement('div');
    line.className = 't-output';
    line.style.paddingLeft = '1rem';
    line.textContent = text;
    termBody.insertBefore(line, termInput.closest('.t-line'));
  }

  if (termInput && termBody) {
    termInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const raw = termInput.value.trim();
      const cmd = raw.toLowerCase();
      const echo = document.createElement('div');
      echo.className = 't-line';
      echo.innerHTML = '<span class="t-prompt">$</span> <span class="t-cmd">' + escapeHtml(raw) + '</span>';
      termBody.insertBefore(echo, termInput.closest('.t-line'));

      if (cmd === 'clear') {
        // remove all printed lines except the input row
        Array.from(termBody.querySelectorAll('.t-output, .t-line')).forEach(n => {
          if (!n.contains(termInput)) n.remove();
        });
      } else if (cmd === '') {
        // no-op
      } else if (commands[cmd]) {
        termPrint(commands[cmd]);
      } else {
        termPrint('command not found: ' + raw + "  —  type 'help'");
      }
      termInput.value = '';
      termBody.scrollTop = termBody.scrollHeight;
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  /* ─────────────────────────────────────
     8. CONTACT FORM
        - If action is still the placeholder,
          fall back to a mailto: link.
        - Otherwise POST via fetch (Formspree).
  ───────────────────────────────────── */
  const form   = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const action = form.getAttribute('action') || '';
      const isPlaceholder = action.indexOf('your-id-here') !== -1;

      // simple validation
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !email || !message) {
        setStatus('Please fill in all fields.', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('Please enter a valid email address.', 'error');
        return;
      }

      // Fallback: no backend configured → open mail client
      if (isPlaceholder) {
        const subject = encodeURIComponent('Portfolio contact from ' + name);
        const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
        window.location.href = 'mailto:sujal.srivastava29@gmail.com?subject=' + subject + '&body=' + body;
        setStatus('Opening your email client… (set up Formspree to enable in-page sending.)', '');
        return;
      }

      // Real submit via Formspree
      setStatus('Sending…', '');
      try {
        const res = await fetch(action, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(form),
        });
        if (res.ok) {
          setStatus('Message sent — thank you! I\'ll reply soon.', 'success');
          form.reset();
        } else {
          setStatus('Something went wrong. Please email me directly.', 'error');
        }
      } catch (err) {
        setStatus('Network error. Please email me directly.', 'error');
      }
    });
  }

  function setStatus(msg, type) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'form-status' + (type ? ' ' + type : '');
  }

  /* ─────────────────────────────────────
     9. NAV SHADOW ON SCROLL
  ───────────────────────────────────── */
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => {
      nav.style.boxShadow = window.scrollY > 20
        ? '0 4px 24px rgba(0,0,0,0.18)'
        : 'none';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

})();
