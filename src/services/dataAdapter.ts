// ---------------------------------------------------------------------------
// METRO QUEST — 資料轉接器
// 將 TDX LiveBoard raw 資料轉為內部 StationArrival 模型（車站到站看板），
// 並額外反推「近似列車位置」（adaptApiArrivalsToTrains）：TDX 沒有列車 GPS，
// 只有「某站下一班還要多久」，故比較相鄰兩站的下一班時間找出兩站之間的列車，
// 用既有的列車動畫系統平滑呈現，是估計值不是精確位置。
// TDX 的 StationID / LineID 格式可能與本專案的官方站碼/路線 id 有些微差異
// （例如大小寫、是否帶 "TRTC-" 前綴），故用寬鬆比對；若實際串接後對不上，
// 可能要依實際回傳值調整下方 lookupStation / lookupRouteByLineId。
// ---------------------------------------------------------------------------
import type { ApiArrivalRaw, StationArrival, Train } from '../types';
import { getRoute, ROUTES } from '../data/routes';
import { STATION_MAP } from '../data/stations';
import { estimateTravelTimeVariant } from '../data/travelTimes';

/**
 * 在「該路線」的車站中，依站碼 → 站名 → 部分站名 → 英文名比對。
 * 只找同路線：轉乘站同名（如南港展覽館、頂埔），跨線比對會拿到別條線的車站。
 */
function lookupStation(raw: string, routeId: string): string | undefined {
  const s = raw.trim();
  if (!s) return undefined;
  const stations = routePaths(routeId).flat().flatMap((id) => STATION_MAP.get(id) ?? []);
  const lower = s.toLowerCase();
  const found =
    stations.find((st) => st.code.toLowerCase() === lower) ??
    stations.find((st) => st.nameZh === s) ??
    stations.find((st) => s.includes(st.nameZh)) ??
    stations.find((st) => st.nameEn.toLowerCase() === lower);
  return found?.id;
}

/** 依 TDX LineID 比對回本專案的路線 id（去除常見的 "TRTC-" 前綴後比對） */
function lookupRouteByLineId(raw: string): string | undefined {
  const s = raw.trim().toUpperCase().replace(/^TRTC-?/, '');
  const direct = getRoute(s);
  if (direct) return direct.id;
  const bySameShort = ROUTES.find((r) => r.shortName.toUpperCase() === s);
  return bySameShort?.id;
}

/** 把 TDX LiveBoard raw 轉為內部 StationArrival 清單（車站到站看板） */
export function adaptApiArrivals(raw: ApiArrivalRaw[]): StationArrival[] {
  const arrivals: StationArrival[] = [];
  for (const item of raw) {
    const routeId = lookupRouteByLineId(item.lineId);
    const stationId = routeId && lookupStation(item.stationId, routeId);
    if (!stationId || !routeId) continue;
    arrivals.push({
      stationId,
      routeId,
      directionZh: item.headSign || item.destinationName,
      directionEn: item.destinationName,
      seconds: Math.max(0, Math.round(item.estimateSeconds)),
    });
  }
  return arrivals;
}

/** 路線所有可跑路徑（主線 + 支線） */
function routePaths(routeId: string): string[][] {
  const route = getRoute(routeId);
  if (!route) return [];
  return [route.stations, ...route.branches.map((b) => b.stations)];
}

/** 班車過了預估時間這麼久，就當作已離站（含停靠時間） */
const DEPARTED_SECONDS = -30;
// shortcut: 站間時間一律當 90 秒，要更準可改用 TDX 的 S2STravelTime
const HOP_SECONDS = 90;
/** 看板只精確到分鐘，早於預期超過這個秒數才算另一班車 */
const TOLERANCE_SECONDS = 120;

/** 沿路網（含支線）算出每一站到終點的站數，以及相鄰站 */
function routeGraph(routeId: string, destinationId: string) {
  const neighbors = new Map<string, Set<string>>();
  const link = (a: string, b: string) => neighbors.set(a, (neighbors.get(a) ?? new Set()).add(b));
  for (const path of routePaths(routeId)) {
    for (let i = 1; i < path.length; i += 1) {
      link(path[i - 1], path[i]);
      link(path[i], path[i - 1]);
    }
  }
  const stops = new Map([[destinationId, 0]]);
  for (const [id, n] of stops) {
    for (const next of neighbors.get(id) ?? []) if (!stops.has(next)) stops.set(next, n + 1);
  }
  return { neighbors, stops };
}

