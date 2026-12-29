import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coffee,
  MessageSquarePlus,
  PlugZap,
  RotateCcw,
  ShieldCheck,
  Wifi,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { Amenity, EffectiveStation, ReportType } from '../types/ev';
import { formatVerifiedTime } from '../utils/rangeEngine';

interface StationDrawerProps {
  station: EffectiveStation;
  vehicleConnector: string;
  onClose: () => void;
  onToggleOutage: (stationId: string) => void;
  onOpenReport: (station: EffectiveStation) => void;
}

const REPORT_LABELS: Record<ReportType, { text: string; color: string }> = {
  working_fast: { text: 'Working fast', color: 'text-[#10F5A0]' },
  slow_speed: { text: 'Slow speed', color: 'text-[#F59E0B]' },
  long_queue: { text: 'Long queue', color: 'text-[#F59E0B]' },
  offline: { text: 'Reported offline', color: 'text-[#F43F5E]' },
};

function renderAmenityIcon(amenity: Amenity) {
  if (amenity === 'Cafe' || amenity === 'Food Court') return <Coffee className="w-3 h-3" />;
  if (amenity === 'Wi-Fi') return <Wifi className="w-3 h-3" />;
  if (amenity === '24/7') return <Clock className="w-3 h-3" />;
  return null;
}

