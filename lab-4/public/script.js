const productsList = document.getElementById("productsList");
const message = document.getElementById("message");

// Fetch products from the server
async function loadProducts() {
  try {
    const response = await fetch("/api/products");

    if (!response.ok) {
      message.textContent = "Unable to load products.";
      return;
    }

    const products = await response.json();

    // Display each product
    for (const product of products) {
      const item = document.createElement("li");

      item.textContent = `${product.title} - Rs. ${product.price}`;

      productsList.appendChild(item);
    }
  } catch (error) {
    message.textContent = "Unable to connect to the server.";
  }
}

loadProducts();
