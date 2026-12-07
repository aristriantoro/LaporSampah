import { createApp } from './app';
import { env } from './config/env';
import { ensureBucketExists } from './config/s3';
import { checkDatabaseHealth } from './config/database';

async function start() {
  const dbHealth = await checkDatabaseHealth();
  console.log('Database terhubung:', dbHealth);

  await ensureBucketExists();
  console.log(`Object storage S3 siap (${env.s3.endpoint}, bucket: ${env.s3.bucket}).`);

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Server LaporSampah berjalan di http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Gagal memulai server LaporSampah:', err);
  process.exit(1);
});
