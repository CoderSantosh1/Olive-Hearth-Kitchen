'use client';
const live: any = {};
const OLIVE_HEARTH_FONTS = {"stylesheet":"https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@300;400;500;600;700&display=swap","classes":{"heading":"font-['DM_Serif_Display',Georgia,serif]","accent":"font-['Lora',Georgia,serif]","body":"font-['Manrope',system-ui,sans-serif]"}};
const PAGE_SECTION_ORDER = ["home","about","signature-dishes","our-kitchen","menus","chefs-table","food-gallery","contact"];
type SocialIconKey = "instagram" | "facebook" | "youtube" | "twitter";
type AboutStatItem = { id?: string; target: number; suffix?: string; line1: string; line2: string };
function getImageSrc(key: any) {
  if (typeof key !== "string" || !key) return "";
  if (/^(https?:|blob:|data:)/i.test(key) || key.startsWith("assets/")) return key;
  if (key.startsWith("/images/") || key.startsWith("/videos/")) return "assets" + key;
  return (live.images && live.images[key]) || (live.videos && live.videos[key]) || key;
}
const DEFAULT_HERO_VIDEO = "assets/videos/hero-kitchen.mp4";
function getVideoSrc(key: any) {
  if (typeof key !== "string" || !key.trim()) return mapThemeUploadAssetsInData(normalizePackMedia(DEFAULT_HERO_VIDEO));
  return getImageSrc(key.trim()) || DEFAULT_HERO_VIDEO;
}
function ensureOliveHearthTheme() {
  if (typeof document === "undefined") return;
  if (!document.getElementById("olive-hearth-fonts")) {
    const link = document.createElement("link");
    link.id = "olive-hearth-fonts";
    link.rel = "stylesheet";
    link.href = OLIVE_HEARTH_FONTS.stylesheet;
    document.head.appendChild(link);
  }
  if (document.getElementById("olive-hearth-theme")) return;
  const style = document.createElement("style");
  style.id = "olive-hearth-theme";
  style.textContent = "[data-site-theme-root]{font-family:var(--font-body,Manrope,system-ui,sans-serif);color:var(--foreground,#F7F1E3);background:var(--hero-bg,#14120C)}[data-site-theme-root] h1,[data-site-theme-root] h2,[data-site-theme-root] h3,[data-site-theme-root] h4,[data-site-theme-root] h5,[data-site-theme-root] h6{font-family:var(--font-heading,'DM Serif Display',Georgia,serif)}";
  document.head.appendChild(style);
}
import { mapThemeUploadAssetsInData } from "../../../lib/foodThemeAssets";
function normalizePackMedia(value: any): any {
  if (typeof value === "string") {
    const t = value.trim();
    if (/^assets\//i.test(t) && /\.(webp|png|jpe?g|gif|svg|avif|mp4|webm)(\?|$)/i.test(t)) return t.replace(/^assets\//i, "");
    return value;
  }
  if (Array.isArray(value)) return value.map(normalizePackMedia);
  if (value && typeof value === "object") {
    const out: any = {};
    for (const [k, v] of Object.entries(value)) out[k] = normalizePackMedia(v);
    return out;
  }
  return value;
}
function mergePackContent(incoming: any, defaults: any) {
  const base = { ...defaults };
  const srcIn = incoming && typeof incoming === "object" ? incoming : {};
  for (const [k, v] of Object.entries(srcIn)) {
    if (v == null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
      base[k] = { ...base[k], ...v };
    } else {
      base[k] = v;
    }
  }
  return mapThemeUploadAssetsInData(normalizePackMedia(base));
}
function boot(content: any, defaults: any) {
  ensureOliveHearthTheme();
  live.images = mapThemeUploadAssetsInData(normalizePackMedia({"logo": "assets/images/olive-hearth-logo.webp", "heroPoster": "assets/images/about-dish.webp"}));
  live.videos = {"heroKitchen": DEFAULT_HERO_VIDEO};
  return mergePackContent(content, defaults);
}


import { LayoutGroup, MotionConfig } from "framer-motion";

interface MotionProviderProps {
  children: React.ReactNode;
}

function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>{children}</LayoutGroup>
    </MotionConfig>
  );
}


import React from "react";
import { motion } from "framer-motion";

function HeroSection() {
  const videoSrc = getVideoSrc(live.hero.video);
  const posterSrc = (live.hero.poster && getImageSrc(live.hero.poster)) || live.images?.heroPoster || "";
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoSrc) return;
    el.muted = true;
    el.defaultMuted = true;
    try {
      el.load();
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }, [videoSrc]);

  return (
    <section
      id={live.hero.sectionId}
      aria-label={live.hero.ariaLabel}
      className="relative w-full scroll-mt-0 h-[54dvh] sm:h-[66dvh] md:h-[76dvh] lg:h-dvh min-h-[320px] sm:min-h-[420px] lg:min-h-[600px] max-h-[560px] sm:max-h-[680px] lg:max-h-[900px] pt-[54px] sm:pt-[60px] xl:pt-20 bg-[#000000] overflow-hidden flex items-center justify-center"
    >
      {/* Hero video stage */}
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[1600px] mx-auto h-full flex items-center justify-center overflow-hidden"
      >
        <motion.div
          className="w-full h-full flex items-center justify-center will-change-transform"
          animate={{
            scale: [1.08, 1.48, 1.56, 1.04, 1.46, 1.24, 1.08],
            x: ["-10%", "12%", "-14%", "8%", "-11%", "10%", "-10%"],
            y: ["4%", "-7%", "7%", "-5%", "6%", "-6%", "4%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.16, 0.34, 0.52, 0.7, 0.86, 1],
          }}
        >
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            poster={posterSrc || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            data-editor-media
            data-editor-media-type="video"
            data-editor-media-overlay="show"
            data-editor-media-src={videoSrc}
            className="w-full h-full object-contain object-center brightness-105 contrast-110 saturate-105"
          >
            <source src={videoSrc} data-editor-media data-editor-media-type="video" data-editor-media-overlay="show" data-editor-media-src={videoSrc} type={live.hero.videoType || "video/mp4"} />
          </video>
        </motion.div>
      </motion.div>

      {/* Bottom gold divider */}
      <div
        className="absolute inset-x-0 bottom-0 h-[2px] z-[2] pointer-events-none bg-gradient-to-r from-transparent via-[var(--primary-bg,#E08E36)]/85 to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}

const DEFAULTS = {
  "sectionId": "home",
  "ariaLabel": "Olive Hearth Restaurant Showcase",
  "video": "assets/videos/hero-kitchen.mp4",
  "videoType": "video/mp4"
};
export default function OliveHearthHero1({ data: incomingData, content }: { data?: any; content?: any }) {
  const data = boot(incomingData ?? content, DEFAULTS);
  live.hero = data; const view = <HeroSection />;
  return <MotionProvider>{view}</MotionProvider>;
}
(OliveHearthHero1 as any).editorFields = ["sectionId","ariaLabel","video","videoType"];
(OliveHearthHero1 as any).defaults = DEFAULTS;
