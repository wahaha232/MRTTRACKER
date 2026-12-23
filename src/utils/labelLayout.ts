// ---------------------------------------------------------------------------
// METRO QUEST — 站名自動排版
// 每站試多個方位，挑「壓到路線 / 車站 / 其他站名」最少的位置。
// ---------------------------------------------------------------------------
import type { Language, Station } from '../types';
import { STATIONS } from '../data/stations';
import { ROUTES } from '../data/routes';
import { dist, lerpPoint, pointsForIds, type Point } from './routeGeometry';

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface StationLabel {
  station: Station;
  text: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  box: Box;
}

export const LABEL_FONT_SIZE: Record<Language, number> = { zh: 20, en: 14 };

/** 轉乘站在資料中每條路線各有一筆、座標相同，地圖只畫一次 */
export const UNIQUE_STATIONS: Station[] = [
  ...new Map(STATIONS.map((s) => [`${s.x},${s.y}`, s])).values(),
];

/** 沿所有路線（含支線）每 8px 取一點，用來估算壓線程度 */
export const ROUTE_SAMPLES: Point[] = ROUTES.flatMap((r) =>
  [r.stations, ...r.branches.map((b) => b.stations)].flatMap((ids) => {
    const pts = pointsForIds(ids);
    return pts.slice(1).flatMap((b, i) => {
      const n = Math.ceil(dist(pts[i], b) / 8);
      return Array.from({ length: n + 1 }, (_, k) => lerpPoint(pts[i], b, k / n));
    });
  }),
);

export function countInside(points: Point[], box: Box, pad: number): number {
  let n = 0;
  for (const p of points) {
    if (p.x > box.x0 - pad && p.x < box.x1 + pad && p.y > box.y0 - pad && p.y < box.y1 + pad) n += 1;
  }
  return n;
}

export function overlapArea(a: Box, b: Box): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}

function candidates(station: Station, language: Language): StationLabel[] {
  const text = language === 'zh' ? station.nameZh : station.nameEn;
  const size = LABEL_FONT_SIZE[language];
  const width = [...text].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 1 : 0.62) * size, 0);
  const make = (dx: number, dy: number, anchor: StationLabel['anchor']): StationLabel => {
    const x = station.x + dx;
    const cy = station.y + dy;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return {
      station,
      text,
      x,
      y: cy + size * 0.36,
      anchor,
      box: { x0, y0: cy - size / 2, x1: x0 + width, y1: cy + size / 2 },
    };
  };
  const v = 18 + size / 2;
  return [
    make(20, 0, 'start'),
    make(-20, 0, 'end'),
    make(0, -v, 'middle'),
    make(0, v, 'middle'),
    make(13, -v + 4, 'start'),
    make(-13, -v + 4, 'end'),
    make(13, v - 4, 'start'),
    make(-13, v - 4, 'end'),
    // 路線夾角太窄時的備選：稍微左右滑動，或再離遠一點
    ...[-30, -15, -8, 8, 15, 30].flatMap((dx) => [make(dx, -v, 'middle'), make(dx, v, 'middle')]),
    ...[-1, 1].flatMap((side) => [make(10, side * (v + 10), 'start'), make(-10, side * (v + 10), 'end')]),
  ];
}

export function layoutLabels(language: Language): StationLabel[] {
  const options = UNIQUE_STATIONS.map((s) =>
    candidates(s, language).map((label, i) => ({
      label,
      fixedCost:
        i + // 位置都一樣好時，優先放正右 / 正左
        countInside(ROUTE_SAMPLES, label.box, 0) * 400 +
        countInside(ROUTE_SAMPLES, label.box, 7) * 40 +
        countInside(UNIQUE_STATIONS, label.box, 12) * 80,
    })),
  );
  const chosen = options.map((o) => o.reduce((a, b) => (b.fixedCost < a.fixedCost ? b : a)).label);
  // 貪婪法跑數輪即收斂；每輪都以其他站「目前」的位置重新挑選
  for (let pass = 0; pass < 5; pass += 1) {
    options.forEach((opts, i) => {
      let best = Infinity;
      for (const { label, fixedCost } of opts) {
        const cost = chosen.reduce(
          (sum, other, j) => (j === i ? sum : sum + overlapArea(label.box, other.box) * 10),
          fixedCost,
        );
        if (cost < best) {
          best = cost;
          chosen[i] = label;
        }
      }
    });
  }
  return chosen;
}

export const STATION_LABELS: Record<Language, StationLabel[]> = {
  zh: layoutLabels('zh'),
  en: layoutLabels('en'),
};
