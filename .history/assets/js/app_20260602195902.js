/* Robinson Tech Professional Portfolio - vanilla JS */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function initYear() {
  const el = $('#year');
  if (el) el.textContent = String(new Date().getFullYear());
}

function initNav() {
  const toggle = $('[data-nav-toggle]');
  const links = $('[data-nav-links]');
  if (!toggle || !links) return;

  const setExpanded = (expanded) => {
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    setExpanded(isOpen);
  });

  // Close menu on link click (mobile)
  $$('a[data-route]', links).forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      setExpanded(false);
    });
  });
}

function initSlideshow() {
  const root = $('[data-slideshow]');
  if (!root) return;

  const slidesWrap = $('[data-slides]', root);
  const slides = $$('[data-slide]', slidesWrap);
  const prev = $('[data-prev]', root);
  const next = $('[data-next]', root);
  const dotsWrap = $('[data-dots]', root);

  if (!slides.length) return;

  let index = 0;
  let timer = null;
  const intervalMs = 4200;

  const renderDots = () => {
    dotsWrap.innerHTML = '';
    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dot' + (i === index ? ' active' : '');
      btn.setAttribute('aria-label', `Go to slide ${i + 1}`);
      btn.addEventListener('click', () => goTo(i, true));
      dotsWrap.appendChild(btn);
    });
  };

  const goTo = (i, restartTimer = false) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === index));
    $$('.dot', dotsWrap).forEach((d, idx) => d.classList.toggle('active', idx === index));

    if (restartTimer) {
      stop();
      start();
    }
  };

  const start = () => {
    if (timer) return;
    timer = setInterval(() => goTo(index + 1), intervalMs);
  };
  const stop = () => {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  };

  prev?.addEventListener('click', () => goTo(index - 1, true));
  next?.addEventListener('click', () => goTo(index + 1, true));
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);

  renderDots();
  slides.forEach((s, i) => s.classList.toggle('active', i === 0));
  start();
}

