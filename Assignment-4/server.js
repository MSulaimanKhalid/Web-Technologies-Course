require("dotenv").config();
const Product = require("./models/Product");

const mongoose = require("mongoose");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");

const app = express();

app.use(express.json());

// Files inside public are accessible through their browser URLs.
app.use(express.static("public"));

// Use EJS and the shared views/layout.ejs file.
app.set("view engine", "ejs");
app.use(expressLayouts);

// Home page settings.
app.get("/", function (req, res) {
  res.render("index", {
    title: "Field Notes",
    pageCss: "/css/homePageStyles.css",
    pageScripts: ["/js/script.js", "/js/homePage.js"],
  });
});

// Product page settings.
app.get("/product", function (req, res) {
  res.render("product", {
    title: "Hunter's Moon | Field Notes",
    pageCss: "/css/productPageStyles.css",
    pageScripts: ["/js/product.js"],
  });
});

app.get("/cart", function (req, res) {
  res.render("cart", {
    title: "Your Cart | Field Notes",
    pageCss: "/css/cartStyles.css",
    pageScripts: ["/js/cartPage.js", "/js/checkout.js"],
  });
});

// Get all active products for homepage
app.get("/api/products", async function (req, res) {
  try {
    const products = await Product.find({ isActive: true })
      .select("productId title price category -_id")
      .slice("images", 1);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve products",
    });
  }
});

// Get a specific product by productId
app.get("/api/products/:id", async function (req, res) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await Product.findOne({
      productId: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve product",
    });
  }
});

app.use(function (req, res) {
  res.status(404).send("Page not found");
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(3000, function () {
      console.log("Server running at http://localhost:3000");
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
