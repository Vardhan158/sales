const express = require('express');
const router = express.Router();
const {
  getProductsServices,
  createProductService,
  getProductServiceById,
  updateProductService,
  deleteProductService,
} = require('../controllers/productController');
const { protectAdmin, checkModulePermission } = require('../middleware/authMiddleware');

router.route('/')
  .get(protectAdmin, checkModulePermission('products', 'read'), getProductsServices)
  .post(protectAdmin, checkModulePermission('products', 'write'), createProductService);

router.route('/:id')
  .get(protectAdmin, checkModulePermission('products', 'read'), getProductServiceById)
  .put(protectAdmin, checkModulePermission('products', 'write'), updateProductService)
  .delete(protectAdmin, checkModulePermission('products', 'delete'), deleteProductService);

module.exports = router;
