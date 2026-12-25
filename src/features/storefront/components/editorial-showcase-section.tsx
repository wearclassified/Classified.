"use client";

import { useEffect, useRef, useState } from "react";
import { Sofia_Sans_Extra_Condensed } from "next/font/google";
import Link from "next/link";
import { homeProducts } from "../data/home-catalog";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { StoreIcon } from "./store-icon";
import "./streetwear-showcase.css";

const streetwearDisplay = Sofia_Sans_Extra_Condensed({
  subsets: ["latin"],
  weight: "900",
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-streetwear-display",
});

const BODY_ASSETS = {
  hoodie: "/streetwear/signature-hoodie-model.webp",
  black: "/streetwear/genesis-tee-model.webp",
  cargo: "/streetwear/utility-cargo-model.webp",
} as const;

type ProductKey = keyof typeof BODY_ASSETS;

const FITS: Record<
  ProductKey,
  {
    box: { left: number; top: number; width: number; height: number };
    photo: { top: number; height: number };
  }
> = {
  hoodie: {
    box: { left: 21.4, top: 31.4, width: 68.0, height: 38.25 },
    photo: { top: 0, height: 100 },
  },
  black: {
    box: { left: 8.5067, top: 28.08, width: 87.4667, height: 59.952 },
    photo: { top: 0, height: 100 },
  },
  cargo: {
    box: { left: 29.4659, top: 38.3287, width: 36.8324, height: 56.0773 },
    photo: { top: 0, height: 100 },
  },
};

const PRODUCTS: Record<
  ProductKey,
  {
    productId: string;
    href: string;
    name: string;
    title: string;
    meta: string;
    caption: string;
    description: string;
    extendedDescription: string;
    extra: string;
    color: string;
    fitLabel: string;
    editionNote: string;
  }
> = {
  hoodie: {
    productId: "signature-hoodie",
    href: "/product/signature-hoodie/",
    name: "Signature Hoodie",
    title: "SIGNATURE HOODIE",
    meta: "460 GSM Fleece",
    caption: "Oversized pullover",
    description:
      "A relaxed hood, generous sleeves and kangaroo pocket. Finished with the Classified. chest print.",
    extendedDescription:
      "Cut from custom-knit 460 GSM combed French terry fleece with a dry, substantial hand feel, double-layered hood, and ribbed side panels for effortless drape. Finished with our woven damask label at the neck and side hem, crafted in Dhaka, Bangladesh.",
    extra: "WHITE · Relaxed pullover silhouette · Front kangaroo pocket",
    color: "White",
    fitLabel: "Relaxed Fit",
    editionNote: "Sizes S–XL · Limited batch",
  },
  black: {
    productId: "core-oversized-tee",
    href: "/product/core-oversized-tee/",
    name: "Genesis T-shirt",
    title: "GENESIS T-SHIRT",
    meta: "280 GSM Cotton",
    caption: "Boxy drop shoulder",
    description:
      "A structured boxy silhouette with dropped shoulders and a clean Classified. chest print.",
    extendedDescription:
      "Cut from ultra-dense 280 GSM pre-shrunk compact combed cotton jersey with elongated sleeves and a thick 1.25\" ribbed collar engineered to hold its shape wear after wear. Finished with our woven damask side-seam badge, milled and crafted in Dhaka, Bangladesh.",
    extra: "BLACK · Boxy drop shoulder · Target fabric: 100% combed compact cotton single jersey",
    color: "Black",
    fitLabel: "Boxy Drop",
    editionNote: "Sizes S–XL · Limited batch",
  },
  cargo: {
    productId: "utility-cargo-pant",
    href: "/product/utility-cargo-pant/",
    name: "Utility Cargo",
    title: "UTILITY CARGO PANTS",
    meta: "Drop 01 · Soon",
    caption: "Wide-leg utility",
    description:
      "Relaxed wide-leg utility silhouette, oversized cargo pockets and an easy, structured drape.",
    extendedDescription:
      "Constructed from durable 320 GSM cotton twill with articulated knee pleats, six functional pockets including dual 3D accordion cargos, and matte black snap hardware. Complete with an elasticated drawcord waist and adjustable bungee ankle toggles for a custom taper.",
    extra: "STONE BEIGE · Relaxed wide leg · Multi-pocket utility design",
    color: "Stone Beige",
    fitLabel: "Wide-Leg",
    editionNote: "Drop 01 · Small batch",
  },
};

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * Exact integrated STREETWEAR. interactive showcase with floating garments,
 * scroll/pointer/touch/gyroscope parallax, shared-element garment-to-card flight,
 * gradual model reveal, and reverse BACK transition.
 */
