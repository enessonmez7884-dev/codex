const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');
const { listMyPurchases, createManualPurchase, getPurchaseDownloadLink, listAllPurchases } = require('../controllers/purchaseController');
const validate = require('../middlewares/validate');
const { validateManualPurchase } = require('../validations/purchaseValidation');
const { validateObjectIdParam } = require('../middlewares/params');

router.use(authenticate);
router.get('/my', asyncHandler(listMyPurchases));
router.get('/all', asyncHandler(listAllPurchases));
router.post('/manual', validate(validateManualPurchase), asyncHandler(createManualPurchase));
router.get('/:purchaseId/download-link', validateObjectIdParam('purchaseId'), asyncHandler(getPurchaseDownloadLink));

module.exports = router;
