import {
  AlertTriangle,
  ArrowRight,
  Flag,
  MessageSquare,
  Navigation,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { Corridor, ReportType, StationReport, TripPlan } from '../types/ev';
import { formatVerifiedTime } from '../utils/rangeEngine';

interface ItineraryListProps {
  corridor: Corridor;
  plan: TripPlan;
  reports: StationReport[];
  onSelectStation: (stationId: string) => void;
  onSimulateOutage: (stationId: string) => void;
  onResetSimulation: () => void;
}

const REPORT_BADGE: Record<ReportType, { label: string; color: string }> = {
  working_fast: { label: 'Working Fast', color: 'text-[#10F5A0]' },
  slow_speed: { label: 'Slow Speed', color: 'text-[#F59E0B]' },
  long_queue: { label: 'Long Queue', color: 'text-[#F59E0B]' },
  offline: { label: 'Offline', color: 'text-[#F43F5E]' },
};

export function ItineraryList({
  corridor,
  plan,
  reports,
  onSelectStation,
  onSimulateOutage,
  onResetSimulation,
}: ItineraryListProps) {
  const corridorReports = reports
    .filter((r) => r.corridorId === corridor.id)
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="h-full overflow-y-auto pr-1 space-y-2.5">
      {/* Direct Arrival state */}
      {plan.stops.length === 0 && plan.status !== 'insufficient_range' && plan.status !== 'no_compatible_chargers' && (
        <div className="rounded-lg bg-[#111820] border border-[#1F2A37] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10F5A0]">
              <ShieldCheck className="w-4 h-4" />
              Direct Arrival — No Charging Stop Needed
            </div>
            <p className="text-xs text-[#9FB0C4] mt-1">
              Arrive in {corridor.destination} with{' '}
              <span className="font-mono text-[#E6EDF5] font-semibold tabular-nums">
                {plan.finalArrivalSocPct}% SoC
              </span>
              . Lower starting battery below 55% or try Delhi → Jaipur to test multi-stop outage
              rerouting.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#7E90A6] shrink-0">
            <Navigation className="w-3.5 h-3.5 text-[#10F5A0]" />
            <span>{corridor.distanceKm} km</span>
          </div>
        </div>
      )}

      {/* Insufficient Range / Plug mismatch */}
      {(plan.status === 'insufficient_range' || plan.status === 'no_compatible_chargers') && (
        <div className="rounded-lg bg-[#261118] border border-[#F43F5E]/40 p-3.5 text-xs text-[#FECDD3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="space-y-0.5">
            <div className="font-semibold flex items-center gap-1.5 text-[#F43F5E]">
              <AlertTriangle className="w-4 h-4" />
              {plan.status === 'no_compatible_chargers'
                ? 'No compatible chargers on this route'
                : 'Trip cannot complete safely at current settings'}
            </div>
            <p className="text-[#FECDD3]/90">{plan.warningMessage}</p>
          </div>
          {plan.activeOutageCount > 0 && (
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F43F5E]/20 border border-[#F43F5E]/40 text-[#FECDD3] font-semibold hover:bg-[#F43F5E]/30 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Outages
            </button>
          )}
        </div>
      )}

      {/* Stop-by-stop Itinerary Cards */}
      {plan.stops.map((stop) => (
        <div
          key={stop.station.id}
          className={`rounded-lg bg-[#111820] border p-3 transition-colors ${
            stop.wasRerouted ? 'border-[#22D3EE]/55' : 'border-[#1F2A37]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                <span className="font-mono font-semibold text-[#10F5A0]">
                  Stop {stop.stopNumber}
                </span>
                <span className="text-[#324155]">·</span>
                <span className="font-mono text-[#8B9DB3] tabular-nums">
                  km {stop.distanceFromStartKm}
                </span>
                <span className="text-[#324155]">·</span>
                <span className="font-mono text-[#10F5A0] tabular-nums">
                  Score {stop.station.reliabilityScore}
                </span>
                {stop.wasRerouted && (
                  <>
                    <span className="text-[#324155]">·</span>
                    <span className="font-semibold text-[#22D3EE]">
                      Auto-rerouted
                      {stop.replacedStationName ? ` from ${stop.replacedStationName}` : ''}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectStation(stop.station.id)}
                className="text-left text-sm font-semibold text-[#E6EDF5] hover:text-[#10F5A0] transition-colors mt-0.5 cursor-pointer"
              >
                {stop.station.name}
              </button>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#CBD5E1]">
                  <span className="text-[#F59E0B]">{Math.round(stop.arriveSocPct)}%</span>
                  <ArrowRight className="w-3 h-3 text-[#6B7C91]" />
                  <span className="text-[#10F5A0] font-semibold">{stop.departSocPct}%</span>
                </span>
                <span className="text-[#8B9DB3]">
                  <Zap className="w-3 h-3 inline mr-0.5 text-[#10F5A0]" />
                  {stop.chargeMinutes} min
                  {stop.waitMinutes > 0 ? ` (+${stop.waitMinutes}m wait)` : ''}
                </span>
                <span className="text-[#8B9DB3]">₹{stop.estimatedCostInr}</span>
                <span className="text-[#6B7C91]">+{stop.energyAddedKwh} kWh</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSimulateOutage(stop.station.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F43F5E]/14 border border-[#F43F5E]/40 text-[#F43F5E] hover:bg-[#F43F5E]/24 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Simulate Outage
            </button>
          </div>

          {/* Paired Backup Fail-Safe */}
          {stop.backup && (
            <div className="mt-2.5 pt-2 border-t border-[#1F2A37] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => onSelectStation(stop.backup!.id)}
                className="inline-flex items-center gap-1.5 text-[#22D3EE] hover:underline cursor-pointer text-left"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Backup: <strong className="font-semibold">{stop.backup.name}</strong>
                </span>
              </button>
              <span className="font-mono text-[#8B9DB3] tabular-nums">
                +{stop.backupDetourKm} km / +{stop.backupExtraMins} min · Score{' '}
                {stop.backup.reliabilityScore}
              </span>
            </div>
          )}
        </div>
      ))}

      {/* Destination Summary Row */}
      {plan.status !== 'insufficient_range' && plan.status !== 'no_compatible_chargers' && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0D131A] border border-[#1F2A37] text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#E6EDF5]">
            <Flag className="w-3.5 h-3.5 text-[#10F5A0]" />
            Arrive {corridor.destination}
          </span>
          <span className="font-mono tabular-nums text-[#10F5A0] font-semibold">
            {plan.finalArrivalSocPct}% SoC remaining
          </span>
        </div>
      )}

      {/* Crowdsourced Activity Feed */}
      {corridorReports.length > 0 && (
        <div className="pt-2 border-t border-[#1F2A37] space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9FB0C4]">
            <MessageSquare className="w-3.5 h-3.5 text-[#10F5A0]" />
            Recent Driver Check-Ins
          </div>
          {corridorReports.slice(0, 4).map((rep) => {
            const st = corridor.stations.find((s) => s.id === rep.stationId);
            const minsAgo = Math.max(0, Math.round((Date.now() - rep.timestamp) / 60000));
            return (
              <div
                key={rep.id}
                className="flex items-start justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-md bg-[#0D131A] border border-[#1F2A37]"
              >
                <div className="min-w-0">
                  <span className={`font-semibold ${REPORT_BADGE[rep.type].color}`}>
                    {REPORT_BADGE[rep.type].label}
                  </span>
                  <span className="text-[#475569] mx-1">·</span>
                  <span className="text-[#E6EDF5]">{st?.name ?? rep.stationId}</span>
                  {rep.comment && <div className="text-[#9FB0C4] mt-0.5">{rep.comment}</div>}
                </div>
                <span className="font-mono text-[#6B7C91] shrink-0 tabular-nums">
                  {formatVerifiedTime(minsAgo)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
