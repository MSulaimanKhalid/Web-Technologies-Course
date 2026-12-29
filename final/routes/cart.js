const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

// Q = (79 % 5) + 3
const maxQuantity = 7;

router.post("/add/:id", async function (req, res) {
  const id = req.params.id;
  const qty = Number(req.body?.qty ?? 1);

  if (!mongoose.isObjectIdOrHexString(id)) {
    req.flash("error", "Product not found");
    return res.redirect(303, "/");
  }

  const product = await Product.findById(id);
  if (!product) {
    req.flash("error", "Product not found");
    return res.redirect(303, "/");
  }

  // Redirect only to the home page or this product.
  const back = req.body?.from === "product" ? "/products/" + product.id : "/";
  const limit = Math.min(maxQuantity, product.stock);

  if (limit < 1) {
    req.flash("error", product.name + " is out of stock.");
    return res.redirect(303, back);
  }

  if (!Number.isSafeInteger(qty) || qty < 1) {
    req.flash("error", "Enter a positive whole number.");
    return res.redirect(303, back);
  }

  const cart = req.session.cart || [];
  const item = cart.find(item => item.productId === product.id);
  const currentQty = item ? item.qty : 0;

  // Reject the entire addition if it would exceed either limit.
  if (currentQty + qty > limit) {
    req.flash("error", `Maximum quantity for ${product.name}: ${limit}. Already in cart: ${currentQty}.`);
    return res.redirect(303, back);
  }

  if (item) {
    item.qty += qty;
  } else {
    cart.push({ productId: product.id, qty: qty });
  }

  req.session.cart = cart;
  req.flash("success", product.name + " added to cart");
  res.redirect(303, back);
});

module.exports = router;
