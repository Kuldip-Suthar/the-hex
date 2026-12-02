import { memo } from "react";
import {
  W, H, ROAD, XS, YS, AVENUE, DISTRICTS, RIVER_PATH, BRIDGES, LAKE_PATH,
  houses, forest, riverX, type DistrictDef, type Tree, type House,
} from "./cityLayout";
import c from "./DriveCity.module.css";

/**
 * The static, game-style top-down city (everything except the player's car).
 * Colours come from CSS classes so the same scene renders as a sunny day in
 * light mode and a lamp-lit night in dark mode.
 */

const nearRoad = (p: { x: number; y: number }, pad = 30) =>
  XS.some((x) => Math.abs(p.x - x) < ROAD / 2 + pad) ||
  YS.some((y) => Math.abs(p.y - y) < ROAD / 2 + pad);

const inRiver = (p: { x: number; y: number }, pad = 62) => Math.abs(p.x - riverX(p.y)) < pad;
const inLake = (p: { x: number; y: number }) => p.x > 1440 && p.y > 620;

const OUTER_FOREST: Tree[] = [
  ...forest(3, { x: 0, y: 0, w: W, h: 120 }, 60, (p) => nearRoad(p, 14) || inRiver(p, 50)),
  ...forest(5, { x: 0, y: 120, w: 125, h: 780 }, 34, (p) => nearRoad(p, 14)),
  ...forest(7, { x: 1475, y: 120, w: 125, h: 500 }, 26, (p) => nearRoad(p, 14)),
  ...forest(9, { x: 0, y: 778, w: 1440, h: 122 }, 56, (p) => nearRoad(p, 14) || inRiver(p, 50)),
];

const PARK_TREES: Tree[] = [
  ...forest(13, { x: 520, y: 170, w: 285, h: 262 }, 26, (p) => inRiver(p) || nearRoad(p, 10) || Math.hypot(p.x - 553, p.y - 400) < 44),
  ...forest(17, { x: 520, y: 470, w: 285, h: 262 }, 26, (p) => inRiver(p) || nearRoad(p, 10)),
];

const SCENE = DISTRICTS.map((d, i) => ({ d, ...houses(d, 101 + i * 37) }));

const LAMPS = [
  ...YS.flatMap((y) => Array.from({ length: 16 }, (_, i) => ({ x: 60 + i * 100, y: y - ROAD / 2 - 8 }))),
  ...XS.flatMap((x) => Array.from({ length: 8 }, (_, i) => ({ x: x + ROAD / 2 + 8, y: 70 + i * 110 }))),
].filter((p) => !inRiver(p, 70) && !inLake(p));

function TreeShape({ t }: { t: Tree }) {
  return (
    <g>
      <circle cx={t.x + 3} cy={t.y + 4} r={t.r} className={c.treeShadow} />
      <circle cx={t.x} cy={t.y} r={t.r} className={c.tree} />
      <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.45} className={c.treeHi} />
    </g>
  );
}

function HouseShape({ h }: { h: House }) {
  return (
    <g>
      <rect x={h.x + 3} y={h.y + 4} width={h.w} height={h.h} rx="2" className={c.houseShadow} />
      <rect x={h.x} y={h.y} width={h.w} height={h.h} rx="2" style={{ fill: h.roof }} className={c.roof} />
      {/* two-pitch roof: the far half is shaded, with a ridge line */}
      {h.vertical ? (
        <>
          <rect x={h.x + h.w / 2} y={h.y} width={h.w / 2} height={h.h} className={c.roofShade} />
          <line x1={h.x + h.w / 2} y1={h.y + 2} x2={h.x + h.w / 2} y2={h.y + h.h - 2} className={c.ridge} />
        </>
      ) : (
        <>
          <rect x={h.x} y={h.y + h.h / 2} width={h.w} height={h.h / 2} className={c.roofShade} />
          <line x1={h.x + 2} y1={h.y + h.h / 2} x2={h.x + h.w - 2} y2={h.y + h.h / 2} className={c.ridge} />
        </>
      )}
      <rect x={h.x + h.w - 9} y={h.y + 3} width="5" height="5" className={c.chimney} />
      <circle cx={h.x + h.w / 2} cy={h.y + h.h + 3} r="2.2" className={c.porch} />
      {h.pool && <rect x={h.x - 2} y={h.y + h.h + 6} width="14" height="9" rx="3" className={c.pool} />}
    </g>
  );
}

