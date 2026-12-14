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
 * ███████████████████████████████████ #components/widgets/home/mycelium/network.ts ████████████████████████████████████
 *
 * Decorative Home field with visibility and motion controls.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/** Coordinates relative to the hero. */
interface IPoint {
  /* Horizontal position in CSS pixels */
  x: number;
  /* Vertical position in CSS pixels */
  y: number;
}

/** Attach the decorative field after paint and return a route cleanup function. */
export function mountNetwork(hero: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  if (!context) {
    return (): void => {
      canvas.hidden = true;
    };
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = { x: 0, y: 0 };
  let pointer: IPoint | null = null;
  const spores: (IPoint & { born: number })[] = [];
  let frame = 0;
  let visible = false;
  const links = Array.from(hero.querySelectorAll<HTMLAnchorElement>('[data-node]'));
  let points: (IPoint & { link: HTMLAnchorElement })[] = [];

  /** Measure stationary list items independently of animated link transforms. */
  function measure(): void {
    const bounds = hero.getBoundingClientRect();
    points = links.map((link) => {
      const rect = (link.parentElement ?? link).getBoundingClientRect();
      return {
        link,
        x: rect.left + rect.width / 2 - bounds.left,
        y: rect.top + rect.height / 2 - bounds.top,
      };
    });
    schedule();
  }
  /** Only retain strand paths while a pulse needs them. */
  function activeMesh(clock: number): Path2D | null {
    if (reduced.matches) {
      spores.length = 0;
    }
    while (spores[0] && clock - spores[0].born >= 2200) {
      spores.shift();
    }
    return spores.length ? new Path2D() : null;
  }

  /** Sweep a bright band over the strands as the new growth recedes. */
  function drawSpores(
    ctx: CanvasRenderingContext2D,
    mesh: Path2D,
    clock: number,
    line: string,
    glow: string,
    ink: string,
  ): void {
    const { clientWidth: w, clientHeight: h } = hero;
    for (const spore of spores) {
      const age = Math.max(0, clock - spore.born) / 2200;
      const radius = age * Math.min(920, Math.hypot(w, h));
      const { x, y } = spore;
      const band = ctx.createRadialGradient(x, y, Math.max(0, radius - 90), x, y, radius + 90);
      band.addColorStop(0, 'transparent');
      band.addColorStop(0.5, ink);
      band.addColorStop(1, 'transparent');
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = band;
      ctx.lineWidth = 2.6;
      ctx.stroke(mesh);
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = line;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 10;
      for (let arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);
        const reach = (68 + 22 * Math.cos(arm * 4)) * Math.sin((Math.min(1, age * 3) * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(reach * 0.55, reach * 0.36, reach, 0);
        ctx.moveTo(reach * 0.52, reach * 0.18);
        ctx.lineTo(reach * 0.74, reach * 0.44);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /** Draw the breathing mesh and its four focus paths. */
  function render(clock: number): void {
    const ctx = context;
    if (!ctx) {
      return;
    }
    const w = hero.clientWidth,
      h = hero.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const style = getComputedStyle(hero),
      line = style.getPropertyValue('--color-mycelium-accent').trim(),
      glow = style.getPropertyValue('--color-mycelium-glow').trim(),
      mobile = w < 700,
      time = reduced.matches ? 0 : clock * 0.001,
      targetX = pointer && !reduced.matches ? (pointer.x / w - 0.5) * w * 0.38 : 0,
      targetY = pointer && !reduced.matches ? (pointer.y / h - 0.5) * h * 0.32 : 0;
    if (reduced.matches) {
      camera.x = 0;
      camera.y = 0;
    }
    camera.x += (targetX - camera.x) * 0.035;
    camera.y += (targetY - camera.y) * 0.035;
    const center = { x: w * (mobile ? 0.5 : 0.68), y: h * 0.53 };
    const breathe = 1 + Math.sin(time * 0.63) * 0.105;
    const anchors = Array.from({ length: mobile ? 7 : 11 }, (_, i) => {
      const angle = (i * Math.PI * 2) / (mobile ? 7 : 11);
      const radius = 0.48 + 0.14 * Math.sin(i * 4.7 + time * 0.3);
      return {
        x: center.x + Math.cos(angle) * w * radius * breathe - camera.x + Math.sin(time * 0.46 + i) * 28,
        y: center.y + Math.sin(angle) * h * radius * breathe - camera.y + Math.cos(time * 0.55 + i * 2) * 25,
      };
    });
    ctx.strokeStyle = line;
    ctx.fillStyle = glow;
    const mesh = activeMesh(clock);

    // Continue strands through each edge, with their endpoints outside the camera.
    anchors.forEach((a, i) => {
      const angle = (2 * Math.PI * i) / anchors.length;
      const x = w * (0.5 + 1.22 * Math.cos(angle)) - camera.x;
      const y = h * (0.5 + 1.22 * Math.sin(angle)) - camera.y;
      for (let j = 0; j < (mobile ? 4 : 7); j++) {
        const path = new Path2D();
        const drift = Math.sin(time * 0.65 + i + j) * 0.14;
        path.moveTo(a.x, a.y);
        path.bezierCurveTo(
          a.x + w * drift,
          a.y + h * (j - 3) * 0.06,
          w * (0.39 + 0.08 * j) - camera.x,
          h * (0.52 + drift) - camera.y,
          x,
          y,
        );
        ctx.globalAlpha = 0.13 + 0.04 * Math.cos(i + j + time);
        ctx.lineWidth = j === 0 ? 1.4 : 0.8;
        ctx.stroke(path);
        mesh?.addPath(path);
      }
    });
    anchors.forEach((a, i) => {
      const b = anchors[(i + 3) % anchors.length] ?? center;
      for (let j = 0; j < (mobile ? 4 : 7); j++) {
        const wave = Math.sin(time * (0.4 + j * 0.03) + i * 2 + j) * 15;
        const bendX = center.x + Math.sin(i * 3 + j) * w * 0.17 - camera.x * 0.7;
        const bendY = center.y + Math.cos(i * 2 + j) * h * 0.2 - camera.y * 0.7 + wave;
        ctx.globalAlpha = 0.12 + 0.07 * (1 + Math.sin(time * 0.8 + i + j));
        ctx.lineWidth = j === 0 ? 1.5 : 0.65;
        const strand = new Path2D();
        for (let step = 0; step <= 18; step++) {
          const u = step / 18;
          const envelope = Math.sin(Math.PI * u);
          const ripple = Math.sin(u * 13 + i * 1.7 + j * 2 + time * 0.55) * envelope * (8 + j * 2);
          const spread = (j - 3) * 10;
          const x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * bendX + u * u * b.x + ripple + spread;
          const y = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * bendY + u * u * b.y + ripple * 0.6 + spread * 0.5;
          if (!step) {
            strand.moveTo(x, y);
          } else {
            strand.lineTo(x, y);
          }
        }
        ctx.stroke(strand);
        mesh?.addPath(strand);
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
      const emphasis = Math.max(proximity, p.link.classList.contains('is-current') ? 1 : 0);
      if (p.link.style.getPropertyValue('--emphasis') !== emphasis.toFixed(3)) {
        p.link.style.setProperty('--emphasis', emphasis.toFixed(3));
      }
      const a = anchors[i % anchors.length] ?? center;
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
    const cursor = pointer;
    if (cursor && !reduced.matches) {
      ctx.globalAlpha = 0.28;
      points.slice(0, 4).forEach((p) => {
        const dx = p.x - cursor.x,
          dy = p.y - cursor.y;
        if (Math.hypot(dx, dy) < 240) {
          ctx.beginPath();
          ctx.moveTo(cursor.x, cursor.y);
          ctx.quadraticCurveTo(cursor.x + dx * 0.6, cursor.y - 25, p.x, p.y);
          ctx.stroke();
        }
      });
    }
    if (mesh) {
      drawSpores(ctx, mesh, clock, line, glow, style.getPropertyValue('--color-mycelium-ink').trim());
    }
    ctx.globalAlpha = 1;
  }
  /** Render a single frame for reduced motion and pause outside the viewport. */
  function schedule(): void {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) {
      return;
    }
    frame = requestAnimationFrame((clock) => {
      render(clock);
      if (!reduced.matches) {
        schedule();
      }
    });
  }
  const controller = new AbortController();
  const { signal } = controller;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    schedule();
  });
  visibility.observe(hero);
  const size = new ResizeObserver(measure);
  size.observe(hero);
  const theme = new MutationObserver(schedule);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  for (const link of links) {
    theme.observe(link, { attributes: true, attributeFilter: ['class'] });
  }
  document.addEventListener('visibilitychange', schedule, { signal });
  reduced.addEventListener('change', schedule, { signal });
  hero.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || reduced.matches) {
        return;
      }
      const rect = hero.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    },
    { signal },
  );
  hero.addEventListener(
    'pointerleave',
    () => {
      pointer = null;
    },
    { signal },
  );
  hero.addEventListener(
    'click',
    (event) => {
      if (event.target !== hero || reduced.matches) {
        return;
      }
      const rect = hero.getBoundingClientRect();
      spores.push({
        born: performance.now(),
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
      if (spores.length > 4) {
        spores.shift();
      }
    },
    { signal },
  );
  measure();
  return (): void => {
    visible = false;
    cancelAnimationFrame(frame);
    controller.abort();
    theme.disconnect();
    visibility.disconnect();
    size.disconnect();
  };
}
