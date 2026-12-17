
// Model: Stores and manages the supply data through the API

const API_URL = "/api/supplies";

// Get all supplies
export async function getSupplies() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Failed to load supplies.");
  return await response.json();
}

// Calculate total quantity
export function calculateTotalQuantity(items) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

// Reorder level for an item (falls back to 5 for older records)
export function reorderLevelOf(item) {
  return Number.isInteger(item.reorder_level) ? item.reorder_level : 5;
}

// Count supplies that are low stock (quantity at or below their reorder level, but not zero)
export function countLowStock(items) {
  return items.filter(item => item.quantity > 0 && item.quantity <= reorderLevelOf(item)).length;
}

// Count supplies that are completely out of stock
export function countOutOfStock(items) {
  return items.filter(item => item.quantity === 0).length;
}

// Count distinct categories
export function countCategories(items) {
  return new Set(items.map(item => item.category)).size;
}

// Shared POST helper that surfaces the server's message on failure
async function postJson(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }
  return result;
}

// Add a new supply: { name, category, unit, quantity, reorder_level, supplier, date_acquired }
export async function addSupply(data) {
  return postJson(API_URL, data);
}

// Search supplies by name OR category
export function searchSupplies(items, searchTerm) {
  const term = searchTerm.toLowerCase();
  return items.filter(item =>
    item.name.toLowerCase().includes(term) ||
    item.category.toLowerCase().includes(term)
  );
}

// Delete a supply
export async function deleteSupply(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw new Error("Failed to delete supply.");
  }

  return await response.json();
}

// Update an existing supply (same shape as addSupply)
export async function updateSupply(id, data) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || "Failed to update supply.");
  }
  return result;
}

// Borrow / return a supply: { quantity, borrower, purpose }
export function borrowSupply(id, data) {
  return postJson(`${API_URL}/${id}/borrow`, data);
}

export function returnSupply(id, data) {
  return postJson(`${API_URL}/${id}/return`, data);
}

// Get borrow / return history (newest first)
export async function getMovements() {
  const response = await fetch("/api/movements");
  if (!response.ok) throw new Error("Failed to load movements.");
  return await response.json();
}
