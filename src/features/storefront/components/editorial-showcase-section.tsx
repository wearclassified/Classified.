"use client";

import { useEffect, useRef } from "react";
import "./streetwear-showcase.css";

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
    name: string;
    title: string;
    meta: string;
    caption: string;
    description: string;
    extra: string;
  }
> = {
  hoodie: {
    name: "Signature Hoodie",
    title: "SIGNATURE HOODIE",
    meta: "White · Oversized fit",
    caption: "Oversized pullover",
    description:
      "A relaxed hood, generous sleeves and kangaroo pocket. Finished with the Classified. chest print.",
    extra: "WHITE · Relaxed pullover silhouette · Front kangaroo pocket",
  },
  black: {
    name: "Genesis T-shirt",
    title: "GENESIS T-SHIRT",
    meta: "230–240 GSM · Sample target",
    caption: "Boxy drop shoulder",
    description:
      "A structured boxy silhouette with dropped shoulders and a clean Classified. chest print.",
    extra: "BLACK · Boxy drop shoulder · Target fabric: 100% combed compact cotton single jersey",
  },
  cargo: {
    name: "Utility Cargo",
    title: "UTILITY CARGO PANTS",
    meta: "Stone beige · Wide leg",
    caption: "Wide-leg utility",
    description:
      "Relaxed wide-leg utility silhouette, oversized cargo pockets and an easy, structured drape.",
    extra: "STONE BEIGE · Relaxed wide leg · Multi-pocket utility design",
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const stage = root.querySelector<HTMLElement>(".cg-stage");
    const word = root.querySelector<HTMLElement>(".cg-word-back");
    const detail = root.querySelector<HTMLElement>(".cg-detail");
    const destination = root.querySelector<HTMLElement>(".cg-destination");
    const back = root.querySelector<HTMLButtonElement>(".cg-back");
    const view = root.querySelector<HTMLButtonElement>(".cg-view");
    const extra = root.querySelector<HTMLElement>(".cg-extra");
    const nameEl = root.querySelector<HTMLElement>(".cg-caption-name");
    const captionMeta = root.querySelector<HTMLElement>(".cg-caption-meta");
    const productTitle = root.querySelector<HTMLElement>(".cg-product-title");
    const meta = root.querySelector<HTMLElement>(".cg-product-meta");
    const description = root.querySelector<HTMLElement>(".cg-product-description");
    const media = root.querySelector<HTMLElement>(".cg-card-media");
    const modelLayer = root.querySelector<HTMLElement>(".cg-model-layer");
    const modelOver = root.querySelector<HTMLElement>(".cg-model-over");

    if (
      !stage ||
      !word ||
      !detail ||
      !destination ||
      !back ||
      !view ||
      !extra ||
      !nameEl ||
      !captionMeta ||
      !productTitle ||
      !meta ||
      !description ||
      !media ||
      !modelLayer ||
      !modelOver
    ) {
      return;
    }

    const syncTheme = () => {
      stage.dataset.theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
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
    const portraits = Object.fromEntries(
      (Object.keys(BODY_ASSETS) as ProductKey[]).map((key) => {
        const image = photoElement(key);
        const ready =
          typeof image.decode === "function"
            ? image.decode().then(() => true).catch(() => false)
            : Promise.resolve(true);
        return [key, { image, ready }];
      }),
    ) as Record<ProductKey, { image: HTMLImageElement; ready: Promise<boolean> }>;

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
      stage.classList.toggle("cg-paused", paused);
      if (paused) reset();
    };

    const resizeType = () => {
      const width = word.offsetWidth;
      if (width > 0) stage.style.setProperty("--sx", String((stage.clientWidth * 0.955) / width));
    };

    const heroHeight = () => {
      const width = stage.clientWidth;
      return Math.ceil(width <= 540 ? width / 1.72 : Math.max(width / 2.45, 280));
    };

    const detailHeight = () => Math.max(heroHeight(), Math.ceil(detail.scrollHeight));

    const setDetailHeight = () => {
      if (selected && !busy && !detail.hidden) stage.style.height = `${detailHeight()}px`;
    };

    const typeObserver = new ResizeObserver(resizeType);
    const detailObserver = new ResizeObserver(setDetailHeight);
    typeObserver.observe(stage);
    detailObserver.observe(detail);

    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (!unmounted) {
          resizeType();
          setDetailHeight();
        }
      });
    }
    resizeType();
    setMotion();

    const frame = (timestamp: number) => {
      raf = 0;
      if (paused || selected || busy || document.hidden || unmounted) {
        lastFrame = null;
        return;
      }
      const elapsed = lastFrame === null ? 16.67 : clamp(timestamp - lastFrame, 8, 50);
      lastFrame = timestamp;
      const smoothing = 1 - Math.exp(-elapsed / 92);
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

    if (
      typeof window.DeviceOrientationEvent !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches &&
      !paused
    ) {
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof api.requestPermission !== "function") {
        window.addEventListener("deviceorientation", orientation, { passive: true });
      }
    }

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

    const onScroll = () => {
      if (paused || selected || busy) return;
      const r = stage.getBoundingClientRect();
      stage.style.setProperty(
        "--scroll",
        clamp(
          (r.top + r.height / 2 - window.innerHeight / 2) / Math.max(window.innerHeight / 2, 1),
          -1,
          1,
        ).toFixed(3),
      );
    };

    stage.addEventListener("pointerdown", onPointerDown, { passive: true });
    stage.addEventListener("pointermove", pointer, { passive: true });
    stage.addEventListener("pointerleave", endPointer, { passive: true });
    stage.addEventListener("pointercancel", endPointer, { passive: true });
    stage.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onScroll, { passive: true });

    const fillProduct = (key: ProductKey) => {
      const item = PRODUCTS[key];
      nameEl.textContent = item.name;
      captionMeta.textContent = item.caption;
      productTitle.textContent = item.title;
      meta.textContent = item.meta;
      description.textContent = item.description;
      extra.replaceChildren();
      const mobileDescription = document.createElement("span");
      mobileDescription.className = "cg-extra-mobile-description";
      mobileDescription.textContent = `${item.description} `;
      const specifications = document.createElement("span");
      specifications.textContent = item.extra;
      extra.appendChild(mobileDescription);
      extra.appendChild(specifications);
      extra.hidden = true;
      view.setAttribute("aria-expanded", "false");
      view.innerHTML = 'VIEW PRODUCT <span aria-hidden="true">↗</span>';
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

    const FLIGHT = 780;
    const REVEAL = 650;

    const fly = async (
      img: HTMLImageElement,
      first: DOMRect,
      last: DOMRect,
      oldHeight: number,
      newHeight: number,
    ) => {
      img.style.transformOrigin = "0 0";
      const sx = last.width > 0 ? first.width / last.width : 1;
      const sy = last.height > 0 ? first.height / last.height : 1;
      const scale = Math.sqrt(Math.max(0.0001, sx * sy));
      const x = first.left + first.width / 2 - last.left - (last.width * scale) / 2;
      const y = first.top + first.height / 2 - last.top - (last.height * scale) / 2;
      const from = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      const to = "translate3d(0,0,0) scale(1)";
      const easing = "cubic-bezier(.24,.79,.17,1)";
      await Promise.all([
        animateEl(stage, [{ height: `${oldHeight}px` }, { height: `${newHeight}px` }], FLIGHT, easing),
        animateEl(img, [{ transform: from }, { transform: to }], FLIGHT, easing),
      ]);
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
      const photo = portraits[key].image;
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
      modelReady = await portraits[key].ready;
      if (unmounted) return;
      const first = img.getBoundingClientRect();
      const oldHeight = stage.getBoundingClientRect().height;
      selected = { button, img, key };
      fillProduct(key);
      stage.style.height = `${oldHeight}px`;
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
      const newHeight = detailHeight();
      stage.style.height = `${newHeight}px`;
      const last = img.getBoundingClientRect();
      detail.getBoundingClientRect();
      detail.classList.add("cg-show");
      await fly(img, first, last, oldHeight, newHeight);
      if (unmounted) return;
      if (modelReady) {
        media.classList.add("cg-model-revealed");
        media.setAttribute("aria-label", `${PRODUCTS[key].name} with matching Bangladeshi model pose`);
        await pause(REVEAL);
        if (unmounted) return;
      }
      busy = false;
      setDetailHeight();
      back.focus({ preventScroll: true });
    };

    const close = async () => {
      if (busy || !selected) return;
      busy = true;
      const { button, img } = selected;
      if (modelReady) {
        media.classList.remove("cg-model-revealed");
        await pause(520);
        if (unmounted) return;
      }
      const first = img.getBoundingClientRect();
      const oldHeight = stage.getBoundingClientRect().height;
      detail.classList.remove("cg-show");
      stage.classList.add("cg-returning");
      stage.classList.remove("cg-detail-active");
      reset();
      button.classList.add("cg-flight-active");
      button.appendChild(img);
      img.alt = "";
      stage.style.height = "";
      const newHeight = stage.getBoundingClientRect().height;
      button.style.top = `${button.offsetTop}px`;
      stage.style.height = `${newHeight}px`;
      const last = img.getBoundingClientRect();
      await fly(img, first, last, oldHeight, newHeight);
      if (unmounted) return;
      button.style.top = "";
      stage.style.height = "";
      button.classList.remove("cg-flight-active");
      stage.classList.remove("cg-returning");
      detail.hidden = true;
      clearBody();
      extra.hidden = true;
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
      const handler = () => {
        if (Date.now() >= suppressClickUntil) void open(b);
      };
      b.addEventListener("click", handler);
      return [b, handler] as const;
    });

    const onBackClick = () => void close();
    const onViewClick = () => {
      if (busy || !selected) return;
      extra.hidden = !extra.hidden;
      view.setAttribute("aria-expanded", String(!extra.hidden));
      view.innerHTML = extra.hidden
        ? 'VIEW PRODUCT <span aria-hidden="true">↗</span>'
        : 'HIDE DETAILS <span aria-hidden="true">↑</span>';
      setDetailHeight();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selected) {
        e.preventDefault();
        void close();
      }
    };

    back.addEventListener("click", onBackClick);
    view.addEventListener("click", onViewClick);
    root.addEventListener("keydown", onKeyDown);

    return () => {
      unmounted = true;
      themeObserver.disconnect();
      typeObserver.disconnect();
      detailObserver.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("deviceorientation", orientation);
      window.removeEventListener("orientationchange", onOrientationChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onScroll);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", pointer);
      stage.removeEventListener("pointerleave", endPointer);
      stage.removeEventListener("pointercancel", endPointer);
      stage.removeEventListener("pointerup", onPointerUp);
      garmentHandlers.forEach(([b, handler]) => b.removeEventListener("click", handler));
      back.removeEventListener("click", onBackClick);
      view.removeEventListener("click", onViewClick);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div id="classified-streetwear-gyro" ref={rootRef}>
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
            <div className="cg-detail-copy">
              <div className="cg-spotlight-label">LOOKBOOK SPOTLIGHT</div>
              <div className="cg-edition">
                THE CLASSIFIED<span>.</span>
                <br />
                ARCHIVE EDITION
              </div>
              <div className="cg-product-title" />
              <div className="cg-product-meta" />
              <p className="cg-product-description" />
              <div className="cg-extra" id="cg-extra" hidden />
              <div className="cg-detail-actions">
                <button
                  type="button"
                  className="cg-view cursor-interaction"
                  aria-expanded="false"
                  aria-controls="cg-extra"
                >
                  VIEW PRODUCT <span aria-hidden="true">↗</span>
                </button>
                <button type="button" className="cg-back cursor-interaction">
                  <span aria-hidden="true">←</span> BACK
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
