import crypto from 'crypto';
import path from 'path';
import sharp from 'sharp';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export class PhotoValidationError extends Error {
  constructor(message = 'Foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP.') {
    super(message);
    this.name = 'PhotoValidationError';
  }
}

function detectSignatureFormat(buffer: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

export async function validateAndStripExif(file: {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}): Promise<{
  key: string;
  buffer: Buffer;
  contentType: string;
}> {
  if (!file || !file.buffer || file.size <= 0) {
    throw new PhotoValidationError('Silakan unggah foto sampah.');
  }
  if (file.size > MAX_PHOTO_BYTES || file.buffer.length > MAX_PHOTO_BYTES) {
    throw new PhotoValidationError('Ukuran foto maksimal 5 MB.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new PhotoValidationError();
  }
  if (!ALLOWED_MIME_TYPES.has((file.mimetype || '').toLowerCase())) {
    throw new PhotoValidationError();
  }

  const signature = detectSignatureFormat(file.buffer);
  if (!signature) {
    throw new PhotoValidationError();
  }

  // Pastikan ekstensi/MIME selaras dengan signature biner
  if (
    (signature === 'jpeg' && ext !== '.jpg' && ext !== '.jpeg') ||
    (signature === 'png' && ext !== '.png') ||
    (signature === 'webp' && ext !== '.webp')
  ) {
    throw new PhotoValidationError();
  }

  try {
    const metadata = await sharp(file.buffer).metadata();
    if (!metadata.width || !metadata.height || metadata.width > 12000 || metadata.height > 12000) {
      throw new PhotoValidationError();
    }

    // .rotate() membaca orientasi EXIF terlebih dahulu sebelum metadata EXIF/GPS dihapus total.
    // Tanpa .withMetadata(), sharp menghapus seluruh EXIF, XMP, IPTC, dan koordinat GPS.
    const sanitizedBuffer = await sharp(file.buffer)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();

    return {
      key: `reports/${crypto.randomUUID()}.webp`,
      buffer: sanitizedBuffer,
      contentType: 'image/webp',
    };
  } catch (err) {
    if (err instanceof PhotoValidationError) throw err;
    throw new PhotoValidationError();
  }
}
