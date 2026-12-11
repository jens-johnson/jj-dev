/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                 ██        ██                     ▄▄
 *                                 ▀▀        ▀▀                     ██
 *                               ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                 ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                 ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                 ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                 ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                              ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * ██████████████████████████████████████████ public/design-v3/assets/site.js ██████████████████████████████████████████
 *
 * Interactive navigation for the mycelium design prototype.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/* eslint-disable -- Standalone design prototype mirrored from public/design-v3. */

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const themes = document.querySelectorAll('.theme-cycle');
const themeOrder = ['day', 'sunset', 'night'];
const themeIcons = {
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/>',
  sunset: '<path d="M2 18h20M4 14h2m12 0h2M12 2v3M5 6l2 2m12-2-2 2M7 14a5 5 0 0 1 10 0"/>',
  night: '<path d="M19 16.5A8 8 0 0 1 8 5a8.5 8.5 0 1 0 11 11.5Z"/>',
};
function syncTheme() {
  const current = themeOrder.includes(root.dataset.theme) ? root.dataset.theme : 'day';
  root.dataset.theme = current;
  const next = themeOrder[(themeOrder.indexOf(current) + 1) % themeOrder.length];
  const title = (value) => value[0].toUpperCase() + value.slice(1);
  themes.forEach((button) => {
    button.setAttribute('aria-label', `Theme: ${title(current)}. Switch to ${title(next)}`);
    button.querySelector('span').innerHTML =
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${themeIcons[current]}</svg>`;
  });
}
themes.forEach((button) =>
  button.addEventListener('click', () => {
    root.dataset.theme = themeOrder[(themeOrder.indexOf(root.dataset.theme) + 1) % themeOrder.length];
    try {
      localStorage.setItem('jj-v3-theme', root.dataset.theme);
    } catch {}
    syncTheme();
    render();
  }),
);
syncTheme();
const hero = document.querySelector('.hero'),
  canvas = document.querySelector('#network'),
  nodes = [...document.querySelectorAll('[data-node]')],
  detail = document.querySelector('.node-detail');
let ctx = null,
  active = null,
  points = [],
  spores = [],
  pointer = null,
  clock = 0,
  lastTouch = false,
  camera = { x: 0, y: 0 };
function show(node) {
  if (!detail || !node) return;
  active = node;
  nodes.forEach((link) => link.classList.toggle('is-current', link === node));
  document.querySelector('#node-title').textContent = node.textContent;
  document.querySelector('#node-copy').textContent = node.dataset.copy;
  document.querySelector('#node-open').href = node.getAttribute('href');
  detail.hidden = false;
  render();
}
nodes.forEach((link) => {
  link.addEventListener('focus', () => show(link));
  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') show(link);
  });
  link.addEventListener('pointerdown', (event) => {
    lastTouch = event.pointerType === 'touch';
  });
  link.addEventListener('click', (event) => {
    if (lastTouch && event.detail !== 0) {
      event.preventDefault();
      show(link);
      lastTouch = false;
    }
  });
});
function positions() {
  if (!hero) return;
  const rect = hero.getBoundingClientRect();
  points = nodes.map((link) => {
    let r = link.getBoundingClientRect();
    return { x: r.left + r.width / 2 - rect.left, y: r.top + r.height / 2 - rect.top, link };
  });
}
function pathAt(a, b, t) {
  const cx = a.x + (b.x - a.x) * 0.36,
    cy = a.y + (b.y - a.y) * 0.13;
  return {
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x,
    y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y,
  };
}
function render() {
  if (!ctx || !hero) return;
  const w = hero.clientWidth,
    h = hero.clientHeight,
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  positions();
  const style = getComputedStyle(root),
    line = style.getPropertyValue('--light').trim(),
    glow = style.getPropertyValue('--glow').trim(),
    mobile = w < 700,
    time = reduced.matches ? 0 : clock * 0.001,
    targetX = pointer && !reduced.matches ? (pointer.x / w - 0.5) * w * 0.28 : 0,
    targetY = pointer && !reduced.matches ? (pointer.y / h - 0.5) * h * 0.22 : 0;
  camera.x += (targetX - camera.x) * 0.035;
  camera.y += (targetY - camera.y) * 0.035;
  const center = { x: w * (mobile ? 0.5 : 0.68), y: h * 0.53 };
  const breathe = 1 + Math.sin(time * 0.48) * 0.065;
  const anchors = Array.from({ length: mobile ? 7 : 11 }, (_, i) => {
    const angle = (i * Math.PI * 2) / (mobile ? 7 : 11);
    const radius = 0.44 + 0.12 * Math.sin(i * 4.7 + time * 0.3);
    return {
      x: center.x + Math.cos(angle) * w * radius * breathe - camera.x + Math.sin(time * 0.35 + i) * 14,
      y: center.y + Math.sin(angle) * h * radius * breathe - camera.y + Math.cos(time * 0.4 + i * 2) * 12,
    };
  });
  ctx.strokeStyle = line;
  ctx.fillStyle = glow;
  // A loose mesh, rather than a single trunk, extends beyond the viewport.
  anchors.forEach((a, i) => {
    const b = anchors[(i + 3) % anchors.length];
    for (let j = 0; j < (mobile ? 4 : 7); j++) {
      const wave = Math.sin(time * (0.4 + j * 0.03) + i * 2 + j) * 15;
      const bendX = center.x + Math.sin(i * 3 + j) * w * 0.17 - camera.x * 0.7;
      const bendY = center.y + Math.cos(i * 2 + j) * h * 0.2 - camera.y * 0.7 + wave;
      ctx.globalAlpha = 0.12 + 0.07 * (1 + Math.sin(time * 0.8 + i + j));
      ctx.lineWidth = j === 0 ? 1.5 : 0.65;
      ctx.beginPath();
      for (let step = 0; step <= 18; step++) {
        const u = step / 18;
        const envelope = Math.sin(Math.PI * u);
        const ripple = Math.sin(u * 13 + i * 1.7 + j * 2 + time * 0.55) * envelope * (8 + j * 2);
        const spread = (j - 3) * 10;
        const x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * bendX + u * u * b.x + ripple + spread;
        const y = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * bendY + u * u * b.y + ripple * 0.6 + spread * 0.5;
        if (!step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (j === 0) {
        const t = reduced.matches ? 0.5 : (time * 0.045 + i / anchors.length) % 1;
        const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * bendX + t * t * b.x;
        const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * bendY + t * t * b.y;
        ctx.globalAlpha = 0.75;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    const pulse = 0.08 + 0.06 * (1 + Math.sin(time * 0.7 + i));
    const halo = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.min(w, h) * 0.17);
    halo.addColorStop(0, glow);
    halo.addColorStop(1, 'transparent');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(a.x, a.y, Math.min(w, h) * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = glow;
  });
  points.forEach((p, i) => {
    const proximity =
      pointer && !reduced.matches
        ? Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / (mobile ? 150 : 260))
        : 0;
    const emphasis = Math.max(proximity, p.link === active ? 1 : 0);
    p.link.style.setProperty('--emphasis', emphasis.toFixed(3));
    const a = anchors[i % anchors.length];
    ctx.globalAlpha = 0.25 + emphasis * 0.65;
    ctx.lineWidth = 0.9 + emphasis;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(center.x, center.y, p.x, p.y);
    ctx.stroke();
    const t = reduced.matches ? 0.7 : (time * 0.09 + i * 0.17) % 1;
    const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * center.x + t * t * p.x;
    const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * center.y + t * t * p.y;
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.5 + emphasis * 0.5;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 12 + emphasis * 12;
    ctx.beginPath();
    ctx.arc(x, y, 2 + emphasis * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
  if (pointer && !reduced.matches) {
    ctx.globalAlpha = 0.28;
    points.slice(0, 4).forEach((p) => {
      let dx = p.x - pointer.x,
        dy = p.y - pointer.y;
      if (Math.hypot(dx, dy) < 240) {
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.quadraticCurveTo(pointer.x + dx * 0.6, pointer.y - 25, p.x, p.y);
        ctx.stroke();
      }
    });
  }
  spores.forEach((s) => {
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.quadraticCurveTo(s.x + 12, s.y - 20, s.x + 24, s.y - 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s.x + 12, s.y - 20);
    ctx.lineTo(s.x - 4, s.y - 34);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}
if (hero && document.body.classList.contains('home')) {
  const header = document.querySelector('header.shell');
  let previousY = scrollY;
  let touchStartY = null;
  let revealOnUpwardTouch = false;
  const updateHeader = () => {
    const inHero = hero.getBoundingClientRect().bottom > 140;
    if (scrollY > previousY + 2) revealOnUpwardTouch = false;
    const focused = header.contains(document.activeElement) || document.activeElement.matches('.skip');
    document.body.classList.toggle('nav-hidden', inHero && !focused && !revealOnUpwardTouch);
    previousY = scrollY;
  };
  addEventListener('scroll', updateHeader, { passive: true });
  document.addEventListener('focusin', updateHeader);
  document.addEventListener('focusout', () => requestAnimationFrame(updateHeader));
  addEventListener(
    'touchstart',
    (event) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (event) => {
      const y = event.touches[0]?.clientY;
      if (touchStartY !== null && y !== undefined && y - touchStartY > 12) {
        revealOnUpwardTouch = true;
        updateHeader();
      }
    },
    { passive: true },
  );
  updateHeader();
  const sections = document.querySelectorAll('.section');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('in-view');
        }),
      { threshold: 0.15 },
    );
    sections.forEach((section) => observer.observe(section));
  }
}
if (hero && canvas) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      ctx = canvas.getContext('2d');
      if (!ctx) {
        canvas.hidden = true;
        return;
      }
      positions();
      render();
      if (!reduced.matches) requestAnimationFrame(tick);
    }),
  );
  function tick(t) {
    clock = t;
    render();
    if (!reduced.matches) requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', () => {
    render();
    if (!reduced.matches) requestAnimationFrame(tick);
  });
  addEventListener('resize', render);
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    let r = hero.getBoundingClientRect();
    pointer = { x: event.clientX - r.left, y: event.clientY - r.top };
  });
  hero.addEventListener('pointerleave', () => {
    pointer = null;
    if (reduced.matches) render();
  });
  hero.addEventListener('pointerdown', (event) => {
    if (event.target !== hero && event.target !== canvas) return;
    let r = hero.getBoundingClientRect();
    spores.push({ x: event.clientX - r.left, y: event.clientY - r.top });
    if (spores.length > 8) spores.shift();
    render();
  });
}
// Small transition between prototype pages; native anchors and modified clicks retain normal browser behavior.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.origin !== location.origin ||
    link.pathname === location.pathname ||
    reduced.matches
  )
    return;
  const veil = document.querySelector('.transition');
  if (!veil) return;
  event.preventDefault();
  const rect = link.getBoundingClientRect();
  veil.style.setProperty('--origin-x', `${rect.left + rect.width / 2}px`);
  veil.style.setProperty('--origin-y', `${rect.top + rect.height / 2}px`);
  veil.classList.add('show');
  setTimeout(() => {
    location.href = link.href;
  }, 240);
});
const rows = document.querySelector('#contrast-rows');
if (rows) {
  const palettes = {
    day: { bg: '#e5edcf', ink: '#172a20', muted: '#284837', light: '#33633e', surface: '#f5f8e9', focus: '#114d9a' },
    sunset: { bg: '#57362d', ink: '#fff3dc', muted: '#ffe2c2', light: '#ffca92', surface: '#70483a', focus: '#d6e8ff' },
    night: { bg: '#092720', ink: '#edffe3', muted: '#cef0d6', light: '#a7efb9', surface: '#143a2c', focus: '#d2e6ff' },
  };
  const lum = (hex) => {
    const c = hex
      .match(/[\da-f]{2}/gi)
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  for (const [name, p] of Object.entries(palettes))
    for (const [a, b, label, limit] of [
      ['ink', 'bg', 'Text / background', 4.5],
      ['ink', 'surface', 'Text / surface', 4.5],
      ['muted', 'bg', 'Muted / background', 4.5],
      ['muted', 'surface', 'Muted / surface', 4.5],
      ['light', 'bg', 'Accent / background', 4.5],
      ['light', 'surface', 'Accent / surface', 4.5],
      ['focus', 'bg', 'Focus / background', 3],
      ['focus', 'surface', 'Focus / surface', 3],
    ]) {
      let x = lum(p[a]),
        y = lum(p[b]),
        ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      let tr = document.createElement('tr');
      [name, `${label} (${p[a]} / ${p[b]})`, ratio.toFixed(2) + ':1', ratio >= limit ? 'Pass' : 'FAIL'].forEach(
        (text) => {
          let td = document.createElement('td');
          td.textContent = text;
          tr.append(td);
        },
      );
      rows.append(tr);
    }
}

const labCanvas = document.querySelector('#lab-network');
if (labCanvas) {
  const wrap = labCanvas.parentElement;
  const labCtx = labCanvas.getContext('2d');
  const items = [...wrap.querySelectorAll('[data-lab-node]')];
  const labTitle = document.querySelector('#lab-node-title');
  const labCopy = document.querySelector('#lab-node-copy');
  const labOpen = document.querySelector('#lab-node-open');
  let t = 0;
  let selected = null;
  let touch = false;
  function showLab(link) {
    selected = link;
    items.forEach((item) => item.classList.toggle('is-current', item === link));
    labTitle.textContent = link.textContent;
    labCopy.textContent = link.dataset.copy;
    labOpen.href = link.href;
    labOpen.hidden = false;
    drawLab();
  }
  items.forEach((link) => {
    link.addEventListener('focus', () => showLab(link));
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') showLab(link);
    });
    link.addEventListener('pointerdown', (event) => {
      touch = event.pointerType === 'touch';
    });
    link.addEventListener('click', (event) => {
      if (touch && event.detail !== 0) {
        event.preventDefault();
        showLab(link);
        if (matchMedia('(max-width: 700px)').matches) {
          document
            .querySelector('.lab-preview')
            .scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
        }
        touch = false;
      }
    });
  });
  function drawLab() {
    if (!labCtx) return;
    const w = wrap.clientWidth,
      h = wrap.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (labCanvas.width !== Math.round(w * dpr) || labCanvas.height !== Math.round(h * dpr)) {
      labCanvas.width = Math.round(w * dpr);
      labCanvas.height = Math.round(h * dpr);
    }
    labCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    labCtx.clearRect(0, 0, w, h);
    const bounds = wrap.getBoundingClientRect();
    const p = items.map((el) => {
      const q = el.getBoundingClientRect();
      return { x: q.left + q.width / 2 - bounds.left, y: q.top + q.height / 2 - bounds.top };
    });
    const style = getComputedStyle(root),
      line = style.getPropertyValue('--light').trim(),
      glow = style.getPropertyValue('--glow').trim();
    const players = Number(document.querySelector('#sample-players').dataset.players) || 0;
    const speed = 0.00018 + Math.min(players, 20) * 0.00007;
    labCtx.strokeStyle = line;
    labCtx.fillStyle = glow;
    // Thick uplink enters from the edge. The firewall branch is intentionally dormant.
    const edges = [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 5],
      [2, 6],
    ];
    labCtx.globalAlpha = 0.6;
    labCtx.lineWidth = 3;
    labCtx.beginPath();
    labCtx.moveTo(0, p[0].y);
    labCtx.quadraticCurveTo(p[0].x * 0.5, p[0].y - 20, p[0].x, p[0].y);
    labCtx.stroke();
    edges.forEach(([a, b], i) => {
      const hot = selected === items[b] || selected === items[a];
      labCtx.globalAlpha = hot ? 0.95 : 0.6;
      labCtx.lineWidth = i < 2 ? 3 : hot ? 2.4 : 1.4;
      labCtx.setLineDash(i === 2 ? [7, 7] : []);
      labCtx.beginPath();
      labCtx.moveTo(p[a].x, p[a].y);
      labCtx.quadraticCurveTo(p[a].x + (p[b].x - p[a].x) * 0.36, p[a].y + (p[b].y - p[a].y) * 0.13, p[b].x, p[b].y);
      labCtx.stroke();
      labCtx.setLineDash([]);
      if (i !== 2) {
        const u = reduced.matches ? 0.64 : (t * speed + i * 0.19) % 1;
        const spot = pathAt(p[a], p[b], u);
        labCtx.globalAlpha = 1;
        labCtx.shadowColor = glow;
        labCtx.shadowBlur = root.dataset.theme === 'night' ? 22 : 9;
        labCtx.beginPath();
        labCtx.arc(spot.x, spot.y, hot ? 5 : 3.5, 0, Math.PI * 2);
        labCtx.fill();
        labCtx.shadowBlur = 0;
      }
    });
    // A deterministic fruiting body and fine radial hyphae grow around the compute host.
    const center = p[2],
      branches = w < 700 ? 38 : 72;
    labCtx.globalAlpha = root.dataset.theme === 'night' ? 0.8 : 0.4;
    labCtx.lineWidth = 0.8;
    for (let i = 0; i < branches; i++) {
      const angle = i * 2.39996,
        length = 35 + Math.sqrt(i / branches) * Math.min(w, h) * 0.29;
      const x = center.x + Math.cos(angle) * length,
        y = center.y + Math.sin(angle) * length;
      labCtx.beginPath();
      labCtx.moveTo(center.x, center.y);
      labCtx.quadraticCurveTo(
        center.x + Math.cos(angle + 0.2) * length * 0.55,
        center.y + Math.sin(angle + 0.2) * length * 0.55,
        x,
        y,
      );
      labCtx.stroke();
      if (i % 3 === 0) {
        labCtx.beginPath();
        labCtx.moveTo(x, y);
        labCtx.lineTo(x + Math.cos(angle + 0.7) * 20, y + Math.sin(angle + 0.7) * 20);
        labCtx.stroke();
      }
    }
    labCtx.globalAlpha = root.dataset.theme === 'night' ? 0.8 : 0.42;
    labCtx.shadowColor = glow;
    labCtx.shadowBlur = root.dataset.theme === 'night' ? 30 : 10;
    for (let i = 0; i < 25; i++) {
      const a = i * 2.39996,
        r = Math.sqrt(i / 25) * 35;
      labCtx.beginPath();
      labCtx.arc(center.x + Math.cos(a) * r, center.y + Math.sin(a) * r, 2.5 + (i % 3), 0, Math.PI * 2);
      labCtx.fill();
    }
    labCtx.shadowBlur = 0;
    labCtx.globalAlpha = 1;
  }
  function tickLab(now) {
    t = now;
    drawLab();
    if (!reduced.matches) requestAnimationFrame(tickLab);
  }
  requestAnimationFrame(() => {
    drawLab();
    if (!reduced.matches) requestAnimationFrame(tickLab);
  });
  addEventListener('resize', drawLab);
  themes.forEach((button) => button.addEventListener('click', drawLab));
  reduced.addEventListener('change', () => {
    drawLab();
    if (!reduced.matches) requestAnimationFrame(tickLab);
  });
}
