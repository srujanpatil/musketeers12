import { Mountain } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SoCChartPoint, TripPlan } from '../types/ev';

interface SoCChartProps {
  plan: TripPlan;
  arrivalBufferPct: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: SoCChartPoint }[];
}

function ChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg bg-[#111820] border border-[#2A384A] px-3 py-2 shadow-xl text-xs">
      <div className="font-semibold text-[#E6EDF5]">{pt.label}</div>
      {pt.stationName && <div className="text-[11px] text-[#10F5A0] mt-0.5">{pt.stationName}</div>}
      <div className="mt-1.5 space-y-0.5 font-mono text-[11px] tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-[#7E90A6]">Distance</span>
          <span className="text-[#E6EDF5]">{pt.km} km</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#7E90A6]">Battery SoC</span>
          <span
            className={
              pt.socPct <= 15 ? 'text-[#F43F5E] font-semibold' : 'text-[#10F5A0] font-semibold'
            }
          >
            {pt.socPct}%
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#7E90A6]">Elevation</span>
          <span className="text-[#9FB0C4]">{pt.elevationM} m</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#7E90A6]">Energy used</span>
          <span className="text-[#CBD5E1]">{pt.kwhUsed} kWh</span>
        </div>
      </div>
    </div>
  );
}

export function SoCChart({ plan, arrivalBufferPct }: SoCChartProps) {
  const [showElevation, setShowElevation] = useState(true);

  const lineColor =
    plan.status === 'insufficient_range' || plan.status === 'no_compatible_chargers'
      ? '#F43F5E'
      : plan.status === 'rerouted'
      ? '#22D3EE'
      : '#10F5A0';

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-3 text-[11px] text-[#8B9DB3]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 rounded-full" style={{ background: lineColor }} />
            Battery SoC (%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 border-b border-dashed border-[#F59E0B]" />
            {arrivalBufferPct}% Buffer
          </span>
          {showElevation && (
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 rounded-full bg-[#64748B]" />
              Elevation (m)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowElevation((v) => !v)}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            showElevation
              ? 'bg-[#1A2430] border-[#2E3E52] text-[#E6EDF5]'
              : 'bg-transparent border-[#1F2A37] text-[#7E90A6] hover:text-[#CBD5E1]'
          }`}
        >
          <Mountain className="w-3 h-3" />
          Elevation
        </button>
      </div>

      <div className="flex-1 min-h-[155px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={plan.chartData}
            margin={{ top: 8, right: showElevation ? 10 : 8, left: -14, bottom: 2 }}
          >
            <defs>
              <linearGradient id="voltSocGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={lineColor} stopOpacity={0.32} />
                <stop offset="95%" stopColor={lineColor} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1A2430" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="km"
              stroke="#6B7C91"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1F2A37' }}
              tickFormatter={(v) => `${v} km`}
            />
            <YAxis
              yAxisId="soc"
              domain={[0, 100]}
              stroke="#6B7C91"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            {showElevation && (
              <YAxis
                yAxisId="elev"
                orientation="right"
                stroke="#475569"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}m`}
                width={42}
              />
            )}
            <Tooltip content={<ChartTooltip />} />
            <ReferenceLine
              yAxisId="soc"
              y={arrivalBufferPct}
              stroke="#F59E0B"
              strokeDasharray="4 4"
              strokeOpacity={0.85}
            />
            {showElevation && (
              <Line
                yAxisId="elev"
                type="monotone"
                dataKey="elevationM"
                stroke="#64748B"
                strokeWidth={1.5}
                dot={false}
                strokeOpacity={0.75}
                isAnimationActive={false}
              />
            )}
            <Area
              yAxisId="soc"
              type="linear"
              dataKey="socPct"
              stroke={lineColor}
              strokeWidth={2.5}
              fill="url(#voltSocGradient)"
              dot={(props: { cx?: number; cy?: number; payload?: SoCChartPoint; index?: number }) => {
                const { cx, cy, payload, index } = props;
                if (cx == null || cy == null || !payload?.isStop) return <g key={`empty-${index}`} />;
                return (
                  <circle
                    key={`dot-${index}`}
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={payload.stopRole === 'charge-arrive' ? '#F59E0B' : '#10F5A0'}
                    stroke="#090D12"
                    strokeWidth={1.5}
                  />
                );
              }}
              activeDot={{ r: 5, fill: lineColor, stroke: '#090D12', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
