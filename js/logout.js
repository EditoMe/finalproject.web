
const logoutButton = document.querySelector("#logout-btn");

// Handle administrator logout
logoutButton.addEventListener("click", async () => {
  const confirmLogout = confirm("Are you sure you want to log out?");

  if (!confirmLogout) return;

  try {
    const response = await fetch("/api/logout", {
      method: "POST"
    });

    if (!response.ok) {
      alert("Logout failed. Please try again.");
      return;
    }

    window.location.href = "login.html";

  } catch (error) {
    alert("Unable to connect to the server.");
    console.error(error);
  }
});
