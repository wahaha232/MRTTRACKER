import { describe, expect, it } from 'vitest';
import { ROUTE_SAMPLES, STATION_LABELS, UNIQUE_STATIONS, countInside, overlapArea } from './labelLayout';

describe('labelLayout', () => {
  it('同座標的轉乘站只留一筆標籤', () => {
    const names = STATION_LABELS.zh.map((l) => l.text);
    expect(names.filter((n) => n === '台北車站')).toHaveLength(1);
    expect(STATION_LABELS.zh).toHaveLength(UNIQUE_STATIONS.length);
  });

  it('中文站名互不重疊，也不壓到路線', () => {
    const labels = STATION_LABELS.zh;
    const overlaps = labels.flatMap((a, i) =>
      labels.slice(i + 1).filter((b) => overlapArea(a.box, b.box) > 0).map((b) => `${a.text}/${b.text}`),
    );
    const onRoute = labels.filter((l) => countInside(ROUTE_SAMPLES, l.box, 0) > 0).map((l) => l.text);
    expect(overlaps).toEqual([]);
    expect(onRoute).toEqual([]);
  });
});
