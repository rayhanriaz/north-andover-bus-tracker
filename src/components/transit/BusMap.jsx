import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Marker, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { TILES, ATTR, busIcon, schoolIcon, stopStyle, MIDDLE_SCHOOL } from './mapIcons';

// Keeps Leaflet sizing correct when the map's container is hidden/shown by tab switching
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export default function BusMap({ track, childStopId, interactive = true, padBottom = 36 }) {
  const { route, vehicle: v, stops, nextStop } = track;
  const all = useMemo(() => route.path.map((p) => [p[0], p[1]]), [route]);
  const done = route.path.filter((p) => p[2] <= track.progress).map((p) => [p[0], p[1]]);
  const rr = track.reroute?.status === 'ok' ? track.reroute : null;
  const fromT = rr ? nextStop?.t : track.progress;
  const rest = nextStop ? route.path.filter((p) => p[2] >= fromT).map((p) => [p[0], p[1]]) : [];
  const live = rr && v ? [v.pos, ...rr.path, ...rest] : track.offRoute || !v || track.stale ? [] : [v.pos, ...rest];
  const heading = Math.round((v?.heading || 0) / 10) * 10;
  const num = track.busNumber || track.bus?.bus_number;
  const cls = track.stale ? 'is-stale' : '';
  const icon = useMemo(() => busIcon(num, heading, cls), [num, heading, cls]);
  const school = stops.find((s) => s.is_school);
  const childStop = stops.find((s) => s.id === childStopId);

  return (
    <MapContainer
      key={route.id}
      bounds={[...all, MIDDLE_SCHOOL]}
      boundsOptions={{ paddingTopLeft: [36, 70], paddingBottomRight: [36, padBottom] }}
      className="h-full w-full"
      zoomControl={false}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      attributionControl={interactive}
    >
      <TileLayer url={TILES} attribution={ATTR} />
      <AutoResize />
      <Polyline positions={all} pathOptions={{ color: '#a1a1aa', weight: 3, opacity: 0.6, dashArray: '2 8' }} />
      {done.length > 1 && <Polyline positions={done} pathOptions={{ color: '#3f3f46', weight: 6, opacity: 0.9 }} />}
      {live.length > 1 && <Polyline positions={live} pathOptions={{ color: '#e11d2e', weight: 6, opacity: 0.95 }} />}
      {stops.filter((s) => !s.is_school && s.id !== childStopId).map((s) => (
        <CircleMarker key={s.id} center={[s.lat, s.lng]} {...stopStyle(s, s.id === nextStop?.id)}>
          <Tooltip direction="top">{s.id === nextStop?.id ? 'Next · ' : s.done ? 'Completed · ' : ''}{s.name}</Tooltip>
        </CircleMarker>
      ))}
      {school && (
        <Marker position={[school.lat, school.lng]} icon={schoolIcon('HS')}>
          <Tooltip direction="top" offset={[0, -16]}>North Andover High School</Tooltip>
        </Marker>
      )}
      <Marker position={MIDDLE_SCHOOL} icon={schoolIcon('MS')}>
        <Tooltip direction="top" offset={[0, -16]}>North Andover Middle School</Tooltip>
      </Marker>
      {childStop && (
        <CircleMarker center={[childStop.lat, childStop.lng]} radius={7} pathOptions={{ color: '#e11d2e', fillColor: '#e11d2e', fillOpacity: 1, weight: 4 }} />
      )}
      {v && (
        <Marker position={v.pos} icon={icon} zIndexOffset={1000}>
          <Tooltip direction="top" offset={[0, -24]}>Bus {num}{track.stale ? ' · last known location' : ''}</Tooltip>
        </Marker>
      )}
    </MapContainer>
  );
}