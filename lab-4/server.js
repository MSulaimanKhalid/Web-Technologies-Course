require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const Product = require("./models/Product");

const app = express();

// Serve HTML and JavaScript files
app.use(express.static("public"));

// Get all products from MongoDB
app.get("/api/products", async function (req, res) {
  try {
    const products = await Product.find().select(
      "productId title category price -_id",
    );

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve products.",
    });
  }
});

// Connect to MongoDB and start the server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(3000, function () {
      console.log("Server running at http://localhost:3000");
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

startServer();
