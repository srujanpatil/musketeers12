import L from 'leaflet';
import { Globe2, Layers, Network } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { HIGHWAY_EDGES, HIGHWAY_NODES, getEdgeWaypoints } from '../data/highwayNetwork';
import type { Corridor, EffectiveStation, TripPlan } from '../types/ev';

interface RouteMapProps {
  corridor: Corridor;
  plan: TripPlan;
  selectedStationId: string | null;
  onSelectStation: (stationId: string) => void;
  onQuickSetDestination?: (nodeId: string) => void;
}

function MapAutoResize() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const triggerResize = () => {
      map.invalidateSize({ animate: false });
    };

    triggerResize();
    const t1 = window.setTimeout(triggerResize, 120);
    const t2 = window.setTimeout(triggerResize, 400);

    const observer = new ResizeObserver(triggerResize);
    observer.observe(container);
    window.addEventListener('resize', triggerResize);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
      window.removeEventListener('resize', triggerResize);
    };
  }, [map]);

  return null;
}

function FitViewController({
  corridor,
  showAllIndia,
}: {
  corridor: Corridor;
  showAllIndia: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize({ animate: false });
    if (showAllIndia) {
      const indiaBounds = L.latLngBounds([
        [8.4, 68.5],
        [30.2, 89.2],
      ]);
      map.fitBounds(indiaBounds, { padding: [24, 24], animate: true, duration: 0.4 });
      return;
    }
    const latlngs: [number, number][] = corridor.waypoints.map((w) => [w.lat, w.lng]);
    const bounds = L.latLngBounds(latlngs);
    map.fitBounds(bounds, { padding: [52, 52], maxZoom: 10, animate: false });
  }, [corridor, showAllIndia, map]);

  return null;
}

function FocusSelectedStation({
  station,
}: {
  station: EffectiveStation | undefined;
}) {
  const map = useMap();

  useEffect(() => {
    if (!station) return;
    map.panTo([station.lat, station.lng], { animate: true, duration: 0.35 });
  }, [station?.id, map]);

  return null;
}

