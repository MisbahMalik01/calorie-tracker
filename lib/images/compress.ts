"use client";

export async function compressImageToJpeg(
  file: File,
  opts?: { maxWidth?: number; quality?: number },
) {
  const maxWidth = opts?.maxWidth ?? 1280;
  const quality = opts?.quality ?? 0.82;

  const bitmap = await createImageBitmap(file);

  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas not supported");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) reject(new Error("Image compression failed"));
        else resolve(b);
      },
      "image/jpeg",
      quality,
    );
  });

  return new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
    type: "image/jpeg",
  });
}
