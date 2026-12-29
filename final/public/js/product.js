// Fetch product information from the API
async function loadProduct() {
  const status = document.getElementById("productStatus");
  const content = document.getElementById("productContent");

  try {
    // Extract product ID from URL
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    if (!productId) {
      throw new Error("Product ID is missing.");
    }

    // Request product from Express API
    const response = await fetch(
      `/api/products/${encodeURIComponent(productId)}`,
    );

    if (!response.ok) {
      throw new Error("Unable to retrieve product.");
    }

    const product = await response.json();

    // Update browser tab title
    document.title = `${product.title} | Field Notes`;

    // Populate product page
    loadCover(product);
    loadGallery(product);
    loadProductDetails(product);
    loadDescription(product);
    loadSpecifications(product);
    initializeAddToCart(product);

    // Show populated product page
    status.hidden = true;
    content.hidden = false;
  } catch (error) {
    console.error("Error loading product:", error);
    status.textContent = error.message;
  }
}

// Populate cover section
function loadCover(product) {
  const cover = document.getElementById("coverPhoto");

  cover.src = `/images/${product.coverImage}`;
  cover.alt = product.title;

  document.getElementById("coverEdition").textContent = product.edition || "";

  document.getElementById("coverTitle").textContent = product.title;

  document.querySelector(".coverSubtitle").textContent = product.slogan || "";
}

// Generate product gallery
function loadGallery(product) {
  const container = document.getElementById("productGallery");
  const template = document.getElementById("productImageTemplate");

  for (const imageName of product.images) {
    const clone = template.content.cloneNode(true);

    const image = clone.querySelector(".galleryImage");

    image.src = `/images/${imageName}`;
    image.alt = product.title;

    container.append(clone);
  }
}

// Populate product details
function loadProductDetails(product) {
  document.getElementById("productCard").dataset.productId = product.productId;

  document.querySelector(".productEdition").textContent = product.edition || "";

  document.getElementById("productTitle").textContent = product.title;

  document.querySelector(".productPacks").textContent =
    `${product.packSize}-PACK`;

  document.querySelector(".productPrice").textContent =
    `Rs. ${product.price.toLocaleString("en-PK")}`;

  // Display paper information only if available
  const productInfo = document.querySelector(".productInfo");

  if (product.paper) {
    productInfo.textContent = `${product.paper.size}" · ${product.paper.type} Paper · ${product.paper.pageCount} Pages`;
  } else {
    productInfo.hidden = true;
  }

  // Display available stock
  const stockStatus = document.getElementById("stockStatus");

  if (product.quantityAvailable > 0) {
    stockStatus.textContent = `${product.quantityAvailable} in stock`;
  } else {
    stockStatus.textContent = "Out of Stock";
  }

  // Restrict maximum quantity
  document.getElementById("quantityInput").max = product.quantityAvailable;
}

// Generate description sections
function loadDescription(product) {
  const container = document.getElementById("description");
  const template = document.getElementById("descriptionTemplate");

  for (const section of product.description) {
    const clone = template.content.cloneNode(true);

    clone.querySelector(".descriptionHeading").textContent = section.heading;

    clone.querySelector(".descriptionText").textContent = section.text;

    const image = clone.querySelector(".descriptionImage");

    // Only display an image if provided
    if (section.image) {
      image.src = `/images/${section.image}`;
      image.alt = section.heading;
    } else {
      image.remove();
    }

    container.append(clone);
  }
}

// Generate specifications list
function loadSpecifications(product) {
  const container = document.getElementById("specificationsList");
  const template = document.getElementById("specificationTemplate");

  for (const specification of product.specifications) {
    const clone = template.content.cloneNode(true);

    clone.querySelector("li").textContent = specification;

    container.append(clone);
  }
}

// Initialize Add to Cart functionality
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

// Start loading product
loadProduct();
