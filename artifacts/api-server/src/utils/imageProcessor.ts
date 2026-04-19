import sharp from "sharp";

export async function prepareImage(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    const canvas = await sharp({
      create: {
        width: 800,
        height: 1100,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      },
    })
      .jpeg({ quality: 85 })
      .toBuffer();
    return canvas.toString("base64");
  }

  const resized = await sharp(buffer)
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();

  return resized.toString("base64");
}
