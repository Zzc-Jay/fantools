// Small, decorative SVGs. Button names always come from text or aria-label.
const strokes = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  close: 'M5 5l14 14M5 19L19 5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  down: 'M5 9l7 7 7-7',
  format: 'M3 18 16 5l3 3L6 21zM13 8l3 3M6 2v6M3 5h6M18 14v6M15 17h6',
  min: 'M3 9h6V3m0 6L2 2m19 13h-6v6m0-6 7 7',
  validate: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM7 12l3 3 7-7',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  collapse: 'M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  download: 'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
  example: 'M5 3h10l4 4v14H5zM14 3v6h5M9 12h6m-6 4h4',
  edit: 'm4 16 12-12 4 4-12 12-5 1zM14 6l4 4',
  output: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  indent: 'M3 5h18m-10 5h10m-10 4h10M3 19h18M4 10l2 2-2 2',
  check: 'm4 12 5 5L20 6',
  'json-fmt': 'M9 3H7L6 5v5l-3 2 3 2v5l1 2h2M15 3h2l1 2v5l3 2-3 2v5l-1 2h-2',
  'html-fmt': 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  'css-fmt': 'M4 8h17M3 16h17M10 3 7 21M17 3l-3 18',
  'sql-fmt': 'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0zM3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  'xml-fmt': 'M9 3H5v18h4m6-18h4v18h-4M9 9l6 6M9 15l6-6',
  'json-yaml': 'M3 8h18l-5-5m5 13H3l5 5',
  'md-preview': 'M1 5h22v14H1zM5 15V9l3 4 3-4v6m6-6v6m-3-3 3 3 3-3',
  'regex': 'M6 18H4v-2h2zm9-14v13m-6-10 12 7m0-7L9 14',
  'diff': 'M12 2v20M3 4h5v16H3zM16 4h5v16h-5z',
  'text-tools': 'M4 5h16M4 10h11M4 15h16M4 20h9',
  'csv-json': 'M3 4h18v16H3zM3 10h18M3 15h18M10 4v16',
  'timestamp': 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM12 6v6l4 2',
  'password': 'M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3m-5 4v3',
  'color': 'M12 21a9 9 0 1 1 9-9c0 6-7 1-7 5s0 4-2 4M7 11v1m4-5v1m5 1v1'
};

function icon(name) {
  if (name === 'home') return `<svg aria-hidden="true" viewBox="0 0 20 20" class="ico pixel">
    <path fill="#18213e" d="M9 1h2v2h3v2h2v2h2v2h2v3h-2v7H2v-7H0V9h2V7h2V5h2V3h3z"/>
    <path fill="#ff7858" d="M9 4h2v1h2v2h2v2h2v1H3V9h2V7h2V5h2z"/>
    <path fill="#ffdf85" d="M4 12h12v5h-4v-4H8v4H4z"/></svg>`;
  if (name === 'folder') return `<svg class="ico pixel" viewBox="0 0 26 22" aria-hidden="true">
    <path fill="#19213e" d="M2 1h9v2h2v1h10v2h2v14h-2v1H2v-1H0V3h2z"/>
    <path fill="var(--folder, #ffcc40)" d="M2 3h8v2h2v1h11v12H2z"/>
    <path fill="#fff" d="M4 7h17v4H4z"/>
    <path fill="#19213e" d="M2 9h8V8h2V7h13v2h1v5h-1v6h-2v1H2v-1H1v-7H0V9z"/>
    <path fill="var(--folder, #ffcc40)" d="M2 11h9v-1h2V9h11v4h-1v6H3v-5H2z"/>
    <path fill="#fff" opacity=".65" d="M2 11h9v-1h2V9h10v2H13v1h-2v1H3z"/></svg>`;
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${strokes[name]}"/></svg>`;
}
