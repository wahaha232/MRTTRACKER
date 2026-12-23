// ---------------------------------------------------------------------------
// METRO QUEST — 世界地圖場景：海、沙地島嶼、淡水河與樹木山丘（純裝飾）
// 裝飾物只放在不會碰到路線、站名與河流的空格。
// ---------------------------------------------------------------------------
import { memo } from 'react';
import { PixelSprite, type SpriteName } from './PixelSprite';
import { ROUTE_SAMPLES, STATION_LABELS, countInside, overlapArea, type Box } from '../utils/labelLayout';
import { dist, lerpPoint, toPathD, type Point } from '../utils/routeGeometry';

const ISLAND: Box = { x0: -680, y0: -440, x1: 1993, y1: 2040 };
const TILE = 84;

/** 淡水河 → 大漢溪（示意） */
const RIVER: Point[] = [
  [-700, 30], [390, 30], [408, 48], [408, 330], [325, 413], [325, 441], [480, 640], [480, 770], [610, 900], [610, 960],
  [390, 1130], [240, 1180], [-700, 1180],
].map(([x, y]) => ({ x, y }));

const RIVER_SAMPLES = RIVER.slice(1).flatMap((b, i) => {
  const n = Math.ceil(dist(RIVER[i], b) / 12);
  return Array.from({ length: n }, (_, k) => lerpPoint(RIVER[i], b, k / n));
});

/** 階梯狀海岸線：沿四邊以方格凹凸，角落內縮 */
function coastline({ x0, y0, x1, y1 }: Box): string {
  const step = 48;
  const notch = (i: number) => ((i * 7) % 5 < 2 ? 16 : 0);
  const pts: Point[] = [];
  const edge = (from: Point, to: Point, nx: number, ny: number) => {
    const n = Math.floor(dist(from, to) / step);
    for (let i = 1; i < n; i += 1) {
      const d = notch(i);
      const a = lerpPoint(from, to, i / n);
      const b = lerpPoint(from, to, (i + 1) / n);
      pts.push({ x: a.x + nx * d, y: a.y + ny * d }, { x: b.x + nx * d, y: b.y + ny * d });
    }
  };
  edge({ x: x0, y: y0 }, { x: x1, y: y0 }, 0, 1);
  edge({ x: x1, y: y0 }, { x: x1, y: y1 }, -1, 0);
  edge({ x: x1, y: y1 }, { x: x0, y: y1 }, 0, -1);
  edge({ x: x0, y: y1 }, { x: x0, y: y0 }, 1, 0);
  return `${toPathD(pts)} Z`;
}

const COAST = coastline(ISLAND);
const RIVER_D = toPathD(RIVER);

const KINDS: SpriteName[] = ['tree', 'hill', 'tree', 'palm', 'hill', 'rock', 'tree'];

const DECORATIONS = (() => {
  const labels = [...STATION_LABELS.zh, ...STATION_LABELS.en];
  const out: { x: number; y: number; name: SpriteName }[] = [];
  for (let row = 0; ISLAND.y0 + (row + 1.5) * TILE < ISLAND.y1; row += 1) {
    for (let col = 0; ISLAND.x0 + (col + 1.5) * TILE < ISLAND.x1; col += 1) {
      const hash = (col * 73 + row * 151 + col * row * 31) % 97;
      if (hash % 5 < 2) continue; // 留白，避免整片塞滿
      const x = ISLAND.x0 + (col + 1) * TILE + (hash % 13) - 6;
      const y = ISLAND.y0 + (row + 1) * TILE + (hash % 11) - 5;
      const box: Box = { x0: x - 28, y0: y - 24, x1: x + 28, y1: y + 24 };
      if (countInside(ROUTE_SAMPLES, box, 22) > 0 || countInside(RIVER_SAMPLES, box, 34) > 0) continue;
      if (labels.some((l) => overlapArea(l.box, box) > 0)) continue;
      out.push({ x, y, name: KINDS[hash % KINDS.length] });
    }
  }
  return out;
})();

export const MapScenery = memo(function MapScenery() {
  return (
    <g aria-hidden="true">
      <path d={COAST} fill="none" stroke="#a8e4ff" strokeWidth="26" />
      <path d={COAST} fill="#fcd8a0" stroke="#1a0f08" strokeWidth="5" />
      <g fill="none" strokeLinejoin="round">
        <path d={RIVER_D} stroke="#1a0f08" strokeWidth="52" />
        <path d={RIVER_D} stroke="#3c9cfc" strokeWidth="42" />
        <path d={RIVER_D} stroke="#a8e4ff" strokeWidth="4" strokeDasharray="18 30" />
      </g>
      {DECORATIONS.map((d) => (
        <PixelSprite key={`${d.x},${d.y}`} name={d.name} x={d.x} y={d.y} size={3.4} />
      ))}
    </g>
  );
});
