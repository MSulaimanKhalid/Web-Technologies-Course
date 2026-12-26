// Retrieve authentication buttons.
const loginSubmitButton = document.getElementById("loginSubmitButton");

const createAccountSubmitButton = document.getElementById(
  "createAccountSubmitButton",
);

const logoutBtn = document.getElementById("logoutBtn");

// Retrieve message elements.
const loginMessage = document.getElementById("loginMessage");
const signupMessage = document.getElementById("signupMessage");

// Register a new user.
createAccountSubmitButton.addEventListener("click", async function () {
  const firstName = document.getElementById("firstNameInput").value.trim();

  const lastName = document.getElementById("lastNameInput").value.trim();

  const email = document.getElementById("emailInputCreateAccount").value.trim();

  const password = document.getElementById("passwordInputCreateAccount").value;

  // Clear previous messages.
  signupMessage.textContent = "";

  // Validate required fields.
  if (!firstName || !lastName || !email || !password) {
    signupMessage.textContent = "All fields are required.";
    return;
  }

  // Validate password length.
  if (password.length < 8) {
    signupMessage.textContent = "Password must contain at least 8 characters.";
    return;
  }

  try {
    // Send registration request to the server.
    const response = await fetch("/api/auth/register", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    // Display the response message.
    signupMessage.textContent = data.message;

    if (!response.ok) {
      return;
    }

    // Clear input fields after successful registration.
    document.getElementById("firstNameInput").value = "";
    document.getElementById("lastNameInput").value = "";
    document.getElementById("emailInputCreateAccount").value = "";
    document.getElementById("passwordInputCreateAccount").value = "";
  } catch (error) {
    console.error(error);
    signupMessage.textContent = "Unable to connect to the server.";
  }
});

// Log in an existing user.
loginSubmitButton.addEventListener("click", async function () {
  const email = document.getElementById("loginEmailInput").value.trim();

  const password = document.getElementById("loginPasswordInput").value;

  // Clear previous messages.
  loginMessage.textContent = "";

  // Validate required fields.
  if (!email || !password) {
    loginMessage.textContent = "Email and password are required.";
    return;
  }

  try {
    // Send login request to the server.
    const response = await fetch("/api/auth/login", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    // Display error if login fails.
    if (!response.ok) {
      loginMessage.textContent = data.message;
      return;
    }

    // Reload the page to display the logged-in user.
    window.location.reload();
  } catch (error) {
    console.error(error);
    loginMessage.textContent = "Unable to connect to the server.";
  }
});

// Log out the current user.
if (logoutBtn) {
  logoutBtn.addEventListener("click", async function () {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Unable to log out.");
        return;
      }

      // Reload the page after logout.
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Unable to connect to the server.");
    }
  });
}
