const router = require('express').Router();
const { authenticate, checkRole, enforceProductCategoryRole } = require('../middlewares/auth');
const { listProducts, listMyProducts, createProduct, updateProduct, deleteProduct, downloadProduct } = require('../controllers/productController');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middlewares/validate');
const { validateCreateProduct, validateUpdateProduct } = require('../validations/productValidation');
const { validateObjectIdParam } = require('../middlewares/params');

router.get('/', asyncHandler(listProducts));
router.get('/mine', authenticate, checkRole(['admin', 'seller']), asyncHandler(listMyProducts));

router.post(
  '/',
  authenticate,
  checkRole(['admin', 'seller']),
  validate(validateCreateProduct),
  enforceProductCategoryRole,
  asyncHandler(createProduct)
);
router.get('/download/:id', authenticate, validateObjectIdParam('id'), asyncHandler(downloadProduct));

module.exports = router;

router.delete('/:id', authenticate, checkRole(['admin', 'seller']), validateObjectIdParam('id'), asyncHandler(deleteProduct));
router.patch('/:id', authenticate, checkRole(['admin', 'seller']), validateObjectIdParam('id'), validate(validateUpdateProduct), enforceProductCategoryRole, asyncHandler(updateProduct));
