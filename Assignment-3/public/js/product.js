// Use the details already displayed on the product page.
const quantityInput = document.getElementById("quantityInput");
const feedback = document.getElementById("cartFeedback");

document.getElementById("addToCartButton").addEventListener("click", function () {
  const quantity = quantityInput.valueAsNumber;
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    feedback.textContent = "Enter a whole quantity of at least 1.";
    quantityInput.focus();
    return;
  }

  const priceText = document.querySelector("#productDetails .productPrice").textContent;
  const choice = document.querySelector("#productOption .combobox-value");
  const firstOption = document.querySelector(".productOptions .menu-item");
  const option = choice.textContent.trim();
  const placeholder = document.getElementById("productOption").dataset.bsPlaceholder;

  // Default to the listed 2-pack when no alternative was selected.
  const product = {
    id: document.getElementById("productCard").dataset.productId,
    title: document.querySelector("#productDetails h2").textContent.trim(),
    image: document.getElementById("productImage").getAttribute("src"),
    price: Number(priceText.replace(/Rs\.?|,|\s/gi, "")),
    option: !option || option === placeholder ? firstOption.textContent.trim() : option,
  };

  addToCart(product, quantity);
  feedback.textContent = "Added " + quantity + " × " + product.option + " to your cart.";
});

window.addEventListener("pageshow", function () {
  feedback.textContent = "";
});
