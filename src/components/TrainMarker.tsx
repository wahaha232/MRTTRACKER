// ---------------------------------------------------------------------------
// METRO QUEST — Pixel Train（提示詞十）
// 正面像素列車，車身為路線色；車身永遠保持直立，行進方向由旁邊的箭頭表示。
// ---------------------------------------------------------------------------
import { PixelSprite } from './PixelSprite';

interface TrainMarkerProps {
  color: string;
  heading: string;
  selected: boolean;
  delayed: boolean;
  trainId: string;
  onClick: () => void;
}

export function TrainMarker({ color, heading, selected, delayed, trainId, onClick }: TrainMarkerProps) {
  return (
    <g
      className={`mq-train${selected ? ' mq-train--selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Train ${trainId}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <circle r="20" fill="transparent" />
      {selected ? <circle className="mq-train__ring" r="24" /> : null}
      <path
        d="M16 -7 L25 0 L16 7 Z"
        fill="#fff8e8"
        stroke="#1a0f08"
        strokeWidth="2.5"
        transform={`rotate(${HEADING_ROTATION[heading] ?? 0})`}
      />
      <PixelSprite name="train" size={2.1} color={color} />
      {delayed ? (
        <g className="mq-train__alert">
          <rect x="7" y="-24" width="13" height="16" fill="#ffd23f" stroke="#1a0f08" strokeWidth="2" />
          <path d="M12 -21h3v6h-3z M12 -13h3v2.5h-3z" fill="#1a0f08" />
        </g>
      ) : null}
    </g>
  );
}

/** heading → 箭頭旋轉角度（面東為 0 度） */
const HEADING_ROTATION: Record<string, number> = {
  E: 0,
  NE: -45,
  N: -90,
  NW: -135,
  W: 180,
  SW: 135,
  S: 90,
  SE: 45,
};
