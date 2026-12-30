const mongoose = require('mongoose');

const ProductServiceSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  code: { type: String, unique: true, uppercase: true },
  itemType: { type: String, enum: ['Product', 'Service'], required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  unitOfMeasurement: { type: String, default: 'Piece' },
  unitSellingPrice: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

ProductServiceSchema.pre('save', async function(next) {
  if (!this.code) {
    const prefix = this.itemType === 'Product' ? 'PRD' : 'SRV';
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    this.code = `${prefix}-${randomNum}`;
  }
  next();
});

module.exports = mongoose.model('ProductService', ProductServiceSchema);
