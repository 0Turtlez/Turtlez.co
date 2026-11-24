import { gsap } from "gsap";

export function initHomeAnimations() {
  gsap.from(".title", {
    y: -100,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
  });


  
gsap.set(".chadcat", {
  rotation: 8,
});

gsap.set(".ooeeaa", {
  rotation: 12,
});

gsap.from(".ooeeaa", {
  x: 500,
  rotation: 360,
  scale: 0.5,
  opacity: 0,
  duration: 0.5,
  delay: 0.6,
  ease: "back.out(1.1)",
});


  const popcat = gsap.timeline({ delay: 0.6 });

  popcat
  // Fly into position
    .from(".popcat", {
      x: 500,
      rotation: 135,
      scale: 1.8,
      opacity: 0,
      duration: 0.35,
      ease: "power4.in",
    })

    // Impact effect: scale down and flatten the popcat
    .to(".popcat", {
      scaleX: 1.35,
      scaleY: 0.7,
      duration: 0.08,
      rotation: -20,
      ease: "power4.out",
    })
    
    // Shake the main container to simulate impact
    .to("main", {
      x: 100,
      duration: 0.02,
      repeat: 5,
      yoyo: true,
      ease: "none",
    }, "<")

    // Back to normal scale
    .to(".popcat", {
      scaleX: 1,
      scaleY: 1,
      duration: 0.5,
      ease: "elastic.out(1, 0.3)",
    });
}
