import {
  Activity,
  ChevronDown,
  ChevronUp,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { HeaderStats } from './components/HeaderStats';
import { ItineraryList } from './components/ItineraryList';
import { ReportModal } from './components/ReportModal';
import { RouteMap } from './components/RouteMap';
import { Sidebar } from './components/Sidebar';
import { SoCChart } from './components/SoCChart';
import { StationDrawer } from './components/StationDrawer';
import { CORRIDORS } from './data/corridors';
import { NODE_MAP, buildCorridorBetweenCities } from './data/highwayNetwork';
import { VEHICLES } from './data/vehicles';
import type {
  EffectiveStation,
  HighwayPreference,
  ReportType,
  SavedTrip,
  StationReport,
  TripConditions,
} from './types/ev';
import { planTrip } from './utils/rangeEngine';

const STORAGE_REPORTS_KEY = 'voltroute_reports_v1';
const STORAGE_TRIPS_KEY = 'voltroute_saved_trips_v1';

const DEFAULT_CONDITIONS: TripConditions = {
  startSocPct: 75,
  arrivalBufferPct: 15,
  speed: 'normal',
  acOn: true,
  load: 'family',
  weather: 'cool',
};

const SEEDED_REPORTS: StationReport[] = [
  {
    id: 'seed-rep-1',
    stationId: 'del-jai-neemrana',
    corridorId: 'route-delhi-jaipur-all',
    type: 'working_fast',
    comment: 'Bay 3 pulled 56 kW steady. Food court open 24/7.',
    timestamp: Date.now() - 1000 * 60 * 11,
    reporter: 'Arjun M.',
  },
  {
    id: 'seed-rep-2',
    stationId: 'blr-mys-mandya-jio',
    corridorId: 'route-bengaluru-mysuru-all',
    type: 'offline',
    comment: 'Both CCS2 guns showing E04 fault after voltage drop.',
    timestamp: Date.now() - 1000 * 60 * 19,
    reporter: 'Priya S.',
  },
];

interface ToastState {
  id: number;
  title: string;
  message: string;
  tone: 'volt' | 'caution' | 'alert';
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('tata-nexon-lr');
  const [originId, setOriginId] = useState<string>('delhi');
  const [destinationId, setDestinationId] = useState<string>('jaipur');
  const [highwayPreference, setHighwayPreference] = useState<HighwayPreference>('all');
  const [conditions, setConditions] = useState<TripConditions>(DEFAULT_CONDITIONS);
  const [simulatedOutages, setSimulatedOutages] = useState<string[]>([]);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [reportingStation, setReportingStation] = useState<EffectiveStation | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(true);
  const [drawerTab, setDrawerTab] = useState<'itinerary' | 'chart'>('itinerary');
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [reports, setReports] = useState<StationReport[]>(() =>
    loadFromStorage<StationReport[]>(STORAGE_REPORTS_KEY, SEEDED_REPORTS)
  );
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>(() =>
    loadFromStorage<SavedTrip[]>(STORAGE_TRIPS_KEY, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage quota errors
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(savedTrips));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedTrips]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (title: string, message: string, tone: ToastState['tone'] = 'volt') => {
    setToast({ id: Date.now(), title, message, tone });
  };

  const selectedVehicle = useMemo(
    () => VEHICLES.find((v) => v.id === selectedVehicleId) ?? VEHICLES[0],
    [selectedVehicleId]
  );

  const selectedCorridor = useMemo(() => {
    return (
      buildCorridorBetweenCities(originId, destinationId, highwayPreference) ??
      CORRIDORS[2]
    );
  }, [originId, destinationId, highwayPreference]);

  const plan = useMemo(
    () =>
      planTrip(
        selectedVehicle,
        selectedCorridor,
        conditions,
        simulatedOutages,
        reports
      ),
    [selectedVehicle, selectedCorridor, conditions, simulatedOutages, reports]
  );

  const selectedStation = useMemo(
    () => plan.stations.find((s) => s.id === selectedStationId) ?? null,
    [plan.stations, selectedStationId]
  );

  const resetRouteUi = () => {
    setSimulatedOutages([]);
    setSelectedStationId(null);
  };

  const handleSelectOrigin = (nextOriginId: string) => {
    if (nextOriginId === destinationId) {
      setDestinationId(originId);
    }
    setOriginId(nextOriginId);
    resetRouteUi();
  };

  const handleSelectDestination = (nextDestId: string) => {
    if (nextDestId === originId) {
      setOriginId(destinationId);
    }
    setDestinationId(nextDestId);
    resetRouteUi();
  };

  const handleQuickSetDestinationFromMap = (nodeId: string) => {
    if (nodeId === originId) return;
    setDestinationId(nodeId);
    resetRouteUi();
    const city = NODE_MAP[nodeId];
    if (city) {
      showToast(
        'Route Updated',
        `Planned route from ${selectedCorridor.origin} to ${city.name}.`,
        'volt'
      );
    }
  };

  const handleReverseRoute = () => {
    setOriginId(destinationId);
    setDestinationId(originId);
    resetRouteUi();
    showToast(
      'Direction Reversed',
      `Now routing ${selectedCorridor.destination} → ${selectedCorridor.origin}.`,
      'volt'
    );
  };

  const handleSelectQuickCorridor = (nextOrigin: string, nextDest: string) => {
    setOriginId(nextOrigin);
    setDestinationId(nextDest);
    resetRouteUi();
    setIsSidebarOpenMobile(false);
  };

  const handleSelectHighwayPreference = (pref: HighwayPreference) => {
    setHighwayPreference(pref);
    resetRouteUi();
  };

  const handleSelectVehicle = (vehicleId: string) => {
    const next = VEHICLES.find((v) => v.id === vehicleId);
    setSelectedVehicleId(vehicleId);
    setSelectedStationId(null);
    if (
      next &&
      (next.category === 'scooter' ||
        next.category === 'motorcycle' ||
        next.category === 'three_wheeler')
    ) {
      setConditions((prev) => ({ ...prev, acOn: false }));
    }
  };

  const handleUpdateConditions = (patch: Partial<TripConditions>) => {
    setConditions((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleOutage = (stationId: string) => {
    const st = selectedCorridor.stations.find((s) => s.id === stationId);
    if (simulatedOutages.includes(stationId)) {
      setSimulatedOutages((prev) => prev.filter((id) => id !== stationId));
      showToast(
        'Station Restored',
        `${st?.name ?? 'Charger'} is back online and available for routing.`,
        'volt'
      );
      return;
    }

    const nextOutages = [...simulatedOutages, stationId];
    setSimulatedOutages(nextOutages);
    const nextPlan = planTrip(
      selectedVehicle,
      selectedCorridor,
      conditions,
      nextOutages,
      reports
    );
    const reroutedStop = nextPlan.stops.find((s) => s.wasRerouted);

    if (nextPlan.status === 'insufficient_range' || nextPlan.status === 'no_compatible_chargers') {
      showToast(
        'Outage Simulated — Range Alert',
        `${st?.name ?? 'Station'} went offline with no open backup within range.`,
        'alert'
      );
    } else if (reroutedStop) {
      showToast(
        'Outage Detected — Auto-Rerouted',
        `Switched to ${reroutedStop.station.name} (${nextPlan.totalDistanceKm} km total · ${nextPlan.confidenceScore}% confidence).`,
        'caution'
      );
    } else {
      showToast(
        'Outage Simulated',
        `${st?.name ?? 'Station'} marked offline on the map.`,
        'caution'
      );
    }
  };

  const handleResetSimulation = () => {
    setSimulatedOutages([]);
    showToast('Simulation Reset', 'All chargers restored to baseline telemetry.', 'volt');
  };

  const handleSubmitReport = (
    stationId: string,
    corridorId: string,
    type: ReportType,
    comment: string
  ) => {
    const newReport: StationReport = {
      id: `rep-${Date.now()}`,
      stationId,
      corridorId,
      type,
      comment,
      timestamp: Date.now(),
      reporter: 'You (Verified Check-In)',
    };
    setReports((prev) => [newReport, ...prev].slice(0, 40));
    const st = selectedCorridor.stations.find((s) => s.id === stationId);
    showToast(
      'Check-In Saved',
      `Updated reliability status for ${st?.name ?? 'station'}.`,
      type === 'offline' ? 'alert' : type === 'working_fast' ? 'volt' : 'caution'
    );
  };

  const handleSaveTrip = () => {
    const trip: SavedTrip = {
      id: `trip-${Date.now()}`,
      title: `${selectedCorridor.shortName} · ${selectedVehicle.name}`,
      vehicleId: selectedVehicle.id,
      corridorId: selectedCorridor.id,
      originId,
      destinationId,
      highwayPreference,
      conditions: { ...conditions },
      stopsCount: plan.stops.length,
      totalMinutes: plan.totalMinutes,
      totalCostInr: plan.totalCostInr,
      confidenceScore: plan.confidenceScore,
      savedAt: Date.now(),
    };
    setSavedTrips((prev) => [trip, ...prev].slice(0, 8));
    showToast('Trip Saved', `Stored "${trip.title}" to your browser.`, 'volt');
  };

  const handleLoadSavedTrip = (trip: SavedTrip) => {
    setSelectedVehicleId(trip.vehicleId);
    if (trip.originId && trip.destinationId) {
      setOriginId(trip.originId);
      setDestinationId(trip.destinationId);
    } else if (trip.corridorId === 'blr-mys') {
      setOriginId('bengaluru');
      setDestinationId('mysuru');
    } else if (trip.corridorId === 'mum-pun') {
      setOriginId('mumbai');
      setDestinationId('pune');
    } else if (trip.corridorId === 'che-pon') {
      setOriginId('chennai');
      setDestinationId('pondicherry');
    } else {
      setOriginId('delhi');
      setDestinationId('jaipur');
    }
    if (trip.highwayPreference) setHighwayPreference(trip.highwayPreference);
    setConditions(trip.conditions);
    resetRouteUi();
    setIsSidebarOpenMobile(false);
    showToast('Trip Loaded', `Restored ${trip.title}.`, 'volt');
  };

  const handleDeleteSavedTrip = (id: string) => {
    setSavedTrips((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#090D12] text-[#E6EDF5]">
      <HeaderStats
        corridor={selectedCorridor}
        plan={plan}
        vehicleCategory={selectedVehicle.category}
        hasSimulatedOutages={simulatedOutages.length > 0}
        onReverseRoute={handleReverseRoute}
        onResetSimulation={handleResetSimulation}
        onSaveTrip={handleSaveTrip}
        onToggleSidebar={() => setIsSidebarOpenMobile((v) => !v)}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Sidebar
          vehicles={VEHICLES}
          selectedVehicle={selectedVehicle}
          selectedCorridor={selectedCorridor}
          originId={originId}
          destinationId={destinationId}
          highwayPreference={highwayPreference}
          conditions={conditions}
          plan={plan}
          savedTrips={savedTrips}
          isOpenMobile={isSidebarOpenMobile}
          onCloseMobile={() => setIsSidebarOpenMobile(false)}
          onSelectVehicle={handleSelectVehicle}
          onSelectOrigin={handleSelectOrigin}
          onSelectDestination={handleSelectDestination}
          onReverseRoute={handleReverseRoute}
          onSelectHighwayPreference={handleSelectHighwayPreference}
          onSelectQuickCorridor={handleSelectQuickCorridor}
          onUpdateConditions={handleUpdateConditions}
          onLoadSavedTrip={handleLoadSavedTrip}
          onDeleteSavedTrip={handleDeleteSavedTrip}
        />

        {/* Right Split Workspace: Full Map + Collapsible Bottom Drawer */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div className="relative flex-1 min-h-[260px] w-full overflow-hidden">
            <div className="absolute inset-0">
              <RouteMap
                corridor={selectedCorridor}
                plan={plan}
                selectedStationId={selectedStationId}
                onSelectStation={(id) => setSelectedStationId(id)}
                onQuickSetDestination={handleQuickSetDestinationFromMap}
              />
            </div>

            {selectedStation && (
              <StationDrawer
                station={selectedStation}
                vehicleConnector={selectedVehicle.connector}
                onClose={() => setSelectedStationId(null)}
                onToggleOutage={handleToggleOutage}
                onOpenReport={(st) => setReportingStation(st)}
              />
            )}

            {/* Crisp Toast Alert */}
            {toast && (
              <div
                role="status"
                aria-live="polite"
                className={`absolute top-3 left-1/2 -translate-x-1/2 z-[1100] max-w-[92%] sm:max-w-md rounded-xl border px-4 py-2.5 shadow-2xl backdrop-blur-md flex items-start gap-2.5 ${
                  toast.tone === 'alert'
                    ? 'bg-[#2A1017]/95 border-[#F43F5E]/55 text-[#FECDD3]'
                    : toast.tone === 'caution'
                    ? 'bg-[#241B0D]/95 border-[#22D3EE]/55 text-[#E0F2FE]'
                    : 'bg-[#0E1E19]/95 border-[#10F5A0]/50 text-[#D1FAE5]'
                }`}
              >
                {toast.tone === 'volt' ? (
                  <ShieldCheck className="w-4 h-4 text-[#10F5A0] shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      toast.tone === 'alert' ? 'text-[#F43F5E]' : 'text-[#22D3EE]'
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight">{toast.title}</div>
                  <div className="text-[11px] opacity-90 mt-0.5 leading-snug">{toast.message}</div>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Bottom Drawer: SoC Curve + Itinerary Timeline */}
          <section
            className={`shrink-0 bg-[#0C1219] border-t border-[#1F2A37] flex flex-col transition-all duration-200 ${
              isDrawerOpen ? 'h-[268px] lg:h-[246px]' : 'h-10'
            }`}
          >
            {/* Drawer Handle Bar */}
            <div className="h-10 shrink-0 px-4 flex items-center justify-between border-b border-[#1F2A37]/80">
              <div className="flex items-center gap-4 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6EDF5] hover:text-[#10F5A0] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isDrawerOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#7E90A6]" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-[#7E90A6]" />
                  )}
                  <span>Battery Curve &amp; Itinerary</span>
                </button>

                <span className="hidden xl:inline text-[11px] text-[#7E90A6] font-mono tabular-nums whitespace-nowrap">
                  Arrive {plan.finalArrivalSocPct}% · {plan.stops.length} stop
                  {plan.stops.length === 1 ? '' : 's'} · {selectedCorridor.highwayCodes.length} hwy
                  {selectedCorridor.highwayCodes.length === 1 ? '' : 's'}
                  {plan.activeOutageCount > 0 ? ` · ${plan.activeOutageCount} outage active` : ''}
                </span>
              </div>

              {/* Mobile/Tablet tab switcher */}
              {isDrawerOpen && (
                <div className="flex xl:hidden items-center gap-1 p-0.5 rounded-md bg-[#111820] border border-[#1F2A37]">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('itinerary')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      drawerTab === 'itinerary'
                        ? 'bg-[#1E2B3B] text-[#E6EDF5]'
                        : 'text-[#7E90A6]'
                    }`}
                  >
                    <ListChecks className="w-3 h-3" />
                    Stops
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('chart')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      drawerTab === 'chart'
                        ? 'bg-[#1E2B3B] text-[#E6EDF5]'
                        : 'text-[#7E90A6]'
                    }`}
                  >
                    <Activity className="w-3 h-3" />
                    SoC Chart
                  </button>
                </div>
              )}
            </div>

            {isDrawerOpen && (
              <div className="flex-1 min-h-0 p-3 grid grid-cols-1 xl:grid-cols-12 gap-3 overflow-hidden">
                {/* SoC Chart */}
                <div
                  className={`xl:col-span-6 min-h-0 h-full ${
                    drawerTab === 'chart' ? 'block' : 'hidden xl:block'
                  }`}
                >
                  <SoCChart plan={plan} arrivalBufferPct={conditions.arrivalBufferPct} />
                </div>

                {/* Stop-by-stop Itinerary */}
                <div
                  className={`xl:col-span-6 min-h-0 h-full xl:border-l xl:border-[#1F2A37] xl:pl-3 ${
                    drawerTab === 'itinerary' ? 'block' : 'hidden xl:block'
                  }`}
                >
                  <ItineraryList
                    corridor={selectedCorridor}
                    plan={plan}
                    reports={reports}
                    onSelectStation={(id) => setSelectedStationId(id)}
                    onSimulateOutage={handleToggleOutage}
                    onResetSimulation={handleResetSimulation}
                  />
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {reportingStation && (
        <ReportModal
          station={reportingStation}
          onClose={() => setReportingStation(null)}
          onSubmit={handleSubmitReport}
        />
      )}
    </div>
  );
}