function createStationIcon(station: EffectiveStation, isSelected: boolean): L.DivIcon {
  const bg = !station.isCompatible
    ? '#475569'
    : station.status === 'healthy'
    ? '#10F5A0'
    : station.status === 'busy'
    ? '#F59E0B'
    : '#F43F5E';

  const textColor = !station.isCompatible ? '#E2E8F0' : '#090D12';
  const roleClass = station.isPrimaryStop
    ? 'volt-pin-primary'
    : station.isBackupForStopId
    ? 'volt-pin-backup'
    : 'volt-pin-normal';
  const selectedClass = isSelected ? 'volt-pin-selected' : '';
  const size = station.isPrimaryStop ? 34 : station.isBackupForStopId ? 30 : 26;

  return L.divIcon({
    className: 'volt-pin-wrapper',
    html: `<div class="volt-pin ${roleClass} ${selectedClass}" style="background:${bg};color:${textColor};">${
      station.status === 'offline' ? '✕' : station.reliabilityScore
    }</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createEndpointIcon(label: 'A' | 'B'): L.DivIcon {
  const bg = label === 'A' ? '#E6EDF5' : '#10F5A0';
  return L.divIcon({
    className: 'volt-pin-wrapper',
    html: `<div class="volt-endpoint" style="background:${bg};color:#090D12;">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export function RouteMap({
  corridor,
  plan,
  selectedStationId,
  onSelectStation,
  onQuickSetDestination,
}: RouteMapProps) {
  const [tileMode, setTileMode] = useState<'carto' | 'osm'>('carto');
  const [cartoFailedCount, setCartoFailedCount] = useState(0);
  const [showNetwork, setShowNetwork] = useState(true);
  const [showAllIndia, setShowAllIndia] = useState(false);

  const networkLines = useMemo(
    () =>
      HIGHWAY_EDGES.map((edge) => ({
        id: edge.id,
        code: edge.code,
        name: edge.name,
        type: edge.type,
        distanceKm: edge.distanceKm,
        positions: getEdgeWaypoints(edge, false).map((p) => [p.lat, p.lng] as [number, number]),
      })),
    []
  );

  const routePositions = useMemo<[number, number][]>(
    () => corridor.waypoints.map((w) => [w.lat, w.lng]),
    [corridor]
  );

  const origin = corridor.waypoints[0];
  const destination = corridor.waypoints[corridor.waypoints.length - 1];

  const selectedStation = useMemo(
    () => plan.stations.find((s) => s.id === selectedStationId),
    [plan.stations, selectedStationId]
  );

  const routeColor =
    plan.status === 'insufficient_range' || plan.status === 'no_compatible_chargers'
      ? '#F43F5E'
      : plan.status === 'rerouted'
      ? '#22D3EE'
      : '#10F5A0';

  const handleCartoTileError = () => {
    setCartoFailedCount((prev) => {
      const next = prev + 1;
      if (next >= 3 && tileMode === 'carto') {
        setTileMode('osm');
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-full min-h-[260px] bg-[#090D12]">
      <MapContainer
        center={[origin.lat, origin.lng]}
        zoom={7}
        style={{ width: '100%', height: '100%' }}
        className="z-0"
        scrollWheelZoom={true}
      >
        {tileMode === 'carto' ? (
          <TileLayer
            key="carto-dark"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
            maxZoom={19}
            eventHandlers={{ tileerror: handleCartoTileError }}
          />
        ) : (
          <TileLayer
            key={`osm-${cartoFailedCount}`}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        )}

        <MapAutoResize />
        <FitViewController corridor={corridor} showAllIndia={showAllIndia} />
        <FocusSelectedStation station={selectedStation} />

        {/* Full Pan-India NH & SH Network Overlay */}
        {showNetwork &&
          networkLines.map((line) => (
            <Polyline
              key={`net-${line.id}`}
              positions={line.positions}
              pathOptions={
                line.type === 'NH'
                  ? {
                      color: '#34D399',
                      weight: 1.6,
                      opacity: 0.34,
                    }
                  : {
                      color: '#F59E0B',
                      weight: 1.3,
                      dashArray: '4 5',
                      opacity: 0.34,
                    }
              }
            >
              <Tooltip sticky direction="top" className="volt-tooltip">
                <div className="font-mono text-[11px] font-semibold">
                  <span className={line.type === 'SH' ? 'text-[#F59E0B]' : 'text-[#10F5A0]'}>
                    {line.code}
                  </span>{' '}
                  · {line.distanceKm} km (2-way)
                </div>
                <div className="text-[11px] text-[#9FB0C4]">{line.name}</div>
              </Tooltip>
            </Polyline>
          ))}

        {/* Clickable NH/SH City Hubs across India */}
        {showNetwork &&
          HIGHWAY_NODES.map((node) => {
            const isEndpoint = node.id === corridor.originId || node.id === corridor.destinationId;
            if (isEndpoint) return null;
            return (
              <CircleMarker
                key={`hub-${node.id}`}
                center={[node.lat, node.lng]}
                radius={node.tier === 'metro' ? 5 : 3.5}
                pathOptions={{
                  color: '#090D12',
                  weight: 1.5,
                  fillColor: node.tier === 'scenic' ? '#F59E0B' : '#94A3B8',
                  fillOpacity: 0.85,
                }}
                eventHandlers={{
                  click: () => {
                    onQuickSetDestination?.(node.id);
                    setShowAllIndia(false);
                  },
                }}
              >
                <Tooltip direction="top" offset={[0, -6]} className="volt-tooltip">
                  <div className="font-semibold text-[#E6EDF5]">{node.name}</div>
                  <div className="text-[10px] text-[#9FB0C4]">
                    {node.state} · Click to route here
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}

        {/* Active route outer glow */}
        <Polyline
          positions={routePositions}
          pathOptions={{
            color: routeColor,
            weight: 9,
            opacity: 0.18,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
        {/* Active route segments (solid for NH, dashed subtle highlight for SH) */}
        {corridor.segments && corridor.segments.length > 0 ? (
          corridor.segments.map((seg, i) => (
            <Polyline
              key={`active-seg-${i}-${seg.code}`}
              positions={seg.waypoints.map((w) => [w.lat, w.lng] as [number, number])}
              pathOptions={{
                color:
                  plan.status === 'insufficient_range' || plan.status === 'no_compatible_chargers'
                    ? '#F43F5E'
                    : plan.status === 'rerouted'
                    ? '#22D3EE'
                    : seg.type === 'SH'
                    ? '#F59E0B'
                    : '#10F5A0',
                weight: 3.8,
                opacity: 0.96,
                dashArray: seg.type === 'SH' ? '8 5' : undefined,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            >
              <Tooltip sticky direction="top" className="volt-tooltip">
                <div className="font-mono text-[11px] font-semibold">
                  {seg.code} ({seg.type}) · {seg.distanceKm} km
                </div>
                <div className="text-[11px] text-[#CBD5E1]">
                  {seg.from} → {seg.to}
                </div>
              </Tooltip>
            </Polyline>
          ))
        ) : (
          <Polyline
            positions={routePositions}
            pathOptions={{
              color: routeColor,
              weight: 3.8,
              opacity: 0.95,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        )}

        {/* Backup fail-safe link lines */}
        {plan.stops.map((stop) => {
          if (!stop.backup) return null;
          return (
            <Polyline
              key={`backup-link-${stop.station.id}-${stop.backup.id}`}
              positions={[
                [stop.station.lat, stop.station.lng],
                [stop.backup.lat, stop.backup.lng],
              ]}
              pathOptions={{
                color: '#22D3EE',
                weight: 2,
                dashArray: '5 6',
                opacity: 0.85,
              }}
            />
          );
        })}

        {/* Origin & Destination Markers */}
        <Marker position={[origin.lat, origin.lng]} icon={createEndpointIcon('A')}>
          <Tooltip direction="top" offset={[0, -14]} className="volt-tooltip">
            <div className="font-semibold">{corridor.origin}</div>
            <div className="text-[11px] text-[#9FB0C4] font-mono">
              Start · {origin.elevationM}m elev
            </div>
          </Tooltip>
        </Marker>
        <Marker position={[destination.lat, destination.lng]} icon={createEndpointIcon('B')}>
          <Tooltip direction="top" offset={[0, -14]} className="volt-tooltip">
            <div className="font-semibold">{corridor.destination}</div>
            <div className="text-[11px] text-[#9FB0C4] font-mono">
              Arrive {plan.finalArrivalSocPct}% · {destination.elevationM}m elev
            </div>
          </Tooltip>
        </Marker>

        {/* Charging Station Pins */}
        {plan.stations.map((station) => (
          <Marker
            key={`${station.id}-${station.status}-${station.reliabilityScore}-${
              station.isPrimaryStop ? 'p' : station.isBackupForStopId ? 'b' : 'n'
            }-${selectedStationId === station.id ? 's' : 'u'}`}
            position={[station.lat, station.lng]}
            icon={createStationIcon(station, selectedStationId === station.id)}
            eventHandlers={{
              click: () => onSelectStation(station.id),
            }}
          >
            <Tooltip direction="top" offset={[0, -14]} className="volt-tooltip">
              <div className="font-semibold text-[#E6EDF5]">{station.name}</div>
              <div className="text-[11px] text-[#9FB0C4] font-mono tabular-nums mt-0.5">
                {station.isPrimaryStop ? 'PRIMARY STOP · ' : station.isBackupForStopId ? 'BACKUP · ' : ''}
                {station.status === 'offline' ? 'OFFLINE' : `${station.reliabilityScore} score`} ·{' '}
                {station.maxKw} kW ·{' '}
                {station.isCompatible ? 'Plug OK' : 'Incompatible'}
              </div>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>

      {/* Top-right controls + legend */}
      <div className="absolute top-3 right-3 z-[500] flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowAllIndia((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium backdrop-blur-sm shadow-lg cursor-pointer transition-colors ${
              showAllIndia
                ? 'bg-[#10F5A0] border-[#10F5A0] text-[#090D12] font-semibold'
                : 'bg-[#111820]/92 border-[#1F2A37] text-[#CBD5E1] hover:border-[#2E3E52]'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            {showAllIndia ? 'Fit Route' : 'All India'}
          </button>

          <button
            type="button"
            onClick={() => setShowNetwork((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium backdrop-blur-sm shadow-lg cursor-pointer transition-colors ${
              showNetwork
                ? 'bg-[#1A2633]/94 border-[#10F5A0]/45 text-[#10F5A0]'
                : 'bg-[#111820]/92 border-[#1F2A37] text-[#CBD5E1] hover:border-[#2E3E52]'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            NH/SH
          </button>

          <button
            type="button"
            onClick={() => setTileMode((m) => (m === 'carto' ? 'osm' : 'carto'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#111820]/92 border border-[#1F2A37] text-[11px] font-medium text-[#CBD5E1] hover:border-[#2E3E52] backdrop-blur-sm shadow-lg cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#10F5A0]" />
            {tileMode === 'carto' ? 'Dark' : 'OSM'}
          </button>
        </div>

        <div className="hidden sm:flex flex-col gap-1 px-3 py-2 rounded-lg bg-[#111820]/90 border border-[#1F2A37] text-[11px] text-[#CBD5E1] backdrop-blur-sm shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-[#10F5A0] rounded-full" />
            <span>National Highway (NH)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0 border-b-2 border-dashed border-[#F59E0B]" />
            <span>State Highway (SH)</span>
          </div>
          <div className="flex items-center gap-2 pt-0.5 border-t border-[#1F2A37]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10F5A0] border border-[#E6EDF5]" />
            <span>Primary Stop</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10F5A0] border border-dashed border-[#22D3EE]" />
            <span>Backup Fail-Safe</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
            <span>Offline / Avoid</span>
          </div>
        </div>
      </div>

      {/* Warning banner overlay when range insufficient / rerouted */}
      {plan.warningMessage && (
        <div
          className={`absolute top-3 left-14 right-3 sm:right-auto sm:max-w-md z-[500] px-3.5 py-2.5 rounded-lg border backdrop-blur-md shadow-xl text-xs leading-relaxed ${
            plan.status === 'insufficient_range' || plan.status === 'no_compatible_chargers'
              ? 'bg-[#2A1017]/95 border-[#F43F5E]/50 text-[#FECDD3]'
              : 'bg-[#241B0D]/95 border-[#F59E0B]/45 text-[#FDE68A]'
          }`}
        >
          <div className="font-semibold mb-0.5">
            {plan.status === 'no_compatible_chargers'
              ? 'Connector Mismatch'
              : plan.status === 'insufficient_range'
              ? 'Insufficient Range Alert'
              : 'Buffer Caution'}
          </div>
          <div>{plan.warningMessage}</div>
        </div>
      )}
    </div>
  );
}