function initProjects() {
  const grid = $('[data-projects]');
  if (!grid) return;

  const projects = [
    {
      title: 'Personal Portfolio System',
      description: 'A modern professional portfolio with fast navigation, sections, and contact UX.',
      technologies: ['HTML5', 'CSS3', 'JavaScript'],
      status: 'Completed',
      objectives: ['Showcase skills clearly', 'Provide easy navigation', 'Present projects professionally']
    },
    {
      title: 'School Management System',
      description: 'Student and teacher management platform to organize academic operations.',
      technologies: ['PHP', 'MySQL', 'Web UI'],
      status: 'Ongoing',
      objectives: ['Simplify enrollment', 'Centralize records', 'Support admin workflows']
    },
    {
      title: 'Investment System',
      description: 'Online investment management concept for planning and tracking contributions.',
      technologies: ['JavaScript', 'Backend APIs (concept)', 'Secure design'],
      status: 'Planned',
      objectives: ['Provide dashboards', 'Improve decision visibility', 'Maintain data integrity']
    },
    {
      title: 'Cyber Café Management System',
      description: 'Customer and printing management system for service tracking and productivity.',
      technologies: ['Web application', 'Database-driven design'],
      status: 'Completed',
      objectives: ['Track services', 'Organize billing', 'Reduce manual work']
    },
    {
      title: 'Network Monitoring System',
      description: 'Tracks network performance and devices with operational insights.',
      technologies: ['Networking concepts', 'Monitoring UI'],
      status: 'Ongoing',
      objectives: ['Identify issues early', 'Visualize device status', 'Improve reliability']
    },
    {
      title: 'E-commerce Website',
      description: 'Buying and selling platform with product listings and customer flow design.',
      technologies: ['Frontend', 'APIs (concept)'],
      status: 'Completed',
      objectives: ['Support browsing', 'Create a clean checkout experience', 'Improve conversion UX']
    }
  ];

  const cardTpl = (p) => `
    <article class="project card">
      <div class="project-top">
        <div class="project-icon" aria-hidden="true">⛭</div>
        <div>
          <h3>${escapeHtml(p.title)}</h3>
          <span class="status ${p.status.toLowerCase().replace(/\s+/g,'-')}">${escapeHtml(p.status)}</span>
        </div>
      </div>
      <p class="muted">${escapeHtml(p.description)}</p>
      <div class="hr"></div>
      <div class="project-meta">
        <div>
          <div class="meta-label">Technologies</div>
          <div class="chips small">
            ${p.technologies.map(t => `<span class="chip">${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
        <div>
          <div class="meta-label">Objectives</div>
          <ul class="list">
            ${p.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </article>
  `;

  grid.innerHTML = projects.map(cardTpl).join('');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  const note = $('#contactNote');

  const getErrorEl = (name) => $(`[data-error-for="${name}"]`, form);

  const setError = (name, msg) => {
    const el = getErrorEl(name);
    if (!el) return;
    el.textContent = msg || '';
  };

  const validate = () => {
    const data = Object.fromEntries(new FormData(form).entries());

    const errors = {
      fullName: '',
      email: '',
      subject: '',
      message: ''
    };

    const fullName = String(data.fullName || '').trim();
    const email = String(data.email || '').trim();
    const subject = String(data.subject || '').trim();
    const message = String(data.message || '').trim();

    if (fullName.length < 2) errors.fullName = 'Please enter your full name.';

    if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please enter a valid email address.';

    if (subject.length < 3) errors.subject = 'Subject must be at least 3 characters.';

    if (message.length < 10) errors.message = 'Message must be at least 10 characters.';

    Object.entries(errors).forEach(([k, v]) => setError(k, v));

    const ok = Object.values(errors).every(v => !v);
    return { ok, data };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    note.textContent = '';

    const { ok, data } = validate();
    if (!ok) {
      note.textContent = 'Fix the highlighted fields and try again.';
      return;
    }

    // Basic client-side security: only URL-encode; email client handles content.
    const to = 'robinson.tech@example.com';
    const subject = encodeURIComponent(`[Portfolio] ${data.subject}`);
    const body = encodeURIComponent(
      `Name: ${data.fullName}\nEmail: ${data.email}\n\nMessage:\n${data.message}`
    );

    // Send SMS to phone via backend endpoint (best-effort).
    // If SMS fails, we still open the email client.
    const smsEndpoint = 'api/send_sms.php';
    const smsTo = '+254700025814';
    const smsText = `New contact message: ${data.subject} (from: ${data.fullName})`;

    fetch(smsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: smsTo, message: smsText })
    })
      .then(() => {})
      .catch(() => {});

    // Open mail client
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    note.textContent = 'Opening your email client…';
  });
}

function initElevateHeader() {
  const header = document.querySelector('[data-elevate]');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initHomeTypewriter() {
  const root = document.querySelector('.hero-typewriter');
  if (!root) return;

  const wordEl = root.querySelector('.typewriter-word');
  if (!wordEl) return;

  const phrases = ['IT Support', 'Cybersecurity', 'Software Engineering', 'Networking', 'IT Consultancy'];
  const phraseColors = ['blue', 'pink', 'green', 'amber', 'blue'];

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    wordEl.textContent = phrases[0];
    wordEl.dataset.color = phraseColors[0];
    return;
  }


  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const typeSpeed = 62;
  const deleteSpeed = 40;
  const holdMs = 900;

  let timer = null;

  const step = () => {
    const current = phrases[phraseIndex];
    const color = phraseColors[phraseIndex];

    if (!isDeleting) {
      charIndex++;
      wordEl.textContent = current.slice(0, charIndex);
      wordEl.dataset.color = color;

      if (charIndex >= current.length) {
        isDeleting = true;
        timer = setTimeout(step, holdMs);
        return;
      }
      timer = setTimeout(step, typeSpeed);
      return;
    }

    // deleting
    charIndex--;
    wordEl.textContent = current.slice(0, Math.max(0, charIndex));
    if (charIndex <= 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      timer = setTimeout(step, 160);
      return;
    }

    timer = setTimeout(step, deleteSpeed);
  };

  // Start with initial phrase already in markup.
  // Set initial color (for the initial phrase already in markup)
  wordEl.dataset.color = phraseColors[phraseIndex];

  timer = setTimeout(step, 250);
}

document.addEventListener('DOMContentLoaded', () => {

  initYear();
  initNav();
  initSlideshow();
  initProjects();
  initContactForm();
  initElevateHeader();
  initHomeTypewriter();
});



