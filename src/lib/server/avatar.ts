import "server-only";
import sharp from "sharp";
import { db, must } from "@/lib/supabase/admin";
import type { Viewer } from "./viewer";

export const MAX_PHOTO = 2 * 1024 * 1024;

/** Resizes a picture, strips its metadata and makes it the player's photo. Returns an error message. */
export async function saveAvatar(viewer: Viewer, input: Buffer): Promise<string | null> {
  let output: Buffer;
  try {
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return "Use a JPG, PNG or WebP photo";
    // Re-encoding drops location and camera metadata.
    output = await image.rotate().resize(256, 256, { fit: "cover" }).webp({ quality: 80 }).toBuffer();
  } catch {
    return "That file is not a readable photo";
  }
  const path = `${crypto.randomUUID()}.webp`;
  const bucket = db().storage.from("avatars");
  must(await bucket.upload(path, output, { contentType: "image/webp" }));
  must(await db().from("profiles").update({ photo_path: path }).eq("id", viewer.id));
  if (viewer.photoPath) await bucket.remove([viewer.photoPath]);
  return null;
}
