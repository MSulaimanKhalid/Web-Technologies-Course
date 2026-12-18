const checkoutForm = document.getElementById("checkoutForm");

// Accept names in different scripts and common Pakistani mobile formats.
const rules = {
  fullName: {
    pattern: /^[\p{L}\p{M}]+(?:[ .'’\-]+[\p{L}\p{M}]+)*$/u,
    error: "Enter your name using letters, spaces, periods, apostrophes or hyphens.",
  },
  email: {
    pattern: /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i,
    error: "Enter an email such as name@example.com.",
  },
  phone: {
    pattern: /^(?:03|\+923)\d{9}$/,
    error: "Enter a mobile number like 03001234567 or +923001234567.",
  },
  address: {
    pattern: /^(?=[\s\S]*\p{L})[\s\S]{8,}$/u,
    error: "Enter a delivery address with at least 8 characters, including letters.",
  },
};

function validateField(field) {
  const rule = rules[field.id];
  let value = field.value.trim();
  if (field.id === "phone") value = value.replace(/[ -]/g, "");

  const valid = rule.pattern.test(value) && field.validity.valid;
  document.getElementById(field.id + "Error").textContent = valid ? "" : rule.error;
  field.setAttribute("aria-invalid", String(!valid));
  return valid;
}

checkoutForm.addEventListener("input", function (event) {
  if (event.target.getAttribute("aria-invalid") === "true") {
    validateField(event.target);
  }
});

checkoutForm.addEventListener("submit", function (event) {
  // Checkout is a demo: never send the form or save personal details.
  event.preventDefault();
  if (getCart().length === 0) return;

  let firstInvalid = null;
  for (const id of Object.keys(rules)) {
    const field = document.getElementById(id);
    if (!validateField(field) && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const total = document.getElementById("cartTotal").textContent;
  saveCart([]);
  checkoutForm.reset();
  renderCart();
  cartStatus.textContent = "Demo checkout complete. Total: " + total + ". No payment was taken.";
  cartStatus.scrollIntoView({ block: "center" });
});
