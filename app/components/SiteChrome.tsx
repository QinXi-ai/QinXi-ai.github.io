'use client';

import { useEffect, useRef, useState } from 'react';
import { CommandPalette } from './CommandPalette';
import { SimplexFieldArt } from './SimplexFieldArt';
import { Instrument } from './Instrument';
import { Icon } from './Icons';

const nav = [
  ['research', 'Research'],
  ['contributions', 'Open source'],
  ['work', 'Projects'],
  ['recognition', 'Awards'],
];

export function SiteChrome() {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('');
  const lab = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const chapter = nav.findIndex(([id]) => id === active) + 1;
    window.dispatchEvent(new CustomEvent('forge:section', { detail: chapter }));
  }, [active]);
  function showLab() {
    setMenu(false);
    lab.current?.showModal();
  }
  useEffect(() => {
    const sections = nav.map(([id]) => document.getElementById(id));
    const update = () => {
      let id = '';
      sections.forEach((el) => {
        if (el && el.getBoundingClientRect().top < 150) id = el.id;
      });
      setActive(id);
    };
    const closeMenu = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !(event.target as HTMLElement).closest('.site-header')
      )
        setMenu(false);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('open-lab', showLab);
    window.addEventListener('keydown', closeMenu);
    window.addEventListener('click', closeMenu);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('open-lab', showLab);
      window.removeEventListener('keydown', closeMenu);
      window.removeEventListener('click', closeMenu);
    };
  }, []);
  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a
            className="brand"
            aria-label="Xi Qin"
            href="#top"
            onClick={() => setMenu(false)}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 48 48"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="15"
                stroke="currentColor"
                strokeWidth=".75"
              />
              <path
                d="M24 0L27 21 46 24 27 27 24 48 21 27 2 24 21 21Z"
                fill="currentColor"
              />
              <path
                d="M10 10L38 38M10 38L38 10"
                stroke="currentColor"
                strokeWidth="1.1"
              />
              <circle cx="37" cy="10" r="2.1" fill="currentColor" />
            </svg>
            <span>Xi Qin</span>
          </a>
          <nav
            aria-label="Primary"
            id="navigation"
            className={menu ? 'open' : ''}
          >
            {nav.map(([id, label]) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setMenu(false)}
              >
                {label}
              </a>
            ))}
            <button onClick={showLab}>Lab</button>
          </nav>
          <div className="header-actions">
            <button
              className="square"
              aria-label="Search"
              title="Search or render a knot (Ctrl K or /)"
              onClick={() => {
                setMenu(false);
                window.dispatchEvent(new Event('forge:open-palette'));
              }}
            >
              <Icon name="search" />
            </button>
            <a className="contact" href="mailto:3624951962qx@gmail.com">
              Contact
              <Icon name="arrow" />
            </a>
            <button
              className="square menu-toggle"
              aria-label="Menu"
              aria-controls="navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Icon name={menu ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>
      <CommandPalette />
      <Instrument />
      <dialog className="lab" ref={lab} aria-label="Interactive lab">
        <div>
          <div className="lab-heading">
            {' '}
            Interactive lab
            <button
              className="square"
              aria-label="Close lab"
              onClick={() => lab.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <button
            className="launch-knot"
            onClick={() => {
              lab.current?.close();
              window.dispatchEvent(
                new CustomEvent('render-knot', { detail: { p: 2, q: 3 } }),
              );
            }}
          >
            3D torus knot <Icon name="expand" />
          </button>
          <SimplexFieldArt />
        </div>
      </dialog>
    </>
  );
}
