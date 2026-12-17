
// View: Displays the inventory on the webpage

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

class InventoryView {

  renderSupplies(items) {
    const supplyList = document.getElementById("supply-list");
    supplyList.innerHTML = "";

    if (items.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 8;
      cell.textContent = "No supplies found.";
      row.appendChild(cell);
      supplyList.appendChild(row);
      return;
    }

    items.forEach(item => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = item.name;

      const categoryCell = document.createElement("td");
      categoryCell.textContent = item.category;

      const unitCell = document.createElement("td");
      unitCell.textContent = item.unit || "pcs";

      const quantityCell = document.createElement("td");
      quantityCell.textContent = item.quantity;

      const statusCell = document.createElement("td");
      const badge = document.createElement("span");
      const reorderLevel = Number.isInteger(item.reorder_level) ? item.reorder_level : 5;
      if (item.quantity === 0) {
        badge.textContent = "Out of Stock";
        badge.className = "status out-stock";
      } else if (item.quantity <= reorderLevel) {
        badge.textContent = "Low Stock";
        badge.className = "status low-stock";
      } else {
        badge.textContent = "In Stock";
        badge.className = "status in-stock";
      }
      statusCell.appendChild(badge);

      const supplierCell = document.createElement("td");
      supplierCell.textContent = item.supplier || "—";

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(item.date_acquired);

      const actionCell = document.createElement("td");

      const makeButton = (text, className) => {
        const button = document.createElement("button");
        button.textContent = text;
        button.className = className;
        button.dataset.id = item.id;
        return button;
      };

      actionCell.appendChild(makeButton("Borrow", "borrow-btn"));
      actionCell.appendChild(makeButton("Return", "return-btn"));
      actionCell.appendChild(makeButton("Edit", "edit-btn"));
      actionCell.appendChild(makeButton("Delete", "delete-btn"));

      row.appendChild(nameCell);
      row.appendChild(categoryCell);
      row.appendChild(unitCell);
      row.appendChild(quantityCell);
      row.appendChild(statusCell);
      row.appendChild(supplierCell);
      row.appendChild(dateCell);
      row.appendChild(actionCell);

      supplyList.appendChild(row);
    });
  }

  renderMovements(movements) {
    const list = document.getElementById("movement-list");
    if (!list) return;
    list.innerHTML = "";

    if (movements.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.textContent = "No borrow/return transactions yet.";
      row.appendChild(cell);
      list.appendChild(row);
      return;
    }

    movements.forEach(movement => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(movement.created_at);

      const supplyCell = document.createElement("td");
      supplyCell.textContent = movement.supply_name;

      const typeCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.textContent = movement.type === "borrow" ? "Borrowed" : "Returned";
      badge.className = movement.type === "borrow" ? "status low-stock" : "status in-stock";
      typeCell.appendChild(badge);

      const quantityCell = document.createElement("td");
      quantityCell.textContent = movement.quantity;

      const borrowerCell = document.createElement("td");
      borrowerCell.textContent = movement.borrower;

      const purposeCell = document.createElement("td");
      purposeCell.textContent = movement.purpose || "—";

      row.appendChild(dateCell);
      row.appendChild(supplyCell);
      row.appendChild(typeCell);
      row.appendChild(quantityCell);
      row.appendChild(borrowerCell);
      row.appendChild(purposeCell);
      list.appendChild(row);
    });
  }

  renderDashboard(totalSupplies, totalQuantity, lowStock, outOfStock, totalCategories) {
    document.getElementById("total-supplies").textContent = totalSupplies;
    document.getElementById("total-quantity").textContent = totalQuantity;
    document.getElementById("low-stock").textContent = lowStock;
    document.getElementById("out-of-stock").textContent = outOfStock;
    document.getElementById("total-categories").textContent = totalCategories;
  }

  // Populate the category filter dropdown and the add-form datalist, keeping the current selection
  renderCategoryOptions(items) {
    const categories = [...new Set(items.map(item => item.category))].sort((a, b) => a.localeCompare(b));

    const filter = document.getElementById("category-filter");
    const selected = filter.value;
    filter.innerHTML = "";
    const all = document.createElement("option");
    all.value = "";
    all.textContent = "All Categories";
    filter.appendChild(all);
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      filter.appendChild(option);
    });
    filter.value = categories.includes(selected) ? selected : "";

    const datalist = document.getElementById("category-options");
    datalist.innerHTML = "";
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      datalist.appendChild(option);
    });
  }

  readSupplyForm(prefix) {
    const reorderRaw = document.getElementById(`${prefix}-reorder`).value;
    return {
      name: document.getElementById(`${prefix}-name`).value.trim(),
      category: document.getElementById(`${prefix}-category`).value.trim(),
      unit: document.getElementById(`${prefix}-unit`).value,
      quantity: Number(document.getElementById(`${prefix}-quantity`).value),
      reorder_level: reorderRaw === "" ? 5 : Number(reorderRaw),
      supplier: document.getElementById(`${prefix}-supplier`).value.trim(),
      date_acquired: document.getElementById(`${prefix}-date`).value || null
    };
  }

  getFormData() {
    return this.readSupplyForm("supply");
  }

  validateSupplyData(data) {
    if (data.name === "" || data.category === "") return "Please fill in the supply name and category.";
    if (data.name.length > 50 || data.category.length > 50) return "Name and category must not exceed 50 characters.";
    if (!Number.isInteger(data.quantity) || data.quantity < 0) return "Quantity must be a non-negative whole number.";
    if (!Number.isInteger(data.reorder_level) || data.reorder_level < 0) return "Reorder level must be a non-negative whole number.";
    if (data.supplier.length > 100) return "Supplier must not exceed 100 characters.";
    return null;
  }

  fillForm(prefix, item) {
    document.getElementById(`${prefix}-name`).value = item.name;
    document.getElementById(`${prefix}-category`).value = item.category;
    document.getElementById(`${prefix}-unit`).value = item.unit || "pcs";
    document.getElementById(`${prefix}-quantity`).value = item.quantity;
    document.getElementById(`${prefix}-reorder`).value = Number.isInteger(item.reorder_level) ? item.reorder_level : 5;
    document.getElementById(`${prefix}-supplier`).value = item.supplier || "";
    document.getElementById(`${prefix}-date`).value = item.date_acquired ? String(item.date_acquired).slice(0, 10) : "";
  }

  clearForm() {
    document.getElementById("supply-form").reset();
    document.getElementById("supply-date").value = new Date().toISOString().slice(0, 10);
  }

  getSearchTerm() {
    return document.getElementById("search-input").value.trim();
  }

  getCategoryFilter() {
    return document.getElementById("category-filter").value;
  }

  getSortMode() {
    return document.getElementById("sort-select").value;
  }

  openModal(id) {
    document.getElementById(id).hidden = false;
  }

  closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  showToast(message, isError = false) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.className = isError ? "toast toast-error" : "toast toast-success";
    toast.hidden = false;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
  }

  // Download the given items as a CSV file
  exportCsv(items) {
    const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const header = ["Supply Name", "Category", "Unit", "Quantity", "Reorder Level", "Status", "Supplier", "Date Acquired"];
    const lines = [header.map(escape).join(",")];
    items.forEach(item => {
      const reorderLevel = Number.isInteger(item.reorder_level) ? item.reorder_level : 5;
      const status = item.quantity === 0 ? "Out of Stock" : item.quantity <= reorderLevel ? "Low Stock" : "In Stock";
      lines.push([item.name, item.category, item.unit || "pcs", item.quantity, reorderLevel, status, item.supplier || "", item.date_acquired ? String(item.date_acquired).slice(0, 10) : ""].map(escape).join(","));
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "supplytrack-inventory.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  addHandlerAddSupply(handler) {
    document.getElementById("supply-form").addEventListener("submit", handler);
  }

  addHandlerEditSubmit(handler) {
    document.getElementById("edit-supply-form").addEventListener("submit", handler);
    document.getElementById("edit-cancel").addEventListener("click", () => this.closeModal("edit-modal"));
  }

  addHandlerMovementSubmit(handler) {
    document.getElementById("movement-form").addEventListener("submit", handler);
    document.getElementById("movement-cancel").addEventListener("click", () => this.closeModal("movement-modal"));
  }

  addHandlerSearch(handler) {
    document.getElementById("search-input").addEventListener("input", handler);
  }

  addHandlerFilter(handler) {
    document.getElementById("category-filter").addEventListener("change", handler);
    document.getElementById("sort-select").addEventListener("change", handler);
  }

  addHandlerExport(handler) {
    document.getElementById("export-btn").addEventListener("click", handler);
  }

  addHandlerPrint(handler) {
    document.getElementById("print-btn").addEventListener("click", handler);
  }

  addHandlerAction(handler) {
    document.getElementById("supply-list").addEventListener("click", function (event) {
      const button = event.target;
      const actions = { "edit-btn": "edit", "delete-btn": "delete", "borrow-btn": "borrow", "return-btn": "return" };
      const action = Object.keys(actions).find(cls => button.classList.contains(cls));
      if (action) {
        handler(actions[action], Number(button.dataset.id));
      }
    });
  }
}

export default new InventoryView();
