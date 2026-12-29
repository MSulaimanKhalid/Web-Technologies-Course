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

// Task 5: Read all cart products with one MongoDB query.
router.get("/cart", async function (req, res) {
  const cart = req.session.cart || [];
  const ids = cart.map(item => item.productId);
  const products = await Product.find({ _id: { $in: ids } });

  // Task 6: Reuse the same query to find deleted products.
  if (products.length < cart.length) {
    const available = cart.filter(item =>
      products.some(product => product.id === item.productId)
    );
    req.session.cart = available;
    res.locals.cartCount = available.reduce((sum, item) => sum + item.qty, 0);

    // The header middleware already ran, so read this message now.
    req.flash("error", "Deleted products were removed from your cart.");
    res.locals.flash.error.push(...req.flash("error"));
  }

  // Use current database prices and the quantities in the session.
  const items = products.map(product => {
    const item = cart.find(item => item.productId === product.id);
    return {
      product,
      qty: item.qty,
      lineTotal: Math.round(product.price * 100) * item.qty / 100,
    };
  });

  // T = 79 x 100. Round monetary amounts to the nearest paisa.
  const threshold = 7900;
  const sum = items.reduce((total, item) => total + item.lineTotal, 0);
  const subtotal = Math.round(sum * 100) / 100;
  const shipping = items.length === 0 || subtotal >= threshold ? 0 : 200;
  const remaining = Math.max(0, threshold - subtotal);
  const grandTotal = subtotal + shipping;

  res.render("cart", {
    title: "Your Cart | Field Notes",
    pageCss: "/css/cartStyles.css",
    pageScripts: [],
    items,
    subtotal,
    shipping,
    remaining,
    grandTotal,
  });
});

module.exports = router;
