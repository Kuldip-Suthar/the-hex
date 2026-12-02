import type { Metadata } from "next";
import { Outfit, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar, Footer } from "./components/NavFooter";
import CursorGlow from "./components/CursorGlow";
import IntroCinematic from "./components/IntroCinematic";
import s from "./shared.module.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Hex Studio — Premium Digital Agency",
  description:
    "Hex Studio is a global IT agency delivering world-class Web Development, Mobile App Development, UI/UX Design, and Digital Marketing services.",
  keywords:
    "web development, mobile app, UI/UX design, digital agency, hex",
  openGraph: {
    title: "Hex Studio — Premium Digital Agency",
    description: "World-class digital solutions for ambitious brands.",
    type: "website",
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("hex-theme");
    var theme = stored === "light" || stored === "dark"
      ? stored
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
  }
  // First-visit cinematic intro (see IntroCinematic.tsx) — decided here,
  // before first paint, so the page never flashes underneath it.
  try {
    if (!localStorage.getItem("hex-intro-seen") &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.setAttribute("data-intro", "play");
      localStorage.setItem("hex-intro-seen", "1");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/Favicon.svg" />
        {/* Mask for the light/dark "wind sweep" — preloaded so the first switch animates too */}
        <link rel="preload" as="image" href="/theme-wind-mask.svg" type="image/svg+xml" />
        {/* Plain inline script (not next/script): it runs synchronously while the
            HTML is parsed, so the saved theme is applied before the first paint.
            next/script's beforeInteractive does not block paint, which caused a
            light → dark flash on reload. */}
        <script
          // Real script for the server HTML (runs before first paint); inert
          // text/plain on the client so React doesn't warn about rendering a
          // <script> — per the Next.js "Preventing flash" guide.
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body className="antialiased">
        <div className={s.root}>
          {/* Ambient background effects */}
          <div className={s.ambientBg}>
            <div className={s.meshLayer} />
            <div className={s.gridLayer} />
            <div className={s.circuitLayer} />
          </div>

          <IntroCinematic />
          <CursorGlow />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
