// ---------------------------------------------------------------------------
// METRO QUEST — 靜態說明頁（使用說明 / 路線介紹 / 關於 / 隱私權）
// build 時由 vite.config.ts 輸出成獨立 HTML，不需執行 JS 就能閱讀與被搜尋引擎收錄。
// 車站清單直接取自 routes / stations，路線資料更新時頁面會跟著更新。
// ---------------------------------------------------------------------------
import { ROUTES } from '../data/routes';
import { STATIONS, STATION_MAP } from '../data/stations';

const SITE = 'https://wahaha232.github.io/MRTTRACKER/';
const ISSUES = 'https://github.com/wahaha232/MRTTRACKER/issues';
const TDX = 'https://tdx.transportdata.tw/';

const NAV: [file: string, label: string][] = [
  ['./', '即時地圖'],
  ['guide.html', '使用說明'],
  ['lines.html', '路線介紹'],
  ['about.html', '關於本站'],
  ['privacy.html', '隱私權政策'],
];

/** 通車日期已於 2026-12-24 逐一查證 */
const LINE_INTRO: Record<string, { operator: string; live: boolean; text: string[] }> = {
  R: {
    operator: '台北捷運公司',
    live: true,
    text: [
      '淡水信義線貫穿台北南北，是由淡水線與信義線兩段組成的路線。北段在 1997 年 3 月 28 日先開通淡水到中山，信義線的中正紀念堂到象山段在 2013 年 11 月 24 日通車，2026 年 8 月 30 日再往東延伸一站到廣慈/奉天宮。',
      '這條線的列車不一定都跑完全程，部分班次只開到北投。要往關渡、淡水方向時，請先看清楚看板上的終點站。前往新北投要在北投站換乘支線列車。',
    ],
  },
  BL: {
    operator: '台北捷運公司',
    live: true,
    text: [
      '板南線是橫貫東西的主要路線，連接土城、板橋、西門、台北車站、東區與南港。1999 年 12 月 24 日首先開通龍山寺到市政府段，之後逐步向兩端延伸，2015 年 7 月 6 日通車到頂埔。',
      '往西的列車分成「頂埔」與「亞東醫院」兩種終點，要到海山、土城、永寧或頂埔的旅客，記得搭乘終點為頂埔的班次。',
    ],
  },
  G: {
    operator: '台北捷運公司',
    live: true,
    text: [
      '松山新店線由新店線與松山線組成。1999 年 11 月 11 日開通古亭到新店段，2014 年 11 月 15 日松山線通車後，形成今天從新店直達松山的路線。',
      '小碧潭支線在 2004 年 9 月 29 日通車，只有一站，由七張站發車往返，班距比主線長，轉乘前可以先在本站查看下一班還要多久。',
    ],
  },
  O: {
    operator: '台北捷運公司',
    live: true,
    text: [
      '中和新蘆線在大橋頭站分成兩條支線：一邊往蘆洲，一邊經三重、新莊到迴龍。中和段（古亭到南勢角）於 1998 年 12 月 24 日通車，蘆洲線與新莊線首段在 2010 年 11 月 3 日加入營運，2013 年 6 月 29 日延伸到迴龍。',
      '從市區往北搭車時，終點是「蘆洲」還是「迴龍」差別很大；在大橋頭以南上車的旅客，最容易在這裡搭錯方向。',
    ],
  },
  BR: {
    operator: '台北捷運公司',
    live: true,
    text: [
      '文湖線是台北第一條通車的捷運路線，木柵段在 1996 年 3 月 28 日啟用，內湖段在 2009 年 7 月 4 日接續通車。它採用膠輪的中運量系統，列車由電腦自動駕駛，車廂較小、班次較密。',
      '沿線可以到動物園、大安、松山機場、內湖科技園區與南港展覽館。文湖線的月台與其他路線不共用，轉乘時需要多預留一些步行時間。',
    ],
  },
  Y: {
    operator: '新北捷運公司',
    live: false,
    text: [
      '環狀線第一階段在 2020 年 1 月 31 日通車，連接大坪林與新北產業園區，讓新店、中和、板橋、新莊之間不必繞進台北市區。',
      '它與松山新店線、中和新蘆線、板南線與機場捷運都有轉乘站，適合跨區移動的旅客。',
    ],
  },
  A: {
    operator: '桃園捷運公司',
    live: false,
    text: [
      '機場捷運在 2017 年 3 月 2 日正式營運，連接台北車站、桃園機場與高鐵桃園站，2023 年 7 月 31 日延伸到老街溪。',
      '列車分為直達車與普通車，直達車停靠站較少。趕飛機時請先確認搭的是哪一種。機場捷運台北車站與北捷台北車站之間需要步行一段距離。',
    ],
  },
  V: {
    operator: '新北捷運公司',
    live: false,
    text: [
      '淡海輕軌以紅樹林站與淡水信義線相接。往崁頂的綠山線在 2018 年 12 月 23 日通車，往淡水漁人碼頭的藍海線在 2020 年 11 月 15 日通車，兩線在濱海沙崙站分岔。',
      '輕軌部分路段在平面行駛並與路口號誌配合，行車時間比高架捷運更容易受路況影響。',
    ],
  },
  K: {
    operator: '新北捷運公司',
    live: false,
    text: [
      '安坑輕軌在 2023 年 2 月 10 日通車，從雙城經安坑地區到十四張，並在十四張站與環狀線轉乘。',
      '它主要服務新店安坑一帶的居民，讓當地可以用軌道運輸接上捷運路網。',
    ],
  },
  LB: {
    operator: '新北捷運公司',
    live: false,
    text: [
      '三鶯線在 2026 年 6 月 30 日通車，是路網中最新的一條路線，從板南線的頂埔站出發，經過三峽，到達鶯歌的鶯桃福德站。',
      '往三峽老街、鶯歌陶瓷老街的旅客，可以從頂埔站轉乘這條線。',
    ],
  },
};

