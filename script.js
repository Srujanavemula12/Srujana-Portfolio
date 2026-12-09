// Sidebar navigation
const sidebar = document.querySelector('.sidebar');
const menuButton = document.querySelector('.menu-toggle');
const closeSidebar = () => {
  sidebar?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
};
menuButton?.addEventListener('click', () => {
  const opened = sidebar.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(opened));
});
document.addEventListener('click', event => {
  if (!sidebar?.classList.contains('open')) return;
  if (!sidebar.contains(event.target) && !menuButton?.contains(event.target)) closeSidebar();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeSidebar();
});
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', closeSidebar);
});

// Reveal sections as they enter the viewport.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

// Highlight the current sidebar section.
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
if ('IntersectionObserver' in window) {
  const activeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  sections.forEach(section => activeObserver.observe(section));
}

// Light/dark theme switch.
const themeButton = document.querySelector('.theme-toggle');
themeButton?.addEventListener('click', () => {
  document.body.classList.toggle('soft-theme');
  themeButton.textContent = document.body.classList.contains('soft-theme') ? '☀' : '☾';
});

// Animated role typewriter. Respects reduced-motion settings.
const typedRole = document.querySelector('.typed-role');
if (typedRole && !reduceMotion) {
  const roles = ['Fresher · Python & AI Developer', 'Entry-Level Python Developer', 'AI & NLP Enthusiast'];
  let roleIndex = 0, charIndex = roles[0].length, deleting = false;
  const typeNext = () => {
    const current = roles[roleIndex];
    if (!deleting) {
      charIndex++;
      typedRole.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) { deleting = true; setTimeout(typeNext, 1500); return; }
    } else {
      charIndex--;
      typedRole.textContent = current.slice(0, charIndex);
      if (charIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
    }
    setTimeout(typeNext, deleting ? 38 : 68);
  };
  setTimeout(typeNext, 1800);
}

// Scroll progress bar.
const progress = document.querySelector('.scroll-progress span');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const value = max > 0 ? (window.scrollY / max) * 100 : 0;
  if (progress) progress.style.width = `${value}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Subtle cursor glow and card tilt on fine pointers only.
const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion) {
  window.addEventListener('pointermove', event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion) {
  document.querySelectorAll('.skill-card, .project-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// Lightweight ambient particle field; no external library required.
const canvas = document.getElementById('particle-canvas');
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext('2d');
  let particles = [], width = 0, height = 0, raf = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(65, Math.max(24, Math.floor(width / 22)));
    particles = Array.from({length: count}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.5 + .35, vx: (Math.random() - .5) * .22,
      vy: (Math.random() - .5) * .2, phase: Math.random() * Math.PI * 2
    }));
  };
  const draw = time => {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -5) p.x = width + 5; if (p.x > width + 5) p.x = -5;
      if (p.y < -5) p.y = height + 5; if (p.y > height + 5) p.y = -5;
      const alpha = .25 + (Math.sin(time * .0008 + p.phase) + 1) * .22;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(178,151,255,${alpha})`; ctx.fill();
    });
    raf = requestAnimationFrame(draw);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!raf) raf = requestAnimationFrame(draw);
  });
  raf = requestAnimationFrame(draw);
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