function Landmark({ d }: { d: DistrictDef }) {
  const { x, y } = d.plaza;
  switch (d.landmark) {
    case "tower":
      return (
        <g>
          <rect x={x - 26} y={y - 26} width="52" height="52" rx="8" className={c.lmBase} />
          <rect x={x - 18} y={y - 18} width="36" height="36" rx="6" className={c.lmTop} />
          <circle cx={x} cy={y} r="10" className={c.lmAccent} />
          <circle cx={x} cy={y} r="3" className={c.lmBeacon} />
        </g>
      );
    case "gallery":
      return (
        <g>
          <polygon points={`${x},${y - 30} ${x + 30},${y} ${x},${y + 30} ${x - 30},${y}`} className={c.lmBase} />
          <polygon points={`${x},${y - 18} ${x + 18},${y} ${x},${y + 18} ${x - 18},${y}`} className={c.lmGlass} />
          <circle cx={x - 8} cy={y - 4} r="4" fill="#ff4d6d" />
          <circle cx={x + 6} cy={y + 6} r="4" fill="#8b5cf6" />
          <circle cx={x + 6} cy={y - 8} r="3" fill="#ffd166" />
        </g>
      );
    case "skyscraper":
      return (
        <g>
          <rect x={x - 24} y={y - 30} width="48" height="60" rx="5" className={c.lmBase} />
          <rect x={x - 16} y={y - 22} width="32" height="44" rx="3" className={c.lmGlass} />
          <polyline points={`${x - 12},${y + 12} ${x - 4},${y + 2} ${x + 3},${y + 7} ${x + 12},${y - 10}`} className={c.lmChart} />
          <circle cx={x} cy={y - 26} r="3" className={c.lmBeacon} />
        </g>
      );
    case "garage":
      return (
        <g>
          <rect x={x - 32} y={y - 22} width="64" height="44" rx="6" className={c.lmBase} />
          {[-20, -6, 8].map((o) => <rect key={o} x={x + o} y={y - 16} width="12" height="32" rx="2" className={c.lmTop} />)}
          <rect x={x - 30} y={y + 24} width="60" height="5" rx="2" className={c.lmAccent} />
        </g>
      );
    case "warehouse":
      return (
        <g>
          <rect x={x - 34} y={y - 20} width="68" height="40" rx="4" className={c.lmBase} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={x - 30 + i * 12} y1={y - 18} x2={x - 30 + i * 12} y2={y + 18} className={c.ridge} />
          ))}
          {[["#e76f51", -30], ["#8ab6d6", -12], ["#e9c46a", 6]].map(([col, o]) => (
            <rect key={String(o)} x={x + Number(o)} y={y + 24} width="16" height="8" rx="1.5" style={{ fill: String(col) }} />
          ))}
        </g>
      );
    case "marina":
      return (
        <g>
          <circle cx={x} cy={y} r="28" className={c.lmBase} />
          <circle cx={x} cy={y} r="18" className={c.lmGlass} />
          <path d={`M${x - 9} ${y + 4} L${x + 9} ${y + 4} L${x + 5} ${y + 10} L${x - 5} ${y + 10} Z M${x} ${y - 12} L${x} ${y + 4} L${x + 8} ${y + 2} Z`} className={c.lmTop} />
        </g>
      );
  }
}

