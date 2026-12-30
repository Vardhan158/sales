const ProductService = require('../models/ProductService');
const AuditLog = require('../models/AuditLog');

// List products & services with search, filters & pagination
const getProductsServices = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    if (!orgId) return res.status(400).json({ message: 'Organization scope missing' });

    const { search, itemType, category, status, page = 1, limit = 10 } = req.query;
    let query = { organizationId: orgId };

    if (itemType && itemType !== 'All') query.itemType = itemType;
    if (category && category !== 'All') query.category = category;
    if (status && status !== 'All') query.isActive = status === 'Active';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const items = await ProductService.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    const totalCount = await ProductService.countDocuments(query);

    const totalItems = await ProductService.countDocuments({ organizationId: orgId });
    const activeProducts = await ProductService.countDocuments({ organizationId: orgId, itemType: 'Product', isActive: true });
    const activeServices = await ProductService.countDocuments({ organizationId: orgId, itemType: 'Service', isActive: true });
    const inactiveItems = await ProductService.countDocuments({ organizationId: orgId, isActive: false });

    res.json({
      items,
      metrics: {
        total: totalItems,
        activeProducts,
        activeServices,
        inactive: inactiveItems,
      },
      pagination: {
        total: totalCount,
        page: parseInt(page),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Product or Service
const createProductService = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const { itemType, name, category, description, unitOfMeasurement, unitSellingPrice, currency, isActive } = req.body;

    if (!itemType || !name || !category || unitSellingPrice === undefined) {
      return res.status(400).json({ message: 'Missing required product/service fields.' });
    }

    const price = parseFloat(unitSellingPrice);
    if (isNaN(price) || price < 0) {
      return res.status(400).json({ message: 'Unit selling price must be a valid positive number.' });
    }

    const existing = await ProductService.findOne({ organizationId: orgId, name });
    if (existing) {
      return res.status(400).json({ message: `Product or service "${name}" already exists in this organization catalog.` });
    }

    const item = await ProductService.create({
      organizationId: orgId,
      itemType,
      name,
      category,
      description: description || '',
      unitOfMeasurement: unitOfMeasurement || 'Piece',
      unitSellingPrice: price,
      currency: currency || req.admin.organizationId?.defaultCurrency || 'INR',
      isActive: isActive !== undefined ? isActive : true,
    });

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'PRODUCT_SERVICE_CREATED',
      organization: req.admin.organizationId?.name,
      target: `${itemType}: ${name} (${item.code})`,
      severity: 'Info',
      details: `Created catalog item with price ${price}`,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single product/service details
const getProductServiceById = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const item = await ProductService.findOne({ _id: req.params.id, organizationId: orgId });
    if (!item) return res.status(404).json({ message: 'Catalog item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Product or Service
const updateProductService = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const item = await ProductService.findOne({ _id: req.params.id, organizationId: orgId });
    if (!item) return res.status(404).json({ message: 'Catalog item not found' });

    const { name, category, description, unitOfMeasurement, unitSellingPrice, currency, isActive } = req.body;

    if (name && name !== item.name) {
      const dup = await ProductService.findOne({ organizationId: orgId, name, _id: { $ne: item._id } });
      if (dup) return res.status(400).json({ message: `Catalog item "${name}" already exists.` });
      item.name = name;
    }

    if (unitSellingPrice !== undefined) {
      const price = parseFloat(unitSellingPrice);
      if (isNaN(price) || price < 0) {
        return res.status(400).json({ message: 'Unit selling price must be a valid positive number.' });
      }
      item.unitSellingPrice = price;
    }

    if (category) item.category = category;
    if (description !== undefined) item.description = description;
    if (unitOfMeasurement) item.unitOfMeasurement = unitOfMeasurement;
    if (currency) item.currency = currency;
    if (isActive !== undefined) item.isActive = isActive;

    await item.save();

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'PRODUCT_SERVICE_UPDATED',
      organization: req.admin.organizationId?.name,
      target: `${item.itemType}: ${item.name} (${item.code})`,
      severity: 'Info',
      details: 'Updated catalog item details',
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Product or Service (Controlled deletion / Deactivation preference)
const deleteProductService = async (req, res) => {
  try {
    const orgId = req.admin.organizationId?._id || req.admin.organizationId;
    const item = await ProductService.findOne({ _id: req.params.id, organizationId: orgId });
    if (!item) return res.status(404).json({ message: 'Catalog item not found' });

    // Prefer deactivation or check usage
    item.isActive = false;
    await item.save();

    await AuditLog.create({
      performedBy: req.admin.name,
      action: 'PRODUCT_SERVICE_DEACTIVATED',
      organization: req.admin.organizationId?.name,
      target: `${item.itemType}: ${item.name} (${item.code})`,
      severity: 'Warning',
      details: 'Deactivated catalog item (controlled protection)',
    });

    res.json({ message: 'Catalog item deactivated successfully (preserving referential integrity).' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProductsServices,
  createProductService,
  getProductServiceById,
  updateProductService,
  deleteProductService,
};
