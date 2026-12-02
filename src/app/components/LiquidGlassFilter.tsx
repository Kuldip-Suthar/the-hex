import { GLASS_OPTICS } from "./liquidGlass";

// Red/green/blue are displaced by slightly different amounts so the rim gets
// the faint rainbow fringe real glass has.
const GLASS_CHANNELS = [
  { dispersion: 1, matrix: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { dispersion: 0.975, matrix: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { dispersion: 0.95, matrix: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
];

type Props = {
  id: string;
  /** Displacement map from buildGlassMap. */
  href: string;
  width: number;
  height: number;
};

// SVG filter used as `backdrop-filter: url(#id)` (Chromium only) to refract the
// backdrop through a glass lens. Render inside an <svg>.
export default function LiquidGlassFilter({ id, href, width, height }: Props) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      {/* Neutral grey = "no shift", so an undecoded map can never displace anything */}
      <feFlood floodColor="rgb(128,128,128)" result="neutral" />
      <feImage href={href} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="img" />
      <feComposite in="img" in2="neutral" operator="over" result="map" />
      {GLASS_CHANNELS.flatMap((channel, i) => [
        <feDisplacementMap
          key={`d${i}`}
          in="SourceGraphic"
          in2="map"
          scale={GLASS_OPTICS.scale * channel.dispersion}
          xChannelSelector="R"
          yChannelSelector="G"
          result={`d${i}`}
        />,
        <feColorMatrix key={`c${i}`} in={`d${i}`} type="matrix" values={channel.matrix} result={`c${i}`} />,
      ])}
      <feBlend in="c0" in2="c1" mode="screen" result="c01" />
      <feBlend in="c01" in2="c2" mode="screen" />
    </filter>
  );
}
