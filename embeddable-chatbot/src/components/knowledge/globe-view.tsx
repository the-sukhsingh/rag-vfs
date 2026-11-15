import { useState } from 'react';
import { Globe2 } from 'lucide-react';
import { formatCount, type TrafficRow } from '@/lib/telemetry/overview-stats';

// Color themes matching the sidebar Image 2 pastel palette
const REGION_THEMES: Record<
  string,
  {
    stroke: string;
    fill: string;
    glow: string;
    dot: string;
    pillBg: string;
    pillText: string;
    barBg: string;
  }
> = {
  NA: {
    stroke: '#0284c7', // Sky 600
    fill: 'rgba(56, 189, 248, 0.18)', // Sky glass
    glow: 'rgba(56, 189, 248, 0.4)',
    dot: 'bg-sky-500',
    pillBg: 'bg-sky-50',
    pillText: 'text-sky-700',
    barBg: 'bg-gradient-to-r from-sky-400 to-sky-500',
  },
  EU: {
    stroke: '#16a34a', // Emerald 600
    fill: 'rgba(74, 222, 128, 0.18)', // Emerald glass
    glow: 'rgba(74, 222, 128, 0.4)',
    dot: 'bg-emerald-500',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-700',
    barBg: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
  },
  APAC: {
    stroke: '#7c3aed', // Violet 600
    fill: 'rgba(167, 139, 250, 0.18)', // Violet glass
    glow: 'rgba(167, 139, 250, 0.4)',
    dot: 'bg-violet-500',
    pillBg: 'bg-violet-50',
    pillText: 'text-violet-700',
    barBg: 'bg-gradient-to-r from-violet-400 to-violet-500',
  },
  OTH: {
    stroke: '#ea580c', // Orange 600
    fill: 'rgba(251, 146, 60, 0.18)', // Orange glass
    glow: 'rgba(251, 146, 60, 0.4)',
    dot: 'bg-amber-500',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-700',
    barBg: 'bg-gradient-to-r from-amber-400 to-amber-500',
  },
};

