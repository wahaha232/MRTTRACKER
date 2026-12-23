// ---------------------------------------------------------------------------
// METRO QUEST — World Selector（提示詞二十四：WORLD 01 ~ 10）
// 點擊 World 後中央地圖只 highlight 該路線。
// ---------------------------------------------------------------------------
import { useMetroStore } from '../store/MetroStore';
import { ROUTES } from '../data/routes';
import { dictionaries } from '../i18n/translations';

export function WorldSelector() {
  const { language, selectedRouteId, selectRoute, viewMode, setViewMode } = useMetroStore();
  const t = dictionaries[language];

  return (
    <div className="mq-worldbar" role="tablist" aria-label={t.worldSelectorTitle}>
      <button
        type="button"
        role="tab"
        aria-selected={selectedRouteId === null}
        className={`mq-worldbar__chip${selectedRouteId === null ? ' mq-worldbar__chip--active' : ''}`}
        onClick={() => selectRoute(null)}
      >
        {t.allRoutes}
      </button>
      {ROUTES.map((route) => (
        <button
          type="button"
          role="tab"
          key={route.id}
          aria-selected={selectedRouteId === route.id}
          className={`mq-worldbar__chip${selectedRouteId === route.id ? ' mq-worldbar__chip--active' : ''}`}
          onClick={() => selectRoute(selectedRouteId === route.id ? null : route.id)}
        >
          <span className="mq-worldbar__num" style={{ background: route.color }} aria-hidden="true">
            {route.worldId}
          </span>
          {language === 'zh' ? route.nameZh : route.shortName}
        </button>
      ))}
      <div className="mq-worldbar__viewtoggle" role="group" aria-label={`${t.mapView} / ${t.stripView}`}>
        <button
          type="button"
          aria-pressed={viewMode === 'map'}
          className={`mq-worldbar__chip${viewMode === 'map' ? ' mq-worldbar__chip--active' : ''}`}
          onClick={() => setViewMode('map')}
        >
          {t.mapView}
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'strip'}
          className={`mq-worldbar__chip${viewMode === 'strip' ? ' mq-worldbar__chip--active' : ''}`}
          onClick={() => setViewMode('strip')}
        >
          {t.stripView}
        </button>
      </div>
    </div>
  );
}
