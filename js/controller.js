
 // Controller: Connects the Model and View

import * as model from "./model.js";
import inventoryView from "./views/InventoryView.js";

// Store the supplies retrieved from the API
let currentSupplies = [];

// Update the inventory and dashboard
function updateDisplay(items) {
  currentSupplies = items;

  inventoryView.renderSupplies(currentSupplies);

  inventoryView.renderDashboard(
    currentSupplies.length,
    model.calculateTotalQuantity(currentSupplies),
    model.countLowStock(currentSupplies)
  );
}

// Handle adding a supply
async function controlAddSupply(event) {
  event.preventDefault();

  const { name, category, quantity } = inventoryView.getFormData();

  if (name.trim() === "" || category.trim() === "") {
    alert("Please fill in all fields.");
    return;
  }

  if (name.trim().length > 50 || category.trim().length > 50) {
    alert("Name and category must not exceed 50 characters.");
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 0) {
    alert("Quantity must be a non-negative whole number.");
    return;
  }

  try {
    await model.addSupply(name.trim(), category.trim(), quantity);

    const supplies = await model.getSupplies();

    updateDisplay(supplies);
    inventoryView.clearForm();
  } catch (error) {
    alert("Failed to add supply. Please try again.");
    console.error(error);
  }
}

// Handle searching
function controlSearch() {
  const searchTerm = inventoryView.getSearchTerm();

  const filteredSupplies = model.searchSupplies(
    currentSupplies,
    searchTerm
  );

  inventoryView.renderSupplies(filteredSupplies);
}

// Handle deleting a supply
async function controlDeleteSupply(id) {
  const confirmDelete = confirm(
    "Are you sure you want to delete this supply?"
  );

  if (!confirmDelete) return;

  try {
    await model.deleteSupply(id);

    const supplies = await model.getSupplies();

    updateDisplay(supplies);
  } catch (error) {
    alert("Failed to delete supply. Please try again.");
    console.error(error);
  }
}

// Handle editing a supply
async function controlEditSupply(id) {
  const supply = currentSupplies.find(item => item.id === id);

  if (!supply) return;

  const name = prompt("Enter supply name:", supply.name);

  if (name === null) return;

  const category = prompt("Enter supply category:", supply.category);

  if (category === null) return;

  const quantityInput = prompt("Enter supply quantity:", supply.quantity);

  if (quantityInput === null) return;

  const quantity = Number(quantityInput);

  if (name.trim() === "" || category.trim() === "") {
    alert("Name and category cannot be empty.");
    return;
  }

  if (name.trim().length > 50 || category.trim().length > 50) {
    alert("Name and category must not exceed 50 characters.");
    return;
  }

  if (
    quantityInput.trim() === "" ||
    !Number.isInteger(quantity) ||
    quantity < 0
  ) {
    alert("Please enter a valid non-negative whole number.");
    return;
  }

  try {
    await model.updateSupply(
      id,
      name.trim(),
      category.trim(),
      quantity
    );

    const supplies = await model.getSupplies();

    updateDisplay(supplies);

    alert("Supply updated successfully!");
  } catch (error) {
    alert("Failed to update supply. Please try again.");
    console.error(error);
  }
}


// Start the application
async function init() {
  try {
    // Check if administrator is logged in
    const sessionResponse = await fetch("/api/check-session");
    const session = await sessionResponse.json();

    // Redirect to login if session is missing
    if (!session.loggedIn) {
      window.location.href = "login.html";
      return;
    }

    // Register event handlers
    inventoryView.addHandlerAddSupply(controlAddSupply);
    inventoryView.addHandlerSearch(controlSearch);
    inventoryView.addHandlerDelete(controlDeleteSupply);
    inventoryView.addHandlerEdit(controlEditSupply);

    // Load supplies from the database
    const supplies = await model.getSupplies();

    updateDisplay(supplies);

  } catch (error) {
    alert("Unable to load supplies from the server.");
    console.error(error);
  }
}

init();
