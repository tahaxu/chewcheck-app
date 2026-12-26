import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export interface CompressedImage {
  base64: string;
  mimeType: 'image/jpeg';
  uri: string;
}

export interface CompressImageOptions {
  /** Maximum width or height in pixels (default 1024 for food, 1280 for labels). */
  maxDimension?: number;
  /** JPEG quality between 0 and 1 (default 0.6). */
  quality?: number;
  /** Fallback base64 when URI manipulation is unavailable (e.g. direct base64 inputs). */
  fallbackBase64?: string;
  /** Original MIME type if falling back to un-recompressed base64. */
  fallbackMimeType?: string;
}

const TARGET_MAX_BASE64_CHARS = 1_500_000; // ~1.12 MB raw JPEG, comfortably under Worker 1.4 MB cap

/**
 * Downsamples and JPEG-compresses a camera/gallery image using Expo SDK 58's
 * contextual ImageManipulator API so proxy requests stay small, fast, and reliable.
 */
export async function compressImageForProxy(
  uri: string | undefined,
  options: CompressImageOptions = {}
): Promise<
  | { ok: true; image: CompressedImage }
  | { ok: false; error: 'unreadable' | 'too_large' }
> {
  const maxDimension = options.maxDimension ?? 1024;
  const quality = options.quality ?? 0.6;

  if (uri) {
    const attempts = [
      { maxDim: maxDimension, compress: quality },
      { maxDim: Math.min(maxDimension, 840), compress: 0.48 },
    ];

    for (const attempt of attempts) {
      try {
        const ctx = ImageManipulator.manipulate(uri, {
          maxWidth: attempt.maxDim,
          maxHeight: attempt.maxDim,
        });
        const rendered = await ctx.renderAsync();
        const saved = await rendered.saveAsync({
          compress: attempt.compress,
          format: SaveFormat.JPEG,
          base64: true,
        });

        if (saved.base64) {
          if (saved.base64.length <= TARGET_MAX_BASE64_CHARS) {
            return {
              ok: true,
              image: {
                base64: saved.base64,
                mimeType: 'image/jpeg',
                uri: saved.uri || uri,
              },
            };
          }
          // Try the smaller retry attempt if still above target threshold.
          continue;
        }
      } catch {
        // Fall through to fallbackBase64 if available.
        break;
      }
    }
  }

  if (options.fallbackBase64) {
    const stripped = options.fallbackBase64
      .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
      .replace(/\s+/g, '');
    if (stripped.length > TARGET_MAX_BASE64_CHARS) {
      return { ok: false, error: 'too_large' };
    }
    return {
      ok: true,
      image: {
        base64: stripped,
        mimeType: 'image/jpeg',
        uri: uri ?? '',
      },
    };
  }

  return { ok: false, error: 'unreadable' };
}
