const checkoutForm = document.getElementById("checkoutForm");

// Accept names in different scripts and common Pakistani mobile formats.
const rules = {
  fullName: {
    pattern: /^[\p{L}\p{M}]+(?:[ .'’\-]+[\p{L}\p{M}]+)*$/u,
    error:
      "Enter your name using letters, spaces, periods, apostrophes or hyphens.",
  },
  email: {
    pattern:
      /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i,
    error: "Enter an email such as name@example.com.",
  },
  phone: {
    pattern: /^(?:03|\+923)\d{9}$/,
    error: "Enter a mobile number like 03001234567 or +923001234567.",
  },
  address: {
    pattern: /^(?=[\s\S]*\p{L})[\s\S]{8,}$/u,
    error:
      "Enter a delivery address with at least 8 characters, including letters.",
  },
};

function validateField(field) {
  const rule = rules[field.id];
  let value = field.value.trim();
  if (field.id === "phone") value = value.replace(/[ -]/g, "");

  const valid = rule.pattern.test(value) && field.validity.valid;
  document.getElementById(field.id + "Error").textContent = valid
    ? ""
    : rule.error;
  field.setAttribute("aria-invalid", String(!valid));
  return valid;
}

checkoutForm.addEventListener("input", function (event) {
  if (event.target.getAttribute("aria-invalid") === "true") {
    validateField(event.target);
  }
});

// Handle checkout form submission.
checkoutForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const checkoutError = document.getElementById("checkoutError");
  const placeOrderButton = document.getElementById("placeOrderButton");

  checkoutError.textContent = "";

  // Check whether the user is logged in.
  if (!placeOrderButton) {
    checkoutError.textContent = "Please log in before placing an order.";
    return;
  }

  // Prevent repeated submissions.
  if (placeOrderButton.disabled) return;

  // Retrieve the current cart.
  const cart = getCart();

  if (cart.length === 0) {
    checkoutError.textContent = "Your cart is empty.";
    return;
  }

  // Validate all checkout fields.
  let firstInvalid = null;

  for (const id of Object.keys(rules)) {
    const field = document.getElementById(id);

    if (!validateField(field) && !firstInvalid) {
      firstInvalid = field;
    }
  }

  // Focus on the first invalid field.
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Retrieve delivery information.
  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();

  // Send only product IDs and quantities.
  const items = cart.map(function (item) {
    return {
      productId: item.productId,
      quantity: item.quantity,
    };
  });

  try {
    // Disable the button while placing the order.
    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "PLACING ORDER...";

    // Send the order to the Express server.
    const response = await fetch("/api/orders", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        fullName: fullName,
        email: email,
        phone: phone,
        address: address,
        items: items,
      }),
    });

    const data = await response.json();

    // Handle unsuccessful order placement.
    if (!response.ok) {
      checkoutError.textContent = data.message;
      return;
    }

    // Clear the cart only after successful order placement.
    saveCart([]);

    // Clear the checkout form.
    checkoutForm.reset();

    // Refresh the cart page.
    renderCart();

    // Display order confirmation.
    cartStatus.textContent =
      "Order placed successfully! Order ID: " +
      data.orderId +
      " | Total: " +
      formatPrice(data.total);

    cartStatus.scrollIntoView({ block: "center" });
  } catch (error) {
    checkoutError.textContent =
      "Could not confirm the order. Please check before retrying.";
  } finally {
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = "PLACE ORDER";
  }
});
