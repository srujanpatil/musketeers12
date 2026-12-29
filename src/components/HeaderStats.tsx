import {
  ArrowLeftRight,
  BookmarkPlus,
  Menu,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { Corridor, TripPlan } from '../types/ev';
import { formatDuration } from '../utils/rangeEngine';

interface HeaderStatsProps {
  corridor: Corridor;
  plan: TripPlan;
  vehicleCategory: 'car' | 'scooter' | 'motorcycle' | 'three_wheeler' | 'bus' | 'truck';
  hasSimulatedOutages: boolean;
  onReverseRoute: () => void;
  onResetSimulation: () => void;
  onSaveTrip: () => void;
  onToggleSidebar: () => void;
}

export function HeaderStats({
  corridor,
  plan,
  vehicleCategory,
  hasSimulatedOutages,
  onReverseRoute,
  onResetSimulation,
  onSaveTrip,
  onToggleSidebar,
}: HeaderStatsProps) {
  const confidenceColor =
    plan.confidenceScore >= 85
      ? 'text-[#10F5A0]'
      : plan.confidenceScore >= 60
      ? 'text-[#F59E0B]'
      : 'text-[#F43F5E]';

  const fuelLabel =
    vehicleCategory === 'bus' || vehicleCategory === 'truck'
      ? 'vs. diesel equivalent'
      : 'vs. petrol equivalent';

  const kpis = [
    {
      label: 'Real Range',
      value: `${plan.range.adjustedFullRangeKm} km`,
      sub: `from ${plan.range.usableRangeAtStartKm} km now`,
      accent: 'text-[#E6EDF5]',
    },
    {
      label: 'Trip Time',
      value: formatDuration(plan.totalMinutes),
      sub: `${formatDuration(plan.driveMinutes)} drive · ${plan.chargeMinutes + plan.waitMinutes}m charge`,
      accent: 'text-[#E6EDF5]',
    },
    {
      label: 'Stops',
      value: `${plan.stops.length}`,
      sub: plan.stops.length === 0 ? 'Direct arrival' : `${plan.totalDistanceKm} km total`,
      accent: plan.status === 'insufficient_range' ? 'text-[#F43F5E]' : 'text-[#E6EDF5]',
    },
    {
      label: 'Est. Cost',
      value: `₹${plan.totalCostInr.toLocaleString('en-IN')}`,
      sub: `${plan.totalEnergyKwh} kWh trip energy`,
      accent: 'text-[#E6EDF5]',
    },
    {
      label: 'CO₂ Saved',
      value: `${plan.co2SavedKg} kg`,
      sub: fuelLabel,
      accent: 'text-[#10F5A0]',
    },
    {
      label: 'Confidence',
      value: `${plan.confidenceScore}%`,
      sub:
        plan.status === 'rerouted'
          ? 'Rerouted safely'
          : plan.status === 'insufficient_range'
          ? 'Low range alert'
          : plan.status === 'no_compatible_chargers'
          ? 'No plug match'
          : 'All stops backed up',
      accent: confidenceColor,
      icon: plan.confidenceScore >= 60 ? ShieldCheck : ShieldAlert,
    },
  ];

  return (
    <header className="shrink-0 bg-[#090D12] border-b border-[#1F2A37]">
      {/* Row 1: Single-line Brand / Context / Primary Actions */}
      <div className="flex items-center justify-between gap-3 px-4 lg:px-5 h-14">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#1F2A37] bg-[#111820] text-[#E6EDF5] hover:border-[#2E3E52] transition-colors shrink-0"
            aria-label="Toggle trip controls"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#10F5A0] text-[#090D12]">
              <Zap className="w-4 h-4 fill-current" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#E6EDF5] whitespace-nowrap">
              VoltRoute
            </span>
          </div>

          <span className="hidden sm:inline text-[#324155]" aria-hidden="true">
            |
          </span>
          <div className="hidden sm:flex items-center gap-2 min-w-0">
            <span className="text-sm text-[#E6EDF5] font-medium truncate whitespace-nowrap">
              {corridor.origin} → {corridor.destination}
            </span>
            <span className="text-[#475569]" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-mono text-xs whitespace-nowrap shrink-0 ${
                corridor.highwayType === 'SH'
                  ? 'text-[#F59E0B]'
                  : corridor.highwayType === 'MIXED'
                  ? 'text-[#22D3EE]'
                  : 'text-[#10F5A0]'
              }`}
            >
              {corridor.highway}
            </span>
          </div>
          <span className="hidden xl:inline-flex items-center text-[11px] font-medium text-[#9FB0C4] bg-[#111820] border border-[#1F2A37] rounded-md px-2 py-0.5 whitespace-nowrap shrink-0">
            All NH &amp; SH · Simulated Telemetry
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReverseRoute}
            title="Reverse trip direction"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#111820] text-[#E6EDF5] border border-[#1F2A37] hover:border-[#10F5A0]/50 hover:text-[#10F5A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reverse</span>
          </button>

          {hasSimulatedOutages && (
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/35 hover:bg-[#F43F5E]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSaveTrip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#10F5A0] text-[#090D12] hover:bg-[#2CF7AD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Trip</span>
          </button>
        </div>
      </div>

      {/* Row 2: Live KPI Strip */}
      <div className="grid grid-cols-3 md:grid-cols-6 border-t border-[#1F2A37] bg-[#0D131A]">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`px-3 lg:px-4 py-2 ${
                idx < kpis.length - 1 ? 'border-r border-[#1F2A37]' : ''
              } ${idx >= 3 ? 'border-t md:border-t-0 border-[#1F2A37]' : ''}`}
            >
              <div className="text-[11px] font-medium text-[#7E90A6] whitespace-nowrap truncate">
                {kpi.label}
              </div>
              <div
                className={`mt-0.5 flex items-center gap-1 font-mono text-sm lg:text-[15px] font-semibold tabular-nums whitespace-nowrap ${kpi.accent}`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                <span>{kpi.value}</span>
              </div>
              <div className="hidden lg:block text-[10px] text-[#6B7C91] truncate whitespace-nowrap">
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </div>
    </header>
  );
}
