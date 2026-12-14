const paths = {
  search: 'M17 17l4 4 M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  pause: 'M8 5v14M16 5v14',
  play: 'M6 4l13 8-13 8z',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  minimize: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  chevron: 'M6 9l6 6 6-6',
  arrow: 'M5 19 19 5M6 5h13v13',
  book: 'M12 6C9 4 5 4 2 4v15q5-1 10 1 5-2 10-1V4q-6 0-10 2v14',
  merge:
    'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5v8a2.5 2.5 0 1 0 .01 0M18 16a2.5 2.5 0 1 0 .01 0V9q0-4-4-4h-2m3-3-3 3 3 3',
  terminal: 'M3 6l6 6-6 6M12 18h9',
  trophy:
    'M6 3h12v6a6 6 0 1 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10',
  down: 'M12 3v17m-6-6 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M5 19 19 5',
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon"
    >
      <path d={paths[name]} />
    </svg>
  );
}
