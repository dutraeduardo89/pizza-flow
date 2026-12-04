const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  pizza: [
    ['path', { d: 'M12 2L2 19c5.6 2.5 14.4 2.5 20 0L12 2z' }],
    ['path', { d: 'M5.5 13c4 1.8 9 1.8 13 0' }],
    ['circle', { cx: '10.5', cy: '10', r: '1.1', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '14', cy: '12.5', r: '1.1', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '11.5', cy: '15.5', r: '1.1', fill: 'currentColor', stroke: 'none' }],
  ],
  bag: [
    ['path', { d: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z' }],
    ['line', { x1: '3', y1: '6', x2: '21', y2: '6' }],
    ['path', { d: 'M16 10a4 4 0 0 1-8 0' }],
  ],
  clock: [
    ['circle', { cx: '12', cy: '12', r: '9' }],
    ['polyline', { points: '12 7 12 12 15.5 14' }],
  ],
  truck: [
    ['rect', { x: '1', y: '3', width: '15', height: '13', rx: '1' }],
    ['polygon', { points: '16 8 20 8 23 11 23 16 16 16 16 8' }],
    ['circle', { cx: '5.5', cy: '18.5', r: '2.5' }],
    ['circle', { cx: '18.5', cy: '18.5', r: '2.5' }],
  ],
  book: [
    ['path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }],
    ['path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' }],
  ],
  history: [
    ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }],
    ['polyline', { points: '3 3 3 8 8 8' }],
    ['polyline', { points: '12 7 12 12 15 14' }],
  ],
  plus: [
    ['line', { x1: '12', y1: '5', x2: '12', y2: '19' }],
    ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
  ],
  minus: [['line', { x1: '5', y1: '12', x2: '19', y2: '12' }]],
  trash: [
    ['polyline', { points: '3 6 5 6 21 6' }],
    ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }],
  ],
  edit: [
    ['path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }],
    ['path', { d: 'M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }],
  ],
  search: [
    ['circle', { cx: '11', cy: '11', r: '7.5' }],
    ['line', { x1: '21', y1: '21', x2: '16.65', y2: '16.65' }],
  ],
  check: [['polyline', { points: '20 6 9 17 4 12' }]],
  play: [['polygon', { points: '6 4 20 12 6 20 6 4' }]],
  'arrow-right': [
    ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
    ['polyline', { points: '12 5 19 12 12 19' }],
  ],
  'map-pin': [
    ['path', { d: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z' }],
    ['circle', { cx: '12', cy: '10', r: '3' }],
  ],
  phone: [
    ['path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z' }],
  ],
  user: [
    ['path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '12', cy: '7', r: '4' }],
  ],
  eye: [
    ['path', { d: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z' }],
    ['circle', { cx: '12', cy: '12', r: '3' }],
  ],
  'eye-off': [
    ['path', { d: 'M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94' }],
    ['path', { d: 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-3.17 4.49' }],
    ['line', { x1: '1', y1: '1', x2: '23', y2: '23' }],
  ],
  'log-out': [
    ['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }],
    ['polyline', { points: '16 17 21 12 16 7' }],
    ['line', { x1: '21', y1: '12', x2: '9', y2: '12' }],
  ],
  x: [
    ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
    ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
  ],
  alert: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['line', { x1: '12', y1: '8', x2: '12', y2: '12' }],
    ['line', { x1: '12', y1: '16', x2: '12.01', y2: '16' }],
  ],
};

export function icon(name, size = 18, className = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);

  const shapes = ICON_PATHS[name] || ICON_PATHS.pizza;
  for (const [tag, attrs] of shapes) {
    const shape = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      shape.setAttribute(key, String(val));
    }
    svg.appendChild(shape);
  }
  return svg;
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === 'className') {
        node.className = value;
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dataKey, dataVal] of Object.entries(value)) {
          node.dataset[dataKey] = String(dataVal);
        }
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'checked' || key === 'disabled' || key === 'selected' || key === 'readOnly') {
        node[key] = Boolean(value);
      } else if (key === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) {
        node.value = String(value);
      } else if (value === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }

  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function checkeredMotif(cols = 9, rows = 2) {
  const grid = el('div', {
    className: 'gingham-motif',
    'aria-hidden': 'true',
    style: `grid-template-columns: repeat(${cols}, 8px);`,
  });
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      grid.appendChild(el('span', { className: (r + c) % 2 === 0 ? 'gingham-red' : 'gingham-paper' }));
    }
  }
  return grid;
}
