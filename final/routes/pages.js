const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Product = require("../models/Product");
const featured = require("../public/data/featuredProducts.json");

// Express 5 forwards rejected async requests to the error middleware.
router.get("/", async function (req, res) {
  const products = await Product.find();

  res.render("index", {
    products,
    featured,
    title: "Field Notes",
    pageCss: "/css/homePageStyles.css",
    pageScripts: ["/js/script.js", "/js/homePage.js"],
  });
});

router.get("/products/:id", async function (req, res) {
  let product = null;

  // Invalid IDs must not reach findById.
  if (mongoose.isObjectIdOrHexString(req.params.id)) {
    product = await Product.findById(req.params.id);
  }

  if (!product) {
    return res.status(404).render("error", {
      status: 404,
      message: "Product not found",
      title: "Product not found | Field Notes",
      pageCss: "/css/error.css",
      pageScripts: [],
    });
  }

  const gallery = product.images.length ? product.images : [product.image];

  res.render("product", {
    product,
    gallery,
    title: product.name + " | Field Notes",
    pageCss: "/css/productPageStyles.css",
    pageScripts: [],
  });
});

// Cart page settings.
router.get("/cart", async function (req, res) {
  const cart = req.session.cart || [];
  const products = await Product.find({ _id: { $in: cart.map(item => item.productId) } });
  res.render("cart", {
    title: "Your Cart | Field Notes",
    pageCss: "/css/cartStyles.css",
    pageScripts: [],
    cart, products,
  });
});

module.exports = router;