export function EditorialShowcaseSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const currency = useCurrency();
  const [activeKey, setActiveKey] = useState<ProductKey | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const stage = root.querySelector<HTMLElement>(".cg-stage");
    const fit = root.querySelector<HTMLElement>(".cg-fit");
    const word = root.querySelector<HTMLElement>(".cg-word-back");
    const detail = root.querySelector<HTMLElement>(".cg-detail");
    const destination = root.querySelector<HTMLElement>(".cg-destination");
    const back = root.querySelector<HTMLButtonElement>(".cg-back");
    const nameEl = root.querySelector<HTMLElement>(".cg-caption-name");
    const captionMeta = root.querySelector<HTMLElement>(".cg-caption-meta");
    const media = root.querySelector<HTMLElement>(".cg-card-media");
    const modelLayer = root.querySelector<HTMLElement>(".cg-model-layer");
    const modelOver = root.querySelector<HTMLElement>(".cg-model-over");

    if (
      !stage ||
      !fit ||
      !word ||
      !detail ||
      !destination ||
      !back ||
      !nameEl ||
      !captionMeta ||
      !media ||
      !modelLayer ||
      !modelOver
    ) {
      return;
    }

    const syncTheme = () => {
      const nextTheme = document.documentElement.classList.contains("dark") ? "dark" : "light";
      if (stage.dataset.theme !== nextTheme) stage.dataset.theme = nextTheme;
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paused = false;
    let modelReady = false;
    let selected: { button: HTMLButtonElement; img: HTMLImageElement; key: ProductKey } | null = null;
    let busy = false;
    let raf = 0;
    let tiltActive = false;
    let neutral: { beta: number; gamma: number; angle: number } | null = null;
    let outputX = 0;
    let outputY = 0;
    let targetX = 0;
    let targetY = 0;
    let lastFrame: number | null = null;
    let touchStart: { x: number; y: number } | null = null;
    let suppressClickUntil = 0;
    let unmounted = false;

    const pause = (ms: number) =>
      reduce.matches ? Promise.resolve() : new Promise<void>((resolve) => setTimeout(resolve, ms));

    const photoElement = (key: ProductKey) => {
      const img = document.createElement("img");
      img.className = "cg-lux-photo";
      img.alt = "";
      img.draggable = false;
      img.src = BODY_ASSETS[key];
      return img;
    };

    const garments = Array.from(root.querySelectorAll<HTMLButtonElement>("button[data-product]"));
    const portraits = new Map<ProductKey, { image: HTMLImageElement; ready: Promise<boolean> }>();

    const ensurePortrait = (key: ProductKey) => {
      const cached = portraits.get(key);
      if (cached) return cached;
      const image = photoElement(key);
      const ready =
        typeof image.decode === "function"
          ? image.decode().then(() => true).catch(() => false)
          : Promise.resolve(true);
      const entry = { image, ready };
      portraits.set(key, entry);
      return entry;
    };

    const crop = garments.find((b) => b.dataset.product === "cargo")?.querySelector("img");
    if (crop) crop.style.backgroundImage = `url("${BODY_ASSETS.cargo}")`;

    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

    const reset = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = null;
      outputX = 0;
      outputY = 0;
      targetX = 0;
      targetY = 0;
      neutral = null;
      stage.style.setProperty("--px", "0");
      stage.style.setProperty("--py", "0");
      stage.style.setProperty("--scroll", "0");
    };

    const setMotion = () => {
      if (stage.classList.contains("cg-paused") !== paused) {
        stage.classList.toggle("cg-paused", paused);
      }
      if (paused) reset();
    };

    let stageWidth = 0;
    let wordWidth = 0;
    let typeScaleDirty = false;
    let hasMeasuredRoot = false;
    let measureObserving = false;
    let rootPageTop = 0;
    let rootHeight = 0;
    let cachedVh = 1;
    let scrollRaf = 0;
    let scrollLastTime = 0;
    let scrollNeedsRead = false;
    let scrollInitialSync = true;
    let revealDirty = false;
    let curFromBottom = 1;
    let curFromTop = 1;
    let curOffset = 0;
    let tgtFromBottom = 1;
    let tgtFromTop = 1;
    let tgtOffset = 0;

    let scheduleTick = () => {};

    // Read root bounds and viewport height strictly from IntersectionObserver entries
    // (computed after browser layout), avoiding any forced reflow inside rAF.
    const measureObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || unmounted) return;
        measureObserving = false;
        measureObserver.unobserve(root);
        const scrollY = window.scrollY || 0;
        rootPageTop = entry.boundingClientRect.top + scrollY;
        rootHeight = entry.boundingClientRect.height;
        if (entry.rootBounds && entry.rootBounds.height > 0) {
          cachedVh = entry.rootBounds.height;
        }
        hasMeasuredRoot = true;
        scrollNeedsRead = true;
        scheduleTick();
      },
      { threshold: 0 },
    );

    const requestRootMeasure = () => {
      if (measureObserving || unmounted) return;
      measureObserving = true;
      measureObserver.observe(root);
    };

    const typeObserver = new ResizeObserver((entries) => {
      let needsTick = false;
      for (const entry of entries) {
        const inlineSize = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
        if (entry.target === stage) {
          if (inlineSize !== stageWidth) {
            stageWidth = inlineSize;
            typeScaleDirty = true;
            needsTick = true;
          }
          requestRootMeasure();
        } else if (entry.target === word) {
          if (inlineSize !== wordWidth) {
            wordWidth = inlineSize;
            typeScaleDirty = true;
            needsTick = true;
          }
        } else if (entry.target === root.parentElement) {
          requestRootMeasure();
        }
      }
      if (needsTick) scheduleTick();
    });
    typeObserver.observe(stage);
    typeObserver.observe(word);
    if (root.parentElement) typeObserver.observe(root.parentElement);

    setMotion();

    const frame = (timestamp: number) => {
      raf = 0;
      if (paused || selected || busy || document.hidden || unmounted) {
        lastFrame = null;
        return;
      }
      const elapsed = lastFrame === null ? 16.67 : clamp(timestamp - lastFrame, 8, 50);
      lastFrame = timestamp;
      const smoothing = 1 - Math.exp(-elapsed / 65);
      outputX += (targetX - outputX) * smoothing;
      outputY += (targetY - outputY) * smoothing;
      if (Math.abs(targetX - outputX) < 0.002) outputX = targetX;
      if (Math.abs(targetY - outputY) < 0.002) outputY = targetY;
      stage.style.setProperty("--px", outputX.toFixed(4));
      stage.style.setProperty("--py", outputY.toFixed(4));
      if (outputX !== targetX || outputY !== targetY) {
        raf = requestAnimationFrame(frame);
      } else {
        lastFrame = null;
      }
    };

    const steer = (x: number, y: number) => {
      if (paused || busy || selected || document.hidden) return;
      targetX = clamp(x, -1, 1);
      targetY = clamp(y, -1, 1);
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const angleDelta = (now: number, initial: number) => ((now - initial + 540) % 360) - 180;

    const orientation = (e: DeviceOrientationEvent) => {
      if (!Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
      if (paused || busy || selected || document.hidden) {
        neutral = null;
        return;
      }
      const screenAngle =
        Number(
          window.screen?.orientation?.angle ??
            (window as Window & { orientation?: number }).orientation ??
            0,
        ) || 0;
      const beta = e.beta as number;
      const gamma = e.gamma as number;
      if (!neutral || neutral.angle !== screenAngle) {
        neutral = { beta, gamma, angle: screenAngle };
        steer(0, 0);
        return;
      }
      const pitch = angleDelta(beta, neutral.beta);
      const roll = angleDelta(gamma, neutral.gamma);
      const radians = (screenAngle * Math.PI) / 180;
      const x = roll * Math.cos(radians) + pitch * Math.sin(radians);
      const y = pitch * Math.cos(radians) - roll * Math.sin(radians);
      if (!tiltActive && Math.abs(x) < 0.7 && Math.abs(y) < 0.7) {
        return;
      }
      if (!tiltActive) {
        tiltActive = true;
        stage.dataset.tilt = "active";
      }
      const deadzone = (v: number) =>
        Math.abs(v) < 0.7 ? 0 : Math.sign(v) * Math.max(0, Math.abs(v) - 0.7);
      steer(deadzone(x) / 20, deadzone(y) / 20);
    };

    let orientationAttached = false;
    let permissionRequested = false;

    const attachOrientation = () => {
      if (orientationAttached || unmounted) return;
      orientationAttached = true;
      window.addEventListener("deviceorientation", orientation, { passive: true });
    };

    if (
      typeof window.DeviceOrientationEvent !== "undefined" &&
      !paused
    ) {
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof api.requestPermission !== "function") {
        attachOrientation();
      }
    }

    const requestGyroOnGesture = async () => {
      if (orientationAttached || permissionRequested || paused || unmounted) return;
      if (typeof window.DeviceOrientationEvent === "undefined") return;
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof api.requestPermission !== "function") {
        attachOrientation();
        return;
      }
      permissionRequested = true;
      try {
        const result = await api.requestPermission();
        if (result === "granted" && !unmounted) {
          attachOrientation();
        }
      } catch {
        // Fallback touch-drag parallax remains active
      }
    };

    const pointer = (e: PointerEvent) => {
      if (paused || busy || selected) return;
      if (tiltActive && e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      if ((e.pointerType === "touch" || e.pointerType === "pen") && touchStart) {
        const dx = e.clientX - touchStart.x;
        const dy = e.clientY - touchStart.y;
        if (Math.hypot(dx, dy) > 9) suppressClickUntil = Date.now() + 400;
        steer(dx / Math.max(25, r.width * 0.32), dy / Math.max(25, r.height * 0.38));
        return;
      }
      if (e.pointerType === "touch") return;
      steer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        touchStart = { x: e.clientX, y: e.clientY };
      } else {
        pointer(e);
      }
    };

    const onGyroGesture = () => {
      void requestGyroOnGesture();
    };

    const endPointer = () => {
      touchStart = null;
      if (!tiltActive && !selected && !busy) steer(0, 0);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") endPointer();
    };

    const onOrientationChange = () => {
      neutral = null;
      steer(0, 0);
    };

    const onVisibilityChange = () => {
      if (document.hidden) reset();
    };

    const easeInOutSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
    const staggerProgress = (v: number, start: number, end: number) =>
      easeInOutSine(clamp((v - start) / Math.max(0.001, end - start), 0, 1));

    const readViewportVisibility = () => {
      const scrollY = window.scrollY || 0;
      const rTop = rootPageTop - scrollY;
      const rBottom = rTop + rootHeight;
      const vh = cachedVh;
      const center = rTop + rootHeight / 2;
      return {
        fromBottom: clamp((1.05 - rTop / vh) / 0.45, 0, 1),
        fromTop: clamp((rBottom / vh + 0.05) / 0.45, 0, 1),
        offset: clamp((center - vh / 2) / Math.max(vh * 0.65, 1), -1, 1),
      };
    };

    const resetScrollParallax = () => {
      const vars: Record<string, string> = {
        "--cg-word-y": "0px",
        "--cg-word-scale": "1",
        "--cg-word-op": "1",
        "--cg-mark-y": "0px",
        "--cg-mark-op": "1",
        "--cg-bottom-y": "0px",
        "--cg-bottom-op": "1",
        "--cg-ground-y": "0px",
        "--cg-ground-op": "0.65",
        "--cg-hoodie-y": "0px",
        "--cg-hoodie-scale": "1",
        "--cg-hoodie-op": "1",
        "--cg-black-y": "0px",
        "--cg-black-scale": "1",
        "--cg-black-op": "1",
        "--cg-cargo-y": "0px",
        "--cg-cargo-scale": "1",
        "--cg-cargo-op": "1",
        "--cg-detail-y": "0px",
        "--cg-detail-scale": "1",
        "--cg-detail-op": "1",
      };
      for (const [k, v] of Object.entries(vars)) stage.style.setProperty(k, v);
      fit.style.opacity = "1";
      fit.style.transform = "none";
    };

    const applyRevealFrame = (fromBottom: number, fromTop: number, offset: number) => {
      if (reduce.matches) {
        resetScrollParallax();
        return;
      }
      const visibility = Math.min(fromBottom, fromTop);
      const direction = fromBottom <= fromTop ? 1 : -1;
      const baseEase = easeInOutSine(visibility);

      // Keep outer wrapper clean and stable; drive depth & staggered reveal on inner layers
      fit.style.opacity = "1";
      fit.style.transform = "none";

      // Background/foreground STREETWEAR. typography (deepest, slowest layer)
      const wordV = staggerProgress(visibility, 0.0, 0.72);
      const wordY = offset * 14 + direction * (1 - wordV) * 16;
      const wordScale = 0.965 + 0.035 * wordV;
      stage.style.setProperty("--cg-word-y", `${wordY.toFixed(2)}px`);
      stage.style.setProperty("--cg-word-scale", wordScale.toFixed(4));
      stage.style.setProperty("--cg-word-op", wordV.toFixed(3));

      // Editorial wordmark & manifesto (subtle mid-depth)
      const markV = staggerProgress(visibility, 0.08, 0.78);
      const markY = offset * 18 + direction * (1 - markV) * 14;
      stage.style.setProperty("--cg-mark-y", `${markY.toFixed(2)}px`);
      stage.style.setProperty("--cg-mark-op", markV.toFixed(3));

      const bottomV = staggerProgress(visibility, 0.14, 0.86);
      const bottomY = offset * 10 + direction * (1 - bottomV) * 12;
      stage.style.setProperty("--cg-bottom-y", `${bottomY.toFixed(2)}px`);
      stage.style.setProperty("--cg-bottom-op", bottomV.toFixed(3));

      // Ground shadow
      const groundV = staggerProgress(visibility, 0.10, 0.80);
      stage.style.setProperty("--cg-ground-y", `${(offset * 8).toFixed(2)}px`);
      stage.style.setProperty("--cg-ground-op", (0.65 * groundV).toFixed(3));

      // Staggered garment cards with distinct foreground parallax speeds & subtle scale
      const hoodieV = staggerProgress(visibility, 0.06, 0.76);
      const hoodieY = offset * 26 + direction * (1 - hoodieV) * 24;
      const hoodieScale = 0.94 + 0.06 * hoodieV;
      stage.style.setProperty("--cg-hoodie-y", `${hoodieY.toFixed(2)}px`);
      stage.style.setProperty("--cg-hoodie-scale", hoodieScale.toFixed(4));
      stage.style.setProperty("--cg-hoodie-op", hoodieV.toFixed(3));

      const blackV = staggerProgress(visibility, 0.14, 0.86);
      const blackY = offset * 36 + direction * (1 - blackV) * 28;
      const blackScale = 0.93 + 0.07 * blackV;
      stage.style.setProperty("--cg-black-y", `${blackY.toFixed(2)}px`);
      stage.style.setProperty("--cg-black-scale", blackScale.toFixed(4));
      stage.style.setProperty("--cg-black-op", blackV.toFixed(3));

      const cargoV = staggerProgress(visibility, 0.22, 0.96);
      const cargoY = offset * 22 + direction * (1 - cargoV) * 20;
      const cargoScale = 0.94 + 0.06 * cargoV;
      stage.style.setProperty("--cg-cargo-y", `${cargoY.toFixed(2)}px`);
      stage.style.setProperty("--cg-cargo-scale", cargoScale.toFixed(4));
      stage.style.setProperty("--cg-cargo-op", cargoV.toFixed(3));

      // Spotlight detail view (if active while scrolling)
      const detailY = offset * 16 + direction * (1 - baseEase) * 20;
      const detailScale = 0.97 + 0.03 * baseEase;
      stage.style.setProperty("--cg-detail-y", `${detailY.toFixed(2)}px`);
      stage.style.setProperty("--cg-detail-scale", detailScale.toFixed(4));
      stage.style.setProperty("--cg-detail-op", baseEase.toFixed(3));
    };

    const tickScrollReveal = (now: number) => {
      scrollRaf = 0;
      if (unmounted) return;

      let sampledOffset: number | null = null;
      if (scrollNeedsRead && hasMeasuredRoot) {
        scrollNeedsRead = false;
        const next = readViewportVisibility();
        tgtFromBottom = next.fromBottom;
        tgtFromTop = next.fromTop;
        tgtOffset = next.offset;
        sampledOffset = next.offset;
        revealDirty = true;
        if (scrollInitialSync) {
          scrollInitialSync = false;
          curFromBottom = next.fromBottom;
          curFromTop = next.fromTop;
          curOffset = next.offset;
        }
      }

      if (typeScaleDirty) {
        typeScaleDirty = false;
        if (wordWidth > 0 && stageWidth > 0) {
          stage.style.setProperty("--sx", String((stageWidth * 0.93) / wordWidth));
        }
      }

      if (!revealDirty) return;

      if (reduce.matches) {
        applyRevealFrame(1, 1, 0);
        revealDirty = false;
        scrollLastTime = 0;
        if (sampledOffset !== null && !paused && !selected && !busy) {
          stage.style.setProperty("--scroll", sampledOffset.toFixed(3));
        }
        return;
      }

      const dt = scrollLastTime ? Math.min(0.05, Math.max(0.001, (now - scrollLastTime) / 1000)) : 0.016;
      scrollLastTime = now;
      const alpha = 1 - Math.exp(-12 * dt);
      curFromBottom += (tgtFromBottom - curFromBottom) * alpha;
      curFromTop += (tgtFromTop - curFromTop) * alpha;
      curOffset += (tgtOffset - curOffset) * alpha;
      const settled =
        Math.abs(tgtFromBottom - curFromBottom) <= 0.001 &&
        Math.abs(tgtFromTop - curFromTop) <= 0.001 &&
        Math.abs(tgtOffset - curOffset) <= 0.001;
      if (settled) {
        curFromBottom = tgtFromBottom;
        curFromTop = tgtFromTop;
        curOffset = tgtOffset;
        scrollLastTime = 0;
        revealDirty = false;
      }
      applyRevealFrame(curFromBottom, curFromTop, curOffset);
      if (sampledOffset !== null && !paused && !selected && !busy) {
        stage.style.setProperty("--scroll", sampledOffset.toFixed(3));
      }
      if (!settled) {
        scrollRaf = requestAnimationFrame(tickScrollReveal);
      }
    };

    scheduleTick = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(tickScrollReveal);
      }
    };

    const scheduleScrollRead = () => {
      scrollNeedsRead = true;
      scheduleTick();
    };

    const onScroll = () => {
      scheduleScrollRead();
    };

    const onResize = () => {
      requestRootMeasure();
    };

    requestRootMeasure();

    stage.addEventListener("pointerdown", onPointerDown, { passive: true });
    stage.addEventListener("pointermove", pointer, { passive: true });
    stage.addEventListener("pointerleave", endPointer, { passive: true });
    stage.addEventListener("pointercancel", endPointer, { passive: true });
    stage.addEventListener("pointerup", onPointerUp, { passive: true });
    stage.addEventListener("touchend", onGyroGesture, { passive: true });
    stage.addEventListener("click", onGyroGesture, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const fillProduct = (key: ProductKey) => {
      const item = PRODUCTS[key];
      nameEl.textContent = item.name;
      captionMeta.textContent = item.caption;
      setActiveKey(key);
    };

    const animateEl = (
      el: HTMLElement,
      frames: Keyframe[],
      duration: number,
      easing = "cubic-bezier(.24,.75,.18,1)",
    ) => {
      if (reduce.matches || !el.animate || duration <= 0) return Promise.resolve();
      let animation: Animation;
      try {
        animation = el.animate(frames, { duration, easing, fill: "both" });
      } catch {
        return Promise.resolve();
      }
      return animation.finished.catch(() => {}).then(() => {
        animation.cancel();
      });
    };

    const FLIGHT = 460;
    const REVEAL = 360;

    const fly = async (
      img: HTMLImageElement,
      first: DOMRect,
      last: DOMRect,
    ) => {
      img.style.transformOrigin = "0 0";
      const sx = last.width > 0 ? first.width / last.width : 1;
      const sy = last.height > 0 ? first.height / last.height : 1;
      const scale = Math.sqrt(Math.max(0.0001, sx * sy));
      const x = first.left + first.width / 2 - last.left - (last.width * scale) / 2;
      const y = first.top + first.height / 2 - last.top - (last.height * scale) / 2;
      const from = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      const to = "translate3d(0,0,0) scale(1)";
      const easing = "cubic-bezier(.22,1,.36,1)";
      await animateEl(img, [{ transform: from }, { transform: to }], FLIGHT, easing);
      img.style.transformOrigin = "";
    };

    const positionDestination = (key: ProductKey) => {
      const box = FITS[key].box;
      Object.assign(destination.style, {
        left: `${box.left}%`,
        top: `${box.top}%`,
        width: `${box.width}%`,
        height: `${box.height}%`,
        right: "auto",
        bottom: "auto",
        padding: "0",
      });
    };

    const createBody = (key: ProductKey) => {
      media.dataset.model = key;
      media.style.aspectRatio = "3 / 4";
      positionDestination(key);
      modelLayer.replaceChildren();
      modelOver.replaceChildren();
      const photo = ensurePortrait(key).image;
      modelLayer.appendChild(photo);
      const fit = FITS[key].photo;
      photo.style.top = `${fit.top}%`;
      photo.style.height = `${fit.height}%`;
    };

    const clearBody = () => {
      media.classList.remove("cg-model-revealed");
      delete media.dataset.model;
      media.style.aspectRatio = "";
      modelLayer.replaceChildren();
      modelOver.replaceChildren();
      for (const k of ["left", "top", "width", "height", "right", "bottom", "padding"] as const) {
        destination.style[k] = "";
      }
      media.removeAttribute("aria-label");
      modelReady = false;
    };

    const open = async (button: HTMLButtonElement) => {
      if (busy || selected) return;
      const img = button.querySelector("img");
      const key = button.dataset.product as ProductKey | undefined;
      if (!img || !key || !PRODUCTS[key]) return;
      busy = true;
      modelReady = await ensurePortrait(key).ready;
      if (unmounted) return;
      const first = img.getBoundingClientRect();
      selected = { button, img, key };
      fillProduct(key);
      detail.hidden = false;
      detail.setAttribute("aria-label", `${PRODUCTS[key].name} product spotlight`);
      garments.forEach((b) => {
        b.disabled = true;
        b.setAttribute("aria-expanded", String(b === button));
      });
      stage.classList.add("cg-detail-active");
      if (modelReady) createBody(key);
      destination.appendChild(img);
      img.alt = PRODUCTS[key].name;
      const last = img.getBoundingClientRect();
      detail.getBoundingClientRect();
      detail.classList.add("cg-show");
      await fly(img, first, last);
      if (unmounted) return;
      if (modelReady) {
        media.classList.add("cg-model-revealed");
        media.setAttribute("aria-label", `${PRODUCTS[key].name} with matching Bangladeshi model pose`);
        await pause(REVEAL);
        if (unmounted) return;
      }
      busy = false;
      back.focus({ preventScroll: true });
    };

    const close = async () => {
      if (busy || !selected) return;
      busy = true;
      const { button, img } = selected;
      if (modelReady) {
        media.classList.remove("cg-model-revealed");
        await pause(260);
        if (unmounted) return;
      }
      const first = img.getBoundingClientRect();
      detail.classList.remove("cg-show");
      stage.classList.add("cg-returning");
      stage.classList.remove("cg-detail-active");
      reset();
      button.classList.add("cg-flight-active");
      button.appendChild(img);
      img.alt = "";
      button.style.top = `${button.offsetTop}px`;
      const last = img.getBoundingClientRect();
      await fly(img, first, last);
      if (unmounted) return;
      button.style.top = "";
      button.classList.remove("cg-flight-active");
      stage.classList.remove("cg-returning");
      detail.hidden = true;
      clearBody();
      setActiveKey(null);
      garments.forEach((b) => {
        b.disabled = false;
        b.setAttribute("aria-expanded", "false");
      });
      selected = null;
      busy = false;
      neutral = null;
      button.focus({ preventScroll: true });
    };

    const garmentHandlers = garments.map((b) => {
      const key = b.dataset.product as ProductKey | undefined;
      const preload = () => {
        if (key && BODY_ASSETS[key]) void ensurePortrait(key);
      };
      const handler = () => {
        if (Date.now() >= suppressClickUntil) void open(b);
      };
      b.addEventListener("pointerenter", preload, { passive: true });
      b.addEventListener("focus", preload, { passive: true });
      b.addEventListener("touchstart", preload, { passive: true });
      b.addEventListener("click", handler);
      return [b, handler, preload] as const;
    });

    const onBackClick = () => void close();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selected) {
        e.preventDefault();
        void close();
      }
    };

    back.addEventListener("click", onBackClick);
    root.addEventListener("keydown", onKeyDown);

    return () => {
      unmounted = true;
      themeObserver.disconnect();
      typeObserver.disconnect();
      measureObserver.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("deviceorientation", orientation);
      window.removeEventListener("orientationchange", onOrientationChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", pointer);
      stage.removeEventListener("pointerleave", endPointer);
      stage.removeEventListener("pointercancel", endPointer);
      stage.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("touchend", onGyroGesture);
      stage.removeEventListener("click", onGyroGesture);
      garmentHandlers.forEach(([b, handler, preload]) => {
        b.removeEventListener("pointerenter", preload);
        b.removeEventListener("focus", preload);
        b.removeEventListener("touchstart", preload);
        b.removeEventListener("click", handler);
      });
      back.removeEventListener("click", onBackClick);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const activeProduct = activeKey ? PRODUCTS[activeKey] : null;
  const activeStoreProduct = activeProduct
    ? homeProducts.find((item) => item.id === activeProduct.productId) ?? null
    : null;

  return (
    <div
      id="classified-streetwear-gyro"
      ref={rootRef}
      className={`${streetwearDisplay.variable} pb-6 pt-0 sm:pb-8 lg:pb-8`}
    >
      <div className="cg-fit">
        <section
          className="cg-stage"
          data-theme="dark"
          aria-label="Classified three garment animated showcase"
        >
          <h2 className="cg-a11y">Classified. Streetwear</h2>
          <div className="cg-ground" aria-hidden="true" />
          <div className="cg-word cg-word-back" aria-hidden="true">
            STR<span className="cg-through">E</span>ETWE<span className="cg-through">A</span>R.
          </div>
          <button
            type="button"
            className="cg-garment cg-hoodie cursor-interaction"
            data-product="hoodie"
            aria-label="View Signature Hoodie"
            aria-controls="cg-detail"
            aria-expanded="false"
          >
            <img
              className="cg-float"
              src="/streetwear/signature-hoodie-white.webp"
              srcSet="/streetwear/signature-hoodie-white-360.webp 360w, /streetwear/signature-hoodie-white.webp 800w"
              sizes="(max-width: 540px) 33vw, 29vw"
              width={800}
              height={600}
              decoding="async"
              draggable={false}
              alt=""
            />
          </button>
          <button
            type="button"
            className="cg-garment cg-black cursor-interaction"
            data-product="black"
            aria-label="View Genesis T-shirt"
            aria-controls="cg-detail"
            aria-expanded="false"
          >
            <img
              className="cg-float"
              src="/streetwear/genesis-black-tee.webp"
              srcSet="/streetwear/genesis-black-tee-360.webp 360w, /streetwear/genesis-black-tee.webp 800w"
              sizes="(max-width: 540px) 36vw, 31vw"
              width={800}
              height={731}
              decoding="async"
              draggable={false}
              alt=""
            />
          </button>
          <button
            type="button"
            className="cg-garment cg-cargo cursor-interaction"
            data-product="cargo"
            aria-label="View Utility Cargo Pants"
            aria-controls="cg-detail"
            aria-expanded="false"
          >
            <img
              className="cg-float cg-cargo-window"
              src={TRANSPARENT_PIXEL}
              decoding="async"
              draggable={false}
              alt=""
            />
          </button>
          <div className="cg-word cg-word-front" aria-hidden="true">
            STR<span className="cg-through">E</span>ETWE<span className="cg-through">A</span>R.
          </div>
          <div className="cg-wordmark">CLASSIFIED.</div>
          <div className="cg-bottom">
            <span className="cg-manifesto">NOT FOR EVERYONE.</span>
          </div>
          <div className="cg-detail" id="cg-detail" hidden>
            <div className="cg-product-card">
              <div className="cg-card-media">
                <div className="cg-model-layer" aria-hidden="true" />
                <div className="cg-destination" />
                <div className="cg-model-over" aria-hidden="true" />
              </div>
              <div className="cg-card-caption">
                <strong className="cg-caption-name" />
                <span className="cg-caption-meta" />
              </div>
            </div>
            <div className="cg-detail-copy flex w-full min-w-0 flex-col items-start justify-between self-stretch font-sans text-left sm:justify-center sm:self-center">
              <div className="w-full">
                <p className="mb-1.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93] sm:mb-2 sm:text-[10px] sm:tracking-[0.22em] lg:text-[11px] lg:tracking-[0.24em]">
                  Lookbook Spotlight
                </p>
                <p className="flex flex-wrap items-baseline gap-x-1.5 text-[clamp(16px,4.6vw,22px)] font-extrabold uppercase leading-[1.04] tracking-[-0.025em] text-zinc-950 dark:text-white sm:gap-x-2 sm:text-2xl lg:text-4xl lg:leading-[1.04] xl:text-[2.6rem]">
                  <span className="inline-flex items-baseline gap-x-1 whitespace-nowrap sm:gap-x-2">
                    <span>The</span>
                    <span>
                      Classified<span className="text-[#027559] dark:text-[#03bf93]">.</span>
                    </span>
                  </span>
                  <span className="inline-block whitespace-nowrap">Archive Edition</span>
                </p>
              </div>

              <div aria-hidden="true" className="h-px w-full bg-zinc-200 dark:bg-[#222222] sm:my-4 lg:my-5" />

              <div className="w-full">
                <h3 className="text-[clamp(13.5px,3.8vw,16.5px)] font-bold uppercase leading-tight tracking-[0.04em] text-zinc-950 dark:text-white sm:text-lg lg:text-2xl xl:text-[1.75rem]">
                  {activeProduct?.title ?? activeStoreProduct?.name ?? ""}
                </h3>
                <p className="mt-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.14em] text-zinc-500 dark:text-[#8f8f8f] sm:text-[10px] lg:mt-1.5 lg:text-xs lg:tracking-[0.16em]">
                  {activeProduct?.meta ?? ""}
                </p>

                {activeStoreProduct ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-3.5 sm:gap-2.5 lg:mt-5 lg:gap-3">
                    {activeStoreProduct.comingSoon || typeof activeStoreProduct.price !== "number" ? (
                      <span className="rounded-full border border-[#03bf93]/35 bg-[#03bf93]/10 px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase leading-none tracking-[0.14em] text-[#027559] dark:border-[#03bf93]/30 dark:text-[#03bf93] sm:px-3 sm:text-[10px] lg:px-3.5 lg:py-1.5 lg:text-[11px]">
                        Coming Soon
                      </span>
                    ) : (
                      <>
                        <span className="text-[14.5px] font-semibold tracking-[-0.01em] text-zinc-950 tabular-nums dark:text-white sm:text-lg lg:text-2xl">
                          {formatCurrencyPrice(activeStoreProduct.price, currency)}
                        </span>
                        {typeof activeStoreProduct.originalPrice === "number" ? (
                          <span className="text-[11px] font-normal text-zinc-400 line-through tabular-nums dark:text-[#666666] sm:text-xs lg:text-base">
                            {formatCurrencyPrice(activeStoreProduct.originalPrice, currency)}
                          </span>
                        ) : null}
                        {typeof activeStoreProduct.originalPrice === "number" &&
                        activeStoreProduct.originalPrice > activeStoreProduct.price ? (
                          <span className="rounded-full border border-[#03bf93]/35 bg-[#03bf93]/10 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase leading-none tracking-[0.12em] text-[#027559] dark:border-[#03bf93]/30 dark:text-[#03bf93] sm:text-[9px]">
                            {Math.round(
                              ((activeStoreProduct.originalPrice - activeStoreProduct.price) /
                                activeStoreProduct.originalPrice) *
                                100,
                            )}
                            % OFF
                          </span>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}

                {activeProduct?.description ? (
                  <p className="mt-2.5 max-w-md text-[11px] leading-[1.48] text-zinc-600 dark:text-[#a8a8a8] sm:mt-3.5 sm:text-sm sm:leading-relaxed lg:mt-4 lg:max-w-lg lg:text-[15.5px] lg:leading-[1.6]">
                    {activeProduct.description}
                    {activeProduct.extendedDescription ? (
                      <span className="hidden sm:inline"> {activeProduct.extendedDescription}</span>
                    ) : null}
                  </p>
                ) : null}

                {activeProduct ? (
                  <dl className="mt-2.5 grid w-full grid-cols-2 gap-x-3 border-t border-zinc-200 pt-2 dark:border-[#222222] sm:mt-4 sm:max-w-md sm:grid-cols-3 sm:gap-x-4 sm:pt-3 lg:mt-5 lg:max-w-lg lg:pt-4">
                    <div className="min-w-0">
                      <dt className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-zinc-400 dark:text-[#6e6e6e] sm:text-[9px]">
                        Color
                      </dt>
                      <dd className="mt-0.5 truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-zinc-800 dark:text-[#d4d4d4] sm:text-[11px]">
                        {activeProduct.color}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-zinc-400 dark:text-[#6e6e6e] sm:text-[9px]">
                        Fit
                      </dt>
                      <dd className="mt-0.5 truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-zinc-800 dark:text-[#d4d4d4] sm:text-[11px]">
                        {activeProduct.fitLabel}
                      </dd>
                    </div>
                    <div className="hidden min-w-0 sm:block">
                      <dt className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-zinc-400 dark:text-[#6e6e6e] sm:text-[9px]">
                        Release
                      </dt>
                      <dd className="mt-0.5 truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-zinc-800 dark:text-[#d4d4d4] sm:text-[11px]">
                        {activeProduct.editionNote}
                      </dd>
                    </div>
                  </dl>
                ) : null}

                {activeProduct ? (
                  <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-zinc-400 dark:text-[#737373] sm:hidden">
                    {activeProduct.editionNote}
                  </p>
                ) : null}
              </div>

              <div className="cg-detail-actions flex w-full items-center gap-2 sm:mt-5 sm:w-auto sm:flex-nowrap sm:gap-2.5 lg:mt-7 lg:gap-3">
                <Link
                  href={activeProduct?.href ?? "/shop/"}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#03bf93] px-3 text-[9.5px] font-semibold uppercase leading-none tracking-[0.14em] text-[#051410] transition-colors hover:bg-[#05d3a3] sm:h-10 sm:flex-none sm:gap-2 sm:px-5 sm:text-[10.5px] sm:tracking-[0.16em] lg:h-11 lg:px-6 lg:text-xs"
                >
                  <span>View Product</span>
                  <StoreIcon name="arrow-right" size={12} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </Link>

                <button
                  type="button"
                  className="cg-back cursor-interaction inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-300 bg-transparent px-3 text-[9.5px] font-semibold uppercase leading-none tracking-[0.14em] text-zinc-800 transition-colors hover:border-[#03bf93] hover:text-zinc-950 dark:border-[#2e2e2e] dark:text-[#d4d4d4] dark:hover:border-[#03bf93] dark:hover:text-white sm:h-10 sm:gap-2 sm:px-4 sm:text-[10.5px] sm:tracking-[0.16em] lg:h-11 lg:px-5 lg:text-xs"
                >
                  <StoreIcon name="arrow-right" size={12} className="h-3 w-3 rotate-180 sm:h-3.5 sm:w-3.5" />
                  <span>Back</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