export function StationDrawer({
  station,
  vehicleConnector,
  onClose,
  onToggleOutage,
  onOpenReport,
}: StationDrawerProps) {
  const statusMeta =
    station.status === 'healthy'
      ? { label: 'Healthy', color: 'text-[#10F5A0]', bg: 'bg-[#10F5A0]/12 border-[#10F5A0]/35' }
      : station.status === 'busy'
      ? { label: 'Busy / Limited', color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/12 border-[#F59E0B]/35' }
      : { label: 'Offline / Avoid', color: 'text-[#F43F5E]', bg: 'bg-[#F43F5E]/12 border-[#F43F5E]/35' };

  return (
    <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[360px] z-[600] rounded-xl bg-[#111820]/96 border border-[#263445] shadow-2xl backdrop-blur-md overflow-hidden max-h-[calc(100%-24px)] flex flex-col">
      {/* Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-[#1F2A37] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#8B9DB3]">
            <span>{station.operator}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">km {station.kmFromOrigin}</span>
            {station.isPrimaryStop && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#10F5A0]">Primary Stop</span>
              </>
            )}
            {station.isBackupForStopId && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#22D3EE]">Backup</span>
              </>
            )}
          </div>
          <h3 className="text-sm font-semibold text-[#E6EDF5] mt-0.5 leading-snug">
            {station.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
            <span className={`font-semibold ${statusMeta.color}`}>{statusMeta.label}</span>
            <span className="text-[#324155]">·</span>
            {station.isCompatible ? (
              <span className="inline-flex items-center gap-1 text-[#10F5A0] font-medium">
                <CheckCircle2 className="w-3 h-3" />
                Compatible ({station.connectors.join(', ')})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#F43F5E] font-medium">
                <XCircle className="w-3 h-3" />
                Incompatible (needs {vehicleConnector})
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#7E90A6] hover:text-[#E6EDF5] hover:bg-[#1A2430] transition-colors shrink-0 cursor-pointer"
          aria-label="Close station details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="px-4 py-3 space-y-3 overflow-y-auto">
        {/* Core Reliability Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-[#0C1219] border border-[#1F2A37] p-2.5">
            <div className="text-[10px] text-[#7E90A6]">Reliability</div>
            <div
              className={`font-mono text-base font-bold tabular-nums mt-0.5 ${
                station.reliabilityScore >= 85
                  ? 'text-[#10F5A0]'
                  : station.reliabilityScore >= 60
                  ? 'text-[#F59E0B]'
                  : 'text-[#F43F5E]'
              }`}
            >
              {station.reliabilityScore}/100
            </div>
          </div>
          <div className="rounded-lg bg-[#0C1219] border border-[#1F2A37] p-2.5">
            <div className="text-[10px] text-[#7E90A6]">30d Uptime</div>
            <div className="font-mono text-base font-semibold text-[#E6EDF5] tabular-nums mt-0.5">
              {station.uptime30d}%
            </div>
          </div>
          <div className="rounded-lg bg-[#0C1219] border border-[#1F2A37] p-2.5">
            <div className="text-[10px] text-[#7E90A6]">Open Stalls</div>
            <div className="font-mono text-base font-semibold text-[#E6EDF5] tabular-nums mt-0.5">
              {station.availableStalls}/{station.totalStalls}
            </div>
          </div>
        </div>

        {/* Spec Strip */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#CBD5E1]">
            <Zap className="w-3.5 h-3.5 text-[#10F5A0] shrink-0" />
            <span className="font-mono tabular-nums">{station.maxKw} kW</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#CBD5E1]">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <span className="font-mono tabular-nums">
              {station.status === 'offline' ? 'Down' : `${station.waitMinutes}m wait`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#CBD5E1]">
            <PlugZap className="w-3.5 h-3.5 text-[#9FB0C4] shrink-0" />
            <span className="font-mono tabular-nums">₹{station.pricePerKwh}/kWh</span>
          </div>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#9FB0C4]">
          {station.amenities.map((amenity) => (
            <span key={amenity} className="inline-flex items-center gap-1">
              {renderAmenityIcon(amenity)}
              {amenity}
            </span>
          ))}
        </div>

        {/* Notes / Simulated Outage notice */}
        {station.isSimulatedOutage ? (
          <div className="rounded-lg bg-[#2A1017] border border-[#F43F5E]/40 px-3 py-2 text-[11px] text-[#FECDD3] flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#F43F5E] shrink-0 mt-0.5" />
            <span>
              Simulated outage active. VoltRoute automatically rerouted your trip to the nearest
              compatible backup charger.
            </span>
          </div>
        ) : (
          station.notes && (
            <div className="rounded-lg bg-[#0C1219] border border-[#1F2A37] px-3 py-2 text-[11px] text-[#9FB0C4]">
              {station.notes}
            </div>
          )
        )}

        {/* Recent Crowdsourced Reports */}
        {station.recentReports.length > 0 && (
          <div className="pt-1 border-t border-[#1F2A37] space-y-1.5">
            <div className="text-[11px] font-semibold text-[#CBD5E1]">Recent Check-Ins</div>
            {station.recentReports.slice(0, 2).map((rep) => (
              <div key={rep.id} className="text-[11px] text-[#9FB0C4]">
                <span className={`font-medium ${REPORT_LABELS[rep.type].color}`}>
                  {REPORT_LABELS[rep.type].text}
                </span>
                <span className="text-[#475569] mx-1">·</span>
                <span>{rep.reporter}</span>
                {rep.comment && <div className="text-[#CBD5E1] mt-0.5">{rep.comment}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Last Verified line */}
        <div className="flex items-center justify-between text-[11px] text-[#7E90A6] pt-1 border-t border-[#1F2A37]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10F5A0]" />
            Last verified {formatVerifiedTime(station.lastVerifiedMinsAgo)}
          </span>
          <span className="font-mono tabular-nums">+{station.detourKm} km detour</span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onToggleOutage(station.id)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              station.isSimulatedOutage
                ? 'bg-[#10F5A0]/15 border-[#10F5A0]/40 text-[#10F5A0] hover:bg-[#10F5A0]/25'
                : 'bg-[#F43F5E]/14 border-[#F43F5E]/40 text-[#F43F5E] hover:bg-[#F43F5E]/24'
            }`}
          >
            {station.isSimulatedOutage ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Charger
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                Simulate Outage
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenReport(station)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#1A2430] border border-[#2A384A] text-[#E6EDF5] hover:border-[#10F5A0]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[#10F5A0]" />
            Check In / Report
          </button>
        </div>
      </div>
    </div>
  );
}
