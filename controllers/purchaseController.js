const Purchase = require('../models/Purchase');
const ApiError = require('../utils/apiError');
const { createDownloadUrl } = require('../services/r2Service');
const Product = require('../models/Product');

async function listMyPurchases(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const limitRaw = Number.parseInt(req.query.limit || '20', 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Purchase.find({ userId: req.user.id })
      .populate({ path: 'productId', select: 'title category price imageUrl fileUrl' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Purchase.countDocuments({ userId: req.user.id })
  ]);

  return res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

async function createManualPurchase(req, res) {
  const { productId } = req.body;
  const product = await Product.findById(productId).lean();
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Purchase.findOne({ userId: req.user.id, productId }).lean();
  if (existing) return res.status(200).json(existing);

  if (product.price === 0) {
    throw new ApiError(400, 'Free products do not require manual purchase');
  }

  const paymentRef = `manual_${req.user.id}_${productId}_${Date.now()}`;
  const purchase = await Purchase.create({
    userId: req.user.id,
    productId,
    amount: product.price,
    paymentProvider: 'manual',
    paymentRef
  });

  return res.status(201).json(purchase);
}

async function getPurchaseDownloadLink(req, res) {
  const { purchaseId } = req.params;
  const purchase = await Purchase.findOne({ _id: purchaseId, userId: req.user.id }).populate('productId');
  if (!purchase || !purchase.productId) throw new ApiError(404, 'Purchase not found');

  const signedUrl = await createDownloadUrl(purchase.productId.fileUrl);
  return res.status(200).json({
    downloadUrl: signedUrl,
    expiresInSeconds: 120,
    product: {
      id: purchase.productId._id,
      title: purchase.productId.title
    }
  });
}



async function listAllPurchases(req, res) {
  if (req.user.role !== 'admin') throw new ApiError(403, 'Admin access required');

  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const limitRaw = Number.parseInt(req.query.limit || '20', 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Purchase.find({})
      .populate({ path: 'productId', select: 'title category price' })
      .populate({ path: 'userId', select: 'name email role' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Purchase.countDocuments({})
  ]);

  return res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

module.exports = {
  listMyPurchases,
  createManualPurchase,
  getPurchaseDownloadLink,
  listAllPurchases
};
