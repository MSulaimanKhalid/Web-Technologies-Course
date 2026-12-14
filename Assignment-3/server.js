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

app.use(function (req, res) {
  res.status(404).send("Page not found");
});

app.listen(3000, function () {
  console.log("Server running at http://localhost:3000");
});
