// Dawncatch tuning tables: spots, species, bait and gear.
// One dawn at an Indonesian harbour; fill the quota before the market bell.

export const VIEW = { w: 1280, h: 800, horizon: 430 };

export const DAY = {
  startMinute: 5 * 60 + 10,        // 05:10, first light
  endMinute: 11 * 60,              // 11:00 market bell
  quotaRupiah: 2400000,
  castMinutes: 24,                 // each cast + fight costs daylight
};

export const SPOTS = [
  {
    id: 'pier', name: 'Dermaga Pier', key: '1', depth: '3 m',
    note: 'Shallow piles, steady small fish',
    sky: ['#2b1b4d', '#b84a6e', '#ffb26b'], water: ['#274b73', '#12314f'],
    bite: [1.6, 3.4], surge: 0.8,
    table: { bandeng: 34, baronang: 26, tongkol: 16, kakap: 10, kerapu: 4, pari: 2, sampah: 8 },
  },
  {
    id: 'mangrove', name: 'Mangrove Edge', key: '2', depth: '6 m',
    note: 'Roots and shade, kakap country',
    sky: ['#241a4a', '#a83e63', '#ff9e5e'], water: ['#1d4a4a', '#0d2f33'],
    bite: [2.2, 4.6], surge: 1.0,
    table: { bandeng: 14, baronang: 18, tongkol: 8, kakap: 32, kerapu: 12, pari: 6, sampah: 10 },
  },
  {
    id: 'reef', name: 'Outer Reef', key: '3', depth: '18 m',
    note: 'Deep drop-off, big and violent',
    sky: ['#1d1745', '#93355f', '#ff8f52'], water: ['#173f6e', '#0a2748'],
    bite: [3.0, 6.0], surge: 1.3,
    table: { bandeng: 4, baronang: 10, tongkol: 26, kakap: 18, kerapu: 28, pari: 10, sampah: 4 },
  },
];

export const SPECIES = {
  bandeng:  { name: 'Bandeng',  latin: 'milkfish',      kg: [0.4, 1.6],  priceKg: 42000,  fight: 0.55, hue: '#cfd8dc', fin: '#7fa3b8', shape: 'sleek' },
  baronang: { name: 'Baronang', latin: 'rabbitfish',    kg: [0.3, 1.1],  priceKg: 68000,  fight: 0.7,  hue: '#e8c96a', fin: '#8a6d2f', shape: 'deep' },
  tongkol:  { name: 'Tongkol',  latin: 'mackerel tuna', kg: [0.8, 3.4],  priceKg: 55000,  fight: 1.0,  hue: '#5f7fa6', fin: '#2c4460', shape: 'sleek' },
  kakap:    { name: 'Kakap',    latin: 'snapper',       kg: [0.9, 4.2],  priceKg: 95000,  fight: 1.15, hue: '#e07856', fin: '#9c3d26', shape: 'deep' },
  kerapu:   { name: 'Kerapu',   latin: 'grouper',       kg: [1.2, 6.5],  priceKg: 140000, fight: 1.45, hue: '#8a6b4a', fin: '#54402a', shape: 'heavy' },
  pari:     { name: 'Pari',     latin: 'stingray',      kg: [1.5, 7.0],  priceKg: 60000,  fight: 1.6,  hue: '#7d8590', fin: '#4a5058', shape: 'ray' },
  sampah:   { name: 'Sandal Jepit', latin: 'lost flip-flop', kg: [0.1, 0.2], priceKg: 0, fight: 0.15, hue: '#d94f70', fin: '#8e2c44', shape: 'junk' },
};

export const BAITS = [
  { id: 'cacing', name: 'Cacing Tanah', note: 'earthworm · cheap, honest', cost: 0,
    bias: { bandeng: 1.5, baronang: 1.2 } },
  { id: 'udang', name: 'Udang Hidup', note: 'live shrimp · kakap & kerapu', cost: 45000,
    bias: { kakap: 2.0, kerapu: 1.8, bandeng: 0.6 } },
  { id: 'cumi', name: 'Cumi Potong', note: 'cut squid · tongkol & pari', cost: 38000,
    bias: { tongkol: 2.1, pari: 1.7, sampah: 0.4 } },
];

export const GEAR = [
  { id: 'line', name: 'Senar Kuat', note: 'stronger line, wider red zone', prices: [0, 220000, 480000] },
  { id: 'reel', name: 'Reel Cepat', note: 'faster retrieve per hold', prices: [0, 180000, 420000] },
  { id: 'rod', name: 'Joran Lentur', note: 'softer surges, calmer tension', prices: [0, 160000, 380000] },
];

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function clockText(minute) {
  const m = Math.max(0, Math.min(24 * 60 - 1, Math.floor(minute)));
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
