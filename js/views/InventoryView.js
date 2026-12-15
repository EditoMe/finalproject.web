
// View: Displays the inventory on the webpage

class InventoryView {

renderSupplies(items) {
  const supplyList = document.getElementById("supply-list");

  
supplyList.innerHTML = "";

if (items.length === 0) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 4;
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

    const quantityCell = document.createElement("td");
    quantityCell.textContent = item.quantity;

    const statusCell = document.createElement("td");

    if (item.quantity === 0) {
      statusCell.textContent = "Out of Stock";
    } else if (item.quantity <= 5) {
      statusCell.textContent = "Low Stock";
    } else {
      statusCell.textContent = "In Stock";
    }

    

const actionCell = document.createElement("td");

// Edit button
const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.className = "edit-btn";
editButton.dataset.id = item.id;

// Delete button
const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "delete-btn";
deleteButton.dataset.id = item.id;

actionCell.appendChild(editButton);
actionCell.appendChild(deleteButton);


row.appendChild(nameCell);
row.appendChild(categoryCell);
row.appendChild(quantityCell);
row.appendChild(statusCell);
row.appendChild(actionCell);

supplyList.appendChild(row);

  });
}


  renderDashboard(totalSupplies, totalQuantity, lowStock) {
    document.getElementById("total-supplies").textContent = totalSupplies;
    document.getElementById("total-quantity").textContent = totalQuantity;
    document.getElementById("low-stock").textContent = lowStock;
  }

  getFormData() {
    return {
      name: document.getElementById("supply-name").value.trim(),
      category: document.getElementById("supply-category").value.trim(),
      quantity: Number(document.getElementById("supply-quantity").value)
    };
  }

  clearForm() {
    document.getElementById("supply-form").reset();
  }

  getSearchTerm() {
    return document.getElementById("search-input").value.trim();
  }

  addHandlerAddSupply(handler) {
    document.getElementById("supply-form").addEventListener("submit", handler);
  }

  addHandlerSearch(handler) {
    document.getElementById("search-input").addEventListener("input", handler);
  }
  addHandlerDelete(handler) {
  document.getElementById("supply-list").addEventListener("click", function(event) {
    const button = event.target;

    if (button.classList.contains("delete-btn")) {
      const id = Number(button.dataset.id);
      handler(id);
    }
    
  });
}

addHandlerEdit(handler) {
  document.getElementById("supply-list").addEventListener("click", function(event) {
    const button = event.target;

    if (button.classList.contains("edit-btn")) {
      const id = Number(button.dataset.id);
      handler(id);
    }
  });
}

}

export default new InventoryView();