/**
 * 把 TDX LiveBoard raw 反推成「近似列車位置」（Train[]），涵蓋全部行駛中的列車。
 * 看板只列每站「下一班」：某站的下一班比前一站那班車開過來還早到，表示是另一班車，
 * 已離開前一站、正在兩站之間。起點站前方沒有車站可比，待發車輛不顯示。
 * previous 傳入上一輪結果，讓同一班車前進後仍保留原 id（選取與動畫才不會中斷）。
 */
export function adaptApiArrivalsToTrains(raw: ApiArrivalRaw[], previous: Train[] = []): Train[] {
  const now = Date.now();
  // 同路線、同終點的看板為一組：車站 → 下一班剩餘秒數
  const boards = new Map<string, { routeId: string; destinationId: string; eta: Map<string, number> }>();
  for (const item of raw) {
    const routeId = lookupRouteByLineId(item.lineId);
    const stationId = routeId && lookupStation(item.stationId, routeId);
    const destinationId = routeId && lookupStation(item.destinationName, routeId);
    if (!stationId || !routeId || !destinationId) continue;
    const key = `${routeId}>${destinationId}`;
    const board = boards.get(key) ?? { routeId, destinationId, eta: new Map<string, number>() };
    // 已離站：下一班時間未知，但一定比較晚
    const seconds = item.estimateSeconds < DEPARTED_SECONDS ? Infinity : item.estimateSeconds;
    board.eta.set(stationId, Math.min(seconds, board.eta.get(stationId) ?? Infinity));
    boards.set(key, board);
  }

  const usedIds = new Set(previous.map((t) => t.id));
  const newId = (routeId: string) => {
    let n = 1;
    while (usedIds.has(`${routeId}-${n}`)) n += 1;
    usedIds.add(`${routeId}-${n}`);
    return `${routeId}-${n}`;
  };

  const trains: Train[] = [];
  for (const { routeId, destinationId, eta } of boards.values()) {
    const { neighbors, stops } = routeGraph(routeId, destinationId);
    const stopsLeft = (id: string) => stops.get(id) ?? Infinity;
    const candidates = previous.filter((t) => t.routeId === routeId && t.destinationStationId === destinationId);

    // 從起點往終點走：expected 是「目前這班車」推估的到站秒數，明顯更早到就是前面另一班車
    const expected = new Map<string, number>();
    const segments: { currentStationId: string; stationId: string; seconds: number }[] = [];
    for (const [stationId, seconds] of [...eta].sort((a, b) => stopsLeft(b[0]) - stopsLeft(a[0]))) {
      const upstream = [...(neighbors.get(stationId) ?? [])]
        .filter((id) => stopsLeft(id) === stopsLeft(stationId) + 1 && expected.has(id))
        .sort((a, b) => expected.get(b)! - expected.get(a)!);
      const arrival = Math.min(...upstream.map((id) => expected.get(id)!)) + HOP_SECONDS;
      const isNew = seconds < arrival - TOLERANCE_SECONDS;
      expected.set(stationId, upstream.length === 0 || isNew || seconds === Infinity ? seconds : (arrival + seconds) / 2);
      // 匯流站取下一班最晚的一側：剛有車離開
      if (upstream.length > 0 && isNew) segments.push({ currentStationId: upstream[0], stationId, seconds });
    }

    // 由最靠近終點的車開始配對，前車先認領
    for (const { currentStationId, stationId, seconds } of segments.reverse()) {
      // 同一班車：仍在同一區間，或往前走了 1～3 站
      const same = candidates
        .map((train) => ({ train, moved: stopsLeft(train.nextStationId) - stopsLeft(stationId) }))
        .filter(({ moved }) => moved >= 0 && moved <= 3)
        .sort((a, b) => a.moved - b.moved)[0]?.train;
      if (same) candidates.splice(candidates.indexOf(same), 1);

      const path = routePaths(routeId).find((p) => p.includes(currentStationId) && p.includes(stationId))!;
      trains.push({
        id: same?.id ?? newId(routeId),
        routeId,
        currentStationId,
        nextStationId: stationId,
        remainingSeconds: Math.max(1, Math.round(seconds)),
        travelTimeSeconds: estimateTravelTimeVariant(currentStationId, stationId, 0),
        status: 'normal',
        delaySeconds: 0,
        direction: path.indexOf(stationId) > path.indexOf(currentStationId) ? 1 : -1,
        updatedAt: now,
        destinationStationId: destinationId,
      });
    }
  }
  return trains;
}
