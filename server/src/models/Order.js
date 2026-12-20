import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    name: { type: String, required: true },
    variantLabel: { type: String, required: true },
    image: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 1 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Valid 10-digit mobile number required'],
    },
    alternatePhone: { type: String, trim: true, default: '' },
    villageOrStreet: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true, default: '' },
    tehsil: { type: String, trim: true, default: '' },
    district: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, 'Valid 6-digit pincode required'],
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: shippingAddressSchema, required: true },
    pricing: {
      itemsTotal: { type: Number, required: true, min: 0 },
      deliveryCharge: { type: Number, required: true, min: 0 },
      grandTotal: { type: Number, required: true, min: 0 },
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'UPI'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED'],
      default: 'PENDING',
    },
    upiDetails: {
      gatewayOrderId: { type: String, default: '' },
      transactionId: { type: String, default: '' },
      paidAt: { type: Date, default: null },
    },
    orderStatus: {
      type: String,
      enum: [
        'PLACED',
        'CONFIRMED',
        'PACKED',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
      ],
      default: 'PLACED',
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        note: { type: String, default: '' },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    customerNote: { type: String, trim: true, default: '' },
    assignedRider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    assignedRiderName: { type: String, trim: true, default: '' },
    assignedRiderPhone: { type: String, trim: true, default: '' },
    deliveryProofNote: { type: String, trim: true, default: '' },
    returnRequest: {
      status: {
        type: String,
        enum: ['NONE', 'REQUESTED', 'APPROVED', 'COMPLETED'],
        default: 'NONE',
      },
      reason: { type: String, trim: true, default: '' },
      requestedAt: { type: Date, default: null },
    },
    rating: {
      stars: { type: Number, min: 1, max: 5, default: null },
      review: { type: String, trim: true, default: '' },
      reviewedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
