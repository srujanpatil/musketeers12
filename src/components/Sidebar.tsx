import {
  ArrowLeftRight,
  BatteryCharging,
  Bike,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Gauge,
  MapPin,
  Route,
  Snowflake,
  Sun,
  Thermometer,
  Trash2,
  Truck,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { HIGHWAY_NODES, QUICK_CORRIDORS } from '../data/highwayNetwork';
import { VEHICLE_CATEGORY_LABELS } from '../data/vehicles';
import type {
  Corridor,
  HighwayPreference,
  LoadPreset,
  SavedTrip,
  SpeedPreset,
  TripConditions,
  TripPlan,
  Vehicle,
  VehicleCategory,
  WeatherPreset,
} from '../types/ev';
import { formatDuration } from '../utils/rangeEngine';

interface SidebarProps {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle;
  selectedCorridor: Corridor;
  originId: string;
  destinationId: string;
  highwayPreference: HighwayPreference;
  conditions: TripConditions;
  plan: TripPlan;
  savedTrips: SavedTrip[];
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectVehicle: (id: string) => void;
  onSelectOrigin: (nodeId: string) => void;
  onSelectDestination: (nodeId: string) => void;
  onReverseRoute: () => void;
  onSelectHighwayPreference: (pref: HighwayPreference) => void;
  onSelectQuickCorridor: (originId: string, destinationId: string) => void;
  onUpdateConditions: (patch: Partial<TripConditions>) => void;
  onLoadSavedTrip: (trip: SavedTrip) => void;
  onDeleteSavedTrip: (id: string) => void;
}

export function Sidebar({
  vehicles,
  selectedVehicle,
  selectedCorridor,
  originId,
  destinationId,
  highwayPreference,
  conditions,
  plan,
  savedTrips,
  isOpenMobile,
  onCloseMobile,
  onSelectVehicle,
  onSelectOrigin,
  onSelectDestination,
  onReverseRoute,
  onSelectHighwayPreference,
  onSelectQuickCorridor,
  onUpdateConditions,
  onLoadSavedTrip,
  onDeleteSavedTrip,
}: SidebarProps) {
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'NH' | 'SH'>('ALL');
  const [showQuickList, setShowQuickList] = useState(false);
  const [vehicleCatFilter, setVehicleCatFilter] = useState<'all' | VehicleCategory>('all');

  const isOpenCabin =
    selectedVehicle.category === 'scooter' ||
    selectedVehicle.category === 'motorcycle' ||
    selectedVehicle.category === 'three_wheeler';

  const vehicleGroups = useMemo(() => {
    const order: VehicleCategory[] = ['car', 'scooter', 'motorcycle', 'three_wheeler', 'bus', 'truck'];
    const filtered =
      vehicleCatFilter === 'all'
        ? vehicles
        : vehicles.filter((v) => v.category === vehicleCatFilter);
    return order
      .map((cat) => ({
        cat,
        label: VEHICLE_CATEGORY_LABELS[cat],
        items: filtered.filter((v) => v.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [vehicles, vehicleCatFilter]);

  const groupedNodes = useMemo(() => {
    const groups: Record<string, typeof HIGHWAY_NODES> = {};
    for (const n of HIGHWAY_NODES) {
      if (!groups[n.state]) groups[n.state] = [];
      groups[n.state].push(n);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const filteredQuick = useMemo(
    () =>
      QUICK_CORRIDORS.filter((c) => quickFilter === 'ALL' || c.highwayType === quickFilter),
    [quickFilter]
  );

  const speedOptions: { value: SpeedPreset; label: string; sub: string }[] = [
    { value: 'eco', label: 'Eco', sub: `${selectedVehicle.avgSpeedKmh.eco} km/h` },
    { value: 'normal', label: 'Normal', sub: `${selectedVehicle.avgSpeedKmh.normal} km/h` },
    { value: 'fast', label: 'Fast', sub: `${selectedVehicle.avgSpeedKmh.fast} km/h` },
  ];

  const loadOptions: { value: LoadPreset; label: string }[] = [
    { value: 'solo', label: 'Solo' },
    { value: 'family', label: 'Family' },
    { value: 'full', label: 'Full' },
  ];

  const weatherOptions: { value: WeatherPreset; label: string; icon: typeof Sun }[] = [
    { value: 'cool', label: 'Cool', icon: Thermometer },
    { value: 'hot', label: 'Hot', icon: Sun },
    { value: 'rain', label: 'Rain', icon: CloudRain },
  ];

  const content = (
    <div className="flex flex-col h-full bg-[#0C1219] border-r border-[#1F2A37] overflow-y-auto">
      {/* Mobile header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2A37] lg:hidden">
        <span className="text-sm font-semibold text-[#E6EDF5]">Trip Controls</span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#111820] text-[#9FB0C4] hover:text-[#E6EDF5]"
          aria-label="Close trip controls"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-5">
        {/* Any-to-Any Bidirectional NH & SH Route Builder */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1]">
              <MapPin className="w-3.5 h-3.5 text-[#10F5A0]" />
              Any NH / SH Route
            </span>
            <span className="font-mono text-[11px] text-[#7E90A6] tabular-nums">
              {selectedCorridor.distanceKm} km
            </span>
          </div>

          <div className="space-y-2 relative">
            <select
              aria-label="Origin city"
              value={originId}
              onChange={(e) => onSelectOrigin(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#111820] border border-[#1F2A37] text-xs font-medium text-[#E6EDF5] focus:outline-none focus:border-[#10F5A0] transition-colors cursor-pointer"
            >
              {groupedNodes.map(([state, nodes]) => (
                <optgroup key={`orig-${state}`} label={state} className="bg-[#111820]">
                  {nodes.map((n) => (
                    <option
                      key={`o-${n.id}`}
                      value={n.id}
                      disabled={n.id === destinationId}
                      className="bg-[#111820] text-[#E6EDF5]"
                    >
                      From: {n.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <select
                aria-label="Destination city"
                value={destinationId}
                onChange={(e) => onSelectDestination(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#111820] border border-[#1F2A37] text-xs font-medium text-[#E6EDF5] focus:outline-none focus:border-[#10F5A0] transition-colors cursor-pointer"
              >
                {groupedNodes.map(([state, nodes]) => (
                  <optgroup key={`dest-${state}`} label={state} className="bg-[#111820]">
                    {nodes.map((n) => (
                      <option
                        key={`d-${n.id}`}
                        value={n.id}
                        disabled={n.id === originId}
                        className="bg-[#111820] text-[#E6EDF5]"
                      >
                        To: {n.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <button
                type="button"
                onClick={onReverseRoute}
                title="Swap Origin & Destination"
                aria-label="Swap Origin and Destination"
                className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#111820] border border-[#1F2A37] text-[#10F5A0] hover:bg-[#1A2430] hover:border-[#10F5A0]/60 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Highway Preference Toggle: All / NH Priority / SH Preferred */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#111820] border border-[#1F2A37]">
            {(
              [
                { value: 'all', label: 'All Roads' },
                { value: 'nh', label: 'NH Only' },
                { value: 'sh', label: 'SH Scenic' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSelectHighwayPreference(opt.value)}
                className={`py-1.5 px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  highwayPreference === opt.value
                    ? opt.value === 'sh'
                      ? 'bg-[#F59E0B] text-[#090D12] font-semibold'
                      : 'bg-[#10F5A0] text-[#090D12] font-semibold'
                    : 'text-[#8B9DB3] hover:text-[#E6EDF5]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Active highway segments summary */}
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#7E90A6]">
            <span className="truncate">
              Via{' '}
              <span
                className={`font-mono ${
                  selectedCorridor.highwayType === 'SH'
                    ? 'text-[#F59E0B]'
                    : selectedCorridor.highwayType === 'MIXED'
                    ? 'text-[#22D3EE]'
                    : 'text-[#10F5A0]'
                }`}
              >
                {selectedCorridor.highwayCodes.join(' · ')}
              </span>
            </span>
            <span className="font-mono tabular-nums shrink-0">
              {selectedCorridor.avgElevationGainM > 0
                ? `+${selectedCorridor.avgElevationGainM}m`
                : `${selectedCorridor.avgElevationGainM}m`}
            </span>
          </div>

          {/* Collapsible Quick-Pick NH & SH Corridors */}
          <div className="rounded-lg bg-[#111820] border border-[#1F2A37] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowQuickList((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-medium text-[#CBD5E1] hover:bg-[#161F2A] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Route className="w-3.5 h-3.5 text-[#10F5A0]" />
                Quick-Pick NH &amp; SH Routes ({QUICK_CORRIDORS.length})
              </span>
              {showQuickList ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#7E90A6]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#7E90A6]" />
              )}
            </button>

            {showQuickList && (
              <div className="p-2 border-t border-[#1F2A37] space-y-2">
                <div className="flex gap-1">
                  {(['ALL', 'NH', 'SH'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuickFilter(t)}
                      className={`flex-1 py-1 rounded text-[10px] font-semibold cursor-pointer ${
                        quickFilter === t
                          ? 'bg-[#1E2B3B] text-[#E6EDF5]'
                          : 'text-[#7E90A6] hover:text-[#CBD5E1]'
                      }`}
                    >
                      {t === 'ALL' ? 'All' : t === 'NH' ? 'National (NH)' : 'State (SH)'}
                    </button>
                  ))}
                </div>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {filteredQuick.map((qc) => {
                    const isActive =
                      (originId === qc.originId && destinationId === qc.destinationId) ||
                      (originId === qc.destinationId && destinationId === qc.originId);
                    return (
                      <button
                        key={qc.id}
                        type="button"
                        onClick={() => {
                          onSelectQuickCorridor(qc.originId, qc.destinationId);
                          setShowQuickList(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-[11px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#10F5A0]/14 text-[#10F5A0]'
                            : 'text-[#CBD5E1] hover:bg-[#1A2430]'
                        }`}
                      >
                        <span className="truncate font-medium">{qc.label}</span>
                        <span className="font-mono text-[10px] shrink-0 text-[#8B9DB3]">
                          <span
                            className={
                              qc.highwayType === 'SH' ? 'text-[#F59E0B]' : 'text-[#10F5A0]'
                            }
                          >
                            {qc.code}
                          </span>{' '}
                          · {qc.distanceLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="border-t border-[#1F2A37]" />

        {/* Vehicle Selector — All EV Categories */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="vehicle-select"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1]"
            >
              {selectedVehicle.category === 'bus' ? (
                <Bus className="w-3.5 h-3.5 text-[#10F5A0]" />
              ) : selectedVehicle.category === 'truck' ? (
                <Truck className="w-3.5 h-3.5 text-[#10F5A0]" />
              ) : selectedVehicle.category === 'scooter' || selectedVehicle.category === 'motorcycle' ? (
                <Bike className="w-3.5 h-3.5 text-[#10F5A0]" />
              ) : (
                <Car className="w-3.5 h-3.5 text-[#10F5A0]" />
              )}
              EV Vehicle ({vehicles.length})
            </label>
            <span className="font-mono text-[11px] text-[#7E90A6]">
              {selectedVehicle.connector}
            </span>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#111820] border border-[#1F2A37]">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'car', label: 'Car' },
                { id: 'scooter', label: 'Scooter' },
                { id: 'motorcycle', label: 'Bike' },
                { id: 'three_wheeler', label: '3W' },
                { id: 'bus', label: 'Bus' },
                { id: 'truck', label: 'Truck' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setVehicleCatFilter(tab.id);
                  if (tab.id !== 'all') {
                    const first = vehicles.find((v) => v.category === tab.id);
                    if (first) onSelectVehicle(first.id);
                  }
                }}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  vehicleCatFilter === tab.id
                    ? 'bg-[#10F5A0] text-[#090D12] font-semibold'
                    : 'text-[#8B9DB3] hover:text-[#E6EDF5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            id="vehicle-select"
            value={selectedVehicle.id}
            onChange={(e) => onSelectVehicle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-[#111820] border border-[#1F2A37] text-sm text-[#E6EDF5] focus:outline-none focus:border-[#10F5A0] transition-colors cursor-pointer"
          >
            {vehicleGroups.map((group) => (
              <optgroup key={group.cat} label={group.label} className="bg-[#111820]">
                {group.items.map((v) => (
                  <option key={v.id} value={v.id} className="bg-[#111820] text-[#E6EDF5]">
                    {v.brand} {v.name} — {v.batteryKwh} kWh
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="flex items-center justify-between text-[11px] text-[#8B9DB3] font-mono tabular-nums">
            <span>{selectedVehicle.batteryKwh} kWh</span>
            <span>·</span>
            <span>Max {selectedVehicle.maxChargeKw} kW</span>
            <span>·</span>
            <span>{selectedVehicle.realEfficiencyWhKm} Wh/km</span>
          </div>
        </section>

        <div className="border-t border-[#1F2A37]" />

        {/* Battery Sliders */}
        <section className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="start-soc"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1]"
              >
                <BatteryCharging className="w-3.5 h-3.5 text-[#10F5A0]" />
                Starting Battery
              </label>
              <span className="font-mono text-sm font-semibold text-[#10F5A0] tabular-nums">
                {conditions.startSocPct}%
              </span>
            </div>
            <input
              id="start-soc"
              type="range"
              min={15}
              max={100}
              step={1}
              value={conditions.startSocPct}
              onChange={(e) => onUpdateConditions({ startSocPct: Number(e.target.value) })}
              className="w-full volt-slider cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#6B7C91] mt-1 font-mono tabular-nums">
              <span>15%</span>
              <span>{plan.range.usableRangeAtStartKm} km available</span>
              <span>100%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="buffer-soc" className="text-xs font-semibold text-[#CBD5E1]">
                Arrival Safety Buffer
              </label>
              <span className="font-mono text-sm font-semibold text-[#F59E0B] tabular-nums">
                {conditions.arrivalBufferPct}%
              </span>
            </div>
            <input
              id="buffer-soc"
              type="range"
              min={5}
              max={35}
              step={1}
              value={conditions.arrivalBufferPct}
              onChange={(e) => onUpdateConditions({ arrivalBufferPct: Number(e.target.value) })}
              className="w-full volt-slider caution-slider cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#6B7C91] mt-1 font-mono tabular-nums">
              <span>5% tight</span>
              <span>Recommended 15%</span>
              <span>35% safe</span>
            </div>
          </div>
        </section>

        <div className="border-t border-[#1F2A37]" />

        {/* Real-World Conditions */}
        <section className="space-y-3.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] mb-2">
              <Gauge className="w-3.5 h-3.5 text-[#10F5A0]" />
              Driving Pace
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#111820] border border-[#1F2A37]">
              {speedOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateConditions({ speed: opt.value })}
                  className={`py-1.5 px-2 rounded-md text-center transition-colors cursor-pointer ${
                    conditions.speed === opt.value
                      ? 'bg-[#10F5A0] text-[#090D12] font-semibold'
                      : 'text-[#9FB0C4] hover:text-[#E6EDF5]'
                  }`}
                >
                  <div className="text-xs leading-tight whitespace-nowrap">{opt.label}</div>
                  <div
                    className={`text-[10px] font-mono tabular-nums leading-tight ${
                      conditions.speed === opt.value ? 'text-[#090D12]/80' : 'text-[#6B7C91]'
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#9FB0C4]" />
                Cabin Load
              </div>
              <div className="flex p-1 rounded-lg bg-[#111820] border border-[#1F2A37]">
                {loadOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateConditions({ load: opt.value })}
                    className={`flex-1 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      conditions.load === opt.value
                        ? 'bg-[#1E2B3B] text-[#E6EDF5]'
                        : 'text-[#7E90A6] hover:text-[#CBD5E1]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] mb-1.5">
                <Snowflake className="w-3.5 h-3.5 text-[#9FB0C4]" />
                Climate (AC)
              </div>
              <button
                type="button"
                disabled={isOpenCabin}
                onClick={() => onUpdateConditions({ acOn: !conditions.acOn })}
                className={`w-full py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center justify-between transition-colors ${
                  isOpenCabin
                    ? 'bg-[#111820]/50 border-[#1F2A37] text-[#5B6B7F] cursor-not-allowed'
                    : conditions.acOn
                    ? 'bg-[#10F5A0]/12 border-[#10F5A0]/40 text-[#10F5A0] cursor-pointer'
                    : 'bg-[#111820] border-[#1F2A37] text-[#9FB0C4] hover:border-[#2E3E52] cursor-pointer'
                }`}
              >
                <span>
                  {isOpenCabin
                    ? 'N/A'
                    : conditions.acOn
                    ? 'AC On'
                    : 'AC Off'}
                </span>
                <span className="font-mono text-[10px]">
                  {isOpenCabin ? '—' : conditions.acOn ? '-8%' : '0%'}
                </span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] mb-1.5">
              <Wind className="w-3.5 h-3.5 text-[#9FB0C4]" />
              Temperature / Weather
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#111820] border border-[#1F2A37]">
              {weatherOptions.map((opt) => {
                const Icon = opt.icon;
                const active = conditions.weather === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateConditions({ weather: opt.value })}
                    className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1E2B3B] text-[#E6EDF5]'
                        : 'text-[#7E90A6] hover:text-[#CBD5E1]'
                    }`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="border-t border-[#1F2A37]" />

        {/* Transparent Real-World Range Calculator */}
        <section className="rounded-xl bg-[#111820] border border-[#1F2A37] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowBreakdown((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-[#161F2A] transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs font-semibold text-[#E6EDF5]">Real-World Range Calculator</div>
              <div className="text-[11px] text-[#7E90A6] font-mono tabular-nums mt-0.5">
                Claimed {plan.range.claimedRangeKm} →{' '}
                <span className="text-[#10F5A0] font-semibold">
                  {plan.range.adjustedFullRangeKm} km
                </span>
              </div>
            </div>
            {showBreakdown ? (
              <ChevronUp className="w-4 h-4 text-[#7E90A6]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#7E90A6]" />
            )}
          </button>

          {showBreakdown && (
            <div className="px-3.5 pb-3 pt-1 border-t border-[#1F2A37] space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#9FB0C4]">
                <span>Real-world baseline</span>
                <span className="font-mono tabular-nums text-[#E6EDF5]">
                  {plan.range.baseRealRangeKm} km
                </span>
              </div>

              {plan.range.factors.map((f) => (
                <div key={f.id} className="flex items-center justify-between text-[11px] gap-2">
                  <div className="min-w-0">
                    <span className="text-[#CBD5E1]">{f.label}</span>
                    <span className="text-[#6B7C91] ml-1 hidden sm:inline">· {f.detail}</span>
                  </div>
                  <span
                    className={`font-mono tabular-nums shrink-0 ${
                      f.pctImpact > 0
                        ? 'text-[#10F5A0]'
                        : f.pctImpact < 0
                        ? 'text-[#F59E0B]'
                        : 'text-[#7E90A6]'
                    }`}
                  >
                    {f.pctImpact > 0 ? `+${f.pctImpact}%` : `${f.pctImpact}%`}
                  </span>
                </div>
              ))}

              <div className="pt-2 border-t border-[#1F2A37] flex items-center justify-between text-xs">
                <span className="text-[#9FB0C4]">Effective efficiency</span>
                <span className="font-mono font-semibold text-[#E6EDF5] tabular-nums">
                  {plan.range.effectiveWhKm} Wh/km
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Saved Trips */}
        {savedTrips.length > 0 && (
          <section className="space-y-2">
            <div className="text-xs font-semibold text-[#CBD5E1]">Saved Trips</div>
            <div className="space-y-1.5">
              {savedTrips.map((trip) => (
                <div
                  key={trip.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#111820] border border-[#1F2A37] hover:border-[#2E3E52] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onLoadSavedTrip(trip)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="text-xs font-medium text-[#E6EDF5] truncate">{trip.title}</div>
                    <div className="text-[10px] font-mono text-[#7E90A6] tabular-nums">
                      {trip.conditions.startSocPct}% start · {trip.stopsCount} stop
                      {trip.stopsCount === 1 ? '' : 's'} · {formatDuration(trip.totalMinutes)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedTrip(trip.id)}
                    className="p-1 text-[#6B7C91] hover:text-[#F43F5E] transition-colors cursor-pointer"
                    aria-label="Delete saved trip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[328px] xl:w-[352px] shrink-0 h-full overflow-hidden">
        {content}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-[1200] lg:hidden flex">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[316px] max-w-[90vw] h-full shadow-2xl">{content}</div>
        </div>
      )}
    </>
  );
}
