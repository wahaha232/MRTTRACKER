// ---------------------------------------------------------------------------
// METRO QUEST — 底部 System Status Bar（提示詞十九 / 二十）
// ---------------------------------------------------------------------------
import { useMetroStore } from '../store/MetroStore';
import { dictionaries } from '../i18n/translations';
import { formatClock, formatCountdown } from '../utils/time';

/** 靜態說明頁（src/pages/staticPages.ts，內容為中文） */
const PAGES = [
  ['guide.html', '使用說明', 'Guide'],
  ['lines.html', '路線介紹', 'Lines'],
  ['about.html', '關於本站', 'About'],
  ['privacy.html', '隱私權', 'Privacy'],
];

export function StatusBar() {
  const {
    language,
    trains,
    systemStatus,
    delayCount,
    lastUpdatedAt,
    nextUpdateIn,
  } = useMetroStore();
  const t = dictionaries[language];

  // 還沒拿到任何資料時不能說「正常」
  const statusText = lastUpdatedAt === null
    ? t.notAvailable
    : systemStatus === 'normal'
      ? t.allSystemsNormal
      : systemStatus === 'delay'
        ? t.minorDelays
        : t.serviceAlert;

  const statusClass = lastUpdatedAt === null
    ? 'dot--yellow'
    : systemStatus === 'normal' ? 'dot--green' : systemStatus === 'delay' ? 'dot--yellow' : 'dot--red';

  const updatedLabel = lastUpdatedAt ? formatClock(new Date(lastUpdatedAt)) : '--:--:--';

  return (
    <footer className="mq-statusbar">
      <span className="mq-statusbar__label">{t.systemStatus}</span>
      <span className="mq-statusbar__stat">
        <span className={`dot ${statusClass}`} aria-hidden="true" />
        {statusText}
      </span>
      <span className="mq-statusbar__stat">
        🚇 {trains.length} {t.trains}
      </span>
      {delayCount > 0 ? (
        <span className="mq-statusbar__stat" style={{ color: 'var(--mq-red)' }}>
          {t.delay} {delayCount}
        </span>
      ) : (
        <span className="mq-statusbar__stat">{t.delay} 0</span>
      )}
      <span className="mq-statusbar__stat">
        {t.updated} {updatedLabel}
      </span>
      <span className="mq-statusbar__stat">
        {t.nextUpdate} {formatCountdown(nextUpdateIn)}
      </span>

      <nav className="mq-statusbar__nav" aria-label={language === 'zh' ? '網站說明' : 'Site pages'}>
        {PAGES.map(([file, zh, en]) => (
          <a key={file} href={import.meta.env.BASE_URL + file} hrefLang="zh-TW">
            {language === 'zh' ? zh : en}
          </a>
        ))}
      </nav>

      <div className="mq-statusbar__right">
        <a
          className="mq-statusbar__stat"
          href={t.dataSourceUrl}
          target="_blank"
          rel="noreferrer"
          title={t.dataSourceName}
        >
          {t.dataSource} · {t.openData}
        </a>
        <a
          className="mq-statusbar__stat"
          href={t.easycardUrl}
          target="_blank"
          rel="noreferrer"
          title={t.easycardName}
        >
          {t.easycardName}
        </a>
        <a
          className="mq-statusbar__stat"
          href={t.taipeiTourismUrl}
          target="_blank"
          rel="noreferrer"
          title={t.taipeiTourismName}
        >
          {t.taipeiTourismName}
        </a>
        <a
          className="mq-statusbar__stat"
          href={t.newTaipeiTourismUrl}
          target="_blank"
          rel="noreferrer"
          title={t.newTaipeiTourismName}
        >
          {t.newTaipeiTourismName}
        </a>
      </div>
    </footer>
  );
}
