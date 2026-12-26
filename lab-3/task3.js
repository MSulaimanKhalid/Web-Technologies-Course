const emailInput = document.getElementById("emailInput");
const emailMessage = document.getElementById("emailMessage");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate email as the user types
emailInput.addEventListener("input", function () {
  const email = emailInput.value.trim();

  if (email === "") {
    emailMessage.textContent = "";
  } else if (emailPattern.test(email)) {
    emailMessage.textContent = "✓ Valid email address";
    emailMessage.style.color = "green";
  } else {
    emailMessage.textContent = "Invalid email address";
    emailMessage.style.color = "red";
  }
});
