import { useState } from 'react';
import { Globe2, Radio, Server, ShieldCheck } from 'lucide-react';
import { GLOBAL_TRAFFIC, GlobalTrafficItem } from './knowledge-data';

export function GlobeView() {
  const [selectedRegion, setSelectedRegion] = useState<string>('NA');

  const activeItem =
    GLOBAL_TRAFFIC.find((t) => t.code === selectedRegion) || GLOBAL_TRAFFIC[0];

  return (
    <div className="rounded-3xl bg-neutral-50 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-neutral-600" strokeWidth={1.5} />
            <span className="text-sm font-semibold tracking-tight text-neutral-900">
              Global Request Ingress
            </span>
            <span className="rounded-full bg-neutral-200/80 px-2 py-0.5 text-[10px] font-mono text-neutral-700">
              Zero-Hallucination VFS Edge
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Real-time multi-region retrieval origin distribution across global clusters.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-500">
          <span className="flex h-2 w-2 rounded-full bg-neutral-900" />
          <span>Global PoPs Active (4/4)</span>
        </div>
      </div>

      {/* Main Grid: SVG Minimal Globe + Regional Telemetry Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Globe Visualization Column */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-4">
          <div className="relative flex items-center justify-center">
            {/* Minimal Monochrome Orthographic Vector Globe */}
            <svg
              className="w-56 h-56 text-neutral-400"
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

              {/* Regional Hotspot Pins on Globe */}
              {/* North America (approx cx=68, cy=68) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('NA')}
              >
                <circle
                  cx="68"
                  cy="68"
                  r={selectedRegion === 'NA' ? '6' : '4'}
                  className={
                    selectedRegion === 'NA'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="68"
                  cy="68"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>

              {/* Europe (approx cx=112, cy=64) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('EU')}
              >
                <circle
                  cx="112"
                  cy="64"
                  r={selectedRegion === 'EU' ? '6' : '4'}
                  className={
                    selectedRegion === 'EU'
                      ? 'fill-neutral-900'
                      : 'fill-neutral-500'
                  }
                />
                <circle
                  cx="112"
                  cy="64"
                  r="10"
                  className="stroke-neutral-400"
                  strokeWidth="0.75"
                  fill="none"
                />
              </g>

              {/* Asia Pacific (approx cx=148, cy=96) */}
              <g
                className="cursor-pointer"
                onClick={() => setSelectedRegion('AP')}
              >
                <circle
                  cx="148"
                  cy="96"
                  r={selectedRegion === 'AP' ? '6' : '4'}
                  className={
                    selectedRegion === 'AP'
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

              {/* Latin America (approx cx=82, cy=138) */}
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

            {/* Center Axis Badge */}
            <div className="absolute -bottom-2 rounded-full bg-neutral-200/90 px-3 py-1 text-[10px] font-mono text-neutral-800">
              Selected: {activeItem.code} ({activeItem.percentage}%)
            </div>
          </div>
        </div>

        {/* Region Breakdown Cards Column */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GLOBAL_TRAFFIC.map((item) => {
            const isCurrent = selectedRegion === item.code;
            return (
              <button
                key={item.code}
                onClick={() => setSelectedRegion(item.code)}
                className={`flex flex-col justify-between text-left rounded-2xl p-4 transition-colors duration-100 ${
                  isCurrent
                    ? 'bg-neutral-900 text-white'
                    : 'bg-white text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-[11px] font-medium truncate ${
                      isCurrent ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {item.region}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                      isCurrent
                        ? 'bg-neutral-800 text-neutral-200'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {item.latency}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-3">
                  <span className="text-2xl font-bold font-mono tracking-tight">
                    {item.percentage}%
                  </span>
                  <span
                    className={`text-xs font-mono ${
                      isCurrent ? 'text-neutral-300' : 'text-neutral-400'
                    }`}
                  >
                    {item.requests} reqs
                  </span>
                </div>

                {/* Progress track */}
                <div
                  className={`mt-3 h-1 w-full rounded-full overflow-hidden ${
                    isCurrent ? 'bg-neutral-800' : 'bg-neutral-100'
                  }`}
                >
                  <div
                    style={{ width: `${item.percentage}%` }}
                    className={`h-full rounded-full ${
                      isCurrent ? 'bg-white' : 'bg-neutral-900'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

