// Keep stars at native display resolution while the fluid runs at a lower resolution.
export function starlight(canvas: HTMLCanvasElement, initialPause: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const c = ctx;
  let paused = initialPause,
    w = 1,
    h = 1,
    t = 0,
    frame = 0,
    last = 0,
    seed = 95;
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const stars = Array.from({ length: 4100 }, (_, i) => {
    const u = rand();
    const v =
      i % 2 === 0
        ? rand()
        : 0.59 -
          (u - 0.68) * 1.12 -
          0.09 * Math.sin(7 * u + 0.27) +
          (rand() + rand() + rand() - 1.5) * 0.37;
    const r = 0.32 + Math.pow(rand(), 8) * 1.23;
    return { u, v, r, f: rand() * 6, a: 0.32 + 0.66 * rand(), tone: rand() };
  });
  const sparks = Array.from({ length: 176 }, () => ({
    angle: rand() * 6.283,
    len: rand() ** 2,
    size: 0.5 + rand() * 1.7,
  }));
  let pulse: { x: number; y: number; start: number } | null = null;
  function star(
    x: number,
    y: number,
    r: number,
    alpha: number,
    warm: boolean,
    spikes: boolean,
  ) {
    c.globalAlpha = alpha;
    c.fillStyle = warm ? '#ffdfac' : '#e1faff';
    if (r < 0.84) {
      c.fillRect(x, y, r * 1.5, r * 1.5);
      return;
    }
    if (spikes) {
      const halo = c.createRadialGradient(x, y, 0, x, y, r * 10);
      halo.addColorStop(0, warm ? '#ffd290' : '#dfffff');
      halo.addColorStop(0.18, warm ? '#ffb65364' : '#8befff5e');
      halo.addColorStop(1, 'transparent');
      c.fillStyle = halo;
      c.fillRect(x - r * 10, y - r * 10, r * 20, r * 20);
      c.fillStyle = warm ? '#ffdfa6' : '#cbffff';
      c.beginPath();
      c.moveTo(x - r * 4.8, y);
      c.lineTo(x - r * 0.42, y - r * 0.42);
      c.lineTo(x, y - r * 6);
      c.lineTo(x + r * 0.42, y - r * 0.42);
      c.lineTo(x + r * 4.8, y);
      c.lineTo(x + r * 0.42, y + r * 0.42);
      c.lineTo(x, y + r * 6);
      c.lineTo(x - r * 0.42, y + r * 0.42);
      c.fill();
      c.fillStyle = '#fffdf4';
    }
    c.beginPath();
    c.arc(x, y, r * 0.83, 0, 2 * Math.PI);
    c.fill();
  }
  function streak(x: number, y: number, len: number, brightness: number) {
    const g = c.createLinearGradient(x, y, x + len, y - len * 0.48);
    g.addColorStop(0, '#ffe8bb');
    g.addColorStop(0.24, '#ffd69a82');
    g.addColorStop(1, 'transparent');
    c.strokeStyle = g;
    c.lineWidth = 0.9;
    c.globalAlpha = brightness;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + len, y - len * 0.48);
    c.stroke();
    star(x, y, 1.15, brightness, true, true);
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = now - last;
    if (dt < 32) {
      schedule();
      return;
    }
    if (document.querySelector('.instrument.expanded')) {
      if (!paused || pulse) schedule();
      return;
    }
    if (!paused) t += Math.min(0.065, dt * 0.001);
    last = now;
    x += (dx - x) * 0.057;
    y += (dy - y) * 0.057;
    c.clearRect(0, 0, w, h);
    const total = Math.min(stars.length, Math.round((w * h) / 228 + 760));
    const a = pulse ? (now - pulse.start) / 1750 : 2;
    if (a >= 1) pulse = null;
    for (let i = 0; i < total; i++) {
      const s = stars[i];
      const d = s.r * 0.6;
      const px = s.u * w + d * (x + Math.sin(t * 0.26 + s.f) * 5);
      const py = s.v * h + d * (y + Math.cos(t * 0.31 + s.f) * 4);
      if (py < -10 || py > h + 10) continue;
      const lum = s.a * (0.8 + 0.25 * Math.sin(t * (0.5 + s.u) + s.f));
      const light = pulse
        ? Math.max(
            0,
            1 -
              Math.abs(Math.hypot(pulse.x - px, pulse.y - py) / h - a * 0.94) *
                12,
          ) *
          (1 - a)
        : 0;
      const contrast =
        s.v < 0.73 && s.v > 0.21 && (s.u < 0.4 || (w < h && s.v < 0.42))
          ? 0.58
          : 1;
      star(
        px,
        py,
        s.r * (1 + light),
        Math.min(1, lum * contrast + light),
        s.tone < 0.38 || light > 0.3,
        contrast === 1 && s.r > 1.4 && s.tone < 0.38,
      );
    }
    const phase = ((t + 1.1) % 12) / 2.8;
    if (phase < 1)
      streak(
        w * (0.99 - 0.22 * phase),
        h * 0.094 + w * 0.106 * phase,
        Math.min(172, w * 0.12),
        0.92 * Math.sin(phase * Math.PI),
      );
    if (pulse && a < 1) {
      const rad = Math.min(w, h) * 0.68;
      for (const sp of sparks) {
        const q = sp.angle + 0.16 * a,
          dist = rad * sp.len * (1 - (1 - a) ** 3);
        star(
          pulse.x + Math.cos(q) * dist,
          pulse.y + Math.sin(q) * dist,
          sp.size * (1 - 0.7 * a),
          1 - a,
          true,
          sp.size > 2.06,
        );
      }
    } else pulse = null;
    if (!paused || pulse) schedule();
  }
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    schedule();
  }
  function move(e: PointerEvent) {
    if (paused) return;
    dx = (e.clientX / w - 0.5) * 32;
    dy = (e.clientY / h - 0.5) * 24;
  }
  function burst(x: number, y: number) {
    pulse = { x, y, start: performance.now() };
    schedule();
  }
  function touch(e: PointerEvent) {
    if (
      paused ||
      !(e.target instanceof Element) ||
      !e.target.closest('.hero') ||
      e.target.closest('button,a')
    )
      return;
    burst(e.clientX, e.clientY);
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerdown', touch);
  document.addEventListener('visibilitychange', schedule);
  return {
    burst,
    setPaused(state: boolean) {
      paused = state;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', touch);
      document.removeEventListener('visibilitychange', schedule);
    },
  };
}
