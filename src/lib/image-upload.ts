const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_DIMENSION = 1920;
const MAX_DATA_URL_LENGTH = 1_400_000;

const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55];

function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak dapat dibaca. Coba file lain."));
    };
    image.src = url;
  });
}

function renderToDataUrl(
  image: ImageBitmap | HTMLImageElement,
  scale: number,
  quality: number,
): string {
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung pengolahan gambar.");
  // JPEG has no alpha channel, so fill white first to avoid black edges.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Reads a local image file and returns a compressed JPEG data URL that is small
 * enough to keep in localStorage, so uploaded banners survive a page reload.
 */
export async function imageFileToBannerDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Pilih file gambar (JPG, PNG, atau WEBP).");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Ukuran file maksimal 12 MB.");
  }

  const image = await decodeImage(file);
  try {
    let longestSide = MAX_DIMENSION;
    for (const quality of QUALITY_STEPS) {
      const scale = Math.min(
        1,
        longestSide / Math.max(image.width, image.height),
      );
      const dataUrl = renderToDataUrl(image, scale, quality);
      if (dataUrl.length <= MAX_DATA_URL_LENGTH) return dataUrl;
      longestSide = Math.round(longestSide * 0.8);
    }
    throw new Error(
      "Gambar terlalu besar. Coba file dengan ukuran lebih kecil.",
    );
  } finally {
    if ("close" in image && typeof image.close === "function") image.close();
  }
}

export function fileNameToBannerAlt(fileName: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  if (!base) return "";
  const titleCased = base
    .split(/\s+/)
    .map((word) =>
      word.length > 2
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word.toLowerCase(),
    )
    .join(" ");
  return titleCased.slice(0, 140);
}
