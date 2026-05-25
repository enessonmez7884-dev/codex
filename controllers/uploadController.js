const ApiError = require('../utils/apiError');
const Product = require('../models/Product');
const { uploadFile, buildObjectKey } = require('../services/r2Service');

async function uploadProductAssets(req, res) {
  const mainFile = req.files?.file?.[0];
  const imageFile = req.files?.image?.[0];

  if (!mainFile) {
    throw new ApiError(422, 'file is required');
  }

  if (!imageFile) {
    throw new ApiError(422, 'image is required');
  }

  const fileKey = buildObjectKey({
    userId: req.user.id,
    kind: 'file',
    originalName: mainFile.originalname
  });

  const imageKey = buildObjectKey({
    userId: req.user.id,
    kind: 'image',
    originalName: imageFile.originalname
  });

  await uploadFile({
    key: fileKey,
    body: mainFile.buffer,
    contentType: mainFile.mimetype
  });

  await uploadFile({
    key: imageKey,
    body: imageFile.buffer,
    contentType: imageFile.mimetype
  });

  return res.status(201).json({
    fileUrl: fileKey,
    imageUrl: imageKey
  });
}

async function updateProductAssets(req, res) {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const isOwner = product.sellerId.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not allowed to update this product assets');
  }

  const mainFile = req.files?.file?.[0];
  const imageFile = req.files?.image?.[0];

  if (!mainFile && !imageFile) {
    throw new ApiError(422, 'At least one asset file (file/image) is required');
  }

  if (mainFile) {
    const fileKey = buildObjectKey({ userId: req.user.id, kind: 'file', originalName: mainFile.originalname });
    await uploadFile({ key: fileKey, body: mainFile.buffer, contentType: mainFile.mimetype });
    product.fileUrl = fileKey;
  }

  if (imageFile) {
    const imageKey = buildObjectKey({ userId: req.user.id, kind: 'image', originalName: imageFile.originalname });
    await uploadFile({ key: imageKey, body: imageFile.buffer, contentType: imageFile.mimetype });
    product.imageUrl = imageKey;
  }

  await product.save();

  return res.status(200).json({
    productId: product._id,
    fileUrl: product.fileUrl,
    imageUrl: product.imageUrl
  });
}

module.exports = {
  uploadProductAssets,
  updateProductAssets
};
