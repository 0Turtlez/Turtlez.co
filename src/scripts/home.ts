import { initHomeAnimations } from './home-animations';
import { initHomeNavigation } from './home-navigation';
import { initStickers } from './stickers/sticker-controller';

const openMenuFromIntro = initHomeNavigation();
initHomeAnimations(() => openMenuFromIntro?.());

initStickers();
initHomeNavigation();
initStickers();
