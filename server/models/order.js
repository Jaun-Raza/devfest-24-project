import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  personalData: {
    name: String,
    mobile: String,
    city: String,
    postalCode: String,
    address: String
  },
  card: {
    type: Object,
    required: true
  },
  shippingFees: {
    type: Number,
    default: 200
  },
  total: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'delivered'
  },
  email: String,
  couponCode: String,
  onlinePaymentDetails: Object,
  discount: Number
}, { timestamps: true });

export const Order = mongoose.model('Order', orderSchema);
