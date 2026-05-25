const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const ApiError = require('../utils/apiError');
const { createDownloadUrl } = require('../services/r2Service');

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
  const limitRaw = Number.parseInt(query.limit || '20', 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  return { page, limit, skip: (page - 1) * limit };
}

async function listProducts(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    Product.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments({})
  ]);

  return res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

async function listMyProducts(req, res) {
  const isAdmin = req.user.role === 'admin';
  const query = isAdmin ? {} : { sellerId: req.user.id };
  const { page, limit, skip } = parsePagination(req.query);

  const [items, total] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(query)
  ]);

  return res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

async function createProduct(req, res) {
  const product = await Product.create({ ...req.body, sellerId: req.user.id });
  return res.status(201).json(product);
}

async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const isOwner = product.sellerId.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not allowed to update this product');
  }

  const allowed = ['title', 'description', 'price', 'category'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) product[key] = req.body[key];
  }

  await product.save();
  return res.status(200).json(product);
}

async function deleteProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const isOwner = product.sellerId.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not allowed to delete this product');
  }

  const purchases = await Purchase.countDocuments({ productId: product._id });
  if (purchases > 0) {
    throw new ApiError(409, 'Cannot delete product with existing purchases');
  }

  await Product.deleteOne({ _id: product._id });
  return res.status(200).json({ deleted: true, id: product._id });
}

async function downloadProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const isFree = product.price === 0;
  let hasAccess = isFree;

  if (!isFree) {
    const purchase = await Purchase.findOne({ userId: req.user.id, productId: product._id }).lean();
    hasAccess = Boolean(purchase);
  }

  if (!hasAccess) throw new ApiError(403, 'You are not allowed to download this product');

  const signedUrl = await createDownloadUrl(product.fileUrl);
  await Product.updateOne({ _id: product._id }, { $inc: { downloadsCount: 1 } });
  return res.status(302).redirect(signedUrl);
}

module.exports = {
  listProducts,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  downloadProduct
};
