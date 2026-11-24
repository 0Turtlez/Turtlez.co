import { gsap } from "gsap";

export function initHomeAnimations() {
  gsap.from(".title", {
    y: -100,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
  });

gsap.fromTo(
  ".ooeeaa",
  {
    x: 500,
    rotation: 360,
    scale: 0.5,
    autoAlpha: 0,
  },
  {
    x: 0,
    rotation: 12,
    scale: 1,
    autoAlpha: 1,
    duration: 0.5,
    delay: 0.6,
    ease: "back.out(1.1)",
  }
);



  
const popcat = gsap.timeline({ delay: 0.6 });

popcat
  .fromTo(
    ".popcat",
    {
      x: 500,
      rotation: 135,
      scale: 1.8,
      autoAlpha: 0,
    },
    {
      x: 0,
      rotation: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.35,
      ease: "power4.in",
    }
  )
  .to(".popcat", {
    scaleX: 1.35,
    scaleY: 0.7,
    rotation: -20,
    duration: 0.08,
    ease: "power4.out",
  })
  .to(
    "main",
    {
      x: 100,
      duration: 0.02,
      repeat: 5,
      yoyo: true,
      ease: "none",
    },
    "<"
  )
  .to(".popcat", {
    scaleX: 1,
    scaleY: 1,
    duration: 0.5,
    ease: "elastic.out(1, 0.3)",
  });
}