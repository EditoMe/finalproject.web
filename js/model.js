
// Model: Stores and manages the supply data through the API

const API_URL = "/api/supplies";

// Get all supplies
export async function getSupplies() {
  const response = await fetch(API_URL);
  return await response.json();
}

// Calculate total quantity
export function calculateTotalQuantity(items) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

// Count supplies with low stock
export function countLowStock(items) {
  return items.filter(item => item.quantity <= 5).length;
}

// Add a new supply
export async function addSupply(name, category, quantity) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, category, quantity })
  });

  if (!response.ok) {
    throw new Error("Failed to add supply.");
  }

  return await response.json();
}

// Search supplies by name
export function searchSupplies(items, searchTerm) {
  return items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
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

// Update an existing supply
export async function updateSupply(id, name, category, quantity) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, category, quantity })
  });

  if (!response.ok) {
    throw new Error("Failed to update supply.");
  }

  return await response.json();
}
