'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from './Icons';
import { starlight } from './starlight';
import { type FieldMode, mountFluidField } from './fluidField';

const FIELD_MODES: readonly { id: FieldMode; label: string }[] = [
  { id: 'mineral', label: 'Nebula' },
  { id: 'topo', label: 'Topo' },
  { id: 'calm', label: 'Calm' },
];

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function FluidForgeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [manualPaused, setManualPaused] = useState<boolean | null>(null);
  const [mode, setMode] = useState<FieldMode>('mineral');
  const paused = manualPaused ?? prefersReducedMotion;
  const pausedRef = useRef(paused);
  const modeRef = useRef(mode);
  const fieldRef = useRef<ReturnType<typeof mountFluidField>>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  const light = useRef<ReturnType<typeof starlight>>(undefined);
  const beacon = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    fieldRef.current?.setPaused(paused);
    light.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    modeRef.current = mode;
    fieldRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    const onCommand = (e: Event) => {
      const detail = (
        e as CustomEvent<
          | { type: 'pulse' }
          | { type: 'mode'; mode: FieldMode }
          | { type: 'toggle-pause' }
        >
      ).detail;
      if (!detail) return;
      if (detail.type === 'pulse') {
        fieldRef.current?.ripple();
      } else if (detail.type === 'mode') {
        setMode(detail.mode);
      } else if (detail.type === 'toggle-pause') {
        setManualPaused((prev) => !(prev ?? prefersReducedMotion));
      }
    };
    window.addEventListener('forge:command', onCommand);
    return () => window.removeEventListener('forge:command', onCommand);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const mount = () => {
      fieldRef.current = mountFluidField(
        canvas,
        pausedRef.current,
        modeRef.current,
      );
      setReady(Boolean(fieldRef.current));
    };
    const lost = (e: Event) => {
      e.preventDefault();
      fieldRef.current?.dispose();
      fieldRef.current = null;
      setReady(false);
    };
    mount();
    light.current = starlight(starsRef.current!, pausedRef.current);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', mount);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', mount);
      light.current?.dispose();
      fieldRef.current?.dispose();
      fieldRef.current = null;
    };
  }, []);

  const cycleMode = () => {
    const idx = FIELD_MODES.findIndex((m) => m.id === mode);
    const next = FIELD_MODES[(idx + 1) % FIELD_MODES.length];
    setMode(next.id);
    fieldRef.current?.ripple(0.5, 0.5);
  };

  const activeModeLabel =
    FIELD_MODES.find((m) => m.id === mode)?.label ?? 'MINERAL';

  function ignite() {
    const el = beacon.current!;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    fieldRef.current?.ripple(x / window.innerWidth, 1 - y / window.innerHeight);
    light.current?.burst(x, y);
    el.animate(
      [
        { opacity: 1, filter: 'brightness(2.2)' },
        { opacity: 0, filter: 'brightness(1)' },
      ],
      { duration: 1150, easing: 'ease-out' },
    );
  }
  return (
    <>
      <div className="forge-backdrop" aria-hidden="true">
        <canvas
          ref={canvasRef}
          className="forge-canvas"
          style={{ visibility: ready ? 'visible' : 'hidden' }}
        />
        <canvas ref={starsRef} className="starlight" />
      </div>
      <div className="voyager">
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: 'absolute' }}
        >
          <defs>
            <filter
              id="suit-matte"
              colorInterpolationFilters="sRGB"
              x="0"
              y="0"
              width="100%"
              height="100%"
            >
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  7 7 7 0 -.07"
              />
            </filter>
          </defs>
        </svg>
        <div className="suit" aria-hidden="true" />
        <button
          ref={beacon}
          className="beacon"
          aria-label="Touch the star"
          title="Touch the star"
          onClick={ignite}
        />
      </div>
      <aside className="field-hud" aria-label="Starfield controls">
        <button
          className="field-toggle"
          onClick={() => setManualPaused(!paused)}
          aria-label={paused ? 'Play starfield' : 'Pause starfield'}
          title={paused ? 'Play starfield' : 'Pause starfield'}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
        {ready && (
          <button
            className="mode"
            onClick={cycleMode}
            title="Switch between Nebula, Topo and Calm"
          >
            <span>{activeModeLabel}</span>
            <Icon name="chevron" />
          </button>
        )}
        <button
          className="spark"
          aria-label="Send a pulse"
          onClick={ignite}
          title="Send a pulse"
        >
          ✦
        </button>
      </aside>
    </>
  );
}
