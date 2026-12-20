const svg = (box, content, cls = '') =>
  `<svg aria-hidden="true" class="${cls}" viewBox="0 0 ${box}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;

const icon = {
  moon: '<path d="M20.7 14.2a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m10 8h-2M12 20v2M2 12h2M5 5l1.4 1.4M19 5l-1.4 1.4M5 19l1.4-1.4M19 19l-1.4-1.4"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  external: '<path d="M5 19 19 5M8 5h11v11"/>',
};
const symbol = id => svg('24 24',icon[id],'icon');

const flight = svg('240 130',`
  <defs>
    <linearGradient id="wing" x1="0" y1="1" x2=".85" y2="0">
      <stop stop-color="currentColor" stop-opacity=".28"/>
      <stop offset="1" stop-color="currentColor" stop-opacity=".04"/>
    </linearGradient>
  </defs>
  <path stroke-dasharray="4 5" opacity=".8" stroke-width="1.8" d="M6 107c42 18 87-4 86-28-1-19-32-15-25 8 8 25 64 24 97-33"/>
  <g transform="rotate(-10 174 51)" stroke-width="2.2">
    <path fill="var(--paper)" d="m128 42 90-22-40 63-14-25-15 12 2-19Z"/>
    <path fill="url(#wing)" d="M218 20l-40 63-14-25Z"/>
    <path fill="currentColor" opacity=".45" d="m151 51 67-31-54 38-15 12Z"/>
    <path d="m149 70 9-15 60-35-67 31m13 7 54-38"/>
  </g>
  <path d="m123 18-3-9m-8 17-8-6m28-3 2-8M202 88v12m-6-6h12M35 51v10m-5-5h10"/>
  <circle cx="221" cy="73" r="2" fill="currentColor" stroke="none"/>
  <circle cx="121" cy="69" r="2" fill="currentColor" stroke="none"/>`, 'flight');
