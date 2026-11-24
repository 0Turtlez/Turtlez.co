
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

  let activeSticker: HTMLImageElement | null = null;
  let activePointerId: number | null = null;

  stickers.forEach((img) => {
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
  });

  // Pick up a sticker.
  main.addEventListener("pointerdown", (event) => {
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

    // Keep receiving pointer events outside main.
    main.setPointerCapture(event.pointerId);

    main.style.cursor = "grabbing";

    // Bring selected sticker forward.
    const maxZ = Math.max(
      0,
      ...stickers.map(img =>
        Number(getComputedStyle(img).zIndex) || 0
      )
    );

    sticker.style.zIndex = String(maxZ + 1);

    peelSticker(sticker, event.clientX, event.clientY);
  }, true);

  // Move the exact grabbed point.
  main.addEventListener("pointermove", (event) => {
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
  });

  // Drop the sticker.
  function finishDrag(event: PointerEvent) {
    if (
      !activeSticker ||
      event.pointerId !== activePointerId
    ) return;

		moveStickerPointer(
			activeSticker,
			event.clientX,
			event.clientY
		);
    releaseSticker(activeSticker);

    activeSticker = null;
    activePointerId = null;
    main.style.cursor = "default";

    if (main.hasPointerCapture(event.pointerId)) {
      main.releasePointerCapture(event.pointerId);
    }
  }

  main.addEventListener("pointerup", finishDrag);
  main.addEventListener("pointercancel", finishDrag);

  main.addEventListener("pointerleave", () => {
    if (!activeSticker) {
      main.style.cursor = "default";
    }
  });
}