const CityScene = memo(function CityScene() {
  return (
    <g>
      <defs>
        <pattern id="dc-zebra" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="5" height="8" className={c.zebra} />
        </pattern>
        <radialGradient id="dc-lamp">
          <stop offset="0" stopColor="#ffd58a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ground */}
      <rect width={W} height={H} className={c.grass} />

      {/* outer forests */}
      {OUTER_FOREST.map((t, i) => <TreeShape key={`of${i}`} t={t} />)}

      {/* river + banks + ripples */}
      <path d={RIVER_PATH} className={c.bank} />
      <path d={RIVER_PATH} className={c.water} />
      <path d={RIVER_PATH} className={c.ripple}>
        <animate attributeName="stroke-dashoffset" from="0" to="-120" dur="6s" repeatCount="indefinite" />
      </path>

      {/* lake + marina */}
      <path d={LAKE_PATH} className={c.lakeShore} />
      <path d={LAKE_PATH} className={c.lake} />
      {[680, 720, 760].map((y) => <rect key={y} x="1446" y={y} width="44" height="5" rx="2" className={c.dock} />)}
      {[
        { x: 1520, y: 700, d: 7 },
        { x: 1560, y: 770, d: 9 },
        { x: 1510, y: 840, d: 8 },
      ].map((b, i) => (
        <g key={i}>
          <ellipse cx={b.x} cy={b.y} rx="13" ry="6" className={c.boat} />
          <rect x={b.x - 4} y={b.y - 2} width="7" height="4" rx="1" className={c.boatCabin} />
          <animateTransform attributeName="transform" type="translate" values="0 0; 6 2; 0 0" dur={`${b.d}s`} repeatCount="indefinite" />
        </g>
      ))}

      {/* riverside parks */}
      {PARK_TREES.map((t, i) => <TreeShape key={`pt${i}`} t={t} />)}

      {/* districts: houses, gardens, plazas, landmarks */}
      {SCENE.map(({ d, houses: hs, trees }) => (
        <g key={d.key}>
          <rect x={d.block.x} y={d.block.y} width={d.block.w} height={d.block.h} rx="14" className={c.blockGround} />
          {trees.map((t, i) => <TreeShape key={`t${i}`} t={t} />)}
          {hs.map((h, i) => <HouseShape key={`h${i}`} h={h} />)}
          <circle cx={d.plaza.x} cy={d.plaza.y} r="54" className={c.plaza} />
          <circle cx={d.plaza.x} cy={d.plaza.y} r="54" className={c.plazaRing} data-district={d.key} />
          <Landmark d={d} />
        </g>
      ))}

      {/* HQ */}
      <g transform="translate(556 398)">
        <polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" className={c.hq} />
        <text y="4" textAnchor="middle" className={c.hqText}>HQ</text>
      </g>

      {/* bridges (under the road surface) */}
      {BRIDGES.map((b) => (
        <g key={b.y}>
          <rect x={b.x} y={b.y - ROAD / 2 - 9} width={b.w} height={ROAD + 18} rx="3" className={c.bridge} />
          <line x1={b.x} y1={b.y - ROAD / 2 - 6} x2={b.x + b.w} y2={b.y - ROAD / 2 - 6} className={c.rail} />
          <line x1={b.x} y1={b.y + ROAD / 2 + 6} x2={b.x + b.w} y2={b.y + ROAD / 2 + 6} className={c.rail} />
        </g>
      ))}

      {/* roads: sidewalk, asphalt, lane markings */}
      <g className={c.sidewalk}>
        {YS.map((y) => <line key={`sy${y}`} x1="-20" y1={y} x2={W + 20} y2={y} />)}
        {XS.map((x) => <line key={`sx${x}`} x1={x} y1={YS[0]} x2={x} y2={YS[YS.length - 1]} />)}
      </g>
      <g className={c.road}>
        {YS.map((y) => <line key={`ry${y}`} x1="-20" y1={y} x2={W + 20} y2={y} />)}
        {XS.map((x) => <line key={`rx${x}`} x1={x} y1={YS[0]} x2={x} y2={YS[YS.length - 1]} />)}
      </g>
      <g className={c.access}>
        {DISTRICTS.map((d) => <line key={d.key} x1={d.access.x} y1={AVENUE} x2={d.plaza.x} y2={d.plaza.y} />)}
      </g>
      <g className={c.lane}>
        {YS.map((y) => <line key={`ly${y}`} x1="-20" y1={y} x2={W + 20} y2={y} />)}
        {XS.map((x) => <line key={`lx${x}`} x1={x} y1={YS[0]} x2={x} y2={YS[YS.length - 1]} />)}
      </g>

      {/* crosswalks at junctions */}
      {XS.flatMap((x) =>
        YS.map((y) => (
          <g key={`cw${x}-${y}`}>
            {y > YS[0] && <rect x={x - ROAD / 2} y={y - ROAD / 2 - 12} width={ROAD} height="9" fill="url(#dc-zebra)" />}
            {y < YS[YS.length - 1] && <rect x={x - ROAD / 2} y={y + ROAD / 2 + 3} width={ROAD} height="9" fill="url(#dc-zebra)" />}
          </g>
        ))
      )}

      {/* street lamps (glow at night) */}
      {LAMPS.map((l, i) => (
        <g key={`l${i}`}>
          <circle cx={l.x} cy={l.y} r="18" fill="url(#dc-lamp)" className={c.lampGlow} />
          <circle cx={l.x} cy={l.y} r="2.4" className={c.lamp} />
        </g>
      ))}

      {/* NPC traffic */}
      {[
        { d: `M-30 ${YS[0] - 8} H${W + 30}`, dur: 16, col: "#e76f51" },
        { d: `M${W + 30} ${AVENUE + 8} H-30`, dur: 13, col: "#8ab6d6" },
        { d: `M-30 ${YS[2] - 8} H${W + 30}`, dur: 18, col: "#e9c46a" },
        { d: `M${XS[3] + 8} ${YS[2]} V${YS[0]}`, dur: 9, col: "#9b8ec9" },
        { d: `M${XS[0] - 8} ${YS[0]} V${YS[2]}`, dur: 10, col: "#7fb7a4" },
      ].map((car, i) => (
        <g key={`npc${i}`}>
          <rect x="-9" y="-5" width="18" height="10" rx="3" style={{ fill: car.col }} className={c.npc} />
          <rect x="1" y="-4" width="5" height="8" rx="1.5" className={c.npcGlass} />
          <animateMotion dur={`${car.dur}s`} repeatCount="indefinite" rotate="auto" path={car.d} begin={`${-i * 2.3}s`} />
        </g>
      ))}
    </g>
  );
});

export default CityScene;
