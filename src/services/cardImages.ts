/// <reference types="vite/client" />
// Resolves card image paths to embedded data URLs (single-file build).
// Falls back to the original path when no embedded image matches,
// so the same code works in the normal dev/server build.
const modules = import.meta.glob('../assets/cards/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const byKey: Record<string, string> = {}
for (const [path, url] of Object.entries(modules)) {
  const match = path.match(/cards\/([^/]+)\/([^/.]+)\.webp$/)
  if (match) {
    byKey[`${match[1]}/${match[2]}`] = url
  }
}

export function resolveCardImage(imagePath: string): string {
  if (!imagePath || imagePath.startsWith('data:')) return imagePath
  const match = imagePath.match(/cards\/([^/]+)\/([^/.]+)\.(png|webp|jpe?g)$/i)
  if (match) {
    const hit = byKey[`${match[1]}/${match[2]}`]
    if (hit) return hit
  }
  return imagePath
}
