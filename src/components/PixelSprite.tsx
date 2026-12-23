// ---------------------------------------------------------------------------
// METRO QUEST — 像素圖案（原創，字元圖 → SVG path）
// 每個字元是一個像素，'.' 為透明；C 為呼叫端傳入的路線色。
// ---------------------------------------------------------------------------

const PALETTE: Record<string, string> = {
  K: '#1a0f08',
  W: '#fff8e8',
  S: '#c9b28a',
  G: '#38b000',
  L: '#a4e84c',
  D: '#1f7a00',
  B: '#b5651d',
  Y: '#ffd23f',
  A: '#7fd4ff',
};

const SPRITES = {
  tree: [
    '....KKKK....',
    '..KKGGGGKK..',
    '.KGGLLGGGGK.',
    '.KGLLGGGGGK.',
    'KGGLGGGGGGGK',
    'KGGGGGGGDGGK',
    'KGGGGGGDDGGK',
    '.KGGGGDDGGK.',
    '.KKGGGGGGKK.',
    '...KKBBKK...',
    '....KBBK....',
    '....KBBK....',
    '....KKKK....',
  ],
  palm: [
    '..KKK...KKK..',
    '.KGGGK.KGGGK.',
    'KGGLGGKGGLGGK',
    'KGKKGGGGGKKGK',
    '.K.KGGBGGK.K.',
    '..KGGKBKGGK..',
    '..KGK.KBKGK..',
    '...K..KBK.K..',
    '......KBK....',
    '.....KBK.....',
    '.....KBK.....',
    '....KBBBK....',
    '....KKKKK....',
  ],
  hill: [
    '.....KKKKKK.....',
    '...KKGGGGGGKK...',
    '..KGGLLGGGGGGK..',
    '.KGGLLGGGGGGGGK.',
    '.KGGLGGGGGGGGGK.',
    'KGGGGGGGGGGGDGGK',
    'KGGGGGGGGGGDDGGK',
    'KGGGGGGGGDDDGGGK',
    'KKKKKKKKKKKKKKKK',
  ],
  rock: [
    '...KKKK...',
    '.KKWWSSKK.',
    '.KWWSSSSK.',
    'KWSSSSSSSK',
    'KSSSSSSBSK',
    'KSSSSBBBSK',
    'KKKKKKKKKK',
  ],
  castle: [
    'KKK.KKKKK.KKK',
    'KWKKKWWWKKKWK',
    'KWWWWWWWWWWWK',
    'KWWWWWWWWWWWK',
    'KCCCCCCCCCCCK',
    'KWWKKWWWKKWWK',
    'KWWKKWWWKKWWK',
    'KWWWWKKKWWWWK',
    'KWWWKKKKKWWWK',
    'KWWWKKKKKWWWK',
    'KSSSKKKKKSSSK',
    'KKKKKKKKKKKKK',
  ],
  train: [
    '..KKKKKKKK..',
    '.KCCCCCCCCK.',
    'KCCCCCCCCCCK',
    'KCKKKKKKKKCK',
    'KCKAAKKAAKCK',
    'KCKAWKKAWKCK',
    'KCKKKKKKKKCK',
    'KWWWWWWWWWWK',
    'KCYYCCCCYYCK',
    'KCYYCCCCYYCK',
    'KCCCCCCCCCCK',
    '.KKKKKKKKKK.',
    '..KK....KK..',
  ],
} satisfies Record<string, string[]>;

export type SpriteName = keyof typeof SPRITES;

/** 同色的水平連續像素合併成一段，每種顏色一條 path */
function toPaths(rows: string[]): [string, string][] {
  const byColor = new Map<string, string>();
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/([^.])\1*/g)) {
      const w = m[0].length;
      byColor.set(m[1], `${byColor.get(m[1]) ?? ''}M${m.index} ${y}h${w}v1h-${w}z`);
    }
  });
  return [...byColor];
}

const PATHS = Object.fromEntries(
  Object.entries(SPRITES).map(([name, rows]) => [name, toPaths(rows)]),
) as Record<SpriteName, [string, string][]>;

interface PixelSpriteProps {
  name: SpriteName;
  /** 圖案中心座標 */
  x?: number;
  y?: number;
  /** 一個像素的邊長 */
  size: number;
  color?: string;
}

export function PixelSprite({ name, x = 0, y = 0, size, color = '#d82800' }: PixelSpriteProps) {
  const rows = SPRITES[name];
  const left = x - (rows[0].length * size) / 2;
  const top = y - (rows.length * size) / 2;
  return (
    <g transform={`translate(${left} ${top}) scale(${size})`} shapeRendering="crispEdges">
      {PATHS[name].map(([key, d]) => (
        <path key={key} d={d} fill={key === 'C' ? color : PALETTE[key]} />
      ))}
    </g>
  );
}
