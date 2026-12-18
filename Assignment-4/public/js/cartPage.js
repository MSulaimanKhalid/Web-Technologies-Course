const cartItems = document.getElementById("cartItems");
const cartStatus = document.getElementById("cartStatus");

// Format prices in Pakistani rupees
function formatPrice(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

// Display cart products
function renderCart() {
  const cart = getCart();

  // Handle empty cart
  document.getElementById("emptyCart").hidden = cart.length !== 0;

  document.getElementById("cartContent").hidden = cart.length === 0;

  const template = document.getElementById("cartItemTemplate");

  // Generate cart rows
  const rows = cart.map(function (item) {
    const row = template.content.firstElementChild.cloneNode(true);

    const image = row.querySelector("img");

    image.src = item.image;
    image.alt = item.title;

    row.querySelector("h2").textContent = item.title;

    row.querySelector(".unitPrice").textContent =
      formatPrice(item.price) + " each";

    row.querySelector(".subtotal").textContent = formatPrice(
      item.price * item.quantity,
    );

    // Quantity input
    const input = row.querySelector("input");

    input.value = item.quantity;
    input.max = item.quantityAvailable;

    input.setAttribute("aria-label", "Quantity for " + item.title);

    // Handle quantity changes
    input.addEventListener("change", function () {
      const quantity = input.valueAsNumber;

      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        input.value = item.quantity;
        cartStatus.textContent = "Please enter a valid quantity.";
        return;
      }

      if (quantity > item.quantityAvailable) {
        input.value = item.quantity;

        cartStatus.textContent = `Only ${item.quantityAvailable} units are available.`;

        return;
      }

      item.quantity = quantity;

      saveCart(cart);

      cartStatus.textContent = "";

      renderCart();
    });

    // Remove product button
    const remove = row.querySelector(".removeItem");

    remove.setAttribute("aria-label", "Remove " + item.title);

    remove.addEventListener("click", function () {
      const updatedCart = cart.filter(
        (product) => product.productId !== item.productId,
      );

      saveCart(updatedCart);

      cartStatus.textContent = `${item.title} removed.`;

      renderCart();
    });

    return row;
  });

  // Replace previous cart rows
  cartItems.replaceChildren(...rows);

  // Calculate total price
  const total = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  document.getElementById("cartTotal").textContent = formatPrice(total);
}

// Render cart initially
renderCart();

// Refresh cart when returning through browser history
window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    cartStatus.textContent = "";
    renderCart();
  }
});
