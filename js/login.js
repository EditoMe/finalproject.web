
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const registerForm = document.querySelector("#register-form");
const registerMessage = document.querySelector("#register-message");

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

// Toggle between the login form and the create-admin form
function showRegister() {
  loginForm.hidden = true;
  document.querySelector(".register-toggle").hidden = true;
  registerForm.hidden = false;
  document.querySelector("#reg-username").focus();
}

function showLogin() {
  registerForm.hidden = true;
  document.querySelector(".register-toggle").hidden = false;
  loginForm.hidden = false;
}

document.querySelector("#show-register").addEventListener("click", (event) => {
  event.preventDefault();
  showRegister();
});

document.querySelector("#show-login").addEventListener("click", (event) => {
  event.preventDefault();
  showLogin();
});

// Handle administrator login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.querySelector("#username").value.trim();
  const password = document.querySelector("#password").value;

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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

// Handle admin account creation (from the login page)
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.querySelector("#reg-username").value.trim();
  const password = document.querySelector("#reg-password").value;
  const confirmPassword = document.querySelector("#reg-confirm").value;

  if (!/^[A-Za-z0-9_.-]{3,50}$/.test(username)) {
    registerMessage.textContent = "Username must be 3-50 letters, numbers, _ . or -";
    return;
  }

  if (password.length < 8) {
    registerMessage.textContent = "Password must be at least 8 characters.";
    return;
  }

  if (password !== confirmPassword) {
    registerMessage.textContent = "Passwords do not match.";
    return;
  }

  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const result = await response.json();

    if (!response.ok) {
      registerMessage.textContent = result.message;
      return;
    }

    registerForm.reset();
    showLogin();
    loginMessage.style.color = "var(--success)";
    loginMessage.textContent = result.message;

  } catch (error) {
    registerMessage.textContent = "Unable to connect to the server.";
    console.error(error);
  }
});

// Run session check when login page opens
checkLoginSession();
