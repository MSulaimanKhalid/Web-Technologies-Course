// Keep the existing cart working until it moves into the server session.
const details = document.getElementById("productCard").dataset;
initializeAddToCart({
  productId: Number(details.productId),
  title: document.getElementById("productTitle").textContent,
  price: Number(details.price),
  quantityAvailable: Number(details.stock),
  images: [details.image],
});

function initializeAddToCart(product) {
  const button = document.getElementById("addToCartButton");
  const input = document.getElementById("quantityInput");
  const feedback = document.getElementById("cartFeedback");

  // Disable purchasing if product is out of stock
  if (product.quantityAvailable <= 0) {
    button.disabled = true;
    input.disabled = true;
    button.textContent = "OUT OF STOCK";
    return;
  }

  // Enable purchasing
  button.disabled = false;
  input.max = product.quantityAvailable;

  button.addEventListener("click", function () {
    const quantity = input.valueAsNumber;

    // Validate quantity
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      feedback.textContent = "Please enter a valid quantity.";
      input.focus();
      return;
    }

    // Add product using shared cart function
    const success = addToCart(product, quantity);

    if (success) {
      feedback.textContent = `${quantity} × ${product.title} added to cart.`;

      input.value = 1;
    } else {
      feedback.textContent =
        "Requested quantity exceeds available stock, including items already in your cart.";
    }
  });
}

