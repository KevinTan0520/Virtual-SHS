const paths = {
  gear: '<path d="M10 2h4l.55 2.6 2.15.92 2.26-1.33 2.82 2.82-1.35 2.3.93 2.11L24 12v3.5l-2.64.57-.93 2.1 1.35 2.29-2.82 2.82-2.26-1.35-2.15.94L14 25.5h-4l-.55-2.63-2.15-.94-2.26 1.35-2.82-2.82 1.35-2.29-.93-2.1L0 15.5V12l2.64-.58.93-2.11-1.35-2.3 2.82-2.82L7.3 5.52l2.15-.92Z" transform="translate(2 .5) scale(.83)"/><circle cx="12" cy="12" r="3.6"/>',
  person: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="10" r="3.2"/><path d="M6 20.1v-1.4a6.7 4.6 0 0 1 12 0v1.4"/>',
  orbit: '<path d="m4 9 8-4 8 4-8 4zM4 9v8l8 4 8-4V9m-8 4v8M2 7l3-2m17 2-3-2"/>',
  walk: '<circle cx="14.3" cy="4" r="1.8"/><path d="m6 13 .8-4.1 5-1.7 3.6 4.7 3.2 1.2m-6.8-5.6L10 14l4 3 .7 5M10 14l-1.2 4.2L5.4 22"/>',
  bike: '<circle cx="5.6" cy="16.6" r="4"/><circle cx="18.4" cy="16.6" r="4"/><path d="M5.6 16.6 9 9.2l3.7 7.4H5.6M9 9.2h7.4m2 7.4-3.2-11H13M6.6 7H10m2.7 9.6L16.4 9"/>',
  fly: '<path d="m21 3-6.7 18-3.7-7.6L3 9.7zM10.6 13.4 21 3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.9"/><path d="m16 16 5 5"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.35 9.12a2.75 2.75 0 1 1 4.77 1.81c-.82.85-2.12 1.1-2.12 2.67M12 17h.01"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  collapse: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  fit: '<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4"/><circle cx="12" cy="12" r="4"/>',
  layers: '<path d="m2.3 8 9.7-5 9.7 5-9.7 5zM3 12l9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',
  map: '<path d="m3 5 6-2 6 2.7L21 4v15l-6 2-6-2.5L3 20zM9 3v15.5m6-12.8V21"/>',
  location:
    '<path d="M19.5 10c0 5.4-7.5 11.5-7.5 11.5S4.5 15.4 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.67"/>',
  play: '<path d="m7 4.6 12 7.4-12 7.4Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  pan: '<path d="M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3"/>',
  minus: '<path d="M5 12h14"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  diagonal: '<path d="M6 18 18 6M6 6h12v12"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  dusk: '<path d="M2 17h20M6 20h12M6.5 17a5.5 5.5 0 1 1 11 0M12 3v4M4 8l2 2m12 0 2-2"/>',
  cube: '<path d="m3.5 7.5 8.5-5 8.5 5v9l-8.5 5-8.5-5zM12 12.5l8.5-5m-17 0 8.5 5v9"/>',
  show: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  tree: '<path d="M12 21v-5M6 17a3.6 3.6 0 0 1-1-7 4 4 0 0 1 3-5 4.5 4.5 0 0 1 8 0 4 4 0 0 1 3 5 3.6 3.6 0 0 1-1 7Z"/>',
  building: '<path d="M2 21h20M4 21V9h4V6h3V3h2v3h3v3h4v12M9 21v-8h6v8M12 13v8M7 12v1m10-1v1"/>',
  gate: '<path d="M3 21V5h18v16M3 9h18M7 21V9m10 12V9m-5 3v9"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m5.5 5.5 13 13m0-13-13 13M12 3c0 5 4 9 9 9M3 12c5 0 9 4 9 9"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 7v3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
};
export function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">' +
    paths[name] +
    '</svg>'
  );
}
export function mountIcons() {
  document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
}
export const placeIcon = (kind) =>
  ({ 全景: 'orbit', 教学: 'building', 文体: 'ball', 园林: 'tree', 生活: 'location', 校门: 'gate' })[kind] ||
  'location';
