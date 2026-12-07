import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Readable } from 'stream';
import { env } from './env';

export const s3Client = new S3Client({
  region: env.s3.region,
  endpoint: env.s3.endpoint,
  forcePathStyle: env.s3.forcePathStyle,
  credentials: {
    accessKeyId: env.s3.accessKey,
    secretAccessKey: env.s3.secretKey,
  },
});

export async function ensureBucketExists(): Promise<void> {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: env.s3.bucket }));
  } catch {
    await s3Client.send(new CreateBucketCommand({ Bucket: env.s3.bucket }));
    console.log(`Bucket S3 privat "${env.s3.bucket}" berhasil dibuat.`);
  }
}

export async function uploadPrivatePhoto(
  key: string,
  body: Buffer,
  contentType: string
): Promise<void> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'private, max-age=31536000, immutable',
    })
  );
}

export async function deletePrivatePhoto(key: string): Promise<void> {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
    })
  );
}

export async function getPrivatePhotoStream(key: string): Promise<{
  stream: Readable;
  contentType: string;
  contentLength?: number;
}> {
  const response = await s3Client.send(
    new GetObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
    })
  );

  if (!response.Body) {
    throw new Error('Objek foto tidak ditemukan di storage');
  }

  return {
    stream: response.Body as Readable,
    contentType: response.ContentType || 'image/webp',
    contentLength: response.ContentLength,
  };
}

export async function createSignedPhotoUrl(key: string): Promise<string> {
  return getSignedUrl(
    s3Client,
    new GetObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
    }),
    { expiresIn: env.s3.presignedExpiresSec }
  );
}
