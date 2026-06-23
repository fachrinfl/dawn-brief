/**
 * Re-host hotel photos on MinIO. The seed stores Unsplash source URLs; this
 * downloads each, uploads it to the MinIO bucket (public-read), and rewrites
 * Asset.url to the public MinIO URL. Idempotent — skips assets already on MinIO.
 * Runs ON THE SERVER at deploy time (it needs the MinIO service).
 *
 *   pnpm --filter @dawn-brief/api tsx scripts/upload-assets.ts
 */
import { Client } from 'minio';
import { prisma } from '@dawn-brief/db';

const BUCKET = process.env.MINIO_BUCKET ?? 'dawn-brief-assets';
const PUBLIC_URL = (process.env.MINIO_PUBLIC_URL ?? 'http://localhost:9000').replace(/\/$/, '');

const minio = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ROOT_USER ?? 'dawnbrief',
  secretKey: process.env.MINIO_ROOT_PASSWORD ?? 'change-me-strong',
});

const PUBLIC_READ_POLICY = (bucket: string) =>
  JSON.stringify({
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${bucket}/*`],
      },
    ],
  });

async function ensureBucket() {
  if (!(await minio.bucketExists(BUCKET))) {
    await minio.makeBucket(BUCKET);
  }
  await minio.setBucketPolicy(BUCKET, PUBLIC_READ_POLICY(BUCKET));
}

async function main() {
  await ensureBucket();
  const assets = await prisma.asset.findMany();
  let uploaded = 0;

  for (const a of assets) {
    if (a.url.startsWith(PUBLIC_URL)) continue; // already re-hosted
    const res = await fetch(a.url);
    if (!res.ok) {
      console.warn(`Skip ${a.key}: source fetch ${res.status}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get('content-type') ?? 'image/jpeg';
    const key = `${a.hotelId}/${a.key.replace(/[^\w.-]/g, '_')}.jpg`;
    await minio.putObject(BUCKET, key, buf, buf.length, { 'Content-Type': contentType });
    const publicUrl = `${PUBLIC_URL}/${BUCKET}/${key}`;
    await prisma.asset.update({ where: { id: a.id }, data: { url: publicUrl, bucket: BUCKET, key } });
    uploaded++;
    console.log(`Uploaded ${key} -> ${publicUrl}`);
  }

  console.log(`Done. ${uploaded} asset(s) re-hosted on MinIO.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
