require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const cartRoutes = require("./routes/cart");
const User = require("./models/User");

const pageRoutes = require("./routes/pages");
const apiRoutes = require("./routes/api");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");

// Parse incoming JSON request bodies.
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Files inside public are accessible through their browser URLs.
app.use(express.static("public"));

// Configure session-based authentication.
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    },
  }),
);

app.use(flash());

// Supply safe defaults even if an error occurs before a page loads.
app.locals.cartCount = 0;
app.locals.flash = { success: [], error: [] };
app.use(function (req, res, next) {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    const cart = req.session.cart || [];
    res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
    res.locals.flash = {
      success: req.flash("success"),
      error: req.flash("error"),
    };
  }
  res.locals.currentUser = req.session.user || null;
  next();
});

// Keep page routes and API routes separate.
app.use("/cart", cartRoutes);
app.use("/", pageRoutes);
app.use("/api", apiRoutes);

// Handle unknown routes.
app.use(function (req, res) {
  res.status(404).render("error", {
    status: 404,
    message: "Page not found",
    title: "Page not found | Field Notes",
    pageCss: "/css/error.css",
    pageScripts: [],
  });
});

// Register the four-parameter error handler last.
app.use(function (error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);

  res.status(500).render("error", {
    currentUser: res.locals.currentUser || null,
    status: 500,
    message: "Something went wrong",
    title: "Server error | Field Notes",
    pageCss: "/css/error.css",
    pageScripts: [],
  });
});

// Connect to MongoDB and start the Express server.
async function startServer() {
  try {
    if (!process.env.SESSION_SECRET) {
      throw new Error("SESSION_SECRET is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    // Ensure the unique email index is ready.
    await User.init();

    app.listen(port, function () {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
