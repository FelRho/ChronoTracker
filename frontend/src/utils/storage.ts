import { supabase } from './supabase'

export const STORAGE_BUCKETS = {
  watchImages: 'watch-images',
  strapImages: 'strap-images',
  userAvatars: 'user-avatars',
} as const

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS]

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number]

export const BUCKET_MAX_BYTES: Record<StorageBucket, number> = {
  [STORAGE_BUCKETS.watchImages]: 50 * 1024 * 1024,
  [STORAGE_BUCKETS.strapImages]: 50 * 1024 * 1024,
  [STORAGE_BUCKETS.userAvatars]: 50 * 1024 * 1024,
}

function isAllowedImageMimeType(mimeType: string): mimeType is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)
}

/**
 * Resolve the public URL for a stored image blob.
 * Objects are keyed directly by `blobId` (no user prefix or file extension) so
 * nullable `watches.userId` rows can change ownership without moving files.
 */
export function getBlobPublicUrl(bucket: StorageBucket, blobId: string): string {
  return supabase.storage.from(bucket).getPublicUrl(blobId).data.publicUrl
}

/**
 * Upload an image blob keyed by UUID directly into the target bucket.
 * Explicit `contentType` metadata lets browsers render extensionless UUID keys.
 */
export async function uploadBlob(
  bucket: StorageBucket,
  file: File | Blob,
  options?: { blobId?: string; contentType?: string },
): Promise<{ blobId: string; publicUrl: string }> {
  const contentType = options?.contentType ?? file.type
  if (!isAllowedImageMimeType(contentType)) {
    throw new Error(
      `Unsupported image type "${contentType || 'unknown'}". Allowed types: ${ALLOWED_IMAGE_MIME_TYPES.join(', ')}.`,
    )
  }

  const maxBytes = BUCKET_MAX_BYTES[bucket]
  if (file.size > maxBytes) {
    const maxMiB = Math.round((maxBytes / (1024 * 1024)) * 10) / 10
    throw new Error(`Image exceeds the ${maxMiB} MiB limit for bucket "${bucket}".`)
  }

  const blobId = options?.blobId ?? crypto.randomUUID()
  const { error } = await supabase.storage.from(bucket).upload(blobId, file, {
    contentType,
    upsert: false,
  })

  if (error) {
    throw error
  }

  return {
    blobId,
    publicUrl: getBlobPublicUrl(bucket, blobId),
  }
}

export async function deleteBlob(bucket: StorageBucket, blobId: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([blobId])
  if (error) {
    throw error
  }
}
