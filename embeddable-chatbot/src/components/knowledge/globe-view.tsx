import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe2 } from 'lucide-react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import { formatCount, UNKNOWN_COUNTRY, type TrafficRow } from '@/lib/telemetry/overview-stats';

// Palette cycled across countries (pastel glass look used elsewhere in the dashboard).
const PALETTE = [
  { hex: '#0284c7', dot: 'bg-sky-500', pillBg: 'bg-sky-50', pillText: 'text-sky-700', bar: 'from-sky-400 to-sky-500' },
  { hex: '#16a34a', dot: 'bg-emerald-500', pillBg: 'bg-emerald-50', pillText: 'text-emerald-700', bar: 'from-emerald-400 to-emerald-500' },
  { hex: '#7c3aed', dot: 'bg-violet-500', pillBg: 'bg-violet-50', pillText: 'text-violet-700', bar: 'from-violet-400 to-violet-500' },
  { hex: '#d97706', dot: 'bg-amber-500', pillBg: 'bg-amber-50', pillText: 'text-amber-700', bar: 'from-amber-400 to-amber-500' },
  { hex: '#e11d48', dot: 'bg-rose-500', pillBg: 'bg-rose-50', pillText: 'text-rose-700', bar: 'from-rose-400 to-rose-500' },
  { hex: '#0d9488', dot: 'bg-teal-500', pillBg: 'bg-teal-50', pillText: 'text-teal-700', bar: 'from-teal-400 to-teal-500' },
  { hex: '#4f46e5', dot: 'bg-indigo-500', pillBg: 'bg-indigo-50', pillText: 'text-indigo-700', bar: 'from-indigo-400 to-indigo-500' },
  { hex: '#ea580c', dot: 'bg-orange-500', pillBg: 'bg-orange-50', pillText: 'text-orange-700', bar: 'from-orange-400 to-orange-500' },
];

const UNKNOWN_THEME = {
  hex: '#737373',
  dot: 'bg-neutral-400',
  pillBg: 'bg-neutral-100',
  pillText: 'text-neutral-600',
  bar: 'from-neutral-300 to-neutral-400',
};

type Ring = Array<[number, number]>; // [lng, lat] in degrees

let landRings: Ring[] | null = null;
function getLandRings(): Ring[] {
  if (landRings) return landRings;
  const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
  const fc = feature(topo, topo.objects.land);
  const rings: Ring[] = [];
  for (const f of fc.features) {
    const g = f.geometry;
    if (g.type === 'Polygon') rings.push(...(g.coordinates as Ring[]));
    else if (g.type === 'MultiPolygon') for (const poly of g.coordinates as Ring[][]) rings.push(...poly);
  }
  landRings = rings;
  return rings;
}

const RAD = Math.PI / 180;
const SIZE = 288; // CSS px
const TILT = 18; // degrees; fixed camera latitude while idle
const SPIN_DEG_PER_SEC = 9;

interface View {
  lon: number; // longitude at the globe's centre
  lat: number; // latitude at the globe's centre
}

/** Orthographic projection. `front` is false for points on the far side. */
function project(lat: number, lng: number, view: View, r: number, c: number) {
  const phi = lat * RAD;
  const dl = (lng - view.lon) * RAD;
  const phi0 = view.lat * RAD;
  const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dl);
  let x = Math.cos(phi) * Math.sin(dl);
  let y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dl);
  const front = cosc > 0;
  if (!front) {
    // Push far-side points onto the limb so filled shapes close cleanly at the edge.
    const len = Math.hypot(x, y) || 1;
    x /= len;
    y /= len;
  }
  return { x: c + x * r, y: c - y * r, front };
}

const shortestDelta = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

interface Marker {
  row: TrafficRow;
  color: string;
  radius: number;
}

interface DrawState {
  markers: Marker[];
  active: string | null;
  selected: string | null;
}

