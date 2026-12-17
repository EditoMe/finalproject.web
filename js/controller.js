
// Controller: Connects the Model and View

import * as model from "./model.js";
import inventoryView from "./views/InventoryView.js";

// Store the supplies retrieved from the API
let currentSupplies = [];
let editingId = null;
let movementState = { type: "borrow", id: null };

// Apply search + category filter + sorting, then render only the table
function applyFilters() {
  let items = model.searchSupplies(currentSupplies, inventoryView.getSearchTerm());

  const category = inventoryView.getCategoryFilter();
  if (category) {
    items = items.filter(item => item.category === category);
  }

  const sorted = [...items];
  switch (inventoryView.getSortMode()) {
    case "name-desc":
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "quantity-desc":
      sorted.sort((a, b) => b.quantity - a.quantity);
      break;
    case "quantity-asc":
      sorted.sort((a, b) => a.quantity - b.quantity);
      break;
    case "newest":
      sorted.sort((a, b) => b.id - a.id);
      break;
    default:
      sorted.sort((a, b) => a.name.localeCompare(b.name));
  }

  inventoryView.renderSupplies(sorted);
  return sorted;
}

// Update the inventory, dashboard, and category options from the full list
function updateDisplay(items) {
  currentSupplies = items;
  inventoryView.renderCategoryOptions(currentSupplies);
  applyFilters();

  inventoryView.renderDashboard(
    currentSupplies.length,
    model.calculateTotalQuantity(currentSupplies),
    model.countLowStock(currentSupplies),
    model.countOutOfStock(currentSupplies),
    model.countCategories(currentSupplies)
  );
}

async function refreshMovements() {
  try {
    inventoryView.renderMovements(await model.getMovements());
  } catch (error) {
    console.error(error);
  }
}

async function reload() {
  updateDisplay(await model.getSupplies());
  await refreshMovements();
}

// Handle adding a supply
async function controlAddSupply(event) {
  event.preventDefault();

  const data = inventoryView.getFormData();
  const validationError = inventoryView.validateSupplyData(data);
  if (validationError) {
    inventoryView.showToast(validationError, true);
    return;
  }

  try {
    await model.addSupply(data);
    await reload();
    inventoryView.clearForm();
    inventoryView.showToast("Supply added successfully!");
  } catch (error) {
    inventoryView.showToast(error.message || "Failed to add supply. Please try again.", true);
    console.error(error);
  }
}

// Handle editing (modal submit)
async function controlEditSupply(event) {
  event.preventDefault();
  if (editingId === null) return;

  const data = inventoryView.readSupplyForm("edit");
  const validationError = inventoryView.validateSupplyData(data);
  if (validationError) {
    inventoryView.showToast(validationError, true);
    return;
  }

  try {
    await model.updateSupply(editingId, data);
    inventoryView.closeModal("edit-modal");
    editingId = null;
    await reload();
    inventoryView.showToast("Supply updated successfully!");
  } catch (error) {
    inventoryView.showToast(error.message || "Failed to update supply. Please try again.", true);
    console.error(error);
  }
}

// Handle borrow / return (modal submit)
async function controlMovement(event) {
  event.preventDefault();

  const quantity = Number(document.getElementById("movement-quantity").value);
  const data = {
    borrower: document.getElementById("movement-borrower").value.trim(),
    quantity,
    purpose: document.getElementById("movement-purpose").value.trim()
  };

  if (!data.borrower || !Number.isInteger(quantity) || quantity < 1) {
    inventoryView.showToast("Enter the borrower name and a quantity of at least 1.", true);
    return;
  }

  try {
    if (movementState.type === "borrow") {
      await model.borrowSupply(movementState.id, data);
    } else {
      await model.returnSupply(movementState.id, data);
    }
    inventoryView.closeModal("movement-modal");
    document.getElementById("movement-form").reset();
    await reload();
    inventoryView.showToast(movementState.type === "borrow" ? "Supply borrowed successfully!" : "Supply returned successfully!");
  } catch (error) {
    inventoryView.showToast(error.message || "Failed to record movement.", true);
    console.error(error);
  }
}

// Handle searching / filtering / sorting
function controlFilter() {
  applyFilters();
}

// Handle exporting the currently visible (filtered) supplies as CSV
function controlExport() {
  inventoryView.exportCsv(applyFilters());
  inventoryView.showToast("Inventory exported to CSV.");
}

// Handle a row action button
async function controlAction(action, id) {
  const supply = currentSupplies.find(item => item.id === id);
  if (!supply) return;

  if (action === "edit") {
    editingId = id;
    inventoryView.fillForm("edit", supply);
    inventoryView.openModal("edit-modal");
    return;
  }

  if (action === "borrow" || action === "return") {
    movementState = { type: action, id };
    document.getElementById("movement-title").textContent = action === "borrow" ? "Borrow Supply" : "Return Supply";
    document.getElementById("movement-submit").textContent = action === "borrow" ? "Borrow" : "Return";
    document.getElementById("movement-supply-name").textContent =
      `${supply.name} — ${supply.quantity} ${supply.unit || "pcs"} available`;
    document.getElementById("movement-form").reset();
    inventoryView.openModal("movement-modal");
    document.getElementById("movement-borrower").focus();
    return;
  }

  if (action === "delete") {
    if (!confirm(`Are you sure you want to delete "${supply.name}"?`)) return;
    try {
      await model.deleteSupply(id);
      await reload();
      inventoryView.showToast("Supply deleted successfully!");
    } catch (error) {
      inventoryView.showToast(error.message || "Failed to delete supply. Please try again.", true);
      console.error(error);
    }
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

    // Default the date-acquired field to today
    inventoryView.clearForm();

    // Register event handlers
    inventoryView.addHandlerAddSupply(controlAddSupply);
    inventoryView.addHandlerEditSubmit(controlEditSupply);
    inventoryView.addHandlerMovementSubmit(controlMovement);
    inventoryView.addHandlerSearch(controlFilter);
    inventoryView.addHandlerFilter(controlFilter);
    inventoryView.addHandlerExport(controlExport);
    inventoryView.addHandlerPrint(() => window.print());
    inventoryView.addHandlerAction(controlAction);

    // Load supplies and movement history from the database
    await reload();

  } catch (error) {
    inventoryView.showToast("Unable to load supplies from the server.", true);
    console.error(error);
  }
}

init();
