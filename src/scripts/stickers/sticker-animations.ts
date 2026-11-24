
import { gsap } from "gsap";
import { clientToStickerLocal } from "./sticker-hit-test";

// Physics tuning

const GRAVITY = 18;
const DAMPING = 1.1;
const JERK_STRENGTH = 0.004;
const MAX_ANGULAR_SPEED = 25;
const LIFT_SCALE = 1.08;

// Release physics
const RELEASE_FRICTION = 2.5;
const RELEASE_VELOCITY_MULTIPLIER = 1.2;
const MAX_RELEASE_SPEED = 10000;
const MIN_RELEASE_SPEED = 30;

// Angular momentum transferred to linear movement
const SPIN_THROW_FACTOR = 1;
const MAX_SPIN_THROW = 500000;

// Keep the complete sticker inside the viewport
const EDGE_PADDING = 8;

// 0 = hard stop, 1 = perfectly elastic bounce
const EDGE_BOUNCE = 0.35;

// Minimum speed needed to bounce
const MIN_BOUNCE_SPEED = 40;

// Spin assist
const MIN_LEVERAGE = 0.35;
const SPIN_ASSIST = 1.35;
const SPIN_START_BOOST = 1.2;
const SWEEP_STRENGTH = 0.025;
const SWEEP_THRESHOLD = 250;

// Pointer History
const FLICK_WINDOW_MS = 90;
const FLICK_MULTIPLIER = 1.5;
const FLICK_DEADZONE = 80;
const FLICK_MAX_SPEED = 6500;

interface PointerSample {
  x: number;
  y: number;
  time: number;
}


interface StickerBody {
  img: HTMLImageElement;
  pivotX: number;
  pivotY: number;
  armX: number;
  armY: number;
  radius: number;
  leverage: number;
  restAngle: number;
  angle: number;
  angularVelocity: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  velocityX: number;
  velocityY: number;
  tick: () => void;
  pointerSamples: PointerSample[];
}

const bodies = new WeakMap<HTMLImageElement, StickerBody>();
const restingAngles = new WeakMap<HTMLImageElement, number>();
const activeGlides = new WeakMap<HTMLImageElement, () => void>();
const registeredStickers = new Set<HTMLImageElement>();

export function registerSticker(img: HTMLImageElement) {
  // Degrees. Defaults to zero, independent of entrance animations.
  const restingAngle = Number(img.dataset.restRotation ?? 0);
  restingAngles.set(img, restingAngle);
  registeredStickers.add(img);
}

window.addEventListener("resize", () => {
  for (const img of registeredStickers) {
    if (bodies.has(img) || activeGlides.has(img)) continue;

    bounceStickerIntoBounds(img);
  }
});

export function peelSticker(
  img: HTMLImageElement,
  clientX: number,
  clientY: number
) {
	const previousGlide = activeGlides.get(img);

	if (previousGlide) {
	gsap.ticker.remove(previousGlide);
	activeGlides.delete(img);
	}
	// Find the precise local point BEFORE changing transforms.
	const point = clientToStickerLocal(img, clientX, clientY);

	const previous = bodies.get(img);
	if (previous) {
	gsap.ticker.remove(previous.tick);
	bodies.delete(img);
	}

	// Stop old release and entrance animations.
	gsap.killTweensOf(img);

	// Center of mass relative to the grab point.
	const armX = img.offsetWidth / 2 - point.x;
	const armY = img.offsetHeight / 2 - point.y;
	const radius = Math.hypot(armX, armY);

	const halfDiagonal = Math.max(
	Math.hypot(img.offsetWidth / 2, img.offsetHeight / 2),
	1
	);

	// Rotation that places the center of mass directly
	// beneath the grabbed point.
	const restAngle =
	Math.PI / 2 - Math.atan2(armY, armX);

	const angle =
	Number(gsap.getProperty(img, "rotation")) * Math.PI / 180;

	// Change the pivot to the exact grabbed location.
	gsap.set(img, {
	transformOrigin: `${point.x}px ${point.y}px`,
	});

	const body: StickerBody = {
	img,
	pivotX: point.x,
	pivotY: point.y,
	armX,
	armY,
	radius,
	leverage: radius / halfDiagonal,
	restAngle,
	angle,
	angularVelocity: 0,
	lastX: clientX,
	lastY: clientY,
	lastTime: performance.now(),
	velocityX: 0,
	velocityY: 0,
	tick: () => {},
	pointerSamples: [
		{
			x: clientX,
			y: clientY,
			time: performance.now(),
		},
		],
	};

	body.tick = () => {
	// Frame-rate independent simulation.
	const dt = Math.min(gsap.ticker.deltaRatio(60) / 60, 0.04);

	// Gravity creates torque toward the hanging position.
	const gravityTorque =
		-GRAVITY *
		body.leverage *
		Math.sin(body.angle - body.restAngle);

	body.angularVelocity += gravityTorque * dt;

	// Air resistance / pivot friction.
	body.angularVelocity *= Math.exp(-DAMPING * dt);

	body.angularVelocity = gsap.utils.clamp(
		-MAX_ANGULAR_SPEED,
		MAX_ANGULAR_SPEED,
		body.angularVelocity
	);

	// Integrate angular velocity.
	body.angle += body.angularVelocity * dt;

	gsap.set(img, {
		rotation: body.angle * 180 / Math.PI,
	});
	};

	bodies.set(img, body);

	// Lock the grabbed point to the cursor immediately.
	moveStickerPointer(img, clientX, clientY);

	gsap.ticker.add(body.tick);

	// Visually lift the sticker.
	gsap.to(img, {
	scale: LIFT_SCALE,
	"--ripple-glow": 0.35,
	duration: 0.16,
	ease: "power2.out",
	});
}