const STYLE = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#f0b860;color:#2b1a10;font:17px/1.8 "Noto Sans TC","Microsoft JhengHei",sans-serif}
header{background:#d82800;border-bottom:4px solid #ffd23f;padding:14px 16px}
header a{color:#fff;font-weight:700;margin-right:18px;display:inline-block;padding:4px 0}
header a[aria-current]{color:#ffd23f;text-decoration:none}
main{max-width:860px;margin:24px auto;background:#fff8e8;border:3px solid #1a100a;padding:24px 28px}
h1{font-size:28px;line-height:1.4;margin:0 0 12px}
h2{font-size:21px;margin:36px 0 8px;border-left:10px solid var(--c,#d82800);padding-left:12px}
h3{font-size:18px;margin:22px 0 4px}
a{color:#a81c00}
table{border-collapse:collapse;width:100%;font-size:15px}
th,td{border:1px solid #c9a56b;padding:5px 8px;text-align:left}
th{background:#ffe9b8}
summary{cursor:pointer;font-weight:700;padding:6px 0}
.meta{color:#6b4a2c;font-size:15px}
footer{text-align:center;padding:0 16px 32px;font-size:15px}
@media(max-width:600px){main{margin:0;border-width:0 0 3px;padding:20px 16px}}
`;

function page(file: string, title: string, description: string, body: string): string {
  const nav = NAV.map(
    ([href, label]) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`,
  ).join('\n      ');
  return `<!doctype html>
<html lang="zh-TW">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} | METRO QUEST 台北捷運即時列車地圖</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${SITE}${file}" />
    <link rel="icon" type="image/svg+xml" href="favicon.svg" />
    <style>${STYLE}</style>
  </head>
  <body>
    <header><nav aria-label="網站導覽">
      ${nav}
    </nav></header>
    <main>
      <h1>${title}</h1>
${body}
    </main>
    <footer>METRO QUEST 是個人製作的非官方網站，與各捷運公司無關。搭車請以車站現場公告為準。</footer>
  </body>
</html>
`;
}

const routeName = (id: string) => ROUTES.find((r) => r.id === id)!.nameZh;

function lineSection(route: (typeof ROUTES)[number]): string {
  const info = LINE_INTRO[route.id];
  const ids = [...new Set([route.stations, ...route.branches.map((b) => b.stations)].flat())];
  const stations = ids.map((id) => STATION_MAP.get(id)!);
  const rows = stations
    .map((s) => {
      const transfers = s.routeIds.filter((id) => id !== route.id).map(routeName);
      return `<tr><td>${s.code}</td><td>${s.nameZh}</td><td>${s.nameEn}</td><td>${transfers.join('、') || '—'}</td></tr>`;
    })
    .join('\n');
  const first = STATION_MAP.get(route.stations[0])!.nameZh;
  const last = STATION_MAP.get(route.stations[route.stations.length - 1])!.nameZh;
  return `
      <section id="${route.id}" style="--c:${route.color}">
        <h2>${route.nameZh}（${route.shortName}）</h2>
        <p class="meta">主線：${first} ↔ ${last}｜共 ${stations.length} 站（含支線）｜營運：${info.operator}｜本站即時資料：${info.live ? '有' : '目前沒有'}</p>
        ${info.text.map((p) => `<p>${p}</p>`).join('\n        ')}
        <details><summary>${route.nameZh}車站與轉乘一覽</summary>
        <table><thead><tr><th>站碼</th><th>站名</th><th>英文站名</th><th>可轉乘</th></tr></thead>
        <tbody>
${rows}
        </tbody></table></details>
      </section>`;
}

function linesPage(): string {
  // 轉乘站每條路線各有一筆、座標相同
  const places = new Set(STATIONS.map((s) => `${s.x},${s.y}`)).size;
  return page(
    'lines.html',
    '台北捷運路線與車站介紹',
    '台北都會區十條營運中捷運與輕軌路線介紹：通車歷程、支線、終點站注意事項、完整車站與轉乘表。',
    `      <p>本站地圖收錄大台北地區 ${ROUTES.length} 條營運中的捷運與輕軌路線，轉乘站合併計算共 ${places} 個車站。以下整理每條路線的由來、搭乘時容易弄錯的地方，以及完整的車站與轉乘表。</p>
      <p>只收錄已經通車的車站，興建中的路段不會出現在地圖上。</p>
      <ul>
        ${ROUTES.map((r) => `<li><a href="#${r.id}">${r.nameZh}</a></li>`).join('\n        ')}
      </ul>${ROUTES.map(lineSection).join('')}
      <p class="meta">通車日期最後查證：2026 年 12 月 24 日。發現錯誤請<a href="${ISSUES}">回報給我們</a>。</p>`,
  );
}

const guidePage = () =>
  page(
    'guide.html',
    '使用說明與資料說明',
    '如何看懂 METRO QUEST 台北捷運即時列車地圖：操作方式、到站時間怎麼算、列車位置如何推估、為什麼有些路線沒有資料。',
    `      <p>METRO QUEST 把台北捷運的即時到站資料畫成一張像素風的世界地圖。這一頁說明怎麼操作，以及畫面上的數字與列車是怎麼來的，讓你知道什麼可以相信、什麼只是估計。</p>

      <h2>三步驟查下一班車</h2>
      <ol>
        <li>在<a href="./">即時地圖</a>上拖曳、縮放，找到你要搭車的車站。</li>
        <li>點一下車站，會跳出各方向下一班車還要多久。轉乘站會把所有路線列在一起。</li>
        <li>看清楚「往」哪個終點站。同一個月台的列車可能開往不同終點。</li>
      </ol>

      <h2>其他操作</h2>
      <ul>
        <li><b>只看一條路線</b>：點上方或左側的路線名稱，地圖會自動移到該路線，其他路線變淡。手機請用下方的「路線控制台」。</li>
        <li><b>追蹤一台車</b>：點地圖上的列車或清單中的列車，可以看到它開往哪裡、下一站與預估時間。</li>
        <li><b>路線直線圖</b>：把每條路線拉成一直線，方便看前後列車的間隔。</li>
        <li><b>鍵盤快捷鍵</b>：1–9 選路線、0 顯示全部、+ 和 − 縮放、R 回到初始畫面、L 顯示圖例、Esc 關閉視窗。</li>
        <li><b>掃描線效果</b>：如果覺得畫面上的橫線干擾閱讀，可以用右上角的螢幕按鈕關閉。</li>
      </ul>

      <h2>到站時間怎麼來的</h2>
      <p>資料來自交通部 <a href="${TDX}">TDX 運輸資料流通服務平臺</a>提供的台北捷運車站電子看板，網站大約每 10 秒更新一次。</p>
      <p>看板的預估時間以「分鐘」為單位，而且資料傳到網站時，通常已經過了一到兩分鐘。所以我們會用看板的發布時間加上預估分鐘數，算出預計到站的時刻，再換算成現在還剩多久。</p>
      <p>因為原始資料只精確到分鐘，畫面上的秒數是推算值，<b>可能有一分鐘左右的誤差</b>。趕車時請把它當成參考，不要算到剛剛好。</p>

      <h2>地圖上的列車是真的位置嗎？</h2>
      <p>不是 GPS 位置。捷運公司沒有公開列車的即時座標，地圖上的列車是由到站看板反推出來的。</p>
      <p>舉例來說，甲站的下一班車還要 5 分鐘，但前方的乙站 1 分鐘後就有車到。同一班車不可能先到乙站再到甲站，所以甲、乙兩站之間一定有另一台車。把整條路線都這樣比對一次，就能找出大部分行駛中的列車，再依剩餘時間放在兩站之間的位置。</p>
      <p>這個方法有幾個限制：</p>
      <ul>
        <li>班次很密時，兩台靠得很近的車可能被當成一台，或相反。</li>
        <li>停在起點站等待發車，或正要進終點站的車不會顯示。</li>
        <li>「BL-1」這類編號是網站自己編的，不是車廂上的車號。</li>
      </ul>

      <h2>常見問題</h2>
      <h3>為什麼環狀線、機場捷運和輕軌顯示 N/A？</h3>
      <p>本站目前只接上台北捷運公司營運的五條路線（淡水信義線、板南線、松山新店線、中和新蘆線、文湖線）。其他路線會畫在地圖上供查詢轉乘，但沒有即時列車。我們寧可顯示 N/A，也不放模擬的列車。</p>
      <h3>畫面顯示 OFFLINE 怎麼辦？</h3>
      <p>代表暫時連不上資料來源，可能是網路或資料平台的問題。網站會自動重試，連上後就會恢復，不需要重新整理。</p>
      <h3>深夜為什麼沒有列車？</h3>
      <p>捷運收班後看板沒有班次資料，地圖上自然不會有車。</p>
      <h3>可以用來查票價或規劃路線嗎？</h3>
      <p>目前沒有這些功能。車站的轉乘資訊可以看<a href="lines.html">路線介紹</a>，票價與首末班車時間請查各捷運公司官網。</p>`,
  );

const aboutPage = () =>
  page(
    'about.html',
    '關於 METRO QUEST',
    'METRO QUEST 是個人製作的非官方台北捷運即時列車地圖，介紹製作理念、資料來源、已知限制與聯絡方式。',
    `      <p>METRO QUEST 是一個個人製作、免費使用的台北捷運即時地圖。它不是官方網站，與台北捷運、新北捷運、桃園捷運公司都沒有關係。</p>

      <h2>為什麼做這個網站</h2>
      <p>車站裡的電子看板只看得到這一站的下一班車。這個網站想做的是把所有車站的看板放在同一張地圖上，讓人一眼看出整個路網正在怎麼運轉：哪裡的車比較密、下一班車現在大概在哪裡、轉乘的那條線還要等多久。</p>
      <p>畫面採用 1990 年代平台遊戲的世界地圖風格，路線是道路，終點站是城堡。所有像素圖案都是為本站原創繪製。</p>

      <h2>我們的原則</h2>
      <ul>
        <li><b>只顯示真實資料</b>：沒有資料的路線標示 N/A，斷線就顯示斷線，不用模擬的列車填滿畫面。</li>
        <li><b>說清楚哪些是估計</b>：列車位置由到站時間推算，計算方式與限制都寫在<a href="guide.html">使用說明</a>。</li>
        <li><b>不需要註冊</b>：打開就能用，不要求帳號或個人資料。</li>
      </ul>

      <h2>資料來源</h2>
      <ul>
        <li>即時到站資料：交通部 <a href="${TDX}">TDX 運輸資料流通服務平臺</a>。</li>
        <li>路線與站碼：依 TDX 公開資料核對，並由本站整理成示意圖。地圖的距離與角度經過調整，不代表實際地理位置。</li>
      </ul>

      <h2>開放原始碼</h2>
      <p>程式碼公開在 <a href="https://github.com/wahaha232/MRTTRACKER">GitHub</a>，可以看到資料如何處理。</p>

      <h2>聯絡與回報問題</h2>
      <p>站名、轉乘資訊有誤，或是列車顯示不正常，請到 <a href="${ISSUES}">GitHub 問題回報頁</a>留言，附上車站、時間與畫面截圖會更容易查。回報內容是公開的，請不要留下個人資料。</p>`,
  );

const privacyPage = () =>
  page(
    'privacy.html',
    '隱私權政策',
    'METRO QUEST 隱私權政策：網站儲存哪些設定、連線到哪些第三方服務、廣告 Cookie 的使用方式與如何關閉。',
    `      <p class="meta">最後更新：2026 年 12 月 24 日</p>

      <h2>我們不收集的資料</h2>
      <p>使用本站不需要註冊。我們不要求也不收集姓名、電子郵件、電話或你的所在位置，也沒有使用網站分析工具。</p>

      <h2>儲存在你裝置上的設定</h2>
      <p>網站會用瀏覽器的本機儲存空間（localStorage）記住語言、音效、掃描線效果與檢視方式，讓你下次開啟時維持相同設定。這些內容只存在你的裝置，清除瀏覽器的網站資料就會刪除。</p>

      <h2>網站會連線到的服務</h2>
      <p>開啟網站時，瀏覽器會連到下列服務，這些服務和一般網站一樣可能會記錄你的 IP 位址與瀏覽器資訊：</p>
      <ul>
        <li><b>GitHub Pages</b>：存放網站檔案。</li>
        <li><b>Cloudflare Workers</b>：轉送捷運到站資料。我們只向它要求整個路網的看板，不會傳送你查看了哪個車站。</li>
        <li><b>Google Fonts</b>：提供網頁字型。</li>
      </ul>

      <h2>廣告與 Cookie</h2>
      <p>本站目前沒有顯示廣告，但計畫使用 Google AdSense。啟用後適用以下說明：</p>
      <ul>
        <li>包括 Google 在內的第三方廠商會使用 Cookie，根據你先前造訪本站或其他網站的紀錄放送廣告。</li>
        <li>Google 使用廣告 Cookie，讓 Google 與其合作夥伴能根據你造訪本站及網路上其他網站的紀錄放送廣告。</li>
        <li>你可以到 Google 的<a href="https://www.google.com/settings/ads">廣告設定</a>關閉個人化廣告，或到 <a href="https://www.aboutads.info">www.aboutads.info</a> 停用部分第三方廠商的個人化廣告 Cookie。</li>
        <li>想了解 Google 如何使用資料，請看<a href="https://policies.google.com/technologies/partner-sites">Google 如何使用合作夥伴網站的資訊</a>。</li>
      </ul>

      <h2>兒童隱私</h2>
      <p>本站不會刻意收集兒童的個人資料。</p>

      <h2>政策變更與聯絡</h2>
      <p>內容有變動時會更新本頁上方的日期。有疑問請到 <a href="${ISSUES}">GitHub 問題回報頁</a>聯絡，回報內容是公開的，請不要留下個人資料。</p>`,
  );

/** 檔名 → HTML */
export function renderStaticPages(): Record<string, string> {
  return {
    'guide.html': guidePage(),
    'lines.html': linesPage(),
    'about.html': aboutPage(),
    'privacy.html': privacyPage(),
  };
}
