// ---------------------------------------------------------------------------
// METRO QUEST — Loading Screen（提示詞四十五）
// 黑色背景 + 像素列車從左向右跑 + 進度條 → WORLD READY!
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { PixelSprite } from './PixelSprite';

export function LoadingScreen() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, p + 6);
      });
    }, 90);
    return () => window.clearInterval(timer);
  }, []);

  const ready = progress >= 100;
  const blocks = Math.round((progress / 100) * 16);

  return (
    <div className="mq-loading" role="status" aria-live="polite">
      <div className="mq-loading__title">
        {ready ? 'WORLD READY!' : 'LOADING METRO WORLD...'}
      </div>
      <div className="mq-loading__train" aria-hidden="true">
        <div className="mq-loading__train-track" />
        <div className="mq-loading__train-sprite">
          <svg width="40" height="42" viewBox="-20 -21 40 42">
            <PixelSprite name="train" size={3.2} />
          </svg>
        </div>
      </div>
      <div className="mq-loading__bar">
        <div className="mq-loading__fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="mq-loading__pct">
        {String(progress).padStart(3, '0')}% · {'█'.repeat(blocks)}
        {'░'.repeat(16 - blocks)}
      </div>
    </div>
  );
}
