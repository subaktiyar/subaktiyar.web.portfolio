// Menyiapkan bucket di RustFS lokal. Aman dijalankan berulang kali.
import { CreateBucketCommand, HeadBucketCommand, PutBucketPolicyCommand, S3Client } from "@aws-sdk/client-s3";

const { S3_ENDPOINT, S3_BUCKET: Bucket, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
if (!S3_ENDPOINT || !Bucket || !["localhost", "127.0.0.1"].includes(new URL(S3_ENDPOINT).hostname)) {
  console.error("Skrip ini hanya untuk storage lokal. Periksa S3_ENDPOINT dan S3_BUCKET di .env.");
  process.exit(1);
}

const s3 = new S3Client({
  region: "us-east-1", // RustFS menolak "auto" saat membuat bucket
  endpoint: S3_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
});

try {
  await s3.send(new HeadBucketCommand({ Bucket }));
} catch (error) {
  if (error.$metadata?.httpStatusCode !== 404) throw error;
  await s3.send(new CreateBucketCommand({ Bucket }));
}

// Pengunjung boleh membaca gambar, tetapi tidak bisa melihat daftar file atau menulis
const Policy = JSON.stringify({
  Version: "2012-10-17",
  Statement: [
    { Effect: "Allow", Principal: { AWS: ["*"] }, Action: ["s3:GetObject"], Resource: [`arn:aws:s3:::${Bucket}/media/*`] },
  ],
});
await s3.send(new PutBucketPolicyCommand({ Bucket, Policy }));
console.log(`Bucket ${Bucket} siap di ${S3_ENDPOINT}. Konsol: http://localhost:9001/rustfs/console/`);
