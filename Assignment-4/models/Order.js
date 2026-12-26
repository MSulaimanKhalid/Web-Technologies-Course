const mongoose = require("mongoose");

// Schema for individual products inside an order.
const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false },
);

// Main order schema.
const orderSchema = new mongoose.Schema(
  {
    // Reference to the logged-in user.
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Customer delivery information.
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    // Products purchased in this order.
    items: {
      type: [orderItemSchema],
      required: true,
    },

    // Total amount of the order.
    total: {
      type: Number,
      required: true,
      min: 0,
    },

    // Current order status.
    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

// Create the Order model.
const Order = mongoose.model("Order", orderSchema);

// Export the model.
module.exports = Order;
