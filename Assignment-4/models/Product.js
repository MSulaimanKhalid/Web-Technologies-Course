const mongoose = require("mongoose");

// Schema for paper specifications
const paperSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    pageCount: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false },
);

// Schema for individual description sections
const descriptionSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      required: true,
    },

    text: {
      type: String,
      required: true,
    },

    image: {
      type: String,
    },
  },
  { _id: false },
);

// Main product schema
const productSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },

    title: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    edition: {
      type: String,
    },

    slogan: {
      type: String,
    },

    packSize: {
      type: Number,
      default: 1,
      min: 1,
    },

    paper: {
      type: paperSchema,
      required: false,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },

    coverImage: {
      type: String,
      required: true,
    },

    images: {
      type: [String],
      validate: {
        validator: (images) => images.length > 0,
        message: "At least one product image is required",
      },
    },

    description: {
      type: [descriptionSchema],
      validate: {
        validator: (sections) => sections.length > 0,
        message: "At least one description section is required",
      },
    },

    specifications: {
      type: [String],
      validate: {
        validator: (specs) => specs.length > 0,
        message: "At least one specification is required",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// Create the Product model
const Product = mongoose.model("Product", productSchema);

// Export the model
module.exports = Product;
