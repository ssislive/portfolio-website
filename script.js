(() => {
  'use strict';

  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function updateThemeLabel() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  }
  updateThemeLabel();
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    updateThemeLabel();
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  });

  // Mobile navigation
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const closeNav = () => navToggle.setAttribute('aria-expanded', 'false');

  navToggle.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', String(navToggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!navToggle.contains(event.target)) closeNav();
  });
  document.addEventListener('focusin', event => {
    if (!navToggle.contains(event.target) && !navLinks.contains(event.target)) closeNav();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
      navToggle.focus();
    }
  });
  matchMedia('(max-width: 860px)').addEventListener('change', closeNav);

  // Project details use the same copy and links as the project cards.
  const modal = document.getElementById('modal');
  document.querySelectorAll('.show-details').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.project-card');
      document.getElementById('modalName').textContent = card.querySelector('.project-name').textContent;
      document.getElementById('modalDesc').textContent = card.querySelector('.project-desc').textContent;
      document.getElementById('modalDetail').textContent = card.querySelector('.project-detail').textContent;
      document.getElementById('modalTags').textContent = card.querySelector('.project-tags').textContent;
      const links = Array.from(card.querySelectorAll('a'), link => link.cloneNode(true));
      document.getElementById('modalLinks').replaceChildren(...links);
      modal.showModal();
    });
  });
  document.getElementById('modalClose').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });

  // Read commands from the displayed portfolio so future edits stay in sync.
  const terminal = document.getElementById('terminalBody');
  const input = document.getElementById('terminalInput');
  const history = document.getElementById('terminalHistory');
  const read = selector => Array.from(document.querySelectorAll(selector),
    element => element.textContent.trim().replace(/\s+/g, ' ')).join(' · ');
  const commands = new Map([
    ['help', () => [...commands.keys()].join(' · ')],
    ['whoami', () => read('#heroName, #typewriter, .location')],
    ['education', () => read('#education p')],
    ['projects', () => read('.project-name')],
    ['experience', () => read('.timeline-item h3, .timeline-role')],
    ['skills', () => read('.skills-list dd')],
    ['certifications', () => read('#certifications li')],
    ['contact', () => Array.from(document.querySelectorAll('.contact-link:not([download])'),
      link => link.getAttribute('href').replace(/^(mailto|tel):/, '')).join(' · ')],
    ['social', () => Array.from(document.querySelectorAll('.hero-links a[href^="https"]'),
      a => a.href).join(' · ')],
    ['clear', () => {
      terminal.querySelectorAll(':scope > .t-output, :scope > .t-line:first-child').forEach(el => el.remove());
      history.replaceChildren();
    }]
  ]);

  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;

    const echo = document.createElement('div');
    echo.className = 't-line';
    echo.textContent = '$ ' + raw;
    history.append(echo);
    const command = commands.get(raw.toLowerCase());
    const response = command ? command() : 'Unknown command. Type "help" to see available commands.';
    if (response) {
      const line = document.createElement('div');
      line.className = 't-output';
      line.textContent = response;
      history.append(line);
    }
    terminal.scrollTop = terminal.scrollHeight;
  });

  // The static site prepares a draft in the visitor's email app.
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const name = fields.get('name').trim();
    const email = fields.get('email').trim();
    const message = fields.get('message').trim();
    if (!name || !message) {
      status.textContent = 'Please enter your name and a message.';
      return;
    }
    const subject = encodeURIComponent('Portfolio enquiry from ' + name);
    const body = encodeURIComponent(message + '\n\n' + name + ' (' + email + ')');
    window.location.href = form.action + '?subject=' + subject + '&body=' + body;
    status.textContent = 'Send the draft in your email app. If it didn’t open, use the email address listed here.';
  });
})();
