import { gsap } from 'gsap';

export function initHomeAnimations(openMenuFromIntro: () => void) {
  const scene = document.querySelector<HTMLElement>('main');
  const title = scene?.querySelector<HTMLElement>('.title');
  const ooeeaa = scene?.querySelector<HTMLImageElement>('.ooeeaa');
  const popcat = scene?.querySelector<HTMLImageElement>('.popcat');

  const entrances = new Map<HTMLImageElement, gsap.core.Timeline>();

  function finishStickerEntrance(img: HTMLImageElement) {
    const entrance = entrances.get(img);
    if (!entrance) return;

    entrances.delete(img);
    entrance.progress(1).kill();
  }

  if (!scene || !title || !ooeeaa || !popcat) {
    return finishStickerEntrance;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set([ooeeaa, popcat], { autoAlpha: 1 });
    gsap.set(ooeeaa, { rotation: 12 });
    gsap.set(popcat, { rotation: -20 });
    return finishStickerEntrance;
  }

  const ooeeaaEntrance = gsap.timeline().fromTo(
    ooeeaa,
    { x: 500, rotation: 360, scale: 0.5, autoAlpha: 0 },
    {
      x: 0,
      rotation: 12,
      scale: 1,
      autoAlpha: 1,
      duration: 0.5,
      ease: 'back.out(1.1)',
    },
  );

  const popcatEntrance = gsap
    .timeline()
    .fromTo(
      popcat,
      { x: 500, rotation: 135, scale: 1.8, autoAlpha: 0 },
      {
        x: 0,
        rotation: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.35,
        ease: 'power4.in',
      },
    )
    .addLabel('impact')
    .to(
      popcat,
      {
        scaleX: 1.35,
        scaleY: 0.7,
        rotation: -20,
        duration: 0.08,
        ease: 'power4.out',
      },
      'impact',
    )
    .to(
      scene,
      {
        x: 100,
        duration: 0.02,
        repeat: 5,
        yoyo: true,
        ease: 'none',
      },
      'impact',
    )
    .to(popcat, {
      scaleX: 1,
      scaleY: 1,
      duration: 0.5,
      ease: 'elastic.out(1, 0.3)',
    });

  entrances.set(ooeeaa, ooeeaaEntrance);
  entrances.set(popcat, popcatEntrance);

  ooeeaaEntrance.eventCallback('onComplete', () => entrances.delete(ooeeaa));
  popcatEntrance.eventCallback('onComplete', () => entrances.delete(popcat));

  gsap
    .timeline()
    .from(
      title,
      {
        y: -100,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      },
      0,
    )
    .addLabel('stickersEnter', 0.6)
    .add(ooeeaaEntrance, 'stickersEnter')
    .add(popcatEntrance, 'stickersEnter')
    .call(openMenuFromIntro, [], 1.8);

  return finishStickerEntrance;
}
