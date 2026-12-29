const express = require("express");
const router = express.Router();

// Home page settings.
router.get("/", function (req, res) {
  res.render("index", {
    title: "Field Notes",
    pageCss: "/css/homePageStyles.css",
    pageScripts: ["/js/script.js", "/js/homePage.js"],
  });
});

// Product page settings.
router.get("/products/:id", function (req, res) {
  res.render("product", {
    productId: req.params.id,
    title: "Product | Field Notes",
    pageCss: "/css/productPageStyles.css",
    pageScripts: ["/js/product.js"],
  });
});

// Cart page settings.
router.get("/cart", function (req, res) {
  res.render("cart", {
    title: "Your Cart | Field Notes",
    pageCss: "/css/cartStyles.css",
    pageScripts: ["/js/cartPage.js", "/js/checkout.js"],
  });
});

module.exports = router;