export function GlobeView({ traffic }: { traffic: TrafficRow[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const totalRequests = traffic.reduce((sum, t) => sum + t.requests, 0);

  // Stable colour per country (by rank), grey for unknown.
  const themes = useMemo(() => {
    const map = new Map<string, (typeof PALETTE)[number]>();
    let i = 0;
    for (const t of traffic) {
      map.set(t.code, t.code === UNKNOWN_COUNTRY ? UNKNOWN_THEME : PALETTE[i++ % PALETTE.length]);
    }
    return map;
  }, [traffic]);

  const markers = useMemo<Marker[]>(() => {
    const max = Math.max(1, ...traffic.map((t) => t.requests));
    return traffic
      .filter((t) => t.lat !== null && t.lng !== null)
      .map((row) => ({
        row,
        color: (themes.get(row.code) ?? UNKNOWN_THEME).hex,
        radius: 3 + 5 * Math.sqrt(row.requests / max),
      }));
  }, [traffic, themes]);

  // Drop a selection that no longer exists (e.g. after changing the date range).
  const selectedRow = selected ? traffic.find((t) => t.code === selected) : undefined;
  const active = hovered ?? selectedRow?.code ?? null;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<DrawState>({ markers, active, selected: selectedRow?.code ?? null });
  stateRef.current = { markers, active, selected: selectedRow?.code ?? null };
  const projectedRef = useRef<Array<{ code: string; x: number; y: number; r: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rings = getLandRings();
    const c = SIZE / 2;
    const r = SIZE / 2 - 8;

    const view: View = { lon: -30, lat: TILT };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let visible = true;
    let raf = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min((now - prev) / 1000, 0.1);
      prev = now;
      const { markers: ms, active: act, selected: sel } = stateRef.current;

      // Camera: fly to the selected country, otherwise idle-spin.
      const target = sel ? ms.find((m) => m.row.code === sel) : undefined;
      if (!dragging) {
        if (target) {
          const k = 1 - Math.exp(-dt * 5);
          view.lon += shortestDelta(view.lon, target.row.lng as number) * k;
          view.lat += ((target.row.lat as number) * 0.6 - view.lat) * k;
        } else if (!reduceMotion) {
          view.lon += SPIN_DEG_PER_SEC * dt;
          view.lat += (TILT - view.lat) * (1 - Math.exp(-dt * 2));
        }
      }
      view.lon = ((((view.lon + 180) % 360) + 360) % 360) - 180;

      ctx.clearRect(0, 0, SIZE, SIZE);

      // Sphere
      const sphere = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
      sphere.addColorStop(0, '#ffffff');
      sphere.addColorStop(1, '#eef2f7');
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fillStyle = sphere;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.clip();

      // Graticule (front side only)
      ctx.strokeStyle = 'rgba(163,163,163,0.28)';
      ctx.lineWidth = 0.6;
      const line = (pts: Array<[number, number]>) => {
        ctx.beginPath();
        let pen = false;
        for (const [lat, lng] of pts) {
          const p = project(lat, lng, view, r, c);
          if (!p.front) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(p.x, p.y);
          else ctx.moveTo(p.x, p.y);
          pen = true;
        }
        ctx.stroke();
      };
      for (let lng = -180; lng < 180; lng += 30) {
        const pts: Array<[number, number]> = [];
        for (let lat = -90; lat <= 90; lat += 5) pts.push([lat, lng]);
        line(pts);
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts: Array<[number, number]> = [];
        for (let lng = -180; lng <= 180; lng += 5) pts.push([lat, lng]);
        line(pts);
      }

      // Land
      ctx.beginPath();
      for (const ring of rings) {
        let anyFront = false;
        const path: Array<[number, number]> = [];
        for (const [lng, lat] of ring) {
          const p = project(lat, lng, view, r, c);
          if (p.front) anyFront = true;
          path.push([p.x, p.y]);
        }
        if (!anyFront) continue;
        ctx.moveTo(path[0][0], path[0][1]);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i][0], path[i][1]);
        ctx.closePath();
      }
      ctx.fillStyle = 'rgba(163,163,163,0.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(115,115,115,0.5)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Limb shading
      const shade = ctx.createRadialGradient(c, c, r * 0.72, c, c, r);
      shade.addColorStop(0, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.09)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(163,163,163,0.7)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Markers (front side only), pulsing halo on the highlighted one
      const hits: typeof projectedRef.current = [];
      const t = now / 1000;
      for (const m of ms) {
        const p = project(m.row.lat as number, m.row.lng as number, view, r, c);
        if (!p.front) continue;
        const isActive = m.row.code === act;
        const rad = m.radius + (isActive ? 2 : 0);
        hits.push({ code: m.row.code, x: p.x, y: p.y, r: rad });

        ctx.globalAlpha = 0.22;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad * 1.9, 0, Math.PI * 2);
        ctx.fill();

        if (isActive) {
          const phase = (t % 1.6) / 1.6;
          ctx.globalAlpha = 0.5 * (1 - phase);
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad * (1.9 + phase * 1.6), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      projectedRef.current = hits;

      schedule();
    };

    const needsLoop = () => visible && !document.hidden;
    const schedule = () => {
      if (!raf && needsLoop()) raf = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      prev = performance.now();
      schedule();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      prev = performance.now();
      schedule();
    });
    io.observe(canvas);

    // Drag to rotate; a click without movement picks a marker.
    let moved = 0;
    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * SIZE, y: ((e.clientY - rect.top) / rect.height) * SIZE };
    };
    const hit = (x: number, y: number) =>
      projectedRef.current.find((h) => Math.hypot(h.x - x, h.y - y) <= h.r * 1.9 + 3)?.code ?? null;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        view.lon -= dx * 0.4;
        view.lat = Math.max(-70, Math.min(70, view.lat + dy * 0.4));
        return;
      }
      const p = local(e);
      canvas.style.cursor = hit(p.x, p.y) ? 'pointer' : 'grab';
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (moved < 4) {
        const p = local(e);
        const code = hit(p.x, p.y);
        if (code) setSelected((cur) => (cur === code ? null : code));
      }
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    schedule();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div className="rounded-3xl bg-neutral-50/80 p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-neutral-600" strokeWidth={1.5} />
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            Global Request Ingress
          </span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          Where retrieval requests originate, by country
          {totalRequests === 0 ? ' (no requests recorded in this period).' : '.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-2">
          <canvas
            ref={canvasRef}
            style={{ width: SIZE, height: SIZE, cursor: 'grab', touchAction: 'none' }}
            className="max-w-full select-none"
            role="img"
            aria-label={`Rotating globe with ${markers.length} countries marked by request volume`}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between pb-2.5 px-2 text-[10px] font-mono uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
              <span className="w-1/3">Country</span>
              <span className="w-1/3 text-center">Traffic Share</span>
              <span className="w-1/3 text-right">Telemetry</span>
            </div>

            {traffic.length === 0 ? (
              <p className="px-2 py-8 text-center text-xs text-neutral-400">
                No traffic to show yet.
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100">
                {traffic.map((item) => {
                  const isCurrent = active === item.code;
                  const theme = themes.get(item.code) ?? UNKNOWN_THEME;
                  const canFocus = item.lat !== null;

                  return (
                    <div
                      key={item.code}
                      onClick={() =>
                        canFocus && setSelected((cur) => (cur === item.code ? null : item.code))
                      }
                      onMouseEnter={() => setHovered(item.code)}
                      onMouseLeave={() => setHovered(null)}
                      className={`flex items-center justify-between py-3 px-2 rounded-xl text-xs transition-colors duration-150 ${
                        canFocus ? 'cursor-pointer' : ''
                      } ${isCurrent ? 'bg-neutral-50/80' : 'hover:bg-neutral-50/40'}`}
                    >
                      <div className="flex items-center gap-2 w-1/3 min-w-0">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${theme.dot} ${
                            isCurrent ? 'ring-2 ring-offset-1 ring-neutral-300' : ''
                          }`}
                        />
                        <span className="font-medium text-neutral-900 truncate">{item.region}</span>
                      </div>

                      <div className="w-1/3 px-3 flex items-center">
                        <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                          <div
                            style={{ width: `${item.percentage}%` }}
                            className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${theme.bar}`}
                          />
                        </div>
                      </div>

                      <div className="w-1/3 flex items-center justify-end gap-2.5 font-mono text-[11px] shrink-0">
                        <span className="text-neutral-400">{formatCount(item.requests)}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] ${theme.pillBg} ${theme.pillText}`}
                        >
                          {item.avgLatencyMs === null ? '—' : `${item.avgLatencyMs}ms`}
                        </span>
                        <span className="font-semibold text-neutral-900 w-10 text-right">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
