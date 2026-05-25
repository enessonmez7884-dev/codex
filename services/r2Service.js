const crypto = require('crypto');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
  }
});

function sanitizeFilename(filename = 'file.bin') {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function buildObjectKey({ userId, kind, originalName }) {
  const safeName = sanitizeFilename(originalName);
  const nonce = crypto.randomUUID();
  const prefix = kind === 'image' ? 'product-images' : 'product-files';
  return `${prefix}/${userId}/${Date.now()}-${nonce}-${safeName}`;
}

async function uploadFile({ key, body, contentType }) {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType
  });

  await r2Client.send(command);
  return key;
}

async function createDownloadUrl(key) {
  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key
  });

  return getSignedUrl(r2Client, command, { expiresIn: 120 });
}

module.exports = {
  uploadFile,
  createDownloadUrl,
  buildObjectKey
};
