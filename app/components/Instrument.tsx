'use client';

import { useEffect, useRef, useState } from 'react';
import { initialView, renderer, type Model } from './knot';
import { Icon } from './Icons';

const initial: Model = { p: 2, q: 3, style: 0, paused: false };

export function Instrument() {
  const [model, set] = useState(initial);
  const [expanded, expand] = useState(false);
  const [fallback, fail] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const camera = useRef(initialView());
  const options = useRef(initial);
  const dirty = useRef(true);
  const dragging = useRef<number | null>(null);
  const last = useRef([0, 0]);
  const axes = useRef<SVGSVGElement>(null);

  function update(next: Partial<Model>) {
    options.current = { ...options.current, ...next };
    dirty.current = true;
    set(options.current);
  }
  function reset() {
    camera.current = initialView();
    update({ ...initial, paused: options.current.paused });
  }
  function move(x: number, y: number) {
    const v = camera.current;
    v.yaw += x * 0.008;
    v.pitch -= y * 0.008;
    dirty.current = true;
  }
  useEffect(() => {
    const el = ref.current!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => update({ paused: media.matches });
    preference();
    media.addEventListener('change', preference);
    let graphics: ReturnType<typeof renderer> = null;
    function init() {
      try {
        graphics = renderer(el);
      } catch (error) {
        console.warn(error);
      }
      fail(!graphics);
      dirty.current = true;
    }
    const onLost = (event: Event) => {
      event.preventDefault();
      graphics = null;
      fail(true);
    };
    el.addEventListener('webglcontextlost', onLost);
    el.addEventListener('webglcontextrestored', init);
    let active = false,
      id = 0,
      then = 0;
    const size = new ResizeObserver(() => {
      const dpr = Math.min(
        2,
        devicePixelRatio,
        1900 / Math.max(1, el.clientWidth),
      );
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      dirty.current = true;
    });
    size.observe(el);
    const visible = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active && !graphics) init();
      dirty.current = true;
    });
    visible.observe(el);
    function frame(now: number) {
      id = requestAnimationFrame(frame);
      const animate = !options.current.paused && dragging.current === null;
      if (
        !active ||
        !graphics ||
        (!dirty.current && (!animate || now - then < 31)) ||
        document.querySelector('dialog[open]')
      )
        return;
      const v = camera.current;
      if (animate) {
        const dt = Math.min(0.06, (now - then) / 1000);
        v.time += dt;
        v.roll += dt * 0.092;
      }
      then = now;
      graphics.draw(v, options.current);
      // Project the same orthonormal axes used by the shader.
      const turn = (a: number, b: number, c: number) => [
        a * Math.cos(c) - b * Math.sin(c),
        a * Math.sin(c) + b * Math.cos(c),
      ];
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ].forEach(([x, y, z], index) => {
        const g = axes.current?.children[index];
        if (!g) return;
        [x, y] = turn(x, y, v.roll);
        [y, z] = turn(y, z, v.pitch);
        [x, z] = turn(x, z, v.yaw);
        g.children[0].setAttribute('d', 'M35 35l' + x * 24 + ' ' + -y * 24);
        g.children[1].setAttribute('x', String(35 + x * 30));
        g.children[1].setAttribute('y', String(38 - y * 30));
        g.setAttribute('opacity', String(Math.max(0.12, Math.hypot(x, y))));
      });
      dirty.current = false;
    }
    id = requestAnimationFrame(frame);
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
      if (e.key === 'Tab' && el.closest('.expanded')) {
        const last = el
          .closest('.expanded')!
          .querySelector('[aria-label="Reset"]') as HTMLElement;
        if (e.shiftKey && document.activeElement === el) {
          e.preventDefault();
          (last || el.parentElement?.querySelector('button'))?.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          el.focus();
        }
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        document.querySelector('dialog[open]')
      )
        return;
      if (
        !e.repeat &&
        e.key.toLowerCase() === 'f' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        expand((v) => !v);
      }
    };
    const plot = (e: Event) => {
      const { p, q } = (e as CustomEvent<Model>).detail;
      if (![p, q].every((v) => Number.isInteger(v) && v >= 1 && v <= 7)) return;
      camera.current = initialView();
      update({ p, q });
      expand(true);
    };
    window.addEventListener('render-knot', plot);
    window.addEventListener('keydown', keys);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('render-knot', plot);
      window.removeEventListener('keydown', keys);
      media.removeEventListener('change', preference);
      el.removeEventListener('webglcontextlost', onLost);
      el.removeEventListener('webglcontextrestored', init);
      graphics?.dispose();
      size.disconnect();
      visible.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, [expanded]);

  return (
    <section
      className={'instrument' + (expanded ? ' expanded' : '')}
      aria-label="Torus knot explorer"
    >
      <div className="scope">
        <div className="grid" />
        <svg className="guides" viewBox="0 0 680 530" aria-hidden="true">
          <g fill="none" stroke="currentColor">
            <path d="M0 265H680 M340 8V522" strokeDasharray="3 6" />
            <circle cx="340" cy="265" r="223" strokeDasharray="1 6" />
            <circle
              cx="340"
              cy="265"
              r="252"
              strokeDasharray="1 12"
              strokeWidth="5"
            />
            <ellipse
              cx="340"
              cy="265"
              rx="340"
              ry="120"
              transform="rotate(-24 340 265)"
              opacity=".6"
            />
            <ellipse
              cx="340"
              cy="265"
              rx="306"
              ry="146"
              transform="rotate(32 340 265)"
              strokeDasharray="2 5"
            />
            <path
              d="M60 90h12m-6-6v12 M620 410h12m-6-6v12 M75 405h8m-4-4v8 M580 85h10m-5-5v10"
              stroke="#74919d"
            />
          </g>
        </svg>
        <canvas
          ref={ref}
          tabIndex={0}
          aria-label="Rotate using pointer or arrow keys. Space pauses rotation. F toggles full screen."
          onPointerDown={(e) => {
            if (dragging.current !== null) return;
            dragging.current = e.pointerId;
            last.current = [e.clientX, e.clientY];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (dragging.current !== e.pointerId) return;
            move(e.clientX - last.current[0], e.clientY - last.current[1]);
            last.current = [e.clientX, e.clientY];
          }}
          onLostPointerCapture={() => {
            dragging.current = null;
          }}
          onKeyDown={(e) => {
            const k = e.key;
            if (k.startsWith('Arrow')) {
              e.preventDefault();
              move(
                k === 'ArrowLeft' ? -12 : k === 'ArrowRight' ? 12 : 0,
                k === 'ArrowUp' ? -12 : k === 'ArrowDown' ? 12 : 0,
              );
            }
            if (k === ' ') {
              e.preventDefault();
              update({ paused: !model.paused });
            }
          }}
        />
        {fallback && (
          <div className="still">
            <picture>
              <img src="/knot.png" alt="Torus knot T(2,3)" />
            </picture>
            <span>Static view · WebGL 2 unavailable</span>
          </div>
        )}
        <span className="figure-id">
          <i />
          TORUS {common(model.p, model.q) > 1 ? 'LINK' : 'KNOT'}{' '}
          <strong>
            T({model.p}, {model.q})
          </strong>
        </span>
        <button
          type="button"
          className="zoom square"
          title="Full screen (F)"
          aria-label={expanded ? 'Exit full screen' : 'Full screen'}
          onClick={() => expand(!expanded)}
        >
          <Icon name={expanded ? 'minimize' : 'expand'} />
        </button>
        {!fallback && (
          <div className="hint">
            <Icon name="move" />
            Drag to rotate
          </div>
        )}
        <svg className="axis" ref={axes} viewBox="0 0 70 70" aria-hidden="true">
          {['X', 'Y', 'Z'].map((label, i) => (
            <g key={label}>
              <path stroke={['#ae94ff', '#52ecff', '#7693ff'][i]} />
              <text textAnchor="middle">{label}</text>
            </g>
          ))}
          <circle cx="35" cy="35" r="2.4" fill="#dffaff" />
        </svg>
        {expanded && !fallback && (
          <div className="equations">
            <strong>
              {common(model.p, model.q)}{' '}
              {common(model.p, model.q) === 1 ? 'component' : 'components'}
            </strong>
            <span>r = 2 + cos(θ)</span>
            <span>x = r cos({model.p}t)</span>
            <span>y = r sin({model.p}t)</span>
            <span>z = 1.12 sin(θ)</span>
            <span>
              θ = {model.q}t
              {common(model.p, model.q) > 1 ? ' + 2πk/' + model.p : ''}
            </span>
            {common(model.p, model.q) > 1 && (
              <span>k = 0 … {common(model.p, model.q) - 1}</span>
            )}
          </div>
        )}
      </div>
      {!fallback && (
        <div className="controls">
          <button
            className="square"
            aria-label={model.paused ? 'Play' : 'Pause'}
            title={model.paused ? 'Play' : 'Pause'}
            onClick={() => update({ paused: !model.paused })}
          >
            <Icon name={model.paused ? 'play' : 'pause'} />
          </button>
          <div className="select-mode">
            <select
              aria-label="Render style"
              value={model.style}
              onChange={(e) => update({ style: +e.target.value })}
            >
              <option value={0}>Flow</option>
              <option value={1}>Points</option>
              <option value={2}>Wire</option>
            </select>
            <Icon name="chevron" />
          </div>
          {(['p', 'q'] as const).map((k) => (
            <label key={k}>
              {k}
              <input
                type="range"
                min="1"
                max="7"
                value={model[k]}
                aria-label={'Winding ' + k}
                style={{
                  backgroundImage:
                    'linear-gradient(to right,var(--cyan) ' +
                    ((model[k] - 1) / 6) * 100 +
                    '%,#32404c 0)',
                }}
                onChange={(e) => update({ [k]: +e.target.value })}
              />
              <output>{model[k]}</output>
            </label>
          ))}
          <button
            className="square"
            aria-label="Reset"
            title="Reset view and parameters"
            onClick={reset}
          >
            <Icon name="reset" />
          </button>
        </div>
      )}
    </section>
  );
}
function common(a: number, b: number): number {
  return b ? common(b, a % b) : a;
}
