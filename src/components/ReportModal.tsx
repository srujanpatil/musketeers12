import { AlertOctagon, CheckCircle2, Clock, Gauge, X } from 'lucide-react';
import { useState } from 'react';
import type { EffectiveStation, ReportType } from '../types/ev';

interface ReportModalProps {
  station: EffectiveStation;
  onClose: () => void;
  onSubmit: (stationId: string, corridorId: string, type: ReportType, comment: string) => void;
}

const REPORT_OPTIONS: {
  type: ReportType;
  label: string;
  desc: string;
  icon: typeof CheckCircle2;
  activeClass: string;
}[] = [
  {
    type: 'working_fast',
    label: 'Working Fast',
    desc: 'Charging near rated kW, stalls open',
    icon: CheckCircle2,
    activeClass: 'border-[#10F5A0] bg-[#10F5A0]/14 text-[#10F5A0]',
  },
  {
    type: 'slow_speed',
    label: 'Slow Speed',
    desc: 'Throttled output or derated gun',
    icon: Gauge,
    activeClass: 'border-[#F59E0B] bg-[#F59E0B]/14 text-[#F59E0B]',
  },
  {
    type: 'long_queue',
    label: 'Long Queue',
    desc: 'All bays busy, 20+ min wait',
    icon: Clock,
    activeClass: 'border-[#F59E0B] bg-[#F59E0B]/14 text-[#F59E0B]',
  },
  {
    type: 'offline',
    label: 'Offline',
    desc: 'Fault, power cut, or screen down',
    icon: AlertOctagon,
    activeClass: 'border-[#F43F5E] bg-[#F43F5E]/14 text-[#F43F5E]',
  },
];

export function ReportModal({ station, onClose, onSubmit }: ReportModalProps) {
  const [selectedType, setSelectedType] = useState<ReportType>('working_fast');
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(station.id, station.corridorId, selectedType, comment.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1400] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/72 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        className="relative z-10 w-full max-w-md rounded-2xl bg-[#111820] border border-[#263445] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#1F2A37] flex items-start justify-between gap-3">
          <div>
            <h2 id="report-modal-title" className="text-base font-semibold text-[#E6EDF5]">
              Station Check-In
            </h2>
            <p className="text-xs text-[#8B9DB3] mt-0.5">{station.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#7E90A6] hover:text-[#E6EDF5] hover:bg-[#1A2430] transition-colors cursor-pointer"
            aria-label="Close check-in modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {REPORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selectedType === opt.type;
              return (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setSelectedType(opt.type)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? opt.activeClass
                      : 'border-[#1F2A37] bg-[#0C1219] text-[#CBD5E1] hover:border-[#2E3E52]'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1.5" />
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 leading-snug ${
                      active ? 'opacity-90' : 'text-[#7E90A6]'
                    }`}
                  >
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="report-comment"
              className="block text-xs font-medium text-[#CBD5E1] mb-1.5"
            >
              Quick note (optional)
            </label>
            <textarea
              id="report-comment"
              rows={2}
              maxLength={180}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g. Gun 2 pulled 54 kW steady, clean restrooms..."
              className="w-full rounded-lg bg-[#0C1219] border border-[#1F2A37] px-3 py-2 text-xs text-[#E6EDF5] placeholder:text-[#5B6B7F] focus:outline-none focus:border-[#10F5A0] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#9FB0C4] hover:text-[#E6EDF5] hover:bg-[#1A2430] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#10F5A0] text-[#090D12] hover:bg-[#2CF7AD] transition-colors cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
