const cartItems = document.getElementById("cartItems");
const cartStatus = document.getElementById("cartStatus");

function formatPrice(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

function renderCart() {
  const cart = getCart();
  document.getElementById("emptyCart").hidden = cart.length !== 0;
  document.getElementById("cartContent").hidden = cart.length === 0;

  // Make one row for each product and selected option.
  const rows = cart.map(function (item, index) {
    const template = document.getElementById("cartItemTemplate");
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector("img").src = item.image;
    row.querySelector("h2").textContent = item.title;
    row.querySelector(".itemOption").textContent = item.option;
    row.querySelector(".unitPrice").textContent = formatPrice(item.price) + " each";
    row.querySelector(".subtotal").textContent = formatPrice(item.price * item.quantity);

    const input = row.querySelector("input");
    input.value = item.quantity;
    input.setAttribute("aria-label", "Quantity for " + item.option);
    input.addEventListener("change", function () {
      const quantity = input.valueAsNumber;
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        input.value = item.quantity;
        cartStatus.textContent = "Enter a whole quantity of at least 1. Previous quantity restored.";
        return;
      }
      item.quantity = quantity;
      saveCart(cart);
      cartStatus.textContent = "";
      renderCart();
    });

    const remove = row.querySelector(".removeItem");
    remove.setAttribute("aria-label", "Remove " + item.option);
    remove.addEventListener("click", function () {
      // Remove only this row, keeping other options for the same product.
      saveCart(cart.filter((product, position) => position !== index));
      cartStatus.textContent = item.option + " removed.";
      renderCart();
    });
    return row;
  });

  cartItems.replaceChildren(...rows);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}

renderCart();
window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    cartStatus.textContent = "";
    renderCart();
  }
});
