
const alphaCache = new Map<HTMLImageElement, ImageData>();


export function clientToStickerLocal(
	img: HTMLImageElement,
	clientX: number,
	clientY: number
) {
	const width = img.offsetWidth;
	const height = img.offsetHeight;

	const style = getComputedStyle(img);
	const origin = style.transformOrigin.split(" ").map(parseFloat);

	const ox = origin[0] ?? width / 2;
	const oy = origin[1] ?? height / 2;

	const transform = new DOMMatrix(
		style.transform === "none" ? undefined : style.transform
	);

	const matrix = new DOMMatrix()
		.translate(ox, oy)
		.multiply(transform)
		.translate(-ox, -oy);

	const corners = [
		[0, 0],
		[width, 0],
		[0, height],
		[width, height],
	].map(([x, y]) =>
		new DOMPoint(x, y).matrixTransform(matrix)
	);

	const minX = Math.min(...corners.map(p => p.x));
	const minY = Math.min(...corners.map(p => p.y));

	const rect = img.getBoundingClientRect();

	return new DOMPoint(
		clientX - rect.left + minX,
		clientY - rect.top + minY
	).matrixTransform(matrix.inverse());
}


export function cacheStickerAlpha(img: HTMLImageElement) {
	if (!img.complete || !img.naturalWidth) return;

	const canvas = document.createElement("canvas");
	canvas.width = img.naturalWidth;
	canvas.height = img.naturalHeight;

	const ctx = canvas.getContext("2d", {
		willReadFrequently: true,
	});

	if (!ctx) return;

	try {
		ctx.drawImage(img, 0, 0);

		alphaCache.set(
			img,
			ctx.getImageData(0, 0, canvas.width, canvas.height)
		);
	} catch {
		console.warn("Cannot read sticker alpha:", img.src);
	}
}

export function isOpaquePixel(
	img: HTMLImageElement,
	clientX: number,
	clientY: number
): boolean {
	const data = alphaCache.get(img);
	if (!data) return false;

	const rect = img.getBoundingClientRect();

	const centerX = rect.left + rect.width / 2;
	const centerY = rect.top + rect.height / 2;

	const transform = getComputedStyle(img).transform;

	const matrix = transform === "none"
		? new DOMMatrix()
		: new DOMMatrix(transform);

	// Translation is already included in the bounding rectangle
	matrix.e = 0;
	matrix.f = 0;

	const inverse = matrix.inverse();

	
	const point = clientToStickerLocal(img, clientX, clientY);

	const x = Math.floor(
		(point.x / img.offsetWidth) * data.width
	);

	const y = Math.floor(
		(point.y / img.offsetHeight) * data.height
	);


	if (
		x < 0 ||
		y < 0 ||
		x >= data.width ||
		y >= data.height
	) {
		return false;
	}

	const alpha = data.data[(y * data.width + x) * 4 + 3];

	return alpha > 20;
}

export function getStickerAt(
	stickers: HTMLImageElement[],
	x: number,
	y: number
): HTMLImageElement | null {
	// Temporarily enable browser hit-testing
	stickers.forEach((img) => {
		img.style.pointerEvents = "auto";
	});

	const elements = document.elementsFromPoint(x, y);

	// Restore click-through
	stickers.forEach((img) => {
		img.style.pointerEvents = "none";
	});

	for (const element of elements) {
		if (
			element instanceof HTMLImageElement &&
			stickers.includes(element) &&
			isOpaquePixel(element, x, y)
		) {
			return element;
		}
	}

	return null;
}
