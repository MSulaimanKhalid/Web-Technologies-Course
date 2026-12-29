const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const User = require("../models/User");
const Order = require("../models/Order");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Middleware to protect routes that require authentication.
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Please log in before placing an order.",
    });
  }

  next();
}

// Get all active products for homepage.
router.get("/products", async function (req, res) {
  try {
    const products = await Product.find({ isActive: true })
      .select("productId name price category image -_id")
      .lean();

    // Keep the original browser scripts working with the new fields.
    for (const product of products) {
      product.title = product.name;
      product.images = [product.image];
    }

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve products",
    });
  }
});

// Get a specific product by productId.
router.get("/products/:id", async function (req, res) {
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

    res.status(200).json({
      ...product.toObject(),
      title: product.name,
      quantityAvailable: product.stock,
      description: product.sections,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve product",
    });
  }
});

// Register a new user.
router.post("/auth/register", async function (req, res) {
  try {
    let { firstName, lastName, email, password } = req.body || {};

    // Check that all required fields are provided.
    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    // Remove unnecessary spaces and normalize email.
    firstName = firstName.trim();
    lastName = lastName.trim();
    email = email.trim().toLowerCase();

    // Validate email format.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // Validate minimum password length.
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    // Validate maximum password length supported by bcrypt.
    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        message: "Password must not exceed 72 bytes.",
      });
    }

    // Check whether the email is already registered.
    const existingUser = await User.findOne({ email: email });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    // Hash the password before storing it.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create a new user in MongoDB.
    await User.create({
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Account created successfully. Please log in.",
    });
  } catch (error) {
    // Handle duplicate email registrations.
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    res.status(500).json({
      message: "Unable to create account.",
    });
  }
});

// Log in an existing user.
router.post("/auth/login", async function (req, res) {
  try {
    let { email, password } = req.body || {};

    // Validate required fields.
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    // Normalize email.
    email = email.trim().toLowerCase();

    // Find the user and retrieve the password hash.
    const user = await User.findOne({ email: email }).select("+password");

    // Check whether the user exists.
    if (!user || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Compare the entered password with the stored hash.
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Store user information in the session.
    req.session.user = {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    };

    res.status(200).json({
      message: "Login successful.",
      user: req.session.user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to log in.",
    });
  }
});

// Log out the current user.
router.post("/auth/logout", function (req, res) {
  // Destroy the session from server memory.
  req.session.destroy(function (error) {
    if (error) {
      return res.status(500).json({
        message: "Unable to log out.",
      });
    }

    // Remove the session ID cookie from the browser.
    res.clearCookie("connect.sid");

    res.status(200).json({
      message: "Logout successful.",
    });
  });
});

// Place an order for the logged-in user.
router.post("/orders", requireLogin, async function (req, res) {
  try {
    let { fullName, email, phone, address, items } = req.body || {};

    // Validate delivery information.
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        message: "All delivery fields are required.",
      });
    }

    // Clean delivery information.
    fullName = fullName.trim();
    email = email.trim().toLowerCase();
    phone = phone.replace(/[ -]/g, "");
    address = address.trim();

    // Validate email and phone formats.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^(?:03|\+923)\d{9}$/;

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        message: "Invalid email address.",
      });
    }

    if (!phonePattern.test(phone)) {
      return res.status(400).json({
        message: "Invalid phone number.",
      });
    }

    if (address.length < 8) {
      return res.status(400).json({
        message: "Please enter a valid delivery address.",
      });
    }

    // Check whether the cart is empty.
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty.",
      });
    }

    // Validate product IDs and quantities.
    for (const item of items) {
      if (
        !item ||
        !Number.isSafeInteger(item.productId) ||
        item.productId < 1 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity.",
        });
      }
    }

    // Place the order and deduct stock in one transaction.
    const order = await mongoose.connection.transaction(
      async function (dbSession) {
        const orderItems = [];
        let total = 0;

        for (const item of items) {
          // Find the product and deduct stock only if enough is available.
          const product = await Product.findOneAndUpdate(
            {
              productId: item.productId,
              isActive: true,
              stock: { $gte: item.quantity },
            },
            {
              $inc: { stock: -item.quantity },
            },
            {
              session: dbSession,
              returnDocument: "after",
            },
          );

          // Reject the entire order if a product is unavailable.
          if (!product) {
            const error = new Error(
              `Product ${item.productId} is unavailable or has insufficient stock.`,
            );

            error.status = 409;
            throw error;
          }

          // Store the product information at purchase time.
          orderItems.push({
            productId: product.productId,
            title: product.name,
            price: product.price,
            quantity: item.quantity,
          });

          // Calculate total using the database price.
          total += product.price * item.quantity;
        }

        // Create the order.
        const newOrder = new Order({
          userId: req.session.user.id,
          fullName: fullName,
          email: email,
          phone: phone,
          address: address,
          items: orderItems,
          total: total,
        });

        // Save the order in MongoDB.
        await newOrder.save({ session: dbSession });

        return newOrder;
      },
    );

    // Transaction completed successfully.
    res.status(201).json({
      message: "Order placed successfully.",
      orderId: order._id,
      total: order.total,
    });
  } catch (error) {
    // Handle unavailable products and insufficient stock.
    if (error.status === 409) {
      return res.status(409).json({
        message: error.message,
      });
    }

    console.error("Order placement failed:", error.message);

    res.status(500).json({
      message: "Unable to place order. Please try again.",
    });
  }
});

module.exports = router;
