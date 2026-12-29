async function loadFeaturedProducts() {
  const container = document.getElementById("featuredItems");
  const template = document.getElementById("featuredProductTemplate");

  try {
    const response = await fetch("/data/featuredProducts.json");

    if (!response.ok) {
      throw new Error("Could not load featured products.");
    }

    const products = await response.json();

    for (const product of products) {
      const clone = template.content.cloneNode(true);
      const card = clone.querySelector(".featuredCard");

      clone.querySelector(".featuredTitle").textContent = product.title;
      clone.querySelector(".featuredDescription").textContent =
        product.description;
      clone.querySelector(".featuredButton").textContent = product.buttonLabel;

      card.style.backgroundImage = `url("/images/${product.backgroundImage}")`;

      container.append(clone);
    }
  } catch (error) {
    console.error("Error loading featured products:", error);
    container.textContent = "Unable to load featured products.";
  }
}

async function loadProducts() {
  const container = document.getElementById("productsList");
  const template = document.getElementById("productCardTemplate");

  try {
    // Fetch products from our Express API
    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error("Could not load products.");
    }

    const products = await response.json();

    for (const product of products) {
      const clone = template.content.cloneNode(true);

      const card = clone.querySelector(".productCard");

      // Store product ID and category on the card
      card.dataset.productId = product.productId;
      card.dataset.category = product.category;

      // Navigate to the corresponding product page
      card.href = `/product?id=${product.productId}`;

      // Use the first image from the images array
      const image = clone.querySelector(".productImage");
      image.src = `/images/${product.images[0]}`;
      image.alt = product.title;

      // Set product title
      clone.querySelector(".productTitle").textContent = product.title;

      // Format numeric price
      clone.querySelector(".productPrice").textContent =
        `Rs. ${product.price.toLocaleString("en-PK")}`;

      container.append(clone);
    }

    // Initialize existing search, sorting and premium labels
    initializeProductTools();
  } catch (error) {
    console.error("Error loading products:", error);
    container.textContent = "Unable to load products.";
  }
}

loadProducts();
loadFeaturedProducts();
