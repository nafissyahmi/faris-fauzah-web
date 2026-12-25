export const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif'];

/** Storage layout for one photo. Derived = phone made a small preview + display copy. */
export function photoPaths(postId: string, index: number, ext: string, derived: boolean) {
  const base = `posts/${postId}/${index}`;
  const original = `${base}-original.${ext}`;
  return {
    original,
    display: derived ? `${base}-display.jpg` : original,
    thumb: derived ? `${base}-thumb.jpg` : original,
  };
}
