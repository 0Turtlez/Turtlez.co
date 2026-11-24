import { gsap } from "gsap";

export function initHomeNavigation() {
  const nav = document.querySelector<HTMLElement>(".home-nav");
  const trigger = document.querySelector<HTMLButtonElement>(".home-trigger");
  const menu = document.querySelector<HTMLElement>(".home-menu");

  if (!nav || !trigger || !menu) return;

  const links = menu.querySelectorAll<HTMLElement>(".home-menu-item");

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

  timeline.to(links, {
    x: 0,
    y: 0,
    rotation: 0,
    autoAlpha: 1,
    duration: 0.35,
    stagger: 0.065,
    ease: "back.out(1.8)",
  });

  let pinnedOpen = false;

  function openMenu() {
    trigger.setAttribute("aria-expanded", "true");
    timeline.play();
  }

  function closeMenu() {
    trigger.setAttribute("aria-expanded", "false");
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
  trigger.addEventListener("click", () => {
    pinnedOpen = !pinnedOpen;
    if (pinnedOpen) openMenu();
    else closeMenu();
  });

  nav.addEventListener("focusin", openMenu);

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
      trigger.focus();
    }
  });
}
