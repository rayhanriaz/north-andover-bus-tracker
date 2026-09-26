import L from 'leaflet';

export const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ATTR = '&copy; OpenStreetMap contributors';
export const SCHOOL = [42.7006235, -71.1161719];

export const busIcon = (num, heading, cls = '') =>
  L.divIcon({
    className: 'bus-icon',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div class="bus-pin ${cls}">${cls.includes('is-stale') ? '' : `<div class="bus-dir" style="transform:rotate(${heading}deg)"></div>`}<span>${String(num).replace(/[^\w]/g, '')}</span></div>`,
  });

export const MIDDLE_SCHOOL = [42.6924934, -71.1224139];

export const schoolIcon = (label = 'NA') =>
  L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17], html: `<div class="school-pin">${label}</div>` });

export const childIcon = (label) =>
  L.divIcon({ className: '', iconSize: [40, 40], iconAnchor: [20, 48], html: `<div class="child-pin"><span>${label}</span></div>` });

export const initialOf = (name) => ((name || '').trim()[0] || '•').toUpperCase().replace(/[^A-Z0-9]/, '•');

export const stopStyle = (s, isNext) =>
  s.done
    ? { radius: 5, pathOptions: { color: '#52525b', fillColor: '#27272a', fillOpacity: 1, weight: 2 } }
    : isNext
      ? { radius: 10, pathOptions: { color: '#ffffff', fillColor: '#e11d2e', fillOpacity: 1, weight: 3 } }
      : { radius: 6, pathOptions: { color: '#e11d2e', fillColor: '#ffffff', fillOpacity: 1, weight: 3 } };