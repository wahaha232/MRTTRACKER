import { describe, expect, it } from 'vitest';
import { ROUTES } from './routes';
import { STATIONS, STATION_MAP } from './stations';

const codes = (ids: string[]) => ids.map((id) => STATION_MAP.get(id)?.code);

describe('車站與路線資料', () => {
  it('路線引用的車站都存在且標記了該路線，沒有孤兒車站', () => {
    const used = new Set<string>();
    for (const route of ROUTES) {
      for (const id of [route.stations, ...route.branches.map((b) => b.stations)].flat()) {
        expect(STATION_MAP.get(id)?.routeIds, id).toContain(route.id);
        used.add(id);
      }
    }
    expect(STATIONS.filter((s) => !used.has(s.id)).map((s) => s.id)).toEqual([]);
  });

  it('id 與站碼不重複', () => {
    expect(STATION_MAP.size).toBe(STATIONS.length);
    expect(new Set(STATIONS.map((s) => s.code)).size).toBe(STATIONS.length);
  });

  it('轉乘站在每條路線各有一筆、座標相同', () => {
    for (const s of STATIONS) {
      const same = STATIONS.filter((o) => o.x === s.x && o.y === s.y);
      expect(same.length, s.id).toBe(s.routeIds.length);
    }
  });

  it('中和新蘆線依官方站碼 O01～O21 / O50～O54 排列', () => {
    const o = ROUTES.find((r) => r.id === 'O')!;
    const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `O${String(a + i).padStart(2, '0')}`);
    expect(codes(o.stations)).toEqual([...range(1, 12), ...range(50, 54)]);
    expect(codes(o.branches[0].stations)).toEqual(range(12, 21));
  });
});
