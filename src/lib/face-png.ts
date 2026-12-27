import { faceSvg, type FaceConfig } from "./face";

/** Turns the SVG face into a PNG, so it can be saved like any other profile photo. */
export async function facePng(config: FaceConfig): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;utf8,${encodeURIComponent(faceSvg(config, 512))}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  canvas.getContext("2d")!.drawImage(image, 0, 0, 512, 512);
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error())), "image/png"));
}
