import { gsap } from "gsap";

export function initHomeNavigation() {
  const nav = document.querySelector<HTMLElement>(".home-nav");
  const trigger = document.querySelector<HTMLButtonElement>(".home-trigger");
  const menu = document.querySelector<HTMLElement>(".home-menu");
  
  
  if (!nav || !trigger || !menu) return;
  
  const outline = trigger.querySelector<HTMLElement>(".home-outline");
  const pink = trigger.querySelector<HTMLElement>(".home-pink");
  const links = menu.querySelectorAll<HTMLElement>(".home-menu-item");
  const underline = trigger.querySelector<HTMLElement>(
    ".home-underline"
  );

  if (!outline || !pink) return;
  if (!underline) return;

  const homeTrigger = trigger;
  // Initial hidden state
  gsap.set(links, {
    x: -80,
    y: -10,
    rotation: -8,
    autoAlpha: 0,
  });

  // One reusable timeline
  const timeline = gsap.timeline({
    paused: true,
    onStart: () => {
      menu.style.visibility = "visible";
      menu.style.pointerEvents = "auto";
    },
    onReverseComplete: () => {
      menu.style.visibility = "hidden";
      menu.style.pointerEvents = "none";
    },
  });


  // White outline opens up slightly.
  timeline.to(outline, {
    scaleX: 1.07,
    scaleY: 1.12,
    duration: 0.28,
    ease: "back.out(1.5)",
  }, 0);


  // // White outline expands slightly.
  // timeline.to(outline, {
  //   scaleX: 1.08,
  //   scaleY: 1.12,
  //   duration: 0.32,
  //   ease: "back.out(1.3)",
  // }, 0);

  // Pink letters collapse downward.
  timeline.to(pink, {
    y: 22,
    scaleX: 0.85,
    scaleY: 0,
    opacity: 0,
    duration: 0.24,
    ease: "power3.inOut",
  }, 0);

  // Solid underline grows beneath HOME.
  timeline.fromTo(
    underline,
    {
      scaleX: 0,
      opacity: 0,
    },
    {
      scaleX: 1,
      opacity: 1,
      duration: 0.35,
      ease: "power3.out",
    },
    0.17
  );


  // Navigation links shoot out beneath HOME.
  timeline.to(links, {
    x: 0,
    y: 0,
    rotation: 0,
    autoAlpha: 1,
    duration: 0.35,
    stagger: 0.065,
    ease: "back.out(1.8)",
  }, 0.1);

  // Establish consistent resting positions.
  gsap.set(pink, { x: 0, y: 0 });

  let pinnedOpen = false;

  function openMenu() {
    homeTrigger.setAttribute("aria-expanded", "true");
    timeline.play();
  }

  function closeMenu() {
    homeTrigger.setAttribute("aria-expanded", "false");
    timeline.reverse();
  }

  nav.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") {
      openMenu();
    }
  });

  nav.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && !pinnedOpen) {
      closeMenu();
    }
  });

  // Click support for touchscreens
  homeTrigger.addEventListener("click", () => {
    pinnedOpen = !pinnedOpen;
    if (pinnedOpen) openMenu();
    else closeMenu();
  });

  nav.addEventListener("focusin", () => {
    if (pinnedOpen) return;
    openMenu();
  });
  
  nav.addEventListener("focusout", event => {
    if (
      !pinnedOpen &&
      !nav.contains(event.relatedTarget as Node | null)
    ) {
      closeMenu();
    }
  });

  nav.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      pinnedOpen = false;
      closeMenu();
      homeTrigger.focus();
    }
  });


  
  // Automatically expand HOME after entrance animations.
  // Keep it expanded until the visitor explicitly closes it.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.delayedCall(1.8, () => {
      // Respect any interaction that happened before the intro.
      if (
        pinnedOpen ||
        homeTrigger.getAttribute("aria-expanded") === "true"
      ) {
        return;
      }

      pinnedOpen = true;
      openMenu();
    });
  }


}
