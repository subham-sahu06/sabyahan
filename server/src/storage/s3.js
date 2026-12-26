import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export function createS3Storage({ endpoint, region, bucket, accessKeyId, secretAccessKey }) {
  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error('STORAGE is "s3" but S3_BUCKET or the S3 keys are missing in server/.env');
  }
  const client = new S3Client({
    endpoint,
    region,
    forcePathStyle: Boolean(endpoint),
    credentials: { accessKeyId, secretAccessKey },
  });

  return {
    async save(key, filePath) {
      const { size } = await fs.stat(filePath);
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: createReadStream(filePath),
          ContentLength: size,
          ContentType: 'application/pdf',
        }),
      );
    },
    async read(key) {
      const { Body } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return Body;
    },
    async remove(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}
