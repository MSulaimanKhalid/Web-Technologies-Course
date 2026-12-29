// Retrieve cart from session storage
function getCart() {
  return JSON.parse(sessionStorage.getItem("cart")) || [];
}

// Update cart count in header
function updateCartCount() {
  const cart = getCart();

  const count = cart.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  document.getElementById("cartCount").textContent = count;
}

// Save cart and update header
function saveCart(cart) {
  sessionStorage.setItem("cart", JSON.stringify(cart));

  updateCartCount();
}

// Add product to cart
function addToCart(product, quantity) {
  const cart = getCart();

  // Check whether product already exists
  const existingProduct = cart.find(
    (item) => item.productId === product.productId,
  );

  const existingQuantity = existingProduct ? existingProduct.quantity : 0;

  // Validate requested quantity
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    return false;
  }

  // Check total quantity against available stock
  if (existingQuantity + quantity > product.quantityAvailable) {
    return false;
  }

  if (existingProduct) {
    existingProduct.quantity += quantity;
    existingProduct.quantityAvailable = product.quantityAvailable;
    existingProduct.price = product.price;
  } else {
    cart.push({
      productId: product.productId,
      title: product.title,
      price: product.price,
      image: `/images/${product.images[0]}`,
      quantity: quantity,
      quantityAvailable: product.quantityAvailable,
    });
  }

  saveCart(cart);

  return true;
}

// Update header when page loads
updateCartCount();

window.addEventListener("pageshow", updateCartCount);
