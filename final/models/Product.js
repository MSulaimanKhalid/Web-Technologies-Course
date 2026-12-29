const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ["notebooks", "kits", "pens", "pencils"],
    },
    image: String,
    description: String,
    stock: { type: Number, min: 0, default: 10 },

    // Keep the original Field Notes product details and gallery.
    productId: { type: Number, unique: true },
    edition: String,
    slogan: String,
    packSize: Number,
    paper: {
      size: String,
      type: { type: String },
      pageCount: Number,
    },
    coverImage: String,
    images: [String],
    sections: [{ heading: String, text: String, image: String, _id: false }],
    specifications: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
