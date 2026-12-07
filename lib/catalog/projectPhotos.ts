export const PROJECT_PHOTOS_BUCKET = "project-photos";
export const MAX_PROJECT_PHOTOS = 12;
export const MAX_PROJECT_PHOTO_BYTES = 4 * 1024 * 1024;
export const PROJECT_PHOTO_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export function projectPhotoUrl(path: string) {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const objectPath = path.split("/").map(encodeURIComponent).join("/");
  return `${projectUrl}/storage/v1/object/public/${PROJECT_PHOTOS_BUCKET}/${objectPath}`;
}
