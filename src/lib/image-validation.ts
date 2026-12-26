import sharp from "sharp";

export async function validImage(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = [137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v);
  const webp = String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP";
  if (!((file.type === "image/jpeg" && jpeg) || (file.type === "image/png" && png) || (file.type === "image/webp" && webp))) return false;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000, failOn: "warning" });
    const metadata = await image.metadata();
    if (!metadata.width || !metadata.height || metadata.pages && metadata.pages > 1) return false;
    await image.resize(1, 1).toBuffer();
    return true;
  } catch { return false; }
}

export function validListingImage(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1_500_000) return false;
  if (value.startsWith("https://")) {
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
  }
  if (/^\/[a-z0-9/_-]+\.(jpg|jpeg|png|webp)$/i.test(value)) return true;
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(value);
  if (!match) return false;
  const bytes = Buffer.from(match[2].slice(0, 32), "base64");
  return match[1].toLowerCase() === "jpeg" ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 :
    match[1].toLowerCase() === "png" ? [137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v) :
    bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP";
}
