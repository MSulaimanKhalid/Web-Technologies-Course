require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./seedData/productsSeed.json");

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Protect the original Assignment 4 database.
    if (mongoose.connection.name !== "fieldnotes_final") {
      throw new Error("Set MONGO_URI to the fieldnotes_final database.");
    }

    // P = (79 % 5) + 8 = 12
    if (products.length !== 12) {
      throw new Error("Exactly 12 products are required.");
    }

    // Check the new data before removing any existing products.
    for (const product of products) {
      await new Product(product).validate();
    }

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(inserted.length + " products inserted successfully");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