export function moveStickerPointer(
  img: HTMLImageElement,
  clientX: number,
  clientY: number
) {
	const body = bodies.get(img);
	if (!body) return;

	const now = performance.now();

	body.pointerSamples.push({
	x: clientX,
	y: clientY,
	time: now,
	});

	// Only retain recent pointer positions.
	body.pointerSamples = body.pointerSamples.filter(
	sample => now - sample.time <= 160
	);


	const dt = Math.max((now - body.lastTime) / 1000, 0.008);

	const dx = clientX - body.lastX;
	const dy = clientY - body.lastY;

	// Pointer velocity in pixels / second.
	const vx = gsap.utils.clamp(-2500, 2500, dx / dt);
	const vy = gsap.utils.clamp(-2500, 2500, dy / dt);

	// Smooth the mouse velocity.
	const nextVX = gsap.utils.interpolate(
	body.velocityX,
	vx,
	0.4
	);

	const nextVY = gsap.utils.interpolate(
	body.velocityY,
	vy,
	0.4
	);

	// Use the smoothed acceleration for physics.
	// This reduces spikes from irregular pointer events.
	const jerkX = nextVX - body.velocityX;
	const jerkY = nextVY - body.velocityY;

	body.velocityX = nextVX;
	body.velocityY = nextVY;

	body.lastX = clientX;
	body.lastY = clientY;
	body.lastTime = now;

	// Rotate the center-of-mass lever arm into world space.
	const cos = Math.cos(body.angle);
	const sin = Math.sin(body.angle);

	const worldArmX = body.armX * cos - body.armY * sin;
	const worldArmY = body.armX * sin + body.armY * cos;

	
	// Inertial torque from mouse acceleration.
	const radius = Math.max(body.radius, 1);

	const jerkTorque =
	(worldArmY * jerkX - worldArmX * jerkY) / radius;

	// Give center grabs some leverage without removing
	// the advantage of grabbing near an edge.
	const effectiveLeverage =
	MIN_LEVERAGE +
	(1 - MIN_LEVERAGE) * body.leverage;

	// Calculate rotational impulse.
	let impulse =
	jerkTorque *
	JERK_STRENGTH *
	effectiveLeverage;

	// Reward movement that reinforces an existing spin.
	const sameDirection =
	Math.abs(body.angularVelocity) > 0.5 &&
	Math.sign(impulse) === Math.sign(body.angularVelocity);

	if (sameDirection) {
	impulse *= SPIN_ASSIST;
	}

	// Help initiate a rotation from rest.
	if (
	Math.abs(body.angularVelocity) < 1 &&
	Math.abs(jerkTorque) > 60
	) {
	impulse *= SPIN_START_BOOST;
	}

	// Tangential mouse movement also contributes force.
	// This allows continuous sweeping movements to
	// build rotation instead of requiring sharp jerks.
	const tangentSpeed =
	(worldArmY * nextVX - worldArmX * nextVY) / radius;

	if (Math.abs(tangentSpeed) > SWEEP_THRESHOLD) {
	impulse +=
		tangentSpeed *
		SWEEP_STRENGTH *
		dt *
		effectiveLeverage;
	}

	// Apply rotational acceleration.
	body.angularVelocity += impulse;

	body.angularVelocity = gsap.utils.clamp(
	-MAX_ANGULAR_SPEED,
	MAX_ANGULAR_SPEED,
	body.angularVelocity
	);


	// Pointer coordinates relative to <main>.
	const parent = img.offsetParent as HTMLElement;
	const rect = parent.getBoundingClientRect();

	// Position the sticker so its local pivot stays
	// directly under the cursor even while rotating.
	gsap.set(img, {
	x: clientX - rect.left - img.offsetLeft - body.pivotX,
	y: clientY - rect.top - img.offsetTop - body.pivotY,
	});
}


