import { describe, expect, it } from 'vitest';
import type { ApiArrivalRaw } from '../types';
import { adaptApiArrivals, adaptApiArrivalsToTrains } from './dataAdapter';

function raw(overrides: Partial<ApiArrivalRaw> = {}): ApiArrivalRaw {
  return {
    lineId: 'R',
    stationId: 'R28',
    destinationName: '象山',
    headSign: '往象山',
    estimateSeconds: 60,
    updateTime: '2026-01-01T00:00:00+08:00',
    ...overrides,
  };
}

describe('adaptApiArrivals（TDX LiveBoard raw → 內部 StationArrival）', () => {
  it('依站碼與路線 id 對應到內部 station/route id', () => {
    const [arrival] = adaptApiArrivals([raw()]);
    expect(arrival).toBeDefined();
    expect(arrival!.stationId).toBe('r-tamsui');
    expect(arrival!.routeId).toBe('R');
    expect(arrival!.directionZh).toBe('往象山');
  });

  it('TRTC- 前綴的 LineID 也能正確比對路線', () => {
    const [arrival] = adaptApiArrivals([raw({ lineId: 'TRTC-R' })]);
    expect(arrival!.routeId).toBe('R');
  });

  it('秒數為負數時，至少保留 0 秒（不產生負值）', () => {
    const [arrival] = adaptApiArrivals([raw({ estimateSeconds: -5 })]);
    expect(arrival!.seconds).toBe(0);
  });

  it('「未知路線」會被忽略（不滲入結果）', () => {
    const arrivals = adaptApiArrivals([raw({ lineId: 'ZZ' })]);
    expect(arrivals).toHaveLength(0);
  });

  it('「未知站碼」的被丟棄，不輸出錯誤資料', () => {
    const arrivals = adaptApiArrivals([raw({ stationId: 'NOT-A-STATION' })]);
    expect(arrivals).toHaveLength(0);
  });
});

describe('adaptApiArrivalsToTrains（用到站看板反推近似列車位置）', () => {
  /** 往象山：依站碼給各站下一班剩餘秒數 */
  const board = (etas: Record<string, number>, over: Partial<ApiArrivalRaw> = {}) =>
    Object.entries(etas).map(([stationId, estimateSeconds]) => raw({ stationId, estimateSeconds, ...over }));

  it('下一班比前一站更早到，表示車在兩站之間', () => {
    const trains = adaptApiArrivalsToTrains(board({ R16: 200, R15: 40, R14: 130, R13: 10 }));
    expect(trains.map((t) => [t.currentStationId, t.nextStationId, t.remainingSeconds])).toEqual([
      ['r-yuanshan', 'r-minquanw', 10],
      ['r-shilin', 'r-jiantan', 40],
    ]);
    expect(trains[0]!.direction).toBe(1);
    expect(trains[0]!.destinationStationId).toBe('r-xiangshan');
  });

  it('分鐘精度造成相鄰站時間相同時，不會誤判成兩台車', () => {
    expect(adaptApiArrivalsToTrains(board({ R16: 300, R15: 0, R14: 0 }))).toHaveLength(1);
    // 但同一班車不可能連續三站都是 2 分鐘後到
    expect(adaptApiArrivalsToTrains(board({ R16: 120, R15: 120, R14: 120 }))).toHaveLength(1);
  });

  it('起點站或缺少前一站資料時不猜位置', () => {
    expect(adaptApiArrivalsToTrains(board({ R28: 60, R27: 150 }))).toHaveLength(0);
    expect(adaptApiArrivalsToTrains(board({ R14: 40 }))).toHaveLength(0);
  });

  it('已離站的車移到下一個區間，並保留原 id', () => {
    const before = adaptApiArrivalsToTrains(board({ R16: 200, R15: 20, R14: 110 }));
    const after = adaptApiArrivalsToTrains(board({ R16: 140, R15: -40, R14: 50 }), before);
    expect(after).toHaveLength(1);
    expect(after[0]!.nextStationId).toBe('r-yuanshan');
    expect(after[0]!.id).toBe(before[0]!.id);
  });

  it('支線與主線相接處也能推算，匯流站不重複', () => {
    const o = (etas: Record<string, number>, destinationName: string) =>
      adaptApiArrivalsToTrains(board(etas, { lineId: 'O', destinationName }));
    // 中山國小(O10) → 民權西路(O11) → 大橋頭(O12) → 台北橋(O13)，往迴龍
    expect(o({ O11: 300, O12: 30, O13: 120 }, '迴龍')[0]!.nextStationId).toBe('o-daqiaotou');
    // 往南勢角：台北橋(O13)與三重國小(O50)在大橋頭匯流
    const merged = o({ O13: 90, O50: 400, O12: 20 }, '南勢角');
    expect(merged).toHaveLength(1);
    expect(merged[0]!.currentStationId).toBe('o-sanchong-guoxiao');
  });

  it('同名轉乘站要對應到該路線自己的車站', () => {
    const [br] = adaptApiArrivalsToTrains(
      board({ BR21: 200, BR22: 30 }, { lineId: 'BR', destinationName: '南港展覽館' }),
    );
    expect(br!.destinationStationId).toBe('br-nangang-exhibition');
  });

  it('未知路線／站碼／目的地站名的資料會被忽略', () => {
    const trains = adaptApiArrivalsToTrains([
      raw({ lineId: 'ZZ', stationId: 'R14', destinationName: '象山' }),
      raw({ stationId: 'R14', destinationName: '不存在的車站' }),
    ]);
    expect(trains).toHaveLength(0);
  });
});
