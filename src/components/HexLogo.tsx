"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

/**
 * HEX Agency wordmark, redrawn as vector from public/images/logo.jpeg.
 * The white parts (H, X, "AGENCY") use currentColor so the mark works in
 * both light and dark themes; the E's three bars keep the brand gradients.
 */

export const HEX_VIEWBOX = "418 590 764 410";
const WORDMARK_ONLY_VIEWBOX = "418 590 764 324";

export const HEX_PATHS = {
  h: "M423 597H502V717H622V597H702V909H622V776H502V909H423Z",
  eTop: "M727 597H838L886 667H727Z",
  eMid: "M727 718H863V788H727Z",
  eBot: "M727 838H882L835 909H727Z",
  xMain: "M868 909L1095 597H1177L965 909Z",
  xCross: "M850 597H948L1177 909H1095Z",
};

/** Gradient + mask defs. Ids are namespaced so several logos can share a page. */
export function HexDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-t`} x1="727" y1="667" x2="886" y2="597" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#d9a3d6" />
        <stop offset="0.45" stopColor="#7d63f0" />
        <stop offset="1" stopColor="#2b8ff0" />
      </linearGradient>
      <linearGradient id={`${id}-m`} x1="727" y1="753" x2="863" y2="753" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#9a55ee" />
        <stop offset="0.45" stopColor="#ee7fa6" />
        <stop offset="1" stopColor="#f4a39c" />
      </linearGradient>
      <linearGradient id={`${id}-b`} x1="727" y1="873" x2="882" y2="873" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#a41ff0" />
        <stop offset="0.4" stopColor="#ff1ccc" />
        <stop offset="1" stopColor="#ff4aa8" />
      </linearGradient>
      {/* Cuts the gap where the "\" stroke passes behind the "/" stroke */}
      <mask id={`${id}-x`} maskUnits="userSpaceOnUse" x="418" y="590" width="764" height="330">
        <rect x="418" y="590" width="764" height="330" fill="#fff" />
        <path d={HEX_PATHS.xMain} transform="translate(26 0)" fill="#000" />
      </mask>
    </defs>
  );
}

export function HexAgencyLine() {
  return (
    <g>
      <rect x="423" y="966" width="185" height="8" fill="currentColor" />
      <rect x="992" y="966" width="185" height="8" fill="currentColor" />
      <text
        x="800"
        y="988"
        textAnchor="middle"
        fill="currentColor"
        fontSize="48"
        fontWeight="500"
        letterSpacing="17"
        style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
      >
        AGENCY
      </text>
    </g>
  );
}

type Props = {
  height: number;
  /** Show the "— AGENCY —" line under the wordmark. */
  agency?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export default function HexLogo({ height, agency = true, className, style }: Props) {
  const id = useId().replace(/:/g, "");
  const viewBox = agency ? HEX_VIEWBOX : WORDMARK_ONLY_VIEWBOX;
  const [, , w, h] = viewBox.split(" ").map(Number);

  return (
    <svg
      viewBox={viewBox}
      height={height}
      width={(height * w) / h}
      role="img"
      aria-label="HEX Agency"
      className={className}
      style={{ color: "var(--p2-text, var(--text-primary))", display: "block", ...style }}
    >
      <HexDefs id={id} />
      <path d={HEX_PATHS.h} fill="currentColor" />
      <path d={HEX_PATHS.eTop} fill={`url(#${id}-t)`} />
      <path d={HEX_PATHS.eMid} fill={`url(#${id}-m)`} />
      <path d={HEX_PATHS.eBot} fill={`url(#${id}-b)`} />
      <path d={HEX_PATHS.xCross} fill="currentColor" mask={`url(#${id}-x)`} />
      <path d={HEX_PATHS.xMain} fill="currentColor" />
      {agency && <HexAgencyLine />}
    </svg>
  );
}
