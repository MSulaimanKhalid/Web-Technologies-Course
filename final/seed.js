require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./seedData/productsSeed.json");

async function seedProducts() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    // Wait for the unique productId index
    await Product.init();

    // Insert all products into MongoDB
    const insertedProducts = await Product.insertMany(products);

    console.log(`${insertedProducts.length} products inserted successfully`);
  } catch (error) {
    console.error("Error inserting products:", error.message);
    process.exitCode = 1;
  } finally {
    // Close the database connection
    await mongoose.disconnect();
  }
}

seedProducts();
