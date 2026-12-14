// Read a fresh array on each operation. No second global cart to keep in sync.
function getCart() {
  return JSON.parse(sessionStorage.getItem("cart")) || [];
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

function saveCart(cart) {
  sessionStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(product, quantity) {
  const cart = getCart();
  const existing = cart.find(
    (item) => item.id === product.id && item.option === product.option,
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ ...product, quantity });
  }

  saveCart(cart);
}

// Refresh the badge even when Back restores a cached page.
updateCartCount();
window.addEventListener("pageshow", updateCartCount);
