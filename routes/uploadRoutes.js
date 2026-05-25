const router = require('express').Router();
const { authenticate, checkRole } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');
const { uploader } = require('../middlewares/upload');
const { uploadProductAssets, updateProductAssets } = require('../controllers/uploadController');
const { validateObjectIdParam } = require('../middlewares/params');

router.post(
  '/product-assets',
  authenticate,
  checkRole(['admin', 'seller']),
  uploader.fields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 }
  ]),
  asyncHandler(uploadProductAssets)
);

module.exports = router;

router.patch(
  '/product-assets/:productId',
  authenticate,
  checkRole(['admin', 'seller']),
  validateObjectIdParam('productId'),
  uploader.fields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 }
  ]),
  asyncHandler(updateProductAssets)
);
