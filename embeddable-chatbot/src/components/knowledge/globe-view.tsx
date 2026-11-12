import { useState } from 'react';
import { Globe2 } from 'lucide-react';
import { GLOBAL_TRAFFIC } from './knowledge-data';

export function GlobeView() {
  const [selectedRegion, setSelectedRegion] = useState<string>('NA');

  return (
    <div className="rounded-3xl bg-neutral-50 p-6">
      {/* Header: clean title & description (badge and top-right text removed as requested) */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-neutral-600" strokeWidth={1.5} />
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            Global Request Ingress
          </span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          Real-time multi-region retrieval origin distribution across global clusters.
        </p>
      </div>

      {/* Main Grid: SVG Minimal Globe + Regional Comparison Bars in Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Globe Visualization Column */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-2">
          <div className="relative flex items-center justify-center">
            {/* Minimal Monochrome Orthographic Vector Globe */}
            <svg
              className="w-56 h-56 text-neutral-400 select-none"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Globe Outer Circle */}
              <circle
                cx="100"
                cy="100"
                r="88"
                className="stroke-neutral-300"
                strokeWidth="1.5"
                fill="none"
              />

              {/* Latitude Equator and Parallels */}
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

              {/* Regional Active Nodes */}
              {/* North America (cx=68, cy=74) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('NA')}
              >
                <circle
                  cx="68"
                  cy="74"
                  r={selectedRegion === 'NA' ? '6' : '4'}
                  className={
                    selectedRegion === 'NA'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="68"
                  cy="74"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>

              {/* Europe (cx=106, cy=64) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('EU')}
              >
                <circle
                  cx="106"
                  cy="64"
                  r={selectedRegion === 'EU' ? '6' : '4'}
                  className={
                    selectedRegion === 'EU'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="106"
                  cy="64"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>

              {/* Asia-Pacific (cx=148, cy=96) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('APAC')}
              >
                <circle
                  cx="148"
                  cy="96"
                  r={selectedRegion === 'APAC' ? '6' : '4'}
                  className={
                    selectedRegion === 'APAC'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="148"
                  cy="96"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>

              {/* Latin America / Others (cx=82, cy=138) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('OTH')}
              >
                <circle
                  cx="82"
                  cy="138"
                  r={selectedRegion === 'OTH' ? '6' : '4'}
                  className={
                    selectedRegion === 'OTH'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="82"
                  cy="138"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Region Breakdown Rows with Comparison Bars (Area wise data in rows for better comparison) */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-2.5">
          {GLOBAL_TRAFFIC.map((item) => {
            const isCurrent = selectedRegion === item.code;
            return (
              <div
                key={item.code}
                onClick={() => setSelectedRegion(item.code)}
                onMouseEnter={() => setSelectedRegion(item.code)}
                className={`group cursor-pointer rounded-2xl p-3.5 transition-colors duration-150 ${
                  isCurrent
                    ? 'bg-white'
                    : 'hover:bg-neutral-100/70'
                }`}
              >
                {/* Meta row: region name, latency, requests, percentage */}
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-2 w-2 rounded-full transition-colors duration-150 ${
                        isCurrent ? 'bg-neutral-900' : 'bg-neutral-400'
                      }`}
                    />
                    <span className="font-medium text-neutral-900 truncate">
                      {item.region}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono shrink-0 text-[11px]">
                    <span className="text-neutral-500">{item.requests} reqs</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-neutral-600">
                      {item.latency}
                    </span>
                    <span className="font-semibold text-neutral-900 w-10 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                {/* Visual Proportional Comparison Bar */}
                <div className="h-2 w-full rounded-full bg-neutral-200/80 overflow-hidden">
                  <div
                    style={{ width: `${item.percentage}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isCurrent ? 'bg-neutral-900' : 'bg-neutral-600'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
