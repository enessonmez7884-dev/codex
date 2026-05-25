const multer = require('multer');
const ApiError = require('../utils/apiError');

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const allowedMimeTypes = new Set([
  'application/java-archive',
  'application/x-java-archive',
  'application/zip',
  'image/png',
  'image/jpeg',
  'image/webp'
]);

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!allowedMimeTypes.has(file.mimetype)) {
    cb(new ApiError(415, `Unsupported file type: ${file.mimetype}`));
    return;
  }
  cb(null, true);
}

const uploader = multer({
  storage,
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 2
  },
  fileFilter
});

function handleMulterErrors(err, _req, _res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new ApiError(413, 'File too large. Max 25MB allowed.'));
    }
    return next(new ApiError(400, `Upload error: ${err.message}`));
  }
  return next(err);
}

module.exports = {
  uploader,
  handleMulterErrors
};