function getFlickVelocity(body: StickerBody) {
  const now = performance.now();

  const samples = body.pointerSamples.filter(
    sample => now - sample.time <= FLICK_WINDOW_MS
  );

  if (samples.length < 2) {
    return { x: 0, y: 0 };
  }

  const first = samples[0];
  const last = samples[samples.length - 1];

  const dt = (last.time - first.time) / 1000;

  if (dt <= 0.001) {
    return { x: 0, y: 0 };
  }

  let vx = (last.x - first.x) / dt;
  let vy = (last.y - first.y) / dt;

  // A short pause before release should reduce momentum.
  const idle = Math.max(0, now - last.time);
  const fade = Math.exp(-idle / 40);

  vx *= fade * FLICK_MULTIPLIER;
  vy *= fade * FLICK_MULTIPLIER;

  const speed = Math.hypot(vx, vy);

  if (speed < FLICK_DEADZONE) {
    return { x: 0, y: 0 };
  }

  if (speed > FLICK_MAX_SPEED) {
    const ratio = FLICK_MAX_SPEED / speed;
    vx *= ratio;
    vy *= ratio;
  }

  return { x: vx, y: vy };
}


function bounceStickerIntoBounds(img: HTMLImageElement) {
  const rect = img.getBoundingClientRect();

  const left = EDGE_PADDING;
  const right = window.innerWidth - EDGE_PADDING;

  const pageHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight
  );

  const top = EDGE_PADDING - window.scrollY;
  const bottom = pageHeight - window.scrollY - EDGE_PADDING;

  let correctionX = 0;
  let correctionY = 0;

  // Keep the sticker horizontally inside the viewport.
  if (rect.width <= right - left) {
    if (rect.left < left) {
      correctionX = left - rect.left;
    } else if (rect.right > right) {
      correctionX = right - rect.right;
    }
  } else {
    correctionX =
      window.innerWidth / 2 -
      (rect.left + rect.right) / 2;
  }

  // Keep the sticker vertically inside the entire page.
  if (rect.height <= bottom - top) {
    if (rect.top < top) {
      correctionY = top - rect.top;
    } else if (rect.bottom > bottom) {
      correctionY = bottom - rect.bottom;
    }
  } else {
    correctionY =
      (top + bottom) / 2 -
      (rect.top + rect.bottom) / 2;
  }

  if (correctionX === 0 && correctionY === 0) return;


	gsap.to(img, {
	x: Number(gsap.getProperty(img, "x")) + correctionX,
	y: Number(gsap.getProperty(img, "y")) + correctionY,
	duration: 0.35,
	ease: "power3.out",
	overwrite: "auto",
	});

}


