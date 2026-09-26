import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Marker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { TILES, ATTR, SCHOOL, MIDDLE_SCHOOL, busIcon, schoolIcon, stopStyle } from '@/components/transit/mapIcons';

function FleetMarker({ item, onSelect }) {
  const t = item.track;
  const heading = Math.round((t.vehicle.heading || 0) / 10) * 10;
  const cls = `is-small ${t.stale ? 'is-stale' : ''}`;
  const icon = useMemo(() => busIcon(item.bus.bus_number, heading, cls), [item.bus.bus_number, heading, cls]);
  return (
    <Marker position={t.vehicle.pos} icon={icon} zIndexOffset={1000} eventHandlers={{ click: () => onSelect(item.bus.id) }}>
      <Tooltip direction="top" offset={[0, -18]}>Bus {item.bus.bus_number}{t.offRoute ? ' · route deviation' : ''}</Tooltip>
    </Marker>
  );
}

export default function FleetMap({ items, selectedId, onSelect }) {
  const sel = items.find((i) => i.bus.id === selectedId);
  return (
    <MapContainer center={SCHOOL} zoom={13} className="h-full w-full" zoomControl={false}>
      <TileLayer url={TILES} attribution={ATTR} />
      {items.map((i) => {
        const on = sel?.bus.id === i.bus.id;
        return <Polyline key={`r-${i.bus.id}`} positions={i.route.path.map((p) => [p[0], p[1]])} pathOptions={{ color: on ? '#e11d2e' : '#a1a1aa', weight: on ? 5 : 2, opacity: sel && !on ? 0.2 : 0.55 }} />;
      })}
      {items.filter((i) => i.track.reroute?.status === 'ok').map((i) => (
        <Polyline key={`p-${i.bus.id}`} positions={[i.track.vehicle.pos, ...i.track.reroute.path]} pathOptions={{ color: '#ffffff', weight: 4, dashArray: '6 6' }} />
      ))}
      {sel?.track.stops.filter((s) => !s.is_school).map((s) => (
        <CircleMarker key={s.id} center={[s.lat, s.lng]} {...stopStyle(s, s.id === sel.track.nextStop?.id)}>
          <Tooltip direction="top">{s.name}</Tooltip>
        </CircleMarker>
      ))}
      <Marker position={SCHOOL} icon={schoolIcon('NA')}><Tooltip direction="top" offset={[0, -16]}>North Andover High School</Tooltip></Marker>
      <Marker position={MIDDLE_SCHOOL} icon={schoolIcon('MS')}><Tooltip direction="top" offset={[0, -16]}>North Andover Middle School</Tooltip></Marker>
      {items.filter((i) => i.track.vehicle).map((i) => <FleetMarker key={i.bus.id} item={i} onSelect={onSelect} />)}
    </MapContainer>
  );
}