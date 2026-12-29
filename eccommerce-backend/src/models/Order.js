import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, default: "" },
    postalCode: { type: String, default: "" },
    country: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
      default: null,
    },
    email: {
      type: String,
      // Required for all new orders and for guest orders. Legacy user
      // orders created before this field existed can still be saved/updated.
      required: function requiredEmail() {
        return this.isNew || !this.user;
      },
      lowercase: true,
      trim: true,
    },
    guestId: {
      type: String,
      default: "",
      trim: true,
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "Order must contain at least one item",
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["cash on delivery", "card", "paypal", "bank_transfer", "cod"],
      default: "cash on delivery",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    orderStatus: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },
  },
  { timestamps: true }
);

orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ email: 1, createdAt: -1 });

// const Order = mongoose.model("Order", orderSchema);
// export default Order;
export default mongoose.models.Order || mongoose.model("Order", orderSchema);