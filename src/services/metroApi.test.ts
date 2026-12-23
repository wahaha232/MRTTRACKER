import { describe, expect, it } from 'vitest';
import { normalizeLiveBoard } from './metroApi';

const row = (over = {}) => ({
  LineID: 'R',
  StationID: 'R10',
  DestinationStationName: { Zh_tw: '淡水' },
  EstimateTime: 5,
  SrcUpdateTime: '2026-12-23T17:00:00+08:00',
  ...over,
});
const at = (iso: string) => Date.parse(iso);

describe('normalizeLiveBoard（EstimateTime 單位是分，從 SrcUpdateTime 起算）', () => {
  it('分鐘換算成秒，並扣掉資料已過的時間', () => {
    const [a] = normalizeLiveBoard([row()], at('2026-12-23T17:02:00+08:00'));
    expect(a.estimateSeconds).toBe(180);
  });

  it('已過到站時間時為負值，時鐘較慢時不會多加', () => {
    expect(normalizeLiveBoard([row()], at('2026-12-23T17:09:00+08:00'))[0].estimateSeconds).toBe(-240);
    expect(normalizeLiveBoard([row()], at('2026-12-23T16:50:00+08:00'))[0].estimateSeconds).toBe(300);
  });

  it('沒有更新時間時只做單位換算', () => {
    expect(normalizeLiveBoard([row({ SrcUpdateTime: undefined })])[0].estimateSeconds).toBe(300);
  });
});
