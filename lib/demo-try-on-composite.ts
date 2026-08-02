/**
 * Client-side demo composite: person photo with garment overlay + RAIS badge.
 * Used when FAL_KEY is not configured so the flow still feels complete.
 */

export async function composeDemoTryOn(options: {
  personImageUrl: string;
  garmentImageUrl: string;
  productName?: string;
}): Promise<string> {
  const [person, garment] = await Promise.all([
    loadImage(options.personImageUrl),
    loadImage(options.garmentImageUrl),
  ]);

  const width = 720;
  const height = 960;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  // Cover-fit person
  drawCover(ctx, person, width, height);

  // Soft vignette
  const grad = ctx.createLinearGradient(0, height * 0.55, 0, height);
  grad.addColorStop(0, "rgba(17,17,17,0)");
  grad.addColorStop(1, "rgba(17,17,17,0.45)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Garment panel (lower-centre overlay)
  const gW = width * 0.55;
  const gH = height * 0.42;
  const gX = (width - gW) / 2;
  const gY = height * 0.28;
  ctx.save();
  ctx.globalAlpha = 0.82;
  drawContain(ctx, garment, gX, gY, gW, gH);
  ctx.restore();

  // Brand bar
  ctx.fillStyle = "rgba(17,17,17,0.78)";
  ctx.fillRect(0, height - 88, width, 88);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 22px Oswald, sans-serif";
  ctx.fillText("RAIS  ·  DEMO TRY-ON", 28, height - 48);
  ctx.font = "400 13px 'DM Sans', sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText(
    options.productName
      ? `Preview of ${options.productName} — add FAL_KEY for AI`
      : "Preview only — add FAL_KEY for real AI try-on",
    28,
    height - 24,
  );

  return canvas.toDataURL("image/jpeg", 0.88);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Data URLs don't need CORS; remote URLs need anonymous for canvas export.
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for composite"));
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const dx = (w - dw) / 2;
  const dy = (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.min(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}
