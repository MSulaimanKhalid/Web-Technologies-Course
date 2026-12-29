function cartLocals(req, res, next) {
  const cart = req.session.cart || [];

  // Count units, not the number of different products.
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = { success: [], error: [] };

  // Read messages once on a page request. API calls should not consume them.
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    res.locals.flash.success = req.flash("success");
    res.locals.flash.error = req.flash("error");
  }

  next();
}

module.exports = cartLocals;
