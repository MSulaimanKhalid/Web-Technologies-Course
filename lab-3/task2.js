const searchInput = document.getElementById("searchInput");
const products = document.querySelectorAll("#productsList li");

// Filter products as the user types
searchInput.addEventListener("input", function () {
  const searchText = searchInput.value.trim().toLowerCase();

  for (const product of products) {
    const productName = product.textContent.toLowerCase();

    if (productName.includes(searchText)) {
      product.hidden = false;
    } else {
      product.hidden = true;
    }
  }
});
