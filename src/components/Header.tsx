// ---------------------------------------------------------------------------
// METRO QUEST — Top HUD（提示詞四：現在時間 / 日期 / LIVE indicator / 語系切換）
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { useMetroStore } from '../store/MetroStore';
import { dictionaries } from '../i18n/translations';
import { formatClock, formatDate } from '../utils/time';
import { unlockAudio } from '../utils/sound';
import type { Language } from '../types';

export function Header() {
  const {
    language,
    setLanguage,
    soundOn,
    toggleSound,
    liveError,
    crtOn,
    setCrtOn,
  } = useMetroStore();
  const t = dictionaries[language];
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const switchLanguage = (l: Language) => {
    unlockAudio();
    setLanguage(l);
  };

  const [isFullscreen, setIsFullscreen] = useState(() => !!document.fullscreenElement);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    unlockAudio();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  return (
    <header className="mq-header">
      <div className="mq-header__brand">
        <h1 className="mq-header__title">METRO QUEST</h1>
        <p className="mq-header__subtitle">{t.subtitle}</p>
      </div>

      <div className="mq-header__right">
        <div
          className={`mq-live${liveError ? ' mq-live--offline' : ''}`}
          role="status"
          aria-label={liveError ? t.offline : t.live}
        >
          <span className="mq-live__dot" aria-hidden="true" />
          <span>{liveError ? t.offline : t.live}</span>
        </div>

        <div className="mq-clock">
          <span className="mq-clock__time">{formatClock(now)}</span>
          <span className="mq-clock__date">{formatDate(now)}</span>
          <span className="mq-clock__tz">{t.timezoneLabel}</span>
        </div>

        <button
          type="button"
          className="pixel-btn"
          onClick={() => switchLanguage(language === 'zh' ? 'en' : 'zh')}
          aria-label="Switch language"
        >
          {language === 'zh' ? 'EN' : '繁中'}
        </button>

        <button
          type="button"
          className="pixel-btn"
          onClick={() => {
            unlockAudio();
            toggleSound();
          }}
          aria-pressed={soundOn}
          aria-label={soundOn ? t.soundOn : t.soundOff}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>

        <button
          type="button"
          className="pixel-btn"
          onClick={() => setCrtOn(!crtOn)}
          aria-pressed={crtOn}
          aria-label={t.crtToggle}
          title={t.crtToggle}
        >
          🖥
        </button>

        <button
          type="button"
          className="pixel-btn"
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? t.fullscreenOn : t.fullscreenOff}
        >
          ⛶
        </button>
      </div>
    </header>
  );
}