export function releaseSticker(img: HTMLImageElement) {
  const body = bodies.get(img);
  if (!body) return;

  gsap.ticker.remove(body.tick);
  bodies.delete(img);

  gsap.killTweensOf(img);

  // Preserve rotation at the moment of release.
  const angle = body.angle;
  gsap.set(img, {
    rotation: angle * 180 / Math.PI,
  });

  // Rotate center-of-mass offset into screen coordinates.
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const rx = body.armX * cos - body.armY * sin;
  const ry = body.armX * sin + body.armY * cos;

  // Velocity produced by rotation around the grab point.
  // Angular velocity is in radians per second.
  const spinVX = gsap.utils.clamp(
    -MAX_SPIN_THROW,
    MAX_SPIN_THROW,
    -body.angularVelocity * ry * SPIN_THROW_FACTOR
  );

  const spinVY = gsap.utils.clamp(
    -MAX_SPIN_THROW,
    MAX_SPIN_THROW,
    body.angularVelocity * rx * SPIN_THROW_FACTOR
  );

  
	const flick = getFlickVelocity(body);

	// Combine pointer flick and rotational velocity.
	let vx = flick.x + spinVX;
	let vy = flick.y + spinVY;


  // Cap the total speed, preserving direction.
  const speed = Math.hypot(vx, vy);

  if (speed > MAX_RELEASE_SPEED) {
    const ratio = MAX_RELEASE_SPEED / speed;
    vx *= ratio;
    vy *= ratio;
  }

  let x = Number(gsap.getProperty(img, "x"));
  let y = Number(gsap.getProperty(img, "y"));

  // Move the sticker back toward its resting scale.
  // Rotation remains unchanged.
  gsap.to(img, {
    scaleX: 1,
    scaleY: 1,
	"--ripple-glow": 0,
    duration: 0.22,
    ease: "power2.out",
  });

  const stopGlide = () => {
    gsap.ticker.remove(glide);
    activeGlides.delete(img);

	bounceStickerIntoBounds(img);
  };

  const glide = () => {
    const dt = Math.min(
      gsap.ticker.deltaRatio(60) / 60,
      0.04
    );

    // Smooth, frame-rate-independent deceleration.
    const decay = Math.exp(-RELEASE_FRICTION * dt);

    // Integrate velocity over the frame.
    const dx = vx * (1 - decay) / RELEASE_FRICTION;
    const dy = vy * (1 - decay) / RELEASE_FRICTION;

    vx *= decay;
    vy *= decay;

    x += dx;
    y += dy;

    gsap.set(img, { x, y });
		
	// Sticker bounds in viewport coordinates.
	const rect = img.getBoundingClientRect();

	// Horizontal: visible viewport only.
	const left = EDGE_PADDING;
	const right = window.innerWidth - EDGE_PADDING;

	// Vertical: entire document height.
	const top = EDGE_PADDING - window.scrollY;

	const pageHeight = Math.max(
	document.documentElement.scrollHeight,
	document.body.scrollHeight
	);

	const bottom =
	pageHeight - window.scrollY - EDGE_PADDING;

	let correctionX = 0;
	let correctionY = 0;

	// Horizontal wall collisions
	if (rect.width <= right - left) {
	if (rect.left < left) {
		correctionX = left - rect.left;

		if (vx < -MIN_BOUNCE_SPEED) {
		vx = -vx * EDGE_BOUNCE;
		} else {
		vx = 0;
		}
	} else if (rect.right > right) {
		correctionX = right - rect.right;

		if (vx > MIN_BOUNCE_SPEED) {
		vx = -vx * EDGE_BOUNCE;
		} else {
		vx = 0;
		}
	}
	} else {
	// Sticker is wider than viewport.
	correctionX =
		window.innerWidth / 2 -
		(rect.left + rect.right) / 2;

	vx = 0;
	}

	// Vertical wall collisions
	if (rect.height <= bottom - top) {
	if (rect.top < top) {
		correctionY = top - rect.top;

		if (vy < -MIN_BOUNCE_SPEED) {
		vy = -vy * EDGE_BOUNCE;
		} else {
		vy = 0;
		}
	} else if (rect.bottom > bottom) {
		correctionY = bottom - rect.bottom;

		if (vy > MIN_BOUNCE_SPEED) {
		vy = -vy * EDGE_BOUNCE;
		} else {
		vy = 0;
		}
	}
	} else {
	// Sticker taller than page.
	correctionY =
		(top + bottom) / 2 -
		(rect.top + rect.bottom) / 2;

	vy = 0;
	}

	// Correct position after collision.
	if (correctionX !== 0 || correctionY !== 0) {
	x += correctionX;
	y += correctionY;

	gsap.set(img, { x, y });
	}

    // Settle onto the page.
    if (Math.hypot(vx, vy) < MIN_RELEASE_SPEED) {
      stopGlide();
    }
  };

 
	if (Math.hypot(vx, vy) >= MIN_RELEASE_SPEED) {
	activeGlides.set(img, glide);
	gsap.ticker.add(glide);
	} else {
	bounceStickerIntoBounds(img);
	}

}