export function GlobeView({ traffic }: { traffic: TrafficRow[] }) {
  const [selectedRegion, setSelectedRegion] = useState<string>('NA');
  const totalRequests = traffic.reduce((sum, t) => sum + t.requests, 0);

  return (
    <div className="rounded-3xl bg-neutral-50/80 p-6">
      {/* Header: Clean & minimal title & description (no badges or top-right clutter) */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-neutral-600" strokeWidth={1.5} />
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            Global Request Ingress
          </span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          Where retrieval requests originate, by region
          {totalRequests === 0 ? ' (no requests recorded in this period).' : '.'}
        </p>
      </div>

      {/* Main Grid: SVG Minimal Globe + Clean Minimal Area-wise Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Globe Visualization Column */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-2">
          <div className="relative flex items-center justify-center">
            {/* Minimal Vector Globe with Glassy Colored Node Halos */}
            <svg
              className="w-56 h-56 text-neutral-400 select-none"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Globe Outer Circle with subtle frosted ring */}
              <circle
                cx="100"
                cy="100"
                r="88"
                className="stroke-neutral-300"
                strokeWidth="1.4"
                fill="none"
              />

              {/* Equator & Parallels */}
              <ellipse
                cx="100"
                cy="100"
                rx="88"
                ry="32"
                className="stroke-neutral-200"
                strokeWidth="1"
                fill="none"
              />
              <ellipse
                cx="100"
                cy="65"
                rx="78"
                ry="22"
                className="stroke-neutral-200"
                strokeWidth="1"
                strokeDasharray="3 3"
                fill="none"
              />
              <ellipse
                cx="100"
                cy="135"
                rx="78"
                ry="22"
                className="stroke-neutral-200"
                strokeWidth="1"
                strokeDasharray="3 3"
                fill="none"
              />

              {/* Longitude Meridians */}
              <ellipse
                cx="100"
                cy="100"
                rx="42"
                ry="88"
                className="stroke-neutral-200"
                strokeWidth="1"
                fill="none"
              />
              <ellipse
                cx="100"
                cy="100"
                rx="72"
                ry="88"
                className="stroke-neutral-200"
                strokeWidth="1"
                strokeDasharray="3 3"
                fill="none"
              />
              <line
                x1="100"
                y1="12"
                x2="100"
                y2="188"
                className="stroke-neutral-300"
                strokeWidth="1"
              />
              <line
                x1="12"
                y1="100"
                x2="188"
                y2="100"
                className="stroke-neutral-300"
                strokeWidth="1"
              />

              {/* Glassy Colored Active Nodes */}
              {/* North America (cx=68, cy=74) - Sky Blue */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('NA')}
              >
                <circle
                  cx="68"
                  cy="74"
                  r={selectedRegion === 'NA' ? '12' : '8'}
                  fill={REGION_THEMES.NA.fill}
                  className="transition-all duration-200"
                />
                <circle
                  cx="68"
                  cy="74"
                  r={selectedRegion === 'NA' ? '5.5' : '4'}
                  fill={REGION_THEMES.NA.stroke}
                  className="transition-all duration-200"
                />
              </g>

              {/* Europe (cx=106, cy=64) - Emerald Green */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('EU')}
              >
                <circle
                  cx="106"
                  cy="64"
                  r={selectedRegion === 'EU' ? '12' : '8'}
                  fill={REGION_THEMES.EU.fill}
                  className="transition-all duration-200"
                />
                <circle
                  cx="106"
                  cy="64"
                  r={selectedRegion === 'EU' ? '5.5' : '4'}
                  fill={REGION_THEMES.EU.stroke}
                  className="transition-all duration-200"
                />
              </g>

              {/* Asia-Pacific (cx=148, cy=96) - Violet */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('APAC')}
              >
                <circle
                  cx="148"
                  cy="96"
                  r={selectedRegion === 'APAC' ? '12' : '8'}
                  fill={REGION_THEMES.APAC.fill}
                  className="transition-all duration-200"
                />
                <circle
                  cx="148"
                  cy="96"
                  r={selectedRegion === 'APAC' ? '5.5' : '4'}
                  fill={REGION_THEMES.APAC.stroke}
                  className="transition-all duration-200"
                />
              </g>

              {/* Latin America / Others (cx=82, cy=138) - Amber */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('OTH')}
              >
                <circle
                  cx="82"
                  cy="138"
                  r={selectedRegion === 'OTH' ? '12' : '8'}
                  fill={REGION_THEMES.OTH.fill}
                  className="transition-all duration-200"
                />
                <circle
                  cx="82"
                  cy="138"
                  r={selectedRegion === 'OTH' ? '5.5' : '4'}
                  fill={REGION_THEMES.OTH.stroke}
                  className="transition-all duration-200"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Clean, Minimal Area-Wise Table in Rows with Glassy Comparison Bars */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="rounded-2xl bg-white p-4 divide-y divide-neutral-100">
            {/* Minimal Column Header */}
            <div className="flex items-center justify-between pb-2.5 px-2 text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              <span className="w-1/3">Region</span>
              <span className="w-1/3 text-center">Traffic Share</span>
              <span className="w-1/3 text-right">Telemetry</span>
            </div>

            {/* Region Rows */}
            {traffic.map((item) => {
              const isCurrent = selectedRegion === item.code;
              const theme = REGION_THEMES[item.code] || REGION_THEMES.NA;

              return (
                <div
                  key={item.code}
                  onClick={() => setSelectedRegion(item.code)}
                  onMouseEnter={() => setSelectedRegion(item.code)}
                  className={`group flex flex-col py-3 px-2 rounded-xl cursor-pointer transition-colors duration-150 ${
                    isCurrent ? 'bg-neutral-50/80' : 'hover:bg-neutral-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    {/* Region with Glassy Colored Node Indicator */}
                    <div className="flex items-center gap-2 w-1/3 min-w-0">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${theme.dot} ${
                          isCurrent ? 'ring-2 ring-offset-1 ring-neutral-300' : ''
                        }`}
                      />
                      <span className="font-medium text-neutral-900 truncate">
                        {item.region}
                      </span>
                    </div>

                    {/* Proportional Glassy Comparison Bar */}
                    <div className="w-1/3 px-3 flex items-center">
                      <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          style={{ width: `${item.percentage}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${theme.barBg}`}
                        />
                      </div>
                    </div>

                    {/* Telemetry Metrics */}
                    <div className="w-1/3 flex items-center justify-end gap-2.5 font-mono text-[11px] shrink-0">
                      <span className="text-neutral-400">{formatCount(item.requests)}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${theme.pillBg} ${theme.pillText}`}
                      >
                        {item.avgLatencyMs === null ? '—' : `${item.avgLatencyMs}ms`}
                      </span>
                      <span className="font-semibold text-neutral-900 w-8 text-right">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
