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
function getVideoSrc(key: any) { return getImageSrc(key); }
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
import { mapThemeUploadAssetsInData } from "../../../lib/oliveHearthAssets";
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
  live.videos = {"heroKitchen": "assets/videos/hero-kitchen.mp4"};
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


import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

function SignatureDishesSection() {
  const [perView, setPerView] = useState(4);
  const [paused, setPaused] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const handleCardClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    cardKey: string
  ) => {
    e.preventDefault();
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!canHover || lastPointerTypeRef.current !== "mouse") {
      setRevealedKey((prev) => (prev === cardKey ? null : cardKey));
      return;
    }

    document
      .getElementById(live.contact.sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${live.contact.sectionId}`);
  };

  const items = live.signatures.items;

  const total = items.length;
  const canSlide = total > perView;

  const [slideIndex, setSlideIndex] = useState(() => (canSlide ? total : 0));
  const [instantReset, setInstantReset] = useState(false);

  // Sync visible cards with viewport width
  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth >= 1024) setPerView(4);
      else if (window.innerWidth >= 640) setPerView(2);
      else setPerView(1);
    };
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  useEffect(() => {
    setInstantReset(true);
    setSlideIndex(canSlide ? total : 0);
  }, [canSlide, total]);

  useEffect(() => {
    if (!instantReset) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setInstantReset(false));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [instantReset]);

  const handleNext = useCallback(() => {
    if (!canSlide) return;
    setRevealedKey(null);
    setInstantReset(false);
    setSlideIndex((prev) => {
      const maxSafe = total * 3 - perView;
      return prev < maxSafe ? prev + 1 : prev;
    });
  }, [canSlide, total, perView]);

  const handlePrev = useCallback(() => {
    if (!canSlide) return;
    setRevealedKey(null);
    setInstantReset(false);
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, [canSlide]);

  // Auto-advance carousel when idle
  useEffect(() => {
    if (paused || revealedKey !== null || !canSlide) return;
    const timer = setInterval(handleNext, live.signatures.autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, revealedKey, canSlide, handleNext]);

  const trackItems = canSlide ? [...items, ...items, ...items] : items;
  const stepPercent = 100 / perView;

  return (
    <section
      id={live.signatures.sectionId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full scroll-mt-[74px] sm:scroll-mt-[84px] xl:scroll-mt-[88px] bg-[#3B4422] border-t border-[var(--primary-bg,#E08E36)]/40 overflow-hidden"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-6 pt-8 sm:pt-10 lg:pt-12 pb-10 sm:pb-12 lg:pb-14">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center text-center mb-7 sm:mb-9"
        >
          <p className="mb-2 text-sm uppercase tracking-[0.18em] text-[var(--primary-bg,#F3C26B)] font-medium">
            {live.signatures.eyebrow}
          </p>
          <h2
            className={`${OLIVE_HEARTH_FONTS.classes.heading} text-[1.75rem] sm:text-[2.25rem] lg:text-[2.65rem] xl:text-[2.75rem] font-normal uppercase tracking-[0.1em] text-[#FFFFFF] leading-tight`}
          >
            {live.signatures.title}
          </h2>

          <div
            className="mt-3 flex flex-col items-center gap-1.5"
            aria-hidden="true"
          >
            <span className="w-20 h-[1.5px] bg-[var(--primary-bg,#F3C26B)]" />
            <span className="w-10 h-px bg-[var(--hero-bg,#14120C)]/45" />
          </div>

          {canSlide && (
            <div className="mt-6 sm:mt-0 sm:absolute sm:right-0 sm:bottom-0 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={live.signatures.controls.prevAriaLabel}
                className="w-9 h-9 flex items-center justify-center border border-[var(--primary-bg,#E08E36)]/65 bg-[var(--hero-bg,#14120C)] text-[var(--primary-bg,#F3C26B)] hover:bg-[var(--primary-bg,#E08E36)] hover:border-[var(--primary-bg,#E08E36)] hover:text-[var(--hero-bg,#14120C)] transition-all duration-300 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={live.signatures.controls.nextAriaLabel}
                className="w-9 h-9 flex items-center justify-center border border-[var(--primary-bg,#E08E36)]/65 bg-[var(--hero-bg,#14120C)] text-[var(--primary-bg,#F3C26B)] hover:bg-[var(--primary-bg,#E08E36)] hover:border-[var(--primary-bg,#E08E36)] hover:text-[var(--hero-bg,#14120C)] transition-all duration-300 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>

        {/* Infinite carousel track */}
        <div className="w-full overflow-hidden">
          <div className="-mx-2.5 lg:-mx-3">
            <motion.div
              className="flex"
              initial={false}
              animate={{ x: `-${slideIndex * stepPercent}%` }}
              transition={
                instantReset
                  ? { duration: 0 }
                  : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
              }
              onAnimationComplete={() => {
                if (!canSlide) return;
                if (slideIndex >= total * 2) {
                  setInstantReset(true);
                  setSlideIndex((prev) => prev - total);
                } else if (slideIndex < total) {
                  setInstantReset(true);
                  setSlideIndex((prev) => prev + total);
                }
              }}
            >
              {trackItems.map((piece, idx) => {
                const cardKey = `${piece.id}-${idx}`;
                const isRevealed = revealedKey === cardKey;
                return (
                  <div
                    key={cardKey}
                    className="shrink-0 w-full sm:w-1/2 lg:w-1/4 px-2.5 lg:px-3 min-w-0"
                  >
                    <article
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") {
                          setRevealedKey(cardKey);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") {
                          setRevealedKey((prev) =>
                            prev === cardKey ? null : prev
                          );
                        }
                      }}
                      onPointerDown={(e) => {
                        lastPointerTypeRef.current = e.pointerType;
                      }}
                      className="select-none"
                    >
                      <a
                        href={`#${live.contact.sectionId}`}
                        onClick={(e) => handleCardClick(e, cardKey)}
                        aria-label={`Contact us about ${piece.name}`}
                        className="w-full flex flex-col items-center cursor-pointer"
                      >
                        <div
                          className={`relative w-full aspect-[4/4.1] sm:aspect-[4/4.3] lg:aspect-[4/4.5] overflow-hidden bg-[var(--hero-bg,#14120C)] border shadow-[0_18px_42px_rgba(20,18,12,0.45)] transition-all duration-500 ${
                            isRevealed
                              ? "border-[var(--primary-bg,#F3C26B)]"
                              : "border-[var(--primary-bg,#E08E36)]/40 hover:border-[var(--primary-bg,#F3C26B)]/80"
                          }`}
                        >
                          <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                            src={getImageSrc(piece.image)}
                            alt={`${piece.name} — ${piece.subtitle}`}
                            className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out ${
                              isRevealed
                                ? "-translate-x-8 scale-105"
                                : "translate-x-0 scale-100"
                            }`}
                          />
                          <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                            src={getImageSrc(piece.hoverImage)}
                            alt={`${piece.name} ${live.signatures.hoverAltSuffix}`}
                            className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isRevealed ? "translate-x-0" : "translate-x-full"
                            }`}
                          />
                        </div>

                        <div className="mt-3 sm:mt-4 w-full text-center px-1">
                          <h3
                            className={`${OLIVE_HEARTH_FONTS.classes.accent} text-[20px] sm:text-[22px] font-medium tracking-[0.02em] transition-colors line-clamp-1 ${
                              isRevealed ? "text-[var(--primary-bg,#F3C26B)]" : "text-[#FFFFFF]"
                            }`}
                          >
                            {piece.name}
                          </h3>
                          <p className="mt-0.5 text-sm uppercase tracking-[0.08em] text-[var(--primary-bg,#F3C26B)]/90 font-normal line-clamp-1">
                            {piece.course}
                          </p>
                        </div>
                      </a>
                    </article>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

const DEFAULTS = {
  "sectionId": "signature-dishes",
  "eyebrow": "FROM OUR KITCHEN",
  "title": "SIGNATURE DISHES",
  "autoPlayMs": 2800,
  "controls": {
    "prevAriaLabel": "Previous dish",
    "nextAriaLabel": "Next dish"
  },
  "hoverAltSuffix": "served at the table",
  "items": [
    {
      "id": "wood-fired-pizza",
      "name": "Wood-Fired Margherita",
      "subtitle": "San Marzano tomato, fresh mozzarella and basil",
      "course": "Wood Oven",
      "image": "assets/images/dish-pizza.webp",
      "hoverImage": "assets/images/dish-pizza-hover.webp"
    },
    {
      "id": "saffron-tagliatelle",
      "name": "Saffron Tagliatelle",
      "subtitle": "Hand-cut ribbons with crisp pancetta",
      "course": "Fresh Pasta",
      "image": "assets/images/dish-pasta.webp",
      "hoverImage": "assets/images/dish-pasta-hover.webp"
    },
    {
      "id": "charred-salmon",
      "name": "Charred Atlantic Salmon",
      "subtitle": "Crisp skin, seasonal greens and lemon butter",
      "course": "From the Grill",
      "image": "assets/images/dish-salmon.webp",
      "hoverImage": "assets/images/dish-salmon-hover.webp"
    },
    {
      "id": "flame-grilled-steak",
      "name": "Flame-Grilled Sirloin",
      "subtitle": "Sliced to share with herb butter",
      "course": "From the Grill",
      "image": "assets/images/dish-steak.webp",
      "hoverImage": "assets/images/dish-steak-hover.webp"
    },
    {
      "id": "wild-mushroom-risotto",
      "name": "Wild Mushroom Risotto",
      "subtitle": "Creamy arborio rice, parmesan and thyme",
      "course": "Chef Special",
      "image": "assets/images/dish-risotto.webp",
      "hoverImage": "assets/images/dish-risotto-hover.webp"
    },
    {
      "id": "garden-burrata",
      "name": "Garden Burrata",
      "subtitle": "Creamy burrata, heirloom tomatoes and basil oil",
      "course": "Starters",
      "image": "assets/images/dish-burrata.webp",
      "hoverImage": "assets/images/dish-burrata-hover.webp"
    },
    {
      "id": "dark-chocolate-torte",
      "name": "Dark Chocolate Torte",
      "subtitle": "Warm centre, sea salt and berries",
      "course": "Desserts",
      "image": "assets/images/dish-chocolate.webp",
      "hoverImage": "assets/images/dish-chocolate-hover.webp"
    }
  ]
};
export default function OliveHearthSignatures1({ data: incomingData, content }: { data?: any; content?: any }) {
  const data = boot(incomingData ?? content, DEFAULTS);
  live.signatures = data; if (!live.contact) live.contact = { sectionId: "contact" }; const view = <SignatureDishesSection />;
  return <MotionProvider>{view}</MotionProvider>;
}
(OliveHearthSignatures1 as any).editorFields = ["sectionId","eyebrow","title","autoPlayMs","controls","hoverAltSuffix","items"];
(OliveHearthSignatures1 as any).defaults = DEFAULTS;
