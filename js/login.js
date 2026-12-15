
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");

// Check if administrator is already logged in
async function checkLoginSession() {
  try {
    const response = await fetch("/api/check-session");
    const result = await response.json();

    if (result.loggedIn) {
      window.location.href = "index.html";
    }
  } catch (error) {
    console.error("Unable to check login session:", error);
  }
}

// Handle administrator login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.querySelector("#username").value.trim();
  const password = document.querySelector("#password").value;

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const result = await response.json();

    if (!response.ok) {
      loginMessage.textContent = result.message;
      return;
    }

    window.location.href = "index.html";

  } catch (error) {
    loginMessage.textContent = "Unable to connect to the server.";
    console.error(error);
  }
});

// Run session check when login page opens
checkLoginSession();
