
import { gsap } from "gsap";

import {
  cacheStickerAlpha,
  getStickerAt,
} from "./sticker-hit-test";

import {
  registerSticker,
  peelSticker,
  moveStickerPointer,
  releaseSticker,
} from "./sticker-animations";

export function initStickers() {
	const mainElement = document.querySelector<HTMLElement>("main");
	if (!mainElement) return;

	const main: HTMLElement = mainElement;


  const stickers = Array.from(
    main.querySelectorAll<HTMLImageElement>(".sticker")
  );

  // ---------------------------------------
  // GLOW SETTINGS
  // ---------------------------------------

  const HOVER_GLOW = 0.5;
  const RIPPLE_PEAK = 0.65;
  const RAINBOW_DURATION = 3.2;
  const IDLE_DELAY = 3.2;

  const STARTUP_DELAY = 3.2;
  const RIPPLE_STAGGER = 0.12;
  const RIPPLE_HUE_SHIFT = 35;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // ---------------------------------------
  // INTERACTION STATE
  // ---------------------------------------

  let activeSticker: HTMLImageElement | null = null;
  let activePointerId: number | null = null;

  let touchSticker: HTMLImageElement | null = null;
  let activeTouchId: number | null = null;

  let hoveredSticker: HTMLImageElement | null = null;

  const ripplingStickers = new WeakSet<HTMLImageElement>();

  const rainbowTweens = new WeakMap<
    HTMLImageElement,
    gsap.core.Tween
  >();

  const rippleTimelines = new WeakMap<
    HTMLImageElement,
    gsap.core.Timeline
  >();

  let pulseNumber = 0;
  let lastActivity = performance.now();

  // ---------------------------------------
  // REGISTER STICKERS
  // ---------------------------------------

  stickers.forEach((img, index) => {
    registerSticker(img);

    if (img.complete) {
      cacheStickerAlpha(img);
    } else {
      img.addEventListener(
        "load",
        () => cacheStickerAlpha(img),
        { once: true }
      );
    }

    img.style.pointerEvents = "none";
    img.draggable = false;

    gsap.set(img, {
      "--ripple-glow": 0,
      "--ripple-hue": index * 72,
    });
  });

  // ---------------------------------------
  // RAINBOW COLOR CYCLING
  // ---------------------------------------

  function stopRainbow(img: HTMLImageElement) {
    rainbowTweens.get(img)?.kill();
    rainbowTweens.delete(img);
  }

  function startRainbow(img: HTMLImageElement) {
    if (reducedMotion.matches) return;

    stopRainbow(img);

    const currentHue =
      Number(gsap.getProperty(img, "--ripple-hue")) || 0;

    const tween = gsap.to(img, {
      "--ripple-hue": currentHue + 360,
      duration: RAINBOW_DURATION,
      repeat: -1,
      ease: "none",
    });

    rainbowTweens.set(img, tween);
  }

  // ---------------------------------------
  // RIPPLE ANIMATION
  // ---------------------------------------

  function rippleSticker(
    img: HTMLImageElement,
    hue = 340,
    holdGlow = false
  ) {
    if (
      reducedMotion.matches ||
      ripplingStickers.has(img) ||
      img === activeSticker ||
      img === touchSticker
    ) {
      return;
    }

    ripplingStickers.add(img);
    stopRainbow(img);

    // Give this ripple its starting color.
    gsap.set(img, {
      "--ripple-hue": hue,
    });

    const timeline = gsap.timeline({
      onComplete: () => {
        ripplingStickers.delete(img);
        rippleTimelines.delete(img);

        // Hover glow remains visible and cycles colors.
        if (holdGlow && hoveredSticker === img) {
          startRainbow(img);
        }
      },

      onInterrupt: () => {
        ripplingStickers.delete(img);
        rippleTimelines.delete(img);
      },
    });

    rippleTimelines.set(img, timeline);

    timeline
      // Initial squash and glow.
      .to(img, {
        scaleX: 1.055,
        scaleY: 0.955,
        "--ripple-glow": RIPPLE_PEAK,
        duration: 0.12,
        ease: "power2.out",
      })

      // Slight color change and rebound.
      .to(img, {
        scaleX: 0.985,
        scaleY: 1.035,
        "--ripple-hue": hue + RIPPLE_HUE_SHIFT,
        "--ripple-glow": 0.4,
        duration: 0.14,
        ease: "power2.out",
      })

      // Settle into the hover glow or fade away.
      .to(img, {
        scaleX: 1,
        scaleY: 1,
        "--ripple-glow": holdGlow ? HOVER_GLOW : 0,
        duration: 0.22,
        ease: "elastic.out(1, 0.5)",
      });
  }

  // ---------------------------------------
  // END HOVER
  // ---------------------------------------

  function endStickerHover(img: HTMLImageElement) {
    stopRainbow(img);

    rippleTimelines.get(img)?.kill();
    rippleTimelines.delete(img);
    ripplingStickers.delete(img);

    gsap.to(img, {
      scaleX: 1,
      scaleY: 1,
      "--ripple-glow": 0,
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto",
    });
  }

  // ---------------------------------------
  // CLEAN UP BEFORE DRAGGING
  // ---------------------------------------

  function prepareStickerForDrag(img: HTMLImageElement) {
    stopRainbow(img);

    rippleTimelines.get(img)?.kill();
    rippleTimelines.delete(img);
    ripplingStickers.delete(img);

    // Stop any glow fade without affecting
    // the new peel/physics animation.
    gsap.killTweensOf(img);

    gsap.set(img, {
      "--ripple-glow": 0,
    });

    if (hoveredSticker === img) {
      hoveredSticker = null;
    }
  }

  function bringStickerForward(img: HTMLImageElement) {
    const maxZ = Math.max(
      0,
      ...stickers.map(
        sticker =>
          Number(getComputedStyle(sticker).zIndex) || 0
      )
    );

    img.style.zIndex = String(maxZ + 1);
  }

  // ---------------------------------------
  // MOUSE PICKUP
  // ---------------------------------------

  main.addEventListener(
    "pointerdown",
    event => {
      if (event.pointerType === "touch") return;
      if (activeSticker || event.button !== 0) return;

      const sticker = getStickerAt(
        stickers,
        event.clientX,
        event.clientY
      );

      if (!sticker) return;

      event.preventDefault();

      activeSticker = sticker;
      activePointerId = event.pointerId;

      main.setPointerCapture(event.pointerId);
      main.style.cursor = "grabbing";

      prepareStickerForDrag(sticker);
      bringStickerForward(sticker);

      peelSticker(
        sticker,
        event.clientX,
        event.clientY
      );
    },
    true
  );

  // ---------------------------------------
  // MOUSE MOVEMENT AND HOVER
  // ---------------------------------------

  main.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;

    if (
      activeSticker &&
      event.pointerId === activePointerId
    ) {
      event.preventDefault();

      moveStickerPointer(
        activeSticker,
        event.clientX,
        event.clientY
      );

      return;
    }

    if (activeSticker) return;

    const sticker = getStickerAt(
      stickers,
      event.clientX,
      event.clientY
    );

    main.style.cursor = sticker ? "grab" : "default";

    if (sticker !== hoveredSticker) {
      // Remove glow from the previous sticker.
      if (hoveredSticker) {
        endStickerHover(hoveredSticker);
      }

      hoveredSticker = sticker;

      // Ripple and then maintain a dim rainbow glow.
      if (sticker) {
        const hue =
          Number(
            gsap.getProperty(sticker, "--ripple-hue")
          ) || 340;

        rippleSticker(sticker, hue, true);
      }
    }
  });

  main.addEventListener("pointerleave", () => {
    if (activeSticker) return;

    main.style.cursor = "default";

    if (hoveredSticker) {
      endStickerHover(hoveredSticker);
      hoveredSticker = null;
    }
  });

  // ---------------------------------------
  // MOUSE RELEASE
  // ---------------------------------------

  function finishDrag(event: PointerEvent) {
    if (
      !activeSticker ||
      event.pointerId !== activePointerId
    ) {
      return;
    }

    const sticker = activeSticker;

    if (event.type === "pointerup") {
      moveStickerPointer(
        sticker,
        event.clientX,
        event.clientY
      );
    }

    releaseSticker(sticker);

    activeSticker = null;
    activePointerId = null;

    main.style.cursor = "default";

    if (main.hasPointerCapture(event.pointerId)) {
      main.releasePointerCapture(event.pointerId);
    }
  }

  main.addEventListener("pointerup", finishDrag);
  main.addEventListener("pointercancel", finishDrag);

  // ---------------------------------------
  // MOBILE TOUCH SUPPORT
  // ---------------------------------------

  function findTouch(
    touches: TouchList,
    identifier: number
  ): Touch | null {
    for (let i = 0; i < touches.length; i++) {
      if (touches[i].identifier === identifier) {
        return touches[i];
      }
    }

    return null;
  }

  main.addEventListener(
    "touchstart",
    event => {
      if (touchSticker || activeSticker) return;

      const touch = event.changedTouches[0];
      if (!touch) return;

      const sticker = getStickerAt(
        stickers,
        touch.clientX,
        touch.clientY
      );

      // Let normal scrolling work on empty space.
      if (!sticker) return;

      event.preventDefault();

      touchSticker = sticker;
      activeTouchId = touch.identifier;

      prepareStickerForDrag(sticker);
      bringStickerForward(sticker);

      peelSticker(
        sticker,
        touch.clientX,
        touch.clientY
      );
    },
    { passive: false }
  );

  window.addEventListener(
    "touchmove",
    event => {
      if (
        !touchSticker ||
        activeTouchId === null
      ) return;

      const touch = findTouch(
        event.changedTouches,
        activeTouchId
      );

      if (!touch) return;

      event.preventDefault();

      moveStickerPointer(
        touchSticker,
        touch.clientX,
        touch.clientY
      );
    },
    { passive: false }
  );

  function finishTouch(event: TouchEvent) {
    if (
      !touchSticker ||
      activeTouchId === null
    ) return;

    const touch = findTouch(
      event.changedTouches,
      activeTouchId
    );

    if (!touch) return;

    const sticker = touchSticker;

    if (event.type === "touchend") {
      moveStickerPointer(
        sticker,
        touch.clientX,
        touch.clientY
      );
    }

    releaseSticker(sticker);

    touchSticker = null;
    activeTouchId = null;
  }

  window.addEventListener("touchend", finishTouch);
  window.addEventListener("touchcancel", finishTouch);

  // ---------------------------------------
  // STAGGERED COLOR PULSES
  // ---------------------------------------

  function pulseStickers() {
    if (reducedMotion.matches) return;

    pulseNumber++;

    stickers.forEach((img, index) => {
      const hue = (
        index * 72 +
        pulseNumber * 55
      ) % 360;

      gsap.delayedCall(index * RIPPLE_STAGGER, () => {
        // Don't interrupt a user's interaction.
        if (
          img === activeSticker ||
          img === touchSticker ||
          img === hoveredSticker ||
          gsap.isTweening(img)
        ) {
          return;
        }

        rippleSticker(img, hue);
      });
    });
  }

  // ---------------------------------------
  // STARTUP RIPPLE
  // ---------------------------------------

  if (!reducedMotion.matches) {
    gsap.delayedCall(STARTUP_DELAY, () => {
      // First cycle starts at distinct colors.
      pulseNumber = -1;
      pulseStickers();
    });
  }

  // ---------------------------------------
  // INACTIVITY PULSES
  // ---------------------------------------

  const idlePulse = gsap.delayedCall(
    IDLE_DELAY,
    function runIdlePulse() {
      if (reducedMotion.matches) return;

      const idleFor =
        (performance.now() - lastActivity) / 1000;

      // Only pulse after enough time has passed.
      if (idleFor >= IDLE_DELAY) {
        if (!activeSticker && !touchSticker) {
          pulseStickers();
        }

        // Continue pulsing during inactivity.
        idlePulse.restart(true);
      } else {
        // Activity happened; restart the countdown.
        idlePulse.restart(true);
      }
    }
  );

  function resetIdleTimer() {
    lastActivity = performance.now();
    idlePulse.restart(true);
  }

  window.addEventListener(
    "pointermove",
    resetIdleTimer,
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    resetIdleTimer,
    { passive: true }
  );

  window.addEventListener(
    "touchstart",
    resetIdleTimer,
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    resetIdleTimer,
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    resetIdleTimer,
    { passive: true }
  );

  window.addEventListener(
    "keydown",
    resetIdleTimer
  );
}
